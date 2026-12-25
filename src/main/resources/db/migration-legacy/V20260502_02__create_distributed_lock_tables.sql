-- 分布式锁表
-- 用于实现基于数据库的分布式锁

CREATE TABLE IF NOT EXISTS `distributed_lock` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `lock_key` VARCHAR(255) NOT NULL COMMENT '锁键',
    `lock_value` VARCHAR(255) NOT NULL COMMENT '锁值',
    `holder_id` VARCHAR(255) NOT NULL COMMENT '持有者ID',
    `status` VARCHAR(50) NOT NULL DEFAULT 'locked' COMMENT '状态：locked-已锁定，released-已释放',
    `acquired_at` DATETIME NOT NULL COMMENT '获取时间',
    `expire_at` DATETIME NOT NULL COMMENT '过期时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_lock_key_status` (`lock_key`, `status`),
    KEY `idx_expire_at` (`expire_at`),
    KEY `idx_holder_id` (`holder_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分布式锁表';

-- API限流记录表（替代Redis限流）
CREATE TABLE IF NOT EXISTS `api_rate_limit` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `access_key` VARCHAR(255) NOT NULL COMMENT '访问密钥',
    `api_path` VARCHAR(500) NOT NULL COMMENT 'API路径',
    `request_count` INT NOT NULL DEFAULT 1 COMMENT '请求计数',
    `window_start` DATETIME NOT NULL COMMENT '时间窗口开始时间',
    `window_end` DATETIME NOT NULL COMMENT '时间窗口结束时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_access_key_path_window` (`access_key`, `api_path`, `window_start`),
    KEY `idx_window_end` (`window_end`),
    KEY `idx_access_key` (`access_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='API限流记录表';

-- API访问日志表（替代Redis存储）
CREATE TABLE IF NOT EXISTS `api_access_log` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `access_key` VARCHAR(255) NOT NULL COMMENT '访问密钥',
    `api_path` VARCHAR(500) NOT NULL COMMENT 'API路径',
    `method` VARCHAR(10) NOT NULL COMMENT 'HTTP方法',
    `status_code` INT NOT NULL COMMENT 'HTTP状态码',
    `response_time` BIGINT NOT NULL COMMENT '响应时间(毫秒)',
    `ip_address` VARCHAR(50) NOT NULL COMMENT 'IP地址',
    `request_time` DATETIME NOT NULL COMMENT '请求时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_access_key` (`access_key`),
    KEY `idx_request_time` (`request_time`),
    KEY `idx_api_path` (`api_path`(255))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='API访问日志表';
