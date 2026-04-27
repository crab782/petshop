-- =====================================================
-- 预测与决策系统数据库迁移脚本
-- 创建时间：2026-04-27
-- 说明：包含预测模型、预测结果、补货建议、医疗资源调度、活体供需等模块
-- =====================================================

USE cg;

-- =====================================================
-- 1. 预测模型表 (prediction_model)
-- =====================================================
DROP TABLE IF EXISTS `prediction_model`;
CREATE TABLE `prediction_model` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '模型 ID',
  `model_code` VARCHAR(50) NOT NULL COMMENT '模型编码',
  `model_name` VARCHAR(100) NOT NULL COMMENT '模型名称',
  `model_type` VARCHAR(50) NOT NULL COMMENT '模型类型：time_series（时间序列）/ regression（回归）/ classification（分类）/ clustering（聚类）/ neural_network（神经网络）',
  `business_domain` VARCHAR(50) NOT NULL COMMENT '业务域：sales（销售预测）/ inventory（库存预测）/ demand（需求预测）/ revenue（营收预测）/ user_behavior（用户行为）',
  `algorithm` VARCHAR(50) NOT NULL COMMENT '算法：ARIMA/Prophet/LSTM/XGBoost/RandomForest/SVM/LinearRegression/DeepLearning',
  `parameters` TEXT COMMENT '模型参数（JSON 格式）',
  `hyperparameters` TEXT COMMENT '超参数（JSON 格式）',
  `training_data_range` VARCHAR(100) COMMENT '训练数据范围：如 2024-01-01 to 2024-12-31',
  `feature_columns` TEXT COMMENT '特征列（JSON 格式）',
  `target_column` VARCHAR(100) COMMENT '目标列',
  `accuracy_score` DECIMAL(5,4) COMMENT '准确率评分（0-1）',
  `precision_score` DECIMAL(5,4) COMMENT '精确率评分（0-1）',
  `recall_score` DECIMAL(5,4) COMMENT '召回率评分（0-1）',
  `f1_score` DECIMAL(5,4) COMMENT 'F1 评分（0-1）',
  `rmse` DECIMAL(20,4) COMMENT '均方根误差',
  `mae` DECIMAL(20,4) COMMENT '平均绝对误差',
  `mape` DECIMAL(10,4) COMMENT '平均绝对百分比误差（%）',
  `r2_score` DECIMAL(5,4) COMMENT 'R² 决定系数（0-1）',
  `model_status` VARCHAR(20) DEFAULT 'draft' COMMENT '模型状态：draft（草稿）/ training（训练中）/ trained（已训练）/ deployed（已部署）/ offline（已下线）/ failed（训练失败）',
  `training_status` VARCHAR(20) COMMENT '训练状态：pending/running/completed/failed',
  `last_training_time` DATETIME COMMENT '最后训练时间',
  `last_training_duration` INT COMMENT '最后训练耗时（秒）',
  `training_samples` INT COMMENT '训练样本数',
  `validation_samples` INT COMMENT '验证样本数',
  `test_samples` INT COMMENT '测试样本数',
  `model_file_path` VARCHAR(255) COMMENT '模型文件路径',
  `model_size_mb` DECIMAL(10,2) COMMENT '模型文件大小（MB）',
  `model_version` VARCHAR(20) DEFAULT 'v1.0' COMMENT '模型版本',
  `prediction_frequency` VARCHAR(20) COMMENT '预测频率：hourly/daily/weekly/monthly',
  `prediction_horizon` INT COMMENT '预测时长（天）',
  `confidence_level` DECIMAL(5,2) DEFAULT 95.00 COMMENT '置信水平（%）',
  `description` TEXT COMMENT '模型描述',
  `use_cases` TEXT COMMENT '应用场景（JSON 格式）',
  `limitations` TEXT COMMENT '模型局限性说明',
  `created_by` INT COMMENT '创建人 ID',
  `deployed_by` INT COMMENT '部署人 ID',
  `deployed_at` DATETIME COMMENT '部署时间',
  `is_active` TINYINT DEFAULT 1 COMMENT '是否启用（0：否，1：是）',
  `is_default` TINYINT DEFAULT 0 COMMENT '是否默认模型（0：否，1：是）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  UNIQUE KEY `uk_model_code` (`model_code`),
  INDEX `idx_model_type` (`model_type`),
  INDEX `idx_business_domain` (`business_domain`),
  INDEX `idx_algorithm` (`algorithm`),
  INDEX `idx_model_status` (`model_status`),
  INDEX `idx_is_active` (`is_active`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='预测模型表';

-- =====================================================
-- 2. 预测结果表 (prediction_result)
-- =====================================================
DROP TABLE IF EXISTS `prediction_result`;
CREATE TABLE `prediction_result` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '预测结果 ID',
  `prediction_code` VARCHAR(50) NOT NULL COMMENT '预测编码',
  `model_id` INT NOT NULL COMMENT '模型 ID',
  `business_domain` VARCHAR(50) NOT NULL COMMENT '业务域',
  `prediction_type` VARCHAR(50) NOT NULL COMMENT '预测类型：point（单点预测）/ interval（区间预测）/ trend（趋势预测）/ probability（概率预测）',
  `prediction_target` VARCHAR(100) NOT NULL COMMENT '预测目标：如销售额、库存量、用户数等',
  `target_entity_type` VARCHAR(50) COMMENT '目标实体类型：product/service/merchant/user',
  `target_entity_id` INT COMMENT '目标实体 ID',
  `prediction_start_date` DATE NOT NULL COMMENT '预测开始日期',
  `prediction_end_date` DATE NOT NULL COMMENT '预测结束日期',
  `prediction_time` DATETIME NOT NULL COMMENT '预测时间点',
  `predicted_value` DECIMAL(20,4) COMMENT '预测值',
  `predicted_min` DECIMAL(20,4) COMMENT '预测下限',
  `predicted_max` DECIMAL(20,4) COMMENT '预测上限',
  `confidence_interval_lower` DECIMAL(20,4) COMMENT '置信区间下限',
  `confidence_interval_upper` DECIMAL(20,4) COMMENT '置信区间上限',
  `actual_value` DECIMAL(20,4) COMMENT '实际值',
  `prediction_accuracy` DECIMAL(5,2) COMMENT '预测准确度（%）',
  `prediction_error` DECIMAL(20,4) COMMENT '预测误差',
  `error_rate` DECIMAL(10,4) COMMENT '误差率（%）',
  `data_snapshot` TEXT COMMENT '预测时数据快照（JSON 格式）',
  `feature_values` TEXT COMMENT '特征值（JSON 格式）',
  `prediction_parameters` TEXT COMMENT '预测参数（JSON 格式）',
  `generated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '预测生成时间',
  `prediction_status` VARCHAR(20) DEFAULT 'pending' COMMENT '预测状态：pending（待验证）/ validated（已验证）/ invalid（无效）',
  `validation_status` VARCHAR(20) COMMENT '验证状态：pending/pass/fail',
  `validated_at` DATETIME COMMENT '验证时间',
  `validated_by` INT COMMENT '验证人 ID',
  `validation_remark` TEXT COMMENT '验证备注',
  `is_accurate` TINYINT COMMENT '是否准确（0：否，1：是）',
  `accuracy_threshold` DECIMAL(5,2) COMMENT '准确度阈值（%）',
  `remark` TEXT COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  INDEX `idx_model_id` (`model_id`),
  INDEX `idx_prediction_code` (`prediction_code`),
  INDEX `idx_business_domain` (`business_domain`),
  INDEX `idx_prediction_type` (`prediction_type`),
  INDEX `idx_target_entity` (`target_entity_type`, `target_entity_id`),
  INDEX `idx_prediction_date` (`prediction_start_date`, `prediction_end_date`),
  INDEX `idx_prediction_time` (`prediction_time`),
  INDEX `idx_prediction_status` (`prediction_status`),
  INDEX `idx_validation_status` (`validation_status`),
  INDEX `idx_generated_at` (`generated_at`),
  FOREIGN KEY (`model_id`) REFERENCES `prediction_model`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='预测结果表';

-- =====================================================
-- 3. 补货建议表 (inventory_replenishment)
-- =====================================================
DROP TABLE IF EXISTS `inventory_replenishment`;
CREATE TABLE `inventory_replenishment` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '补货建议 ID',
  `replenishment_code` VARCHAR(50) NOT NULL COMMENT '补货建议编码',
  `product_id` INT NOT NULL COMMENT '商品 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `warehouse_id` INT COMMENT '仓库 ID',
  `warehouse_name` VARCHAR(100) COMMENT '仓库名称',
  `sku_code` VARCHAR(100) COMMENT 'SKU 编码',
  `product_name` VARCHAR(200) COMMENT '商品名称',
  `category_name` VARCHAR(100) COMMENT '商品分类',
  `current_stock` INT NOT NULL DEFAULT 0 COMMENT '当前库存',
  `available_stock` INT DEFAULT 0 COMMENT '可用库存',
  `locked_stock` INT DEFAULT 0 COMMENT '锁定库存',
  `safety_stock` INT COMMENT '安全库存',
  `reorder_point` INT COMMENT '再订货点',
  `economic_order_quantity` INT COMMENT '经济订货量（EOQ）',
  `suggested_quantity` INT NOT NULL COMMENT '建议补货数量',
  `max_stock_capacity` INT COMMENT '最大库存容量',
  `replenishment_priority` INT DEFAULT 3 COMMENT '补货优先级：1-紧急，2-高，3-中，4-低',
  `priority_level` VARCHAR(20) DEFAULT 'MEDIUM' COMMENT '优先级等级：CRITICAL/HIGH/MEDIUM/LOW',
  `replenishment_reason` VARCHAR(255) COMMENT '补货原因',
  `reason_code` VARCHAR(50) COMMENT '原因代码：below_safety/stockout_risk/seasonal_demand/promotion_upcoming',
  `prediction_model_id` INT COMMENT '预测模型 ID',
  `predicted_demand` DECIMAL(20,4) COMMENT '预测需求量',
  `prediction_confidence` DECIMAL(5,2) COMMENT '预测置信度（%）',
  `supplier_id` INT COMMENT '供应商 ID',
  `supplier_name` VARCHAR(100) COMMENT '供应商名称',
  `supplier_contact` VARCHAR(50) COMMENT '供应商联系方式',
  `unit_cost` DECIMAL(10,2) COMMENT '单位成本',
  `total_cost` DECIMAL(15,2) COMMENT '总成本',
  `estimated_arrival_date` DATE COMMENT '预计到货日期',
  `lead_time_days` INT COMMENT '采购提前期（天）',
  `replenishment_status` VARCHAR(20) DEFAULT 'pending' COMMENT '补货状态：pending（待处理）/ approved（已批准）/ ordered（已下单）/ in_transit（运输中）/ received（已收货）/ cancelled（已取消）',
  `process_status` VARCHAR(20) DEFAULT 'pending' COMMENT '处理状态：pending（待处理）/ processing（处理中）/ completed（已完成）/ rejected（已拒绝）',
  `approved_by` INT COMMENT '审批人 ID',
  `approved_at` DATETIME COMMENT '审批时间',
  `approval_remark` TEXT COMMENT '审批意见',
  `rejected_reason` TEXT COMMENT '拒绝原因',
  `purchase_order_id` INT COMMENT '采购订单 ID',
  `purchase_order_code` VARCHAR(50) COMMENT '采购订单编号',
  `actual_quantity` INT COMMENT '实际补货数量',
  `actual_cost` DECIMAL(15,2) COMMENT '实际成本',
  `received_at` DATETIME COMMENT '收货时间',
  `received_by` INT COMMENT '收货人 ID',
  `quality_check_status` VARCHAR(20) COMMENT '质检状态：pending/pass/fail',
  `quality_check_remark` TEXT COMMENT '质检备注',
  `sales_velocity` DECIMAL(10,2) COMMENT '销售速度（件/天）',
  `days_of_stock` DECIMAL(10,2) COMMENT '库存可售天数',
  `stock_turnover_rate` DECIMAL(10,4) COMMENT '库存周转率',
  `last_replenishment_date` DATE COMMENT '上次补货日期',
  `last_replenishment_quantity` INT COMMENT '上次补货数量',
  `historical_demand` TEXT COMMENT '历史需求数据（JSON 格式）',
  `seasonal_factor` DECIMAL(5,2) COMMENT '季节性因子',
  `trend_factor` DECIMAL(5,2) COMMENT '趋势因子',
  `remark` TEXT COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  UNIQUE KEY `uk_replenishment_code` (`replenishment_code`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_warehouse_id` (`warehouse_id`),
  INDEX `idx_sku_code` (`sku_code`),
  INDEX `idx_replenishment_status` (`replenishment_status`),
  INDEX `idx_process_status` (`process_status`),
  INDEX `idx_priority` (`replenishment_priority`),
  INDEX `idx_supplier_id` (`supplier_id`),
  INDEX `idx_estimated_arrival` (`estimated_arrival_date`),
  INDEX `idx_created_at` (`created_at`),
  FOREIGN KEY (`product_id`) REFERENCES `product`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='补货建议表';

-- =====================================================
-- 4. 医疗资源调度表 (medical_resource_schedule)
-- =====================================================
DROP TABLE IF EXISTS `medical_resource_schedule`;
CREATE TABLE `medical_resource_schedule` (
  `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '调度 ID',
  `schedule_code` VARCHAR(50) NOT NULL COMMENT '调度编码',
  `resource_type` VARCHAR(50) NOT NULL COMMENT '资源类型：operating_room（手术室）/ examination_room（检查室）/ treatment_room（治疗室）/ inpatient_bed（住院床位）/ medical_equipment（医疗设备）/ doctor（医生资源）',
  `resource_name` VARCHAR(100) NOT NULL COMMENT '资源名称',
  `resource_code` VARCHAR(50) COMMENT '资源编码',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `shop_id` INT COMMENT '门店 ID',
  `shop_name` VARCHAR(100) COMMENT '门店名称',
  `resource_capacity` INT DEFAULT 1 COMMENT '资源容量',
  `used_capacity` INT DEFAULT 0 COMMENT '已用容量',
  `available_capacity` INT DEFAULT 1 COMMENT '可用容量',
  `schedule_date` DATE NOT NULL COMMENT '调度日期',
  `time_slot` VARCHAR(50) COMMENT '时段：morning（上午）/ afternoon（下午）/ evening（晚上）/ all_day（全天）',
  `start_time` TIME COMMENT '开始时间',
  `end_time` TIME COMMENT '结束时间',
  `duration_minutes` INT COMMENT '持续时长（分钟）',
  `appointment_id` INT COMMENT '预约 ID',
  `appointment_code` VARCHAR(50) COMMENT '预约编号',
  `user_id` INT COMMENT '用户 ID',
  `user_name` VARCHAR(50) COMMENT '用户姓名',
  `pet_id` INT COMMENT '宠物 ID',
  `pet_name` VARCHAR(50) COMMENT '宠物名称',
  `pet_type` VARCHAR(50) COMMENT '宠物类型',
  `service_id` INT COMMENT '服务 ID',
  `service_name` VARCHAR(100) COMMENT '服务名称',
  `service_category` VARCHAR(50) COMMENT '服务分类：surgery（手术）/ examination（检查）/ treatment（治疗）/ vaccination（疫苗）/ grooming（美容）',
  `schedule_status` VARCHAR(20) DEFAULT 'scheduled' COMMENT '调度状态：scheduled（已安排）/ confirmed（已确认）/ in_progress（进行中）/ completed（已完成）/ cancelled（已取消）/ no_show（爽约）',
  `schedule_reason` TEXT COMMENT '调度原因',
  `priority` INT DEFAULT 3 COMMENT '优先级：1-紧急，2-高，3-中，4-低',
  `urgency_level` VARCHAR(20) DEFAULT 'NORMAL' COMMENT '紧急程度：EMERGENCY（紧急）/ URGENT（急迫）/ NORMAL（普通）/ ELECTIVE（择期）',
  `doctor_id` INT COMMENT '医生 ID',
  `doctor_name` VARCHAR(50) COMMENT '医生姓名',
  `doctor_specialty` VARCHAR(100) COMMENT '医生专长',
  `assistant_id` INT COMMENT '助理 ID',
  `assistant_name` VARCHAR(50) COMMENT '助理姓名',
  `nurse_id` INT COMMENT '护士 ID',
  `nurse_name` VARCHAR(50) COMMENT '护士姓名',
  `preparation_time` INT COMMENT '准备时间（分钟）',
  `procedure_time` INT COMMENT '手术/治疗时间（分钟）',
  `recovery_time` INT COMMENT '恢复时间（分钟）',
  `cleanup_time` INT COMMENT '清理时间（分钟）',
  `total_time` INT COMMENT '总时长（分钟）',
  `equipment_needed` TEXT COMMENT '所需设备（JSON 格式）',
  `medications_needed` TEXT COMMENT '所需药品（JSON 格式）',
  `special_requirements` TEXT COMMENT '特殊要求',
  `estimated_cost` DECIMAL(10,2) COMMENT '预估费用',
  `actual_cost` DECIMAL(10,2) COMMENT '实际费用',
  `is_conflict` TINYINT DEFAULT 0 COMMENT '是否存在冲突（0：否，1：是）',
  `conflict_type` VARCHAR(50) COMMENT '冲突类型：time_overlap/resource_unavailable/staff_unavailable',
  `conflict_description` TEXT COMMENT '冲突描述',
  `resolution_strategy` VARCHAR(50) COMMENT '解决策略：reschedule/reassign/cancel',
  `resolution_remark` TEXT COMMENT '解决备注',
  `rescheduled_from` BIGINT COMMENT '原调度 ID（如果是重新安排）',
  `rescheduled_to` BIGINT COMMENT '新调度 ID（如果已重新安排）',
  `cancellation_reason` TEXT COMMENT '取消原因',
  `cancelled_at` DATETIME COMMENT '取消时间',
  `cancelled_by` INT COMMENT '取消人 ID',
  `completion_note` TEXT COMMENT '完成备注',
  `completed_at` DATETIME COMMENT '完成时间',
  `rating` DECIMAL(3,2) COMMENT '评分（1-5）',
  `feedback` TEXT COMMENT '反馈意见',
  `created_by` INT COMMENT '创建人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  UNIQUE KEY `uk_schedule_code` (`schedule_code`),
  INDEX `idx_resource_type` (`resource_type`),
  INDEX `idx_resource_code` (`resource_code`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_shop_id` (`shop_id`),
  INDEX `idx_schedule_date` (`schedule_date`),
  INDEX `idx_time_slot` (`time_slot`),
  INDEX `idx_schedule_status` (`schedule_status`),
  INDEX `idx_appointment_id` (`appointment_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_pet_id` (`pet_id`),
  INDEX `idx_service_id` (`service_id`),
  INDEX `idx_doctor_id` (`doctor_id`),
  INDEX `idx_priority` (`priority`),
  INDEX `idx_urgency` (`urgency_level`),
  INDEX `idx_is_conflict` (`is_conflict`),
  INDEX `idx_created_at` (`created_at`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='医疗资源调度表';

-- =====================================================
-- 5. 活体供需表 (pet_supply_demand)
-- =====================================================
DROP TABLE IF EXISTS `pet_supply_demand`;
CREATE TABLE `pet_supply_demand` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '供需 ID',
  `supply_demand_code` VARCHAR(50) NOT NULL COMMENT '供需编码',
  `pet_type` VARCHAR(50) NOT NULL COMMENT '宠物类型：dog（犬）/ cat（猫）/ bird（鸟）/ fish（鱼）/ rabbit（兔）/ hamster（仓鼠）/ other（其他）',
  `pet_breed` VARCHAR(100) COMMENT '宠物品种',
  `pet_age_range` VARCHAR(50) COMMENT '年龄范围：如 0-3个月、3-6个月、6-12个月、1-3岁、3岁以上',
  `pet_gender` VARCHAR(20) COMMENT '性别：male（公）/ female（母）/ any（不限）',
  `pet_color` VARCHAR(50) COMMENT '毛色',
  `pet_size` VARCHAR(20) COMMENT '体型：mini（迷你）/ small（小型）/ medium（中型）/ large（大型）/ giant（巨型）',
  `health_status` VARCHAR(50) COMMENT '健康状态：healthy（健康）/ vaccinated（已免疫）/ sterilized（已绝育）/ special_care（需特殊护理）',
  `vaccination_status` VARCHAR(50) COMMENT '疫苗状态：not_vaccinated（未免疫）/ partially_vaccinated（部分免疫）/ fully_vaccinated（完全免疫）',
  `source` VARCHAR(50) COMMENT '来源：breeder（繁殖者）/ shelter（收容所）/ individual（个人）/ import（进口）',
  `supply_type` VARCHAR(20) NOT NULL COMMENT '供需类型：supply（供应）/ demand（需求）',
  `merchant_id` INT COMMENT '商家 ID（供应方）',
  `merchant_name` VARCHAR(100) COMMENT '商家名称',
  `user_id` INT COMMENT '用户 ID（需求方）',
  `user_name` VARCHAR(50) COMMENT '用户姓名',
  `pet_id` INT COMMENT '宠物 ID（具体宠物）',
  `quantity` INT DEFAULT 1 COMMENT '数量',
  `unit_price` DECIMAL(10,2) COMMENT '单价',
  `price_range_min` DECIMAL(10,2) COMMENT '价格范围下限',
  `price_range_max` DECIMAL(10,2) COMMENT '价格范围上限',
  `total_value` DECIMAL(15,2) COMMENT '总价值',
  `region` VARCHAR(100) COMMENT '地区/区域',
  `province` VARCHAR(50) COMMENT '省份',
  `city` VARCHAR(50) COMMENT '城市',
  `district` VARCHAR(50) COMMENT '区县',
  `address` VARCHAR(255) COMMENT '详细地址',
  `transaction_status` VARCHAR(20) DEFAULT 'available' COMMENT '交易状态：available（可交易）/ reserved（已预订）/ in_transaction（交易中）/ completed（已完成）/ cancelled（已取消）/ expired（已过期）',
  `publish_time` DATETIME COMMENT '发布时间',
  `expiry_time` DATETIME COMMENT '截止时间',
  `view_count` INT DEFAULT 0 COMMENT '浏览次数',
  `inquiry_count` INT DEFAULT 0 COMMENT '咨询次数',
  `favorite_count` INT DEFAULT 0 COMMENT '收藏次数',
  `match_status` VARCHAR(20) DEFAULT 'unmatched' COMMENT '匹配状态：unmatched（未匹配）/ matched（已匹配）/ partially_matched（部分匹配）',
  `matched_demand_id` INT COMMENT '匹配的需求 ID',
  `matched_supply_id` INT COMMENT '匹配的供应 ID',
  `matched_at` DATETIME COMMENT '匹配时间',
  `matched_by` INT COMMENT '匹配人 ID',
  `match_score` DECIMAL(5,2) COMMENT '匹配度评分（0-100）',
  `match_remark` TEXT COMMENT '匹配备注',
  `contact_person` VARCHAR(50) COMMENT '联系人',
  `contact_phone` VARCHAR(20) COMMENT '联系电话',
  `contact_email` VARCHAR(100) COMMENT '联系邮箱',
  `contact_wechat` VARCHAR(50) COMMENT '微信号',
  `description` TEXT COMMENT '详细描述',
  `requirements` TEXT COMMENT '需求要求（JSON 格式）',
  `certification_required` TINYINT DEFAULT 0 COMMENT '是否需要证书（0：否，1：是）',
  `health_certificate` TINYINT DEFAULT 0 COMMENT '是否有健康证明（0：否，1：是）',
  `pedigree_certificate` TINYINT DEFAULT 0 COMMENT '是否有血统证书（0：否，1：是）',
  `vaccination_certificate` TINYINT DEFAULT 0 COMMENT '是否有疫苗证明（0：否，1：是）',
  `image_urls` TEXT COMMENT '图片 URL 列表（JSON 格式）',
  `video_urls` TEXT COMMENT '视频 URL 列表（JSON 格式）',
  `attachment_urls` TEXT COMMENT '附件 URL 列表（JSON 格式）',
  `tags` VARCHAR(255) COMMENT '标签（逗号分隔）',
  `priority` INT DEFAULT 3 COMMENT '优先级：1-高，2-中，3-低',
  `is_featured` TINYINT DEFAULT 0 COMMENT '是否推荐（0：否，1：是）',
  `is_verified` TINYINT DEFAULT 0 COMMENT '是否已验证（0：否，1：是）',
  `verified_at` DATETIME COMMENT '验证时间',
  `verified_by` INT COMMENT '验证人 ID',
  `admin_remark` TEXT COMMENT '管理员备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  UNIQUE KEY `uk_supply_demand_code` (`supply_demand_code`),
  INDEX `idx_pet_type` (`pet_type`),
  INDEX `idx_pet_breed` (`pet_breed`),
  INDEX `idx_supply_type` (`supply_type`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_pet_id` (`pet_id`),
  INDEX `idx_transaction_status` (`transaction_status`),
  INDEX `idx_match_status` (`match_status`),
  INDEX `idx_region` (`province`, `city`),
  INDEX `idx_publish_time` (`publish_time`),
  INDEX `idx_expiry_time` (`expiry_time`),
  INDEX `idx_price_range` (`price_range_min`, `price_range_max`),
  INDEX `idx_is_featured` (`is_featured`),
  INDEX `idx_created_at` (`created_at`),
  FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='活体供需表';

-- =====================================================
-- 6. 初始化示例数据
-- =====================================================

-- 6.1 初始化预测模型数据
INSERT INTO `prediction_model` (`model_code`, `model_name`, `model_type`, `business_domain`, `algorithm`, 
                                 `parameters`, `training_data_range`, `target_column`, `accuracy_score`, 
                                 `rmse`, `mae`, `model_status`, `training_status`, `training_samples`, 
                                 `prediction_frequency`, `prediction_horizon`, `description`, `is_active`, `is_default`) VALUES
('PM001', '商品销量预测模型', 'time_series', 'sales', 'Prophet', 
 '{"seasonality_mode": "multiplicative", "yearly_seasonality": true}', '2024-01-01 to 2024-12-31', 'sales_quantity', 0.92, 
 15.5, 12.3, 'deployed', 'completed', 365, 
 'daily', 30, '基于历史销量数据预测未来30天商品销量', 1, 1),
('PM002', '库存需求预测模型', 'regression', 'inventory', 'XGBoost', 
 '{"n_estimators": 100, "max_depth": 6, "learning_rate": 0.1}', '2024-01-01 to 2024-12-31', 'inventory_demand', 0.88, 
 20.3, 18.5, 'deployed', 'completed', 500, 
 'weekly', 14, '预测未来两周的库存需求量', 1, 1),
('PM003', '用户流失预测模型', 'classification', 'user_behavior', 'RandomForest', 
 '{"n_estimators": 200, "max_depth": 10}', '2024-01-01 to 2024-12-31', 'churn_probability', 0.85, 
 NULL, NULL, 'trained', 'completed', 1000, 
 'monthly', 3, '预测用户未来3个月的流失概率', 1, 0),
('PM004', '营收趋势预测模型', 'time_series', 'revenue', 'LSTM', 
 '{"layers": [64, 32], "epochs": 100, "batch_size": 32}', '2024-01-01 to 2024-12-31', 'daily_revenue', 0.90, 
 2500.5, 2100.3, 'training', 'running', 365, 
 'daily', 90, '基于深度学习预测未来90天营收趋势', 0, 0);

-- 6.2 初始化补货建议数据
INSERT INTO `inventory_replenishment` (`replenishment_code`, `product_id`, `merchant_id`, `product_name`, 
                                        `current_stock`, `safety_stock`, `reorder_point`, `suggested_quantity`, 
                                        `replenishment_priority`, `replenishment_reason`, `prediction_model_id`, 
                                        `predicted_demand`, `replenishment_status`, `process_status`) VALUES
('RP001', 1, 1, '皇家猫粮 2kg', 50, 100, 150, 200, 1, '库存低于安全库存，急需补货', 2, 180.5, 'pending', 'pending'),
('RP002', 2, 1, '宠物尿垫 100片', 120, 80, 100, 150, 2, '即将达到再订货点', 2, 130.2, 'pending', 'pending'),
('RP003', 3, 1, '宠物玩具球', 200, 50, 80, 100, 3, '常规补货', 2, 90.8, 'pending', 'pending');

-- 6.3 初始化医疗资源调度数据
INSERT INTO `medical_resource_schedule` (`schedule_code`, `resource_type`, `resource_name`, `merchant_id`, 
                                          `resource_capacity`, `schedule_date`, `time_slot`, `start_time`, `end_time`,
                                          `service_category`, `schedule_status`, `priority`, `urgency_level`) VALUES
('MRS001', 'operating_room', '1号手术室', 1, 1, '2026-04-28', 'morning', '09:00:00', '12:00:00', 
 'surgery', 'scheduled', 2, 'URGENT'),
('MRS002', 'examination_room', 'B超检查室', 1, 1, '2026-04-28', 'afternoon', '14:00:00', '16:00:00', 
 'examination', 'available', 3, 'NORMAL'),
('MRS003', 'inpatient_bed', '住院部A区', 1, 10, '2026-04-28', 'all_day', '00:00:00', '23:59:59', 
 'treatment', 'available', 3, 'NORMAL');

-- 6.4 初始化活体供需数据
INSERT INTO `pet_supply_demand` (`supply_demand_code`, `pet_type`, `pet_breed`, `pet_age_range`, 
                                  `supply_type`, `merchant_id`, `quantity`, `unit_price`, 
                                  `province`, `city`, `transaction_status`, `publish_time`, 
                                  `contact_person`, `contact_phone`, `description`) VALUES
('PSD001', 'dog', '金毛寻回犬', '3-6个月', 'supply', 1, 3, 3500.00, 
 '北京市', '北京市', 'available', NOW(), 
 '张经理', '13800138000', '纯种金毛，已免疫，健康活泼'),
('PSD002', 'cat', '英国短毛猫', '0-3个月', 'supply', 1, 2, 2500.00, 
 '北京市', '北京市', 'available', NOW(), 
 '张经理', '13800138000', '蓝猫，血统纯正，可提供血统证书'),
('PSD003', 'dog', '柯基犬', '6-12个月', 'demand', NULL, 1, NULL, 
 '上海市', '上海市', 'available', NOW(), 
 '李先生', '13900139000', '求购一只健康的柯基犬，预算3000-5000元');

-- =====================================================
-- 7. 创建视图（可选）
-- =====================================================

-- 7.1 创建补货建议汇总视图
CREATE OR REPLACE VIEW `v_replenishment_summary` AS
SELECT 
    merchant_id,
    COUNT(*) AS total_suggestions,
    SUM(CASE WHEN replenishment_status = 'pending' THEN 1 ELSE 0 END) AS pending_count,
    SUM(CASE WHEN replenishment_status = 'approved' THEN 1 ELSE 0 END) AS approved_count,
    SUM(CASE WHEN replenishment_status = 'ordered' THEN 1 ELSE 0 END) AS ordered_count,
    SUM(suggested_quantity * unit_cost) AS total_estimated_cost,
    AVG(prediction_confidence) AS avg_prediction_confidence
FROM `inventory_replenishment`
GROUP BY merchant_id;

-- 7.2 创建医疗资源利用率视图
CREATE OR REPLACE VIEW `v_resource_utilization` AS
SELECT 
    merchant_id,
    resource_type,
    schedule_date,
    COUNT(*) AS total_schedules,
    SUM(CASE WHEN schedule_status = 'completed' THEN 1 ELSE 0 END) AS completed_count,
    SUM(CASE WHEN schedule_status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_count,
    AVG(used_capacity) AS avg_used_capacity,
    AVG(resource_capacity) AS avg_total_capacity,
    ROUND(AVG(used_capacity / NULLIF(resource_capacity, 0)) * 100, 2) AS utilization_rate
FROM `medical_resource_schedule`
GROUP BY merchant_id, resource_type, schedule_date;

-- 7.3 创建活体供需匹配视图
CREATE OR REPLACE VIEW `v_pet_supply_demand_match` AS
SELECT 
    s.id AS supply_id,
    s.supply_demand_code AS supply_code,
    s.pet_type AS supply_pet_type,
    s.pet_breed AS supply_breed,
    s.quantity AS supply_quantity,
    s.unit_price AS supply_price,
    s.city AS supply_city,
    d.id AS demand_id,
    d.supply_demand_code AS demand_code,
    d.pet_type AS demand_pet_type,
    d.pet_breed AS demand_breed,
    d.quantity AS demand_quantity,
    d.price_range_min AS demand_price_min,
    d.price_range_max AS demand_price_max,
    d.city AS demand_city,
    CASE 
        WHEN s.pet_type = d.pet_type AND s.pet_breed = d.pet_breed THEN 100
        WHEN s.pet_type = d.pet_type THEN 70
        ELSE 30
    END AS match_score
FROM `pet_supply_demand` s
INNER JOIN `pet_supply_demand` d ON s.supply_type = 'supply' AND d.supply_type = 'demand'
WHERE s.transaction_status = 'available' AND d.transaction_status = 'available';

-- =====================================================
-- 迁移完成
-- =====================================================

SELECT '========================================' AS '';
SELECT '预测与决策系统迁移完成！' AS '状态';
SELECT '========================================' AS '';
SELECT '已创建的表:' AS '信息';
SELECT '1. prediction_model - 预测模型表' AS '表名';
SELECT '2. prediction_result - 预测结果表' AS '表名';
SELECT '3. inventory_replenishment - 补货建议表' AS '表名';
SELECT '4. medical_resource_schedule - 医疗资源调度表' AS '表名';
SELECT '5. pet_supply_demand - 活体供需表' AS '表名';
SELECT '========================================' AS '';
SELECT '已创建的视图:' AS '信息';
SELECT '1. v_replenishment_summary - 补货建议汇总视图' AS '视图名';
SELECT '2. v_resource_utilization - 医疗资源利用率视图' AS '视图名';
SELECT '3. v_pet_supply_demand_match - 活体供需匹配视图' AS '视图名';
SELECT '========================================' AS '';
