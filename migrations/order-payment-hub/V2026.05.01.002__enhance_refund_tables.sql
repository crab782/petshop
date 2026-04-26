-- =====================================================
-- 退款仲裁系统增强 - 数据库迁移脚本
-- 版本：V2026.05.01.002
-- 创建时间：2026-05-01
-- 说明：增强退款申请表和退款流水表结构，支持完整的仲裁流程
-- =====================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. 增强退款申请表 (refund_application)
-- =====================================================
ALTER TABLE `refund_application` 
ADD COLUMN `refund_no` VARCHAR(32) NOT NULL COMMENT '退款单号' AFTER `id`,
ADD COLUMN `order_type` VARCHAR(20) NOT NULL COMMENT '订单类型 (PRODUCT_ORDER/APPOINTMENT)' AFTER `refund_no`,
ADD COLUMN `order_no` VARCHAR(32) COMMENT '订单号' AFTER `order_id`,
ADD COLUMN `original_amount` DECIMAL(10,2) COMMENT '原订单金额' AFTER `refund_amount`,
ADD COLUMN `reason_type` VARCHAR(50) COMMENT '退款原因类型' AFTER `reason`,
ADD COLUMN `description` TEXT COMMENT '详细描述' AFTER `evidence`,
ADD COLUMN `priority_level` VARCHAR(20) DEFAULT 'NORMAL' COMMENT '优先级 (LOW/NORMAL/HIGH/URGENT)' AFTER `status`,
ADD COLUMN `auto_review_result` VARCHAR(20) COMMENT '自动审核结果' AFTER `priority_level`,
ADD COLUMN `auto_review_reason` VARCHAR(500) COMMENT '自动审核原因' AFTER `auto_review_result`,
ADD COLUMN `arbitrator_id` INT COMMENT '仲裁人 ID' AFTER `reviewed_at`,
ADD COLUMN `arbitrator_name` VARCHAR(100) COMMENT '仲裁人姓名' AFTER `arbitrator_id`,
ADD COLUMN `assigned_at` DATETIME COMMENT '指派时间' AFTER `arbitrator_name`,
ADD COLUMN `decision_result` VARCHAR(20) COMMENT '仲裁结果' AFTER `assigned_at`,
ADD COLUMN `decision_reason` VARCHAR(500) COMMENT '仲裁原因' AFTER `decision_result`,
ADD COLUMN `decided_at` DATETIME COMMENT '仲裁时间' AFTER `decision_reason`,
ADD COLUMN `refund_method` VARCHAR(20) DEFAULT 'ORIGINAL' COMMENT '退款方式 (ORIGINAL/BALANCE)' AFTER `decided_at`,
ADD COLUMN `refund_transaction_id` VARCHAR(64) COMMENT '退款交易流水号' AFTER `refund_method`,
ADD COLUMN `escrow_account_id` INT COMMENT '托管账户 ID' AFTER `refunded_at`,
ADD COLUMN `completion_status` VARCHAR(20) DEFAULT 'INCOMPLETE' COMMENT '完成状态 (COMPLETE/INCOMPLETE)' AFTER `escrow_account_id`,
ADD UNIQUE KEY `uk_refund_no` (`refund_no`),
ADD KEY `idx_order_type` (`order_type`),
ADD KEY `idx_order_no` (`order_no`),
ADD KEY `idx_merchant_id` (`merchant_id`),
ADD KEY `idx_priority_level` (`priority_level`),
ADD KEY `idx_auto_review_result` (`auto_review_result`),
ADD KEY `idx_arbitrator_id` (`arbitrator_id`),
ADD KEY `idx_completion_status` (`completion_status`);

-- =====================================================
-- 2. 增强退款流水表 (refund_transaction)
-- =====================================================
ALTER TABLE `refund_transaction`
ADD COLUMN `refund_no` VARCHAR(32) NOT NULL COMMENT '退款单号' AFTER `refund_id`,
ADD COLUMN `original_payment_method` VARCHAR(20) COMMENT '原支付方式' AFTER `refund_method`,
ADD COLUMN `retry_count` INT DEFAULT 0 COMMENT '重试次数' AFTER `failure_reason`,
ADD COLUMN `escrow_transaction_id` INT COMMENT '托管交易 ID' AFTER `retry_count`,
ADD COLUMN `refund_proof` VARCHAR(500) COMMENT '退款凭证' AFTER `escrow_transaction_id`,
ADD KEY `idx_refund_no` (`refund_no`);

