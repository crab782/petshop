-- ============================================================
-- BI 实时数据功能数据库迁移脚本
-- 宠物服务平台 - BI 实时指标与地域统计分析
-- 
-- 数据库版本：MySQL 8.x
-- 字符集：UTF8MB4
-- 存储引擎：InnoDB
-- 创建日期：2026-04-26
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. bi_realtime_metrics - 实时指标表
-- 用于存储各类实时业务指标数据，支持分钟/小时/天粒度统计
-- ============================================================
DROP TABLE IF EXISTS `bi_realtime_metrics`;
CREATE TABLE `bi_realtime_metrics` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `metric_type` VARCHAR(50) NOT NULL COMMENT '指标类型：gmv(成交总额)/order(订单量)/merchant(商家数)/user(用户数)',
  `metric_name` VARCHAR(100) NOT NULL COMMENT '指标名称，如：总 GMV、新增订单数等',
  `metric_value` DECIMAL(20,4) NOT NULL DEFAULT 0.0000 COMMENT '指标值，保留 4 位小数',
  `time_granularity` VARCHAR(20) NOT NULL COMMENT '时间粒度：minute(分钟)/hour(小时)/day(天)',
  `time_value` VARCHAR(50) NOT NULL COMMENT '时间值，格式如：2024-01-01 12:00:00',
  `dimension` VARCHAR(50) DEFAULT NULL COMMENT '维度标识，如：region(地域)/category(分类)/platform(平台)',
  `dimension_value` VARCHAR(100) DEFAULT NULL COMMENT '维度值，如：北京市/宠物食品/APP',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注说明',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_metric_type` (`metric_type`) COMMENT '指标类型索引',
  KEY `idx_time_value` (`time_value`) COMMENT '时间值索引',
  KEY `idx_created_at` (`created_at`) COMMENT '创建时间索引',
  KEY `idx_time_granularity` (`time_granularity`) COMMENT '时间粒度索引',
  KEY `idx_dimension` (`dimension`, `dimension_value`) COMMENT '维度组合索引'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 实时指标表';

