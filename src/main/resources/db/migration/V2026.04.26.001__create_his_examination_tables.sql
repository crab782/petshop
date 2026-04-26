-- =====================================================
-- HIS 检查检验管理模块数据库迁移脚本
-- 创建日期：2026-04-26
-- 说明：创建检查检验管理相关的数据表
-- =====================================================

-- ----------------------------
-- 1. 检查检验项目表
-- ----------------------------
DROP TABLE IF EXISTS `his_examination_item`;
CREATE TABLE `his_examination_item` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `item_code` VARCHAR(50) NOT NULL COMMENT '项目编码',
  `item_name` VARCHAR(100) NOT NULL COMMENT '项目名称',
  `item_type` VARCHAR(50) NOT NULL COMMENT '项目类型：BLOOD_TEST(血常规), URINE_TEST(尿常规), X_RAY(X 光), ULTRASOUND(B 超), BIOCHEMISTRY(生化检查), IMMUNOLOGY(免疫学), MICROBIOLOGY(微生物学), OTHER(其他)',
  `category` VARCHAR(50) DEFAULT NULL COMMENT '项目分类',
  `reference_price` DECIMAL(10,2) NOT NULL DEFAULT '0.00' COMMENT '参考价格',
  `unit` VARCHAR(20) DEFAULT NULL COMMENT '计量单位',
  `reference_range` VARCHAR(255) DEFAULT NULL COMMENT '正常参考值范围描述',
  `specimen_type` VARCHAR(50) DEFAULT NULL COMMENT '标本类型：BLOOD(血液), URINE(尿液), STOOL(粪便), SECRETION(分泌物), OTHER(其他)',
  `examination_duration` INT DEFAULT NULL COMMENT '检查时长（分钟）',
  `require_fasting` TINYINT(1) DEFAULT 0 COMMENT '是否需要空腹：0-否，1-是',
  `description` TEXT COMMENT '项目说明/注意事项',
  `result_template` TEXT COMMENT '模板 JSON（定义检查结果的指标模板）',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `sort` INT DEFAULT 0 COMMENT '排序',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_item_code` (`item_code`),
  KEY `idx_item_type` (`item_type`),
  KEY `idx_category` (`category`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 检查检验项目表';

-- ----------------------------
-- 2. 检查检验申请单表
-- ----------------------------
DROP TABLE IF EXISTS `his_examination_application`;
CREATE TABLE `his_examination_application` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `application_no` VARCHAR(50) NOT NULL COMMENT '申请单号',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID（医院/诊所 ID）',
  `visit_id` BIGINT DEFAULT NULL COMMENT '就诊 ID',
  `pet_id` BIGINT NOT NULL COMMENT '患者 ID（宠物 ID）',
  `pet_name` VARCHAR(50) NOT NULL COMMENT '患者名称（宠物名称）',
  `pet_type` VARCHAR(50) DEFAULT NULL COMMENT '患者类型',
  `pet_age` INT DEFAULT NULL COMMENT '患者年龄',
  `pet_gender` VARCHAR(10) DEFAULT NULL COMMENT '患者性别：MALE(雄), FEMALE(雌)',
  `pet_weight` DECIMAL(5,2) DEFAULT NULL COMMENT '患者体重（kg）',
  `doctor_id` BIGINT DEFAULT NULL COMMENT '开单医生 ID',
  `doctor_name` VARCHAR(50) DEFAULT NULL COMMENT '开单医生名称',
  `department_id` BIGINT DEFAULT NULL COMMENT '开单科室 ID',
  `department_name` VARCHAR(50) DEFAULT NULL COMMENT '开单科室名称',
  `clinical_diagnosis` VARCHAR(255) DEFAULT NULL COMMENT '临床诊断',
  `clinical_symptoms` TEXT COMMENT '临床症状',
  `application_type` VARCHAR(20) DEFAULT 'ROUTINE' COMMENT '申请类型：ROUTINE(常规检查), EMERGENCY(急诊检查), RECHECK(复查)',
  `application_status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT '申请状态：PENDING(待检查), IN_PROGRESS(检查中), COMPLETED(已完成), CANCELLED(已取消)',
  `specimen_collection_time` TIMESTAMP NULL DEFAULT NULL COMMENT '标本采集时间',
  `specimen_receive_time` TIMESTAMP NULL DEFAULT NULL COMMENT '标本接收时间',
  `priority` VARCHAR(20) DEFAULT 'NORMAL' COMMENT '检查优先级：NORMAL(普通), URGENT(紧急), STAT(危急)',
  `examination_notes` VARCHAR(500) DEFAULT NULL COMMENT '检查备注/特殊说明',
  `total_amount` DECIMAL(10,2) DEFAULT '0.00' COMMENT '总金额',
  `payment_status` VARCHAR(20) DEFAULT 'UNPAID' COMMENT '支付状态：UNPAID(未支付), PAID(已支付)',
  `cancel_reason` VARCHAR(255) DEFAULT NULL COMMENT '取消原因',
  `cancel_time` TIMESTAMP NULL DEFAULT NULL COMMENT '取消时间',
  `complete_time` TIMESTAMP NULL DEFAULT NULL COMMENT '完成时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_application_no` (`application_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_visit_id` (`visit_id`),
  KEY `idx_pet_id` (`pet_id`),
  KEY `idx_application_status` (`application_status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 检查检验申请单表';

-- ----------------------------
-- 3. 检查检验申请单项目明细表
-- ----------------------------
DROP TABLE IF EXISTS `his_examination_application_item`;
CREATE TABLE `his_examination_application_item` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `application_id` BIGINT NOT NULL COMMENT '申请单 ID',
  `examination_item_id` BIGINT NOT NULL COMMENT '检查项目 ID',
  `item_code` VARCHAR(50) NOT NULL COMMENT '项目编码',
  `item_name` VARCHAR(100) NOT NULL COMMENT '项目名称',
  `item_type` VARCHAR(50) NOT NULL COMMENT '项目类型',
  `price` DECIMAL(10,2) NOT NULL DEFAULT '0.00' COMMENT '单价',
  `quantity` INT NOT NULL DEFAULT 1 COMMENT '数量',
  `subtotal` DECIMAL(10,2) NOT NULL DEFAULT '0.00' COMMENT '小计金额',
  `specimen_type` VARCHAR(50) DEFAULT NULL COMMENT '标本类型',
  `examination_requirement` VARCHAR(255) DEFAULT NULL COMMENT '检查要求/注意事项',
  `execution_status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT '执行状态：PENDING(待执行), IN_PROGRESS(执行中), COMPLETED(已完成), CANCELLED(已取消)',
  `execution_department_id` BIGINT DEFAULT NULL COMMENT '执行科室 ID',
  `execution_department_name` VARCHAR(50) DEFAULT NULL COMMENT '执行科室名称',
  `operator_id` BIGINT DEFAULT NULL COMMENT '执行人员 ID',
  `operator_name` VARCHAR(50) DEFAULT NULL COMMENT '执行人员名称',
  `execution_time` TIMESTAMP NULL DEFAULT NULL COMMENT '执行时间',
  `remarks` VARCHAR(255) DEFAULT NULL COMMENT '备注',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_application_id` (`application_id`),
  KEY `idx_examination_item_id` (`examination_item_id`),
  KEY `idx_execution_status` (`execution_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 检查检验申请单项目明细表';

-- ----------------------------
-- 4. 检查检验结果表
-- ----------------------------
DROP TABLE IF EXISTS `his_examination_result`;
CREATE TABLE `his_examination_result` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `application_id` BIGINT NOT NULL COMMENT '申请单 ID',
  `application_no` VARCHAR(50) NOT NULL COMMENT '申请单号',
  `examination_item_id` BIGINT NOT NULL COMMENT '检查项目 ID',
  `item_name` VARCHAR(100) NOT NULL COMMENT '项目名称',
  `item_type` VARCHAR(50) NOT NULL COMMENT '项目类型',
  `pet_id` BIGINT NOT NULL COMMENT '患者 ID（宠物 ID）',
  `pet_name` VARCHAR(50) NOT NULL COMMENT '患者名称',
  `examiner_id` BIGINT DEFAULT NULL COMMENT '检查医生/技师 ID',
  `examiner_name` VARCHAR(50) DEFAULT NULL COMMENT '检查医生/技师名称',
  `result_data` TEXT COMMENT '检查结果数据（JSON 格式）',
  `result_description` TEXT COMMENT '检查结果描述（文本描述，用于影像学检查等）',
  `result_conclusion` VARCHAR(500) DEFAULT NULL COMMENT '检查结论/诊断意见',
  `result_status` VARCHAR(20) DEFAULT 'NORMAL' COMMENT '检查结果状态：NORMAL(正常), ABNORMAL(异常), CRITICAL(危急)',
  `is_critical` TINYINT(1) DEFAULT 0 COMMENT '是否危急值：0-否，1-是',
  `critical_value_note` VARCHAR(255) DEFAULT NULL COMMENT '危急值说明',
  `reviewer_id` BIGINT DEFAULT NULL COMMENT '审核医生 ID',
  `reviewer_name` VARCHAR(50) DEFAULT NULL COMMENT '审核医生名称',
  `review_status` VARCHAR(20) DEFAULT 'PENDING' COMMENT '审核状态：PENDING(待审核), APPROVED(已审核), REJECTED(已驳回)',
  `review_time` TIMESTAMP NULL DEFAULT NULL COMMENT '审核时间',
  `review_opinion` VARCHAR(255) DEFAULT NULL COMMENT '审核意见',
  `specimen_collection_time` TIMESTAMP NULL DEFAULT NULL COMMENT '标本采集时间',
  `specimen_receive_time` TIMESTAMP NULL DEFAULT NULL COMMENT '标本接收时间',
  `result_record_time` TIMESTAMP NULL DEFAULT NULL COMMENT '检查结果记录时间',
  `remarks` VARCHAR(255) DEFAULT NULL COMMENT '备注',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_application_id` (`application_id`),
  KEY `idx_examination_item_id` (`examination_item_id`),
  KEY `idx_pet_id` (`pet_id`),
  KEY `idx_review_status` (`review_status`),
  KEY `idx_is_critical` (`is_critical`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 检查检验结果表';

-- ----------------------------
-- 5. 检查检验报告表
-- ----------------------------
DROP TABLE IF EXISTS `his_examination_report`;
CREATE TABLE `his_examination_report` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `report_no` VARCHAR(50) NOT NULL COMMENT '报告编号',
  `application_id` BIGINT NOT NULL COMMENT '申请单 ID',
  `application_no` VARCHAR(50) NOT NULL COMMENT '申请单号',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID（医院/诊所 ID）',
  `merchant_name` VARCHAR(100) DEFAULT NULL COMMENT '商家名称',
  `visit_id` BIGINT DEFAULT NULL COMMENT '就诊 ID',
  `pet_id` BIGINT NOT NULL COMMENT '患者 ID（宠物 ID）',
  `pet_name` VARCHAR(50) NOT NULL COMMENT '患者名称（宠物名称）',
  `pet_type` VARCHAR(50) DEFAULT NULL COMMENT '患者类型（物种）',
  `pet_breed` VARCHAR(50) DEFAULT NULL COMMENT '患者品种',
  `pet_age` INT DEFAULT NULL COMMENT '患者年龄',
  `pet_gender` VARCHAR(10) DEFAULT NULL COMMENT '患者性别：MALE(雄), FEMALE(雌)',
  `pet_weight` DECIMAL(5,2) DEFAULT NULL COMMENT '患者体重（kg）',
  `owner_name` VARCHAR(50) DEFAULT NULL COMMENT '主人姓名',
  `owner_phone` VARCHAR(20) DEFAULT NULL COMMENT '主人联系电话',
  `examination_item_id` BIGINT NOT NULL COMMENT '检查项目 ID',
  `item_name` VARCHAR(100) NOT NULL COMMENT '检查项目名称',
  `item_type` VARCHAR(50) NOT NULL COMMENT '检查项目类型',
  `clinical_diagnosis` VARCHAR(255) DEFAULT NULL COMMENT '临床诊断',
  `clinical_symptoms` TEXT COMMENT '临床症状',
  `specimen_type` VARCHAR(50) DEFAULT NULL COMMENT '标本类型',
  `specimen_collection_time` TIMESTAMP NULL DEFAULT NULL COMMENT '标本采集时间',
  `specimen_receive_time` TIMESTAMP NULL DEFAULT NULL COMMENT '标本接收时间',
  `examiner_id` BIGINT DEFAULT NULL COMMENT '检查医生/技师 ID',
  `examiner_name` VARCHAR(50) DEFAULT NULL COMMENT '检查医生/技师名称',
  `examination_time` TIMESTAMP NULL DEFAULT NULL COMMENT '检查时间',
  `examination_location` VARCHAR(100) DEFAULT NULL COMMENT '检查地点',
  `result_data` TEXT COMMENT '检查结果数据（JSON 格式）',
  `result_description` TEXT COMMENT '检查结果描述',
  `result_conclusion` VARCHAR(500) DEFAULT NULL COMMENT '检查结论/诊断意见',
  `suggestions` VARCHAR(500) DEFAULT NULL COMMENT '建议/医嘱',
  `result_status` VARCHAR(20) DEFAULT 'NORMAL' COMMENT '检查结果状态：NORMAL(正常), ABNORMAL(异常), CRITICAL(危急)',
  `report_doctor_id` BIGINT DEFAULT NULL COMMENT '报告医生 ID',
  `report_doctor_name` VARCHAR(50) DEFAULT NULL COMMENT '报告医生名称',
  `report_time` TIMESTAMP NULL DEFAULT NULL COMMENT '报告时间',
  `reviewer_id` BIGINT DEFAULT NULL COMMENT '审核医生 ID',
  `reviewer_name` VARCHAR(50) DEFAULT NULL COMMENT '审核医生名称',
  `review_time` TIMESTAMP NULL DEFAULT NULL COMMENT '审核时间',
  `report_status` VARCHAR(20) NOT NULL DEFAULT 'DRAFT' COMMENT '报告状态：DRAFT(草稿), PRELIMINARY(初步报告), FINAL(正式报告), CANCELLED(已取消)',
  `is_printed` TINYINT(1) DEFAULT 0 COMMENT '是否已打印：0-否，1-是',
  `print_time` TIMESTAMP NULL DEFAULT NULL COMMENT '打印时间',
  `is_sent` TINYINT(1) DEFAULT 0 COMMENT '是否已发送：0-否，1-是',
  `send_time` TIMESTAMP NULL DEFAULT NULL COMMENT '发送时间',
  `pdf_path` VARCHAR(255) DEFAULT NULL COMMENT 'PDF 报告路径',
  `remarks` VARCHAR(255) DEFAULT NULL COMMENT '备注',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_report_no` (`report_no`),
  KEY `idx_application_id` (`application_id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_pet_id` (`pet_id`),
  KEY `idx_report_status` (`report_status`),
  KEY `idx_report_time` (`report_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='HIS 检查检验报告表';

-- ----------------------------
-- 初始化数据 - 检查检验项目
-- ----------------------------
INSERT INTO `his_examination_item` (`item_code`, `item_name`, `item_type`, `category`, `reference_price`, `unit`, `reference_range`, `specimen_type`, `examination_duration`, `require_fasting`, `description`, `status`, `sort`) VALUES
('BT001', '血常规', 'BLOOD_TEST', '常规检查', 50.00, '次', '各项指标在正常范围内', 'BLOOD', 15, 0, '最常用的血液检查，用于评估整体健康状况', 1, 1),
('BT002', '白细胞计数（WBC）', 'BLOOD_TEST', '血常规', 10.00, '10^9/L', '4-10', 'BLOOD', 5, 0, '检测白细胞数量，评估免疫系统功能', 1, 2),
('BT003', '红细胞计数（RBC）', 'BLOOD_TEST', '血常规', 10.00, '10^12/L', '4.5-5.5', 'BLOOD', 5, 0, '检测红细胞数量，评估贫血等情况', 1, 3),
('BT004', '血红蛋白（HGB）', 'BLOOD_TEST', '血常规', 10.00, 'g/L', '120-160', 'BLOOD', 5, 0, '检测血液中血红蛋白含量', 1, 4),
('BT005', '血小板计数（PLT）', 'BLOOD_TEST', '血常规', 10.00, '10^9/L', '100-300', 'BLOOD', 5, 0, '检测血小板数量，评估凝血功能', 1, 5),
('UT001', '尿常规', 'URINE_TEST', '常规检查', 30.00, '次', '各项指标在正常范围内', 'URINE', 10, 0, '检测尿液成分，评估泌尿系统健康', 1, 1),
('UT002', '尿蛋白（PRO）', 'URINE_TEST', '尿常规', 10.00, 'g/L', '阴性', 'URINE', 5, 0, '检测尿液中蛋白质含量', 1, 2),
('UT003', '尿糖（GLU）', 'URINE_TEST', '尿常规', 10.00, 'mmol/L', '阴性', 'URINE', 5, 0, '检测尿液中葡萄糖含量', 1, 3),
('XR001', '胸部 X 光', 'X_RAY', '影像学检查', 150.00, '次', '心肺膈未见明显异常', 'OTHER', 20, 0, '检查胸部器官结构', 1, 1),
('XR002', '腹部 X 光', 'X_RAY', '影像学检查', 150.00, '次', '腹部未见明显异常', 'OTHER', 20, 0, '检查腹部器官结构', 1, 2),
('XR003', '骨骼 X 光', 'X_RAY', '影像学检查', 120.00, '部位', '骨骼结构正常', 'OTHER', 15, 0, '检查骨骼结构', 1, 3),
('US001', '腹部 B 超', 'ULTRASOUND', '影像学检查', 200.00, '次', '肝、胆、胰、脾、肾未见明显异常', 'OTHER', 30, 1, '检查腹部器官形态结构，需要空腹', 1, 1),
('US002', '心脏 B 超', 'ULTRASOUND', '影像学检查', 250.00, '次', '心脏结构及功能正常', 'OTHER', 40, 0, '检查心脏结构和功能', 1, 2),
('US003', '泌尿系 B 超', 'ULTRASOUND', '影像学检查', 180.00, '次', '双肾、输尿管、膀胱未见明显异常', 'OTHER', 25, 0, '检查泌尿系统器官', 1, 3),
('BC001', '肝功能检查', 'BIOCHEMISTRY', '生化检查', 120.00, '次', '各项肝功能指标正常', 'BLOOD', 30, 1, '评估肝脏功能状态，需要空腹', 1, 1),
('BC002', '肾功能检查', 'BIOCHEMISTRY', '生化检查', 100.00, '次', '各项肾功能指标正常', 'BLOOD', 30, 1, '评估肾脏功能状态，需要空腹', 1, 2),
('BC003', '血糖检查', 'BIOCHEMISTRY', '生化检查', 20.00, '次', '3.9-6.1 mmol/L', 'BLOOD', 10, 1, '检测血液葡萄糖浓度，需要空腹', 1, 3),
('BC004', '血脂检查', 'BIOCHEMISTRY', '生化检查', 80.00, '次', '各项血脂指标正常', 'BLOOD', 30, 1, '检测血液中脂质含量，需要空腹', 1, 4),
('IM001', '犬细小病毒检测', 'IMMUNOLOGY', '免疫学检查', 180.00, '次', '阴性', 'BLOOD', 60, 0, '检测犬细小病毒抗体', 1, 1),
('IM002', '犬瘟热病毒检测', 'IMMUNOLOGY', '免疫学检查', 180.00, '次', '阴性', 'BLOOD', 60, 0, '检测犬瘟热病毒抗体', 1, 2),
('IM003', '猫瘟病毒检测', 'IMMUNOLOGY', '免疫学检查', 180.00, '次', '阴性', 'BLOOD', 60, 0, '检测猫瘟病毒抗体', 1, 3),
('MI001', '细菌培养', 'MICROBIOLOGY', '微生物学检查', 150.00, '次', '无致病菌生长', 'OTHER', 720, 0, '细菌培养及鉴定，需 3-5 天', 1, 1),
('MI002', '药敏试验', 'MICROBIOLOGY', '微生物学检查', 120.00, '次', '根据药敏结果选择敏感药物', 'OTHER', 480, 0, '药物敏感性测试，需 2-3 天', 1, 2);
