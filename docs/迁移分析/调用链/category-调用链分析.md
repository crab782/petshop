# category（类目）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/category-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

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
| 有数据库读取的接口 | 18 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 11 |
| 调用链带 @Transactional 的接口 | 9 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `GET /api/admin/categories` | `AdminCategoryController.getAllCategories` | AdminCategoryController.getAllCategories → AdminCategoryService.getAllCategories → AdminCategoryController.convertToDTOs → 等 4 个方法 → AdminCategoryMapper.selectList[READ] | category | — | DB读 | 1 |
| 2 | `GET /api/admin/categories/tree` | `AdminCategoryController.getCategoryTree` | AdminCategoryController.getCategoryTree → AdminCategoryService.getCategoryTree → AdminCategoryService.buildCategoryTree → 等 4 个方法 → AdminCategoryMapper.selectList[READ] | category | — | DB读 | 1 |
| 3 | `POST /api/admin/categories` | `AdminCategoryController.createCategory` | AdminCategoryController.createCategory → AdminCategoryService.createCategory → AdminCategoryController.convertToDTO → AdminCategoryMapper.selectOne[READ] | category | 有 | DB写、DB读 | 1 |
| 4 | `PUT /api/admin/categories/{id}` | `AdminCategoryController.updateCategory` | AdminCategoryController.updateCategory → AdminCategoryService.findById → AdminCategoryService.updateCategory → 等 4 个方法 → AdminCategoryMapper.selectById[READ] | category | 有 | DB写、DB读 | 1 |
| 5 | `DELETE /api/admin/categories/{id}` | `AdminCategoryController.deleteCategory` | AdminCategoryController.deleteCategory → AdminCategoryService.deleteCategory → AdminCategoryMapper.selectById[READ] | category | 有 | DB写、DB读 | 1 |
| 6 | `PUT /api/admin/categories/batch/sort` | `AdminCategoryController.batchUpdateSort` | AdminCategoryController.batchUpdateSort → AdminCategoryService.updateSortOrder → AdminCategoryMapper.selectById[READ] | category | 有 | DB写、DB读 | 1 |
| 7 | `PUT /api/admin/categories/{id}/toggle` | `AdminCategoryController.toggleCategory` | AdminCategoryController.toggleCategory → AdminCategoryService.toggleCategory → AdminCategoryService.convertToDTO → AdminCategoryMapper.selectById[READ] | category | 有 | DB写、DB读 | 1 |
| 8 | `PUT /api/admin/categories/{id}/rules` | `AdminCategoryController.updateSpecialRules` | AdminCategoryController.updateSpecialRules → AdminCategoryService.updateSpecialRules → AdminCategoryService.convertToDTO → AdminCategoryMapper.selectById[READ] | category | 有 | DB写、DB读 | 1 |
| 9 | `GET /api/merchant/category-access-rules/my-qualifications` | `MerchantCategoryAccessRuleController.getMyQualifications` | MerchantCategoryAccessRuleController.getMyQualifications → CategoryAccessRuleServiceImpl.getMerchantAllQualifications | — | — | — | 1 |
| 10 | `GET /api/merchant/category-access-rules/qualifications/{categoryId}` | `MerchantCategoryAccessRuleController.getQualificationByCategory` | MerchantCategoryAccessRuleController.getQualificationByCategory → CategoryAccessRuleServiceImpl.getMerchantQualificationStatus | — | — | — | 1 |
| 11 | `POST /api/merchant/category-access-rules/validate` | `MerchantCategoryAccessRuleController.validateQualification` | MerchantCategoryAccessRuleController.validateQualification → CategoryAccessRuleServiceImpl.validateQualification | — | — | — | 1 |
| 12 | `GET /api/merchant/category-access-rules/requirements/{categoryId}` | `MerchantCategoryAccessRuleController.getCategoryRequirements` | MerchantCategoryAccessRuleController.getCategoryRequirements → CategoryAccessRuleServiceImpl.findByCategoryId | — | — | — | 1 |
| 13 | `GET /api/admin/category-access-rules` | `CategoryAccessRuleController.getRules` | CategoryAccessRuleController.getRules → CategoryAccessRuleServiceImpl.findAll | — | — | — | 1 |
| 14 | `GET /api/admin/category-access-rules/category/{categoryId}` | `CategoryAccessRuleController.getRulesByCategory` | CategoryAccessRuleController.getRulesByCategory → CategoryAccessRuleServiceImpl.findByCategoryId | — | — | — | 1 |
| 15 | `GET /api/admin/category-access-rules/by-type/{categoryType}` | `CategoryAccessRuleController.getRulesByType` | CategoryAccessRuleController.getRulesByType → CategoryAccessRuleServiceImpl.findByCategoryType | — | — | — | 1 |
| 16 | `POST /api/admin/category-access-rules` | `CategoryAccessRuleController.createRule` | CategoryAccessRuleController.createRule → CategoryAccessRuleServiceImpl.create | — | — | — | 1 |
| 17 | `PUT /api/admin/category-access-rules/{id}` | `CategoryAccessRuleController.updateRule` | CategoryAccessRuleController.updateRule → CategoryAccessRuleServiceImpl.update | — | — | — | 1 |
| 18 | `DELETE /api/admin/category-access-rules/{id}` | `CategoryAccessRuleController.deleteRule` | CategoryAccessRuleController.deleteRule → CategoryAccessRuleServiceImpl.delete | — | — | — | 1 |
| 19 | `PUT /api/admin/category-access-rules/{id}/toggle` | `CategoryAccessRuleController.toggleRuleStatus` | CategoryAccessRuleController.toggleRuleStatus → CategoryAccessRuleServiceImpl.toggleStatus | — | — | — | 1 |
| 20 | `DELETE /api/admin/category-access-rules/batch` | `CategoryAccessRuleController.batchDelete` | CategoryAccessRuleController.batchDelete → CategoryAccessRuleServiceImpl.batchDelete | — | — | — | 1 |
| 21 | `PUT /api/admin/category-access-rules/batch/enable` | `CategoryAccessRuleController.batchEnable` | CategoryAccessRuleController.batchEnable → CategoryAccessRuleServiceImpl.batchEnable | — | — | — | 1 |
| 22 | `PUT /api/admin/category-access-rules/batch/disable` | `CategoryAccessRuleController.batchDisable` | CategoryAccessRuleController.batchDisable → CategoryAccessRuleServiceImpl.batchDisable | — | — | — | 1 |
| 23 | `POST /api/admin/category-access-rules/validate` | `CategoryAccessRuleController.validateQualification` | CategoryAccessRuleController.validateQualification → CategoryAccessRuleServiceImpl.validateQualification | — | — | — | 1 |
| 24 | `GET /api/admin/category-access-rules/statistics` | `CategoryAccessRuleController.getStatistics` | CategoryAccessRuleController.getStatistics → CategoryAccessRuleServiceImpl.getRuleStatistics | — | — | — | 1 |
| 25 | `GET /api/admin/category-access-rules/{id}` | `CategoryAccessRuleController.getRuleDetail` | CategoryAccessRuleController.getRuleDetail → CategoryAccessRuleServiceImpl.findById | — | — | — | 1 |
| 26 | `GET /api/admin/category-logs` | `CategoryOperationLogController.getLogs` | CategoryOperationLogController.getLogs → CategoryOperationLogServiceImpl.queryLogs → CategoryOperationLogController.getTargetName → 等 5 个方法 | — | — | — | 1 |
| 27 | `GET /api/admin/category-logs/{id}` | `CategoryOperationLogController.getLogDetail` | CategoryOperationLogController.getLogDetail → CategoryOperationLogServiceImpl.getLogDetail | — | — | — | 1 |
| 28 | `GET /api/admin/category-logs/export` | `CategoryOperationLogController.exportLogs` | CategoryOperationLogController.exportLogs → CategoryOperationLogServiceImpl.exportLogs → CategoryOperationLogController.buildCsvContent | — | — | — | 1 |
| 29 | `GET /api/admin/category-logs/target/{targetType}/{targetId}` | `CategoryOperationLogController.getLogsByTarget` | CategoryOperationLogController.getLogsByTarget → CategoryOperationLogServiceImpl.getByTargetId | — | — | — | 1 |
| 30 | `GET /api/admin/category-logs/operator/{operatorType}/{operatorId}` | `CategoryOperationLogController.getLogsByOperator` | CategoryOperationLogController.getLogsByOperator → CategoryOperationLogServiceImpl.getByOperatorId | — | — | — | 1 |
| 31 | `GET /api/admin/service-categories/{id}/children` | `ServiceCategoryController.getChildren` | ServiceCategoryController.getChildren → ServiceCategoryServiceImpl.getChildren | — | — | — | 1 |
| 32 | `PUT /api/admin/service-categories/{id}/sort` | `ServiceCategoryController.updateSort` | ServiceCategoryController.updateSort → ServiceCategoryServiceImpl.updateSort | — | — | — | 1 |
| 33 | `PUT /api/admin/service-categories/{id}/move` | `ServiceCategoryController.moveCategory` | ServiceCategoryController.moveCategory → ServiceCategoryServiceImpl.moveCategory | — | — | — | 1 |
| 34 | `GET /api/admin/service-categories/{id}/services` | `ServiceCategoryController.getServicesByCategory` | ServiceCategoryController.getServicesByCategory → ServiceCategoryServiceImpl.getServicesByCategory | — | — | — | 1 |
| 35 | `POST /api/admin/service-categories/import` | `ServiceCategoryController.importCategories` | ServiceCategoryController.importCategories → ServiceCategoryController.parseImportFile → ServiceCategoryServiceImpl.importCategories | — | — | — | 1 |
| 36 | `GET /api/admin/service-categories/export` | `ServiceCategoryController.exportCategories` | ServiceCategoryController.exportCategories → ServiceCategoryServiceImpl.exportCategories | — | — | — | 1 |
| 37 | `GET /api/admin/service-templates` | `ServiceTemplateController.getTemplates` | ServiceTemplateController.getTemplates → ServiceTemplateService.findAll → ServiceTemplateService.countUsage → 等 4 个方法 → ServiceTemplateMapper.selectList[READ] | service_template、service_category、service_template_item | — | DB读 | 1 |
| 38 | `GET /api/admin/service-templates/{id}` | `ServiceTemplateController.getTemplate` | ServiceTemplateController.getTemplate → ServiceTemplateService.findById → ServiceTemplateService.countUsage → ServiceTemplateMapper.selectById[READ] | service_template、service_category、service_template_item | — | DB读 | 1 |
| 39 | `POST /api/admin/service-templates` | `ServiceTemplateController.createTemplate` | ServiceTemplateController.createTemplate → ServiceTemplateService.create → ServiceTemplateService.findById → 等 4 个方法 → ServiceTemplateMapper.insert[INSERT] | service_template、service_template_item、service_category | — | DB写、DB读 | 1 |
| 40 | `PUT /api/admin/service-templates/{id}` | `ServiceTemplateController.updateTemplate` | ServiceTemplateController.updateTemplate → ServiceTemplateService.update → ServiceTemplateService.findById → 等 4 个方法 → ServiceTemplateMapper.selectById[READ] | service_template、service_template_item、service_category | — | DB写、DB读 | 1 |
| 41 | `DELETE /api/admin/service-templates/{id}` | `ServiceTemplateController.deleteTemplate` | ServiceTemplateController.deleteTemplate → ServiceTemplateService.delete → ServiceTemplateMapper.selectById[READ] | service_template、service_template_item | 有 | DB写、DB读 | 1 |
| 42 | `POST /api/admin/service-templates/{id}/copy` | `ServiceTemplateController.copyTemplate` | ServiceTemplateController.copyTemplate → ServiceTemplateService.copyTemplate → ServiceTemplateService.findById → 等 4 个方法 → ServiceTemplateMapper.selectById[READ] | service_template、service_template_item、service_category | 有 | DB写、DB读 | 1 |
| 43 | `PUT /api/admin/service-templates/{id}/toggle` | `ServiceTemplateController.toggleTemplateStatus` | ServiceTemplateController.toggleTemplateStatus → ServiceTemplateService.toggleStatus → ServiceTemplateService.findById → 等 4 个方法 → ServiceTemplateMapper.selectById[READ] | service_template、service_category、service_template_item | 有 | DB写、DB读 | 1 |
| 44 | `GET /api/admin/service-templates/{id}/usage-stats` | `ServiceTemplateController.getUsageStats` | ServiceTemplateController.getUsageStats → ServiceTemplateService.getUsageStats → ServiceTemplateService.countUsage → 等 6 个方法 → ServiceTemplateMapper.selectById[READ] | service_template | — | DB读 | 1 |
| 45 | `GET /api/merchant/service-templates/available` | `ServiceTemplateController.getAvailableTemplates` | ServiceTemplateController.getAvailableTemplates → ServiceTemplateService.findAvailableTemplates → ServiceTemplateService.findAll → 等 4 个方法 → ServiceTemplateMapper.selectList[READ] | service_template、service_category、service_template_item | — | DB读 | 1 |
| 46 | `POST /api/merchant/service-templates/{id}/apply` | `ServiceTemplateController.applyTemplate` | ServiceTemplateController.applyTemplate → ServiceTemplateController.getCurrentMerchantId → ServiceTemplateService.applyTemplate → 等 5 个方法 → ServiceTemplateMapper.selectById[READ] | service_template、service_category、service_template_item | — | DB读 | 1 |

## 4. 逐接口调用链明细

### 1. `GET /api/admin/categories` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/categories`（Controller：`AdminCategoryController.getAllCategories`，`src/main/java/com/petshop/controller/api/AdminCategoryController.java:28`；方法头行 `29`）
- **模块/用途**：`category`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<CategoryDTO>>>`

**主要调用链**

- `AdminCategoryController.getAllCategories`（`src/main/java/com/petshop/controller/api/AdminCategoryController.java:29`）
  - `AdminCategoryService.getAllCategories`（`src/main/java/com/petshop/service/AdminCategoryService.java:21`）
    - `AdminCategoryMapper.selectList` **[READ]** 表 `category`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `AdminCategoryController.convertToDTOs`（`src/main/java/com/petshop/controller/api/AdminCategoryController.java:155`）
    - `AdminCategoryController.convertToDTO`（`src/main/java/com/petshop/controller/api/AdminCategoryController.java:163`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`category`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminCategoryController.getAllCategories` → `AdminCategoryService.getAllCategories` [遗留核心业务]（AdminCategoryController:33）；`AdminCategoryController.getAllCategories` → `AdminCategoryController.convertToDTOs` [遗留核心业务]（AdminCategoryController:34）；`AdminCategoryController.convertToDTOs` → `AdminCategoryController.convertToDTO` [遗留核心业务]（AdminCategoryController:158）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`AdminCategoryMapper.selectList` 查 `category`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Category::getEnabled, enabled)；wrapper..eq(Category::getLevel, level)；wrapper..eq(Category::getParentId, parentId)；wrapper..ord…。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `AdminCategoryService.getAllCategories:24` `enabled != null` → `wrapper.eq(Category::getEnabled, enabled)`
  - [分支] `AdminCategoryService.getAllCategories:27` `level != null` → `wrapper.eq(Category::getLevel, level)`
  - [分支] `AdminCategoryService.getAllCategories:30` `parentId != null` → `wrapper.eq(Category::getParentId, parentId)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 35 行）：`return ResponseEntity.ok(ApiResponse.success(categoryDTOs));`
  - 组装/转换：`AdminCategoryController.convertToDTOs` 存在集合/流式/属性拷贝聚合；`AdminCategoryController.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：AdminCategoryController.convertToDTO：`BeanUtils.copyProperties(category, dto)`
- **Controller 实现摘录**：

```java
        List<Category> categories = adminCategoryService.getAllCategories(enabled, level, parentId);
        List<CategoryDTO> categoryDTOs = convertToDTOs(categories);
        return ResponseEntity.ok(ApiResponse.success(categoryDTOs));
```

`AdminCategoryService.getAllCategories`（`src/main/java/com/petshop/service/AdminCategoryService.java:21`；方法体共 14 行）：

```java
        LambdaQueryWrapper<Category> wrapper = new LambdaQueryWrapper<>();

        if (enabled != null) {
            wrapper.eq(Category::getEnabled, enabled);
        }
        if (level != null) {
            wrapper.eq(Category::getLevel, level);
        }
        if (parentId != null) {
            wrapper.eq(Category::getParentId, parentId);
        }

        wrapper.orderByAsc(Category::getSortOrder);
        return adminCategoryMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 2. `GET /api/admin/categories/tree` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/categories/tree`（Controller：`AdminCategoryController.getCategoryTree`，`src/main/java/com/petshop/controller/api/AdminCategoryController.java:38`；方法头行 `39`）
