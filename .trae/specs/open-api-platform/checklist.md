# Checklist

## 数据库迁移
- [ ] 数据库迁移脚本执行成功，7 张表创建完成
- [ ] api_application 表结构和索引正确
- [ ] api_key 表结构和索引正确
- [ ] api_permission 表结构和索引正确
- [ ] webhook_subscription 表结构和索引正确
- [ ] webhook_event 表结构和索引正确
- [ ] webhook_log 表结构和索引正确
- [ ] sdk_version 表结构和索引正确
- [ ] 初始 API 权限数据插入成功（至少 20 条权限记录）
- [ ] 初始 SDK 版本数据插入成功（至少 5 条 SDK 记录）

## 后端实体类
- [ ] ApiApplication 实体类实现正确，注解完整
- [ ] ApiKey 实体类实现正确，注解完整
- [ ] ApiPermission 实体类实现正确，注解完整
- [ ] WebhookSubscription 实体类实现正确，注解完整
- [ ] WebhookEvent 实体类实现正确，注解完整
- [ ] WebhookLog 实体类实现正确，注解完整
- [ ] SdkVersion 实体类实现正确，注解完整

## Mapper 接口
- [ ] 所有 Mapper 接口创建完成并继承 BaseMapper
- [ ] 所有 Mapper 接口添加@Mapper 注解
- [ ] Mapper 接口能正常注入和使用

## Service 层
- [ ] 所有 Service 接口创建完成并继承 IService
- [ ] ApiApplicationServiceImpl 实现应用 CRUD 和审核逻辑
- [ ] ApiKeyServiceImpl 实现密钥生成、加密存储、轮换逻辑
- [ ] ApiPermissionServiceImpl 实现权限 CRUD 和查询
- [ ] WebhookSubscriptionServiceImpl 实现订阅 CRUD 和事件过滤
- [ ] WebhookEventServiceImpl 实现事件发布、推送、重试逻辑
- [ ] SdkVersionServiceImpl 实现 SDK 版本管理
- [ ] 所有 Service 实现类添加@Service 注解

## API 网关和中间件
- [ ] ApiAuthenticationFilter 实现 API 鉴权（验证 access_key、签名、timestamp）
- [ ] ApiRateLimitInterceptor 实现限流（支持应用级、密钥级、权限级）
- [ ] ApiPermissionValidator 实现权限验证
- [ ] ApiSignatureUtil 实现 HMAC-SHA256 签名生成和验证
- [ ] ApiLogAspect 实现 API 调用日志切面
- [ ] WebhookEventPublisher 实现事件发布
- [ ] WebhookEventListener 实现事件监听
- [ ] WebhookPushService 实现异步推送（使用@Async 或线程池）
- [ ] WebhookRetryService 实现重试逻辑（指数退避）

## Controller 层
- [ ] AdminApiApplicationController 实现应用审核管理接口
- [ ] AdminApiPermissionController 实现权限配置管理接口
- [ ] AdminWebhookEventController 实现事件监控接口
- [ ] AdminSdkVersionController 实现 SDK 版本管理接口
- [ ] DeveloperApplicationController 实现开发者应用管理接口
- [ ] DeveloperApiKeyController 实现开发者密钥管理接口
- [ ] DeveloperWebhookSubscriptionController 实现订阅管理接口
- [ ] DeveloperApiStatsController 实现调用统计接口
- [ ] DeveloperSdkController 实现 SDK 下载接口
- [ ] 所有 Controller 接口返回 ApiResponse 统一响应格式
- [ ] 所有 Controller 添加@RestController 注解
- [ ] 所有接口添加 Swagger 注解（@Operation、@ApiParam 等）

## DTO 和响应类
- [ ] 所有 DTO 类创建完成并使用@Data 注解
- [ ] ApiApplicationCreateDTO 包含必填字段验证
- [ ] ApiApplicationAuditDTO 包含审核状态和拒绝原因
- [ ] ApiKeyCreateDTO 包含权限配置字段
- [ ] WebhookSubscriptionCreateDTO 包含事件类型和回调 URL
- [ ] ApiStatsDTO 包含调用次数、成功率、趋势等统计信息
- [ ] ApiErrorDTO 包含错误码、错误信息、详情

## 前端平台端页面
- [ ] admin-api-applications/index.vue 实现应用审核列表（表格、搜索、筛选、分页）
- [ ] admin-api-applications/audit.vue 实现审核详情（通过/拒绝操作）
- [ ] admin-api-permissions/index.vue 实现权限配置列表
- [ ] admin-api-permissions/edit.vue 实现权限编辑
- [ ] admin-webhook-events/index.vue 实现事件监控列表
- [ ] admin-webhook-events/detail.vue 实现事件详情和推送日志
- [ ] admin-sdk-versions/index.vue 实现 SDK 版本管理列表
- [ ] admin-sdk-versions/edit.vue 实现 SDK 编辑和发布
- [ ] 所有页面使用 Element Plus 组件
- [ ] 所有页面集成 API 调用
- [ ] 所有页面添加权限验证（仅管理员可访问）

