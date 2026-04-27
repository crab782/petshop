# 配置中心模块数据库设计

## 概述

配置中心模块提供了系统配置的集中管理功能，包括配置项管理、变更历史追踪和审核流程。该模块支持多种配置类型、分组管理、版本控制和审核机制。

## 数据库表结构

### 1. config_item（配置项表）

用于存储系统配置项信息。

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 主键 ID | PRIMARY KEY, AUTO_INCREMENT |
| config_key | VARCHAR(100) | 配置键（唯一标识） | UNIQUE, NOT NULL |
| config_value | TEXT | 配置值 | NOT NULL |
| config_type | ENUM | 配置类型：string/number/boolean/json/text | NOT NULL, DEFAULT 'string' |
| config_group | ENUM | 配置分组：basic/payment/notification/security/business/other | NOT NULL, DEFAULT 'other' |
| config_name | VARCHAR(100) | 配置名称 | NOT NULL |
| config_description | VARCHAR(500) | 配置描述 | - |
| default_value | TEXT | 默认值 | - |
| validation_rule | VARCHAR(500) | 验证规则（正则表达式或 JSON Schema） | - |
| is_public | TINYINT(1) | 是否公开 (0/1) | NOT NULL, DEFAULT 0 |
| is_editable | TINYINT(1) | 是否可编辑 (0/1) | NOT NULL, DEFAULT 1 |
| is_system | TINYINT(1) | 是否系统配置 (0/1) | NOT NULL, DEFAULT 0 |
| sort_order | INT | 排序 | NOT NULL, DEFAULT 0 |
| status | ENUM | 状态：active/inactive | NOT NULL, DEFAULT 'active' |
| created_by | INT | 创建人 ID | - |
| updated_by | INT | 更新人 ID | - |
| created_at | TIMESTAMP | 创建时间 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 更新时间 | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE |

**索引：**
- `uk_config_key`：配置键唯一索引
- `idx_config_group`：配置分组索引
- `idx_config_type`：配置类型索引
- `idx_status`：状态索引
- `idx_is_public`：是否公开索引
- `idx_created_by`：创建人索引
- `idx_updated_by`：更新人索引

---

### 2. config_history（配置历史表）

用于记录配置项的所有变更历史，支持版本控制和回滚。

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | BIGINT | 主键 ID | PRIMARY KEY, AUTO_INCREMENT |
| config_id | INT | 配置项 ID | FOREIGN KEY, NOT NULL |
| config_key | VARCHAR(100) | 配置键（冗余字段） | NOT NULL |
| old_value | TEXT | 旧值 | - |
| new_value | TEXT | 新值 | NOT NULL |
| change_type | ENUM | 变更类型：create/update/delete/rollback | NOT NULL |
| change_reason | VARCHAR(500) | 变更原因 | - |
| change_source | ENUM | 变更来源：manual/import/api/system | NOT NULL, DEFAULT 'manual' |
| version | INT | 版本号 | NOT NULL, DEFAULT 1 |
| changed_by | INT | 变更人 ID | NOT NULL |
| changed_by_name | VARCHAR(100) | 变更人姓名（冗余字段） | - |
| changed_at | TIMESTAMP | 变更时间 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| ip_address | VARCHAR(50) | 操作 IP | - |
| user_agent | TEXT | 浏览器信息 | - |
| rollback_from_id | BIGINT | 回滚来源历史记录 ID | - |
| created_at | TIMESTAMP | 创建时间 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

**索引：**
- `idx_config_id`：配置项 ID 索引
- `idx_config_key`：配置键索引
- `idx_change_type`：变更类型索引
- `idx_changed_by`：变更人索引
- `idx_changed_at`：变更时间索引
- `idx_version`：版本号索引
- `idx_rollback_from_id`：回滚来源索引

**外键约束：**
- `fk_history_config`：关联 config_item 表，级联删除

---

### 3. config_audit（配置审核表）

用于配置变更的审核流程管理。

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | BIGINT | 主键 ID | PRIMARY KEY, AUTO_INCREMENT |
| config_id | INT | 配置项 ID | FOREIGN KEY, NOT NULL |
| config_key | VARCHAR(100) | 配置键（冗余字段） | NOT NULL |
| audit_type | ENUM | 审核类型：create/update/delete | NOT NULL |
| old_value | TEXT | 旧值 | - |
| new_value | TEXT | 新值 | NOT NULL |
| audit_reason | VARCHAR(500) | 审核原因 | - |
| audit_status | ENUM | 审核状态：pending/approved/rejected/cancelled | NOT NULL, DEFAULT 'pending' |
| applicant_id | INT | 申请人 ID | NOT NULL |
| applicant_name | VARCHAR(100) | 申请人姓名（冗余字段） | - |
| applied_at | TIMESTAMP | 申请时间 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| auditor_id | INT | 审核人 ID | - |
| auditor_name | VARCHAR(100) | 审核人姓名（冗余字段） | - |
| audited_at | TIMESTAMP | 审核时间 | - |
| audit_comment | TEXT | 审核意见 | - |
| reject_reason | VARCHAR(500) | 拒绝原因 | - |
| priority | ENUM | 优先级：low/medium/high/urgent | NOT NULL, DEFAULT 'medium' |
| ip_address | VARCHAR(50) | 操作 IP | - |
| created_at | TIMESTAMP | 创建时间 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 更新时间 | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE |

