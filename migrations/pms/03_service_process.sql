-- =====================================================
-- PMS 系统 - 服务过程管理模块
-- 创建时间：2026-04-26
-- 说明：服务记录、反馈、质量检查、异常、改进相关表
-- =====================================================

-- 10. 服务记录主表
CREATE TABLE IF NOT EXISTS `pms_service_record` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `appointment_id` INT NOT NULL COMMENT '预约 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `pet_id` INT NOT NULL COMMENT '宠物 ID',
  `technician_id` INT NOT NULL COMMENT '技师/兽医 ID',
  `service_item_id` INT NOT NULL COMMENT '服务项目 ID',
  `record_no` VARCHAR(50) NOT NULL COMMENT '服务记录号',
  `start_time` DATETIME DEFAULT NULL COMMENT '开始时间',
  `end_time` DATETIME DEFAULT NULL COMMENT '结束时间',
  `actual_duration` INT DEFAULT 0 COMMENT '实际时长（分钟）',
  `status` VARCHAR(20) NOT NULL DEFAULT 'in_progress' COMMENT '状态：in_progress/completed',
  `service_result` TEXT DEFAULT NULL COMMENT '服务结果',
  `before_photos` JSON DEFAULT NULL COMMENT '服务前照片（JSON 数组）',
  `after_photos` JSON DEFAULT NULL COMMENT '服务后照片（JSON 数组）',
  `quality_score` DECIMAL(3,2) DEFAULT NULL COMMENT '质量评分',
  `customer_satisfaction` TINYINT DEFAULT NULL COMMENT '客户满意度：1-5',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  UNIQUE INDEX `uk_record_no` (`record_no`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_appointment_id` (`appointment_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_pet_id` (`pet_id`),
  INDEX `idx_technician_id` (`technician_id`),
  INDEX `idx_service_item_id` (`service_item_id`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`appointment_id`) REFERENCES `pms_appointment`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`pet_id`) REFERENCES `pet`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`technician_id`) REFERENCES `pms_technician`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`service_item_id`) REFERENCES `pms_service_item`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务记录主表';

-- 11. 服务记录明细表
CREATE TABLE IF NOT EXISTS `pms_service_record_item` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `record_id` INT NOT NULL COMMENT '服务记录 ID',
  `service_item_id` INT NOT NULL COMMENT '服务项目 ID',
  `technician_id` INT DEFAULT NULL COMMENT '技师 ID',
  `step_name` VARCHAR(100) NOT NULL COMMENT '步骤名称',
  `step_sequence` INT NOT NULL COMMENT '步骤顺序',
  `operation_content` TEXT DEFAULT NULL COMMENT '操作内容',
  `start_time` DATETIME DEFAULT NULL COMMENT '开始时间',
  `end_time` DATETIME DEFAULT NULL COMMENT '结束时间',
  `duration` INT DEFAULT 0 COMMENT '时长（分钟）',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/completed',
  `photos` JSON DEFAULT NULL COMMENT '照片（JSON 数组）',
  `notes` TEXT DEFAULT NULL COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_record_id` (`record_id`),
  INDEX `idx_service_item_id` (`service_item_id`),
  INDEX `idx_technician_id` (`technician_id`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`record_id`) REFERENCES `pms_service_record`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`service_item_id`) REFERENCES `pms_service_item`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`technician_id`) REFERENCES `pms_technician`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务记录明细表';

