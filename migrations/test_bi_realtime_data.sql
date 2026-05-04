-- ============================================================
-- BI 实时数据功能测试数据脚本
-- 创建时间：2026-05-05
-- 描述：插入完整的测试数据验证 BI 实时数据功能
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. 确保表结构存在
-- ============================================================

-- 1.1 实时指标表
CREATE TABLE IF NOT EXISTS `bi_realtime_metrics` (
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
  KEY `idx_metric_type` (`metric_type`),
  KEY `idx_time_value` (`time_value`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_time_granularity` (`time_granularity`),
  KEY `idx_dimension` (`dimension`, `dimension_value`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 实时指标表';

-- 1.2 地域统计表
CREATE TABLE IF NOT EXISTS `bi_region_stats` (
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
  KEY `idx_region_code` (`region_code`),
  KEY `idx_region_level` (`region_level`),
  KEY `idx_stats_date` (`stats_date`),
  KEY `idx_metric_type` (`metric_type`),
  KEY `idx_region_date` (`region_code`, `stats_date`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 地域统计表';

-- 1.3 地域异常检测表
CREATE TABLE IF NOT EXISTS `bi_region_anomaly` (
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
  KEY `idx_region_code` (`region_code`),
  KEY `idx_anomaly_type` (`anomaly_type`),
  KEY `idx_detected_at` (`detected_at`),
  KEY `idx_is_handled` (`is_handled`),
  KEY `idx_metric_type` (`metric_type`),
  KEY `idx_anomaly_score` (`anomaly_score`),
  KEY `idx_region_detected` (`region_code`, `detected_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 地域异常检测表';

-- 1.4 预警处置记录表（先创建无外键版本）
CREATE TABLE IF NOT EXISTS `bi_alert_action` (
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
  KEY `idx_alert_id` (`alert_id`),
  KEY `idx_action_type` (`action_type`),
  KEY `idx_executed_at` (`executed_at`),
  KEY `idx_action_target` (`action_target`, `action_target_id`),
  KEY `idx_executed_by` (`executed_by`),
  KEY `idx_recover_at` (`recover_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 预警处置记录表';

-- 1.5 店铺权重配置表
CREATE TABLE IF NOT EXISTS `merchant_weight` (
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
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_weight_score` (`weight_score`),
  KEY `idx_weight_level` (`weight_level`),
  KEY `idx_penalty_period` (`penalty_start`, `penalty_end`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺权重配置表';

-- 1.6 地域信息表
CREATE TABLE IF NOT EXISTS `bi_region_info` (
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
-- 2. 清理旧测试数据
-- ============================================================

DELETE FROM `bi_alert_action` WHERE 1=1;
DELETE FROM `bi_region_anomaly` WHERE 1=1;
DELETE FROM `bi_region_stats` WHERE 1=1;
DELETE FROM `bi_realtime_metrics` WHERE 1=1;
DELETE FROM `merchant_weight` WHERE 1=1;
DELETE FROM `bi_region_info` WHERE 1=1;

-- ============================================================
-- 3. 插入实时指标测试数据 (bi_realtime_metrics)
-- ============================================================

-- 3.1 GMV 指标 - 小时粒度（今日数据）
INSERT INTO `bi_realtime_metrics` 
  (`metric_type`, `metric_name`, `metric_value`, `time_granularity`, `time_value`, `dimension`, `dimension_value`, `remark`) 
VALUES
  ('gmv', '总成交金额', 125680.5000, 'hour', DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 2 HOUR), '%Y-%m-%d %H:00:00'), 'platform', 'APP', '2小时前 GMV'),
  ('gmv', '总成交金额', 156920.7500, 'hour', DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 1 HOUR), '%Y-%m-%d %H:00:00'), 'platform', 'APP', '1小时前 GMV'),
  ('gmv', '总成交金额', 189350.2500, 'hour', DATE_FORMAT(NOW(), '%Y-%m-%d %H:00:00'), 'platform', 'APP', '当前小时 GMV'),
  ('gmv', '总成交金额', 85620.3000, 'hour', DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 2 HOUR), '%Y-%m-%d %H:00:00'), 'platform', 'WEB', 'WEB端 2小时前 GMV'),
  ('gmv', '总成交金额', 98750.5000, 'hour', DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 1 HOUR), '%Y-%m-%d %H:00:00'), 'platform', 'WEB', 'WEB端 1小时前 GMV'),
  ('gmv', '总成交金额', 112350.8000, 'hour', DATE_FORMAT(NOW(), '%Y-%m-%d %H:00:00'), 'platform', 'WEB', 'WEB端当前小时 GMV');

