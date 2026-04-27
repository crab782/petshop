-- =====================================================
-- 财务管理模块数据库迁移脚本
-- Finance Management Module Database Migration Script
-- 
-- 版本：V20260427_06
-- 创建日期：2026-04-27
-- 数据库：MySQL 8.x
-- 说明：包含商家结算表、平台营收表、税务申报表
-- =====================================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

SET FOREIGN_KEY_CHECKS = 0;

START TRANSACTION;

-- =====================================================
-- 第一部分：商家结算表 (merchant_settlement)
-- Part 1: Merchant Settlement Table
-- =====================================================

DROP TABLE IF EXISTS `merchant_settlement`;
CREATE TABLE `merchant_settlement` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '结算单 ID',
  `settlement_no` VARCHAR(50) NOT NULL COMMENT '结算单号',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `settlement_period_start` DATE NOT NULL COMMENT '结算周期开始日期',
  `settlement_period_end` DATE NOT NULL COMMENT '结算周期结束日期',
  `settlement_type` ENUM('daily', 'weekly', 'monthly', 'manual') NOT NULL DEFAULT 'monthly' COMMENT '结算类型',
  `gross_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '结算总金额（毛利）',
  `service_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '服务订单金额',
  `product_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '商品订单金额',
  `refund_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '退款金额',
  `commission_rate` DECIMAL(5,4) NOT NULL DEFAULT 0.0000 COMMENT '佣金比例',
  `commission_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '佣金金额',
  `platform_fee` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '平台服务费',
  `penalty_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '违约金/罚款',
  `adjustment_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '调整金额（正负）',
  `adjustment_reason` VARCHAR(500) DEFAULT NULL COMMENT '调整原因',
  `tax_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '代扣税费',
  `net_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '实际结算金额（净额）',
  `payment_method` ENUM('bank_transfer', 'alipay', 'wechat', 'other') DEFAULT 'bank_transfer' COMMENT '结算方式',
  `bank_account` VARCHAR(100) DEFAULT NULL COMMENT '银行账户',
  `bank_name` VARCHAR(100) DEFAULT NULL COMMENT '开户银行',
  `bank_branch` VARCHAR(200) DEFAULT NULL COMMENT '开户支行',
  `account_holder` VARCHAR(100) DEFAULT NULL COMMENT '账户持有人',
  `alipay_account` VARCHAR(100) DEFAULT NULL COMMENT '支付宝账户',
  `wechat_account` VARCHAR(100) DEFAULT NULL COMMENT '微信账户',
  `status` ENUM('pending', 'calculating', 'calculated', 'approved', 'processing', 'completed', 'failed', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '结算状态',
  `order_count` INT NOT NULL DEFAULT 0 COMMENT '订单总数',
  `service_order_count` INT NOT NULL DEFAULT 0 COMMENT '服务订单数量',
  `product_order_count` INT NOT NULL DEFAULT 0 COMMENT '商品订单数量',
  `refund_count` INT NOT NULL DEFAULT 0 COMMENT '退款订单数量',
  `calculated_at` DATETIME DEFAULT NULL COMMENT '计算完成时间',
  `approved_at` DATETIME DEFAULT NULL COMMENT '审批时间',
  `approved_by` BIGINT DEFAULT NULL COMMENT '审批人 ID',
  `submitted_at` DATETIME DEFAULT NULL COMMENT '提交结算时间',
  `processed_at` DATETIME DEFAULT NULL COMMENT '处理时间',
  `completed_at` DATETIME DEFAULT NULL COMMENT '完成时间',
  `failed_reason` VARCHAR(500) DEFAULT NULL COMMENT '失败原因',
  `remark` TEXT DEFAULT NULL COMMENT '备注',
  `settlement_details` JSON DEFAULT NULL COMMENT '结算明细 JSON',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_settlement_no` (`settlement_no`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_settlement_type` (`settlement_type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_settlement_period` (`settlement_period_start`, `settlement_period_end`),
  INDEX `idx_created_at` (`created_at`),
  INDEX `idx_completed_at` (`completed_at`),
  INDEX `idx_approved_by` (`approved_by`),
  INDEX `idx_is_deleted` (`is_deleted`),
  CONSTRAINT `fk_merchant_settlement_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商家结算表';

-- =====================================================
-- 第二部分：平台营收表 (platform_revenue)
-- Part 2: Platform Revenue Table
-- =====================================================

DROP TABLE IF EXISTS `platform_revenue`;
CREATE TABLE `platform_revenue` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '营收记录 ID',
  `revenue_no` VARCHAR(50) NOT NULL COMMENT '营收编号',
  `revenue_date` DATE NOT NULL COMMENT '营收日期',
  `revenue_type` ENUM('commission', 'service_fee', 'advertising', 'membership', 'subscription', 'transaction_fee', 'penalty', 'interest', 'other') NOT NULL COMMENT '营收类型',
  `revenue_category` ENUM('service_order', 'product_order', 'subscription', 'advertising', 'loan', 'insurance', 'other') NOT NULL COMMENT '营收分类',
  `merchant_id` BIGINT DEFAULT NULL COMMENT '商家 ID',
  `user_id` BIGINT DEFAULT NULL COMMENT '用户 ID',
  `order_type` ENUM('service', 'product', 'subscription', 'other') DEFAULT NULL COMMENT '订单类型',
  `order_id` BIGINT DEFAULT NULL COMMENT '订单 ID',
  `order_no` VARCHAR(50) DEFAULT NULL COMMENT '订单号',
  `transaction_no` VARCHAR(100) DEFAULT NULL COMMENT '交易流水号',
  `gross_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '订单总金额',
  `revenue_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '营收金额',
  `commission_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '佣金比例',
  `commission_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '佣金金额',
  `service_fee_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '服务费比例',
  `service_fee_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '服务费金额',
  `tax_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '税率',
  `tax_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '税费金额',
  `net_revenue` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '净营收',
  `payment_method` VARCHAR(50) DEFAULT NULL COMMENT '支付方式',
  `payment_channel` VARCHAR(50) DEFAULT NULL COMMENT '支付渠道',
  `channel_fee_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '渠道费率',
  `channel_fee_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '渠道费用',
  `settlement_status` ENUM('unsettled', 'settled', 'failed') NOT NULL DEFAULT 'unsettled' COMMENT '结算状态',
  `settlement_id` BIGINT DEFAULT NULL COMMENT '关联结算单 ID',
  `settled_at` DATETIME DEFAULT NULL COMMENT '结算时间',
  `fiscal_year` INT NOT NULL COMMENT '会计年度',
  `fiscal_month` INT NOT NULL COMMENT '会计月份',
  `fiscal_quarter` INT NOT NULL COMMENT '会计季度',
  `is_confirmed` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否已确认',
  `confirmed_at` DATETIME DEFAULT NULL COMMENT '确认时间',
  `confirmed_by` BIGINT DEFAULT NULL COMMENT '确认人 ID',
  `remark` TEXT DEFAULT NULL COMMENT '备注',
  `extra_data` JSON DEFAULT NULL COMMENT '扩展数据',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_revenue_no` (`revenue_no`),
  INDEX `idx_revenue_date` (`revenue_date`),
  INDEX `idx_revenue_type` (`revenue_type`),
  INDEX `idx_revenue_category` (`revenue_category`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_order_no` (`order_no`),
  INDEX `idx_transaction_no` (`transaction_no`),
  INDEX `idx_settlement_status` (`settlement_status`),
  INDEX `idx_settlement_id` (`settlement_id`),
  INDEX `idx_fiscal_year_month` (`fiscal_year`, `fiscal_month`),
  INDEX `idx_fiscal_quarter` (`fiscal_year`, `fiscal_quarter`),
  INDEX `idx_is_confirmed` (`is_confirmed`),
  INDEX `idx_is_deleted` (`is_deleted`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='平台营收表';

-- =====================================================
-- 第三部分：税务申报表 (tax_filing)
-- Part 3: Tax Filing Table
-- =====================================================

DROP TABLE IF EXISTS `tax_filing`;
CREATE TABLE `tax_filing` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '申报记录 ID',
  `filing_no` VARCHAR(50) NOT NULL COMMENT '申报编号',
  `merchant_id` BIGINT DEFAULT NULL COMMENT '商家 ID（NULL 表示平台申报）',
  `filing_type` ENUM('vat', 'income_tax', 'business_tax', 'stamp_duty', 'individual_income_tax', 'other') NOT NULL COMMENT '申报税种',
  `filing_period_type` ENUM('monthly', 'quarterly', 'yearly', 'special') NOT NULL COMMENT '申报周期类型',
  `filing_period_start` DATE NOT NULL COMMENT '申报周期开始日期',
  `filing_period_end` DATE NOT NULL COMMENT '申报周期结束日期',
  `fiscal_year` INT NOT NULL COMMENT '会计年度',
  `fiscal_month` INT DEFAULT NULL COMMENT '会计月份',
  `fiscal_quarter` INT DEFAULT NULL COMMENT '会计季度',
  `total_revenue` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '总收入',
  `taxable_revenue` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '应税收入',
  `non_taxable_revenue` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '非应税收入',
  `tax_rate` DECIMAL(5,4) NOT NULL DEFAULT 0.0000 COMMENT '税率',
  `tax_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '应缴税额',
  `deductible_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '可抵扣金额',
  `input_tax_credit` DECIMAL(12,2) DEFAULT 0.00 COMMENT '进项税额抵扣',
  `output_tax` DECIMAL(12,2) DEFAULT 0.00 COMMENT '销项税额',
  `actual_tax_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '实际应缴税额',
  `paid_tax_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '已缴税额',
  `unpaid_tax_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '未缴税额',
  `overdue_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '滞纳金',
  `tax_authority` VARCHAR(100) DEFAULT NULL COMMENT '税务机关',
  `tax_declaration_no` VARCHAR(100) DEFAULT NULL COMMENT '税务申报号',
  `taxpayer_id` VARCHAR(50) DEFAULT NULL COMMENT '纳税人识别号',
  `taxpayer_name` VARCHAR(200) DEFAULT NULL COMMENT '纳税人名称',
  `filing_status` ENUM('draft', 'pending', 'submitted', 'under_review', 'approved', 'rejected', 'paid', 'cancelled') NOT NULL DEFAULT 'draft' COMMENT '申报状态',
  `payment_status` ENUM('unpaid', 'partial', 'paid', 'overdue') NOT NULL DEFAULT 'unpaid' COMMENT '缴款状态',
  `payment_method` ENUM('bank_transfer', 'online', 'other') DEFAULT NULL COMMENT '缴款方式',
  `payment_voucher` VARCHAR(500) DEFAULT NULL COMMENT '缴款凭证',
  `submitted_at` DATETIME DEFAULT NULL COMMENT '提交时间',
  `submitted_by` BIGINT DEFAULT NULL COMMENT '提交人 ID',
  `reviewed_at` DATETIME DEFAULT NULL COMMENT '审核时间',
  `reviewed_by` BIGINT DEFAULT NULL COMMENT '审核人 ID',
  `review_comment` TEXT DEFAULT NULL COMMENT '审核意见',
  `approved_at` DATETIME DEFAULT NULL COMMENT '批准时间',
  `approved_by` BIGINT DEFAULT NULL COMMENT '批准人 ID',
  `paid_at` DATETIME DEFAULT NULL COMMENT '缴税时间',
  `due_date` DATE DEFAULT NULL COMMENT '应缴日期',
  `attachment_urls` JSON DEFAULT NULL COMMENT '附件 URL 数组',
  `filing_data` JSON DEFAULT NULL COMMENT '申报数据 JSON',
  `remark` TEXT DEFAULT NULL COMMENT '备注',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_filing_no` (`filing_no`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_filing_type` (`filing_type`),
  INDEX `idx_filing_period_type` (`filing_period_type`),
  INDEX `idx_filing_period` (`filing_period_start`, `filing_period_end`),
  INDEX `idx_fiscal_year_month` (`fiscal_year`, `fiscal_month`),
  INDEX `idx_fiscal_quarter` (`fiscal_year`, `fiscal_quarter`),
  INDEX `idx_filing_status` (`filing_status`),
  INDEX `idx_payment_status` (`payment_status`),
  INDEX `idx_tax_declaration_no` (`tax_declaration_no`),
  INDEX `idx_taxpayer_id` (`taxpayer_id`),
  INDEX `idx_submitted_at` (`submitted_at`),
  INDEX `idx_due_date` (`due_date`),
  INDEX `idx_is_deleted` (`is_deleted`),
  INDEX `idx_created_at` (`created_at`),
  CONSTRAINT `fk_tax_filing_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='税务申报表';

-- =====================================================
-- 第四部分：插入初始数据
-- Part 4: Insert Initial Data
-- =====================================================

-- 插入平台营收类型配置示例
INSERT INTO `platform_revenue` (`revenue_no`, `revenue_date`, `revenue_type`, `revenue_category`, `revenue_amount`, `net_revenue`, `fiscal_year`, `fiscal_month`, `fiscal_quarter`, `remark`) VALUES
('REV-20260427-001', '2026-04-27', 'other', 'other', 0.00, 0.00, 2026, 4, 2, '平台营收初始化记录');

-- 插入税务申报模板示例
INSERT INTO `tax_filing` (`filing_no`, `filing_type`, `filing_period_type`, `filing_period_start`, `filing_period_end`, `fiscal_year`, `fiscal_month`, `fiscal_quarter`, `tax_rate`, `filing_status`, `remark`) VALUES
('TAX-PLAT-202604-001', 'vat', 'monthly', '2026-04-01', '2026-04-30', 2026, 4, 2, 0.0600, 'draft', '平台增值税月报 - 2026年4月');

COMMIT;

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 第五部分：显示创建结果
-- Part 5: Display Creation Results
-- =====================================================

SELECT '========================================' AS '';
SELECT '财务管理模块数据库迁移完成！' AS '状态';
SELECT '迁移文件：V20260427_06__create_finance_tables.sql' AS '文件';
SELECT '========================================' AS '';

SELECT 
  'merchant_settlement' AS '表名',
  '商家结算表' AS '描述',
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'merchant_settlement') AS '字段数'
UNION ALL
SELECT 
  'platform_revenue' AS '表名',
  '平台营收表' AS '描述',
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'platform_revenue') AS '字段数'
UNION ALL
SELECT 
  'tax_filing' AS '表名',
  '税务申报表' AS '描述',
  (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tax_filing') AS '字段数';

SELECT '========================================' AS '';
SELECT '提示：财务管理模块已准备就绪' AS '下一步操作';
SELECT '========================================' AS '';
