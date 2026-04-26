-- ============================================================
-- 商家 ERP 系统数据库表结构设计
-- 数据库：MySQL 8.x
-- 引擎：InnoDB
-- 字符集：utf8mb4
-- 创建日期：2026-04-26
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 一、库存管理相关表（10 个）
-- ============================================================

-- 1. inventory - 库存主表
DROP TABLE IF EXISTS `inventory`;
CREATE TABLE `inventory` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `warehouse_id` bigint DEFAULT NULL COMMENT '仓库 ID',
  `total_stock` decimal(10,2) DEFAULT '0.00' COMMENT '总库存数量',
  `warning_threshold` decimal(10,2) DEFAULT '10.00' COMMENT '预警阈值',
  `stock_value` decimal(15,2) DEFAULT '0.00' COMMENT '库存总价值',
  `last_check_time` datetime DEFAULT NULL COMMENT '最后盘点时间',
  `status` enum('active','inactive') DEFAULT 'active' COMMENT '库存状态',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_warehouse_id` (`warehouse_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='库存主表';

-- 2. inventory_product - 商品库存
DROP TABLE IF EXISTS `inventory_product`;
CREATE TABLE `inventory_product` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `inventory_id` bigint NOT NULL COMMENT '库存 ID',
  `product_id` bigint NOT NULL COMMENT '商品 ID',
  `stock_quantity` decimal(10,2) DEFAULT '0.00' COMMENT '库存数量',
  `locked_stock` decimal(10,2) DEFAULT '0.00' COMMENT '锁定库存（已下单未发货）',
  `available_stock` decimal(10,2) DEFAULT '0.00' COMMENT '可用库存',
  `unit_price` decimal(10,2) DEFAULT '0.00' COMMENT '单位成本',
  `total_value` decimal(15,2) DEFAULT '0.00' COMMENT '总价值',
  `min_stock` decimal(10,2) DEFAULT '5.00' COMMENT '最低库存',
  `max_stock` decimal(10,2) DEFAULT '1000.00' COMMENT '最高库存',
  `reorder_point` decimal(10,2) DEFAULT '20.00' COMMENT '补货点',
  `last_in_date` datetime DEFAULT NULL COMMENT '最后入库日期',
  `last_out_date` datetime DEFAULT NULL COMMENT '最后出库日期',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_inventory_product` (`inventory_id`,`product_id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_stock_quantity` (`stock_quantity`),
  CONSTRAINT `fk_inventory_product_inventory` FOREIGN KEY (`inventory_id`) REFERENCES `inventory` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品库存表';

-- 3. inventory_medicine - 药品库存
DROP TABLE IF EXISTS `inventory_medicine`;
CREATE TABLE `inventory_medicine` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `inventory_id` bigint NOT NULL COMMENT '库存 ID',
  `medicine_id` bigint NOT NULL COMMENT '药品 ID',
  `batch_no` varchar(50) NOT NULL COMMENT '生产批号',
  `expiry_date` date NOT NULL COMMENT '有效期至',
  `storage_condition` varchar(100) DEFAULT NULL COMMENT '存储条件（常温/冷藏/冷冻）',
  `stock_quantity` decimal(10,2) DEFAULT '0.00' COMMENT '库存数量',
  `locked_stock` decimal(10,2) DEFAULT '0.00' COMMENT '锁定库存',
  `unit_price` decimal(10,2) DEFAULT '0.00' COMMENT '单位成本',
  `supplier_id` bigint DEFAULT NULL COMMENT '供应商 ID',
  `production_date` date DEFAULT NULL COMMENT '生产日期',
  `approval_no` varchar(50) DEFAULT NULL COMMENT '批准文号',
  `temperature_requirement` varchar(20) DEFAULT NULL COMMENT '温度要求',
  `quality_status` enum('qualified','unqualified','expired') DEFAULT 'qualified' COMMENT '质量状态',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_inventory_medicine` (`inventory_id`,`medicine_id`,`batch_no`),
  KEY `idx_medicine_id` (`medicine_id`),
  KEY `idx_expiry_date` (`expiry_date`),
  KEY `idx_batch_no` (`batch_no`),
  KEY `idx_quality_status` (`quality_status`),
  CONSTRAINT `fk_inventory_medicine_inventory` FOREIGN KEY (`inventory_id`) REFERENCES `inventory` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='药品库存表';

