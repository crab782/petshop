# 安全审计模块规格说明书

## Why
为平台提供全面的安全审计能力，实现对所有关键操作的完整记录、登录行为的智能分析、API 调用的全面审计，提升系统安全性、可追溯性和合规性，满足等保 2.0 和企业内控要求。

## What Changes
- **新增操作日志全记录系统**：记录所有用户对数据的增删改操作，特别是资质、订单、用户信息等关键数据
- **新增登录行为分析系统**：分析用户登录行为，检测异地登录、异常设备、频繁失败等风险
- **新增 API 调用审计系统**：记录所有 API 调用，实现防爬虫、防刷机制
- **新增审计日志查询和分析页面**：提供日志检索、统计、导出功能
- **新增安全告警系统**：实时推送安全告警通知
- **后端 API 接口**：完整的日志记录、查询、分析接口
- **数据库表结构**：新增 6 张审计日志相关表
- **前端路由和菜单**：在平台端添加审计日志管理入口

## Impact
- **受影响的功能**：平台端安全管理、日志查询、告警通知
- **受影响的代码**：
  - 后端：新增审计日志拦截器、AOP 切面、Service、Controller、Entity、Mapper
  - 前端：新增审计日志查询页面、登录行为分析页面、API 审计页面
  - 数据库：新增 6 张审计日志表
  - 现有业务：通过 AOP 自动记录操作日志，无需修改业务代码
- **依赖关系**：依赖现有的用户管理、权限管理、日志系统

## ADDED Requirements

### Requirement: 操作日志全记录
系统 SHALL 提供以下功能：
- **自动记录所有增删改操作**：通过 AOP 切面自动拦截所有 Controller 层的 POST、PUT、DELETE 请求
- **记录关键数据修改**：特别是资质、订单、用户信息、商家信息、权限配置等敏感数据
- **记录操作详情**：操作人、操作时间、操作类型、操作模块、操作对象、修改前后数据对比、IP 地址、User-Agent
- **支持日志查询和检索**：按操作人、操作时间、操作类型、操作模块等多维度查询
- **支持日志导出**：导出操作日志为 Excel 或 PDF 格式
- **日志保留策略**：默认保留 180 天，可配置

#### Scenario: 修改商家资质
- **WHEN** 平台管理员修改商家资质信息
- **THEN** 系统自动记录操作日志，包括修改前后的资质内容、修改时间、修改人
- **THEN** 可在审计日志页面查询到该条操作记录
- **THEN** 支持查看修改前后的数据对比

### Requirement: 登录行为分析
系统 SHALL 提供以下功能：
- **记录每次登录行为**：登录用户、登录时间、登录 IP、登录地点、设备信息、浏览器信息、登录结果
- **异地登录检测**：基于历史登录地点，检测当前登录地点是否异常
- **异常设备检测**：检测是否使用新设备登录
- **频繁失败检测**：同一账号短时间内多次登录失败
- **异地登录告警**：检测到异地登录时，立即发送告警通知（站内信 + 短信 + 邮件）
- **登录行为统计**：按日/周/月统计登录次数、异常登录次数、登录地点分布
- **登录日志查询**：支持多维度查询登录日志

#### Scenario: 异地登录告警
- **WHEN** 用户在北京登录，1 小时后在上海登录
- **THEN** 系统检测到异地登录异常
- **THEN** 立即发送告警通知给用户（短信 + 邮件 + 站内信）
- **THEN** 在安全审计系统中记录该安全事件
- **THEN** 平台管理员可在登录行为分析页面查看该异常记录

### Requirement: API 调用审计
系统 SHALL 提供以下功能：
- **记录所有 API 调用**：请求 URL、请求方法、请求参数、响应状态码、响应时间、调用者 IP、用户 ID
- **API 调用频率统计**：按用户、IP、接口维度统计调用频率
- **防爬虫检测**：检测异常访问模式（高频访问、规律性访问、非常规时间段访问）
- **防刷机制**：对高频调用进行限流、封禁 IP、要求验证码
- **慢接口分析**：识别响应时间过长的接口，提供性能优化依据
- **API 调用日志查询**：支持多维度查询 API 调用日志
- **API 调用报表**：生成 API 调用统计报表，支持导出

#### Scenario: 防爬虫检测
- **WHEN** 某个 IP 在 1 分钟内调用同一接口超过 100 次
- **THEN** 系统自动触发防爬虫机制
- **THEN** 将该 IP 加入临时黑名单，限制访问 30 分钟
- **THEN** 在 API 审计系统中记录该安全事件
- **THEN** 发送告警通知给平台管理员

