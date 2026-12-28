# compliance（合规）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/compliance-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**46**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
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
| Controller 数 | 6 |
| 接口数 | 46 |
| 有数据库读取的接口 | 6 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 3 |
| 调用链带 @Transactional 的接口 | 0 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `POST /api/v1/compliance/check` | `ComplianceController.checkCompliance` | ComplianceController.checkCompliance → ComplianceServiceImpl.checkCompliance | — | — | — | 1 |
| 2 | `POST /api/v1/compliance/report` | `ComplianceController.generateComplianceReport` | ComplianceController.generateComplianceReport → ComplianceServiceImpl.generateComplianceReport | — | — | — | 1 |
| 3 | `GET /api/v1/compliance/region/{regionCode}` | `ComplianceController.getComplianceByRegion` | ComplianceController.getComplianceByRegion → ComplianceServiceImpl.getComplianceByRegion | — | — | — | 1 |
| 4 | `PUT /api/v1/compliance/{id}` | `ComplianceController.updateComplianceConfig` | ComplianceController.updateComplianceConfig → ComplianceServiceImpl.updateComplianceConfig | — | — | — | 1 |
| 5 | `GET /api/admin/operations/compliance-policies` | `CompliancePolicyController.getAllPolicies` | CompliancePolicyController.getAllPolicies → CompliancePolicyServiceImpl.getAllPolicies | — | — | — | 1 |
| 6 | `GET /api/admin/operations/compliance-policies/{id}` | `CompliancePolicyController.getPolicyById` | CompliancePolicyController.getPolicyById → CompliancePolicyServiceImpl.getPolicyById | — | — | — | 1 |
| 7 | `POST /api/admin/operations/compliance-policies` | `CompliancePolicyController.createPolicy` | CompliancePolicyController.createPolicy → CompliancePolicyServiceImpl.createPolicy | — | — | — | 1 |
| 8 | `PUT /api/admin/operations/compliance-policies/{id}` | `CompliancePolicyController.updatePolicy` | CompliancePolicyController.updatePolicy → CompliancePolicyServiceImpl.updatePolicy | — | — | — | 1 |
| 9 | `DELETE /api/admin/operations/compliance-policies/{id}` | `CompliancePolicyController.deletePolicy` | CompliancePolicyController.deletePolicy → CompliancePolicyServiceImpl.deletePolicy | — | — | — | 1 |
| 10 | `GET /api/admin/operations/compliance-policies/type/{policyType}` | `CompliancePolicyController.getPoliciesByType` | CompliancePolicyController.getPoliciesByType → CompliancePolicyServiceImpl.getPoliciesByType | — | — | — | 1 |
| 11 | `POST /api/admin/operations/compliance-policies/{id}/publish` | `CompliancePolicyController.publishPolicy` | CompliancePolicyController.publishPolicy → CompliancePolicyServiceImpl.publishPolicy | — | — | — | 1 |
| 12 | `GET /api/admin/operations/compliance-policies/latest/{policyType}` | `CompliancePolicyController.getLatestPolicyByType` | CompliancePolicyController.getLatestPolicyByType → CompliancePolicyServiceImpl.getLatestPolicyByType | — | — | — | 1 |
| 13 | `DELETE /api/admin/operations/compliance-policies/batch` | `CompliancePolicyController.batchDeletePolicies` | CompliancePolicyController.batchDeletePolicies → CompliancePolicyServiceImpl.batchDeletePolicies | — | — | — | 1 |
| 14 | `POST /api/admin/operations/compliance-policies/consents` | `CompliancePolicyController.savePolicyConsent` | CompliancePolicyController.savePolicyConsent → CompliancePolicyServiceImpl.savePolicyConsent | — | — | — | 1 |
| 15 | `GET /api/admin/operations/compliance-policies/consents/user/{userId}` | `CompliancePolicyController.getUserPolicyConsents` | CompliancePolicyController.getUserPolicyConsents → CompliancePolicyServiceImpl.getUserPolicyConsents | — | — | — | 1 |
| 16 | `GET /api/admin/operations/compliance-policies/consents` | `CompliancePolicyController.getAllPolicyConsents` | CompliancePolicyController.getAllPolicyConsents → CompliancePolicyServiceImpl.getAllPolicyConsents | — | — | — | 1 |
| 17 | `POST /api/compliance/pet-chip` | `PetChipController.createChip` | PetChipController.createChip → PetChipController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 7 个方法 | — | — | — | 1 |
| 18 | `GET /api/compliance/pet-chip/{id}` | `PetChipController.getChip` | PetChipController.getChip → PetChipController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 5 个方法 → BaseMapper.selectById[READ] | pet_chip | — | DB读 | 1 |
| 19 | `GET /api/compliance/pet-chip/code/{chipCode}` | `PetChipController.getChipByCode` | PetChipController.getChipByCode → PetChipController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 6 个方法 | — | — | — | 1 |
| 20 | `PUT /api/compliance/pet-chip/{id}` | `PetChipController.updateChip` | PetChipController.updateChip → PetChipController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 5 个方法 → BaseMapper.selectById[READ] | pet_chip | — | DB写、DB读 | 1 |
| 21 | `DELETE /api/compliance/pet-chip/{id}` | `PetChipController.deleteChip` | PetChipController.deleteChip → PetChipController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 4 个方法 → BaseMapper.selectById[READ] | pet_chip | — | DB写、DB读 | 1 |
| 22 | `POST /api/compliance/pet-identity` | `PetIdentityController.createPetIdentity` | PetIdentityController.createPetIdentity → PetIdentityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 6 个方法 | — | — | — | 1 |
| 23 | `GET /api/compliance/pet-identity/{id}` | `PetIdentityController.getPetIdentity` | PetIdentityController.getPetIdentity → PetIdentityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 6 个方法 | — | — | — | 1 |
| 24 | `PUT /api/compliance/pet-identity/{id}` | `PetIdentityController.updatePetIdentity` | PetIdentityController.updatePetIdentity → PetIdentityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 7 个方法 | — | — | — | 1 |
| 25 | `DELETE /api/compliance/pet-identity/{id}` | `PetIdentityController.deletePetIdentity` | PetIdentityController.deletePetIdentity → PetIdentityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 6 个方法 | — | — | — | 1 |
| 26 | `GET /api/compliance/pet-identity/search` | `PetIdentityController.searchPetIdentities` | PetIdentityController.searchPetIdentities → PetIdentityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 5 个方法 → BaseMapper.selectList[READ] | pet_identity | — | DB读 | 1 |
| 27 | `POST /api/compliance/pet-identity/{id}/chip` | `PetIdentityController.addChipInfo` | PetIdentityController.addChipInfo → PetIdentityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 7 个方法 | — | — | — | 1 |
| 28 | `GET /api/compliance/pet-identity/{id}/archive` | `PetIdentityController.generateArchive` | PetIdentityController.generateArchive → PetIdentityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 6 个方法 | — | — | — | 1 |
| 29 | `PUT /api/compliance/pet-identity/{id}/lost` | `PetIdentityController.registerLost` | PetIdentityController.registerLost → PetIdentityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 7 个方法 | — | — | — | 1 |
| 30 | `POST /api/compliance/pet-immunity` | `PetImmunityController.addImmunity` | PetImmunityController.addImmunity → PetImmunityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 6 个方法 | — | — | — | 1 |
| 31 | `GET /api/compliance/pet-immunity/pet/{petId}` | `PetImmunityController.getImmunitiesByPetId` | PetImmunityController.getImmunitiesByPetId → PetImmunityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 6 个方法 | — | — | — | 1 |
| 32 | `GET /api/compliance/pet-immunity/due` | `PetImmunityController.getDueImmunities` | PetImmunityController.getDueImmunities → PetImmunityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 6 个方法 | — | — | — | 1 |
| 33 | `PUT /api/compliance/pet-immunity/{id}` | `PetImmunityController.updateImmunity` | PetImmunityController.updateImmunity → PetImmunityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 6 个方法 → BaseMapper.selectById[READ] | pet_immunity | — | DB读 | 1 |
| 34 | `DELETE /api/compliance/pet-immunity/{id}` | `PetImmunityController.deleteImmunity` | PetImmunityController.deleteImmunity → PetImmunityController.getUserIdFromToken → TokenService.getUserIdFromToken → 等 4 个方法 → BaseMapper.selectById[READ] | pet_immunity | — | DB写、DB读 | 1 |
| 35 | `GET /api/admin/operations/privacy-configs` | `PrivacyConfigController.getAllConfigs` | PrivacyConfigController.getAllConfigs → PrivacyConfigServiceImpl.getAllConfigs | — | — | — | 1 |
| 36 | `GET /api/admin/operations/privacy-configs/{id}` | `PrivacyConfigController.getConfigById` | PrivacyConfigController.getConfigById → PrivacyConfigServiceImpl.getConfigById | — | — | — | 1 |
| 37 | `POST /api/admin/operations/privacy-configs` | `PrivacyConfigController.createConfig` | PrivacyConfigController.createConfig → PrivacyConfigServiceImpl.createConfig | — | — | — | 1 |
| 38 | `PUT /api/admin/operations/privacy-configs/{id}` | `PrivacyConfigController.updateConfig` | PrivacyConfigController.updateConfig → PrivacyConfigServiceImpl.updateConfig | — | — | — | 1 |
| 39 | `DELETE /api/admin/operations/privacy-configs/{id}` | `PrivacyConfigController.deleteConfig` | PrivacyConfigController.deleteConfig → PrivacyConfigServiceImpl.deleteConfig | — | — | — | 1 |
| 40 | `GET /api/admin/operations/privacy-configs/type/{configType}` | `PrivacyConfigController.getConfigsByType` | PrivacyConfigController.getConfigsByType → PrivacyConfigServiceImpl.getConfigsByType | — | — | — | 1 |
| 41 | `GET /api/admin/operations/privacy-configs/key/{configKey}` | `PrivacyConfigController.getConfigByKey` | PrivacyConfigController.getConfigByKey → PrivacyConfigServiceImpl.getConfigByKey | — | — | — | 1 |
| 42 | `DELETE /api/admin/operations/privacy-configs/batch` | `PrivacyConfigController.batchDeleteConfigs` | PrivacyConfigController.batchDeleteConfigs → PrivacyConfigServiceImpl.batchDeleteConfigs | — | — | — | 1 |
| 43 | `POST /api/admin/operations/privacy-configs/consents` | `PrivacyConfigController.saveConsent` | PrivacyConfigController.saveConsent → PrivacyConfigServiceImpl.saveConsent | — | — | — | 1 |
| 44 | `GET /api/admin/operations/privacy-configs/consents/user/{userId}` | `PrivacyConfigController.getUserConsents` | PrivacyConfigController.getUserConsents → PrivacyConfigServiceImpl.getUserConsents | — | — | — | 1 |
| 45 | `GET /api/admin/operations/privacy-configs/consents` | `PrivacyConfigController.getAllConsents` | PrivacyConfigController.getAllConsents → PrivacyConfigServiceImpl.getAllConsents | — | — | — | 1 |
| 46 | `POST /api/admin/operations/privacy-configs/consents/{id}/withdraw` | `PrivacyConfigController.withdrawConsent` | PrivacyConfigController.withdrawConsent → PrivacyConfigServiceImpl.withdrawConsent | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `POST /api/v1/compliance/check` — 合规检查：对业务数据进行合规性检查

- **接口标识**：`POST /api/v1/compliance/check`（Controller：`ComplianceController.checkCompliance`，`src/main/java/com/petshop/controller/ComplianceController.java:27`；方法头行 `28`）
- **模块/用途**：`compliance`；合规检查：对业务数据进行合规性检查
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ComplianceController.checkCompliance`（`src/main/java/com/petshop/controller/ComplianceController.java:28`）
  - `ComplianceServiceImpl.checkCompliance`（`src/main/java/com/petshop/service/impl/ComplianceServiceImpl.java:17`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ComplianceController.checkCompliance` → `ComplianceServiceImpl.checkCompliance` [遗留核心业务]（ComplianceController:30）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ComplianceServiceImpl.checkCompliance`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 30 行）：`return complianceService.checkCompliance(request);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return complianceService.checkCompliance(request);
```

`ComplianceServiceImpl.checkCompliance`（`src/main/java/com/petshop/service/impl/ComplianceServiceImpl.java:17`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ComplianceServiceImpl.checkCompliance），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `POST /api/v1/compliance/report` — 生成合规报告：生成指定时间范围内的合规报告

- **接口标识**：`POST /api/v1/compliance/report`（Controller：`ComplianceController.generateComplianceReport`，`src/main/java/com/petshop/controller/ComplianceController.java:34`；方法头行 `36`）
- **模块/用途**：`compliance`；生成合规报告：生成指定时间范围内的合规报告
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ComplianceController.generateComplianceReport`（`src/main/java/com/petshop/controller/ComplianceController.java:36`）
  - `ComplianceServiceImpl.generateComplianceReport`（`src/main/java/com/petshop/service/impl/ComplianceServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ComplianceController.generateComplianceReport` → `ComplianceServiceImpl.generateComplianceReport` [遗留核心业务]（ComplianceController:38）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ComplianceServiceImpl.generateComplianceReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 38 行）：`return complianceService.generateComplianceReport(request);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return complianceService.generateComplianceReport(request);
```

`ComplianceServiceImpl.generateComplianceReport`（`src/main/java/com/petshop/service/impl/ComplianceServiceImpl.java:22`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ComplianceServiceImpl.generateComplianceReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `GET /api/v1/compliance/region/{regionCode}` — 获取区域合规配置：获取指定区域的合规配置列表

- **接口标识**：`GET /api/v1/compliance/region/{regionCode}`（Controller：`ComplianceController.getComplianceByRegion`，`src/main/java/com/petshop/controller/ComplianceController.java:42`；方法头行 `43`）
- **模块/用途**：`compliance`；获取区域合规配置：获取指定区域的合规配置列表
- **返回类型**：`ApiResponse<List<RegionCompliance>>`

**主要调用链**

