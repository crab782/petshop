-- =====================================================
-- 订单与支付中枢系统 - 数据库迁移脚本
-- 版本：V2026.05.01.001
-- 创建时间：2026-05-01
-- 说明：创建订单中枢系统所有表结构
-- =====================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. 统一订单表 (order_unified)
-- =====================================================
DROP TABLE IF EXISTS `order_unified`;
CREATE TABLE `order_unified` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '订单 ID',
  `order_no` VARCHAR(32) NOT NULL COMMENT '订单号 (类型标识 2 位 + 日期 8 位 + 时间戳 10 位 + 随机数 4 位)',
  `order_type` VARCHAR(20) NOT NULL COMMENT '订单类型 (APPOINTMENT/PRODUCT/MIXED)',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `total_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '订单总金额',
  `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING_PAYMENT' COMMENT '订单状态',
  `payment_method` VARCHAR(20) COMMENT '支付方式',
  `escrow_status` VARCHAR(20) NOT NULL DEFAULT 'NONE' COMMENT '托管状态 (NONE/FROZEN/RELEASED)',
  `distribution_status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT '分账状态 (PENDING/CALCULATED/DISTRIBUTED/FAILED)',
  `transaction_id` VARCHAR(64) COMMENT '支付交易流水号',
  `paid_at` DATETIME COMMENT '支付时间',
  `completed_at` DATETIME COMMENT '完成时间',
  `cancelled_at` DATETIME COMMENT '取消时间',
  `remark` VARCHAR(500) COMMENT '订单备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_no` (`order_no`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_status` (`status`),
  KEY `idx_order_type` (`order_type`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='统一订单表';

-- =====================================================
-- 2. 订单明细表 (order_item)
-- =====================================================
DROP TABLE IF EXISTS `order_item`;
CREATE TABLE `order_item` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '明细 ID',
  `order_id` INT NOT NULL COMMENT '订单 ID',
  `item_type` VARCHAR(20) NOT NULL COMMENT '商品类型 (SERVICE/PRODUCT)',
  `item_id` INT NOT NULL COMMENT '商品 ID(服务 ID 或商品 ID)',
  `quantity` INT NOT NULL DEFAULT 1 COMMENT '数量',
  `price` DECIMAL(10,2) NOT NULL COMMENT '单价',
  `subtotal` DECIMAL(10,2) NOT NULL COMMENT '小计金额',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_item_type` (`item_type`),
  KEY `idx_item_id` (`item_id`),
  CONSTRAINT `fk_order_item_order` FOREIGN KEY (`order_id`) REFERENCES `order_unified` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单明细表';

-- =====================================================
-- 3. 托管账户表 (escrow_account)
-- =====================================================
DROP TABLE IF EXISTS `escrow_account`;
CREATE TABLE `escrow_account` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '账户 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `merchant_id` INT COMMENT '商家 ID(与 user_id 互斥)',
  `account_type` VARCHAR(20) NOT NULL COMMENT '账户类型 (USER/MERCHANT/PLATFORM)',
  `balance` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '可用余额',
  `frozen_balance` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '冻结余额',
  `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' COMMENT '账户状态 (ACTIVE/FROZEN/CLOSED)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_id` (`user_id`),
  UNIQUE KEY `uk_merchant_id` (`merchant_id`),
  KEY `idx_account_type` (`account_type`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='托管账户表';

-- =====================================================
-- 4. 托管流水表 (escrow_transaction)
-- =====================================================
DROP TABLE IF EXISTS `escrow_transaction`;
CREATE TABLE `escrow_transaction` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '流水 ID',
  `account_id` INT NOT NULL COMMENT '账户 ID',
  `transaction_type` VARCHAR(20) NOT NULL COMMENT '交易类型 (FREEZE/UNFREEZE/TRANSFER_IN/TRANSFER_OUT/REFUND/DISTRIBUTION)',
  `amount` DECIMAL(10,2) NOT NULL COMMENT '交易金额',
  `balance_before` DECIMAL(10,2) NOT NULL COMMENT '交易前余额',
  `balance_after` DECIMAL(10,2) NOT NULL COMMENT '交易后余额',
  `related_order_id` INT COMMENT '关联订单 ID',
  `description` VARCHAR(500) COMMENT '交易描述',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_account_id` (`account_id`),
  KEY `idx_transaction_type` (`transaction_type`),
  KEY `idx_related_order` (`related_order_id`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_escrow_transaction_account` FOREIGN KEY (`account_id`) REFERENCES `escrow_account` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='托管流水表';

-- =====================================================
-- 5. 分账规则表 (distribution_rule)
-- =====================================================
DROP TABLE IF EXISTS `distribution_rule`;
CREATE TABLE `distribution_rule` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '规则 ID',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `rule_type` VARCHAR(20) NOT NULL COMMENT '规则类型 (GLOBAL/MERCHANT/CATEGORY)',
  `platform_rate` DECIMAL(5,4) NOT NULL DEFAULT 0.0500 COMMENT '平台抽佣比例 (0.0500=5%)',
  `merchant_rate` DECIMAL(5,4) NOT NULL DEFAULT 0.9500 COMMENT '商家结算比例 (0.9500=95%)',
  `other_rules` TEXT COMMENT '其他规则 (JSON 格式)',
  `priority` INT NOT NULL DEFAULT 0 COMMENT '优先级 (数字越大优先级越高)',
  `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' COMMENT '状态 (ACTIVE/INACTIVE)',
  `effective_at` DATETIME COMMENT '生效时间',
  `expires_at` DATETIME COMMENT '失效时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_rule_type` (`rule_type`),
  KEY `idx_status` (`status`),
  KEY `idx_priority` (`priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分账规则表';

-- =====================================================
-- 6. 分账记录表 (distribution_record)
-- =====================================================
DROP TABLE IF EXISTS `distribution_record`;
CREATE TABLE `distribution_record` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '分账记录 ID',
  `order_id` INT NOT NULL COMMENT '订单 ID',
  `rule_id` INT COMMENT '使用的分账规则 ID',
  `platform_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '平台分账金额',
  `merchant_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '商家分账金额',
  `other_amounts` TEXT COMMENT '其他方分账金额 (JSON 格式)',
  `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT '分账状态 (PENDING/CALCULATED/DISTRIBUTED/FAILED)',
  `distributed_at` DATETIME COMMENT '分账执行时间',
  `failure_reason` VARCHAR(500) COMMENT '失败原因',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_rule_id` (`rule_id`),
  KEY `idx_status` (`status`),
  KEY `idx_distributed_at` (`distributed_at`),
  CONSTRAINT `fk_distribution_record_order` FOREIGN KEY (`order_id`) REFERENCES `order_unified` (`id`),
  CONSTRAINT `fk_distribution_record_rule` FOREIGN KEY (`rule_id`) REFERENCES `distribution_rule` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分账记录表';

-- =====================================================
-- 7. 退款申请表 (refund_application)
-- =====================================================
DROP TABLE IF EXISTS `refund_application`;
CREATE TABLE `refund_application` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '退款申请 ID',
  `order_id` INT NOT NULL COMMENT '订单 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `refund_type` VARCHAR(20) NOT NULL COMMENT '退款类型 (FULL/PARTIAL)',
  `refund_amount` DECIMAL(10,2) NOT NULL COMMENT '退款金额',
  `reason` VARCHAR(500) NOT NULL COMMENT '退款原因',
  `evidence` TEXT COMMENT '证据图片 (JSON 数组)',
  `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT '退款状态 (PENDING/AUTO_APPROVED/MANUAL_REVIEW/APPROVED/REJECTED/REFUNDED)',
  `review_result` TEXT COMMENT '审核结果 (JSON 格式)',
  `reviewer_id` INT COMMENT '审核人 ID',
  `reviewed_at` DATETIME COMMENT '审核时间',
  `refunded_at` DATETIME COMMENT '退款完成时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_refund_application_order` FOREIGN KEY (`order_id`) REFERENCES `order_unified` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='退款申请表';

-- =====================================================
-- 8. 退款流水表 (refund_transaction)
-- =====================================================
DROP TABLE IF EXISTS `refund_transaction`;
CREATE TABLE `refund_transaction` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '退款流水 ID',
  `refund_id` INT NOT NULL COMMENT '退款申请 ID',
  `transaction_id` VARCHAR(64) NOT NULL COMMENT '支付交易流水号',
  `amount` DECIMAL(10,2) NOT NULL COMMENT '退款金额',
  `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT '退款状态 (PENDING/PROCESSING/SUCCESS/FAILED)',
  `refund_method` VARCHAR(20) COMMENT '退款方式 (ORIGINAL/BALANCE)',
  `failure_reason` VARCHAR(500) COMMENT '失败原因',
  `refunded_at` DATETIME COMMENT '退款成功时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_refund_id` (`refund_id`),
  KEY `idx_transaction_id` (`transaction_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_refund_transaction_refund` FOREIGN KEY (`refund_id`) REFERENCES `refund_application` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='退款流水表';

-- =====================================================
-- 9. 发票申请表 (invoice_application)
-- =====================================================
DROP TABLE IF EXISTS `invoice_application`;
CREATE TABLE `invoice_application` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '发票申请 ID',
  `order_id` INT NOT NULL COMMENT '订单 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `invoice_type` VARCHAR(20) NOT NULL COMMENT '发票类型 (ELECTRONIC_NORMAL/ELECTRONIC_SPECIAL/PAPER)',
  `title` VARCHAR(200) NOT NULL COMMENT '发票抬头',
  `tax_number` VARCHAR(50) NOT NULL COMMENT '税号',
  `amount` DECIMAL(10,2) NOT NULL COMMENT '发票金额',
  `email` VARCHAR(100) COMMENT '接收邮箱',
  `phone` VARCHAR(20) COMMENT '接收手机号',
  `address` VARCHAR(200) COMMENT '邮寄地址 (纸质发票)',
  `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT '申请状态 (PENDING/APPROVED/REJECTED/ISSUED/SENT/COMPLETED)',
  `reject_reason` VARCHAR(500) COMMENT '拒绝原因',
  `reviewer_id` INT COMMENT '审核人 ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_invoice_type` (`invoice_type`),
  CONSTRAINT `fk_invoice_application_order` FOREIGN KEY (`order_id`) REFERENCES `order_unified` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='发票申请表';

-- =====================================================
-- 10. 发票表 (invoice)
-- =====================================================
DROP TABLE IF EXISTS `invoice`;
CREATE TABLE `invoice` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '发票 ID',
  `application_id` INT NOT NULL COMMENT '发票申请 ID',
  `invoice_code` VARCHAR(20) NOT NULL COMMENT '发票代码',
  `invoice_number` VARCHAR(20) NOT NULL COMMENT '发票号码',
  `pdf_url` VARCHAR(500) COMMENT 'PDF 文件 URL',
  `issued_at` DATETIME COMMENT '开具时间',
  `sent_at` DATETIME COMMENT '发送时间',
  `sent_method` VARCHAR(20) COMMENT '发送方式 (EMAIL/SMS)',
  `download_count` INT NOT NULL DEFAULT 0 COMMENT '下载次数',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_invoice_code_number` (`invoice_code`, `invoice_number`),
  KEY `idx_application_id` (`application_id`),
  KEY `idx_issued_at` (`issued_at`),
  CONSTRAINT `fk_invoice_application` FOREIGN KEY (`application_id`) REFERENCES `invoice_application` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='发票表';

-- =====================================================
-- 11. 初始化数据
-- =====================================================

-- 插入默认分账规则 (平台抽佣 5%, 商家结算 95%)
INSERT INTO `distribution_rule` (`rule_name`, `rule_type`, `platform_rate`, `merchant_rate`, `priority`, `status`, `effective_at`) 
VALUES ('默认分账规则', 'GLOBAL', 0.0500, 0.9500, 0, 'ACTIVE', NOW());

-- 插入测试用托管账户 (平台账户)
INSERT INTO `escrow_account` (`user_id`, `merchant_id`, `account_type`, `balance`, `frozen_balance`, `status`) 
VALUES (1, NULL, 'PLATFORM', 0.00, 0.00, 'ACTIVE');

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 完成提示
-- =====================================================
SELECT '订单与支付中枢系统表结构创建成功!' AS status;
SELECT '共创建 10 张表:' AS tables;
SELECT '1. order_unified - 统一订单表' AS table1;
SELECT '2. order_item - 订单明细表' AS table2;
SELECT '3. escrow_account - 托管账户表' AS table3;
SELECT '4. escrow_transaction - 托管流水表' AS table4;
SELECT '5. distribution_rule - 分账规则表' AS table5;
SELECT '6. distribution_record - 分账记录表' AS table6;
SELECT '7. refund_application - 退款申请表' AS table7;
SELECT '8. refund_transaction - 退款流水表' AS table8;
SELECT '9. invoice_application - 发票申请表' AS table9;
SELECT '10. invoice - 发票表' AS table10;
