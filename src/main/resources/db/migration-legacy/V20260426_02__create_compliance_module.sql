-- ============================================================
-- 合规与监管模块数据库迁移脚本
-- Compliance & Regulatory Module Database Migration
-- 
-- 功能：宠物身份备案、资质审核、税务辅助、隐私保护、监管中心
-- - 宠物身份备案管理（芯片、身份、免疫）
-- - 资质审核管理（资质、审核、日志）
-- - 税务辅助管理（申报、提醒、政策）
-- - 隐私保护管理（政策、访问日志、脱敏规则）
-- - 监管中心管理（合规看板、风险预警、合规报告）
--
-- 数据库：MySQL 8.x
-- 编码：UTF-8
-- 执行时间：2026-04-26
-- ============================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 一、宠物身份备案相关表
-- ============================================================

-- ============================================================
-- 1. pet_chip (宠物芯片表)
-- 用于记录宠物芯片植入信息
-- ============================================================
CREATE TABLE IF NOT EXISTS pet_chip (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '芯片 ID',
  chip_code VARCHAR(50) NOT NULL COMMENT '芯片编码（15 位国际标准）',
  pet_id INT NOT NULL COMMENT '宠物 ID',
  implant_date DATE COMMENT '植入日期',
  implant_location VARCHAR(255) COMMENT '植入位置（机构名称）',
  implant_address VARCHAR(255) COMMENT '植入地址',
  chip_brand VARCHAR(100) COMMENT '芯片品牌',
  chip_model VARCHAR(100) COMMENT '芯片型号',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否激活：true-激活，false-未激活',
  remark TEXT COMMENT '备注',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_chip_code (chip_code),
  INDEX idx_pet_id (pet_id),
  INDEX idx_implant_date (implant_date),
  INDEX idx_chip_brand (chip_brand),
  INDEX idx_is_active (is_active),
  
  -- 外键约束
  CONSTRAINT fk_chip_pet FOREIGN KEY (pet_id) REFERENCES pet(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='宠物芯片表';

-- ============================================================
-- 2. pet_identity (宠物身份表)
-- 用于记录宠物详细身份信息
-- ============================================================
CREATE TABLE IF NOT EXISTS pet_identity (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '身份 ID',
  user_id INT NOT NULL COMMENT '用户 ID（宠物主人）',
  merchant_id INT COMMENT '商家 ID（如从商家处购买）',
  name VARCHAR(50) NOT NULL COMMENT '宠物名称',
  breed VARCHAR(100) COMMENT '品种',
  type VARCHAR(50) NOT NULL COMMENT '类型：dog/cat/other',
  age INT COMMENT '年龄（月）',
  gender ENUM('male', 'female') COMMENT '性别',
  color VARCHAR(50) COMMENT '颜色',
  weight DECIMAL(5,2) COMMENT '体重（kg）',
  health_status ENUM('healthy', 'sick', 'recovering') DEFAULT 'healthy' COMMENT '健康状态',
  sterilization_status ENUM('yes', 'no', 'planned') DEFAULT 'no' COMMENT '绝育状态',
  description TEXT COMMENT '宠物描述',
  avatar VARCHAR(255) COMMENT '宠物头像 URL',
  is_lost BOOLEAN DEFAULT FALSE COMMENT '是否走失',
  lost_date DATE COMMENT '走失日期',
  found_date DATE COMMENT '找到日期',
  lost_location VARCHAR(255) COMMENT '走失地点',
  chip_id INT COMMENT '关联芯片 ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_user_id (user_id),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_type (type),
  INDEX idx_gender (gender),
  INDEX idx_health_status (health_status),
  INDEX idx_is_lost (is_lost),
  INDEX idx_chip_id (chip_id),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_identity_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_identity_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_identity_chip FOREIGN KEY (chip_id) REFERENCES pet_chip(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='宠物身份表';

-- ============================================================
-- 3. pet_immunity (宠物免疫表)
-- 用于记录宠物免疫接种信息
-- ============================================================
CREATE TABLE IF NOT EXISTS pet_immunity (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '免疫 ID',
  pet_id INT NOT NULL COMMENT '宠物 ID',
  vaccine_name VARCHAR(100) NOT NULL COMMENT '疫苗名称',
  vaccine_batch VARCHAR(100) COMMENT '疫苗批次号',
  vaccine_type ENUM('rabies', 'distemper', 'parvovirus', 'hepatitis', 'leptospirosis', 'parainfluenza', 'other') COMMENT '疫苗类型',
  immunity_date DATE NOT NULL COMMENT '接种日期',
  validity_period INT COMMENT '有效期（天）',
  next_immunity_date DATE COMMENT '下次接种日期',
  veterinary_id INT COMMENT '兽医 ID',
  veterinary_name VARCHAR(100) COMMENT '兽医姓名',
  immunity_institution VARCHAR(255) COMMENT '免疫机构',
  immunity_certificate VARCHAR(255) COMMENT '免疫证明 URL',
  immunity_location VARCHAR(255) COMMENT '接种地点',
  reaction_note TEXT COMMENT '接种反应记录',
  is_valid BOOLEAN DEFAULT TRUE COMMENT '是否有效',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_pet_id (pet_id),
  INDEX idx_vaccine_name (vaccine_name),
  INDEX idx_vaccine_type (vaccine_type),
  INDEX idx_immunity_date (immunity_date),
  INDEX idx_next_immunity_date (next_immunity_date),
  INDEX idx_veterinary_id (veterinary_id),
  INDEX idx_is_valid (is_valid),
  
  -- 外键约束
  CONSTRAINT fk_immunity_pet FOREIGN KEY (pet_id) REFERENCES pet(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_immunity_veterinary FOREIGN KEY (veterinary_id) REFERENCES merchant(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='宠物免疫表';

-- ============================================================
-- 二、资质审核相关表
-- ============================================================

-- ============================================================
-- 4. qualification (资质表)
-- 用于记录商家/用户/供应商等各类资质信息
-- ============================================================
CREATE TABLE IF NOT EXISTS qualification (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '资质 ID',
  merchant_id INT COMMENT '商家 ID',
  user_id INT COMMENT '用户 ID',
  type ENUM('shop', 'vet', 'supplier', 'live') NOT NULL COMMENT '资质类型：shop-店铺，vet-兽医，supplier-供应商，live-活体',
  name VARCHAR(255) NOT NULL COMMENT '资质名称',
  license_number VARCHAR(100) NOT NULL COMMENT '证照编号',
  legal_person VARCHAR(100) COMMENT '法人/负责人',
  registered_address VARCHAR(255) COMMENT '注册地址',
  business_scope TEXT COMMENT '经营范围',
  registered_capital DECIMAL(12,2) COMMENT '注册资本（万元）',
  issue_date DATE COMMENT '发证日期',
  expiry_date DATE COMMENT '到期日期',
  issuing_authority VARCHAR(255) COMMENT '发证机关',
  status ENUM('pending', 'initial_audit', 'review', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审核状态',
  audit_reject_reason TEXT COMMENT '驳回原因',
  certificates TEXT COMMENT '资质附件（多张图片 URL，逗号分隔）',
  remark TEXT COMMENT '备注',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_user_id (user_id),
  INDEX idx_type (type),
  INDEX idx_license_number (license_number),
  INDEX idx_status (status),
  INDEX idx_expiry_date (expiry_date),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_qualification_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_qualification_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资质表';

-- ============================================================
-- 5. qualification_audit (资质审核表)
-- 用于记录资质审核流程
-- ============================================================
CREATE TABLE IF NOT EXISTS qualification_audit (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '审核 ID',
  qualification_id INT NOT NULL COMMENT '资质 ID',
  auditor_id INT NOT NULL COMMENT '审核人 ID（平台管理员）',
  auditor_name VARCHAR(100) COMMENT '审核人姓名',
  audit_stage ENUM('initial', 'review') NOT NULL COMMENT '审核阶段：initial-初审，review-复审',
  audit_result ENUM('approved', 'rejected') NOT NULL COMMENT '审核结果',
  audit_comment TEXT COMMENT '审核意见',
  audit_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '审核时间',
  next_auditor_id INT COMMENT '下一审核人 ID（复审时使用）',
  rejection_reason TEXT COMMENT '驳回原因',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_qualification_id (qualification_id),
  INDEX idx_auditor_id (auditor_id),
  INDEX idx_audit_stage (audit_stage),
  INDEX idx_audit_result (audit_result),
  INDEX idx_audit_date (audit_date),
  INDEX idx_next_auditor_id (next_auditor_id),
  
  -- 外键约束
  CONSTRAINT fk_audit_qualification FOREIGN KEY (qualification_id) REFERENCES qualification(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_audit_auditor FOREIGN KEY (auditor_id) REFERENCES admin(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_audit_next_auditor FOREIGN KEY (next_auditor_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资质审核表';

-- ============================================================
-- 6. qualification_log (资质日志表)
-- 用于记录资质操作日志
-- ============================================================
CREATE TABLE IF NOT EXISTS qualification_log (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '日志 ID',
  qualification_id INT NOT NULL COMMENT '资质 ID',
  operator_id INT NOT NULL COMMENT '操作人 ID',
  operator_name VARCHAR(100) COMMENT '操作人姓名',
  operation_type ENUM('create', 'submit', 'modify', 'audit', 'approve', 'reject', 'renew', 'cancel') NOT NULL COMMENT '操作类型',
  operation_detail TEXT COMMENT '操作详情',
  operation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  ip_address VARCHAR(50) COMMENT '操作 IP',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_qualification_id (qualification_id),
  INDEX idx_operator_id (operator_id),
  INDEX idx_operation_type (operation_type),
  INDEX idx_operation_date (operation_date),
  
  -- 外键约束
  CONSTRAINT fk_log_qualification FOREIGN KEY (qualification_id) REFERENCES qualification(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资质日志表';

-- ============================================================
-- 三、税务辅助相关表
-- ============================================================

-- ============================================================
-- 7. tax_declaration (税务申报表)
-- 用于记录商家税务申报信息
-- ============================================================
CREATE TABLE IF NOT EXISTS tax_declaration (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '申报 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  tax_type ENUM('vat', 'income_tax', 'service_tax', 'other') NOT NULL COMMENT '税种：vat-增值税，income_tax-所得税，service_tax-营业税',
  declaration_period VARCHAR(20) NOT NULL COMMENT '申报期间（如 2026-01）',
  declaration_amount DECIMAL(12,2) COMMENT '申报金额',
  tax_amount DECIMAL(12,2) COMMENT '税额',
  tax_rate DECIMAL(5,4) COMMENT '税率',
  taxable_income DECIMAL(12,2) COMMENT '应纳税所得额',
  deduction_amount DECIMAL(12,2) COMMENT '减免金额',
  actual_tax DECIMAL(12,2) COMMENT '实缴税额',
  status ENUM('draft', 'submitted', 'audited', 'paid', 'overdue') DEFAULT 'draft' COMMENT '申报状态',
  declaration_date DATE COMMENT '申报日期',
  deadline DATE COMMENT '截止日期',
  payment_date DATE COMMENT '缴纳日期',
  payment_voucher VARCHAR(255) COMMENT '缴款凭证 URL',
  auditor_id INT COMMENT '审核人 ID',
  audit_date DATE COMMENT '审核日期',
  audit_comment TEXT COMMENT '审核意见',
  remark TEXT COMMENT '备注',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_tax_type (tax_type),
  INDEX idx_declaration_period (declaration_period),
  INDEX idx_status (status),
  INDEX idx_declaration_date (declaration_date),
  INDEX idx_deadline (deadline),
  INDEX idx_auditor_id (auditor_id),
  
  -- 外键约束
  CONSTRAINT fk_declaration_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_declaration_auditor FOREIGN KEY (auditor_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='税务申报表';

-- ============================================================
-- 8. tax_reminder (税务提醒表)
-- 用于税务申报提醒
-- ============================================================
CREATE TABLE IF NOT EXISTS tax_reminder (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '提醒 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  tax_type ENUM('vat', 'income_tax', 'service_tax', 'other') NOT NULL COMMENT '税种',
  declaration_period VARCHAR(20) NOT NULL COMMENT '申报期间',
  reminder_date DATE NOT NULL COMMENT '提醒日期',
  reminder_method ENUM('email', 'system', 'sms') COMMENT '提醒方式',
  reminder_content TEXT COMMENT '提醒内容',
  is_sent BOOLEAN DEFAULT FALSE COMMENT '是否已发送',
  sent_date TIMESTAMP NULL COMMENT '发送时间',
  is_read BOOLEAN DEFAULT FALSE COMMENT '是否已读',
  read_date TIMESTAMP NULL COMMENT '阅读时间',
  is_completed BOOLEAN DEFAULT FALSE COMMENT '是否已完成申报',
  completed_date DATE NULL COMMENT '完成申报日期',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_tax_type (tax_type),
  INDEX idx_reminder_date (reminder_date),
  INDEX idx_is_sent (is_sent),
  INDEX idx_is_read (is_read),
  INDEX idx_is_completed (is_completed),
  
  -- 外键约束
  CONSTRAINT fk_reminder_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='税务提醒表';

-- ============================================================
-- 9. tax_policy (税务政策表)
-- 用于存储税务政策信息
-- ============================================================
CREATE TABLE IF NOT EXISTS tax_policy (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '政策 ID',
  title VARCHAR(255) NOT NULL COMMENT '政策标题',
  content TEXT NOT NULL COMMENT '政策内容',
  policy_number VARCHAR(100) COMMENT '政策文号',
  issue_department VARCHAR(255) COMMENT '发布部门',
  issue_date DATE COMMENT '发布日期',
  effective_date DATE COMMENT '生效日期',
  expiry_date DATE COMMENT '失效日期',
  policy_type ENUM('national', 'local', 'industry') COMMENT '政策类型',
  applicable_scope TEXT COMMENT '适用范围',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否有效',
  attachment_url VARCHAR(255) COMMENT '附件 URL',
  view_count INT DEFAULT 0 COMMENT '浏览次数',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_policy_number (policy_number),
  INDEX idx_issue_date (issue_date),
  INDEX idx_effective_date (effective_date),
  INDEX idx_policy_type (policy_type),
  INDEX idx_is_active (is_active),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='税务政策表';

-- ============================================================
-- 四、隐私保护相关表
-- ============================================================

-- ============================================================
-- 10. privacy_policy (隐私政策表)
-- 用于存储平台隐私政策版本
-- ============================================================
CREATE TABLE IF NOT EXISTS privacy_policy (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '政策 ID',
  version VARCHAR(20) NOT NULL COMMENT '版本号（如 v1.0.0）',
  title VARCHAR(255) NOT NULL COMMENT '政策标题',
  content TEXT NOT NULL COMMENT '政策内容',
  summary TEXT COMMENT '政策摘要',
  effective_date DATE NOT NULL COMMENT '生效日期',
  is_current BOOLEAN DEFAULT FALSE COMMENT '是否当前有效版本',
  previous_version_id INT COMMENT '上一版本 ID',
  change_log TEXT COMMENT '变更日志',
  created_by INT COMMENT '创建人 ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  UNIQUE KEY uk_version (version),
  INDEX idx_effective_date (effective_date),
  INDEX idx_is_current (is_current),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_privacy_creator FOREIGN KEY (created_by) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='隐私政策表';

-- ============================================================
-- 11. data_access_log (数据访问日志表)
-- 用于记录敏感数据访问日志
-- ============================================================
CREATE TABLE IF NOT EXISTS data_access_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '日志 ID',
  user_id INT COMMENT '用户 ID',
  user_type ENUM('user', 'merchant', 'admin') COMMENT '用户类型',
  data_type ENUM('user_info', 'pet_info', 'order_info', 'payment_info', 'health_info', 'other') NOT NULL COMMENT '数据类型',
  data_id INT COMMENT '数据 ID',
  operation_type ENUM('view', 'export', 'modify', 'delete') NOT NULL COMMENT '操作类型',
  access_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '访问时间',
  ip_address VARCHAR(50) COMMENT 'IP 地址',
  user_agent TEXT COMMENT '用户代理',
  request_method VARCHAR(20) COMMENT '请求方法',
  request_url VARCHAR(255) COMMENT '请求 URL',
  access_result ENUM('success', 'failure') DEFAULT 'success' COMMENT '访问结果',
  failure_reason TEXT COMMENT '失败原因',
  session_id VARCHAR(100) COMMENT '会话 ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_user_id (user_id),
  INDEX idx_user_type (user_type),
  INDEX idx_data_type (data_type),
  INDEX idx_data_id (data_id),
  INDEX idx_operation_type (operation_type),
  INDEX idx_access_time (access_time),
  INDEX idx_ip_address (ip_address),
  INDEX idx_access_result (access_result)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据访问日志表';

-- ============================================================
-- 12. data_masking_rule (数据脱敏规则表)
-- 用于定义数据脱敏规则
-- ============================================================
CREATE TABLE IF NOT EXISTS data_masking_rule (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '规则 ID',
  data_type ENUM('user_info', 'merchant_info', 'order_info', 'payment_info') NOT NULL COMMENT '数据类型',
  table_name VARCHAR(100) NOT NULL COMMENT '表名',
  field_name VARCHAR(100) NOT NULL COMMENT '字段名',
  masking_type ENUM('replace', 'hide', 'encrypt', 'hash') NOT NULL COMMENT '脱敏类型：replace-替换，hide-隐藏，encrypt-加密，hash-哈希',
  masking_rule TEXT COMMENT '脱敏规则（如手机号：138****1234）',
  mask_character VARCHAR(10) DEFAULT '*' COMMENT '掩码字符',
  show_prefix INT DEFAULT 3 COMMENT '显示前缀位数',
  show_suffix INT DEFAULT 4 COMMENT '显示后缀位数',
  encryption_algorithm VARCHAR(50) COMMENT '加密算法（如 AES-256）',
  is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
  priority INT DEFAULT 0 COMMENT '优先级（数值越大优先级越高）',
  description VARCHAR(255) COMMENT '规则描述',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_data_type (data_type),
  INDEX idx_table_name (table_name),
  INDEX idx_field_name (field_name),
  INDEX idx_masking_type (masking_type),
  INDEX idx_is_active (is_active),
  INDEX idx_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数据脱敏规则表';

-- ============================================================
-- 五、监管中心相关表
-- ============================================================

-- ============================================================
-- 13. compliance_dashboard (合规看板表)
-- 用于存储商家合规指标统计数据
-- ============================================================
CREATE TABLE IF NOT EXISTS compliance_dashboard (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '看板 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  pet_registration_rate DECIMAL(5,2) COMMENT '宠物身份备案率（%）',
  pet_chip_rate DECIMAL(5,2) COMMENT '宠物芯片植入率（%）',
  pet_immunity_rate DECIMAL(5,2) COMMENT '宠物免疫接种率（%）',
  qualification_audit_rate DECIMAL(5,2) COMMENT '资质审核通过率（%）',
  tax_compliance_rate DECIMAL(5,2) COMMENT '税务合规率（%）',
  privacy_protection_index DECIMAL(5,2) COMMENT '隐私保护指数（%）',
  data_security_score DECIMAL(5,2) COMMENT '数据安全评分',
  overall_compliance_score DECIMAL(5,2) COMMENT '综合合规评分',
  statistics_date DATE NOT NULL COMMENT '统计日期',
  statistics_period ENUM('daily', 'weekly', 'monthly', 'quarterly', 'yearly') DEFAULT 'monthly' COMMENT '统计周期',
  risk_count INT DEFAULT 0 COMMENT '风险预警数量',
  resolved_risk_count INT DEFAULT 0 COMMENT '已解决风险数量',
  complaint_count INT DEFAULT 0 COMMENT '投诉数量',
  violation_count INT DEFAULT 0 COMMENT '违规数量',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  UNIQUE KEY uk_merchant_date (merchant_id, statistics_date, statistics_period),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_statistics_date (statistics_date),
  INDEX idx_statistics_period (statistics_period),
  INDEX idx_overall_compliance_score (overall_compliance_score),
  
  -- 外键约束
  CONSTRAINT fk_dashboard_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='合规看板表';

-- ============================================================
-- 14. risk_warning (风险预警表)
-- 用于记录和跟踪风险预警
-- ============================================================
CREATE TABLE IF NOT EXISTS risk_warning (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '预警 ID',
  merchant_id INT COMMENT '商家 ID',
  user_id INT COMMENT '用户 ID',
  risk_type ENUM('qualification', 'tax', 'privacy', 'compliance', 'operation', 'legal') NOT NULL COMMENT '风险类型',
  risk_level ENUM('high', 'medium', 'low') NOT NULL COMMENT '风险等级',
  risk_title VARCHAR(255) NOT NULL COMMENT '风险标题',
  risk_description TEXT NOT NULL COMMENT '风险描述',
  risk_evidence TEXT COMMENT '风险证据',
  suggestion TEXT COMMENT '处理建议',
  status ENUM('pending', 'processing', 'resolved', 'ignored') DEFAULT 'pending' COMMENT '处理状态',
  handler_id INT COMMENT '处理人 ID',
  handler_name VARCHAR(100) COMMENT '处理人姓名',
  handle_comment TEXT COMMENT '处理意见',
  resolved_at TIMESTAMP NULL COMMENT '解决时间',
  deadline DATE COMMENT '处理截止日期',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_user_id (user_id),
  INDEX idx_risk_type (risk_type),
  INDEX idx_risk_level (risk_level),
  INDEX idx_status (status),
  INDEX idx_handler_id (handler_id),
  INDEX idx_created_at (created_at),
  INDEX idx_deadline (deadline),
  
  -- 外键约束
  CONSTRAINT fk_risk_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_risk_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_risk_handler FOREIGN KEY (handler_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='风险预警表';

-- ============================================================
-- 15. compliance_report (合规报告表)
-- 用于存储合规报告数据
-- ============================================================
CREATE TABLE IF NOT EXISTS compliance_report (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '报告 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  report_type ENUM('monthly', 'quarterly', 'yearly', 'special') NOT NULL COMMENT '报告类型',
  report_period VARCHAR(20) NOT NULL COMMENT '报告期间（如 2026-01）',
  report_title VARCHAR(255) NOT NULL COMMENT '报告标题',
  report_data JSON COMMENT '报告数据（JSON 格式）',
  summary TEXT COMMENT '报告摘要',
  compliance_score DECIMAL(5,2) COMMENT '合规评分',
  risk_summary TEXT COMMENT '风险汇总',
  improvement_suggestions TEXT COMMENT '改进建议',
  generated_by INT COMMENT '生成人 ID',
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '生成时间',
  is_submitted BOOLEAN DEFAULT FALSE COMMENT '是否已提交',
  submitted_at TIMESTAMP NULL COMMENT '提交时间',
  auditor_id INT COMMENT '审核人 ID',
  audit_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审核状态',
  audit_comment TEXT COMMENT '审核意见',
  audit_at TIMESTAMP NULL COMMENT '审核时间',
  file_url VARCHAR(255) COMMENT '报告文件 URL',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_report_type (report_type),
  INDEX idx_report_period (report_period),
  INDEX idx_generated_at (generated_at),
  INDEX idx_is_submitted (is_submitted),
  INDEX idx_audit_status (audit_status),
  INDEX idx_auditor_id (auditor_id),
  
  -- 外键约束
  CONSTRAINT fk_report_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_report_generator FOREIGN KEY (generated_by) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_report_auditor FOREIGN KEY (auditor_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='合规报告表';

-- 恢复外键约束检查
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 基础数据插入
-- ============================================================

-- ============================================================
-- 插入数据脱敏规则（基础模板）
-- ============================================================
INSERT INTO data_masking_rule (data_type, table_name, field_name, masking_type, masking_rule, mask_character, show_prefix, show_suffix, is_active, priority, description) VALUES
('user_info', 'user', 'phone', 'replace', '显示前 3 位和后 4 位，中间用*替换', '*', 3, 4, TRUE, 10, '用户手机号脱敏'),
('user_info', 'user', 'email', 'replace', '显示前 3 位和@后面的部分，中间用*替换', '*', 3, 0, TRUE, 10, '用户邮箱脱敏'),
('user_info', 'user', 'id_card', 'replace', '显示前 6 位和后 4 位，中间用*替换', '*', 6, 4, TRUE, 20, '用户身份证号脱敏'),
('merchant_info', 'merchant', 'phone', 'replace', '显示前 3 位和后 4 位，中间用*替换', '*', 3, 4, TRUE, 10, '商家联系电话脱敏'),
('merchant_info', 'merchant', 'email', 'replace', '显示前 3 位和@后面的部分，中间用*替换', '*', 3, 0, TRUE, 10, '商家邮箱脱敏'),
('payment_info', 'product_order', 'payment_account', 'replace', '显示前 4 位和后 4 位，中间用*替换', '*', 4, 4, TRUE, 20, '支付账号脱敏');

-- ============================================================
-- 插入税务政策示例数据
-- ============================================================
INSERT INTO tax_policy (title, content, policy_number, issue_department, issue_date, effective_date, policy_type, applicable_scope, is_active) VALUES
('关于宠物服务行业增值税优惠政策的通知', 
'为支持宠物服务行业发展，经研究决定，对符合条件的宠物服务企业给予增值税优惠政策。具体内容如下：\n\n一、优惠对象\n在境内依法设立并从事宠物美容、宠物医疗、宠物寄养等服务的增值税一般纳税人。\n\n二、优惠政策\n1. 对月销售额不超过 10 万元的小规模纳税人，免征增值税。\n2. 对提供宠物医疗服务的企业，适用 6% 的增值税税率。\n3. 对提供宠物美容、寄养等服务的企业，适用 6% 的增值税税率。\n\n三、申报要求\n企业应按规定进行纳税申报，并留存相关资料备查。\n\n四、执行时间\n本政策自 2026 年 1 月 1 日起执行，有效期至 2026 年 12 月 31 日。',
'财税〔2026〕1 号', 
'财政部 国家税务总局', 
'2026-01-01', 
'2026-01-01', 
'national', 
'从事宠物服务行业的增值税一般纳税人', 
TRUE),

('宠物服务企业所得税减免政策', 
'为进一步减轻宠物服务企业负担，促进宠物服务行业健康发展，现就将宠物服务企业所得税优惠政策通知如下：\n\n一、优惠对象\n符合小型微利企业条件的宠物服务企业。\n\n二、优惠政策\n1. 对年应纳税所得额不超过 100 万元的部分，减按 25% 计入应纳税所得额，按 20% 的税率缴纳企业所得税。\n2. 对年应纳税所得额超过 100 万元但不超过 300 万元的部分，减按 50% 计入应纳税所得额，按 20% 的税率缴纳企业所得税。\n\n三、申报要求\n企业在年度汇算清缴时申报享受上述优惠政策。\n\n四、执行时间\n本政策自 2026 年 1 月 1 日起执行。',
'财税〔2026〕2 号', 
'财政部 国家税务总局', 
'2026-01-15', 
'2026-01-01', 
'national', 
'符合小型微利企业条件的宠物服务企业', 
TRUE);

-- ============================================================
-- 插入隐私政策示例数据
-- ============================================================
INSERT INTO privacy_policy (version, title, content, summary, effective_date, is_current, change_log) VALUES
('v1.0.0', 
'宠物服务平台隐私政策', 
'一、我们如何收集和使用您的个人信息\n我们会收集您的个人信息，包括但不限于：\n1. 账户信息：用户名、密码、手机号码、邮箱地址等\n2. 宠物信息：宠物名称、品种、年龄、健康状况等\n3. 订单信息：订单内容、支付信息、收货地址等\n4. 设备信息：设备型号、操作系统、IP 地址等\n\n我们收集这些信息用于：\n1. 为您提供服务\n2. 改进和优化服务\n3. 保障服务安全\n4. 符合法律法规要求\n\n二、我们如何共享、转让、公开披露您的个人信息\n1. 共享：我们不会与任何公司、组织和个人共享您的个人信息，但以下情况除外：\n   - 获得您的明确同意\n   - 根据法律法规或政府主管部门的强制性要求\n\n2. 转让：我们不会将您的个人信息转让给任何公司、组织和个人，但以下情况除外：\n   - 获得您的明确同意\n   - 在涉及合并、收购或破产清算时\n\n3. 公开披露：我们仅会在以下情况下，公开披露您的个人信息：\n   - 获得您的明确同意\n   - 基于法律规定\n\n三、我们如何保护您的个人信息\n1. 我们已使用符合业界标准的安全防护措施保护您提供的个人信息\n2. 我们建立专门的管理制度、流程和组织确保信息安全\n3. 我们严格限制数据访问权限\n4. 我们采取加密技术保护数据安全\n\n四、您的权利\n您有权：\n1. 访问您的个人信息\n2. 更正您的个人信息\n3. 删除您的个人信息\n4. 改变您授权同意的范围\n5. 个人信息主体注销账户\n\n五、政策更新\n我们可能会适时对本隐私政策进行修订。当本政策的条款发生变更时，我们会在版本更新时以适当的方式向您提示变更后的政策。',
'本隐私政策说明我们如何收集、使用、存储、共享和保护您的个人信息，以及您如何行使您的权利。',
'2026-01-01', 
TRUE, 
'初始版本');

-- ============================================================
-- 脚本完成提示
-- ============================================================
SELECT '合规与监管模块数据库迁移完成！' AS migration_status,
       '共创建 15 张表，插入基础脱敏规则、税务政策和隐私政策模板' AS migration_details;