-- 3.2 订单量指标 - 小时粒度
INSERT INTO `bi_realtime_metrics` 
  (`metric_type`, `metric_name`, `metric_value`, `time_granularity`, `time_value`, `dimension`, `dimension_value`, `remark`) 
VALUES
  ('order', '订单数量', 256.0000, 'hour', DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 2 HOUR), '%Y-%m-%d %H:00:00'), 'platform', 'APP', '2小时前订单数'),
  ('order', '订单数量', 312.0000, 'hour', DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 1 HOUR), '%Y-%m-%d %H:00:00'), 'platform', 'APP', '1小时前订单数'),
  ('order', '订单数量', 389.0000, 'hour', DATE_FORMAT(NOW(), '%Y-%m-%d %H:00:00'), 'platform', 'APP', '当前小时订单数'),
  ('order', '订单数量', 156.0000, 'hour', DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 2 HOUR), '%Y-%m-%d %H:00:00'), 'platform', 'WEB', 'WEB端 2小时前订单数'),
  ('order', '订单数量', 189.0000, 'hour', DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 1 HOUR), '%Y-%m-%d %H:00:00'), 'platform', 'WEB', 'WEB端 1小时前订单数'),
  ('order', '订单数量', 225.0000, 'hour', DATE_FORMAT(NOW(), '%Y-%m-%d %H:00:00'), 'platform', 'WEB', 'WEB端当前小时订单数');

-- 3.3 用户指标 - 天粒度
INSERT INTO `bi_realtime_metrics` 
  (`metric_type`, `metric_name`, `metric_value`, `time_granularity`, `time_value`, `dimension`, `dimension_value`, `remark`) 
VALUES
  ('user', '新增用户数', 45.0000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), 'region', '北京市', '北京市新增用户'),
  ('user', '新增用户数', 38.0000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), 'region', '上海市', '上海市新增用户'),
  ('user', '新增用户数', 52.0000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), 'region', '广东省', '广东省新增用户'),
  ('user', '新增用户数', 28.0000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), 'region', '浙江省', '浙江省新增用户'),
  ('user', '活跃用户数', 15680.0000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), NULL, NULL, '全国活跃用户数'),
  ('user', '用户留存率', 78.5000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), NULL, NULL, '7日留存率');

-- 3.4 商家指标 - 天粒度
INSERT INTO `bi_realtime_metrics` 
  (`metric_type`, `metric_name`, `metric_value`, `time_granularity`, `time_value`, `dimension`, `dimension_value`, `remark`) 
VALUES
  ('merchant', '活跃商家数', 1250.0000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), NULL, NULL, '全国活跃商家数'),
  ('merchant', '新增商家数', 15.0000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), NULL, NULL, '今日新增商家数'),
  ('merchant', '商家活跃率', 85.2000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), NULL, NULL, '商家活跃率');

-- 3.5 分类维度 GMV
INSERT INTO `bi_realtime_metrics` 
  (`metric_type`, `metric_name`, `metric_value`, `time_granularity`, `time_value`, `dimension`, `dimension_value`, `remark`) 
VALUES
  ('gmv', '服务类 GMV', 85620.3000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), 'category', '服务', '服务类商品 GMV'),
  ('gmv', '商品类 GMV', 256780.9000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), 'category', '商品', '实物商品 GMV'),
  ('gmv', '宠物食品 GMV', 125600.5000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), 'category', '宠物食品', '宠物食品 GMV'),
  ('gmv', '宠物用品 GMV', 89450.2000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), 'category', '宠物用品', '宠物用品 GMV'),
  ('gmv', '宠物医疗 GMV', 45230.8000, 'day', DATE_FORMAT(NOW(), '%Y-%m-%d 00:00:00'), 'category', '宠物医疗', '宠物医疗 GMV');

