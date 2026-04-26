-- CRM 口碑管理模块数据库表结构

-- 1. 口碑评价表
CREATE TABLE IF NOT EXISTS `crm_reputation_review` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `review_id` INT COMMENT '原评价 ID',
  `user_id` INT COMMENT '用户 ID',
  `merchant_id` INT COMMENT '商家 ID',
  `service_id` INT COMMENT '服务 ID',
  `appointment_id` INT COMMENT '预约 ID',
  `rating` TINYINT COMMENT '评分 1-5',
  `comment` TEXT COMMENT '评价内容',
  `reply_content` TEXT COMMENT '回复内容',
  `reply_time` DATETIME COMMENT '回复时间',
  `verify_status` VARCHAR(20) DEFAULT 'pending' COMMENT '审核状态：pending/approved/rejected',
  `verify_remark` TEXT COMMENT '审核备注',
  `verified_by` INT COMMENT '审核人 ID',
  `verified_at` DATETIME COMMENT '审核时间',
  `is_incentivized` TINYINT(1) DEFAULT 0 COMMENT '是否已激励',
  `incentive_id` INT COMMENT '激励策略 ID',
  `incentive_amount` DECIMAL(10,2) DEFAULT 0 COMMENT '激励金额',
  `is_deleted` TINYINT(1) DEFAULT 0 COMMENT '是否删除',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_user_id (`user_id`),
  INDEX idx_merchant_id (`merchant_id`),
  INDEX idx_verify_status (`verify_status`),
  INDEX idx_created_at (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='CRM 口碑评价表';

-- 2. 口碑统计表
CREATE TABLE IF NOT EXISTS `crm_reputation_statistics` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT COMMENT '商家 ID',
  `stat_date` DATE COMMENT '统计日期',
  `total_reviews` INT DEFAULT 0 COMMENT '总评价数',
  `positive_reviews` INT DEFAULT 0 COMMENT '好评数',
  `neutral_reviews` INT DEFAULT 0 COMMENT '中评数',
  `negative_reviews` INT DEFAULT 0 COMMENT '差评数',
  `average_rating` DECIMAL(3,2) DEFAULT 0 COMMENT '平均评分',
  `five_star_count` INT DEFAULT 0 COMMENT '五星评价数',
  `four_star_count` INT DEFAULT 0 COMMENT '四星评价数',
  `three_star_count` INT DEFAULT 0 COMMENT '三星评价数',
  `two_star_count` INT DEFAULT 0 COMMENT '二星评价数',
  `one_star_count` INT DEFAULT 0 COMMENT '一星评价数',
  `verified_reviews` INT DEFAULT 0 COMMENT '已审核评价数',
  `incentivized_reviews` INT DEFAULT 0 COMMENT '已激励评价数',
  `total_incentive_amount` DECIMAL(10,2) DEFAULT 0 COMMENT '激励总金额',
  `reply_rate` DECIMAL(5,4) DEFAULT 0 COMMENT '回复率',
  `positive_rate` DECIMAL(5,4) DEFAULT 0 COMMENT '好评率',
  `complaint_count` INT DEFAULT 0 COMMENT '投诉数',
  `improvement_suggestions` TEXT COMMENT '改进建议',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY uk_merchant_date (`merchant_id`, `stat_date`),
  INDEX idx_stat_date (`stat_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='CRM 口碑统计表';

-- 3. 好评激励策略表
CREATE TABLE IF NOT EXISTS `crm_reputation_incentive` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `name` VARCHAR(100) NOT NULL COMMENT '激励名称',
  `description` TEXT COMMENT '激励描述',
  `type` VARCHAR(20) COMMENT '激励类型：points/coupon/cash/discount',
  `min_rating` TINYINT DEFAULT 4 COMMENT '最小评分要求',
  `min_comment_length` INT DEFAULT 20 COMMENT '最小评论长度',
  `incentive_type` VARCHAR(20) COMMENT '激励方式：points/coupon/cash/discount',
  `incentive_amount` DECIMAL(10,2) DEFAULT 0 COMMENT '激励金额',
  `incentive_points` INT DEFAULT 0 COMMENT '激励积分',
  `incentive_coupon_id` INT COMMENT '优惠券 ID',
  `max_daily_count` INT DEFAULT 100 COMMENT '每日最大次数',
  `used_daily_count` INT DEFAULT 0 COMMENT '已使用每日次数',
  `max_total_count` INT DEFAULT 0 COMMENT '总最大次数 (0 为无限制)',
  `used_total_count` INT DEFAULT 0 COMMENT '已使用总次数',
  `start_date` DATETIME COMMENT '开始日期',
  `end_date` DATETIME COMMENT '结束日期',
  `status` VARCHAR(20) DEFAULT 'active' COMMENT '状态：active/inactive',
  `auto_approve` TINYINT(1) DEFAULT 1 COMMENT '是否自动审批',
  `applicable_merchants` TEXT COMMENT '适用商家 ID 列表，逗号分隔',
  `applicable_services` TEXT COMMENT '适用服务 ID 列表，逗号分隔',
  `created_by` INT COMMENT '创建人 ID',
  `updated_by` INT COMMENT '更新人 ID',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_status (`status`),
  INDEX idx_type (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='CRM 好评激励策略表';

-- 初始化数据示例
INSERT INTO `crm_reputation_incentive` (`name`, `description`, `type`, `min_rating`, `min_comment_length`, `incentive_type`, `incentive_points`, `status`, `start_date`, `end_date`) VALUES
('好评奖励计划', '对 4 星以上且评论长度超过 20 字的评价奖励积分', 'points', 4, 20, 'points', 100, 'active', NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR)),
('优质评价激励', '对 5 星优质评价提供现金奖励', 'cash', 5, 50, 'cash', 5.00, 'active', NOW(), DATE_ADD(NOW(), INTERVAL 6 MONTH));
