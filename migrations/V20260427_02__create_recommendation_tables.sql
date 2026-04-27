-- =====================================================
-- 推荐系统数据库迁移脚本
-- 创建时间：2026-04-27
-- 说明：包含推荐记录、推荐算法配置、宠物营养需求表
-- =====================================================

USE cg;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. 推荐记录表 (recommendation_log)
-- 说明：记录用户推荐历史，用于分析推荐效果和优化算法
-- =====================================================
DROP TABLE IF EXISTS `recommendation_log`;
CREATE TABLE `recommendation_log` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID',
    `pet_id` INT UNSIGNED DEFAULT NULL COMMENT '宠物 ID',
    `recommendation_type` VARCHAR(50) NOT NULL COMMENT '推荐类型：product/service/food/accessory/health',
    `recommended_items` JSON DEFAULT NULL COMMENT '推荐商品/服务列表（JSON格式）',
    `algorithm_used` VARCHAR(100) DEFAULT NULL COMMENT '使用的算法：collaborative/content_based/hybrid/popularity',
    `score` DECIMAL(5,2) DEFAULT NULL COMMENT '推荐得分',
    `clicked` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否点击：0-否，1-是',
    `clicked_items` JSON DEFAULT NULL COMMENT '点击的商品/服务列表（JSON格式）',
    `purchased` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否购买：0-否，1-是',
    `purchased_items` JSON DEFAULT NULL COMMENT '购买的商品/服务列表（JSON格式）',
    `purchase_amount` DECIMAL(10,2) DEFAULT NULL COMMENT '购买金额',
    `context_data` JSON DEFAULT NULL COMMENT '上下文数据（设备、位置、时间等）',
    `feedback_score` INT DEFAULT NULL COMMENT '用户反馈评分（1-5）',
    `feedback_comment` VARCHAR(500) DEFAULT NULL COMMENT '用户反馈评论',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_recommendation_log_user_id` (`user_id`),
    KEY `idx_recommendation_log_pet_id` (`pet_id`),
    KEY `idx_recommendation_log_type` (`recommendation_type`),
    KEY `idx_recommendation_log_algorithm` (`algorithm_used`),
    KEY `idx_recommendation_log_clicked` (`clicked`),
    KEY `idx_recommendation_log_purchased` (`purchased`),
    KEY `idx_recommendation_log_created_at` (`created_at`),
    KEY `idx_recommendation_log_user_type` (`user_id`, `recommendation_type`),
    CONSTRAINT `fk_recommendation_log_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_recommendation_log_pet` FOREIGN KEY (`pet_id`) REFERENCES `pet`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推荐记录表';

-- =====================================================
-- 2. 推荐算法配置表 (recommendation_algorithm)
-- 说明：配置和管理推荐算法参数
-- =====================================================
DROP TABLE IF EXISTS `recommendation_algorithm`;
CREATE TABLE `recommendation_algorithm` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `algorithm_name` VARCHAR(100) NOT NULL COMMENT '算法名称',
    `algorithm_code` VARCHAR(50) NOT NULL COMMENT '算法代码：collaborative_filtering/content_based/hybrid/popularity/deep_learning',
    `algorithm_type` VARCHAR(50) NOT NULL COMMENT '算法类型：user_based/item_based/hybrid/popularity/ai',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '算法描述',
    `config` JSON DEFAULT NULL COMMENT '算法配置参数（JSON格式）',
    `weight` DECIMAL(5,2) NOT NULL DEFAULT 1.00 COMMENT '算法权重（用于混合推荐）',
    `priority` INT NOT NULL DEFAULT 0 COMMENT '优先级（数值越大优先级越高）',
    `min_data_threshold` INT DEFAULT 100 COMMENT '最小数据量阈值',
    `fallback_algorithm_id` INT UNSIGNED DEFAULT NULL COMMENT '降级算法 ID',
    `cache_ttl` INT DEFAULT 300 COMMENT '缓存有效期（秒）',
    `batch_size` INT DEFAULT 1000 COMMENT '批处理大小',
    `schedule_cron` VARCHAR(100) DEFAULT NULL COMMENT '调度周期（Cron表达式）',
    `last_run_time` DATETIME DEFAULT NULL COMMENT '最后运行时间',
    `next_run_time` DATETIME DEFAULT NULL COMMENT '下次运行时间',
    `performance_metrics` JSON DEFAULT NULL COMMENT '性能指标（准确率、召回率等）',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled/testing',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_algorithm_code` (`algorithm_code`),
    KEY `idx_recommendation_algorithm_type` (`algorithm_type`),
    KEY `idx_recommendation_algorithm_status` (`status`),
    KEY `idx_recommendation_algorithm_priority` (`priority`),
    KEY `idx_recommendation_algorithm_weight` (`weight`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推荐算法配置表';

-- =====================================================
-- 3. 宠物营养需求表 (pet_nutrition_requirement)
-- 说明：记录不同品种宠物的营养需求标准
-- =====================================================
DROP TABLE IF EXISTS `pet_nutrition_requirement`;
CREATE TABLE `pet_nutrition_requirement` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `pet_type` VARCHAR(50) NOT NULL COMMENT '宠物类型：dog/cat/bird/fish/rabbit/hamster',
    `pet_breed` VARCHAR(100) DEFAULT NULL COMMENT '宠物品种（NULL表示通用）',
    `pet_age_range` VARCHAR(50) NOT NULL COMMENT '年龄阶段：puppy/adult/senior/kitten/adult_cat/senior_cat',
    `pet_size` VARCHAR(20) DEFAULT NULL COMMENT '体型：small/medium/large/giant',
    `weight_range_min` DECIMAL(10,2) DEFAULT NULL COMMENT '体重范围最小值（kg）',
    `weight_range_max` DECIMAL(10,2) DEFAULT NULL COMMENT '体重范围最大值（kg）',
    `protein_requirement` DECIMAL(10,2) NOT NULL COMMENT '蛋白质需求（克/天）',
    `fat_requirement` DECIMAL(10,2) NOT NULL COMMENT '脂肪需求（克/天）',
    `carb_requirement` DECIMAL(10,2) DEFAULT NULL COMMENT '碳水化合物需求（克/天）',
    `fiber_requirement` DECIMAL(10,2) DEFAULT NULL COMMENT '纤维需求（克/天）',
    `vitamin_requirement` JSON DEFAULT NULL COMMENT '维生素需求（JSON格式）',
    `mineral_requirement` JSON DEFAULT NULL COMMENT '矿物质需求（JSON格式）',
    `water_requirement` DECIMAL(10,2) DEFAULT NULL COMMENT '饮水需求（毫升/天）',
    `calorie_requirement` INT DEFAULT NULL COMMENT '热量需求（千卡/天）',
    `feeding_frequency` INT DEFAULT NULL COMMENT '建议喂食频率（次/天）',
    `portion_size` DECIMAL(10,2) DEFAULT NULL COMMENT '建议每份份量（克）',
    `special_notes` TEXT DEFAULT NULL COMMENT '特殊注意事项',
    `health_conditions` JSON DEFAULT NULL COMMENT '适用健康状态（JSON格式）',
    `activity_level` VARCHAR(20) DEFAULT 'normal' COMMENT '活动水平：low/normal/high',
    `is_default` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否默认配置：0-否，1-是',
    `source` VARCHAR(100) DEFAULT NULL COMMENT '数据来源',
    `verified` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已验证：0-否，1-是',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_pet_nutrition_pet_type` (`pet_type`),
    KEY `idx_pet_nutrition_breed` (`pet_breed`),
    KEY `idx_pet_nutrition_age_range` (`pet_age_range`),
    KEY `idx_pet_nutrition_pet_size` (`pet_size`),
    KEY `idx_pet_nutrition_status` (`status`),
    KEY `idx_pet_nutrition_is_default` (`is_default`),
    KEY `idx_pet_nutrition_type_breed_age` (`pet_type`, `pet_breed`, `pet_age_range`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='宠物营养需求表';

-- =====================================================
-- 恢复外部键检查
-- =====================================================
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 初始化数据
-- =====================================================

-- 初始化推荐算法配置
INSERT INTO `recommendation_algorithm` (`algorithm_name`, `algorithm_code`, `algorithm_type`, `description`, `config`, `weight`, `priority`, `min_data_threshold`, `cache_ttl`, `batch_size`, `status`) VALUES
('协同过滤推荐', 'collaborative_filtering', 'user_based', '基于用户行为的协同过滤算法，推荐相似用户喜欢的商品', '{"similarity_threshold": 0.5, "min_neighbors": 5, "max_neighbors": 50}', 0.30, 100, 1000, 300, 1000, 'enabled'),
('基于内容推荐', 'content_based', 'item_based', '基于商品属性的推荐算法，推荐与用户历史偏好相似的商品', '{"feature_weights": {"category": 0.3, "brand": 0.2, "price": 0.2, "tags": 0.3}}', 0.25, 90, 100, 300, 1000, 'enabled'),
('混合推荐算法', 'hybrid', 'hybrid', '结合多种推荐算法的混合推荐策略', '{"algorithms": ["collaborative_filtering", "content_based", "popularity"], "weights": [0.4, 0.3, 0.3]}', 0.35, 120, 500, 300, 1000, 'enabled'),
('热门推荐', 'popularity', 'popularity', '基于热度和销量的推荐算法', '{"time_window_days": 30, "min_sales": 10, "boost_factor": 1.5}', 0.10, 50, 10, 600, 5000, 'enabled');

-- 初始化宠物营养需求（犬类）
INSERT INTO `pet_nutrition_requirement` (`pet_type`, `pet_breed`, `pet_age_range`, `pet_size`, `weight_range_min`, `weight_range_max`, `protein_requirement`, `fat_requirement`, `carb_requirement`, `fiber_requirement`, `calorie_requirement`, `feeding_frequency`, `activity_level`, `is_default`, `source`, `verified`, `status`) VALUES
-- 幼犬
('dog', NULL, 'puppy', 'small', 1.0, 10.0, 25.0, 14.0, 30.0, 3.0, 400, 3, 'normal', 1, 'AAFCO标准', 1, 'enabled'),
('dog', NULL, 'puppy', 'medium', 10.0, 25.0, 50.0, 28.0, 60.0, 5.0, 900, 3, 'normal', 1, 'AAFCO标准', 1, 'enabled'),
('dog', NULL, 'puppy', 'large', 25.0, 45.0, 80.0, 45.0, 100.0, 8.0, 1400, 3, 'normal', 1, 'AAFCO标准', 1, 'enabled'),
('dog', NULL, 'puppy', 'giant', 45.0, 100.0, 120.0, 68.0, 150.0, 10.0, 2000, 3, 'normal', 1, 'AAFCO标准', 1, 'enabled'),
-- 成犬
('dog', NULL, 'adult', 'small', 1.0, 10.0, 18.0, 10.0, 25.0, 2.5, 350, 2, 'normal', 1, 'AAFCO标准', 1, 'enabled'),
('dog', NULL, 'adult', 'medium', 10.0, 25.0, 35.0, 20.0, 50.0, 4.0, 750, 2, 'normal', 1, 'AAFCO标准', 1, 'enabled'),
('dog', NULL, 'adult', 'large', 25.0, 45.0, 55.0, 30.0, 80.0, 6.0, 1200, 2, 'normal', 1, 'AAFCO标准', 1, 'enabled'),
('dog', NULL, 'adult', 'giant', 45.0, 100.0, 85.0, 50.0, 120.0, 8.0, 1800, 2, 'normal', 1, 'AAFCO标准', 1, 'enabled'),
-- 老年犬
('dog', NULL, 'senior', 'small', 1.0, 10.0, 15.0, 8.0, 20.0, 3.0, 280, 2, 'low', 1, 'AAFCO标准', 1, 'enabled'),
('dog', NULL, 'senior', 'medium', 10.0, 25.0, 30.0, 16.0, 40.0, 5.0, 600, 2, 'low', 1, 'AAFCO标准', 1, 'enabled'),
('dog', NULL, 'senior', 'large', 25.0, 45.0, 45.0, 24.0, 65.0, 7.0, 950, 2, 'low', 1, 'AAFCO标准', 1, 'enabled'),
('dog', NULL, 'senior', 'giant', 45.0, 100.0, 70.0, 40.0, 100.0, 9.0, 1400, 2, 'low', 1, 'AAFCO标准', 1, 'enabled');

-- 初始化宠物营养需求（猫类）
INSERT INTO `pet_nutrition_requirement` (`pet_type`, `pet_breed`, `pet_age_range`, `pet_size`, `weight_range_min`, `weight_range_max`, `protein_requirement`, `fat_requirement`, `carb_requirement`, `fiber_requirement`, `calorie_requirement`, `feeding_frequency`, `activity_level`, `is_default`, `source`, `verified`, `status`) VALUES
-- 幼猫
('cat', NULL, 'kitten', 'small', 0.5, 4.0, 10.0, 5.0, 8.0, 0.5, 200, 3, 'high', 1, 'AAFCO标准', 1, 'enabled'),
('cat', NULL, 'kitten', 'medium', 4.0, 8.0, 15.0, 8.0, 12.0, 0.8, 300, 3, 'high', 1, 'AAFCO标准', 1, 'enabled'),
-- 成猫
('cat', NULL, 'adult_cat', 'small', 2.0, 4.0, 8.0, 4.0, 6.0, 0.4, 180, 2, 'normal', 1, 'AAFCO标准', 1, 'enabled'),
('cat', NULL, 'adult_cat', 'medium', 4.0, 8.0, 12.0, 6.0, 10.0, 0.6, 250, 2, 'normal', 1, 'AAFCO标准', 1, 'enabled'),
-- 老年猫
('cat', NULL, 'senior_cat', 'small', 2.0, 4.0, 7.0, 3.5, 5.0, 0.5, 150, 2, 'low', 1, 'AAFCO标准', 1, 'enabled'),
('cat', NULL, 'senior_cat', 'medium', 4.0, 8.0, 10.0, 5.0, 8.0, 0.7, 200, 2, 'low', 1, 'AAFCO标准', 1, 'enabled');

-- =====================================================
-- 迁移完成
-- =====================================================
SELECT '========================================' AS '';
SELECT '推荐系统数据库迁移完成！' AS '状态';
SELECT '========================================' AS '';

-- 显示创建的表
SELECT '表名' AS 'table_name', '记录数' AS 'row_count' FROM dual WHERE 1=0
UNION ALL
SELECT 'recommendation_log', CAST(COUNT(*) AS CHAR) FROM recommendation_log
UNION ALL
SELECT 'recommendation_algorithm', CAST(COUNT(*) AS CHAR) FROM recommendation_algorithm
UNION ALL
SELECT 'pet_nutrition_requirement', CAST(COUNT(*) AS CHAR) FROM pet_nutrition_requirement;
