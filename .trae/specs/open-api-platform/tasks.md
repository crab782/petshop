# Tasks

## Phase 1: 数据库和基础架构

- [ ] Task 1: 执行数据库迁移脚本
  - [ ] SubTask 1.1: 验证迁移脚本完整性（7 张表 + 初始数据）
  - [ ] SubTask 1.2: 执行迁移脚本创建表结构
  - [ ] SubTask 1.3: 验证表和索引创建成功
  - [ ] SubTask 1.4: 验证初始权限数据插入成功
  - [ ] SubTask 1.5: 验证初始 SDK 版本数据插入成功

- [ ] Task 2: 创建后端实体类
  - [ ] SubTask 2.1: 创建 ApiApplication 实体类
  - [ ] SubTask 2.2: 创建 ApiKey 实体类
  - [ ] SubTask 2.3: 创建 ApiPermission 实体类
  - [ ] SubTask 2.4: 创建 WebhookSubscription 实体类
  - [ ] SubTask 2.5: 创建 WebhookEvent 实体类
  - [ ] SubTask 2.6: 创建 WebhookLog 实体类
  - [ ] SubTask 2.7: 创建 SdkVersion 实体类

- [ ] Task 3: 创建 Mapper 接口
  - [ ] SubTask 3.1: 创建 ApiApplicationMapper 接口
  - [ ] SubTask 3.2: 创建 ApiKeyMapper 接口
  - [ ] SubTask 3.3: 创建 ApiPermissionMapper 接口
  - [ ] SubTask 3.4: 创建 WebhookSubscriptionMapper 接口
  - [ ] SubTask 3.5: 创建 WebhookEventMapper 接口
  - [ ] SubTask 3.6: 创建 WebhookLogMapper 接口
  - [ ] SubTask 3.7: 创建 SdkVersionMapper 接口

## Phase 2: Service 层实现

- [ ] Task 4: 创建 Service 接口
  - [ ] SubTask 4.1: 创建 ApiApplicationService 接口
  - [ ] SubTask 4.2: 创建 ApiKeyService 接口
  - [ ] SubTask 4.3: 创建 ApiPermissionService 接口
  - [ ] SubTask 4.4: 创建 WebhookSubscriptionService 接口
  - [ ] SubTask 4.5: 创建 WebhookEventService 接口
  - [ ] SubTask 4.6: 创建 WebhookLogService 接口
  - [ ] SubTask 4.7: 创建 SdkVersionService 接口

- [ ] Task 5: 创建 Service 实现类
  - [ ] SubTask 5.1: 创建 ApiApplicationServiceImpl 实现类（应用 CRUD、审核逻辑）
  - [ ] SubTask 5.2: 创建 ApiKeyServiceImpl 实现类（密钥生成、加密、轮换）
  - [ ] SubTask 5.3: 创建 ApiPermissionServiceImpl 实现类（权限 CRUD、查询）
  - [ ] SubTask 5.4: 创建 WebhookSubscriptionServiceImpl 实现类（订阅 CRUD、事件过滤）
  - [ ] SubTask 5.5: 创建 WebhookEventServiceImpl 实现类（事件发布、推送、重试）
  - [ ] SubTask 5.6: 创建 SdkVersionServiceImpl 实现类（SDK 版本管理）

## Phase 3: API 网关和中间件

- [ ] Task 6: 创建 API 网关组件
  - [ ] SubTask 6.1: 创建 ApiAuthenticationFilter（API 鉴权过滤器）
  - [ ] SubTask 6.2: 创建 ApiRateLimitInterceptor（限流拦截器）
  - [ ] SubTask 6.3: 创建 ApiPermissionValidator（权限验证器）
  - [ ] SubTask 6.4: 创建 ApiSignatureUtil（签名工具类）
  - [ ] SubTask 6.5: 创建 ApiLogAspect（API 日志切面）

- [ ] Task 7: 创建事件总线
  - [ ] SubTask 7.1: 创建 WebhookEventPublisher（事件发布器）
  - [ ] SubTask 7.2: 创建 WebhookEventListener（事件监听器）
  - [ ] SubTask 7.3: 创建 WebhookPushService（异步推送服务）
  - [ ] SubTask 7.4: 创建 WebhookRetryService（重试服务）

## Phase 4: Controller 层实现

- [ ] Task 8: 创建平台管理端 Controller
  - [ ] SubTask 8.1: 创建 AdminApiApplicationController（应用审核管理）
  - [ ] SubTask 8.2: 创建 AdminApiPermissionController（权限配置管理）
  - [ ] SubTask 8.3: 创建 AdminWebhookEventController（事件监控）
  - [ ] SubTask 8.4: 创建 AdminSdkVersionController（SDK 版本管理）

