-- =====================================================
-- 用户行为分析系统数据库迁移脚本
-- 创建时间：2026-04-27
-- 说明：创建用户行为分析系统核心表结构
-- 包含：埋点事件、用户分群、推荐策略等
-- =====================================================

USE cg;

-- =====================================================
-- 1. 埋点事件表 (analytics_event)
-- 说明：记录用户行为埋点数据
-- =====================================================
DROP TABLE IF EXISTS `analytics_event`;
CREATE TABLE `analytics_event` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID',
    `session_id` VARCHAR(64) DEFAULT NULL COMMENT '会话 ID',
    `event_type` VARCHAR(50) NOT NULL COMMENT '事件类型：page_view/click/scroll/submit/purchase/search/share/favorite/add_cart/remove_cart',
    `event_name` VARCHAR(100) NOT NULL COMMENT '事件名称',
    `event_category` VARCHAR(50) DEFAULT NULL COMMENT '事件分类：navigation/interaction/conversion/engagement',
    `page_url` VARCHAR(500) DEFAULT NULL COMMENT '页面 URL',
    `page_title` VARCHAR(255) DEFAULT NULL COMMENT '页面标题',
    `referrer_url` VARCHAR(500) DEFAULT NULL COMMENT '来源 URL',
    `element_id` VARCHAR(100) DEFAULT NULL COMMENT '触发元素 ID',
    `element_class` VARCHAR(255) DEFAULT NULL COMMENT '触发元素类名',
    `element_text` VARCHAR(500) DEFAULT NULL COMMENT '触发元素文本',
    `event_data` JSON DEFAULT NULL COMMENT '事件扩展数据 (JSON 格式)',
    `device_type` VARCHAR(20) DEFAULT NULL COMMENT '设备类型：desktop/mobile/tablet',
    `browser` VARCHAR(50) DEFAULT NULL COMMENT '浏览器类型',
    `browser_version` VARCHAR(20) DEFAULT NULL COMMENT '浏览器版本',
    `os` VARCHAR(50) DEFAULT NULL COMMENT '操作系统',
    `os_version` VARCHAR(20) DEFAULT NULL COMMENT '操作系统版本',
    `screen_resolution` VARCHAR(20) DEFAULT NULL COMMENT '屏幕分辨率',
    `viewport_size` VARCHAR(20) DEFAULT NULL COMMENT '视口大小',
    `ip_address` VARCHAR(45) DEFAULT NULL COMMENT 'IP 地址',
    `country` VARCHAR(50) DEFAULT NULL COMMENT '国家',
    `province` VARCHAR(50) DEFAULT NULL COMMENT '省份',
    `city` VARCHAR(50) DEFAULT NULL COMMENT '城市',
    `latitude` DECIMAL(10,7) DEFAULT NULL COMMENT '纬度',
    `longitude` DECIMAL(10,7) DEFAULT NULL COMMENT '经度',
    `utm_source` VARCHAR(100) DEFAULT NULL COMMENT '流量来源',
    `utm_medium` VARCHAR(100) DEFAULT NULL COMMENT '流量媒介',
    `utm_campaign` VARCHAR(100) DEFAULT NULL COMMENT '营销活动',
    `utm_content` VARCHAR(100) DEFAULT NULL COMMENT '营销内容',
    `utm_term` VARCHAR(100) DEFAULT NULL COMMENT '营销关键词',
    `event_time` DATETIME(3) NOT NULL COMMENT '事件发生时间 (毫秒精度)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_event_user_id` (`user_id`),
    KEY `idx_event_session_id` (`session_id`),
    KEY `idx_event_type` (`event_type`),
    KEY `idx_event_category` (`event_category`),
    KEY `idx_event_time` (`event_time`),
    KEY `idx_event_created_at` (`created_at`),
    KEY `idx_event_device_type` (`device_type`),
    KEY `idx_event_utm_source` (`utm_source`),
    KEY `idx_event_type_time` (`event_type`, `event_time`),
    KEY `idx_event_user_time` (`user_id`, `event_time`),
    CONSTRAINT `fk_event_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='埋点事件表';

-- =====================================================
-- 2. 用户分群表 (user_segment)
-- 说明：存储用户分群信息
-- =====================================================
DROP TABLE IF EXISTS `user_segment`;
CREATE TABLE `user_segment` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `name` VARCHAR(100) NOT NULL COMMENT '分群名称',
    `code` VARCHAR(50) NOT NULL COMMENT '分群代码',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '分群描述',
    `segment_type` VARCHAR(30) NOT NULL DEFAULT 'static' COMMENT '分群类型：static/dynamic/realtime',
    `target_type` VARCHAR(30) NOT NULL DEFAULT 'user' COMMENT '目标类型：user/merchant/product/service',
    `user_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '用户数量',
    `last_calculated_at` DATETIME DEFAULT NULL COMMENT '最后计算时间',
    `calculation_frequency` VARCHAR(20) DEFAULT 'daily' COMMENT '计算频率：realtime/hourly/daily/weekly/monthly',
    `is_system` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否系统预置：0-否，1-是',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled/archived',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_segment_code` (`code`),
    KEY `idx_segment_name` (`name`),
    KEY `idx_segment_type` (`segment_type`),
    KEY `idx_segment_target_type` (`target_type`),
    KEY `idx_segment_status` (`status`),
    KEY `idx_segment_is_system` (`is_system`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户分群表';

-- =====================================================
-- 3. 用户分群规则表 (segment_rule)
-- 说明：定义用户分群的规则条件
-- =====================================================
DROP TABLE IF EXISTS `segment_rule`;
CREATE TABLE `segment_rule` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `segment_id` INT UNSIGNED NOT NULL COMMENT '分群 ID',
    `rule_group` INT NOT NULL DEFAULT 1 COMMENT '规则组编号 (同组内为 AND 关系)',
    `rule_order` INT NOT NULL DEFAULT 0 COMMENT '规则排序',
    `field_name` VARCHAR(100) NOT NULL COMMENT '字段名称',
    `operator` VARCHAR(30) NOT NULL COMMENT '操作符：eq/ne/gt/gte/lt/lte/in/not_in/contains/not_contains/between/is_null/is_not_null/starts_with/ends_with',
    `field_value` TEXT DEFAULT NULL COMMENT '字段值 (JSON 格式支持多值)',
    `value_type` VARCHAR(20) NOT NULL DEFAULT 'string' COMMENT '值类型：string/number/boolean/date/json/array',
    `logic_operator` VARCHAR(10) NOT NULL DEFAULT 'AND' COMMENT '逻辑连接符：AND/OR',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '规则描述',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_rule_segment_id` (`segment_id`),
    KEY `idx_rule_field_name` (`field_name`),
    KEY `idx_rule_group` (`rule_group`),
    CONSTRAINT `fk_rule_segment` FOREIGN KEY (`segment_id`) REFERENCES `user_segment`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户分群规则表';