-- ============================================================
-- 4. 插入地域统计测试数据 (bi_region_stats)
-- ============================================================

-- 4.1 省级地域统计
INSERT INTO `bi_region_stats` 
  (`region_code`, `region_name`, `region_level`, `parent_region_code`, `metric_type`, `metric_name`, `metric_value`, `metric_unit`, `stats_date`, `stats_hour`, `growth_rate`, `rank_in_parent`, `data_source`) 
VALUES
  ('110000', '北京市', 'province', NULL, 'gmv', '总成交金额', 568920.5000, '元', CURDATE(), NULL, 15.60, 1, 'order_system'),
  ('110000', '北京市', 'province', NULL, 'order', '订单数量', 2560.0000, '个', CURDATE(), NULL, 12.30, 1, 'order_system'),
  ('110000', '北京市', 'province', NULL, 'user', '活跃用户数', 15680.0000, '人', CURDATE(), NULL, 8.50, 2, 'user_system'),
  ('310000', '上海市', 'province', NULL, 'gmv', '总成交金额', 489650.7500, '元', CURDATE(), NULL, 10.20, 2, 'order_system'),
  ('310000', '上海市', 'province', NULL, 'order', '订单数量', 2180.0000, '个', CURDATE(), NULL, 9.80, 2, 'order_system'),
  ('310000', '上海市', 'province', NULL, 'user', '活跃用户数', 12580.0000, '人', CURDATE(), NULL, 6.50, 3, 'user_system'),
  ('440000', '广东省', 'province', NULL, 'gmv', '总成交金额', 425680.3000, '元', CURDATE(), NULL, 18.50, 3, 'order_system'),
  ('440000', '广东省', 'province', NULL, 'order', '订单数量', 1890.0000, '个', CURDATE(), NULL, 15.20, 3, 'order_system'),
  ('440000', '广东省', 'province', NULL, 'user', '活跃用户数', 18960.0000, '人', CURDATE(), NULL, 12.30, 1, 'user_system'),
  ('330000', '浙江省', 'province', NULL, 'gmv', '总成交金额', 356920.8000, '元', CURDATE(), NULL, 8.90, 4, 'order_system'),
  ('330000', '浙江省', 'province', NULL, 'order', '订单数量', 1560.0000, '个', CURDATE(), NULL, 7.50, 4, 'order_system'),
  ('330000', '浙江省', 'province', NULL, 'user', '活跃用户数', 9850.0000, '人', CURDATE(), NULL, 5.20, 4, 'user_system');

-- 4.2 市级地域统计
INSERT INTO `bi_region_stats` 
  (`region_code`, `region_name`, `region_level`, `parent_region_code`, `metric_type`, `metric_name`, `metric_value`, `metric_unit`, `stats_date`, `stats_hour`, `growth_rate`, `rank_in_parent`, `data_source`) 
VALUES
  ('110100', '北京市市辖区', 'city', '110000', 'gmv', '总成交金额', 456780.2500, '元', CURDATE(), NULL, 14.50, 1, 'order_system'),
  ('110100', '北京市市辖区', 'city', '110000', 'order', '订单数量', 2050.0000, '个', CURDATE(), NULL, 11.80, 1, 'order_system'),
  ('310100', '上海市市辖区', 'city', '310000', 'gmv', '总成交金额', 389560.5000, '元', CURDATE(), NULL, 9.80, 1, 'order_system'),
  ('310100', '上海市市辖区', 'city', '310000', 'order', '订单数量', 1750.0000, '个', CURDATE(), NULL, 8.50, 1, 'order_system'),
  ('440100', '广州市', 'city', '440000', 'gmv', '总成交金额', 256890.6000, '元', CURDATE(), NULL, 20.50, 1, 'order_system'),
  ('440100', '广州市', 'city', '440000', 'order', '订单数量', 1150.0000, '个', CURDATE(), NULL, 18.20, 1, 'order_system'),
  ('440300', '深圳市', 'city', '440000', 'gmv', '总成交金额', 125680.2000, '元', CURDATE(), NULL, 15.80, 2, 'order_system'),
  ('440300', '深圳市', 'city', '440000', 'order', '订单数量', 560.0000, '个', CURDATE(), NULL, 12.50, 2, 'order_system');

