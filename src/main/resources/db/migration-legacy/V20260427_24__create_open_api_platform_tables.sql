-- =====================================================
-- 开放API平台数据库迁移脚本
-- 创建时间：2026-04-27
-- 描述：创建开放API平台所需的 7 张表和相关索引
-- =====================================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- =====================================================
-- 1. API应用表 (api_application)
-- =====================================================
CREATE TABLE IF NOT EXISTS api_application (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  app_id VARCHAR(64) UNIQUE NOT NULL COMMENT '应用 ID（唯一标识）',
  app_name VARCHAR(100) NOT NULL COMMENT '应用名称',
  app_description TEXT COMMENT '应用描述',
  user_id INT NOT NULL COMMENT '所属用户 ID',
  merchant_id INT COMMENT '所属商家 ID（可选）',
  app_type ENUM('user', 'merchant', 'platform') NOT NULL DEFAULT 'user' COMMENT '应用类型',
  status ENUM('pending', 'approved', 'rejected', 'suspended', 'deleted') DEFAULT 'pending' COMMENT '应用状态',
  callback_url VARCHAR(500) COMMENT '回调地址',
  website_url VARCHAR(500) COMMENT '应用官网',
  logo_url VARCHAR(500) COMMENT '应用 Logo',
  contact_name VARCHAR(100) COMMENT '联系人姓名',
  contact_email VARCHAR(100) COMMENT '联系邮箱',
  contact_phone VARCHAR(20) COMMENT '联系电话',
  ip_whitelist TEXT COMMENT 'IP 白名单（JSON 数组）',
  rate_limit INT DEFAULT 1000 COMMENT '速率限制（次/分钟）',
  daily_limit INT DEFAULT 100000 COMMENT '每日调用限制',
  total_calls BIGINT DEFAULT 0 COMMENT '累计调用次数',
  last_call_at TIMESTAMP NULL COMMENT '最后调用时间',
  approved_at TIMESTAMP NULL COMMENT '审核通过时间',
  approved_by INT COMMENT '审核人 ID',
  reject_reason TEXT COMMENT '拒绝原因',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_app_id (app_id),
  INDEX idx_user_id (user_id),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_status (status),
  INDEX idx_app_type (app_type),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (user_id) REFERENCES user(id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API应用表';

-- =====================================================
-- 2. API密钥表 (api_key)
-- =====================================================
CREATE TABLE IF NOT EXISTS api_key (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  app_id INT NOT NULL COMMENT '应用 ID',
  key_name VARCHAR(100) NOT NULL COMMENT '密钥名称',
  access_key VARCHAR(64) UNIQUE NOT NULL COMMENT '访问密钥（Access Key）',
  secret_key VARCHAR(128) NOT NULL COMMENT '密钥（Secret Key，加密存储）',
  key_type ENUM('production', 'sandbox') NOT NULL DEFAULT 'production' COMMENT '密钥类型',
  status ENUM('active', 'inactive', 'expired', 'revoked') DEFAULT 'active' COMMENT '密钥状态',
  permissions JSON COMMENT '权限列表（JSON 数组）',
  ip_whitelist TEXT COMMENT 'IP 白名单（JSON 数组，覆盖应用级别）',
  rate_limit INT COMMENT '速率限制（覆盖应用级别）',
  daily_limit INT COMMENT '每日调用限制（覆盖应用级别）',
  total_calls BIGINT DEFAULT 0 COMMENT '累计调用次数',
  last_call_at TIMESTAMP NULL COMMENT '最后调用时间',
  expires_at TIMESTAMP NULL COMMENT '过期时间',
  last_rotated_at TIMESTAMP NULL COMMENT '最后轮换时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_app_id (app_id),
  INDEX idx_access_key (access_key),
  INDEX idx_status (status),
  INDEX idx_key_type (key_type),
  INDEX idx_expires_at (expires_at),
  FOREIGN KEY (app_id) REFERENCES api_application(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API密钥表';

-- =====================================================
-- 3. API权限表 (api_permission)
-- =====================================================
CREATE TABLE IF NOT EXISTS api_permission (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  permission_code VARCHAR(100) UNIQUE NOT NULL COMMENT '权限代码',
  permission_name VARCHAR(100) NOT NULL COMMENT '权限名称',
  permission_group VARCHAR(100) NOT NULL COMMENT '权限分组',
  api_path VARCHAR(500) NOT NULL COMMENT 'API 路径',
  http_method VARCHAR(20) NOT NULL COMMENT 'HTTP 方法',
  description TEXT COMMENT '权限描述',
  is_public BOOLEAN DEFAULT FALSE COMMENT '是否公开接口（无需权限）',
  rate_limit INT DEFAULT 100 COMMENT '默认速率限制',
  required_level INT DEFAULT 1 COMMENT '所需权限等级（1-基础，2-高级，3-特殊）',
  status ENUM('active', 'inactive', 'deprecated') DEFAULT 'active' COMMENT '权限状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_permission_code (permission_code),
  INDEX idx_permission_group (permission_group),
  INDEX idx_api_path (api_path),
  INDEX idx_status (status),
  INDEX idx_is_public (is_public)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API权限表';

-- =====================================================
-- 4. Webhook订阅表 (webhook_subscription)
-- =====================================================
CREATE TABLE IF NOT EXISTS webhook_subscription (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  subscription_id VARCHAR(64) UNIQUE NOT NULL COMMENT '订阅 ID',
  app_id INT NOT NULL COMMENT '应用 ID',
  event_type VARCHAR(100) NOT NULL COMMENT '事件类型',
  event_version VARCHAR(20) DEFAULT 'v1' COMMENT '事件版本',
  callback_url VARCHAR(500) NOT NULL COMMENT '回调地址',
  secret_key VARCHAR(128) COMMENT '签名密钥',
  status ENUM('active', 'inactive', 'paused', 'deleted') DEFAULT 'active' COMMENT '订阅状态',
  filter_rules JSON COMMENT '过滤规则（JSON 格式）',
  retry_policy JSON COMMENT '重试策略（JSON 格式）',
  max_retries INT DEFAULT 3 COMMENT '最大重试次数',
  timeout_seconds INT DEFAULT 10 COMMENT '超时时间（秒）',
  total_events BIGINT DEFAULT 0 COMMENT '累计事件数',
  success_events BIGINT DEFAULT 0 COMMENT '成功事件数',
  failed_events BIGINT DEFAULT 0 COMMENT '失败事件数',
  last_triggered_at TIMESTAMP NULL COMMENT '最后触发时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_subscription_id (subscription_id),
  INDEX idx_app_id (app_id),
  INDEX idx_event_type (event_type),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (app_id) REFERENCES api_application(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Webhook订阅表';

-- =====================================================
-- 5. Webhook事件表 (webhook_event)
-- =====================================================
CREATE TABLE IF NOT EXISTS webhook_event (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  event_id VARCHAR(64) UNIQUE NOT NULL COMMENT '事件 ID',
  subscription_id INT NOT NULL COMMENT '订阅 ID',
  event_type VARCHAR(100) NOT NULL COMMENT '事件类型',
  event_version VARCHAR(20) DEFAULT 'v1' COMMENT '事件版本',
  event_data JSON NOT NULL COMMENT '事件数据',
  event_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '事件时间',
  status ENUM('pending', 'processing', 'success', 'failed', 'retrying') DEFAULT 'pending' COMMENT '事件状态',
  retry_count INT DEFAULT 0 COMMENT '重试次数',
  max_retries INT DEFAULT 3 COMMENT '最大重试次数',
  next_retry_at TIMESTAMP NULL COMMENT '下次重试时间',
  response_code INT COMMENT 'HTTP 响应码',
  response_body TEXT COMMENT '响应内容',
  error_message TEXT COMMENT '错误信息',
  processing_time INT COMMENT '处理耗时（毫秒）',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_event_id (event_id),
  INDEX idx_subscription_id (subscription_id),
  INDEX idx_event_type (event_type),
  INDEX idx_status (status),
  INDEX idx_event_time (event_time),
  INDEX idx_next_retry_at (next_retry_at),
  FOREIGN KEY (subscription_id) REFERENCES webhook_subscription(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Webhook事件表';

-- =====================================================
-- 6. Webhook日志表 (webhook_log)
-- =====================================================
CREATE TABLE IF NOT EXISTS webhook_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  event_id INT NOT NULL COMMENT '事件 ID',
  subscription_id INT NOT NULL COMMENT '订阅 ID',
  attempt_number INT NOT NULL COMMENT '尝试次数',
  request_url VARCHAR(500) NOT NULL COMMENT '请求 URL',
  request_method VARCHAR(20) DEFAULT 'POST' COMMENT '请求方法',
  request_headers JSON COMMENT '请求头',
  request_body JSON COMMENT '请求体',
  response_code INT COMMENT '响应状态码',
  response_headers JSON COMMENT '响应头',
  response_body TEXT COMMENT '响应体',
  duration INT COMMENT '请求耗时（毫秒）',
  status ENUM('success', 'failed', 'timeout') COMMENT '请求状态',
  error_message TEXT COMMENT '错误信息',
  ip_address VARCHAR(50) COMMENT '目标 IP',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX idx_event_id (event_id),
  INDEX idx_subscription_id (subscription_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (event_id) REFERENCES webhook_event(id) ON DELETE CASCADE,
  FOREIGN KEY (subscription_id) REFERENCES webhook_subscription(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Webhook日志表';

-- =====================================================
-- 7. SDK版本表 (sdk_version)
-- =====================================================
CREATE TABLE IF NOT EXISTS sdk_version (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  sdk_name VARCHAR(100) NOT NULL COMMENT 'SDK 名称',
  sdk_language VARCHAR(50) NOT NULL COMMENT '编程语言',
  version_number VARCHAR(20) NOT NULL COMMENT '版本号',
  version_code INT NOT NULL COMMENT '版本代码',
  download_url VARCHAR(500) COMMENT '下载地址',
  documentation_url VARCHAR(500) COMMENT '文档地址',
  changelog TEXT COMMENT '更新日志',
  release_notes TEXT COMMENT '发布说明',
  min_api_version VARCHAR(20) COMMENT '最低 API 版本',
  max_api_version VARCHAR(20) COMMENT '最高 API 版本',
  is_latest BOOLEAN DEFAULT FALSE COMMENT '是否最新版本',
  is_lts BOOLEAN DEFAULT FALSE COMMENT '是否长期支持版本',
  is_deprecated BOOLEAN DEFAULT FALSE COMMENT '是否已废弃',
  deprecation_date TIMESTAMP NULL COMMENT '废弃日期',
  end_of_life_date TIMESTAMP NULL COMMENT '停止支持日期',
  download_count INT DEFAULT 0 COMMENT '下载次数',
  status ENUM('draft', 'released', 'deprecated', 'withdrawn') DEFAULT 'draft' COMMENT '版本状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY uk_sdk_version (sdk_name, version_number),
  INDEX idx_sdk_name (sdk_name),
  INDEX idx_sdk_language (sdk_language),
  INDEX idx_version_number (version_number),
  INDEX idx_is_latest (is_latest),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='SDK版本表';

-- =====================================================
-- 8. 插入初始API权限数据
-- =====================================================

-- 用户相关权限
INSERT INTO api_permission (permission_code, permission_name, permission_group, api_path, http_method, description, is_public, rate_limit, required_level, status) VALUES
('user:read', '读取用户信息', 'user', '/api/v1/users/*', 'GET', '读取用户基本信息', FALSE, 100, 1, 'active'),
('user:update', '更新用户信息', 'user', '/api/v1/users/*', 'PUT', '更新用户信息', FALSE, 50, 2, 'active'),
('user:delete', '删除用户', 'user', '/api/v1/users/*', 'DELETE', '删除用户账号', FALSE, 10, 3, 'active'),
('user:list', '用户列表', 'user', '/api/v1/users', 'GET', '获取用户列表', FALSE, 100, 2, 'active');

-- 宠物相关权限
INSERT INTO api_permission (permission_code, permission_name, permission_group, api_path, http_method, description, is_public, rate_limit, required_level, status) VALUES
('pet:read', '读取宠物信息', 'pet', '/api/v1/pets/*', 'GET', '读取宠物详细信息', FALSE, 200, 1, 'active'),
('pet:create', '创建宠物', 'pet', '/api/v1/pets', 'POST', '创建宠物档案', FALSE, 50, 1, 'active'),
('pet:update', '更新宠物信息', 'pet', '/api/v1/pets/*', 'PUT', '更新宠物信息', FALSE, 50, 1, 'active'),
('pet:delete', '删除宠物', 'pet', '/api/v1/pets/*', 'DELETE', '删除宠物档案', FALSE, 20, 2, 'active'),
('pet:list', '宠物列表', 'pet', '/api/v1/pets', 'GET', '获取宠物列表', FALSE, 200, 1, 'active');

-- 服务相关权限
INSERT INTO api_permission (permission_code, permission_name, permission_group, api_path, http_method, description, is_public, rate_limit, required_level, status) VALUES
('service:read', '读取服务信息', 'service', '/api/v1/services/*', 'GET', '读取服务详细信息', TRUE, 500, 1, 'active'),
('service:list', '服务列表', 'service', '/api/v1/services', 'GET', '获取服务列表', TRUE, 500, 1, 'active'),
('service:create', '创建服务', 'service', '/api/v1/services', 'POST', '创建新服务', FALSE, 50, 2, 'active'),
('service:update', '更新服务', 'service', '/api/v1/services/*', 'PUT', '更新服务信息', FALSE, 50, 2, 'active'),
('service:delete', '删除服务', 'service', '/api/v1/services/*', 'DELETE', '删除服务', FALSE, 20, 3, 'active');

-- 预约相关权限
INSERT INTO api_permission (permission_code, permission_name, permission_group, api_path, http_method, description, is_public, rate_limit, required_level, status) VALUES
('appointment:read', '读取预约信息', 'appointment', '/api/v1/appointments/*', 'GET', '读取预约详细信息', FALSE, 200, 1, 'active'),
('appointment:create', '创建预约', 'appointment', '/api/v1/appointments', 'POST', '创建新预约', FALSE, 100, 1, 'active'),
('appointment:update', '更新预约', 'appointment', '/api/v1/appointments/*', 'PUT', '更新预约信息', FALSE, 100, 1, 'active'),
('appointment:cancel', '取消预约', 'appointment', '/api/v1/appointments/*/cancel', 'POST', '取消预约', FALSE, 50, 1, 'active'),
('appointment:list', '预约列表', 'appointment', '/api/v1/appointments', 'GET', '获取预约列表', FALSE, 200, 1, 'active');

-- 商品相关权限
INSERT INTO api_permission (permission_code, permission_name, permission_group, api_path, http_method, description, is_public, rate_limit, required_level, status) VALUES
('product:read', '读取商品信息', 'product', '/api/v1/products/*', 'GET', '读取商品详细信息', TRUE, 500, 1, 'active'),
('product:list', '商品列表', 'product', '/api/v1/products', 'GET', '获取商品列表', TRUE, 500, 1, 'active'),
('product:create', '创建商品', 'product', '/api/v1/products', 'POST', '创建新商品', FALSE, 50, 2, 'active'),
('product:update', '更新商品', 'product', '/api/v1/products/*', 'PUT', '更新商品信息', FALSE, 50, 2, 'active'),
('product:delete', '删除商品', 'product', '/api/v1/products/*', 'DELETE', '删除商品', FALSE, 20, 3, 'active');

-- 订单相关权限
INSERT INTO api_permission (permission_code, permission_name, permission_group, api_path, http_method, description, is_public, rate_limit, required_level, status) VALUES
('order:read', '读取订单信息', 'order', '/api/v1/orders/*', 'GET', '读取订单详细信息', FALSE, 200, 1, 'active'),
('order:create', '创建订单', 'order', '/api/v1/orders', 'POST', '创建新订单', FALSE, 100, 1, 'active'),
('order:update', '更新订单', 'order', '/api/v1/orders/*', 'PUT', '更新订单信息', FALSE, 50, 2, 'active'),
('order:cancel', '取消订单', 'order', '/api/v1/orders/*/cancel', 'POST', '取消订单', FALSE, 50, 1, 'active'),
('order:list', '订单列表', 'order', '/api/v1/orders', 'GET', '获取订单列表', FALSE, 200, 1, 'active');

-- 商家相关权限
INSERT INTO api_permission (permission_code, permission_name, permission_group, api_path, http_method, description, is_public, rate_limit, required_level, status) VALUES
('merchant:read', '读取商家信息', 'merchant', '/api/v1/merchants/*', 'GET', '读取商家详细信息', TRUE, 300, 1, 'active'),
('merchant:list', '商家列表', 'merchant', '/api/v1/merchants', 'GET', '获取商家列表', TRUE, 300, 1, 'active'),
('merchant:update', '更新商家', 'merchant', '/api/v1/merchants/*', 'PUT', '更新商家信息', FALSE, 50, 2, 'active');

-- 评价相关权限
INSERT INTO api_permission (permission_code, permission_name, permission_group, api_path, http_method, description, is_public, rate_limit, required_level, status) VALUES
('review:read', '读取评价', 'review', '/api/v1/reviews/*', 'GET', '读取评价详细信息', TRUE, 500, 1, 'active'),
('review:list', '评价列表', 'review', '/api/v1/reviews', 'GET', '获取评价列表', TRUE, 500, 1, 'active'),
('review:create', '创建评价', 'review', '/api/v1/reviews', 'POST', '创建新评价', FALSE, 100, 1, 'active'),
('review:update', '更新评价', 'review', '/api/v1/reviews/*', 'PUT', '更新评价信息', FALSE, 50, 1, 'active'),
('review:delete', '删除评价', 'review', '/api/v1/reviews/*', 'DELETE', '删除评价', FALSE, 20, 2, 'active');

-- =====================================================
-- 9. 插入初始SDK版本数据
-- =====================================================

INSERT INTO sdk_version (sdk_name, sdk_language, version_number, version_code, download_url, documentation_url, changelog, release_notes, min_api_version, max_api_version, is_latest, is_lts, status) VALUES
('PetShop Java SDK', 'Java', '1.0.0', 10000, 'https://github.com/petshop/sdk-java/releases/download/v1.0.0/petshop-sdk-java-1.0.0.jar', 'https://docs.petshop.com/sdk/java/v1.0.0', 
 '初始版本发布', '支持用户、宠物、服务、预约、商品、订单等核心 API', 'v1', NULL, TRUE, TRUE, 'released'),

('PetShop Python SDK', 'Python', '1.0.0', 10000, 'https://pypi.org/project/petshop-sdk/1.0.0/', 'https://docs.petshop.com/sdk/python/v1.0.0', 
 '初始版本发布', '支持用户、宠物、服务、预约、商品、订单等核心 API', 'v1', NULL, TRUE, TRUE, 'released'),

('PetShop JavaScript SDK', 'JavaScript', '1.0.0', 10000, 'https://www.npmjs.com/package/petshop-sdk/v/1.0.0', 'https://docs.petshop.com/sdk/javascript/v1.0.0', 
 '初始版本发布', '支持用户、宠物、服务、预约、商品、订单等核心 API，支持浏览器和 Node.js 环境', 'v1', NULL, TRUE, TRUE, 'released'),

('PetShop PHP SDK', 'PHP', '1.0.0', 10000, 'https://github.com/petshop/sdk-php/releases/download/v1.0.0/petshop-sdk-php-1.0.0.zip', 'https://docs.petshop.com/sdk/php/v1.0.0', 
 '初始版本发布', '支持用户、宠物、服务、预约、商品、订单等核心 API', 'v1', NULL, TRUE, FALSE, 'released'),

('PetShop Go SDK', 'Go', '1.0.0', 10000, 'https://github.com/petshop/sdk-go/releases/download/v1.0.0/sdk-go-1.0.0.tar.gz', 'https://docs.petshop.com/sdk/go/v1.0.0', 
 '初始版本发布', '支持用户、宠物、服务、预约、商品、订单等核心 API', 'v1', NULL, TRUE, FALSE, 'released');

-- =====================================================
-- 迁移完成
-- =====================================================
