-- =====================================================
-- 金融与保险模块数据库迁移脚本
-- 创建时间：2026-04-26
-- 描述：创建 12 张金融相关表
-- =====================================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- 1. insurance_product (保险产品表)
CREATE TABLE IF NOT EXISTS insurance_product (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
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
  status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_type (type),
  INDEX idx_status (status),
  INDEX idx_insurance_company (insurance_company)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='保险产品表';

-- 2. insurance_policy (保险保单表)
CREATE TABLE IF NOT EXISTS insurance_policy (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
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
  status ENUM('pending', 'active', 'expired', 'cancelled', 'claimed') DEFAULT 'pending' COMMENT '状态',
  insurance_company_order_no VARCHAR(100) COMMENT '保险公司订单号',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_user_id (user_id),
  INDEX idx_pet_id (pet_id),
  INDEX idx_product_id (product_id),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_status (status),
  INDEX idx_policy_number (policy_number),
  INDEX idx_start_date (start_date),
  INDEX idx_end_date (end_date),
  FOREIGN KEY (user_id) REFERENCES user(id),
  FOREIGN KEY (pet_id) REFERENCES pet(id),
  FOREIGN KEY (product_id) REFERENCES insurance_product(id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='保险保单表';

-- 3. insurance_claim (保险理赔表)
CREATE TABLE IF NOT EXISTS insurance_claim (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  claim_number VARCHAR(50) UNIQUE NOT NULL COMMENT '理赔编号',
  policy_id INT NOT NULL COMMENT '保单 ID',
  user_id INT NOT NULL COMMENT '用户 ID',
  claim_amount DECIMAL(10,2) NOT NULL COMMENT '申请赔付金额',
  approved_amount DECIMAL(10,2) COMMENT '批准赔付金额',
  reason TEXT NOT NULL COMMENT '理赔原因',
  description TEXT COMMENT '详细描述',
  evidence_images JSON COMMENT '证据图片',
  medical_records JSON COMMENT '医疗记录',
  status ENUM('submitted', 'under_review', 'approved', 'rejected', 'paid') DEFAULT 'submitted' COMMENT '状态',
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '提交时间',
  reviewed_at TIMESTAMP NULL COMMENT '审核时间',
  reviewer_id INT COMMENT '审核人 ID',
  review_comment TEXT COMMENT '审核意见',
  paid_at TIMESTAMP NULL COMMENT '赔付时间',
  insurance_company_claim_no VARCHAR(100) COMMENT '保险公司理赔号',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_policy_id (policy_id),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_claim_number (claim_number),
  INDEX idx_submitted_at (submitted_at),
  FOREIGN KEY (policy_id) REFERENCES insurance_policy(id),
  FOREIGN KEY (user_id) REFERENCES user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='保险理赔表';

-- 4. installment_plan (分期方案表)
CREATE TABLE IF NOT EXISTS installment_plan (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  name VARCHAR(50) NOT NULL COMMENT '方案名称',
  provider VARCHAR(100) NOT NULL COMMENT '提供方：huabei-花呗，credit_card-信用卡',
  min_amount DECIMAL(10,2) NOT NULL COMMENT '最低金额',
  max_amount DECIMAL(10,2) NOT NULL COMMENT '最高金额',
  periods JSON NOT NULL COMMENT '可选期数：[3,6,12]',
  interest_rates JSON NOT NULL COMMENT '各期数费率：{"3":0.05,"6":0.08,"12":0.12}',
  status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_provider (provider),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分期方案表';

-- 5. installment_order (分期订单表)
CREATE TABLE IF NOT EXISTS installment_order (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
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
  status ENUM('pending', 'active', 'completed', 'overdue', 'defaulted') DEFAULT 'pending' COMMENT '状态',
  provider_order_no VARCHAR(100) COMMENT '第三方机构订单号',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_user_id (user_id),
  INDEX idx_plan_id (plan_id),
  INDEX idx_order_no (order_no),
  INDEX idx_status (status),
  INDEX idx_product_order_id (product_order_id),
  INDEX idx_appointment_id (appointment_id),
  FOREIGN KEY (user_id) REFERENCES user(id),
  FOREIGN KEY (plan_id) REFERENCES installment_plan(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分期订单表';

-- 6. installment_repayment (分期还款记录表)
CREATE TABLE IF NOT EXISTS installment_repayment (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  order_id INT NOT NULL COMMENT '分期订单 ID',
  repayment_no INT NOT NULL COMMENT '还款期数',
  repayment_amount DECIMAL(10,2) NOT NULL COMMENT '应还金额',
  principal DECIMAL(10,2) NOT NULL COMMENT '本金',
  interest DECIMAL(10,2) NOT NULL COMMENT '利息',
  due_date DATE NOT NULL COMMENT '应还日期',
  paid_amount DECIMAL(10,2) DEFAULT 0 COMMENT '已还金额',
  paid_date DATE COMMENT '实还日期',
  status ENUM('pending', 'paid', 'overdue', 'partially_paid') DEFAULT 'pending' COMMENT '状态',
  overdue_days INT DEFAULT 0 COMMENT '逾期天数',
  overdue_fee DECIMAL(10,2) DEFAULT 0 COMMENT '逾期费用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_order_id (order_id),
  INDEX idx_repayment_no (repayment_no),
  INDEX idx_status (status),
  INDEX idx_due_date (due_date),
  FOREIGN KEY (order_id) REFERENCES installment_order(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分期还款记录表';

-- 7. merchant_loan_product (商户贷款产品表)
CREATE TABLE IF NOT EXISTS merchant_loan_product (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  name VARCHAR(100) NOT NULL COMMENT '产品名称',
  min_amount DECIMAL(12,2) NOT NULL COMMENT '最低额度',
  max_amount DECIMAL(12,2) NOT NULL COMMENT '最高额度',
  min_period INT NOT NULL COMMENT '最低期数',
  max_period INT NOT NULL COMMENT '最高期数',
  min_interest_rate DECIMAL(5,4) NOT NULL COMMENT '最低利率',
  max_interest_rate DECIMAL(5,4) NOT NULL COMMENT '最高利率',
  requirement TEXT COMMENT '申请条件',
  status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商户贷款产品表';

-- 8. merchant_loan_application (商户贷款申请表)
CREATE TABLE IF NOT EXISTS merchant_loan_application (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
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
  status ENUM('submitted', 'under_review', 'approved', 'rejected', 'disbursed') DEFAULT 'submitted' COMMENT '状态',
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '提交时间',
  reviewed_at TIMESTAMP NULL COMMENT '审核时间',
  reviewer_id INT COMMENT '审核人 ID',
  review_comment TEXT COMMENT '审核意见',
  disbursed_at TIMESTAMP NULL COMMENT '放款时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_product_id (product_id),
  INDEX idx_application_no (application_no),
  INDEX idx_status (status),
  INDEX idx_submitted_at (submitted_at),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id),
  FOREIGN KEY (product_id) REFERENCES merchant_loan_product(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商户贷款申请表';

-- 9. merchant_loan (商户贷款表)
CREATE TABLE IF NOT EXISTS merchant_loan (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  loan_no VARCHAR(50) UNIQUE NOT NULL COMMENT '贷款编号',
  application_id INT NOT NULL COMMENT '申请 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  loan_amount DECIMAL(12,2) NOT NULL COMMENT '贷款金额',
  period INT NOT NULL COMMENT '期数',
  interest_rate DECIMAL(5,4) NOT NULL COMMENT '利率',
  total_repayment DECIMAL(12,2) NOT NULL COMMENT '总还款额',
  monthly_payment DECIMAL(12,2) NOT NULL COMMENT '每月还款',
  first_payment_date DATE NOT NULL COMMENT '首期还款日',
  status ENUM('active', 'completed', 'overdue', 'defaulted') DEFAULT 'active' COMMENT '状态',
  disbursed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '放款时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_loan_no (loan_no),
  INDEX idx_application_id (application_id),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_status (status),
  FOREIGN KEY (application_id) REFERENCES merchant_loan_application(id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商户贷款表';

-- 10. merchant_loan_repayment (商户贷款还款记录表)
CREATE TABLE IF NOT EXISTS merchant_loan_repayment (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  loan_id INT NOT NULL COMMENT '贷款 ID',
  repayment_no INT NOT NULL COMMENT '还款期数',
  repayment_amount DECIMAL(12,2) NOT NULL COMMENT '应还金额',
  principal DECIMAL(12,2) NOT NULL COMMENT '本金',
  interest DECIMAL(12,2) NOT NULL COMMENT '利息',
  due_date DATE NOT NULL COMMENT '应还日期',
  paid_amount DECIMAL(12,2) DEFAULT 0 COMMENT '已还金额',
  paid_date DATE COMMENT '实还日期',
  status ENUM('pending', 'paid', 'overdue', 'partially_paid') DEFAULT 'pending' COMMENT '状态',
  overdue_days INT DEFAULT 0 COMMENT '逾期天数',
  overdue_fee DECIMAL(12,2) DEFAULT 0 COMMENT '逾期费用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_loan_id (loan_id),
  INDEX idx_repayment_no (repayment_no),
  INDEX idx_status (status),
  INDEX idx_due_date (due_date),
  FOREIGN KEY (loan_id) REFERENCES merchant_loan(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商户贷款还款记录表';

-- 11. credit_assessment (信用评估表)
CREATE TABLE IF NOT EXISTS credit_assessment (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  user_id INT COMMENT '用户 ID',
  merchant_id INT COMMENT '商家 ID',
  credit_score INT NOT NULL COMMENT '信用评分（300-900）',
  credit_level VARCHAR(10) COMMENT '信用等级（AAA,AA,A,BBB,BB,B,CCC,CC,C,D）',
  assessment_data JSON COMMENT '评估数据',
  risk_level ENUM('low', 'medium', 'high', 'very_high') DEFAULT 'low' COMMENT '风险等级',
  assessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '评估时间',
  valid_until DATE COMMENT '有效期至',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_user_id (user_id),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_credit_score (credit_score),
  INDEX idx_risk_level (risk_level),
  FOREIGN KEY (user_id) REFERENCES user(id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='信用评估表';

-- 12. collection_record (催收记录表)
CREATE TABLE IF NOT EXISTS collection_record (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  loan_type VARCHAR(50) NOT NULL COMMENT '贷款类型：installment-分期，merchant_loan-商户贷款',
  loan_id INT NOT NULL COMMENT '贷款 ID',
  user_id INT COMMENT '用户 ID',
  merchant_id INT COMMENT '商家 ID',
  overdue_amount DECIMAL(12,2) NOT NULL COMMENT '逾期金额',
  overdue_days INT NOT NULL COMMENT '逾期天数',
  collection_method VARCHAR(50) COMMENT '催收方式：sms-短信，phone-电话，letter-信函，legal-法律',
  collection_status ENUM('pending', 'contacted', 'promised', 'paid', 'failed') DEFAULT 'pending' COMMENT '催收状态',
  collector_id INT COMMENT '催收员 ID',
  collection_note TEXT COMMENT '催收记录',
  promised_payment_date DATE COMMENT '承诺还款日期',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_loan_type (loan_type),
  INDEX idx_loan_id (loan_id),
  INDEX idx_user_id (user_id),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_collection_status (collection_status),
  INDEX idx_overdue_days (overdue_days),
  FOREIGN KEY (user_id) REFERENCES user(id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='催收记录表';

-- 插入初始数据

-- 保险产品初始数据
INSERT INTO insurance_product (name, type, insurance_company, coverage_amount, premium_rate, min_premium, coverage_period, waiting_period, description, terms, status) VALUES
('宠物医疗保险 - 基础版', 'pet_medical', '平安保险', 10000.00, 0.0300, 300.00, 365, 30, '为宠物提供基础医疗保障，覆盖门诊和住院费用', '详见保险条款', 'active'),
('宠物医疗保险 - 升级版', 'pet_medical', '平安保险', 30000.00, 0.0500, 500.00, 365, 30, '为宠物提供全面医疗保障，包含手术和特殊治疗', '详见保险条款', 'active'),
('活体质健康保障', 'live_quality', '人保财险', 5000.00, 0.0200, 100.00, 7, 0, '为活体宠物交易提供 7 天健康保障', '详见保险条款', 'active');

-- 分期方案初始数据
INSERT INTO installment_plan (name, provider, min_amount, max_amount, periods, interest_rates, status) VALUES
('花呗分期', 'huabei', 500.00, 50000.00, '[3,6,12]', '{"3":0.05,"6":0.08,"12":0.12}', 'active'),
('信用卡分期', 'credit_card', 1000.00, 100000.00, '[3,6,12,24]', '{"3":0.045,"6":0.075,"12":0.11,"24":0.18}', 'active');

-- 商户贷款产品初始数据
INSERT INTO merchant_loan_product (name, min_amount, max_amount, min_period, max_period, min_interest_rate, max_interest_rate, requirement, status) VALUES
('商户流水贷 - 基础版', 5000.00, 50000.00, 3, 12, 0.0080, 0.0150, '月均流水 1 万以上，经营满 6 个月', 'active'),
('商户流水贷 - 进阶版', 50000.00, 200000.00, 6, 24, 0.0070, 0.0120, '月均流水 5 万以上，经营满 1 年', 'active'),
('商户流水贷 - 尊享版', 200000.00, 500000.00, 12, 36, 0.0060, 0.0100, '月均流水 10 万以上，经营满 2 年', 'active');
