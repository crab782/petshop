-- 消息推送系统数据库迁移
-- 创建消息表、消息模板表、发送记录表、用户偏好表

-- 1. 消息表
CREATE TABLE IF NOT EXISTS `message` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '消息ID',
    `user_id` INT NOT NULL COMMENT '接收用户ID',
    `title` VARCHAR(200) NOT NULL COMMENT '消息标题',
    `content` TEXT NOT NULL COMMENT '消息内容',
    `type` VARCHAR(50) NOT NULL COMMENT '消息类型: SYSTEM-系统通知, ORDER-订单通知, PAYMENT-支付通知, APPOINTMENT-预约通知, MARKETING-营销通知, SERVICE-服务通知',
    `channel` VARCHAR(50) NOT NULL DEFAULT 'IN_APP' COMMENT '发送渠道: IN_APP-站内信, EMAIL-邮件, SMS-短信',
    `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT '消息状态: PENDING-待发送, SENT-已发送, DELIVERED-已送达, READ-已读, FAILED-发送失败',
    `is_read` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已读: 0-未读, 1-已读',
    `priority` VARCHAR(20) NOT NULL DEFAULT 'NORMAL' COMMENT '优先级: LOW-低, NORMAL-普通, HIGH-高, URGENT-紧急',
    `template_id` BIGINT DEFAULT NULL COMMENT '使用的模板ID',
    `template_params` JSON DEFAULT NULL COMMENT '模板参数JSON',
    `related_type` VARCHAR(50) DEFAULT NULL COMMENT '关联业务类型',
    `related_id` BIGINT DEFAULT NULL COMMENT '关联业务ID',
    `scheduled_at` DATETIME DEFAULT NULL COMMENT '计划发送时间',
    `sent_at` DATETIME DEFAULT NULL COMMENT '实际发送时间',
    `read_at` DATETIME DEFAULT NULL COMMENT '阅读时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_type` (`type`),
    INDEX `idx_status` (`status`),
    INDEX `idx_is_read` (`is_read`),
    INDEX `idx_created_at` (`created_at`),
    INDEX `idx_user_status` (`user_id`, `status`),
    INDEX `idx_user_read` (`user_id`, `is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='消息表';

-- 2. 消息模板表
CREATE TABLE IF NOT EXISTS `message_template` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '模板ID',
    `name` VARCHAR(100) NOT NULL COMMENT '模板名称',
    `code` VARCHAR(50) NOT NULL COMMENT '模板编码(唯一标识)',
    `type` VARCHAR(50) NOT NULL COMMENT '消息类型: SYSTEM, ORDER, PAYMENT, APPOINTMENT, MARKETING, SERVICE',
    `channels` VARCHAR(200) NOT NULL DEFAULT 'IN_APP' COMMENT '支持渠道(逗号分隔): IN_APP,EMAIL,SMS',
    `title` VARCHAR(200) DEFAULT NULL COMMENT '消息标题模板',
    `content` TEXT NOT NULL COMMENT '消息内容模板(支持变量: {userName}, {orderNo}等)',
    `email_subject` VARCHAR(200) DEFAULT NULL COMMENT '邮件主题模板',
    `email_content` TEXT DEFAULT NULL COMMENT '邮件内容模板(HTML)',
    `sms_content` VARCHAR(500) DEFAULT NULL COMMENT '短信内容模板',
    `sms_sign` VARCHAR(50) DEFAULT NULL COMMENT '短信签名',
    `sms_template_code` VARCHAR(100) DEFAULT NULL COMMENT '短信服务商模板ID',
    `variables` JSON DEFAULT NULL COMMENT '变量定义JSON',
    `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' COMMENT '状态: ACTIVE-启用, INACTIVE-禁用',
    `version` INT NOT NULL DEFAULT 1 COMMENT '模板版本',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '模板描述',
    `created_by` INT DEFAULT NULL COMMENT '创建人',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE INDEX `uk_code` (`code`),
    INDEX `idx_type` (`type`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='消息模板表';

-- 3. 消息发送记录表
CREATE TABLE IF NOT EXISTS `message_send_record` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '记录ID',
    `message_id` BIGINT NOT NULL COMMENT '消息ID',
    `channel` VARCHAR(50) NOT NULL COMMENT '发送渠道: IN_APP, EMAIL, SMS',
    `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT '发送状态: PENDING-待发送, SENT-已发送, DELIVERED-已送达, FAILED-发送失败',
    `recipient` VARCHAR(200) DEFAULT NULL COMMENT '接收方(邮箱/手机号)',
    `send_time` DATETIME DEFAULT NULL COMMENT '发送时间',
    `delivered_time` DATETIME DEFAULT NULL COMMENT '送达时间',
    `error_code` VARCHAR(50) DEFAULT NULL COMMENT '错误码',
    `error_msg` VARCHAR(500) DEFAULT NULL COMMENT '错误信息',
    `retry_count` INT NOT NULL DEFAULT 0 COMMENT '重试次数',
    `max_retry` INT NOT NULL DEFAULT 3 COMMENT '最大重试次数',
    `external_id` VARCHAR(100) DEFAULT NULL COMMENT '第三方消息ID',
    `callback_data` JSON DEFAULT NULL COMMENT '回调数据',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    INDEX `idx_message_id` (`message_id`),
    INDEX `idx_channel` (`channel`),
    INDEX `idx_status` (`status`),
    INDEX `idx_send_time` (`send_time`),
    INDEX `idx_external_id` (`external_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='消息发送记录表';

-- 4. 用户消息偏好表
CREATE TABLE IF NOT EXISTS `message_preference` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '偏好ID',
    `user_id` INT NOT NULL COMMENT '用户ID',
    `channels` VARCHAR(200) NOT NULL DEFAULT 'IN_APP,EMAIL,SMS' COMMENT '接收渠道(逗号分隔)',
    `types` VARCHAR(500) DEFAULT NULL COMMENT '接收消息类型(逗号分隔,为空表示全部接收)',
    `quiet_mode_enabled` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否开启免打扰: 0-关闭, 1-开启',
    `quiet_mode_start` TIME DEFAULT '22:00:00' COMMENT '免打扰开始时间',
    `quiet_mode_end` TIME DEFAULT '08:00:00' COMMENT '免打扰结束时间',
    `email_enabled` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否接收邮件: 0-否, 1-是',
    `sms_enabled` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否接收短信: 0-否, 1-是',
    `marketing_enabled` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否接收营销消息: 0-否, 1-是',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE INDEX `uk_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户消息偏好表';

-- 5. 插入默认消息模板
INSERT INTO `message_template` (`name`, `code`, `type`, `channels`, `title`, `content`, `email_subject`, `email_content`, `sms_content`, `variables`, `status`, `description`) VALUES
('订单创建通知', 'ORDER_CREATED', 'ORDER', 'IN_APP,EMAIL,SMS', 
 '订单创建成功', 
 '尊敬的{userName}，您的订单{orderNo}已创建成功，订单金额{amount}元，请及时支付。',
 '【宠物服务平台】订单创建成功',
 '<h2>订单创建成功</h2><p>尊敬的{userName}，</p><p>您的订单<strong>{orderNo}</strong>已创建成功。</p><p>订单金额：<strong>{amount}元</strong></p><p>请及时完成支付。</p>',
 '【宠物服务平台】您的订单{orderNo}已创建，金额{amount}元，请及时支付。',
 '{"userName": "用户名", "orderNo": "订单号", "amount": "金额"}',
 'ACTIVE', '订单创建时发送给用户'),

('订单支付成功通知', 'ORDER_PAID', 'ORDER', 'IN_APP,EMAIL,SMS',
 '订单支付成功',
 '尊敬的{userName}，您的订单{orderNo}已支付成功，支付金额{amount}元。',
 '【宠物服务平台】支付成功通知',
 '<h2>支付成功</h2><p>尊敬的{userName}，</p><p>您的订单<strong>{orderNo}</strong>已支付成功。</p><p>支付金额：<strong>{amount}元</strong></p><p>感谢您的购买！</p>',
 '【宠物服务平台】您的订单{orderNo}已支付成功，金额{amount}元。',
 '{"userName": "用户名", "orderNo": "订单号", "amount": "金额"}',
 'ACTIVE', '订单支付成功时发送'),

('预约提醒通知', 'APPOINTMENT_REMINDER', 'APPOINTMENT', 'IN_APP,EMAIL,SMS',
 '预约提醒',
 '尊敬的{userName}，您预约的{serviceName}将于{appointmentTime}开始，请准时到达。',
 '【宠物服务平台】预约提醒',
 '<h2>预约提醒</h2><p>尊敬的{userName}，</p><p>您预约的<strong>{serviceName}</strong>将于<strong>{appointmentTime}</strong>开始。</p><p>服务门店：{shopName}</p><p>请准时到达！</p>',
 '【宠物服务平台】您预约的{serviceName}将于{appointmentTime}开始，请准时到达。',
 '{"userName": "用户名", "serviceName": "服务名称", "appointmentTime": "预约时间", "shopName": "门店名称"}',
 'ACTIVE', '预约服务前提醒'),

('服务完成通知', 'SERVICE_COMPLETED', 'SERVICE', 'IN_APP,EMAIL,SMS',
 '服务完成',
 '尊敬的{userName}，您的{serviceName}服务已完成，感谢您的支持，欢迎评价！',
 '【宠物服务平台】服务完成通知',
 '<h2>服务完成</h2><p>尊敬的{userName}，</p><p>您的<strong>{serviceName}</strong>服务已完成。</p><p>感谢您的支持，欢迎对我们的服务进行评价！</p>',
 '【宠物服务平台】您的{serviceName}服务已完成，欢迎评价。',
 '{"userName": "用户名", "serviceName": "服务名称"}',
 'ACTIVE', '服务完成后通知'),

('系统通知', 'SYSTEM_NOTICE', 'SYSTEM', 'IN_APP,EMAIL',
 '系统通知',
 '{content}',
 '【宠物服务平台】系统通知',
 '<h2>系统通知</h2><p>{content}</p>',
 NULL,
 '{"content": "通知内容"}',
 'ACTIVE', '系统通用通知模板'),

('验证码通知', 'VERIFICATION_CODE', 'SYSTEM', 'SMS',
 '验证码',
 '您的验证码是{code}，有效期{expireMinutes}分钟，请勿泄露给他人。',
 NULL,
 NULL,
 '【宠物服务平台】您的验证码是{code}，有效期{expireMinutes}分钟。',
 '{"code": "验证码", "expireMinutes": "过期时间(分钟)"}',
 'ACTIVE', '发送验证码'),

('营销活动通知', 'MARKETING_PROMOTION', 'MARKETING', 'IN_APP,EMAIL,SMS',
 '{title}',
 '{content}',
 '【宠物服务平台】{title}',
 '<h2>{title}</h2><p>{content}</p>',
 '【宠物服务平台】{title}，{summary}',
 '{"title": "活动标题", "content": "活动内容", "summary": "活动摘要"}',
 'ACTIVE', '营销活动推广');

-- 6. 创建视图：用户消息统计
CREATE OR REPLACE VIEW `v_user_message_stats` AS
SELECT 
    `user_id`,
    COUNT(*) as total_count,
    SUM(CASE WHEN `is_read` = 0 THEN 1 ELSE 0 END) as unread_count,
    SUM(CASE WHEN `is_read` = 1 THEN 1 ELSE 0 END) as read_count,
    SUM(CASE WHEN `type` = 'SYSTEM' THEN 1 ELSE 0 END) as system_count,
    SUM(CASE WHEN `type` = 'ORDER' THEN 1 ELSE 0 END) as order_count,
    SUM(CASE WHEN `type` = 'PAYMENT' THEN 1 ELSE 0 END) as payment_count,
    SUM(CASE WHEN `type` = 'APPOINTMENT' THEN 1 ELSE 0 END) as appointment_count,
    SUM(CASE WHEN `type` = 'MARKETING' THEN 1 ELSE 0 END) as marketing_count,
    SUM(CASE WHEN `type` = 'SERVICE' THEN 1 ELSE 0 END) as service_count,
    MAX(`created_at`) as last_message_time
FROM `message`
GROUP BY `user_id`;