-- ============================================================
-- 2. bi_region_stats - 地域统计表
-- 用于存储各地域维度的业务统计数据
-- ============================================================
DROP TABLE IF EXISTS `bi_region_stats`;
CREATE TABLE `bi_region_stats` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `region_code` VARCHAR(20) NOT NULL COMMENT '地域代码，如：110000(北京市)',
  `region_name` VARCHAR(100) NOT NULL COMMENT '地域名称，如：北京市',
  `region_level` VARCHAR(20) NOT NULL COMMENT '地域级别：province(省)/city(市)/district(区)',
  `parent_region_code` VARCHAR(20) DEFAULT NULL COMMENT '父级地域代码',
  `metric_type` VARCHAR(50) NOT NULL COMMENT '指标类型：gmv/order/user/merchant 等',
  `metric_name` VARCHAR(100) NOT NULL COMMENT '指标名称',
  `metric_value` DECIMAL(20,4) NOT NULL DEFAULT 0.0000 COMMENT '指标值',
  `metric_unit` VARCHAR(20) DEFAULT NULL COMMENT '指标单位，如：元/个/人',
  `stats_date` DATE NOT NULL COMMENT '统计日期',
  `stats_hour` INT DEFAULT NULL COMMENT '统计小时 (0-23)，小时粒度统计时使用',
  `comparison_value` DECIMAL(20,4) DEFAULT NULL COMMENT '对比值（环比/同比）',
  `growth_rate` DECIMAL(10,2) DEFAULT NULL COMMENT '增长率（%）',
  `rank_in_parent` INT DEFAULT NULL COMMENT '在父级地域中的排名',
  `data_source` VARCHAR(50) DEFAULT NULL COMMENT '数据来源：order_system/user_system 等',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_region_code` (`region_code`) COMMENT '地域代码索引',
  KEY `idx_region_level` (`region_level`) COMMENT '地域级别索引',
  KEY `idx_stats_date` (`stats_date`) COMMENT '统计日期索引',
  KEY `idx_metric_type` (`metric_type`) COMMENT '指标类型索引',
  KEY `idx_region_date` (`region_code`, `stats_date`) COMMENT '地域 - 日期组合索引',
  KEY `idx_created_at` (`created_at`) COMMENT '创建时间索引'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 地域统计表';

-- ============================================================
-- 3. bi_region_anomaly - 地域异常检测表
-- 用于存储地域维度的异常指标检测结果
-- ============================================================
DROP TABLE IF EXISTS `bi_region_anomaly`;
CREATE TABLE `bi_region_anomaly` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `region_code` VARCHAR(20) NOT NULL COMMENT '地域代码',
  `region_name` VARCHAR(100) NOT NULL COMMENT '地域名称',
  `anomaly_type` VARCHAR(50) NOT NULL COMMENT '异常类型：sales_surge(销量激增)/order_surge(订单激增)/price_anomaly(价格异常)/traffic_anomaly(流量异常)',
  `anomaly_subtype` VARCHAR(50) DEFAULT NULL COMMENT '异常子类型，如：abnormal_high(异常高)/abnormal_low(异常低)',
  `metric_type` VARCHAR(50) NOT NULL COMMENT '异常指标类型',
  `metric_name` VARCHAR(100) NOT NULL COMMENT '异常指标名称',
  `anomaly_value` DECIMAL(20,4) NOT NULL COMMENT '异常值',
  `baseline_value` DECIMAL(20,4) NOT NULL COMMENT '基准值（正常值范围）',
  `threshold_value` DECIMAL(20,4) DEFAULT NULL COMMENT '阈值',
  `change_rate` DECIMAL(10,2) NOT NULL COMMENT '变化率（%）',
  `change_absolute` DECIMAL(20,4) DEFAULT NULL COMMENT '绝对变化量',
  `anomaly_score` DECIMAL(10,4) DEFAULT NULL COMMENT '异常分数（0-100），分数越高越异常',
  `detection_algorithm` VARCHAR(50) DEFAULT NULL COMMENT '检测算法：3sigma/isolation_forest/zscore 等',
  `confidence_level` DECIMAL(10,4) DEFAULT NULL COMMENT '置信度（0-1）',
  `anomaly_duration` INT DEFAULT NULL COMMENT '异常持续时间（分钟）',
  `affected_merchants` INT DEFAULT 0 COMMENT '受影响商家数量',
  `affected_orders` INT DEFAULT 0 COMMENT '受影响订单数量',
  `estimated_loss` DECIMAL(20,4) DEFAULT NULL COMMENT '预估损失金额',
  `anomaly_description` TEXT COMMENT '异常描述',
  `evidence_data` JSON DEFAULT NULL COMMENT '证据数据（JSON 格式）',
  `is_handled` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否已处理',
  `handled_at` TIMESTAMP NULL DEFAULT NULL COMMENT '处理时间',
  `handled_by` VARCHAR(100) DEFAULT NULL COMMENT '处理人：SYSTEM 或管理员 ID',
  `handle_method` VARCHAR(50) DEFAULT NULL COMMENT '处理方式：auto(自动)/manual(手动)',
  `handle_result` VARCHAR(500) DEFAULT NULL COMMENT '处理结果',
  `is_false_alarm` BOOLEAN DEFAULT FALSE COMMENT '是否误报',
  `feedback` TEXT COMMENT '反馈信息',
  `detected_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '检测时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_region_code` (`region_code`) COMMENT '地域代码索引',
  KEY `idx_anomaly_type` (`anomaly_type`) COMMENT '异常类型索引',
  KEY `idx_detected_at` (`detected_at`) COMMENT '检测时间索引',
  KEY `idx_is_handled` (`is_handled`) COMMENT '处理状态索引',
  KEY `idx_metric_type` (`metric_type`) COMMENT '指标类型索引',
  KEY `idx_anomaly_score` (`anomaly_score`) COMMENT '异常分数索引',
  KEY `idx_region_detected` (`region_code`, `detected_at`) COMMENT '地域 - 检测时间组合索引'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 地域异常检测表';