- [ ] Task 9: 创建开发者端 Controller
  - [ ] SubTask 9.1: 创建 DeveloperApplicationController（我的应用管理）
  - [ ] SubTask 9.2: 创建 DeveloperApiKeyController（密钥管理）
  - [ ] SubTask 9.3: 创建 DeveloperWebhookSubscriptionController（订阅管理）
  - [ ] SubTask 9.4: 创建 DeveloperApiStatsController（调用统计）
  - [ ] SubTask 9.5: 创建 DeveloperSdkController（SDK 下载）

- [ ] Task 10: 创建公开 API Controller
  - [ ] SubTask 10.1: 创建 PublicApiController（公开 API 接口，如 SDK 下载）
  - [ ] SubTask 10.2: 创建 ApiDocumentationController（API 文档接口）

## Phase 5: DTO 和响应类

- [ ] Task 11: 创建 DTO 类
  - [ ] SubTask 11.1: 创建 ApiApplicationDTO（应用信息 DTO）
  - [ ] SubTask 11.2: 创建 ApiApplicationCreateDTO（创建应用 DTO）
  - [ ] SubTask 11.3: 创建 ApiApplicationAuditDTO（审核应用 DTO）
  - [ ] SubTask 11.4: 创建 ApiKeyDTO（密钥信息 DTO）
  - [ ] SubTask 11.5: 创建 ApiKeyCreateDTO（创建密钥 DTO）
  - [ ] SubTask 11.6: 创建 WebhookSubscriptionDTO（订阅信息 DTO）
  - [ ] SubTask 11.7: 创建 WebhookSubscriptionCreateDTO（创建订阅 DTO）
  - [ ] SubTask 11.8: 创建 ApiStatsDTO（调用统计 DTO）
  - [ ] SubTask 11.9: 创建 SdkVersionDTO（SDK 版本 DTO）

- [ ] Task 12: 创建请求和响应类
  - [ ] SubTask 12.1: 创建 ApiResponse 统一响应类（如已存在则跳过）
  - [ ] SubTask 12.2: 创建 ApiErrorDTO（错误响应 DTO）
  - [ ] SubTask 12.3: 创建 ApiRequest 签名请求类

## Phase 6: 前端平台端页面

- [ ] Task 13: 创建平台端 API 管理页面
  - [ ] SubTask 13.1: 创建 admin-api-applications/index.vue（应用审核列表）
  - [ ] SubTask 13.2: 创建 admin-api-applications/audit.vue（应用审核详情）
  - [ ] SubTask 13.3: 创建 admin-api-permissions/index.vue（权限配置列表）
  - [ ] SubTask 13.4: 创建 admin-api-permissions/edit.vue（权限编辑）
  - [ ] SubTask 13.5: 创建 admin-webhook-events/index.vue（事件监控列表）
  - [ ] SubTask 13.6: 创建 admin-webhook-events/detail.vue（事件详情）
  - [ ] SubTask 13.7: 创建 admin-sdk-versions/index.vue（SDK 版本管理）
  - [ ] SubTask 13.8: 创建 admin-sdk-versions/edit.vue（SDK 编辑）

## Phase 7: 前端开发者中心页面

- [ ] Task 14: 创建开发者中心页面
  - [ ] SubTask 14.1: 创建 developer-applications/index.vue（我的应用列表）
  - [ ] SubTask 14.2: 创建 developer-applications/create.vue（创建应用）
  - [ ] SubTask 14.3: 创建 developer-applications/detail.vue（应用详情）
  - [ ] SubTask 14.4: 创建 developer-api-keys/index.vue（密钥管理）
  - [ ] SubTask 14.5: 创建 developer-api-keys/create.vue（创建密钥）
  - [ ] SubTask 14.6: 创建 developer-webhook-subscriptions/index.vue（订阅管理）
  - [ ] SubTask 14.7: 创建 developer-webhook-subscriptions/create.vue（创建订阅）
  - [ ] SubTask 14.8: 创建 developer-api-stats/index.vue（调用统计）
  - [ ] SubTask 14.9: 创建 developer-sdks/index.vue（SDK 下载）

## Phase 8: 前端 API 调用模块

