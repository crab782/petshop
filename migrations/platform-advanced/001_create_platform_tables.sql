-- =====================================================
-- 平台端高级管理系统 - 数据库迁移脚本
-- 创建时间：2026-04-26
-- 描述：创建 15 张平台管理相关表
-- =====================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 一、平台信息管理（4 张表）
-- =====================================================

-- 1. platform_info - 平台信息表
CREATE TABLE IF NOT EXISTS `platform_info` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `platform_name` VARCHAR(100) NOT NULL COMMENT '平台名称',
  `platform_logo` VARCHAR(500) DEFAULT NULL COMMENT '平台 Logo URL',
  `platform_description` TEXT COMMENT '平台描述',
  `customer_service_phone` VARCHAR(20) DEFAULT NULL COMMENT '客服电话',
  `customer_service_email` VARCHAR(100) DEFAULT NULL COMMENT '客服邮箱',
  `business_license` VARCHAR(50) DEFAULT NULL COMMENT '营业执照号',
  `registered_address` VARCHAR(255) DEFAULT NULL COMMENT '注册地址',
  `website_url` VARCHAR(255) DEFAULT NULL COMMENT '官方网站',
  `icp_filing` VARCHAR(50) DEFAULT NULL COMMENT 'ICP 备案号',
  `status` ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态',
  `version` VARCHAR(20) DEFAULT '1.0.0' COMMENT '平台版本',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_platform_name` (`platform_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='平台信息表';