### Requirement: 安全告警系统
系统 SHALL 提供以下功能：
- **实时告警**：检测到安全事件时立即推送告警
- **告警级别**：分为低、中、高、严重四个级别
- **告警方式**：站内信、短信、邮件（可配置）
- **告警类型**：异地登录、频繁失败、爬虫攻击、刷接口、异常操作
- **告警处理**：支持标记告警为已处理、忽略、误报
- **告警统计**：统计告警数量、处理率、误报率

### Requirement: 审计日志查询和分析
系统 SHALL 提供以下功能：
- **统一查询入口**：在平台端左侧菜单添加"安全审计"一级菜单
- **操作日志查询**：查询所有操作日志，支持高级筛选
- **登录日志查询**：查询所有登录日志，支持高级筛选
- **API 审计查询**：查询所有 API 调用日志，支持高级筛选
- **安全告警查询**：查询所有安全告警，支持按级别、状态筛选
- **日志统计报表**：生成各类统计报表，支持图表展示
- **日志导出**：支持导出查询结果为 Excel、PDF、CSV 格式

## MODIFIED Requirements

### Requirement: 平台端菜单系统
**修改内容**：
- 在左侧菜单添加一级菜单项"安全审计"
- 子菜单包括：
  - 审计首页（安全概览、告警统计、风险趋势）
  - 操作日志（操作日志查询、统计报表）
  - 登录行为（登录日志查询、行为分析、异常检测）
  - API 审计（API 调用查询、频率分析、防爬虫）
  - 安全告警（告警列表、告警处理、告警配置）

## REMOVED Requirements
无

## 数据库表结构

### 新增表

#### 1. audit_operation_log (操作日志表)
```sql
CREATE TABLE audit_operation_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  operator_id INT NOT NULL,
  operator_name VARCHAR(100) NOT NULL,
  operation_type VARCHAR(50) NOT NULL,
  operation_module VARCHAR(100) NOT NULL,
  operation_target_id INT,
  operation_target_name VARCHAR(255),
  operation_description VARCHAR(500),
  request_url VARCHAR(500),
  request_method VARCHAR(20),
  request_params TEXT,
  response_code INT,
  before_data TEXT,
  after_data TEXT,
  diff_data TEXT,
  ip_address VARCHAR(50),
  ip_location VARCHAR(255),
  user_agent TEXT,
  session_id VARCHAR(255),
  execution_time INT,
  status ENUM('SUCCESS', 'FAILURE') DEFAULT 'SUCCESS',
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_operator_id (operator_id),
  INDEX idx_operation_type (operation_type),
  INDEX idx_operation_module (operation_module),
  INDEX idx_created_at (created_at)
);
```

#### 2. audit_login_log (登录日志表)
```sql
CREATE TABLE audit_login_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  username VARCHAR(100) NOT NULL,
  user_type ENUM('USER', 'MERCHANT', 'ADMIN') NOT NULL,
  login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  login_ip VARCHAR(50),
  login_location VARCHAR(255),
  login_result ENUM('SUCCESS', 'FAILURE') NOT NULL,
  failure_reason VARCHAR(255),
  device_type ENUM('PC', 'MOBILE', 'TABLET', 'OTHER'),
  device_info TEXT,
  browser_info TEXT,
  os_info TEXT,
  session_id VARCHAR(255),
  is_abnormal BOOLEAN DEFAULT FALSE,
  abnormal_type VARCHAR(100),
  is_first_login BOOLEAN DEFAULT FALSE,
  INDEX idx_user_id (user_id),
  INDEX idx_login_time (login_time),
  INDEX idx_login_result (login_result),
  INDEX idx_is_abnormal (is_abnormal)
);
```

#### 3. audit_api_log (API 调用日志表)
```sql
CREATE TABLE audit_api_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  request_id VARCHAR(100) UNIQUE NOT NULL,
  request_url VARCHAR(500) NOT NULL,
  request_method VARCHAR(20) NOT NULL,
  request_params TEXT,
  request_headers TEXT,
  response_code INT,
  response_body TEXT,
  user_id INT,
  user_type ENUM('USER', 'MERCHANT', 'ADMIN'),
  ip_address VARCHAR(50),
  ip_location VARCHAR(255),
  user_agent TEXT,
  execution_time INT,
  request_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_blocked BOOLEAN DEFAULT FALSE,
  block_reason VARCHAR(255),
  is_crawler BOOLEAN DEFAULT FALSE,
  crawler_type VARCHAR(100),
  rate_limit_key VARCHAR(255),
  rate_limit_count INT,
  INDEX idx_request_url (request_url),
  INDEX idx_user_id (user_id),
  INDEX idx_request_time (request_time),
  INDEX idx_is_blocked (is_blocked)
);
```