-- ============================================================
-- 4. bi_alert_action - 预警处置记录表
-- 用于存储对异常预警的处置操作记录
-- ============================================================
DROP TABLE IF EXISTS `bi_alert_action`;
CREATE TABLE `bi_alert_action` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `alert_id` BIGINT NOT NULL COMMENT '预警 ID（关联 bi_region_anomaly.id）',
  `alert_type` VARCHAR(50) NOT NULL COMMENT '预警类型',
  `action_type` VARCHAR(50) NOT NULL COMMENT '处置类型：demote(降权)/freeze(冻结)/remove(移除)/restrict(限制)/warn(警告)',
  `action_target` VARCHAR(100) NOT NULL COMMENT '处置目标：merchant(商家)/product(商品)/order(订单)/service(服务)',
  `action_target_id` BIGINT NOT NULL COMMENT '处置目标 ID',
  `action_target_name` VARCHAR(200) DEFAULT NULL COMMENT '处置目标名称',
  `action_value` DECIMAL(10,4) DEFAULT NULL COMMENT '处置值，如降权幅度（0-1）',
  `action_reason` VARCHAR(500) NOT NULL COMMENT '处置原因',
  `action_rule` VARCHAR(200) DEFAULT NULL COMMENT '触发的规则',
  `action_result` TEXT COMMENT '处置结果描述',
  `original_value` DECIMAL(20,4) DEFAULT NULL COMMENT '处置前的值',
  `new_value` DECIMAL(20,4) DEFAULT NULL COMMENT '处置后的值',
  `reversible` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否可恢复',
  `auto_recover` BOOLEAN DEFAULT FALSE COMMENT '是否自动恢复',
  `recover_at` TIMESTAMP NULL DEFAULT NULL COMMENT '预计恢复时间',
  `recovered_at` TIMESTAMP NULL DEFAULT NULL COMMENT '实际恢复时间',
  `recover_reason` VARCHAR(500) DEFAULT NULL COMMENT '恢复原因',
  `approval_required` BOOLEAN DEFAULT FALSE COMMENT '是否需要审批',
  `approved_by` VARCHAR(100) DEFAULT NULL COMMENT '审批人',
  `approved_at` TIMESTAMP NULL DEFAULT NULL COMMENT '审批时间',
  `notification_sent` BOOLEAN DEFAULT FALSE COMMENT '是否已发送通知',
  `notification_recipients` JSON DEFAULT NULL COMMENT '通知接收人列表',
  `executed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '执行时间',
  `executed_by` VARCHAR(100) NOT NULL COMMENT '执行人：SYSTEM 或管理员 ID',
  `executed_ip` VARCHAR(50) DEFAULT NULL COMMENT '执行 IP 地址',
  `execution_log` TEXT COMMENT '执行日志',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_alert_id` (`alert_id`) COMMENT '预警 ID 索引',
  KEY `idx_action_type` (`action_type`) COMMENT '处置类型索引',
  KEY `idx_executed_at` (`executed_at`) COMMENT '执行时间索引',
  KEY `idx_action_target` (`action_target`, `action_target_id`) COMMENT '处置目标组合索引',
  KEY `idx_executed_by` (`executed_by`) COMMENT '执行人索引',
  KEY `idx_recover_at` (`recover_at`) COMMENT '恢复时间索引',
  CONSTRAINT `fk_alert_action_anomaly` FOREIGN KEY (`alert_id`) REFERENCES `bi_region_anomaly` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 预警处置记录表';

