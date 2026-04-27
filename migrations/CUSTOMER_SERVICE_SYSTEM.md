# 客服与工单系统数据库表结构说明

## 概述

本文档详细说明客服与工单系统的数据库表结构设计，包括客服会话管理、投诉处理、智能客服等功能模块。

## 数据库表列表

| 序号 | 表名 | 说明 | 记录数预估 |
|------|------|------|-----------|
| 1 | customer_service_agent | 客服坐席表 | 100-500 |
| 2 | customer_service_session | 客服会话表 | 10万+/年 |
| 3 | customer_service_message | 客服消息表 | 100万+/年 |
| 4 | complaint | 投诉表 | 1万+/年 |
| 5 | complaint_escalation | 投诉升级表 | 5000+/年 |
| 6 | complaint_handle_log | 投诉处理记录表 | 5万+/年 |
| 7 | chatbot_knowledge | 智能客服知识表 | 1000-5000 |
| 8 | chatbot_conversation | 智能客服对话记录表 | 100万+/年 |
| 9 | customer_service_statistics | 客服工作统计表 | 10万+/年 |
| 10 | customer_service_quick_reply | 客服快捷回复表 | 500-2000 |

---

## 1. customer_service_agent（客服坐席表）

### 表说明
存储客服坐席的基本信息、状态和工作统计数据。

### 字段说明

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|---------|--------|------|
| id | INT UNSIGNED | 是 | AUTO_INCREMENT | 主键 ID |
| user_id | INT UNSIGNED | 否 | NULL | 关联用户 ID |
| agent_no | VARCHAR(50) | 是 | - | 工号（唯一） |
| name | VARCHAR(100) | 是 | - | 姓名 |
| avatar | VARCHAR(255) | 否 | NULL | 头像 URL |
| phone | VARCHAR(20) | 否 | NULL | 联系电话 |
| email | VARCHAR(100) | 否 | NULL | 邮箱 |
| department | VARCHAR(100) | 否 | NULL | 所属部门 |
| status | VARCHAR(20) | 是 | 'offline' | 状态：online/offline/busy/away |
| max_sessions | INT | 是 | 5 | 最大同时会话数 |
| current_sessions | INT | 是 | 0 | 当前会话数 |
| service_types | VARCHAR(255) | 否 | NULL | 服务类型（JSON） |
| skills | VARCHAR(255) | 否 | NULL | 技能标签（JSON） |
| rating | DECIMAL(3,2) | 否 | 5.00 | 平均评分 |
| total_sessions | INT | 是 | 0 | 总会话数 |
| total_messages | INT | 是 | 0 | 总消息数 |
| avg_response_time | INT | 否 | 0 | 平均响应时间(秒) |
| last_online_time | DATETIME | 否 | NULL | 最后在线时间 |
| created_at | DATETIME | 是 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | DATETIME | 是 | CURRENT_TIMESTAMP | 更新时间 |

### 索引说明

| 索引名 | 索引类型 | 字段 | 说明 |
|--------|---------|------|------|
| uk_agent_no | UNIQUE | agent_no | 工号唯一索引 |
| idx_agent_user_id | INDEX | user_id | 用户 ID 索引 |
| idx_agent_status | INDEX | status | 状态索引 |
| idx_agent_department | INDEX | department | 部门索引 |
| idx_agent_rating | INDEX | rating | 评分索引 |

### 业务规则

1. 客服坐席必须关联系统用户账号
2. 工号全局唯一，不可重复
3. 当前会话数不能超过最大会话数
4. 状态变更时更新 last_online_time

---

## 2. customer_service_session（客服会话表）

### 表说明
存储客服会话的完整信息，包括会话状态、参与者和统计数据。

