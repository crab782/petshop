# 开放 API 平台规范

## Why
宠物服务平台需要开放 API 能力，以支持第三方开发者、合作伙伴和商户接入平台生态系统。通过提供标准化的 RESTful API、Webhook 事件订阅和 SDK 工具，可以降低集成成本、扩展平台能力、构建开发者生态。

## What Changes

### 新增数据库表
- **api_application**: API 应用管理表（应用注册、审核、状态管理）
- **api_key**: API 密钥管理表（密钥生成、轮换、权限控制）
- **api_permission**: API 权限定义表（权限代码、路径、方法、限流）
- **webhook_subscription**: Webhook 订阅管理表（事件订阅、回调配置）
- **webhook_event**: Webhook 事件记录表（事件推送、重试、状态）
- **webhook_log**: Webhook 日志记录表（请求响应、错误信息）
- **sdk_version**: SDK 版本管理表（SDK 发布、下载、文档）

### 新增后端模块
- **API 应用管理**: 应用注册、审核、状态管理、密钥生成
- **API 网关**: 请求鉴权、限流、日志、权限验证
- **Webhook 引擎**: 事件发布、订阅管理、推送重试、失败处理
- **SDK 管理**: SDK 发布、版本管理、下载统计

### 新增前端页面
- **平台端**:
  - API 应用审核管理
  - API 权限配置管理
  - Webhook 事件监控
  - SDK 版本管理
- **开发者端**:
  - 我的应用管理
  - 密钥管理
  - Webhook 订阅配置
  - API 调用统计
  - SDK 下载

### 技术架构变更
- 引入 API 网关中间件（鉴权、限流、日志）
- 引入事件总线（Webhook 事件发布）
- 引入异步任务处理（Webhook 推送重试）
- 引入加密存储（密钥安全存储）

## Impact

### 受影响的规范
- advanced-platform-features（高级功能模块）：开放 API 平台是其子模块
- add-third-party-integration（第三方集成）：需要与开放 API 平台协同
- platform-security-scanning-system（安全扫描）：需要集成 API 安全检测

### 受影响的代码
- **后端**:
  - 新增 entity 类：ApiApplication, ApiKey, ApiPermission, WebhookSubscription, WebhookEvent, WebhookLog, SdkVersion
  - 新增 mapper 接口
  - 新增 service 层：应用管理、密钥管理、权限管理、Webhook 引擎
  - 新增 controller 层：API 管理接口、Webhook 回调接口
  - 新增 filter/interceptor: API 鉴权过滤器、限流拦截器
  - 新增 event/listener: 事件发布器和监听器
- **前端**:
  - 新增平台端管理页面
  - 新增开发者中心页面
  - 新增 API 调用 SDK 集成
- **数据库**:
  - 执行迁移脚本创建 7 张新表
  - 插入初始 API 权限数据
  - 插入初始 SDK 版本数据

## ADDED Requirements

### Requirement: API 应用管理
系统应提供完整的 API 应用注册和管理能力。

#### Scenario: 应用注册
- **WHEN** 开发者申请 API 接入
- **THEN** 系统应提供应用注册界面
- **AND** 填写应用名称、描述、类型（user/merchant/platform）
- **AND** 提交联系人信息、回调地址、官网地址
- **AND** 设置 IP 白名单和速率限制
- **AND** 状态默认为 pending（待审核）

#### Scenario: 应用审核
- **WHEN** 平台管理员审核应用
- **THEN** 系统应提供审核界面
- **AND** 查看应用详细信息
- **AND** 通过审核（状态改为 approved）或拒绝（状态改为 rejected，填写原因）
- **AND** 审核通过后自动生成 app_id

#### Scenario: 应用状态管理
- **WHEN** 应用需要暂停或恢复
- **THEN** 系统应支持暂停应用（状态改为 suspended）
- **AND** 支持恢复应用（状态改回 approved）
- **AND** 支持删除应用（状态改为 deleted）
- **AND** 状态变更实时生效

#### Scenario: 应用统计
- **WHEN** 开发者查看应用使用情况
- **THEN** 系统应显示累计调用次数、最后调用时间
- **AND** 显示今日调用次数、剩余配额
- **AND** 提供调用趋势图表

### Requirement: API 密钥管理
系统应提供安全的 API 密钥生成和管理能力。

#### Scenario: 密钥生成
- **WHEN** 应用审核通过后
- **THEN** 系统应自动生成 access_key 和 secret_key
- **AND** access_key 公开显示（仅一次）
- **AND** secret_key 加密存储（仅创建时显示一次）
- **AND** 支持创建多个密钥（生产环境、沙箱环境）
- **AND** 密钥类型：production（生产）、sandbox（沙箱）

