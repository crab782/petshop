-- 治疗开单、住院、手术室排期、会员管理、健康套餐、提醒、保险相关表
-- Billing, Hospitalization, Operating Room Schedule, Membership, Health Package, Reminder, Insurance

-- 1. 治疗开单表 (Treatment Order)
CREATE TABLE IF NOT EXISTS treatment_order (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    medical_record_id INT NOT NULL COMMENT '病历ID',
    service_id INT NOT NULL COMMENT '服务项目ID',
    estimated_amount DECIMAL(10,2) COMMENT '预估金额',
    actual_amount DECIMAL(10,2) COMMENT '实际金额',
    status ENUM('pending', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending' COMMENT '状态: pending-待处理, in_progress-进行中, completed-已完成, cancelled-已取消',
    notes TEXT COMMENT '备注',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_medical_record_id (medical_record_id),
    INDEX idx_service_id (service_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='治疗开单表';

-- 2. 住院表 (Hospitalization)
CREATE TABLE IF NOT EXISTS hospitalization (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    pet_id INT NOT NULL COMMENT '宠物ID',
    medical_record_id INT COMMENT '病历ID',
    admission_date DATE NOT NULL COMMENT '入院日期',
    discharge_date DATE COMMENT '出院日期',
    bed_number VARCHAR(20) COMMENT '床位号',
    daily_fee DECIMAL(10,2) COMMENT '每日费用',
    total_fee DECIMAL(10,2) DEFAULT 0.00 COMMENT '总费用',
    care_notes TEXT COMMENT '护理备注',
    status ENUM('admitted', 'discharged', 'cancelled') DEFAULT 'admitted' COMMENT '状态: admitted-住院中, discharged-已出院, cancelled-已取消',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_pet_id (pet_id),
    INDEX idx_admission_date (admission_date),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='住院表';

-- 3. 手术室排期表 (Operating Room Schedule)
CREATE TABLE IF NOT EXISTS operating_room_schedule (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    medical_record_id INT NOT NULL COMMENT '病历ID',
    room_number VARCHAR(20) NOT NULL COMMENT '手术室编号',
    scheduled_date DATE NOT NULL COMMENT '预约日期',
    start_time TIME NOT NULL COMMENT '开始时间',
    end_time TIME NOT NULL COMMENT '结束时间',
    surgeon_id INT COMMENT '主刀医生ID',
    status ENUM('scheduled', 'in_progress', 'completed', 'cancelled') DEFAULT 'scheduled' COMMENT '状态: scheduled-已排期, in_progress-进行中, completed-已完成, cancelled-已取消',
    notes TEXT COMMENT '备注',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE INDEX uk_room_schedule (room_number, scheduled_date, start_time),
    INDEX idx_scheduled_date (scheduled_date),
    INDEX idx_surgeon_id (surgeon_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='手术室排期表';

-- 4. 会员等级表 (Membership Level)
CREATE TABLE IF NOT EXISTS membership_level (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    name VARCHAR(100) NOT NULL COMMENT '等级名称',
    discount_rate DECIMAL(3,2) DEFAULT 1.00 COMMENT '折扣率',
    benefits JSON COMMENT '会员权益',
    price DECIMAL(10,2) COMMENT '价格',
    duration_days INT COMMENT '有效期天数',
    status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态: active-启用, inactive-禁用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会员等级表';

-- 5. 用户会员表 (User Membership)
CREATE TABLE IF NOT EXISTS user_membership (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    user_id INT NOT NULL COMMENT '用户ID',
    level_id INT NOT NULL COMMENT '会员等级ID',
    start_date DATE NOT NULL COMMENT '开始日期',
    end_date DATE NOT NULL COMMENT '结束日期',
    status ENUM('active', 'expired', 'cancelled') DEFAULT 'active' COMMENT '状态: active-有效, expired-已过期, cancelled-已取消',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_end_date (end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户会员表';

-- 6. 健康套餐表 (Health Package)
CREATE TABLE IF NOT EXISTS health_package (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    name VARCHAR(100) NOT NULL COMMENT '套餐名称',
    description TEXT COMMENT '套餐描述',
    price DECIMAL(10,2) NOT NULL COMMENT '价格',
    duration_days INT COMMENT '有效期天数',
    services_included JSON COMMENT '包含的服务',
    pet_type_id INT COMMENT '宠物类型ID',
    status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态: active-启用, inactive-禁用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_pet_type_id (pet_type_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='健康套餐表';

-- 7. 提醒表 (Reminder)
CREATE TABLE IF NOT EXISTS reminder (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    user_id INT NOT NULL COMMENT '用户ID',
    pet_id INT NOT NULL COMMENT '宠物ID',
    reminder_type VARCHAR(50) NOT NULL COMMENT '提醒类型: vaccination-疫苗, checkup-体检, deworming-驱虫等',
    reminder_date DATE NOT NULL COMMENT '提醒日期',
    message TEXT COMMENT '提醒内容',
    status ENUM('pending', 'sent', 'completed', 'cancelled') DEFAULT 'pending' COMMENT '状态: pending-待发送, sent-已发送, completed-已完成, cancelled-已取消',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_user_id (user_id),
    INDEX idx_pet_id (pet_id),
    INDEX idx_reminder_date (reminder_date),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='提醒表';

-- 8. 保险表 (Insurance)
CREATE TABLE IF NOT EXISTS insurance (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
    user_id INT NOT NULL COMMENT '用户ID',
    pet_id INT NOT NULL COMMENT '宠物ID',
    insurance_company VARCHAR(200) COMMENT '保险公司',
    policy_number VARCHAR(100) COMMENT '保单号',
    start_date DATE NOT NULL COMMENT '开始日期',
    end_date DATE NOT NULL COMMENT '结束日期',
    coverage_amount DECIMAL(10,2) COMMENT '保额',
    claim_count INT DEFAULT 0 COMMENT '理赔次数',
    status ENUM('active', 'expired', 'cancelled') DEFAULT 'active' COMMENT '状态: active-有效, expired-已过期, cancelled-已取消',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_user_id (user_id),
    INDEX idx_pet_id (pet_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='保险表';