### 字段说明

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|---------|--------|------|
| id | INT UNSIGNED | 是 | AUTO_INCREMENT | 主键 ID |
| session_no | VARCHAR(50) | 是 | - | 会话编号（唯一） |
| user_id | INT UNSIGNED | 否 | NULL | 用户 ID |
| merchant_id | INT UNSIGNED | 否 | NULL | 商家 ID |
| agent_id | INT UNSIGNED | 否 | NULL | 客服坐席 ID |
| session_type | VARCHAR(20) | 是 | - | 会话类型：user/merchant/platform |
| status | VARCHAR(20) | 是 | 'waiting' | 状态：waiting/in_progress/closed |
| source | VARCHAR(20) | 是 | 'web' | 来源：web/app/wechat/miniprogram |
| queue_position | INT | 否 | 0 | 排队位置 |
| priority | VARCHAR(20) | 是 | 'normal' | 优先级：low/normal/high/urgent |
| category | VARCHAR(50) | 否 | NULL | 会话分类 |
| subject | VARCHAR(255) | 否 | NULL | 会话主题 |
| rating | INT | 否 | NULL | 用户评分（1-5） |
| feedback | TEXT | 否 | NULL | 用户反馈 |
| tags | VARCHAR(255) | 否 | NULL | 标签（JSON） |
| started_at | DATETIME | 否 | NULL | 开始时间 |
| ended_at | DATETIME | 否 | NULL | 结束时间 |
| first_response_time | INT | 否 | NULL | 首次响应时间(秒) |
| avg_response_time | INT | 否 | NULL | 平均响应时间(秒) |
| total_messages | INT | 是 | 0 | 消息总数 |
| created_at | DATETIME | 是 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | DATETIME | 是 | CURRENT_TIMESTAMP | 更新时间 |

### 索引说明

| 索引名 | 索引类型 | 字段 | 说明 |
|--------|---------|------|------|
| uk_session_no | UNIQUE | session_no | 会话编号唯一索引 |
| idx_session_user_id | INDEX | user_id | 用户 ID 索引 |
| idx_session_merchant_id | INDEX | merchant_id | 商家 ID 索引 |
| idx_session_agent_id | INDEX | agent_id | 客服坐席 ID 索引 |
| idx_session_status | INDEX | status | 状态索引 |
| idx_session_type | INDEX | session_type | 类型索引 |
| idx_session_category | INDEX | category | 分类索引 |
| idx_session_priority | INDEX | priority | 优先级索引 |
| idx_session_created_at | INDEX | created_at | 创建时间索引 |
| idx_session_started_at | INDEX | started_at | 开始时间索引 |

### 业务规则

1. 会话编号全局唯一，格式建议：CS + 时间戳 + 随机数
2. waiting 状态的会话进入排队队列
3. 会话分配客服后状态变为 in_progress
4. 会话结束后状态变为 closed，记录 ended_at
5. 用户或商家至少有一个不为空

---

## 3. customer_service_message（客服消息表）

### 表说明
存储客服会话中的所有消息记录，支持多种消息类型。

### 字段说明

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|---------|--------|------|
| id | INT UNSIGNED | 是 | AUTO_INCREMENT | 主键 ID |
| session_id | INT UNSIGNED | 是 | - | 会话 ID |
| message_no | VARCHAR(50) | 是 | - | 消息编号（唯一） |
| sender_type | VARCHAR(20) | 是 | - | 发送者类型：user/agent/bot/system |
| sender_id | INT UNSIGNED | 否 | NULL | 发送者 ID |
| sender_name | VARCHAR(100) | 否 | NULL | 发送者名称 |
| sender_avatar | VARCHAR(255) | 否 | NULL | 发送者头像 |
| message_type | VARCHAR(20) | 是 | 'text' | 消息类型 |
| content | TEXT | 否 | NULL | 消息内容 |
| attachment_url | VARCHAR(255) | 否 | NULL | 附件 URL |
| attachment_name | VARCHAR(255) | 否 | NULL | 附件名称 |
| attachment_size | INT | 否 | NULL | 附件大小(字节) |
| extra_data | TEXT | 否 | NULL | 额外数据（JSON） |
| is_read | TINYINT(1) | 是 | 0 | 是否已读 |
| read_at | DATETIME | 否 | NULL | 阅读时间 |
| is_recalled | TINYINT(1) | 是 | 0 | 是否撤回 |
| recalled_at | DATETIME | 否 | NULL | 撤回时间 |
| created_at | DATETIME | 是 | CURRENT_TIMESTAMP | 创建时间 |

