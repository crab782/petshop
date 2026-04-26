-- HIS 病历管理模块数据库表
-- 创建时间：2026-04-26

-- 病历明细表
CREATE TABLE IF NOT EXISTS `his_medical_record_detail` (
  `id` BIGINT(20) NOT NULL AUTO_INCREMENT COMMENT '病历明细 ID',
  `medical_record_id` BIGINT(20) NOT NULL COMMENT '病历 ID',
  `detail_type` VARCHAR(50) NOT NULL COMMENT '明细类型（examination-检查项目，treatment-治疗项目，medicine-药品，material-材料）',
  `item_id` BIGINT(20) DEFAULT NULL COMMENT '项目 ID（检查项目 ID/治疗项目 ID/药品 ID 等）',
  `item_name` VARCHAR(200) NOT NULL COMMENT '项目名称',
  `specification` VARCHAR(100) DEFAULT NULL COMMENT '项目规格',
  `unit` VARCHAR(20) DEFAULT NULL COMMENT '项目单位',
  `quantity` INT(11) DEFAULT 1 COMMENT '项目数量',
  `unit_price` DECIMAL(10,2) DEFAULT 0.00 COMMENT '项目单价',
  `total_price` DECIMAL(10,2) DEFAULT 0.00 COMMENT '项目总价',
  `execute_status` VARCHAR(50) DEFAULT 'pending' COMMENT '执行状态（pending-待执行，in_progress-执行中，completed-已完成，cancelled-已取消）',
  `execute_doctor_id` BIGINT(20) DEFAULT NULL COMMENT '执行医生 ID',
  `execute_doctor_name` VARCHAR(100) DEFAULT NULL COMMENT '执行医生姓名',
  `execute_time` DATETIME DEFAULT NULL COMMENT '执行时间',
  `description` TEXT DEFAULT NULL COMMENT '项目说明/备注',
  `execute_result` TEXT DEFAULT NULL COMMENT '执行结果说明',
  `sort_order` INT(11) DEFAULT 0 COMMENT '排序',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `created_by` BIGINT(20) DEFAULT NULL COMMENT '创建人 ID',
  `updated_by` BIGINT(20) DEFAULT NULL COMMENT '更新人 ID',
  PRIMARY KEY (`id`),
  KEY `idx_medical_record_id` (`medical_record_id`),
  KEY `idx_detail_type` (`detail_type`),
  KEY `idx_item_id` (`item_id`),
  KEY `idx_execute_status` (`execute_status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 病历明细表';

-- 为现有 HIS 相关表添加索引（优化查询性能）
ALTER TABLE `his_medical_record` 
  ADD INDEX IF NOT EXISTS `idx_merchant_id` (`merchant_id`),
  ADD INDEX IF NOT EXISTS `idx_pet_id` (`pet_id`),
  ADD INDEX IF NOT EXISTS `idx_owner_id` (`owner_id`),
  ADD INDEX IF NOT EXISTS `idx_doctor_id` (`doctor_id`),
  ADD INDEX IF NOT EXISTS `idx_status` (`status`),
  ADD INDEX IF NOT EXISTS `idx_record_number` (`record_number`),
  ADD INDEX IF NOT EXISTS `idx_created_at` (`created_at`);

ALTER TABLE `his_prescription`
  ADD INDEX IF NOT EXISTS `idx_medical_record_id` (`medical_record_id`),
  ADD INDEX IF NOT EXISTS `idx_pet_id` (`pet_id`),
  ADD INDEX IF NOT EXISTS `idx_doctor_id` (`doctor_id`),
  ADD INDEX IF NOT EXISTS `idx_review_status` (`review_status`),
  ADD INDEX IF NOT EXISTS `idx_prescription_status` (`prescription_status`);

ALTER TABLE `his_prescription_item`
  ADD INDEX IF NOT EXISTS `idx_prescription_id` (`prescription_id`),
  ADD INDEX IF NOT EXISTS `idx_item_type` (`item_type`);

ALTER TABLE `his_diagnosis_result`
  ADD INDEX IF NOT EXISTS `idx_medical_record_id` (`medical_record_id`),
  ADD INDEX IF NOT EXISTS `idx_doctor_id` (`doctor_id`),
  ADD INDEX IF NOT EXISTS `idx_diagnosis_type` (`diagnosis_type`);

ALTER TABLE `his_consultation_record`
  ADD INDEX IF NOT EXISTS `idx_medical_record_id` (`medical_record_id`),
  ADD INDEX IF NOT EXISTS `idx_doctor_id` (`doctor_id`),
  ADD INDEX IF NOT EXISTS `idx_status` (`status`);

ALTER TABLE `his_examination_application`
  ADD INDEX IF NOT EXISTS `idx_medical_record_id` (`medical_record_id`),
  ADD INDEX IF NOT EXISTS `idx_pet_id` (`pet_id`),
  ADD INDEX IF NOT EXISTS `idx_status` (`status`);

ALTER TABLE `his_examination_result`
  ADD INDEX IF NOT EXISTS `idx_application_id` (`application_id`),
  ADD INDEX IF NOT EXISTS `idx_medical_record_id` (`medical_record_id`);

ALTER TABLE `his_medical_record_attachment`
  ADD INDEX IF NOT EXISTS `idx_medical_record_id` (`medical_record_id`),
  ADD INDEX IF NOT EXISTS `idx_attachment_type` (`attachment_type`);

ALTER TABLE `his_medical_record_permission`
  ADD INDEX IF NOT EXISTS `idx_medical_record_id` (`medical_record_id`),
  ADD INDEX IF NOT EXISTS `idx_user_id` (`user_id`),
  ADD INDEX IF NOT EXISTS `idx_permission_type` (`permission_type`);