-- 4.3 区级地域统计
INSERT INTO `bi_region_stats` 
  (`region_code`, `region_name`, `region_level`, `parent_region_code`, `metric_type`, `metric_name`, `metric_value`, `metric_unit`, `stats_date`, `stats_hour`, `growth_rate`, `rank_in_parent`, `data_source`) 
VALUES
  ('110101', '东城区', 'district', '110100', 'gmv', '总成交金额', 125680.5000, '元', CURDATE(), NULL, 18.20, 1, 'order_system'),
  ('110101', '东城区', 'district', '110100', 'order', '订单数量', 560.0000, '个', CURDATE(), NULL, 15.50, 1, 'order_system'),
  ('110102', '西城区', 'district', '110100', 'gmv', '总成交金额', 115920.7500, '元', CURDATE(), NULL, 16.50, 2, 'order_system'),
  ('110102', '西城区', 'district', '110100', 'order', '订单数量', 520.0000, '个', CURDATE(), NULL, 14.20, 2, 'order_system'),
  ('310101', '黄浦区', 'district', '310100', 'gmv', '总成交金额', 156780.3000, '元', CURDATE(), NULL, 12.50, 1, 'order_system'),
  ('310101', '黄浦区', 'district', '310100', 'order', '订单数量', 680.0000, '个', CURDATE(), NULL, 10.80, 1, 'order_system'),
  ('310102', '徐汇区', 'district', '310100', 'gmv', '总成交金额', 98560.5000, '元', CURDATE(), NULL, 8.90, 2, 'order_system'),
  ('310102', '徐汇区', 'district', '310100', 'order', '订单数量', 450.0000, '个', CURDATE(), NULL, 7.50, 2, 'order_system');

-- 4.4 小时粒度地域统计（用于实时热力图）
INSERT INTO `bi_region_stats` 
  (`region_code`, `region_name`, `region_level`, `parent_region_code`, `metric_type`, `metric_name`, `metric_value`, `metric_unit`, `stats_date`, `stats_hour`, `growth_rate`, `rank_in_parent`, `data_source`) 
VALUES
  ('110000', '北京市', 'province', NULL, 'gmv', '实时成交金额', 25680.5000, '元', CURDATE(), HOUR(NOW()), 25.60, 1, 'order_system'),
  ('310000', '上海市', 'province', NULL, 'gmv', '实时成交金额', 18950.7500, '元', CURDATE(), HOUR(NOW()), 18.20, 2, 'order_system'),
  ('440000', '广东省', 'province', NULL, 'gmv', '实时成交金额', 22560.3000, '元', CURDATE(), HOUR(NOW()), 22.50, 3, 'order_system'),
  ('330000', '浙江省', 'province', NULL, 'gmv', '实时成交金额', 15890.8000, '元', CURDATE(), HOUR(NOW()), 15.80, 4, 'order_system');

-- ============================================================
-- 5. 插入地域异常检测测试数据 (bi_region_anomaly)
-- ============================================================

INSERT INTO `bi_region_anomaly` 
  (`region_code`, `region_name`, `anomaly_type`, `anomaly_subtype`, `metric_type`, `metric_name`, `anomaly_value`, `baseline_value`, `threshold_value`, `change_rate`, `change_absolute`, `anomaly_score`, `detection_algorithm`, `confidence_level`, `anomaly_duration`, `affected_merchants`, `affected_orders`, `estimated_loss`, `anomaly_description`, `evidence_data`, `is_handled`, `handled_at`, `handled_by`, `handle_method`, `handle_result`, `is_false_alarm`, `detected_at`) 