### 消息类型说明

| 类型 | 说明 | content 字段 | attachment_url 字段 |
|------|------|-------------|-------------------|
| text | 文本消息 | 文本内容 | NULL |
| image | 图片消息 | 图片描述 | 图片 URL |
| file | 文件消息 | 文件描述 | 文件 URL |
| audio | 语音消息 | 语音描述 | 语音 URL |
| video | 视频消息 | 视频描述 | 视频 URL |
| location | 位置消息 | 位置信息（JSON） | NULL |
| card | 卡片消息 | 卡片数据（JSON） | NULL |

### 索引说明

| 索引名 | 索引类型 | 字段 | 说明 |
|--------|---------|------|------|
| uk_message_no | UNIQUE | message_no | 消息编号唯一索引 |
| idx_message_session_id | INDEX | session_id | 会话 ID 索引 |
| idx_message_sender_type | INDEX | sender_type | 发送者类型索引 |
| idx_message_sender_id | INDEX | sender_id | 发送者 ID 索引 |
| idx_message_type | INDEX | message_type | 消息类型索引 |
| idx_message_is_read | INDEX | is_read | 已读状态索引 |
| idx_message_created_at | INDEX | created_at | 创建时间索引 |

### 业务规则

1. 消息编号全局唯一
2. 消息创建后不可删除，只能撤回
3. 撤回消息后 is_recalled = 1，记录撤回时间
4. 消息已读后更新 is_read 和 read_at

---

## 4. complaint（投诉表）

### 表说明
存储用户投诉信息，支持投诉升级和多级处理。

### 字段说明

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|---------|--------|------|
| id | INT UNSIGNED | 是 | AUTO_INCREMENT | 主键 ID |
| complaint_no | VARCHAR(50) | 是 | - | 投诉编号（唯一） |
| user_id | INT UNSIGNED | 是 | - | 投诉用户 ID |
| merchant_id | INT UNSIGNED | 否 | NULL | 被投诉商家 ID |
| order_id | INT UNSIGNED | 否 | NULL | 关联商品订单 ID |
| appointment_id | INT UNSIGNED | 否 | NULL | 关联预约 ID |
| complaint_type | VARCHAR(50) | 是 | - | 投诉类型 |
| title | VARCHAR(255) | 是 | - | 投诉标题 |
| content | TEXT | 是 | - | 投诉内容 |
| evidence_urls | TEXT | 否 | NULL | 证据图片 URLs（JSON） |
| status | VARCHAR(20) | 是 | 'pending' | 状态 |
| priority | VARCHAR(20) | 是 | 'normal' | 优先级 |
| level | INT | 是 | 1 | 投诉级别 |
| handler_id | INT UNSIGNED | 否 | NULL | 处理人 ID |
| handler_type | VARCHAR(20) | 否 | NULL | 处理人类型 |
| handle_result | TEXT | 否 | NULL | 处理结果 |
| handle_time | DATETIME | 否 | NULL | 处理时间 |
| resolution_type | VARCHAR(50) | 否 | NULL | 解决方式 |
| compensation_amount | DECIMAL(10,2) | 否 | NULL | 赔偿金额 |
| satisfaction | INT | 否 | NULL | 满意度评分（1-5） |
| user_feedback | TEXT | 否 | NULL | 用户反馈 |
| is_anonymous | TINYINT(1) | 是 | 0 | 是否匿名 |
| is_escalated | TINYINT(1) | 是 | 0 | 是否已升级 |
| escalate_count | INT | 是 | 0 | 升级次数 |
| deadline | DATETIME | 否 | NULL | 处理截止时间 |
| created_at | DATETIME | 是 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | DATETIME | 是 | CURRENT_TIMESTAMP | 更新时间 |

