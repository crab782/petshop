# 平台风控系统规格说明书

## Why
为平台管理员提供一个全面的风险管理系统，实现对交易风险、内容风险、资质风险、数据风险和安全风险的统一管控，提升平台安全性和合规性，降低运营风险。

## What Changes
- **新增平台风控主页面**：作为风控系统的入口和仪表盘
- **交易风控模块**：虚假交易检测、恶意下单识别、刷单检测、交易异常预警、支付风险管控、退款风险审核
- **内容风控模块**：用户发布内容审核、店铺宣传内容审核、商品描述审核、违规内容检测处理、内容审核日志
- **资质风控模块**：店铺资质审核、供应商资质审核、兽医资质审核、资质到期提醒、资质更新审核、虚假资质检测处罚
- **数据风控模块**：用户数据监控、店铺数据监控、交易数据监控、异常数据检测预警、数据泄露防护、数据合规管控
- **安全风控模块**：账号安全监控、支付安全监控、系统安全监控、黑客攻击检测拦截、恶意访问检测、安全日志审计、安全漏洞修复
- **后端 API 接口**：完整的 CRUD、风险检测、预警处理接口
- **数据库表结构**：新增风控相关业务表
- **前端路由和菜单**：在平台端左侧菜单添加风控管理入口

## Impact
- **受影响的功能**：平台端首页、菜单系统、权限管理、商家审核、用户管理
- **受影响的代码**：
  - 后端：新增风控相关 Controller、Service、Entity、Mapper、风险检测算法
  - 前端：新增风控相关页面组件、API 调用模块、路由配置、图表展示
  - 数据库：新增 20+ 张风控业务表
- **依赖关系**：依赖现有的用户管理、商家管理、订单管理、评价管理等基础功能

## ADDED Requirements

### Requirement: 交易风控
系统 SHALL 提供以下功能：
- 虚假交易检测（基于行为模式、交易频率、金额异常）
- 恶意下单识别（恶意差评师、职业索赔人识别）
- 刷单检测（异常交易模式、关联账号分析）
- 交易异常预警（大额交易、频繁退款、异常时间交易）
- 支付风险管控（支付异常、盗刷风险、支付渠道风险）
- 退款风险审核（恶意退款、虚假退款、退款欺诈）

#### Scenario: 虚假交易检测
- **WHEN** 系统检测到异常交易模式（如同一 IP 频繁下单、短时间内大量交易）
- **THEN** 自动标记为可疑交易并触发预警
- **THEN** 风控管理员可在风控系统中查看详情并处理

### Requirement: 内容风控
系统 SHALL 提供以下功能：
- 用户发布内容审核（评价、动态、反馈）
- 店铺宣传内容审核（店铺介绍、宣传图片、广告语）
- 商品描述审核（商品详情、图片、价格描述）
- 违规内容检测（色情、暴力、虚假宣传、违禁品）
- 违规内容处理（下架、删除、处罚）
- 内容审核日志（审核记录、处理历史）

#### Scenario: 违规内容检测
- **WHEN** 用户发布内容或商家上传商品/宣传内容
- **THEN** 系统自动进行敏感词检测和图片识别
- **THEN** 发现违规内容自动标记并通知审核员
- **THEN** 审核员可在风控系统中审核并处理

### Requirement: 资质风控
系统 SHALL 提供以下功能：
- 店铺资质审核（营业执照、经营许可证）
- 供应商资质审核（供应资质、授权证书）
- 兽医资质审核（执业兽医资格证、资质等级）
- 资质到期提醒（提前 30 天、7 天提醒）
- 资质更新审核（资质变更、续期审核）
- 虚假资质检测（PS 检测、官方核验）
- 资质处罚（下架服务、关店整顿）

#### Scenario: 资质到期提醒
- **WHEN** 商家资质距离到期日期<30 天
- **THEN** 系统自动发送提醒通知（站内信 + 短信 + 邮件）
- **THEN** 风控系统中显示待更新资质列表
- **WHEN** 资质过期未更新
- **THEN** 自动下架相关服务/商品

