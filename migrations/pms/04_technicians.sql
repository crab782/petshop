-- =====================================================
-- PMS 系统 - 技师/兽医管理模块
-- 创建时间：2026-04-26
-- 说明：技师信息、技能、排班、请假、培训、考核、佣金相关表
-- =====================================================

-- 16. 技师/兽医信息表
CREATE TABLE IF NOT EXISTS `pms_technician` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `user_id` INT DEFAULT NULL COMMENT '关联用户 ID',
  `employee_no` VARCHAR(50) NOT NULL COMMENT '员工编号',
  `name` VARCHAR(50) NOT NULL COMMENT '姓名',
  `technician_type` VARCHAR(20) NOT NULL COMMENT '类型：veterinarian/groomer/bather/nurse',
  `level` VARCHAR(20) NOT NULL DEFAULT 'junior' COMMENT '级别：junior/intermediate/senior/expert',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '联系电话',
  `email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像 URL',
  `bio` TEXT DEFAULT NULL COMMENT '个人简介',
  `specialization` JSON DEFAULT NULL COMMENT '专长（JSON 数组）',
  `certificates` JSON DEFAULT NULL COMMENT '资质证书（JSON 数组）',
  `work_status` VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '工作状态：active/on_leave/resigned',
  `hire_date` DATE NOT NULL COMMENT '入职日期',
  `resignation_date` DATE DEFAULT NULL COMMENT '离职日期',
  `commission_rate` DECIMAL(5,2) DEFAULT 0.00 COMMENT '佣金比例（%）',
  `base_salary` DECIMAL(10,2) DEFAULT 0.00 COMMENT '底薪',
  `total_services` INT DEFAULT 0 COMMENT '累计服务次数',
  `total_revenue` DECIMAL(12,2) DEFAULT 0.00 COMMENT '累计创造营收',
  `avg_rating` DECIMAL(3,2) DEFAULT 0.00 COMMENT '平均评分',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  UNIQUE INDEX `uk_employee_no` (`employee_no`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_technician_type` (`technician_type`),
  INDEX `idx_level` (`level`),
  INDEX `idx_work_status` (`work_status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='技师/兽医信息表';

-- 17. 技师技能等级表
CREATE TABLE IF NOT EXISTS `pms_technician_skill` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `technician_id` INT NOT NULL COMMENT '技师 ID',
  `skill_category` VARCHAR(50) NOT NULL COMMENT '技能类别',
  `skill_level` TINYINT NOT NULL COMMENT '技能等级：1-5',
  `certification` VARCHAR(100) DEFAULT NULL COMMENT '资质认证',
  `certified_date` DATE DEFAULT NULL COMMENT '认证日期',
  `expiry_date` DATE DEFAULT NULL COMMENT '到期日期',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_technician_id` (`technician_id`),
  INDEX `idx_skill_category` (`skill_category`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`technician_id`) REFERENCES `pms_technician`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='技师技能等级表';

-- 18. 技师排班表
CREATE TABLE IF NOT EXISTS `pms_technician_schedule` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `technician_id` INT NOT NULL COMMENT '技师 ID',
  `work_date` DATE NOT NULL COMMENT '工作日期',
  `shift_type` VARCHAR(20) NOT NULL COMMENT '班次类型：morning/afternoon/night/full_day',
  `start_time` TIME NOT NULL COMMENT '开始时间',
  `end_time` TIME NOT NULL COMMENT '结束时间',
  `work_hours` DECIMAL(4,2) NOT NULL COMMENT '工作时长（小时）',
  `status` VARCHAR(20) NOT NULL DEFAULT 'scheduled' COMMENT '状态：scheduled/on_leave/working/rested',
  `actual_clock_in` DATETIME DEFAULT NULL COMMENT '实际打卡时间',
  `actual_clock_out` DATETIME DEFAULT NULL COMMENT '实际下班时间',
  `notes` TEXT DEFAULT NULL COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_technician_id` (`technician_id`),
  INDEX `idx_work_date` (`work_date`),
  INDEX `idx_shift_type` (`shift_type`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`technician_id`) REFERENCES `pms_technician`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='技师排班表';

-- 19. 技师请假表
CREATE TABLE IF NOT EXISTS `pms_technician_leave` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `technician_id` INT NOT NULL COMMENT '技师 ID',
  `leave_type` VARCHAR(20) NOT NULL COMMENT '请假类型：sick/personal/annual/other',
  `start_date` DATE NOT NULL COMMENT '开始日期',
  `end_date` DATE NOT NULL COMMENT '结束日期',
  `total_days` DECIMAL(4,2) NOT NULL COMMENT '总天数',
  `reason` TEXT NOT NULL COMMENT '请假原因',
  `approver_id` INT DEFAULT NULL COMMENT '审批人 ID',
  `approve_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '审批状态：pending/approved/rejected',
  `approve_time` DATETIME DEFAULT NULL COMMENT '审批时间',
  `remarks` TEXT DEFAULT NULL COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_technician_id` (`technician_id`),
  INDEX `idx_leave_type` (`leave_type`),
  INDEX `idx_approve_status` (`approve_status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`technician_id`) REFERENCES `pms_technician`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='技师请假表';

