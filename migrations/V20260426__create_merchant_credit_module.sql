-- ================================================
-- 商户信用评级模块
-- 创建时间: 2026-04-26
-- 描述: 商户信用评分、信用等级、信用日志等功能
-- ================================================

-- 1. 商户信用表
CREATE TABLE IF NOT EXISTS `merchant_credit` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商户 ID',
  `credit_score` INT NOT NULL DEFAULT 60 COMMENT '信用总分（0-100）',
  `credit_level` VARCHAR(20) NOT NULL DEFAULT 'POOR' COMMENT '信用等级（EXCELLENT-优秀、GOOD-良好、AVERAGE-一般、POOR-较差、BAD-差）',
  `completion_rate` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '履约率得分（权重 30%）',
  `complaint_rate` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '投诉率得分（权重 25%）',
  `service_quality_score` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '服务质量得分（权重 25%）',
  `compliance_score` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '合规经营得分（权重 20%）',
  `last_calculation_time` DATETIME DEFAULT NULL COMMENT '上次计算时间',
  `manual_adjust_score` INT DEFAULT NULL COMMENT '手动调整分数',
  `adjust_reason` VARCHAR(500) DEFAULT NULL COMMENT '调整原因',
  `adjust_time` DATETIME DEFAULT NULL COMMENT '调整时间',
  `adjust_by` BIGINT DEFAULT NULL COMMENT '调整人 ID',
  `created_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_merchant_id` (`merchant_id`),
  KEY `idx_credit_level` (`credit_level`),
  KEY `idx_credit_score` (`credit_score`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户信用表';

-- 2. 信用评分规则表
CREATE TABLE IF NOT EXISTS `credit_score_rule` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `rule_type` VARCHAR(20) NOT NULL COMMENT '规则类型（positive-正面规则，negative-负面规则）',
  `indicator` VARCHAR(50) NOT NULL COMMENT '指标名称',
  `weight` INT NOT NULL DEFAULT 0 COMMENT '权重（百分比）',
  `score_change` INT NOT NULL DEFAULT 0 COMMENT '分数变化值（正数加分，负数扣分）',
  `trigger_condition` JSON DEFAULT NULL COMMENT '触发条件（JSON格式）',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '规则描述',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用（1-启用，0-禁用）',
  `created_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_rule_type` (`rule_type`),
  KEY `idx_indicator` (`indicator`),
  KEY `idx_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='信用评分规则表';

-- 3. 信用评分日志表
CREATE TABLE IF NOT EXISTS `credit_score_log` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商户 ID',
  `previous_score` INT NOT NULL COMMENT '变更前分数',
  `new_score` INT NOT NULL COMMENT '变更后分数',
  `previous_level` VARCHAR(20) NOT NULL COMMENT '变更前等级',
  `new_level` VARCHAR(20) NOT NULL COMMENT '变更后等级',
  `event_type` VARCHAR(50) NOT NULL COMMENT '事件类型（如：系统计算、手动调整、履约完成、投诉增加等）',
  `event_description` VARCHAR(500) NOT NULL COMMENT '事件描述',
  `score_change` INT NOT NULL COMMENT '分数变化值（正数增加，负数减少）',
  `created_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_event_type` (`event_type`),
  KEY `idx_created_time` (`created_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='信用评分日志表';

-- 初始化信用评分规则数据
INSERT INTO `credit_score_rule` (`rule_name`, `rule_type`, `indicator`, `weight`, `score_change`, `trigger_condition`, `description`, `is_active`) VALUES
('按时完成服务', 'positive', 'completion_rate', 30, 2, '{"condition": "appointment_completed_on_time"}', '按时完成预约服务，每次加 2 分', 1),
('获得用户好评', 'positive', 'service_quality_score', 25, 1, '{"condition": "review_rating >= 5"}', '获得用户 5 星好评，每次加 1 分', 1),
('月度履约率达标', 'positive', 'completion_rate', 30, 5, '{"condition": "monthly_completion_rate >= 0.95"}', '月度履约率达到 95% 以上，加 5 分', 1),
('优质服务奖', 'positive', 'service_quality_score', 25, 10, '{"condition": "monthly_rating >= 4.8 AND monthly_orders >= 50"}', '月度评分 4.8 以上且订单数 50 以上，加 10 分', 1),
('用户投诉', 'negative', 'complaint_rate', 25, -5, '{"condition": "complaint_received"}', '收到用户投诉，每次扣 5 分', 1),
('服务超时', 'negative', 'completion_rate', 30, -3, '{"condition": "service_timeout"}', '服务超时完成，每次扣 3 分', 1),
('资质过期', 'negative', 'compliance_score', 20, -10, '{"condition": "qualification_expired"}', '资质证件过期未更新，每次扣 10 分', 1),
('违规经营', 'negative', 'compliance_score', 20, -15, '{"condition": "violation_detected"}', '检测到违规经营行为，每次扣 15 分', 1);
