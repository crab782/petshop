-- =====================================================
-- PMS 系统 - 服务项目管理模块
-- 创建时间：2026-04-26
-- 说明：服务项目、流程、标准、套餐相关表
-- =====================================================

-- 1. 服务项目主表
CREATE TABLE IF NOT EXISTS `pms_service_item` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `category_id` INT DEFAULT NULL COMMENT '分类 ID',
  `name` VARCHAR(100) NOT NULL COMMENT '服务名称',
  `code` VARCHAR(50) DEFAULT NULL COMMENT '服务编码',
  `description` TEXT DEFAULT NULL COMMENT '服务描述',
  `type` VARCHAR(50) NOT NULL COMMENT '服务类型：医疗/美容/洗浴/寄养/训练等',
  `duration` INT NOT NULL DEFAULT 60 COMMENT '标准时长（分钟）',
  `price` DECIMAL(10,2) NOT NULL COMMENT '服务价格',
  `cost_price` DECIMAL(10,2) DEFAULT NULL COMMENT '成本价格',
  `unit` VARCHAR(20) DEFAULT '次' COMMENT '计费单位',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `service_process_id` INT DEFAULT NULL COMMENT '关联流程 ID',
  `standard_id` INT DEFAULT NULL COMMENT '关联标准 ID',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `is_popular` TINYINT DEFAULT 0 COMMENT '是否热门：0-否，1-是',
  `icon` VARCHAR(255) DEFAULT NULL COMMENT '图标 URL',
  `images` JSON DEFAULT NULL COMMENT '服务图片（JSON 数组）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_type` (`type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_sort` (`sort_order`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`service_process_id`) REFERENCES `pms_service_process`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`standard_id`) REFERENCES `pms_service_standard`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务项目主表';