### 投诉类型说明

| 类型 | 说明 |
|------|------|
| service | 服务质量投诉 |
| product | 商品质量投诉 |
| price | 价格问题投诉 |
| attitude | 服务态度投诉 |
| other | 其他投诉 |

### 投诉状态流转

```
pending（待处理）→ processing（处理中）→ resolved（已解决）→ closed（已关闭）
                                        ↓
                                    rejected（已拒绝）
```

### 投诉级别说明

| 级别 | 说明 | 处理人 |
|------|------|--------|
| 1 | 普通投诉 | 一线客服 |
| 2 | 中级投诉 | 客服主管 |
| 3 | 高级投诉 | 平台管理员 |

### 索引说明

| 索引名 | 索引类型 | 字段 | 说明 |
|--------|---------|------|------|
| uk_complaint_no | UNIQUE | complaint_no | 投诉编号唯一索引 |
| idx_complaint_user_id | INDEX | user_id | 用户 ID 索引 |
| idx_complaint_merchant_id | INDEX | merchant_id | 商家 ID 索引 |
| idx_complaint_order_id | INDEX | order_id | 订单 ID 索引 |
| idx_complaint_appointment_id | INDEX | appointment_id | 预约 ID 索引 |
| idx_complaint_type | INDEX | complaint_type | 投诉类型索引 |
| idx_complaint_status | INDEX | status | 状态索引 |
| idx_complaint_priority | INDEX | priority | 优先级索引 |
| idx_complaint_level | INDEX | level | 级别索引 |
| idx_complaint_handler_id | INDEX | handler_id | 处理人 ID 索引 |
| idx_complaint_created_at | INDEX | created_at | 创建时间索引 |
| idx_complaint_deadline | INDEX | deadline | 截止时间索引 |

---

## 5. complaint_escalation（投诉升级表）

### 表说明
记录投诉升级的完整历史，支持多级升级。

### 字段说明

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|---------|--------|------|
| id | INT UNSIGNED | 是 | AUTO_INCREMENT | 主键 ID |
| complaint_id | INT UNSIGNED | 是 | - | 投诉 ID |
| from_level | INT | 是 | - | 原级别 |
| to_level | INT | 是 | - | 升级后级别 |
| from_handler_id | INT UNSIGNED | 否 | NULL | 原处理人 ID |
| to_handler_id | INT UNSIGNED | 否 | NULL | 新处理人 ID |
| reason | TEXT | 是 | - | 升级原因 |
| description | TEXT | 否 | NULL | 详细说明 |
| operator_id | INT UNSIGNED | 否 | NULL | 操作人 ID |
| operator_type | VARCHAR(20) | 否 | NULL | 操作人类型 |
| created_at | DATETIME | 是 | CURRENT_TIMESTAMP | 创建时间 |

### 业务规则

1. 每次升级记录一条数据
2. 升级后投诉的 level 字段同步更新
3. 升级后投诉的 escalate_count 加 1
4. 升级后投诉的 is_escalated 设为 1

---

## 6. complaint_handle_log（投诉处理记录表）

### 表说明
记录投诉处理的完整流程，用于追溯和审计。

### 字段说明

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|---------|--------|------|
| id | INT UNSIGNED | 是 | AUTO_INCREMENT | 主键 ID |
| complaint_id | INT UNSIGNED | 是 | - | 投诉 ID |
| action | VARCHAR(50) | 是 | - | 操作类型 |
| from_status | VARCHAR(20) | 否 | NULL | 原状态 |
| to_status | VARCHAR(20) | 否 | NULL | 新状态 |
| handler_id | INT UNSIGNED | 否 | NULL | 处理人 ID |
| handler_type | VARCHAR(20) | 否 | NULL | 处理人类型 |
| content | TEXT | 否 | NULL | 操作内容 |
| attachments | TEXT | 否 | NULL | 附件 URLs（JSON） |
| created_at | DATETIME | 是 | CURRENT_TIMESTAMP | 创建时间 |

