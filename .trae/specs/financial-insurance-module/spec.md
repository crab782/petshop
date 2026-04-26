# 金融与保险模块 Spec

## Why
为宠物服务平台增加金融服务能力，提供宠物医疗保险、活体质保险、消费分期和商户贷款等功能，增强平台竞争力和用户粘性，同时为商家提供资金周转支持。

## What Changes
- 新增宠物医疗保险对接系统（与保险公司 API 集成）
- 新增活体质保险（7 天健康保障）
- 新增消费分期功能（与花呗/信用卡合作）
- 新增商户贷款功能（基于流水授信）
- 新增保险订单管理和理赔流程
- 新增分期订单管理和还款计划
- 新增商户贷款申请和审批流程
- 新增金融风险控制模块

**BREAKING**: 需要新增多个数据库表，现有订单流程需要集成支付分期选项

## Impact
- **Affected specs**: 
  - 订单支付流程（集成分期支付）
  - 商家管理模块（增加贷款申请功能）
  - 用户中心（增加保险管理、分期管理）
  - 平台管理端（增加金融监管功能）
- **Affected code**:
  - 后端：新增 finance/ 模块（entity, dto, mapper, service, controller）
  - 前端：新增 finance/ 相关页面组件
  - 数据库：新增 12 张金融相关表
  - 第三方集成：保险公司 API、支付分期 API

## ADDED Requirements

### Requirement 1: 宠物医疗保险对接
The system SHALL provide 宠物医疗保险购买、理赔、保单管理功能，支持与合作保险公司 API 对接。

#### Scenario: 用户购买宠物医疗保险
- **WHEN** 用户选择宠物并购买保险
- **THEN** 系统生成保单，同步到保险公司，返回保单号

#### Scenario: 用户发起理赔
- **WHEN** 用户提交理赔申请和医疗证明
- **THEN** 系统审核并同步到保险公司，跟踪理赔状态

### Requirement 2: 活体质保险（7 天健康保障）
The system SHALL provide 活体质保险服务，为活体宠物交易提供 7 天健康保障。

#### Scenario: 商家为宠物购买活体质保险
- **WHEN** 商家出售活体宠物时
- **THEN** 可选择购买 7 天健康保障，买家在 7 天内发现健康问题可申请理赔

#### Scenario: 买家发起健康保障理赔
- **WHEN** 买家在 7 天内发现宠物健康问题
- **THEN** 可提交理赔申请，平台审核后赔付

### Requirement 3: 消费分期
The system SHALL provide 消费分期服务，支持用户在购买高价服务/商品时选择分期付款。

#### Scenario: 用户选择分期支付订单
- **WHEN** 用户订单金额达到分期门槛
- **THEN** 可选择分期期数（3/6/12 期），系统计算每期金额和手续费

#### Scenario: 系统自动扣款
- **WHEN** 到达还款日
- **THEN** 系统自动从用户绑定账户扣款

### Requirement 4: 商户贷款
The system SHALL provide 商户贷款服务，基于商家流水数据进行授信和放款。

#### Scenario: 商家申请贷款
- **WHEN** 商家提交贷款申请
- **THEN** 系统根据流水数据自动评估额度和利率

#### Scenario: 平台审核贷款申请
- **WHEN** 平台收到贷款申请
- **THEN** 人工审核并决定是否放款

### Requirement 5: 金融风险控制
The system SHALL provide 金融风险控制功能，包括信用评估、逾期管理、催收管理。

#### Scenario: 系统评估用户信用
- **WHEN** 用户申请分期或贷款
- **THEN** 系统根据历史数据评估信用等级

#### Scenario: 逾期管理
- **WHEN** 用户逾期还款
- **THEN** 系统记录逾期，产生罚息，触发催收流程

## MODIFIED Requirements

### Requirement: 订单支付流程
订单支付时增加分期支付选项，在支付页面显示可用的分期方案。

### Requirement: 商家入驻流程
商家入驻时增加金融服务开通选项，可选择是否开通贷款服务。

## REMOVED Requirements
无

## 数据库设计

### 新增表结构

