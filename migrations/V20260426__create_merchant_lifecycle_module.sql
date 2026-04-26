-- =====================================================
-- 商户全生命周期管理系统数据库迁移脚本
-- 创建时间：2026-04-26
-- 说明：包含商户入驻、资质管理、KYC 认证、信用记录、分层管理、退出管理等模块
-- =====================================================

-- 使用数据库
USE cg;

-- =====================================================
-- 1. 修改现有 merchant 表，添加信用等级、分层等字段
-- =====================================================

-- 添加信用等级字段
ALTER TABLE `merchant` 
ADD COLUMN `credit_level` VARCHAR(10) DEFAULT 'B' COMMENT '信用等级：AAA/AA/A/B/C' 
AFTER `status`;

-- 添加信用评分字段
ALTER TABLE `merchant` 
ADD COLUMN `credit_score` INT DEFAULT 0 COMMENT '信用评分（0-100）' 
AFTER `credit_level`;

-- 添加商户分层 ID 字段
ALTER TABLE `merchant` 
ADD COLUMN `tier_id` INT COMMENT '商户分层 ID' 
AFTER `credit_score`;

-- 添加商户类型字段
ALTER TABLE `merchant` 
ADD COLUMN `merchant_type` VARCHAR(50) DEFAULT 'individual' COMMENT '商户类型：individual（个体）/ enterprise（企业）' 
AFTER `tier_id`;

-- 添加统一社会信用代码字段
ALTER TABLE `merchant` 
ADD COLUMN `unified_social_credit_code` VARCHAR(50) COMMENT '统一社会信用代码' 
AFTER `merchant_type`;

-- 添加注册资本字段
ALTER TABLE `merchant` 
ADD COLUMN `registered_capital` DECIMAL(15,2) COMMENT '注册资本（万元）' 
AFTER `unified_social_credit_code`;

-- 添加成立日期字段
ALTER TABLE `merchant` 
ADD COLUMN `establishment_date` DATE COMMENT '成立日期' 
AFTER `registered_capital`;

-- 添加经营范围字段
ALTER TABLE `merchant` 
ADD COLUMN `business_scope` TEXT COMMENT '经营范围' 
AFTER `establishment_date`;

-- 添加法人代表字段
ALTER TABLE `merchant` 
ADD COLUMN `legal_representative` VARCHAR(50) COMMENT '法人代表' 
AFTER `business_scope`;

-- 添加是否优选商家字段
ALTER TABLE `merchant` 
ADD COLUMN `is_featured` TINYINT DEFAULT 0 COMMENT '是否优选商家（0：否，1：是）' 
AFTER `legal_representative`;

-- 添加是否连锁品牌字段
ALTER TABLE `merchant` 
ADD COLUMN `is_chain_brand` TINYINT DEFAULT 0 COMMENT '是否连锁品牌（0：否，1：是）' 
AFTER `is_featured`;

-- 添加连锁门店数量字段
ALTER TABLE `merchant` 
ADD COLUMN `chain_store_count` INT DEFAULT 0 COMMENT '连锁门店数量' 
AFTER `is_chain_brand`;

-- 添加商家等级图标字段
ALTER TABLE `merchant` 
ADD COLUMN `tier_icon` VARCHAR(255) COMMENT '商户等级图标 URL' 
AFTER `chain_store_count`;

-- 添加商家等级名称字段
ALTER TABLE `merchant` 
ADD COLUMN `tier_name` VARCHAR(50) COMMENT '商户等级名称' 
AFTER `tier_icon`;

-- 添加最后审核时间字段
ALTER TABLE `merchant` 
ADD COLUMN `last_audit_time` DATETIME COMMENT '最后审核时间' 
AFTER `tier_name`;

-- 添加最后审核人字段
ALTER TABLE `merchant` 
ADD COLUMN `last_audit_by` INT COMMENT '最后审核人 ID' 
AFTER `last_audit_time`;