- `ComplianceController.getComplianceByRegion`（`src/main/java/com/petshop/controller/ComplianceController.java:43`）
  - `ComplianceServiceImpl.getComplianceByRegion`（`src/main/java/com/petshop/service/impl/ComplianceServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ComplianceController.getComplianceByRegion` → `ComplianceServiceImpl.getComplianceByRegion` [遗留核心业务]（ComplianceController:46）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ComplianceServiceImpl.getComplianceByRegion`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 46 行）：`return complianceService.getComplianceByRegion(regionCode);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return complianceService.getComplianceByRegion(regionCode);
```

`ComplianceServiceImpl.getComplianceByRegion`（`src/main/java/com/petshop/service/impl/ComplianceServiceImpl.java:27`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ComplianceServiceImpl.getComplianceByRegion），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `PUT /api/v1/compliance/{id}` — 更新合规配置：更新合规配置的规则内容

- **接口标识**：`PUT /api/v1/compliance/{id}`（Controller：`ComplianceController.updateComplianceConfig`，`src/main/java/com/petshop/controller/ComplianceController.java:50`；方法头行 `52`）
- **模块/用途**：`compliance`；更新合规配置：更新合规配置的规则内容
- **返回类型**：`ApiResponse<RegionCompliance>`

**主要调用链**

- `ComplianceController.updateComplianceConfig`（`src/main/java/com/petshop/controller/ComplianceController.java:52`）
  - `ComplianceServiceImpl.updateComplianceConfig`（`src/main/java/com/petshop/service/impl/ComplianceServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ComplianceController.updateComplianceConfig` → `ComplianceServiceImpl.updateComplianceConfig` [遗留核心业务]（ComplianceController:55）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ComplianceServiceImpl.updateComplianceConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 55 行）：`return complianceService.updateComplianceConfig(id, rules);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return complianceService.updateComplianceConfig(id, rules);
```

`ComplianceServiceImpl.updateComplianceConfig`（`src/main/java/com/petshop/service/impl/ComplianceServiceImpl.java:32`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ComplianceServiceImpl.updateComplianceConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `GET /api/admin/operations/compliance-policies` — 获取合规政策列表：获取所有合规政策列表

- **接口标识**：`GET /api/admin/operations/compliance-policies`（Controller：`CompliancePolicyController.getAllPolicies`，`src/main/java/com/petshop/controller/CompliancePolicyController.java:31`；方法头行 `33`）
- **模块/用途**：`compliance`；获取合规政策列表：获取所有合规政策列表
- **返回类型**：`ResponseEntity<ApiResponse<List<CompliancePolicyDTO>>>`

**主要调用链**

- `CompliancePolicyController.getAllPolicies`（`src/main/java/com/petshop/controller/CompliancePolicyController.java:33`）
  - `CompliancePolicyServiceImpl.getAllPolicies`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CompliancePolicyController.getAllPolicies` → `CompliancePolicyServiceImpl.getAllPolicies` [遗留核心业务]（CompliancePolicyController:35）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CompliancePolicyServiceImpl.getAllPolicies`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CompliancePolicyController.getAllPolicies:38` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取合规政策列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 36 行）：`return ResponseEntity.ok(ApiResponse.success("获取合规政策列表成功", policies));`
  - Controller 返回（第 38 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取合规政策列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<CompliancePolicyDTO> policies = compliancePolicyService.getAllPolicies();
            return ResponseEntity.ok(ApiResponse.success("获取合规政策列表成功", policies));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取合规政策列表失败：" + e.getMessage()));
        }
```

`CompliancePolicyServiceImpl.getAllPolicies`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:20`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CompliancePolicyServiceImpl.getAllPolicies），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `GET /api/admin/operations/compliance-policies/{id}` — 根据 ID 获取合规政策：根据政策 ID 获取详细信息

- **接口标识**：`GET /api/admin/operations/compliance-policies/{id}`（Controller：`CompliancePolicyController.getPolicyById`，`src/main/java/com/petshop/controller/CompliancePolicyController.java:44`；方法头行 `46`）
- **模块/用途**：`compliance`；根据 ID 获取合规政策：根据政策 ID 获取详细信息
- **返回类型**：`ResponseEntity<ApiResponse<CompliancePolicyDTO>>`

**主要调用链**

- `CompliancePolicyController.getPolicyById`（`src/main/java/com/petshop/controller/CompliancePolicyController.java:46`）
  - `CompliancePolicyServiceImpl.getPolicyById`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CompliancePolicyController.getPolicyById` → `CompliancePolicyServiceImpl.getPolicyById` [遗留核心业务]（CompliancePolicyController:49）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CompliancePolicyServiceImpl.getPolicyById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CompliancePolicyController.getPolicyById:52` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取合规政策详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 50 行）：`return ResponseEntity.ok(ApiResponse.success("获取合规政策详情成功", policy));`
  - Controller 返回（第 52 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取合规政策详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            CompliancePolicyDTO policy = compliancePolicyService.getPolicyById(id);
            return ResponseEntity.ok(ApiResponse.success("获取合规政策详情成功", policy));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取合规政策详情失败：" + e.getMessage()));
        }
```

`CompliancePolicyServiceImpl.getPolicyById`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:25`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CompliancePolicyServiceImpl.getPolicyById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `POST /api/admin/operations/compliance-policies` — 创建合规政策：添加新的合规政策

- **接口标识**：`POST /api/admin/operations/compliance-policies`（Controller：`CompliancePolicyController.createPolicy`，`src/main/java/com/petshop/controller/CompliancePolicyController.java:58`；方法头行 `60`）
- **模块/用途**：`compliance`；创建合规政策：添加新的合规政策
- **返回类型**：`ResponseEntity<ApiResponse<CompliancePolicyDTO>>`

**主要调用链**

- `CompliancePolicyController.createPolicy`（`src/main/java/com/petshop/controller/CompliancePolicyController.java:60`）
  - `CompliancePolicyServiceImpl.createPolicy`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CompliancePolicyController.createPolicy` → `CompliancePolicyServiceImpl.createPolicy` [遗留核心业务]（CompliancePolicyController:63）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CompliancePolicyServiceImpl.createPolicy`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；dto: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CompliancePolicyController.createPolicy:66` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "创建合规政策失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 64 行）：`return ResponseEntity.ok(ApiResponse.success("合规政策创建成功", policy));`
  - Controller 返回（第 66 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "创建合规政策失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            CompliancePolicyDTO policy = compliancePolicyService.createPolicy(dto);
            return ResponseEntity.ok(ApiResponse.success("合规政策创建成功", policy));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建合规政策失败：" + e.getMessage()));
        }
```

`CompliancePolicyServiceImpl.createPolicy`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:30`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CompliancePolicyServiceImpl.createPolicy），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `PUT /api/admin/operations/compliance-policies/{id}` — 更新合规政策：更新合规政策信息

- **接口标识**：`PUT /api/admin/operations/compliance-policies/{id}`（Controller：`CompliancePolicyController.updatePolicy`，`src/main/java/com/petshop/controller/CompliancePolicyController.java:72`；方法头行 `74`）
- **模块/用途**：`compliance`；更新合规政策：更新合规政策信息
- **返回类型**：`ResponseEntity<ApiResponse<CompliancePolicyDTO>>`

**主要调用链**

- `CompliancePolicyController.updatePolicy`（`src/main/java/com/petshop/controller/CompliancePolicyController.java:74`）
  - `CompliancePolicyServiceImpl.updatePolicy`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CompliancePolicyController.updatePolicy` → `CompliancePolicyServiceImpl.updatePolicy` [遗留核心业务]（CompliancePolicyController:78）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CompliancePolicyServiceImpl.updatePolicy`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；dto: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CompliancePolicyController.updatePolicy:81` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "更新合规政策失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return ResponseEntity.ok(ApiResponse.success("合规政策更新成功", policy));`
  - Controller 返回（第 81 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "更新合规政策失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            CompliancePolicyDTO policy = compliancePolicyService.updatePolicy(id, dto);
            return ResponseEntity.ok(ApiResponse.success("合规政策更新成功", policy));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新合规政策失败：" + e.getMessage()));
        }
```

`CompliancePolicyServiceImpl.updatePolicy`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:35`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CompliancePolicyServiceImpl.updatePolicy），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `DELETE /api/admin/operations/compliance-policies/{id}` — 删除合规政策：删除指定的合规政策

- **接口标识**：`DELETE /api/admin/operations/compliance-policies/{id}`（Controller：`CompliancePolicyController.deletePolicy`，`src/main/java/com/petshop/controller/CompliancePolicyController.java:87`；方法头行 `89`）
- **模块/用途**：`compliance`；删除合规政策：删除指定的合规政策
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `CompliancePolicyController.deletePolicy`（`src/main/java/com/petshop/controller/CompliancePolicyController.java:89`）
  - `CompliancePolicyServiceImpl.deletePolicy`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CompliancePolicyController.deletePolicy` → `CompliancePolicyServiceImpl.deletePolicy` [遗留核心业务]（CompliancePolicyController:92）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CompliancePolicyServiceImpl.deletePolicy`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CompliancePolicyController.deletePolicy:95` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "删除合规政策失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return ResponseEntity.ok(ApiResponse.success("合规政策删除成功", null));`
  - Controller 返回（第 95 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "删除合规政策失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            compliancePolicyService.deletePolicy(id);
            return ResponseEntity.ok(ApiResponse.success("合规政策删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除合规政策失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CompliancePolicyServiceImpl.deletePolicy），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `GET /api/admin/operations/compliance-policies/type/{policyType}` — 根据类型获取合规政策：根据政策类型获取合规政策列表

- **接口标识**：`GET /api/admin/operations/compliance-policies/type/{policyType}`（Controller：`CompliancePolicyController.getPoliciesByType`，`src/main/java/com/petshop/controller/CompliancePolicyController.java:101`；方法头行 `103`）
- **模块/用途**：`compliance`；根据类型获取合规政策：根据政策类型获取合规政策列表
- **返回类型**：`ResponseEntity<ApiResponse<List<CompliancePolicyDTO>>>`

**主要调用链**

- `CompliancePolicyController.getPoliciesByType`（`src/main/java/com/petshop/controller/CompliancePolicyController.java:103`）
  - `CompliancePolicyServiceImpl.getPoliciesByType`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CompliancePolicyController.getPoliciesByType` → `CompliancePolicyServiceImpl.getPoliciesByType` [遗留核心业务]（CompliancePolicyController:106）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CompliancePolicyServiceImpl.getPoliciesByType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CompliancePolicyController.getPoliciesByType:109` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取合规政策列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 107 行）：`return ResponseEntity.ok(ApiResponse.success("获取合规政策列表成功", policies));`
  - Controller 返回（第 109 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取合规政策列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<CompliancePolicyDTO> policies = compliancePolicyService.getPoliciesByType(policyType);
            return ResponseEntity.ok(ApiResponse.success("获取合规政策列表成功", policies));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取合规政策列表失败：" + e.getMessage()));
        }
```

`CompliancePolicyServiceImpl.getPoliciesByType`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:45`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CompliancePolicyServiceImpl.getPoliciesByType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `POST /api/admin/operations/compliance-policies/{id}/publish` — 发布合规政策：发布指定的合规政策

- **接口标识**：`POST /api/admin/operations/compliance-policies/{id}/publish`（Controller：`CompliancePolicyController.publishPolicy`，`src/main/java/com/petshop/controller/CompliancePolicyController.java:115`；方法头行 `117`）
- **模块/用途**：`compliance`；发布合规政策：发布指定的合规政策
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `CompliancePolicyController.publishPolicy`（`src/main/java/com/petshop/controller/CompliancePolicyController.java:117`）
  - `CompliancePolicyServiceImpl.publishPolicy`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CompliancePolicyController.publishPolicy` → `CompliancePolicyServiceImpl.publishPolicy` [遗留核心业务]（CompliancePolicyController:120）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CompliancePolicyServiceImpl.publishPolicy`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CompliancePolicyController.publishPolicy:123` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "发布合规政策失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 121 行）：`return ResponseEntity.ok(ApiResponse.success("合规政策发布成功", null));`
  - Controller 返回（第 123 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "发布合规政策失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            compliancePolicyService.publishPolicy(id);
            return ResponseEntity.ok(ApiResponse.success("合规政策发布成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "发布合规政策失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CompliancePolicyServiceImpl.publishPolicy），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `GET /api/admin/operations/compliance-policies/latest/{policyType}` — 获取最新政策：根据类型获取最新的合规政策

- **接口标识**：`GET /api/admin/operations/compliance-policies/latest/{policyType}`（Controller：`CompliancePolicyController.getLatestPolicyByType`，`src/main/java/com/petshop/controller/CompliancePolicyController.java:129`；方法头行 `130`）
- **模块/用途**：`compliance`；获取最新政策：根据类型获取最新的合规政策
- **返回类型**：`ResponseEntity<ApiResponse<CompliancePolicyDTO>>`

**主要调用链**

- `CompliancePolicyController.getLatestPolicyByType`（`src/main/java/com/petshop/controller/CompliancePolicyController.java:130`）
  - `CompliancePolicyServiceImpl.getLatestPolicyByType`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:70`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CompliancePolicyController.getLatestPolicyByType` → `CompliancePolicyServiceImpl.getLatestPolicyByType` [遗留核心业务]（CompliancePolicyController:133）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CompliancePolicyServiceImpl.getLatestPolicyByType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CompliancePolicyController.getLatestPolicyByType:136` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取最新合规政策失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 134 行）：`return ResponseEntity.ok(ApiResponse.success("获取最新合规政策成功", policy));`
  - Controller 返回（第 136 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取最新合规政策失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            CompliancePolicyDTO policy = compliancePolicyService.getLatestPolicyByType(policyType);
            return ResponseEntity.ok(ApiResponse.success("获取最新合规政策成功", policy));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取最新合规政策失败：" + e.getMessage()));
        }
```

`CompliancePolicyServiceImpl.getLatestPolicyByType`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:70`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CompliancePolicyServiceImpl.getLatestPolicyByType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `DELETE /api/admin/operations/compliance-policies/batch` — 批量删除合规政策：批量删除合规政策