-- 20. 技师培训记录表
CREATE TABLE IF NOT EXISTS `pms_technician_training` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `technician_id` INT NOT NULL COMMENT '技师 ID',
  `training_type` VARCHAR(20) NOT NULL COMMENT '培训类型：internal/external/online/offline',
  `training_name` VARCHAR(100) NOT NULL COMMENT '培训名称',
  `training_content` TEXT DEFAULT NULL COMMENT '培训内容',
  `trainer` VARCHAR(100) DEFAULT NULL COMMENT '培训讲师',
  `start_date` DATETIME NOT NULL COMMENT '开始时间',
  `end_date` DATETIME NOT NULL COMMENT '结束时间',
  `duration` INT NOT NULL COMMENT '培训时长（小时）',
  `training_result` VARCHAR(20) DEFAULT NULL COMMENT '培训结果：pass/fail/excellent',
  `certificate_obtained` TINYINT DEFAULT 0 COMMENT '是否获得证书：0-否，1-是',
  `training_cost` DECIMAL(10,2) DEFAULT 0.00 COMMENT '培训费用',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-无效，1-有效',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_technician_id` (`technician_id`),
  INDEX `idx_training_type` (`training_type`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`technician_id`) REFERENCES `pms_technician`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='技师培训记录表';

-- 21. 技师考核记录表
CREATE TABLE IF NOT EXISTS `pms_technician_assessment` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `technician_id` INT NOT NULL COMMENT '技师 ID',
  `assessment_type` VARCHAR(20) NOT NULL COMMENT '考核类型：monthly/quarterly/annual',
  `assessment_period` VARCHAR(50) NOT NULL COMMENT '考核周期',
  `assessment_date` DATE NOT NULL COMMENT '考核日期',
  `kpi_scores` JSON NOT NULL COMMENT 'KPI 评分（JSON）',
  `total_score` DECIMAL(5,2) NOT NULL COMMENT '总分',
  `performance_level` VARCHAR(20) NOT NULL COMMENT '绩效等级：S/A/B/C/D',
  `bonus_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '奖金金额',
  `feedback` TEXT DEFAULT NULL COMMENT '反馈',
  `improvement_plan` TEXT DEFAULT NULL COMMENT '改进计划',
  `assessor_id` INT NOT NULL COMMENT '考核人 ID',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-无效，1-有效',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_technician_id` (`technician_id`),
  INDEX `idx_assessment_type` (`assessment_type`),
  INDEX `idx_assessment_date` (`assessment_date`),
  INDEX `idx_performance_level` (`performance_level`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`technician_id`) REFERENCES `pms_technician`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='技师考核记录表';

-- 22. 技师佣金结算表
CREATE TABLE IF NOT EXISTS `pms_technician_commission` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `technician_id` INT NOT NULL COMMENT '技师 ID',
  `settlement_period` VARCHAR(50) NOT NULL COMMENT '结算周期',
  `settlement_date` DATE NOT NULL COMMENT '结算日期',
  `total_services` INT NOT NULL DEFAULT 0 COMMENT '总服务次数',
  `total_revenue` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '总营收',
  `base_commission` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '基础佣金',
  `bonus_commission` DECIMAL(10,2) DEFAULT 0.00 COMMENT '奖励佣金',
  `deduction` DECIMAL(10,2) DEFAULT 0.00 COMMENT '扣款',
  `actual_commission` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '实际佣金',
  `payment_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '支付状态：pending/paid/cancelled',
  `payment_date` DATE DEFAULT NULL COMMENT '支付日期',
  `notes` TEXT DEFAULT NULL COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_technician_id` (`technician_id`),
  INDEX `idx_settlement_date` (`settlement_date`),
  INDEX `idx_payment_status` (`payment_status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`technician_id`) REFERENCES `pms_technician`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='技师佣金结算表';
