# 金融与保险模块数据库迁移

## 概述

本目录包含金融与保险模块的数据库迁移脚本，用于创建 12 张金融相关表。

## 表清单

### 保险相关表
1. `insurance_product` - 保险产品表
2. `insurance_policy` - 保险保单表
3. `insurance_claim` - 保险理赔表

### 分期相关表
4. `installment_plan` - 分期方案表
5. `installment_order` - 分期订单表
6. `installment_repayment` - 分期还款记录表

### 商户贷款相关表
7. `merchant_loan_product` - 商户贷款产品表
8. `merchant_loan_application` - 商户贷款申请表
9. `merchant_loan` - 商户贷款表
10. `merchant_loan_repayment` - 商户贷款还款记录表

### 风控相关表
11. `credit_assessment` - 信用评估表
12. `collection_record` - 催收记录表

## 运行迁移

### 方法 1: 使用 MySQL 命令行

```powershell
# 连接到数据库
mysql -u root -p cg

# 运行迁移脚本
source e:\g\petshop\migrations\financial-insurance-module\V20260426__create_financial_insurance_module.sql
```

### 方法 2: 使用 Workbench 或其他 GUI 工具

1. 打开 MySQL Workbench 或其他数据库管理工具
2. 连接到数据库
3. 打开 `V20260426__create_financial_insurance_module.sql` 文件
4. 执行脚本

### 方法 3: 使用 Flyway 或 Liquibase

如果项目使用 Flyway 或 Liquibase 进行数据库版本管理，将迁移脚本放到对应的目录下即可。

## 验证迁移

运行以下 SQL 验证表是否创建成功：

```sql
-- 查看所有表
SHOW TABLES LIKE 'insurance_%';
SHOW TABLES LIKE 'installment_%';
SHOW TABLES LIKE 'merchant_loan_%';
SHOW TABLES LIKE 'credit_%';
SHOW TABLES LIKE 'collection_%';

-- 查看表结构
DESC insurance_product;
DESC insurance_policy;
DESC insurance_claim;

-- 查看初始数据
SELECT * FROM insurance_product;
SELECT * FROM installment_plan;
SELECT * FROM merchant_loan_product;
```

## 初始数据

迁移脚本会自动插入以下初始数据：

### 保险产品
- 宠物医疗保险 - 基础版（保额 1 万，费率 3%）
- 宠物医疗保险 - 升级版（保额 3 万，费率 5%）
- 活体质健康保障（保额 5 千，费率 2%）

### 分期方案
- 花呗分期（3/6/12 期，费率 5%/8%/12%）
- 信用卡分期（3/6/12/24 期，费率 4.5%/7.5%/11%/18%）

### 商户贷款产品
- 商户流水贷 - 基础版（5 千 -5 万，月利率 0.8%-1.5%）
- 商户流水贷 - 进阶版（5 万 -20 万，月利率 0.7%-1.2%）
- 商户流水贷 - 尊享版（20 万 -50 万，月利率 0.6%-1.0%）

## 回滚

如需回滚迁移，运行以下 SQL：

```sql
-- 删除所有表（注意：会删除所有数据）
DROP TABLE IF EXISTS collection_record;
DROP TABLE IF EXISTS credit_assessment;
DROP TABLE IF EXISTS merchant_loan_repayment;
DROP TABLE IF EXISTS merchant_loan;
DROP TABLE IF EXISTS merchant_loan_application;
DROP TABLE IF EXISTS merchant_loan_product;
DROP TABLE IF EXISTS installment_repayment;
DROP TABLE IF EXISTS installment_order;
DROP TABLE IF EXISTS installment_plan;
DROP TABLE IF EXISTS insurance_claim;
DROP TABLE IF EXISTS insurance_policy;
DROP TABLE IF EXISTS insurance_product;
```

## 注意事项

1. **执行顺序**：确保先执行基础表（user, merchant, pet 等）的迁移，再执行本迁移
2. **外键约束**：本迁移创建的表有外键约束，确保 referenced 表已存在
3. **字符集**：使用 utf8mb4 字符集
4. **引擎**：使用 InnoDB 引擎
5. **数据备份**：执行迁移前请备份重要数据

## 依赖关系

本迁移依赖以下现有表：
- `user` - 用户表
- `merchant` - 商家表
- `pet` - 宠物表

## 文件清单

- `V20260426__create_financial_insurance_module.sql` - 主迁移脚本（包含所有表创建和初始数据）
- `README.md` - 本文档
