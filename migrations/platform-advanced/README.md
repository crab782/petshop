# 平台端高级管理系统 - 数据库迁移说明

## 概述

本迁移脚本用于创建平台端高级管理系统的数据库表结构和初始化数据。

## 文件列表

```
migrations/platform-advanced/
├── 001_create_platform_tables.sql    # 创建表结构
├── 002_insert_initial_data.sql       # 插入初始化数据
└── README.md                         # 本说明文档
```

## 表结构概览

### 一、平台信息管理（4 张表）

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| `platform_info` | 平台信息表 | 平台名称、Logo、客服电话、ICP 备案等 |
| `platform_announcement` | 平台公告表 | 公告标题、内容、类型、优先级、发布状态等 |
| `platform_rule` | 平台规则表 | 规则名称、编码、分类、内容、版本等 |
| `platform_policy` | 平台政策表 | 政策名称、类型、佣金比例、适用范围等 |

### 二、运营人员管理（6 张表）

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| `operation_user` | 运营人员表 | 用户名、密码、员工编号、部门、职位等 |
| `operation_role` | 角色表 | 角色名称、编码、级别等 |
| `operation_permission` | 权限表 | 权限名称、编码、类型、资源路径等 |
| `operation_role_permission` | 角色权限关联表 | 角色 ID、权限 ID（多对多） |
| `operation_user_role` | 用户角色关联表 | 用户 ID、角色 ID（多对多） |
| `operation_attendance` | 考勤表 | 用户 ID、考勤日期、签到签退时间、状态等 |
| `operation_salary` | 薪资表 | 用户 ID、薪资月份、基本工资、绩效、奖金等 |
| `operation_performance` | 绩效考核表 | 用户 ID、考核月份、KPI 得分、考核等级等 |

### 三、平台设置（5 张表）

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| `platform_setting` | 平台设置表 | 设置键值、类型、分组、是否公开等 |
| `pricing_rule` | 定价规则表 | 规则类型、定价方式、价格范围、佣金比例等 |
| `promotion_rule` | 优惠规则表 | 优惠类型、折扣值、使用限制、时间范围等 |
| `appointment_rule` | 预约规则表 | 预约时间规则、取消规则、确认规则等 |
| `transaction_rule` | 交易规则表 | 支付规则、退款规则、结算规则等 |

## 执行步骤

### 1. 执行表结构迁移

```bash
# 使用 MySQL 命令行
mysql -u root -p cg < migrations/platform-advanced/001_create_platform_tables.sql

# 或使用 MySQL Workbench 等工具执行 SQL 文件
```

### 2. 执行初始化数据

```bash
# 使用 MySQL 命令行
mysql -u root -p cg < migrations/platform-advanced/002_insert_initial_data.sql

# 或使用 MySQL Workbench 等工具执行 SQL 文件
```

## 默认账号信息

### 管理员账号

| 用户名 | 密码 | 角色 | 说明 |
|--------|------|------|------|
| admin | admin123 | 超级管理员 | 拥有所有权限 |
| zhangsan | admin123 | 运营总监 | 负责整体运营管理 |
| lisi | admin123 | 客服主管 | 负责客服团队管理 |

**注意**: 生产环境请务必修改默认密码！

## 角色权限说明

### 角色列表

1. **超级管理员** (SUPER_ADMIN) - 级别 1
   - 拥有系统所有权限
   
2. **运营总监** (OPERATION_DIRECTOR) - 级别 2
   - 除系统管理外的大部分权限
   
3. **运营经理** (OPERATION_MANAGER) - 级别 3
   - 运营管理、商家管理、服务管理、商品管理等权限
   
4. **客服主管** (SERVICE_SUPERVISOR) - 级别 3
   - 客服相关权限、用户管理、订单管理等
   
5. **客服人员** (SERVICE_STAFF) - 级别 4
   - 基础客服权限
   
6. **财务人员** (FINANCE_STAFF) - 级别 4
   - 财务管理相关权限
   
7. **审核人员** (AUDITOR) - 级别 4
   - 商家和内容审核权限

### 权限类型

- **menu**: 菜单权限（一级菜单、二级菜单）
- **button**: 按钮权限（查看、编辑、删除等操作）
- **api**: API 接口权限

### 权限编码规范

格式：`模块：操作` 或 `api:模块：操作`

示例：
- `user:list` - 用户列表菜单
- `user:edit` - 用户编辑按钮
- `api:user:list` - 获取用户列表 API

## 平台设置说明

### 设置分组

1. **basic** - 基础设置
   - 网站名称、Logo、描述、状态等
   
2. **payment** - 支付设置
   - 支付方式配置、微信支付、支付宝支付等
   
