-- ================================================================
-- 病历管理系统数据库迁移脚本
-- 版本: V2024.01.16.002
-- 描述: 创建病历、处方、检查、转诊等相关表
-- ================================================================

-- 1. 病历主表
CREATE TABLE IF NOT EXISTS medical_record (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '病历ID',
    appointment_id INT COMMENT '关联预约ID',
    pet_id INT NOT NULL COMMENT '宠物ID',
    doctor_id INT COMMENT '医生/商家ID',
    visit_date DATE NOT NULL COMMENT '就诊日期',
    department_id INT COMMENT '科室ID',
    pet_type_id INT COMMENT '宠物类型ID',
    chief_complaint TEXT COMMENT '主诉：宠物主人的主要描述',
    soap_notes JSON COMMENT 'SOAP病历记录：主观(Subjective)、客观(Objective)、评估(Assessment)、计划(Plan)',
    diagnosis TEXT COMMENT '诊断结果',
    treatment_plan TEXT COMMENT '治疗方案',
    status ENUM('draft', 'completed', 'archived') DEFAULT 'draft' COMMENT '病历状态：draft-草稿, completed-已完成, archived-已归档',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_pet_id (pet_id),
    INDEX idx_visit_date (visit_date),
    INDEX idx_department_id (department_id),
    INDEX idx_appointment_id (appointment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='病历主表';

-- 2. 病历附件表
CREATE TABLE IF NOT EXISTS medical_record_attachment (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '附件ID',
    record_id INT NOT NULL COMMENT '病历ID',
    file_url VARCHAR(500) NOT NULL COMMENT '文件URL地址',
    file_type VARCHAR(50) COMMENT '文件类型：image-图片, pdf-文档, video-视频',
    description VARCHAR(255) COMMENT '附件描述',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_record_id (record_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='病历附件表';

-- 3. 病历模板表
CREATE TABLE IF NOT EXISTS medical_record_template (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '模板ID',
    name VARCHAR(100) NOT NULL COMMENT '模板名称',
    pet_type_id INT COMMENT '适用的宠物类型ID',
    department_id INT COMMENT '适用的科室ID',
    template_content JSON COMMENT '模板内容（JSON格式）',
    description TEXT COMMENT '模板描述',
    status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '模板状态：active-启用, inactive-停用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_pet_type_id (pet_type_id),
    INDEX idx_department_id (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='病历模板表';

-- 4. 处方表
CREATE TABLE IF NOT EXISTS prescription (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '处方ID',
    medical_record_id INT NOT NULL COMMENT '关联病历ID',
    doctor_id INT NOT NULL COMMENT '开方医生ID',
    prescription_date DATE NOT NULL COMMENT '处方日期',
    total_amount DECIMAL(10,2) DEFAULT 0.00 COMMENT '处方总金额',
    status ENUM('draft', 'confirmed', 'dispensed', 'cancelled') DEFAULT 'draft' COMMENT '处方状态：draft-草稿, confirmed-已确认, dispensed-已发药, cancelled-已取消',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_medical_record_id (medical_record_id),
    INDEX idx_doctor_id (doctor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='处方表';

-- 5. 处方明细表
CREATE TABLE IF NOT EXISTS prescription_item (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '处方明细ID',
    prescription_id INT NOT NULL COMMENT '处方ID',
    medicine_id INT NOT NULL COMMENT '药品ID',
    quantity INT NOT NULL COMMENT '数量',
    dosage VARCHAR(255) COMMENT '剂量：如 1片、5ml 等',
    usage_instructions TEXT COMMENT '用法说明：如 口服、外用、注射等',
    frequency VARCHAR(100) COMMENT '用药频次：如 每日3次、每8小时1次',
    duration_days INT COMMENT '用药天数',
    price DECIMAL(10,2) COMMENT '药品单价',
    INDEX idx_prescription_id (prescription_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='处方明细表';

-- 6. 检查表
CREATE TABLE IF NOT EXISTS examination (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '检查ID',
    medical_record_id INT NOT NULL COMMENT '关联病历ID',
    examination_type VARCHAR(100) NOT NULL COMMENT '检查类型：blood_test-血液检查, xray-X光, ultrasound-超声波, mri-核磁共振, ct-CT扫描等',
    examination_date DATE NOT NULL COMMENT '检查日期',
    result JSON COMMENT '检查结果（JSON格式存储）',
    report_url VARCHAR(500) COMMENT '检查报告URL',
    doctor_notes TEXT COMMENT '医生备注',
    status ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending' COMMENT '检查状态：pending-待检查, completed-已完成, cancelled-已取消',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_medical_record_id (medical_record_id),
    INDEX idx_examination_date (examination_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='检查表';

-- 7. 转诊表
CREATE TABLE IF NOT EXISTS referral (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '转诊ID',
    medical_record_id INT NOT NULL COMMENT '关联病历ID',
    from_department_id INT NOT NULL COMMENT '转出科室ID',
    to_department_id INT NOT NULL COMMENT '转入科室ID',
    reason TEXT COMMENT '转诊原因',
    referral_date DATE NOT NULL COMMENT '转诊日期',
    status ENUM('pending', 'accepted', 'completed', 'rejected') DEFAULT 'pending' COMMENT '转诊状态：pending-待处理, accepted-已接受, completed-已完成, rejected-已拒绝',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_medical_record_id (medical_record_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='转诊表';

-- ================================================================
-- 迁移完成
-- ================================================================