## 前端开发者中心页面
- [ ] developer-applications/index.vue 实现我的应用列表
- [ ] developer-applications/create.vue 实现创建应用表单
- [ ] developer-applications/detail.vue 实现应用详情和统计
- [ ] developer-api-keys/index.vue 实现密钥管理列表
- [ ] developer-api-keys/create.vue 实现创建密钥（显示一次 secret_key）
- [ ] developer-webhook-subscriptions/index.vue 实现订阅管理列表
- [ ] developer-webhook-subscriptions/create.vue 实现创建订阅
- [ ] developer-api-stats/index.vue 实现调用统计图表
- [ ] developer-sdks/index.vue 实现 SDK 下载列表
- [ ] 所有页面使用 Element Plus 组件
- [ ] 所有页面集成 API 调用

## 前端 API 调用模块
- [ ] api/open-api/application.ts 实现应用管理 API 调用
- [ ] api/open-api/api-key.ts 实现密钥管理 API 调用
- [ ] api/open-api/permission.ts 实现权限管理 API 调用
- [ ] api/open-api/webhook.ts 实现 Webhook 管理 API 调用
- [ ] api/open-api/sdk.ts 实现 SDK 管理 API 调用
- [ ] api/open-api/stats.ts 实现统计 API 调用
- [ ] 所有 API 模块使用 axios 发送请求
- [ ] 所有 API 模块正确处理响应和错误

## 路由和菜单配置
- [ ] platform 路由添加 API 管理子路由配置
- [ ] platform 菜单添加 API 管理菜单项（图标、标题、路径）
- [ ] merchant 路由添加开发者中心子路由配置（如支持）
- [ ] merchant 菜单添加开发者中心菜单项（如支持）
- [ ] 所有路由配置权限验证
- [ ] 所有路由在 router/index.ts 中注册

## 单元测试
- [ ] ApiApplicationService 测试覆盖 CRUD 和审核逻辑
- [ ] ApiKeyService 测试覆盖密钥生成、加密、轮换
- [ ] ApiPermissionService 测试覆盖 CRUD 和查询
- [ ] WebhookSubscriptionService 测试覆盖订阅管理
- [ ] WebhookEventService 测试覆盖事件发布和推送
- [ ] SdkVersionService 测试覆盖版本管理
- [ ] 所有测试用例通过率 100%

## 集成测试
- [ ] API 鉴权集成测试（验证签名、timestamp、nonce）
- [ ] API 限流集成测试（验证限流生效）
- [ ] Webhook 推送集成测试（验证事件触发和推送）
- [ ] 签名验证集成测试（验证防重放攻击）
- [ ] 所有集成测试通过率 100%

## API 文档
- [ ] Swagger/OpenAPI 文档配置完成
- [ ] 所有 Controller 接口有完整的 Swagger 注解
- [ ] API 使用指南编写完成（认证、签名、限流说明）
- [ ] Webhook 事件列表文档编写完成（事件类型、数据结构）
- [ ] SDK 使用示例编写完成（代码示例）
- [ ] 文档可通过/swagger-ui.html 访问

## 安全加固
- [ ] 密钥使用 BCrypt 或 AES 加密存储
- [ ] 签名验证包含 timestamp 和 nonce（防重放）
- [ ] timestamp 有效期验证（如 5 分钟内）
- [ ] IP 白名单验证实现
- [ ] 敏感操作（审核、密钥生成）记录审计日志
- [ ] Webhook 推送使用 HMAC-SHA256 签名
- [ ] 所有接口验证 HTTPS（生产环境）

## 性能优化
- [ ] Redis 缓存 API 密钥和权限信息
- [ ] Redis 实现限流计数器（使用 INCR + EXPIRE）
- [ ] Webhook 异步推送使用线程池（@Async + ThreadPoolTaskExecutor）
- [ ] 数据库查询添加必要索引
- [ ] 调用统计异步写入（使用@Async 或消息队列）
- [ ] 压测 API 网关 QPS 达到 1000+
- [ ] Webhook 推送延迟小于 1 秒

## 功能验证
- [ ] 应用注册流程完整（注册→审核→生成密钥）
- [ ] API 调用鉴权正常（有效密钥通过，无效密钥拒绝）
- [ ] API 限流正常（超出限制返回 429）
- [ ] Webhook 订阅和推送正常（事件触发→推送→重试）
- [ ] SDK 下载正常
- [ ] 调用统计准确
- [ ] 所有前端页面可正常访问和操作

## 代码质量
- [ ] 代码符合项目规范（Lombok、MyBatis-Plus、统一响应）
- [ ] 所有代码通过编译无错误
- [ ] 所有代码通过 Sonar 扫描（无严重问题）
- [ ] 代码注释完整（类、方法、复杂逻辑）
- [ ] Git 提交信息规范

## 部署和运维
- [ ] 数据库迁移脚本加入 Flyway/Liquibase 管理
- [ ] API 网关配置加入配置文件
- [ ] Webhook 推送配置（线程池大小、重试次数）可配置
- [ ] 监控指标接入（API 调用次数、成功率、延迟）
- [ ] 日志配置完整（访问日志、错误日志、审计日志）