3. **notification** - 通知设置
   - 短信通知、邮件通知配置等
   
4. **security** - 安全设置
   - 密码策略、JWT 配置、登录安全等
   
5. **other** - 其他设置
   - 文件上传配置等

### 设置类型

- **string**: 字符串类型
- **number**: 数字类型
- **boolean**: 布尔类型（true/false）
- **json**: JSON 类型

## 默认规则配置

### 预约规则

- 最小提前时间：60 分钟
- 最大提前时间：30 天
- 取消截止时间：120 分钟
- 取消违约金比例：10%
- 自动确认超时：30 分钟
- 自动完成超时：1440 分钟（24 小时）
- 时间段时长：60 分钟
- 单时段最大预约数：1

### 交易规则

- 支付方式：微信、支付宝、银行卡
- 最低支付金额：0.01 元
- 最高支付金额：10000 元
- 退款截止时间：7 天
- 结算周期：7 天
- 最低结算金额：100 元
- 担保期：7 天
- 自动确认收货：7 天

### 佣金政策

- 服务订单佣金：10%
- 商品订单佣金：5%
- 新商家优惠：前 3 个月 5 折
- 销售额优惠：月销超 10 万享 8 折

## 外键关系

```
operation_user (运营人员)
├── operation_role (角色) ← operation_user_role (关联表)
├── operation_permission (权限) ← operation_role_permission (关联表)
├── operation_attendance (考勤)
├── operation_salary (薪资)
├── operation_performance (绩效)
├── platform_announcement (公告)
├── platform_rule (规则)
├── platform_policy (政策)
├── platform_setting (设置)
├── pricing_rule (定价规则)
├── promotion_rule (优惠规则)
├── appointment_rule (预约规则)
└── transaction_rule (交易规则)

operation_permission (权限)
└── operation_permission (自关联，parent_id)
```

## 索引设计

### 主键索引
- 所有表的 `id` 字段

### 唯一索引
- `platform_info.platform_name`
- `operation_user.username`, `operation_user.employee_id`
- `operation_role.role_code`
- `operation_permission.permission_code`
- `platform_rule.rule_code`
- `platform_setting.setting_key`
- 联合唯一索引：`operation_attendance(user_id, attendance_date)`
- 联合唯一索引：`operation_salary(user_id, salary_month)`
- 联合唯一索引：`operation_performance(user_id, assessment_month)`

### 普通索引
- 外键字段
- 常用查询字段（状态、类型、日期等）

## 注意事项

1. **字符集**: 所有表使用 `utf8mb4` 字符集，支持 emoji 等特殊字符
2. **引擎**: 所有表使用 `InnoDB` 引擎，支持事务和外键
3. **时间字段**: 
   - `created_at`: 创建时间，自动设置
   - `updated_at`: 更新时间，自动更新
4. **外键约束**: 设置了合理的外键约束，确保数据一致性
5. **删除策略**: 
   - 级联删除：用户删除时，关联的角色、权限、考勤等数据同步删除
   - 置空删除：创建人删除时，相关记录的 created_by 字段置空

## 数据字典

详细的数据字典请参考各表的 COMMENT 注释。

## 回滚方案

如需回滚迁移，执行以下 SQL：

```sql
-- 删除所有表（注意：会删除所有数据）
DROP TABLE IF EXISTS transaction_rule;
DROP TABLE IF EXISTS appointment_rule;
DROP TABLE IF EXISTS promotion_rule;
DROP TABLE IF EXISTS pricing_rule;
DROP TABLE IF EXISTS platform_setting;
DROP TABLE IF EXISTS operation_performance;
DROP TABLE IF EXISTS operation_salary;
DROP TABLE IF EXISTS operation_attendance;
DROP TABLE IF EXISTS operation_user_role;
DROP TABLE IF EXISTS operation_role_permission;
DROP TABLE IF EXISTS operation_permission;
DROP TABLE IF EXISTS operation_role;
DROP TABLE IF EXISTS operation_user;
DROP TABLE IF EXISTS platform_policy;
DROP TABLE IF EXISTS platform_rule;
DROP TABLE IF EXISTS platform_announcement;
DROP TABLE IF EXISTS platform_info;
```

## 维护建议

1. **定期备份**: 定期备份数据库，防止数据丢失
2. **监控性能**: 监控慢查询，优化索引
3. **清理历史数据**: 定期清理过期的考勤、日志等历史数据
4. **权限审计**: 定期审计用户权限，确保权限分配合理
5. **密码更新**: 定期更新管理员密码，提高安全性

## 联系方式

如有问题，请联系技术团队。