### 操作类型说明

| 操作类型 | 说明 |
|---------|------|
| create | 创建投诉 |
| assign | 分配处理人 |
| process | 处理中 |
| resolve | 已解决 |
| close | 已关闭 |
| reject | 已拒绝 |
| escalate | 已升级 |

---

## 7. chatbot_knowledge（智能客服知识表）

### 表说明
存储智能客服知识库，支持全文检索和智能匹配。

### 字段说明

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|---------|--------|------|
| id | INT UNSIGNED | 是 | AUTO_INCREMENT | 主键 ID |
| category | VARCHAR(50) | 是 | - | 知识分类 |
| question | VARCHAR(500) | 是 | - | 问题 |
| answer | TEXT | 是 | - | 答案 |
| keywords | VARCHAR(255) | 否 | NULL | 关键词（JSON） |
| similar_questions | TEXT | 否 | NULL | 相似问题（JSON） |
| answer_type | VARCHAR(20) | 是 | 'text' | 答案类型 |
| rich_content | TEXT | 否 | NULL | 富文本内容（JSON） |
| hit_count | INT | 是 | 0 | 命中次数 |
| useful_count | INT | 是 | 0 | 有用次数 |
| useless_count | INT | 是 | 0 | 无用次数 |
| accuracy_rate | DECIMAL(5,2) | 否 | 0.00 | 准确率 |
| status | VARCHAR(20) | 是 | 'enabled' | 状态 |
| sort | INT | 是 | 0 | 排序值 |
| created_by | INT UNSIGNED | 否 | NULL | 创建人 ID |
| updated_by | INT UNSIGNED | 否 | NULL | 更新人 ID |
| created_at | DATETIME | 是 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | DATETIME | 是 | CURRENT_TIMESTAMP | 更新时间 |

### 知识分类说明

| 分类 | 说明 |
|------|------|
| service | 服务相关 |
| product | 商品相关 |
| order | 订单相关 |
| payment | 支付相关 |
| refund | 退款相关 |
| other | 其他 |

### 索引说明

| 索引名 | 索引类型 | 字段 | 说明 |
|--------|---------|------|------|
| idx_knowledge_category | INDEX | category | 分类索引 |
| idx_knowledge_status | INDEX | status | 状态索引 |
| idx_knowledge_hit_count | INDEX | hit_count | 命中次数索引 |
| idx_knowledge_sort | INDEX | sort | 排序索引 |
| idx_knowledge_created_at | INDEX | created_at | 创建时间索引 |
| ft_question_answer | FULLTEXT | question, answer | 全文索引 |

---

## 8. chatbot_conversation（智能客服对话记录表）

### 表说明
记录用户与智能客服的对话历史，用于分析和优化。

### 字段说明

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|---------|--------|------|
| id | INT UNSIGNED | 是 | AUTO_INCREMENT | 主键 ID |
| user_id | INT UNSIGNED | 否 | NULL | 用户 ID |
| merchant_id | INT UNSIGNED | 否 | NULL | 商家 ID |
| session_id | VARCHAR(50) | 否 | NULL | 会话 ID |
| user_message | TEXT | 是 | - | 用户消息 |
| bot_message | TEXT | 否 | NULL | 机器人回复 |
| matched_knowledge_id | INT UNSIGNED | 否 | NULL | 匹配的知识 ID |
| confidence | DECIMAL(5,2) | 否 | NULL | 置信度 |
| is_helpful | TINYINT(1) | 否 | NULL | 是否有帮助 |
| is_transferred | TINYINT(1) | 是 | 0 | 是否转人工 |
| transfer_reason | VARCHAR(255) | 否 | NULL | 转人工原因 |
| created_at | DATETIME | 是 | CURRENT_TIMESTAMP | 创建时间 |

---

