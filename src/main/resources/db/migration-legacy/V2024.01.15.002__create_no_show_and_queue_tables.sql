-- =====================================================
-- 爽约记录表、排队队列表、用户封禁表
-- 创建时间: 2024-01-15
-- =====================================================

-- ---------------------------------------------------
-- 1. 爽约记录表 (no_show_record)
-- 记录用户爽约行为，用于风控和封禁判断
-- ---------------------------------------------------
CREATE TABLE IF NOT EXISTS no_show_record (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    user_id INT NOT NULL COMMENT '用户ID',
    appointment_id INT NOT NULL COMMENT '预约ID',
    no_show_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '爽约时间',
    reason VARCHAR(255) COMMENT '爽约原因: timeout_cancel(超时取消), no_check_in(未签到)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    INDEX idx_user_id (user_id),
    INDEX idx_appointment_id (appointment_id),
    INDEX idx_no_show_at (no_show_at),
    
    CONSTRAINT fk_no_show_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
    CONSTRAINT fk_no_show_appointment FOREIGN KEY (appointment_id) REFERENCES appointment(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='爽约记录表';

-- ---------------------------------------------------
-- 2. 排队队列表 (queue)
-- 管理商家排队叫号系统
-- ---------------------------------------------------
CREATE TABLE IF NOT EXISTS queue (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    merchant_id INT NOT NULL COMMENT '商家ID',
    appointment_id INT NOT NULL COMMENT '预约ID',
    queue_number INT NOT NULL COMMENT '排队号码',
    status ENUM('waiting', 'called', 'in_service', 'completed', 'skipped') DEFAULT 'waiting' COMMENT '状态: waiting(等待中), called(已叫号), in_service(服务中), completed(已完成), skipped(已跳过)',
    check_in_at TIMESTAMP NULL COMMENT '签到时间',
    called_at TIMESTAMP NULL COMMENT '叫号时间',
    check_in_type ENUM('early', 'normal', 'late') COMMENT '签到类型: early(提前), normal(正常), late(超时)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX idx_merchant_id (merchant_id),
    INDEX idx_appointment_id (appointment_id),
    INDEX idx_merchant_status (merchant_id, status),
    
    CONSTRAINT uk_appointment_id UNIQUE (appointment_id),
    CONSTRAINT fk_queue_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE CASCADE,
    CONSTRAINT fk_queue_appointment FOREIGN KEY (appointment_id) REFERENCES appointment(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='排队队列表';

-- ---------------------------------------------------
-- 3. 用户封禁表 (user_ban)
-- 记录用户封禁状态，用于风控管理
-- ---------------------------------------------------
CREATE TABLE IF NOT EXISTS user_ban (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    user_id INT NOT NULL COMMENT '用户ID',
    ban_start TIMESTAMP NOT NULL COMMENT '封禁开始时间',
    ban_end TIMESTAMP NOT NULL COMMENT '封禁结束时间',
    reason VARCHAR(255) COMMENT '封禁原因',
    no_show_count INT DEFAULT 0 COMMENT '爽约次数',
    status ENUM('active', 'expired', 'cancelled') DEFAULT 'active' COMMENT '状态: active(生效中), expired(已过期), cancelled(已取消)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX idx_user_id (user_id),
    INDEX idx_user_status (user_id, status),
    INDEX idx_ban_end (ban_end),
    
    CONSTRAINT fk_ban_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户封禁表';