- [ ] Task 15: 创建前端 API 调用模块
  - [ ] SubTask 15.1: 创建 api/open-api/application.ts（应用管理 API）
  - [ ] SubTask 15.2: 创建 api/open-api/api-key.ts（密钥管理 API）
  - [ ] SubTask 15.3: 创建 api/open-api/permission.ts（权限管理 API）
  - [ ] SubTask 15.4: 创建 api/open-api/webhook.ts（Webhook 管理 API）
  - [ ] SubTask 15.5: 创建 api/open-api/sdk.ts（SDK 管理 API）
  - [ ] SubTask 15.6: 创建 api/open-api/stats.ts（统计 API）

## Phase 9: 路由和菜单配置

- [ ] Task 16: 配置路由和菜单
  - [ ] SubTask 16.1: 在 platform 路由中添加 API 管理子路由
  - [ ] SubTask 16.2: 在 platform 菜单中添加 API 管理菜单项
  - [ ] SubTask 16.3: 在 merchant 路由中添加开发者中心子路由（如商户可申请 API）
  - [ ] SubTask 16.4: 在 merchant 菜单中添加开发者中心菜单项

## Phase 10: 测试和文档

- [ ] Task 17: 编写单元测试
  - [ ] SubTask 17.1: 编写 ApiApplicationService 测试
  - [ ] SubTask 17.2: 编写 ApiKeyService 测试
  - [ ] SubTask 17.3: 编写 ApiPermissionService 测试
  - [ ] SubTask 17.4: 编写 WebhookSubscriptionService 测试
  - [ ] SubTask 17.5: 编写 WebhookEventService 测试
  - [ ] SubTask 17.6: 编写 SdkVersionService 测试

- [ ] Task 18: 编写集成测试
  - [ ] SubTask 18.1: 编写 API 鉴权集成测试
  - [ ] SubTask 18.2: 编写 API 限流集成测试
  - [ ] SubTask 18.3: 编写 Webhook 推送集成测试
  - [ ] SubTask 18.4: 编写签名验证集成测试

- [ ] Task 19: 编写 API 文档
  - [ ] SubTask 19.1: 配置 Swagger/OpenAPI 文档
  - [ ] SubTask 19.2: 编写 API 使用指南
  - [ ] SubTask 19.3: 编写 Webhook 事件列表文档
  - [ ] SubTask 19.4: 编写 SDK 使用示例

## Phase 11: 安全加固

- [ ] Task 20: 安全加固
  - [ ] SubTask 20.1: 实现密钥加密存储（使用 BCrypt 或 AES）
  - [ ] SubTask 20.2: 实现签名防重放攻击（timestamp + nonce）
  - [ ] SubTask 20.3: 实现 IP 白名单验证
  - [ ] SubTask 20.4: 实现敏感操作日志审计
  - [ ] SubTask 20.5: 实现 Webhook 签名验证（HMAC-SHA256）

## Phase 12: 性能优化

- [ ] Task 21: 性能优化
  - [ ] SubTask 21.1: 实现 Redis 缓存 API 密钥和权限
  - [ ] SubTask 21.2: 实现 Redis 限流计数器
  - [ ] SubTask 21.3: 优化 Webhook 异步推送（使用线程池或消息队列）
  - [ ] SubTask 21.4: 优化数据库查询（添加必要索引）
  - [ ] SubTask 21.5: 实现调用统计异步写入

# Task Dependencies

## 依赖关系
- Task 2 依赖于 Task 1（实体类依赖数据库表）
- Task 3 依赖于 Task 2（Mapper 依赖实体类）
- Task 4 和 Task 5 依赖于 Task 3（Service 依赖 Mapper）
- Task 6 和 Task 7 依赖于 Task 5（网关和事件总线依赖 Service）
- Task 8、Task 9、Task 10 依赖于 Task 5、Task 6、Task 7（Controller 依赖 Service 和网关）
- Task 11 和 Task 12 依赖于 Task 2（DTO 依赖实体类）
- Task 13 和 Task 14 依赖于 Task 8、Task 9、Task 10（前端页面依赖后端 API）
- Task 15 依赖于 Task 8、Task 9、Task 10（API 调用模块依赖后端 API）
- Task 16 依赖于 Task 13、Task 14（路由配置依赖页面组件）
- Task 17 和 Task 18 依赖于 Task 5、Task 6、Task 7（测试依赖 Service 和网关）
- Task 19 依赖于 Task 8、Task 9、Task 10（文档依赖 API 实现）
- Task 20 依赖于 Task 6（安全加固依赖网关）
- Task 21 依赖于 Task 6、Task 7（性能优化依赖网关和事件总线）

## 并行任务
- Task 2、Task 3、Task 4、Task 5 可部分并行（不同模块之间）
- Task 8、Task 9、Task 10 可并行
- Task 13、Task 14、Task 15 可并行
- Task 17、Task 18、Task 19 可并行