-- 2. 服务流程配置表
CREATE TABLE IF NOT EXISTS `pms_service_process` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `service_item_id` INT DEFAULT NULL COMMENT '关联服务项目 ID',
  `name` VARCHAR(100) NOT NULL COMMENT '流程名称',
  `description` TEXT DEFAULT NULL COMMENT '流程描述',
  `steps` JSON NOT NULL COMMENT '流程步骤（JSON 数组）',
  `estimated_duration` INT NOT NULL COMMENT '预估总时长（分钟）',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `version` VARCHAR(20) DEFAULT '1.0' COMMENT '版本号',
  `is_default` TINYINT DEFAULT 0 COMMENT '是否默认流程：0-否，1-是',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_service_item_id` (`service_item_id`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务流程配置表';

-- 3. 服务标准表
CREATE TABLE IF NOT EXISTS `pms_service_standard` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `service_item_id` INT DEFAULT NULL COMMENT '关联服务项目 ID',
  `name` VARCHAR(100) NOT NULL COMMENT '标准名称',
  `code` VARCHAR(50) DEFAULT NULL COMMENT '标准编码',
  `standard_type` VARCHAR(50) NOT NULL COMMENT '标准类型：操作标准/质量标准/安全标准',
  `content` JSON NOT NULL COMMENT '标准内容（JSON）',
  `check_items` JSON DEFAULT NULL COMMENT '检查项（JSON 数组）',
  `version` VARCHAR(20) DEFAULT '1.0' COMMENT '版本号',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `is_mandatory` TINYINT DEFAULT 0 COMMENT '是否强制：0-否，1-是',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_service_item_id` (`service_item_id`),
  INDEX `idx_standard_type` (`standard_type`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务标准表';

-- 4. 服务套餐表
CREATE TABLE IF NOT EXISTS `pms_service_package` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `name` VARCHAR(100) NOT NULL COMMENT '套餐名称',
  `description` TEXT DEFAULT NULL COMMENT '套餐描述',
  `type` VARCHAR(50) NOT NULL COMMENT '套餐类型：套餐/会员',
  `original_price` DECIMAL(10,2) NOT NULL COMMENT '原价',
  `package_price` DECIMAL(10,2) NOT NULL COMMENT '套餐价',
  `discount_rate` DECIMAL(3,2) DEFAULT NULL COMMENT '折扣率',
  `validity_period` INT DEFAULT NULL COMMENT '有效期（天）',
  `purchase_limit` INT DEFAULT NULL COMMENT '购买限制',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `sales_count` INT DEFAULT 0 COMMENT '销量',
  `icon` VARCHAR(255) DEFAULT NULL COMMENT '图标 URL',
  `images` JSON DEFAULT NULL COMMENT '套餐图片（JSON 数组）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_type` (`type`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务套餐表';

-- 5. 套餐项目关联表
CREATE TABLE IF NOT EXISTS `pms_service_package_item` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `package_id` INT NOT NULL COMMENT '套餐 ID',
  `service_item_id` INT NOT NULL COMMENT '服务项目 ID',
  `quantity` INT NOT NULL DEFAULT 1 COMMENT '数量',
  `sequence` INT DEFAULT 0 COMMENT '执行顺序',
  `is_required` TINYINT DEFAULT 1 COMMENT '是否必选：0-否，1-是',
  `discount_rate` DECIMAL(3,2) DEFAULT NULL COMMENT '折扣率',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_package_id` (`package_id`),
  INDEX `idx_service_item_id` (`service_item_id`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`package_id`) REFERENCES `pms_service_package`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`service_item_id`) REFERENCES `pms_service_item`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='套餐项目关联表';

-- 6. 预约主表
CREATE TABLE IF NOT EXISTS `pms_appointment` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `service_item_id` INT NOT NULL COMMENT '服务项目 ID',
  `customer_id` INT NOT NULL COMMENT '客户 ID',
  `pet_id` INT DEFAULT NULL COMMENT '宠物 ID',
  `appointment_date` DATE NOT NULL COMMENT '预约日期',
  `start_time` TIME NOT NULL COMMENT '开始时间',
  `end_time` TIME NOT NULL COMMENT '结束时间',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending-待确认，confirmed-已确认，completed-已完成，cancelled-已取消，no_show-未到店',
  `notes` TEXT DEFAULT NULL COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_service_item_id` (`service_item_id`),
  INDEX `idx_customer_id` (`customer_id`),
  INDEX `idx_appointment_date` (`appointment_date`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`service_item_id`) REFERENCES `pms_service_item`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`customer_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='预约主表';

-- 7. 服务人员表
CREATE TABLE IF NOT EXISTS `pms_technician` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `user_id` INT DEFAULT NULL COMMENT '关联用户 ID',
  `name` VARCHAR(50) NOT NULL COMMENT '姓名',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '联系电话',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像 URL',
  `specialty` VARCHAR(100) DEFAULT NULL COMMENT '专长',
  `skills` JSON DEFAULT NULL COMMENT '技能列表（JSON 数组）',
  `rating` DECIMAL(3,2) DEFAULT 0 COMMENT '评分',
  `service_count` INT DEFAULT 0 COMMENT '服务次数',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `work_schedule` JSON DEFAULT NULL COMMENT '工作时间表（JSON）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务人员表';

-- 8. 服务评价表
CREATE TABLE IF NOT EXISTS `pms_review` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `appointment_id` INT NOT NULL COMMENT '预约 ID',
  `service_item_id` INT NOT NULL COMMENT '服务项目 ID',
  `customer_id` INT NOT NULL COMMENT '客户 ID',
  `technician_id` INT DEFAULT NULL COMMENT '服务人员 ID',
  `rating` INT NOT NULL COMMENT '评分（1-5）',
  `comment` TEXT DEFAULT NULL COMMENT '评价内容',
  `images` JSON DEFAULT NULL COMMENT '评价图片（JSON 数组）',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-隐藏，1-显示',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_appointment_id` (`appointment_id`),
  INDEX `idx_service_item_id` (`service_item_id`),
  INDEX `idx_customer_id` (`customer_id`),
  INDEX `idx_rating` (`rating`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`appointment_id`) REFERENCES `pms_appointment`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`customer_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`technician_id`) REFERENCES `pms_technician`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务评价表';