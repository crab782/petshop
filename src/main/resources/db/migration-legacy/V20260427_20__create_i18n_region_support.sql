-- ============================================================
-- 国际化与多地域支持模块数据库迁移脚本
-- Internationalization & Multi-region Support Module Database Migration
-- 
-- 功能：多语言内容管理、货币汇率、地域配置、地域合规
-- - 多语言内容管理（翻译内容、语言包）
-- - 货币汇率管理（实时汇率、历史汇率）
-- - 地域配置管理（地区设置、支付方式、配送方式）
-- - 地域合规管理（法律法规、税务政策、数据保护）
--
-- 数据库：MySQL 8.x
-- 编码：UTF-8
-- 执行时间：2026-04-27
-- ============================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 一、多语言内容相关表
-- ============================================================

-- ============================================================
-- 1. i18n_content (多语言内容表)
-- 用于存储各类内容的翻译版本
-- ============================================================
CREATE TABLE IF NOT EXISTS i18n_content (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '内容 ID',
  content_type ENUM('product', 'service', 'category', 'announcement', 'page', 'email', 'notification', 'other') NOT NULL COMMENT '内容类型',
  content_id INT NOT NULL COMMENT '内容 ID（关联的原内容 ID）',
  language_code VARCHAR(10) NOT NULL COMMENT '语言代码（如 zh-CN, en-US, ja-JP）',
  field_name VARCHAR(100) NOT NULL COMMENT '字段名称（如 name, description, content）',
  field_value TEXT NOT NULL COMMENT '翻译内容',
  status ENUM('draft', 'pending', 'published', 'archived') DEFAULT 'draft' COMMENT '翻译状态',
  translator_id INT COMMENT '翻译人 ID',
  reviewer_id INT COMMENT '审核人 ID',
  reviewed_at TIMESTAMP NULL COMMENT '审核时间',
  quality_score DECIMAL(3,2) COMMENT '翻译质量评分（0-5 分）',
  is_machine_translated BOOLEAN DEFAULT FALSE COMMENT '是否机器翻译',
  needs_review BOOLEAN DEFAULT FALSE COMMENT '是否需要人工审核',
  version INT DEFAULT 1 COMMENT '版本号',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_content_translation (content_type, content_id, language_code, field_name, version),
  INDEX idx_content_type (content_type),
  INDEX idx_content_id (content_id),
  INDEX idx_language_code (language_code),
  INDEX idx_status (status),
  INDEX idx_translator_id (translator_id),
  INDEX idx_reviewer_id (reviewer_id),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_translator FOREIGN KEY (translator_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_reviewer FOREIGN KEY (reviewer_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='多语言内容表';

-- ============================================================
-- 2. i18n_language (语言配置表)
-- 用于配置系统支持的语言
-- ============================================================
CREATE TABLE IF NOT EXISTS i18n_language (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '语言 ID',
  language_code VARCHAR(10) NOT NULL COMMENT '语言代码（如 zh-CN, en-US）',
  language_name VARCHAR(100) NOT NULL COMMENT '语言名称（如 简体中文, English）',
  native_name VARCHAR(100) COMMENT '本地名称（如 中文, English）',
  is_default BOOLEAN DEFAULT FALSE COMMENT '是否默认语言',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  is_rtl BOOLEAN DEFAULT FALSE COMMENT '是否从右到左阅读（如阿拉伯语）',
  flag_icon VARCHAR(50) COMMENT '国旗图标（如 cn, us）',
  date_format VARCHAR(50) DEFAULT 'YYYY-MM-DD' COMMENT '日期格式',
  time_format VARCHAR(50) DEFAULT 'HH:mm:ss' COMMENT '时间格式',
  number_format VARCHAR(50) COMMENT '数字格式',
  decimal_separator VARCHAR(5) DEFAULT '.' COMMENT '小数分隔符',
  thousand_separator VARCHAR(5) DEFAULT ',' COMMENT '千位分隔符',
  currency_symbol VARCHAR(10) COMMENT '货币符号',
  currency_position ENUM('left', 'right', 'left_with_space', 'right_with_space') DEFAULT 'left' COMMENT '货币符号位置',
  sort_order INT DEFAULT 0 COMMENT '排序顺序',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_language_code (language_code),
  INDEX idx_is_default (is_default),
  INDEX idx_is_active (is_active),
  INDEX idx_sort_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='语言配置表';

-- ============================================================
-- 3. i18n_translation_memory (翻译记忆库表)
-- 用于存储历史翻译，提高翻译效率
-- ============================================================
CREATE TABLE IF NOT EXISTS i18n_translation_memory (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '记忆 ID',
  source_language VARCHAR(10) NOT NULL COMMENT '源语言代码',
  target_language VARCHAR(10) NOT NULL COMMENT '目标语言代码',
  source_text TEXT NOT NULL COMMENT '源文本',
  target_text TEXT NOT NULL COMMENT '目标文本',
  content_type VARCHAR(50) COMMENT '内容类型',
  context TEXT COMMENT '上下文信息',
  match_quality DECIMAL(5,2) COMMENT '匹配质量（0-100%）',
  usage_count INT DEFAULT 0 COMMENT '使用次数',
  last_used_at TIMESTAMP NULL COMMENT '最后使用时间',
  created_by INT COMMENT '创建人 ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_source_language (source_language),
  INDEX idx_target_language (target_language),
  INDEX idx_content_type (content_type),
  INDEX idx_usage_count (usage_count),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_memory_creator FOREIGN KEY (created_by) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='翻译记忆库表';

-- ============================================================
-- 二、货币汇率相关表
-- ============================================================

-- ============================================================
-- 4. currency_rate (货币汇率表)
-- 用于存储货币汇率信息
-- ============================================================
CREATE TABLE IF NOT EXISTS currency_rate (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '汇率 ID',
  from_currency VARCHAR(10) NOT NULL COMMENT '源货币代码（如 CNY, USD）',
  to_currency VARCHAR(10) NOT NULL COMMENT '目标货币代码',
  rate DECIMAL(20,8) NOT NULL COMMENT '汇率（1 源货币 = rate 目标货币）',
  inverse_rate DECIMAL(20,8) COMMENT '反向汇率',
  rate_date DATE NOT NULL COMMENT '汇率日期',
  rate_time TIME COMMENT '汇率时间',
  rate_source VARCHAR(100) COMMENT '汇率来源（如 中国银行, 中国人民银行, ECB）',
  is_live BOOLEAN DEFAULT FALSE COMMENT '是否实时汇率',
  buy_rate DECIMAL(20,8) COMMENT '买入价',
  sell_rate DECIMAL(20,8) COMMENT '卖出价',
  middle_rate DECIMAL(20,8) COMMENT '中间价',
  spread DECIMAL(10,8) COMMENT '点差',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_currency_rate (from_currency, to_currency, rate_date),
  INDEX idx_from_currency (from_currency),
  INDEX idx_to_currency (to_currency),
  INDEX idx_rate_date (rate_date),
  INDEX idx_rate_source (rate_source),
  INDEX idx_is_live (is_live),
  INDEX idx_is_active (is_active),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='货币汇率表';

-- ============================================================
-- 5. currency_config (货币配置表)
-- 用于配置系统支持的货币
-- ============================================================
CREATE TABLE IF NOT EXISTS currency_config (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '货币配置 ID',
  currency_code VARCHAR(10) NOT NULL COMMENT '货币代码（如 CNY, USD, EUR）',
  currency_name VARCHAR(100) NOT NULL COMMENT '货币名称（如 人民币, 美元, 欧元）',
  currency_symbol VARCHAR(10) NOT NULL COMMENT '货币符号（如 ¥, $, €）',
  currency_name_en VARCHAR(100) COMMENT '英文名称（如 Chinese Yuan, US Dollar）',
  is_base BOOLEAN DEFAULT FALSE COMMENT '是否基础货币',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  decimal_places INT DEFAULT 2 COMMENT '小数位数',
  symbol_position ENUM('left', 'right', 'left_with_space', 'right_with_space') DEFAULT 'left' COMMENT '符号位置',
  thousand_separator VARCHAR(5) DEFAULT ',' COMMENT '千位分隔符',
  decimal_separator VARCHAR(5) DEFAULT '.' COMMENT '小数分隔符',
  format_pattern VARCHAR(50) COMMENT '格式化模式',
  region_code VARCHAR(10) COMMENT '所属地区代码',
  sort_order INT DEFAULT 0 COMMENT '排序顺序',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_currency_code (currency_code),
  INDEX idx_is_base (is_base),
  INDEX idx_is_active (is_active),
  INDEX idx_region_code (region_code),
  INDEX idx_sort_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='货币配置表';

-- ============================================================
-- 6. currency_rate_history (汇率历史表)
-- 用于存储汇率历史数据
-- ============================================================
CREATE TABLE IF NOT EXISTS currency_rate_history (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '历史 ID',
  from_currency VARCHAR(10) NOT NULL COMMENT '源货币代码',
  to_currency VARCHAR(10) NOT NULL COMMENT '目标货币代码',
  rate DECIMAL(20,8) NOT NULL COMMENT '汇率',
  rate_timestamp TIMESTAMP NOT NULL COMMENT '汇率时间戳',
  rate_source VARCHAR(100) COMMENT '汇率来源',
  rate_type ENUM('live', 'daily', 'weekly', 'monthly') DEFAULT 'daily' COMMENT '汇率类型',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_from_currency (from_currency),
  INDEX idx_to_currency (to_currency),
  INDEX idx_rate_timestamp (rate_timestamp),
  INDEX idx_rate_source (rate_source),
  INDEX idx_rate_type (rate_type),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='汇率历史表';

-- ============================================================
-- 三、地域配置相关表
-- ============================================================

-- ============================================================
-- 7. region_config (地域配置表)
-- 用于配置不同地区的系统设置
-- ============================================================
CREATE TABLE IF NOT EXISTS region_config (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '配置 ID',
  region_code VARCHAR(10) NOT NULL COMMENT '地区代码（如 CN, US, JP）',
  region_name VARCHAR(100) NOT NULL COMMENT '地区名称',
  region_name_en VARCHAR(100) COMMENT '地区英文名称',
  parent_region_code VARCHAR(10) COMMENT '父级地区代码（如 CN-HK 的父级是 CN）',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  default_language VARCHAR(10) COMMENT '默认语言',
  default_currency VARCHAR(10) COMMENT '默认货币',
  timezone VARCHAR(50) DEFAULT 'Asia/Shanghai' COMMENT '时区',
  date_format VARCHAR(50) DEFAULT 'YYYY-MM-DD' COMMENT '日期格式',
  time_format VARCHAR(50) DEFAULT 'HH:mm:ss' COMMENT '时间格式',
  week_start ENUM('monday', 'sunday', 'saturday') DEFAULT 'monday' COMMENT '一周起始日',
  supported_languages TEXT COMMENT '支持的语言列表（JSON 数组）',
  supported_currencies TEXT COMMENT '支持的货币列表（JSON 数组）',
  payment_methods TEXT COMMENT '支持的支付方式（JSON 数组）',
  shipping_methods TEXT COMMENT '支持的配送方式（JSON 数组）',
  tax_rate DECIMAL(5,2) COMMENT '默认税率（%）',
  tax_included BOOLEAN DEFAULT TRUE COMMENT '价格是否含税',
  min_order_amount DECIMAL(10,2) COMMENT '最小订单金额',
  free_shipping_amount DECIMAL(10,2) COMMENT '免运费金额',
  contact_phone VARCHAR(50) COMMENT '客服电话',
  contact_email VARCHAR(100) COMMENT '客服邮箱',
  legal_name VARCHAR(255) COMMENT '法律实体名称',
  business_address TEXT COMMENT '经营地址',
  icp_number VARCHAR(100) COMMENT 'ICP 备案号',
  business_license VARCHAR(100) COMMENT '营业执照号',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_region_code (region_code),
  INDEX idx_parent_region_code (parent_region_code),
  INDEX idx_is_active (is_active),
  INDEX idx_default_language (default_language),
  INDEX idx_default_currency (default_currency),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='地域配置表';

-- ============================================================
-- 8. region_payment_config (地区支付配置表)
-- 用于配置不同地区的支付方式
-- ============================================================
CREATE TABLE IF NOT EXISTS region_payment_config (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '配置 ID',
  region_code VARCHAR(10) NOT NULL COMMENT '地区代码',
  payment_method VARCHAR(50) NOT NULL COMMENT '支付方式（如 alipay, wechat_pay, paypal, stripe）',
  payment_name VARCHAR(100) NOT NULL COMMENT '支付方式名称',
  payment_type ENUM('online', 'offline', 'credit', 'debit', 'ewallet', 'bank_transfer') NOT NULL COMMENT '支付类型',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  is_default BOOLEAN DEFAULT FALSE COMMENT '是否默认支付方式',
  min_amount DECIMAL(10,2) COMMENT '最小支付金额',
  max_amount DECIMAL(10,2) COMMENT '最大支付金额',
  processing_fee_rate DECIMAL(5,2) COMMENT '手续费率（%）',
  processing_fee_fixed DECIMAL(10,2) COMMENT '固定手续费',
  supported_currencies TEXT COMMENT '支持的货币（JSON 数组）',
  config_data JSON COMMENT '支付配置数据（JSON）',
  icon_url VARCHAR(255) COMMENT '图标 URL',
  description TEXT COMMENT '支付方式描述',
  sort_order INT DEFAULT 0 COMMENT '排序顺序',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_region_payment (region_code, payment_method),
  INDEX idx_region_code (region_code),
  INDEX idx_payment_method (payment_method),
  INDEX idx_is_active (is_active),
  INDEX idx_is_default (is_default),
  INDEX idx_sort_order (sort_order),
  
  -- 外键约束
  CONSTRAINT fk_payment_region FOREIGN KEY (region_code) REFERENCES region_config(region_code) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='地区支付配置表';

-- ============================================================
-- 9. region_shipping_config (地区配送配置表)
-- 用于配置不同地区的配送方式
-- ============================================================
CREATE TABLE IF NOT EXISTS region_shipping_config (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '配置 ID',
  region_code VARCHAR(10) NOT NULL COMMENT '地区代码',
  shipping_method VARCHAR(50) NOT NULL COMMENT '配送方式（如 standard, express, same_day）',
  shipping_name VARCHAR(100) NOT NULL COMMENT '配送方式名称',
  shipping_type ENUM('standard', 'express', 'same_day', 'next_day', 'scheduled', 'pickup') NOT NULL COMMENT '配送类型',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  is_default BOOLEAN DEFAULT FALSE COMMENT '是否默认配送方式',
  base_fee DECIMAL(10,2) COMMENT '基础运费',
  free_threshold DECIMAL(10,2) COMMENT '免运费门槛',
  weight_rate DECIMAL(10,4) COMMENT '重量费率（元/kg）',
  volume_rate DECIMAL(10,4) COMMENT '体积费率（元/m³）',
  min_days INT COMMENT '最小配送天数',
  max_days INT COMMENT '最大配送天数',
  cutoff_time TIME COMMENT '截单时间',
  supported_areas TEXT COMMENT '支持配送区域（JSON 数组）',
  excluded_areas TEXT COMMENT '不支持配送区域（JSON 数组）',
  description TEXT COMMENT '配送方式描述',
  sort_order INT DEFAULT 0 COMMENT '排序顺序',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_region_shipping (region_code, shipping_method),
  INDEX idx_region_code (region_code),
  INDEX idx_shipping_method (shipping_method),
  INDEX idx_is_active (is_active),
  INDEX idx_is_default (is_default),
  INDEX idx_sort_order (sort_order),
  
  -- 外键约束
  CONSTRAINT fk_shipping_region FOREIGN KEY (region_code) REFERENCES region_config(region_code) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='地区配送配置表';

-- ============================================================
-- 四、地域合规相关表
-- ============================================================

-- ============================================================
-- 10. region_compliance (地域合规表)
-- 用于存储不同地区的合规要求
-- ============================================================
CREATE TABLE IF NOT EXISTS region_compliance (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '合规 ID',
  region_code VARCHAR(10) NOT NULL COMMENT '地区代码',
  compliance_type ENUM('legal', 'tax', 'privacy', 'data_protection', 'consumer_protection', 'import_export', 'other') NOT NULL COMMENT '合规类型',
  compliance_name VARCHAR(255) NOT NULL COMMENT '合规名称',
  compliance_code VARCHAR(100) COMMENT '合规编号',
  description TEXT COMMENT '合规描述',
  requirements TEXT COMMENT '合规要求（JSON）',
  mandatory BOOLEAN DEFAULT TRUE COMMENT '是否强制要求',
  effective_date DATE COMMENT '生效日期',
  expiry_date DATE COMMENT '失效日期',
  status ENUM('active', 'pending', 'expired', 'suspended') DEFAULT 'active' COMMENT '合规状态',
  authority VARCHAR(255) COMMENT '监管机构',
  reference_url VARCHAR(255) COMMENT '参考链接',
  document_url VARCHAR(255) COMMENT '文档链接',
  last_reviewed_at TIMESTAMP NULL COMMENT '最后审核时间',
  next_review_date DATE COMMENT '下次审核日期',
  reviewer_id INT COMMENT '审核人 ID',
  notes TEXT COMMENT '备注',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_region_code (region_code),
  INDEX idx_compliance_type (compliance_type),
  INDEX idx_compliance_code (compliance_code),
  INDEX idx_mandatory (mandatory),
  INDEX idx_status (status),
  INDEX idx_effective_date (effective_date),
  INDEX idx_expiry_date (expiry_date),
  INDEX idx_next_review_date (next_review_date),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_compliance_region FOREIGN KEY (region_code) REFERENCES region_config(region_code) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_compliance_reviewer FOREIGN KEY (reviewer_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='地域合规表';

-- ============================================================
-- 11. region_tax_rule (地区税务规则表)
-- 用于配置不同地区的税务规则
-- ============================================================
CREATE TABLE IF NOT EXISTS region_tax_rule (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '税务规则 ID',
  region_code VARCHAR(10) NOT NULL COMMENT '地区代码',
  tax_type ENUM('vat', 'gst', 'sales_tax', 'service_tax', 'import_tax', 'other') NOT NULL COMMENT '税种',
  tax_name VARCHAR(100) NOT NULL COMMENT '税种名称',
  tax_code VARCHAR(50) COMMENT '税种代码',
  tax_rate DECIMAL(5,2) NOT NULL COMMENT '税率（%）',
  is_compound BOOLEAN DEFAULT FALSE COMMENT '是否复合税',
  compound_base_tax_id INT COMMENT '复合税基础税 ID',
  min_taxable_amount DECIMAL(10,2) COMMENT '最小应税金额',
  max_taxable_amount DECIMAL(10,2) COMMENT '最大应税金额',
  exemption_threshold DECIMAL(10,2) COMMENT '免税门槛',
  is_reverse_charge BOOLEAN DEFAULT FALSE COMMENT '是否反向征收',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  effective_date DATE COMMENT '生效日期',
  expiry_date DATE COMMENT '失效日期',
  applicable_categories TEXT COMMENT '适用商品分类（JSON 数组）',
  exempt_categories TEXT COMMENT '免税商品分类（JSON 数组）',
  description TEXT COMMENT '税务规则描述',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_region_code (region_code),
  INDEX idx_tax_type (tax_type),
  INDEX idx_tax_code (tax_code),
  INDEX idx_is_active (is_active),
  INDEX idx_effective_date (effective_date),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_tax_region FOREIGN KEY (region_code) REFERENCES region_config(region_code) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='地区税务规则表';

-- ============================================================
-- 12. region_data_protection (地区数据保护表)
-- 用于配置不同地区的数据保护要求
-- ============================================================
CREATE TABLE IF NOT EXISTS region_data_protection (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '数据保护 ID',
  region_code VARCHAR(10) NOT NULL COMMENT '地区代码',
  regulation_name VARCHAR(255) NOT NULL COMMENT '法规名称（如 GDPR, CCPA）',
  regulation_code VARCHAR(50) COMMENT '法规代码',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  requires_consent BOOLEAN DEFAULT TRUE COMMENT '是否需要用户同意',
  consent_type ENUM('opt_in', 'opt_out', 'explicit', 'implicit') COMMENT '同意类型',
  consent_required_fields TEXT COMMENT '需要同意的字段（JSON 数组）',
  data_retention_days INT COMMENT '数据保留天数',
  right_to_access BOOLEAN DEFAULT TRUE COMMENT '是否有访问权',
  right_to_deletion BOOLEAN DEFAULT TRUE COMMENT '是否有删除权',
  right_to_portability BOOLEAN DEFAULT TRUE COMMENT '是否有可携带权',
  right_to_rectification BOOLEAN DEFAULT TRUE COMMENT '是否有更正权',
  right_to_object BOOLEAN DEFAULT TRUE COMMENT '是否有反对权',
  data_breach_notification_hours INT COMMENT '数据泄露通知时限（小时）',
  cross_border_transfer_rules TEXT COMMENT '跨境传输规则（JSON）',
  data_localization_required BOOLEAN DEFAULT FALSE COMMENT '是否要求数据本地化',
  dpo_required BOOLEAN DEFAULT FALSE COMMENT '是否需要数据保护官',
  encryption_required BOOLEAN DEFAULT FALSE COMMENT '是否要求加密',
  audit_frequency VARCHAR(50) COMMENT '审计频率',
  penalty_amount DECIMAL(15,2) COMMENT '违规罚款金额',
  penalty_percentage DECIMAL(5,2) COMMENT '违规罚款比例（%）',
  authority VARCHAR(255) COMMENT '监管机构',
  reference_url VARCHAR(255) COMMENT '参考链接',
  effective_date DATE COMMENT '生效日期',
  description TEXT COMMENT '法规描述',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_region_code (region_code),
  INDEX idx_regulation_code (regulation_code),
  INDEX idx_is_active (is_active),
  INDEX idx_requires_consent (requires_consent),
  INDEX idx_data_localization_required (data_localization_required),
  INDEX idx_effective_date (effective_date),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_protection_region FOREIGN KEY (region_code) REFERENCES region_config(region_code) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='地区数据保护表';

-- ============================================================
-- 13. merchant_region_config (商家地域配置表)
-- 用于配置商家在不同地区的设置
-- ============================================================
CREATE TABLE IF NOT EXISTS merchant_region_config (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '配置 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  region_code VARCHAR(10) NOT NULL COMMENT '地区代码',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  default_language VARCHAR(10) COMMENT '默认语言',
  default_currency VARCHAR(10) COMMENT '默认货币',
  supported_languages TEXT COMMENT '支持的语言（JSON 数组）',
  supported_currencies TEXT COMMENT '支持的货币（JSON 数组）',
  payment_methods TEXT COMMENT '支持的支付方式（JSON 数组）',
  shipping_methods TEXT COMMENT '支持的配送方式（JSON 数组）',
  tax_registration_number VARCHAR(100) COMMENT '税务登记号',
  business_license VARCHAR(100) COMMENT '营业执照号',
  local_contact_name VARCHAR(100) COMMENT '本地联系人',
  local_contact_phone VARCHAR(50) COMMENT '本地联系电话',
  local_contact_email VARCHAR(100) COMMENT '本地联系邮箱',
  local_address TEXT COMMENT '本地地址',
  compliance_status ENUM('pending', 'approved', 'rejected', 'suspended') DEFAULT 'pending' COMMENT '合规状态',
  compliance_notes TEXT COMMENT '合规备注',
  approved_at TIMESTAMP NULL COMMENT '批准时间',
  approved_by INT COMMENT '批准人 ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_merchant_region (merchant_id, region_code),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_region_code (region_code),
  INDEX idx_is_active (is_active),
  INDEX idx_compliance_status (compliance_status),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_merchant_config FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_merchant_region FOREIGN KEY (region_code) REFERENCES region_config(region_code) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_merchant_approver FOREIGN KEY (approved_by) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商家地域配置表';

-- 恢复外键约束检查
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 基础数据插入
-- ============================================================

-- ============================================================
-- 插入语言配置数据
-- ============================================================
INSERT INTO i18n_language (language_code, language_name, native_name, is_default, is_active, is_rtl, flag_icon, date_format, time_format, decimal_separator, thousand_separator, currency_symbol, currency_position, sort_order) VALUES
('zh-CN', '简体中文', '中文', TRUE, TRUE, FALSE, 'cn', 'YYYY-MM-DD', 'HH:mm:ss', '.', ',', '¥', 'left', 1),
('zh-TW', '繁體中文', '中文', FALSE, TRUE, FALSE, 'tw', 'YYYY-MM-DD', 'HH:mm:ss', '.', ',', 'NT$', 'left', 2),
('en-US', 'English (US)', 'English', FALSE, TRUE, FALSE, 'us', 'MM/DD/YYYY', 'hh:mm:ss A', '.', ',', '$', 'left', 3),
('en-GB', 'English (UK)', 'English', FALSE, TRUE, FALSE, 'gb', 'DD/MM/YYYY', 'HH:mm:ss', '.', ',', '£', 'left', 4),
('ja-JP', '日本語', '日本語', FALSE, TRUE, FALSE, 'jp', 'YYYY/MM/DD', 'HH:mm:ss', '.', ',', '¥', 'left', 5),
('ko-KR', '한국어', '한국어', FALSE, TRUE, FALSE, 'kr', 'YYYY-MM-DD', 'HH:mm:ss', '.', ',', '₩', 'left', 6),
('es-ES', 'Español', 'Español', FALSE, TRUE, FALSE, 'es', 'DD/MM/YYYY', 'HH:mm:ss', ',', '.', '€', 'right', 7),
('fr-FR', 'Français', 'Français', FALSE, TRUE, FALSE, 'fr', 'DD/MM/YYYY', 'HH:mm:ss', ',', ' ', '€', 'right', 8),
('de-DE', 'Deutsch', 'Deutsch', FALSE, TRUE, FALSE, 'de', 'DD.MM.YYYY', 'HH:mm:ss', ',', '.', '€', 'right', 9),
('ar-SA', 'العربية', 'العربية', FALSE, TRUE, TRUE, 'sa', 'DD/MM/YYYY', 'HH:mm:ss', '٫', '٬', 'ر.س', 'right', 10);

-- ============================================================
-- 插入货币配置数据
-- ============================================================
INSERT INTO currency_config (currency_code, currency_name, currency_symbol, currency_name_en, is_base, is_active, decimal_places, symbol_position, thousand_separator, decimal_separator, region_code, sort_order) VALUES
('CNY', '人民币', '¥', 'Chinese Yuan', TRUE, TRUE, 2, 'left', ',', '.', 'CN', 1),
('USD', '美元', '$', 'US Dollar', FALSE, TRUE, 2, 'left', ',', '.', 'US', 2),
('EUR', '欧元', '€', 'Euro', FALSE, TRUE, 2, 'right', ' ', ',', 'EU', 3),
('GBP', '英镑', '£', 'British Pound', FALSE, TRUE, 2, 'left', ',', '.', 'GB', 4),
('JPY', '日元', '¥', 'Japanese Yen', FALSE, TRUE, 0, 'left', ',', '.', 'JP', 5),
('KRW', '韩元', '₩', 'South Korean Won', FALSE, TRUE, 0, 'left', ',', '.', 'KR', 6),
('HKD', '港币', 'HK$', 'Hong Kong Dollar', FALSE, TRUE, 2, 'left', ',', '.', 'HK', 7),
('TWD', '新台币', 'NT$', 'New Taiwan Dollar', FALSE, TRUE, 2, 'left', ',', '.', 'TW', 8),
('SGD', '新加坡元', 'S$', 'Singapore Dollar', FALSE, TRUE, 2, 'left', ',', '.', 'SG', 9),
('AUD', '澳大利亚元', 'A$', 'Australian Dollar', FALSE, TRUE, 2, 'left', ',', '.', 'AU', 10);

-- ============================================================
-- 插入地区配置数据
-- ============================================================
INSERT INTO region_config (region_code, region_name, region_name_en, is_active, default_language, default_currency, timezone, date_format, time_format, week_start, supported_languages, supported_currencies, payment_methods, tax_rate, tax_included, min_order_amount, contact_phone, contact_email, legal_name, icp_number) VALUES
('CN', '中国大陆', 'China Mainland', TRUE, 'zh-CN', 'CNY', 'Asia/Shanghai', 'YYYY-MM-DD', 'HH:mm:ss', 'monday', 
 '["zh-CN", "en-US"]', '["CNY", "USD"]', '["alipay", "wechat_pay", "bank_transfer"]', 13.00, TRUE, 0.01, 
 '400-123-4567', 'support@petshop.cn', '宠物服务平台有限公司', '京ICP备12345678号'),
('US', '美国', 'United States', TRUE, 'en-US', 'USD', 'America/New_York', 'MM/DD/YYYY', 'hh:mm:ss A', 'sunday',
 '["en-US", "es-ES", "zh-CN"]', '["USD"]', '["paypal", "stripe", "credit_card"]', 0.00, FALSE, 1.00,
 '+1-800-123-4567', 'support@petshop.us', 'PetShop USA Inc.', NULL),
('JP', '日本', 'Japan', TRUE, 'ja-JP', 'JPY', 'Asia/Tokyo', 'YYYY/MM/DD', 'HH:mm:ss', 'sunday',
 '["ja-JP", "en-US"]', '["JPY"]', '["credit_card", "konbini", "bank_transfer"]', 10.00, TRUE, 100,
 '+81-3-1234-5678', 'support@petshop.jp', 'ペットショップ株式会社', NULL),
('GB', '英国', 'United Kingdom', TRUE, 'en-GB', 'GBP', 'Europe/London', 'DD/MM/YYYY', 'HH:mm:ss', 'monday',
 '["en-GB"]', '["GBP", "EUR"]', '["paypal", "stripe", "credit_card"]', 20.00, TRUE, 0.01,
 '+44-20-1234-5678', 'support@petshop.uk', 'PetShop UK Ltd.', NULL),
('HK', '香港', 'Hong Kong', TRUE, 'zh-TW', 'HKD', 'Asia/Hong_Kong', 'YYYY-MM-DD', 'HH:mm:ss', 'sunday',
 '["zh-TW", "en-US", "zh-CN"]', '["HKD", "USD", "CNY"]', '["alipay", "wechat_pay", "credit_card", "fps"]', 0.00, FALSE, 0.01,
 '+852-1234-5678', 'support@petshop.hk', '寵物服務平台有限公司', NULL);

-- ============================================================
-- 插入汇率数据（示例）
-- ============================================================
INSERT INTO currency_rate (from_currency, to_currency, rate, inverse_rate, rate_date, rate_source, is_live, middle_rate, is_active) VALUES
('CNY', 'USD', 0.1389, 7.2000, CURDATE(), '中国银行', FALSE, 0.1389, TRUE),
('CNY', 'EUR', 0.1282, 7.8000, CURDATE(), '中国银行', FALSE, 0.1282, TRUE),
('CNY', 'JPY', 20.8333, 0.0480, CURDATE(), '中国银行', FALSE, 20.8333, TRUE),
('CNY', 'GBP', 0.1111, 9.0000, CURDATE(), '中国银行', FALSE, 0.1111, TRUE),
('CNY', 'HKD', 1.0811, 0.9250, CURDATE(), '中国银行', FALSE, 1.0811, TRUE),
('USD', 'EUR', 0.9231, 1.0833, CURDATE(), 'ECB', FALSE, 0.9231, TRUE),
('USD', 'JPY', 150.0000, 0.0067, CURDATE(), 'ECB', FALSE, 150.0000, TRUE),
('USD', 'GBP', 0.8000, 1.2500, CURDATE(), 'ECB', FALSE, 0.8000, TRUE);

-- ============================================================
-- 插入地区支付配置数据
-- ============================================================
INSERT INTO region_payment_config (region_code, payment_method, payment_name, payment_type, is_active, is_default, processing_fee_rate, supported_currencies, sort_order) VALUES
('CN', 'alipay', '支付宝', 'ewallet', TRUE, TRUE, 0.60, '["CNY"]', 1),
('CN', 'wechat_pay', '微信支付', 'ewallet', TRUE, FALSE, 0.60, '["CNY"]', 2),
('CN', 'bank_transfer', '银行转账', 'bank_transfer', TRUE, FALSE, 0.00, '["CNY"]', 3),
('US', 'paypal', 'PayPal', 'ewallet', TRUE, TRUE, 2.90, '["USD"]', 1),
('US', 'stripe', 'Stripe', 'credit', TRUE, FALSE, 2.90, '["USD"]', 2),
('US', 'credit_card', '信用卡', 'credit', TRUE, FALSE, 2.50, '["USD"]', 3),
('JP', 'credit_card', 'クレジットカード', 'credit', TRUE, TRUE, 3.00, '["JPY"]', 1),
('JP', 'konbini', 'コンビニ決済', 'offline', TRUE, FALSE, 1.50, '["JPY"]', 2),
('GB', 'paypal', 'PayPal', 'ewallet', TRUE, TRUE, 2.90, '["GBP", "EUR"]', 1),
('GB', 'credit_card', 'Credit Card', 'credit', TRUE, FALSE, 2.50, '["GBP", "EUR"]', 2),
('HK', 'alipay', '支付宝', 'ewallet', TRUE, TRUE, 0.60, '["HKD"]', 1),
('HK', 'wechat_pay', '微信支付', 'ewallet', TRUE, FALSE, 0.60, '["HKD"]', 2),
('HK', 'fps', '转数快', 'bank_transfer', TRUE, FALSE, 0.00, '["HKD"]', 3);

-- ============================================================
-- 插入地区配送配置数据
-- ============================================================
INSERT INTO region_shipping_config (region_code, shipping_method, shipping_name, shipping_type, is_active, is_default, base_fee, free_threshold, min_days, max_days, sort_order) VALUES
('CN', 'standard', '标准配送', 'standard', TRUE, TRUE, 10.00, 99.00, 3, 7, 1),
('CN', 'express', '快递配送', 'express', TRUE, FALSE, 20.00, 199.00, 1, 3, 2),
('CN', 'same_day', '当日达', 'same_day', TRUE, FALSE, 30.00, 299.00, 0, 1, 3),
('US', 'standard', 'Standard Shipping', 'standard', TRUE, TRUE, 5.99, 49.99, 5, 10, 1),
('US', 'express', 'Express Shipping', 'express', TRUE, FALSE, 15.99, 99.99, 2, 4, 2),
('US', 'next_day', 'Next Day Delivery', 'next_day', TRUE, FALSE, 25.99, 149.99, 1, 1, 3),
('JP', 'standard', '通常配送', 'standard', TRUE, TRUE, 500, 5000, 2, 5, 1),
('JP', 'express', 'お急ぎ便', 'express', TRUE, FALSE, 1000, 10000, 1, 2, 2),
('GB', 'standard', 'Standard Delivery', 'standard', TRUE, TRUE, 3.99, 29.99, 3, 5, 1),
('GB', 'express', 'Express Delivery', 'express', TRUE, FALSE, 7.99, 49.99, 1, 2, 2),
('HK', 'standard', '標準配送', 'standard', TRUE, TRUE, 30.00, 300.00, 2, 4, 1),
('HK', 'express', '速遞', 'express', TRUE, FALSE, 60.00, 600.00, 1, 2, 2);

-- ============================================================
-- 插入地区合规数据
-- ============================================================
INSERT INTO region_compliance (region_code, compliance_type, compliance_name, compliance_code, description, mandatory, effective_date, status, authority, reference_url) VALUES
('CN', 'legal', '电子商务法', 'E-Commerce Law', '中华人民共和国电子商务法', TRUE, '2019-01-01', 'active', '全国人民代表大会常务委员会', 'http://www.npc.gov.cn/'),
('CN', 'privacy', '个人信息保护法', 'PIPL', '中华人民共和国个人信息保护法', TRUE, '2021-11-01', 'active', '全国人民代表大会常务委员会', 'http://www.npc.gov.cn/'),
('CN', 'tax', '增值税暂行条例', 'VAT Regulation', '中华人民共和国增值税暂行条例', TRUE, '2017-11-19', 'active', '国务院', 'http://www.gov.cn/'),
('US', 'privacy', 'California Consumer Privacy Act', 'CCPA', 'California Consumer Privacy Act of 2018', TRUE, '2020-01-01', 'active', 'California State Legislature', 'https://oag.ca.gov/privacy/ccpa'),
('US', 'consumer_protection', 'Federal Trade Commission Act', 'FTC Act', 'Federal Trade Commission Act Section 5', TRUE, '1914-09-26', 'active', 'Federal Trade Commission', 'https://www.ftc.gov/'),
('EU', 'privacy', 'General Data Protection Regulation', 'GDPR', 'General Data Protection Regulation (EU) 2016/679', TRUE, '2018-05-25', 'active', 'European Parliament', 'https://gdpr.eu/'),
('GB', 'privacy', 'UK General Data Protection Regulation', 'UK GDPR', 'UK General Data Protection Regulation', TRUE, '2021-01-01', 'active', 'UK Government', 'https://ico.org.uk/'),
('JP', 'privacy', '個人情報保護法', 'APPI', 'Act on the Protection of Personal Information', TRUE, '2003-05-30', 'active', '個人情報保護委員会', 'https://www.ppc.go.jp/'),
('HK', 'privacy', '個人資料（私隱）條例', 'PDPO', 'Personal Data (Privacy) Ordinance', TRUE, '1996-12-20', 'active', '香港個人資料私隱專員公署', 'https://www.pcpd.org.hk/');

-- ============================================================
-- 插入地区税务规则数据
-- ============================================================
INSERT INTO region_tax_rule (region_code, tax_type, tax_name, tax_code, tax_rate, is_active, effective_date, description) VALUES
('CN', 'vat', '增值税', 'VAT-13', 13.00, TRUE, '2019-04-01', '一般纳税人增值税税率 13%'),
('CN', 'vat', '增值税（小规模）', 'VAT-3', 3.00, TRUE, '2019-04-01', '小规模纳税人增值税税率 3%'),
('US', 'sales_tax', '销售税', 'SALES-TAX', 0.00, TRUE, '2020-01-01', '美国销售税因州而异，平均约 7%'),
('JP', 'vat', '消費税', 'CONSUMPTION-TAX', 10.00, TRUE, '2019-10-01', '日本消费税税率 10%'),
('GB', 'vat', '增值税', 'VAT-20', 20.00, TRUE, '2011-01-04', '英国增值税标准税率 20%'),
('HK', 'sales_tax', '销售税', 'SALES-TAX', 0.00, TRUE, '2020-01-01', '香港不征收销售税或增值税');

-- ============================================================
-- 插入地区数据保护数据
-- ============================================================
INSERT INTO region_data_protection (region_code, regulation_name, regulation_code, is_active, requires_consent, consent_type, data_retention_days, right_to_access, right_to_deletion, right_to_portability, right_to_rectification, right_to_object, data_breach_notification_hours, cross_border_transfer_rules, data_localization_required, dpo_required, encryption_required, authority, effective_date) VALUES
('CN', '个人信息保护法', 'PIPL', TRUE, TRUE, 'explicit', 365, TRUE, TRUE, TRUE, TRUE, TRUE, 72, '{"requires_assessment": true, "approved_countries": []}', TRUE, FALSE, TRUE, '国家互联网信息办公室', '2021-11-01'),
('US', 'California Consumer Privacy Act', 'CCPA', TRUE, TRUE, 'opt_out', 365, TRUE, TRUE, TRUE, TRUE, TRUE, 72, '{"requires_consent": false, "approved_countries": []}', FALSE, FALSE, FALSE, 'California Attorney General', '2020-01-01'),
('EU', 'General Data Protection Regulation', 'GDPR', TRUE, TRUE, 'explicit', 2555, TRUE, TRUE, TRUE, TRUE, TRUE, 72, '{"requires_adequacy": true, "approved_countries": ["JP", "KR", "CA", "AR", "NZ", "CH", "GB"]}', FALSE, TRUE, TRUE, 'European Data Protection Board', '2018-05-25'),
('GB', 'UK General Data Protection Regulation', 'UK GDPR', TRUE, TRUE, 'explicit', 2555, TRUE, TRUE, TRUE, TRUE, TRUE, 72, '{"requires_adequacy": true, "approved_countries": ["EU", "EEA"]}', FALSE, TRUE, TRUE, 'Information Commissioner''s Office', '2021-01-01'),
('JP', '個人情報保護法', 'APPI', TRUE, TRUE, 'opt_in', 1825, TRUE, TRUE, FALSE, TRUE, TRUE, 72, '{"requires_consent": true, "approved_countries": []}', FALSE, FALSE, FALSE, '個人情報保護委員会', '2003-05-30'),
('HK', '個人資料（私隱）條例', 'PDPO', TRUE, TRUE, 'explicit', 2555, TRUE, TRUE, TRUE, TRUE, TRUE, 72, '{"requires_consent": true, "approved_countries": []}', FALSE, FALSE, FALSE, '香港個人資料私隱專員公署', '1996-12-20');

-- ============================================================
-- 脚本完成提示
-- ============================================================
SELECT '国际化与多地域支持模块数据库迁移完成！' AS migration_status,
       '共创建 13 张表，插入语言、货币、地区、汇率、支付、配送、合规等基础数据' AS migration_details;
