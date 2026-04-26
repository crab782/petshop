-- ============================================================
-- 宠物医疗 HIS 系统 - 病历管理模块
-- 创建日期：2026-04-26
-- 字符集：utf8mb4
-- ============================================================

-- 1. 病历表（medical_record）
CREATE TABLE IF NOT EXISTS `medical_record` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '病历 ID',
  `record_no` VARCHAR(32) NOT NULL UNIQUE COMMENT '病历编号',
  `pet_id` BIGINT NOT NULL COMMENT '宠物 ID',
  `user_id` BIGINT NOT NULL COMMENT '宠物主人 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID（医院）',
  `visit_type` ENUM('initial', 'follow_up', 'emergency', 'surgery') NOT NULL DEFAULT 'initial' COMMENT '就诊类型：初诊/复诊/急诊/手术',
  `chief_complaint` TEXT COMMENT '主诉',
  `present_illness` TEXT COMMENT '现病史',
  `past_history` TEXT COMMENT '既往病史',
  `allergy_history` TEXT COMMENT '过敏史',
  `vaccination_history` TEXT COMMENT '疫苗接种史',
  `initial_diagnosis` TEXT COMMENT '初步诊断',
  `vital_signs` JSON COMMENT '生命体征（体温、心率、呼吸等）',
  `body_weight` DECIMAL(5,2) COMMENT '体重（kg）',
  `body_temperature` DECIMAL(4,1) COMMENT '体温（℃）',
  `heart_rate` INT COMMENT '心率（次/分）',
  `respiratory_rate` INT COMMENT '呼吸频率（次/分）',
  `status` ENUM('in_progress', 'completed', 'archived') NOT NULL DEFAULT 'in_progress' COMMENT '病历状态',
  `attending_doctor` BIGINT COMMENT '主治医生 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_pet_id` (`pet_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_record_no` (`record_no`),
  INDEX `idx_created_at` (`created_at`),
  FOREIGN KEY (`pet_id`) REFERENCES `pet`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='病历表';

-- 2. 病历详情表（medical_record_detail）
CREATE TABLE IF NOT EXISTS `medical_record_detail` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '详情 ID',
  `record_id` BIGINT NOT NULL COMMENT '病历 ID',
  `detail_type` ENUM('symptom', 'examination', 'diagnosis', 'treatment', 'note') NOT NULL COMMENT '详情类型',
  `content` TEXT NOT NULL COMMENT '内容',
  `attachments` JSON COMMENT '附件（图片、报告等）',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `created_by` BIGINT COMMENT '创建人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_record_id` (`record_id`),
  INDEX `idx_detail_type` (`detail_type`),
  FOREIGN KEY (`record_id`) REFERENCES `medical_record`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='病历详情表';

