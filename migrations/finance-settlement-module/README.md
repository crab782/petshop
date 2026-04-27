# 财务与结算系统数据库模块

## 概述

本模块为宠物服务平台提供完整的财务与结算管理功能，包括商家结算、平台收入管理、税务报表、发票管理和财务流水记录。

## 版本信息

- **版本**: 1.0.0
- **创建日期**: 2026-04-27
- **数据库**: MySQL 8.x
- **字符集**: utf8mb4

## 数据库表结构

### 1. settlement（结算单表）

**用途**: 记录商家的结算单信息，包括结算周期、金额、状态等。

**主要字段**:
- `settlement_no`: 结算单号（唯一）
- `merchant_id`: 商家 ID
- `settlement_period_start/end`: 结算周期
- `total_order_amount`: 订单总金额
- `platform_commission`: 平台佣金
- `settlement_amount`: 结算金额
- `status`: 结算状态（pending/processing/completed/failed/cancelled）

**索引**:
- 主键索引: `id`
- 唯一索引: `settlement_no`
- 普通索引: `merchant_id`, `status`, `settlement_period`, `submitted_at`, `completed_at`

---

### 2. settlement_detail（结算明细表）

**用途**: 记录结算单的详细明细，包括每个订单的结算信息。

**主要字段**:
- `settlement_id`: 结算单 ID
- `order_type`: 订单类型（service/product/refund）
- `order_id`: 订单 ID
- `order_amount`: 订单金额
- `commission_amount`: 佣金金额
- `settlement_amount`: 结算金额
- `status`: 状态（pending/settled/failed）

**外键约束**:
- `settlement_id` → `settlement.id` (CASCADE DELETE)

**索引**:
- 主键索引: `id`
- 普通索引: `settlement_id`, `merchant_id`, `order_type`, `order_id`, `order_no`, `status`

---

### 3. platform_income（平台收入表）

**用途**: 记录平台的所有收入，包括佣金、服务费、广告费等。

**主要字段**:
- `income_no`: 收入编号（唯一）
- `income_type`: 收入类型（commission/service_fee/advertising/membership/other）
- `source_type`: 来源类型（service_order/product_order/subscription/advertising/other）
- `income_amount`: 收入金额
- `net_income`: 净收入
- `income_date`: 收入日期
- `settlement_status`: 结算状态（unsettled/settled/failed）

**索引**:
- 主键索引: `id`
- 唯一索引: `income_no`
- 普通索引: `income_type`, `source_type`, `merchant_id`, `user_id`, `order_no`, `income_date`, `settlement_status`

---

### 4. tax_report（税务报表表）

**用途**: 记录平台和商家的税务报表信息。

**主要字段**:
- `report_no`: 报表编号（唯一）
- `merchant_id`: 商家 ID（NULL 表示平台报表）
- `report_type`: 报表类型（monthly/quarterly/yearly/special）
- `tax_type`: 税种（vat/income_tax/business_tax/stamp_duty/other）
- `total_revenue`: 总收入
- `tax_amount`: 应缴税额
- `actual_tax_amount`: 实际应缴税额
- `status`: 状态（draft/submitted/approved/paid/rejected/cancelled）

**索引**:
- 主键索引: `id`
- 唯一索引: `report_no`
- 普通索引: `merchant_id`, `report_type`, `tax_type`, `report_period`, `status`

---

### 5. invoice（发票表）

**用途**: 管理平台和商家的发票开具、交付和作废。

**主要字段**:
- `invoice_no`: 发票号码（唯一）
- `invoice_type`: 发票类型（ordinary/special/electronic/vat_special）
- `invoice_status`: 发票状态（draft/issued/delivered/cancelled/red_letter）
- `issuer_type`: 开票方类型（platform/merchant）
- `buyer_type`: 购买方类型（user/merchant/other）
- `total_amount`: 价税合计
- `amount_without_tax`: 不含税金额
- `tax_amount`: 税额
- `invoice_items`: 发票明细项（JSON）

**索引**:
- 主键索引: `id`
- 唯一索引: `invoice_no`
- 普通索引: `invoice_code`, `invoice_type`, `invoice_status`, `issuer_id`, `buyer_id`, `order_no`, `issue_date`

---

