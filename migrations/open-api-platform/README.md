# 开放API平台数据库表结构说明

## 概述

本文档描述了开放API平台的数据库表结构设计，包括 7 张核心表及其关系。

## 表结构概览

```
┌─────────────────────┐
│  api_application    │ API应用表
└──────────┬──────────┘
           │
           ├─────────────────┐
           │                 │
           ▼                 ▼
┌─────────────────────┐  ┌─────────────────────┐
│     api_key         │  │ webhook_subscription│
│   API密钥表          │  │   Webhook订阅表      │
└─────────────────────┘  └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │   webhook_event     │
                         │   Webhook事件表      │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │   webhook_log       │
                         │   Webhook日志表      │
                         └─────────────────────┘

┌─────────────────────┐  ┌─────────────────────┐
│  api_permission     │  │    sdk_version      │
│   API权限表          │  │    SDK版本表         │
└─────────────────────┘  └─────────────────────┘
```

---

## 1. api_application（API应用表）

### 功能说明
存储开发者注册的API应用信息，每个应用对应一个独立的身份标识。

### 字段说明

| 字段名 | 类型 | 说明 | 必填 | 默认值 |
|--------|------|------|------|--------|
| id | INT | 主键ID | 是 | 自增 |
| app_id | VARCHAR(64) | 应用ID（唯一标识） | 是 | - |
| app_name | VARCHAR(100) | 应用名称 | 是 | - |
| app_description | TEXT | 应用描述 | 否 | NULL |
| user_id | INT | 所属用户ID | 是 | - |
| merchant_id | INT | 所属商家ID | 否 | NULL |
| app_type | ENUM | 应用类型：user/merchant/platform | 是 | 'user' |
| status | ENUM | 应用状态：pending/approved/rejected/suspended/deleted | 否 | 'pending' |
| callback_url | VARCHAR(500) | 回调地址 | 否 | NULL |
| website_url | VARCHAR(500) | 应用官网 | 否 | NULL |
| logo_url | VARCHAR(500) | 应用Logo | 否 | NULL |
| contact_name | VARCHAR(100) | 联系人姓名 | 否 | NULL |
| contact_email | VARCHAR(100) | 联系邮箱 | 否 | NULL |
| contact_phone | VARCHAR(20) | 联系电话 | 否 | NULL |
| ip_whitelist | TEXT | IP白名单（JSON数组） | 否 | NULL |
| rate_limit | INT | 速率限制（次/分钟） | 否 | 1000 |
| daily_limit | INT | 每日调用限制 | 否 | 100000 |
| total_calls | BIGINT | 累计调用次数 | 否 | 0 |
| last_call_at | TIMESTAMP | 最后调用时间 | 否 | NULL |
| approved_at | TIMESTAMP | 审核通过时间 | 否 | NULL |
| approved_by | INT | 审核人ID | 否 | NULL |
| reject_reason | TEXT | 拒绝原因 | 否 | NULL |
| created_at | TIMESTAMP | 创建时间 | 否 | CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 更新时间 | 否 | ON UPDATE |

### 索引
- PRIMARY KEY: `id`
- UNIQUE KEY: `app_id`
- INDEX: `idx_user_id`, `idx_merchant_id`, `idx_status`, `idx_app_type`, `idx_created_at`

### 状态流转
```
pending → approved → suspended → deleted
   ↓
rejected
```

---

## 2. api_key（API密钥表）

### 功能说明
存储应用的API密钥信息，支持生产环境和沙箱环境密钥。

### 字段说明