-- 添加拒绝原因字段
ALTER TABLE `merchant` 
ADD COLUMN `rejection_reason` TEXT COMMENT '审核拒绝原因' 
AFTER `last_audit_by`;

-- 添加关闭原因字段
ALTER TABLE `merchant` 
ADD COLUMN `closure_reason` TEXT COMMENT '关闭原因' 
AFTER `rejection_reason`;

-- 添加关闭时间字段
ALTER TABLE `merchant` 
ADD COLUMN `closure_time` DATETIME COMMENT '关闭时间' 
AFTER `closure_reason`;

-- 添加添加索引
ALTER TABLE `merchant` 
ADD INDEX `idx_credit_level` (`credit_level`),
ADD INDEX `idx_credit_score` (`credit_score`),
ADD INDEX `idx_tier_id` (`tier_id`),
ADD INDEX `idx_merchant_type` (`merchant_type`),
ADD INDEX `idx_is_featured` (`is_featured`);

-- =====================================================
-- 2. 商户入驻申请表 (merchant_application)
-- =====================================================
DROP TABLE IF EXISTS `merchant_application`;
CREATE TABLE `merchant_application` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '申请 ID',
  `applicant_id` INT NOT NULL COMMENT '申请人 ID（关联 user 表）',
  `merchant_name` VARCHAR(100) NOT NULL COMMENT '申请商家名称',
  `contact_person` VARCHAR(50) NOT NULL COMMENT '联系人姓名',
  `contact_phone` VARCHAR(20) NOT NULL COMMENT '联系电话',
  `contact_email` VARCHAR(100) NOT NULL COMMENT '联系邮箱',
  `merchant_type` VARCHAR(50) NOT NULL DEFAULT 'individual' COMMENT '商户类型：individual（个体）/ enterprise（企业）',
  `unified_social_credit_code` VARCHAR(50) COMMENT '统一社会信用代码',
  `business_license_url` VARCHAR(255) COMMENT '营业执照 URL',
  `legal_representative` VARCHAR(50) COMMENT '法人代表',
  `registered_capital` DECIMAL(15,2) COMMENT '注册资本（万元）',
  `establishment_date` DATE COMMENT '成立日期',
  `business_scope` TEXT COMMENT '经营范围',
  `address` VARCHAR(255) NOT NULL COMMENT '经营地址',
  `shop_name` VARCHAR(100) COMMENT '店铺名称',
  `shop_description` TEXT COMMENT '店铺简介',
  `main_services` VARCHAR(255) COMMENT '主营服务',
  `expected_opening_date` DATE COMMENT '预计开业日期',
  `application_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '申请状态：pending（待审核）/ approved（已通过）/ rejected（已拒绝）/ withdrawn（已撤回）',
  `audit_opinion` TEXT COMMENT '审核意见',
  `rejection_reason` TEXT COMMENT '拒绝原因',
  `submitted_at` DATETIME NOT NULL COMMENT '提交时间',
  `audited_at` DATETIME COMMENT '审核时间',
  `audited_by` INT COMMENT '审核人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_applicant_id` (`applicant_id`),
  INDEX `idx_application_status` (`application_status`),
  INDEX `idx_submitted_at` (`submitted_at`),
  INDEX `idx_contact_phone` (`contact_phone`),
  INDEX `idx_merchant_name` (`merchant_name`),
  FOREIGN KEY (`applicant_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户入驻申请表';

-- =====================================================
-- 3. 商户资质表 (merchant_qualification)
-- =====================================================
-- 注意：merchant-shop-management.sql 中已有此表，这里进行扩展
-- 如果已存在，先删除再重新创建（包含更多字段）
DROP TABLE IF EXISTS `merchant_qualification`;
CREATE TABLE `merchant_qualification` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '资质 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `template_id` INT COMMENT '资质模板 ID',
  `qualification_type` VARCHAR(50) NOT NULL COMMENT '资质类型：business_license（营业执照）/ food_license（食品经营许可证）/ animal_husbandry_license（畜牧兽医许可证）/ fire_safety（消防安全检查合格证）/ other（其他）',
  `qualification_name` VARCHAR(100) NOT NULL COMMENT '资质名称',
  `qualification_number` VARCHAR(100) COMMENT '资质编号',
  `issue_date` DATE COMMENT '发证日期',
  `expiry_date` DATE COMMENT '有效期至',
  `issuing_authority` VARCHAR(100) COMMENT '发证机关',
  `image_urls` TEXT COMMENT '资质图片 URL 列表（JSON 格式）',
  `attachment_urls` TEXT COMMENT '附件 URL 列表（JSON 格式）',
  `verification_status` VARCHAR(20) DEFAULT 'pending' COMMENT '核验状态：pending（待核验）/ verified（已核验）/ rejected（核验失败）/ expired（已过期）',
  `verification_remark` VARCHAR(255) COMMENT '核验备注',
  `verified_at` DATETIME COMMENT '核验时间',
  `verified_by` INT COMMENT '核验人 ID',
  `is_required` TINYINT DEFAULT 1 COMMENT '是否必填资质（0：否，1：是）',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `remark` VARCHAR(255) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_template_id` (`template_id`),
  INDEX `idx_qualification_type` (`qualification_type`),
  INDEX `idx_verification_status` (`verification_status`),
  INDEX `idx_expiry_date` (`expiry_date`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户资质表';

-- =====================================================
-- 4. 商户 KYC 认证表 (merchant_kyc)
-- =====================================================
DROP TABLE IF EXISTS `merchant_kyc`;
CREATE TABLE `merchant_kyc` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'KYC 记录 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `kyc_type` VARCHAR(50) NOT NULL COMMENT '认证类型：individual（个人认证）/ enterprise（企业认证）',
  `real_name` VARCHAR(50) NOT NULL COMMENT '真实姓名/企业名称',
  `id_card_type` VARCHAR(50) DEFAULT 'resident_id_card' COMMENT '证件类型：resident_id_card（居民身份证）/ passport（护照）/ business_license（营业执照）/ other（其他）',
  `id_card_number` VARCHAR(50) NOT NULL COMMENT '证件号码',
  `id_card_front_url` VARCHAR(255) NOT NULL COMMENT '证件正面 URL',
  `id_card_back_url` VARCHAR(255) COMMENT '证件反面 URL',
  `id_card_hand_url` VARCHAR(255) COMMENT '手持证件 URL',
  `face_recognition_url` VARCHAR(255) COMMENT '人脸识别照片 URL',
  `business_license_url` VARCHAR(255) COMMENT '营业执照 URL',
  `organization_code` VARCHAR(50) COMMENT '组织机构代码',
  `tax_registration_number` VARCHAR(50) COMMENT '税务登记号',
  `bank_account_name` VARCHAR(100) COMMENT '银行账户名称',
  `bank_account_number` VARCHAR(50) COMMENT '银行账号',
  `bank_name` VARCHAR(100) COMMENT '开户行名称',
  `bank_branch` VARCHAR(100) COMMENT '开户行支行',
  `contact_phone` VARCHAR(20) NOT NULL COMMENT '联系电话',
  `contact_email` VARCHAR(100) COMMENT '联系邮箱',
  `verification_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '认证状态：pending（待审核）/ verified（已认证）/ rejected（认证失败）',
  `verification_remark` VARCHAR(255) COMMENT '认证备注',
  `verified_at` DATETIME COMMENT '认证时间',
  `verified_by` INT COMMENT '认证人 ID',
  `rejected_reason` TEXT COMMENT '拒绝原因',
  `expires_at` DATETIME COMMENT '认证过期时间',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  UNIQUE KEY `uk_merchant_kyc` (`merchant_id`, `kyc_type`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_verification_status` (`verification_status`),
  INDEX `idx_id_card_number` (`id_card_number`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户 KYC 认证表';

-- =====================================================
-- 5. 商户信用记录表 (merchant_credit)
-- =====================================================
DROP TABLE IF EXISTS `merchant_credit`;
CREATE TABLE `merchant_credit` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '信用记录 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `credit_type` VARCHAR(50) NOT NULL COMMENT '信用类型：positive（正面记录）/ negative（负面记录）',
  `credit_event` VARCHAR(100) NOT NULL COMMENT '信用事件：on_time_completion（按时完成）/ quality_issue（质量问题）/ customer_complaint（客户投诉）/ false_propaganda（虚假宣传）/ breach_contract（违约行为）/ administrative_penalty（行政处罚）/ legal_dispute（法律纠纷）/ honor_award（荣誉奖项）',
  `credit_score_change` INT NOT NULL COMMENT '信用评分变化（正数加分，负数减分）',
  `event_title` VARCHAR(200) NOT NULL COMMENT '事件标题',
  `event_description` TEXT NOT NULL COMMENT '事件描述',
  `event_time` DATETIME NOT NULL COMMENT '事件发生时间',
  `evidence_urls` TEXT COMMENT '证据材料 URL 列表（JSON 格式）',
  `related_order_id` INT COMMENT '关联订单 ID',
  `related_appointment_id` INT COMMENT '关联预约 ID',
  `related_review_id` INT COMMENT '关联评价 ID',
  `recorded_by` INT COMMENT '记录人 ID',
  `record_source` VARCHAR(50) DEFAULT 'manual' COMMENT '记录来源：manual（手动录入）/ system_auto（系统自动）/ user_report（用户举报）/ platform_check（平台检查）',
  `status` VARCHAR(20) DEFAULT 'active' COMMENT '状态：active（有效）/ expired（已过期）/ cancelled（已撤销）',
  `expire_date` DATE COMMENT '过期日期',
  `cancel_reason` VARCHAR(255) COMMENT '撤销原因',
  `cancelled_at` DATETIME COMMENT '撤销时间',
  `cancelled_by` INT COMMENT '撤销人 ID',
  `remark` VARCHAR(255) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_credit_type` (`credit_type`),
  INDEX `idx_credit_event` (`credit_event`),
  INDEX `idx_event_time` (`event_time`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户信用记录表';

-- =====================================================
-- 6. 商户分层表 (merchant_tier)
-- =====================================================
DROP TABLE IF EXISTS `merchant_tier`;
CREATE TABLE `merchant_tier` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '分层 ID',
  `tier_code` VARCHAR(20) NOT NULL UNIQUE COMMENT '分层代码：bronze（青铜）/ silver（白银）/ gold（黄金）/ platinum（白金）/ diamond（钻石）',
  `tier_name` VARCHAR(50) NOT NULL COMMENT '分层名称',
  `tier_icon` VARCHAR(255) COMMENT '分层图标 URL',
  `tier_level` INT NOT NULL DEFAULT 1 COMMENT '分层级别（数字越大级别越高）',
  `description` VARCHAR(255) COMMENT '分层描述',
  `upgrade_condition` TEXT COMMENT '升级条件（JSON 格式）',
  `downgrade_condition` TEXT COMMENT '降级条件（JSON 格式）',
  `privileges` TEXT COMMENT '享有的特权（JSON 格式）',
  `commission_rate` DECIMAL(5,2) COMMENT '平台佣金率（%）',
  `min_credit_score` INT COMMENT '最低信用评分要求',
  `min_monthly_revenue` DECIMAL(12,2) COMMENT '最低月营收要求',
  `min_monthly_orders` INT COMMENT '最低月订单数要求',
  `min_rating` DECIMAL(3,2) COMMENT '最低评分要求',
  `valid_days` INT COMMENT '有效期天数',
  `auto_renew` TINYINT DEFAULT 1 COMMENT '是否自动续期（0：否，1：是）',
  `status` VARCHAR(20) DEFAULT 'active' COMMENT '状态：active（启用）/ inactive（停用）',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_tier_code` (`tier_code`),
  INDEX `idx_tier_level` (`tier_level`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户分层表';

-- =====================================================
-- 7. 商户退出表 (merchant_exit)
-- =====================================================
DROP TABLE IF EXISTS `merchant_exit`;
CREATE TABLE `merchant_exit` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '退出记录 ID',
  `merchant_id` INT NOT NULL UNIQUE COMMENT '商家 ID',
  `exit_type` VARCHAR(50) NOT NULL COMMENT '退出类型：voluntary（主动退出）/ forced（强制清退）',
  `exit_reason` VARCHAR(255) NOT NULL COMMENT '退出原因',
  `exit_reason_detail` TEXT COMMENT '退出原因详细说明',
  `application_time` DATETIME NOT NULL COMMENT '申请时间',
  `applicant_id` INT COMMENT '申请人 ID',
  `contact_phone` VARCHAR(20) NOT NULL COMMENT '联系电话',
  `contact_email` VARCHAR(100) COMMENT '联系邮箱',
  `settlement_status` VARCHAR(20) DEFAULT 'pending' COMMENT '结算状态：pending（待结算）/ processing（结算中）/ completed（已结算）/ failed（结算失败）',
  `settlement_amount` DECIMAL(12,2) COMMENT '结算金额',
  `settlement_remark` VARCHAR(255) COMMENT '结算备注',
  `settled_at` DATETIME COMMENT '结算完成时间',
  `settled_by` INT COMMENT '结算人 ID',
  `audit_status` VARCHAR(20) DEFAULT 'pending' COMMENT '审核状态：pending（待审核）/ approved（已通过）/ rejected（已拒绝）',
  `audit_opinion` TEXT COMMENT '审核意见',
  `audited_at` DATETIME COMMENT '审核时间',
  `audited_by` INT COMMENT '审核人 ID',
  `actual_exit_time` DATETIME COMMENT '实际退出时间',
  `blacklist_reason` VARCHAR(255) COMMENT '列入黑名单原因',
  `is_blacklisted` TINYINT DEFAULT 0 COMMENT '是否列入黑名单（0：否，1：是）',
  `blacklist_duration` INT COMMENT '黑名单期限（天）',
  `blacklist_start_date` DATE COMMENT '黑名单开始日期',
  `blacklist_end_date` DATE COMMENT '黑名单结束日期',
  `status` VARCHAR(20) NOT NULL DEFAULT 'processing' COMMENT '状态：processing（处理中）/ completed（已完成）/ rejected（已拒绝）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_exit_type` (`exit_type`),
  INDEX `idx_audit_status` (`audit_status`),
  INDEX `idx_settlement_status` (`settlement_status`),
  INDEX `idx_is_blacklisted` (`is_blacklisted`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户退出表';

-- =====================================================
-- 8. 资质模板表 (qualification_template)
-- =====================================================
DROP TABLE IF EXISTS `qualification_template`;
CREATE TABLE `qualification_template` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '模板 ID',
  `template_name` VARCHAR(100) NOT NULL COMMENT '模板名称',
  `merchant_type` VARCHAR(50) NOT NULL COMMENT '适用商户类型：individual（个体）/ enterprise（企业）/ all（通用）',
  `business_type` VARCHAR(50) COMMENT '适用业务类型：pet_grooming（宠物美容）/ pet_medical（宠物医疗）/ pet_food（宠物食品）/ pet_supplies（宠物用品）/ pet_training（宠物训练）/ all（通用）',
  `qualification_type` VARCHAR(50) NOT NULL COMMENT '资质类型',
  `qualification_name` VARCHAR(100) NOT NULL COMMENT '资质名称',
  `is_required` TINYINT NOT NULL DEFAULT 1 COMMENT '是否必填（0：否，1：是）',
  `requirement_description` TEXT COMMENT '要求说明',
  `material_requirements` TEXT COMMENT '材料要求（JSON 格式）',
  `validity_period` INT COMMENT '有效期（月）',
  `review_standard` TEXT COMMENT '审核标准',
  `sample_image_url` VARCHAR(255) COMMENT '示例图片 URL',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `status` VARCHAR(20) DEFAULT 'active' COMMENT '状态：active（启用）/ inactive（停用）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_merchant_type` (`merchant_type`),
  INDEX `idx_business_type` (`business_type`),
  INDEX `idx_qualification_type` (`qualification_type`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资质模板表';

-- =====================================================
-- 9. 信用评分规则表 (credit_score_rule)
-- =====================================================
DROP TABLE IF EXISTS `credit_score_rule`;
CREATE TABLE `credit_score_rule` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '规则 ID',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `rule_code` VARCHAR(50) NOT NULL UNIQUE COMMENT '规则代码',
  `rule_type` VARCHAR(50) NOT NULL COMMENT '规则类型：positive（加分规则）/ negative（减分规则）',
  `credit_event` VARCHAR(100) NOT NULL COMMENT '信用事件类型',
  `score_change` INT NOT NULL COMMENT '分数变化',
  `trigger_condition` TEXT COMMENT '触发条件（JSON 格式）',
  `validity_period` INT COMMENT '有效期（天）',
  `max_occurrences` INT COMMENT '最大触发次数',
  `applicable_merchant_types` VARCHAR(255) COMMENT '适用商户类型（JSON 格式）',
  `priority` INT DEFAULT 0 COMMENT '优先级（数字越大优先级越高）',
  `description` VARCHAR(255) COMMENT '规则描述',
  `status` VARCHAR(20) DEFAULT 'active' COMMENT '状态：active（启用）/ inactive（停用）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_rule_code` (`rule_code`),
  INDEX `idx_rule_type` (`rule_type`),
  INDEX `idx_credit_event` (`credit_event`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='信用评分规则表';

-- =====================================================
-- 10. 商户分层历史记录表 (merchant_tier_history)
-- =====================================================
DROP TABLE IF EXISTS `merchant_tier_history`;
CREATE TABLE `merchant_tier_history` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '历史记录 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `old_tier_id` INT COMMENT '原分层 ID',
  `new_tier_id` INT NOT NULL COMMENT '新分层 ID',
  `change_type` VARCHAR(50) NOT NULL COMMENT '变更类型：upgrade（升级）/ downgrade（降级）/ initial（初始）',
  `change_reason` VARCHAR(255) COMMENT '变更原因',
  `changed_by` INT COMMENT '操作人 ID（系统自动则为 NULL）',
  `changed_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '变更时间',
  `remark` VARCHAR(255) COMMENT '备注',
  
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_changed_at` (`changed_at`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户分层历史记录表';

-- =====================================================
-- 11. 商户资质审核历史表 (merchant_qualification_audit)
-- =====================================================
DROP TABLE IF EXISTS `merchant_qualification_audit`;
CREATE TABLE `merchant_qualification_audit` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '审核历史 ID',
  `qualification_id` INT NOT NULL COMMENT '资质 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `audit_result` VARCHAR(20) NOT NULL COMMENT '审核结果：approved（通过）/ rejected（拒绝）',
  `audit_opinion` TEXT COMMENT '审核意见',
  `rejection_reason` VARCHAR(255) COMMENT '拒绝原因',
  `auditor_id` INT NOT NULL COMMENT '审核人 ID',
  `auditor_name` VARCHAR(50) COMMENT '审核人姓名',
  `audit_time` DATETIME NOT NULL COMMENT '审核时间',
  `before_image_urls` TEXT COMMENT '审核前图片 URL',
  `after_image_urls` TEXT COMMENT '审核后图片 URL',
  `ip_address` VARCHAR(50) COMMENT '操作 IP 地址',
  `remark` VARCHAR(255) COMMENT '备注',
  
  INDEX `idx_qualification_id` (`qualification_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_audit_time` (`audit_time`),
  FOREIGN KEY (`qualification_id`) REFERENCES `merchant_qualification`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户资质审核历史表';

-- =====================================================
-- 12. 初始化数据
-- =====================================================

-- 12.1 初始化商户分层数据
INSERT INTO `merchant_tier` (`tier_code`, `tier_name`, `tier_level`, `description`, `commission_rate`, `min_credit_score`, `min_monthly_revenue`, `min_monthly_orders`, `min_rating`, `valid_days`, `auto_renew`, `status`, `sort_order`) VALUES
('bronze', '青铜商家', 1, '基础商家层级', 5.00, 60, 0, 0, 0, 365, 1, 'active', 1),
('silver', '白银商家', 2, '成长型商家', 4.50, 70, 5000, 20, 4.0, 365, 1, 'active', 2),
('gold', '黄金商家', 3, '优质商家', 4.00, 80, 15000, 50, 4.5, 365, 1, 'active', 3),
('platinum', '白金商家', 4, '精英商家', 3.50, 90, 30000, 100, 4.7, 365, 1, 'active', 4),
('diamond', '钻石商家', 5, '顶级商家', 3.00, 95, 50000, 200, 4.8, 365, 1, 'active', 5);

-- 12.2 初始化信用评分规则数据
INSERT INTO `credit_score_rule` (`rule_name`, `rule_code`, `rule_type`, `credit_event`, `score_change`, `trigger_condition`, `validity_period`, `description`, `status`) VALUES
('按时完成服务', 'on_time_completion', 'positive', 'on_time_completion', 2, '{"condition": "appointment_completed_on_time"}', 365, '按时完成预约服务，每次加 2 分', 'active'),
('获得好评', 'positive_review', 'positive', 'honor_award', 1, '{"condition": "review_rating >= 5"}', NULL, '获得用户 5 星好评，每次加 1 分', 'active'),
('优质服务奖', 'quality_service_award', 'positive', 'honor_award', 10, '{"condition": "monthly_rating >= 4.8 AND monthly_orders >= 50"}', 365, '月度评分 4.8 以上且订单数 50 以上，加 10 分', 'active'),
('客户投诉', 'customer_complaint', 'negative', 'customer_complaint', -5, '{"condition": "complaint_verified = true"}', 180, '经核实的客户投诉，每次扣 5 分', 'active'),
('服务质量问题', 'quality_issue', 'negative', 'quality_issue', -3, '{"condition": "quality_issue_confirmed = true"}', 180, '确认的服务质量问题，每次扣 3 分', 'active'),
('虚假宣传', 'false_propaganda', 'negative', 'false_propaganda', -10, '{"condition": "false_advertising_confirmed = true"}', 365, '确认的虚假宣传行为，每次扣 10 分', 'active'),
('违约行为', 'breach_contract', 'negative', 'breach_contract', -8, '{"condition": "breach_confirmed = true"}', 365, '确认的违约行为，每次扣 8 分', 'active'),
('行政处罚', 'administrative_penalty', 'negative', 'administrative_penalty', -20, '{"condition": "penalty_confirmed = true"}', 730, '受到行政处罚，每次扣 20 分', 'active'),
('法律纠纷', 'legal_dispute', 'negative', 'legal_dispute', -15, '{"condition": "lawsuit_confirmed = true"}', 730, '涉及法律纠纷，每次扣 15 分', 'active'),
('荣誉奖项', 'honor_award', 'positive', 'honor_award', 15, '{"condition": "award_level = platform"}', 365, '获得平台级荣誉奖项，每次加 15 分', 'active');

-- 12.3 初始化资质模板数据
INSERT INTO `qualification_template` (`template_name`, `merchant_type`, `business_type`, `qualification_type`, `qualification_name`, `is_required`, `requirement_description`, `material_requirements`, `validity_period`, `sort_order`, `status`) VALUES
('个体商户基础资质', 'individual', 'all', 'business_license', '营业执照', 1, '所有个体商户必须提供有效的营业执照', '{"materials": ["营业执照原件照片"], "requirements": ["在有效期内", "清晰可辨"]}', NULL, 1, 'active'),
('个体商户法人认证', 'individual', 'all', 'id_card', '法人身份证', 1, '商户法人的身份证正反面照片', '{"materials": ["身份证正面照片", "身份证反面照片", "手持身份证照片"], "requirements": ["在有效期内", "信息清晰"]}', NULL, 2, 'active'),
('企业商户基础资质', 'enterprise', 'all', 'business_license', '营业执照', 1, '所有企业商户必须提供有效的营业执照', '{"materials": ["营业执照副本照片"], "requirements": ["在有效期内", "加盖公章"]}', NULL, 1, 'active'),
('企业商户组织机构代码', 'enterprise', 'all', 'organization_code', '组织机构代码证', 0, '企业商户的组织机构代码证', '{"materials": ["组织机构代码证照片"], "requirements": ["在有效期内"]}', NULL, 2, 'active'),
('宠物医疗服务资质', 'enterprise', 'pet_medical', 'animal_husbandry_license', '动物诊疗许可证', 1, '从事宠物医疗服务必须持有动物诊疗许可证', '{"materials": ["动物诊疗许可证照片"], "requirements": ["在有效期内", "诊疗范围包含宠物医疗"]}', 36, 3, 'active'),
('宠物食品销售资质', 'enterprise', 'pet_food', 'food_license', '食品经营许可证', 1, '销售宠物食品必须持有食品经营许可证', '{"materials": ["食品经营许可证照片"], "requirements": ["在有效期内", "经营范围包含宠物食品"]}', 60, 3, 'active');

-- =====================================================
-- 13. 添加外键约束（如果之前没有添加）
-- =====================================================

-- 为 merchant_qualification 添加外键（如果不存在）
-- 注意：如果已存在外键，这些语句会失败，但不会影响其他操作
SET FOREIGN_KEY_CHECKS = 0;

-- 为 merchant 表的 tier_id 添加外键
ALTER TABLE `merchant` 
ADD CONSTRAINT `fk_merchant_tier` 
FOREIGN KEY (`tier_id`) REFERENCES `merchant_tier`(`id`) ON DELETE SET NULL;

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 迁移完成
-- =====================================================

SELECT '========================================' AS '';
SELECT '商户全生命周期管理系统迁移完成！' AS '状态';
SELECT '========================================' AS '';
SELECT '已创建的表:' AS '信息';
SELECT '1. merchant_application - 商户入驻申请表' AS '表名';
SELECT '2. merchant_qualification - 商户资质表' AS '表名';
SELECT '3. merchant_kyc - 商户 KYC 认证表' AS '表名';
SELECT '4. merchant_credit - 商户信用记录表' AS '表名';
SELECT '5. merchant_tier - 商户分层表' AS '表名';
SELECT '6. merchant_exit - 商户退出表' AS '表名';
SELECT '7. qualification_template - 资质模板表' AS '表名';
SELECT '8. credit_score_rule - 信用评分规则表' AS '表名';
SELECT '9. merchant_tier_history - 商户分层历史记录表' AS '表名';
SELECT '10. merchant_qualification_audit - 商户资质审核历史表' AS '表名';
SELECT '已修改的表:' AS '信息';
SELECT '- merchant - 添加了信用等级、分层等字段' AS '表名';
SELECT '========================================' AS '';
