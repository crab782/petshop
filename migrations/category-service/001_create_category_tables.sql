-- =====================================================
-- 类目与服务目录管理系统 - 数据库表结构
-- 创建时间：2026-04-26
-- 说明：创建 7 张核心表：服务类目、商品类目、准入规则、类目属性、服务模板、模板服务项、操作日志
-- 使用方法：mysql -u root -p < 001_create_category_tables.sql
-- =====================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. service_category - 服务类目表
-- =====================================================
DROP TABLE IF EXISTS `service_category`;
CREATE TABLE `service_category` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '类目 ID',
  `parent_id` INT NOT NULL DEFAULT 0 COMMENT '父类目 ID（0 表示一级类目）',
  `level` TINYINT NOT NULL DEFAULT 1 COMMENT '类目层级（1: 一级，2: 二级，3: 三级）',
  `name` VARCHAR(100) NOT NULL COMMENT '类目名称',
  `icon` VARCHAR(255) COMMENT '类目图标 URL',
  `description` VARCHAR(500) COMMENT '类目描述',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序（数值越小越靠前）',
  `status` ENUM('enabled', 'disabled') NOT NULL DEFAULT 'enabled' COMMENT '状态（enabled: 启用，disabled: 禁用）',
  `is_leaf` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否叶子节点（0: 否，1: 是）',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_level` (`level`),
  KEY `idx_sort_order` (`sort_order`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务类目表';

-- =====================================================
-- 2. product_category - 商品类目表
-- =====================================================
DROP TABLE IF EXISTS `product_category`;
CREATE TABLE `product_category` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '类目 ID',
  `parent_id` INT NOT NULL DEFAULT 0 COMMENT '父类目 ID（0 表示一级类目）',
  `level` TINYINT NOT NULL DEFAULT 1 COMMENT '类目层级（1: 一级，2: 二级，3: 三级）',
  `name` VARCHAR(100) NOT NULL COMMENT '类目名称',
  `icon` VARCHAR(255) COMMENT '类目图标 URL',
  `description` VARCHAR(500) COMMENT '类目描述',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序（数值越小越靠前）',
  `status` ENUM('enabled', 'disabled') NOT NULL DEFAULT 'enabled' COMMENT '状态（enabled: 启用，disabled: 禁用）',
  `is_leaf` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否叶子节点（0: 否，1: 是）',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_level` (`level`),
  KEY `idx_sort_order` (`sort_order`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品类目表';

-- =====================================================
-- 3. category_access_rule - 类目准入规则表
-- =====================================================
DROP TABLE IF EXISTS `category_access_rule`;
CREATE TABLE `category_access_rule` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '规则 ID',
  `category_type` ENUM('service', 'product') NOT NULL COMMENT '类目类型（service: 服务，product: 商品）',
  `category_id` INT NOT NULL COMMENT '类目 ID',
  `rule_type` ENUM('qualification', 'brand', 'other') NOT NULL COMMENT '规则类型（qualification: 资质，brand: 品牌，other: 其他）',
  `rule_name` VARCHAR(100) NOT NULL COMMENT '规则名称',
  `rule_description` TEXT COMMENT '规则描述',
  `required_materials` TEXT COMMENT '所需材料（JSON 格式）',
  `is_mandatory` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否必填（0: 否，1: 是）',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` ENUM('enabled', 'disabled') NOT NULL DEFAULT 'enabled' COMMENT '状态',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_category_type` (`category_type`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_rule_type` (`rule_type`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_access_rule_service_category` FOREIGN KEY (`category_id`) REFERENCES `service_category` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_access_rule_product_category` FOREIGN KEY (`category_id`) REFERENCES `product_category` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='类目准入规则表';

-- =====================================================
-- 4. category_attribute - 类目属性表
-- =====================================================
DROP TABLE IF EXISTS `category_attribute`;
CREATE TABLE `category_attribute` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '属性 ID',
  `category_type` ENUM('service', 'product') NOT NULL COMMENT '类目类型（service: 服务，product: 商品）',
  `category_id` INT NOT NULL COMMENT '类目 ID',
  `attribute_name` VARCHAR(100) NOT NULL COMMENT '属性名称',
  `attribute_type` ENUM('text', 'number', 'select', 'checkbox', 'date') NOT NULL COMMENT '属性类型',
  `attribute_values` TEXT COMMENT '属性可选值（JSON 格式，用于 select/checkbox）',
  `default_value` VARCHAR(255) COMMENT '默认值',
  `is_required` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否必填（0: 否，1: 是）',
  `is_searchable` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否可搜索（0: 否，1: 是）',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` ENUM('enabled', 'disabled') NOT NULL DEFAULT 'enabled' COMMENT '状态',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_category_type` (`category_type`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_attribute_type` (`attribute_type`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_attribute_service_category` FOREIGN KEY (`category_id`) REFERENCES `service_category` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_attribute_product_category` FOREIGN KEY (`category_id`) REFERENCES `product_category` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='类目属性表';

-- =====================================================
-- 5. service_template - 服务模板表
-- =====================================================
DROP TABLE IF EXISTS `service_template`;
CREATE TABLE `service_template` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '模板 ID',
  `template_name` VARCHAR(100) NOT NULL COMMENT '模板名称',
  `category_id` INT NOT NULL COMMENT '关联服务类目 ID',
  `description` VARCHAR(500) COMMENT '模板描述',
  `base_price` DECIMAL(10,2) COMMENT '基础价格',
  `base_duration` INT COMMENT '基础时长（分钟）',
  `template_type` ENUM('standard', 'custom') NOT NULL DEFAULT 'standard' COMMENT '模板类型（standard: 标准，custom: 定制）',
  `status` ENUM('enabled', 'disabled') NOT NULL DEFAULT 'enabled' COMMENT '状态',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_template_type` (`template_type`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_template_service_category` FOREIGN KEY (`category_id`) REFERENCES `service_category` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务模板表';

-- =====================================================
-- 6. service_template_item - 模板服务项表
-- =====================================================
DROP TABLE IF EXISTS `service_template_item`;
CREATE TABLE `service_template_item` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '模板服务项 ID',
  `template_id` INT NOT NULL COMMENT '模板 ID',
  `item_name` VARCHAR(100) NOT NULL COMMENT '服务项名称',
  `item_description` VARCHAR(500) COMMENT '服务项描述',
  `price_adjustment` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '价格调整（正数增加，负数减少）',
  `duration_adjustment` INT NOT NULL DEFAULT 0 COMMENT '时长调整（分钟）',
  `is_optional` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否可选（0: 否，1: 是）',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` ENUM('enabled', 'disabled') NOT NULL DEFAULT 'enabled' COMMENT '状态',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_template_id` (`template_id`),
  KEY `idx_is_optional` (`is_optional`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_template_item_service_template` FOREIGN KEY (`template_id`) REFERENCES `service_template` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='模板服务项表';

-- =====================================================
-- 7. category_operation_log - 类目操作日志表
-- =====================================================
DROP TABLE IF EXISTS `category_operation_log`;
CREATE TABLE `category_operation_log` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '日志 ID',
  `operator_id` INT NOT NULL COMMENT '操作人 ID',
  `operator_type` ENUM('admin', 'merchant') NOT NULL COMMENT '操作人类型（admin: 平台管理员，merchant: 商家）',
  `operation_type` ENUM('create', 'update', 'delete', 'enable', 'disable', 'audit') NOT NULL COMMENT '操作类型',
  `target_type` ENUM('service_category', 'product_category', 'access_rule', 'attribute', 'template') NOT NULL COMMENT '目标类型',
  `target_id` INT NOT NULL COMMENT '目标 ID',
  `operation_detail` TEXT COMMENT '操作详情（JSON 格式，记录变更内容）',
  `ip_address` VARCHAR(50) COMMENT '操作 IP 地址',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_operator_id` (`operator_id`),
  KEY `idx_operator_type` (`operator_type`),
  KEY `idx_operation_type` (`operation_type`),
  KEY `idx_target_type` (`target_type`),
  KEY `idx_target_id` (`target_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='类目操作日志表';

SET FOREIGN_KEY_CHECKS = 1;

SELECT '========================================' AS '';
SELECT '✓ 类目与服务目录管理系统表结构创建完成！' AS '状态';
SELECT '========================================' AS '';
SELECT '创建的表:' AS '';
SELECT '  1. service_category - 服务类目表' AS '';
SELECT '  2. product_category - 商品类目表' AS '';
SELECT '  3. category_access_rule - 类目准入规则表' AS '';
SELECT '  4. category_attribute - 类目属性表' AS '';
SELECT '  5. service_template - 服务模板表' AS '';
SELECT '  6. service_template_item - 模板服务项表' AS '';
SELECT '  7. category_operation_log - 类目操作日志表' AS '';
SELECT '========================================' AS '';