-- =====================================================
-- 4. 用户分群关系表 (user_segment_relation)
-- 说明：用户与分群的关联关系
-- =====================================================
DROP TABLE IF EXISTS `user_segment_relation`;
CREATE TABLE `user_segment_relation` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `segment_id` INT UNSIGNED NOT NULL COMMENT '分群 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `match_score` DECIMAL(5,2) DEFAULT 100.00 COMMENT '匹配分数 (0-100)',
    `matched_rules` TEXT DEFAULT NULL COMMENT '匹配的规则 ID 列表 (JSON)',
    `joined_at` DATETIME NOT NULL COMMENT '加入分群时间',
    `expires_at` DATETIME DEFAULT NULL COMMENT '过期时间 (动态分群)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_segment_user` (`segment_id`, `user_id`),
    KEY `idx_relation_segment_id` (`segment_id`),
    KEY `idx_relation_user_id` (`user_id`),
    KEY `idx_relation_joined_at` (`joined_at`),
    KEY `idx_relation_expires_at` (`expires_at`),
    CONSTRAINT `fk_relation_segment` FOREIGN KEY (`segment_id`) REFERENCES `user_segment`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_relation_segment_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户分群关系表';

-- =====================================================
-- 5. 推荐策略表 (recommendation_strategy)
-- 说明：定义推荐策略配置
-- =====================================================
DROP TABLE IF EXISTS `recommendation_strategy`;
CREATE TABLE `recommendation_strategy` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `name` VARCHAR(100) NOT NULL COMMENT '策略名称',
    `code` VARCHAR(50) NOT NULL COMMENT '策略代码',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '策略描述',
    `strategy_type` VARCHAR(30) NOT NULL COMMENT '策略类型：collaborative_filtering/content_based/hybrid/popularity/rule_based/ai_model',
    `target_type` VARCHAR(30) NOT NULL DEFAULT 'product' COMMENT '推荐目标：product/service/merchant/content/ad',
    `scene_code` VARCHAR(50) NOT NULL COMMENT '场景代码：home/recommend/cart/checkout/search_result/product_detail/category',
    `algorithm_params` JSON DEFAULT NULL COMMENT '算法参数配置 (JSON)',
    `feature_config` JSON DEFAULT NULL COMMENT '特征配置 (JSON)',
    `ranking_config` JSON DEFAULT NULL COMMENT '排序配置 (JSON)',
    `filter_config` JSON DEFAULT NULL COMMENT '过滤配置 (JSON)',
    `diversity_config` JSON DEFAULT NULL COMMENT '多样性配置 (JSON)',
    `fallback_strategy_id` INT UNSIGNED DEFAULT NULL COMMENT '降级策略 ID',
    `priority` INT NOT NULL DEFAULT 0 COMMENT '优先级 (数值越大优先级越高)',
    `min_user_actions` INT NOT NULL DEFAULT 5 COMMENT '最小用户行为数阈值',
    `refresh_frequency` VARCHAR(20) DEFAULT 'hourly' COMMENT '刷新频率：realtime/hourly/daily',
    `last_refreshed_at` DATETIME DEFAULT NULL COMMENT '最后刷新时间',
    `ab_test_enabled` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否启用 A/B 测试',
    `ab_test_config` JSON DEFAULT NULL COMMENT 'A/B 测试配置 (JSON)',
    `is_system` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否系统预置',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled/testing',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_strategy_code` (`code`),
    KEY `idx_strategy_name` (`name`),
    KEY `idx_strategy_type` (`strategy_type`),
    KEY `idx_strategy_target_type` (`target_type`),
    KEY `idx_strategy_scene_code` (`scene_code`),
    KEY `idx_strategy_status` (`status`),
    KEY `idx_strategy_priority` (`priority`),
    CONSTRAINT `fk_strategy_fallback` FOREIGN KEY (`fallback_strategy_id`) REFERENCES `recommendation_strategy`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推荐策略表';

-- =====================================================
-- 6. 推荐结果表 (recommendation_result)
-- 说明：存储推荐计算结果
-- =====================================================
DROP TABLE IF EXISTS `recommendation_result`;
CREATE TABLE `recommendation_result` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `strategy_id` INT UNSIGNED NOT NULL COMMENT '策略 ID',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID (NULL 表示冷启动/匿名用户)',
    `session_id` VARCHAR(64) DEFAULT NULL COMMENT '会话 ID',
    `target_type` VARCHAR(30) NOT NULL COMMENT '推荐目标类型：product/service/merchant/content',
    `target_id` INT UNSIGNED NOT NULL COMMENT '推荐目标 ID',
    `score` DECIMAL(10,6) NOT NULL DEFAULT 0.000000 COMMENT '推荐分数',
    `rank` INT UNSIGNED NOT NULL COMMENT '推荐排名',
    `reason` VARCHAR(255) DEFAULT NULL COMMENT '推荐原因',
    `reason_code` VARCHAR(50) DEFAULT NULL COMMENT '推荐原因代码：similar_users/similar_items/hot/new/preference/history',
    `feature_weights` JSON DEFAULT NULL COMMENT '特征权重 (JSON)',
    `context_data` JSON DEFAULT NULL COMMENT '上下文数据 (JSON)',
    `is_clicked` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否被点击',
    `click_time` DATETIME DEFAULT NULL COMMENT '点击时间',
    `is_converted` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否转化',
    `conversion_time` DATETIME DEFAULT NULL COMMENT '转化时间',
    `conversion_type` VARCHAR(30) DEFAULT NULL COMMENT '转化类型：purchase/add_cart/favorite/share',
    `batch_id` VARCHAR(50) DEFAULT NULL COMMENT '批次 ID (用于批量更新)',
    `expires_at` DATETIME DEFAULT NULL COMMENT '过期时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_result_strategy_id` (`strategy_id`),
    KEY `idx_result_user_id` (`user_id`),
    KEY `idx_result_session_id` (`session_id`),
    KEY `idx_result_target` (`target_type`, `target_id`),
    KEY `idx_result_score` (`score`),
    KEY `idx_result_rank` (`rank`),
    KEY `idx_result_created_at` (`created_at`),
    KEY `idx_result_expires_at` (`expires_at`),
    KEY `idx_result_batch_id` (`batch_id`),
    KEY `idx_result_strategy_user` (`strategy_id`, `user_id`),
    KEY `idx_result_user_target` (`user_id`, `target_type`, `target_id`),
    CONSTRAINT `fk_result_strategy` FOREIGN KEY (`strategy_id`) REFERENCES `recommendation_strategy`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_result_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推荐结果表';