- **接口标识**：`DELETE /api/admin/operations/compliance-policies/batch`（Controller：`CompliancePolicyController.batchDeletePolicies`，`src/main/java/com/petshop/controller/CompliancePolicyController.java:142`；方法头行 `144`）
- **模块/用途**：`compliance`；批量删除合规政策：批量删除合规政策
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `CompliancePolicyController.batchDeletePolicies`（`src/main/java/com/petshop/controller/CompliancePolicyController.java:144`）
  - `CompliancePolicyServiceImpl.batchDeletePolicies`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:75`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CompliancePolicyController.batchDeletePolicies` → `CompliancePolicyServiceImpl.batchDeletePolicies` [遗留核心业务]（CompliancePolicyController:147）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CompliancePolicyServiceImpl.batchDeletePolicies`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CompliancePolicyController.batchDeletePolicies:150` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "批量删除合规政策失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 148 行）：`return ResponseEntity.ok(ApiResponse.success("批量删除合规政策成功", null));`
  - Controller 返回（第 150 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "批量删除合规政策失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            compliancePolicyService.batchDeletePolicies(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除合规政策成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "批量删除合规政策失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CompliancePolicyServiceImpl.batchDeletePolicies），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `POST /api/admin/operations/compliance-policies/consents` — 保存政策同意：保存用户对合规政策的同意

- **接口标识**：`POST /api/admin/operations/compliance-policies/consents`（Controller：`CompliancePolicyController.savePolicyConsent`，`src/main/java/com/petshop/controller/CompliancePolicyController.java:156`；方法头行 `157`）
- **模块/用途**：`compliance`；保存政策同意：保存用户对合规政策的同意
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `CompliancePolicyController.savePolicyConsent`（`src/main/java/com/petshop/controller/CompliancePolicyController.java:157`）
  - `CompliancePolicyServiceImpl.savePolicyConsent`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:60`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CompliancePolicyController.savePolicyConsent` → `CompliancePolicyServiceImpl.savePolicyConsent` [遗留核心业务]（CompliancePolicyController:160）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CompliancePolicyServiceImpl.savePolicyConsent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；dto: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CompliancePolicyController.savePolicyConsent:163` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "保存政策同意失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 161 行）：`return ResponseEntity.ok(ApiResponse.success("保存政策同意成功", null));`
  - Controller 返回（第 163 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "保存政策同意失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            compliancePolicyService.savePolicyConsent(dto);
            return ResponseEntity.ok(ApiResponse.success("保存政策同意成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "保存政策同意失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CompliancePolicyServiceImpl.savePolicyConsent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `GET /api/admin/operations/compliance-policies/consents/user/{userId}` — 获取用户的政策同意记录：获取指定用户的所有政策同意记录

- **接口标识**：`GET /api/admin/operations/compliance-policies/consents/user/{userId}`（Controller：`CompliancePolicyController.getUserPolicyConsents`，`src/main/java/com/petshop/controller/CompliancePolicyController.java:169`；方法头行 `171`）
- **模块/用途**：`compliance`；获取用户的政策同意记录：获取指定用户的所有政策同意记录
- **返回类型**：`ResponseEntity<ApiResponse<List<PolicyConsentDTO>>>`

**主要调用链**

- `CompliancePolicyController.getUserPolicyConsents`（`src/main/java/com/petshop/controller/CompliancePolicyController.java:171`）
  - `CompliancePolicyServiceImpl.getUserPolicyConsents`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:55`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CompliancePolicyController.getUserPolicyConsents` → `CompliancePolicyServiceImpl.getUserPolicyConsents` [遗留核心业务]（CompliancePolicyController:174）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CompliancePolicyServiceImpl.getUserPolicyConsents`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CompliancePolicyController.getUserPolicyConsents:177` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取用户政策同意记录失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 175 行）：`return ResponseEntity.ok(ApiResponse.success("获取用户政策同意记录成功", consents));`
  - Controller 返回（第 177 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取用户政策同意记录失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<PolicyConsentDTO> consents = compliancePolicyService.getUserPolicyConsents(userId);
            return ResponseEntity.ok(ApiResponse.success("获取用户政策同意记录成功", consents));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取用户政策同意记录失败：" + e.getMessage()));
        }
```

`CompliancePolicyServiceImpl.getUserPolicyConsents`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:55`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CompliancePolicyServiceImpl.getUserPolicyConsents），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `GET /api/admin/operations/compliance-policies/consents` — 获取所有政策同意记录：获取所有用户的政策同意记录

- **接口标识**：`GET /api/admin/operations/compliance-policies/consents`（Controller：`CompliancePolicyController.getAllPolicyConsents`，`src/main/java/com/petshop/controller/CompliancePolicyController.java:183`；方法头行 `185`）
- **模块/用途**：`compliance`；获取所有政策同意记录：获取所有用户的政策同意记录
- **返回类型**：`ResponseEntity<ApiResponse<List<PolicyConsentDTO>>>`

**主要调用链**

- `CompliancePolicyController.getAllPolicyConsents`（`src/main/java/com/petshop/controller/CompliancePolicyController.java:185`）
  - `CompliancePolicyServiceImpl.getAllPolicyConsents`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:65`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CompliancePolicyController.getAllPolicyConsents` → `CompliancePolicyServiceImpl.getAllPolicyConsents` [遗留核心业务]（CompliancePolicyController:187）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CompliancePolicyServiceImpl.getAllPolicyConsents`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `CompliancePolicyController.getAllPolicyConsents:190` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取所有政策同意记录失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 188 行）：`return ResponseEntity.ok(ApiResponse.success("获取所有政策同意记录成功", consents));`
  - Controller 返回（第 190 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取所有政策同意记录失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<PolicyConsentDTO> consents = compliancePolicyService.getAllPolicyConsents();
            return ResponseEntity.ok(ApiResponse.success("获取所有政策同意记录成功", consents));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取所有政策同意记录失败：" + e.getMessage()));
        }
```

`CompliancePolicyServiceImpl.getAllPolicyConsents`（`src/main/java/com/petshop/service/impl/CompliancePolicyServiceImpl.java:65`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CompliancePolicyServiceImpl.getAllPolicyConsents），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `POST /api/compliance/pet-chip` — 录入芯片：创建新的宠物芯片记录

- **接口标识**：`POST /api/compliance/pet-chip`（Controller：`PetChipController.createChip`，`src/main/java/com/petshop/controller/PetChipController.java:43`；方法头行 `45`）
- **模块/用途**：`compliance`；录入芯片：创建新的宠物芯片记录
- **返回类型**：`ApiResponse<PetChipDTO>`

**主要调用链**

- `PetChipController.createChip`（`src/main/java/com/petshop/controller/PetChipController.java:45`）
  - `PetChipController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetChipController.java:215`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `PetChipServiceImpl.validateChipCode`（`src/main/java/com/petshop/service/impl/PetChipServiceImpl.java:17`）
  - `PetChipServiceImpl.create`（`src/main/java/com/petshop/service/impl/PetChipServiceImpl.java:32`）
  - `PetChipController.convertToDTO`（`src/main/java/com/petshop/controller/PetChipController.java:230`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetChipController.createChip` → `PetChipController.getUserIdFromToken` [遗留核心业务]（PetChipController:49）；`PetChipController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetChipController:219）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetChipController.createChip` → `PetChipServiceImpl.validateChipCode` [遗留核心业务]（PetChipController:54）；`PetChipController.createChip` → `PetChipServiceImpl.create` [遗留核心业务]（PetChipController:62）；`PetChipController.createChip` → `PetChipController.convertToDTO` [遗留核心业务]（PetChipController:63）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetChipServiceImpl.validateChipCode`、`PetChipServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetChipController.createChip:50）；当 `!(Boolean) validationResult.get("valid")` 时 → `return ApiResponse.error(400, "芯片编码格式不正确，应为 15 位数字")`（PetChipController.createChip:55）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetChipController.createChip:50` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetChipController.createChip:55` `!(Boolean) validationResult.get("valid")` → `return ApiResponse.error(400, "芯片编码格式不正确，应为 15 位数字")`
  - [分支] `PetChipController.getUserIdFromToken:217` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetChipController.createChip:51` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetChipController.createChip:56` 错误返回：`return ApiResponse.error(400, "芯片编码格式不正确，应为 15 位数字");`
  - `PetChipController.createChip:68` 错误返回：`return ApiResponse.error(400, e.getMessage());`
  - `PetChipController.createChip:71` 错误返回：`return ApiResponse.error("录入失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 51 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 56 行）：`return ApiResponse.error(400, "芯片编码格式不正确，应为 15 位数字");`
  - Controller 返回（第 65 行）：`return ApiResponse.success("芯片录入成功", dto);`
  - Controller 返回（第 68 行）：`return ApiResponse.error(400, e.getMessage());`
  - Controller 返回（第 71 行）：`return ApiResponse.error("录入失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            Map<String, Object> validationResult = petChipService.validateChipCode(petChip.getChipCode());
            if (!(Boolean) validationResult.get("valid")) {
                return ApiResponse.error(400, "芯片编码格式不正确，应为 15 位数字");
            }

            petChip.setCreatedAt(LocalDateTime.now());
            petChip.setUpdatedAt(LocalDateTime.now());

            PetChip created = petChipService.create(petChip);
            PetChipDTO dto = convertToDTO(created);

            return ApiResponse.success("芯片录入成功", dto);
        } catch (IllegalArgumentException e) {
            return ApiResponse.error(400, e.getMessage());
        } catch (Exception e) {
            return ApiResponse.error("录入失败：" + e.getMessage());
        }
```

`PetChipServiceImpl.validateChipCode`（`src/main/java/com/petshop/service/impl/PetChipServiceImpl.java:17`；方法体共 1 行）：

```java
        return Map.of();
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetChipServiceImpl.validateChipCode、PetChipServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `GET /api/compliance/pet-chip/{id}` — 查询芯片：根据 ID 查询芯片信息

- **接口标识**：`GET /api/compliance/pet-chip/{id}`（Controller：`PetChipController.getChip`，`src/main/java/com/petshop/controller/PetChipController.java:82`；方法头行 `84`）
- **模块/用途**：`compliance`；查询芯片：根据 ID 查询芯片信息
- **返回类型**：`ApiResponse<PetChipDTO>`

**主要调用链**