-- 2. platform_announcement - 平台公告表
CREATE TABLE IF NOT EXISTS `platform_announcement` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `title` VARCHAR(255) NOT NULL COMMENT '公告标题',
  `content` TEXT NOT NULL COMMENT '公告内容（富文本）',
  `announcement_type` ENUM('system', 'activity', 'maintenance', 'notice') NOT NULL DEFAULT 'notice' COMMENT '公告类型',
  `priority` ENUM('low', 'medium', 'high', 'urgent') NOT NULL DEFAULT 'medium' COMMENT '优先级',
  `publish_time` DATETIME DEFAULT NULL COMMENT '发布时间',
  `expire_time` DATETIME DEFAULT NULL COMMENT '过期时间',
  `status` ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'draft' COMMENT '状态',
  `view_count` INT NOT NULL DEFAULT 0 COMMENT '浏览次数',
  `target_audience` ENUM('all', 'user', 'merchant', 'admin') NOT NULL DEFAULT 'all' COMMENT '目标受众',
  `attachment_url` VARCHAR(500) DEFAULT NULL COMMENT '附件 URL',
  `created_by` INT DEFAULT NULL COMMENT '创建人（运营人员 ID）',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_announcement_type` (`announcement_type`),
  KEY `idx_status` (`status`),
  KEY `idx_publish_time` (`publish_time`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_announcement_created_by` FOREIGN KEY (`created_by`) REFERENCES `operation_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='平台公告表';

-- 3. platform_rule - 平台规则表
CREATE TABLE IF NOT EXISTS `platform_rule` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `rule_code` VARCHAR(50) NOT NULL COMMENT '规则编码（唯一标识）',
  `rule_category` ENUM('user', 'merchant', 'transaction', 'service', 'other') NOT NULL COMMENT '规则分类',
  `rule_content` TEXT NOT NULL COMMENT '规则内容',
  `rule_version` VARCHAR(20) NOT NULL DEFAULT '1.0.0' COMMENT '规则版本号',
  `effective_date` DATE NOT NULL COMMENT '生效日期',
  `expiry_date` DATE DEFAULT NULL COMMENT '失效日期',
  `status` ENUM('active', 'inactive', 'deprecated') NOT NULL DEFAULT 'active' COMMENT '状态',
  `interpretation` TEXT COMMENT '规则解释',
  `created_by` INT DEFAULT NULL COMMENT '创建人',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_rule_code` (`rule_code`),
  KEY `idx_rule_category` (`rule_category`),
  KEY `idx_status` (`status`),
  KEY `idx_effective_date` (`effective_date`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_rule_created_by` FOREIGN KEY (`created_by`) REFERENCES `operation_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='平台规则表';

-- 4. platform_policy - 平台政策表
CREATE TABLE IF NOT EXISTS `platform_policy` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `policy_name` VARCHAR(100) NOT NULL COMMENT '政策名称',
  `policy_type` ENUM('commission', 'refund', 'penalty', 'incentive') NOT NULL COMMENT '政策类型',
  `policy_content` TEXT NOT NULL COMMENT '政策内容',
  `applicable_scope` ENUM('all', 'merchant_category', 'service_category') NOT NULL DEFAULT 'all' COMMENT '适用范围',
  `commission_rate` DECIMAL(5,4) DEFAULT NULL COMMENT '佣金比例（小数）',
  `min_amount` DECIMAL(10,2) DEFAULT NULL COMMENT '最低金额',
  `max_amount` DECIMAL(10,2) DEFAULT NULL COMMENT '最高金额',
  `effective_date` DATE NOT NULL COMMENT '生效日期',
  `expiry_date` DATE DEFAULT NULL COMMENT '失效日期',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_by` INT DEFAULT NULL COMMENT '创建人',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_policy_type` (`policy_type`),
  KEY `idx_status` (`status`),
  KEY `idx_effective_date` (`effective_date`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_policy_created_by` FOREIGN KEY (`created_by`) REFERENCES `operation_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='平台政策表';

-- =====================================================
-- 二、运营人员管理（6 张表）
-- =====================================================

-- 5. operation_user - 运营人员表
CREATE TABLE IF NOT EXISTS `operation_user` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `username` VARCHAR(50) NOT NULL COMMENT '用户名（唯一）',
  `password` VARCHAR(255) NOT NULL COMMENT '密码（加密）',
  `real_name` VARCHAR(50) NOT NULL COMMENT '真实姓名',
  `employee_id` VARCHAR(20) NOT NULL COMMENT '员工编号（唯一）',
  `email` VARCHAR(100) NOT NULL COMMENT '邮箱',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  `avatar` VARCHAR(500) DEFAULT NULL COMMENT '头像 URL',
  `department` VARCHAR(50) DEFAULT NULL COMMENT '部门',
  `position` VARCHAR(50) DEFAULT NULL COMMENT '职位',
  `entry_date` DATE NOT NULL COMMENT '入职日期',
  `status` ENUM('active', 'inactive', 'resigned') NOT NULL DEFAULT 'active' COMMENT '状态',
  `last_login_time` DATETIME DEFAULT NULL COMMENT '最后登录时间',
  `last_login_ip` VARCHAR(50) DEFAULT NULL COMMENT '最后登录 IP',
  `created_by` INT DEFAULT NULL COMMENT '创建人',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_employee_id` (`employee_id`),
  KEY `idx_email` (`email`),
  KEY `idx_phone` (`phone`),
  KEY `idx_department` (`department`),
  KEY `idx_status` (`status`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_user_created_by` FOREIGN KEY (`created_by`) REFERENCES `operation_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='运营人员表';

-- 6. operation_role - 角色表
CREATE TABLE IF NOT EXISTS `operation_role` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `role_name` VARCHAR(50) NOT NULL COMMENT '角色名称',
  `role_code` VARCHAR(50) NOT NULL COMMENT '角色编码（唯一）',
  `role_description` VARCHAR(255) DEFAULT NULL COMMENT '角色描述',
  `role_level` TINYINT NOT NULL DEFAULT 5 COMMENT '角色级别 (1-10，数字越小级别越高)',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_by` INT DEFAULT NULL COMMENT '创建人',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_role_code` (`role_code`),
  KEY `idx_role_level` (`role_level`),
  KEY `idx_status` (`status`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_role_created_by` FOREIGN KEY (`created_by`) REFERENCES `operation_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- 7. operation_permission - 权限表
CREATE TABLE IF NOT EXISTS `operation_permission` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `permission_name` VARCHAR(100) NOT NULL COMMENT '权限名称',
  `permission_code` VARCHAR(100) NOT NULL COMMENT '权限编码（唯一）',
  `permission_type` ENUM('menu', 'button', 'api') NOT NULL COMMENT '权限类型',
  `resource_path` VARCHAR(255) DEFAULT NULL COMMENT '资源路径',
  `parent_id` INT DEFAULT NULL COMMENT '父权限 ID',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `icon` VARCHAR(100) DEFAULT NULL COMMENT '图标',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态',
  `description` VARCHAR(255) DEFAULT NULL COMMENT '权限描述',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_permission_code` (`permission_code`),
  KEY `idx_permission_type` (`permission_type`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_permission_parent` FOREIGN KEY (`parent_id`) REFERENCES `operation_permission` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='权限表';

-- 角色权限关联表（多对多）
CREATE TABLE IF NOT EXISTS `operation_role_permission` (
  `role_id` INT NOT NULL COMMENT '角色 ID',
  `permission_id` INT NOT NULL COMMENT '权限 ID',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`role_id`, `permission_id`),
  KEY `idx_permission_id` (`permission_id`),
  CONSTRAINT `fk_role_permission_role` FOREIGN KEY (`role_id`) REFERENCES `operation_role` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_role_permission_permission` FOREIGN KEY (`permission_id`) REFERENCES `operation_permission` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色权限关联表';

-- 用户角色关联表（多对多）
CREATE TABLE IF NOT EXISTS `operation_user_role` (
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `role_id` INT NOT NULL COMMENT '角色 ID',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`user_id`, `role_id`),
  KEY `idx_role_id` (`role_id`),
  CONSTRAINT `fk_user_role_user` FOREIGN KEY (`user_id`) REFERENCES `operation_user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_user_role_role` FOREIGN KEY (`role_id`) REFERENCES `operation_role` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户角色关联表';

-- 8. operation_attendance - 考勤表
CREATE TABLE IF NOT EXISTS `operation_attendance` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` INT NOT NULL COMMENT '运营人员 ID',
  `attendance_date` DATE NOT NULL COMMENT '考勤日期',
  `clock_in_time` DATETIME DEFAULT NULL COMMENT '签到时间',
  `clock_out_time` DATETIME DEFAULT NULL COMMENT '签退时间',
  `work_hours` DECIMAL(5,2) DEFAULT NULL COMMENT '工作时长（小时）',
  `attendance_status` ENUM('normal', 'late', 'early_leave', 'absent') NOT NULL DEFAULT 'normal' COMMENT '考勤状态',
  `location` VARCHAR(255) DEFAULT NULL COMMENT '打卡地点',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_attendance_date` (`attendance_date`),
  KEY `idx_status` (`attendance_status`),
  UNIQUE KEY `uk_user_date` (`user_id`, `attendance_date`),
  CONSTRAINT `fk_attendance_user` FOREIGN KEY (`user_id`) REFERENCES `operation_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='考勤表';

-- 9. operation_salary - 薪资表
CREATE TABLE IF NOT EXISTS `operation_salary` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` INT NOT NULL COMMENT '运营人员 ID',
  `salary_month` CHAR(7) NOT NULL COMMENT '薪资月份（YYYY-MM）',
  `base_salary` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '基本工资',
  `performance_salary` DECIMAL(10,2) DEFAULT 0.00 COMMENT '绩效工资',
  `bonus` DECIMAL(10,2) DEFAULT 0.00 COMMENT '奖金',
  `deduction` DECIMAL(10,2) DEFAULT 0.00 COMMENT '扣款',
  `actual_salary` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '实发工资',
  `social_security` DECIMAL(10,2) DEFAULT 0.00 COMMENT '社保',
  `tax` DECIMAL(10,2) DEFAULT 0.00 COMMENT '个税',
  `payment_date` DATE DEFAULT NULL COMMENT '发放日期',
  `payment_status` ENUM('pending', 'paid') NOT NULL DEFAULT 'pending' COMMENT '发放状态',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_salary_month` (`salary_month`),
  KEY `idx_payment_status` (`payment_status`),
  UNIQUE KEY `uk_user_month` (`user_id`, `salary_month`),
  CONSTRAINT `fk_salary_user` FOREIGN KEY (`user_id`) REFERENCES `operation_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='薪资表';

-- 10. operation_performance - 绩效考核表
CREATE TABLE IF NOT EXISTS `operation_performance` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` INT NOT NULL COMMENT '运营人员 ID',
  `assessment_month` CHAR(7) NOT NULL COMMENT '考核月份（YYYY-MM）',
  `kpi_score` DECIMAL(5,2) DEFAULT 0.00 COMMENT 'KPI 得分',
  `work_attitude` DECIMAL(5,2) DEFAULT 0.00 COMMENT '工作态度得分',
  `work_quality` DECIMAL(5,2) DEFAULT 0.00 COMMENT '工作质量得分',
  `work_efficiency` DECIMAL(5,2) DEFAULT 0.00 COMMENT '工作效率得分',
  `team_cooperation` DECIMAL(5,2) DEFAULT 0.00 COMMENT '团队协作得分',
  `total_score` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '总分',
  `assessment_level` ENUM('S', 'A', 'B', 'C', 'D') NOT NULL DEFAULT 'C' COMMENT '考核等级',
  `assessor_id` INT DEFAULT NULL COMMENT '考核人 ID',
  `assessment_comment` TEXT COMMENT '考核评语',
  `improvement_plan` TEXT COMMENT '改进计划',
  `status` ENUM('draft', 'submitted', 'approved') NOT NULL DEFAULT 'draft' COMMENT '状态',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_assessment_month` (`assessment_month`),
  KEY `idx_assessment_level` (`assessment_level`),
  KEY `idx_status` (`status`),
  KEY `idx_assessor_id` (`assessor_id`),
  UNIQUE KEY `uk_user_month_perf` (`user_id`, `assessment_month`),
  CONSTRAINT `fk_performance_user` FOREIGN KEY (`user_id`) REFERENCES `operation_user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_performance_assessor` FOREIGN KEY (`assessor_id`) REFERENCES `operation_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='绩效考核表';

-- =====================================================
-- 三、平台设置（5 张表）
-- =====================================================

-- 11. platform_setting - 平台设置表
CREATE TABLE IF NOT EXISTS `platform_setting` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `setting_key` VARCHAR(100) NOT NULL COMMENT '设置键（唯一）',
  `setting_value` TEXT NOT NULL COMMENT '设置值',
  `setting_type` ENUM('string', 'number', 'boolean', 'json') NOT NULL DEFAULT 'string' COMMENT '设置类型',
  `setting_group` ENUM('basic', 'payment', 'notification', 'security', 'other') NOT NULL DEFAULT 'other' COMMENT '设置分组',
  `setting_name` VARCHAR(100) NOT NULL COMMENT '设置名称',
  `setting_description` VARCHAR(500) DEFAULT NULL COMMENT '设置描述',
  `is_public` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否公开 (0/1)',
  `created_by` INT DEFAULT NULL COMMENT '创建人',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_setting_key` (`setting_key`),
  KEY `idx_setting_group` (`setting_group`),
  KEY `idx_setting_type` (`setting_type`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_setting_created_by` FOREIGN KEY (`created_by`) REFERENCES `operation_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='平台设置表';

-- 12. pricing_rule - 定价规则表
CREATE TABLE IF NOT EXISTS `pricing_rule` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `rule_type` ENUM('service', 'product', 'appointment') NOT NULL COMMENT '规则类型',
  `applicable_scope` ENUM('all', 'category', 'merchant') NOT NULL DEFAULT 'all' COMMENT '适用范围',
  `pricing_method` ENUM('fixed', 'dynamic', 'tiered') NOT NULL DEFAULT 'fixed' COMMENT '定价方式',
  `base_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '基础价格',
  `min_price` DECIMAL(10,2) DEFAULT NULL COMMENT '最低价格',
  `max_price` DECIMAL(10,2) DEFAULT NULL COMMENT '最高价格',
  `price_unit` ENUM('time', 'item', 'hour') NOT NULL DEFAULT 'time' COMMENT '价格单位',
  `commission_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '平台佣金比例',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态',
  `effective_date` DATE NOT NULL COMMENT '生效日期',
  `expiry_date` DATE DEFAULT NULL COMMENT '失效日期',
  `created_by` INT DEFAULT NULL COMMENT '创建人',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_rule_type` (`rule_type`),
  KEY `idx_status` (`status`),
  KEY `idx_effective_date` (`effective_date`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_pricing_created_by` FOREIGN KEY (`created_by`) REFERENCES `operation_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='定价规则表';

-- 13. promotion_rule - 优惠规则表
CREATE TABLE IF NOT EXISTS `promotion_rule` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `promotion_type` ENUM('discount', 'coupon', 'cashback', 'group_buy') NOT NULL COMMENT '优惠类型',
  `discount_value` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '优惠金额/折扣',
  `discount_type` ENUM('percentage', 'fixed') NOT NULL DEFAULT 'fixed' COMMENT '优惠类型',
  `min_purchase_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '最低消费金额',
  `max_discount_amount` DECIMAL(10,2) DEFAULT NULL COMMENT '最大优惠金额',
  `applicable_scope` VARCHAR(255) DEFAULT NULL COMMENT '适用范围',
  `usage_limit` INT DEFAULT NULL COMMENT '使用次数限制',
  `per_user_limit` INT DEFAULT 1 COMMENT '每人限用次数',
  `start_time` DATETIME NOT NULL COMMENT '开始时间',
  `end_time` DATETIME NOT NULL COMMENT '结束时间',
  `status` ENUM('active', 'inactive', 'expired') NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_by` INT DEFAULT NULL COMMENT '创建人',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_promotion_type` (`promotion_type`),
  KEY `idx_status` (`status`),
  KEY `idx_start_time` (`start_time`),
  KEY `idx_end_time` (`end_time`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_promotion_created_by` FOREIGN KEY (`created_by`) REFERENCES `operation_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优惠规则表';

-- 14. appointment_rule - 预约规则表
CREATE TABLE IF NOT EXISTS `appointment_rule` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `rule_type` ENUM('time', 'cancel', 'confirm', 'penalty') NOT NULL COMMENT '规则类型',
  `min_advance_time` INT NOT NULL DEFAULT 60 COMMENT '最小提前时间（分钟）',
  `max_advance_time` INT NOT NULL DEFAULT 30 COMMENT '最大提前时间（天）',
  `cancel_deadline` INT DEFAULT 120 COMMENT '取消截止时间（分钟）',
  `cancel_penalty_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '取消违约金比例',
  `auto_confirm_timeout` INT DEFAULT 30 COMMENT '自动确认超时时间（分钟）',
  `auto_complete_timeout` INT DEFAULT 1440 COMMENT '自动完成超时时间（分钟）',
  `time_slot_duration` INT NOT NULL DEFAULT 60 COMMENT '时间段时长（分钟）',
  `max_appointments_per_slot` INT NOT NULL DEFAULT 1 COMMENT '单时段最大预约数',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_by` INT DEFAULT NULL COMMENT '创建人',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_rule_type` (`rule_type`),
  KEY `idx_status` (`status`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_appointment_rule_created_by` FOREIGN KEY (`created_by`) REFERENCES `operation_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='预约规则表';

-- 15. transaction_rule - 交易规则表
CREATE TABLE IF NOT EXISTS `transaction_rule` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `rule_type` ENUM('payment', 'refund', 'settlement') NOT NULL COMMENT '规则类型',
  `payment_methods` JSON DEFAULT NULL COMMENT '支付方式（JSON 数组）',
  `min_payment_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '最低支付金额',
  `max_payment_amount` DECIMAL(10,2) DEFAULT NULL COMMENT '最高支付金额',
  `refund_deadline` INT DEFAULT 7 COMMENT '退款截止时间（天）',
  `refund_fee_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '退款手续费比例',
  `settlement_cycle` INT NOT NULL DEFAULT 7 COMMENT '结算周期（天）',
  `settlement_min_amount` DECIMAL(10,2) DEFAULT 100.00 COMMENT '最低结算金额',
  `escrow_period` INT DEFAULT 7 COMMENT '担保期（天）',
  `auto_confirm_days` INT DEFAULT 7 COMMENT '自动确认收货天数',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态',
  `created_by` INT DEFAULT NULL COMMENT '创建人',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_rule_type` (`rule_type`),
  KEY `idx_status` (`status`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_transaction_rule_created_by` FOREIGN KEY (`created_by`) REFERENCES `operation_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='交易规则表';

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 迁移完成
-- =====================================================