## 9. customer_service_statistics（客服工作统计表）

### 表说明
统计客服坐席的日常工作数据，用于绩效考核。

### 字段说明

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|---------|--------|------|
| id | INT UNSIGNED | 是 | AUTO_INCREMENT | 主键 ID |
| agent_id | INT UNSIGNED | 是 | - | 客服坐席 ID |
| stat_date | DATE | 是 | - | 统计日期 |
| total_sessions | INT | 是 | 0 | 总会话数 |
| total_messages | INT | 是 | 0 | 总消息数 |
| avg_response_time | INT | 否 | 0 | 平均响应时间(秒) |
| avg_session_duration | INT | 否 | 0 | 平均会话时长(秒) |
| satisfaction_rate | DECIMAL(5,2) | 否 | 0.00 | 满意度 |
| avg_rating | DECIMAL(3,2) | 否 | 0.00 | 平均评分 |
| complaint_count | INT | 是 | 0 | 投诉数 |
| transfer_count | INT | 是 | 0 | 转接数 |
| online_duration | INT | 否 | 0 | 在线时长(秒) |
| created_at | DATETIME | 是 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | DATETIME | 是 | CURRENT_TIMESTAMP | 更新时间 |

### 业务规则

1. 每个客服每天一条统计数据
2. 统计数据每天凌晨自动生成
3. agent_id + stat_date 组合唯一

---

## 10. customer_service_quick_reply（客服快捷回复表）

### 表说明
存储客服快捷回复模板，提高客服工作效率。

### 字段说明

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|---------|--------|------|
| id | INT UNSIGNED | 是 | AUTO_INCREMENT | 主键 ID |
| agent_id | INT UNSIGNED | 否 | NULL | 客服坐席 ID（NULL 表示公共） |
| category | VARCHAR(50) | 否 | NULL | 分类 |
| title | VARCHAR(100) | 是 | - | 标题 |
| content | TEXT | 是 | - | 内容 |
| use_count | INT | 是 | 0 | 使用次数 |
| sort | INT | 是 | 0 | 排序值 |
| status | VARCHAR(20) | 是 | 'enabled' | 状态 |
| created_at | DATETIME | 是 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | DATETIME | 是 | CURRENT_TIMESTAMP | 更新时间 |

### 业务规则

1. agent_id 为 NULL 表示公共快捷回复，所有客服可用
2. agent_id 不为 NULL 表示个人快捷回复，仅该客服可用
3. 使用快捷回复后 use_count 加 1

---

## 数据库关系图

```
┌─────────────────────┐
│  customer_service   │
│       _agent        │
└──────────┬──────────┘
           │
           │ 1:N
           │
┌──────────▼──────────┐      ┌─────────────────────┐
│  customer_service   │──────│ customer_service    │
│      _session       │ 1:N  │     _message        │
└──────────┬──────────┘      └─────────────────────┘
           │
           │
           │
┌──────────▼──────────┐
│     complaint       │
└──────────┬──────────┘
           │
           ├─────────────────┐
           │ 1:N             │ 1:N
           │                 │
┌──────────▼──────────┐ ┌────▼──────────────────┐
│ complaint_          │ │ complaint_handle      │
│    escalation       │ │     _log              │
└─────────────────────┘ └───────────────────────┘

┌─────────────────────┐      ┌─────────────────────┐
│  chatbot_knowledge  │──────│ chatbot_            │
│                     │ 1:N  │    conversation     │
└─────────────────────┘      └─────────────────────┘

┌─────────────────────┐      ┌─────────────────────┐
│ customer_service    │      │ customer_service    │
│    _statistics      │      │   _quick_reply      │
└─────────────────────┘      └─────────────────────┘
```

---

## 性能优化建议

### 1. 分区策略

对于数据量大的表，建议按时间进行分区：