#### 4. audit_security_alert (安全告警表)
```sql
CREATE TABLE audit_security_alert (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  alert_type VARCHAR(100) NOT NULL,
  alert_level ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL,
  alert_title VARCHAR(255) NOT NULL,
  alert_content TEXT,
  alert_source VARCHAR(255),
  related_user_id INT,
  related_ip VARCHAR(50),
  related_request_id VARCHAR(100),
  evidence_data TEXT,
  notification_sent BOOLEAN DEFAULT FALSE,
  notification_time TIMESTAMP,
  notification_methods TEXT,
  status ENUM('PENDING', 'PROCESSING', 'RESOLVED', 'IGNORED', 'FALSE_ALARM') DEFAULT 'PENDING',
  handler_id INT,
  handler_name VARCHAR(100),
  handle_result TEXT,
  handled_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_alert_type (alert_type),
  INDEX idx_alert_level (alert_level),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
);
```

#### 5. audit_ip_blacklist (IP 黑名单表)
```sql
CREATE TABLE audit_ip_blacklist (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  ip_address VARCHAR(50) NOT NULL,
  ip_range VARCHAR(100),
  block_type ENUM('PERMANENT', 'TEMPORARY') NOT NULL,
  block_reason VARCHAR(500),
  block_level ENUM('LOW', 'MEDIUM', 'HIGH') NOT NULL,
  related_event VARCHAR(255),
  evidence_data TEXT,
  enabled BOOLEAN DEFAULT TRUE,
  expire_at TIMESTAMP,
  hit_count INT DEFAULT 0,
  operator_id INT,
  operator_name VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_ip_address (ip_address)
);
```

#### 6. audit_rate_limit_config (限流配置表)
```sql
CREATE TABLE audit_rate_limit_config (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  rule_name VARCHAR(255) NOT NULL,
  rule_type ENUM('IP', 'USER', 'API') NOT NULL,
  api_pattern VARCHAR(500),
  limit_key VARCHAR(255) NOT NULL,
  limit_window INT NOT NULL,
  limit_count INT NOT NULL,
  limit_action ENUM('BLOCK', 'WARN', 'CAPTCHA') NOT NULL,
  block_duration INT,
  enabled BOOLEAN DEFAULT TRUE,
  priority INT DEFAULT 0,
  description VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## 技术实现方案

### 1. 操作日志记录 - AOP 切面
- 使用 Spring AOP 实现操作日志自动记录
- 自定义注解 `@AuditOperation` 标记需要记录的操作
- 通过反射获取方法参数和返回值
- 使用 Jackson 序列化对象进行数据对比
- 异步写入数据库，避免影响业务性能

### 2. 登录行为分析 - 拦截器 + 数据分析
- 在登录成功/失败时记录登录日志
- 使用 IP 地址库解析登录地点
- 基于历史登录地点计算常用登录地
- 使用余弦相似度算法检测异地登录
- 使用 Redis 缓存登录行为统计数据

### 3. API 调用审计 - 过滤器 + 限流
- 使用 Spring MVC 拦截器记录所有 API 调用
- 使用 Redis + Lua 实现分布式限流
- 实现滑动窗口限流算法
- 基于 User-Agent 和访问模式识别爬虫
- 支持动态配置限流规则

### 4. 安全告警 - 事件驱动
- 使用 Spring Event 实现事件驱动
- 定义安全事件类型和处理器
- 支持多种通知方式（站内信、短信、邮件）
- 使用消息队列异步发送通知
- 支持告警升级和转派

## 验收标准

### 1. 操作日志
- [ ] 所有增删改操作都能自动记录
- [ ] 能准确记录修改前后的数据对比
- [ ] 查询响应时间 < 2 秒（100 万条数据内）
- [ ] 支持导出 Excel 格式

### 2. 登录行为分析
- [ ] 异地登录检测准确率 > 95%
- [ ] 告警通知延迟 < 1 分钟
- [ ] 支持统计图表展示
- [ ] 支持多维度筛选查询

### 3. API 调用审计
- [ ] 所有 API 调用都能记录
- [ ] 限流响应时间 < 10ms
- [ ] 爬虫检测准确率 > 90%
- [ ] 支持动态配置限流规则

### 4. 安全告警
- [ ] 告警通知到达率 100%
- [ ] 支持多种通知方式
- [ ] 支持告警处理流程
- [ ] 支持告警统计分析