-- ============================================================
-- 5. merchant_weight - 店铺权重配置表
-- 用于存储商家店铺的权重评分和配置信息
-- ============================================================
DROP TABLE IF EXISTS `merchant_weight`;
CREATE TABLE `merchant_weight` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `merchant_name` VARCHAR(100) DEFAULT NULL COMMENT '商家名称（冗余字段）',
  `weight_score` DECIMAL(10,4) NOT NULL DEFAULT 100.0000 COMMENT '权重分数（0-100），100 为满分',
  `search_weight` DECIMAL(10,4) NOT NULL DEFAULT 1.0000 COMMENT '搜索权重（0-1），1 为正常',
  `recommendation_weight` DECIMAL(10,4) NOT NULL DEFAULT 1.0000 COMMENT '推荐权重（0-1），1 为正常',
  `ranking_weight` DECIMAL(10,4) NOT NULL DEFAULT 1.0000 COMMENT '排序权重（0-1），1 为正常',
  `weight_level` VARCHAR(20) DEFAULT NULL COMMENT '权重等级：normal(正常)/low(低)/very_low(很低)/frozen(冻结)',
  `penalty_reason` VARCHAR(500) DEFAULT NULL COMMENT '处罚原因',
  `penalty_type` VARCHAR(50) DEFAULT NULL COMMENT '处罚类型：complaint(投诉)/violation(违规)/anomaly(异常)/manual(手动)',
  `penalty_score` DECIMAL(10,2) DEFAULT NULL COMMENT '处罚扣分',
  `penalty_start` TIMESTAMP NULL DEFAULT NULL COMMENT '处罚开始时间',
  `penalty_end` TIMESTAMP NULL DEFAULT NULL COMMENT '处罚结束时间',
  `penalty_duration_days` INT DEFAULT NULL COMMENT '处罚天数',
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否生效',
  `is_automatic` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否自动计算（系统自动/人工调整）',
  `manual_adjustment` DECIMAL(10,4) DEFAULT NULL COMMENT '人工调整值',
  `adjusted_by` VARCHAR(100) DEFAULT NULL COMMENT '调整人',
  `adjusted_at` TIMESTAMP NULL DEFAULT NULL COMMENT '调整时间',
  `adjustment_reason` VARCHAR(500) DEFAULT NULL COMMENT '调整原因',
  `weight_factors` JSON DEFAULT NULL COMMENT '权重因子（JSON 格式存储各维度得分）',
  `history_snapshot` JSON DEFAULT NULL COMMENT '历史快照',
  `version` INT NOT NULL DEFAULT 1 COMMENT '版本号',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`) COMMENT '商家 ID 索引',
  KEY `idx_is_active` (`is_active`) COMMENT '生效状态索引',
  KEY `idx_weight_score` (`weight_score`) COMMENT '权重分数索引',
  KEY `idx_weight_level` (`weight_level`) COMMENT '权重等级索引',
  KEY `idx_penalty_period` (`penalty_start`, `penalty_end`) COMMENT '处罚时间段索引',
  UNIQUE KEY `uk_merchant_active` (`merchant_id`, `is_active`) COMMENT '商家唯一生效记录索引'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺权重配置表';

-- ============================================================
-- 辅助表：地域信息表（可选，用于地域代码和名称的映射）
-- ============================================================
DROP TABLE IF EXISTS `bi_region_info`;
CREATE TABLE `bi_region_info` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `region_code` VARCHAR(20) NOT NULL COMMENT '地域代码',
  `region_name` VARCHAR(100) NOT NULL COMMENT '地域名称',
  `region_level` VARCHAR(20) NOT NULL COMMENT '地域级别',
  `parent_region_code` VARCHAR(20) DEFAULT NULL COMMENT '父级地域代码',
  `full_path` VARCHAR(500) DEFAULT NULL COMMENT '完整路径',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否启用',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_region_code` (`region_code`),
  KEY `idx_parent_code` (`parent_region_code`),
  KEY `idx_level` (`region_level`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 地域信息表';

-- ============================================================
-- 视图：实时指标汇总视图
-- ============================================================
DROP VIEW IF EXISTS `v_realtime_metrics_summary`;
CREATE VIEW `v_realtime_metrics_summary` AS
SELECT 
  metric_type,
  metric_name,
  time_granularity,
  DATE_FORMAT(time_value, '%Y-%m-%d') AS stats_date,
  SUM(metric_value) AS total_value,
  AVG(metric_value) AS avg_value,
  MAX(metric_value) AS max_value,
  MIN(metric_value) AS min_value,
  COUNT(*) AS record_count
FROM bi_realtime_metrics
GROUP BY metric_type, metric_name, time_granularity, DATE_FORMAT(time_value, '%Y-%m-%d');

-- ============================================================
-- 视图：地域异常统计视图
-- ============================================================
DROP VIEW IF EXISTS `v_region_anomaly_stats`;
CREATE VIEW `v_region_anomaly_stats` AS
SELECT 
  region_code,
  region_name,
  anomaly_type,
  DATE(detected_at) AS anomaly_date,
  COUNT(*) AS anomaly_count,
  SUM(CASE WHEN is_handled = FALSE THEN 1 ELSE 0 END) AS unhandled_count,
  AVG(anomaly_score) AS avg_score,
  MAX(anomaly_score) AS max_score,
  AVG(change_rate) AS avg_change_rate
FROM bi_region_anomaly
GROUP BY region_code, region_name, anomaly_type, DATE(detected_at);

-- ============================================================
-- 存储过程：清理过期数据
-- ============================================================
DROP PROCEDURE IF EXISTS `sp_cleanup_bi_data`;
DELIMITER //
CREATE PROCEDURE `sp_cleanup_bi_data`(
  IN days_to_keep INT,
  OUT deleted_count INT
)
BEGIN
  -- 清理过期的实时指标数据（保留最近 N 天的分钟级数据）
  DELETE FROM bi_realtime_metrics 
  WHERE time_granularity = 'minute' 
    AND created_at < DATE_SUB(NOW(), INTERVAL days_to_keep DAY);
  
  SET deleted_count = ROW_COUNT();
  
  -- 清理已处理的异常数据（保留最近 N 天）
  DELETE FROM bi_region_anomaly 
  WHERE is_handled = TRUE 
    AND handled_at < DATE_SUB(NOW(), INTERVAL days_to_keep DAY);
END//
DELIMITER ;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 测试数据插入
-- ============================================================

-- 1. 插入实时指标测试数据
INSERT INTO `bi_realtime_metrics` 
  (`metric_type`, `metric_name`, `metric_value`, `time_granularity`, `time_value`, `dimension`, `dimension_value`, `remark`) 
VALUES
  ('gmv', '总成交金额', 125680.5000, 'hour', '2024-01-15 10:00:00', 'platform', 'APP', '上午 10 点 GMV'),
  ('gmv', '总成交金额', 156920.7500, 'hour', '2024-01-15 11:00:00', 'platform', 'APP', '上午 11 点 GMV'),
  ('gmv', '总成交金额', 189350.2500, 'hour', '2024-01-15 12:00:00', 'platform', 'APP', '中午 12 点 GMV'),
  ('order', '订单数量', 256.0000, 'hour', '2024-01-15 10:00:00', 'platform', 'APP', '上午 10 点订单数'),
  ('order', '订单数量', 312.0000, 'hour', '2024-01-15 11:00:00', 'platform', 'APP', '上午 11 点订单数'),
  ('order', '订单数量', 389.0000, 'hour', '2024-01-15 12:00:00', 'platform', 'APP', '中午 12 点订单数'),
  ('user', '新增用户数', 45.0000, 'day', '2024-01-15 00:00:00', 'region', '北京市', '北京市新增用户'),
  ('user', '新增用户数', 38.0000, 'day', '2024-01-15 00:00:00', 'region', '上海市', '上海市新增用户'),
  ('merchant', '活跃商家数', 1250.0000, 'day', '2024-01-15 00:00:00', NULL, NULL, '全国活跃商家数'),
  ('gmv', '服务类 GMV', 85620.3000, 'day', '2024-01-15 00:00:00', 'category', '服务', '服务类商品 GMV'),
  ('gmv', '商品类 GMV', 256780.9000, 'day', '2024-01-15 00:00:00', 'category', '商品', '实物商品 GMV');

-- 2. 插入地域统计测试数据
INSERT INTO `bi_region_stats` 
  (`region_code`, `region_name`, `region_level`, `parent_region_code`, `metric_type`, `metric_name`, `metric_value`, `metric_unit`, `stats_date`, `stats_hour`, `growth_rate`, `rank_in_parent`) 
VALUES
  ('110000', '北京市', 'province', NULL, 'gmv', '总成交金额', 568920.5000, '元', '2024-01-15', NULL, 15.60, 1),
  ('110000', '北京市', 'province', NULL, 'order', '订单数量', 2560.0000, '个', '2024-01-15', NULL, 12.30, 1),
  ('110000', '北京市', 'province', NULL, 'user', '活跃用户数', 15680.0000, '人', '2024-01-15', NULL, 8.50, 2),
  ('310000', '上海市', 'province', NULL, 'gmv', '总成交金额', 489650.7500, '元', '2024-01-15', NULL, 10.20, 2),
  ('310000', '上海市', 'province', NULL, 'order', '订单数量', 2180.0000, '个', '2024-01-15', NULL, 9.80, 2),
  ('110100', '北京市市辖区', 'city', '110000', 'gmv', '总成交金额', 456780.2500, '元', '2024-01-15', NULL, 14.50, 1),
  ('110101', '东城区', 'district', '110100', 'gmv', '总成交金额', 125680.5000, '元', '2024-01-15', NULL, 18.20, 1),
  ('110102', '西城区', 'district', '110100', 'gmv', '总成交金额', 115920.7500, '元', '2024-01-15', NULL, 16.50, 2);

-- 3. 插入地域异常检测测试数据
INSERT INTO `bi_region_anomaly` 
  (`region_code`, `region_name`, `anomaly_type`, `anomaly_subtype`, `metric_type`, `metric_name`, `anomaly_value`, `baseline_value`, `threshold_value`, `change_rate`, `anomaly_score`, `detection_algorithm`, `affected_merchants`, `affected_orders`, `anomaly_description`, `is_handled`, `handled_by`, `handle_method`, `handle_result`) 
VALUES
  ('110101', '东城区', 'sales_surge', 'abnormal_high', 'gmv', '成交金额', 256780.5000, 85000.0000, 200000.0000, 202.09, 95.5000, '3sigma', 15, 450, '东城区 GMV 异常激增，超过阈值 200%', FALSE, NULL, NULL, NULL),
  ('310101', '黄浦区', 'order_surge', 'abnormal_high', 'order', '订单数量', 1580.0000, 450.0000, 1000.0000, 251.11, 88.2000, 'isolation_forest', 8, 1580, '黄浦区订单量异常激增，疑似刷单行为', TRUE, 'SYSTEM', 'auto', '自动触发限流措施'),
  ('440000', '广东省', 'traffic_anomaly', 'abnormal_low', 'user', '活跃用户数', 5680.0000, 15000.0000, 10000.0000, -62.13, 75.8000, 'zscore', 120, 0, '广东省活跃用户数异常下降，需关注', FALSE, NULL, NULL, NULL),
  ('330000', '浙江省', 'price_anomaly', 'abnormal_low', 'gmv', '客单价', 15.5000, 85.0000, 50.0000, -81.76, 82.3000, '3sigma', 35, 256, '浙江省客单价异常偏低，可能存在低价倾销', TRUE, 'admin001', 'manual', '人工核查后确认为促销活动');

-- 4. 插入预警处置记录测试数据
INSERT INTO `bi_alert_action` 
  (`alert_id`, `alert_type`, `action_type`, `action_target`, `action_target_id`, `action_target_name`, `action_value`, `action_reason`, `action_rule`, `action_result`, `reversible`, `auto_recover`, `recover_at`, `executed_by`, `notification_sent`) 
VALUES
  (2, 'order_surge', 'restrict', 'merchant', 1001, '某某宠物店', 0.5000, '订单量异常激增，触发限流规则', 'RULE_ORDER_SURGE_001', '限制商家接单量至正常的 50%', TRUE, TRUE, DATE_ADD(NOW(), INTERVAL 24 HOUR), 'SYSTEM', TRUE),
  (4, 'price_anomaly', 'warn', 'merchant', 1025, '低价宠物用品店', NULL, '客单价异常偏低，发出警告', 'RULE_PRICE_ANOMALY_001', '已发送警告通知，要求商家说明情况', TRUE, FALSE, NULL, 'admin001', TRUE),
  (1, 'sales_surge', 'demote', 'merchant', 1008, '异常商家店铺', 0.3000, 'GMV 异常激增，疑似刷单，降低搜索权重', 'RULE_SALES_ANOMALY_001', '搜索权重降至 0.3，推荐权重降至 0.5', TRUE, TRUE, DATE_ADD(NOW(), INTERVAL 72 HOUR), 'SYSTEM', TRUE);

-- 5. 插入店铺权重配置测试数据
INSERT INTO `merchant_weight` 
  (`merchant_id`, `merchant_name`, `weight_score`, `search_weight`, `recommendation_weight`, `ranking_weight`, `weight_level`, `penalty_reason`, `penalty_type`, `penalty_score`, `penalty_start`, `penalty_end`, `is_active`, `is_automatic`, `weight_factors`) 
VALUES
  (1001, '某某宠物店', 65.5000, 0.5000, 0.6000, 0.5500, 'low', '订单量异常激增，疑似刷单', 'anomaly', 35.00, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), TRUE, TRUE, '{"service_score": 70, "product_score": 65, "complaint_score": 50, "delivery_score": 75}'),
  (1002, '优质宠物服务店', 95.8000, 1.0000, 1.0000, 1.0000, 'normal', NULL, NULL, NULL, NULL, NULL, TRUE, TRUE, '{"service_score": 98, "product_score": 95, "complaint_score": 100, "delivery_score": 92}'),
  (1003, '宠物用品旗舰店', 88.2000, 0.9500, 0.9000, 0.9200, 'normal', NULL, NULL, NULL, NULL, NULL, TRUE, TRUE, '{"service_score": 90, "product_score": 92, "complaint_score": 85, "delivery_score": 88}'),
  (1004, '违规宠物店', 35.0000, 0.2000, 0.3000, 0.2500, 'very_low', '多次被投诉，售卖假货', 'complaint', 65.00, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), TRUE, FALSE, '{"service_score": 40, "product_score": 30, "complaint_score": 20, "delivery_score": 50}'),
  (1005, '冻结店铺', 0.0000, 0.0000, 0.0000, 0.0000, 'frozen', '严重违规，永久冻结', 'violation', 100.00, NOW(), NULL, TRUE, FALSE, '{"service_score": 0, "product_score": 0, "complaint_score": 0, "delivery_score": 0}');

