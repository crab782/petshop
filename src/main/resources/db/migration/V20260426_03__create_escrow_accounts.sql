-- 托管账户模块数据库迁移脚本
-- 创建时间：2026-04-26
-- 说明：创建托管账户相关表并更新现有订单表

-- 1. 创建托管账户表
CREATE TABLE IF NOT EXISTS `escrow_account` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '账户 ID',
    `user_id` INT COMMENT '用户 ID',
    `merchant_id` INT COMMENT '商家 ID',
    `account_type` VARCHAR(20) NOT NULL COMMENT '账户类型 (USER/MERCHANT)',
    `balance` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '账户余额',
    `frozen_balance` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '冻结余额',
    `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' COMMENT '账户状态 (ACTIVE/FROZEN/CLOSED)',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_merchant_id` (`merchant_id`),
    INDEX `idx_account_type` (`account_type`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='托管账户表';

-- 2. 创建托管流水表
CREATE TABLE IF NOT EXISTS `escrow_transaction` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '交易 ID',
    `account_id` INT NOT NULL COMMENT '账户 ID',
    `transaction_type` VARCHAR(20) NOT NULL COMMENT '交易类型 (TRANSFER_IN/TRANSFER_OUT/FREEZE/UNFREEZE/RELEASE)',
    `amount` DECIMAL(10, 2) NOT NULL COMMENT '交易金额',
    `balance_before` DECIMAL(10, 2) NOT NULL COMMENT '交易前余额',
    `balance_after` DECIMAL(10, 2) NOT NULL COMMENT '交易后余额',
    `related_order_id` INT COMMENT '关联订单 ID',
    `description` VARCHAR(255) COMMENT '交易描述',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX `idx_account_id` (`account_id`),
    INDEX `idx_order_id` (`related_order_id`),
    INDEX `idx_transaction_type` (`transaction_type`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='托管流水表';

-- 3. 更新 product_order 表添加 escrow_status 字段
ALTER TABLE `product_order` 
ADD COLUMN `escrow_status` VARCHAR(20) DEFAULT 'NONE' COMMENT '托管状态 (NONE/IN_ESCROW/RELEASED)' AFTER `status`;

-- 4. 更新 appointment 表添加 escrow_status 字段
ALTER TABLE `appointment` 
ADD COLUMN `escrow_status` VARCHAR(20) DEFAULT 'NONE' COMMENT '托管状态 (NONE/IN_ESCROW/RELEASED)' AFTER `status`;

-- 5. 更新分账记录表（如已存在则跳过）
CREATE TABLE IF NOT EXISTS `distribution_record` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '分账记录 ID',
    `order_id` INT NOT NULL COMMENT '订单 ID',
    `rule_id` INT COMMENT '分账规则 ID',
    `platform_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '平台金额',
    `merchant_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '商家金额',
    `other_amounts` VARCHAR(500) COMMENT '其他分账金额 (JSON 格式)',
    `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT '分账状态 (PENDING/SUCCESS/FAILED)',
    `distributed_at` TIMESTAMP NULL COMMENT '分账时间',
    `failure_reason` VARCHAR(255) COMMENT '失败原因',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX `idx_order_id` (`order_id`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分账记录表';

-- 6. 更新分账规则表（如已存在则跳过）
CREATE TABLE IF NOT EXISTS `distribution_rule` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '规则 ID',
    `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
    `rule_type` VARCHAR(20) NOT NULL COMMENT '规则类型 (PRODUCT/SERVICE)',
    `platform_rate` DECIMAL(5, 4) NOT NULL DEFAULT 0.0000 COMMENT '平台费率',
    `merchant_rate` DECIMAL(5, 4) NOT NULL DEFAULT 1.0000 COMMENT '商家费率',
    `other_rules` VARCHAR(500) COMMENT '其他规则 (JSON 格式)',
    `priority` INT NOT NULL DEFAULT 0 COMMENT '优先级',
    `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' COMMENT '状态 (ACTIVE/INACTIVE)',
    `effective_at` TIMESTAMP NULL COMMENT '生效时间',
    `expires_at` TIMESTAMP NULL COMMENT '失效时间',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX `idx_rule_type` (`rule_type`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分账规则表';

-- 7. 插入默认分账规则
INSERT INTO `distribution_rule` (`rule_name`, `rule_type`, `platform_rate`, `merchant_rate`, `priority`, `status`) 
VALUES 
    ('商品订单默认规则', 'PRODUCT', 0.0100, 0.9900, 1, 'ACTIVE'),
    ('服务订单默认规则', 'SERVICE', 0.0200, 0.9800, 1, 'ACTIVE')
ON DUPLICATE KEY UPDATE `updated_at` = CURRENT_TIMESTAMP;

-- 8. 添加外键约束（可选，根据实际需求决定是否启用）
-- ALTER TABLE `escrow_account` ADD CONSTRAINT `fk_escrow_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`);
-- ALTER TABLE `escrow_account` ADD CONSTRAINT `fk_escrow_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`);
-- ALTER TABLE `escrow_transaction` ADD CONSTRAINT `fk_escrow_account` FOREIGN KEY (`account_id`) REFERENCES `escrow_account`(`id`);

-- 9. 添加索引以提升查询性能
CREATE INDEX IF NOT EXISTS `idx_product_order_escrow` ON `product_order` (`escrow_status`, `status`);
CREATE INDEX IF NOT EXISTS `idx_appointment_escrow` ON `appointment` (`escrow_status`, `status`);

-- 10. 初始化现有商家账户（可选，根据需要执行）
-- INSERT INTO `escrow_account` (`merchant_id`, `account_type`, `balance`, `frozen_balance`, `status`)
-- SELECT `id`, 'MERCHANT', 0.00, 0.00, 'ACTIVE' FROM `merchant` WHERE `status` = 'approved'
-- ON DUPLICATE KEY UPDATE `updated_at` = CURRENT_TIMESTAMP;

-- 迁移完成
-- 注意：
-- 1. 生产环境执行前请先在测试环境验证
-- 2. 建议在业务低峰期执行
-- 3. 执行前请备份数据库
-- 4. 外键约束根据实际情况决定是否启用