| 字段名 | 类型 | 说明 | 必填 | 默认值 |
|--------|------|------|------|--------|
| id | INT | 主键ID | 是 | 自增 |
| app_id | INT | 应用ID | 是 | - |
| key_name | VARCHAR(100) | 密钥名称 | 是 | - |
| access_key | VARCHAR(64) | 访问密钥（Access Key） | 是 | - |
| secret_key | VARCHAR(128) | 密钥（Secret Key，加密存储） | 是 | - |
| key_type | ENUM | 密钥类型：production/sandbox | 是 | 'production' |
| status | ENUM | 密钥状态：active/inactive/expired/revoked | 否 | 'active' |
| permissions | JSON | 权限列表（JSON数组） | 否 | NULL |
| ip_whitelist | TEXT | IP白名单（覆盖应用级别） | 否 | NULL |
| rate_limit | INT | 速率限制（覆盖应用级别） | 否 | NULL |
| daily_limit | INT | 每日调用限制（覆盖应用级别） | 否 | NULL |
| total_calls | BIGINT | 累计调用次数 | 否 | 0 |
| last_call_at | TIMESTAMP | 最后调用时间 | 否 | NULL |
| expires_at | TIMESTAMP | 过期时间 | 否 | NULL |
| last_rotated_at | TIMESTAMP | 最后轮换时间 | 否 | NULL |
| created_at | TIMESTAMP | 创建时间 | 否 | CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 更新时间 | 否 | ON UPDATE |

### 索引
- PRIMARY KEY: `id`
- UNIQUE KEY: `access_key`
- INDEX: `idx_app_id`, `idx_status`, `idx_key_type`, `idx_expires_at`

### 安全建议
1. `secret_key` 应使用加密算法存储（如 AES-256）
2. 定期轮换密钥（建议每 90 天）
3. 生产环境和沙箱环境使用不同的密钥
4. 设置合理的过期时间

---

## 3. api_permission（API权限表）

### 功能说明
定义系统中所有API的权限配置，用于权限控制和访问管理。

### 字段说明

| 字段名 | 类型 | 说明 | 必填 | 默认值 |
|--------|------|------|------|--------|
| id | INT | 主键ID | 是 | 自增 |
| permission_code | VARCHAR(100) | 权限代码 | 是 | - |
| permission_name | VARCHAR(100) | 权限名称 | 是 | - |
| permission_group | VARCHAR(100) | 权限分组 | 是 | - |
| api_path | VARCHAR(500) | API路径 | 是 | - |
| http_method | VARCHAR(20) | HTTP方法 | 是 | - |
| description | TEXT | 权限描述 | 否 | NULL |
| is_public | BOOLEAN | 是否公开接口（无需权限） | 否 | FALSE |
| rate_limit | INT | 默认速率限制 | 否 | 100 |
| required_level | INT | 所需权限等级（1-基础，2-高级，3-特殊） | 否 | 1 |
| status | ENUM | 权限状态：active/inactive/deprecated | 否 | 'active' |
| created_at | TIMESTAMP | 创建时间 | 否 | CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 更新时间 | 否 | ON UPDATE |

### 索引
- PRIMARY KEY: `id`
- UNIQUE KEY: `permission_code`
- INDEX: `idx_permission_group`, `idx_api_path`, `idx_status`, `idx_is_public`

### 权限分组
- `user`: 用户相关权限
- `pet`: 宠物相关权限
- `service`: 服务相关权限
- `appointment`: 预约相关权限
- `product`: 商品相关权限
- `order`: 订单相关权限
- `merchant`: 商家相关权限
- `review`: 评价相关权限

---

## 4. webhook_subscription（Webhook订阅表）

### 功能说明
存储应用的Webhook订阅配置，支持多种事件类型的订阅。

### 字段说明

| 字段名 | 类型 | 说明 | 必填 | 默认值 |
|--------|------|------|------|--------|
| id | INT | 主键ID | 是 | 自增 |
| subscription_id | VARCHAR(64) | 订阅ID | 是 | - |
| app_id | INT | 应用ID | 是 | - |
| event_type | VARCHAR(100) | 事件类型 | 是 | - |
| event_version | VARCHAR(20) | 事件版本 | 否 | 'v1' |
| callback_url | VARCHAR(500) | 回调地址 | 是 | - |
| secret_key | VARCHAR(128) | 签名密钥 | 否 | NULL |
| status | ENUM | 订阅状态：active/inactive/paused/deleted | 否 | 'active' |
| filter_rules | JSON | 过滤规则（JSON格式） | 否 | NULL |
| retry_policy | JSON | 重试策略（JSON格式） | 否 | NULL |
| max_retries | INT | 最大重试次数 | 否 | 3 |
| timeout_seconds | INT | 超时时间（秒） | 否 | 10 |
| total_events | BIGINT | 累计事件数 | 否 | 0 |
| success_events | BIGINT | 成功事件数 | 否 | 0 |
| failed_events | BIGINT | 失败事件数 | 否 | 0 |
| last_triggered_at | TIMESTAMP | 最后触发时间 | 否 | NULL |
| created_at | TIMESTAMP | 创建时间 | 否 | CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 更新时间 | 否 | ON UPDATE |

