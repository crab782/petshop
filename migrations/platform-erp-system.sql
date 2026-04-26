-- ================================================================
-- 平台 ERP 系统数据库迁移脚本
-- Platform ERP System Database Migration Script
-- 
-- 版本：1.0.0
-- 创建日期：2026-04-26
-- 数据库：MySQL 8.x
-- 说明：包含店铺审核、商品管理、供应链、财务、库存等模块
-- ================================================================

-- 禁用外键检查
SET FOREIGN_KEY_CHECKS = 0;

-- 开启事务
START TRANSACTION;

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ================================================================
-- 第一部分：店铺审核与管理模块
-- Part 1: Shop Audit and Management Module
-- ================================================================

-- 1. 店铺审核表
DROP TABLE IF EXISTS `shop_audit`;
CREATE TABLE `shop_audit` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '审核 ID',
  `shop_id` BIGINT NOT NULL COMMENT '店铺 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `audit_type` ENUM('initial', 'annual', 'change', 'special') NOT NULL DEFAULT 'initial' COMMENT '审核类型：initial-入驻审核，annual-年审，change-变更审核，special-专项审核',
  `audit_status` ENUM('pending', 'in_progress', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '审核状态',
  `audit_reason` VARCHAR(500) DEFAULT NULL COMMENT '审核结果说明',
  `auditor_id` BIGINT DEFAULT NULL COMMENT '审核员 ID',
  `submitted_at` DATETIME DEFAULT NULL COMMENT '提交时间',
  `audited_at` DATETIME DEFAULT NULL COMMENT '审核完成时间',
  `valid_from` DATE DEFAULT NULL COMMENT '有效期开始',
  `valid_to` DATE DEFAULT NULL COMMENT '有效期结束',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_shop_id` (`shop_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_audit_status` (`audit_status`),
  INDEX `idx_audit_type` (`audit_type`),
  INDEX `idx_auditor_id` (`auditor_id`),
  INDEX `idx_submitted_at` (`submitted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺审核表';

-- 2. 店铺资质表
DROP TABLE IF EXISTS `shop_qualification`;
CREATE TABLE `shop_qualification` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '资质 ID',
  `shop_id` BIGINT NOT NULL COMMENT '店铺 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `qualification_type` ENUM('business_license', 'tax_registration', 'organization_code', 'industry_permit', 'brand_authorization', 'quality_certification') NOT NULL COMMENT '资质类型',
  `qualification_name` VARCHAR(200) NOT NULL COMMENT '资质名称',
  `qualification_number` VARCHAR(100) NOT NULL COMMENT '资质证书编号',
  `issue_authority` VARCHAR(200) DEFAULT NULL COMMENT '发证机关',
  `issue_date` DATE NOT NULL COMMENT '发证日期',
  `expiry_date` DATE NOT NULL COMMENT '到期日期',
  `attachment_url` VARCHAR(500) NOT NULL COMMENT '附件 URL',
  `verification_status` ENUM('pending', 'verified', 'rejected', 'expired') NOT NULL DEFAULT 'pending' COMMENT '验证状态',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_shop_id` (`shop_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_qualification_type` (`qualification_type`),
  INDEX `idx_verification_status` (`verification_status`),
  INDEX `idx_expiry_date` (`expiry_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺资质表';

-- 3. 店铺等级表
DROP TABLE IF EXISTS `shop_level`;
CREATE TABLE `shop_level` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '等级 ID',
  `shop_id` BIGINT NOT NULL COMMENT '店铺 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `level_code` VARCHAR(20) NOT NULL COMMENT '等级代码：A, AA, AAA, AAAA, AAAA+等',
  `level_name` VARCHAR(50) NOT NULL COMMENT '等级名称',
  `level_score` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '等级评分',
  `evaluation_criteria` JSON DEFAULT NULL COMMENT '评估标准 JSON',
  `benefits` JSON DEFAULT NULL COMMENT '等级权益 JSON',
  `valid_from` DATE NOT NULL COMMENT '有效期开始',
  `valid_to` DATE NOT NULL COMMENT '有效期结束',
  `evaluation_remark` VARCHAR(500) DEFAULT NULL COMMENT '评估说明',
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否当前等级',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_shop_id` (`shop_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_level_code` (`level_code`),
  INDEX `idx_is_active` (`is_active`),
  INDEX `idx_valid_period` (`valid_from`, `valid_to`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺等级表';

-- 4. 店铺违规表
DROP TABLE IF EXISTS `shop_violation`;
CREATE TABLE `shop_violation` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '违规 ID',
  `shop_id` BIGINT NOT NULL COMMENT '店铺 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `violation_type` ENUM('false_advertising', 'selling_fakes', 'price_fraud', 'service_complaint', 'quality_issue', 'logistics_complaint', 'tax_violation', 'other') NOT NULL COMMENT '违规类型',
  `violation_level` ENUM('minor', 'moderate', 'serious', 'critical') NOT NULL COMMENT '违规等级',
  `violation_description` TEXT NOT NULL COMMENT '违规描述',
  `evidence_urls` JSON DEFAULT NULL COMMENT '证据图片 URL 数组',
  `penalty_type` ENUM('warning', 'fine', 'product_removal', 'shop_restriction', 'shop_closure', 'account_termination') NOT NULL COMMENT '处罚类型',
  `penalty_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '罚款金额',
  `penalty_description` VARCHAR(500) DEFAULT NULL COMMENT '处罚说明',
  `reporter_id` BIGINT DEFAULT NULL COMMENT '举报人 ID',
  `handler_id` BIGINT DEFAULT NULL COMMENT '处理人 ID',
  `status` ENUM('pending', 'investigating', 'penalized', 'appealed', 'closed') NOT NULL DEFAULT 'pending' COMMENT '处理状态',
  `occurred_at` DATETIME DEFAULT NULL COMMENT '违规发生时间',
  `reported_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '举报时间',
  `handled_at` DATETIME DEFAULT NULL COMMENT '处理时间',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_shop_id` (`shop_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_violation_type` (`violation_type`),
  INDEX `idx_violation_level` (`violation_level`),
  INDEX `idx_status` (`status`),
  INDEX `idx_reporter_id` (`reporter_id`),
  INDEX `idx_handler_id` (`handler_id`),
  INDEX `idx_reported_at` (`reported_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺违规表';

-- 5. 店铺关闭表
DROP TABLE IF EXISTS `shop_closure`;
CREATE TABLE `shop_closure` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '关闭 ID',
  `shop_id` BIGINT NOT NULL COMMENT '店铺 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `closure_type` ENUM('voluntary', 'forced', 'temporary', 'permanent') NOT NULL COMMENT '关闭类型：voluntary-自愿关闭，forced-强制关闭，temporary-临时关闭，permanent-永久关闭',
  `closure_reason` ENUM('business_adjustment', 'violation_penalty', 'qualification_expired', 'legal_requirement', 'other') NOT NULL COMMENT '关闭原因',
  `reason_description` TEXT NOT NULL COMMENT '原因详细说明',
  `pending_orders` INT NOT NULL DEFAULT 0 COMMENT '未完成订单数',
  `pending_refunds` INT NOT NULL DEFAULT 0 COMMENT '未完成退款数',
  `deposit_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '保证金金额',
  `settlement_status` ENUM('pending', 'in_progress', 'completed', 'failed') NOT NULL DEFAULT 'pending' COMMENT '结算状态',
  `settlement_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '结算金额',
  `settlement_remark` VARCHAR(500) DEFAULT NULL COMMENT '结算说明',
  `applicant_id` BIGINT DEFAULT NULL COMMENT '申请人 ID',
  `approver_id` BIGINT DEFAULT NULL COMMENT '审批人 ID',
  `closed_at` DATETIME DEFAULT NULL COMMENT '关闭时间',
  `reopened_at` DATETIME DEFAULT NULL COMMENT '重新开放时间',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_shop_id` (`shop_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_closure_type` (`closure_type`),
  INDEX `idx_closure_reason` (`closure_reason`),
  INDEX `idx_settlement_status` (`settlement_status`),
  INDEX `idx_closed_at` (`closed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='店铺关闭表';

-- ================================================================
-- 第二部分：商品管理模块
-- Part 2: Product Management Module
-- ================================================================

-- 6. 商品审核表
DROP TABLE IF EXISTS `product_audit`;
CREATE TABLE `product_audit` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '审核 ID',
  `product_id` BIGINT NOT NULL COMMENT '商品 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `audit_type` ENUM('listing', 'modification', 'price_change', 'category_change') NOT NULL DEFAULT 'listing' COMMENT '审核类型',
  `audit_status` ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '审核状态',
  `audit_reason` VARCHAR(500) DEFAULT NULL COMMENT '审核结果说明',
  `auditor_id` BIGINT DEFAULT NULL COMMENT '审核员 ID',
  `submitted_at` DATETIME DEFAULT NULL COMMENT '提交时间',
  `audited_at` DATETIME DEFAULT NULL COMMENT '审核时间',
  `previous_data` JSON DEFAULT NULL COMMENT '变更前数据 JSON',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_audit_status` (`audit_status`),
  INDEX `idx_audit_type` (`audit_type`),
  INDEX `idx_auditor_id` (`auditor_id`),
  INDEX `idx_submitted_at` (`submitted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品审核表';

-- 7. 商品分类表
DROP TABLE IF EXISTS `product_category`;
CREATE TABLE `product_category` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '分类 ID',
  `parent_id` BIGINT NOT NULL DEFAULT 0 COMMENT '父分类 ID，0 为顶级分类',
  `category_name` VARCHAR(100) NOT NULL COMMENT '分类名称',
  `category_code` VARCHAR(50) NOT NULL COMMENT '分类代码',
  `category_icon` VARCHAR(255) DEFAULT NULL COMMENT '分类图标',
  `category_level` TINYINT NOT NULL DEFAULT 1 COMMENT '分类层级：1-一级，2-二级，3-三级',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序顺序',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '分类描述',
  `commission_rate` DECIMAL(5,4) NOT NULL DEFAULT 0.0500 COMMENT '平台佣金比例',
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否启用',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_parent_id` (`parent_id`),
  INDEX `idx_category_code` (`category_code`),
  INDEX `idx_category_level` (`category_level`),
  INDEX `idx_is_active` (`is_active`),
  INDEX `idx_sort_order` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品分类表';

-- 8. 商品质量表
DROP TABLE IF EXISTS `product_quality`;
CREATE TABLE `product_quality` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '质量记录 ID',
  `product_id` BIGINT NOT NULL COMMENT '商品 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `quality_check_type` ENUM('incoming', 'periodic', 'complaint', 'random') NOT NULL COMMENT '质检类型：incoming-入库检，periodic-定期检，complaint-投诉检，random-抽检',
  `quality_status` ENUM('qualified', 'unqualified', 'pending', 'conditional') NOT NULL COMMENT '质量状态',
  `check_items` JSON NOT NULL COMMENT '检查项目 JSON',
  `check_result` TEXT DEFAULT NULL COMMENT '检查结果',
  `defect_description` VARCHAR(500) DEFAULT NULL COMMENT '缺陷描述',
  `handle_method` ENUM('return', 'destroy', 'rework', 'discount_sale', 'normal_sale') DEFAULT NULL COMMENT '处理方式',
  `inspector_id` BIGINT NOT NULL COMMENT '质检员 ID',
  `check_location` VARCHAR(200) DEFAULT NULL COMMENT '质检地点',
  `check_date` DATETIME NOT NULL COMMENT '质检日期',
  `report_url` VARCHAR(500) DEFAULT NULL COMMENT '质检报告 URL',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_quality_status` (`quality_status`),
  INDEX `idx_check_type` (`quality_check_type`),
  INDEX `idx_inspector_id` (`inspector_id`),
  INDEX `idx_check_date` (`check_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品质量表';

-- 9. 商品价格监控表
DROP TABLE IF EXISTS `product_price_monitor`;
CREATE TABLE `product_price_monitor` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '监控 ID',
  `product_id` BIGINT NOT NULL COMMENT '商品 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `original_price` DECIMAL(10,2) NOT NULL COMMENT '原价',
  `current_price` DECIMAL(10,2) NOT NULL COMMENT '当前价',
  `min_price` DECIMAL(10,2) DEFAULT NULL COMMENT '历史最低价',
  `max_price` DECIMAL(10,2) DEFAULT NULL COMMENT '历史最高价',
  `avg_price` DECIMAL(10,2) DEFAULT NULL COMMENT '平均价格',
  `price_change_rate` DECIMAL(5,4) DEFAULT 0.0000 COMMENT '价格变化率',
  `price_alert_threshold` DECIMAL(5,4) DEFAULT 0.2000 COMMENT '价格预警阈值',
  `is_price_abnormal` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否价格异常',
  `abnormal_reason` VARCHAR(500) DEFAULT NULL COMMENT '异常原因',
  `monitor_status` ENUM('active', 'paused', 'stopped') NOT NULL DEFAULT 'active' COMMENT '监控状态',
  `last_check_at` DATETIME DEFAULT NULL COMMENT '最后检查时间',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_is_price_abnormal` (`is_price_abnormal`),
  INDEX `idx_monitor_status` (`monitor_status`),
  INDEX `idx_last_check_at` (`last_check_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品价格监控表';

-- ================================================================
-- 第三部分：供应链管理模块
-- Part 3: Supply Chain Management Module
-- ================================================================

-- 10. 供应商表
DROP TABLE IF EXISTS `supplier`;
CREATE TABLE `supplier` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '供应商 ID',
  `supplier_code` VARCHAR(50) NOT NULL COMMENT '供应商代码',
  `supplier_name` VARCHAR(200) NOT NULL COMMENT '供应商名称',
  `supplier_type` ENUM('manufacturer', 'distributor', 'wholesaler', 'agent', 'other') NOT NULL COMMENT '供应商类型',
  `contact_person` VARCHAR(50) NOT NULL COMMENT '联系人',
  `contact_phone` VARCHAR(20) NOT NULL COMMENT '联系电话',
  `contact_email` VARCHAR(100) DEFAULT NULL COMMENT '联系邮箱',
  `province` VARCHAR(50) DEFAULT NULL COMMENT '省份',
  `city` VARCHAR(50) DEFAULT NULL COMMENT '城市',
  `district` VARCHAR(50) DEFAULT NULL COMMENT '区县',
  `address` VARCHAR(255) DEFAULT NULL COMMENT '详细地址',
  `business_scope` VARCHAR(500) DEFAULT NULL COMMENT '经营范围',
  `credit_rating` ENUM('AAA', 'AA', 'A', 'B', 'C') DEFAULT NULL COMMENT '信用评级',
  `cooperation_status` ENUM('active', 'inactive', 'suspended', 'terminated') NOT NULL DEFAULT 'active' COMMENT '合作状态',
  `payment_terms` VARCHAR(100) DEFAULT NULL COMMENT '付款条件',
  `delivery_lead_time` INT DEFAULT 7 COMMENT '交货周期（天）',
  `minimum_order_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '最小订单金额',
  `rating_score` DECIMAL(3,2) DEFAULT 5.00 COMMENT '评分',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_supplier_code` (`supplier_code`),
  INDEX `idx_supplier_type` (`supplier_type`),
  INDEX `idx_cooperation_status` (`cooperation_status`),
  INDEX `idx_credit_rating` (`credit_rating`),
  INDEX `idx_province` (`province`),
  INDEX `idx_city` (`city`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='供应商表';

-- 11. 采购订单表
DROP TABLE IF EXISTS `purchase_order`;
CREATE TABLE `purchase_order` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '采购订单 ID',
  `order_no` VARCHAR(50) NOT NULL COMMENT '采购单号',
  `supplier_id` BIGINT NOT NULL COMMENT '供应商 ID',
  `warehouse_id` BIGINT NOT NULL COMMENT '仓库 ID',
  `purchaser_id` BIGINT NOT NULL COMMENT '采购员 ID',
  `order_type` ENUM('normal', 'urgent', 'return', 'exchange') NOT NULL DEFAULT 'normal' COMMENT '订单类型',
  `order_status` ENUM('draft', 'pending', 'approved', 'partial', 'completed', 'cancelled') NOT NULL DEFAULT 'draft' COMMENT '订单状态',
  `total_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '订单总金额',
  `discount_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '折扣金额',
  `tax_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '税额',
  `shipping_fee` DECIMAL(10,2) DEFAULT 0.00 COMMENT '运费',
  `actual_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '实际金额',
  `payment_status` ENUM('unpaid', 'partial', 'paid') NOT NULL DEFAULT 'unpaid' COMMENT '支付状态',
  `payment_method` ENUM('bank_transfer', 'online_payment', 'cash', 'credit') DEFAULT NULL COMMENT '支付方式',
  `payment_date` DATE DEFAULT NULL COMMENT '支付日期',
  `expected_delivery_date` DATE DEFAULT NULL COMMENT '预计交货日期',
  `actual_delivery_date` DATE DEFAULT NULL COMMENT '实际交货日期',
  `shipping_address` VARCHAR(255) DEFAULT NULL COMMENT '收货地址',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_order_no` (`order_no`),
  INDEX `idx_supplier_id` (`supplier_id`),
  INDEX `idx_warehouse_id` (`warehouse_id`),
  INDEX `idx_purchaser_id` (`purchaser_id`),
  INDEX `idx_order_status` (`order_status`),
  INDEX `idx_payment_status` (`payment_status`),
  INDEX `idx_expected_delivery_date` (`expected_delivery_date`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='采购订单表';

-- 12. 物流服务商表
DROP TABLE IF EXISTS `logistics_provider`;
CREATE TABLE `logistics_provider` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '物流商 ID',
  `provider_code` VARCHAR(50) NOT NULL COMMENT '物流商代码',
  `provider_name` VARCHAR(200) NOT NULL COMMENT '物流商名称',
  `provider_type` ENUM('express', 'logistics', 'freight', 'same_city', 'cold_chain') NOT NULL COMMENT '物流类型',
  `contact_person` VARCHAR(50) DEFAULT NULL COMMENT '联系人',
  `contact_phone` VARCHAR(20) NOT NULL COMMENT '联系电话',
  `service_areas` JSON DEFAULT NULL COMMENT '服务区域 JSON',
  `price_template` JSON DEFAULT NULL COMMENT '价格模板 JSON',
  `delivery_time` VARCHAR(100) DEFAULT NULL COMMENT '配送时效',
  `tracking_url` VARCHAR(255) DEFAULT NULL COMMENT '物流跟踪 URL',
  `api_endpoint` VARCHAR(255) DEFAULT NULL COMMENT 'API 接口地址',
  `api_key` VARCHAR(255) DEFAULT NULL COMMENT 'API 密钥',
  `cooperation_status` ENUM('active', 'inactive', 'suspended') NOT NULL DEFAULT 'active' COMMENT '合作状态',
  `rating_score` DECIMAL(3,2) DEFAULT 5.00 COMMENT '评分',
  `monthly_volume` INT DEFAULT 0 COMMENT '月发货量',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_provider_code` (`provider_code`),
  INDEX `idx_provider_type` (`provider_type`),
  INDEX `idx_cooperation_status` (`cooperation_status`),
  INDEX `idx_rating_score` (`rating_score`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='物流服务商表';

-- 13. 冷链监控表
DROP TABLE IF EXISTS `cold_chain_monitor`;
CREATE TABLE `cold_chain_monitor` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '监控 ID',
  `order_id` BIGINT NOT NULL COMMENT '订单 ID',
  `product_id` BIGINT NOT NULL COMMENT '商品 ID',
  `shipment_no` VARCHAR(100) NOT NULL COMMENT '运单号',
  `logistics_provider_id` BIGINT NOT NULL COMMENT '物流商 ID',
  `temperature_required_min` DECIMAL(5,2) NOT NULL COMMENT '要求温度下限',
  `temperature_required_max` DECIMAL(5,2) NOT NULL COMMENT '要求温度上限',
  `humidity_required_min` DECIMAL(5,2) DEFAULT NULL COMMENT '要求湿度下限',
  `humidity_required_max` DECIMAL(5,2) DEFAULT NULL COMMENT '要求湿度上限',
  `temperature_records` JSON DEFAULT NULL COMMENT '温度记录 JSON 数组',
  `humidity_records` JSON DEFAULT NULL COMMENT '湿度记录 JSON 数组',
  `is_temperature_abnormal` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否温度异常',
  `abnormal_times` JSON DEFAULT NULL COMMENT '异常时间段 JSON',
  `monitor_status` ENUM('active', 'completed', 'abnormal', 'failed') NOT NULL DEFAULT 'active' COMMENT '监控状态',
  `start_time` DATETIME NOT NULL COMMENT '开始时间',
  `end_time` DATETIME DEFAULT NULL COMMENT '结束时间',
  `report_url` VARCHAR(500) DEFAULT NULL COMMENT '监控报告 URL',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_shipment_no` (`shipment_no`),
  INDEX `idx_logistics_provider_id` (`logistics_provider_id`),
  INDEX `idx_monitor_status` (`monitor_status`),
  INDEX `idx_start_time` (`start_time`),
  INDEX `idx_end_time` (`end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='冷链监控表';

-- ================================================================
-- 第四部分：财务管理模块
-- Part 4: Financial Management Module
-- ================================================================

-- 14. 平台营收表
DROP TABLE IF EXISTS `platform_revenue`;
CREATE TABLE `platform_revenue` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '营收 ID',
  `revenue_date` DATE NOT NULL COMMENT '营收日期',
  `revenue_type` ENUM('commission', 'service_fee', 'advertising', 'membership', 'penalty', 'other') NOT NULL COMMENT '营收类型',
  `merchant_id` BIGINT DEFAULT NULL COMMENT '商家 ID',
  `order_count` INT NOT NULL DEFAULT 0 COMMENT '订单数量',
  `gross_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '毛收入',
  `refund_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '退款金额',
  `net_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '净收入',
  `tax_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '税额',
  `payment_method` ENUM('online', 'bank_transfer', 'cash') DEFAULT NULL COMMENT '支付方式',
  `settlement_status` ENUM('pending', 'in_progress', 'completed', 'failed') NOT NULL DEFAULT 'pending' COMMENT '结算状态',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_revenue_date` (`revenue_date`),
  INDEX `idx_revenue_type` (`revenue_type`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_settlement_status` (`settlement_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='平台营收表';

-- 15. 佣金结算表
DROP TABLE IF EXISTS `commission_settlement`;
CREATE TABLE `commission_settlement` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '结算 ID',
  `settlement_no` VARCHAR(50) NOT NULL COMMENT '结算单号',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `settlement_period_start` DATE NOT NULL COMMENT '结算周期开始',
  `settlement_period_end` DATE NOT NULL COMMENT '结算周期结束',
  `order_count` INT NOT NULL DEFAULT 0 COMMENT '订单数量',
  `gross_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '订单总额',
  `refund_amount` DECIMAL(12,2) DEFAULT 0.00 COMMENT '退款金额',
  `commission_rate` DECIMAL(5,4) NOT NULL DEFAULT 0.0500 COMMENT '佣金比例',
  `commission_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '佣金金额',
  `penalty_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '扣罚金额',
  `adjustment_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '调整金额',
  `actual_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT '实际结算金额',
  `settlement_status` ENUM('pending', 'processing', 'completed', 'failed', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '结算状态',
  `payment_date` DATE DEFAULT NULL COMMENT '打款日期',
  `payment_proof` VARCHAR(500) DEFAULT NULL COMMENT '打款凭证',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_settlement_no` (`settlement_no`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_settlement_period` (`settlement_period_start`, `settlement_period_end`),
  INDEX `idx_settlement_status` (`settlement_status`),
  INDEX `idx_payment_date` (`payment_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='佣金结算表';

-- 16. 保证金管理表
DROP TABLE IF EXISTS `deposit_management`;
CREATE TABLE `deposit_management` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '保证金 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `deposit_type` ENUM('opening', 'category', 'activity', 'violation') NOT NULL COMMENT '保证金类型',
  `deposit_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '应缴金额',
  `paid_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '已缴金额',
  `frozen_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '冻结金额',
  `deducted_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '已扣金额',
  `refund_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '应退金额',
  `balance_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '余额',
  `payment_status` ENUM('unpaid', 'partial', 'paid', 'refunding', 'refunded') NOT NULL DEFAULT 'unpaid' COMMENT '支付状态',
  `payment_date` DATE DEFAULT NULL COMMENT '支付日期',
  `refund_date` DATE DEFAULT NULL COMMENT '退款日期',
  `refund_reason` VARCHAR(500) DEFAULT NULL COMMENT '退款原因',
  `due_date` DATE DEFAULT NULL COMMENT '到期日期',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_deposit_type` (`deposit_type`),
  INDEX `idx_payment_status` (`payment_status`),
  INDEX `idx_due_date` (`due_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='保证金管理表';

-- 17. 退款管理表
DROP TABLE IF EXISTS `refund_management`;
CREATE TABLE `refund_management` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '退款 ID',
  `refund_no` VARCHAR(50) NOT NULL COMMENT '退款单号',
  `order_id` BIGINT NOT NULL COMMENT '订单 ID',
  `order_type` ENUM('appointment', 'product') NOT NULL COMMENT '订单类型',
  `user_id` BIGINT NOT NULL COMMENT '用户 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `refund_type` ENUM('before_shipment', 'after_shipment', 'only_refund', 'return_refund') NOT NULL COMMENT '退款类型',
  `refund_reason` ENUM('unwanted', 'quality_issue', 'description_mismatch', 'late_delivery', 'damaged', 'wrong_item', 'other') NOT NULL COMMENT '退款原因',
  `reason_description` VARCHAR(500) DEFAULT NULL COMMENT '原因描述',
  `evidence_urls` JSON DEFAULT NULL COMMENT '凭证图片 JSON',
  `refund_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '退款金额',
  `shipping_fee` DECIMAL(10,2) DEFAULT 0.00 COMMENT '运费',
  `platform_subsidy` DECIMAL(10,2) DEFAULT 0.00 COMMENT '平台补贴',
  `refund_status` ENUM('pending', 'merchant_review', 'platform_review', 'approved', 'rejected', 'refunded', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '退款状态',
  `applicant_id` BIGINT NOT NULL COMMENT '申请人 ID',
  `merchant_reject_reason` VARCHAR(500) DEFAULT NULL COMMENT '商家拒绝原因',
  `platform_remark` VARCHAR(500) DEFAULT NULL COMMENT '平台备注',
  `refund_date` DATE DEFAULT NULL COMMENT '退款日期',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_refund_no` (`refund_no`),
  INDEX `idx_order_id` (`order_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_refund_status` (`refund_status`),
  INDEX `idx_refund_type` (`refund_type`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='退款管理表';

-- 18. 财务报表表
DROP TABLE IF EXISTS `financial_statement`;
CREATE TABLE `financial_statement` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '报表 ID',
  `statement_no` VARCHAR(50) NOT NULL COMMENT '报表编号',
  `statement_type` ENUM('daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom') NOT NULL COMMENT '报表类型',
  `period_start` DATE NOT NULL COMMENT '周期开始',
  `period_end` DATE NOT NULL COMMENT '周期结束',
  `revenue_total` DECIMAL(15,2) NOT NULL DEFAULT 0.00 COMMENT '营收总额',
  `commission_total` DECIMAL(15,2) NOT NULL DEFAULT 0.00 COMMENT '佣金总额',
  `refund_total` DECIMAL(15,2) NOT NULL DEFAULT 0.00 COMMENT '退款总额',
  `cost_total` DECIMAL(15,2) DEFAULT 0.00 COMMENT '成本总额',
  `profit_total` DECIMAL(15,2) DEFAULT 0.00 COMMENT '利润总额',
  `tax_total` DECIMAL(15,2) DEFAULT 0.00 COMMENT '税额总额',
  `order_count` BIGINT NOT NULL DEFAULT 0 COMMENT '订单总数',
  `user_count` BIGINT DEFAULT 0 COMMENT '用户总数',
  `merchant_count` BIGINT DEFAULT 0 COMMENT '商家总数',
  `data_summary` JSON DEFAULT NULL COMMENT '数据摘要 JSON',
  `generated_by` BIGINT NOT NULL COMMENT '生成人 ID',
  `audit_status` ENUM('draft', 'pending', 'approved', 'rejected') NOT NULL DEFAULT 'draft' COMMENT '审核状态',
  `auditor_id` BIGINT DEFAULT NULL COMMENT '审核人 ID',
  `audited_at` DATETIME DEFAULT NULL COMMENT '审核时间',
  `file_url` VARCHAR(500) DEFAULT NULL COMMENT '报表文件 URL',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_statement_no` (`statement_no`),
  INDEX `idx_statement_type` (`statement_type`),
  INDEX `idx_period` (`period_start`, `period_end`),
  INDEX `idx_audit_status` (`audit_status`),
  INDEX `idx_generated_by` (`generated_by`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='财务报表表';

-- ================================================================
-- 第五部分：库存管理模块
-- Part 5: Inventory Management Module
-- ================================================================

-- 19. 库存汇总表
DROP TABLE IF EXISTS `inventory_summary`;
CREATE TABLE `inventory_summary` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '库存 ID',
  `warehouse_id` BIGINT NOT NULL COMMENT '仓库 ID',
  `product_id` BIGINT NOT NULL COMMENT '商品 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `sku_code` VARCHAR(100) DEFAULT NULL COMMENT 'SKU 编码',
  `stock_quantity` INT NOT NULL DEFAULT 0 COMMENT '库存数量',
  `available_quantity` INT NOT NULL DEFAULT 0 COMMENT '可用数量',
  `locked_quantity` INT NOT NULL DEFAULT 0 COMMENT '锁定数量',
  `damaged_quantity` INT NOT NULL DEFAULT 0 COMMENT '残次数量',
  `minimum_stock` INT DEFAULT 0 COMMENT '最低库存',
  `maximum_stock` INT DEFAULT 0 COMMENT '最高库存',
  `safety_stock` INT DEFAULT 0 COMMENT '安全库存',
  `stock_cost` DECIMAL(12,2) DEFAULT 0.00 COMMENT '库存成本',
  `last_inbound_date` DATE DEFAULT NULL COMMENT '最后入库日期',
  `last_outbound_date` DATE DEFAULT NULL COMMENT '最后出库日期',
  `last_check_date` DATE DEFAULT NULL COMMENT '最后盘点日期',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_warehouse_id` (`warehouse_id`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_sku_code` (`sku_code`),
  INDEX `idx_stock_quantity` (`stock_quantity`),
  INDEX `idx_last_check_date` (`last_check_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='库存汇总表';

-- 20. 库存预警表
DROP TABLE IF EXISTS `inventory_warning`;
CREATE TABLE `inventory_warning` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '预警 ID',
  `warehouse_id` BIGINT NOT NULL COMMENT '仓库 ID',
  `product_id` BIGINT NOT NULL COMMENT '商品 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `warning_type` ENUM('low_stock', 'over_stock', 'expiring', 'damaged') NOT NULL COMMENT '预警类型',
  `warning_level` ENUM('low', 'medium', 'high', 'critical') NOT NULL COMMENT '预警等级',
  `current_quantity` INT NOT NULL COMMENT '当前数量',
  `threshold_quantity` INT NOT NULL COMMENT '阈值数量',
  `warning_message` VARCHAR(500) NOT NULL COMMENT '预警信息',
  `handle_suggestion` VARCHAR(500) DEFAULT NULL COMMENT '处理建议',
  `handler_id` BIGINT DEFAULT NULL COMMENT '处理人 ID',
  `handle_status` ENUM('pending', 'processing', 'resolved', 'ignored') NOT NULL DEFAULT 'pending' COMMENT '处理状态',
  `handle_remark` VARCHAR(500) DEFAULT NULL COMMENT '处理说明',
  `notified_at` DATETIME DEFAULT NULL COMMENT '通知时间',
  `handled_at` DATETIME DEFAULT NULL COMMENT '处理时间',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_warehouse_id` (`warehouse_id`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_warning_type` (`warning_type`),
  INDEX `idx_warning_level` (`warning_level`),
  INDEX `idx_handle_status` (`handle_status`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='库存预警表';

-- 21. 库存调拨表
DROP TABLE IF EXISTS `inventory_transfer`;
CREATE TABLE `inventory_transfer` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '调拨 ID',
  `transfer_no` VARCHAR(50) NOT NULL COMMENT '调拨单号',
  `from_warehouse_id` BIGINT NOT NULL COMMENT '调出仓库 ID',
  `to_warehouse_id` BIGINT NOT NULL COMMENT '调入仓库 ID',
  `product_id` BIGINT NOT NULL COMMENT '商品 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `quantity` INT NOT NULL DEFAULT 0 COMMENT '调拨数量',
  `transfer_type` ENUM('normal', 'emergency', 'return', 'exchange') NOT NULL DEFAULT 'normal' COMMENT '调拨类型',
  `transfer_status` ENUM('draft', 'pending', 'approved', 'in_transit', 'completed', 'cancelled') NOT NULL DEFAULT 'draft' COMMENT '调拨状态',
  `reason` VARCHAR(500) DEFAULT NULL COMMENT '调拨原因',
  `applicant_id` BIGINT NOT NULL COMMENT '申请人 ID',
  `approver_id` BIGINT DEFAULT NULL COMMENT '审批人 ID',
  `shipper_id` BIGINT DEFAULT NULL COMMENT '发货人 ID',
  `receiver_id` BIGINT DEFAULT NULL COMMENT '收货人 ID',
  `shipped_at` DATETIME DEFAULT NULL COMMENT '发货时间',
  `received_at` DATETIME DEFAULT NULL COMMENT '收货时间',
  `approved_at` DATETIME DEFAULT NULL COMMENT '审批时间',
  `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_transfer_no` (`transfer_no`),
  INDEX `idx_from_warehouse_id` (`from_warehouse_id`),
  INDEX `idx_to_warehouse_id` (`to_warehouse_id`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_transfer_status` (`transfer_status`),
  INDEX `idx_applicant_id` (`applicant_id`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='库存调拨表';

-- 22. 滞销商品表
DROP TABLE IF EXISTS `slow_moving_product`;
CREATE TABLE `slow_moving_product` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '滞销 ID',
  `product_id` BIGINT NOT NULL COMMENT '商品 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `warehouse_id` BIGINT NOT NULL COMMENT '仓库 ID',
  `stock_quantity` INT NOT NULL DEFAULT 0 COMMENT '库存数量',
  `last_sale_date` DATE DEFAULT NULL COMMENT '最后销售日期',
  `days_without_sale` INT NOT NULL DEFAULT 0 COMMENT '未销售天数',
  `threshold_days` INT NOT NULL DEFAULT 90 COMMENT '滞销阈值天数',
  `slow_level` ENUM('potential', 'mild', 'moderate', 'severe') NOT NULL COMMENT '滞销等级',
  `stock_cost` DECIMAL(12,2) DEFAULT 0.00 COMMENT '库存成本',
  `suggested_action` ENUM('promotion', 'discount', 'bundle', 'return', 'clearance', 'destroy') DEFAULT NULL COMMENT '建议处理方式',
  `handle_status` ENUM('pending', 'planning', 'in_progress', 'completed', 'ignored') NOT NULL DEFAULT 'pending' COMMENT '处理状态',
  `handler_id` BIGINT DEFAULT NULL COMMENT '处理人 ID',
  `handle_plan` VARCHAR(500) DEFAULT NULL COMMENT '处理方案',
  `handle_result` VARCHAR(500) DEFAULT NULL COMMENT '处理结果',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_warehouse_id` (`warehouse_id`),
  INDEX `idx_slow_level` (`slow_level`),
  INDEX `idx_handle_status` (`handle_status`),
  INDEX `idx_days_without_sale` (`days_without_sale`),
  INDEX `idx_last_sale_date` (`last_sale_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='滞销商品表';

-- 23. 临期商品表
DROP TABLE IF EXISTS `expiring_product`;
CREATE TABLE `expiring_product` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '临期 ID',
  `product_id` BIGINT NOT NULL COMMENT '商品 ID',
  `merchant_id` BIGINT NOT NULL COMMENT '商家 ID',
  `warehouse_id` BIGINT NOT NULL COMMENT '仓库 ID',
  `batch_no` VARCHAR(100) DEFAULT NULL COMMENT '批次号',
  `production_date` DATE DEFAULT NULL COMMENT '生产日期',
  `expiry_date` DATE NOT NULL COMMENT '到期日期',
  `shelf_life_days` INT NOT NULL COMMENT '保质期天数',
  `remaining_days` INT NOT NULL COMMENT '剩余天数',
  `warning_threshold_days` INT NOT NULL DEFAULT 30 COMMENT '预警阈值天数',
  `stock_quantity` INT NOT NULL DEFAULT 0 COMMENT '库存数量',
  `warning_level` ENUM('normal', 'warning', 'urgent', 'expired') NOT NULL COMMENT '预警等级',
  `unit_cost` DECIMAL(10,2) DEFAULT 0.00 COMMENT '单位成本',
  `total_cost` DECIMAL(12,2) DEFAULT 0.00 COMMENT '总成本',
  `handle_suggestion` ENUM('normal_sale', 'promotion', 'discount', 'return', 'destroy') DEFAULT NULL COMMENT '处理建议',
  `handle_status` ENUM('pending', 'processing', 'completed', 'ignored') NOT NULL DEFAULT 'pending' COMMENT '处理状态',
  `handler_id` BIGINT DEFAULT NULL COMMENT '处理人 ID',
  `handle_remark` VARCHAR(500) DEFAULT NULL COMMENT '处理说明',
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否删除',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  INDEX `idx_product_id` (`product_id`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_warehouse_id` (`warehouse_id`),
  INDEX `idx_batch_no` (`batch_no`),
  INDEX `idx_expiry_date` (`expiry_date`),
  INDEX `idx_warning_level` (`warning_level`),
  INDEX `idx_remaining_days` (`remaining_days`),
  INDEX `idx_handle_status` (`handle_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='临期商品表';

-- ================================================================
-- 第六部分：插入测试数据
-- Part 6: Insert Test Data
-- ================================================================

-- 插入商品分类数据
INSERT INTO `product_category` (`parent_id`, `category_name`, `category_code`, `category_level`, `sort_order`, `description`, `commission_rate`, `is_active`) VALUES
(0, '宠物食品', 'PET_FOOD', 1, 1, '各类宠物主粮、零食', 0.0500, TRUE),
(0, '宠物用品', 'PET_SUPPLIES', 1, 2, '宠物日常用品', 0.0600, TRUE),
(0, '宠物服务', 'PET_SERVICE', 1, 3, '宠物美容、医疗等服务', 0.1000, TRUE),
(1, '狗粮', 'DOG_FOOD', 2, 1, '各类狗粮', 0.0500, TRUE),
(1, '猫粮', 'CAT_FOOD', 2, 2, '各类猫粮', 0.0500, TRUE),
(2, '宠物玩具', 'PET_TOYS', 2, 3, '宠物娱乐玩具', 0.0700, TRUE),
(2, '清洁用品', 'PET_CLEANING', 2, 4, '宠物清洁护理用品', 0.0600, TRUE);

-- 插入供应商数据
INSERT INTO `supplier` (`supplier_code`, `supplier_name`, `supplier_type`, `contact_person`, `contact_phone`, `contact_email`, `province`, `city`, `business_scope`, `credit_rating`, `cooperation_status`, `rating_score`) VALUES
('SUP001', '北京宠物食品有限公司', 'manufacturer', '张三', '13800138001', 'zhangsan@bjpet.com', '北京市', '北京市', '宠物食品生产', 'AAA', 'active', 4.9),
('SUP002', '上海宠物用品厂', 'manufacturer', '李四', '13800138002', 'lisi@shpet.com', '上海市', '上海市', '宠物用品制造', 'AA', 'active', 4.7),
('SUP003', '广州宠物贸易公司', 'distributor', '王五', '13800138003', 'wangw@gzpet.com', '广东省', '广州市', '宠物产品经销', 'AA', 'active', 4.8),
('SUP004', '深圳宠物科技', 'wholesaler', '赵六', '13800138004', 'zhaol@szpet.com', '广东省', '深圳市', '宠物产品批发', 'A', 'active', 4.5),
('SUP005', '成都宠物服务', 'agent', '钱七', '13800138005', 'qianq@cdpet.com', '四川省', '成都市', '宠物服务代理', 'A', 'active', 4.6),
('SUP006', '杭州宠物电商', 'other', '孙八', '13800138006', 'suns@hzpet.com', '浙江省', '杭州市', '宠物电商', 'B', 'inactive', 4.2);

-- 插入物流商数据
INSERT INTO `logistics_provider` (`provider_code`, `provider_name`, `provider_type`, `contact_person`, `contact_phone`, `delivery_time`, `cooperation_status`, `rating_score`) VALUES
('LOG001', '顺丰速运', 'express', '客服', '95338', '1-2 天', 'active', 4.9),
('LOG002', '京东物流', 'express', '客服', '950616', '1-3 天', 'active', 4.8),
('LOG003', '中通快递', 'express', '客服', '95311', '2-4 天', 'active', 4.6),
('LOG004', '德邦物流', 'logistics', '客服', '95353', '3-5 天', 'active', 4.5),
('LOG005', '顺丰冷运', 'cold_chain', '客服', '95338', '1-3 天', 'active', 4.7),
('LOG006', '达达快送', 'same_city', '客服', '4006069999', '1 小时内', 'active', 4.4);

-- 插入店铺审核数据
INSERT INTO `shop_audit` (`shop_id`, `merchant_id`, `audit_type`, `audit_status`, `audit_reason`, `auditor_id`, `submitted_at`, `audited_at`, `valid_from`, `valid_to`) VALUES
(1, 1, 'initial', 'approved', '审核通过，资质齐全', 1001, '2026-01-15 10:00:00', '2026-01-16 15:30:00', '2026-01-17', '2027-01-16'),
(2, 2, 'initial', 'approved', '审核通过', 1002, '2026-02-10 09:00:00', '2026-02-11 14:00:00', '2026-02-12', '2027-02-11'),
(3, 3, 'annual', 'pending', '年审中', NULL, '2026-04-20 11:00:00', NULL, NULL, NULL),
(4, 4, 'change', 'approved', '变更审核通过', 1001, '2026-03-05 10:30:00', '2026-03-06 16:00:00', '2026-03-07', '2027-01-16'),
(5, 5, 'initial', 'rejected', '资质不全，缺少行业许可证', 1003, '2026-04-10 14:00:00', '2026-04-11 10:00:00', NULL, NULL),
(6, 6, 'special', 'in_progress', '专项审核中', 1002, '2026-04-22 09:30:00', NULL, NULL, NULL);

-- 插入店铺资质数据
INSERT INTO `shop_qualification` (`shop_id`, `merchant_id`, `qualification_type`, `qualification_name`, `qualification_number`, `issue_authority`, `issue_date`, `expiry_date`, `attachment_url`, `verification_status`) VALUES
(1, 1, 'business_license', '营业执照', '91110000123456789X', '北京市市场监督管理局', '2025-01-01', '2035-01-01', 'https://petshop.com/qualifications/1.jpg', 'verified'),
(1, 1, 'tax_registration', '税务登记证', '京税字 110000123456789', '北京市税务局', '2025-01-15', '2035-01-15', 'https://petshop.com/qualifications/2.jpg', 'verified'),
(2, 2, 'business_license', '营业执照', '91310000987654321Y', '上海市市场监督管理局', '2025-02-01', '2035-02-01', 'https://petshop.com/qualifications/3.jpg', 'verified'),
(3, 3, 'industry_permit', '动物防疫合格证', '(京)动防合字第 2025001 号', '北京市农业农村局', '2025-03-01', '2027-03-01', 'https://petshop.com/qualifications/4.jpg', 'verified'),
(4, 4, 'brand_authorization', '品牌授权书', 'AUTH2025001', '某品牌公司', '2025-01-01', '2026-12-31', 'https://petshop.com/qualifications/5.jpg', 'verified'),
(5, 5, 'business_license', '营业执照', '91440000555666777Z', '广州市市场监督管理局', '2025-04-01', '2035-04-01', 'https://petshop.com/qualifications/6.jpg', 'pending');

-- 插入店铺等级数据
INSERT INTO `shop_level` (`shop_id`, `merchant_id`, `level_code`, `level_name`, `level_score`, `valid_from`, `valid_to`, `is_active`) VALUES
(1, 1, 'AAAA+', '金牌店铺', 98.50, '2026-01-01', '2026-12-31', TRUE),
(2, 2, 'AAAA', '银牌店铺', 92.30, '2026-01-01', '2026-12-31', TRUE),
(3, 3, 'AAA', '铜牌店铺', 85.60, '2026-01-01', '2026-12-31', TRUE),
(4, 4, 'AA', '普通店铺', 78.20, '2026-01-01', '2026-12-31', TRUE),
(5, 5, 'A', '新手店铺', 65.00, '2026-04-01', '2026-12-31', TRUE);

-- 插入店铺违规数据
INSERT INTO `shop_violation` (`shop_id`, `merchant_id`, `violation_type`, `violation_level`, `violation_description`, `penalty_type`, `penalty_amount`, `reporter_id`, `handler_id`, `status`, `occurred_at`) VALUES
(3, 3, 'service_complaint', 'minor', '服务态度差，被客户投诉', 'warning', 0.00, 2001, 1001, 'closed', '2026-03-15 14:30:00'),
(5, 5, 'false_advertising', 'moderate', '虚假宣传产品功效', 'fine', 5000.00, 2002, 1002, 'penalized', '2026-04-05 10:00:00'),
(6, 6, 'quality_issue', 'serious', '销售过期商品', 'product_removal', 0.00, 2003, 1003, 'investigating', '2026-04-20 16:00:00');

-- 插入店铺关闭数据
INSERT INTO `shop_closure` (`shop_id`, `merchant_id`, `closure_type`, `closure_reason`, `reason_description`, `pending_orders`, `pending_refunds`, `deposit_amount`, `settlement_status`, `settlement_amount`, `applicant_id`, `closed_at`) VALUES
(7, 7, 'voluntary', 'business_adjustment', '商家业务调整，主动申请关店', 0, 0, 10000.00, 'completed', 10000.00, 7, '2026-03-01 00:00:00'),
(8, 8, 'forced', 'violation_penalty', '严重违规，被平台强制关店', 5, 3, 10000.00, 'in_progress', 5000.00, NULL, '2026-04-10 00:00:00');

-- 插入商品审核数据
INSERT INTO `product_audit` (`product_id`, `merchant_id`, `audit_type`, `audit_status`, `auditor_id`, `submitted_at`, `audited_at`, `previous_data`) VALUES
(1, 1, 'listing', 'approved', 1001, '2026-01-20 10:00:00', '2026-01-20 15:00:00', NULL),
(2, 1, 'listing', 'approved', 1001, '2026-01-21 09:30:00', '2026-01-21 14:00:00', NULL),
(3, 2, 'modification', 'pending', NULL, '2026-04-25 11:00:00', NULL, '{"price": 199.00, "name": "旧商品名"}'),
(4, 2, 'price_change', 'approved', 1002, '2026-04-15 10:00:00', '2026-04-15 16:00:00', '{"price": 299.00}'),
(5, 3, 'listing', 'rejected', 1003, '2026-04-18 14:00:00', '2026-04-19 10:00:00', NULL);

-- 插入商品质量数据
INSERT INTO `product_quality` (`product_id`, `merchant_id`, `quality_check_type`, `quality_status`, `check_items`, `check_result`, `inspector_id`, `check_location`, `check_date`) VALUES
(1, 1, 'incoming', 'qualified', '{"packaging": "完好", "label": "清晰", "expiry": "符合"}', '各项指标合格', 3001, '北京仓库', '2026-01-15 10:00:00'),
(2, 1, 'periodic', 'qualified', '{"quality": "良好", "storage": "规范"}', '定期抽检合格', 3002, '上海仓库', '2026-03-20 14:00:00'),
(3, 2, 'complaint', 'unqualified', '{"quality": "存在问题"}', '客户投诉质量有问题', 3001, '广州仓库', '2026-04-10 11:00:00'),
(4, 2, 'random', 'qualified', '{"all": "符合标准"}', '随机抽检合格', 3003, '深圳仓库', '2026-04-05 09:00:00'),
(5, 3, 'incoming', 'conditional', '{"packaging": "轻微破损"}', '包装轻微破损，可销售', 3002, '成都仓库', '2026-04-22 15:00:00');

-- 插入商品价格监控数据
INSERT INTO `product_price_monitor` (`product_id`, `merchant_id`, `original_price`, `current_price`, `min_price`, `max_price`, `avg_price`, `price_change_rate`, `is_price_abnormal`, `monitor_status`) VALUES
(1, 1, 299.00, 269.00, 249.00, 299.00, 275.00, -0.1003, FALSE, 'active'),
(2, 1, 199.00, 199.00, 179.00, 219.00, 195.00, 0.0000, FALSE, 'active'),
(3, 2, 399.00, 359.00, 299.00, 399.00, 350.00, -0.1003, FALSE, 'active'),
(4, 2, 599.00, 699.00, 499.00, 699.00, 580.00, 0.1669, TRUE, 'active'),
(5, 3, 129.00, 99.00, 79.00, 129.00, 105.00, -0.2326, TRUE, 'paused');

-- 插入采购订单数据
INSERT INTO `purchase_order` (`order_no`, `supplier_id`, `warehouse_id`, `purchaser_id`, `order_type`, `order_status`, `total_amount`, `discount_amount`, `actual_amount`, `payment_status`, `expected_delivery_date`, `remark`) VALUES
('PO20260115001', 1, 1, 4001, 'normal', 'completed', 50000.00, 2000.00, 48000.00, 'paid', '2026-01-22', '首批采购'),
('PO20260220001', 2, 1, 4001, 'normal', 'completed', 35000.00, 1500.00, 33500.00, 'paid', '2026-02-27', NULL),
('PO20260315001', 3, 2, 4002, 'urgent', 'completed', 28000.00, 0.00, 28000.00, 'paid', '2026-03-18', '紧急补货'),
('PO20260410001', 1, 2, 4001, 'normal', 'partial', 62000.00, 3000.00, 59000.00, 'partial', '2026-04-28', '分批发货'),
('PO20260420001', 4, 1, 4002, 'normal', 'pending', 45000.00, 2500.00, 42500.00, 'unpaid', '2026-05-05', NULL),
('PO20260425001', 5, 3, 4001, 'normal', 'approved', 38000.00, 1800.00, 36200.00, 'unpaid', '2026-05-10', '新品采购');

-- 插入冷链监控数据
INSERT INTO `cold_chain_monitor` (`order_id`, `product_id`, `shipment_no`, `logistics_provider_id`, `temperature_required_min`, `temperature_required_max`, `monitor_status`, `start_time`, `end_time`) VALUES
(1001, 1, 'SF20260115001', 5, 2.00, 8.00, 'completed', '2026-01-15 08:00:00', '2026-01-16 14:00:00'),
(1002, 2, 'SF20260220001', 5, 2.00, 8.00, 'completed', '2026-02-20 09:00:00', '2026-02-21 16:00:00'),
(1003, 3, 'SF20260315001', 5, 0.00, 4.00, 'completed', '2026-03-15 07:00:00', '2026-03-16 12:00:00'),
(1004, 4, 'SF20260410001', 5, 2.00, 8.00, 'abnormal', '2026-04-10 10:00:00', '2026-04-12 15:00:00'),
(1005, 5, 'SF20260420001', 5, 2.00, 8.00, 'active', '2026-04-20 08:00:00', NULL);

-- 插入平台营收数据
INSERT INTO `platform_revenue` (`revenue_date`, `revenue_type`, `merchant_id`, `order_count`, `gross_amount`, `refund_amount`, `net_amount`, `tax_amount`, `settlement_status`) VALUES
('2026-04-01', 'commission', 1, 150, 7500.00, 500.00, 7000.00, 420.00, 'completed'),
('2026-04-02', 'commission', 2, 120, 6000.00, 300.00, 5700.00, 342.00, 'completed'),
('2026-04-03', 'service_fee', NULL, 80, 4000.00, 200.00, 3800.00, 228.00, 'completed'),
('2026-04-04', 'advertising', NULL, 0, 10000.00, 0.00, 10000.00, 600.00, 'completed'),
('2026-04-05', 'membership', NULL, 50, 2500.00, 100.00, 2400.00, 144.00, 'completed'),
('2026-04-20', 'commission', 3, 95, 4750.00, 250.00, 4500.00, 270.00, 'pending'),
('2026-04-25', 'penalty', 5, 0, 5000.00, 0.00, 5000.00, 300.00, 'pending');

-- 插入佣金结算数据
INSERT INTO `commission_settlement` (`settlement_no`, `merchant_id`, `settlement_period_start`, `settlement_period_end`, `order_count`, `gross_amount`, `commission_rate`, `commission_amount`, `actual_amount`, `settlement_status`, `payment_date`) VALUES
('SET202603001', 1, '2026-03-01', '2026-03-31', 4500, 225000.00, 0.0500, 11250.00, 11000.00, 'completed', '2026-04-05'),
('SET202603002', 2, '2026-03-01', '2026-03-31', 3600, 180000.00, 0.0500, 9000.00, 8800.00, 'completed', '2026-04-05'),
('SET202603003', 3, '2026-03-01', '2026-03-31', 2850, 142500.00, 0.0600, 8550.00, 8400.00, 'completed', '2026-04-06'),
('SET202604001', 1, '2026-04-01', '2026-04-30', 1500, 75000.00, 0.0500, 3750.00, 3700.00, 'pending', NULL),
('SET202604002', 2, '2026-04-01', '2026-04-30', 1200, 60000.00, 0.0500, 3000.00, 2950.00, 'pending', NULL);

-- 插入保证金管理数据
INSERT INTO `deposit_management` (`merchant_id`, `deposit_type`, `deposit_amount`, `paid_amount`, `frozen_amount`, `balance_amount`, `payment_status`, `payment_date`, `due_date`) VALUES
(1, 'opening', 10000.00, 10000.00, 0.00, 10000.00, 'paid', '2026-01-10', NULL),
(2, 'opening', 10000.00, 10000.00, 0.00, 10000.00, 'paid', '2026-02-05', NULL),
(3, 'category', 20000.00, 20000.00, 5000.00, 15000.00, 'paid', '2026-02-15', NULL),
(4, 'opening', 10000.00, 10000.00, 0.00, 10000.00, 'paid', '2026-03-01', NULL),
(5, 'violation', 5000.00, 2500.00, 0.00, 2500.00, 'partial', '2026-04-15', '2026-04-30'),
(6, 'opening', 10000.00, 0.00, 0.00, 0.00, 'unpaid', NULL, '2026-05-10');

-- 插入退款管理数据
INSERT INTO `refund_management` (`refund_no`, `order_id`, `order_type`, `user_id`, `merchant_id`, `refund_type`, `refund_reason`, `refund_amount`, `refund_status`, `applicant_id`) VALUES
('REF20260115001', 1001, 'product', 2001, 1, 'return_refund', 'quality_issue', 299.00, 'refunded', 2001),
('REF20260220001', 1002, 'product', 2002, 1, 'only_refund', 'damaged', 199.00, 'refunded', 2002),
('REF20260315001', 1003, 'appointment', 2003, 2, 'before_shipment', 'unwanted', 500.00, 'completed', 2003),
('REF20260410001', 1004, 'product', 2004, 2, 'return_refund', 'description_mismatch', 399.00, 'merchant_review', 2004),
('REF20260420001', 1005, 'product', 2005, 3, 'after_shipment', 'late_delivery', 599.00, 'platform_review', 2005),
('REF20260425001', 1006, 'appointment', 2006, 3, 'before_shipment', 'other', 350.00, 'pending', 2006);

-- 插入财务报表数据
INSERT INTO `financial_statement` (`statement_no`, `statement_type`, `period_start`, `period_end`, `revenue_total`, `commission_total`, `refund_total`, `profit_total`, `order_count`, `generated_by`, `audit_status`) VALUES
('FIN202601001', 'monthly', '2026-01-01', '2026-01-31', 580000.00, 29000.00, 3500.00, 125000.00, 8500, 5001, 'approved'),
('FIN202602001', 'monthly', '2026-02-01', '2026-02-28', 620000.00, 31000.00, 4200.00, 138000.00, 9200, 5001, 'approved'),
('FIN202603001', 'monthly', '2026-03-01', '2026-03-31', 750000.00, 37500.00, 5800.00, 165000.00, 11000, 5001, 'approved'),
('FIN202604001', 'monthly', '2026-04-01', '2026-04-30', 680000.00, 34000.00, 4500.00, 148000.00, 9800, 5001, 'pending'),
('FIN2026Q1001', 'quarterly', '2026-01-01', '2026-03-31', 1950000.00, 97500.00, 13500.00, 428000.00, 28700, 5001, 'approved');

-- 插入库存汇总数据
INSERT INTO `inventory_summary` (`warehouse_id`, `product_id`, `merchant_id`, `sku_code`, `stock_quantity`, `available_quantity`, `locked_quantity`, `minimum_stock`, `maximum_stock`, `safety_stock`) VALUES
(1, 1, 1, 'SKU001', 500, 450, 50, 100, 1000, 150),
(1, 2, 1, 'SKU002', 300, 280, 20, 80, 600, 100),
(2, 3, 2, 'SKU003', 800, 750, 50, 200, 1500, 250),
(2, 4, 2, 'SKU004', 150, 120, 30, 100, 500, 120),
(3, 5, 3, 'SKU005', 1000, 950, 50, 300, 2000, 400),
(3, 6, 3, 'SKU006', 60, 50, 10, 100, 800, 150);

-- 插入库存预警数据
INSERT INTO `inventory_warning` (`warehouse_id`, `product_id`, `merchant_id`, `warning_type`, `warning_level`, `current_quantity`, `threshold_quantity`, `warning_message`, `handle_status`, `handler_id`) VALUES
(1, 2, 1, 'low_stock', 'medium', 80, 100, '商品 SKU002 库存低于安全库存', 'resolved', 6001),
(2, 4, 2, 'low_stock', 'high', 50, 100, '商品 SKU004 库存严重不足', 'pending', NULL),
(3, 6, 3, 'low_stock', 'critical', 30, 100, '商品 SKU006 库存告急', 'processing', 6002),
(1, 1, 1, 'over_stock', 'low', 950, 800, '商品 SKU001 库存过高', 'ignored', 6001),
(2, 3, 2, 'over_stock', 'medium', 1600, 1500, '商品 SKU003 库存略高', 'pending', NULL);

-- 插入库存调拨数据
INSERT INTO `inventory_transfer` (`transfer_no`, `from_warehouse_id`, `to_warehouse_id`, `product_id`, `merchant_id`, `quantity`, `transfer_type`, `transfer_status`, `reason`, `applicant_id`, `approver_id`) VALUES
('TRF20260115001', 1, 2, 1, 1, 100, 'normal', 'completed', '区域调拨', 7001, 7005),
('TRF20260220001', 2, 3, 3, 2, 200, 'normal', 'completed', '销售调拨', 7002, 7005),
('TRF20260315001', 1, 3, 2, 1, 50, 'emergency', 'completed', '紧急补货', 7001, 7005),
('TRF20260410001', 3, 1, 5, 3, 150, 'normal', 'in_transit', '库存优化', 7003, 7005),
('TRF20260420001', 2, 1, 4, 2, 80, 'normal', 'pending', '销售需求', 7002, NULL);

-- 插入滞销商品数据
INSERT INTO `slow_moving_product` (`product_id`, `merchant_id`, `warehouse_id`, `stock_quantity`, `last_sale_date`, `days_without_sale`, `threshold_days`, `slow_level`, `handle_status`, `handler_id`) VALUES
(7, 4, 1, 300, '2026-01-10', 106, 90, 'severe', 'in_progress', 8001),
(8, 4, 2, 250, '2026-02-05', 80, 90, 'moderate', 'planning', 8001),
(9, 5, 3, 400, '2026-03-01', 56, 90, 'mild', 'pending', NULL),
(10, 5, 1, 180, '2025-12-20', 127, 90, 'severe', 'completed', 8002);

-- 插入临期商品数据
INSERT INTO `expiring_product` (`product_id`, `merchant_id`, `warehouse_id`, `batch_no`, `production_date`, `expiry_date`, `shelf_life_days`, `remaining_days`, `stock_quantity`, `warning_level`, `handle_status`, `handler_id`) VALUES
(11, 6, 1, 'BATCH202601', '2026-01-01', '2026-07-01', 180, 66, 200, 'warning', 'processing', 9001),
(12, 6, 2, 'BATCH202602', '2026-02-01', '2026-05-15', 103, 19, 150, 'urgent', 'processing', 9001),
(13, 7, 3, 'BATCH202512', '2025-12-01', '2026-04-30', 150, 4, 100, 'expired', 'completed', 9002),
(14, 7, 1, 'BATCH202603', '2026-03-01', '2026-09-01', 184, 128, 300, 'normal', 'pending', NULL),
(15, 8, 2, 'BATCH202601B', '2026-01-15', '2026-06-15', 152, 50, 180, 'warning', 'pending', 9001);

-- 提交事务
COMMIT;

-- 恢复外键检查
SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- 迁移完成
-- Migration Completed Successfully
-- 
-- 创建表数量：23 个
-- 插入测试数据：每个表 5-10 条记录
-- ================================================================