#### Scenario: 密钥权限配置
- **WHEN** 配置密钥权限
- **THEN** 系统应支持选择权限列表（如 pet:read, appointment:create）
- **AND** 支持自定义 IP 白名单（覆盖应用级别）
- **AND** 支持自定义速率限制（覆盖应用级别）
- **AND** 支持设置过期时间

#### Scenario: 密钥轮换
- **WHEN** 密钥需要定期轮换
- **THEN** 系统应支持创建新密钥
- **AND** 旧密钥设置为 inactive 状态
- **AND** 记录最后轮换时间
- **AND** 支持一键撤销密钥（状态改为 revoked）

#### Scenario: 密钥状态管理
- **WHEN** 密钥需要停用或恢复
- **THEN** 系统应支持停用密钥（状态改为 inactive）
- **AND** 支持启用密钥（状态改为 active）
- **AND** 支持过期自动失效（状态改为 expired）

### Requirement: API 权限管理
系统应提供细粒度的 API 权限控制能力。

#### Scenario: 权限定义
- **WHEN** 定义 API 权限
- **THEN** 系统应支持创建权限代码（如 pet:read）
- **AND** 设置权限名称、分组、API 路径、HTTP 方法
- **AND** 设置是否公开接口（无需权限）
- **AND** 设置默认速率限制
- **AND** 设置所需权限等级（1-基础，2-高级，3-特殊）

#### Scenario: 权限分配
- **WHEN** 应用申请权限
- **THEN** 系统应支持分配权限给应用
- **AND** 支持批量分配权限
- **AND** 支持权限回收

#### Scenario: 权限验证
- **WHEN** API 请求到达
- **THEN** 系统应验证密钥是否有对应权限
- **AND** 验证权限等级是否匹配
- **AND** 验证 API 路径和方法是否匹配
- **AND** 无权限则返回 403 Forbidden

### Requirement: API 网关
系统应提供 API 网关功能，包括鉴权、限流、日志等。

#### Scenario: 请求鉴权
- **WHEN** API 请求携带 access_key 和签名
- **THEN** 系统应验证 access_key 是否存在且有效
- **AND** 验证签名是否正确（使用 secret_key 加密）
- **AND** 验证请求时间戳是否在有效期内（防重放攻击）
- **AND** 验证 IP 是否在白名单内
- **AND** 鉴权失败返回 401 Unauthorized

#### Scenario: 速率限制
- **WHEN** API 请求通过鉴权
- **THEN** 系统应检查应用级别速率限制（次/分钟）
- **AND** 检查密钥级别速率限制（如有，覆盖应用级别）
- **AND** 检查权限级别速率限制（如有）
- **AND** 超出限制返回 429 Too Many Requests

#### Scenario: 调用日志
- **WHEN** API 请求完成
- **THEN** 系统应记录调用日志
- **AND** 包含应用 ID、密钥 ID、权限代码、API 路径、方法、状态码、耗时
- **AND** 更新应用和密钥的总调用次数
- **AND** 更新最后调用时间

#### Scenario: 签名验证
- **WHEN** 验证请求签名
- **THEN** 系统应使用 HMAC-SHA256 算法
- **AND** 签名内容包含：access_key、timestamp、nonce、请求体哈希
- **AND** 签名参数通过 Header 传递（如 X-Signature）

### Requirement: Webhook 事件订阅
系统应提供 Webhook 事件订阅和推送能力。

#### Scenario: 事件订阅创建
- **WHEN** 应用订阅事件
- **THEN** 系统应提供事件类型列表（如 order.created, appointment.confirmed）
- **AND** 支持选择多个事件类型
- **AND** 设置回调 URL
- **AND** 设置签名密钥（用于验证推送）
- **AND** 设置过滤规则（如只订阅特定商家的订单）
- **AND** 生成 subscription_id

#### Scenario: 事件发布
- **WHEN** 系统内发生事件（如订单创建）
- **THEN** 系统应发布事件到事件总线
- **AND** 查找所有订阅该事件的订阅
- **AND** 异步推送事件到回调 URL
- **AND** 记录事件推送日志

#### Scenario: 事件推送重试
- **WHEN** Webhook 推送失败
- **THEN** 系统应自动重试
- **AND** 支持自定义重试次数（默认 3 次）
- **AND** 支持自定义重试间隔（指数退避）
- **AND** 重试失败后标记为 failed
- **AND** 记录失败原因

#### Scenario: 推送签名验证
- **WHEN** 推送事件到回调 URL
- **THEN** 系统应使用签名密钥生成签名
- **AND** 签名包含在 Header 中（如 X-Webhook-Signature）
- **AND** 接收方使用签名密钥验证推送来源