### Requirement: 数据风控
系统 SHALL 提供以下功能：
- 用户数据监控（数据访问、数据修改、数据导出）
- 店铺数据监控（数据异常、数据泄露风险）
- 交易数据监控（交易数据完整性、一致性）
- 异常数据检测（数据突变、异常访问模式）
- 数据泄露防护（敏感数据加密、访问控制、水印）
- 数据合规管控（GDPR、个人信息保护法合规）
- 数据审计日志（数据操作记录）

#### Scenario: 数据泄露防护
- **WHEN** 检测到异常数据访问（大量导出、非工作时间访问）
- **THEN** 系统自动阻断并触发预警
- **THEN** 风控管理员可查看访问日志并处理

### Requirement: 安全风控
系统 SHALL 提供以下功能：
- 账号安全监控（异常登录、密码暴力破解、账号盗用）
- 支付安全监控（支付异常、盗刷风险）
- 系统安全监控（系统漏洞、异常访问、DDoS 攻击）
- 黑客攻击检测（SQL 注入、XSS 攻击、CSRF 攻击）
- 恶意访问检测（爬虫、刷接口、恶意扫描）
- 安全日志审计（登录日志、操作日志、访问日志）
- 安全漏洞修复（漏洞扫描、漏洞修复、补丁管理）

#### Scenario: 异常登录检测
- **WHEN** 检测到异常登录行为（异地登录、多设备登录、频繁失败）
- **THEN** 系统自动触发二次验证或临时冻结
- **THEN** 发送安全提醒通知用户
- **THEN** 风控系统中显示安全事件并记录

### Requirement: 风控系统入口
系统 SHALL 提供：
- 在平台端首页左侧菜单添加"风控管理"入口
- 点击后进入风控主页面
- 风控主页展示各模块入口和关键风险指标

## MODIFIED Requirements

### Requirement: 平台端菜单系统
**修改内容**：
- 在左侧菜单添加一级菜单项"风控管理"
- 子菜单包括：
  - 风控首页
  - 交易风控（包含 4 个子菜单）
  - 内容风控（包含 3 个子菜单）
  - 资质风控（包含 4 个子菜单）
  - 数据风控（包含 4 个子菜单）
  - 安全风控（包含 5 个子菜单）

### Requirement: 平台管理员权限
**修改内容**：
- 添加风控相关权限点
- 平台管理员默认拥有风控所有权限
- 可设置专门的风控管理员角色

## REMOVED Requirements
无

## 数据库表结构

### 新增表

#### 1. risk_transaction (交易风险表)
```sql
CREATE TABLE risk_transaction (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  user_id INT NOT NULL,
  merchant_id INT,
  risk_type VARCHAR(100) NOT NULL COMMENT '风险类型：false_trade/malicious_order/brush_order/abnormal',
  risk_level ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  risk_score INT NOT NULL COMMENT '风险评分 0-100',
  risk_description TEXT,
  risk_evidence TEXT COMMENT '风险证据 JSON',
  status ENUM('pending', 'investigating', 'confirmed', 'false_alarm', 'handled') DEFAULT 'pending',
  handler_id INT,
  handle_result TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_order_id (order_id),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_risk_level (risk_level)
);
```