```sql
-- customer_service_message 表按月分区
ALTER TABLE customer_service_message 
PARTITION BY RANGE (YEAR(created_at) * 100 + MONTH(created_at)) (
    PARTITION p202601 VALUES LESS THAN (202602),
    PARTITION p202602 VALUES LESS THAN (202603),
    ...
);

-- chatbot_conversation 表按月分区
ALTER TABLE chatbot_conversation 
PARTITION BY RANGE (YEAR(created_at) * 100 + MONTH(created_at)) (
    PARTITION p202601 VALUES LESS THAN (202602),
    PARTITION p202602 VALUES LESS THAN (202603),
    ...
);
```

### 2. 归档策略

对于历史数据，建议定期归档：

- customer_service_message：超过 6 个月的消息归档
- chatbot_conversation：超过 3 个月的对话记录归档
- customer_service_session：超过 1 年的会话记录归档

### 3. 缓存策略

建议对以下数据进行缓存：

- chatbot_knowledge：知识库数据缓存 1 小时
- customer_service_agent：客服坐席信息缓存 10 分钟
- customer_service_quick_reply：快捷回复缓存 30 分钟

### 4. 索引优化

- 定期分析慢查询日志，优化索引
- 对于组合查询，考虑创建组合索引
- 定期执行 ANALYZE TABLE 更新统计信息

---

## 安全建议

### 1. 数据加密

- 敏感字段（如投诉内容）建议加密存储
- 附件 URL 使用 HTTPS 协议

### 2. 权限控制

- 客服只能查看自己处理的会话和投诉
- 用户只能查看自己的投诉和会话记录
- 商家只能查看与自己相关的投诉

### 3. 数据脱敏

- 导出数据时对敏感信息进行脱敏
- 日志记录时过滤敏感信息

---

## 迁移执行

### 执行命令

```powershell
# 登录 MySQL
mysql -u root -p

# 执行迁移脚本
source e:\g\petshop\migrations\V20260427__create_customer_service_system.sql
```

### 验证迁移

```sql
-- 检查表是否创建成功
SHOW TABLES LIKE 'customer_service_%';
SHOW TABLES LIKE 'complaint%';
SHOW TABLES LIKE 'chatbot_%';

-- 检查表结构
DESC customer_service_agent;
DESC customer_service_session;
DESC customer_service_message;
DESC complaint;
DESC chatbot_knowledge;

-- 检查初始数据
SELECT * FROM customer_service_agent;
SELECT * FROM chatbot_knowledge LIMIT 5;
```

---

## 维护建议

### 1. 定期清理

```sql
-- 清理 6 个月前的消息记录
DELETE FROM customer_service_message 
WHERE created_at < DATE_SUB(NOW(), INTERVAL 6 MONTH);

-- 清理 1 年前的会话记录
DELETE FROM customer_service_session 
WHERE created_at < DATE_SUB(NOW(), INTERVAL 1 YEAR) 
AND status = 'closed';
```

### 2. 统计数据更新

```sql
-- 更新客服坐席统计数据
UPDATE customer_service_agent a
SET total_sessions = (
    SELECT COUNT(*) FROM customer_service_session 
    WHERE agent_id = a.id
),
total_messages = (
    SELECT COUNT(*) FROM customer_service_message m
    JOIN customer_service_session s ON m.session_id = s.id
    WHERE s.agent_id = a.id
);
```

### 3. 知识库优化

```sql
-- 更新知识库准确率
UPDATE chatbot_knowledge k
SET accuracy_rate = (
    CASE 
        WHEN (useful_count + useless_count) > 0 
        THEN useful_count / (useful_count + useless_count) * 100
        ELSE 0 
    END
);
```

---

## 总结

本数据库设计完整覆盖了客服与工单系统的核心功能，包括：

1. **客服会话管理**：支持多渠道接入、智能分配、排队机制
2. **投诉处理**：支持多级升级、完整处理流程追溯
3. **智能客服**：支持知识库管理、智能匹配、转人工机制
4. **统计分析**：支持客服绩效考核、数据报表

设计遵循了项目规范，具有良好的扩展性和性能优化空间。
