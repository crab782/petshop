# 金融与保险模块数据库设计文档

## 目录

1. [数据库概述](#数据库概述)
2. [表结构设计](#表结构设计)
3. [索引设计](#索引设计)
4. [外键关系](#外键关系)
5. [ER图](#er图)

---

## 数据库概述

金融与保险模块共包含 12 张数据表，涵盖保险、分期、贷款、信用评估四大业务领域。

### 表清单

| 序号 | 表名 | 说明 |
|------|------|------|
| 1 | insurance_product | 保险产品表 |
| 2 | insurance_policy | 保险保单表 |
| 3 | insurance_claim | 保险理赔表 |
| 4 | installment_plan | 分期方案表 |
| 5 | installment_order | 分期订单表 |
| 6 | installment_repayment | 分期还款记录表 |
| 7 | merchant_loan_product | 商户贷款产品表 |
| 8 | merchant_loan_application | 商户贷款申请表 |
| 9 | merchant_loan | 商户贷款表 |
| 10 | merchant_loan_repayment | 商户贷款还款记录表 |
| 11 | credit_assessment | 信用评估表 |
| 12 | collection_record | 催收记录表 |

---

## 表结构设计

### 1. insurance_product (保险产品表)

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| id | INT | 是 | AUTO_INCREMENT | 主键 ID |
| name | VARCHAR(100) | 是 | - | 保险产品名称 |
| type | VARCHAR(50) | 是 | - | 保险类型：pet_medical-宠物医疗，live_quality-活体质 |
| insurance_company | VARCHAR(100) | 是 | - | 保险公司名称 |
| coverage_amount | DECIMAL(10,2) | 是 | - | 保额 |
| premium_rate | DECIMAL(5,4) | 是 | - | 费率 |
| min_premium | DECIMAL(10,2) | 是 | - | 最低保费 |
| coverage_period | INT | 是 | - | 保障期限（天） |
| waiting_period | INT | 否 | 0 | 等待期（天） |
| description | TEXT | 否 | NULL | 产品描述 |
| terms | TEXT | 否 | NULL | 保险条款 |
| status | ENUM | 否 | 'active' | 状态：active-启用，inactive-禁用 |
| created_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- INDEX idx_type (type)
- INDEX idx_status (status)
- INDEX idx_insurance_company (insurance_company)

---

### 2. insurance_policy (保险保单表)

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| id | INT | 是 | AUTO_INCREMENT | 主键 ID |
| policy_number | VARCHAR(50) | 是 | - | 保单号（唯一） |
| user_id | INT | 是 | - | 用户 ID |
| pet_id | INT | 是 | - | 宠物 ID |
| product_id | INT | 是 | - | 保险产品 ID |
| merchant_id | INT | 否 | NULL | 商户 ID |
| order_id | INT | 否 | NULL | 关联订单 ID |
| coverage_amount | DECIMAL(10,2) | 是 | - | 保额 |
| premium | DECIMAL(10,2) | 是 | - | 保费 |
| start_date | DATE | 是 | - | 生效日期 |
| end_date | DATE | 是 | - | 到期日期 |
| status | ENUM | 是 | - | 状态：pending-待生效，active-生效中，expired-已过期，cancelled-已取消，claimed-已理赔 |
| insurance_company_order_no | VARCHAR(100) | 否 | NULL | 保险公司订单号 |
| created_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- UNIQUE INDEX uk_policy_number (policy_number)
- INDEX idx_user_id (user_id)
- INDEX idx_pet_id (pet_id)
- INDEX idx_product_id (product_id)
- INDEX idx_status (status)
- INDEX idx_end_date (end_date)

**外键**:
- FOREIGN KEY (user_id) REFERENCES user(id)
- FOREIGN KEY (pet_id) REFERENCES pet(id)
- FOREIGN KEY (product_id) REFERENCES insurance_product(id)

---

### 3. insurance_claim (保险理赔表)

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| id | INT | 是 | AUTO_INCREMENT | 主键 ID |
| claim_number | VARCHAR(50) | 是 | - | 理赔单号（唯一） |
| policy_id | INT | 是 | - | 保单 ID |
| user_id | INT | 是 | - | 用户 ID |
| claim_amount | DECIMAL(10,2) | 是 | - | 理赔金额 |
| approved_amount | DECIMAL(10,2) | 否 | NULL | 批准金额 |
| reason | VARCHAR(255) | 是 | - | 理赔原因 |
| description | TEXT | 否 | NULL | 详细描述 |
| evidence_images | TEXT | 否 | NULL | 证据图片（逗号分隔） |
| medical_records | TEXT | 否 | NULL | 医疗记录 |
| status | ENUM | 是 | - | 状态：submitted-已提交，under_review-审核中，approved-已批准，rejected-已拒绝，paid-已赔付 |
| submitted_at | TIMESTAMP | 是 | - | 提交时间 |
| reviewed_at | TIMESTAMP | 否 | NULL | 审核时间 |
| reviewer_id | INT | 否 | NULL | 审核人 ID |
| review_comment | TEXT | 否 | NULL | 审核意见 |
| paid_at | TIMESTAMP | 否 | NULL | 赔付时间 |
| insurance_company_claim_no | VARCHAR(100) | 否 | NULL | 保险公司理赔单号 |
| created_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- UNIQUE INDEX uk_claim_number (claim_number)
- INDEX idx_policy_id (policy_id)
- INDEX idx_user_id (user_id)
- INDEX idx_status (status)

**外键**:
- FOREIGN KEY (policy_id) REFERENCES insurance_policy(id)
- FOREIGN KEY (user_id) REFERENCES user(id)

---

### 4. installment_plan (分期方案表)

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| id | INT | 是 | AUTO_INCREMENT | 主键 ID |
| name | VARCHAR(50) | 是 | - | 方案名称 |
| provider | VARCHAR(100) | 是 | - | 提供方：huabei-花呗，credit_card-信用卡 |
| min_amount | DECIMAL(10,2) | 是 | - | 最低金额 |
| max_amount | DECIMAL(10,2) | 是 | - | 最高金额 |
| periods | JSON | 是 | - | 可选期数：[3,6,12] |
| interest_rates | JSON | 是 | - | 各期数费率：{"3":0.05,"6":0.08,"12":0.12} |
| status | ENUM | 否 | 'active' | 状态：active-启用，inactive-禁用 |
| created_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- INDEX idx_provider (provider)
- INDEX idx_status (status)

---

### 5. installment_order (分期订单表)

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| id | INT | 是 | AUTO_INCREMENT | 主键 ID |
| order_no | VARCHAR(50) | 是 | - | 分期订单号（唯一） |
| user_id | INT | 是 | - | 用户 ID |
| product_order_id | INT | 否 | NULL | 商品订单 ID |
| appointment_id | INT | 否 | NULL | 预约订单 ID |
| plan_id | INT | 是 | - | 分期方案 ID |
| total_amount | DECIMAL(10,2) | 是 | - | 总金额 |
| down_payment | DECIMAL(10,2) | 是 | - | 首付款 |
| loan_amount | DECIMAL(10,2) | 是 | - | 贷款金额 |
| periods | INT | 是 | - | 分期期数 |
| interest_rate | DECIMAL(5,4) | 是 | - | 费率 |
| total_interest | DECIMAL(10,2) | 是 | - | 总利息 |
| total_repayment | DECIMAL(10,2) | 是 | - | 总还款金额 |
| monthly_payment | DECIMAL(10,2) | 是 | - | 每期还款金额 |
| first_payment_date | DATE | 是 | - | 首次还款日期 |
| status | ENUM | 是 | - | 状态：pending-待确认，active-进行中，completed-已完成，cancelled-已取消 |
| provider_order_no | VARCHAR(100) | 否 | NULL | 提供方订单号 |
| created_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- UNIQUE INDEX uk_order_no (order_no)
- INDEX idx_user_id (user_id)
- INDEX idx_product_order_id (product_order_id)
- INDEX idx_appointment_id (appointment_id)
- INDEX idx_status (status)

**外键**:
- FOREIGN KEY (user_id) REFERENCES user(id)
- FOREIGN KEY (plan_id) REFERENCES installment_plan(id)

---

### 6. installment_repayment (分期还款记录表)

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| id | INT | 是 | AUTO_INCREMENT | 主键 ID |
| order_id | INT | 是 | - | 分期订单 ID |
| repayment_no | INT | 是 | - | 还款期数 |
| repayment_amount | DECIMAL(10,2) | 是 | - | 应还金额 |
| principal | DECIMAL(10,2) | 是 | - | 本金 |
| interest | DECIMAL(10,2) | 是 | - | 利息 |
| due_date | DATE | 是 | - | 应还日期 |
| paid_amount | DECIMAL(10,2) | 否 | 0 | 已还金额 |
| paid_date | DATE | 否 | NULL | 实还日期 |
| status | ENUM | 否 | 'pending' | 状态：pending-待还款，paid-已还款，overdue-已逾期，partially_paid-部分还款 |
| overdue_days | INT | 否 | 0 | 逾期天数 |
| overdue_fee | DECIMAL(10,2) | 否 | 0 | 逾期费用 |
| created_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- INDEX idx_order_id (order_id)
- INDEX idx_repayment_no (repayment_no)
- INDEX idx_status (status)
- INDEX idx_due_date (due_date)

**外键**:
- FOREIGN KEY (order_id) REFERENCES installment_order(id)

---

### 7. merchant_loan_product (商户贷款产品表)

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| id | INT | 是 | AUTO_INCREMENT | 主键 ID |
| name | VARCHAR(100) | 是 | - | 产品名称 |
| min_amount | DECIMAL(12,2) | 是 | - | 最低额度 |
| max_amount | DECIMAL(12,2) | 是 | - | 最高额度 |
| min_period | INT | 是 | - | 最低期数 |
| max_period | INT | 是 | - | 最高期数 |
| min_interest_rate | DECIMAL(5,4) | 是 | - | 最低利率（月） |
| max_interest_rate | DECIMAL(5,4) | 是 | - | 最高利率（月） |
| eligibility_criteria | TEXT | 否 | NULL | 申请条件 |
| status | ENUM | 否 | 'active' | 状态：active-启用，inactive-禁用 |
| created_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- INDEX idx_status (status)

---

### 8. merchant_loan_application (商户贷款申请表)

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| id | INT | 是 | AUTO_INCREMENT | 主键 ID |
| merchant_id | INT | 是 | - | 商户 ID |
| product_id | INT | 是 | - | 贷款产品 ID |
| applied_amount | DECIMAL(12,2) | 是 | - | 申请金额 |
| applied_period | INT | 是 | - | 申请期限（月） |
| approved_amount | DECIMAL(12,2) | 否 | NULL | 批准金额 |
| approved_period | INT | 否 | NULL | 批准期限 |
| interest_rate | DECIMAL(5,4) | 否 | NULL | 利率（月） |
| purpose | VARCHAR(255) | 否 | NULL | 贷款用途 |
| business_license | VARCHAR(255) | 否 | NULL | 营业执照 |
| bank_statement | VARCHAR(255) | 否 | NULL | 银行流水 |
| status | ENUM | 是 | - | 状态：pending-待审核，approved-已批准，rejected-已拒绝，disbursed-已发放 |
| review_comment | TEXT | 否 | NULL | 审核意见 |
| created_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 更新时间 |
| disbursed_at | TIMESTAMP | 否 | NULL | 发放时间 |

**索引**:
- PRIMARY KEY (id)
- INDEX idx_merchant_id (merchant_id)
- INDEX idx_product_id (product_id)
- INDEX idx_status (status)

**外键**:
- FOREIGN KEY (merchant_id) REFERENCES merchant(id)
- FOREIGN KEY (product_id) REFERENCES merchant_loan_product(id)

---

### 9. merchant_loan (商户贷款表)

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| id | INT | 是 | AUTO_INCREMENT | 主键 ID |
| loan_no | VARCHAR(50) | 是 | - | 贷款编号（唯一） |
| application_id | INT | 是 | - | 申请 ID |
| merchant_id | INT | 是 | - | 商户 ID |
| loan_amount | DECIMAL(12,2) | 是 | - | 贷款金额 |
| period | INT | 是 | - | 还款期数 |
| interest_rate | DECIMAL(5,4) | 是 | - | 利率（月） |
| total_repayment | DECIMAL(12,2) | 是 | - | 总还款金额 |
| monthly_payment | DECIMAL(12,2) | 是 | - | 月还款金额 |
| first_payment_date | DATE | 是 | - | 首次还款日期 |
| status | ENUM | 是 | - | 状态：active-进行中，completed-已完成，overdue-已逾期 |
| disbursed_at | TIMESTAMP | 否 | NULL | 发放时间 |
| created_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- UNIQUE INDEX uk_loan_no (loan_no)
- INDEX idx_application_id (application_id)
- INDEX idx_merchant_id (merchant_id)
- INDEX idx_status (status)

**外键**:
- FOREIGN KEY (application_id) REFERENCES merchant_loan_application(id)
- FOREIGN KEY (merchant_id) REFERENCES merchant(id)

---

### 10. merchant_loan_repayment (商户贷款还款记录表)

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| id | INT | 是 | AUTO_INCREMENT | 主键 ID |
| loan_id | INT | 是 | - | 贷款 ID |
| repayment_no | INT | 是 | - | 还款期数 |
| repayment_amount | DECIMAL(12,2) | 是 | - | 应还金额 |
| principal | DECIMAL(12,2) | 是 | - | 本金 |
| interest | DECIMAL(12,2) | 是 | - | 利息 |
| due_date | DATE | 是 | - | 应还日期 |
| paid_amount | DECIMAL(12,2) | 否 | 0 | 已还金额 |
| paid_date | DATE | 否 | NULL | 实还日期 |
| status | ENUM | 否 | 'pending' | 状态：pending-待还款，paid-已还款，overdue-已逾期 |
| overdue_days | INT | 否 | 0 | 逾期天数 |
| overdue_fee | DECIMAL(12,2) | 否 | 0 | 逾期费用 |
| created_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- INDEX idx_loan_id (loan_id)
- INDEX idx_status (status)
- INDEX idx_due_date (due_date)

**外键**:
- FOREIGN KEY (loan_id) REFERENCES merchant_loan(id)

---

### 11. credit_assessment (信用评估表)

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| id | INT | 是 | AUTO_INCREMENT | 主键 ID |
| user_id | INT | 否 | NULL | 用户 ID |
| merchant_id | INT | 否 | NULL | 商户 ID |
| credit_score | INT | 是 | - | 信用评分（300-900） |
| credit_level | VARCHAR(10) | 是 | - | 信用等级：AAA/AA/A/BBB/BB/B/CCC/CC/C/D |
| assessment_data | TEXT | 否 | NULL | 评估数据（JSON） |
| risk_level | VARCHAR(20) | 是 | - | 风险等级：low/medium/high/very_high |
| assessed_at | TIMESTAMP | 是 | - | 评估时间 |
| valid_until | DATE | 否 | NULL | 有效期至 |
| created_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 更新时间 |

**索引**:
- PRIMARY KEY (id)
- INDEX idx_user_id (user_id)
- INDEX idx_merchant_id (merchant_id)
- INDEX idx_credit_level (credit_level)
- INDEX idx_risk_level (risk_level)
- INDEX idx_credit_score (credit_score)

---

### 12. collection_record (催收记录表)

| 字段名 | 类型 | 是否必填 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| id | INT | 是 | AUTO_INCREMENT | 主键 ID |
| loan_id | INT | 否 | NULL | 贷款 ID |
| installment_order_id | INT | 否 | NULL | 分期订单 ID |
| collector_id | INT | 是 | - | 催收人 ID |
| contact_method | VARCHAR(50) | 是 | - | 联系方式：phone-电话，sms-短信，email-邮件，visit-上门 |
| contact_result | VARCHAR(50) | 是 | - | 联系结果：success-成功，failed-失败，no_answer-无人接听 |
| promise_amount | DECIMAL(12,2) | 否 | NULL | 承诺还款金额 |
| promise_date | DATE | 否 | NULL | 承诺还款日期 |
| remark | TEXT | 否 | NULL | 备注 |
| created_at | TIMESTAMP | 否 | CURRENT_TIMESTAMP | 创建时间 |

**索引**:
- PRIMARY KEY (id)
- INDEX idx_loan_id (loan_id)
- INDEX idx_installment_order_id (installment_order_id)
- INDEX idx_collector_id (collector_id)

---

## 索引设计

### 索引设计原则

1. **主键索引**: 所有表都有自增主键
2. **唯一索引**: 业务编号字段（如保单号、理赔单号、贷款编号）
3. **外键索引**: 所有外键字段
4. **查询索引**: 常用查询条件字段（如状态、用户ID、日期）
5. **组合索引**: 多条件查询场景

### 索引统计

| 表名 | 主键索引 | 唯一索引 | 普通索引 | 总计 |
|------|----------|----------|----------|------|
| insurance_product | 1 | 0 | 3 | 4 |
| insurance_policy | 1 | 1 | 5 | 7 |
| insurance_claim | 1 | 1 | 3 | 5 |
| installment_plan | 1 | 0 | 2 | 3 |
| installment_order | 1 | 1 | 5 | 7 |
| installment_repayment | 1 | 0 | 4 | 5 |
| merchant_loan_product | 1 | 0 | 1 | 2 |
| merchant_loan_application | 1 | 0 | 3 | 4 |
| merchant_loan | 1 | 1 | 3 | 5 |
| merchant_loan_repayment | 1 | 0 | 3 | 4 |
| credit_assessment | 1 | 0 | 5 | 6 |
| collection_record | 1 | 0 | 3 | 4 |

---

## 外键关系

### 外键关系图

```
user ──────────────┬──────────────────┬──────────────────┐
                   │                  │                  │
                   ▼                  ▼                  ▼
         insurance_policy    installment_order    credit_assessment
                   │                  │
                   ▼                  ▼
         insurance_claim    installment_repayment

merchant ──────────┬──────────────────┬──────────────────┐
                   │                  │                  │
                   ▼                  ▼                  ▼
         insurance_policy    merchant_loan_application  credit_assessment
                   │                  │
                   │                  ▼
                   │          merchant_loan
                   │                  │
                   │                  ▼
                   │          merchant_loan_repayment
                   │
                   ▼
         collection_record

insurance_product ──────► insurance_policy

installment_plan ──────► installment_order

merchant_loan_product ──────► merchant_loan_application ──────► merchant_loan
```

---

## ER图

### 保险模块 ER 图

```
┌─────────────────────┐       ┌─────────────────────┐
│  insurance_product  │       │   insurance_policy  │
├─────────────────────┤       ├─────────────────────┤
│ id (PK)            │       │ id (PK)            │
│ name               │       │ policy_number (UK) │
│ type               │◄──────│ product_id (FK)    │
│ insurance_company  │       │ user_id (FK)       │
│ coverage_amount    │       │ pet_id (FK)        │
│ premium_rate       │       │ coverage_amount    │
│ min_premium        │       │ premium            │
│ coverage_period    │       │ start_date         │
│ waiting_period     │       │ end_date           │
│ status             │       │ status             │
└─────────────────────┘       └──────────┬──────────┘
                                         │
                                         │ 1:N
                                         ▼
                              ┌─────────────────────┐
                              │  insurance_claim    │
                              ├─────────────────────┤
                              │ id (PK)            │
                              │ claim_number (UK)  │
                              │ policy_id (FK)     │
                              │ user_id (FK)       │
                              │ claim_amount       │
                              │ approved_amount    │
                              │ status             │
                              └─────────────────────┘
```

### 分期模块 ER 图

```
┌─────────────────────┐       ┌─────────────────────┐
│  installment_plan   │       │  installment_order  │
├─────────────────────┤       ├─────────────────────┤
│ id (PK)            │       │ id (PK)            │
│ name               │       │ order_no (UK)      │
│ provider           │◄──────│ plan_id (FK)       │
│ min_amount         │       │ user_id (FK)       │
│ max_amount         │       │ total_amount       │
│ periods            │       │ loan_amount        │
│ interest_rates     │       │ periods            │
│ status             │       │ monthly_payment    │
└─────────────────────┘       │ status             │
                              └──────────┬──────────┘
                                         │
                                         │ 1:N
                                         ▼
                              ┌─────────────────────┐
                              │ installment_repay   │
                              ├─────────────────────┤
                              │ id (PK)            │
                              │ order_id (FK)      │
                              │ repayment_no       │
                              │ repayment_amount   │
                              │ due_date           │
                              │ status             │
                              └─────────────────────┘
```

### 贷款模块 ER 图

```
┌─────────────────────┐       ┌─────────────────────┐
│ merchant_loan_prod  │       │ merchant_loan_app   │
├─────────────────────┤       ├─────────────────────┤
│ id (PK)            │       │ id (PK)            │
│ name               │       │ merchant_id (FK)   │
│ min_amount         │◄──────│ product_id (FK)    │
│ max_amount         │       │ applied_amount     │
│ min_period         │       │ applied_period     │
│ max_period         │       │ approved_amount    │
│ min_interest_rate  │       │ status             │
└─────────────────────┘       └──────────┬──────────┘
                                         │
                                         │ 1:1
                                         ▼
                              ┌─────────────────────┐
                              │   merchant_loan     │
                              ├─────────────────────┤
                              │ id (PK)            │
                              │ loan_no (UK)       │
                              │ application_id(FK) │
                              │ merchant_id (FK)   │
                              │ loan_amount        │
                              │ monthly_payment    │
                              │ status             │
                              └──────────┬──────────┘
                                         │
                                         │ 1:N
                                         ▼
                              ┌─────────────────────┐
                              │ merchant_loan_repay │
                              ├─────────────────────┤
                              │ id (PK)            │
                              │ loan_id (FK)       │
                              │ repayment_no       │
                              │ repayment_amount   │
                              │ due_date           │
                              │ status             │
                              └─────────────────────┘
```

### 信用评估模块 ER 图

```
┌─────────────────────┐
│  credit_assessment  │
├─────────────────────┤
│ id (PK)            │
│ user_id (FK)       │───────► user
│ merchant_id (FK)   │───────► merchant
│ credit_score       │
│ credit_level       │
│ risk_level         │
│ assessment_data    │
│ assessed_at        │
│ valid_until        │
└─────────────────────┘
```

---

## 数据字典

### 保险类型 (insurance_product.type)

| 值 | 说明 |
|-----|------|
| pet_medical | 宠物医疗险 |
| live_quality | 活体质保险 |

### 保单状态 (insurance_policy.status)

| 值 | 说明 |
|-----|------|
| pending | 待生效 |
| active | 生效中 |
| expired | 已过期 |
| cancelled | 已取消 |
| claimed | 已理赔 |

### 理赔状态 (insurance_claim.status)

| 值 | 说明 |
|-----|------|
| submitted | 已提交 |
| under_review | 审核中 |
| approved | 已批准 |
| rejected | 已拒绝 |
| paid | 已赔付 |

### 分期提供方 (installment_plan.provider)

| 值 | 说明 |
|-----|------|
| huabei | 花呗 |
| credit_card | 信用卡 |

### 分期订单状态 (installment_order.status)

| 值 | 说明 |
|-----|------|
| pending | 待确认 |
| active | 进行中 |
| completed | 已完成 |
| cancelled | 已取消 |

### 还款状态 (installment_repayment.status / merchant_loan_repayment.status)

| 值 | 说明 |
|-----|------|
| pending | 待还款 |
| paid | 已还款 |
| overdue | 已逾期 |
| partially_paid | 部分还款 |

### 贷款申请状态 (merchant_loan_application.status)

| 值 | 说明 |
|-----|------|
| pending | 待审核 |
| approved | 已批准 |
| rejected | 已拒绝 |
| disbursed | 已发放 |

### 贷款状态 (merchant_loan.status)

| 值 | 说明 |
|-----|------|
| active | 进行中 |
| completed | 已完成 |
| overdue | 已逾期 |

### 信用等级 (credit_assessment.credit_level)

| 等级 | 分数范围 | 说明 |
|------|----------|------|
| AAA | 850-900 | 极优秀 |
| AA | 800-849 | 优秀 |
| A | 750-799 | 良好 |
| BBB | 700-749 | 较好 |
| BB | 650-699 | 一般 |
| B | 600-649 | 较差 |
| CCC | 550-599 | 差 |
| CC | 500-549 | 较差 |
| C | 450-499 | 很差 |
| D | 300-449 | 极差 |

### 风险等级 (credit_assessment.risk_level)

| 等级 | 分数范围 | 说明 |
|------|----------|------|
| low | 700-900 | 低风险 |
| medium | 600-699 | 中风险 |
| high | 500-599 | 高风险 |
| very_high | 300-499 | 极高风险 |

---

## 数据库配置建议

### 存储引擎

- 推荐使用 InnoDB 存储引擎
- 支持事务和外键约束
- 支持行级锁定

### 字符集

- 推荐使用 utf8mb4 字符集
- 支持存储表情符号和特殊字符

### 连接池配置

```yaml
spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
```

### 分库分表建议

当数据量达到以下阈值时，建议进行分库分表：

- 单表数据量超过 1000 万条
- 单库数据量超过 100 GB

分表策略：
- `insurance_policy`: 按 user_id 取模分表
- `installment_order`: 按 user_id 取模分表
- `merchant_loan`: 按 merchant_id 取模分表
- `credit_assessment`: 按 user_id/merchant_id 取模分表