- `PetChipController.getChip`（`src/main/java/com/petshop/controller/PetChipController.java:84`）
  - `PetChipController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetChipController.java:215`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `BaseMapper.selectById` **[READ]** 表 `pet_chip`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/PetChipServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/PetChipController.java:84）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `PetChipController.convertToDTO`（`src/main/java/com/petshop/controller/PetChipController.java:230`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`pet_chip`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetChipController.getChip` → `PetChipController.getUserIdFromToken` [遗留核心业务]（PetChipController:88）；`PetChipController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetChipController:219）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetChipController.getChip` → `PetChipController.convertToDTO` [遗留核心业务]（PetChipController:98）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`BaseMapper.selectById` 查 `pet_chip`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetChipController.getChip:89）；当 `petChip == null` 时 → `return ApiResponse.error(404, "芯片信息不存在")`（PetChipController.getChip:94）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetChipController.getChip:89` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetChipController.getChip:94` `petChip == null` → `return ApiResponse.error(404, "芯片信息不存在")`
  - [分支] `PetChipController.getUserIdFromToken:217` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetChipController.getChip:90` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetChipController.getChip:95` 错误返回：`return ApiResponse.error(404, "芯片信息不存在");`
  - `PetChipController.getChip:102` 错误返回：`return ApiResponse.error("查询失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 90 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 95 行）：`return ApiResponse.error(404, "芯片信息不存在");`
  - Controller 返回（第 99 行）：`return ApiResponse.success(dto);`
  - Controller 返回（第 102 行）：`return ApiResponse.error("查询失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetChip petChip = petChipService.getById(id);
            if (petChip == null) {
                return ApiResponse.error(404, "芯片信息不存在");
            }

            PetChipDTO dto = convertToDTO(petChip);
            return ApiResponse.success(dto);
        } catch (Exception e) {
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 19. `GET /api/compliance/pet-chip/code/{chipCode}` — 按编码查询芯片：根据芯片编码查询芯片信息

- **接口标识**：`GET /api/compliance/pet-chip/code/{chipCode}`（Controller：`PetChipController.getChipByCode`，`src/main/java/com/petshop/controller/PetChipController.java:113`；方法头行 `115`）
- **模块/用途**：`compliance`；按编码查询芯片：根据芯片编码查询芯片信息
- **返回类型**：`ApiResponse<PetChipDTO>`

**主要调用链**

- `PetChipController.getChipByCode`（`src/main/java/com/petshop/controller/PetChipController.java:115`）
  - `PetChipController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetChipController.java:215`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `PetChipServiceImpl.getChipByCode`（`src/main/java/com/petshop/service/impl/PetChipServiceImpl.java:22`）
  - `PetChipController.convertToDTO`（`src/main/java/com/petshop/controller/PetChipController.java:230`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetChipController.getChipByCode` → `PetChipController.getUserIdFromToken` [遗留核心业务]（PetChipController:119）；`PetChipController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetChipController:219）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetChipController.getChipByCode` → `PetChipServiceImpl.getChipByCode` [遗留核心业务]（PetChipController:124）；`PetChipController.getChipByCode` → `PetChipController.convertToDTO` [遗留核心业务]（PetChipController:129）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetChipServiceImpl.getChipByCode`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetChipController.getChipByCode:120）；当 `petChip == null` 时 → `return ApiResponse.error(404, "芯片信息不存在")`（PetChipController.getChipByCode:125）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetChipController.getChipByCode:120` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetChipController.getChipByCode:125` `petChip == null` → `return ApiResponse.error(404, "芯片信息不存在")`
  - [分支] `PetChipController.getUserIdFromToken:217` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetChipController.getChipByCode:121` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetChipController.getChipByCode:126` 错误返回：`return ApiResponse.error(404, "芯片信息不存在");`
  - `PetChipController.getChipByCode:133` 错误返回：`return ApiResponse.error("查询失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 121 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 126 行）：`return ApiResponse.error(404, "芯片信息不存在");`
  - Controller 返回（第 130 行）：`return ApiResponse.success(dto);`
  - Controller 返回（第 133 行）：`return ApiResponse.error("查询失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetChip petChip = petChipService.getChipByCode(chipCode);
            if (petChip == null) {
                return ApiResponse.error(404, "芯片信息不存在");
            }

            PetChipDTO dto = convertToDTO(petChip);
            return ApiResponse.success(dto);
        } catch (Exception e) {
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
```

`PetChipServiceImpl.getChipByCode`（`src/main/java/com/petshop/service/impl/PetChipServiceImpl.java:22`；方法体共 1 行）：

```java
        return null;
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetChipServiceImpl.getChipByCode），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `PUT /api/compliance/pet-chip/{id}` — 更新芯片：更新芯片信息

- **接口标识**：`PUT /api/compliance/pet-chip/{id}`（Controller：`PetChipController.updateChip`，`src/main/java/com/petshop/controller/PetChipController.java:145`；方法头行 `147`）
- **模块/用途**：`compliance`；更新芯片：更新芯片信息
- **返回类型**：`ApiResponse<PetChipDTO>`

**主要调用链**

- `PetChipController.updateChip`（`src/main/java/com/petshop/controller/PetChipController.java:147`）
  - `PetChipController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetChipController.java:215`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `BaseMapper.selectById` **[READ]** 表 `pet_chip`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/PetChipServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/PetChipController.java:147）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `BaseMapper.updateById` **[UPDATE]** 表 `pet_chip`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/controller/PetChipController.java:147（BaseMapper 内置方法）`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `BaseMapper.selectById` **[READ]** 表 `pet_chip`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/PetChipServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/PetChipController.java:147）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `PetChipController.convertToDTO`（`src/main/java/com/petshop/controller/PetChipController.java:230`）

- **可能产生的副作用**：`UPDATE` `pet_chip`（`BaseMapper.updateById`，字段：id、chipCode、createdAt、updatedAt）
- **关联数据表**：`pet_chip`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetChipController.updateChip` → `PetChipController.getUserIdFromToken` [遗留核心业务]（PetChipController:152）；`PetChipController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetChipController:219）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetChipController.updateChip` → `PetChipController.convertToDTO` [遗留核心业务]（PetChipController:169）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `pet_chip`：可写字段/赋值 [id、chipCode、createdAt、updatedAt]（PetChipController.updateChip 内变量 `petChip` 的 setter）；`BaseMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetChipController.updateChip:153）；当 `existing == null` 时 → `return ApiResponse.error(404, "芯片信息不存在")`（PetChipController.updateChip:158）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetChipController.updateChip:153` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetChipController.updateChip:158` `existing == null` → `return ApiResponse.error(404, "芯片信息不存在")`
  - [分支] `PetChipController.getUserIdFromToken:217` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetChipController.updateChip:154` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetChipController.updateChip:159` 错误返回：`return ApiResponse.error(404, "芯片信息不存在");`
  - `PetChipController.updateChip:174` 错误返回：`return ApiResponse.error("更新失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - `PetChipController.updateChip:167` → `BaseMapper.updateById` **UPDATE** `pet_chip`；字段：id、chipCode、createdAt、updatedAt（PetChipController.updateChip 内变量 `petChip` 的 setter）
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：写前存在同表查询：`BaseMapper.selectById`→`pet_chip`、`BaseMapper.selectById`→`pet_chip`；查重/重复分支：PetChipController.updateChip:158 `existing == null` → “芯片信息不存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：PetChipController.updateChip:158 `existing == null` → “芯片信息不存在”；SQL 脚本定义的唯一约束：`pet_chip` UNIQUE(chip_code)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`pet_chip` 先读后写（`BaseMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 154 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 159 行）：`return ApiResponse.error(404, "芯片信息不存在");`
  - Controller 返回（第 171 行）：`return ApiResponse.success("芯片信息更新成功", dto);`
  - Controller 返回（第 174 行）：`return ApiResponse.error("更新失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetChip existing = petChipService.getById(id);
            if (existing == null) {
                return ApiResponse.error(404, "芯片信息不存在");
            }

            petChip.setId(id);
            petChip.setChipCode(existing.getChipCode());
            petChip.setCreatedAt(existing.getCreatedAt());
            petChip.setUpdatedAt(LocalDateTime.now());

            petChipService.updateById(petChip);
            PetChip updated = petChipService.getById(id);
            PetChipDTO dto = convertToDTO(updated);

            return ApiResponse.success("芯片信息更新成功", dto);
        } catch (Exception e) {
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 21. `DELETE /api/compliance/pet-chip/{id}` — 删除芯片：删除芯片记录

- **接口标识**：`DELETE /api/compliance/pet-chip/{id}`（Controller：`PetChipController.deleteChip`，`src/main/java/com/petshop/controller/PetChipController.java:185`；方法头行 `187`）
- **模块/用途**：`compliance`；删除芯片：删除芯片记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PetChipController.deleteChip`（`src/main/java/com/petshop/controller/PetChipController.java:187`）
  - `PetChipController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetChipController.java:215`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `BaseMapper.selectById` **[READ]** 表 `pet_chip`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/PetChipServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/PetChipController.java:187）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `BaseMapper.deleteById` **[DELETE]** 表 `pet_chip`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/service/impl/PetChipServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/PetChipController.java:187）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：`DELETE` `pet_chip`（`BaseMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`pet_chip`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetChipController.deleteChip` → `PetChipController.getUserIdFromToken` [遗留核心业务]（PetChipController:191）；`PetChipController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetChipController:219）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：删除 `pet_chip`：物理删除（未发现 @TableLogic）；`BaseMapper.deleteById`。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetChipController.deleteChip:192）；当 `petChip == null` 时 → `return ApiResponse.error(404, "芯片信息不存在")`（PetChipController.deleteChip:197）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetChipController.deleteChip:192` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetChipController.deleteChip:197` `petChip == null` → `return ApiResponse.error(404, "芯片信息不存在")`
  - [分支] `PetChipController.getUserIdFromToken:217` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetChipController.deleteChip:193` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetChipController.deleteChip:198` 错误返回：`return ApiResponse.error(404, "芯片信息不存在");`
  - `PetChipController.deleteChip:205` 错误返回：`return ApiResponse.error("删除失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - `PetChipController.deleteChip:201` → `BaseMapper.deleteById` **DELETE** `pet_chip`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：写前存在同表查询：`BaseMapper.selectById`→`pet_chip`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`pet_chip` UNIQUE(chip_code)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`pet_chip` 先读后写（`BaseMapper.deleteById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 193 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 198 行）：`return ApiResponse.error(404, "芯片信息不存在");`
  - Controller 返回（第 202 行）：`return ApiResponse.success("删除成功", null);`
  - Controller 返回（第 205 行）：`return ApiResponse.error("删除失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetChip petChip = petChipService.getById(id);
            if (petChip == null) {
                return ApiResponse.error(404, "芯片信息不存在");
            }

            petChipService.removeById(id);
            return ApiResponse.success("删除成功", null);
        } catch (Exception e) {
            return ApiResponse.error("删除失败：" + e.getMessage());
        }
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 22. `POST /api/compliance/pet-identity` — 录入宠物身份：创建新的宠物身份档案

- **接口标识**：`POST /api/compliance/pet-identity`（Controller：`PetIdentityController.createPetIdentity`，`src/main/java/com/petshop/controller/PetIdentityController.java:45`；方法头行 `47`）
- **模块/用途**：`compliance`；录入宠物身份：创建新的宠物身份档案
- **返回类型**：`ApiResponse<PetIdentityDTO>`

**主要调用链**

- `PetIdentityController.createPetIdentity`（`src/main/java/com/petshop/controller/PetIdentityController.java:47`）
  - `PetIdentityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetIdentityController.java:386`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `PetIdentityServiceImpl.create`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:19`）
  - `PetIdentityController.convertToDTO`（`src/main/java/com/petshop/controller/PetIdentityController.java:401`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetIdentityController.createPetIdentity` → `PetIdentityController.getUserIdFromToken` [遗留核心业务]（PetIdentityController:51）；`PetIdentityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetIdentityController:390）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetIdentityController.createPetIdentity` → `PetIdentityServiceImpl.create` [遗留核心业务]（PetIdentityController:60）；`PetIdentityController.createPetIdentity` → `PetIdentityController.convertToDTO` [遗留核心业务]（PetIdentityController:61）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetIdentityServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetIdentityController.createPetIdentity:52）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetIdentityController.createPetIdentity:52` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [分支] `PetIdentityController.getUserIdFromToken:388` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetIdentityController.createPetIdentity:53` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetIdentityController.createPetIdentity:66` 错误返回：`return ApiResponse.error("录入失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 53 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 63 行）：`return ApiResponse.success("宠物身份录入成功", dto);`
  - Controller 返回（第 66 行）：`return ApiResponse.error("录入失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            petIdentity.setUserId(userId);
            petIdentity.setCreatedAt(LocalDateTime.now());
            petIdentity.setUpdatedAt(LocalDateTime.now());

            PetIdentity created = petIdentityService.create(petIdentity);
            PetIdentityDTO dto = convertToDTO(created);

            return ApiResponse.success("宠物身份录入成功", dto);
        } catch (Exception e) {
            return ApiResponse.error("录入失败：" + e.getMessage());
        }
```

`PetIdentityServiceImpl.create`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetIdentityServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `GET /api/compliance/pet-identity/{id}` — 查询宠物身份：根据 ID 查询宠物身份档案详情

- **接口标识**：`GET /api/compliance/pet-identity/{id}`（Controller：`PetIdentityController.getPetIdentity`，`src/main/java/com/petshop/controller/PetIdentityController.java:77`；方法头行 `79`）
- **模块/用途**：`compliance`；查询宠物身份：根据 ID 查询宠物身份档案详情
- **返回类型**：`ApiResponse<PetIdentityDTO>`

**主要调用链**

- `PetIdentityController.getPetIdentity`（`src/main/java/com/petshop/controller/PetIdentityController.java:79`）
  - `PetIdentityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetIdentityController.java:386`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `PetIdentityServiceImpl.findById`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:24`）
  - `PetIdentityController.convertToDTO`（`src/main/java/com/petshop/controller/PetIdentityController.java:401`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetIdentityController.getPetIdentity` → `PetIdentityController.getUserIdFromToken` [遗留核心业务]（PetIdentityController:83）；`PetIdentityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetIdentityController:390）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetIdentityController.getPetIdentity` → `PetIdentityServiceImpl.findById` [遗留核心业务]（PetIdentityController:88）；`PetIdentityController.getPetIdentity` → `PetIdentityController.convertToDTO` [遗留核心业务]（PetIdentityController:97）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetIdentityServiceImpl.findById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetIdentityController.getPetIdentity:84）；当 `petIdentity == null` 时 → `return ApiResponse.error(404, "宠物身份档案不存在")`（PetIdentityController.getPetIdentity:89）；当 `!petIdentity.getUserId().equals(userId)` 时 → `return ApiResponse.error(403, "无权访问该宠物身份档案")`（PetIdentityController.getPetIdentity:93）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetIdentityController.getPetIdentity:84` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetIdentityController.getPetIdentity:89` `petIdentity == null` → `return ApiResponse.error(404, "宠物身份档案不存在")`
  - [拒绝/异常] `PetIdentityController.getPetIdentity:93` `!petIdentity.getUserId().equals(userId)` → `return ApiResponse.error(403, "无权访问该宠物身份档案")`
  - [分支] `PetIdentityController.getUserIdFromToken:388` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetIdentityController.getPetIdentity:85` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetIdentityController.getPetIdentity:90` 错误返回：`return ApiResponse.error(404, "宠物身份档案不存在");`
  - `PetIdentityController.getPetIdentity:94` 错误返回：`return ApiResponse.error(403, "无权访问该宠物身份档案");`
  - `PetIdentityController.getPetIdentity:101` 错误返回：`return ApiResponse.error("查询失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 85 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 90 行）：`return ApiResponse.error(404, "宠物身份档案不存在");`
  - Controller 返回（第 94 行）：`return ApiResponse.error(403, "无权访问该宠物身份档案");`
  - Controller 返回（第 98 行）：`return ApiResponse.success(dto);`
  - Controller 返回（第 101 行）：`return ApiResponse.error("查询失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetIdentity petIdentity = petIdentityService.findById(id);
            if (petIdentity == null) {
                return ApiResponse.error(404, "宠物身份档案不存在");
            }

            if (!petIdentity.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权访问该宠物身份档案");
            }

            PetIdentityDTO dto = convertToDTO(petIdentity);
            return ApiResponse.success(dto);
        } catch (Exception e) {
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
```

`PetIdentityServiceImpl.findById`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetIdentityServiceImpl.findById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `PUT /api/compliance/pet-identity/{id}` — 更新宠物身份：更新宠物身份档案信息

- **接口标识**：`PUT /api/compliance/pet-identity/{id}`（Controller：`PetIdentityController.updatePetIdentity`，`src/main/java/com/petshop/controller/PetIdentityController.java:113`；方法头行 `115`）
- **模块/用途**：`compliance`；更新宠物身份：更新宠物身份档案信息
- **返回类型**：`ApiResponse<PetIdentityDTO>`

**主要调用链**

- `PetIdentityController.updatePetIdentity`（`src/main/java/com/petshop/controller/PetIdentityController.java:115`）
  - `PetIdentityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetIdentityController.java:386`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `PetIdentityServiceImpl.findById`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:24`）
  - `PetIdentityServiceImpl.update`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:41`）
  - `PetIdentityController.convertToDTO`（`src/main/java/com/petshop/controller/PetIdentityController.java:401`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetIdentityController.updatePetIdentity` → `PetIdentityController.getUserIdFromToken` [遗留核心业务]（PetIdentityController:120）；`PetIdentityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetIdentityController:390）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetIdentityController.updatePetIdentity` → `PetIdentityServiceImpl.findById` [遗留核心业务]（PetIdentityController:125）；`PetIdentityController.updatePetIdentity` → `PetIdentityServiceImpl.update` [遗留核心业务]（PetIdentityController:141）；`PetIdentityController.updatePetIdentity` → `PetIdentityController.convertToDTO` [遗留核心业务]（PetIdentityController:142）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetIdentityServiceImpl.findById`、`PetIdentityServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetIdentityController.updatePetIdentity:121）；当 `existing == null` 时 → `return ApiResponse.error(404, "宠物身份档案不存在")`（PetIdentityController.updatePetIdentity:126）；当 `!existing.getUserId().equals(userId)` 时 → `return ApiResponse.error(403, "无权修改该宠物身份档案")`（PetIdentityController.updatePetIdentity:130）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetIdentityController.updatePetIdentity:121` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetIdentityController.updatePetIdentity:126` `existing == null` → `return ApiResponse.error(404, "宠物身份档案不存在")`
  - [拒绝/异常] `PetIdentityController.updatePetIdentity:130` `!existing.getUserId().equals(userId)` → `return ApiResponse.error(403, "无权修改该宠物身份档案")`
  - [分支] `PetIdentityController.getUserIdFromToken:388` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetIdentityController.updatePetIdentity:122` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetIdentityController.updatePetIdentity:127` 错误返回：`return ApiResponse.error(404, "宠物身份档案不存在");`
  - `PetIdentityController.updatePetIdentity:131` 错误返回：`return ApiResponse.error(403, "无权修改该宠物身份档案");`
  - `PetIdentityController.updatePetIdentity:147` 错误返回：`return ApiResponse.error("更新失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：查重/重复分支：PetIdentityController.updatePetIdentity:126 `existing == null` → “宠物身份档案不存在”；PetIdentityController.updatePetIdentity:130 `!existing.getUserId().equals(userId)` → “无权修改该宠物身份档案”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：PetIdentityController.updatePetIdentity:126 `existing == null` → “宠物身份档案不存在”；PetIdentityController.updatePetIdentity:130 `!existing.getUserId().equals(userId)` → “无权修改该宠物身份档案”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 122 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 127 行）：`return ApiResponse.error(404, "宠物身份档案不存在");`
  - Controller 返回（第 131 行）：`return ApiResponse.error(403, "无权修改该宠物身份档案");`
  - Controller 返回（第 144 行）：`return ApiResponse.success("宠物身份更新成功", dto);`
  - Controller 返回（第 147 行）：`return ApiResponse.error("更新失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetIdentity existing = petIdentityService.findById(id);
            if (existing == null) {
                return ApiResponse.error(404, "宠物身份档案不存在");
            }

            if (!existing.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权修改该宠物身份档案");
            }

            petIdentity.setId(id);
            petIdentity.setUserId(existing.getUserId());
            petIdentity.setChipId(existing.getChipId());
            petIdentity.setIsLost(existing.getIsLost());
            petIdentity.setCreatedAt(existing.getCreatedAt());
            petIdentity.setUpdatedAt(LocalDateTime.now());

            PetIdentity updated = petIdentityService.update(petIdentity);
            PetIdentityDTO dto = convertToDTO(updated);
    // …（已截断，共 29 行，其余见源码）
```

`PetIdentityServiceImpl.findById`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetIdentityServiceImpl.findById、PetIdentityServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `DELETE /api/compliance/pet-identity/{id}` — 删除宠物身份：删除宠物身份档案

- **接口标识**：`DELETE /api/compliance/pet-identity/{id}`（Controller：`PetIdentityController.deletePetIdentity`，`src/main/java/com/petshop/controller/PetIdentityController.java:158`；方法头行 `160`）
- **模块/用途**：`compliance`；删除宠物身份：删除宠物身份档案
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PetIdentityController.deletePetIdentity`（`src/main/java/com/petshop/controller/PetIdentityController.java:160`）
  - `PetIdentityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetIdentityController.java:386`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `PetIdentityServiceImpl.findById`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:24`）
  - `PetIdentityServiceImpl.delete`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetIdentityController.deletePetIdentity` → `PetIdentityController.getUserIdFromToken` [遗留核心业务]（PetIdentityController:164）；`PetIdentityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetIdentityController:390）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetIdentityController.deletePetIdentity` → `PetIdentityServiceImpl.findById` [遗留核心业务]（PetIdentityController:169）；`PetIdentityController.deletePetIdentity` → `PetIdentityServiceImpl.delete` [遗留核心业务]（PetIdentityController:178）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetIdentityServiceImpl.findById`、`PetIdentityServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetIdentityController.deletePetIdentity:165）；当 `petIdentity == null` 时 → `return ApiResponse.error(404, "宠物身份档案不存在")`（PetIdentityController.deletePetIdentity:170）；当 `!petIdentity.getUserId().equals(userId)` 时 → `return ApiResponse.error(403, "无权删除该宠物身份档案")`（PetIdentityController.deletePetIdentity:174）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetIdentityController.deletePetIdentity:165` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetIdentityController.deletePetIdentity:170` `petIdentity == null` → `return ApiResponse.error(404, "宠物身份档案不存在")`
  - [拒绝/异常] `PetIdentityController.deletePetIdentity:174` `!petIdentity.getUserId().equals(userId)` → `return ApiResponse.error(403, "无权删除该宠物身份档案")`
  - [分支] `PetIdentityController.getUserIdFromToken:388` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetIdentityController.deletePetIdentity:166` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetIdentityController.deletePetIdentity:171` 错误返回：`return ApiResponse.error(404, "宠物身份档案不存在");`
  - `PetIdentityController.deletePetIdentity:175` 错误返回：`return ApiResponse.error(403, "无权删除该宠物身份档案");`
  - `PetIdentityController.deletePetIdentity:182` 错误返回：`return ApiResponse.error("删除失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 166 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 171 行）：`return ApiResponse.error(404, "宠物身份档案不存在");`
  - Controller 返回（第 175 行）：`return ApiResponse.error(403, "无权删除该宠物身份档案");`
  - Controller 返回（第 179 行）：`return ApiResponse.success("删除成功", null);`
  - Controller 返回（第 182 行）：`return ApiResponse.error("删除失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetIdentity petIdentity = petIdentityService.findById(id);
            if (petIdentity == null) {
                return ApiResponse.error(404, "宠物身份档案不存在");
            }

            if (!petIdentity.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权删除该宠物身份档案");
            }

            petIdentityService.delete(id);
            return ApiResponse.success("删除成功", null);
        } catch (Exception e) {
            return ApiResponse.error("删除失败：" + e.getMessage());
        }
```

`PetIdentityServiceImpl.findById`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetIdentityServiceImpl.findById、PetIdentityServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `GET /api/compliance/pet-identity/search` — 搜索宠物身份：多条件搜索宠物身份档案

- **接口标识**：`GET /api/compliance/pet-identity/search`（Controller：`PetIdentityController.searchPetIdentities`，`src/main/java/com/petshop/controller/PetIdentityController.java:200`；方法头行 `202`）
- **模块/用途**：`compliance`；搜索宠物身份：多条件搜索宠物身份档案
- **返回类型**：`ApiResponse<List<PetIdentityDTO>>`

**主要调用链**

- `PetIdentityController.searchPetIdentities`（`src/main/java/com/petshop/controller/PetIdentityController.java:202`）
  - `PetIdentityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetIdentityController.java:386`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `BaseMapper.selectList` **[READ]** 表 `pet_identity`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/PetIdentityController.java:202）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `PetIdentityController.convertToDTO`（`src/main/java/com/petshop/controller/PetIdentityController.java:401`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`pet_identity`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetIdentityController.searchPetIdentities` → `PetIdentityController.getUserIdFromToken` [遗留核心业务]（PetIdentityController:213）；`PetIdentityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetIdentityController:390）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetIdentityController.searchPetIdentities` → `PetIdentityController.convertToDTO` [遗留核心业务]（PetIdentityController:250）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`BaseMapper.selectList` 查 `pet_identity`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(PetIdentity::getUserId, userId)；wrapper..like(PetIdentity::getName, name)；wrapper..eq(PetIdentity::getType, type)；wrapper..eq(P…。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetIdentityController.searchPetIdentities:214）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetIdentityController.searchPetIdentities:214` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [分支] `PetIdentityController.searchPetIdentities:221` `name != null && !name.isEmpty()` → `wrapper.like(PetIdentity::getName, name)`
  - [分支] `PetIdentityController.searchPetIdentities:224` `type != null && !type.isEmpty()` → `wrapper.eq(PetIdentity::getType, type)`
  - [分支] `PetIdentityController.searchPetIdentities:227` `breed != null && !breed.isEmpty()` → `wrapper.eq(PetIdentity::getBreed, breed)`
  - [分支] `PetIdentityController.searchPetIdentities:230` `minAge != null` → `wrapper.ge(PetIdentity::getAge, minAge)`
  - [分支] `PetIdentityController.searchPetIdentities:233` `maxAge != null` → `wrapper.le(PetIdentity::getAge, maxAge)`
  - [分支] `PetIdentityController.searchPetIdentities:236` `gender != null && !gender.isEmpty()` → `wrapper.eq(PetIdentity::getGender, gender)`
  - [分支] `PetIdentityController.searchPetIdentities:239` `healthStatus != null && !healthStatus.isEmpty()` → `wrapper.eq(PetIdentity::getHealthStatus, healthStatus)`
  - [分支] `PetIdentityController.searchPetIdentities:242` `isLost != null` → `wrapper.eq(PetIdentity::getIsLost, isLost)`
  - [分支] `PetIdentityController.getUserIdFromToken:388` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetIdentityController.searchPetIdentities:215` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetIdentityController.searchPetIdentities:256` 错误返回：`return ApiResponse.error("搜索失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 215 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 253 行）：`return ApiResponse.success(dtoList);`
  - Controller 返回（第 256 行）：`return ApiResponse.error("搜索失败：" + e.getMessage());`
  - 组装/转换：`PetIdentityController.searchPetIdentities` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            LambdaQueryWrapper<PetIdentity> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(PetIdentity::getUserId, userId);

            if (name != null && !name.isEmpty()) {
                wrapper.like(PetIdentity::getName, name);
            }
            if (type != null && !type.isEmpty()) {
                wrapper.eq(PetIdentity::getType, type);
            }
            if (breed != null && !breed.isEmpty()) {
                wrapper.eq(PetIdentity::getBreed, breed);
            }
            if (minAge != null) {
                wrapper.ge(PetIdentity::getAge, minAge);
            }
            if (maxAge != null) {
                wrapper.le(PetIdentity::getAge, maxAge);
            }
    // …（已截断，共 45 行，其余见源码）
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 27. `POST /api/compliance/pet-identity/{id}/chip` — 录入芯片信息：为宠物身份档案关联芯片信息

- **接口标识**：`POST /api/compliance/pet-identity/{id}/chip`（Controller：`PetIdentityController.addChipInfo`，`src/main/java/com/petshop/controller/PetIdentityController.java:268`；方法头行 `270`）
- **模块/用途**：`compliance`；录入芯片信息：为宠物身份档案关联芯片信息
- **返回类型**：`ApiResponse<PetIdentityDTO>`

**主要调用链**

- `PetIdentityController.addChipInfo`（`src/main/java/com/petshop/controller/PetIdentityController.java:270`）
  - `PetIdentityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetIdentityController.java:386`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `PetIdentityServiceImpl.findById`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:24`）
  - `PetIdentityServiceImpl.update`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:41`）
  - `PetIdentityController.convertToDTO`（`src/main/java/com/petshop/controller/PetIdentityController.java:401`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetIdentityController.addChipInfo` → `PetIdentityController.getUserIdFromToken` [遗留核心业务]（PetIdentityController:275）；`PetIdentityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetIdentityController:390）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetIdentityController.addChipInfo` → `PetIdentityServiceImpl.findById` [遗留核心业务]（PetIdentityController:280）；`PetIdentityController.addChipInfo` → `PetIdentityServiceImpl.update` [遗留核心业务]（PetIdentityController:292）；`PetIdentityController.addChipInfo` → `PetIdentityController.convertToDTO` [遗留核心业务]（PetIdentityController:293）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetIdentityServiceImpl.findById`、`PetIdentityServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetIdentityController.addChipInfo:276）；当 `petIdentity == null` 时 → `return ApiResponse.error(404, "宠物身份档案不存在")`（PetIdentityController.addChipInfo:281）；当 `!petIdentity.getUserId().equals(userId)` 时 → `return ApiResponse.error(403, "无权操作该宠物身份档案")`（PetIdentityController.addChipInfo:285）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetIdentityController.addChipInfo:276` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetIdentityController.addChipInfo:281` `petIdentity == null` → `return ApiResponse.error(404, "宠物身份档案不存在")`
  - [拒绝/异常] `PetIdentityController.addChipInfo:285` `!petIdentity.getUserId().equals(userId)` → `return ApiResponse.error(403, "无权操作该宠物身份档案")`
  - [分支] `PetIdentityController.getUserIdFromToken:388` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetIdentityController.addChipInfo:277` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetIdentityController.addChipInfo:282` 错误返回：`return ApiResponse.error(404, "宠物身份档案不存在");`
  - `PetIdentityController.addChipInfo:286` 错误返回：`return ApiResponse.error(403, "无权操作该宠物身份档案");`
  - `PetIdentityController.addChipInfo:298` 错误返回：`return ApiResponse.error("录入失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 277 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 282 行）：`return ApiResponse.error(404, "宠物身份档案不存在");`
  - Controller 返回（第 286 行）：`return ApiResponse.error(403, "无权操作该宠物身份档案");`
  - Controller 返回（第 295 行）：`return ApiResponse.success("芯片信息录入成功", dto);`
  - Controller 返回（第 298 行）：`return ApiResponse.error("录入失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetIdentity petIdentity = petIdentityService.findById(id);
            if (petIdentity == null) {
                return ApiResponse.error(404, "宠物身份档案不存在");
            }

            if (!petIdentity.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权操作该宠物身份档案");
            }

            petIdentity.setChipId(chipId);
            petIdentity.setUpdatedAt(LocalDateTime.now());

            PetIdentity updated = petIdentityService.update(petIdentity);
            PetIdentityDTO dto = convertToDTO(updated);

            return ApiResponse.success("芯片信息录入成功", dto);
        } catch (Exception e) {
            return ApiResponse.error("录入失败：" + e.getMessage());
    // …（已截断，共 25 行，其余见源码）
```

`PetIdentityServiceImpl.findById`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetIdentityServiceImpl.findById、PetIdentityServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `GET /api/compliance/pet-identity/{id}/archive` — 生成电子档案：生成宠物身份电子档案

- **接口标识**：`GET /api/compliance/pet-identity/{id}/archive`（Controller：`PetIdentityController.generateArchive`，`src/main/java/com/petshop/controller/PetIdentityController.java:309`；方法头行 `311`）
- **模块/用途**：`compliance`；生成电子档案：生成宠物身份电子档案
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `PetIdentityController.generateArchive`（`src/main/java/com/petshop/controller/PetIdentityController.java:311`）
  - `PetIdentityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetIdentityController.java:386`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `PetIdentityServiceImpl.findById`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:24`）
  - `PetIdentityServiceImpl.generateArchive`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetIdentityController.generateArchive` → `PetIdentityController.getUserIdFromToken` [遗留核心业务]（PetIdentityController:315）；`PetIdentityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetIdentityController:390）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetIdentityController.generateArchive` → `PetIdentityServiceImpl.findById` [遗留核心业务]（PetIdentityController:320）；`PetIdentityController.generateArchive` → `PetIdentityServiceImpl.generateArchive` [遗留核心业务]（PetIdentityController:329）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetIdentityServiceImpl.findById`、`PetIdentityServiceImpl.generateArchive`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetIdentityController.generateArchive:316）；当 `petIdentity == null` 时 → `return ApiResponse.error(404, "宠物身份档案不存在")`（PetIdentityController.generateArchive:321）；当 `!petIdentity.getUserId().equals(userId)` 时 → `return ApiResponse.error(403, "无权访问该宠物身份档案")`（PetIdentityController.generateArchive:325）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetIdentityController.generateArchive:316` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetIdentityController.generateArchive:321` `petIdentity == null` → `return ApiResponse.error(404, "宠物身份档案不存在")`
  - [拒绝/异常] `PetIdentityController.generateArchive:325` `!petIdentity.getUserId().equals(userId)` → `return ApiResponse.error(403, "无权访问该宠物身份档案")`
  - [分支] `PetIdentityController.getUserIdFromToken:388` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetIdentityController.generateArchive:317` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetIdentityController.generateArchive:322` 错误返回：`return ApiResponse.error(404, "宠物身份档案不存在");`
  - `PetIdentityController.generateArchive:326` 错误返回：`return ApiResponse.error(403, "无权访问该宠物身份档案");`
  - `PetIdentityController.generateArchive:333` 错误返回：`return ApiResponse.error("生成失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 317 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 322 行）：`return ApiResponse.error(404, "宠物身份档案不存在");`
  - Controller 返回（第 326 行）：`return ApiResponse.error(403, "无权访问该宠物身份档案");`
  - Controller 返回（第 330 行）：`return ApiResponse.success(archive);`
  - Controller 返回（第 333 行）：`return ApiResponse.error("生成失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetIdentity petIdentity = petIdentityService.findById(id);
            if (petIdentity == null) {
                return ApiResponse.error(404, "宠物身份档案不存在");
            }

            if (!petIdentity.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权访问该宠物身份档案");
            }

            Map<String, Object> archive = petIdentityService.generateArchive(id);
            return ApiResponse.success(archive);
        } catch (Exception e) {
            return ApiResponse.error("生成失败：" + e.getMessage());
        }
```

`PetIdentityServiceImpl.findById`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetIdentityServiceImpl.findById、PetIdentityServiceImpl.generateArchive），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `PUT /api/compliance/pet-identity/{id}/lost` — 丢失登记：登记宠物丢失信息

- **接口标识**：`PUT /api/compliance/pet-identity/{id}/lost`（Controller：`PetIdentityController.registerLost`，`src/main/java/com/petshop/controller/PetIdentityController.java:345`；方法头行 `347`）
- **模块/用途**：`compliance`；丢失登记：登记宠物丢失信息
- **返回类型**：`ApiResponse<PetIdentityDTO>`

**主要调用链**

- `PetIdentityController.registerLost`（`src/main/java/com/petshop/controller/PetIdentityController.java:347`）
  - `PetIdentityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetIdentityController.java:386`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `PetIdentityServiceImpl.findById`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:24`）
  - `PetIdentityServiceImpl.update`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:41`）
  - `PetIdentityController.convertToDTO`（`src/main/java/com/petshop/controller/PetIdentityController.java:401`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetIdentityController.registerLost` → `PetIdentityController.getUserIdFromToken` [遗留核心业务]（PetIdentityController:352）；`PetIdentityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetIdentityController:390）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetIdentityController.registerLost` → `PetIdentityServiceImpl.findById` [遗留核心业务]（PetIdentityController:357）；`PetIdentityController.registerLost` → `PetIdentityServiceImpl.update` [遗留核心业务]（PetIdentityController:370）；`PetIdentityController.registerLost` → `PetIdentityController.convertToDTO` [遗留核心业务]（PetIdentityController:371）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetIdentityServiceImpl.findById`、`PetIdentityServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetIdentityController.registerLost:353）；当 `petIdentity == null` 时 → `return ApiResponse.error(404, "宠物身份档案不存在")`（PetIdentityController.registerLost:358）；当 `!petIdentity.getUserId().equals(userId)` 时 → `return ApiResponse.error(403, "无权操作该宠物身份档案")`（PetIdentityController.registerLost:362）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetIdentityController.registerLost:353` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetIdentityController.registerLost:358` `petIdentity == null` → `return ApiResponse.error(404, "宠物身份档案不存在")`
  - [拒绝/异常] `PetIdentityController.registerLost:362` `!petIdentity.getUserId().equals(userId)` → `return ApiResponse.error(403, "无权操作该宠物身份档案")`
  - [分支] `PetIdentityController.getUserIdFromToken:388` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetIdentityController.registerLost:354` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetIdentityController.registerLost:359` 错误返回：`return ApiResponse.error(404, "宠物身份档案不存在");`
  - `PetIdentityController.registerLost:363` 错误返回：`return ApiResponse.error(403, "无权操作该宠物身份档案");`
  - `PetIdentityController.registerLost:376` 错误返回：`return ApiResponse.error("登记失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 354 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 359 行）：`return ApiResponse.error(404, "宠物身份档案不存在");`
  - Controller 返回（第 363 行）：`return ApiResponse.error(403, "无权操作该宠物身份档案");`
  - Controller 返回（第 373 行）：`return ApiResponse.success("丢失登记成功", dto);`
  - Controller 返回（第 376 行）：`return ApiResponse.error("登记失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetIdentity petIdentity = petIdentityService.findById(id);
            if (petIdentity == null) {
                return ApiResponse.error(404, "宠物身份档案不存在");
            }

            if (!petIdentity.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权操作该宠物身份档案");
            }

            petIdentity.setIsLost(true);
            petIdentity.setDescription(notes);
            petIdentity.setUpdatedAt(LocalDateTime.now());

            PetIdentity updated = petIdentityService.update(petIdentity);
            PetIdentityDTO dto = convertToDTO(updated);

            return ApiResponse.success("丢失登记成功", dto);
        } catch (Exception e) {
    // …（已截断，共 26 行，其余见源码）
```

`PetIdentityServiceImpl.findById`（`src/main/java/com/petshop/service/impl/PetIdentityServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetIdentityServiceImpl.findById、PetIdentityServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `POST /api/compliance/pet-immunity` — 添加免疫记录：创建新的宠物免疫记录

- **接口标识**：`POST /api/compliance/pet-immunity`（Controller：`PetImmunityController.addImmunity`，`src/main/java/com/petshop/controller/PetImmunityController.java:32`；方法头行 `34`）
- **模块/用途**：`compliance`；添加免疫记录：创建新的宠物免疫记录
- **返回类型**：`ApiResponse<PetImmunityDTO>`

**主要调用链**

- `PetImmunityController.addImmunity`（`src/main/java/com/petshop/controller/PetImmunityController.java:34`）
  - `PetImmunityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetImmunityController.java:169`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `PetImmunityServiceImpl.addImmunityRecord`（`src/main/java/com/petshop/service/impl/PetImmunityServiceImpl.java:21`）
  - `PetImmunityController.convertToDTO`（`src/main/java/com/petshop/controller/PetImmunityController.java:178`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetImmunityController.addImmunity` → `PetImmunityController.getUserIdFromToken` [遗留核心业务]（PetImmunityController:38）；`PetImmunityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetImmunityController:173）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetImmunityController.addImmunity` → `PetImmunityServiceImpl.addImmunityRecord` [遗留核心业务]（PetImmunityController:55）；`PetImmunityController.addImmunity` → `PetImmunityController.convertToDTO` [遗留核心业务]（PetImmunityController:56）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetImmunityServiceImpl.addImmunityRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetImmunityController.addImmunity:39）；当 `petImmunity.getPetId() == null` 时 → `return ApiResponse.error(400, "宠物 ID 不能为空")`（PetImmunityController.addImmunity:43）；当 `petImmunity.getVaccineName() == null || petImmunity.getVaccineName().isEmpty()` 时 → `return ApiResponse.error(400, "疫苗名称不能为空")`（PetImmunityController.addImmunity:47）。
  - 处理分支规则：当 `petImmunity.getImmunityDate() == null` 时 → `petImmunity.setImmunityDate(LocalDateTime.now())`（PetImmunityController.addImmunity:51）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetImmunityController.addImmunity:39` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetImmunityController.addImmunity:43` `petImmunity.getPetId() == null` → `return ApiResponse.error(400, "宠物 ID 不能为空")`
  - [拒绝/异常] `PetImmunityController.addImmunity:47` `petImmunity.getVaccineName() == null || petImmunity.getVaccineName().isEmpty()` → `return ApiResponse.error(400, "疫苗名称不能为空")`
  - [分支] `PetImmunityController.addImmunity:51` `petImmunity.getImmunityDate() == null` → `petImmunity.setImmunityDate(LocalDateTime.now())`
  - [分支] `PetImmunityController.getUserIdFromToken:171` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetImmunityController.addImmunity:40` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetImmunityController.addImmunity:44` 错误返回：`return ApiResponse.error(400, "宠物 ID 不能为空");`
  - `PetImmunityController.addImmunity:48` 错误返回：`return ApiResponse.error(400, "疫苗名称不能为空");`
  - `PetImmunityController.addImmunity:61` 错误返回：`return ApiResponse.error(400, e.getMessage());`
  - `PetImmunityController.addImmunity:64` 错误返回：`return ApiResponse.error("添加失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 40 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 44 行）：`return ApiResponse.error(400, "宠物 ID 不能为空");`
  - Controller 返回（第 48 行）：`return ApiResponse.error(400, "疫苗名称不能为空");`
  - Controller 返回（第 58 行）：`return ApiResponse.success("免疫记录添加成功", dto);`
  - Controller 返回（第 61 行）：`return ApiResponse.error(400, e.getMessage());`
  - Controller 返回（第 64 行）：`return ApiResponse.error("添加失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            if (petImmunity.getPetId() == null) {
                return ApiResponse.error(400, "宠物 ID 不能为空");
            }

            if (petImmunity.getVaccineName() == null || petImmunity.getVaccineName().isEmpty()) {
                return ApiResponse.error(400, "疫苗名称不能为空");
            }

            if (petImmunity.getImmunityDate() == null) {
                petImmunity.setImmunityDate(LocalDateTime.now());
            }

            PetImmunity created = petImmunityService.addImmunityRecord(petImmunity);
            PetImmunityDTO dto = convertToDTO(created);

            return ApiResponse.success("免疫记录添加成功", dto);
        } catch (IllegalArgumentException e) {
            return ApiResponse.error(400, e.getMessage());
    // …（已截断，共 27 行，其余见源码）
```

`PetImmunityServiceImpl.addImmunityRecord`（`src/main/java/com/petshop/service/impl/PetImmunityServiceImpl.java:21`；方法体共 1 行）：

```java
        return null;
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetImmunityServiceImpl.addImmunityRecord），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `GET /api/compliance/pet-immunity/pet/{petId}` — 查询宠物免疫记录：根据宠物 ID 查询免疫记录列表

- **接口标识**：`GET /api/compliance/pet-immunity/pet/{petId}`（Controller：`PetImmunityController.getImmunitiesByPetId`，`src/main/java/com/petshop/controller/PetImmunityController.java:68`；方法头行 `70`）
- **模块/用途**：`compliance`；查询宠物免疫记录：根据宠物 ID 查询免疫记录列表
- **返回类型**：`ApiResponse<List<PetImmunityDTO>>`

**主要调用链**

- `PetImmunityController.getImmunitiesByPetId`（`src/main/java/com/petshop/controller/PetImmunityController.java:70`）
  - `PetImmunityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetImmunityController.java:169`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `PetImmunityServiceImpl.getImmunityByPetId`（`src/main/java/com/petshop/service/impl/PetImmunityServiceImpl.java:26`）
  - `PetImmunityController.convertToDTO`（`src/main/java/com/petshop/controller/PetImmunityController.java:178`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetImmunityController.getImmunitiesByPetId` → `PetImmunityController.getUserIdFromToken` [遗留核心业务]（PetImmunityController:74）；`PetImmunityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetImmunityController:173）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetImmunityController.getImmunitiesByPetId` → `PetImmunityServiceImpl.getImmunityByPetId` [遗留核心业务]（PetImmunityController:79）；`PetImmunityController.getImmunitiesByPetId` → `PetImmunityController.convertToDTO` [遗留核心业务]（PetImmunityController:81）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetImmunityServiceImpl.getImmunityByPetId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetImmunityController.getImmunitiesByPetId:75）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetImmunityController.getImmunitiesByPetId:75` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [分支] `PetImmunityController.getUserIdFromToken:171` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetImmunityController.getImmunitiesByPetId:76` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetImmunityController.getImmunitiesByPetId:87` 错误返回：`return ApiResponse.error("查询失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 76 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 84 行）：`return ApiResponse.success(dtoList);`
  - Controller 返回（第 87 行）：`return ApiResponse.error("查询失败：" + e.getMessage());`
  - 组装/转换：`PetImmunityController.getImmunitiesByPetId` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            List<PetImmunity> immunities = petImmunityService.getImmunityByPetId(petId);
            List<PetImmunityDTO> dtoList = immunities.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());

            return ApiResponse.success(dtoList);
        } catch (Exception e) {
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
```

`PetImmunityServiceImpl.getImmunityByPetId`（`src/main/java/com/petshop/service/impl/PetImmunityServiceImpl.java:26`；方法体共 1 行）：

```java
        return List.of();
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetImmunityServiceImpl.getImmunityByPetId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `GET /api/compliance/pet-immunity/due` — 查询到期免疫：查询即将到期的免疫记录

- **接口标识**：`GET /api/compliance/pet-immunity/due`（Controller：`PetImmunityController.getDueImmunities`，`src/main/java/com/petshop/controller/PetImmunityController.java:91`；方法头行 `93`）
- **模块/用途**：`compliance`；查询到期免疫：查询即将到期的免疫记录
- **返回类型**：`ApiResponse<List<PetImmunityDTO>>`

**主要调用链**

- `PetImmunityController.getDueImmunities`（`src/main/java/com/petshop/controller/PetImmunityController.java:93`）
  - `PetImmunityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetImmunityController.java:169`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `PetImmunityServiceImpl.getExpiringImmunity`（`src/main/java/com/petshop/service/impl/PetImmunityServiceImpl.java:41`）
  - `PetImmunityController.convertToDTO`（`src/main/java/com/petshop/controller/PetImmunityController.java:178`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetImmunityController.getDueImmunities` → `PetImmunityController.getUserIdFromToken` [遗留核心业务]（PetImmunityController:97）；`PetImmunityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetImmunityController:173）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetImmunityController.getDueImmunities` → `PetImmunityServiceImpl.getExpiringImmunity` [遗留核心业务]（PetImmunityController:102）；`PetImmunityController.getDueImmunities` → `PetImmunityController.convertToDTO` [遗留核心业务]（PetImmunityController:104）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetImmunityServiceImpl.getExpiringImmunity`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetImmunityController.getDueImmunities:98）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetImmunityController.getDueImmunities:98` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [分支] `PetImmunityController.getUserIdFromToken:171` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetImmunityController.getDueImmunities:99` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetImmunityController.getDueImmunities:110` 错误返回：`return ApiResponse.error("查询失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 99 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 107 行）：`return ApiResponse.success(dtoList);`
  - Controller 返回（第 110 行）：`return ApiResponse.error("查询失败：" + e.getMessage());`
  - 组装/转换：`PetImmunityController.getDueImmunities` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            List<PetImmunity> immunities = petImmunityService.getExpiringImmunity(days);
            List<PetImmunityDTO> dtoList = immunities.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());

            return ApiResponse.success(dtoList);
        } catch (Exception e) {
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
```

`PetImmunityServiceImpl.getExpiringImmunity`（`src/main/java/com/petshop/service/impl/PetImmunityServiceImpl.java:41`；方法体共 1 行）：

```java
        return List.of();
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PetImmunityServiceImpl.getExpiringImmunity），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `PUT /api/compliance/pet-immunity/{id}` — 更新免疫记录：更新免疫记录信息

- **接口标识**：`PUT /api/compliance/pet-immunity/{id}`（Controller：`PetImmunityController.updateImmunity`，`src/main/java/com/petshop/controller/PetImmunityController.java:114`；方法头行 `116`）
- **模块/用途**：`compliance`；更新免疫记录：更新免疫记录信息
- **返回类型**：`ApiResponse<PetImmunityDTO>`

**主要调用链**

- `PetImmunityController.updateImmunity`（`src/main/java/com/petshop/controller/PetImmunityController.java:116`）
  - `PetImmunityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetImmunityController.java:169`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `BaseMapper.selectById` **[READ]** 表 `pet_immunity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/PetImmunityServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/PetImmunityController.java:116）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `PetImmunityServiceImpl.updateImmunityRecord`（`src/main/java/com/petshop/service/impl/PetImmunityServiceImpl.java:36`）
  - `PetImmunityController.convertToDTO`（`src/main/java/com/petshop/controller/PetImmunityController.java:178`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`pet_immunity`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetImmunityController.updateImmunity` → `PetImmunityController.getUserIdFromToken` [遗留核心业务]（PetImmunityController:121）；`PetImmunityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetImmunityController:173）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）；`PetImmunityController.updateImmunity` → `PetImmunityServiceImpl.updateImmunityRecord` [遗留核心业务]（PetImmunityController:135）；`PetImmunityController.updateImmunity` → `PetImmunityController.convertToDTO` [遗留核心业务]（PetImmunityController:136）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PetImmunityServiceImpl.updateImmunityRecord`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetImmunityController.updateImmunity:122）；当 `existing == null` 时 → `return ApiResponse.error(404, "免疫记录不存在")`（PetImmunityController.updateImmunity:127）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetImmunityController.updateImmunity:122` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetImmunityController.updateImmunity:127` `existing == null` → `return ApiResponse.error(404, "免疫记录不存在")`
  - [分支] `PetImmunityController.getUserIdFromToken:171` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetImmunityController.updateImmunity:123` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetImmunityController.updateImmunity:128` 错误返回：`return ApiResponse.error(404, "免疫记录不存在");`
  - `PetImmunityController.updateImmunity:141` 错误返回：`return ApiResponse.error("更新失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：查重/重复分支：PetImmunityController.updateImmunity:127 `existing == null` → “免疫记录不存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：PetImmunityController.updateImmunity:127 `existing == null` → “免疫记录不存在”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 123 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 128 行）：`return ApiResponse.error(404, "免疫记录不存在");`
  - Controller 返回（第 138 行）：`return ApiResponse.success("免疫记录更新成功", dto);`
  - Controller 返回（第 141 行）：`return ApiResponse.error("更新失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetImmunity existing = petImmunityService.getById(id);
            if (existing == null) {
                return ApiResponse.error(404, "免疫记录不存在");
            }

            petImmunity.setId(id);
            petImmunity.setPetId(existing.getPetId());
            petImmunity.setCreatedAt(existing.getCreatedAt());

            PetImmunity updated = petImmunityService.updateImmunityRecord(petImmunity);
            PetImmunityDTO dto = convertToDTO(updated);

            return ApiResponse.success("免疫记录更新成功", dto);
        } catch (Exception e) {
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
```

`PetImmunityServiceImpl.updateImmunityRecord`（`src/main/java/com/petshop/service/impl/PetImmunityServiceImpl.java:36`；方法体共 1 行）：

```java
        return null;
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 34. `DELETE /api/compliance/pet-immunity/{id}` — 删除免疫记录：删除免疫记录

- **接口标识**：`DELETE /api/compliance/pet-immunity/{id}`（Controller：`PetImmunityController.deleteImmunity`，`src/main/java/com/petshop/controller/PetImmunityController.java:145`；方法头行 `147`）
- **模块/用途**：`compliance`；删除免疫记录：删除免疫记录
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `PetImmunityController.deleteImmunity`（`src/main/java/com/petshop/controller/PetImmunityController.java:147`）
  - `PetImmunityController.getUserIdFromToken`（`src/main/java/com/petshop/controller/PetImmunityController.java:169`）
    - `TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`）
      - `TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`）
  - `BaseMapper.selectById` **[READ]** 表 `pet_immunity`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/service/impl/PetImmunityServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/PetImmunityController.java:147）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法
  - `BaseMapper.deleteById` **[DELETE]** 表 `pet_immunity`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/service/impl/PetImmunityServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/PetImmunityController.java:147）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：`DELETE` `pet_immunity`（`BaseMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`pet_immunity`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PetImmunityController.deleteImmunity` → `PetImmunityController.getUserIdFromToken` [遗留核心业务]（PetImmunityController:151）；`PetImmunityController.getUserIdFromToken` → `TokenService.getUserIdFromToken` [认证鉴权]（PetImmunityController:173）；`TokenService.getUserIdFromToken` → `TokenService.getSigningKey` [认证鉴权]（TokenService:98）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：删除 `pet_immunity`：物理删除（未发现 @TableLogic）；`BaseMapper.deleteById`。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ApiResponse.error(401, "未授权访问")`（PetImmunityController.deleteImmunity:152）；当 `immunity == null` 时 → `return ApiResponse.error(404, "免疫记录不存在")`（PetImmunityController.deleteImmunity:157）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PetImmunityController.deleteImmunity:152` `userId == null` → `return ApiResponse.error(401, "未授权访问")`
  - [拒绝/异常] `PetImmunityController.deleteImmunity:157` `immunity == null` → `return ApiResponse.error(404, "免疫记录不存在")`
  - [分支] `PetImmunityController.getUserIdFromToken:171` `token != null && token.startsWith("Bearer ")` → `return tokenService.getUserIdFromToken(token)`
- **异常触发条件**：
  - `PetImmunityController.deleteImmunity:153` 错误返回：`return ApiResponse.error(401, "未授权访问");`
  - `PetImmunityController.deleteImmunity:158` 错误返回：`return ApiResponse.error(404, "免疫记录不存在");`
  - `PetImmunityController.deleteImmunity:165` 错误返回：`return ApiResponse.error("删除失败：" + e.getMessage());`
- **数据修改及副作用明细**：
  - `PetImmunityController.deleteImmunity:161` → `BaseMapper.deleteById` **DELETE** `pet_immunity`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：写前存在同表查询：`BaseMapper.selectById`→`pet_immunity`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`pet_immunity` 先读后写（`BaseMapper.deleteById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 153 行）：`return ApiResponse.error(401, "未授权访问");`
  - Controller 返回（第 158 行）：`return ApiResponse.error(404, "免疫记录不存在");`
  - Controller 返回（第 162 行）：`return ApiResponse.success("删除成功", null);`
  - Controller 返回（第 165 行）：`return ApiResponse.error("删除失败：" + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetImmunity immunity = petImmunityService.getById(id);
            if (immunity == null) {
                return ApiResponse.error(404, "免疫记录不存在");
            }

            petImmunityService.removeById(id);
            return ApiResponse.success("删除成功", null);
        } catch (Exception e) {
            return ApiResponse.error("删除失败：" + e.getMessage());
        }
```

`TokenService.getUserIdFromToken`（`src/main/java/com/petshop/security/service/TokenService.java:96`；方法体共 7 行）：

```java
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        return claims.get("userId", Integer.class);
```

`TokenService.getSigningKey`（`src/main/java/com/petshop/security/service/TokenService.java:140`；方法体共 2 行）：

```java
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 35. `GET /api/admin/operations/privacy-configs` — 获取隐私配置列表：获取所有隐私配置列表

- **接口标识**：`GET /api/admin/operations/privacy-configs`（Controller：`PrivacyConfigController.getAllConfigs`，`src/main/java/com/petshop/controller/PrivacyConfigController.java:31`；方法头行 `33`）
- **模块/用途**：`compliance`；获取隐私配置列表：获取所有隐私配置列表
- **返回类型**：`ResponseEntity<ApiResponse<List<PrivacyConfigDTO>>>`

**主要调用链**

- `PrivacyConfigController.getAllConfigs`（`src/main/java/com/petshop/controller/PrivacyConfigController.java:33`）
  - `PrivacyConfigServiceImpl.getAllConfigs`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrivacyConfigController.getAllConfigs` → `PrivacyConfigServiceImpl.getAllConfigs` [遗留核心业务]（PrivacyConfigController:35）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrivacyConfigServiceImpl.getAllConfigs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PrivacyConfigController.getAllConfigs:38` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取隐私配置列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 36 行）：`return ResponseEntity.ok(ApiResponse.success("获取隐私配置列表成功", configs));`
  - Controller 返回（第 38 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取隐私配置列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<PrivacyConfigDTO> configs = privacyConfigService.getAllConfigs();
            return ResponseEntity.ok(ApiResponse.success("获取隐私配置列表成功", configs));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取隐私配置列表失败：" + e.getMessage()));
        }
```

`PrivacyConfigServiceImpl.getAllConfigs`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:21`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrivacyConfigServiceImpl.getAllConfigs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 36. `GET /api/admin/operations/privacy-configs/{id}` — 根据 ID 获取隐私配置：根据配置 ID 获取详细信息

- **接口标识**：`GET /api/admin/operations/privacy-configs/{id}`（Controller：`PrivacyConfigController.getConfigById`，`src/main/java/com/petshop/controller/PrivacyConfigController.java:44`；方法头行 `46`）
- **模块/用途**：`compliance`；根据 ID 获取隐私配置：根据配置 ID 获取详细信息
- **返回类型**：`ResponseEntity<ApiResponse<PrivacyConfigDTO>>`

**主要调用链**

- `PrivacyConfigController.getConfigById`（`src/main/java/com/petshop/controller/PrivacyConfigController.java:46`）
  - `PrivacyConfigServiceImpl.getConfigById`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrivacyConfigController.getConfigById` → `PrivacyConfigServiceImpl.getConfigById` [遗留核心业务]（PrivacyConfigController:49）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrivacyConfigServiceImpl.getConfigById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PrivacyConfigController.getConfigById:52` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取隐私配置详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 50 行）：`return ResponseEntity.ok(ApiResponse.success("获取隐私配置详情成功", config));`
  - Controller 返回（第 52 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取隐私配置详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PrivacyConfigDTO config = privacyConfigService.getConfigById(id);
            return ResponseEntity.ok(ApiResponse.success("获取隐私配置详情成功", config));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取隐私配置详情失败：" + e.getMessage()));
        }
```

`PrivacyConfigServiceImpl.getConfigById`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:26`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrivacyConfigServiceImpl.getConfigById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 37. `POST /api/admin/operations/privacy-configs` — 创建隐私配置：添加新的隐私配置

- **接口标识**：`POST /api/admin/operations/privacy-configs`（Controller：`PrivacyConfigController.createConfig`，`src/main/java/com/petshop/controller/PrivacyConfigController.java:58`；方法头行 `60`）
- **模块/用途**：`compliance`；创建隐私配置：添加新的隐私配置
- **返回类型**：`ResponseEntity<ApiResponse<PrivacyConfigDTO>>`

**主要调用链**

- `PrivacyConfigController.createConfig`（`src/main/java/com/petshop/controller/PrivacyConfigController.java:60`）
  - `PrivacyConfigServiceImpl.createConfig`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrivacyConfigController.createConfig` → `PrivacyConfigServiceImpl.createConfig` [遗留核心业务]（PrivacyConfigController:63）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrivacyConfigServiceImpl.createConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；dto: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PrivacyConfigController.createConfig:66` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "创建隐私配置失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 64 行）：`return ResponseEntity.ok(ApiResponse.success("隐私配置创建成功", config));`
  - Controller 返回（第 66 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "创建隐私配置失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PrivacyConfigDTO config = privacyConfigService.createConfig(dto);
            return ResponseEntity.ok(ApiResponse.success("隐私配置创建成功", config));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建隐私配置失败：" + e.getMessage()));
        }
```

`PrivacyConfigServiceImpl.createConfig`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:31`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrivacyConfigServiceImpl.createConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 38. `PUT /api/admin/operations/privacy-configs/{id}` — 更新隐私配置：更新隐私配置信息

- **接口标识**：`PUT /api/admin/operations/privacy-configs/{id}`（Controller：`PrivacyConfigController.updateConfig`，`src/main/java/com/petshop/controller/PrivacyConfigController.java:72`；方法头行 `74`）
- **模块/用途**：`compliance`；更新隐私配置：更新隐私配置信息
- **返回类型**：`ResponseEntity<ApiResponse<PrivacyConfigDTO>>`

**主要调用链**

- `PrivacyConfigController.updateConfig`（`src/main/java/com/petshop/controller/PrivacyConfigController.java:74`）
  - `PrivacyConfigServiceImpl.updateConfig`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrivacyConfigController.updateConfig` → `PrivacyConfigServiceImpl.updateConfig` [遗留核心业务]（PrivacyConfigController:78）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrivacyConfigServiceImpl.updateConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；dto: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PrivacyConfigController.updateConfig:81` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "更新隐私配置失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return ResponseEntity.ok(ApiResponse.success("隐私配置更新成功", config));`
  - Controller 返回（第 81 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "更新隐私配置失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PrivacyConfigDTO config = privacyConfigService.updateConfig(id, dto);
            return ResponseEntity.ok(ApiResponse.success("隐私配置更新成功", config));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新隐私配置失败：" + e.getMessage()));
        }
```

`PrivacyConfigServiceImpl.updateConfig`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:36`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrivacyConfigServiceImpl.updateConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 39. `DELETE /api/admin/operations/privacy-configs/{id}` — 删除隐私配置：删除指定的隐私配置

- **接口标识**：`DELETE /api/admin/operations/privacy-configs/{id}`（Controller：`PrivacyConfigController.deleteConfig`，`src/main/java/com/petshop/controller/PrivacyConfigController.java:87`；方法头行 `89`）
- **模块/用途**：`compliance`；删除隐私配置：删除指定的隐私配置
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `PrivacyConfigController.deleteConfig`（`src/main/java/com/petshop/controller/PrivacyConfigController.java:89`）
  - `PrivacyConfigServiceImpl.deleteConfig`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrivacyConfigController.deleteConfig` → `PrivacyConfigServiceImpl.deleteConfig` [遗留核心业务]（PrivacyConfigController:92）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrivacyConfigServiceImpl.deleteConfig`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PrivacyConfigController.deleteConfig:95` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "删除隐私配置失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return ResponseEntity.ok(ApiResponse.success("隐私配置删除成功", null));`
  - Controller 返回（第 95 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "删除隐私配置失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            privacyConfigService.deleteConfig(id);
            return ResponseEntity.ok(ApiResponse.success("隐私配置删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除隐私配置失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrivacyConfigServiceImpl.deleteConfig），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 40. `GET /api/admin/operations/privacy-configs/type/{configType}` — 根据类型获取隐私配置：根据配置类型获取隐私配置列表

- **接口标识**：`GET /api/admin/operations/privacy-configs/type/{configType}`（Controller：`PrivacyConfigController.getConfigsByType`，`src/main/java/com/petshop/controller/PrivacyConfigController.java:101`；方法头行 `103`）
- **模块/用途**：`compliance`；根据类型获取隐私配置：根据配置类型获取隐私配置列表
- **返回类型**：`ResponseEntity<ApiResponse<List<PrivacyConfigDTO>>>`

**主要调用链**

- `PrivacyConfigController.getConfigsByType`（`src/main/java/com/petshop/controller/PrivacyConfigController.java:103`）
  - `PrivacyConfigServiceImpl.getConfigsByType`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrivacyConfigController.getConfigsByType` → `PrivacyConfigServiceImpl.getConfigsByType` [遗留核心业务]（PrivacyConfigController:106）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrivacyConfigServiceImpl.getConfigsByType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PrivacyConfigController.getConfigsByType:109` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取隐私配置列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 107 行）：`return ResponseEntity.ok(ApiResponse.success("获取隐私配置列表成功", configs));`
  - Controller 返回（第 109 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取隐私配置列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<PrivacyConfigDTO> configs = privacyConfigService.getConfigsByType(configType);
            return ResponseEntity.ok(ApiResponse.success("获取隐私配置列表成功", configs));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取隐私配置列表失败：" + e.getMessage()));
        }
```

`PrivacyConfigServiceImpl.getConfigsByType`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:46`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrivacyConfigServiceImpl.getConfigsByType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 41. `GET /api/admin/operations/privacy-configs/key/{configKey}` — 根据 Key 获取隐私配置：根据配置 Key 获取详细信息

- **接口标识**：`GET /api/admin/operations/privacy-configs/key/{configKey}`（Controller：`PrivacyConfigController.getConfigByKey`，`src/main/java/com/petshop/controller/PrivacyConfigController.java:115`；方法头行 `117`）
- **模块/用途**：`compliance`；根据 Key 获取隐私配置：根据配置 Key 获取详细信息
- **返回类型**：`ResponseEntity<ApiResponse<PrivacyConfigDTO>>`

**主要调用链**

- `PrivacyConfigController.getConfigByKey`（`src/main/java/com/petshop/controller/PrivacyConfigController.java:117`）
  - `PrivacyConfigServiceImpl.getConfigByKey`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrivacyConfigController.getConfigByKey` → `PrivacyConfigServiceImpl.getConfigByKey` [遗留核心业务]（PrivacyConfigController:120）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrivacyConfigServiceImpl.getConfigByKey`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PrivacyConfigController.getConfigByKey:123` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取隐私配置详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 121 行）：`return ResponseEntity.ok(ApiResponse.success("获取隐私配置详情成功", config));`
  - Controller 返回（第 123 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取隐私配置详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            PrivacyConfigDTO config = privacyConfigService.getConfigByKey(configKey);
            return ResponseEntity.ok(ApiResponse.success("获取隐私配置详情成功", config));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取隐私配置详情失败：" + e.getMessage()));
        }
```

`PrivacyConfigServiceImpl.getConfigByKey`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:51`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrivacyConfigServiceImpl.getConfigByKey），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 42. `DELETE /api/admin/operations/privacy-configs/batch` — 批量删除隐私配置：批量删除隐私配置

- **接口标识**：`DELETE /api/admin/operations/privacy-configs/batch`（Controller：`PrivacyConfigController.batchDeleteConfigs`，`src/main/java/com/petshop/controller/PrivacyConfigController.java:129`；方法头行 `131`）
- **模块/用途**：`compliance`；批量删除隐私配置：批量删除隐私配置
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `PrivacyConfigController.batchDeleteConfigs`（`src/main/java/com/petshop/controller/PrivacyConfigController.java:131`）
  - `PrivacyConfigServiceImpl.batchDeleteConfigs`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:76`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrivacyConfigController.batchDeleteConfigs` → `PrivacyConfigServiceImpl.batchDeleteConfigs` [遗留核心业务]（PrivacyConfigController:134）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrivacyConfigServiceImpl.batchDeleteConfigs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PrivacyConfigController.batchDeleteConfigs:137` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "批量删除隐私配置失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 135 行）：`return ResponseEntity.ok(ApiResponse.success("批量删除隐私配置成功", null));`
  - Controller 返回（第 137 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "批量删除隐私配置失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            privacyConfigService.batchDeleteConfigs(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除隐私配置成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "批量删除隐私配置失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrivacyConfigServiceImpl.batchDeleteConfigs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 43. `POST /api/admin/operations/privacy-configs/consents` — 保存用户同意：保存用户对隐私政策的同意

- **接口标识**：`POST /api/admin/operations/privacy-configs/consents`（Controller：`PrivacyConfigController.saveConsent`，`src/main/java/com/petshop/controller/PrivacyConfigController.java:143`；方法头行 `144`）
- **模块/用途**：`compliance`；保存用户同意：保存用户对隐私政策的同意
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `PrivacyConfigController.saveConsent`（`src/main/java/com/petshop/controller/PrivacyConfigController.java:144`）
  - `PrivacyConfigServiceImpl.saveConsent`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrivacyConfigController.saveConsent` → `PrivacyConfigServiceImpl.saveConsent` [遗留核心业务]（PrivacyConfigController:147）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrivacyConfigServiceImpl.saveConsent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；dto: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PrivacyConfigController.saveConsent:150` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "保存同意失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 148 行）：`return ResponseEntity.ok(ApiResponse.success("保存同意成功", null));`
  - Controller 返回（第 150 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "保存同意失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            privacyConfigService.saveConsent(dto);
            return ResponseEntity.ok(ApiResponse.success("保存同意成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "保存同意失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrivacyConfigServiceImpl.saveConsent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 44. `GET /api/admin/operations/privacy-configs/consents/user/{userId}` — 获取用户的同意记录：获取指定用户的所有同意记录

- **接口标识**：`GET /api/admin/operations/privacy-configs/consents/user/{userId}`（Controller：`PrivacyConfigController.getUserConsents`，`src/main/java/com/petshop/controller/PrivacyConfigController.java:156`；方法头行 `158`）
- **模块/用途**：`compliance`；获取用户的同意记录：获取指定用户的所有同意记录
- **返回类型**：`ResponseEntity<ApiResponse<List<ConsentDTO>>>`

**主要调用链**

- `PrivacyConfigController.getUserConsents`（`src/main/java/com/petshop/controller/PrivacyConfigController.java:158`）
  - `PrivacyConfigServiceImpl.getUserConsents`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:61`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrivacyConfigController.getUserConsents` → `PrivacyConfigServiceImpl.getUserConsents` [遗留核心业务]（PrivacyConfigController:161）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrivacyConfigServiceImpl.getUserConsents`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PrivacyConfigController.getUserConsents:164` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取用户同意记录失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 162 行）：`return ResponseEntity.ok(ApiResponse.success("获取用户同意记录成功", consents));`
  - Controller 返回（第 164 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取用户同意记录失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ConsentDTO> consents = privacyConfigService.getUserConsents(userId);
            return ResponseEntity.ok(ApiResponse.success("获取用户同意记录成功", consents));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取用户同意记录失败：" + e.getMessage()));
        }
```

`PrivacyConfigServiceImpl.getUserConsents`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:61`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrivacyConfigServiceImpl.getUserConsents），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 45. `GET /api/admin/operations/privacy-configs/consents` — 获取所有同意记录：获取所有用户的同意记录

- **接口标识**：`GET /api/admin/operations/privacy-configs/consents`（Controller：`PrivacyConfigController.getAllConsents`，`src/main/java/com/petshop/controller/PrivacyConfigController.java:170`；方法头行 `172`）
- **模块/用途**：`compliance`；获取所有同意记录：获取所有用户的同意记录
- **返回类型**：`ResponseEntity<ApiResponse<List<ConsentDTO>>>`

**主要调用链**

- `PrivacyConfigController.getAllConsents`（`src/main/java/com/petshop/controller/PrivacyConfigController.java:172`）
  - `PrivacyConfigServiceImpl.getAllConsents`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:66`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrivacyConfigController.getAllConsents` → `PrivacyConfigServiceImpl.getAllConsents` [遗留核心业务]（PrivacyConfigController:174）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrivacyConfigServiceImpl.getAllConsents`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PrivacyConfigController.getAllConsents:177` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取所有同意记录失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 175 行）：`return ResponseEntity.ok(ApiResponse.success("获取所有同意记录成功", consents));`
  - Controller 返回（第 177 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "获取所有同意记录失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ConsentDTO> consents = privacyConfigService.getAllConsents();
            return ResponseEntity.ok(ApiResponse.success("获取所有同意记录成功", consents));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取所有同意记录失败：" + e.getMessage()));
        }
```

`PrivacyConfigServiceImpl.getAllConsents`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:66`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrivacyConfigServiceImpl.getAllConsents），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 46. `POST /api/admin/operations/privacy-configs/consents/{id}/withdraw` — 撤回同意：撤回已同意的隐私政策

- **接口标识**：`POST /api/admin/operations/privacy-configs/consents/{id}/withdraw`（Controller：`PrivacyConfigController.withdrawConsent`，`src/main/java/com/petshop/controller/PrivacyConfigController.java:183`；方法头行 `184`）
- **模块/用途**：`compliance`；撤回同意：撤回已同意的隐私政策
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `PrivacyConfigController.withdrawConsent`（`src/main/java/com/petshop/controller/PrivacyConfigController.java:184`）
  - `PrivacyConfigServiceImpl.withdrawConsent`（`src/main/java/com/petshop/service/impl/PrivacyConfigServiceImpl.java:71`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PrivacyConfigController.withdrawConsent` → `PrivacyConfigServiceImpl.withdrawConsent` [遗留核心业务]（PrivacyConfigController:188）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PrivacyConfigServiceImpl.withdrawConsent`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PrivacyConfigController.withdrawConsent:191` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "撤回同意失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 189 行）：`return ResponseEntity.ok(ApiResponse.success("撤回同意成功", null));`
  - Controller 返回（第 191 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "撤回同意失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            privacyConfigService.withdrawConsent(id, reason);
            return ResponseEntity.ok(ApiResponse.success("撤回同意成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "撤回同意失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PrivacyConfigServiceImpl.withdrawConsent），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。