### 索引
- PRIMARY KEY: `id`
- UNIQUE KEY: `subscription_id`
- INDEX: `idx_app_id`, `idx_event_type`, `idx_status`, `idx_created_at`

### 支持的事件类型
- `user.created`: 用户创建
- `user.updated`: 用户更新
- `user.deleted`: 用户删除
- `pet.created`: 宠物创建
- `pet.updated`: 宠物更新
- `appointment.created`: 预约创建
- `appointment.confirmed`: 预约确认
- `appointment.completed`: 预约完成
- `appointment.cancelled`: 预约取消
- `order.created`: 订单创建
- `order.paid`: 订单支付
- `order.shipped`: 订单发货
- `order.completed`: 订单完成
- `order.cancelled`: 订单取消
- `review.created`: 评价创建

---

## 5. webhook_event（Webhook事件表）

### 功能说明
记录每次Webhook事件的触发和执行情况，支持重试机制。

### 字段说明

| 字段名 | 类型 | 说明 | 必填 | 默认值 |
|--------|------|------|------|--------|
| id | BIGINT | 主键ID | 是 | 自增 |
| event_id | VARCHAR(64) | 事件ID | 是 | - |
| subscription_id | INT | 订阅ID | 是 | - |
| event_type | VARCHAR(100) | 事件类型 | 是 | - |
| event_version | VARCHAR(20) | 事件版本 | 否 | 'v1' |
| event_data | JSON | 事件数据 | 是 | - |
| event_time | TIMESTAMP | 事件时间 | 否 | CURRENT_TIMESTAMP |
| status | ENUM | 事件状态：pending/processing/success/failed/retrying | 否 | 'pending' |
| retry_count | INT | 重试次数 | 否 | 0 |
| max_retries | INT | 最大重试次数 | 否 | 3 |
| next_retry_at | TIMESTAMP | 下次重试时间 | 否 | NULL |
| response_code | INT | HTTP响应码 | 否 | NULL |
| response_body | TEXT | 响应内容 | 否 | NULL |
| error_message | TEXT | 错误信息 | 否 | NULL |
| processing_time | INT | 处理耗时（毫秒） | 否 | NULL |
| created_at | TIMESTAMP | 创建时间 | 否 | CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 更新时间 | 否 | ON UPDATE |

### 索引
- PRIMARY KEY: `id`
- UNIQUE KEY: `event_id`
- INDEX: `idx_subscription_id`, `idx_event_type`, `idx_status`, `idx_event_time`, `idx_next_retry_at`

### 状态流转
```
pending → processing → success
              ↓
            failed → retrying → processing
```

---

## 6. webhook_log（Webhook日志表）

### 功能说明
记录Webhook事件的每次请求和响应详情，用于调试和审计。

### 字段说明

| 字段名 | 类型 | 说明 | 必填 | 默认值 |
|--------|------|------|------|--------|
| id | BIGINT | 主键ID | 是 | 自增 |
| event_id | INT | 事件ID | 是 | - |
| subscription_id | INT | 订阅ID | 是 | - |
| attempt_number | INT | 尝试次数 | 是 | - |
| request_url | VARCHAR(500) | 请求URL | 是 | - |
| request_method | VARCHAR(20) | 请求方法 | 否 | 'POST' |
| request_headers | JSON | 请求头 | 否 | NULL |
| request_body | JSON | 请求体 | 否 | NULL |
| response_code | INT | 响应状态码 | 否 | NULL |
| response_headers | JSON | 响应头 | 否 | NULL |
| response_body | TEXT | 响应体 | 否 | NULL |
| duration | INT | 请求耗时（毫秒） | 否 | NULL |
| status | ENUM | 请求状态：success/failed/timeout | 否 | NULL |
| error_message | TEXT | 错误信息 | 否 | NULL |
| ip_address | VARCHAR(50) | 目标IP | 否 | NULL |
| created_at | TIMESTAMP | 创建时间 | 否 | CURRENT_TIMESTAMP |