#### 2. risk_transaction_rule (交易风控规则表)
```sql
CREATE TABLE risk_transaction_rule (
  id INT PRIMARY KEY AUTO_INCREMENT,
  rule_name VARCHAR(255) NOT NULL,
  rule_type VARCHAR(100) NOT NULL,
  rule_config TEXT NOT NULL COMMENT '规则配置 JSON',
  threshold DECIMAL(10,2) COMMENT '阈值',
  enabled BOOLEAN DEFAULT TRUE,
  priority INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 3. risk_content (内容风险表)
```sql
CREATE TABLE risk_content (
  id INT PRIMARY KEY AUTO_INCREMENT,
  content_type VARCHAR(100) NOT NULL COMMENT '内容类型：review/product/shop/dynamic',
  content_id INT NOT NULL,
  user_id INT,
  merchant_id INT,
  content_text TEXT,
  risk_keywords TEXT COMMENT '命中敏感词 JSON',
  risk_images TEXT COMMENT '违规图片 JSON',
  risk_type VARCHAR(100) NOT NULL COMMENT '风险类型：porn/violence/false_advertising/contraband',
  risk_level ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  auto_detect_result BOOLEAN DEFAULT TRUE,
  status ENUM('pending', 'reviewing', 'approved', 'rejected', 'deleted') DEFAULT 'pending',
  reviewer_id INT,
  review_result TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_content_type (content_type),
  INDEX idx_status (status)
);
```

#### 4. risk_sensitive_word (敏感词库表)
```sql
CREATE TABLE risk_sensitive_word (
  id INT PRIMARY KEY AUTO_INCREMENT,
  word VARCHAR(255) NOT NULL,
  word_type VARCHAR(100) NOT NULL COMMENT '敏感词类型：porn/violence/politics/contraband/advertisement',
  word_level ENUM('low', 'medium', 'high') NOT NULL,
  enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_word (word)
);
```

#### 5. risk_qualification (资质风险表)
```sql
CREATE TABLE risk_qualification (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL,
  qualification_type VARCHAR(100) NOT NULL COMMENT '资质类型：business_license/operation_permit/vet_license',
  qualification_name VARCHAR(255) NOT NULL,
  qualification_number VARCHAR(100),
  issue_date DATE,
  expiry_date DATE NOT NULL,
  qualification_images TEXT COMMENT '资质图片 JSON',
  status ENUM('valid', 'expiring_soon', 'expired', 'fake', 'under_review') DEFAULT 'valid',
  verification_result TEXT COMMENT '核验结果',
  reminder_sent BOOLEAN DEFAULT FALSE,
  reminder_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_status (status),
  INDEX idx_expiry_date (expiry_date)
);
```

#### 6. risk_qualification_reminder (资质提醒记录表)
```sql
CREATE TABLE risk_qualification_reminder (
  id INT PRIMARY KEY AUTO_INCREMENT,
  qualification_id INT NOT NULL,
  reminder_type ENUM('email', 'sms', '站内信') NOT NULL,
  reminder_content TEXT,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  received BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (qualification_id) REFERENCES risk_qualification(id)
);
```

#### 7. risk_data_access (数据访问日志表)
```sql
CREATE TABLE risk_data_access (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  data_type VARCHAR(100) NOT NULL COMMENT '数据类型：user/shop/transaction/financial',
  data_operation VARCHAR(100) NOT NULL COMMENT '操作类型：view/export/modify/delete',
  data_count INT COMMENT '数据条数',
  access_ip VARCHAR(50),
  access_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_abnormal BOOLEAN DEFAULT FALSE,
  abnormal_reason TEXT,
  INDEX idx_user_id (user_id),
  INDEX idx_access_time (access_time)
);
```

#### 8. risk_data_anomaly (数据异常表)
```sql
CREATE TABLE risk_data_anomaly (
  id INT PRIMARY KEY AUTO_INCREMENT,
  anomaly_type VARCHAR(100) NOT NULL,
  data_type VARCHAR(100) NOT NULL,
  anomaly_description TEXT,
  anomaly_value TEXT COMMENT '异常值',
  normal_value TEXT COMMENT '正常值范围',
  risk_level ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  status ENUM('pending', 'investigating', 'resolved', 'ignored') DEFAULT 'pending',
  handler_id INT,
  handle_result TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 9. risk_security_event (安全事件表)
```sql
CREATE TABLE risk_security_event (
  id INT PRIMARY KEY AUTO_INCREMENT,
  event_type VARCHAR(100) NOT NULL COMMENT '事件类型：login异常/支付安全/系统攻击/恶意访问',
  event_level ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  event_source VARCHAR(255) COMMENT '事件来源 IP/用户 ID',
  event_description TEXT,
  event_evidence TEXT COMMENT '证据 JSON',
  attack_type VARCHAR(100) COMMENT '攻击类型：sql_injection/xss/csrf/ddos',
  status ENUM('pending', 'handling', 'resolved', 'ignored') DEFAULT 'pending',
  handler_id INT,
  handle_result TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_event_type (event_type),
  INDEX idx_status (status)
);
```

#### 10. risk_security_log (安全日志表)
```sql
CREATE TABLE risk_security_log (
  id INT PRIMARY KEY AUTO_INCREMENT,
  log_type VARCHAR(100) NOT NULL COMMENT '日志类型：login/operation/access',
  user_id INT,
  operation VARCHAR(255),
  request_url VARCHAR(500),
  request_method VARCHAR(20),
  request_params TEXT,
  response_code INT,
  ip_address VARCHAR(50),
  user_agent TEXT,
  session_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_log_type (log_type),
  INDEX idx_created_at (created_at)
);
```

#### 11. risk_user_behavior (用户行为表)
```sql
CREATE TABLE risk_user_behavior (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  behavior_type VARCHAR(100) NOT NULL COMMENT '行为类型：login/order/payment/review',
  behavior_data TEXT COMMENT '行为数据 JSON',
  behavior_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address VARCHAR(50),
  device_info TEXT,
  risk_score INT DEFAULT 0,
  INDEX idx_user_id (user_id),
  INDEX idx_behavior_time (behavior_time)
);
```

#### 12. risk_blacklist (黑名单表)
```sql
CREATE TABLE risk_blacklist (
  id INT PRIMARY KEY AUTO_INCREMENT,
  blacklist_type VARCHAR(100) NOT NULL COMMENT '黑名单类型：user/ip/device/phone',
  blacklist_value VARCHAR(255) NOT NULL,
  reason TEXT,
  level ENUM('low', 'medium', 'high') NOT NULL,
  enabled BOOLEAN DEFAULT TRUE,
  expire_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_type_value (blacklist_type, blacklist_value)
);
```

#### 13. risk_warning_config (预警配置表)
```sql
CREATE TABLE risk_warning_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  warning_type VARCHAR(100) NOT NULL,
  warning_level ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  notification_method TEXT COMMENT '通知方式 JSON：["sms","email","站内信"]',
  notification_users TEXT COMMENT '通知用户 ID 列表 JSON',
  enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 14. risk_warning_record (预警记录表)
```sql
CREATE TABLE risk_warning_record (
  id INT PRIMARY KEY AUTO_INCREMENT,
  warning_type VARCHAR(100) NOT NULL,
  warning_level ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  warning_title VARCHAR(255) NOT NULL,
  warning_content TEXT,
  related_id INT COMMENT '关联 ID',
  notification_sent BOOLEAN DEFAULT FALSE,
  notification_time TIMESTAMP,
  handled BOOLEAN DEFAULT FALSE,
  handler_id INT,
  handle_result TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_warning_type (warning_type),
  INDEX idx_handled (handled)
);
```

#### 15. risk_model (风控模型表)
```sql
CREATE TABLE risk_model (
  id INT PRIMARY KEY AUTO_INCREMENT,
  model_name VARCHAR(255) NOT NULL,
  model_type VARCHAR(100) NOT NULL COMMENT '模型类型：交易/内容/资质/数据/安全',
  model_version VARCHAR(50),
  model_config TEXT COMMENT '模型配置 JSON',
  model_params TEXT COMMENT '模型参数 JSON',
  accuracy_rate DECIMAL(5,2) COMMENT '准确率',
  enabled BOOLEAN DEFAULT TRUE,
  last_train_time TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 16. risk_case (风控案件表)
```sql
CREATE TABLE risk_case (
  id INT PRIMARY KEY AUTO_INCREMENT,
  case_number VARCHAR(100) UNIQUE NOT NULL,
  case_type VARCHAR(100) NOT NULL,
  case_description TEXT,
  risk_level ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  related_risk_ids TEXT COMMENT '关联风险 ID 列表 JSON',
  status ENUM('pending', 'investigating', 'resolved', 'closed') DEFAULT 'pending',
  investigator_id INT,
  investigation_result TEXT,
  penalty_type VARCHAR(100),
  penalty_amount DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_case_number (case_number),
  INDEX idx_status (status)
);
```

#### 17-20. 其他辅助表
- risk_statistics (风控统计表)
- risk_report (风控报告表)
- risk_audit_log (风控审计日志)
- risk_system_config (风控系统配置)