### 6. finance_transaction（财务流水表）

**用途**: 记录所有财务交易流水，包括收入、支出、转账、退款等。

**主要字段**:
- `transaction_no`: 流水号（唯一）
- `transaction_type`: 交易类型（income/expense/transfer/refund/withdrawal/deposit/settlement/other）
- `account_type`: 账户类型（platform/merchant/user/escrow/bank/alipay/wechat/other）
- `amount`: 交易金额
- `balance_before/after`: 交易前后余额
- `source_type`: 来源类型（order/refund/settlement/withdrawal/deposit/transfer/commission/fee/other）
- `status`: 交易状态（pending/processing/success/failed/cancelled）
- `transaction_time`: 交易时间

**索引**:
- 主键索引: `id`
- 唯一索引: `transaction_no`
- 普通索引: `transaction_type`, `account_type`, `account_id`, `source_type`, `source_no`, `order_no`, `status`, `transaction_time`, `merchant_id`, `user_id`

---

## 使用方法

### 1. 执行迁移脚本

```powershell
# 在 PowerShell 中执行
mysql -u root -p123456 < e:\g\petshop\migrations\finance-settlement-module\V20260427__create_finance_settlement_module.sql
```

### 2. 验证表创建

```sql
USE cg;

-- 查看所有财务相关表
SHOW TABLES LIKE '%settlement%';
SHOW TABLES LIKE '%platform_income%';
SHOW TABLES LIKE '%tax_report%';
SHOW TABLES LIKE '%invoice%';
SHOW TABLES LIKE '%finance_transaction%';

-- 查看表结构
DESC settlement;
DESC settlement_detail;
DESC platform_income;
DESC tax_report;
DESC invoice;
DESC finance_transaction;
```

---

## 业务流程

### 1. 商家结算流程

```
订单完成 → 生成结算明细 → 创建结算单 → 商家确认 → 平台审核 → 财务打款 → 结算完成
```

### 2. 平台收入流程

```
订单支付 → 计算佣金 → 生成收入记录 → 关联结算单 → 收入确认
```

### 3. 发票管理流程

```
申请开票 → 审核信息 → 开具发票 → 交付发票 → 归档管理
```

### 4. 税务报表流程

```
数据汇总 → 生成报表 → 提交审核 → 申报纳税 → 缴税完成
```

---

## 数据关系

```
settlement (结算单)
    ↓ 1:N
settlement_detail (结算明细)
    ↓ 关联
appointment / product_order (订单表)

platform_income (平台收入)
    ↓ 关联
settlement (结算单)

invoice (发票)
    ↓ 关联
appointment / product_order (订单表)

finance_transaction (财务流水)
    ↓ 关联
所有财务相关操作
```

---

## 注意事项

1. **金额精度**: 所有金额字段使用 `DECIMAL(12,2)` 类型，确保财务数据精度
2. **税率精度**: 税率字段使用 `DECIMAL(5,4)` 类型，支持精确的税率计算
3. **外键约束**: `settlement_detail` 表使用级联删除，删除结算单时自动删除明细
4. **索引优化**: 为高频查询字段创建了索引，确保查询性能
5. **状态管理**: 使用 ENUM 类型管理状态，确保数据一致性
6. **审计追踪**: 所有表包含 `created_at` 和 `updated_at` 字段，便于审计追踪

---

## 扩展建议

### 1. 后续可添加的表

- `settlement_rule`（结算规则表）
- `tax_rate_config`（税率配置表）
- `invoice_template`（发票模板表）
- `finance_account`（财务账户表）
- `finance_budget`（财务预算表）

### 2. 性能优化建议

- 对历史数据进行分区（按月或按季度）
- 定期归档已完成的结算单和流水记录
- 对大表建立复合索引

### 3. 安全建议

- 敏感字段加密存储（如银行账号）
- 增加操作日志表
- 实现数据权限控制

---

## 相关文档

- [数据库表结构文档](../../docs/database/schema.md)
- [项目规则](../../.trae/rules/project_rules.md)
- [金融与保险模块](../financial-insurance-module/README.md)

---

## 更新日志

### v1.0.0 (2026-04-27)
- 初始版本
- 创建 6 张核心表
- 添加必要的索引和约束
- 插入初始数据