-- 6. 插入地域信息测试数据
INSERT INTO `bi_region_info` 
  (`region_code`, `region_name`, `region_level`, `parent_region_code`, `full_path`, `sort_order`) 
VALUES
  ('110000', '北京市', 'province', NULL, '北京市', 1),
  ('310000', '上海市', 'province', NULL, '上海市', 2),
  ('440000', '广东省', 'province', NULL, '广东省', 3),
  ('330000', '浙江省', 'province', NULL, '浙江省', 4),
  ('110100', '北京市市辖区', 'city', '110000', '北京市/北京市市辖区', 1),
  ('110101', '东城区', 'district', '110100', '北京市/北京市市辖区/东城区', 1),
  ('110102', '西城区', 'district', '110100', '北京市/北京市市辖区/西城区', 2),
  ('310100', '上海市市辖区', 'city', '310000', '上海市/上海市市辖区', 1),
  ('310101', '黄浦区', 'district', '310100', '上海市/上海市市辖区/黄浦区', 1),
  ('310102', '徐汇区', 'district', '310100', '上海市/上海市市辖区/徐汇区', 2);

-- ============================================================
-- 数据验证查询
-- ============================================================
-- 验证实时指标数据
SELECT '实时指标数据验证' AS info;
SELECT metric_type, metric_name, time_granularity, time_value, metric_value 
FROM bi_realtime_metrics 
ORDER BY created_at DESC 
LIMIT 5;

