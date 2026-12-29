-- Starter migration: core tables aligned to Go models.
-- Review before execution. Rollback: drop these tables if empty.

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(32),
  email VARCHAR(128),
  status VARCHAR(32),
  created_at DATETIME,
  updated_at DATETIME,
  UNIQUE KEY uk_users_username (username)
);

CREATE TABLE IF NOT EXISTS merchants (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  phone VARCHAR(32),
  email VARCHAR(128),
  password VARCHAR(255),
  status VARCHAR(32),
  created_at DATETIME,
  updated_at DATETIME
);

CREATE TABLE IF NOT EXISTS admins (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL,
  password VARCHAR(255) NOT NULL,
  status VARCHAR(32),
  created_at DATETIME,
  updated_at DATETIME,
  UNIQUE KEY uk_admins_username (username)
);
