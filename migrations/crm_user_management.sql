-- CRM 用户管理模块数据库表结构

-- 用户档案表
CREATE TABLE IF NOT EXISTS `crm_user_profile` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `nickname` VARCHAR(100) COMMENT '昵称',
  `gender` VARCHAR(10) COMMENT '性别',
  `birthday` DATETIME COMMENT '生日',
  `avatar` VARCHAR(255) COMMENT '头像',
  `phone` VARCHAR(20) COMMENT '手机号',
  `email` VARCHAR(100) COMMENT '邮箱',
  `total_consumption` DECIMAL(10,2) DEFAULT 0 COMMENT '总消费金额',
  `order_count` INT DEFAULT 0 COMMENT '订单数量',
  `last_order_time` DATETIME COMMENT '最后下单时间',
  `member_level` VARCHAR(50) COMMENT '会员等级',
  `points` INT DEFAULT 0 COMMENT '积分',
  `risk_level` VARCHAR(20) DEFAULT 'low' COMMENT '风险等级 (low/medium/high)',
  `churn_risk` VARCHAR(20) DEFAULT 'low' COMMENT '流失风险 (low/medium/high)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_risk_level` (`risk_level`),
  INDEX `idx_churn_risk` (`churn_risk`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='CRM 用户档案表';

-- 用户标签表
CREATE TABLE IF NOT EXISTS `crm_user_tag` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `tag_name` VARCHAR(100) NOT NULL COMMENT '标签名称',
  `tag_type` VARCHAR(50) COMMENT '标签类型',
  `tag_value` VARCHAR(255) COMMENT '标签值',
  `description` VARCHAR(255) COMMENT '描述',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_tag_type` (`tag_type`),
  INDEX `idx_tag_name` (`tag_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='CRM 用户标签表';

-- 用户行为表
CREATE TABLE IF NOT EXISTS `crm_user_behavior` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `behavior_type` VARCHAR(50) NOT NULL COMMENT '行为类型',
  `behavior_content` TEXT COMMENT '行为内容',
  `target_type` VARCHAR(50) COMMENT '目标类型',
  `target_id` INT COMMENT '目标 ID',
  `duration` INT COMMENT '持续时间 (秒)',
  `device_type` VARCHAR(50) COMMENT '设备类型',
  `ip_address` VARCHAR(50) COMMENT 'IP 地址',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_behavior_type` (`behavior_type`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='CRM 用户行为表';

-- 用户风险表
CREATE TABLE IF NOT EXISTS `crm_user_risk` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `risk_type` VARCHAR(50) COMMENT '风险类型',
  `risk_level` VARCHAR(20) DEFAULT 'low' COMMENT '风险等级 (low/medium/high)',
  `risk_description` TEXT COMMENT '风险描述',
  `violation_type` VARCHAR(50) COMMENT '违规类型',
  `violation_count` INT DEFAULT 0 COMMENT '违规次数',
  `last_violation_time` DATETIME COMMENT '最后违规时间',
  `churn_probability` DECIMAL(5,4) COMMENT '流失概率',
  `churn_reason` VARCHAR(255) COMMENT '流失原因',
  `warning_level` VARCHAR(20) DEFAULT 'normal' COMMENT '预警等级 (normal/warning/critical)',
  `status` VARCHAR(20) DEFAULT 'active' COMMENT '状态',
  `remark` TEXT COMMENT '备注',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_risk_level` (`risk_level`),
  INDEX `idx_warning_level` (`warning_level`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='CRM 用户风险表';
