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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='事件主表';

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
    INDEX idx_property_key (property_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='事件属性表';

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
-- 结束
-- =====================================================