- **模块/用途**：`category`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<CategoryDTO>>>`

**主要调用链**

- `AdminCategoryController.getCategoryTree`（`src/main/java/com/petshop/controller/api/AdminCategoryController.java:39`）
  - `AdminCategoryService.getCategoryTree`（`src/main/java/com/petshop/service/AdminCategoryService.java:38`）
    - `AdminCategoryMapper.selectList` **[READ]** 表 `category`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AdminCategoryService.buildCategoryTree`（`src/main/java/com/petshop/service/AdminCategoryService.java:49`）
      - `AdminCategoryService.convertToDTO`（`src/main/java/com/petshop/service/AdminCategoryService.java:69`）
      - `AdminCategoryService.buildCategoryTree`（`src/main/java/com/petshop/service/AdminCategoryService.java:49`） — 递归/循环调用（不再展开）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`category`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminCategoryController.getCategoryTree` → `AdminCategoryService.getCategoryTree` [遗留核心业务]（AdminCategoryController:41）；`AdminCategoryService.getCategoryTree` → `AdminCategoryService.buildCategoryTree` [遗留核心业务]（AdminCategoryService:46）；`AdminCategoryService.buildCategoryTree` → `AdminCategoryService.convertToDTO` [遗留核心业务]（AdminCategoryService:57）；`AdminCategoryService.buildCategoryTree` → `AdminCategoryService.buildCategoryTree` [遗留核心业务]（AdminCategoryService:58）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`AdminCategoryMapper.selectList` 查 `category`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(Category::getEnabled, enabled)；wrapper..orderByAsc(Category::getSortOrder)。
  - 处理分支规则：当 `matchesParent` 时 → `dto.setChildren(children)`（AdminCategoryService.buildCategoryTree:56）；当 `!children.isEmpty()` 时 → `dto.setChildren(children)`（AdminCategoryService.buildCategoryTree:59）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `AdminCategoryService.getCategoryTree:40` `enabled != null` → `wrapper.eq(Category::getEnabled, enabled)`
  - [分支] `AdminCategoryService.buildCategoryTree:56` `matchesParent` → `dto.setChildren(children)`
  - [分支] `AdminCategoryService.buildCategoryTree:59` `!children.isEmpty()` → `dto.setChildren(children)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 42 行）：`return ResponseEntity.ok(ApiResponse.success(tree));`
  - 组装/转换：`AdminCategoryService.buildCategoryTree` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<CategoryDTO> tree = adminCategoryService.getCategoryTree(enabled);
        return ResponseEntity.ok(ApiResponse.success(tree));
```

`AdminCategoryService.getCategoryTree`（`src/main/java/com/petshop/service/AdminCategoryService.java:38`；方法体共 8 行）：

```java
        LambdaQueryWrapper<Category> wrapper = new LambdaQueryWrapper<>();
        if (enabled != null) {
            wrapper.eq(Category::getEnabled, enabled);
        }
        wrapper.orderByAsc(Category::getSortOrder);

        List<Category> allCategories = adminCategoryMapper.selectList(wrapper);
        return buildCategoryTree(allCategories, null);
```

`AdminCategoryService.buildCategoryTree`（`src/main/java/com/petshop/service/AdminCategoryService.java:49`；方法体共 17 行）：

```java
        List<CategoryDTO> tree = new ArrayList<>();

        for (Category category : allCategories) {
            boolean matchesParent = (category.getParentId() == null && parentId == null) ||
                (category.getParentId() != null && category.getParentId().equals(parentId));

            if (matchesParent) {
                CategoryDTO dto = convertToDTO(category);
                List<CategoryDTO> children = buildCategoryTree(allCategories, category.getId());
                if (!children.isEmpty()) {
                    dto.setChildren(children);
                }
                tree.add(dto);
            }
        }

    // …（已截断，共 17 行，其余见源码）
```

`AdminCategoryService.convertToDTO`（`src/main/java/com/petshop/service/AdminCategoryService.java:69`；方法体共 15 行）：

```java
        CategoryDTO dto = new CategoryDTO();
        dto.setId(category.getId());
        dto.setParentId(category.getParentId());
        dto.setLevel(category.getLevel());
        dto.setName(category.getName());
        dto.setCode(category.getCode());
        dto.setIcon(category.getIcon());
        dto.setDescription(category.getDescription());
        dto.setSortOrder(category.getSortOrder());
        dto.setEnabled(category.getEnabled());
        dto.setSpecialRules(category.getSpecialRules());
        dto.setMetadata(category.getMetadata());
        dto.setCreatedAt(category.getCreatedAt());
        dto.setUpdatedAt(category.getUpdatedAt());
        return dto;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 3. `POST /api/admin/categories` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/admin/categories`（Controller：`AdminCategoryController.createCategory`，`src/main/java/com/petshop/controller/api/AdminCategoryController.java:45`；方法头行 `46`）
- **模块/用途**：`category`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<CategoryDTO>>`

**主要调用链**

- `AdminCategoryController.createCategory`（`src/main/java/com/petshop/controller/api/AdminCategoryController.java:46`）
  - `AdminCategoryService.createCategory`（`src/main/java/com/petshop/service/AdminCategoryService.java:88`）
    - `AdminCategoryMapper.selectOne` **[READ]** 表 `category`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Category>().eq(Category::getCode, category.getCode())`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AdminCategoryMapper.insert` **[INSERT]** 表 `category`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `AdminCategoryController.convertToDTO`（`src/main/java/com/petshop/controller/api/AdminCategoryController.java:163`）

- **可能产生的副作用**：`INSERT` `category`（`AdminCategoryMapper.insert`，字段：createdAt、updatedAt）
- **关联数据表**：`category`
- **事务边界**：
  - `AdminCategoryService.createCategory`（`src/main/java/com/petshop/service/AdminCategoryService.java:88`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminCategoryController.createCategory` → `AdminCategoryService.createCategory` [遗留核心业务]（AdminCategoryController:50）；`AdminCategoryController.createCategory` → `AdminCategoryController.convertToDTO` [遗留核心业务]（AdminCategoryController:51）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：新增 `category`：写入字段 [createdAt、updatedAt]（AdminCategoryService.createCategory 内变量 `category` 的 setter）；使用 `AdminCategoryMapper.insert`。
  - 拒绝/异常业务规则：当 `category.getCode() != null && !category.getCode().trim().isEmpty()` 时 → `throw new RuntimeException("分类代码已存在")`（AdminCategoryService.createCategory:89）；当 `existing != null` 时 → `throw new RuntimeException("分类代码已存在")`（AdminCategoryService.createCategory:92）。
  - 处理分支规则：当 `category.getCreatedAt() == null` 时 → `category.setCreatedAt(LocalDateTime.now())`（AdminCategoryService.createCategory:97）；当 `category.getUpdatedAt() == null` 时 → `category.setUpdatedAt(LocalDateTime.now())`（AdminCategoryService.createCategory:100）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AdminCategoryService.createCategory:89` `category.getCode() != null && !category.getCode().trim().isEmpty()` → `throw new RuntimeException("分类代码已存在")`
  - [拒绝/异常] `AdminCategoryService.createCategory:92` `existing != null` → `throw new RuntimeException("分类代码已存在")`
  - [分支] `AdminCategoryService.createCategory:97` `category.getCreatedAt() == null` → `category.setCreatedAt(LocalDateTime.now())`
  - [分支] `AdminCategoryService.createCategory:100` `category.getUpdatedAt() == null` → `category.setUpdatedAt(LocalDateTime.now())`
- **异常触发条件**：
  - `AdminCategoryService.createCategory:93` 抛出 `RuntimeException`：`throw new RuntimeException("分类代码已存在")`
  - `AdminCategoryController.createCategory:52` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("分类创建成功", dto));`
- **数据修改及副作用明细**：
  - `AdminCategoryService.createCategory:103` → `AdminCategoryMapper.insert` **INSERT** `category`；字段：createdAt、updatedAt（AdminCategoryService.createCategory 内变量 `category` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AdminCategoryMapper.selectOne`→`category`；查重/重复分支：AdminCategoryService.createCategory:89 `category.getCode() != null && !category.getCode().trim().isEmpty()` → “分类代码已存在”；AdminCategoryService.createCategory:92 `existing != null` → “分类代码已存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：AdminCategoryService.createCategory:89 `category.getCode() != null && !category.getCode().trim().isEmpty()` → “分类代码已存在”；AdminCategoryService.createCategory:92 `existing != null` → “分类代码已存在”；SQL 脚本定义的唯一约束：`category` UNIQUE(name)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 52 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("分类创建成功", dto));`
  - 组装/转换：`AdminCategoryController.createCategory` 存在集合/流式/属性拷贝聚合；`AdminCategoryController.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：AdminCategoryController.createCategory：`BeanUtils.copyProperties(request, category)`；AdminCategoryController.convertToDTO：`BeanUtils.copyProperties(category, dto)`
- **Controller 实现摘录**：

```java
        Category category = new Category();
        BeanUtils.copyProperties(request, category);
        Category createdCategory = adminCategoryService.createCategory(category);
        CategoryDTO dto = convertToDTO(createdCategory);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("分类创建成功", dto));
```

`AdminCategoryService.createCategory`（`src/main/java/com/petshop/service/AdminCategoryService.java:88`；方法体共 16 行）：

```java
        if (category.getCode() != null && !category.getCode().trim().isEmpty()) {
            Category existing = adminCategoryMapper.selectOne(
                new LambdaQueryWrapper<Category>().eq(Category::getCode, category.getCode()));
            if (existing != null) {
                throw new RuntimeException("分类代码已存在");
            }
        }

        if (category.getCreatedAt() == null) {
            category.setCreatedAt(LocalDateTime.now());
        }
        if (category.getUpdatedAt() == null) {
            category.setUpdatedAt(LocalDateTime.now());
        }
        adminCategoryMapper.insert(category);
        return category;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 4. `PUT /api/admin/categories/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/categories/{id}`（Controller：`AdminCategoryController.updateCategory`，`src/main/java/com/petshop/controller/api/AdminCategoryController.java:56`；方法头行 `57`）
- **模块/用途**：`category`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<CategoryDTO>>`

**主要调用链**

- `AdminCategoryController.updateCategory`（`src/main/java/com/petshop/controller/api/AdminCategoryController.java:57`）
  - `AdminCategoryService.findById`（`src/main/java/com/petshop/service/AdminCategoryService.java:183`）
    - `AdminCategoryMapper.selectById` **[READ]** 表 `category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `AdminCategoryService.updateCategory`（`src/main/java/com/petshop/service/AdminCategoryService.java:108`）
    - `AdminCategoryMapper.selectById` **[READ]** 表 `category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AdminCategoryMapper.selectOne` **[READ]** 表 `category`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Category>().eq(Category::getCode, category.getCode())`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AdminCategoryMapper.updateById` **[UPDATE]** 表 `category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `AdminCategoryController.convertToDTO`（`src/main/java/com/petshop/controller/api/AdminCategoryController.java:163`）

- **可能产生的副作用**：`UPDATE` `category`（`AdminCategoryMapper.updateById`，字段：id、updatedAt）
- **关联数据表**：`category`
- **事务边界**：
  - `AdminCategoryService.updateCategory`（`src/main/java/com/petshop/service/AdminCategoryService.java:108`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminCategoryController.updateCategory` → `AdminCategoryService.findById` [遗留核心业务]（AdminCategoryController:60）；`AdminCategoryController.updateCategory` → `AdminCategoryService.updateCategory` [遗留核心业务]（AdminCategoryController:94）；`AdminCategoryController.updateCategory` → `AdminCategoryController.convertToDTO` [遗留核心业务]（AdminCategoryController:95）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `category`：可写字段/赋值 [id、updatedAt]（AdminCategoryService.updateCategory 内变量 `category` 的 setter）；`AdminCategoryMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `existingCategory == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分类不存在"))`（AdminCategoryController.updateCategory:61）；当 `existing == null` 时 → `throw new RuntimeException("分类不存在")`（AdminCategoryService.updateCategory:110）；当 `category.getCode() != null && !category.getCode().equals(existing.getCode())` 时 → `throw new RuntimeException("分类代码已存在")`（AdminCategoryService.updateCategory:114）；当 `duplicate != null` 时 → `throw new RuntimeException("分类代码已存在")`（AdminCategoryService.updateCategory:117）。
  - 处理分支规则：当 `request.getName() != null` 时 → `existingCategory.setName(request.getName())`（AdminCategoryController.updateCategory:66）；当 `request.getCode() != null` 时 → `existingCategory.setCode(request.getCode())`（AdminCategoryController.updateCategory:69）；当 `request.getParentId() != null` 时 → `existingCategory.setParentId(request.getParentId())`（AdminCategoryController.updateCategory:72）；当 `request.getLevel() != null` 时 → `existingCategory.setLevel(request.getLevel())`（AdminCategoryController.updateCategory:75）；当 `request.getIcon() != null` 时 → `existingCategory.setIcon(request.getIcon())`（AdminCategoryController.updateCategory:78）；当 `request.getDescription() != null` 时 → `existingCategory.setDescription(request.getDescription())`（AdminCategoryController.updateCategory:81）；当 `request.getSortOrder() != null` 时 → `existingCategory.setSortOrder(request.getSortOrder())`（AdminCategoryController.updateCategory:84）；当 `request.getSpecialRules() != null` 时 → `existingCategory.setSpecialRules(request.getSpecialRules())`（AdminCategoryController.updateCategory:87）；当 `request.getMetadata() != null` 时 → `existingCategory.setMetadata(request.getMetadata())`（AdminCategoryController.updateCategory:90）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AdminCategoryController.updateCategory:61` `existingCategory == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "分类不存在"))`
  - [分支] `AdminCategoryController.updateCategory:66` `request.getName() != null` → `existingCategory.setName(request.getName())`
  - [分支] `AdminCategoryController.updateCategory:69` `request.getCode() != null` → `existingCategory.setCode(request.getCode())`
  - [分支] `AdminCategoryController.updateCategory:72` `request.getParentId() != null` → `existingCategory.setParentId(request.getParentId())`
  - [分支] `AdminCategoryController.updateCategory:75` `request.getLevel() != null` → `existingCategory.setLevel(request.getLevel())`
  - [分支] `AdminCategoryController.updateCategory:78` `request.getIcon() != null` → `existingCategory.setIcon(request.getIcon())`
  - [分支] `AdminCategoryController.updateCategory:81` `request.getDescription() != null` → `existingCategory.setDescription(request.getDescription())`
  - [分支] `AdminCategoryController.updateCategory:84` `request.getSortOrder() != null` → `existingCategory.setSortOrder(request.getSortOrder())`
  - [分支] `AdminCategoryController.updateCategory:87` `request.getSpecialRules() != null` → `existingCategory.setSpecialRules(request.getSpecialRules())`
  - [分支] `AdminCategoryController.updateCategory:90` `request.getMetadata() != null` → `existingCategory.setMetadata(request.getMetadata())`
  - [拒绝/异常] `AdminCategoryService.updateCategory:110` `existing == null` → `throw new RuntimeException("分类不存在")`
  - [拒绝/异常] `AdminCategoryService.updateCategory:114` `category.getCode() != null && !category.getCode().equals(existing.getCode())` → `throw new RuntimeException("分类代码已存在")`
  - [拒绝/异常] `AdminCategoryService.updateCategory:117` `duplicate != null` → `throw new RuntimeException("分类代码已存在")`
- **异常触发条件**：
  - `AdminCategoryService.updateCategory:111` 抛出 `RuntimeException`：`throw new RuntimeException("分类不存在")`
  - `AdminCategoryService.updateCategory:118` 抛出 `RuntimeException`：`throw new RuntimeException("分类代码已存在")`
  - `AdminCategoryController.updateCategory:62` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分类不存在"));`
- **数据修改及副作用明细**：
  - `AdminCategoryService.updateCategory:124` → `AdminCategoryMapper.updateById` **UPDATE** `category`；字段：id、updatedAt（AdminCategoryService.updateCategory 内变量 `category` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AdminCategoryMapper.selectById`→`category`、`AdminCategoryMapper.selectById`→`category`、`AdminCategoryMapper.selectOne`→`category`；查重/重复分支：AdminCategoryService.updateCategory:110 `existing == null` → “分类不存在”；AdminCategoryService.updateCategory:114 `category.getCode() != null && !category.getCode().equals(existing.getCode())` → “分类代码已存在”；AdminCategoryService.updateCategory:117 `duplicate != null` → “分类代码已存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：AdminCategoryService.updateCategory:110 `existing == null` → “分类不存在”；AdminCategoryService.updateCategory:114 `category.getCode() != null && !category.getCode().equals(existing.getCode())` → “分类代码已存在”；AdminCategoryService.updateCategory:117 `duplicate != null` → “分类代码已存在”；SQL 脚本定义的唯一约束：`category` UNIQUE(name)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`category` 先读后写（`AdminCategoryMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 62 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "分类不存在"));`
  - Controller 返回（第 96 行）：`return ResponseEntity.ok(ApiResponse.success("分类更新成功", dto));`
  - 组装/转换：`AdminCategoryController.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：AdminCategoryController.convertToDTO：`BeanUtils.copyProperties(category, dto)`
- **Controller 实现摘录**：

```java
        Category existingCategory = adminCategoryService.findById(id);
        if (existingCategory == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "分类不存在"));
        }

        if (request.getName() != null) {
            existingCategory.setName(request.getName());
        }
        if (request.getCode() != null) {
            existingCategory.setCode(request.getCode());
        }
        if (request.getParentId() != null) {
            existingCategory.setParentId(request.getParentId());
        }
        if (request.getLevel() != null) {
            existingCategory.setLevel(request.getLevel());
        }
        if (request.getIcon() != null) {
            existingCategory.setIcon(request.getIcon());
        }
        if (request.getDescription() != null) {
            existingCategory.setDescription(request.getDescription());
        }
    // …（已截断，共 37 行，其余见源码）
```

`AdminCategoryService.findById`（`src/main/java/com/petshop/service/AdminCategoryService.java:183`；方法体共 1 行）：

```java
        return adminCategoryMapper.selectById(id);
```

`AdminCategoryService.updateCategory`（`src/main/java/com/petshop/service/AdminCategoryService.java:108`；方法体共 17 行）：

```java
        Category existing = adminCategoryMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("分类不存在");
        }

        if (category.getCode() != null && !category.getCode().equals(existing.getCode())) {
            Category duplicate = adminCategoryMapper.selectOne(
                new LambdaQueryWrapper<Category>().eq(Category::getCode, category.getCode()));
            if (duplicate != null) {
                throw new RuntimeException("分类代码已存在");
            }
        }

        category.setId(id);
        category.setUpdatedAt(LocalDateTime.now());
        adminCategoryMapper.updateById(category);
    // …（已截断，共 17 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 5. `DELETE /api/admin/categories/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`DELETE /api/admin/categories/{id}`（Controller：`AdminCategoryController.deleteCategory`，`src/main/java/com/petshop/controller/api/AdminCategoryController.java:99`；方法头行 `100`）