VALUES
  ('110101', '东城区', 'sales_surge', 'abnormal_high', 'gmv', '成交金额', 256780.5000, 85000.0000, 200000.0000, 202.09, 171780.5000, 95.5000, '3sigma', 0.95, 30, 15, 450, NULL, '东城区 GMV 异常激增，超过阈值 200%，疑似刷单行为', '{"hourly_data": [85000, 92000, 256780], "merchant_count": 15}', FALSE, NULL, NULL, NULL, NULL, FALSE, NOW()),
  ('310101', '黄浦区', 'order_surge', 'abnormal_high', 'order', '订单数量', 1580.0000, 450.0000, 1000.0000, 251.11, 1130.0000, 88.2000, 'isolation_forest', 0.88, 45, 8, 1580, NULL, '黄浦区订单量异常激增，疑似刷单行为', '{"order_sources": ["APP", "WEB"], "time_distribution": [450, 520, 1580]}', TRUE, DATE_SUB(NOW(), INTERVAL 1 HOUR), 'SYSTEM', 'auto', '自动触发限流措施', FALSE, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
  ('440000', '广东省', 'traffic_anomaly', 'abnormal_low', 'user', '活跃用户数', 5680.0000, 15000.0000, 10000.0000, -62.13, -9320.0000, 75.8000, 'zscore', 0.82, 60, 120, 0, 15000.00, '广东省活跃用户数异常下降，需关注', '{"user_trend": [15000, 12500, 5680], "possible_causes": ["network", "promotion_end"]}', FALSE, NULL, NULL, NULL, NULL, FALSE, NOW()),
  ('330000', '浙江省', 'price_anomaly', 'abnormal_low', 'gmv', '客单价', 15.5000, 85.0000, 50.0000, -81.76, -69.5000, 82.3000, '3sigma', 0.90, 120, 35, 256, 5000.00, '浙江省客单价异常偏低，可能存在低价倾销', '{"avg_prices": [85, 78, 15.5], "category_breakdown": {"food": 12, "supplies": 18}}', TRUE, DATE_SUB(NOW(), INTERVAL 30 MINUTE), 'admin001', 'manual', '人工核查后确认为促销活动', TRUE, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
  ('110102', '西城区', 'order_surge', 'abnormal_high', 'order', '订单数量', 2350.0000, 520.0000, 1500.0000, 351.92, 1830.0000, 92.1000, 'isolation_forest', 0.91, 15, 12, 2350, NULL, '西城区订单量异常激增 351%，需人工核查', '{"peak_hours": [10, 11, 12], "merchant_ids": [1001, 1002, 1003]}', FALSE, NULL, NULL, NULL, NULL, FALSE, NOW()),
  ('440300', '深圳市', 'price_anomaly', 'abnormal_high', 'gmv', '客单价', 580.0000, 120.0000, 300.0000, 383.33, 460.0000, 78.5000, 'zscore', 0.85, 20, 5, 45, NULL, '深圳市客单价异常偏高，可能存在价格欺诈', '{"price_range": [120, 150, 580], "category": "pet_services"}', FALSE, NULL, NULL, NULL, NULL, FALSE, NOW());

-- ============================================================
-- 6. 插入预警处置记录测试数据 (bi_alert_action)
-- ============================================================

INSERT INTO `bi_alert_action` 
  (`alert_id`, `alert_type`, `action_type`, `action_target`, `action_target_id`, `action_target_name`, `action_value`, `action_reason`, `action_rule`, `action_result`, `original_value`, `new_value`, `reversible`, `auto_recover`, `recover_at`, `executed_by`, `notification_sent`, `notification_recipients`) 
VALUES
  (2, 'order_surge', 'restrict', 'merchant', 1001, '某某宠物店', 0.5000, '订单量异常激增，触发限流规则', 'RULE_ORDER_SURGE_001', '限制商家接单量至正常的 50%', 1.0000, 0.5000, TRUE, TRUE, DATE_ADD(NOW(), INTERVAL 24 HOUR), 'SYSTEM', TRUE, '["merchant_1001", "admin_alert"]'),
  (4, 'price_anomaly', 'warn', 'merchant', 1025, '低价宠物用品店', NULL, '客单价异常偏低，发出警告', 'RULE_PRICE_ANOMALY_001', '已发送警告通知，要求商家说明情况', NULL, NULL, TRUE, FALSE, NULL, 'admin001', TRUE, '["merchant_1025"]'),
  (1, 'sales_surge', 'demote', 'merchant', 1008, '异常商家店铺', 0.3000, 'GMV 异常激增，疑似刷单，降低搜索权重', 'RULE_SALES_ANOMALY_001', '搜索权重降至 0.3，推荐权重降至 0.5', 1.0000, 0.3000, TRUE, TRUE, DATE_ADD(NOW(), INTERVAL 72 HOUR), 'SYSTEM', TRUE, '["merchant_1008", "admin_alert"]'),
  (5, 'order_surge', 'freeze', 'merchant', 1012, '可疑刷单店铺', NULL, '订单量异常激增 351%，冻结店铺待核查', 'RULE_ORDER_SURGE_FREEZE', '店铺已冻结，等待人工核查', 'active', 'frozen', TRUE, FALSE, NULL, 'SYSTEM', TRUE, '["merchant_1012", "admin_urgent"]'),
  (6, 'price_anomaly', 'warn', 'merchant', 1018, '高价服务店', NULL, '客单价异常偏高，发出警告并要求说明', 'RULE_PRICE_ANOMALY_HIGH', '已发送警告通知，要求提供价格说明', NULL, NULL, TRUE, FALSE, NULL, 'admin001', TRUE, '["merchant_1018"]');

-- ============================================================
-- 7. 插入店铺权重配置测试数据 (merchant_weight)
-- ============================================================

INSERT INTO `merchant_weight` 
  (`merchant_id`, `merchant_name`, `weight_score`, `search_weight`, `recommendation_weight`, `ranking_weight`, `weight_level`, `penalty_reason`, `penalty_type`, `penalty_score`, `penalty_start`, `penalty_end`, `penalty_duration_days`, `is_active`, `is_automatic`, `weight_factors`) 
VALUES
  (1001, '某某宠物店', 65.5000, 0.5000, 0.6000, 0.5500, 'low', '订单量异常激增，疑似刷单', 'anomaly', 35.00, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), 7, TRUE, TRUE, '{"service_score": 70, "product_score": 65, "complaint_score": 50, "delivery_score": 75}'),
  (1002, '优质宠物服务店', 95.8000, 1.0000, 1.0000, 1.0000, 'normal', NULL, NULL, NULL, NULL, NULL, NULL, TRUE, TRUE, '{"service_score": 98, "product_score": 95, "complaint_score": 100, "delivery_score": 92}'),
  (1003, '宠物用品旗舰店', 88.2000, 0.9500, 0.9000, 0.9200, 'normal', NULL, NULL, NULL, NULL, NULL, NULL, TRUE, TRUE, '{"service_score": 90, "product_score": 92, "complaint_score": 85, "delivery_score": 88}'),
  (1004, '违规宠物店', 35.0000, 0.2000, 0.3000, 0.2500, 'very_low', '多次被投诉，售卖假货', 'complaint', 65.00, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), 30, TRUE, FALSE, '{"service_score": 40, "product_score": 30, "complaint_score": 20, "delivery_score": 50}'),
  (1005, '冻结店铺', 0.0000, 0.0000, 0.0000, 0.0000, 'frozen', '严重违规，永久冻结', 'violation', 100.00, NOW(), NULL, NULL, TRUE, FALSE, '{"service_score": 0, "product_score": 0, "complaint_score": 0, "delivery_score": 0}'),
  (1006, '北京宠物医院', 92.5000, 0.9800, 0.9500, 0.9600, 'normal', NULL, NULL, NULL, NULL, NULL, NULL, TRUE, TRUE, '{"service_score": 95, "product_score": 88, "complaint_score": 98, "delivery_score": 90}'),
  (1007, '上海宠物美容', 85.6000, 0.9000, 0.8500, 0.8800, 'normal', NULL, NULL, NULL, NULL, NULL, NULL, TRUE, TRUE, '{"service_score": 88, "product_score": 82, "complaint_score": 90, "delivery_score": 85}'),
  (1008, '异常商家店铺', 45.2000, 0.3000, 0.5000, 0.4000, 'low', 'GMV 异常激增，疑似刷单', 'anomaly', 55.00, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 3, TRUE, TRUE, '{"service_score": 55, "product_score": 45, "complaint_score": 40, "delivery_score": 60}'),
  (1012, '可疑刷单店铺', 0.0000, 0.0000, 0.0000, 0.0000, 'frozen', '订单量异常激增 351%，冻结待核查', 'anomaly', 100.00, NOW(), NULL, NULL, TRUE, TRUE, '{"service_score": 30, "product_score": 25, "complaint_score": 15, "delivery_score": 40}'),
  (1018, '高价服务店', 72.3000, 0.8000, 0.7500, 0.7800, 'low', '客单价异常偏高，警告待说明', 'anomaly', 28.00, NOW(), DATE_ADD(NOW(), INTERVAL 5 DAY), 5, TRUE, TRUE, '{"service_score": 75, "product_score": 70, "complaint_score": 80, "delivery_score": 68}');

