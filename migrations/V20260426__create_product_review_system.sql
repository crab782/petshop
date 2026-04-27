-- ============================================================
-- 数据库迁移脚本：商品评价系统 (Product Review System)
-- 文件：V20260426__create_product_review_system.sql
-- 说明：创建商品评价、评价回复、评价标签、图片审核等表结构
-- ============================================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- ============================================================
-- 1. 创建 product_review 表 - 商品评价表
-- ============================================================
DROP TABLE IF EXISTS `product_review`;
CREATE TABLE `product_review` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '评价 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `product_id` INT NOT NULL COMMENT '商品 ID',
  `order_id` INT NOT NULL COMMENT '订单 ID',
  `order_item_id` INT DEFAULT NULL COMMENT '订单明细 ID',
  `rating` INT NOT NULL COMMENT '评分 (1-5)',
  `content` TEXT COMMENT '评价内容',
  `images` JSON DEFAULT NULL COMMENT '评价图片 (JSON 数组)',
  `video_url` VARCHAR(500) DEFAULT NULL COMMENT '评价视频 URL',
  `is_anonymous` TINYINT(1) DEFAULT 0 COMMENT '是否匿名评价',
  `status` ENUM('pending', 'approved', 'rejected', 'deleted') DEFAULT 'pending' COMMENT '评价状态',
  `reply_content` TEXT DEFAULT NULL COMMENT '商家回复内容',
  `reply_time` DATETIME DEFAULT NULL COMMENT '商家回复时间',
  `reply_status` ENUM('pending', 'replied', 'explained') DEFAULT 'pending' COMMENT '回复状态',
  `explanation_content` TEXT DEFAULT NULL COMMENT '商家解释内容（用于追加解释）',
  `explanation_time` DATETIME DEFAULT NULL COMMENT '商家解释时间',
  `helpful_count` INT DEFAULT 0 COMMENT '有用计数',
  `not_helpful_count` INT DEFAULT 0 COMMENT '无用计数',
  `audit_status` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审核状态',
  `audit_time` DATETIME DEFAULT NULL COMMENT '审核时间',
  `audit_reject_reason` VARCHAR(500) DEFAULT NULL COMMENT '审核拒绝原因',
  `is_flagged` TINYINT(1) DEFAULT 0 COMMENT '是否被标记（敏感内容）',
  `flag_reason` VARCHAR(500) DEFAULT NULL COMMENT '标记原因',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  KEY `idx_user_id` (`user_id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_status` (`status`),
  KEY `idx_rating` (`rating`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_audit_status` (`audit_status`),
  CONSTRAINT `fk_product_review_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`),
  CONSTRAINT `fk_product_review_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant` (`id`),
  CONSTRAINT `fk_product_review_product` FOREIGN KEY (`product_id`) REFERENCES `product` (`id`),
  CONSTRAINT `fk_product_review_order` FOREIGN KEY (`order_id`) REFERENCES `product_order` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品评价表';

-- ============================================================
-- 2. 创建 product_review_tag 表 - 评价标签表
-- ============================================================
DROP TABLE IF EXISTS `product_review_tag`;
CREATE TABLE `product_review_tag` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '标签 ID',
  `product_id` INT NOT NULL COMMENT '商品 ID',
  `tag_name` VARCHAR(50) NOT NULL COMMENT '标签名称',
  `tag_type` ENUM('positive', 'neutral', 'negative') DEFAULT 'positive' COMMENT '标签类型',
  `usage_count` INT DEFAULT 0 COMMENT '使用次数',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `is_common` TINYINT(1) DEFAULT 0 COMMENT '是否常用标签',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  UNIQUE KEY `uk_product_tag` (`product_id`, `tag_name`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_tag_type` (`tag_type`),
  CONSTRAINT `fk_review_tag_product` FOREIGN KEY (`product_id`) REFERENCES `product` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评价标签表';

-- ============================================================
-- 3. 创建 product_review_tag_relation 表 - 评价标签关联表
-- ============================================================
DROP TABLE IF EXISTS `product_review_tag_relation`;
CREATE TABLE `product_review_tag_relation` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `review_id` INT NOT NULL COMMENT '评价 ID',
  `tag_id` INT NOT NULL COMMENT '标签 ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  UNIQUE KEY `uk_review_tag` (`review_id`, `tag_id`),
  KEY `idx_tag_id` (`tag_id`),
  CONSTRAINT `fk_review_tag_rel_review` FOREIGN KEY (`review_id`) REFERENCES `product_review` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_review_tag_rel_tag` FOREIGN KEY (`tag_id`) REFERENCES `product_review_tag` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评价标签关联表';

-- ============================================================
-- 4. 创建 product_review_image_audit 表 - 评价图片审核表
-- ============================================================
DROP TABLE IF EXISTS `product_review_image_audit`;
CREATE TABLE `product_review_image_audit` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `review_id` INT NOT NULL COMMENT '评价 ID',
  `image_url` VARCHAR(500) NOT NULL COMMENT '图片 URL',
  `audit_status` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审核状态',
  `audit_result` JSON DEFAULT NULL COMMENT '审核结果（包含违规类型、置信度等）',
  `reject_reason` VARCHAR(500) DEFAULT NULL COMMENT '拒绝原因',
  `auditor_id` INT DEFAULT NULL COMMENT '审核人 ID',
  `audited_at` DATETIME DEFAULT NULL COMMENT '审核时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  KEY `idx_review_id` (`review_id`),
  KEY `idx_audit_status` (`audit_status`),
  CONSTRAINT `fk_image_audit_review` FOREIGN KEY (`review_id`) REFERENCES `product_review` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评价图片审核表';

-- ============================================================
-- 5. 创建 product_review_helpful 表 - 评价有用性记录表
-- ============================================================
DROP TABLE IF EXISTS `product_review_helpful`;
CREATE TABLE `product_review_helpful` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `review_id` INT NOT NULL COMMENT '评价 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `is_helpful` TINYINT(1) NOT NULL COMMENT '是否有用 (1-有用，0-无用)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  UNIQUE KEY `uk_review_user` (`review_id`, `user_id`),
  KEY `idx_user_id` (`user_id`),
  CONSTRAINT `fk_review_helpful_review` FOREIGN KEY (`review_id`) REFERENCES `product_review` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_review_helpful_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评价有用性记录表';

-- ============================================================
-- 6. 插入默认评价标签数据
-- ============================================================

-- 常用正面标签
INSERT INTO `product_review_tag` (`product_id`, `tag_name`, `tag_type`, `usage_count`, `is_common`) VALUES
(0, '质量很好', 'positive', 0, 1),
(0, '物流很快', 'positive', 0, 1),
(0, '包装完好', 'positive', 0, 1),
(0, '与描述一致', 'positive', 0, 1),
(0, '性价比高', 'positive', 0, 1),
(0, '宠物健康', 'positive', 0, 1),
(0, '性格温顺', 'positive', 0, 1),
(0, '很可爱', 'positive', 0, 1);

-- 常用负面标签
INSERT INTO `product_review_tag` (`product_id`, `tag_name`, `tag_type`, `usage_count`, `is_common`) VALUES
(0, '质量一般', 'negative', 0, 1),
(0, '物流慢', 'negative', 0, 1),
(0, '包装破损', 'negative', 0, 1),
(0, '与描述不符', 'negative', 0, 1),
(0, '性价比低', 'negative', 0, 1),
(0, '宠物状态差', 'negative', 0, 1);

-- ============================================================
-- 迁移完成
-- ============================================================
