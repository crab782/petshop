-- BI 决策支持模块数据库迁移脚本
-- 创建时间：2026-04-26

-- 创建 BI 建议表
CREATE TABLE IF NOT EXISTS `bi_recommendation` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `recommendation_code` VARCHAR(50) NOT NULL COMMENT '建议编码',
  `recommendation_type` VARCHAR(50) NOT NULL COMMENT '建议类型：OPERATIONAL/MARKETING/PRODUCT_OPTIMIZATION/SHOP_MANAGEMENT',
  `business_domain` VARCHAR(50) NOT NULL COMMENT '业务域：OPERATION/MARKETING/PRODUCT/MERCHANT',
  `title` VARCHAR(255) NOT NULL COMMENT '建议标题',
  `content` TEXT COMMENT '建议内容',
  `suggestion` TEXT COMMENT '具体建议',
  `priority` INT DEFAULT 3 COMMENT '优先级：1-高，2-中，3-低',
  `priority_level` VARCHAR(20) DEFAULT 'MEDIUM' COMMENT '优先级等级：HIGH/MEDIUM/LOW',
  `expected_impact` VARCHAR(255) COMMENT '预期影响',
  `implementation_difficulty` VARCHAR(50) DEFAULT 'MEDIUM' COMMENT '实施难度：EASY/MEDIUM/HARD',
  `related_data` TEXT COMMENT '相关数据 JSON',
  `generated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '生成时间',
  `expires_at` TIMESTAMP COMMENT '过期时间',
  `status` VARCHAR(20) DEFAULT 'PENDING' COMMENT '状态：PENDING/ADOPTED/REJECTED/EXPIRED',
  `feedback` TEXT COMMENT '反馈意见',
  `feedback_at` TIMESTAMP COMMENT '反馈时间',
  `adopted_at` TIMESTAMP COMMENT '采纳时间',
  `adopted_by` VARCHAR(50) COMMENT '采纳人',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_type` (`recommendation_type`),
  INDEX `idx_domain` (`business_domain`),
  INDEX `idx_status` (`status`),
  INDEX `idx_priority` (`priority`),
  INDEX `idx_generated_at` (`generated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 建议表';

-- 创建 BI 告警规则表（如已存在则检查字段）
CREATE TABLE IF NOT EXISTS `bi_alert_rule` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `rule_code` VARCHAR(50) NOT NULL COMMENT '规则编码',
  `rule_name` VARCHAR(255) NOT NULL COMMENT '规则名称',
  `rule_type` VARCHAR(50) DEFAULT 'threshold' COMMENT '规则类型：threshold/trend/anomaly/custom',
  `business_domain` VARCHAR(50) COMMENT '业务域：user/merchant/order/service/product/revenue',
  `metric_code` VARCHAR(100) COMMENT '关联指标编码',
  `condition_type` VARCHAR(20) COMMENT '条件类型：gt/lt/eq/between/range',
  `threshold_value` DECIMAL(20,4) COMMENT '阈值',
  `threshold_min` DECIMAL(20,4) COMMENT '最小阈值',
  `threshold_max` DECIMAL(20,4) COMMENT '最大阈值',
  `comparison_period` VARCHAR(20) COMMENT '对比周期：day/week/month',
  `comparison_ratio` DECIMAL(5,2) COMMENT '对比比例（%）',
  `alert_level` VARCHAR(20) DEFAULT 'warning' COMMENT '告警级别：info/warning/critical',
  `alert_frequency` VARCHAR(20) DEFAULT 'once' COMMENT '告警频率：once/hourly/daily/always',
  `check_interval` INT DEFAULT 3600 COMMENT '检查间隔（秒）',
  `effective_time_start` TIME COMMENT '生效时间开始',
  `effective_time_end` TIME COMMENT '生效时间结束',
  `effective_days` VARCHAR(20) COMMENT '生效星期：1-7',
  `notification_channels` VARCHAR(255) COMMENT '通知渠道：sms/email/webhook/dingtalk/wechat',
  `notification_recipients` TEXT COMMENT '通知接收人列表',
  `alert_template` TEXT COMMENT '告警消息模板',
  `callback_url` VARCHAR(512) COMMENT '回调 URL',
  `is_active` BOOLEAN DEFAULT TRUE COMMENT '是否启用：0-否，1-是',
  `trigger_count` BIGINT DEFAULT 0 COMMENT '触发次数',
  `last_trigger_time` TIMESTAMP COMMENT '最后触发时间',
  `description` TEXT COMMENT '规则描述',
  `created_by` INT COMMENT '创建人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_rule_code` (`rule_code`),
  INDEX `idx_type` (`rule_type`),
  INDEX `idx_domain` (`business_domain`),
  INDEX `idx_level` (`alert_level`),
  INDEX `idx_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 告警规则表';

-- 创建 BI 告警日志表（如已存在则检查字段）
CREATE TABLE IF NOT EXISTS `bi_alert_log` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `rule_id` INT NOT NULL COMMENT '告警规则 ID',
  `alert_code` VARCHAR(50) NOT NULL COMMENT '告警编码',
  `alert_level` VARCHAR(20) NOT NULL COMMENT '告警级别：info/warning/critical',
  `metric_code` VARCHAR(100) COMMENT '指标编码',
  `metric_value` DECIMAL(20,4) COMMENT '指标值',
  `threshold_value` DECIMAL(20,4) COMMENT '阈值',
  `alert_content` TEXT COMMENT '告警内容',
  `alert_data` TEXT COMMENT '告警时数据快照',
  `notification_status` VARCHAR(20) DEFAULT 'pending' COMMENT '通知状态：pending/sent/failed',
  `notification_result` TEXT COMMENT '通知结果',
  `is_processed` BOOLEAN DEFAULT FALSE COMMENT '是否已处理：0-否，1-是',
  `processed_by` INT COMMENT '处理人 ID',
  `processed_time` TIMESTAMP COMMENT '处理时间',
  `process_remark` TEXT COMMENT '处理备注',
  `triggered_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '触发时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_rule_id` (`rule_id`),
  INDEX `idx_level` (`alert_level`),
  INDEX `idx_status` (`notification_status`),
  INDEX `idx_processed` (`is_processed`),
  INDEX `idx_triggered_at` (`triggered_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='BI 告警日志表';

-- 插入示例告警规则数据
INSERT INTO `bi_alert_rule` (`rule_code`, `rule_name`, `rule_type`, `business_domain`, `metric_code`, 
                               `condition_type`, `threshold_value`, `alert_level`, `alert_frequency`, 
                               `check_interval`, `notification_channels`, `description`, `is_active`)
VALUES 
('ALERT001', '销售额异常下降告警', 'threshold', 'revenue', 'daily_sales', 
 'lt', 5000.00, 'warning', 'hourly', 3600, 'email,sms', '当每日销售额低于 5000 元时触发告警', TRUE),
('ALERT002', '订单量激增告警', 'threshold', 'order', 'hourly_orders', 
 'gt', 100.00, 'info', 'hourly', 3600, 'email,webhook', '当每小时订单量超过 100 单时触发告警', TRUE),
('ALERT003', '用户投诉率过高告警', 'threshold', 'user', 'complaint_rate', 
 'gt', 5.00, 'critical', 'daily', 86400, 'email,sms,dingtalk', '当用户投诉率超过 5% 时触发告警', TRUE),
('ALERT004', '库存预警', 'threshold', 'product', 'inventory_level', 
 'lt', 100.00, 'warning', 'daily', 86400, 'email', '当库存低于 100 件时触发告警', TRUE),
('ALERT005', '服务预约取消率过高', 'threshold', 'service', 'cancellation_rate', 
 'gt', 10.00, 'warning', 'daily', 86400, 'email,sms', '当服务预约取消率超过 10% 时触发告警', TRUE);

-- 插入示例建议数据
INSERT INTO `bi_recommendation` (`recommendation_code`, `recommendation_type`, `business_domain`, 
                                  `title`, `content`, `suggestion`, `priority`, `priority_level`, 
                                  `expected_impact`, `implementation_difficulty`, `status`)
VALUES
('REC001', 'OPERATIONAL', 'OPERATION', '优化服务流程', '根据数据分析，当前服务流程存在优化空间', 
 '建议简化预约流程，减少客户等待时间', 1, 'HIGH', '提升客户满意度 15%', 'MEDIUM', 'PENDING'),
('REC002', 'MARKETING', 'MARKETING', '节假日促销策略', '即将到来的节假日是提升销售的好时机', 
 '建议推出节日套餐和优惠活动', 2, 'MEDIUM', '预计提升销售额 20%', 'EASY', 'PENDING'),
('REC003', 'PRODUCT_OPTIMIZATION', 'PRODUCT', '产品线优化', '部分产品销量持续低迷', 
 '建议调整产品结构，增加热门产品库存', 1, 'HIGH', '优化库存周转率 25%', 'MEDIUM', 'PENDING'),
('REC004', 'SHOP_MANAGEMENT', 'MERCHANT', '店铺评分提升', '部分店铺评分低于平均水平', 
 '建议加强店铺服务质量管理', 2, 'MEDIUM', '提升整体评分 0.5 分', 'EASY', 'PENDING');

-- 添加外键约束（可选）
-- ALTER TABLE `bi_alert_log` ADD CONSTRAINT `fk_alert_rule` 
-- FOREIGN KEY (`rule_id`) REFERENCES `bi_alert_rule`(`id`) ON DELETE CASCADE;