-- ============================================================
-- 8. 插入地域信息测试数据 (bi_region_info)
-- ============================================================

INSERT INTO `bi_region_info` 
  (`region_code`, `region_name`, `region_level`, `parent_region_code`, `full_path`, `sort_order`, `is_active`) 
VALUES
  ('110000', '北京市', 'province', NULL, '北京市', 1, TRUE),
  ('310000', '上海市', 'province', NULL, '上海市', 2, TRUE),
  ('440000', '广东省', 'province', NULL, '广东省', 3, TRUE),
  ('330000', '浙江省', 'province', NULL, '浙江省', 4, TRUE),
  ('110100', '北京市市辖区', 'city', '110000', '北京市/北京市市辖区', 1, TRUE),
  ('110101', '东城区', 'district', '110100', '北京市/北京市市辖区/东城区', 1, TRUE),
  ('110102', '西城区', 'district', '110100', '北京市/北京市市辖区/西城区', 2, TRUE),
  ('310100', '上海市市辖区', 'city', '310000', '上海市/上海市市辖区', 1, TRUE),
  ('310101', '黄浦区', 'district', '310100', '上海市/上海市市辖区/黄浦区', 1, TRUE),
  ('310102', '徐汇区', 'district', '310100', '上海市/上海市市辖区/徐汇区', 2, TRUE),
  ('440100', '广州市', 'city', '440000', '广东省/广州市', 1, TRUE),
  ('440300', '深圳市', 'city', '440000', '广东省/深圳市', 2, TRUE);

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 9. 数据验证查询
-- ============================================================

