-- =====================================================
-- 分析追踪系统数据库表结构
-- 创建日期: 2026-05-05
-- 描述: 用于用户行为追踪、事件分析和会话管理
-- =====================================================

-- =====================================================
-- 1. 追踪用户表 (tracking_users)
-- 存储设备和用户关联信息
-- =====================================================
CREATE TABLE IF NOT EXISTS tracking_users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    device_id VARCHAR(128) NOT NULL COMMENT '设备唯一标识',
    user_id BIGINT DEFAULT NULL COMMENT '关联的用户ID（可为空，匿名用户）',
    first_visit DATETIME NOT NULL COMMENT '首次访问时间',
    last_visit DATETIME NOT NULL COMMENT '最后访问时间',
    visit_count INT DEFAULT 1 COMMENT '访问次数',
    device_type VARCHAR(32) DEFAULT NULL COMMENT '设备类型（mobile/desktop/tablet）',
    os VARCHAR(64) DEFAULT NULL COMMENT '操作系统',
    browser VARCHAR(64) DEFAULT NULL COMMENT '浏览器类型',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_device_id (device_id),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='追踪用户表';

-- =====================================================
-- 2. 会话表 (tracking_sessions)
-- 存储用户会话信息
-- =====================================================
CREATE TABLE IF NOT EXISTS tracking_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    session_id VARCHAR(128) NOT NULL COMMENT '会话唯一标识',
    user_id BIGINT DEFAULT NULL COMMENT '关联的用户ID',
    device_id VARCHAR(128) NOT NULL COMMENT '设备唯一标识',
    start_time DATETIME NOT NULL COMMENT '会话开始时间',
    end_time DATETIME DEFAULT NULL COMMENT '会话结束时间',
    duration INT DEFAULT 0 COMMENT '会话持续时间（秒）',
    page_views INT DEFAULT 0 COMMENT '页面浏览次数',
    events_count INT DEFAULT 0 COMMENT '事件总数',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_session_id (session_id),
    INDEX idx_user_id (user_id),
    INDEX idx_start_time (start_time),
    INDEX idx_device_id (device_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会话表';

-- =====================================================
-- 3. 事件主表 (tracking_events)
-- 存储用户行为事件数据
-- 按日期分区以优化查询性能
-- =====================================================
CREATE TABLE IF NOT EXISTS tracking_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    event_id VARCHAR(64) NOT NULL COMMENT '事件唯一标识（UUID）',
    event_name VARCHAR(128) NOT NULL COMMENT '事件名称（如 page_view, click, purchase）',
    event_category VARCHAR(64) DEFAULT NULL COMMENT '事件分类（如 engagement, conversion, navigation）',
    user_id BIGINT DEFAULT NULL COMMENT '关联的用户ID',
    session_id VARCHAR(128) DEFAULT NULL COMMENT '关联的会话ID',
    device_id VARCHAR(128) DEFAULT NULL COMMENT '设备唯一标识',
    page_url VARCHAR(512) DEFAULT NULL COMMENT '页面URL',
    page_title VARCHAR(256) DEFAULT NULL COMMENT '页面标题',
    referrer VARCHAR(512) DEFAULT NULL COMMENT '来源页面URL',
    device_type VARCHAR(32) DEFAULT NULL COMMENT '设备类型（mobile/desktop/tablet）',
    os VARCHAR(64) DEFAULT NULL COMMENT '操作系统',
    browser VARCHAR(64) DEFAULT NULL COMMENT '浏览器类型',
    screen_resolution VARCHAR(32) DEFAULT NULL COMMENT '屏幕分辨率',
    ip_address VARCHAR(45) DEFAULT NULL COMMENT 'IP地址（支持IPv6）',
    country VARCHAR(64) DEFAULT NULL COMMENT '国家',
    province VARCHAR(64) DEFAULT NULL COMMENT '省份',
    city VARCHAR(64) DEFAULT NULL COMMENT '城市',
    timestamp DATETIME NOT NULL COMMENT '事件发生时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_event_id (event_id),
    INDEX idx_event_name (event_name),
    INDEX idx_user_id (user_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_session_id (session_id),
    INDEX idx_device_id (device_id),
    INDEX idx_event_name_timestamp (event_name, timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='事件主表'
PARTITION BY RANGE (TO_DAYS(timestamp)) (
    PARTITION p_default VALUES LESS THAN MAXVALUE
);

-- =====================================================
-- 4. 事件属性表 (tracking_event_properties)
-- 存储事件的扩展属性（键值对形式）
-- =====================================================
CREATE TABLE IF NOT EXISTS tracking_event_properties (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '主键ID',
    event_id VARCHAR(64) NOT NULL COMMENT '关联的事件ID',
    property_key VARCHAR(128) NOT NULL COMMENT '属性键名',
    property_value TEXT DEFAULT NULL COMMENT '属性值',
    property_type VARCHAR(32) DEFAULT 'string' COMMENT '属性类型（string/number/boolean/json）',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_event_id (event_id),
    INDEX idx_property_key (property_key),
    CONSTRAINT fk_event_properties_event 
        FOREIGN KEY (event_id) 
        REFERENCES tracking_events(event_id) 
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='事件属性表';

-- =====================================================
-- 创建分区管理存储过程
-- 用于自动创建和管理日期分区
-- =====================================================
DELIMITER //

CREATE PROCEDURE IF NOT EXISTS create_tracking_events_partition(IN partition_date DATE)
BEGIN
    DECLARE partition_name VARCHAR(20);
    DECLARE partition_value INT;
    
    SET partition_name = CONCAT('p', DATE_FORMAT(partition_date, '%Y%m%d'));
    SET partition_value = TO_DAYS(partition_date + INTERVAL 1 DAY);
    
    SET @sql = CONCAT(
        'ALTER TABLE tracking_events REORGANIZE PARTITION p_default INTO (',
        'PARTITION ', partition_name, ' VALUES LESS THAN (', partition_value, '),',
        'PARTITION p_default VALUES LESS THAN MAXVALUE)'
    );
    
    PREPARE stmt FROM @sql;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
END //

DELIMITER ;

-- =====================================================
-- 创建分区清理存储过程
-- 用于删除过期的分区数据
-- =====================================================
DELIMITER //

CREATE PROCEDURE IF NOT EXISTS drop_old_tracking_events_partition(IN days_to_keep INT)
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE p_name VARCHAR(64);
    DECLARE cutoff_date DATE;
    
    SET cutoff_date = DATE_SUB(CURDATE(), INTERVAL days_to_keep DAY);
    
    DECLARE partition_cursor CURSOR FOR
        SELECT PARTITION_NAME 
        FROM information_schema.PARTITIONS 
        WHERE TABLE_NAME = 'tracking_events' 
        AND PARTITION_NAME != 'p_default'
        AND PARTITION_NAME REGEXP '^p[0-9]{8}$';
    
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    OPEN partition_cursor;
    
    read_loop: LOOP
        FETCH partition_cursor INTO p_name;
        IF done THEN
            LEAVE read_loop;
        END IF;
        
        SET @partition_date = STR_TO_DATE(SUBSTRING(p_name, 2), '%Y%m%d');
        
        IF @partition_date < cutoff_date THEN
            SET @sql = CONCAT('ALTER TABLE tracking_events DROP PARTITION ', p_name);
            PREPARE stmt FROM @sql;
            EXECUTE stmt;
            DEALLOCATE PREPARE stmt;
        END IF;
    END LOOP;
    
    CLOSE partition_cursor;
END //

DELIMITER ;

-- =====================================================
-- 创建统计视图
-- 用于快速查询常用统计数据
-- =====================================================

-- 每日事件统计视图
CREATE OR REPLACE VIEW v_daily_event_stats AS
SELECT 
    DATE(timestamp) AS stat_date,
    event_name,
    event_category,
    COUNT(*) AS event_count,
    COUNT(DISTINCT user_id) AS unique_users,
    COUNT(DISTINCT device_id) AS unique_devices,
    COUNT(DISTINCT session_id) AS unique_sessions
FROM tracking_events
GROUP BY DATE(timestamp), event_name, event_category;

-- 每日会话统计视图
CREATE OR REPLACE VIEW v_daily_session_stats AS
SELECT 
    DATE(start_time) AS stat_date,
    COUNT(*) AS session_count,
    COUNT(DISTINCT user_id) AS unique_users,
    AVG(duration) AS avg_duration,
    AVG(page_views) AS avg_page_views,
    AVG(events_count) AS avg_events
FROM tracking_sessions
GROUP BY DATE(start_time);

-- 用户行为概览视图
CREATE OR REPLACE VIEW v_user_behavior_overview AS
SELECT 
    tu.device_id,
    tu.user_id,
    tu.first_visit,
    tu.last_visit,
    tu.visit_count,
    tu.device_type,
    COUNT(DISTINCT ts.id) AS total_sessions,
    SUM(ts.page_views) AS total_page_views,
    SUM(ts.events_count) AS total_events,
    AVG(ts.duration) AS avg_session_duration
FROM tracking_users tu
LEFT JOIN tracking_sessions ts ON tu.device_id = ts.device_id
GROUP BY tu.device_id, tu.user_id, tu.first_visit, tu.last_visit, tu.visit_count, tu.device_type;

-- =====================================================
-- 插入测试数据（可选）
-- =====================================================
-- INSERT INTO tracking_users (device_id, user_id, first_visit, last_visit, visit_count, device_type, os, browser)
-- VALUES ('device_001', 1, NOW(), NOW(), 1, 'desktop', 'Windows 11', 'Chrome 120');

-- =====================================================
-- 结束
-- =====================================================