- **模块/用途**：`category`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Void>>`

**主要调用链**

- `AdminCategoryController.deleteCategory`（`src/main/java/com/petshop/controller/api/AdminCategoryController.java:100`）
  - `AdminCategoryService.deleteCategory`（`src/main/java/com/petshop/service/AdminCategoryService.java:129`）
    - `AdminCategoryMapper.selectById` **[READ]** 表 `category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AdminCategoryMapper.selectList` **[READ]** 表 `category`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<Category>().eq(Category::getParentId, id)`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AdminCategoryMapper.deleteById` **[DELETE]** 表 `category`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `category`（`AdminCategoryMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`category`
- **事务边界**：
  - `AdminCategoryService.deleteCategory`（`src/main/java/com/petshop/service/AdminCategoryService.java:129`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminCategoryController.deleteCategory` → `AdminCategoryService.deleteCategory` [遗留核心业务]（AdminCategoryController:102）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `category`：物理删除（未发现 @TableLogic）；`AdminCategoryMapper.deleteById`。
  - 拒绝/异常业务规则：当 `category == null` 时 → `throw new RuntimeException("分类不存在")`（AdminCategoryService.deleteCategory:131）；当 `!children.isEmpty()` 时 → `throw new RuntimeException("该分类下存在子分类，无法删除")`（AdminCategoryService.deleteCategory:137）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AdminCategoryService.deleteCategory:131` `category == null` → `throw new RuntimeException("分类不存在")`
  - [拒绝/异常] `AdminCategoryService.deleteCategory:137` `!children.isEmpty()` → `throw new RuntimeException("该分类下存在子分类，无法删除")`
- **异常触发条件**：
  - `AdminCategoryService.deleteCategory:132` 抛出 `RuntimeException`：`throw new RuntimeException("分类不存在")`
  - `AdminCategoryService.deleteCategory:138` 抛出 `RuntimeException`：`throw new RuntimeException("该分类下存在子分类，无法删除")`
  - `AdminCategoryController.deleteCategory:105` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
- **数据修改及副作用明细**：
  - `AdminCategoryService.deleteCategory:141` → `AdminCategoryMapper.deleteById` **DELETE** `category`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AdminCategoryMapper.selectById`→`category`、`AdminCategoryMapper.selectList`→`category`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`category` UNIQUE(name)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`category` 先读后写（`AdminCategoryMapper.deleteById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 103 行）：`return ResponseEntity.ok(ApiResponse.success("分类删除成功", null));`
  - Controller 返回（第 105 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            adminCategoryService.deleteCategory(id);
            return ResponseEntity.ok(ApiResponse.success("分类删除成功", null));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        }
```

`AdminCategoryService.deleteCategory`（`src/main/java/com/petshop/service/AdminCategoryService.java:129`；方法体共 12 行）：

```java
        Category category = adminCategoryMapper.selectById(id);
        if (category == null) {
            throw new RuntimeException("分类不存在");
        }

        List<Category> children = adminCategoryMapper.selectList(
            new LambdaQueryWrapper<Category>().eq(Category::getParentId, id));
        if (!children.isEmpty()) {
            throw new RuntimeException("该分类下存在子分类，无法删除");
        }

        adminCategoryMapper.deleteById(id);
```

- **尚未确认的问题**：
  - AdminCategoryController.deleteCategory:104 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 6. `PUT /api/admin/categories/batch/sort` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/categories/batch/sort`（Controller：`AdminCategoryController.batchUpdateSort`，`src/main/java/com/petshop/controller/api/AdminCategoryController.java:110`；方法头行 `111`）