#### Scenario: 订阅状态管理
- **WHEN** 订阅需要暂停或恢复
- **THEN** 系统应支持暂停订阅（状态改为 paused）
- **AND** 支持恢复订阅（状态改为 active）
- **AND** 支持删除订阅（状态改为 deleted）

### Requirement: Webhook 事件监控
系统应提供 Webhook 事件的监控和管理能力。

#### Scenario: 事件记录
- **WHEN** 事件发布
- **THEN** 系统应记录事件详细信息
- **AND** 包含 event_id、subscription_id、event_type、event_data
- **AND** 记录事件状态（pending, processing, success, failed, retrying）
- **AND** 记录重试次数、响应码、响应体、错误信息
- **AND** 记录处理耗时

#### Scenario: 事件查询
- **WHEN** 开发者查询事件记录
- **THEN** 系统应提供事件列表
- **AND** 支持按事件类型、状态、时间范围筛选
- **AND** 支持查看事件详情和推送日志
- **AND** 支持重新推送失败事件

#### Scenario: 推送日志
- **WHEN** 推送事件
- **THEN** 系统应记录每次推送尝试
- **AND** 包含请求 URL、方法、头、体
- **AND** 包含响应码、头、体
- **AND** 包含请求耗时、状态、错误信息
- **AND** 支持日志查询和导出

### Requirement: SDK 管理
系统应提供 SDK 发布和管理能力。

#### Scenario: SDK 发布
- **WHEN** 发布新 SDK
- **THEN** 系统应填写 SDK 名称、语言、版本号、版本代码
- **AND** 上传下载地址、文档地址
- **AND** 填写更新日志、发布说明
- **AND** 设置支持的 API 版本范围
- **AND** 标记是否最新版、LTS 版
- **AND** 设置状态（draft, released, deprecated, withdrawn）

#### Scenario: SDK 版本管理
- **WHEN** 管理 SDK 版本
- **THEN** 系统应支持标记新版本为 latest
- **AND** 支持标记 LTS 版本
- **AND** 支持废弃旧版本（设置废弃日期）
- **AND** 支持设置停止支持日期
- **AND** 自动更新下载次数

#### Scenario: SDK 下载
- **WHEN** 开发者下载 SDK
- **THEN** 系统应提供下载链接
- **AND** 提供文档链接
- **AND** 提供示例代码
- **AND** 记录下载次数

#### Scenario: SDK 搜索
- **WHEN** 开发者查找 SDK
- **THEN** 系统应支持按语言、名称搜索
- **AND** 显示最新版本和文档
- **AND** 显示历史版本列表

### Requirement: API 文档
系统应提供完整的 API 文档。

#### Scenario: 在线文档
- **WHEN** 开发者查看 API 文档
- **THEN** 系统应提供交互式 API 文档（如 Swagger/OpenAPI）
- **AND** 包含所有公开 API 的详细说明
- **AND** 包含请求参数、响应格式、错误码
- **AND** 提供在线测试功能

#### Scenario: 权限说明
- **WHEN** 查看 API 权限
- **THEN** 系统应说明每个 API 所需权限代码
- **AND** 说明权限等级要求
- **AND** 说明速率限制

#### Scenario: Webhook 事件说明
- **WHEN** 查看 Webhook 事件
- **THEN** 系统应列出所有可订阅的事件类型
- **AND** 说明事件触发条件
- **AND** 提供事件数据结构示例
- **AND** 提供签名验证示例

### Requirement: 沙箱环境
系统应提供沙箱环境供开发者测试。

#### Scenario: 沙箱密钥
- **WHEN** 开发者申请沙箱密钥
- **THEN** 系统应生成 key_type 为 sandbox 的密钥
- **AND** 沙箱密钥只能访问测试数据
- **AND** 沙箱环境有独立的速率限制

#### Scenario: 沙箱数据
- **WHEN** 使用沙箱密钥调用 API
- **THEN** 系统应返回模拟数据
- **AND** 支持创建测试订单、预约等
- **AND** 沙箱数据不影响生产数据

## MODIFIED Requirements

### Requirement: 现有用户认证系统增强
现有用户认证系统需要支持 API 密钥认证。

#### Scenario: 双重认证支持
- **WHEN** 用户同时使用 JWT 和 API 密钥
- **THEN** 系统应支持两种认证方式
- **AND** JWT 用于用户端会话认证
- **AND** API 密钥用于服务端 API 调用认证

### Requirement: 现有日志系统增强
现有日志系统需要集成 API 调用日志。

#### Scenario: 统一日志管理
- **WHEN** 查看系统日志
- **THEN** 系统应包含 API 调用日志
- **AND** 支持按应用、密钥、权限筛选
- **AND** 支持日志导出和审计

## REMOVED Requirements
无移除的需求。