-- =====================================================
-- 7. 用户行为特征表 (user_behavior_feature)
-- 说明：存储用户行为特征统计
-- =====================================================
DROP TABLE IF EXISTS `user_behavior_feature`;
CREATE TABLE `user_behavior_feature` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED NOT NULL COMMENT '用户 ID',
    `feature_type` VARCHAR(50) NOT NULL COMMENT '特征类型：preference/behavior_pattern/consumption/social/engagement',
    `feature_name` VARCHAR(100) NOT NULL COMMENT '特征名称',
    `feature_value` DECIMAL(15,6) DEFAULT NULL COMMENT '特征值 (数值型)',
    `feature_value_str` VARCHAR(500) DEFAULT NULL COMMENT '特征值 (字符串型)',
    `feature_value_json` JSON DEFAULT NULL COMMENT '特征值 (JSON 型)',
    `feature_weight` DECIMAL(5,4) DEFAULT 1.0000 COMMENT '特征权重',
    `time_window` VARCHAR(20) DEFAULT 'all_time' COMMENT '时间窗口：1d/7d/30d/90d/180d/365d/all_time',
    `last_updated_at` DATETIME NOT NULL COMMENT '最后更新时间',
    `data_version` INT NOT NULL DEFAULT 1 COMMENT '数据版本',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_user_feature` (`user_id`, `feature_type`, `feature_name`, `time_window`),
    KEY `idx_feature_user_id` (`user_id`),
    KEY `idx_feature_type` (`feature_type`),
    KEY `idx_feature_name` (`feature_name`),
    KEY `idx_feature_time_window` (`time_window`),
    KEY `idx_feature_last_updated` (`last_updated_at`),
    CONSTRAINT `fk_feature_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户行为特征表';