- **模块/用途**：`category`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `AdminCategoryController.batchUpdateSort`（`src/main/java/com/petshop/controller/api/AdminCategoryController.java:111`）
  - `AdminCategoryService.updateSortOrder`（`src/main/java/com/petshop/service/AdminCategoryService.java:145`）
    - `AdminCategoryMapper.selectById` **[READ]** 表 `category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AdminCategoryMapper.updateById` **[UPDATE]** 表 `category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `category`（`AdminCategoryMapper.updateById`，字段：sortOrder、updatedAt）
- **关联数据表**：`category`
- **事务边界**：
  - `AdminCategoryService.updateSortOrder`（`src/main/java/com/petshop/service/AdminCategoryService.java:145`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminCategoryController.batchUpdateSort` → `AdminCategoryService.updateSortOrder` [遗留核心业务]（AdminCategoryController:118）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `category`：可写字段/赋值 [sortOrder、updatedAt]（AdminCategoryService.updateSortOrder 内变量 `category` 的 setter）；`AdminCategoryMapper.updateById`，条件 `主键 id = 入参`。
  - 处理分支规则：当 `id != null && sortOrder != null` 时 → `adminCategoryService.updateSortOrder(id, sortOrder); updatedCount++`（AdminCategoryController.batchUpdateSort:117）；当 `category != null` 时 → `category.setSortOrder(sortOrder); category.setUpdatedAt(LocalDateTime.now())`（AdminCategoryService.updateSortOrder:147）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `AdminCategoryController.batchUpdateSort:117` `id != null && sortOrder != null` → `adminCategoryService.updateSortOrder(id, sortOrder); updatedCount++`
  - [分支] `AdminCategoryService.updateSortOrder:147` `category != null` → `category.setSortOrder(sortOrder); category.setUpdatedAt(LocalDateTime.now())`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `AdminCategoryService.updateSortOrder:150` → `AdminCategoryMapper.updateById` **UPDATE** `category`；字段：sortOrder、updatedAt（AdminCategoryService.updateSortOrder 内变量 `category` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AdminCategoryMapper.selectById`→`category`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`category` UNIQUE(name)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`category` 先读后写（`AdminCategoryMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 127 行）：`return ResponseEntity.ok(ApiResponse.success("批量更新排序成功", result));`
  - 组装/转换：`AdminCategoryController.batchUpdateSort` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        int updatedCount = 0;
        for (Map<String, Object> item : items) {
            Integer id = (Integer) item.get("id");
            Integer sortOrder = (Integer) item.get("sortOrder");
            if (id != null && sortOrder != null) {
                adminCategoryService.updateSortOrder(id, sortOrder);
                updatedCount++;
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("updatedCount", updatedCount);
        result.put("totalCount", items.size());

        return ResponseEntity.ok(ApiResponse.success("批量更新排序成功", result));
```

`AdminCategoryService.updateSortOrder`（`src/main/java/com/petshop/service/AdminCategoryService.java:145`；方法体共 6 行）：

```java
        Category category = adminCategoryMapper.selectById(id);
        if (category != null) {
            category.setSortOrder(sortOrder);
            category.setUpdatedAt(LocalDateTime.now());
            adminCategoryMapper.updateById(category);
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 7. `PUT /api/admin/categories/{id}/toggle` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/categories/{id}/toggle`（Controller：`AdminCategoryController.toggleCategory`，`src/main/java/com/petshop/controller/api/AdminCategoryController.java:130`；方法头行 `131`）
- **模块/用途**：`category`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<CategoryDTO>>`

**主要调用链**

- `AdminCategoryController.toggleCategory`（`src/main/java/com/petshop/controller/api/AdminCategoryController.java:131`）
  - `AdminCategoryService.toggleCategory`（`src/main/java/com/petshop/service/AdminCategoryService.java:155`）
    - `AdminCategoryMapper.selectById` **[READ]** 表 `category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AdminCategoryMapper.updateById` **[UPDATE]** 表 `category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AdminCategoryService.convertToDTO`（`src/main/java/com/petshop/service/AdminCategoryService.java:69`）

- **可能产生的副作用**：`UPDATE` `category`（`AdminCategoryMapper.updateById`，字段：enabled、updatedAt）
- **关联数据表**：`category`
- **事务边界**：
  - `AdminCategoryService.toggleCategory`（`src/main/java/com/petshop/service/AdminCategoryService.java:155`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminCategoryController.toggleCategory` → `AdminCategoryService.toggleCategory` [遗留核心业务]（AdminCategoryController:133）；`AdminCategoryService.toggleCategory` → `AdminCategoryService.convertToDTO` [遗留核心业务]（AdminCategoryService:166）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `category`：可写字段/赋值 [enabled、updatedAt]（AdminCategoryService.toggleCategory 内变量 `category` 的 setter）；`AdminCategoryMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `category == null` 时 → `throw new RuntimeException("分类不存在")`（AdminCategoryService.toggleCategory:157）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AdminCategoryService.toggleCategory:157` `category == null` → `throw new RuntimeException("分类不存在")`
- **异常触发条件**：
  - `AdminCategoryService.toggleCategory:158` 抛出 `RuntimeException`：`throw new RuntimeException("分类不存在")`
  - `AdminCategoryController.toggleCategory:136` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
- **数据修改及副作用明细**：
  - `AdminCategoryService.toggleCategory:164` → `AdminCategoryMapper.updateById` **UPDATE** `category`；字段：enabled、updatedAt（AdminCategoryService.toggleCategory 内变量 `category` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AdminCategoryMapper.selectById`→`category`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`category` UNIQUE(name)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`category` 先读后写（`AdminCategoryMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 134 行）：`return ResponseEntity.ok(ApiResponse.success("分类状态更新成功", dto));`
  - Controller 返回（第 136 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            CategoryDTO dto = adminCategoryService.toggleCategory(id);
            return ResponseEntity.ok(ApiResponse.success("分类状态更新成功", dto));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        }
```

`AdminCategoryService.toggleCategory`（`src/main/java/com/petshop/service/AdminCategoryService.java:155`；方法体共 11 行）：

```java
        Category category = adminCategoryMapper.selectById(id);
        if (category == null) {
            throw new RuntimeException("分类不存在");
        }

        boolean newStatus = !Boolean.TRUE.equals(category.getEnabled());
        category.setEnabled(newStatus);
        category.setUpdatedAt(LocalDateTime.now());
        adminCategoryMapper.updateById(category);

        return convertToDTO(category);
```

`AdminCategoryService.convertToDTO`（`src/main/java/com/petshop/service/AdminCategoryService.java:69`；方法体共 15 行）：

```java
        CategoryDTO dto = new CategoryDTO();
        dto.setId(category.getId());
        dto.setParentId(category.getParentId());
        dto.setLevel(category.getLevel());
        dto.setName(category.getName());
        dto.setCode(category.getCode());
        dto.setIcon(category.getIcon());
        dto.setDescription(category.getDescription());
        dto.setSortOrder(category.getSortOrder());
        dto.setEnabled(category.getEnabled());
        dto.setSpecialRules(category.getSpecialRules());
        dto.setMetadata(category.getMetadata());
        dto.setCreatedAt(category.getCreatedAt());
        dto.setUpdatedAt(category.getUpdatedAt());
        return dto;
```

- **尚未确认的问题**：
  - AdminCategoryController.toggleCategory:135 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 8. `PUT /api/admin/categories/{id}/rules` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/categories/{id}/rules`（Controller：`AdminCategoryController.updateSpecialRules`，`src/main/java/com/petshop/controller/api/AdminCategoryController.java:141`；方法头行 `142`）
- **模块/用途**：`category`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<CategoryDTO>>`

**主要调用链**

- `AdminCategoryController.updateSpecialRules`（`src/main/java/com/petshop/controller/api/AdminCategoryController.java:142`）
  - `AdminCategoryService.updateSpecialRules`（`src/main/java/com/petshop/service/AdminCategoryService.java:170`）
    - `AdminCategoryMapper.selectById` **[READ]** 表 `category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AdminCategoryMapper.updateById` **[UPDATE]** 表 `category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/AdminCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `AdminCategoryService.convertToDTO`（`src/main/java/com/petshop/service/AdminCategoryService.java:69`）

- **可能产生的副作用**：`UPDATE` `category`（`AdminCategoryMapper.updateById`，字段：specialRules、updatedAt）
- **关联数据表**：`category`
- **事务边界**：
  - `AdminCategoryService.updateSpecialRules`（`src/main/java/com/petshop/service/AdminCategoryService.java:170`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`AdminCategoryController.updateSpecialRules` → `AdminCategoryService.updateSpecialRules` [遗留核心业务]（AdminCategoryController:151）；`AdminCategoryService.updateSpecialRules` → `AdminCategoryService.convertToDTO` [遗留核心业务]（AdminCategoryService:180）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `category`：可写字段/赋值 [specialRules、updatedAt]（AdminCategoryService.updateSpecialRules 内变量 `category` 的 setter）；`AdminCategoryMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `rules == null` 时 → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "特殊规则不能为空"))`（AdminCategoryController.updateSpecialRules:146）；当 `category == null` 时 → `throw new RuntimeException("分类不存在")`（AdminCategoryService.updateSpecialRules:172）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `AdminCategoryController.updateSpecialRules:146` `rules == null` → `return ResponseEntity.badRequest(); .body(ApiResponse.error(400, "特殊规则不能为空"))`
  - [拒绝/异常] `AdminCategoryService.updateSpecialRules:172` `category == null` → `throw new RuntimeException("分类不存在")`
- **异常触发条件**：
  - `AdminCategoryService.updateSpecialRules:173` 抛出 `RuntimeException`：`throw new RuntimeException("分类不存在")`
  - `AdminCategoryController.updateSpecialRules:147` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "特殊规则不能为空"));`
- **数据修改及副作用明细**：
  - `AdminCategoryService.updateSpecialRules:178` → `AdminCategoryMapper.updateById` **UPDATE** `category`；字段：specialRules、updatedAt（AdminCategoryService.updateSpecialRules 内变量 `category` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`AdminCategoryMapper.selectById`→`category`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`category` UNIQUE(name)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`category` 先读后写（`AdminCategoryMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 147 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "特殊规则不能为空"));`
  - Controller 返回（第 152 行）：`return ResponseEntity.ok(ApiResponse.success("特殊规则更新成功", dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String rules = request.get("specialRules");
        if (rules == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "特殊规则不能为空"));
        }

        CategoryDTO dto = adminCategoryService.updateSpecialRules(id, rules);
        return ResponseEntity.ok(ApiResponse.success("特殊规则更新成功", dto));
```

`AdminCategoryService.updateSpecialRules`（`src/main/java/com/petshop/service/AdminCategoryService.java:170`；方法体共 10 行）：

```java
        Category category = adminCategoryMapper.selectById(id);
        if (category == null) {
            throw new RuntimeException("分类不存在");
        }

        category.setSpecialRules(rules);
        category.setUpdatedAt(LocalDateTime.now());
        adminCategoryMapper.updateById(category);

        return convertToDTO(category);
```

`AdminCategoryService.convertToDTO`（`src/main/java/com/petshop/service/AdminCategoryService.java:69`；方法体共 15 行）：

```java
        CategoryDTO dto = new CategoryDTO();
        dto.setId(category.getId());
        dto.setParentId(category.getParentId());
        dto.setLevel(category.getLevel());
        dto.setName(category.getName());
        dto.setCode(category.getCode());
        dto.setIcon(category.getIcon());
        dto.setDescription(category.getDescription());
        dto.setSortOrder(category.getSortOrder());
        dto.setEnabled(category.getEnabled());
        dto.setSpecialRules(category.getSpecialRules());
        dto.setMetadata(category.getMetadata());
        dto.setCreatedAt(category.getCreatedAt());
        dto.setUpdatedAt(category.getUpdatedAt());
        return dto;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 9. `GET /api/merchant/category-access-rules/my-qualifications` — 获取我的资质状态：获取商家在所有类目的资质合规状态

- **接口标识**：`GET /api/merchant/category-access-rules/my-qualifications`（Controller：`MerchantCategoryAccessRuleController.getMyQualifications`，`src/main/java/com/petshop/controller/api/merchant/MerchantCategoryAccessRuleController.java:27`；方法头行 `29`）
- **模块/用途**：`category`；获取我的资质状态：获取商家在所有类目的资质合规状态
- **返回类型**：`ResponseEntity<ApiResponse<List<MerchantQualificationStatusDTO>>>`

**主要调用链**

- `MerchantCategoryAccessRuleController.getMyQualifications`（`src/main/java/com/petshop/controller/api/merchant/MerchantCategoryAccessRuleController.java:29`）
  - `CategoryAccessRuleServiceImpl.getMerchantAllQualifications`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:84`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.getMerchantAllQualifications`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"merchant"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 32 行）：`return ResponseEntity.ok(ApiResponse.success(qualifications));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<MerchantQualificationStatusDTO> qualifications = categoryAccessRuleService.getMerchantAllQualifications(merchantId);
        return ResponseEntity.ok(ApiResponse.success(qualifications));
```

`CategoryAccessRuleServiceImpl.getMerchantAllQualifications`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:84`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.getMerchantAllQualifications），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `GET /api/merchant/category-access-rules/qualifications/{categoryId}` — 获取指定类目的资质状态：获取商家在指定类目的资质合规状态

- **接口标识**：`GET /api/merchant/category-access-rules/qualifications/{categoryId}`（Controller：`MerchantCategoryAccessRuleController.getQualificationByCategory`，`src/main/java/com/petshop/controller/api/merchant/MerchantCategoryAccessRuleController.java:36`；方法头行 `38`）
- **模块/用途**：`category`；获取指定类目的资质状态：获取商家在指定类目的资质合规状态
- **返回类型**：`ResponseEntity<ApiResponse<MerchantQualificationStatusDTO>>`

**主要调用链**

- `MerchantCategoryAccessRuleController.getQualificationByCategory`（`src/main/java/com/petshop/controller/api/merchant/MerchantCategoryAccessRuleController.java:38`）
  - `CategoryAccessRuleServiceImpl.getMerchantQualificationStatus`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:79`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.getMerchantQualificationStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"merchant"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 44 行）：`return ResponseEntity.ok(ApiResponse.success(status));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MerchantQualificationStatusDTO status = categoryAccessRuleService.getMerchantQualificationStatus(
                merchantId, categoryType, categoryId);
        return ResponseEntity.ok(ApiResponse.success(status));
```

`CategoryAccessRuleServiceImpl.getMerchantQualificationStatus`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:79`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.getMerchantQualificationStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `POST /api/merchant/category-access-rules/validate` — 校验资质：校验商家提交的资质是否满足要求

- **接口标识**：`POST /api/merchant/category-access-rules/validate`（Controller：`MerchantCategoryAccessRuleController.validateQualification`，`src/main/java/com/petshop/controller/api/merchant/MerchantCategoryAccessRuleController.java:48`；方法头行 `50`）
- **模块/用途**：`category`；校验资质：校验商家提交的资质是否满足要求
- **返回类型**：`ResponseEntity<ApiResponse<QualificationValidationResult>>`

**主要调用链**

- `MerchantCategoryAccessRuleController.validateQualification`（`src/main/java/com/petshop/controller/api/merchant/MerchantCategoryAccessRuleController.java:50`）
  - `CategoryAccessRuleServiceImpl.validateQualification`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:74`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.validateQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"merchant"})；request: @Valid。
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
  - Controller 返回（第 54 行）：`return ResponseEntity.ok(ApiResponse.success(message, result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        QualificationValidationResult result = categoryAccessRuleService.validateQualification(request);
        String message = result.getPassed() ? "资质校验通过" : "资质校验不通过";
        return ResponseEntity.ok(ApiResponse.success(message, result));
```

`CategoryAccessRuleServiceImpl.validateQualification`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:74`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.validateQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `GET /api/merchant/category-access-rules/requirements/{categoryId}` — 获取类目准入要求：获取指定类目的准入规则列表

- **接口标识**：`GET /api/merchant/category-access-rules/requirements/{categoryId}`（Controller：`MerchantCategoryAccessRuleController.getCategoryRequirements`，`src/main/java/com/petshop/controller/api/merchant/MerchantCategoryAccessRuleController.java:58`；方法头行 `59`）
- **模块/用途**：`category`；获取类目准入要求：获取指定类目的准入规则列表
- **返回类型**：`ResponseEntity<ApiResponse<List<com.petshop.dto.category.CategoryAccessRuleDTO>>>`

**主要调用链**

- `MerchantCategoryAccessRuleController.getCategoryRequirements`（`src/main/java/com/petshop/controller/api/merchant/MerchantCategoryAccessRuleController.java:59`）
  - `CategoryAccessRuleServiceImpl.findByCategoryId`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.findByCategoryId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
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
  - Controller 返回（第 63 行）：`return ResponseEntity.ok(ApiResponse.success(requirements));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<com.petshop.dto.category.CategoryAccessRuleDTO> requirements = categoryAccessRuleService.findByCategoryId(categoryId, categoryType);
        return ResponseEntity.ok(ApiResponse.success(requirements));
```

`CategoryAccessRuleServiceImpl.findByCategoryId`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:39`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.findByCategoryId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `GET /api/admin/category-access-rules` — 获取准入规则列表：获取所有类目的准入规则列表

- **接口标识**：`GET /api/admin/category-access-rules`（Controller：`CategoryAccessRuleController.getRules`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:27`；方法头行 `29`）
- **模块/用途**：`category`；获取准入规则列表：获取所有类目的准入规则列表
- **返回类型**：`ResponseEntity<ApiResponse<List<CategoryAccessRuleDTO>>>`

**主要调用链**

- `CategoryAccessRuleController.getRules`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:29`）
  - `CategoryAccessRuleServiceImpl.findAll`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.findAll`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 31 行）：`return ResponseEntity.ok(ApiResponse.success(rules));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CategoryAccessRuleDTO> rules = categoryAccessRuleService.findAll();
        return ResponseEntity.ok(ApiResponse.success(rules));
```

`CategoryAccessRuleServiceImpl.findAll`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:34`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.findAll），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `GET /api/admin/category-access-rules/category/{categoryId}` — 获取类目的准入规则：获取指定类目的所有准入规则

- **接口标识**：`GET /api/admin/category-access-rules/category/{categoryId}`（Controller：`CategoryAccessRuleController.getRulesByCategory`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:35`；方法头行 `37`）
- **模块/用途**：`category`；获取类目的准入规则：获取指定类目的所有准入规则
- **返回类型**：`ResponseEntity<ApiResponse<List<CategoryAccessRuleDTO>>>`

**主要调用链**

- `CategoryAccessRuleController.getRulesByCategory`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:37`）
  - `CategoryAccessRuleServiceImpl.findByCategoryId`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.findByCategoryId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 41 行）：`return ResponseEntity.ok(ApiResponse.success(rules));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CategoryAccessRuleDTO> rules = categoryAccessRuleService.findByCategoryId(categoryId, categoryType);
        return ResponseEntity.ok(ApiResponse.success(rules));
```

`CategoryAccessRuleServiceImpl.findByCategoryId`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:39`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.findByCategoryId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `GET /api/admin/category-access-rules/by-type/{categoryType}` — 按类目类型获取规则：获取指定类型（service/product）的所有规则

- **接口标识**：`GET /api/admin/category-access-rules/by-type/{categoryType}`（Controller：`CategoryAccessRuleController.getRulesByType`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:45`；方法头行 `47`）
- **模块/用途**：`category`；按类目类型获取规则：获取指定类型（service/product）的所有规则
- **返回类型**：`ResponseEntity<ApiResponse<List<CategoryAccessRuleDTO>>>`

**主要调用链**

- `CategoryAccessRuleController.getRulesByType`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:47`）
  - `CategoryAccessRuleServiceImpl.findByCategoryType`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.findByCategoryType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 50 行）：`return ResponseEntity.ok(ApiResponse.success(rules));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CategoryAccessRuleDTO> rules = categoryAccessRuleService.findByCategoryType(categoryType);
        return ResponseEntity.ok(ApiResponse.success(rules));
```

`CategoryAccessRuleServiceImpl.findByCategoryType`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.findByCategoryType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `POST /api/admin/category-access-rules` — 创建准入规则：为指定类目创建新的准入规则

- **接口标识**：`POST /api/admin/category-access-rules`（Controller：`CategoryAccessRuleController.createRule`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:54`；方法头行 `56`）
- **模块/用途**：`category`；创建准入规则：为指定类目创建新的准入规则
- **返回类型**：`ResponseEntity<ApiResponse<CategoryAccessRuleDTO>>`

**主要调用链**

- `CategoryAccessRuleController.createRule`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:56`）
  - `CategoryAccessRuleServiceImpl.create`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.create`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；request: @Valid。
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
  - Controller 返回（第 59 行）：`return ResponseEntity.ok(ApiResponse.success("准入规则创建成功", rule));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CategoryAccessRuleDTO rule = categoryAccessRuleService.create(request);
        return ResponseEntity.ok(ApiResponse.success("准入规则创建成功", rule));
```

`CategoryAccessRuleServiceImpl.create`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:19`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.create），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `PUT /api/admin/category-access-rules/{id}` — 更新准入规则：更新指定规则的信息

- **接口标识**：`PUT /api/admin/category-access-rules/{id}`（Controller：`CategoryAccessRuleController.updateRule`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:63`；方法头行 `65`）
- **模块/用途**：`category`；更新准入规则：更新指定规则的信息
- **返回类型**：`ResponseEntity<ApiResponse<CategoryAccessRuleDTO>>`

**主要调用链**

- `CategoryAccessRuleController.updateRule`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:65`）
  - `CategoryAccessRuleServiceImpl.update`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.update`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；request: @Valid。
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
  - Controller 返回（第 69 行）：`return ResponseEntity.ok(ApiResponse.success("准入规则更新成功", rule));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CategoryAccessRuleDTO rule = categoryAccessRuleService.update(id, request);
        return ResponseEntity.ok(ApiResponse.success("准入规则更新成功", rule));
```

`CategoryAccessRuleServiceImpl.update`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.update），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `DELETE /api/admin/category-access-rules/{id}` — 删除准入规则：删除指定的准入规则

- **接口标识**：`DELETE /api/admin/category-access-rules/{id}`（Controller：`CategoryAccessRuleController.deleteRule`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:73`；方法头行 `75`）
- **模块/用途**：`category`；删除准入规则：删除指定的准入规则
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `CategoryAccessRuleController.deleteRule`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:75`）
  - `CategoryAccessRuleServiceImpl.delete`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.delete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 77 行）：`return ResponseEntity.ok(ApiResponse.success("准入规则删除成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        categoryAccessRuleService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("准入规则删除成功", true));
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.delete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `PUT /api/admin/category-access-rules/{id}/toggle` — 启用/禁用规则：切换指定规则的状态

- **接口标识**：`PUT /api/admin/category-access-rules/{id}/toggle`（Controller：`CategoryAccessRuleController.toggleRuleStatus`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:81`；方法头行 `83`）
- **模块/用途**：`category`；启用/禁用规则：切换指定规则的状态
- **返回类型**：`ResponseEntity<ApiResponse<CategoryAccessRuleDTO>>`

**主要调用链**

- `CategoryAccessRuleController.toggleRuleStatus`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:83`）
  - `CategoryAccessRuleServiceImpl.toggleStatus`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.toggleStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 86 行）：`return ResponseEntity.ok(ApiResponse.success("规则已" + action, rule));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CategoryAccessRuleDTO rule = categoryAccessRuleService.toggleStatus(id);
        String action = "enabled".equals(rule.getStatus()) ? "启用" : "禁用";
        return ResponseEntity.ok(ApiResponse.success("规则已" + action, rule));
```

`CategoryAccessRuleServiceImpl.toggleStatus`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:54`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.toggleStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `DELETE /api/admin/category-access-rules/batch` — 批量删除规则：批量删除多个准入规则

- **接口标识**：`DELETE /api/admin/category-access-rules/batch`（Controller：`CategoryAccessRuleController.batchDelete`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:90`；方法头行 `92`）
- **模块/用途**：`category`；批量删除规则：批量删除多个准入规则
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `CategoryAccessRuleController.batchDelete`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:92`）
  - `CategoryAccessRuleServiceImpl.batchDelete`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.batchDelete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 94 行）：`return ResponseEntity.ok(ApiResponse.success("批量删除成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        categoryAccessRuleService.batchDelete(ids);
        return ResponseEntity.ok(ApiResponse.success("批量删除成功", true));
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.batchDelete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `PUT /api/admin/category-access-rules/batch/enable` — 批量启用规则：批量启用多个准入规则

- **接口标识**：`PUT /api/admin/category-access-rules/batch/enable`（Controller：`CategoryAccessRuleController.batchEnable`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:98`；方法头行 `100`）
- **模块/用途**：`category`；批量启用规则：批量启用多个准入规则
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `CategoryAccessRuleController.batchEnable`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:100`）
  - `CategoryAccessRuleServiceImpl.batchEnable`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:64`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.batchEnable`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 102 行）：`return ResponseEntity.ok(ApiResponse.success("批量启用成功", count));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        int count = categoryAccessRuleService.batchEnable(ids);
        return ResponseEntity.ok(ApiResponse.success("批量启用成功", count));
```

`CategoryAccessRuleServiceImpl.batchEnable`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:64`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.batchEnable），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `PUT /api/admin/category-access-rules/batch/disable` — 批量禁用规则：批量禁用多个准入规则

- **接口标识**：`PUT /api/admin/category-access-rules/batch/disable`（Controller：`CategoryAccessRuleController.batchDisable`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:106`；方法头行 `108`）
- **模块/用途**：`category`；批量禁用规则：批量禁用多个准入规则
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `CategoryAccessRuleController.batchDisable`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:108`）
  - `CategoryAccessRuleServiceImpl.batchDisable`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:69`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.batchDisable`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 110 行）：`return ResponseEntity.ok(ApiResponse.success("批量禁用成功", count));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        int count = categoryAccessRuleService.batchDisable(ids);
        return ResponseEntity.ok(ApiResponse.success("批量禁用成功", count));
```

`CategoryAccessRuleServiceImpl.batchDisable`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:69`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.batchDisable），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `POST /api/admin/category-access-rules/validate` — 校验商家资质：校验商家是否满足指定类目的资质要求

- **接口标识**：`POST /api/admin/category-access-rules/validate`（Controller：`CategoryAccessRuleController.validateQualification`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:114`；方法头行 `116`）
- **模块/用途**：`category`；校验商家资质：校验商家是否满足指定类目的资质要求
- **返回类型**：`ResponseEntity<ApiResponse<QualificationValidationResult>>`

**主要调用链**

- `CategoryAccessRuleController.validateQualification`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:116`）
  - `CategoryAccessRuleServiceImpl.validateQualification`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:74`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.validateQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；request: @Valid。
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
  - Controller 返回（第 120 行）：`return ResponseEntity.ok(ApiResponse.success(message, result));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        QualificationValidationResult result = categoryAccessRuleService.validateQualification(request);
        String message = result.getPassed() ? "资质校验通过" : "资质校验不通过";
        return ResponseEntity.ok(ApiResponse.success(message, result));
```

`CategoryAccessRuleServiceImpl.validateQualification`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:74`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.validateQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `GET /api/admin/category-access-rules/statistics` — 获取规则统计：获取准入规则的统计数据

- **接口标识**：`GET /api/admin/category-access-rules/statistics`（Controller：`CategoryAccessRuleController.getStatistics`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:124`；方法头行 `126`）
- **模块/用途**：`category`；获取规则统计：获取准入规则的统计数据
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `CategoryAccessRuleController.getStatistics`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:126`）
  - `CategoryAccessRuleServiceImpl.getRuleStatistics`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:89`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.getRuleStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 128 行）：`return ResponseEntity.ok(ApiResponse.success(statistics));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> statistics = categoryAccessRuleService.getRuleStatistics();
        return ResponseEntity.ok(ApiResponse.success(statistics));
```

`CategoryAccessRuleServiceImpl.getRuleStatistics`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:89`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.getRuleStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `GET /api/admin/category-access-rules/{id}` — 获取规则详情：获取指定规则的详细信息

- **接口标识**：`GET /api/admin/category-access-rules/{id}`（Controller：`CategoryAccessRuleController.getRuleDetail`，`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:132`；方法头行 `134`）
- **模块/用途**：`category`；获取规则详情：获取指定规则的详细信息
- **返回类型**：`ResponseEntity<ApiResponse<CategoryAccessRuleDTO>>`

**主要调用链**

- `CategoryAccessRuleController.getRuleDetail`（`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java:134`）
  - `CategoryAccessRuleServiceImpl.findById`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryAccessRuleServiceImpl.findById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@RequirePermission(roles = {"admin"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 136 行）：`return ResponseEntity.ok(ApiResponse.success(rule));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CategoryAccessRuleDTO rule = categoryAccessRuleService.findById(id);
        return ResponseEntity.ok(ApiResponse.success(rule));
```

`CategoryAccessRuleServiceImpl.findById`（`src/main/java/com/petshop/service/impl/category/CategoryAccessRuleServiceImpl.java:29`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryAccessRuleServiceImpl.findById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `GET /api/admin/category-logs` — 获取操作日志列表：获取类目操作日志列表，支持多种筛选条件和分页

- **接口标识**：`GET /api/admin/category-logs`（Controller：`CategoryOperationLogController.getLogs`，`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:38`；方法头行 `40`）
- **模块/用途**：`category`；获取操作日志列表：获取类目操作日志列表，支持多种筛选条件和分页
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `CategoryOperationLogController.getLogs`（`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:40`）
  - `CategoryOperationLogServiceImpl.queryLogs`（`src/main/java/com/petshop/service/impl/category/CategoryOperationLogServiceImpl.java:19`）
  - `CategoryOperationLogController.getTargetName`（`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:215`）
    - `CategoryOperationLogServiceImpl.getLogDetail`（`src/main/java/com/petshop/service/impl/category/CategoryOperationLogServiceImpl.java:24`）
  - `CategoryOperationLogController.buildPageResult`（`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:202`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CategoryOperationLogController.getLogs` → `CategoryOperationLogController.getTargetName` [遗留核心业务]（CategoryOperationLogController:83）；`CategoryOperationLogController.getLogs` → `CategoryOperationLogController.buildPageResult` [遗留核心业务]（CategoryOperationLogController:93）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryOperationLogServiceImpl.queryLogs`、`CategoryOperationLogServiceImpl.getLogDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"category:log:view"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 处理分支规则：当 `"service_category".equals(log.getTargetType()) || "product_category".equals(log.getTargetType()) || "template".equals(l…` 时 → `dto.setTargetName(targetName)`（CategoryOperationLogController.getLogs:79）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `CategoryOperationLogController.getLogs:79` `"service_category".equals(log.getTargetType()) || "product_category".equals(log.getTargetType()) || "template".equals(log.getTargetType())` → `dto.setTargetName(targetName)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 90 行）：`return dto;`
  - Controller 返回（第 93 行）：`return buildPageResult(dtoList, logPage.getTotal(), logPage.getPages(), page, pageSize);`
  - 组装/转换：`CategoryOperationLogController.getLogs` 存在集合/流式/属性拷贝聚合；`CategoryOperationLogController.buildPageResult` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        CategoryOperationLogQueryRequest request = new CategoryOperationLogQueryRequest();
        request.setOperatorId(operatorId);
        request.setOperatorType(operatorType);
        request.setOperationType(operationType);
        request.setTargetType(targetType);
        request.setTargetId(targetId);
        request.setStartDate(startDate);
        request.setEndDate(endDate);
        request.setKeyword(keyword);
        request.setPage(page);
        request.setPageSize(pageSize);

        var logPage = categoryOperationLogService.queryLogs(request);

        List<CategoryOperationLogDTO> dtoList = logPage.getRecords().stream().map(log -> {
            CategoryOperationLogDTO dto = new CategoryOperationLogDTO();
            dto.setId(log.getId());
            dto.setOperatorId(log.getOperatorId());
            dto.setOperatorType(log.getOperatorType());
            dto.setOperationType(log.getOperationType());
            dto.setTargetType(log.getTargetType());
            dto.setTargetId(log.getTargetId());
            dto.setOperationDetail(log.getOperationDetail());
            dto.setIpAddress(log.getIpAddress());
    // …（已截断，共 41 行，其余见源码）
```

`CategoryOperationLogServiceImpl.queryLogs`（`src/main/java/com/petshop/service/impl/category/CategoryOperationLogServiceImpl.java:19`；方法体共 1 行）：

```java
        return new Page<>();
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryOperationLogServiceImpl.queryLogs、CategoryOperationLogServiceImpl.getLogDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/admin/category-logs/{id}` — 获取日志详情：根据 ID 获取操作日志详情

- **接口标识**：`GET /api/admin/category-logs/{id}`（Controller：`CategoryOperationLogController.getLogDetail`，`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:97`；方法头行 `99`）
- **模块/用途**：`category`；获取日志详情：根据 ID 获取操作日志详情
- **返回类型**：`ResponseEntity<ApiResponse<CategoryOperationLogDTO>>`

**主要调用链**

- `CategoryOperationLogController.getLogDetail`（`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:99`）
  - `CategoryOperationLogServiceImpl.getLogDetail`（`src/main/java/com/petshop/service/impl/category/CategoryOperationLogServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryOperationLogServiceImpl.getLogDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"category:log:view"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `dto == null` 时 → `return ResponseEntity.status(404).body(ApiResponse.error("日志不存在"))`（CategoryOperationLogController.getLogDetail:104）。
- **关键分支条件**：
  - [拒绝/异常] `CategoryOperationLogController.getLogDetail:104` `dto == null` → `return ResponseEntity.status(404).body(ApiResponse.error("日志不存在"))`
- **异常触发条件**：
  - `CategoryOperationLogController.getLogDetail:105` 错误返回：`return ResponseEntity.status(404).body(ApiResponse.error("日志不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 105 行）：`return ResponseEntity.status(404).body(ApiResponse.error("日志不存在"));`
  - Controller 返回（第 108 行）：`return ResponseEntity.ok(ApiResponse.success(dto));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CategoryOperationLogDTO dto = categoryOperationLogService.getLogDetail(id);

        if (dto == null) {
            return ResponseEntity.status(404).body(ApiResponse.error("日志不存在"));
        }

        return ResponseEntity.ok(ApiResponse.success(dto));
```

`CategoryOperationLogServiceImpl.getLogDetail`（`src/main/java/com/petshop/service/impl/category/CategoryOperationLogServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryOperationLogServiceImpl.getLogDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `GET /api/admin/category-logs/export` — 导出操作日志：导出符合条件的操作日志为 Excel 文件

- **接口标识**：`GET /api/admin/category-logs/export`（Controller：`CategoryOperationLogController.exportLogs`，`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:112`；方法头行 `114`）
- **模块/用途**：`category`；导出操作日志：导出符合条件的操作日志为 Excel 文件
- **返回类型**：`ResponseEntity<byte[]>`

**主要调用链**

- `CategoryOperationLogController.exportLogs`（`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:114`）
  - `CategoryOperationLogServiceImpl.exportLogs`（`src/main/java/com/petshop/service/impl/category/CategoryOperationLogServiceImpl.java:29`）
  - `CategoryOperationLogController.buildCsvContent`（`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:219`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CategoryOperationLogController.exportLogs` → `CategoryOperationLogController.buildCsvContent` [遗留核心业务]（CategoryOperationLogController:136）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryOperationLogServiceImpl.exportLogs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"category:log:export"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 143 行）：`return ResponseEntity.ok() .headers(headers) .body(csvContent.getBytes(StandardCharsets.UTF_8));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CategoryOperationLogQueryRequest request = new CategoryOperationLogQueryRequest();
        request.setOperatorId(operatorId);
        request.setOperatorType(operatorType);
        request.setOperationType(operationType);
        request.setTargetType(targetType);
        request.setTargetId(targetId);
        request.setStartDate(startDate);
        request.setEndDate(endDate);
        request.setKeyword(keyword);

        List<CategoryOperationLog> logs = categoryOperationLogService.exportLogs(request);

        String csvContent = buildCsvContent(logs);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv;charset=UTF-8"));
        headers.setContentDispositionFormData("attachment",
            URLEncoder.encode("category_operation_logs.csv", StandardCharsets.UTF_8));

        return ResponseEntity.ok()
                .headers(headers)
                .body(csvContent.getBytes(StandardCharsets.UTF_8));
```

`CategoryOperationLogServiceImpl.exportLogs`（`src/main/java/com/petshop/service/impl/category/CategoryOperationLogServiceImpl.java:29`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryOperationLogServiceImpl.exportLogs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `GET /api/admin/category-logs/target/{targetType}/{targetId}` — 获取目标对象的日志：获取指定目标对象的所有操作日志

- **接口标识**：`GET /api/admin/category-logs/target/{targetType}/{targetId}`（Controller：`CategoryOperationLogController.getLogsByTarget`，`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:149`；方法头行 `151`）
- **模块/用途**：`category`；获取目标对象的日志：获取指定目标对象的所有操作日志
- **返回类型**：`ResponseEntity<ApiResponse<List<CategoryOperationLogDTO>>>`

**主要调用链**

- `CategoryOperationLogController.getLogsByTarget`（`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:151`）
  - `CategoryOperationLogServiceImpl.getByTargetId`（`src/main/java/com/petshop/service/impl/category/CategoryOperationLogServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryOperationLogServiceImpl.getByTargetId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"category:log:view"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 169 行）：`return dto;`
  - Controller 返回（第 172 行）：`return ResponseEntity.ok(ApiResponse.success(dtoList));`
  - 组装/转换：`CategoryOperationLogController.getLogsByTarget` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<CategoryOperationLog> logs = categoryOperationLogService.getByTargetId(targetType, targetId);

        List<CategoryOperationLogDTO> dtoList = logs.stream().map(log -> {
            CategoryOperationLogDTO dto = new CategoryOperationLogDTO();
            dto.setId(log.getId());
            dto.setOperatorId(log.getOperatorId());
            dto.setOperatorType(log.getOperatorType());
            dto.setOperationType(log.getOperationType());
            dto.setTargetType(log.getTargetType());
            dto.setTargetId(log.getTargetId());
            dto.setOperationDetail(log.getOperationDetail());
            dto.setIpAddress(log.getIpAddress());
            dto.setCreatedAt(log.getCreatedAt());
            dto.setUpdatedAt(log.getUpdatedAt());
            return dto;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success(dtoList));
```

`CategoryOperationLogServiceImpl.getByTargetId`（`src/main/java/com/petshop/service/impl/category/CategoryOperationLogServiceImpl.java:39`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryOperationLogServiceImpl.getByTargetId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `GET /api/admin/category-logs/operator/{operatorType}/{operatorId}` — 获取操作人的日志：获取指定操作人的所有操作日志

- **接口标识**：`GET /api/admin/category-logs/operator/{operatorType}/{operatorId}`（Controller：`CategoryOperationLogController.getLogsByOperator`，`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:176`；方法头行 `178`）
- **模块/用途**：`category`；获取操作人的日志：获取指定操作人的所有操作日志
- **返回类型**：`ResponseEntity<ApiResponse<List<CategoryOperationLogDTO>>>`

**主要调用链**

- `CategoryOperationLogController.getLogsByOperator`（`src/main/java/com/petshop/controller/api/admin/CategoryOperationLogController.java:178`）
  - `CategoryOperationLogServiceImpl.getByOperatorId`（`src/main/java/com/petshop/service/impl/category/CategoryOperationLogServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CategoryOperationLogServiceImpl.getByOperatorId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"category:log:view"})；未标注 Bean Validation 校验注解。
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
  - Controller 返回（第 196 行）：`return dto;`
  - Controller 返回（第 199 行）：`return ResponseEntity.ok(ApiResponse.success(dtoList));`
  - 组装/转换：`CategoryOperationLogController.getLogsByOperator` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<CategoryOperationLog> logs = categoryOperationLogService.getByOperatorId(operatorType, operatorId);

        List<CategoryOperationLogDTO> dtoList = logs.stream().map(log -> {
            CategoryOperationLogDTO dto = new CategoryOperationLogDTO();
            dto.setId(log.getId());
            dto.setOperatorId(log.getOperatorId());
            dto.setOperatorType(log.getOperatorType());
            dto.setOperationType(log.getOperationType());
            dto.setTargetType(log.getTargetType());
            dto.setTargetId(log.getTargetId());
            dto.setOperationDetail(log.getOperationDetail());
            dto.setIpAddress(log.getIpAddress());
            dto.setCreatedAt(log.getCreatedAt());
            dto.setUpdatedAt(log.getUpdatedAt());
            return dto;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success(dtoList));
```

`CategoryOperationLogServiceImpl.getByOperatorId`（`src/main/java/com/petshop/service/impl/category/CategoryOperationLogServiceImpl.java:44`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CategoryOperationLogServiceImpl.getByOperatorId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `GET /api/admin/service-categories/{id}/children` — 获取子类目列表：获取指定父类目的子类目列表，支持懒加载

- **接口标识**：`GET /api/admin/service-categories/{id}/children`（Controller：`ServiceCategoryController.getChildren`，`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:36`；方法头行 `38`）
- **模块/用途**：`category`；获取子类目列表：获取指定父类目的子类目列表，支持懒加载
- **返回类型**：`ResponseEntity<ApiResponse<List<ServiceCategoryDTO>>>`

**主要调用链**

- `ServiceCategoryController.getChildren`（`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:38`）
  - `ServiceCategoryServiceImpl.getChildren`（`src/main/java/com/petshop/service/impl/ServiceCategoryServiceImpl.java:118`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceCategoryController.getChildren` → `ServiceCategoryServiceImpl.getChildren` [遗留核心业务]（ServiceCategoryController:44）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceCategoryServiceImpl.getChildren`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"category:service:view"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ServiceCategoryController.getChildren:48` 错误返回：`return ResponseEntity.ok(ApiResponse.error("获取子类目列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 45 行）：`return ResponseEntity.ok(ApiResponse.success(children));`
  - Controller 返回（第 48 行）：`return ResponseEntity.ok(ApiResponse.error("获取子类目列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ServiceCategoryDTO> children = serviceCategoryService.getChildren(id, lazy);
            return ResponseEntity.ok(ApiResponse.success(children));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("获取子类目列表失败：" + e.getMessage()));
        }
```

`ServiceCategoryServiceImpl.getChildren`（`src/main/java/com/petshop/service/impl/ServiceCategoryServiceImpl.java:118`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceCategoryServiceImpl.getChildren），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `PUT /api/admin/service-categories/{id}/sort` — 调整类目排序：调整服务类目的排序顺序

- **接口标识**：`PUT /api/admin/service-categories/{id}/sort`（Controller：`ServiceCategoryController.updateSort`，`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:56`；方法头行 `58`）
- **模块/用途**：`category`；调整类目排序：调整服务类目的排序顺序
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ServiceCategoryController.updateSort`（`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:58`）
  - `ServiceCategoryServiceImpl.updateSort`（`src/main/java/com/petshop/service/impl/ServiceCategoryServiceImpl.java:128`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceCategoryController.updateSort` → `ServiceCategoryServiceImpl.updateSort` [遗留核心业务]（ServiceCategoryController:64）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceCategoryServiceImpl.updateSort`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"category:service:edit"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ServiceCategoryController.updateSort:68` 错误返回：`return ResponseEntity.ok(ApiResponse.error("调整类目排序失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 65 行）：`return ResponseEntity.ok(ApiResponse.success("类目排序调整成功", true));`
  - Controller 返回（第 68 行）：`return ResponseEntity.ok(ApiResponse.error("调整类目排序失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            serviceCategoryService.updateSort(id, sortOrder);
            return ResponseEntity.ok(ApiResponse.success("类目排序调整成功", true));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("调整类目排序失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceCategoryServiceImpl.updateSort），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `PUT /api/admin/service-categories/{id}/move` — 调整类目层级：调整服务类目的父级和层级关系

- **接口标识**：`PUT /api/admin/service-categories/{id}/move`（Controller：`ServiceCategoryController.moveCategory`，`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:73`；方法头行 `75`）
- **模块/用途**：`category`；调整类目层级：调整服务类目的父级和层级关系
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ServiceCategoryController.moveCategory`（`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:75`）
  - `ServiceCategoryServiceImpl.moveCategory`（`src/main/java/com/petshop/service/impl/ServiceCategoryServiceImpl.java:133`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceCategoryController.moveCategory` → `ServiceCategoryServiceImpl.moveCategory` [遗留核心业务]（ServiceCategoryController:81）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceCategoryServiceImpl.moveCategory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"category:service:edit"})；request: @Validated。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ServiceCategoryController.moveCategory:85` 错误返回：`return ResponseEntity.ok(ApiResponse.error("调整类目层级失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 82 行）：`return ResponseEntity.ok(ApiResponse.success("类目层级调整成功", true));`
  - Controller 返回（第 85 行）：`return ResponseEntity.ok(ApiResponse.error("调整类目层级失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            serviceCategoryService.moveCategory(id, request.getParentId(), request.getSortOrder());
            return ResponseEntity.ok(ApiResponse.success("类目层级调整成功", true));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("调整类目层级失败：" + e.getMessage()));
        }
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceCategoryServiceImpl.moveCategory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 34. `GET /api/admin/service-categories/{id}/services` — 获取关联服务列表：获取指定类目的关联服务列表

- **接口标识**：`GET /api/admin/service-categories/{id}/services`（Controller：`ServiceCategoryController.getServicesByCategory`，`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:90`；方法头行 `92`）
- **模块/用途**：`category`；获取关联服务列表：获取指定类目的关联服务列表
- **返回类型**：`ResponseEntity<ApiResponse<List<ServiceCategory>>>`

**主要调用链**

- `ServiceCategoryController.getServicesByCategory`（`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:92`）
  - `ServiceCategoryServiceImpl.getServicesByCategory`（`src/main/java/com/petshop/service/impl/ServiceCategoryServiceImpl.java:138`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceCategoryController.getServicesByCategory` → `ServiceCategoryServiceImpl.getServicesByCategory` [遗留核心业务]（ServiceCategoryController:97）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceCategoryServiceImpl.getServicesByCategory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"category:service:view"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ServiceCategoryController.getServicesByCategory:101` 错误返回：`return ResponseEntity.ok(ApiResponse.error("获取关联服务列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 98 行）：`return ResponseEntity.ok(ApiResponse.success(services));`
  - Controller 返回（第 101 行）：`return ResponseEntity.ok(ApiResponse.error("获取关联服务列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<ServiceCategory> services = serviceCategoryService.getServicesByCategory(id);
            return ResponseEntity.ok(ApiResponse.success(services));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("获取关联服务列表失败：" + e.getMessage()));
        }
```

`ServiceCategoryServiceImpl.getServicesByCategory`（`src/main/java/com/petshop/service/impl/ServiceCategoryServiceImpl.java:138`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceCategoryServiceImpl.getServicesByCategory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 35. `POST /api/admin/service-categories/import` — 批量导入服务类目：批量导入服务类目（支持 Excel 文件上传）

- **接口标识**：`POST /api/admin/service-categories/import`（Controller：`ServiceCategoryController.importCategories`，`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:106`；方法头行 `108`）
- **模块/用途**：`category`；批量导入服务类目：批量导入服务类目（支持 Excel 文件上传）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `ServiceCategoryController.importCategories`（`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:108`）
  - `ServiceCategoryController.parseImportFile`（`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:141`）
  - `ServiceCategoryServiceImpl.importCategories`（`src/main/java/com/petshop/service/impl/ServiceCategoryServiceImpl.java:143`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceCategoryController.importCategories` → `ServiceCategoryController.parseImportFile` [遗留核心业务]（ServiceCategoryController:113）；`ServiceCategoryController.importCategories` → `ServiceCategoryServiceImpl.importCategories` [遗留核心业务]（ServiceCategoryController:114）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceCategoryServiceImpl.importCategories`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"category:service:create"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ServiceCategoryController.importCategories:123` 错误返回：`return ResponseEntity.ok(ApiResponse.error("批量导入失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 120 行）：`return ResponseEntity.ok(ApiResponse.success("批量导入成功，共导入 " + count + " 条记录"));`
  - Controller 返回（第 123 行）：`return ResponseEntity.ok(ApiResponse.error("批量导入失败：" + e.getMessage()));`
  - 组装/转换：`ServiceCategoryController.importCategories` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<ImportServiceCategoryDTO> categories = parseImportFile(file);
            int count = serviceCategoryService.importCategories(categories);

            Map<String, Object> result = new HashMap<>();
            result.put("count", count);
            result.put("fileName", file.getOriginalFilename());

            return ResponseEntity.ok(ApiResponse.success("批量导入成功，共导入 " + count + " 条记录"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("批量导入失败：" + e.getMessage()));
        }
```

`ServiceCategoryServiceImpl.importCategories`（`src/main/java/com/petshop/service/impl/ServiceCategoryServiceImpl.java:143`；方法体共 1 行）：

```java
        return 0;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceCategoryServiceImpl.importCategories），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 36. `GET /api/admin/service-categories/export` — 导出服务类目：导出所有服务类目数据

- **接口标识**：`GET /api/admin/service-categories/export`（Controller：`ServiceCategoryController.exportCategories`，`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:128`；方法头行 `130`）
- **模块/用途**：`category`；导出服务类目：导出所有服务类目数据
- **返回类型**：`ResponseEntity<ApiResponse<List<Map<String, Object>>>>`

**主要调用链**

- `ServiceCategoryController.exportCategories`（`src/main/java/com/petshop/controller/api/admin/ServiceCategoryController.java:130`）
  - `ServiceCategoryServiceImpl.exportCategories`（`src/main/java/com/petshop/service/impl/ServiceCategoryServiceImpl.java:148`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceCategoryController.exportCategories` → `ServiceCategoryServiceImpl.exportCategories` [遗留核心业务]（ServiceCategoryController:133）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceCategoryServiceImpl.exportCategories`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"category:service:view"})；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ServiceCategoryController.exportCategories:137` 错误返回：`return ResponseEntity.ok(ApiResponse.error("导出服务类目失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 134 行）：`return ResponseEntity.ok(ApiResponse.success(data));`
  - Controller 返回（第 137 行）：`return ResponseEntity.ok(ApiResponse.error("导出服务类目失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<Map<String, Object>> data = serviceCategoryService.exportCategories();
            return ResponseEntity.ok(ApiResponse.success(data));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("导出服务类目失败：" + e.getMessage()));
        }
```

`ServiceCategoryServiceImpl.exportCategories`（`src/main/java/com/petshop/service/impl/ServiceCategoryServiceImpl.java:148`；方法体共 1 行）：

```java
        return List.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ServiceCategoryServiceImpl.exportCategories），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 37. `GET /api/admin/service-templates` — 获取服务模板列表：获取服务模板列表，支持关键字、类目、类型、状态筛选和分页

- **接口标识**：`GET /api/admin/service-templates`（Controller：`ServiceTemplateController.getTemplates`，`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:29`；方法头行 `31`）
- **模块/用途**：`category`；获取服务模板列表：获取服务模板列表，支持关键字、类目、类型、状态筛选和分页
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `ServiceTemplateController.getTemplates`（`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:31`）
  - `ServiceTemplateService.findAll`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:160`）
    - `ServiceTemplateMapper.selectList` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateMapper.selectList` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceCategoryMapper.selectById` **[READ]** 表 `service_category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ServiceCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateItemMapper.selectList` **[READ]** 表 `service_template_item`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, template.getId()) .orderByAsc(ServiceTemplateItem::getSortOrder)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`）
      - `ServiceTemplateMapper.selectCount` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `ServiceTemplateController.buildPageResult`（`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:139`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`service_template`、`service_category`、`service_template_item`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceTemplateController.getTemplates` → `ServiceTemplateController.buildPageResult` [遗留核心业务]（ServiceTemplateController:42）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"service:template:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`ServiceTemplateMapper.selectList` 查 `service_template`：Wrapper/条件对象：wrapper；Wrapper: wrapper..like(ServiceTemplate::getTemplateName, keyword)；wrapper..eq(ServiceTemplate::getCategoryId, categoryId)；wrapper..eq(ServiceTemplat…；`ServiceCategoryMapper.selectById` 查 `service_category`：主键 id = 入参；`ServiceTemplateItemMapper.selectList` 查 `service_template_item`：Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, template.getId()) .orderByAsc(ServiceTemplateItem::getSortOrder)；`ServiceTemplateMapper.selectCount` 查 `service_template`：Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)。
  - 处理分支规则：当 `template.getCategoryId() != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findAll:199）；当 `category != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findAll:201）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ServiceTemplateService.findAll:164` `keyword != null && !keyword.isEmpty()` → `wrapper.like(ServiceTemplate::getTemplateName, keyword); .or().like(ServiceTemplate::getDescription, keyword)`
  - [分支] `ServiceTemplateService.findAll:169` `categoryId != null` → `wrapper.eq(ServiceTemplate::getCategoryId, categoryId)`
  - [分支] `ServiceTemplateService.findAll:173` `templateType != null` → `wrapper.eq(ServiceTemplate::getTemplateType, templateType)`
  - [分支] `ServiceTemplateService.findAll:177` `status != null` → `wrapper.eq(ServiceTemplate::getStatus, status)`
  - [分支] `ServiceTemplateService.findAll:184` `page != null && pageSize != null` → `long offset = (long) page * pageSize; templates = serviceTemplateMapper.selectList(wrapper)`
  - [分支] `ServiceTemplateService.findAll:199` `template.getCategoryId() != null` → `dto.setCategoryName(category.getName())`
  - [分支] `ServiceTemplateService.findAll:201` `category != null` → `dto.setCategoryName(category.getName())`
  - [分支] `ServiceTemplateService.findAll:191` `else（前面条件均不满足）` → `templates = serviceTemplateMapper.selectList(wrapper)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 42 行）：`return buildPageResult(templates, templates.size(), page, pageSize);`
  - 组装/转换：`ServiceTemplateService.findAll` 存在集合/流式/属性拷贝聚合；`ServiceTemplateController.buildPageResult` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：ServiceTemplateService.findAll：`BeanUtils.copyProperties(template, dto)`
- **Controller 实现摘录**：

```java
        List<ServiceTemplateDTO> templates = serviceTemplateService.findAll(
                keyword, categoryId, templateType, status, page, pageSize);

        return buildPageResult(templates, templates.size(), page, pageSize);
```

`ServiceTemplateService.findAll`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:160`；方法体共 71 行）：

```java
        LambdaQueryWrapper<ServiceTemplate> wrapper = new LambdaQueryWrapper<>();

        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(ServiceTemplate::getTemplateName, keyword)
                    .or().like(ServiceTemplate::getDescription, keyword);
        }

        if (categoryId != null) {
            wrapper.eq(ServiceTemplate::getCategoryId, categoryId);
        }

        if (templateType != null) {
            wrapper.eq(ServiceTemplate::getTemplateType, templateType);
        }

        if (status != null) {
    // …（已截断，共 71 行，其余见源码）
```

`ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`；方法体共 3 行）：

```java
        Long count = serviceTemplateMapper.selectCount(new LambdaQueryWrapper<ServiceTemplate>()
                .eq(ServiceTemplate::getId, templateId));
        return count != null ? count.intValue() : 0;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 38. `GET /api/admin/service-templates/{id}` — 获取服务模板详情：根据 ID 获取服务模板详细信息

- **接口标识**：`GET /api/admin/service-templates/{id}`（Controller：`ServiceTemplateController.getTemplate`，`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:46`；方法头行 `48`）
- **模块/用途**：`category`；获取服务模板详情：根据 ID 获取服务模板详细信息
- **返回类型**：`ResponseEntity<ApiResponse<ServiceTemplateDTO>>`

**主要调用链**

- `ServiceTemplateController.getTemplate`（`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:48`）
  - `ServiceTemplateService.findById`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:115`）
    - `ServiceTemplateMapper.selectById` **[READ]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceCategoryMapper.selectById` **[READ]** 表 `service_category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ServiceCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateItemMapper.selectList` **[READ]** 表 `service_template_item`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, id) .orderByAsc(ServiceTemplateItem::getSortOrder)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`）
      - `ServiceTemplateMapper.selectCount` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`service_template`、`service_category`、`service_template_item`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"service:template:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`ServiceTemplateMapper.selectById` 查 `service_template`：主键 id = 入参；`ServiceCategoryMapper.selectById` 查 `service_category`：主键 id = 入参；`ServiceTemplateItemMapper.selectList` 查 `service_template_item`：Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, id) .orderByAsc(ServiceTemplateItem::getSortOrder)；`ServiceTemplateMapper.selectCount` 查 `service_template`：Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)。
  - 拒绝/异常业务规则：当 `template == null` 时 → `throw new RuntimeException("模板不存在")`（ServiceTemplateService.findById:117）。
  - 处理分支规则：当 `template.getCategoryId() != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findById:124）；当 `category != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findById:126）。
- **关键分支条件**：
  - [拒绝/异常] `ServiceTemplateService.findById:117` `template == null` → `throw new RuntimeException("模板不存在")`
  - [分支] `ServiceTemplateService.findById:124` `template.getCategoryId() != null` → `dto.setCategoryName(category.getName())`
  - [分支] `ServiceTemplateService.findById:126` `category != null` → `dto.setCategoryName(category.getName())`
- **异常触发条件**：
  - `ServiceTemplateService.findById:118` 抛出 `RuntimeException`：`throw new RuntimeException("模板不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 52 行）：`return ResponseEntity.ok(ApiResponse.success(template));`
  - 组装/转换：`ServiceTemplateService.findById` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：ServiceTemplateService.findById：`BeanUtils.copyProperties(template, dto)`
- **Controller 实现摘录**：

```java
        ServiceTemplateDTO template = serviceTemplateService.findById(id);
        return ResponseEntity.ok(ApiResponse.success(template));
```

`ServiceTemplateService.findById`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:115`；方法体共 42 行）：

```java
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        ServiceTemplateDTO dto = new ServiceTemplateDTO();
        BeanUtils.copyProperties(template, dto);

        if (template.getCategoryId() != null) {
            var category = serviceCategoryMapper.selectById(template.getCategoryId());
            if (category != null) {
                dto.setCategoryName(category.getName());
            }
        }

        List<ServiceTemplateItem> items = serviceTemplateItemMapper.selectList(
    // …（已截断，共 42 行，其余见源码）
```

`ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`；方法体共 3 行）：

```java
        Long count = serviceTemplateMapper.selectCount(new LambdaQueryWrapper<ServiceTemplate>()
                .eq(ServiceTemplate::getId, templateId));
        return count != null ? count.intValue() : 0;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 39. `POST /api/admin/service-templates` — 创建服务模板：创建新的服务模板

- **接口标识**：`POST /api/admin/service-templates`（Controller：`ServiceTemplateController.createTemplate`，`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:56`；方法头行 `58`）
- **模块/用途**：`category`；创建服务模板：创建新的服务模板
- **返回类型**：`ResponseEntity<ApiResponse<ServiceTemplateDTO>>`

**主要调用链**

- `ServiceTemplateController.createTemplate`（`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:58`）
  - `ServiceTemplateService.create`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:34`）
    - `ServiceTemplateMapper.insert` **[INSERT]** 表 `service_template`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateItemMapper.insert` **[INSERT]** 表 `service_template_item`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateService.findById`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:115`）
      - `ServiceTemplateMapper.selectById` **[READ]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceCategoryMapper.selectById` **[READ]** 表 `service_category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ServiceCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateItemMapper.selectList` **[READ]** 表 `service_template_item`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, id) .orderByAsc(ServiceTemplateItem::getSortOrder)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`）
        - `ServiceTemplateMapper.selectCount` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `service_template`（`ServiceTemplateMapper.insert`，字段：status、createdAt、updatedAt）；`INSERT` `service_template_item`（`ServiceTemplateItemMapper.insert`，字段：templateId、status、createdAt、updatedAt）
- **关联数据表**：`service_template`、`service_template_item`、`service_category`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"service:template:create"})；request: @Valid。
  - 写入/修改规则：新增 `service_template`：写入字段 [status、createdAt、updatedAt]（ServiceTemplateService.create 内变量 `template` 的 setter）；使用 `ServiceTemplateMapper.insert`；新增 `service_template_item`：写入字段 [templateId、status、createdAt、updatedAt]（ServiceTemplateService.create 内变量 `item` 的 setter）；使用 `ServiceTemplateItemMapper.insert`。
  - 拒绝/异常业务规则：当 `template == null` 时 → `throw new RuntimeException("模板不存在")`（ServiceTemplateService.findById:117）。
  - 处理分支规则：当 `request.getItems() != null && !request.getItems().isEmpty()` 时 → `item.setTemplateId(template.getId()); item.setStatus(itemRequest.getStatus() != null ? itemRequest.getStatus() : "enabled")`（ServiceTemplateService.create:43）；当 `template.getCategoryId() != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findById:124）；当 `category != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findById:126）。
- **关键分支条件**：
  - [分支] `ServiceTemplateService.create:43` `request.getItems() != null && !request.getItems().isEmpty()` → `item.setTemplateId(template.getId()); item.setStatus(itemRequest.getStatus() != null ? itemRequest.getStatus() : "enabled")`
  - [拒绝/异常] `ServiceTemplateService.findById:117` `template == null` → `throw new RuntimeException("模板不存在")`
  - [分支] `ServiceTemplateService.findById:124` `template.getCategoryId() != null` → `dto.setCategoryName(category.getName())`
  - [分支] `ServiceTemplateService.findById:126` `category != null` → `dto.setCategoryName(category.getName())`
- **异常触发条件**：
  - `ServiceTemplateService.findById:118` 抛出 `RuntimeException`：`throw new RuntimeException("模板不存在")`
- **数据修改及副作用明细**：
  - `ServiceTemplateService.create:41` → `ServiceTemplateMapper.insert` **INSERT** `service_template`；字段：status、createdAt、updatedAt（ServiceTemplateService.create 内变量 `template` 的 setter）
  - `ServiceTemplateService.create:55` → `ServiceTemplateItemMapper.insert` **INSERT** `service_template_item`；字段：templateId、status、createdAt、updatedAt（ServiceTemplateService.create 内变量 `item` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ServiceTemplateMapper.selectById`→`service_template`、`ServiceTemplateItemMapper.selectList`→`service_template_item`、`ServiceTemplateMapper.selectCount`→`service_template`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 62 行）：`return ResponseEntity.ok(ApiResponse.success("服务模板创建成功", template));`
  - 组装/转换：`ServiceTemplateService.create` 存在集合/流式/属性拷贝聚合；`ServiceTemplateService.findById` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：ServiceTemplateService.create：`BeanUtils.copyProperties(request, template)`；ServiceTemplateService.create：`BeanUtils.copyProperties(itemRequest, item)`；ServiceTemplateService.findById：`BeanUtils.copyProperties(template, dto)`
- **Controller 实现摘录**：

```java
        ServiceTemplateDTO template = serviceTemplateService.create(request);
        return ResponseEntity.ok(ApiResponse.success("服务模板创建成功", template));
```

`ServiceTemplateService.create`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:34`；方法体共 25 行）：

```java
        ServiceTemplate template = new ServiceTemplate();
        BeanUtils.copyProperties(request, template);
        template.setStatus("enabled");
        template.setCreatedAt(LocalDateTime.now());
        template.setUpdatedAt(LocalDateTime.now());

        serviceTemplateMapper.insert(template);

        if (request.getItems() != null && !request.getItems().isEmpty()) {
            List<ServiceTemplateItem> items = new ArrayList<>();
            for (ServiceTemplateItemRequest itemRequest : request.getItems()) {
                ServiceTemplateItem item = new ServiceTemplateItem();
                BeanUtils.copyProperties(itemRequest, item);
                item.setTemplateId(template.getId());
                item.setStatus(itemRequest.getStatus() != null ? itemRequest.getStatus() : "enabled");
                item.setCreatedAt(LocalDateTime.now());
    // …（已截断，共 25 行，其余见源码）
```

`ServiceTemplateService.findById`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:115`；方法体共 42 行）：

```java
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        ServiceTemplateDTO dto = new ServiceTemplateDTO();
        BeanUtils.copyProperties(template, dto);

        if (template.getCategoryId() != null) {
            var category = serviceCategoryMapper.selectById(template.getCategoryId());
            if (category != null) {
                dto.setCategoryName(category.getName());
            }
        }

        List<ServiceTemplateItem> items = serviceTemplateItemMapper.selectList(
    // …（已截断，共 42 行，其余见源码）
```

`ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`；方法体共 3 行）：

```java
        Long count = serviceTemplateMapper.selectCount(new LambdaQueryWrapper<ServiceTemplate>()
                .eq(ServiceTemplate::getId, templateId));
        return count != null ? count.intValue() : 0;
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 40. `PUT /api/admin/service-templates/{id}` — 更新服务模板：更新服务模板信息

- **接口标识**：`PUT /api/admin/service-templates/{id}`（Controller：`ServiceTemplateController.updateTemplate`，`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:66`；方法头行 `68`）
- **模块/用途**：`category`；更新服务模板：更新服务模板信息
- **返回类型**：`ResponseEntity<ApiResponse<ServiceTemplateDTO>>`

**主要调用链**

- `ServiceTemplateController.updateTemplate`（`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:68`）
  - `ServiceTemplateService.update`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:62`）
    - `ServiceTemplateMapper.selectById` **[READ]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateMapper.updateById` **[UPDATE]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateItemMapper.delete` **[DELETE]** 表 `service_template_item`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, id)`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateItemMapper.insert` **[INSERT]** 表 `service_template_item`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateService.findById`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:115`）
      - `ServiceTemplateMapper.selectById` **[READ]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceCategoryMapper.selectById` **[READ]** 表 `service_category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ServiceCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateItemMapper.selectList` **[READ]** 表 `service_template_item`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, id) .orderByAsc(ServiceTemplateItem::getSortOrder)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`）
        - `ServiceTemplateMapper.selectCount` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `service_template`（`ServiceTemplateMapper.updateById`，字段：templateName、categoryId、description、basePrice、baseDuration、templateType、status、updatedAt）；`DELETE` `service_template_item`（`ServiceTemplateItemMapper.delete`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））；`INSERT` `service_template_item`（`ServiceTemplateItemMapper.insert`，字段：templateId、status、createdAt、updatedAt）
- **关联数据表**：`service_template`、`service_template_item`、`service_category`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"service:template:edit"})；request: @Valid。
  - 写入/修改规则：修改 `service_template`：可写字段/赋值 [templateName、categoryId、description、basePrice、baseDuration、templateType、status、updatedAt]（ServiceTemplateService.update 内变量 `existing` 的 setter）；`ServiceTemplateMapper.updateById`，条件 `主键 id = 入参`；删除 `service_template_item`：物理删除（未发现 @TableLogic）；`ServiceTemplateItemMapper.delete`；新增 `service_template_item`：写入字段 [templateId、status、createdAt、updatedAt]（ServiceTemplateService.update 内变量 `item` 的 setter）；使用 `ServiceTemplateItemMapper.insert`。
  - 拒绝/异常业务规则：当 `existing == null` 时 → `throw new RuntimeException("模板不存在")`（ServiceTemplateService.update:64）；当 `template == null` 时 → `throw new RuntimeException("模板不存在")`（ServiceTemplateService.findById:117）。
  - 处理分支规则：当 `request.getTemplateName() != null` 时 → `existing.setTemplateName(request.getTemplateName())`（ServiceTemplateService.update:68）；当 `request.getCategoryId() != null` 时 → `existing.setCategoryId(request.getCategoryId())`（ServiceTemplateService.update:71）；当 `request.getDescription() != null` 时 → `existing.setDescription(request.getDescription())`（ServiceTemplateService.update:74）；当 `request.getBasePrice() != null` 时 → `existing.setBasePrice(request.getBasePrice())`（ServiceTemplateService.update:77）；当 `request.getBaseDuration() != null` 时 → `existing.setBaseDuration(request.getBaseDuration())`（ServiceTemplateService.update:80）；当 `request.getTemplateType() != null` 时 → `existing.setTemplateType(request.getTemplateType())`（ServiceTemplateService.update:83）；当 `request.getStatus() != null` 时 → `existing.setStatus(request.getStatus())`（ServiceTemplateService.update:86）；当 `request.getItems() != null` 时 → `serviceTemplateItemMapper.delete(new LambdaQueryWrapper<ServiceTemplateItem>(); item.setTemplateId(id)`（ServiceTemplateService.update:93）；当 `template.getCategoryId() != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findById:124）；当 `category != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findById:126）。
- **关键分支条件**：
  - [拒绝/异常] `ServiceTemplateService.update:64` `existing == null` → `throw new RuntimeException("模板不存在")`
  - [分支] `ServiceTemplateService.update:68` `request.getTemplateName() != null` → `existing.setTemplateName(request.getTemplateName())`
  - [分支] `ServiceTemplateService.update:71` `request.getCategoryId() != null` → `existing.setCategoryId(request.getCategoryId())`
  - [分支] `ServiceTemplateService.update:74` `request.getDescription() != null` → `existing.setDescription(request.getDescription())`
  - [分支] `ServiceTemplateService.update:77` `request.getBasePrice() != null` → `existing.setBasePrice(request.getBasePrice())`
  - [分支] `ServiceTemplateService.update:80` `request.getBaseDuration() != null` → `existing.setBaseDuration(request.getBaseDuration())`
  - [分支] `ServiceTemplateService.update:83` `request.getTemplateType() != null` → `existing.setTemplateType(request.getTemplateType())`
  - [分支] `ServiceTemplateService.update:86` `request.getStatus() != null` → `existing.setStatus(request.getStatus())`
  - [分支] `ServiceTemplateService.update:93` `request.getItems() != null` → `serviceTemplateItemMapper.delete(new LambdaQueryWrapper<ServiceTemplateItem>(); item.setTemplateId(id)`
  - [拒绝/异常] `ServiceTemplateService.findById:117` `template == null` → `throw new RuntimeException("模板不存在")`
  - [分支] `ServiceTemplateService.findById:124` `template.getCategoryId() != null` → `dto.setCategoryName(category.getName())`
  - [分支] `ServiceTemplateService.findById:126` `category != null` → `dto.setCategoryName(category.getName())`
- **异常触发条件**：
  - `ServiceTemplateService.update:65` 抛出 `RuntimeException`：`throw new RuntimeException("模板不存在")`
  - `ServiceTemplateService.findById:118` 抛出 `RuntimeException`：`throw new RuntimeException("模板不存在")`
- **数据修改及副作用明细**：
  - `ServiceTemplateService.update:91` → `ServiceTemplateMapper.updateById` **UPDATE** `service_template`；字段：templateName、categoryId、description、basePrice、baseDuration、templateType、status、updatedAt（ServiceTemplateService.update 内变量 `existing` 的 setter）
  - `ServiceTemplateService.update:94` → `ServiceTemplateItemMapper.delete` **DELETE** `service_template_item`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
  - `ServiceTemplateService.update:108` → `ServiceTemplateItemMapper.insert` **INSERT** `service_template_item`；字段：templateId、status、createdAt、updatedAt（ServiceTemplateService.update 内变量 `item` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ServiceTemplateMapper.selectById`→`service_template`、`ServiceTemplateMapper.selectById`→`service_template`、`ServiceTemplateItemMapper.selectList`→`service_template_item`、`ServiceTemplateMapper.selectCount`→`service_template`；查重/重复分支：ServiceTemplateService.update:64 `existing == null` → “模板不存在”；ServiceTemplateService.update:68 `request.getTemplateName() != null` → existing.setTemplateName(request.getTemplateName())；ServiceTemplateService.update:71 `request.getCategoryId() != null` → existing.setCategoryId(request.getCategoryId())；ServiceTemplateService.update:74 `request.getDescription() != null` → existing.setDescription(request.getDescription())；ServiceTemplateService.update:77 `request.getBasePrice() != null` → existing.setBasePrice(request.getBasePrice())。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：ServiceTemplateService.update:64 `existing == null` → “模板不存在”；ServiceTemplateService.update:68 `request.getTemplateName() != null` → existing.setTemplateName(request.getTemplateName())；ServiceTemplateService.update:71 `request.getCategoryId() != null` → existing.setCategoryId(request.getCategoryId())；ServiceTemplateService.update:74 `request.getDescription() != null` → existing.setDescription(request.getDescription())；ServiceTemplateService.update:77 `request.getBasePrice() != null` → existing.setBasePrice(request.getBasePrice())（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`service_template` 先读后写（`ServiceTemplateMapper.updateById`）；`service_template_item` 先读后写（`ServiceTemplateItemMapper.delete`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 73 行）：`return ResponseEntity.ok(ApiResponse.success("服务模板更新成功", template));`
  - 组装/转换：`ServiceTemplateService.update` 存在集合/流式/属性拷贝聚合；`ServiceTemplateService.findById` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：ServiceTemplateService.update：`BeanUtils.copyProperties(itemRequest, item)`；ServiceTemplateService.findById：`BeanUtils.copyProperties(template, dto)`
- **Controller 实现摘录**：

```java
        ServiceTemplateDTO template = serviceTemplateService.update(id, request);
        return ResponseEntity.ok(ApiResponse.success("服务模板更新成功", template));
```

`ServiceTemplateService.update`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:62`；方法体共 50 行）：

```java
        ServiceTemplate existing = serviceTemplateMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("模板不存在");
        }

        if (request.getTemplateName() != null) {
            existing.setTemplateName(request.getTemplateName());
        }
        if (request.getCategoryId() != null) {
            existing.setCategoryId(request.getCategoryId());
        }
        if (request.getDescription() != null) {
            existing.setDescription(request.getDescription());
        }
        if (request.getBasePrice() != null) {
            existing.setBasePrice(request.getBasePrice());
    // …（已截断，共 50 行，其余见源码）
```

`ServiceTemplateService.findById`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:115`；方法体共 42 行）：

```java
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        ServiceTemplateDTO dto = new ServiceTemplateDTO();
        BeanUtils.copyProperties(template, dto);

        if (template.getCategoryId() != null) {
            var category = serviceCategoryMapper.selectById(template.getCategoryId());
            if (category != null) {
                dto.setCategoryName(category.getName());
            }
        }

        List<ServiceTemplateItem> items = serviceTemplateItemMapper.selectList(
    // …（已截断，共 42 行，其余见源码）
```

`ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`；方法体共 3 行）：

```java
        Long count = serviceTemplateMapper.selectCount(new LambdaQueryWrapper<ServiceTemplate>()
                .eq(ServiceTemplate::getId, templateId));
        return count != null ? count.intValue() : 0;
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 41. `DELETE /api/admin/service-templates/{id}` — 删除服务模板：删除服务模板

- **接口标识**：`DELETE /api/admin/service-templates/{id}`（Controller：`ServiceTemplateController.deleteTemplate`，`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:77`；方法头行 `79`）
- **模块/用途**：`category`；删除服务模板：删除服务模板
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ServiceTemplateController.deleteTemplate`（`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:79`）
  - `ServiceTemplateService.delete`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:283`）
    - `ServiceTemplateMapper.selectById` **[READ]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateItemMapper.delete` **[DELETE]** 表 `service_template_item`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, id)`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateMapper.deleteById` **[DELETE]** 表 `service_template`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `service_template_item`（`ServiceTemplateItemMapper.delete`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））；`DELETE` `service_template`（`ServiceTemplateMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`service_template`、`service_template_item`
- **事务边界**：
  - `ServiceTemplateService.delete`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:283`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"service:template:delete"})；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `service_template_item`：物理删除（未发现 @TableLogic）；`ServiceTemplateItemMapper.delete`；删除 `service_template`：物理删除（未发现 @TableLogic）；`ServiceTemplateMapper.deleteById`。
  - 拒绝/异常业务规则：当 `template == null` 时 → `throw new RuntimeException("模板不存在")`（ServiceTemplateService.delete:285）。
- **关键分支条件**：
  - [拒绝/异常] `ServiceTemplateService.delete:285` `template == null` → `throw new RuntimeException("模板不存在")`
- **异常触发条件**：
  - `ServiceTemplateService.delete:286` 抛出 `RuntimeException`：`throw new RuntimeException("模板不存在")`
- **数据修改及副作用明细**：
  - `ServiceTemplateService.delete:289` → `ServiceTemplateItemMapper.delete` **DELETE** `service_template_item`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
  - `ServiceTemplateService.delete:292` → `ServiceTemplateMapper.deleteById` **DELETE** `service_template`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ServiceTemplateMapper.selectById`→`service_template`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`service_template` 先读后写（`ServiceTemplateMapper.deleteById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 83 行）：`return ResponseEntity.ok(ApiResponse.success("服务模板删除成功", true));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        serviceTemplateService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("服务模板删除成功", true));
```

`ServiceTemplateService.delete`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:283`；方法体共 9 行）：

```java
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        serviceTemplateItemMapper.delete(new LambdaQueryWrapper<ServiceTemplateItem>()
                .eq(ServiceTemplateItem::getTemplateId, id));

        serviceTemplateMapper.deleteById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 42. `POST /api/admin/service-templates/{id}/copy` — 复制服务模板：复制现有服务模板创建新模板

- **接口标识**：`POST /api/admin/service-templates/{id}/copy`（Controller：`ServiceTemplateController.copyTemplate`，`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:87`；方法头行 `89`）
- **模块/用途**：`category`；复制服务模板：复制现有服务模板创建新模板
- **返回类型**：`ResponseEntity<ApiResponse<ServiceTemplateDTO>>`

**主要调用链**

- `ServiceTemplateController.copyTemplate`（`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:89`）
  - `ServiceTemplateService.copyTemplate`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:296`）
    - `ServiceTemplateMapper.selectById` **[READ]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateMapper.insert` **[INSERT]** 表 `service_template`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateItemMapper.selectList` **[READ]** 表 `service_template_item`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, id)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateItemMapper.insert` **[INSERT]** 表 `service_template_item`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateService.findById`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:115`）
      - `ServiceTemplateMapper.selectById` **[READ]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceCategoryMapper.selectById` **[READ]** 表 `service_category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ServiceCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateItemMapper.selectList` **[READ]** 表 `service_template_item`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, id) .orderByAsc(ServiceTemplateItem::getSortOrder)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`）
        - `ServiceTemplateMapper.selectCount` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `service_template`（`ServiceTemplateMapper.insert`，字段：id、templateName、description、createdAt、updatedAt）；`INSERT` `service_template_item`（`ServiceTemplateItemMapper.insert`，字段：id、templateId、createdAt、updatedAt）
- **关联数据表**：`service_template`、`service_template_item`、`service_category`
- **事务边界**：
  - `ServiceTemplateService.copyTemplate`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:296`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"service:template:create"})；request: @Valid。
  - 写入/修改规则：新增 `service_template`：写入字段 [id、templateName、description、createdAt、updatedAt]（ServiceTemplateService.copyTemplate 内变量 `newTemplate` 的 setter）；使用 `ServiceTemplateMapper.insert`；新增 `service_template_item`：写入字段 [id、templateId、createdAt、updatedAt]（ServiceTemplateService.copyTemplate 内变量 `newItem` 的 setter）；使用 `ServiceTemplateItemMapper.insert`。
  - 拒绝/异常业务规则：当 `existing == null` 时 → `throw new RuntimeException("模板不存在")`（ServiceTemplateService.copyTemplate:298）；当 `template == null` 时 → `throw new RuntimeException("模板不存在")`（ServiceTemplateService.findById:117）。
  - 处理分支规则：当 `request.getDescription() != null` 时 → `newTemplate.setDescription(request.getDescription())`（ServiceTemplateService.copyTemplate:306）；当 `template.getCategoryId() != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findById:124）；当 `category != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findById:126）。
- **关键分支条件**：
  - [拒绝/异常] `ServiceTemplateService.copyTemplate:298` `existing == null` → `throw new RuntimeException("模板不存在")`
  - [分支] `ServiceTemplateService.copyTemplate:306` `request.getDescription() != null` → `newTemplate.setDescription(request.getDescription())`
  - [拒绝/异常] `ServiceTemplateService.findById:117` `template == null` → `throw new RuntimeException("模板不存在")`
  - [分支] `ServiceTemplateService.findById:124` `template.getCategoryId() != null` → `dto.setCategoryName(category.getName())`
  - [分支] `ServiceTemplateService.findById:126` `category != null` → `dto.setCategoryName(category.getName())`
- **异常触发条件**：
  - `ServiceTemplateService.copyTemplate:299` 抛出 `RuntimeException`：`throw new RuntimeException("模板不存在")`
  - `ServiceTemplateService.findById:118` 抛出 `RuntimeException`：`throw new RuntimeException("模板不存在")`
- **数据修改及副作用明细**：
  - `ServiceTemplateService.copyTemplate:312` → `ServiceTemplateMapper.insert` **INSERT** `service_template`；字段：id、templateName、description、createdAt、updatedAt（ServiceTemplateService.copyTemplate 内变量 `newTemplate` 的 setter）
  - `ServiceTemplateService.copyTemplate:326` → `ServiceTemplateItemMapper.insert` **INSERT** `service_template_item`；字段：id、templateId、createdAt、updatedAt（ServiceTemplateService.copyTemplate 内变量 `newItem` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ServiceTemplateMapper.selectById`→`service_template`、`ServiceTemplateItemMapper.selectList`→`service_template_item`、`ServiceTemplateMapper.selectById`→`service_template`、`ServiceTemplateItemMapper.selectList`→`service_template_item`；查重/重复分支：ServiceTemplateService.copyTemplate:298 `existing == null` → “模板不存在”。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：代码级：ServiceTemplateService.copyTemplate:298 `existing == null` → “模板不存在”（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return ResponseEntity.ok(ApiResponse.success("服务模板复制成功", template));`
  - 组装/转换：`ServiceTemplateService.copyTemplate` 存在集合/流式/属性拷贝聚合；`ServiceTemplateService.findById` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：ServiceTemplateService.copyTemplate：`BeanUtils.copyProperties(existing, newTemplate)`；ServiceTemplateService.copyTemplate：`BeanUtils.copyProperties(item, newItem)`；ServiceTemplateService.findById：`BeanUtils.copyProperties(template, dto)`
- **Controller 实现摘录**：

```java
        ServiceTemplateDTO template = serviceTemplateService.copyTemplate(id, request);
        return ResponseEntity.ok(ApiResponse.success("服务模板复制成功", template));
```

`ServiceTemplateService.copyTemplate`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:296`；方法体共 33 行）：

```java
        ServiceTemplate existing = serviceTemplateMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("模板不存在");
        }

        ServiceTemplate newTemplate = new ServiceTemplate();
        BeanUtils.copyProperties(existing, newTemplate);
        newTemplate.setId(null);
        newTemplate.setTemplateName(request.getNewTemplateName());
        if (request.getDescription() != null) {
            newTemplate.setDescription(request.getDescription());
        }
        newTemplate.setCreatedAt(LocalDateTime.now());
        newTemplate.setUpdatedAt(LocalDateTime.now());

        serviceTemplateMapper.insert(newTemplate);
    // …（已截断，共 33 行，其余见源码）
```

`ServiceTemplateService.findById`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:115`；方法体共 42 行）：

```java
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        ServiceTemplateDTO dto = new ServiceTemplateDTO();
        BeanUtils.copyProperties(template, dto);

        if (template.getCategoryId() != null) {
            var category = serviceCategoryMapper.selectById(template.getCategoryId());
            if (category != null) {
                dto.setCategoryName(category.getName());
            }
        }

        List<ServiceTemplateItem> items = serviceTemplateItemMapper.selectList(
    // …（已截断，共 42 行，其余见源码）
```

`ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`；方法体共 3 行）：

```java
        Long count = serviceTemplateMapper.selectCount(new LambdaQueryWrapper<ServiceTemplate>()
                .eq(ServiceTemplate::getId, templateId));
        return count != null ? count.intValue() : 0;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 43. `PUT /api/admin/service-templates/{id}/toggle` — 启用/禁用服务模板：切换服务模板的启用状态

- **接口标识**：`PUT /api/admin/service-templates/{id}/toggle`（Controller：`ServiceTemplateController.toggleTemplateStatus`，`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:98`；方法头行 `100`）
- **模块/用途**：`category`；启用/禁用服务模板：切换服务模板的启用状态
- **返回类型**：`ResponseEntity<ApiResponse<ServiceTemplateDTO>>`

**主要调用链**

- `ServiceTemplateController.toggleTemplateStatus`（`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:100`）
  - `ServiceTemplateService.toggleStatus`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:333`）
    - `ServiceTemplateMapper.selectById` **[READ]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateMapper.updateById` **[UPDATE]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateService.findById`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:115`）
      - `ServiceTemplateMapper.selectById` **[READ]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceCategoryMapper.selectById` **[READ]** 表 `service_category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ServiceCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateItemMapper.selectList` **[READ]** 表 `service_template_item`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, id) .orderByAsc(ServiceTemplateItem::getSortOrder)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`）
        - `ServiceTemplateMapper.selectCount` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `service_template`（`ServiceTemplateMapper.updateById`，字段：status、updatedAt）
- **关联数据表**：`service_template`、`service_category`、`service_template_item`
- **事务边界**：
  - `ServiceTemplateService.toggleStatus`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:333`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"service:template:edit"})；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `service_template`：可写字段/赋值 [status、updatedAt]（ServiceTemplateService.toggleStatus 内变量 `template` 的 setter）；`ServiceTemplateMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `template == null` 时 → `throw new RuntimeException("模板不存在")`（ServiceTemplateService.toggleStatus:335）；当 `template == null` 时 → `throw new RuntimeException("模板不存在")`（ServiceTemplateService.findById:117）。
  - 处理分支规则：当 `template.getCategoryId() != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findById:124）；当 `category != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findById:126）。
- **关键分支条件**：
  - [拒绝/异常] `ServiceTemplateService.toggleStatus:335` `template == null` → `throw new RuntimeException("模板不存在")`
  - [拒绝/异常] `ServiceTemplateService.findById:117` `template == null` → `throw new RuntimeException("模板不存在")`
  - [分支] `ServiceTemplateService.findById:124` `template.getCategoryId() != null` → `dto.setCategoryName(category.getName())`
  - [分支] `ServiceTemplateService.findById:126` `category != null` → `dto.setCategoryName(category.getName())`
- **异常触发条件**：
  - `ServiceTemplateService.toggleStatus:336` 抛出 `RuntimeException`：`throw new RuntimeException("模板不存在")`
  - `ServiceTemplateService.findById:118` 抛出 `RuntimeException`：`throw new RuntimeException("模板不存在")`
- **数据修改及副作用明细**：
  - `ServiceTemplateService.toggleStatus:343` → `ServiceTemplateMapper.updateById` **UPDATE** `service_template`；字段：status、updatedAt（ServiceTemplateService.toggleStatus 内变量 `template` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`ServiceTemplateMapper.selectById`→`service_template`、`ServiceTemplateMapper.selectById`→`service_template`、`ServiceTemplateMapper.selectCount`→`service_template`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`service_template` 先读后写（`ServiceTemplateMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 105 行）：`return ResponseEntity.ok(ApiResponse.success("服务模板已" + action, template));`
  - 组装/转换：`ServiceTemplateService.findById` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：ServiceTemplateService.findById：`BeanUtils.copyProperties(template, dto)`
- **Controller 实现摘录**：

```java
        ServiceTemplateDTO template = serviceTemplateService.toggleStatus(id);
        String action = "enabled".equals(template.getStatus()) ? "启用" : "禁用";
        return ResponseEntity.ok(ApiResponse.success("服务模板已" + action, template));
```

`ServiceTemplateService.toggleStatus`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:333`；方法体共 12 行）：

```java
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        String newStatus = "enabled".equals(template.getStatus()) ? "disabled" : "enabled";
        template.setStatus(newStatus);
        template.setUpdatedAt(LocalDateTime.now());

        serviceTemplateMapper.updateById(template);

        return findById(id);
```

`ServiceTemplateService.findById`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:115`；方法体共 42 行）：

```java
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        ServiceTemplateDTO dto = new ServiceTemplateDTO();
        BeanUtils.copyProperties(template, dto);

        if (template.getCategoryId() != null) {
            var category = serviceCategoryMapper.selectById(template.getCategoryId());
            if (category != null) {
                dto.setCategoryName(category.getName());
            }
        }

        List<ServiceTemplateItem> items = serviceTemplateItemMapper.selectList(
    // …（已截断，共 42 行，其余见源码）
```

`ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`；方法体共 3 行）：

```java
        Long count = serviceTemplateMapper.selectCount(new LambdaQueryWrapper<ServiceTemplate>()
                .eq(ServiceTemplate::getId, templateId));
        return count != null ? count.intValue() : 0;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 44. `GET /api/admin/service-templates/{id}/usage-stats` — 获取模板使用统计：获取服务模板的使用统计数据

- **接口标识**：`GET /api/admin/service-templates/{id}/usage-stats`（Controller：`ServiceTemplateController.getUsageStats`，`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:109`；方法头行 `111`）
- **模块/用途**：`category`；获取模板使用统计：获取服务模板的使用统计数据
- **返回类型**：`ResponseEntity<ApiResponse<ServiceTemplateUsageStats>>`

**主要调用链**

- `ServiceTemplateController.getUsageStats`（`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:111`）
  - `ServiceTemplateService.getUsageStats`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:348`）
    - `ServiceTemplateMapper.selectById` **[READ]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`）
      - `ServiceTemplateMapper.selectCount` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateService.countActiveServices`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:376`）
    - `ServiceTemplateService.countMerchantsUsingTemplate`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:380`）
    - `ServiceTemplateService.getLastUsedTime`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:384`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`service_template`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ServiceTemplateService.countActiveServices`、`ServiceTemplateService.countMerchantsUsingTemplate`、`ServiceTemplateService.getLastUsedTime`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"service:template:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`ServiceTemplateMapper.selectById` 查 `service_template`：主键 id = 入参；`ServiceTemplateMapper.selectCount` 查 `service_template`：Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)。
  - 拒绝/异常业务规则：当 `template == null` 时 → `throw new RuntimeException("模板不存在")`（ServiceTemplateService.getUsageStats:350）。
- **关键分支条件**：
  - [拒绝/异常] `ServiceTemplateService.getUsageStats:350` `template == null` → `throw new RuntimeException("模板不存在")`
- **异常触发条件**：
  - `ServiceTemplateService.getUsageStats:351` 抛出 `RuntimeException`：`throw new RuntimeException("模板不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 115 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        ServiceTemplateUsageStats stats = serviceTemplateService.getUsageStats(id);
        return ResponseEntity.ok(ApiResponse.success(stats));
```

`ServiceTemplateService.getUsageStats`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:348`；方法体共 19 行）：

```java
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        ServiceTemplateUsageStats stats = new ServiceTemplateUsageStats();
        stats.setTemplateId(id);
        stats.setTemplateName(template.getTemplateName());

        Integer totalUsageCount = countUsage(id);
        stats.setTotalUsageCount(totalUsageCount);

        stats.setActiveServiceCount(countActiveServices(id));

        stats.setMerchantCount(countMerchantsUsingTemplate(id));

    // …（已截断，共 19 行，其余见源码）
```

`ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`；方法体共 3 行）：

```java
        Long count = serviceTemplateMapper.selectCount(new LambdaQueryWrapper<ServiceTemplate>()
                .eq(ServiceTemplate::getId, templateId));
        return count != null ? count.intValue() : 0;
```

> 另有 3 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 45. `GET /api/merchant/service-templates/available` — 获取可用模板列表：获取所有可用的标准服务模板（商家端）

- **接口标识**：`GET /api/merchant/service-templates/available`（Controller：`ServiceTemplateController.getAvailableTemplates`，`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:119`；方法头行 `121`）
- **模块/用途**：`category`；获取可用模板列表：获取所有可用的标准服务模板（商家端）
- **返回类型**：`ResponseEntity<ApiResponse<List<ServiceTemplateDTO>>>`

**主要调用链**

- `ServiceTemplateController.getAvailableTemplates`（`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:121`）
  - `ServiceTemplateService.findAvailableTemplates`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:278`）
    - `ServiceTemplateService.findAll`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:160`）
      - `ServiceTemplateMapper.selectList` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateMapper.selectList` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceCategoryMapper.selectById` **[READ]** 表 `service_category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ServiceCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateItemMapper.selectList` **[READ]** 表 `service_template_item`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, template.getId()) .orderByAsc(ServiceTemplateItem::getSortOrder)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`）
        - `ServiceTemplateMapper.selectCount` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`service_template`、`service_category`、`service_template_item`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"service:template:view"})；未标注 Bean Validation 校验注解。
  - 真实查询条件：`ServiceTemplateMapper.selectList` 查 `service_template`：Wrapper/条件对象：wrapper；Wrapper: wrapper..like(ServiceTemplate::getTemplateName, keyword)；wrapper..eq(ServiceTemplate::getCategoryId, categoryId)；wrapper..eq(ServiceTemplat…；`ServiceCategoryMapper.selectById` 查 `service_category`：主键 id = 入参；`ServiceTemplateItemMapper.selectList` 查 `service_template_item`：Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, template.getId()) .orderByAsc(ServiceTemplateItem::getSortOrder)；`ServiceTemplateMapper.selectCount` 查 `service_template`：Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)。
  - 处理分支规则：当 `template.getCategoryId() != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findAll:199）；当 `category != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findAll:201）。
- **关键分支条件**：
  - [分支] `ServiceTemplateService.findAll:164` `keyword != null && !keyword.isEmpty()` → `wrapper.like(ServiceTemplate::getTemplateName, keyword); .or().like(ServiceTemplate::getDescription, keyword)`
  - [分支] `ServiceTemplateService.findAll:169` `categoryId != null` → `wrapper.eq(ServiceTemplate::getCategoryId, categoryId)`
  - [分支] `ServiceTemplateService.findAll:173` `templateType != null` → `wrapper.eq(ServiceTemplate::getTemplateType, templateType)`
  - [分支] `ServiceTemplateService.findAll:177` `status != null` → `wrapper.eq(ServiceTemplate::getStatus, status)`
  - [分支] `ServiceTemplateService.findAll:184` `page != null && pageSize != null` → `long offset = (long) page * pageSize; templates = serviceTemplateMapper.selectList(wrapper)`
  - [分支] `ServiceTemplateService.findAll:199` `template.getCategoryId() != null` → `dto.setCategoryName(category.getName())`
  - [分支] `ServiceTemplateService.findAll:201` `category != null` → `dto.setCategoryName(category.getName())`
  - [分支] `ServiceTemplateService.findAll:191` `else（前面条件均不满足）` → `templates = serviceTemplateMapper.selectList(wrapper)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 124 行）：`return ResponseEntity.ok(ApiResponse.success(templates));`
  - 组装/转换：`ServiceTemplateService.findAll` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：ServiceTemplateService.findAll：`BeanUtils.copyProperties(template, dto)`
- **Controller 实现摘录**：

```java
        List<ServiceTemplateDTO> templates = serviceTemplateService.findAvailableTemplates();
        return ResponseEntity.ok(ApiResponse.success(templates));
```

`ServiceTemplateService.findAvailableTemplates`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:278`；方法体共 1 行）：

```java
        return findAll(null, null, "standard", "enabled", null, null);
```

`ServiceTemplateService.findAll`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:160`；方法体共 71 行）：

```java
        LambdaQueryWrapper<ServiceTemplate> wrapper = new LambdaQueryWrapper<>();

        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(ServiceTemplate::getTemplateName, keyword)
                    .or().like(ServiceTemplate::getDescription, keyword);
        }

        if (categoryId != null) {
            wrapper.eq(ServiceTemplate::getCategoryId, categoryId);
        }

        if (templateType != null) {
            wrapper.eq(ServiceTemplate::getTemplateType, templateType);
        }

        if (status != null) {
    // …（已截断，共 71 行，其余见源码）
```

`ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`；方法体共 3 行）：

```java
        Long count = serviceTemplateMapper.selectCount(new LambdaQueryWrapper<ServiceTemplate>()
                .eq(ServiceTemplate::getId, templateId));
        return count != null ? count.intValue() : 0;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 46. `POST /api/merchant/service-templates/{id}/apply` — 应用模板创建服务：使用服务模板快速创建服务（商家端）

- **接口标识**：`POST /api/merchant/service-templates/{id}/apply`（Controller：`ServiceTemplateController.applyTemplate`，`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:128`；方法头行 `130`）
- **模块/用途**：`category`；应用模板创建服务：使用服务模板快速创建服务（商家端）
- **返回类型**：`ResponseEntity<ApiResponse<ServiceTemplateDTO>>`

**主要调用链**

- `ServiceTemplateController.applyTemplate`（`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:130`）
  - `ServiceTemplateController.getCurrentMerchantId`（`src/main/java/com/petshop/controller/api/admin/ServiceTemplateController.java:152`）
  - `ServiceTemplateService.applyTemplate`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:388`）
    - `ServiceTemplateMapper.selectById` **[READ]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `ServiceTemplateService.findById`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:115`）
      - `ServiceTemplateMapper.selectById` **[READ]** 表 `service_template`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceCategoryMapper.selectById` **[READ]** 表 `service_category`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/ServiceCategoryMapper.java:15`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateItemMapper.selectList` **[READ]** 表 `service_template_item`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplateItem>() .eq(ServiceTemplateItem::getTemplateId, id) .orderByAsc(ServiceTemplateItem::getSortOrder)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateItemMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`）
        - `ServiceTemplateMapper.selectCount` **[READ]** 表 `service_template`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<ServiceTemplate>() .eq(ServiceTemplate::getId, templateId)`（来源 `src/main/java/com/petshop/mapper/category/ServiceTemplateMapper.java:12`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`service_template`、`service_category`、`service_template_item`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ServiceTemplateController.applyTemplate` → `ServiceTemplateController.getCurrentMerchantId` [遗留核心业务]（ServiceTemplateController:134）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；@RequirePermission(value = {"service:create"})；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `template == null` 时 → `throw new RuntimeException("模板不存在")`（ServiceTemplateService.applyTemplate:390）；当 `!"enabled".equals(template.getStatus())` 时 → `throw new RuntimeException("模板已禁用")`（ServiceTemplateService.applyTemplate:394）；当 `template == null` 时 → `throw new RuntimeException("模板不存在")`（ServiceTemplateService.findById:117）。
  - 处理分支规则：当 `template.getCategoryId() != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findById:124）；当 `category != null` 时 → `dto.setCategoryName(category.getName())`（ServiceTemplateService.findById:126）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `ServiceTemplateService.applyTemplate:390` `template == null` → `throw new RuntimeException("模板不存在")`
  - [拒绝/异常] `ServiceTemplateService.applyTemplate:394` `!"enabled".equals(template.getStatus())` → `throw new RuntimeException("模板已禁用")`
  - [拒绝/异常] `ServiceTemplateService.findById:117` `template == null` → `throw new RuntimeException("模板不存在")`
  - [分支] `ServiceTemplateService.findById:124` `template.getCategoryId() != null` → `dto.setCategoryName(category.getName())`
  - [分支] `ServiceTemplateService.findById:126` `category != null` → `dto.setCategoryName(category.getName())`
- **异常触发条件**：
  - `ServiceTemplateService.applyTemplate:391` 抛出 `RuntimeException`：`throw new RuntimeException("模板不存在")`
  - `ServiceTemplateService.applyTemplate:395` 抛出 `RuntimeException`：`throw new RuntimeException("模板已禁用")`
  - `ServiceTemplateService.findById:118` 抛出 `RuntimeException`：`throw new RuntimeException("模板不存在")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 136 行）：`return ResponseEntity.ok(ApiResponse.success("模板应用成功", template));`
  - 组装/转换：`ServiceTemplateService.findById` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：ServiceTemplateService.findById：`BeanUtils.copyProperties(template, dto)`
- **Controller 实现摘录**：

```java
        Integer merchantId = getCurrentMerchantId();
        ServiceTemplateDTO template = serviceTemplateService.applyTemplate(id, request, merchantId);
        return ResponseEntity.ok(ApiResponse.success("模板应用成功", template));
```

`ServiceTemplateService.applyTemplate`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:388`；方法体共 10 行）：

```java
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        if (!"enabled".equals(template.getStatus())) {
            throw new RuntimeException("模板已禁用");
        }

        return findById(id);
```

`ServiceTemplateService.findById`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:115`；方法体共 42 行）：

```java
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        ServiceTemplateDTO dto = new ServiceTemplateDTO();
        BeanUtils.copyProperties(template, dto);

        if (template.getCategoryId() != null) {
            var category = serviceCategoryMapper.selectById(template.getCategoryId());
            if (category != null) {
                dto.setCategoryName(category.getName());
            }
        }

        List<ServiceTemplateItem> items = serviceTemplateItemMapper.selectList(
    // …（已截断，共 42 行，其余见源码）
```

`ServiceTemplateService.countUsage`（`src/main/java/com/petshop/service/category/ServiceTemplateService.java:370`；方法体共 3 行）：

```java
        Long count = serviceTemplateMapper.selectCount(new LambdaQueryWrapper<ServiceTemplate>()
                .eq(ServiceTemplate::getId, templateId));
        return count != null ? count.intValue() : 0;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。