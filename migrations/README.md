# CRM 系统数据库迁移说明

## 概述

本目录包含 CRM（客户关系管理）系统的数据库迁移脚本，用于创建 CRM 核心表结构和初始化基础数据。

## 迁移脚本清单

### 001_create_crm_tables.sql

**说明**: 创建 CRM 系统的 14 张核心表

**表清单**:
1. **crm_customer** - 客户表：存储客户基本信息
2. **crm_customer_tag** - 客户标签表：定义客户标签
3. **crm_customer_tag_relation** - 客户标签关系表：客户与标签的关联关系
4. **crm_customer_followup** - 客户跟进记录表：记录客户跟进情况
5. **crm_member_level** - 会员等级表：定义会员等级及权益
6. **crm_member** - 会员表：会员详细信息
7. **crm_member_points_log** - 会员积分流水表：记录会员积分变动
8. **crm_marketing_campaign** - 营销活动表：营销活动信息
9. **crm_coupon** - 优惠券模板表：优惠券模板定义
10. **crm_coupon_instance** - 优惠券实例表：用户领取的优惠券
11. **crm_service_request** - 服务请求表：客户服务请求/投诉建议
12. **crm_satisfaction_survey** - 满意度调查表：满意度调查问卷模板
13. **crm_survey_response** - 调查回复表：客户对调查的回复
14. **crm_referral** - 客户推荐表：客户推荐关系记录

### 002_init_member_levels.sql

**说明**: 初始化默认会员等级数据

**默认等级**:
- **V1 普通会员**: 注册即可成为，无折扣，1 倍积分
- **V2 白银会员**: 消费满 1000 元或 1000 积分，95 折，1.2 倍积分
- **V3 黄金会员**: 消费满 5000 元或 5000 积分，9 折，1.5 倍积分
- **V4 铂金会员**: 消费满 10000 元或 10000 积分，85 折，1.8 倍积分
- **V5 钻石会员**: 消费满 20000 元或 20000 积分，8 折，2 倍积分

### 003_init_customer_tags.sql

**说明**: 初始化默认客户标签数据

**标签分类**:
- **客户价值标签** (5 个): 高价值客户、潜力客户、普通客户、沉睡客户、流失客户
- **客户来源标签** (4 个): 线上客户、线下客户、转介绍客户、活动客户
- **消费偏好标签** (4 个): 服务偏好、商品偏好、价格敏感、品质优先
- **生命周期标签** (4 个): 新客户、活跃客户、回访客户、生日客户
- **特殊属性标签** (4 个): VIP 客户、会员客户、宠物主人、投诉客户

## 执行顺序

必须按照以下顺序执行迁移脚本：

```bash
# 1. 创建表结构
mysql -u root -p cg < migrations/001_create_crm_tables.sql

# 2. 初始化会员等级数据
mysql -u root -p cg < migrations/002_init_member_levels.sql

# 3. 初始化客户标签数据
mysql -u root -p cg < migrations/003_init_customer_tags.sql
```

## 执行要求

- **数据库**: MySQL 8.x
- **字符集**: utf8mb4
- **引擎**: InnoDB
- **权限**: 需要 CREATE TABLE、INSERT 权限

## 数据库配置

根据项目配置，默认数据库连接信息：
- **Host**: localhost
- **Port**: 3306
- **Database**: cg
- **Username**: root
- **Password**: 123456

## 表关系说明

```
crm_customer (客户表)
├── crm_member (会员信息，一对一)
│   └── crm_member_points_log (积分流水，一对多)
├── crm_customer_tag_relation (标签关联，多对多)
│   └── crm_customer_tag (标签定义)
├── crm_customer_followup (跟进记录，一对多)
├── crm_coupon_instance (优惠券，一对多)
├── crm_service_request (服务请求，一对多)
└── crm_referral (推荐关系，多对多)

crm_member_level (会员等级)
└── crm_member (会员，一对多)

crm_coupon (优惠券模板)
└── crm_coupon_instance (优惠券实例，一对多)

crm_satisfaction_survey (满意度调查)
└── crm_survey_response (调查回复，一对多)
```

## 注意事项

1. **执行顺序**: 必须先执行表结构迁移，再执行数据初始化
2. **外键约束**: 表之间存在外键关联，删除表时需要注意顺序
3. **数据备份**: 生产环境执行前请务必备份数据
4. **字符集**: 确保数据库字符集为 utf8mb4，避免中文乱码
5. **时区**: 确保 MySQL 时区设置为 Asia/Shanghai (UTC+8)

## 验证方法

执行以下 SQL 验证迁移是否成功：

```sql
-- 检查表是否创建成功
SHOW TABLES LIKE 'crm_%';

-- 检查会员等级数据
SELECT * FROM crm_member_level ORDER BY sort;

-- 检查客户标签数据
SELECT * FROM crm_customer_tag ORDER BY sort;
```

## 回滚方法

如需回滚迁移，按相反顺序执行：

```sql
-- 1. 删除表结构
DROP TABLE IF EXISTS crm_referral;
DROP TABLE IF EXISTS crm_survey_response;
DROP TABLE IF EXISTS crm_satisfaction_survey;
DROP TABLE IF EXISTS crm_service_request;
DROP TABLE IF EXISTS crm_coupon_instance;
DROP TABLE IF EXISTS crm_coupon;
DROP TABLE IF EXISTS crm_marketing_campaign;
DROP TABLE IF EXISTS crm_member_points_log;
DROP TABLE IF EXISTS crm_member;
DROP TABLE IF EXISTS crm_member_level;
DROP TABLE IF EXISTS crm_customer_followup;
DROP TABLE IF EXISTS crm_customer_tag_relation;
DROP TABLE IF EXISTS crm_customer_tag;
DROP TABLE IF EXISTS crm_customer;
```

## 联系支持

如有问题，请参考项目文档或联系开发团队。