-- 4. inventory_consumable - 耗材库存
DROP TABLE IF EXISTS `inventory_consumable`;
CREATE TABLE `inventory_consumable` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `inventory_id` bigint NOT NULL COMMENT '库存 ID',
  `consumable_id` bigint NOT NULL COMMENT '耗材 ID',
  `stock_quantity` decimal(10,2) DEFAULT '0.00' COMMENT '库存数量',
  `locked_stock` decimal(10,2) DEFAULT '0.00' COMMENT '锁定库存',
  `available_stock` decimal(10,2) DEFAULT '0.00' COMMENT '可用库存',
  `unit_price` decimal(10,2) DEFAULT '0.00' COMMENT '单位成本',
  `total_value` decimal(15,2) DEFAULT '0.00' COMMENT '总价值',
  `min_stock` decimal(10,2) DEFAULT '10.00' COMMENT '最低库存',
  `reorder_point` decimal(10,2) DEFAULT '50.00' COMMENT '补货点',
  `specification` varchar(100) DEFAULT NULL COMMENT '规格型号',
  `usage_unit` varchar(20) DEFAULT NULL COMMENT '使用单位',
  `last_in_date` datetime DEFAULT NULL COMMENT '最后入库日期',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_inventory_consumable` (`inventory_id`,`consumable_id`),
  KEY `idx_consumable_id` (`consumable_id`),
  KEY `idx_stock_quantity` (`stock_quantity`),
  CONSTRAINT `fk_inventory_consumable_inventory` FOREIGN KEY (`inventory_id`) REFERENCES `inventory` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='耗材库存表';

-- 5. inventory_check - 库存盘点
DROP TABLE IF EXISTS `inventory_check`;
CREATE TABLE `inventory_check` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `check_no` varchar(50) NOT NULL COMMENT '盘点单号',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `warehouse_id` bigint NOT NULL COMMENT '仓库 ID',
  `check_date` datetime NOT NULL COMMENT '盘点日期',
  `status` enum('pending','in_progress','completed','cancelled') DEFAULT 'pending' COMMENT '盘点状态',
  `result` enum('normal','abnormal','profit','loss') DEFAULT 'normal' COMMENT '盘点结果',
  `total_items` int DEFAULT '0' COMMENT '盘点物品总数',
  `normal_items` int DEFAULT '0' COMMENT '正常物品数',
  `abnormal_items` int DEFAULT '0' COMMENT '异常物品数',
  `profit_amount` decimal(15,2) DEFAULT '0.00' COMMENT '盘盈金额',
  `loss_amount` decimal(15,2) DEFAULT '0.00' COMMENT '盘亏金额',
  `checker_id` bigint DEFAULT NULL COMMENT '盘点人 ID',
  `reviewer_id` bigint DEFAULT NULL COMMENT '复核人 ID',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_check_no` (`check_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_warehouse_id` (`warehouse_id`),
  KEY `idx_check_date` (`check_date`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='库存盘点表';

-- 6. inventory_warning - 库存预警
DROP TABLE IF EXISTS `inventory_warning`;
CREATE TABLE `inventory_warning` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `inventory_id` bigint NOT NULL COMMENT '库存 ID',
  `product_id` bigint DEFAULT NULL COMMENT '商品 ID',
  `medicine_id` bigint DEFAULT NULL COMMENT '药品 ID',
  `consumable_id` bigint DEFAULT NULL COMMENT '耗材 ID',
  `warning_type` enum('low_stock','over_stock','expiry','damage') NOT NULL COMMENT '预警类型',
  `warning_level` enum('low','medium','high','critical') DEFAULT 'medium' COMMENT '预警等级',
  `warning_value` decimal(10,2) DEFAULT '0.00' COMMENT '预警数值',
  `threshold_value` decimal(10,2) DEFAULT '0.00' COMMENT '阈值',
  `handled` tinyint DEFAULT '0' COMMENT '是否处理 0-未处理 1-已处理',
  `handler_id` bigint DEFAULT NULL COMMENT '处理人 ID',
  `handle_time` datetime DEFAULT NULL COMMENT '处理时间',
  `handle_remark` text COMMENT '处理备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_inventory_id` (`inventory_id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_warning_type` (`warning_type`),
  KEY `idx_warning_level` (`warning_level`),
  KEY `idx_handled` (`handled`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='库存预警表';

-- 7. inventory_transfer - 库存调拨
DROP TABLE IF EXISTS `inventory_transfer`;
CREATE TABLE `inventory_transfer` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `transfer_no` varchar(50) NOT NULL COMMENT '调拨单号',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `from_warehouse` bigint NOT NULL COMMENT '调出仓库 ID',
  `to_warehouse` bigint NOT NULL COMMENT '调入仓库 ID',
  `status` enum('pending','approved','in_transit','received','cancelled') DEFAULT 'pending' COMMENT '调拨状态',
  `transfer_date` datetime DEFAULT NULL COMMENT '调拨日期',
  `receive_date` datetime DEFAULT NULL COMMENT '收货日期',
  `total_items` int DEFAULT '0' COMMENT '调拨物品总数',
  `total_value` decimal(15,2) DEFAULT '0.00' COMMENT '调拨总价值',
  `transfer_reason` varchar(255) DEFAULT NULL COMMENT '调拨原因',
  `applicant_id` bigint DEFAULT NULL COMMENT '申请人 ID',
  `approver_id` bigint DEFAULT NULL COMMENT '审批人 ID',
  `shipper_id` bigint DEFAULT NULL COMMENT '发货人 ID',
  `receiver_id` bigint DEFAULT NULL COMMENT '收货人 ID',
  `transport_method` varchar(50) DEFAULT NULL COMMENT '运输方式',
  `tracking_no` varchar(100) DEFAULT NULL COMMENT '物流单号',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_transfer_no` (`transfer_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_from_warehouse` (`from_warehouse`),
  KEY `idx_to_warehouse` (`to_warehouse`),
  KEY `idx_status` (`status`),
  KEY `idx_transfer_date` (`transfer_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='库存调拨表';

-- 8. inventory_in_record - 入库记录
DROP TABLE IF EXISTS `inventory_in_record`;
CREATE TABLE `inventory_in_record` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `in_no` varchar(50) NOT NULL COMMENT '入库单号',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `warehouse_id` bigint NOT NULL COMMENT '仓库 ID',
  `supplier_id` bigint DEFAULT NULL COMMENT '供应商 ID',
  `in_type` enum('purchase','return','transfer','other') DEFAULT 'purchase' COMMENT '入库类型',
  `total_amount` decimal(15,2) DEFAULT '0.00' COMMENT '入库总金额',
  `total_quantity` decimal(10,2) DEFAULT '0.00' COMMENT '入库总数量',
  `in_date` datetime DEFAULT NULL COMMENT '入库日期',
  `status` enum('pending','completed','cancelled') DEFAULT 'pending' COMMENT '入库状态',
  `operator_id` bigint DEFAULT NULL COMMENT '操作人 ID',
  `checker_id` bigint DEFAULT NULL COMMENT '验收人 ID',
  `source_order_no` varchar(50) DEFAULT NULL COMMENT '来源单号（采购单/调拨单等）',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_in_no` (`in_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_warehouse_id` (`warehouse_id`),
  KEY `idx_supplier_id` (`supplier_id`),
  KEY `idx_in_date` (`in_date`),
  KEY `idx_status` (`status`),
  KEY `idx_in_type` (`in_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='入库记录表';

-- 9. inventory_out_record - 出库记录
DROP TABLE IF EXISTS `inventory_out_record`;
CREATE TABLE `inventory_out_record` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `out_no` varchar(50) NOT NULL COMMENT '出库单号',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `warehouse_id` bigint NOT NULL COMMENT '仓库 ID',
  `out_type` enum('sales','return','transfer','damage','other') DEFAULT 'sales' COMMENT '出库类型',
  `total_amount` decimal(15,2) DEFAULT '0.00' COMMENT '出库总金额',
  `total_quantity` decimal(10,2) DEFAULT '0.00' COMMENT '出库总数量',
  `out_date` datetime DEFAULT NULL COMMENT '出库日期',
  `status` enum('pending','completed','cancelled') DEFAULT 'pending' COMMENT '出库状态',
  `operator_id` bigint DEFAULT NULL COMMENT '操作人 ID',
  `checker_id` bigint DEFAULT NULL COMMENT '复核人 ID',
  `recipient_name` varchar(100) DEFAULT NULL COMMENT '收货人姓名',
  `recipient_phone` varchar(20) DEFAULT NULL COMMENT '收货人电话',
  `recipient_address` varchar(255) DEFAULT NULL COMMENT '收货地址',
  `source_order_no` varchar(50) DEFAULT NULL COMMENT '来源单号（订单/调拨单等）',
  `tracking_no` varchar(100) DEFAULT NULL COMMENT '物流单号',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_out_no` (`out_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_warehouse_id` (`warehouse_id`),
  KEY `idx_out_date` (`out_date`),
  KEY `idx_status` (`status`),
  KEY `idx_out_type` (`out_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='出库记录表';

-- 10. inventory_ledger - 库存台账
DROP TABLE IF EXISTS `inventory_ledger`;
CREATE TABLE `inventory_ledger` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `inventory_id` bigint NOT NULL COMMENT '库存 ID',
  `product_id` bigint DEFAULT NULL COMMENT '商品 ID',
  `medicine_id` bigint DEFAULT NULL COMMENT '药品 ID',
  `consumable_id` bigint DEFAULT NULL COMMENT '耗材 ID',
  `change_type` enum('in','out','adjust','transfer','check') NOT NULL COMMENT '变动类型',
  `change_quantity` decimal(10,2) NOT NULL COMMENT '变动数量（正数增加，负数减少）',
  `before_balance` decimal(10,2) DEFAULT '0.00' COMMENT '变动前结存',
  `after_balance` decimal(10,2) DEFAULT '0.00' COMMENT '变动后结存',
  `unit_price` decimal(10,2) DEFAULT '0.00' COMMENT '单位成本',
  `change_amount` decimal(15,2) DEFAULT '0.00' COMMENT '变动金额',
  `source_type` varchar(50) DEFAULT NULL COMMENT '来源类型（purchase_order/sales_order/transfer/check）',
  `source_no` varchar(50) DEFAULT NULL COMMENT '来源单号',
  `operator_id` bigint DEFAULT NULL COMMENT '操作人 ID',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_inventory_id` (`inventory_id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_change_type` (`change_type`),
  KEY `idx_create_time` (`create_time`),
  KEY `idx_source_no` (`source_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='库存台账表';

-- ============================================================
-- 二、采购管理相关表（7 个）
-- ============================================================

-- 11. supplier - 供应商信息
DROP TABLE IF EXISTS `supplier`;
CREATE TABLE `supplier` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `name` varchar(200) NOT NULL COMMENT '供应商名称',
  `code` varchar(50) DEFAULT NULL COMMENT '供应商编码',
  `contact` varchar(50) DEFAULT NULL COMMENT '联系人',
  `phone` varchar(20) DEFAULT NULL COMMENT '联系电话',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `address` varchar(255) DEFAULT NULL COMMENT '地址',
  `level` enum('A','B','C','D') DEFAULT 'C' COMMENT '供应商等级',
  `rating` decimal(3,2) DEFAULT '0.00' COMMENT '评分（1-5 分）',
  `main_category` varchar(255) DEFAULT NULL COMMENT '主营类别',
  `business_license` varchar(255) DEFAULT NULL COMMENT '营业执照',
  `credit_code` varchar(50) DEFAULT NULL COMMENT '统一社会信用代码',
  `bank_name` varchar(100) DEFAULT NULL COMMENT '开户银行',
  `bank_account` varchar(50) DEFAULT NULL COMMENT '银行账号',
  `payment_terms` varchar(50) DEFAULT 'monthly' COMMENT '结算方式（现金/月结/季结）',
  `cooperation_years` decimal(3,1) DEFAULT '0.0' COMMENT '合作年限',
  `total_purchase_amount` decimal(15,2) DEFAULT '0.00' COMMENT '累计采购金额',
  `status` enum('active','inactive','blacklisted') DEFAULT 'active' COMMENT '供应商状态',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_name` (`name`),
  KEY `idx_level` (`level`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='供应商信息表';

-- 12. purchase_order - 采购订单
DROP TABLE IF EXISTS `purchase_order`;
CREATE TABLE `purchase_order` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `order_no` varchar(50) NOT NULL COMMENT '采购单号',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `supplier_id` bigint NOT NULL COMMENT '供应商 ID',
  `warehouse_id` bigint DEFAULT NULL COMMENT '入库仓库 ID',
  `order_date` datetime DEFAULT NULL COMMENT '下单日期',
  `expected_date` datetime DEFAULT NULL COMMENT '预计到货日期',
  `actual_date` datetime DEFAULT NULL COMMENT '实际到货日期',
  `total_amount` decimal(15,2) DEFAULT '0.00' COMMENT '订单总金额',
  `discount_amount` decimal(15,2) DEFAULT '0.00' COMMENT '折扣金额',
  `freight_amount` decimal(15,2) DEFAULT '0.00' COMMENT '运费',
  `final_amount` decimal(15,2) DEFAULT '0.00' COMMENT '最终金额',
  `status` enum('pending','approved','partial','received','completed','cancelled') DEFAULT 'pending' COMMENT '订单状态',
  `payment_status` enum('unpaid','partial','paid') DEFAULT 'unpaid' COMMENT '支付状态',
  `payment_date` datetime DEFAULT NULL COMMENT '支付日期',
  `purchaser_id` bigint DEFAULT NULL COMMENT '采购员 ID',
  `approver_id` bigint DEFAULT NULL COMMENT '审批人 ID',
  `approve_time` datetime DEFAULT NULL COMMENT '审批时间',
  `receive_warehouse_id` bigint DEFAULT NULL COMMENT '收货仓库 ID',
  `receive_operator_id` bigint DEFAULT NULL COMMENT '收货人 ID',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_no` (`order_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_supplier_id` (`supplier_id`),
  KEY `idx_order_date` (`order_date`),
  KEY `idx_status` (`status`),
  KEY `idx_payment_status` (`payment_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='采购订单表';

-- 13. purchase_plan - 采购计划
DROP TABLE IF EXISTS `purchase_plan`;
CREATE TABLE `purchase_plan` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `plan_no` varchar(50) NOT NULL COMMENT '计划单号',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `plan_type` enum('daily','weekly','monthly','quarterly','yearly') DEFAULT 'monthly' COMMENT '计划类型',
  `plan_date` date DEFAULT NULL COMMENT '计划日期',
  `start_date` date DEFAULT NULL COMMENT '开始日期',
  `end_date` date DEFAULT NULL COMMENT '结束日期',
  `planned_amount` decimal(15,2) DEFAULT '0.00' COMMENT '计划采购金额',
  `budget` decimal(15,2) DEFAULT '0.00' COMMENT '预算金额',
  `actual_amount` decimal(15,2) DEFAULT '0.00' COMMENT '实际采购金额',
  `completion_rate` decimal(5,2) DEFAULT '0.00' COMMENT '完成率',
  `status` enum('draft','approved','in_progress','completed','cancelled') DEFAULT 'draft' COMMENT '计划状态',
  `priority` enum('low','medium','high','urgent') DEFAULT 'medium' COMMENT '优先级',
  `creator_id` bigint DEFAULT NULL COMMENT '创建人 ID',
  `approver_id` bigint DEFAULT NULL COMMENT '审批人 ID',
  `approve_time` datetime DEFAULT NULL COMMENT '审批时间',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_plan_no` (`plan_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_plan_date` (`plan_date`),
  KEY `idx_plan_type` (`plan_type`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='采购计划表';

-- 14. purchase_check - 采购验收
DROP TABLE IF EXISTS `purchase_check`;
CREATE TABLE `purchase_check` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `check_no` varchar(50) NOT NULL COMMENT '验收单号',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `order_id` bigint NOT NULL COMMENT '采购订单 ID',
  `supplier_id` bigint NOT NULL COMMENT '供应商 ID',
  `warehouse_id` bigint DEFAULT NULL COMMENT '验收仓库 ID',
  `check_date` datetime DEFAULT NULL COMMENT '验收日期',
  `check_result` enum('qualified','unqualified','partial') DEFAULT 'qualified' COMMENT '验收结果',
  `total_quantity` decimal(10,2) DEFAULT '0.00' COMMENT '验收总数量',
  `qualified_quantity` decimal(10,2) DEFAULT '0.00' COMMENT '合格数量',
  `unqualified_quantity` decimal(10,2) DEFAULT '0.00' COMMENT '不合格数量',
  `qualified_amount` decimal(15,2) DEFAULT '0.00' COMMENT '合格金额',
  `unqualified_amount` decimal(15,2) DEFAULT '0.00' COMMENT '不合格金额',
  `defect_rate` decimal(5,2) DEFAULT '0.00' COMMENT '次品率',
  `checker_id` bigint DEFAULT NULL COMMENT '验收人 ID',
  `quality_inspector_id` bigint DEFAULT NULL COMMENT '质检员 ID',
  `inspection_report` text COMMENT '质检报告',
  `unqualified_reason` text COMMENT '不合格原因',
  `handle_method` enum('return','exchange','discount','scrap') DEFAULT 'return' COMMENT '处理方式',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_check_no` (`check_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_supplier_id` (`supplier_id`),
  KEY `idx_check_date` (`check_date`),
  KEY `idx_check_result` (`check_result`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='采购验收表';

-- 15. purchase_refund - 采购退款
DROP TABLE IF EXISTS `purchase_refund`;
CREATE TABLE `purchase_refund` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `refund_no` varchar(50) NOT NULL COMMENT '退款单号',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `order_id` bigint NOT NULL COMMENT '采购订单 ID',
  `check_id` bigint DEFAULT NULL COMMENT '验收单 ID',
  `supplier_id` bigint NOT NULL COMMENT '供应商 ID',
  `refund_amount` decimal(15,2) NOT NULL COMMENT '退款金额',
  `refund_quantity` decimal(10,2) DEFAULT '0.00' COMMENT '退款数量',
  `reason` enum('quality','damage','wrong','expired','other') NOT NULL COMMENT '退款原因',
  `reason_detail` text COMMENT '原因详情',
  `status` enum('pending','approved','processing','completed','rejected','cancelled') DEFAULT 'pending' COMMENT '退款状态',
  `applicant_id` bigint DEFAULT NULL COMMENT '申请人 ID',
  `approver_id` bigint DEFAULT NULL COMMENT '审批人 ID',
  `approve_time` datetime DEFAULT NULL COMMENT '审批时间',
  `refund_method` enum('original','bank','cash') DEFAULT 'original' COMMENT '退款方式',
  `refund_account` varchar(50) DEFAULT NULL COMMENT '退款账号',
  `refund_time` datetime DEFAULT NULL COMMENT '退款时间',
  `evidence` text COMMENT '凭证（图片/文件）',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_refund_no` (`refund_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_supplier_id` (`supplier_id`),
  KEY `idx_status` (`status`),
  KEY `idx_reason` (`reason`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='采购退款表';

-- 16. supplier_evaluation - 供应商评价
DROP TABLE IF EXISTS `supplier_evaluation`;
CREATE TABLE `supplier_evaluation` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `supplier_id` bigint NOT NULL COMMENT '供应商 ID',
  `evaluation_date` date NOT NULL COMMENT '评价日期',
  `evaluation_period` varchar(50) DEFAULT NULL COMMENT '评价周期',
  `quality_score` decimal(3,2) DEFAULT '0.00' COMMENT '质量评分（1-5）',
  `delivery_score` decimal(3,2) DEFAULT '0.00' COMMENT '交货评分（1-5）',
  `price_score` decimal(3,2) DEFAULT '0.00' COMMENT '价格评分（1-5）',
  `service_score` decimal(3,2) DEFAULT '0.00' COMMENT '服务评分（1-5）',
  `cooperation_score` decimal(3,2) DEFAULT '0.00' COMMENT '配合度评分（1-5）',
  `total_score` decimal(3,2) DEFAULT '0.00' COMMENT '总分',
  `evaluation_level` enum('A','B','C','D') DEFAULT 'C' COMMENT '评价等级',
  `order_count` int DEFAULT '0' COMMENT '订单数量',
  `qualified_rate` decimal(5,2) DEFAULT '0.00' COMMENT '合格率',
  `on_time_rate` decimal(5,2) DEFAULT '0.00' COMMENT '准时交货率',
  `return_rate` decimal(5,2) DEFAULT '0.00' COMMENT '退货率',
  `complaint_count` int DEFAULT '0' COMMENT '投诉次数',
  `evaluator_id` bigint DEFAULT NULL COMMENT '评价人 ID',
  `evaluation_report` text COMMENT '评价报告',
  `improvement_suggestion` text COMMENT '改进建议',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_supplier_id` (`supplier_id`),
  KEY `idx_evaluation_date` (`evaluation_date`),
  KEY `idx_evaluation_level` (`evaluation_level`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='供应商评价表';

-- 17. purchase_report - 采购报表
DROP TABLE IF EXISTS `purchase_report`;
CREATE TABLE `purchase_report` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `report_date` date NOT NULL COMMENT '报表日期',
  `report_type` enum('daily','weekly','monthly','quarterly','yearly') NOT NULL COMMENT '报表类型',
  `total_amount` decimal(15,2) DEFAULT '0.00' COMMENT '采购总金额',
  `order_count` int DEFAULT '0' COMMENT '订单数量',
  `supplier_count` int DEFAULT '0' COMMENT '供应商数量',
  `qualified_rate` decimal(5,2) DEFAULT '0.00' COMMENT '合格率',
  `on_time_rate` decimal(5,2) DEFAULT '0.00' COMMENT '准时率',
  `return_rate` decimal(5,2) DEFAULT '0.00' COMMENT '退货率',
  `top_supplier_id` bigint DEFAULT NULL COMMENT 'Top1 供应商 ID',
  `top_supplier_amount` decimal(15,2) DEFAULT '0.00' COMMENT 'Top1 供应商金额',
  `category_breakdown` json DEFAULT NULL COMMENT '品类分布（JSON）',
  `trend_data` json DEFAULT NULL COMMENT '趋势数据（JSON）',
  `anomaly_description` text COMMENT '异常说明',
  `creator_id` bigint DEFAULT NULL COMMENT '创建人 ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_report_date` (`report_date`),
  KEY `idx_report_type` (`report_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='采购报表表';

-- ============================================================
-- 三、销售管理相关表（6 个）
-- ============================================================

-- 18. sales_statistics - 销售统计
DROP TABLE IF EXISTS `sales_statistics`;
CREATE TABLE `sales_statistics` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `stat_date` date NOT NULL COMMENT '统计日期',
  `stat_type` enum('daily','weekly','monthly','quarterly','yearly') NOT NULL COMMENT '统计类型',
  `total_sales` decimal(15,2) DEFAULT '0.00' COMMENT '销售总额',
  `order_count` int DEFAULT '0' COMMENT '订单数量',
  `product_count` int DEFAULT '0' COMMENT '商品数量',
  `customer_count` int DEFAULT '0' COMMENT '客户数量',
  `avg_order_value` decimal(10,2) DEFAULT '0.00' COMMENT '客单价',
  `refund_count` int DEFAULT '0' COMMENT '退款订单数',
  `refund_amount` decimal(15,2) DEFAULT '0.00' COMMENT '退款金额',
  `net_sales` decimal(15,2) DEFAULT '0.00' COMMENT '净销售额',
  `gross_profit` decimal(15,2) DEFAULT '0.00' COMMENT '毛利润',
  `profit_rate` decimal(5,2) DEFAULT '0.00' COMMENT '利润率',
  `top_product_id` bigint DEFAULT NULL COMMENT '销量第一商品 ID',
  `top_product_sales` decimal(15,2) DEFAULT '0.00' COMMENT '销量第一商品销售额',
  `channel_breakdown` json DEFAULT NULL COMMENT '渠道分布（JSON）',
  `category_breakdown` json DEFAULT NULL COMMENT '品类分布（JSON）',
  `region_breakdown` json DEFAULT NULL COMMENT '区域分布（JSON）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_merchant_date_type` (`merchant_id`,`stat_date`,`stat_type`),
  KEY `idx_stat_date` (`stat_date`),
  KEY `idx_stat_type` (`stat_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='销售统计表';

-- 19. sales_analysis - 销售分析
DROP TABLE IF EXISTS `sales_analysis`;
CREATE TABLE `sales_analysis` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `analysis_date` date NOT NULL COMMENT '分析日期',
  `analysis_type` enum('category','product','region','channel','customer') NOT NULL COMMENT '分析维度',
  `category_id` bigint DEFAULT NULL COMMENT '品类 ID',
  `product_id` bigint DEFAULT NULL COMMENT '商品 ID',
  `region_code` varchar(20) DEFAULT NULL COMMENT '区域代码',
  `channel` varchar(50) DEFAULT NULL COMMENT '渠道',
  `customer_id` bigint DEFAULT NULL COMMENT '客户 ID',
  `sales_amount` decimal(15,2) DEFAULT '0.00' COMMENT '销售金额',
  `sales_quantity` decimal(10,2) DEFAULT '0.00' COMMENT '销售数量',
  `order_count` int DEFAULT '0' COMMENT '订单数',
  `customer_count` int DEFAULT '0' COMMENT '客户数',
  `avg_price` decimal(10,2) DEFAULT '0.00' COMMENT '平均价格',
  `gross_profit` decimal(15,2) DEFAULT '0.00' COMMENT '毛利润',
  `profit_rate` decimal(5,2) DEFAULT '0.00' COMMENT '利润率',
  `growth_rate` decimal(5,2) DEFAULT '0.00' COMMENT '增长率',
  `market_share` decimal(5,2) DEFAULT '0.00' COMMENT '市场份额',
  `ranking` int DEFAULT '0' COMMENT '排名',
  `trend` enum('up','down','stable') DEFAULT 'stable' COMMENT '趋势',
  `analysis_result` text COMMENT '分析结论',
  `suggestion` text COMMENT '建议',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_analysis_date` (`analysis_date`),
  KEY `idx_analysis_type` (`analysis_type`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_ranking` (`ranking`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='销售分析表';

-- 20. sales_ranking - 销量排行
DROP TABLE IF EXISTS `sales_ranking`;
CREATE TABLE `sales_ranking` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `ranking_date` date NOT NULL COMMENT '排行日期',
  `ranking_type` enum('daily','weekly','monthly','quarterly','yearly') NOT NULL COMMENT '排行类型',
  `category` enum('product','medicine','consumable') NOT NULL COMMENT '排行类别',
  `product_id` bigint DEFAULT NULL COMMENT '商品 ID',
  `medicine_id` bigint DEFAULT NULL COMMENT '药品 ID',
  `consumable_id` bigint DEFAULT NULL COMMENT '耗材 ID',
  `ranking` int NOT NULL COMMENT '排名',
  `sales_count` decimal(10,2) DEFAULT '0.00' COMMENT '销售数量',
  `sales_amount` decimal(15,2) DEFAULT '0.00' COMMENT '销售金额',
  `sales_profit` decimal(15,2) DEFAULT '0.00' COMMENT '销售利润',
  `order_count` int DEFAULT '0' COMMENT '订单数',
  `customer_count` int DEFAULT '0' COMMENT '客户数',
  `inventory_count` decimal(10,2) DEFAULT '0.00' COMMENT '库存数量',
  `conversion_rate` decimal(5,2) DEFAULT '0.00' COMMENT '转化率',
  `growth_rate` decimal(5,2) DEFAULT '0.00' COMMENT '增长率',
  `previous_ranking` int DEFAULT '0' COMMENT '上期排名',
  `ranking_change` int DEFAULT '0' COMMENT '排名变化',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_ranking_date` (`ranking_date`),
  KEY `idx_ranking_type` (`ranking_type`),
  KEY `idx_category` (`category`),
  KEY `idx_ranking` (`ranking`),
  KEY `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='销量排行表';

-- 21. sales_discount - 销售优惠
DROP TABLE IF EXISTS `sales_discount`;
CREATE TABLE `sales_discount` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `discount_name` varchar(100) NOT NULL COMMENT '优惠名称',
  `discount_code` varchar(50) DEFAULT NULL COMMENT '优惠代码',
  `discount_type` enum('percentage','fixed','buy_get','bundle') NOT NULL COMMENT '优惠类型',
  `discount_value` decimal(10,2) NOT NULL COMMENT '优惠值（百分比或金额）',
  `min_amount` decimal(15,2) DEFAULT '0.00' COMMENT '最低消费金额',
  `max_discount` decimal(15,2) DEFAULT '0.00' COMMENT '最大优惠金额',
  `applicable_products` json DEFAULT NULL COMMENT '适用商品（JSON 数组）',
  `applicable_categories` json DEFAULT NULL COMMENT '适用品类（JSON 数组）',
  `user_limit` int DEFAULT '0' COMMENT '每人限用次数（0 为不限）',
  `total_limit` int DEFAULT '0' COMMENT '总限用次数（0 为不限）',
  `used_count` int DEFAULT '0' COMMENT '已使用次数',
  `start_time` datetime DEFAULT NULL COMMENT '开始时间',
  `end_time` datetime DEFAULT NULL COMMENT '结束时间',
  `status` enum('draft','active','paused','expired','exhausted') DEFAULT 'draft' COMMENT '优惠状态',
  `description` text COMMENT '优惠说明',
  `rules` text COMMENT '优惠规则',
  `creator_id` bigint DEFAULT NULL COMMENT '创建人 ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_discount_code` (`discount_code`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_discount_type` (`discount_type`),
  KEY `idx_status` (`status`),
  KEY `idx_time_range` (`start_time`,`end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='销售优惠表';

-- 22. sales_ledger - 销售台账
DROP TABLE IF EXISTS `sales_ledger`;
CREATE TABLE `sales_ledger` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `order_id` bigint NOT NULL COMMENT '订单 ID',
  `order_no` varchar(50) NOT NULL COMMENT '订单号',
  `order_date` datetime DEFAULT NULL COMMENT '订单日期',
  `sales_amount` decimal(15,2) NOT NULL COMMENT '销售金额',
  `cost_amount` decimal(15,2) DEFAULT '0.00' COMMENT '成本金额',
  `discount_amount` decimal(15,2) DEFAULT '0.00' COMMENT '优惠金额',
  `freight_amount` decimal(15,2) DEFAULT '0.00' COMMENT '运费',
  `tax_amount` decimal(15,2) DEFAULT '0.00' COMMENT '税额',
  `profit` decimal(15,2) DEFAULT '0.00' COMMENT '利润',
  `profit_rate` decimal(5,2) DEFAULT '0.00' COMMENT '利润率',
  `payment_method` enum('cash','card','wechat','alipay','other') DEFAULT 'other' COMMENT '支付方式',
  `payment_status` enum('unpaid','partial','paid','refunded') DEFAULT 'unpaid' COMMENT '支付状态',
  `customer_id` bigint DEFAULT NULL COMMENT '客户 ID',
  `customer_type` enum('individual','enterprise') DEFAULT 'individual' COMMENT '客户类型',
  `salesperson_id` bigint DEFAULT NULL COMMENT '销售员 ID',
  `department` varchar(50) DEFAULT NULL COMMENT '部门',
  `commission` decimal(10,2) DEFAULT '0.00' COMMENT '提成',
  `commission_rate` decimal(5,2) DEFAULT '0.00' COMMENT '提成比例',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_order_no` (`order_no`),
  KEY `idx_order_date` (`order_date`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_salesperson_id` (`salesperson_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='销售台账表';

-- 23. sales_exception - 销售异常
DROP TABLE IF EXISTS `sales_exception`;
CREATE TABLE `sales_exception` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `order_id` bigint DEFAULT NULL COMMENT '订单 ID',
  `order_no` varchar(50) DEFAULT NULL COMMENT '订单号',
  `exception_type` enum('refund','complaint','fraud','abnormal','risk') NOT NULL COMMENT '异常类型',
  `exception_level` enum('low','medium','high','critical') DEFAULT 'medium' COMMENT '异常等级',
  `exception_description` text NOT NULL COMMENT '异常描述',
  `evidence` text COMMENT '凭证',
  `status` enum('pending','investigating','resolved','closed','ignored') DEFAULT 'pending' COMMENT '处理状态',
  `handler_id` bigint DEFAULT NULL COMMENT '处理人 ID',
  `handle_time` datetime DEFAULT NULL COMMENT '处理时间',
  `handle_result` text COMMENT '处理结果',
  `impact_amount` decimal(15,2) DEFAULT '0.00' COMMENT '影响金额',
  `customer_id` bigint DEFAULT NULL COMMENT '客户 ID',
  `product_id` bigint DEFAULT NULL COMMENT '商品 ID',
  `salesperson_id` bigint DEFAULT NULL COMMENT '销售员 ID',
  `risk_score` decimal(5,2) DEFAULT '0.00' COMMENT '风险评分',
  `auto_detected` tinyint DEFAULT '0' COMMENT '是否自动检测 0-手动 1-自动',
  `detection_rule` varchar(100) DEFAULT NULL COMMENT '检测规则',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_exception_type` (`exception_type`),
  KEY `idx_exception_level` (`exception_level`),
  KEY `idx_status` (`status`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='销售异常表';

-- ============================================================
-- 四、仓储管理相关表（7 个）
-- ============================================================

-- 24. warehouse - 仓库信息
DROP TABLE IF EXISTS `warehouse`;
CREATE TABLE `warehouse` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `name` varchar(100) NOT NULL COMMENT '仓库名称',
  `code` varchar(50) DEFAULT NULL COMMENT '仓库编码',
  `type` enum('general','cold','hazardous','bonded') DEFAULT 'general' COMMENT '仓库类型',
  `address` varchar(255) DEFAULT NULL COMMENT '仓库地址',
  `province` varchar(50) DEFAULT NULL COMMENT '省份',
  `city` varchar(50) DEFAULT NULL COMMENT '城市',
  `district` varchar(50) DEFAULT NULL COMMENT '区县',
  `longitude` decimal(10,6) DEFAULT NULL COMMENT '经度',
  `latitude` decimal(10,6) DEFAULT NULL COMMENT '纬度',
  `area` decimal(10,2) DEFAULT '0.00' COMMENT '面积（平方米）',
  `capacity` decimal(10,2) DEFAULT '0.00' COMMENT '库容',
  `current_stock` decimal(10,2) DEFAULT '0.00' COMMENT '当前库存',
  `utilization_rate` decimal(5,2) DEFAULT '0.00' COMMENT '利用率',
  `temperature_range` varchar(50) DEFAULT NULL COMMENT '温度范围',
  `humidity_range` varchar(50) DEFAULT NULL COMMENT '湿度范围',
  `manager_id` bigint DEFAULT NULL COMMENT '管理员 ID',
  `contact_phone` varchar(20) DEFAULT NULL COMMENT '联系电话',
  `operating_hours` varchar(100) DEFAULT NULL COMMENT '营业时间',
  `facilities` json DEFAULT NULL COMMENT '设施配置（JSON）',
  `certifications` json DEFAULT NULL COMMENT '资质认证（JSON）',
  `status` enum('active','inactive','maintenance') DEFAULT 'active' COMMENT '仓库状态',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_type` (`type`),
  KEY `idx_status` (`status`),
  KEY `idx_city` (`city`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='仓库信息表';

-- 25. warehouse_zone - 仓库分区
DROP TABLE IF EXISTS `warehouse_zone`;
CREATE TABLE `warehouse_zone` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `warehouse_id` bigint NOT NULL COMMENT '仓库 ID',
  `zone_name` varchar(100) NOT NULL COMMENT '分区名称',
  `zone_code` varchar(50) DEFAULT NULL COMMENT '分区编码',
  `zone_type` enum('storage','picking','packing','shipping','receiving','return') DEFAULT 'storage' COMMENT '分区类型',
  `temperature_requirement` varchar(50) DEFAULT NULL COMMENT '温度要求',
  `area` decimal(10,2) DEFAULT '0.00' COMMENT '分区面积',
  `capacity` decimal(10,2) DEFAULT '0.00' COMMENT '分区库容',
  `current_stock` decimal(10,2) DEFAULT '0.00' COMMENT '当前库存',
  `floor` int DEFAULT '1' COMMENT '楼层',
  `sort_order` int DEFAULT '0' COMMENT '排序',
  `status` enum('active','inactive') DEFAULT 'active' COMMENT '分区状态',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_zone_code` (`zone_code`),
  KEY `idx_warehouse_id` (`warehouse_id`),
  KEY `idx_zone_type` (`zone_type`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='仓库分区表';

-- 26. warehouse_shelf - 货架信息
DROP TABLE IF EXISTS `warehouse_shelf`;
CREATE TABLE `warehouse_shelf` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `warehouse_id` bigint NOT NULL COMMENT '仓库 ID',
  `zone_id` bigint DEFAULT NULL COMMENT '分区 ID',
  `shelf_no` varchar(50) NOT NULL COMMENT '货架编号',
  `shelf_type` enum('pallet','flow','drive_in','cantilever','mezzanine') DEFAULT 'pallet' COMMENT '货架类型',
  `layers` int DEFAULT '1' COMMENT '层数',
  `length` decimal(10,2) DEFAULT '0.00' COMMENT '长度（厘米）',
  `width` decimal(10,2) DEFAULT '0.00' COMMENT '宽度（厘米）',
  `height` decimal(10,2) DEFAULT '0.00' COMMENT '高度（厘米）',
  `capacity` decimal(10,2) DEFAULT '0.00' COMMENT '承重（千克）',
  `current_load` decimal(10,2) DEFAULT '0.00' COMMENT '当前负载',
  `load_rate` decimal(5,2) DEFAULT '0.00' COMMENT '负载率',
  `location_x` decimal(10,2) DEFAULT '0.00' COMMENT 'X 坐标',
  `location_y` decimal(10,2) DEFAULT '0.00' COMMENT 'Y 坐标',
  `status` enum('active','inactive','maintenance') DEFAULT 'active' COMMENT '货架状态',
  `last_check_date` date DEFAULT NULL COMMENT '最后检查日期',
  `next_check_date` date DEFAULT NULL COMMENT '下次检查日期',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_shelf_no` (`shelf_no`),
  KEY `idx_warehouse_id` (`warehouse_id`),
  KEY `idx_zone_id` (`zone_id`),
  KEY `idx_shelf_type` (`shelf_type`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='货架信息表';

-- 27. warehouse_location - 库存定位
DROP TABLE IF EXISTS `warehouse_location`;
CREATE TABLE `warehouse_location` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `warehouse_id` bigint NOT NULL COMMENT '仓库 ID',
  `zone_id` bigint DEFAULT NULL COMMENT '分区 ID',
  `shelf_id` bigint DEFAULT NULL COMMENT '货架 ID',
  `layer` int DEFAULT '1' COMMENT '层号',
  `position` varchar(20) DEFAULT NULL COMMENT '位置号',
  `location_code` varchar(50) NOT NULL COMMENT '库位编码',
  `product_id` bigint DEFAULT NULL COMMENT '商品 ID',
  `medicine_id` bigint DEFAULT NULL COMMENT '药品 ID',
  `consumable_id` bigint DEFAULT NULL COMMENT '耗材 ID',
  `batch_no` varchar(50) DEFAULT NULL COMMENT '批次号',
  `quantity` decimal(10,2) DEFAULT '0.00' COMMENT '库存数量',
  `locked_quantity` decimal(10,2) DEFAULT '0.00' COMMENT '锁定数量',
  `max_quantity` decimal(10,2) DEFAULT '0.00' COMMENT '最大容量',
  `utilization_rate` decimal(5,2) DEFAULT '0.00' COMMENT '利用率',
  `put_date` datetime DEFAULT NULL COMMENT '上架日期',
  `expiry_date` date DEFAULT NULL COMMENT '有效期',
  `status` enum('empty','occupied','reserved') DEFAULT 'empty' COMMENT '库位状态',
  `priority` int DEFAULT '0' COMMENT '优先级（数字越小优先级越高）',
  `last_pick_date` datetime DEFAULT NULL COMMENT '最后拣货日期',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_location_code` (`location_code`),
  KEY `idx_warehouse_id` (`warehouse_id`),
  KEY `idx_zone_id` (`zone_id`),
  KEY `idx_shelf_id` (`shelf_id`),
  KEY `idx_product_id` (`product_id`),
  KEY `idx_status` (`status`),
  KEY `idx_expiry_date` (`expiry_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='库存定位表';

-- 28. warehouse_staff - 仓储人员
DROP TABLE IF EXISTS `warehouse_staff`;
CREATE TABLE `warehouse_staff` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `warehouse_id` bigint DEFAULT NULL COMMENT '仓库 ID',
  `staff_name` varchar(50) NOT NULL COMMENT '姓名',
  `staff_no` varchar(50) DEFAULT NULL COMMENT '工号',
  `position` enum('manager','supervisor','picker','packer','checker','driver','other') DEFAULT 'other' COMMENT '职位',
  `department` varchar(50) DEFAULT NULL COMMENT '部门',
  `phone` varchar(20) DEFAULT NULL COMMENT '电话',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `entry_date` date DEFAULT NULL COMMENT '入职日期',
  `certifications` json DEFAULT NULL COMMENT '资质证书（JSON）',
  `shift_type` enum('day','night','flexible') DEFAULT 'day' COMMENT '班次类型',
  `work_area` varchar(100) DEFAULT NULL COMMENT '工作区域',
  `performance_score` decimal(5,2) DEFAULT '0.00' COMMENT '绩效评分',
  `task_count` int DEFAULT '0' COMMENT '任务数量',
  `completed_count` int DEFAULT '0' COMMENT '完成任务数',
  `error_rate` decimal(5,2) DEFAULT '0.00' COMMENT '差错率',
  `efficiency` decimal(5,2) DEFAULT '0.00' COMMENT '效率指数',
  `status` enum('active','inactive','on_leave','resigned') DEFAULT 'active' COMMENT '员工状态',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_staff_no` (`staff_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_warehouse_id` (`warehouse_id`),
  KEY `idx_position` (`position`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='仓储人员表';

-- 29. warehouse_equipment - 仓储设备
DROP TABLE IF EXISTS `warehouse_equipment`;
CREATE TABLE `warehouse_equipment` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `warehouse_id` bigint DEFAULT NULL COMMENT '仓库 ID',
  `equipment_name` varchar(100) NOT NULL COMMENT '设备名称',
  `equipment_code` varchar(50) DEFAULT NULL COMMENT '设备编码',
  `type` enum('forklift','pallet_truck','conveyor','sorter','robot','scanner','other') DEFAULT 'other' COMMENT '设备类型',
  `brand` varchar(100) DEFAULT NULL COMMENT '品牌',
  `model` varchar(100) DEFAULT NULL COMMENT '型号',
  `serial_no` varchar(100) DEFAULT NULL COMMENT '序列号',
  `purchase_date` date DEFAULT NULL COMMENT '购买日期',
  `purchase_price` decimal(15,2) DEFAULT '0.00' COMMENT '购买价格',
  `supplier` varchar(200) DEFAULT NULL COMMENT '供应商',
  `warranty_period` int DEFAULT '0' COMMENT '保修期（月）',
  `warranty_expiry` date DEFAULT NULL COMMENT '保修到期日期',
  `last_maintenance` date DEFAULT NULL COMMENT '最后维护日期',
  `next_maintenance` date DEFAULT NULL COMMENT '下次维护日期',
  `maintenance_cycle` int DEFAULT '0' COMMENT '维护周期（天）',
  `operating_hours` decimal(10,2) DEFAULT '0.00' COMMENT '运行时长',
  `fuel_level` decimal(5,2) DEFAULT '0.00' COMMENT '燃料/电量',
  `status` enum('available','in_use','maintenance','broken','scrapped') DEFAULT 'available' COMMENT '设备状态',
  `operator_id` bigint DEFAULT NULL COMMENT '操作员 ID',
  `location` varchar(255) DEFAULT NULL COMMENT '当前位置',
  `specifications` json DEFAULT NULL COMMENT '规格参数（JSON）',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_equipment_code` (`equipment_code`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_warehouse_id` (`warehouse_id`),
  KEY `idx_type` (`type`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='仓储设备表';

-- 30. cold_chain_temperature - 冷链温度
DROP TABLE IF EXISTS `cold_chain_temperature`;
CREATE TABLE `cold_chain_temperature` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `warehouse_id` bigint NOT NULL COMMENT '仓库 ID',
  `zone_id` bigint DEFAULT NULL COMMENT '分区 ID',
  `device_id` bigint DEFAULT NULL COMMENT '设备 ID',
  `device_code` varchar(50) DEFAULT NULL COMMENT '设备编码',
  `temperature` decimal(5,2) NOT NULL COMMENT '温度值',
  `humidity` decimal(5,2) DEFAULT NULL COMMENT '湿度值',
  `min_temperature` decimal(5,2) DEFAULT NULL COMMENT '最低温度要求',
  `max_temperature` decimal(5,2) DEFAULT NULL COMMENT '最高温度要求',
  `min_humidity` decimal(5,2) DEFAULT NULL COMMENT '最低湿度要求',
  `max_humidity` decimal(5,2) DEFAULT NULL COMMENT '最高湿度要求',
  `status` enum('normal','warning','alarm') DEFAULT 'normal' COMMENT '状态',
  `warning_type` enum('high_temp','low_temp','high_humidity','low_humidity','device_offline') DEFAULT NULL COMMENT '告警类型',
  `alert_sent` tinyint DEFAULT '0' COMMENT '是否已发送告警',
  `handler_id` bigint DEFAULT NULL COMMENT '处理人 ID',
  `handle_time` datetime DEFAULT NULL COMMENT '处理时间',
  `handle_remark` text COMMENT '处理备注',
  `recorded_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '记录时间',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_warehouse_id` (`warehouse_id`),
  KEY `idx_zone_id` (`zone_id`),
  KEY `idx_device_id` (`device_id`),
  KEY `idx_status` (`status`),
  KEY `idx_recorded_at` (`recorded_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='冷链温度记录表'
PARTITION BY RANGE (TO_DAYS(recorded_at)) (
  PARTITION p202601 VALUES LESS THAN (TO_DAYS('2026-02-01')),
  PARTITION p202602 VALUES LESS THAN (TO_DAYS('2026-03-01')),
  PARTITION p202603 VALUES LESS THAN (TO_DAYS('2026-04-01')),
  PARTITION p202604 VALUES LESS THAN (TO_DAYS('2026-05-01')),
  PARTITION p202605 VALUES LESS THAN (TO_DAYS('2026-06-01')),
  PARTITION p202606 VALUES LESS THAN (TO_DAYS('2026-07-01')),
  PARTITION p_future VALUES LESS THAN MAXVALUE
);

-- ============================================================
-- 五、财务管理相关表（9 个）
-- ============================================================

-- 31. finance_reconciliation - 营收对账
DROP TABLE IF EXISTS `finance_reconciliation`;
CREATE TABLE `finance_reconciliation` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `reconciliation_no` varchar(50) NOT NULL COMMENT '对账单号',
  `reconciliation_date` date NOT NULL COMMENT '对账日期',
  `reconciliation_type` enum('daily','weekly','monthly','special') DEFAULT 'monthly' COMMENT '对账类型',
  `channel` enum('online','offline','wechat','alipay','bank','cash','all') NOT NULL COMMENT '对账渠道',
  `start_date` date DEFAULT NULL COMMENT '开始日期',
  `end_date` date DEFAULT NULL COMMENT '结束日期',
  `system_amount` decimal(15,2) DEFAULT '0.00' COMMENT '系统金额',
  `bank_amount` decimal(15,2) DEFAULT '0.00' COMMENT '银行金额',
  `difference_amount` decimal(15,2) DEFAULT '0.00' COMMENT '差异金额',
  `order_count` int DEFAULT '0' COMMENT '订单数量',
  `refund_count` int DEFAULT '0' COMMENT '退款数量',
  `refund_amount` decimal(15,2) DEFAULT '0.00' COMMENT '退款金额',
  `fee_amount` decimal(15,2) DEFAULT '0.00' COMMENT '手续费',
  `net_amount` decimal(15,2) DEFAULT '0.00' COMMENT '净额',
  `status` enum('pending','in_progress','matched','unmatched','completed') DEFAULT 'pending' COMMENT '对账状态',
  `discrepancy_reason` text COMMENT '差异原因',
  `reconciler_id` bigint DEFAULT NULL COMMENT '对账人 ID',
  `reviewer_id` bigint DEFAULT NULL COMMENT '复核人 ID',
  `review_time` datetime DEFAULT NULL COMMENT '复核时间',
  `attachment` text COMMENT '附件',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_reconciliation_no` (`reconciliation_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_reconciliation_date` (`reconciliation_date`),
  KEY `idx_channel` (`channel`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='营收对账表';

-- 32. finance_cost - 成本核算
DROP TABLE IF EXISTS `finance_cost`;
CREATE TABLE `finance_cost` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `cost_no` varchar(50) DEFAULT NULL COMMENT '成本单号',
  `cost_type` enum('purchase','storage','labor','transport','marketing','management','tax','other') NOT NULL COMMENT '成本类型',
  `cost_item` varchar(100) NOT NULL COMMENT '成本项目',
  `cost_amount` decimal(15,2) NOT NULL COMMENT '成本金额',
  `cost_date` date DEFAULT NULL COMMENT '成本日期',
  `allocation_object` enum('product','category','order','department','all') DEFAULT 'all' COMMENT '分摊对象',
  `allocation_object_id` bigint DEFAULT NULL COMMENT '分摊对象 ID',
  `allocated_amount` decimal(15,2) DEFAULT '0.00' COMMENT '分摊金额',
  `allocation_rate` decimal(5,2) DEFAULT '0.00' COMMENT '分摊比例',
  `department` varchar(50) DEFAULT NULL COMMENT '归属部门',
  `project` varchar(100) DEFAULT NULL COMMENT '归属项目',
  `supplier_id` bigint DEFAULT NULL COMMENT '供应商 ID',
  `invoice_no` varchar(100) DEFAULT NULL COMMENT '发票号',
  `payment_status` enum('unpaid','partial','paid') DEFAULT 'unpaid' COMMENT '支付状态',
  `payment_date` datetime DEFAULT NULL COMMENT '支付日期',
  `approver_id` bigint DEFAULT NULL COMMENT '审批人 ID',
  `approve_time` datetime DEFAULT NULL COMMENT '审批时间',
  `attachment` text COMMENT '附件',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_cost_type` (`cost_type`),
  KEY `idx_cost_date` (`cost_date`),
  KEY `idx_department` (`department`),
  KEY `idx_supplier_id` (`supplier_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='成本核算表';

-- 33. finance_profit - 利润分析
DROP TABLE IF EXISTS `finance_profit`;
CREATE TABLE `finance_profit` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `profit_date` date NOT NULL COMMENT '利润日期',
  `profit_type` enum('daily','weekly','monthly','quarterly','yearly') NOT NULL COMMENT '利润类型',
  `start_date` date DEFAULT NULL COMMENT '开始日期',
  `end_date` date DEFAULT NULL COMMENT '结束日期',
  `revenue` decimal(15,2) DEFAULT '0.00' COMMENT '营业收入',
  `cost_of_goods_sold` decimal(15,2) DEFAULT '0.00' COMMENT '营业成本',
  `gross_profit` decimal(15,2) DEFAULT '0.00' COMMENT '毛利润',
  `gross_profit_rate` decimal(5,2) DEFAULT '0.00' COMMENT '毛利率',
  `operating_expense` decimal(15,2) DEFAULT '0.00' COMMENT '营业费用',
  `operating_profit` decimal(15,2) DEFAULT '0.00' COMMENT '营业利润',
  `operating_profit_rate` decimal(5,2) DEFAULT '0.00' COMMENT '营业利润率',
  `non_operating_income` decimal(15,2) DEFAULT '0.00' COMMENT '营业外收入',
  `non_operating_expense` decimal(15,2) DEFAULT '0.00' COMMENT '营业外支出',
  `total_profit` decimal(15,2) DEFAULT '0.00' COMMENT '利润总额',
  `income_tax` decimal(15,2) DEFAULT '0.00' COMMENT '所得税',
  `net_profit` decimal(15,2) DEFAULT '0.00' COMMENT '净利润',
  `net_profit_rate` decimal(5,2) DEFAULT '0.00' COMMENT '净利率',
  `yoy_revenue_growth` decimal(5,2) DEFAULT '0.00' COMMENT '营收同比增长',
  `yoy_profit_growth` decimal(5,2) DEFAULT '0.00' COMMENT '利润同比增长',
  `mom_revenue_growth` decimal(5,2) DEFAULT '0.00' COMMENT '营收环比增长',
  `mom_profit_growth` decimal(5,2) DEFAULT '0.00' COMMENT '利润环比增长',
  `breakdown` json DEFAULT NULL COMMENT '利润构成（JSON）',
  `analysis` text COMMENT '分析说明',
  `creator_id` bigint DEFAULT NULL COMMENT '创建人 ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_profit_date` (`profit_date`),
  KEY `idx_profit_type` (`profit_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='利润分析表';

-- 34. finance_expense - 费用管理
DROP TABLE IF EXISTS `finance_expense`;
CREATE TABLE `finance_expense` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `expense_no` varchar(50) DEFAULT NULL COMMENT '费用单号',
  `expense_type` enum('office','travel','entertainment','training','welfare','repair','utility','other') NOT NULL COMMENT '费用类型',
  `expense_item` varchar(100) NOT NULL COMMENT '费用项目',
  `amount` decimal(15,2) NOT NULL COMMENT '费用金额',
  `expense_date` date DEFAULT NULL COMMENT '费用日期',
  `department` varchar(50) DEFAULT NULL COMMENT '归属部门',
  `project` varchar(100) DEFAULT NULL COMMENT '归属项目',
  `applicant_id` bigint DEFAULT NULL COMMENT '申请人 ID',
  `approver_id` bigint DEFAULT NULL COMMENT '审批人 ID',
  `approve_status` enum('draft','pending','approved','rejected','paid') DEFAULT 'draft' COMMENT '审批状态',
  `approve_time` datetime DEFAULT NULL COMMENT '审批时间',
  `rejection_reason` text COMMENT '驳回原因',
  `payer_id` bigint DEFAULT NULL COMMENT '付款人 ID',
  `payment_date` datetime DEFAULT NULL COMMENT '付款日期',
  `payment_method` enum('cash','bank','wechat','alipay') DEFAULT 'bank' COMMENT '付款方式',
  `invoice_type` enum('none','ordinary','special','electronic') DEFAULT 'none' COMMENT '发票类型',
  `invoice_no` varchar(100) DEFAULT NULL COMMENT '发票号码',
  `attachment` text COMMENT '附件',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_expense_type` (`expense_type`),
  KEY `idx_expense_date` (`expense_date`),
  KEY `idx_department` (`department`),
  KEY `idx_approve_status` (`approve_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='费用管理表';

-- 35. finance_balance_sheet - 资产负债表
DROP TABLE IF EXISTS `finance_balance_sheet`;
CREATE TABLE `finance_balance_sheet` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `report_date` date NOT NULL COMMENT '报表日期',
  `report_type` enum('monthly','quarterly','yearly') NOT NULL COMMENT '报表类型',
  `total_assets` decimal(18,2) DEFAULT '0.00' COMMENT '资产总计',
  `current_assets` decimal(18,2) DEFAULT '0.00' COMMENT '流动资产',
  `cash` decimal(18,2) DEFAULT '0.00' COMMENT '货币资金',
  `accounts_receivable` decimal(18,2) DEFAULT '0.00' COMMENT '应收账款',
  `inventory` decimal(18,2) DEFAULT '0.00' COMMENT '存货',
  `prepayments` decimal(18,2) DEFAULT '0.00' COMMENT '预付款项',
  `other_current_assets` decimal(18,2) DEFAULT '0.00' COMMENT '其他流动资产',
  `non_current_assets` decimal(18,2) DEFAULT '0.00' COMMENT '非流动资产',
  `fixed_assets` decimal(18,2) DEFAULT '0.00' COMMENT '固定资产',
  `intangible_assets` decimal(18,2) DEFAULT '0.00' COMMENT '无形资产',
  `long_term_deferred_expenses` decimal(18,2) DEFAULT '0.00' COMMENT '长期待摊费用',
  `total_liabilities` decimal(18,2) DEFAULT '0.00' COMMENT '负债总计',
  `current_liabilities` decimal(18,2) DEFAULT '0.00' COMMENT '流动负债',
  `accounts_payable` decimal(18,2) DEFAULT '0.00' COMMENT '应付账款',
  `advance_from_customers` decimal(18,2) DEFAULT '0.00' COMMENT '预收款项',
  `employee_payables` decimal(18,2) DEFAULT '0.00' COMMENT '应付职工薪酬',
  `taxes_payable` decimal(18,2) DEFAULT '0.00' COMMENT '应交税费',
  `other_payables` decimal(18,2) DEFAULT '0.00' COMMENT '其他应付款',
  `non_current_liabilities` decimal(18,2) DEFAULT '0.00' COMMENT '非流动负债',
  `long_term_loans` decimal(18,2) DEFAULT '0.00' COMMENT '长期借款',
  `total_equity` decimal(18,2) DEFAULT '0.00' COMMENT '所有者权益总计',
  `paid_in_capital` decimal(18,2) DEFAULT '0.00' COMMENT '实收资本',
  `capital_reserve` decimal(18,2) DEFAULT '0.00' COMMENT '资本公积',
  `retained_earnings` decimal(18,2) DEFAULT '0.00' COMMENT '未分配利润',
  `current_ratio` decimal(5,2) DEFAULT '0.00' COMMENT '流动比率',
  `quick_ratio` decimal(5,2) DEFAULT '0.00' COMMENT '速动比率',
  `asset_liability_ratio` decimal(5,2) DEFAULT '0.00' COMMENT '资产负债率',
  `creator_id` bigint DEFAULT NULL COMMENT '创建人 ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_report_date` (`report_date`),
  KEY `idx_report_type` (`report_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资产负债表';

-- 36. finance_income_statement - 利润表
DROP TABLE IF EXISTS `finance_income_statement`;
CREATE TABLE `finance_income_statement` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `report_date` date NOT NULL COMMENT '报表日期',
  `report_type` enum('monthly','quarterly','yearly') NOT NULL COMMENT '报表类型',
  `start_date` date DEFAULT NULL COMMENT '开始日期',
  `end_date` date DEFAULT NULL COMMENT '结束日期',
  `revenue` decimal(18,2) DEFAULT '0.00' COMMENT '营业收入',
  `cost_of_goods_sold` decimal(18,2) DEFAULT '0.00' COMMENT '营业成本',
  `gross_profit` decimal(18,2) DEFAULT '0.00' COMMENT '毛利润',
  `tax_and_surcharges` decimal(18,2) DEFAULT '0.00' COMMENT '税金及附加',
  `selling_expense` decimal(18,2) DEFAULT '0.00' COMMENT '销售费用',
  `administrative_expense` decimal(18,2) DEFAULT '0.00' COMMENT '管理费用',
  `research_expense` decimal(18,2) DEFAULT '0.00' COMMENT '研发费用',
  `financial_expense` decimal(18,2) DEFAULT '0.00' COMMENT '财务费用',
  `operating_profit` decimal(18,2) DEFAULT '0.00' COMMENT '营业利润',
  `non_operating_income` decimal(18,2) DEFAULT '0.00' COMMENT '营业外收入',
  `non_operating_expense` decimal(18,2) DEFAULT '0.00' COMMENT '营业外支出',
  `total_profit` decimal(18,2) DEFAULT '0.00' COMMENT '利润总额',
  `income_tax` decimal(18,2) DEFAULT '0.00' COMMENT '所得税费用',
  `net_profit` decimal(18,2) DEFAULT '0.00' COMMENT '净利润',
  `yoy_revenue_growth` decimal(5,2) DEFAULT '0.00' COMMENT '营收同比增长率',
  `yoy_profit_growth` decimal(5,2) DEFAULT '0.00' COMMENT '利润同比增长率',
  `gross_profit_rate` decimal(5,2) DEFAULT '0.00' COMMENT '毛利率',
  `net_profit_rate` decimal(5,2) DEFAULT '0.00' COMMENT '净利率',
  `creator_id` bigint DEFAULT NULL COMMENT '创建人 ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_report_date` (`report_date`),
  KEY `idx_report_type` (`report_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='利润表';

-- 37. finance_cash_flow - 现金流量表
DROP TABLE IF EXISTS `finance_cash_flow`;
CREATE TABLE `finance_cash_flow` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `report_date` date NOT NULL COMMENT '报表日期',
  `report_type` enum('monthly','quarterly','yearly') NOT NULL COMMENT '报表类型',
  `start_date` date DEFAULT NULL COMMENT '开始日期',
  `end_date` date DEFAULT NULL COMMENT '结束日期',
  `cash_in_from_operations` decimal(18,2) DEFAULT '0.00' COMMENT '经营活动现金流入',
  `cash_out_from_operations` decimal(18,2) DEFAULT '0.00' COMMENT '经营活动现金流出',
  `net_cash_from_operations` decimal(18,2) DEFAULT '0.00' COMMENT '经营活动现金流量净额',
  `cash_in_from_investment` decimal(18,2) DEFAULT '0.00' COMMENT '投资活动现金流入',
  `cash_out_from_investment` decimal(18,2) DEFAULT '0.00' COMMENT '投资活动现金流出',
  `net_cash_from_investment` decimal(18,2) DEFAULT '0.00' COMMENT '投资活动现金流量净额',
  `cash_in_from_financing` decimal(18,2) DEFAULT '0.00' COMMENT '筹资活动现金流入',
  `cash_out_from_financing` decimal(18,2) DEFAULT '0.00' COMMENT '筹资活动现金流出',
  `net_cash_from_financing` decimal(18,2) DEFAULT '0.00' COMMENT '筹资活动现金流量净额',
  `net_increase_in_cash` decimal(18,2) DEFAULT '0.00' COMMENT '现金及现金等价物净增加额',
  `beginning_cash_balance` decimal(18,2) DEFAULT '0.00' COMMENT '期初现金余额',
  `ending_cash_balance` decimal(18,2) DEFAULT '0.00' COMMENT '期末现金余额',
  `cash_conversion_cycle` decimal(10,2) DEFAULT '0.00' COMMENT '现金循环周期',
  `free_cash_flow` decimal(18,2) DEFAULT '0.00' COMMENT '自由现金流',
  `analysis` text COMMENT '分析说明',
  `creator_id` bigint DEFAULT NULL COMMENT '创建人 ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_report_date` (`report_date`),
  KEY `idx_report_type` (`report_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='现金流量表';

-- 38. finance_invoice - 发票管理
DROP TABLE IF EXISTS `finance_invoice`;
CREATE TABLE `finance_invoice` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `invoice_no` varchar(100) NOT NULL COMMENT '发票号码',
  `invoice_code` varchar(100) DEFAULT NULL COMMENT '发票代码',
  `type` enum('special','ordinary','electronic','roll') NOT NULL COMMENT '发票类型',
  `amount` decimal(15,2) NOT NULL COMMENT '发票金额',
  `tax_amount` decimal(15,2) DEFAULT '0.00' COMMENT '税额',
  `total_amount` decimal(15,2) DEFAULT '0.00' COMMENT '价税合计',
  `tax_rate` decimal(5,2) DEFAULT '0.00' COMMENT '税率',
  `invoice_date` date DEFAULT NULL COMMENT '开票日期',
  `purchase_unit` varchar(200) DEFAULT NULL COMMENT '购买方',
  `purchase_tax_no` varchar(100) DEFAULT NULL COMMENT '购买方税号',
  `sale_unit` varchar(200) DEFAULT NULL COMMENT '销售方',
  `sale_tax_no` varchar(100) DEFAULT NULL COMMENT '销售方税号',
  `status` enum('draft','issued','delivered','cancelled','red_ink') DEFAULT 'draft' COMMENT '发票状态',
  `related_order_no` varchar(50) DEFAULT NULL COMMENT '关联订单号',
  `related_order_id` bigint DEFAULT NULL COMMENT '关联订单 ID',
  `customer_id` bigint DEFAULT NULL COMMENT '客户 ID',
  `applicant_id` bigint DEFAULT NULL COMMENT '申请人 ID',
  `issuer_id` bigint DEFAULT NULL COMMENT '开票人 ID',
  `issue_time` datetime DEFAULT NULL COMMENT '开票时间',
  `delivery_method` enum('email','mail','pickup') DEFAULT 'email' COMMENT '交付方式',
  `delivery_status` enum('pending','sent','received','returned') DEFAULT 'pending' COMMENT '交付状态',
  `delivery_time` datetime DEFAULT NULL COMMENT '交付时间',
  `recipient_email` varchar(100) DEFAULT NULL COMMENT '接收邮箱',
  `recipient_phone` varchar(20) DEFAULT NULL COMMENT '接收电话',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_invoice_no` (`invoice_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_type` (`type`),
  KEY `idx_invoice_date` (`invoice_date`),
  KEY `idx_status` (`status`),
  KEY `idx_customer_id` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='发票管理表';

-- 39. finance_tax - 税务申报
DROP TABLE IF EXISTS `finance_tax`;
CREATE TABLE `finance_tax` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `merchant_id` bigint NOT NULL COMMENT '商家 ID',
  `tax_type` enum('vat','income_tax','surcharge','stamp_duty','other') NOT NULL COMMENT '税种',
  `tax_period` varchar(20) NOT NULL COMMENT '纳税期间（格式：202601）',
  `tax_year` int DEFAULT NULL COMMENT '纳税年度',
  `tax_month` int DEFAULT NULL COMMENT '纳税月份',
  `taxable_income` decimal(18,2) DEFAULT '0.00' COMMENT '应纳税所得额',
  `tax_rate` decimal(5,2) DEFAULT '0.00' COMMENT '税率',
  `tax_amount` decimal(18,2) DEFAULT '0.00' COMMENT '应纳税额',
  `deduction_amount` decimal(18,2) DEFAULT '0.00' COMMENT '减免税额',
  `actual_tax_amount` decimal(18,2) DEFAULT '0.00' COMMENT '实际应纳税额',
  `paid_amount` decimal(18,2) DEFAULT '0.00' COMMENT '已缴税额',
  `unpaid_amount` decimal(18,2) DEFAULT '0.00' COMMENT '未缴税额',
  `report_date` date DEFAULT NULL COMMENT '申报日期',
  `payment_deadline` date DEFAULT NULL COMMENT '缴款期限',
  `payment_date` datetime DEFAULT NULL COMMENT '缴款日期',
  `status` enum('draft','reported','paid','overdue','exempted') DEFAULT 'draft' COMMENT '申报状态',
  `report_no` varchar(100) DEFAULT NULL COMMENT '申报编号',
  `payment_voucher_no` varchar(100) DEFAULT NULL COMMENT '缴款凭证号',
  `tax_bureau` varchar(100) DEFAULT NULL COMMENT '税务局',
  `tax_officer` varchar(50) DEFAULT NULL COMMENT '税务专员',
  `filer_id` bigint DEFAULT NULL COMMENT '申报人 ID',
  `file_time` datetime DEFAULT NULL COMMENT '申报时间',
  `attachment` text COMMENT '附件',
  `remark` text COMMENT '备注',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `create_by` bigint DEFAULT NULL COMMENT '创建人 ID',
  `update_by` bigint DEFAULT NULL COMMENT '更新人 ID',
  `deleted` tinyint DEFAULT '0' COMMENT '删除标识 0-未删除 1-已删除',
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_tax_type` (`tax_type`),
  KEY `idx_tax_period` (`tax_period`),
  KEY `idx_tax_year_month` (`tax_year`,`tax_month`),
  KEY `idx_status` (`status`),
  KEY `idx_report_date` (`report_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='税务申报表';

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 数据字典说明
-- ============================================================
-- 
-- 1. 库存管理模块
--    - inventory: 库存主表，管理整体库存
--    - inventory_product: 商品库存明细
--    - inventory_medicine: 药品库存（含批次、效期管理）
--    - inventory_consumable: 耗材库存
--    - inventory_check: 库存盘点
--    - inventory_warning: 库存预警
--    - inventory_transfer: 库存调拨
--    - inventory_in_record: 入库记录
--    - inventory_out_record: 出库记录
--    - inventory_ledger: 库存台账（流水账）
--
-- 2. 采购管理模块
--    - supplier: 供应商信息
--    - purchase_order: 采购订单
--    - purchase_plan: 采购计划
--    - purchase_check: 采购验收
--    - purchase_refund: 采购退款
--    - supplier_evaluation: 供应商评价
--    - purchase_report: 采购报表
--
-- 3. 销售管理模块
--    - sales_statistics: 销售统计
--    - sales_analysis: 销售分析
--    - sales_ranking: 销量排行
--    - sales_discount: 销售优惠
--    - sales_ledger: 销售台账
--    - sales_exception: 销售异常
--
-- 4. 仓储管理模块
--    - warehouse: 仓库信息
--    - warehouse_zone: 仓库分区
--    - warehouse_shelf: 货架信息
--    - warehouse_location: 库存定位
--    - warehouse_staff: 仓储人员
--    - warehouse_equipment: 仓储设备
--    - cold_chain_temperature: 冷链温度记录（分区表）
--
-- 5. 财务管理模块
--    - finance_reconciliation: 营收对账
--    - finance_cost: 成本核算
--    - finance_profit: 利润分析
--    - finance_expense: 费用管理
--    - finance_balance_sheet: 资产负债表
--    - finance_income_statement: 利润表
--    - finance_cash_flow: 现金流量表
--    - finance_invoice: 发票管理
--    - finance_tax: 税务申报
--
-- ============================================================
-- 索引优化建议
-- ============================================================
-- 1. 所有查询频繁的字段都建立了索引
-- 2. 外键字段建立了索引以优化关联查询
-- 3. 状态字段建立索引以优化筛选
-- 4. 日期字段建立索引以优化时间范围查询
-- 5. 冷链温度表使用分区表按月份存储
--
-- ============================================================
-- 扩展性说明
-- ============================================================
-- 1. 所有表都包含审计字段（create_time, update_time, create_by, update_by, deleted）
-- 2. 支持软删除（deleted 字段）
-- 3. JSON 字段用于存储灵活的扩展数据
-- 4. 金额字段使用 decimal(15,2) 或 decimal(18,2) 保证精度
-- 5. 状态字段使用 enum 类型保证数据一致性
