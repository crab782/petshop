-- =====================================================
-- 财务与结算系统数据库迁移脚本
-- Finance and Settlement System Database Migration Script
-- 
-- 版本：1.0.0
-- 创建日期：2026-04-27
-- 数据库：MySQL 8.x
-- 说明：包含结算单、结算明细、平台收入、税务报表、发票、财务流水等模块
-- =====================================================

-- 禁用外键检查
SET FOREIGN_KEY_CHECKS = 0;

-- 开启事务
START TRANSACTION;

-- 设置字符集
SET NAMES utf8mb4;

-- =====================================================
-- 第一部分：结算单表 (settlement)
-- Part 1: Settlement Table
-- =====================================================

DROP TABLE IF EXISTS `settlement`;
CREATE TABLE `settlement` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '结算单 ID',
  `settlement_no` VARCHAR(50) NOT NULL UNIQUE COMMENT '结算单号',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `settlement_period_start` DATE NOT NULL COMMENT '结算周期开始日期',
  `settlement_period_end` DATE NOT NULL COMMENT '结算周期结束日期',
  `total_order_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '订单总金额',
  `total_service_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '服务订单总金额',
  `total_product_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '商品订单总金额',
  `total_refund_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '退款总金额',
  `platform_commission` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '平台佣金',
  `commission_rate` DECIMAL(5,4) NOT NULL DEFAULT 0.0000 COMMENT '佣金比例',
  `tax_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '税费金额',
  `tax_rate` DECIMAL(5,4) NOT NULL DEFAULT 0.0000 COMMENT '税率',
  `adjustment_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '调整金额（正负）',
  `adjustment_reason` VARCHAR(500) DEFAULT NULL COMMENT '调整原因',
  `settlement_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '结算金额',
  `payment_method` ENUM('bank_transfer', 'alipay', 'wechat', 'other') DEFAULT 'bank_transfer' COMMENT '结算方式',
  `bank_account` VARCHAR(100) DEFAULT NULL COMMENT '银行账户',
  `bank_name` VARCHAR(100) DEFAULT NULL COMMENT '银行名称',
  `account_holder` VARCHAR(100) DEFAULT NULL COMMENT '账户持有人',
  `status` ENUM('pending', 'processing', 'completed', 'failed', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '结算状态',
  `order_count` INT NOT NULL DEFAULT 0 COMMENT '订单数量',
  `service_order_count` INT NOT NULL DEFAULT 0 COMMENT '服务订单数量',
  `product_order_count` INT NOT NULL DEFAULT 0 COMMENT '商品订单数量',
  `refund_count` INT NOT NULL DEFAULT 0 COMMENT '退款数量',
  `submitted_at` DATETIME DEFAULT NULL COMMENT '提交时间',
  `processed_at` DATETIME DEFAULT NULL COMMENT '处理时间',
  `completed_at` DATETIME DEFAULT NULL COMMENT '完成时间',
  `processor_id` BIGINT DEFAULT NULL COMMENT '处理人 ID',
  `remark` TEXT DEFAULT NULL COMMENT '备注',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_settlement_no` (`settlement_no`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_settlement_period` (`settlement_period_start`, `settlement_period_end`),
  INDEX `idx_submitted_at` (`submitted_at`),
  INDEX `idx_completed_at` (`completed_at`),
  INDEX `idx_processor_id` (`processor_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='结算单表';

-- =====================================================
-- 第二部分：结算明细表 (settlement_detail)
-- Part 2: Settlement Detail Table
-- =====================================================

DROP TABLE IF EXISTS `settlement_detail`;
CREATE TABLE `settlement_detail` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '结算明细 ID',
  `settlement_id` BIGINT NOT NULL COMMENT '结算单 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `order_type` ENUM('service', 'product', 'refund') NOT NULL COMMENT '订单类型',
  `order_id` BIGINT NOT NULL COMMENT '订单 ID',
  `order_no` VARCHAR(50) NOT NULL COMMENT '订单号',
  `order_amount` DECIMAL(12,2) NOT NULL COMMENT '订单金额',
  `commission_rate` DECIMAL(5,4) NOT NULL COMMENT '佣金比例',
  `commission_amount` DECIMAL(12,2) NOT NULL COMMENT '佣金金额',
  `tax_rate` DECIMAL(5,4) NOT NULL COMMENT '税率',
  `tax_amount` DECIMAL(12,2) NOT NULL COMMENT '税费金额',
  `settlement_amount` DECIMAL(12,2) NOT NULL COMMENT '结算金额',
  `order_time` DATETIME NOT NULL COMMENT '下单时间',
  `completion_time` DATETIME DEFAULT NULL COMMENT '完成时间',
  `status` ENUM('pending', 'settled', 'failed') NOT NULL DEFAULT 'pending' COMMENT '状态',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_settlement_id` (`settlement_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_order_type` (`order_type`),
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_order_no` (`order_no`),
  INDEX `idx_status` (`status`),
  INDEX `idx_order_time` (`order_time`),
  CONSTRAINT `fk_settlement_detail_settlement` FOREIGN KEY (`settlement_id`) REFERENCES `settlement` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='结算明细表';

-- =====================================================
-- 第三部分：平台收入表 (platform_income)
-- Part 3: Platform Income Table
-- =====================================================

DROP TABLE IF EXISTS `platform_income`;
CREATE TABLE `platform_income` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '平台收入 ID',
  `income_no` VARCHAR(50) NOT NULL UNIQUE COMMENT '收入编号',
  `income_type` ENUM('commission', 'service_fee', 'advertising', 'membership', 'other') NOT NULL COMMENT '收入类型',
  `source_type` ENUM('service_order', 'product_order', 'subscription', 'advertising', 'other') NOT NULL COMMENT '来源类型',
  `source_id` BIGINT DEFAULT NULL COMMENT '来源 ID',
  `merchant_id` BIGINT DEFAULT NULL COMMENT '商家 ID',
  `user_id` BIGINT DEFAULT NULL COMMENT '用户 ID',
  `order_no` VARCHAR(50) DEFAULT NULL COMMENT '订单号',
  `income_amount` DECIMAL(12,2) NOT NULL COMMENT '收入金额',
  `commission_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '佣金比例',
  `service_fee_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '服务费比例',
  `tax_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '税费金额',
  `net_income` DECIMAL(12,2) NOT NULL COMMENT '净收入',
  `payment_method` VARCHAR(50) DEFAULT NULL COMMENT '支付方式',
  `payment_channel` VARCHAR(50) DEFAULT NULL COMMENT '支付渠道',
  `transaction_no` VARCHAR(100) DEFAULT NULL COMMENT '交易流水号',
  `income_date` DATE NOT NULL COMMENT '收入日期',
  `settlement_status` ENUM('unsettled', 'settled', 'failed') NOT NULL DEFAULT 'unsettled' COMMENT '结算状态',
  `settlement_id` BIGINT DEFAULT NULL COMMENT '结算单 ID',
  `settled_at` DATETIME DEFAULT NULL COMMENT '结算时间',
  `remark` TEXT DEFAULT NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_income_no` (`income_no`),
  INDEX `idx_income_type` (`income_type`),
  INDEX `idx_source_type` (`source_type`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_order_no` (`order_no`),
  INDEX `idx_income_date` (`income_date`),
  INDEX `idx_settlement_status` (`settlement_status`),
  INDEX `idx_settlement_id` (`settlement_id`),
  INDEX `idx_transaction_no` (`transaction_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='平台收入表';

-- =====================================================
-- 第四部分：税务报表表 (tax_report)
-- Part 4: Tax Report Table
-- =====================================================

DROP TABLE IF EXISTS `tax_report`;
CREATE TABLE `tax_report` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '税务报表 ID',
  `report_no` VARCHAR(50) NOT NULL UNIQUE COMMENT '报表编号',
  `merchant_id` BIGINT DEFAULT NULL COMMENT '商家 ID（NULL 表示平台报表）',
  `report_type` ENUM('monthly', 'quarterly', 'yearly', 'special') NOT NULL COMMENT '报表类型',
  `tax_type` ENUM('vat', 'income_tax', 'business_tax', 'stamp_duty', 'other') NOT NULL COMMENT '税种',
  `report_period_start` DATE NOT NULL COMMENT '报表周期开始日期',
  `report_period_end` DATE NOT NULL COMMENT '报表周期结束日期',
  `total_revenue` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '总收入',
  `total_taxable_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '应税金额',
  `tax_rate` DECIMAL(5,4) NOT NULL COMMENT '税率',
  `tax_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '应缴税额',
  `deductible_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '可抵扣金额',
  `actual_tax_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '实际应缴税额',
  `paid_tax_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '已缴税额',
  `unpaid_tax_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '未缴税额',
  `tax_authority` VARCHAR(100) DEFAULT NULL COMMENT '税务机关',
  `tax_declaration_no` VARCHAR(100) DEFAULT NULL COMMENT '税务申报号',
  `status` ENUM('draft', 'submitted', 'approved', 'paid', 'rejected', 'cancelled') NOT NULL DEFAULT 'draft' COMMENT '状态',
  `submitted_at` DATETIME DEFAULT NULL COMMENT '提交时间',
  `approved_at` DATETIME DEFAULT NULL COMMENT '审核时间',
  `paid_at` DATETIME DEFAULT NULL COMMENT '缴税时间',
  `approver_id` BIGINT DEFAULT NULL COMMENT '审核人 ID',
  `attachment_urls` JSON DEFAULT NULL COMMENT '附件 URL 数组',
  `remark` TEXT DEFAULT NULL COMMENT '备注',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_report_no` (`report_no`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_report_type` (`report_type`),
  INDEX `idx_tax_type` (`tax_type`),
  INDEX `idx_report_period` (`report_period_start`, `report_period_end`),
  INDEX `idx_status` (`status`),
  INDEX `idx_submitted_at` (`submitted_at`),
  INDEX `idx_tax_declaration_no` (`tax_declaration_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='税务报表表';

-- =====================================================
-- 第五部分：发票表 (invoice)
-- Part 5: Invoice Table
-- =====================================================

DROP TABLE IF EXISTS `invoice`;
CREATE TABLE `invoice` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '发票 ID',
  `invoice_no` VARCHAR(50) NOT NULL UNIQUE COMMENT '发票号码',
  `invoice_code` VARCHAR(50) DEFAULT NULL COMMENT '发票代码',
  `invoice_type` ENUM('ordinary', 'special', 'electronic', 'vat_special') NOT NULL COMMENT '发票类型',
  `invoice_status` ENUM('draft', 'issued', 'delivered', 'cancelled', 'red_letter') NOT NULL DEFAULT 'draft' COMMENT '发票状态',
  `issuer_type` ENUM('platform', 'merchant') NOT NULL COMMENT '开票方类型',
  `issuer_id` BIGINT NOT NULL COMMENT '开票方 ID',
  `issuer_name` VARCHAR(200) NOT NULL COMMENT '开票方名称',
  `issuer_tax_no` VARCHAR(50) NOT NULL COMMENT '开票方税号',
  `issuer_address` VARCHAR(255) DEFAULT NULL COMMENT '开票方地址',
  `issuer_phone` VARCHAR(50) DEFAULT NULL COMMENT '开票方电话',
  `issuer_bank` VARCHAR(100) DEFAULT NULL COMMENT '开票方开户行',
  `issuer_bank_account` VARCHAR(50) DEFAULT NULL COMMENT '开票方银行账号',
  `buyer_type` ENUM('user', 'merchant', 'other') NOT NULL COMMENT '购买方类型',
  `buyer_id` BIGINT DEFAULT NULL COMMENT '购买方 ID',
  `buyer_name` VARCHAR(200) NOT NULL COMMENT '购买方名称',
  `buyer_tax_no` VARCHAR(50) DEFAULT NULL COMMENT '购买方税号',
  `buyer_address` VARCHAR(255) DEFAULT NULL COMMENT '购买方地址',
  `buyer_phone` VARCHAR(50) DEFAULT NULL COMMENT '购买方电话',
  `buyer_bank` VARCHAR(100) DEFAULT NULL COMMENT '购买方开户行',
  `buyer_bank_account` VARCHAR(50) DEFAULT NULL COMMENT '购买方银行账号',
  `order_type` ENUM('service', 'product', 'other') DEFAULT NULL COMMENT '订单类型',
  `order_id` BIGINT DEFAULT NULL COMMENT '订单 ID',
  `order_no` VARCHAR(50) DEFAULT NULL COMMENT '订单号',
  `total_amount` DECIMAL(12,2) NOT NULL COMMENT '价税合计',
  `amount_without_tax` DECIMAL(12,2) NOT NULL COMMENT '不含税金额',
  `tax_amount` DECIMAL(12,2) NOT NULL COMMENT '税额',
  `tax_rate` DECIMAL(5,4) NOT NULL COMMENT '税率',
  `currency` VARCHAR(10) DEFAULT 'CNY' COMMENT '货币',
  `invoice_items` JSON DEFAULT NULL COMMENT '发票明细项 JSON',
  `issue_date` DATE DEFAULT NULL COMMENT '开票日期',
  `issued_at` DATETIME DEFAULT NULL COMMENT '开票时间',
  `delivered_at` DATETIME DEFAULT NULL COMMENT '交付时间',
  `cancelled_at` DATETIME DEFAULT NULL COMMENT '作废时间',
  `cancel_reason` VARCHAR(500) DEFAULT NULL COMMENT '作废原因',
  `red_letter_invoice_no` VARCHAR(50) DEFAULT NULL COMMENT '红字发票号',
  `original_invoice_id` BIGINT DEFAULT NULL COMMENT '原发票 ID（红字发票）',
  `pdf_url` VARCHAR(500) DEFAULT NULL COMMENT 'PDF 文件 URL',
  `image_url` VARCHAR(500) DEFAULT NULL COMMENT '图片文件 URL',
  `remark` TEXT DEFAULT NULL COMMENT '备注',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_invoice_no` (`invoice_no`),
  INDEX `idx_invoice_code` (`invoice_code`),
  INDEX `idx_invoice_type` (`invoice_type`),
  INDEX `idx_invoice_status` (`invoice_status`),
  INDEX `idx_issuer_type` (`issuer_type`),
  INDEX `idx_issuer_id` (`issuer_id`),
  INDEX `idx_buyer_type` (`buyer_type`),
  INDEX `idx_buyer_id` (`buyer_id`),
  INDEX `idx_order_no` (`order_no`),
  INDEX `idx_issue_date` (`issue_date`),
  INDEX `idx_issued_at` (`issued_at`),
  INDEX `idx_original_invoice_id` (`original_invoice_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='发票表';

-- =====================================================
-- 第六部分：财务流水表 (finance_transaction)
-- Part 6: Finance Transaction Table
-- =====================================================

DROP TABLE IF EXISTS `finance_transaction`;
CREATE TABLE `finance_transaction` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '财务流水 ID',
  `transaction_no` VARCHAR(50) NOT NULL UNIQUE COMMENT '流水号',
  `transaction_type` ENUM('income', 'expense', 'transfer', 'refund', 'withdrawal', 'deposit', 'settlement', 'other') NOT NULL COMMENT '交易类型',
  `account_type` ENUM('platform', 'merchant', 'user', 'escrow', 'bank', 'alipay', 'wechat', 'other') NOT NULL COMMENT '账户类型',
  `account_id` BIGINT NOT NULL COMMENT '账户 ID',
  `account_name` VARCHAR(200) NOT NULL COMMENT '账户名称',
  `counter_account_type` ENUM('platform', 'merchant', 'user', 'escrow', 'bank', 'alipay', 'wechat', 'other') DEFAULT NULL COMMENT '对方账户类型',
  `counter_account_id` BIGINT DEFAULT NULL COMMENT '对方账户 ID',
  `counter_account_name` VARCHAR(200) DEFAULT NULL COMMENT '对方账户名称',
  `amount` DECIMAL(12,2) NOT NULL COMMENT '交易金额',
  `balance_before` DECIMAL(12,2) NOT NULL COMMENT '交易前余额',
  `balance_after` DECIMAL(12,2) NOT NULL COMMENT '交易后余额',
  `currency` VARCHAR(10) DEFAULT 'CNY' COMMENT '货币',
  `source_type` ENUM('order', 'refund', 'settlement', 'withdrawal', 'deposit', 'transfer', 'commission', 'fee', 'other') DEFAULT NULL COMMENT '来源类型',
  `source_id` BIGINT DEFAULT NULL COMMENT '来源 ID',
  `source_no` VARCHAR(50) DEFAULT NULL COMMENT '来源单号',
  `order_no` VARCHAR(50) DEFAULT NULL COMMENT '订单号',
  `payment_method` VARCHAR(50) DEFAULT NULL COMMENT '支付方式',
  `payment_channel` VARCHAR(50) DEFAULT NULL COMMENT '支付渠道',
  `third_party_transaction_no` VARCHAR(100) DEFAULT NULL COMMENT '第三方交易流水号',
  `status` ENUM('pending', 'processing', 'success', 'failed', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '交易状态',
  `transaction_time` DATETIME NOT NULL COMMENT '交易时间',
  `completed_at` DATETIME DEFAULT NULL COMMENT '完成时间',
  `failure_reason` VARCHAR(500) DEFAULT NULL COMMENT '失败原因',
  `merchant_id` BIGINT DEFAULT NULL COMMENT '商家 ID',
  `user_id` BIGINT DEFAULT NULL COMMENT '用户 ID',
  `operator_id` BIGINT DEFAULT NULL COMMENT '操作人 ID',
  `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP 地址',
  `device_info` VARCHAR(255) DEFAULT NULL COMMENT '设备信息',
  `location` VARCHAR(255) DEFAULT NULL COMMENT '地理位置',
  `remark` TEXT DEFAULT NULL COMMENT '备注',
  `extra_data` JSON DEFAULT NULL COMMENT '扩展数据',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `idx_transaction_no` (`transaction_no`),
  INDEX `idx_transaction_type` (`transaction_type`),
  INDEX `idx_account_type` (`account_type`),
  INDEX `idx_account_id` (`account_id`),
  INDEX `idx_counter_account_type` (`counter_account_type`),
  INDEX `idx_counter_account_id` (`counter_account_id`),
  INDEX `idx_source_type` (`source_type`),
  INDEX `idx_source_no` (`source_no`),
  INDEX `idx_order_no` (`order_no`),
  INDEX `idx_status` (`status`),
  INDEX `idx_transaction_time` (`transaction_time`),
  INDEX `idx_completed_at` (`completed_at`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_operator_id` (`operator_id`),
  INDEX `idx_third_party_transaction_no` (`third_party_transaction_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='财务流水表';

-- =====================================================
-- 第七部分：插入初始数据
-- Part 7: Insert Initial Data
-- =====================================================

-- 插入默认税率配置
INSERT INTO `tax_report` (`report_no`, `merchant_id`, `report_type`, `tax_type`, `report_period_start`, `report_period_end`, `tax_rate`, `status`, `remark`) VALUES
('TAX-PLAT-202604-001', NULL, 'monthly', 'vat', '2026-04-01', '2026-04-30', 0.0600, 'draft', '平台增值税月报 - 2026年4月');

-- 提交事务
COMMIT;

-- 恢复外键检查
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 第八部分：显示创建结果
-- Part 8: Display Creation Results
-- =====================================================

SELECT '========================================' AS '';
SELECT '财务与结算系统数据库迁移完成！' AS '状态';
SELECT '========================================' AS '';

-- 显示各表记录数
SELECT '表名' AS 'table_name', '记录数' AS 'row_count' FROM dual WHERE 1=0
UNION ALL
SELECT 'settlement', CAST(COUNT(*) AS CHAR) FROM settlement
UNION ALL
SELECT 'settlement_detail', CAST(COUNT(*) AS CHAR) FROM settlement_detail
UNION ALL
SELECT 'platform_income', CAST(COUNT(*) AS CHAR) FROM platform_income
UNION ALL
SELECT 'tax_report', CAST(COUNT(*) AS CHAR) FROM tax_report
UNION ALL
SELECT 'invoice', CAST(COUNT(*) AS CHAR) FROM invoice
UNION ALL
SELECT 'finance_transaction', CAST(COUNT(*) AS CHAR) FROM finance_transaction;

SELECT '========================================' AS '';
SELECT '提示：财务与结算系统已准备就绪' AS '下一步操作';
SELECT '========================================' AS '';