-- 验证地域统计数据
SELECT '地域统计数据验证' AS info;
SELECT region_name, metric_type, metric_value, stats_date, growth_rate 
FROM bi_region_stats 
ORDER BY stats_date DESC, region_code 
LIMIT 5;

-- 验证异常检测数据
SELECT '异常检测数据验证' AS info;
SELECT region_name, anomaly_type, anomaly_value, change_rate, is_handled, detected_at 
FROM bi_region_anomaly 
ORDER BY detected_at DESC;

-- 验证预警处置数据
SELECT '预警处置数据验证' AS info;
SELECT alert_id, action_type, action_target, action_target_name, action_result, executed_at 
FROM bi_alert_action 
ORDER BY executed_at DESC;

-- 验证店铺权重数据
SELECT '店铺权重数据验证' AS info;
SELECT merchant_name, weight_score, search_weight, weight_level, penalty_reason, is_active 
FROM merchant_weight 
ORDER BY weight_score DESC;

-- ============================================================
-- 迁移完成提示
-- ============================================================
SELECT '========================================' AS '';
SELECT 'BI 实时数据功能数据库迁移完成！' AS '迁移状态';
SELECT '========================================' AS '';
SELECT '已创建表：' AS '';
SELECT '  1. bi_realtime_metrics - 实时指标表' AS '';
SELECT '  2. bi_region_stats - 地域统计表' AS '';
SELECT '  3. bi_region_anomaly - 地域异常检测表' AS '';
SELECT '  4. bi_alert_action - 预警处置记录表' AS '';
SELECT '  5. merchant_weight - 店铺权重配置表' AS '';
SELECT '  6. bi_region_info - 地域信息表（辅助表）' AS '';
SELECT '========================================' AS '';
SELECT '已创建视图：' AS '';
SELECT '  1. v_realtime_metrics_summary - 实时指标汇总视图' AS '';
SELECT '  2. v_region_anomaly_stats - 地域异常统计视图' AS '';
SELECT '========================================' AS '';
SELECT '已创建存储过程：' AS '';
SELECT '  1. sp_cleanup_bi_data - 清理过期数据' AS '';
SELECT '========================================' AS '';
SELECT '测试数据已插入，可立即使用！' AS '使用提示';
SELECT '========================================' AS '';
