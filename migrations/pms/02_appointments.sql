-- =====================================================
-- PMS 系统 - 预约管理模块
-- 创建时间：2026-04-26
-- 说明：预约、排队、提醒、异常相关表
-- =====================================================

-- 6. 预约主表
CREATE TABLE IF NOT EXISTS `pms_appointment` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `pet_id` INT DEFAULT NULL COMMENT '宠物 ID',
  `service_item_id` INT NOT NULL COMMENT '服务项目 ID',
  `technician_id` INT DEFAULT NULL COMMENT '技师/兽医 ID',
  `appointment_no` VARCHAR(50) NOT NULL COMMENT '预约单号',
  `appointment_date` DATE NOT NULL COMMENT '预约日期',
  `appointment_time` TIME NOT NULL COMMENT '预约时间',
  `duration` INT NOT NULL DEFAULT 60 COMMENT '预计时长（分钟）',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/confirmed/in_progress/completed/cancelled/no_show',
  `source` VARCHAR(20) DEFAULT 'app' COMMENT '来源：小程序/APP/电话/现场',
  `channel` VARCHAR(50) DEFAULT NULL COMMENT '渠道',
  `total_amount` DECIMAL(10,2) NOT NULL COMMENT '总金额',
  `deposit_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '定金金额',
  `paid_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '已付金额',
  `notes` TEXT DEFAULT NULL COMMENT '用户备注',
  `user_requirements` TEXT DEFAULT NULL COMMENT '用户要求',
  `internal_notes` TEXT DEFAULT NULL COMMENT '内部备注',
  `reminder_sent` TINYINT DEFAULT 0 COMMENT '是否已发送提醒：0-否，1-是',
  `reminder_time` DATETIME DEFAULT NULL COMMENT '提醒时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  UNIQUE INDEX `uk_appointment_no` (`appointment_no`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_pet_id` (`pet_id`),
  INDEX `idx_service_item_id` (`service_item_id`),
  INDEX `idx_technician_id` (`technician_id`),
  INDEX `idx_appointment_date` (`appointment_date`),
  INDEX `idx_status` (`status`),
  INDEX `idx_source` (`source`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`pet_id`) REFERENCES `pet`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`service_item_id`) REFERENCES `pms_service_item`(`id`) ON DELETE RESTRICT,
  FOREIGN KEY (`technician_id`) REFERENCES `pms_technician`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='预约主表';

-- 7. 预约排队表
CREATE TABLE IF NOT EXISTS `pms_appointment_queue` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `appointment_id` INT NOT NULL COMMENT '预约 ID',
  `queue_number` VARCHAR(50) NOT NULL COMMENT '排队号码',
  `expected_time` DATETIME DEFAULT NULL COMMENT '预计开始时间',
  `actual_start_time` DATETIME DEFAULT NULL COMMENT '实际开始时间',
  `actual_end_time` DATETIME DEFAULT NULL COMMENT '实际结束时间',
  `wait_duration` INT DEFAULT 0 COMMENT '等待时长（分钟）',
  `status` VARCHAR(20) NOT NULL DEFAULT 'waiting' COMMENT '状态：waiting/in_progress/completed',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_appointment_id` (`appointment_id`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`appointment_id`) REFERENCES `pms_appointment`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='预约排队表';

-- 8. 预约提醒记录表
CREATE TABLE IF NOT EXISTS `pms_appointment_reminder` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `appointment_id` INT NOT NULL COMMENT '预约 ID',
  `reminder_type` VARCHAR(20) NOT NULL COMMENT '提醒类型：SMS/WeChat/Phone',
  `reminder_time` DATETIME NOT NULL COMMENT '提醒时间',
  `reminder_content` TEXT DEFAULT NULL COMMENT '提醒内容',
  `send_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '发送状态：pending/success/failed',
  `recipient_phone` VARCHAR(20) DEFAULT NULL COMMENT '接收人电话',
  `recipient_name` VARCHAR(50) DEFAULT NULL COMMENT '接收人姓名',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_appointment_id` (`appointment_id`),
  INDEX `idx_reminder_type` (`reminder_type`),
  INDEX `idx_send_status` (`send_status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`appointment_id`) REFERENCES `pms_appointment`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='预约提醒记录表';

-- 9. 预约异常记录表
CREATE TABLE IF NOT EXISTS `pms_appointment_exception` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `appointment_id` INT NOT NULL COMMENT '预约 ID',
  `exception_type` VARCHAR(50) NOT NULL COMMENT '异常类型：用户取消/商家取消/技师缺席/设备故障/其他',
  `description` TEXT DEFAULT NULL COMMENT '异常描述',
  `handler_id` INT DEFAULT NULL COMMENT '处理人 ID',
  `handle_method` TEXT DEFAULT NULL COMMENT '处理方式',
  `handle_result` TEXT DEFAULT NULL COMMENT '处理结果',
  `compensation_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '补偿金额',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/handled/closed',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_appointment_id` (`appointment_id`),
  INDEX `idx_exception_type` (`exception_type`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`appointment_id`) REFERENCES `pms_appointment`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='预约异常记录表';