#### 1. insurance_product (保险产品表)
```sql
CREATE TABLE insurance_product (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL COMMENT '保险产品名称',
  type VARCHAR(50) NOT NULL COMMENT '保险类型：pet_medical-宠物医疗，live_quality-活体质',
  insurance_company VARCHAR(100) NOT NULL COMMENT '保险公司名称',
  coverage_amount DECIMAL(10,2) NOT NULL COMMENT '保额',
  premium_rate DECIMAL(5,4) NOT NULL COMMENT '费率',
  min_premium DECIMAL(10,2) NOT NULL COMMENT '最低保费',
  coverage_period INT NOT NULL COMMENT '保障期限（天）',
  waiting_period INT DEFAULT 0 COMMENT '等待期（天）',
  description TEXT COMMENT '产品描述',
  terms TEXT COMMENT '保险条款',
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 2. insurance_policy (保险保单表)
```sql
CREATE TABLE insurance_policy (
  id INT PRIMARY KEY AUTO_INCREMENT,
  policy_number VARCHAR(50) UNIQUE NOT NULL COMMENT '保单号',
  user_id INT NOT NULL COMMENT '用户 ID',
  pet_id INT COMMENT '宠物 ID',
  product_id INT NOT NULL COMMENT '保险产品 ID',
  merchant_id INT COMMENT '商家 ID（活体质保险）',
  order_id INT COMMENT '关联订单 ID',
  coverage_amount DECIMAL(10,2) NOT NULL COMMENT '保额',
  premium DECIMAL(10,2) NOT NULL COMMENT '保费',
  start_date DATE NOT NULL COMMENT '生效日期',
  end_date DATE NOT NULL COMMENT '到期日期',
  status ENUM('pending', 'active', 'expired', 'cancelled', 'claimed') DEFAULT 'pending',
  insurance_company_order_no VARCHAR(100) COMMENT '保险公司订单号',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user(id),
  FOREIGN KEY (pet_id) REFERENCES pet(id),
  FOREIGN KEY (product_id) REFERENCES insurance_product(id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
);
```

#### 3. insurance_claim (保险理赔表)
```sql
CREATE TABLE insurance_claim (
  id INT PRIMARY KEY AUTO_INCREMENT,
  claim_number VARCHAR(50) UNIQUE NOT NULL COMMENT '理赔编号',
  policy_id INT NOT NULL COMMENT '保单 ID',
  user_id INT NOT NULL COMMENT '用户 ID',
  claim_amount DECIMAL(10,2) NOT NULL COMMENT '申请赔付金额',
  approved_amount DECIMAL(10,2) COMMENT '批准赔付金额',
  reason TEXT NOT NULL COMMENT '理赔原因',
  description TEXT COMMENT '详细描述',
  evidence_images JSON COMMENT '证据图片',
  medical_records JSON COMMENT '医疗记录',
  status ENUM('submitted', 'under_review', 'approved', 'rejected', 'paid') DEFAULT 'submitted',
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP NULL,
  reviewer_id INT COMMENT '审核人 ID',
  review_comment TEXT COMMENT '审核意见',
  paid_at TIMESTAMP NULL,
  insurance_company_claim_no VARCHAR(100) COMMENT '保险公司理赔号',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (policy_id) REFERENCES insurance_policy(id),
  FOREIGN KEY (user_id) REFERENCES user(id)
);
```

#### 4. installment_plan (分期方案表)
```sql
CREATE TABLE installment_plan (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL COMMENT '方案名称',
  provider VARCHAR(100) NOT NULL COMMENT '提供方：huabei-花呗，credit_card-信用卡',
  min_amount DECIMAL(10,2) NOT NULL COMMENT '最低金额',
  max_amount DECIMAL(10,2) NOT NULL COMMENT '最高金额',
  periods JSON NOT NULL COMMENT '可选期数：[3,6,12]',
  interest_rates JSON NOT NULL COMMENT '各期数费率：{"3":0.05,"6":0.08,"12":0.12}',
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 5. installment_order (分期订单表)
```sql
CREATE TABLE installment_order (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_no VARCHAR(50) UNIQUE NOT NULL COMMENT '分期订单号',
  user_id INT NOT NULL COMMENT '用户 ID',
  product_order_id INT COMMENT '商品订单 ID',
  appointment_id INT COMMENT '预约订单 ID',
  plan_id INT NOT NULL COMMENT '分期方案 ID',
  total_amount DECIMAL(10,2) NOT NULL COMMENT '订单总金额',
  down_payment DECIMAL(10,2) DEFAULT 0 COMMENT '首付金额',
  loan_amount DECIMAL(10,2) NOT NULL COMMENT '贷款金额',
  periods INT NOT NULL COMMENT '分期期数',
  interest_rate DECIMAL(5,4) NOT NULL COMMENT '费率',
  total_interest DECIMAL(10,2) NOT NULL COMMENT '总利息',
  total_repayment DECIMAL(10,2) NOT NULL COMMENT '总还款额',
  monthly_payment DECIMAL(10,2) NOT NULL COMMENT '每期还款额',
  first_payment_date DATE NOT NULL COMMENT '首期还款日',
  status ENUM('pending', 'active', 'completed', 'overdue', 'defaulted') DEFAULT 'pending',
  provider_order_no VARCHAR(100) COMMENT '第三方机构订单号',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user(id),
  FOREIGN KEY (plan_id) REFERENCES installment_plan(id)
);
```

#### 6. installment_repayment (分期还款记录表)
```sql
CREATE TABLE installment_repayment (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL COMMENT '分期订单 ID',
  repayment_no INT NOT NULL COMMENT '还款期数',
  repayment_amount DECIMAL(10,2) NOT NULL COMMENT '应还金额',
  principal DECIMAL(10,2) NOT NULL COMMENT '本金',
  interest DECIMAL(10,2) NOT NULL COMMENT '利息',
  due_date DATE NOT NULL COMMENT '应还日期',
  paid_amount DECIMAL(10,2) DEFAULT 0 COMMENT '已还金额',
  paid_date DATE COMMENT '实还日期',
  status ENUM('pending', 'paid', 'overdue', 'partially_paid') DEFAULT 'pending',
  overdue_days INT DEFAULT 0 COMMENT '逾期天数',
  overdue_fee DECIMAL(10,2) DEFAULT 0 COMMENT '逾期费用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES installment_order(id)
);
```

#### 7. merchant_loan_product (商户贷款产品表)
```sql
CREATE TABLE merchant_loan_product (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL COMMENT '产品名称',
  min_amount DECIMAL(12,2) NOT NULL COMMENT '最低额度',
  max_amount DECIMAL(12,2) NOT NULL COMMENT '最高额度',
  min_period INT NOT NULL COMMENT '最低期数',
  max_period INT NOT NULL COMMENT '最高期数',
  min_interest_rate DECIMAL(5,4) NOT NULL COMMENT '最低利率',
  max_interest_rate DECIMAL(5,4) NOT NULL COMMENT '最高利率',
  requirement TEXT COMMENT '申请条件',
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 8. merchant_loan_application (商户贷款申请表)
```sql
CREATE TABLE merchant_loan_application (
  id INT PRIMARY KEY AUTO_INCREMENT,
  application_no VARCHAR(50) UNIQUE NOT NULL COMMENT '申请编号',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  product_id INT NOT NULL COMMENT '贷款产品 ID',
  apply_amount DECIMAL(12,2) NOT NULL COMMENT '申请金额',
  apply_period INT NOT NULL COMMENT '申请期数',
  annual_revenue DECIMAL(12,2) COMMENT '年营业额',
  monthly_avg_revenue DECIMAL(12,2) COMMENT '月均营业额',
  credit_score INT COMMENT '信用评分',
  approved_amount DECIMAL(12,2) COMMENT '批准金额',
  approved_period INT COMMENT '批准期数',
  interest_rate DECIMAL(5,4) COMMENT '利率',
  status ENUM('submitted', 'under_review', 'approved', 'rejected', 'disbursed') DEFAULT 'submitted',
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP NULL,
  reviewer_id INT COMMENT '审核人 ID',
  review_comment TEXT COMMENT '审核意见',
  disbursed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (merchant_id) REFERENCES merchant(id),
  FOREIGN KEY (product_id) REFERENCES merchant_loan_product(id)
);
```

#### 9. merchant_loan (商户贷款表)
```sql
CREATE TABLE merchant_loan (
  id INT PRIMARY KEY AUTO_INCREMENT,
  loan_no VARCHAR(50) UNIQUE NOT NULL COMMENT '贷款编号',
  application_id INT NOT NULL COMMENT '申请 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  loan_amount DECIMAL(12,2) NOT NULL COMMENT '贷款金额',
  period INT NOT NULL COMMENT '期数',
  interest_rate DECIMAL(5,4) NOT NULL COMMENT '利率',
  total_repayment DECIMAL(12,2) NOT NULL COMMENT '总还款额',
  monthly_payment DECIMAL(12,2) NOT NULL COMMENT '每月还款',
  first_payment_date DATE NOT NULL COMMENT '首期还款日',
  status ENUM('active', 'completed', 'overdue', 'defaulted') DEFAULT 'active',
  disbursed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (application_id) REFERENCES merchant_loan_application(id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
);
```

#### 10. merchant_loan_repayment (商户贷款还款记录表)
```sql
CREATE TABLE merchant_loan_repayment (
  id INT PRIMARY KEY AUTO_INCREMENT,
  loan_id INT NOT NULL COMMENT '贷款 ID',
  repayment_no INT NOT NULL COMMENT '还款期数',
  repayment_amount DECIMAL(12,2) NOT NULL COMMENT '应还金额',
  principal DECIMAL(12,2) NOT NULL COMMENT '本金',
  interest DECIMAL(12,2) NOT NULL COMMENT '利息',
  due_date DATE NOT NULL COMMENT '应还日期',
  paid_amount DECIMAL(12,2) DEFAULT 0 COMMENT '已还金额',
  paid_date DATE COMMENT '实还日期',
  status ENUM('pending', 'paid', 'overdue', 'partially_paid') DEFAULT 'pending',
  overdue_days INT DEFAULT 0 COMMENT '逾期天数',
  overdue_fee DECIMAL(12,2) DEFAULT 0 COMMENT '逾期费用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (loan_id) REFERENCES merchant_loan(id)
);
```

#### 11. credit_assessment (信用评估表)
```sql
CREATE TABLE credit_assessment (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT COMMENT '用户 ID',
  merchant_id INT COMMENT '商家 ID',
  credit_score INT NOT NULL COMMENT '信用评分（300-900）',
  credit_level VARCHAR(10) COMMENT '信用等级（AAA,AA,A,BBB,BB,B,CCC,CC,C,D）',
  assessment_data JSON COMMENT '评估数据',
  risk_level ENUM('low', 'medium', 'high', 'very_high') DEFAULT 'low',
  assessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  valid_until DATE COMMENT '有效期至',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user(id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
);
```

#### 12. collection_record (催收记录表)
```sql
CREATE TABLE collection_record (
  id INT PRIMARY KEY AUTO_INCREMENT,
  loan_type VARCHAR(50) NOT NULL COMMENT '贷款类型：installment-分期，merchant_loan-商户贷款',
  loan_id INT NOT NULL COMMENT '贷款 ID',
  user_id INT COMMENT '用户 ID',
  merchant_id INT COMMENT '商家 ID',
  overdue_amount DECIMAL(12,2) NOT NULL COMMENT '逾期金额',
  overdue_days INT NOT NULL COMMENT '逾期天数',
  collection_method VARCHAR(50) COMMENT '催收方式：sms-短信，phone-电话，letter-信函，legal-法律',
  collection_status ENUM('pending', 'contacted', 'promised', 'paid', 'failed') DEFAULT 'pending',
  collector_id INT COMMENT '催收员 ID',
  collection_note TEXT COMMENT '催收记录',
  promised_payment_date DATE COMMENT '承诺还款日期',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user(id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
);
```

## 技术实现方案

### 后端技术栈
- Spring Boot 3.2.0
- MyBatis-Plus 3.5.5
- Spring Security + JWT
- 第三方 API 集成（保险公司、支付机构）

### 前端技术栈
- Vue 3.5 + TypeScript
- Element Plus 2.13
- Pinia 3.x
- ECharts（数据可视化）

### 第三方集成
1. **保险公司 API**：保单同步、理赔同步
2. **花呗分期 API**：分期支付、自动扣款
3. **信用卡分期 API**：分期支付
4. **征信系统 API**：信用评估（可选）

### 安全与合规
1. 金融数据加密存储
2. 敏感信息脱敏展示
3. 操作日志完整记录
4. 符合金融监管要求