**索引：**
- `idx_config_id`：配置项 ID 索引
- `idx_config_key`：配置键索引
- `idx_audit_type`：审核类型索引
- `idx_audit_status`：审核状态索引
- `idx_applicant_id`：申请人索引
- `idx_auditor_id`：审核人索引
- `idx_applied_at`：申请时间索引
- `idx_audited_at`：审核时间索引
- `idx_priority`：优先级索引

**外键约束：**
- `fk_audit_config`：关联 config_item 表，级联删除

---

## 配置分组说明

| 分组 | 说明 | 示例配置项 |
|------|------|-----------|
| basic | 基础配置 | 系统名称、Logo、版本号、版权信息 |
| payment | 支付配置 | 支付方式开关、支付超时时间、金额限制 |
| notification | 通知配置 | 短信、邮件、推送通知开关 |
| security | 安全配置 | 登录尝试次数、密码规则、会话超时 |
| business | 业务配置 | 订单自动取消时间、预约规则、佣金比例 |
| other | 其他配置 | 其他自定义配置项 |

---

## 配置类型说明

| 类型 | 说明 | 示例 |
|------|------|------|
| string | 字符串类型 | 系统名称、Logo路径 |
| number | 数字类型 | 超时时间、最大金额 |
| boolean | 布尔类型 | 开关配置 |
| json | JSON对象 | 复杂配置项 |
| text | 长文本类型 | 富文本内容 |

---

## 默认配置项

迁移脚本已包含以下默认配置项：

### 基础配置（5项）
- `system.name` - 系统名称
- `system.version` - 系统版本
- `system.logo` - 系统Logo
- `system.copyright` - 版权信息
- `system.icp` - ICP备案号

### 支付配置（6项）
- `payment.wechat.enabled` - 微信支付开关
- `payment.alipay.enabled` - 支付宝支付开关
- `payment.bank.enabled` - 银行卡支付开关
- `payment.timeout` - 支付超时时间
- `payment.min_amount` - 最小支付金额
- `payment.max_amount` - 最大支付金额

### 通知配置（5项）
- `notification.sms.enabled` - 短信通知开关
- `notification.email.enabled` - 邮件通知开关
- `notification.push.enabled` - 推送通知开关
- `notification.order.enabled` - 订单通知开关
- `notification.appointment.enabled` - 预约通知开关

### 安全配置（6项）
- `security.login.max_attempts` - 最大登录尝试次数
- `security.login.lock_duration` - 登录锁定时长
- `security.password.min_length` - 密码最小长度
- `security.password.require_special` - 密码要求特殊字符
- `security.session.timeout` - 会话超时时间
- `security.token.expire` - Token过期时间

### 业务配置（6项）
- `business.order.auto_cancel` - 订单自动取消时间
- `business.order.auto_confirm` - 订单自动确认时间
- `business.appointment.advance_min` - 最小提前预约时间
- `business.appointment.advance_max` - 最大提前预约时间
- `business.refund.deadline` - 退款截止时间
- `business.commission.rate` - 平台佣金比例

---

## 使用说明

### 执行迁移

在 MySQL 客户端中执行：

```bash
mysql -u root -p cg < e:\g\petshop\migrations\config-center\V20260427__create_config_center_tables.sql
```

或在 MySQL 命令行中：

```sql
USE cg;
SOURCE e:/g/petshop/migrations/config-center/V20260427__create_config_center_tables.sql;
```

### 配置变更流程

1. **普通配置变更**：直接修改 config_item 表，系统自动记录到 config_history
2. **重要配置变更**：创建 config_audit 审核记录，审核通过后更新 config_item
3. **配置回滚**：从 config_history 中选择历史版本进行回滚

### 查询配置

```sql
-- 查询所有公开配置
SELECT config_key, config_value, config_name 
FROM config_item 
WHERE is_public = 1 AND status = 'active';

-- 查询指定分组的配置
SELECT * FROM config_item 
WHERE config_group = 'payment' AND status = 'active' 
ORDER BY sort_order;

-- 查询配置变更历史
SELECT * FROM config_history 
WHERE config_key = 'system.name' 
ORDER BY version DESC;

-- 查询待审核的配置变更
SELECT * FROM config_audit 
WHERE audit_status = 'pending' 
ORDER BY priority DESC, applied_at ASC;
```

---

## 注意事项

1. **系统配置保护**：`is_system = 1` 的配置项为系统核心配置，需谨慎修改
2. **审核流程**：重要配置建议启用审核流程，确保变更安全
3. **版本控制**：所有配置变更都会记录版本号，支持回滚操作
4. **性能优化**：频繁访问的配置建议缓存到 Redis
5. **权限控制**：配置管理功能需要严格的权限控制

---

## 相关文档

- [项目规则](../../.trae/rules/project_rules.md)
- [数据库设计规范](../README.md)