-- 12. 服务反馈表
CREATE TABLE IF NOT EXISTS `pms_service_feedback` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `record_id` INT DEFAULT NULL COMMENT '服务记录 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `appointment_id` INT DEFAULT NULL COMMENT '预约 ID',
  `feedback_type` VARCHAR(20) NOT NULL COMMENT '反馈类型：complaint/suggestion/praise',
  `content` TEXT NOT NULL COMMENT '反馈内容',
  `photos` JSON DEFAULT NULL COMMENT '照片（JSON 数组）',
  `contact_info` VARCHAR(100) DEFAULT NULL COMMENT '联系方式',
  `response_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '响应状态：pending/processed/closed',
  `response_content` TEXT DEFAULT NULL COMMENT '回复内容',
  `responder_id` INT DEFAULT NULL COMMENT '回复人 ID',
  `response_time` DATETIME DEFAULT NULL COMMENT '回复时间',
  `satisfaction_score` TINYINT DEFAULT NULL COMMENT '满意度：1-5',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_record_id` (`record_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_appointment_id` (`appointment_id`),
  INDEX `idx_feedback_type` (`feedback_type`),
  INDEX `idx_response_status` (`response_status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`record_id`) REFERENCES `pms_service_record`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`appointment_id`) REFERENCES `pms_appointment`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务反馈表';

-- 13. 服务质量检查表
CREATE TABLE IF NOT EXISTS `pms_service_quality_check` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `record_id` INT NOT NULL COMMENT '服务记录 ID',
  `inspector_id` INT NOT NULL COMMENT '检查人 ID',
  `check_date` DATE NOT NULL COMMENT '检查日期',
  `check_type` VARCHAR(20) NOT NULL COMMENT '检查类型：routine/spot/special',
  `check_items` JSON NOT NULL COMMENT '检查项（JSON 数组）',
  `check_result` JSON NOT NULL COMMENT '检查结果（JSON）',
  `total_score` DECIMAL(5,2) NOT NULL COMMENT '总分',
  `pass_status` TINYINT NOT NULL COMMENT '是否通过：0-否，1-是',
  `issues_found` TEXT DEFAULT NULL COMMENT '发现问题',
  `improvement_suggestions` TEXT DEFAULT NULL COMMENT '改进建议',
  `follow_up_required` TINYINT DEFAULT 0 COMMENT '是否需要跟进：0-否，1-是',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/completed/follow_up',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_record_id` (`record_id`),
  INDEX `idx_inspector_id` (`inspector_id`),
  INDEX `idx_check_date` (`check_date`),
  INDEX `idx_check_type` (`check_type`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`record_id`) REFERENCES `pms_service_record`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`inspector_id`) REFERENCES `pms_technician`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务质量检查表';

-- 14. 服务异常表
CREATE TABLE IF NOT EXISTS `pms_service_exception` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `record_id` INT DEFAULT NULL COMMENT '服务记录 ID',
  `appointment_id` INT DEFAULT NULL COMMENT '预约 ID',
  `exception_type` VARCHAR(50) NOT NULL COMMENT '异常类型：服务质量/宠物不适/设备故障/人员操作/其他',
  `description` TEXT NOT NULL COMMENT '异常描述',
  `severity_level` VARCHAR(20) NOT NULL DEFAULT 'medium' COMMENT '严重程度：low/medium/high/critical',
  `reporter_id` INT NOT NULL COMMENT '报告人 ID',
  `report_time` DATETIME NOT NULL COMMENT '报告时间',
  `handler_id` INT DEFAULT NULL COMMENT '处理人 ID',
  `handle_plan` TEXT DEFAULT NULL COMMENT '处理方案',
  `handle_process` TEXT DEFAULT NULL COMMENT '处理过程',
  `handle_result` TEXT DEFAULT NULL COMMENT '处理结果',
  `compensation_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '补偿金额',
  `loss_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '损失金额',
  `status` VARCHAR(20) NOT NULL DEFAULT 'reported' COMMENT '状态：reported/investigating/handled/closed',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_record_id` (`record_id`),
  INDEX `idx_appointment_id` (`appointment_id`),
  INDEX `idx_exception_type` (`exception_type`),
  INDEX `idx_severity_level` (`severity_level`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`record_id`) REFERENCES `pms_service_record`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`appointment_id`) REFERENCES `pms_appointment`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务异常表';

-- 15. 服务改进方案表
CREATE TABLE IF NOT EXISTS `pms_service_improvement` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `source_type` VARCHAR(20) NOT NULL COMMENT '来源类型：feedback/quality_check/exception',
  `source_id` INT NOT NULL COMMENT '来源 ID',
  `problem_description` TEXT NOT NULL COMMENT '问题描述',
  `root_cause` TEXT DEFAULT NULL COMMENT '根本原因',
  `improvement_plan` TEXT NOT NULL COMMENT '改进方案',
  `expected_effect` TEXT DEFAULT NULL COMMENT '预期效果',
  `responsible_person` VARCHAR(100) DEFAULT NULL COMMENT '负责人',
  `deadline` DATE DEFAULT NULL COMMENT '截止日期',
  `implementation_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '实施状态：pending/in_progress/completed/verified',
  `effect_evaluation` TEXT DEFAULT NULL COMMENT '效果评估',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_source_type` (`source_type`),
  INDEX `idx_source_id` (`source_id`),
  INDEX `idx_implementation_status` (`implementation_status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务改进方案表';