SELECT '========================================' AS '';
SELECT 'BI 实时数据测试数据插入完成' AS '状态';
SELECT '========================================' AS '';

SELECT '1. 实时指标数据验证' AS '验证项';
SELECT metric_type, metric_name, time_granularity, COUNT(*) as record_count 
FROM bi_realtime_metrics 
GROUP BY metric_type, metric_name, time_granularity
ORDER BY metric_type, metric_name;

SELECT '2. 地域统计数据验证' AS '验证项';
SELECT region_level, COUNT(*) as region_count, SUM(CASE WHEN metric_type = 'gmv' THEN 1 ELSE 0 END) as gmv_count
FROM bi_region_stats 
GROUP BY region_level;

SELECT '3. 异常检测数据验证' AS '验证项';
SELECT anomaly_type, is_handled, COUNT(*) as count 
FROM bi_region_anomaly 
GROUP BY anomaly_type, is_handled;

SELECT '4. 预警处置数据验证' AS '验证项';
SELECT action_type, COUNT(*) as count 
FROM bi_alert_action 
GROUP BY action_type;

SELECT '5. 店铺权重数据验证' AS '验证项';
SELECT weight_level, COUNT(*) as count, AVG(weight_score) as avg_score
FROM merchant_weight 
GROUP BY weight_level;

SELECT '6. 地域信息数据验证' AS '验证项';
SELECT region_level, COUNT(*) as count 
FROM bi_region_info 
GROUP BY region_level;

SELECT '========================================' AS '';
SELECT '所有测试数据已成功插入！' AS '结果';
SELECT '========================================' AS '';
