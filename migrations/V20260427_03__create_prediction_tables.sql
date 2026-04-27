-- =====================================================
-- 预测分析相关数据库表迁移脚本
-- 创建时间：2026-04-27
-- 版本：V20260427_03
-- 说明：包含库存预测、医疗资源调度增强、供需匹配等模块
-- =====================================================

USE cg;

-- =====================================================
-- 1. 库存预测表 (inventory_prediction)
-- =====================================================
DROP TABLE IF EXISTS `inventory_prediction`;
CREATE TABLE `inventory_prediction` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '预测ID',
  `merchant_id` INT NOT NULL COMMENT '商家ID',
  `product_id` INT NOT NULL COMMENT '商品ID',
  `prediction_date` DATE NOT NULL COMMENT '预测日期',
  `predicted_demand` DECIMAL(20,4) NOT NULL COMMENT '预测需求量',
  `confidence_score` DECIMAL(5,2) COMMENT '置信度评分（0-100）',
  `weather_factor` DECIMAL(5,2) COMMENT '天气影响因子',
  `seasonal_factor` DECIMAL(5,2) COMMENT '季节性因子',
  `historical_data` JSON COMMENT '历史数据（JSON格式）',
  `actual_demand` DECIMAL(20,4) COMMENT '实际需求量',
  `prediction_error` DECIMAL(10,4) COMMENT '预测误差率（%）',
  `model_version` VARCHAR(20) COMMENT '模型版本',
  `prediction_type` VARCHAR(20) DEFAULT 'daily' COMMENT '预测类型：daily/weekly/monthly',
  `status` VARCHAR(20) DEFAULT 'active' COMMENT '状态：active/archived',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_prediction_date` (`prediction_date`),
  INDEX `idx_merchant_product_date` (`merchant_id`, `product_id`, `prediction_date`),
  INDEX `idx_status` (`status`),
  INDEX `idx_created_at` (`created_at`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='库存预测表';

-- =====================================================
-- 2. 医疗资源调度增强字段（如需补充）
-- 说明：medical_resource_schedule 表已在 V20260427__create_prediction_decision_system.sql 中创建
-- 此处仅添加预测相关字段（如果不存在）
-- =====================================================

-- 检查并添加预测需求字段
SET @col_exists = (SELECT COUNT(*) FROM information_schema.columns 
                   WHERE table_schema = 'cg' 
                   AND table_name = 'medical_resource_schedule' 
                   AND column_name = 'predicted_demand');

SET @sql = IF(@col_exists = 0, 
    'ALTER TABLE `medical_resource_schedule` ADD COLUMN `predicted_demand` DECIMAL(20,4) COMMENT ''预测需求量'' AFTER `resource_capacity`',
    'SELECT ''Column predicted_demand already exists'' AS info');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加短缺预警字段
SET @col_exists = (SELECT COUNT(*) FROM information_schema.columns 
                   WHERE table_schema = 'cg' 
                   AND table_name = 'medical_resource_schedule' 
                   AND column_name = 'shortage_alert');

SET @sql = IF(@col_exists = 0, 
    'ALTER TABLE `medical_resource_schedule` ADD COLUMN `shortage_alert` TINYINT DEFAULT 0 COMMENT ''短缺预警（0：否，1：是）'' AFTER `available_capacity`',
    'SELECT ''Column shortage_alert already exists'' AS info');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 检查并添加备注字段
SET @col_exists = (SELECT COUNT(*) FROM information_schema.columns 
                   WHERE table_schema = 'cg' 
                   AND table_name = 'medical_resource_schedule' 
                   AND column_name = 'notes');

SET @sql = IF(@col_exists = 0, 
    'ALTER TABLE `medical_resource_schedule` ADD COLUMN `notes` TEXT COMMENT ''备注'' AFTER `shortage_alert`',
    'SELECT ''Column notes already exists'' AS info');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- =====================================================
-- 3. 供需匹配表 (supply_demand_match)
-- =====================================================
DROP TABLE IF EXISTS `supply_demand_match`;
CREATE TABLE `supply_demand_match` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '匹配ID',
  `pet_breed` VARCHAR(100) NOT NULL COMMENT '宠物品种',
  `demand_region` VARCHAR(100) NOT NULL COMMENT '需求区域',
  `province` VARCHAR(50) COMMENT '省份',
  `city` VARCHAR(50) COMMENT '城市',
  `district` VARCHAR(50) COMMENT '区县',
  `demand_quantity` INT NOT NULL DEFAULT 0 COMMENT '需求量',
  `supply_quantity` INT NOT NULL DEFAULT 0 COMMENT '供应量',
  `gap` INT NOT NULL DEFAULT 0 COMMENT '供需缺口（正数为供不应求，负数为供过于求）',
  `gap_ratio` DECIMAL(10,4) COMMENT '缺口比例（%）',
  `avg_demand_price` DECIMAL(10,2) COMMENT '平均需求价格',
  `avg_supply_price` DECIMAL(10,2) COMMENT '平均供应价格',
  `price_trend` VARCHAR(20) COMMENT '价格趋势：up/down/stable',
  `trend_analysis` JSON COMMENT '趋势分析数据（JSON格式）',
  `hot_level` INT DEFAULT 3 COMMENT '热门程度：1-5级',
  `match_score` DECIMAL(5,2) COMMENT '匹配度评分（0-100）',
  `recommendation` TEXT COMMENT '推荐建议',
  `data_source` VARCHAR(50) COMMENT '数据来源',
  `statistics_period` VARCHAR(20) DEFAULT 'monthly' COMMENT '统计周期：daily/weekly/monthly/quarterly/yearly',
  `period_start_date` DATE COMMENT '统计周期开始日期',
  `period_end_date` DATE COMMENT '统计周期结束日期',
  `status` VARCHAR(20) DEFAULT 'active' COMMENT '状态：active/archived',
  `created_by` INT COMMENT '创建人ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_pet_breed` (`pet_breed`),
  INDEX `idx_demand_region` (`demand_region`),
  INDEX `idx_province_city` (`province`, `city`),
  INDEX `idx_gap` (`gap`),
  INDEX `idx_statistics_period` (`statistics_period`),
  INDEX `idx_period_date` (`period_start_date`, `period_end_date`),
  INDEX `idx_status` (`status`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='供需匹配表';

-- =====================================================
-- 4. 创建索引优化
-- =====================================================

-- 库存预测表复合索引
CREATE INDEX `idx_merchant_product_pred_date` ON `inventory_prediction` (`merchant_id`, `product_id`, `prediction_date` DESC);

-- 供需匹配表复合索引
CREATE INDEX `idx_breed_region_period` ON `supply_demand_match` (`pet_breed`, `demand_region`, `period_start_date` DESC);

-- =====================================================
-- 5. 初始化示例数据
-- =====================================================

-- 5.1 初始化库存预测数据
INSERT INTO `inventory_prediction` (`merchant_id`, `product_id`, `prediction_date`, `predicted_demand`, 
                                     `confidence_score`, `weather_factor`, `seasonal_factor`, 
                                     `historical_data`, `prediction_type`, `status`) VALUES
(1, 1, '2026-04-28', 150.5, 85.50, 1.05, 1.20, 
 '{"last_7_days": [120, 135, 142, 138, 145, 150, 148], "avg": 139.7}', 'daily', 'active'),
(1, 2, '2026-04-28', 80.3, 78.20, 0.95, 1.10, 
 '{"last_7_days": [75, 78, 82, 79, 81, 83, 80], "avg": 79.7}', 'daily', 'active'),
(1, 3, '2026-04-28', 45.0, 72.30, 1.00, 0.90, 
 '{"last_7_days": [40, 42, 45, 43, 46, 48, 44], "avg": 44.0}', 'daily', 'active'),
(1, 1, '2026-05-01', 200.0, 82.00, 1.10, 1.35, 
 '{"last_30_days": {"avg": 155.2, "max": 210, "min": 100}}', 'weekly', 'active');

-- 5.2 初始化供需匹配数据
INSERT INTO `supply_demand_match` (`pet_breed`, `demand_region`, `province`, `city`, `district`,
                                    `demand_quantity`, `supply_quantity`, `gap`, `gap_ratio`,
                                    `avg_demand_price`, `avg_supply_price`, `price_trend`,
                                    `trend_analysis`, `hot_level`, `match_score`,
                                    `recommendation`, `statistics_period`, `period_start_date`, `period_end_date`, `status`) VALUES
('金毛寻回犬', '北京市朝阳区', '北京市', '北京市', '朝阳区', 
 150, 80, 70, 87.50, 3500.00, 3200.00, 'up',
 '{"demand_trend": "上升", "supply_trend": "平稳", "peak_season": "春季"}', 5, 65.00,
 '建议增加金毛犬供应，市场需求旺盛，价格呈上涨趋势', 'monthly', '2026-03-01', '2026-03-31', 'active'),
('英国短毛猫', '上海市浦东新区', '上海市', '上海市', '浦东新区', 
 200, 180, 20, 11.11, 2800.00, 2600.00, 'stable',
 '{"demand_trend": "平稳", "supply_trend": "上升", "peak_season": "全年"}', 4, 85.00,
 '供需基本平衡，可适当增加高端血统猫供应', 'monthly', '2026-03-01', '2026-03-31', 'active'),
('柯基犬', '广州市天河区', '广东省', '广州市', '天河区', 
 120, 150, -30, -20.00, 4000.00, 3800.00, 'down',
 '{"demand_trend": "下降", "supply_trend": "过剩", "peak_season": "夏季"}', 3, 75.00,
 '供应略有过剩，建议控制繁殖数量或拓展其他区域市场', 'monthly', '2026-03-01', '2026-03-31', 'active'),
('比熊犬', '深圳市南山区', '广东省', '深圳市', '南山区', 
 80, 50, 30, 60.00, 3200.00, 3000.00, 'up',
 '{"demand_trend": "上升", "supply_trend": "紧缺", "peak_season": "节假日"}', 4, 70.00,
 '市场需求大于供应，建议增加比熊犬引进渠道', 'monthly', '2026-03-01', '2026-03-31', 'active');

-- =====================================================
-- 6. 创建视图
-- =====================================================

-- 6.1 库存预测汇总视图
CREATE OR REPLACE VIEW `v_inventory_prediction_summary` AS
SELECT 
    merchant_id,
    prediction_date,
    COUNT(DISTINCT product_id) AS product_count,
    SUM(predicted_demand) AS total_predicted_demand,
    AVG(confidence_score) AS avg_confidence_score,
    SUM(CASE WHEN confidence_score >= 80 THEN 1 ELSE 0 END) AS high_confidence_count,
    SUM(CASE WHEN confidence_score < 60 THEN 1 ELSE 0 END) AS low_confidence_count
FROM `inventory_prediction`
WHERE status = 'active'
GROUP BY merchant_id, prediction_date;

-- 6.2 供需匹配汇总视图
CREATE OR REPLACE VIEW `v_supply_demand_match_summary` AS
SELECT 
    pet_breed,
    province,
    city,
    COUNT(*) AS record_count,
    SUM(demand_quantity) AS total_demand,
    SUM(supply_quantity) AS total_supply,
    SUM(gap) AS total_gap,
    AVG(gap_ratio) AS avg_gap_ratio,
    AVG(match_score) AS avg_match_score,
    SUM(CASE WHEN gap > 0 THEN 1 ELSE 0 END) AS shortage_count,
    SUM(CASE WHEN gap < 0 THEN 1 ELSE 0 END) AS surplus_count,
    SUM(CASE WHEN gap = 0 THEN 1 ELSE 0 END) AS balanced_count
FROM `supply_demand_match`
WHERE status = 'active'
GROUP BY pet_breed, province, city;

-- 6.3 区域供需热点视图
CREATE OR REPLACE VIEW `v_region_supply_demand_hotspot` AS
SELECT 
    demand_region,
    province,
    city,
    COUNT(DISTINCT pet_breed) AS breed_variety,
    SUM(demand_quantity) AS total_demand,
    SUM(supply_quantity) AS total_supply,
    ROUND((SUM(demand_quantity) - SUM(supply_quantity)) / NULLIF(SUM(demand_quantity), 0) * 100, 2) AS demand_supply_ratio,
    AVG(hot_level) AS avg_hot_level,
    CASE 
        WHEN SUM(gap) > 100 THEN '严重短缺'
        WHEN SUM(gap) > 50 THEN '中度短缺'
        WHEN SUM(gap) > 0 THEN '轻度短缺'
        WHEN SUM(gap) = 0 THEN '供需平衡'
        ELSE '供应过剩'
    END AS supply_status
FROM `supply_demand_match`
WHERE status = 'active'
GROUP BY demand_region, province, city
ORDER BY total_demand DESC;

-- =====================================================
-- 迁移完成
-- =====================================================

SELECT '========================================' AS '';
SELECT '预测分析表迁移完成！' AS '状态';
SELECT '========================================' AS '';
SELECT '已创建/更新的表:' AS '信息';
SELECT '1. inventory_prediction - 库存预测表' AS '表名';
SELECT '2. medical_resource_schedule - 医疗资源调度表（已增强字段）' AS '表名';
SELECT '3. supply_demand_match - 供需匹配表' AS '表名';
SELECT '========================================' AS '';
SELECT '已创建的视图:' AS '信息';
SELECT '1. v_inventory_prediction_summary - 库存预测汇总视图' AS '视图名';
SELECT '2. v_supply_demand_match_summary - 供需匹配汇总视图' AS '视图名';
SELECT '3. v_region_supply_demand_hotspot - 区域供需热点视图' AS '视图名';
SELECT '========================================' AS '';
