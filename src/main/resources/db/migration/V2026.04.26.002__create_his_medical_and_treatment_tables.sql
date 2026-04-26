-- =====================================================
-- HIS 病历管理模块和诊疗管理模块数据库表结构
-- 创建日期：2026-04-26
-- =====================================================

-- ----------------------------
-- 1. 病历主表
-- ----------------------------
DROP TABLE IF EXISTS `his_medical_record`;
CREATE TABLE `his_medical_record` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '病历 ID',
  `record_number` VARCHAR(64) NOT NULL COMMENT '病历编号',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID（医院/诊所 ID）',
  `pet_id` BIGINT NOT NULL COMMENT '宠物 ID',
  `pet_name` VARCHAR(50) COMMENT '宠物名称',
  `pet_type` VARCHAR(50) COMMENT '宠物类型',
  `pet_breed` VARCHAR(50) COMMENT '宠物品种',
  `pet_age` INT COMMENT '宠物年龄（岁）',
  `pet_weight` DECIMAL(5,2) COMMENT '宠物体重（kg）',
  `pet_gender` VARCHAR(10) COMMENT '宠物性别（male/female）',
  `owner_id` BIGINT COMMENT '主人 ID',
  `owner_name` VARCHAR(50) COMMENT '主人姓名',
  `owner_phone` VARCHAR(20) COMMENT '主人联系电话',
  `doctor_id` BIGINT COMMENT '接诊医生 ID',
  `doctor_name` VARCHAR(50) COMMENT '接诊医生姓名',
  `department` VARCHAR(50) COMMENT '就诊部门',
  `chief_complaint` TEXT COMMENT '主诉',
  `present_illness` TEXT COMMENT '现病史',
  `past_history` TEXT COMMENT '既往史',
  `physical_examination` TEXT COMMENT '体格检查',
  `preliminary_diagnosis` TEXT COMMENT '初步诊断',
  `confirmed_diagnosis` TEXT COMMENT '确诊诊断',
  `diagnosis_code` VARCHAR(50) COMMENT '诊断编码（ICD-10）',
  `treatment_plan` TEXT COMMENT '治疗方案',
  `medical_advice` TEXT COMMENT '医嘱',
  `prescription_id` BIGINT COMMENT '处方 ID',
  `examination_ids` VARCHAR(500) COMMENT '检查项目 ID 列表（逗号分隔）',
  `total_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '总费用',
  `paid_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '已支付金额',
  `status` VARCHAR(20) DEFAULT 'in_progress' COMMENT '病历状态（draft-草稿，in_progress-进行中，completed-已完成，archived-已归档）',
  `record_type` VARCHAR(20) DEFAULT 'initial' COMMENT '病历类型（initial-初诊，return-复诊）',
  `urgency_level` VARCHAR(20) DEFAULT 'normal' COMMENT '紧急程度（normal-普通，urgent-紧急，critical-危重）',
  `is_archived` TINYINT(1) DEFAULT 0 COMMENT '是否归档',
  `archived_at` DATETIME COMMENT '归档时间',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `created_by` BIGINT COMMENT '创建人 ID',
  `updated_by` BIGINT COMMENT '更新人 ID',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_record_number` (`record_number`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_pet_id` (`pet_id`),
  KEY `idx_owner_id` (`owner_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 病历主表';

-- ----------------------------
-- 2. 病历明细表
-- ----------------------------
DROP TABLE IF EXISTS `his_medical_record_detail`;
CREATE TABLE `his_medical_record_detail` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '病历明细 ID',
  `medical_record_id` BIGINT NOT NULL COMMENT '病历 ID',
  `detail_type` VARCHAR(20) NOT NULL COMMENT '明细类型（examination-检查项目，treatment-治疗项目，medicine-药品，material-材料）',
  `item_id` BIGINT COMMENT '项目 ID（检查项目 ID/治疗项目 ID/药品 ID 等）',
  `item_name` VARCHAR(100) COMMENT '项目名称',
  `specification` VARCHAR(100) COMMENT '项目规格',
  `unit` VARCHAR(20) COMMENT '项目单位',
  `quantity` INT DEFAULT 1 COMMENT '项目数量',
  `unit_price` DECIMAL(10,2) COMMENT '项目单价',
  `total_price` DECIMAL(10,2) COMMENT '项目总价',
  `execute_status` VARCHAR(20) DEFAULT 'pending' COMMENT '执行状态（pending-待执行，in_progress-执行中，completed-已完成，cancelled-已取消）',
  `execute_doctor_id` BIGINT COMMENT '执行医生 ID',
  `execute_doctor_name` VARCHAR(50) COMMENT '执行医生姓名',
  `execute_time` DATETIME COMMENT '执行时间',
  `description` TEXT COMMENT '项目说明/备注',
  `execute_result` TEXT COMMENT '执行结果说明',
  `sort_order` INT DEFAULT 0 COMMENT '排序',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `created_by` BIGINT COMMENT '创建人 ID',
  `updated_by` BIGINT COMMENT '更新人 ID',
  PRIMARY KEY (`id`),
  KEY `idx_medical_record_id` (`medical_record_id`),
  KEY `idx_detail_type` (`detail_type`),
  KEY `idx_execute_status` (`execute_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 病历明细表';

-- ----------------------------
-- 3. 接诊记录表
-- ----------------------------
DROP TABLE IF EXISTS `his_consultation_record`;
CREATE TABLE `his_consultation_record` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '接诊记录 ID',
  `medical_record_id` BIGINT NOT NULL COMMENT '病历 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `pet_id` BIGINT NOT NULL COMMENT '宠物 ID',
  `doctor_id` BIGINT NOT NULL COMMENT '接诊医生 ID',
  `doctor_name` VARCHAR(50) COMMENT '接诊医生姓名',
  `consultation_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '接诊时间',
  `inquiry_content` TEXT COMMENT '问诊内容',
  `clinical_symptoms` TEXT COMMENT '临床症状',
  `preliminary_diagnosis` TEXT COMMENT '初步诊断',
  `diagnosis_code` VARCHAR(50) COMMENT '诊断编码（ICD-10）',
  `suggested_examinations` TEXT COMMENT '建议检查项目',
  `status` VARCHAR(20) DEFAULT 'pending' COMMENT '接诊状态（pending-待接诊，in_progress-接诊中，completed-已完成）',
  `remarks` TEXT COMMENT '备注',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `created_by` BIGINT COMMENT '创建人 ID',
  `updated_by` BIGINT COMMENT '更新人 ID',
  PRIMARY KEY (`id`),
  KEY `idx_medical_record_id` (`medical_record_id`),
  KEY `idx_doctor_id` (`doctor_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 接诊记录表';

-- ----------------------------
-- 4. 诊断结果表
-- ----------------------------
DROP TABLE IF EXISTS `his_diagnosis_result`;
CREATE TABLE `his_diagnosis_result` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '诊断结果 ID',
  `medical_record_id` BIGINT NOT NULL COMMENT '病历 ID',
  `consultation_record_id` BIGINT COMMENT '接诊记录 ID',
  `diagnosis_type` VARCHAR(20) DEFAULT 'initial' COMMENT '诊断类型（initial-初诊，confirmed-确诊，differential-鉴别诊断）',
  `diagnosis_name` VARCHAR(200) NOT NULL COMMENT '诊断名称',
  `diagnosis_code` VARCHAR(50) COMMENT '诊断编码（ICD-10）',
  `diagnosis_description` TEXT COMMENT '诊断描述',
  `diagnosis_basis` TEXT COMMENT '诊断依据',
  `differential_diagnosis` TEXT COMMENT '鉴别诊断',
  `severity_level` VARCHAR(20) DEFAULT 'moderate' COMMENT '病情等级（mild-轻度，moderate-中度，severe-重度，critical-危重）',
  `prognosis` VARCHAR(20) DEFAULT 'good' COMMENT '预后情况（good-良好，fair-一般，poor-较差，guarded-谨慎）',
  `doctor_id` BIGINT COMMENT '诊断医生 ID',
  `doctor_name` VARCHAR(50) COMMENT '诊断医生姓名',
  `diagnosis_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '诊断时间',
  `review_status` VARCHAR(20) DEFAULT 'pending' COMMENT '审核状态（pending-待审核，approved-已通过，rejected-已拒绝）',
  `reviewer_id` BIGINT COMMENT '审核人 ID',
  `review_time` DATETIME COMMENT '审核时间',
  `review_comment` TEXT COMMENT '审核意见',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `created_by` BIGINT COMMENT '创建人 ID',
  `updated_by` BIGINT COMMENT '更新人 ID',
  PRIMARY KEY (`id`),
  KEY `idx_medical_record_id` (`medical_record_id`),
  KEY `idx_consultation_record_id` (`consultation_record_id`),
  KEY `idx_review_status` (`review_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 诊断结果表';

-- ----------------------------
-- 5. 处方表
-- ----------------------------
DROP TABLE IF EXISTS `his_prescription`;
CREATE TABLE `his_prescription` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '处方 ID',
  `prescription_number` VARCHAR(64) NOT NULL COMMENT '处方编号',
  `medical_record_id` BIGINT NOT NULL COMMENT '病历 ID',
  `treatment_plan_id` BIGINT COMMENT '治疗方案 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `pet_id` BIGINT NOT NULL COMMENT '宠物 ID',
  `pet_name` VARCHAR(50) COMMENT '宠物名称',
  `pet_weight` DECIMAL(5,2) COMMENT '宠物体重（kg）',
  `prescription_type` VARCHAR(20) DEFAULT 'drug' COMMENT '处方类型（drug-药品处方，examination-检查处方，treatment-治疗处方）',
  `prescription_content` TEXT COMMENT '处方内容（JSON 格式，包含药品/项目详情）',
  `total_dosage` VARCHAR(100) COMMENT '总剂量',
  `dosage_frequency` VARCHAR(50) COMMENT '用药频次',
  `administration_route` VARCHAR(50) COMMENT '用药途径（oral-口服，injection-注射，external-外用，iv-静脉注射）',
  `treatment_duration` INT COMMENT '疗程（天）',
  `prescription_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '处方金额',
  `doctor_id` BIGINT COMMENT '开方医生 ID',
  `doctor_name` VARCHAR(50) COMMENT '开方医生姓名',
  `pharmacist_id` BIGINT COMMENT '审核药师 ID',
  `pharmacist_name` VARCHAR(50) COMMENT '审核药师姓名',
  `review_status` VARCHAR(20) DEFAULT 'pending' COMMENT '审核状态（pending-待审核，approved-已通过，rejected-已拒绝）',
  `review_time` DATETIME COMMENT '审核时间',
  `review_comment` TEXT COMMENT '审核意见',
  `dispensing_status` VARCHAR(20) DEFAULT 'pending' COMMENT '发药状态（pending-待发药，dispensed-已发药，cancelled-已取消）',
  `dispenser_id` BIGINT COMMENT '发药人 ID',
  `dispense_time` DATETIME COMMENT '发药时间',
  `prescription_status` VARCHAR(20) DEFAULT 'active' COMMENT '处方状态（active-有效，expired-过期，cancelled-作废）',
  `validity_period` INT DEFAULT 3 COMMENT '有效期（天）',
  `expire_time` DATETIME COMMENT '过期时间',
  `remarks` TEXT COMMENT '备注',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `created_by` BIGINT COMMENT '创建人 ID',
  `updated_by` BIGINT COMMENT '更新人 ID',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_prescription_number` (`prescription_number`),
  KEY `idx_medical_record_id` (`medical_record_id`),
  KEY `idx_treatment_plan_id` (`treatment_plan_id`),
  KEY `idx_review_status` (`review_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 处方表';

-- ----------------------------
-- 6. 处方明细表
-- ----------------------------
DROP TABLE IF EXISTS `his_prescription_item`;
CREATE TABLE `his_prescription_item` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '处方明细 ID',
  `prescription_id` BIGINT NOT NULL COMMENT '处方 ID',
  `item_type` VARCHAR(20) NOT NULL COMMENT '项目类型（drug-药品，service-服务，material-材料）',
  `item_id` BIGINT COMMENT '项目 ID（药品 ID/服务 ID 等）',
  `item_name` VARCHAR(100) NOT NULL COMMENT '项目名称',
  `specification` VARCHAR(100) COMMENT '项目规格',
  `quantity` INT DEFAULT 1 COMMENT '数量',
  `unit` VARCHAR(20) COMMENT '单位',
  `unit_price` DECIMAL(10,2) COMMENT '单价',
  `total_price` DECIMAL(10,2) COMMENT '总价',
  `dosage` VARCHAR(100) COMMENT '每次用量',
  `frequency` VARCHAR(50) COMMENT '使用频次',
  `duration` VARCHAR(100) COMMENT '使用时长',
  `instructions` TEXT COMMENT '使用说明',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_prescription_id` (`prescription_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 处方明细表';

-- ----------------------------
-- 7. 治疗方案表
-- ----------------------------
DROP TABLE IF EXISTS `his_treatment_plan`;
CREATE TABLE `his_treatment_plan` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '治疗方案 ID',
  `medical_record_id` BIGINT NOT NULL COMMENT '病历 ID',
  `diagnosis_result_id` BIGINT COMMENT '诊断结果 ID',
  `plan_name` VARCHAR(200) NOT NULL COMMENT '治疗方案名称',
  `plan_type` VARCHAR(20) DEFAULT 'drug' COMMENT '治疗方案类型（drug-药物治疗，surgery-手术治疗，physiotherapy-物理治疗，other-其他）',
  `plan_description` TEXT COMMENT '治疗方案描述',
  `treatment_goal` TEXT COMMENT '治疗目标',
  `treatment_cycle` INT COMMENT '治疗周期（天）',
  `treatment_frequency` VARCHAR(50) COMMENT '治疗频率',
  `medication_instructions` TEXT COMMENT '用药说明',
  `precautions` TEXT COMMENT '注意事项',
  `expected_effect` TEXT COMMENT '预期效果',
  `estimated_cost` DECIMAL(10,2) COMMENT '治疗费用预估',
  `doctor_id` BIGINT COMMENT '制定医生 ID',
  `doctor_name` VARCHAR(50) COMMENT '制定医生姓名',
  `plan_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '制定时间',
  `execution_status` VARCHAR(20) DEFAULT 'pending' COMMENT '执行状态（pending-待执行，in_progress-执行中，completed-已完成，cancelled-已取消）',
  `start_time` DATETIME COMMENT '开始时间',
  `end_time` DATETIME COMMENT '结束时间',
  `review_status` VARCHAR(20) DEFAULT 'pending' COMMENT '审核状态',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `created_by` BIGINT COMMENT '创建人 ID',
  `updated_by` BIGINT COMMENT '更新人 ID',
  PRIMARY KEY (`id`),
  KEY `idx_medical_record_id` (`medical_record_id`),
  KEY `idx_diagnosis_result_id` (`diagnosis_result_id`),
  KEY `idx_execution_status` (`execution_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 治疗方案表';

-- ----------------------------
-- 8. 治疗记录表
-- ----------------------------
DROP TABLE IF EXISTS `his_treatment_record`;
CREATE TABLE `his_treatment_record` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '治疗记录 ID',
  `treatment_plan_id` BIGINT NOT NULL COMMENT '治疗方案 ID',
  `medical_record_id` BIGINT NOT NULL COMMENT '病历 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `pet_id` BIGINT NOT NULL COMMENT '宠物 ID',
  `treatment_id` BIGINT COMMENT '治疗项目 ID',
  `treatment_name` VARCHAR(200) COMMENT '治疗项目名称',
  `treatment_type` VARCHAR(20) DEFAULT 'treatment' COMMENT '治疗类型（examination-检查，treatment-治疗，surgery-手术，physiotherapy-理疗，medication-用药，other-其他）',
  `treatment_description` TEXT COMMENT '治疗描述',
  `doctor_id` BIGINT COMMENT '执行医生 ID',
  `doctor_name` VARCHAR(50) COMMENT '执行医生姓名',
  `nurse_id` BIGINT COMMENT '执行护士 ID',
  `nurse_name` VARCHAR(50) COMMENT '执行护士姓名',
  `planned_execution_time` DATETIME COMMENT '计划执行时间',
  `actual_execution_time` DATETIME COMMENT '实际执行时间',
  `duration` INT COMMENT '治疗时长（分钟）',
  `process_record` TEXT COMMENT '治疗过程记录',
  `treatment_result` TEXT COMMENT '治疗结果',
  `adverse_reactions` TEXT COMMENT '不良反应',
  `handling_measures` TEXT COMMENT '处理措施',
  `execution_status` VARCHAR(20) DEFAULT 'pending' COMMENT '执行状态（pending-待执行，in_progress-执行中，completed-已完成，cancelled-已取消，exception-异常）',
  `is_charged` TINYINT(1) DEFAULT 0 COMMENT '是否收费',
  `fee_id` BIGINT COMMENT '费用 ID',
  `remarks` TEXT COMMENT '备注',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `created_by` BIGINT COMMENT '创建人 ID',
  `updated_by` BIGINT COMMENT '更新人 ID',
  PRIMARY KEY (`id`),
  KEY `idx_treatment_plan_id` (`treatment_plan_id`),
  KEY `idx_medical_record_id` (`medical_record_id`),
  KEY `idx_execution_status` (`execution_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 治疗记录表';

-- ----------------------------
-- 9. 费用明细表
-- ----------------------------
DROP TABLE IF EXISTS `his_treatment_fee`;
CREATE TABLE `his_treatment_fee` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '费用 ID',
  `medical_record_id` BIGINT NOT NULL COMMENT '病历 ID',
  `prescription_id` BIGINT COMMENT '处方 ID',
  `examination_id` BIGINT COMMENT '检查项目 ID',
  `treatment_id` BIGINT COMMENT '治疗项目 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `pet_id` BIGINT NOT NULL COMMENT '宠物 ID',
  `fee_type` VARCHAR(20) DEFAULT 'other' COMMENT '费用类型（registration-挂号费，examination-检查费，treatment-治疗费，medicine-药品费，surgery-手术费，material-材料费，other-其他）',
  `fee_item_name` VARCHAR(200) NOT NULL COMMENT '费用项目名称',
  `fee_item_id` BIGINT COMMENT '费用项目 ID',
  `quantity` INT DEFAULT 1 COMMENT '数量',
  `unit_price` DECIMAL(10,2) NOT NULL COMMENT '单价',
  `total_amount` DECIMAL(10,2) NOT NULL COMMENT '总金额',
  `discount_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '折扣金额',
  `actual_amount` DECIMAL(10,2) NOT NULL COMMENT '实际金额',
  `payment_status` VARCHAR(20) DEFAULT 'unpaid' COMMENT '支付状态（unpaid-未支付，paid-已支付，refunded-已退款）',
  `payment_time` DATETIME COMMENT '支付时间',
  `payment_method` VARCHAR(20) COMMENT '支付方式（cash-现金，wechat-微信，alipay-支付宝，card-银行卡，insurance-保险）',
  `doctor_id` BIGINT COMMENT '开单医生 ID',
  `doctor_name` VARCHAR(50) COMMENT '开单医生姓名',
  `executor_id` BIGINT COMMENT '执行人 ID',
  `executor_name` VARCHAR(50) COMMENT '执行人姓名',
  `execution_time` DATETIME COMMENT '执行时间',
  `remarks` TEXT COMMENT '备注',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `created_by` BIGINT COMMENT '创建人 ID',
  `updated_by` BIGINT COMMENT '更新人 ID',
  PRIMARY KEY (`id`),
  KEY `idx_medical_record_id` (`medical_record_id`),
  KEY `idx_prescription_id` (`prescription_id`),
  KEY `idx_fee_type` (`fee_type`),
  KEY `idx_payment_status` (`payment_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 费用明细表';

-- ----------------------------
-- 10. 病历附件表
-- ----------------------------
DROP TABLE IF EXISTS `his_medical_record_attachment`;
CREATE TABLE `his_medical_record_attachment` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '附件 ID',
  `medical_record_id` BIGINT NOT NULL COMMENT '病历 ID',
  `attachment_type` VARCHAR(20) NOT NULL COMMENT '附件类型（image-图片，document-文档，video-视频，other-其他）',
  `file_name` VARCHAR(255) NOT NULL COMMENT '文件名称',
  `file_path` VARCHAR(500) NOT NULL COMMENT '文件路径',
  `file_size` BIGINT COMMENT '文件大小（字节）',
  `mime_type` VARCHAR(100) COMMENT '文件类型',
  `description` TEXT COMMENT '附件描述',
  `uploaded_by` BIGINT COMMENT '上传人 ID',
  `uploaded_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_medical_record_id` (`medical_record_id`),
  KEY `idx_attachment_type` (`attachment_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 病历附件表';

-- ----------------------------
-- 11. 病历权限表
-- ----------------------------
DROP TABLE IF EXISTS `his_medical_record_permission`;
CREATE TABLE `his_medical_record_permission` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '权限 ID',
  `medical_record_id` BIGINT NOT NULL COMMENT '病历 ID',
  `user_id` BIGINT NOT NULL COMMENT '用户 ID',
  `user_type` VARCHAR(20) DEFAULT 'user' COMMENT '用户类型（user-用户，merchant-商家，doctor-医生）',
  `permission_type` VARCHAR(20) NOT NULL COMMENT '权限类型（read-读取，write-写入，delete-删除）',
  `granted_by` BIGINT COMMENT '授权人 ID',
  `granted_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '授权时间',
  `expire_at` DATETIME COMMENT '过期时间',
  `is_valid` TINYINT(1) DEFAULT 1 COMMENT '是否有效',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_medical_record_id` (`medical_record_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_permission_type` (`permission_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 病历权限表';