-- 3. 接诊记录表（consultation_record）
CREATE TABLE IF NOT EXISTS `consultation_record` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '接诊 ID',
  `record_id` BIGINT NOT NULL UNIQUE COMMENT '病历 ID',
  `consultation_no` VARCHAR(32) NOT NULL UNIQUE COMMENT '接诊编号',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `pet_id` BIGINT NOT NULL COMMENT '宠物 ID',
  `doctor_id` BIGINT NOT NULL COMMENT '接诊医生 ID',
  `consultation_time` DATETIME NOT NULL COMMENT '接诊时间',
  `duration` INT COMMENT '接诊时长（分钟）',
  `symptoms` JSON COMMENT '症状列表',
  `preliminary_diagnosis` TEXT COMMENT '初步诊断',
  `differential_diagnosis` TEXT COMMENT '鉴别诊断',
  `treatment_plan` TEXT COMMENT '治疗方案',
  `advice` TEXT COMMENT '医嘱',
  `follow_up_required` BOOLEAN DEFAULT FALSE COMMENT '是否需要复诊',
  `follow_up_date` DATE COMMENT '复诊日期',
  `status` ENUM('pending', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'completed' COMMENT '接诊状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_record_id` (`record_id`),
  INDEX `idx_consultation_no` (`consultation_no`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_doctor_id` (`doctor_id`),
  INDEX `idx_consultation_time` (`consultation_time`),
  FOREIGN KEY (`record_id`) REFERENCES `medical_record`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`pet_id`) REFERENCES `pet`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='接诊记录表';

-- 4. 诊断表（diagnosis）
CREATE TABLE IF NOT EXISTS `diagnosis` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '诊断 ID',
  `record_id` BIGINT NOT NULL COMMENT '病历 ID',
  `consultation_id` BIGINT COMMENT '接诊 ID',
  `diagnosis_type` ENUM('initial', 'final', 'supplementary') NOT NULL DEFAULT 'initial' COMMENT '诊断类型',
  `diagnosis_code` VARCHAR(20) COMMENT '诊断编码（ICD-10）',
  `diagnosis_name` VARCHAR(255) NOT NULL COMMENT '诊断名称',
  `diagnosis_description` TEXT COMMENT '诊断描述',
  `severity` ENUM('mild', 'moderate', 'severe', 'critical') COMMENT '严重程度',
  `is_primary` BOOLEAN DEFAULT FALSE COMMENT '是否主要诊断',
  `diagnosis_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '诊断时间',
  `doctor_id` BIGINT NOT NULL COMMENT '诊断医生 ID',
  `status` ENUM('active', 'resolved', 'chronic') NOT NULL DEFAULT 'active' COMMENT '诊断状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_record_id` (`record_id`),
  INDEX `idx_consultation_id` (`consultation_id`),
  INDEX `idx_diagnosis_code` (`diagnosis_code`),
  INDEX `idx_doctor_id` (`doctor_id`),
  FOREIGN KEY (`record_id`) REFERENCES `medical_record`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`consultation_id`) REFERENCES `consultation_record`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='诊断表';

-- 5. 处方表（prescription）
CREATE TABLE IF NOT EXISTS `prescription` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '处方 ID',
  `prescription_no` VARCHAR(32) NOT NULL UNIQUE COMMENT '处方编号',
  `record_id` BIGINT NOT NULL COMMENT '病历 ID',
  `consultation_id` BIGINT COMMENT '接诊 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `pet_id` BIGINT NOT NULL COMMENT '宠物 ID',
  `prescription_type` ENUM('medicine', 'examination', 'treatment', 'surgery') NOT NULL COMMENT '处方类型',
  `diagnosis` VARCHAR(255) COMMENT '临床诊断',
  `total_amount` DECIMAL(10,2) DEFAULT 0 COMMENT '总金额',
  `note` TEXT COMMENT '处方备注',
  `status` ENUM('pending', 'approved', 'dispensed', 'completed', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '处方状态',
  `prescribed_by` BIGINT NOT NULL COMMENT '开方医生 ID',
  `approved_by` BIGINT COMMENT '审核医生 ID',
  `approved_at` DATETIME COMMENT '审核时间',
  `dispensed_by` BIGINT COMMENT '发药人 ID',
  `dispensed_at` DATETIME COMMENT '发药时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_prescription_no` (`prescription_no`),
  INDEX `idx_record_id` (`record_id`),
  INDEX `idx_consultation_id` (`consultation_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_pet_id` (`pet_id`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`record_id`) REFERENCES `medical_record`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`consultation_id`) REFERENCES `consultation_record`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`pet_id`) REFERENCES `pet`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='处方表';

-- 6. 处方明细表（prescription_item）
CREATE TABLE IF NOT EXISTS `prescription_item` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '处方明细 ID',
  `prescription_id` BIGINT NOT NULL COMMENT '处方 ID',
  `item_type` ENUM('medicine', 'examination', 'treatment', 'material') NOT NULL COMMENT '项目类型',
  `item_id` BIGINT NOT NULL COMMENT '项目 ID（药品/检查/治疗 ID）',
  `item_name` VARCHAR(255) NOT NULL COMMENT '项目名称',
  `specification` VARCHAR(100) COMMENT '规格',
  `unit` VARCHAR(20) COMMENT '单位',
  `quantity` DECIMAL(10,2) NOT NULL COMMENT '数量',
  `unit_price` DECIMAL(10,2) NOT NULL COMMENT '单价',
  `total_price` DECIMAL(10,2) NOT NULL COMMENT '总价',
  `usage` VARCHAR(100) COMMENT '用法',
  `dosage` VARCHAR(100) COMMENT '用量',
  `frequency` VARCHAR(50) COMMENT '频率',
  `duration` INT COMMENT '疗程（天）',
  `note` TEXT COMMENT '备注',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_prescription_id` (`prescription_id`),
  INDEX `idx_item_type` (`item_type`),
  FOREIGN KEY (`prescription_id`) REFERENCES `prescription`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='处方明细表';
