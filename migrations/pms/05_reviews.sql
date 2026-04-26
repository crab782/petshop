-- =====================================================
-- PMS 系统 - 评价管理模块
-- 创建时间：2026-04-26
-- 说明：服务评价、评价标签相关表
-- =====================================================

-- 23. 服务评价表
CREATE TABLE IF NOT EXISTS `pms_service_review` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `appointment_id` INT NOT NULL COMMENT '预约 ID',
  `record_id` INT DEFAULT NULL COMMENT '服务记录 ID',
  `service_item_id` INT NOT NULL COMMENT '服务项目 ID',
  `technician_id` INT DEFAULT NULL COMMENT '技师 ID',
  `overall_rating` TINYINT NOT NULL COMMENT '总体评分：1-5',
  `service_rating` TINYINT DEFAULT NULL COMMENT '服务评分：1-5',
  `environment_rating` TINYINT DEFAULT NULL COMMENT '环境评分：1-5',
  `attitude_rating` TINYINT DEFAULT NULL COMMENT '态度评分：1-5',
  `skill_rating` TINYINT DEFAULT NULL COMMENT '技能评分：1-5',
  `content` TEXT DEFAULT NULL COMMENT '评价内容',
  `photos` JSON DEFAULT NULL COMMENT '照片（JSON 数组）',
  `videos` JSON DEFAULT NULL COMMENT '视频（JSON 数组）',
  `tags` JSON DEFAULT NULL COMMENT '标签（JSON 数组）',
  `is_anonymous` TINYINT DEFAULT 0 COMMENT '是否匿名：0-否，1-是',
  `merchant_response` TEXT DEFAULT NULL COMMENT '商家回复',
  `response_time` DATETIME DEFAULT NULL COMMENT '回复时间',
  `is_visible` TINYINT NOT NULL DEFAULT 1 COMMENT '是否可见：0-否，1-是',
  `help_count` INT DEFAULT 0 COMMENT '有用计数',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_appointment_id` (`appointment_id`),
  INDEX `idx_record_id` (`record_id`),
  INDEX `idx_service_item_id` (`service_item_id`),
  INDEX `idx_technician_id` (`technician_id`),
  INDEX `idx_overall_rating` (`overall_rating`),
  INDEX `idx_is_visible` (`is_visible`),
  INDEX `idx_created_at` (`created_at`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`appointment_id`) REFERENCES `pms_appointment`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`record_id`) REFERENCES `pms_service_record`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`service_item_id`) REFERENCES `pms_service_item`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`technician_id`) REFERENCES `pms_technician`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务评价表';

-- 24. 评价标签表
CREATE TABLE IF NOT EXISTS `pms_review_tag` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `tag_name` VARCHAR(50) NOT NULL COMMENT '标签名称',
  `tag_type` VARCHAR(20) NOT NULL DEFAULT 'neutral' COMMENT '标签类型：positive/negative/neutral',
  `category` VARCHAR(50) DEFAULT NULL COMMENT '分类：service/environment/attitude/skill',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `usage_count` INT DEFAULT 0 COMMENT '使用次数',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `is_system` TINYINT DEFAULT 0 COMMENT '是否系统标签：0-否，1-是',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_tag_type` (`tag_type`),
  INDEX `idx_category` (`category`),
  INDEX `idx_status` (`status`),
  INDEX `idx_sort` (`sort_order`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评价标签表';