### 索引
- PRIMARY KEY: `id`
- INDEX: `idx_event_id`, `idx_subscription_id`, `idx_status`, `idx_created_at`

---

## 7. sdk_version（SDK版本表）

### 功能说明
管理不同编程语言的SDK版本信息，支持版本控制和生命周期管理。

### 字段说明

| 字段名 | 类型 | 说明 | 必填 | 默认值 |
|--------|------|------|------|--------|
| id | INT | 主键ID | 是 | 自增 |
| sdk_name | VARCHAR(100) | SDK名称 | 是 | - |
| sdk_language | VARCHAR(50) | 编程语言 | 是 | - |
| version_number | VARCHAR(20) | 版本号 | 是 | - |
| version_code | INT | 版本代码 | 是 | - |
| download_url | VARCHAR(500) | 下载地址 | 否 | NULL |
| documentation_url | VARCHAR(500) | 文档地址 | 否 | NULL |
| changelog | TEXT | 更新日志 | 否 | NULL |
| release_notes | TEXT | 发布说明 | 否 | NULL |
| min_api_version | VARCHAR(20) | 最低API版本 | 否 | NULL |
| max_api_version | VARCHAR(20) | 最高API版本 | 否 | NULL |
| is_latest | BOOLEAN | 是否最新版本 | 否 | FALSE |
| is_lts | BOOLEAN | 是否长期支持版本 | 否 | FALSE |
| is_deprecated | BOOLEAN | 是否已废弃 | 否 | FALSE |
| deprecation_date | TIMESTAMP | 废弃日期 | 否 | NULL |
| end_of_life_date | TIMESTAMP | 停止支持日期 | 否 | NULL |
| download_count | INT | 下载次数 | 否 | 0 |
| status | ENUM | 版本状态：draft/released/deprecated/withdrawn | 否 | 'draft' |
| created_at | TIMESTAMP | 创建时间 | 否 | CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 更新时间 | 否 | ON UPDATE |

### 索引
- PRIMARY KEY: `id`
- UNIQUE KEY: `uk_sdk_version` (`sdk_name`, `version_number`)
- INDEX: `idx_sdk_name`, `idx_sdk_language`, `idx_version_number`, `idx_is_latest`, `idx_status`

### 支持的编程语言
- Java
- Python
- JavaScript
- PHP
- Go
- C#
- Ruby

---

## 表关系说明

### 1. 应用与密钥关系
- 一个应用（`api_application`）可以有多个密钥（`api_key`）
- 密钥分为生产环境和沙箱环境
- 密钥可以覆盖应用的速率限制配置

### 2. 应用与Webhook关系
- 一个应用可以有多个Webhook订阅（`webhook_subscription`）
- 每个订阅对应一个事件类型
- 一个订阅可以触发多个事件（`webhook_event`）
- 每个事件可以有多次请求日志（`webhook_log`）

### 3. 权限控制
- 权限（`api_permission`）独立于应用存在
- 密钥通过 `permissions` 字段关联权限
- 支持权限等级和速率限制

---

## 数据安全建议

### 1. 密钥安全
- `secret_key` 字段必须加密存储
- 定期轮换密钥（建议每 90 天）
- 使用 HTTPS 传输
- 设置合理的过期时间

### 2. 访问控制
- 实施 IP 白名单机制
- 设置合理的速率限制
- 监控异常调用行为
- 记录详细的访问日志

### 3. 数据保护
- 敏感数据脱敏处理
- 定期备份关键数据
- 实施数据保留策略
- 遵守数据保护法规

---

## 性能优化建议

### 1. 索引优化
- 所有查询字段已添加索引
- 外键字段已添加索引
- 时间字段已添加索引

### 2. 分区策略
- `webhook_event` 表建议按时间分区
- `webhook_log` 表建议按时间分区
- 定期归档历史数据

### 3. 缓存策略
- 权限配置建议缓存
- 应用信息建议缓存
- 密钥信息建议缓存

---

## 迁移脚本位置

迁移脚本路径：`e:\g\petshop\migrations\V20260427__create_open_api_platform_tables.sql`

---

## 版本历史

| 版本 | 日期 | 说明 |
|------|------|------|
| 1.0.0 | 2026-04-27 | 初始版本，创建 7 张核心表 |
