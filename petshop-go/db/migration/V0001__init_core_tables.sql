-- Core tables aligned with Go models and Java V1__init_core_schema.sql.
-- Rollback file R0001__init_core_tables.sql is executed manually only.

CREATE TABLE IF NOT EXISTS `user` (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL,
  email VARCHAR(128) NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  avatar VARCHAR(255),
  wechat_open_id VARCHAR(128),
  status VARCHAR(32) DEFAULT 'active',
  created_at DATETIME,
  updated_at DATETIME,
  UNIQUE KEY uk_user_username (username),
  UNIQUE KEY uk_user_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `merchant` (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  contact_person VARCHAR(64),
  phone VARCHAR(32),
  email VARCHAR(128),
  password VARCHAR(255),
  address VARCHAR(255),
  logo VARCHAR(255),
  status VARCHAR(32) DEFAULT 'pending',
  created_at DATETIME,
  updated_at DATETIME,
  UNIQUE KEY uk_merchant_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `admin` (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at DATETIME,
  updated_at DATETIME,
  UNIQUE KEY uk_admin_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `merchant_user` (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  merchant_id BIGINT UNSIGNED,
  username VARCHAR(64),
  phone VARCHAR(32),
  email VARCHAR(128),
  password VARCHAR(255),
  role VARCHAR(32),
  status VARCHAR(32),
  avatar VARCHAR(255),
  position VARCHAR(64),
  real_name VARCHAR(64),
  created_at DATETIME,
  updated_at DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `escrow_account` (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED,
  merchant_id BIGINT UNSIGNED,
  amount DECIMAL(12,2) DEFAULT 0,
  status VARCHAR(32),
  created_at DATETIME,
  updated_at DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `pet` (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED,
  name VARCHAR(128),
  type VARCHAR(64),
  breed VARCHAR(64),
  gender VARCHAR(16),
  age INT,
  weight DECIMAL(8,2) DEFAULT 0,
  remark TEXT,
  created_at DATETIME,
  updated_at DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `product` (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  merchant_id BIGINT UNSIGNED,
  name VARCHAR(128),
  category VARCHAR(64),
  price DECIMAL(12,2) DEFAULT 0,
  stock INT DEFAULT 0,
  status VARCHAR(32),
  description TEXT,
  created_at DATETIME,
  updated_at DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `product_order` (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_no VARCHAR(64),
  user_id BIGINT UNSIGNED,
  merchant_id BIGINT UNSIGNED,
  product_id BIGINT UNSIGNED,
  quantity INT DEFAULT 0,
  total_price DECIMAL(12,2) DEFAULT 0,
  status VARCHAR(32),
  remark TEXT,
  created_at DATETIME,
  updated_at DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `appointment` (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED,
  merchant_id BIGINT UNSIGNED,
  pet_id BIGINT UNSIGNED,
  service_type VARCHAR(64),
  appointment_time VARCHAR(64),
  status VARCHAR(32),
  remark TEXT,
  created_at DATETIME,
  updated_at DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `category` (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  parent_id BIGINT UNSIGNED,
  level INT,
  merchant_id BIGINT UNSIGNED,
  name VARCHAR(128),
  code VARCHAR(64),
  icon VARCHAR(255),
  description TEXT,
  sort INT DEFAULT 0,
  sort_order INT DEFAULT 0,
  status VARCHAR(32),
  enabled TINYINT(1) DEFAULT 0,
  product_count INT DEFAULT 0,
  special_rules TEXT,
  metadata TEXT,
  created_at DATETIME,
  updated_at DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `monitoring_alert` (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  alert_type VARCHAR(64),
  alert_level VARCHAR(32),
  title VARCHAR(255),
  description TEXT,
  source VARCHAR(128),
  metric_type VARCHAR(64),
  threshold DECIMAL(12,2) DEFAULT 0,
  actual_value DECIMAL(12,2) DEFAULT 0,
  service_name VARCHAR(128),
  instance_id VARCHAR(128),
  target_id BIGINT UNSIGNED,
  target_type VARCHAR(64),
  status VARCHAR(32),
  created_at DATETIME,
  updated_at DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