-- =====================================================
-- 8. 推荐效果统计表 (recommendation_metrics)
-- 说明：统计推荐效果数据
-- =====================================================
DROP TABLE IF EXISTS `recommendation_metrics`;
CREATE TABLE `recommendation_metrics` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `strategy_id` INT UNSIGNED NOT NULL COMMENT '策略 ID',
    `scene_code` VARCHAR(50) NOT NULL COMMENT '场景代码',
    `metric_date` DATE NOT NULL COMMENT '统计日期',
    `metric_hour` TINYINT DEFAULT NULL COMMENT '统计小时 (0-23，小时级统计时使用)',
    `metric_type` VARCHAR(30) NOT NULL COMMENT '指标类型：daily/hourly',
    `exposure_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '曝光次数',
    `click_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点击次数',
    `conversion_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '转化次数',
    `conversion_amount` DECIMAL(15,2) NOT NULL DEFAULT 0.00 COMMENT '转化金额',
    `unique_users` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '独立用户数',
    `avg_position` DECIMAL(6,2) DEFAULT NULL COMMENT '平均点击位置',
    `ctr` DECIMAL(8,6) DEFAULT 0.000000 COMMENT '点击率 (CTR)',
    `cvr` DECIMAL(8,6) DEFAULT 0.000000 COMMENT '转化率 (CVR)',
    `gmv` DECIMAL(15,2) NOT NULL DEFAULT 0.00 COMMENT 'GMV',
    `roi` DECIMAL(10,4) DEFAULT NULL COMMENT 'ROI',
    `ab_group` VARCHAR(20) DEFAULT NULL COMMENT 'A/B 测试分组',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_strategy_scene_date` (`strategy_id`, `scene_code`, `metric_date`, `metric_hour`, `metric_type`, `ab_group`),
    KEY `idx_metrics_strategy_id` (`strategy_id`),
    KEY `idx_metrics_scene_code` (`scene_code`),
    KEY `idx_metrics_date` (`metric_date`),
    KEY `idx_metrics_type` (`metric_type`),
    CONSTRAINT `fk_metrics_strategy` FOREIGN KEY (`strategy_id`) REFERENCES `recommendation_strategy`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推荐效果统计表';