-- =====================================================
-- 3. 创建退款配置表 (refund_config)
-- =====================================================
DROP TABLE IF EXISTS `refund_config`;
CREATE TABLE `refund_config` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '配置 ID',
  `config_key` VARCHAR(50) NOT NULL COMMENT '配置键',
  `config_value` TEXT NOT NULL COMMENT '配置值 (JSON 格式)',
  `description` VARCHAR(200) COMMENT '配置描述',
  `enabled` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否启用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_config_key` (`config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='退款配置表';

-- 插入默认退款配置
INSERT INTO `refund_config` (`config_key`, `config_value`, `description`) VALUES
('auto_review_rules', '{
  "unshippedOrder": {"enabled": true, "autoApprove": true},
  "sevenDayReturn": {"enabled": true, "days": 7, "autoApprove": true},
  "before24Hours": {"enabled": true, "hours": 24, "autoApprove": true},
  "goodCreditUser": {"enabled": true, "maxRefundCount": 2, "autoApprove": true}
}', '自动审核规则配置'),
('refund_priority_rules', '{
  "HIGH": ["amount > 1000", "vip_user"],
  "URGENT": ["complaint", "escalation"],
  "NORMAL": ["default"]
}', '退款优先级规则'),
('auto_execute_refund', '{
  "enabled": true,
  "maxAmount": 500.00,
  "conditions": ["auto_approved", "good_credit"]
}', '自动执行退款配置');

-- =====================================================
-- 4. 创建退款证据表 (refund_evidence)
-- =====================================================
DROP TABLE IF EXISTS `refund_evidence`;
CREATE TABLE `refund_evidence` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '证据 ID',
  `refund_id` INT NOT NULL COMMENT '退款申请 ID',
  `evidence_type` VARCHAR(20) NOT NULL COMMENT '证据类型 (IMAGE/VIDEO/DOCUMENT/MESSAGE)',
  `evidence_url` VARCHAR(500) NOT NULL COMMENT '证据 URL',
  `description` VARCHAR(500) COMMENT '证据描述',
  `submitted_by` INT NOT NULL COMMENT '提交人 ID',
  `submitted_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '提交时间',
  PRIMARY KEY (`id`),
  KEY `idx_refund_id` (`refund_id`),
  KEY `idx_evidence_type` (`evidence_type`),
  KEY `idx_submitted_by` (`submitted_by`),
  CONSTRAINT `fk_refund_evidence_refund` FOREIGN KEY (`refund_id`) REFERENCES `refund_application` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='退款证据表';

-- =====================================================
-- 5. 创建退款仲裁记录表 (refund_arbitration)
-- =====================================================
DROP TABLE IF EXISTS `refund_arbitration`;
CREATE TABLE `refund_arbitration` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '仲裁记录 ID',
  `refund_id` INT NOT NULL COMMENT '退款申请 ID',
  `arbitrator_id` INT NOT NULL COMMENT '仲裁人 ID',
  `action_type` VARCHAR(20) NOT NULL COMMENT '操作类型 (ASSIGN/SUBMIT_EVIDENCE/SUBMIT_DECISION/ESCALATE)',
  `action_content` TEXT COMMENT '操作内容 (JSON 格式)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_refund_id` (`refund_id`),
  KEY `idx_arbitrator_id` (`arbitrator_id`),
  KEY `idx_action_type` (`action_type`),
  CONSTRAINT `fk_refund_arbitration_refund` FOREIGN KEY (`refund_id`) REFERENCES `refund_application` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='退款仲裁记录表';

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 完成提示
-- =====================================================
SELECT '退款仲裁系统增强表结构创建成功!' AS status;
SELECT '共修改/创建 5 张表:' AS tables;
SELECT '1. refund_application (ALTER) - 退款申请表 (增强)' AS table1;
SELECT '2. refund_transaction (ALTER) - 退款流水表 (增强)' AS table2;
SELECT '3. refund_config (CREATE) - 退款配置表' AS table3;
SELECT '4. refund_evidence (CREATE) - 退款证据表' AS table4;
SELECT '5. refund_arbitration (CREATE) - 退款仲裁记录表' AS table5;