-- =====================================================
-- 初始化数据
-- =====================================================

-- 插入系统预置用户分群
INSERT INTO `user_segment` (`name`, `code`, `description`, `segment_type`, `target_type`, `is_system`, `status`) VALUES
('新用户', 'new_user', '注册7天内的新用户', 'dynamic', 'user', 1, 'enabled'),
('活跃用户', 'active_user', '近30天有登录行为', 'dynamic', 'user', 1, 'enabled'),
('高价值用户', 'high_value_user', '累计消费金额超过1000元', 'dynamic', 'user', 1, 'enabled'),
('流失用户', 'churned_user', '超过60天未登录', 'dynamic', 'user', 1, 'enabled'),
('潜在流失用户', 'potential_churn', '近30天登录频次下降50%', 'dynamic', 'user', 1, 'enabled'),
('宠物服务偏好用户', 'service_preference', '服务订单占比超过70%', 'dynamic', 'user', 1, 'enabled'),
('商品购买偏好用户', 'product_preference', '商品订单占比超过70%', 'dynamic', 'user', 1, 'enabled'),
('价格敏感用户', 'price_sensitive', '使用优惠券比例超过50%', 'dynamic', 'user', 1, 'enabled');

-- 插入系统预置推荐策略
INSERT INTO `recommendation_strategy` (`name`, `code`, `description`, `strategy_type`, `target_type`, `scene_code`, `priority`, `is_system`, `status`) VALUES
('首页热门推荐', 'home_hot', '基于热度的首页推荐', 'popularity', 'product', 'home', 100, 1, 'enabled'),
('首页个性化推荐', 'home_personalized', '基于用户行为的个性化推荐', 'hybrid', 'product', 'home', 200, 1, 'enabled'),
('商品详情页相关推荐', 'product_detail_related', '基于内容的商品相关推荐', 'content_based', 'product', 'product_detail', 150, 1, 'enabled'),
('购物车推荐', 'cart_recommend', '购物车场景推荐', 'collaborative_filtering', 'product', 'cart', 180, 1, 'enabled'),
('服务详情页相关推荐', 'service_detail_related', '基于内容的服务相关推荐', 'content_based', 'service', 'product_detail', 150, 1, 'enabled'),
('搜索结果推荐', 'search_recommend', '搜索结果页推荐', 'hybrid', 'product', 'search_result', 160, 1, 'enabled'),
('新用户冷启动推荐', 'cold_start', '新用户冷启动推荐策略', 'popularity', 'product', 'home', 50, 1, 'enabled');

-- =====================================================
-- 迁移完成
-- =====================================================
SELECT '用户行为分析系统表结构创建完成' AS '状态';
SELECT 
    'analytics_event' AS '表名', '埋点事件表' AS '说明', '记录用户行为埋点数据' AS '用途'
UNION ALL
SELECT 'user_segment', '用户分群表', '存储用户分群信息'
UNION ALL
SELECT 'segment_rule', '用户分群规则表', '定义用户分群的规则条件'
UNION ALL
SELECT 'user_segment_relation', '用户分群关系表', '用户与分群的关联关系'
UNION ALL
SELECT 'recommendation_strategy', '推荐策略表', '定义推荐策略配置'
UNION ALL
SELECT 'recommendation_result', '推荐结果表', '存储推荐计算结果'
UNION ALL
SELECT 'user_behavior_feature', '用户行为特征表', '存储用户行为特征统计'
UNION ALL
SELECT 'recommendation_metrics', '推荐效果统计表', '统计推荐效果数据';
