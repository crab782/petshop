-- =====================================================
-- 客服与工单系统数据库迁移脚本
-- 创建时间：2026-04-27
-- 说明：创建客服会话、消息、坐席、投诉及智能客服知识库表
-- =====================================================

USE cg;

-- =====================================================
-- 1. 客服坐席表 (customer_service_agent)
-- 说明：存储客服坐席基本信息
-- =====================================================
DROP TABLE IF EXISTS `customer_service_agent`;
CREATE TABLE `customer_service_agent` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '关联用户 ID',
    `agent_no` VARCHAR(50) NOT NULL COMMENT '工号',
    `name` VARCHAR(100) NOT NULL COMMENT '姓名',
    `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像 URL',
    `phone` VARCHAR(20) DEFAULT NULL COMMENT '联系电话',
    `email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
    `department` VARCHAR(100) DEFAULT NULL COMMENT '所属部门',
    `status` VARCHAR(20) NOT NULL DEFAULT 'offline' COMMENT '状态：online/offline/busy/away',
    `max_sessions` INT NOT NULL DEFAULT 5 COMMENT '最大同时会话数',
    `current_sessions` INT NOT NULL DEFAULT 0 COMMENT '当前会话数',
    `service_types` VARCHAR(255) DEFAULT NULL COMMENT '服务类型：user/merchant/platform (JSON)',
    `skills` VARCHAR(255) DEFAULT NULL COMMENT '技能标签 (JSON)',
    `rating` DECIMAL(3,2) DEFAULT 5.00 COMMENT '平均评分',
    `total_sessions` INT NOT NULL DEFAULT 0 COMMENT '总会话数',
    `total_messages` INT NOT NULL DEFAULT 0 COMMENT '总消息数',
    `avg_response_time` INT DEFAULT 0 COMMENT '平均响应时间(秒)',
    `last_online_time` DATETIME DEFAULT NULL COMMENT '最后在线时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_agent_no` (`agent_no`),
    KEY `idx_agent_user_id` (`user_id`),
    KEY `idx_agent_status` (`status`),
    KEY `idx_agent_department` (`department`),
    KEY `idx_agent_rating` (`rating`),
    CONSTRAINT `fk_agent_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服坐席表';

-- =====================================================
-- 2. 客服会话表 (customer_service_session)
-- 说明：存储客服会话信息
-- =====================================================
DROP TABLE IF EXISTS `customer_service_session`;
CREATE TABLE `customer_service_session` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `session_no` VARCHAR(50) NOT NULL COMMENT '会话编号',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID',
    `agent_id` INT UNSIGNED DEFAULT NULL COMMENT '客服坐席 ID',
    `session_type` VARCHAR(20) NOT NULL COMMENT '会话类型：user/merchant/platform',
    `status` VARCHAR(20) NOT NULL DEFAULT 'waiting' COMMENT '状态：waiting/in_progress/closed',
    `source` VARCHAR(20) NOT NULL DEFAULT 'web' COMMENT '来源：web/app/wechat/miniprogram',
    `queue_position` INT DEFAULT 0 COMMENT '排队位置',
    `priority` VARCHAR(20) NOT NULL DEFAULT 'normal' COMMENT '优先级：low/normal/high/urgent',
    `category` VARCHAR(50) DEFAULT NULL COMMENT '会话分类：inquiry/complaint/after_sales/other',
    `subject` VARCHAR(255) DEFAULT NULL COMMENT '会话主题',
    `rating` INT DEFAULT NULL COMMENT '用户评分 (1-5)',
    `feedback` TEXT DEFAULT NULL COMMENT '用户反馈',
    `tags` VARCHAR(255) DEFAULT NULL COMMENT '标签 (JSON)',
    `started_at` DATETIME DEFAULT NULL COMMENT '开始时间',
    `ended_at` DATETIME DEFAULT NULL COMMENT '结束时间',
    `first_response_time` INT DEFAULT NULL COMMENT '首次响应时间(秒)',
    `avg_response_time` INT DEFAULT NULL COMMENT '平均响应时间(秒)',
    `total_messages` INT NOT NULL DEFAULT 0 COMMENT '消息总数',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_session_no` (`session_no`),
    KEY `idx_session_user_id` (`user_id`),
    KEY `idx_session_merchant_id` (`merchant_id`),
    KEY `idx_session_agent_id` (`agent_id`),
    KEY `idx_session_status` (`status`),
    KEY `idx_session_type` (`session_type`),
    KEY `idx_session_category` (`category`),
    KEY `idx_session_priority` (`priority`),
    KEY `idx_session_created_at` (`created_at`),
    KEY `idx_session_started_at` (`started_at`),
    CONSTRAINT `fk_session_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_session_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_session_agent` FOREIGN KEY (`agent_id`) REFERENCES `customer_service_agent`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服会话表';

-- =====================================================
-- 3. 客服消息表 (customer_service_message)
-- 说明：存储客服会话中的消息
-- =====================================================
DROP TABLE IF EXISTS `customer_service_message`;
CREATE TABLE `customer_service_message` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `session_id` INT UNSIGNED NOT NULL COMMENT '会话 ID',
    `message_no` VARCHAR(50) NOT NULL COMMENT '消息编号',
    `sender_type` VARCHAR(20) NOT NULL COMMENT '发送者类型：user/agent/bot/system',
    `sender_id` INT UNSIGNED DEFAULT NULL COMMENT '发送者 ID',
    `sender_name` VARCHAR(100) DEFAULT NULL COMMENT '发送者名称',
    `sender_avatar` VARCHAR(255) DEFAULT NULL COMMENT '发送者头像',
    `message_type` VARCHAR(20) NOT NULL DEFAULT 'text' COMMENT '消息类型：text/image/file/audio/video/location/card',
    `content` TEXT DEFAULT NULL COMMENT '消息内容',
    `attachment_url` VARCHAR(255) DEFAULT NULL COMMENT '附件 URL',
    `attachment_name` VARCHAR(255) DEFAULT NULL COMMENT '附件名称',
    `attachment_size` INT DEFAULT NULL COMMENT '附件大小(字节)',
    `extra_data` TEXT DEFAULT NULL COMMENT '额外数据 (JSON)',
    `is_read` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已读：0=否 1=是',
    `read_at` DATETIME DEFAULT NULL COMMENT '阅读时间',
    `is_recalled` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否撤回：0=否 1=是',
    `recalled_at` DATETIME DEFAULT NULL COMMENT '撤回时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    UNIQUE KEY `uk_message_no` (`message_no`),
    KEY `idx_message_session_id` (`session_id`),
    KEY `idx_message_sender_type` (`sender_type`),
    KEY `idx_message_sender_id` (`sender_id`),
    KEY `idx_message_type` (`message_type`),
    KEY `idx_message_is_read` (`is_read`),
    KEY `idx_message_created_at` (`created_at`),
    CONSTRAINT `fk_message_session` FOREIGN KEY (`session_id`) REFERENCES `customer_service_session`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服消息表';

-- =====================================================
-- 4. 投诉表 (complaint)
-- 说明：存储用户投诉信息
-- =====================================================
DROP TABLE IF EXISTS `complaint`;
CREATE TABLE `complaint` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `complaint_no` VARCHAR(50) NOT NULL COMMENT '投诉编号',
    `user_id` INT UNSIGNED NOT NULL COMMENT '投诉用户 ID',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '被投诉商家 ID',
    `order_id` INT UNSIGNED DEFAULT NULL COMMENT '关联商品订单 ID',
    `appointment_id` INT UNSIGNED DEFAULT NULL COMMENT '关联预约 ID',
    `complaint_type` VARCHAR(50) NOT NULL COMMENT '投诉类型：service/product/price/attitude/other',
    `title` VARCHAR(255) NOT NULL COMMENT '投诉标题',
    `content` TEXT NOT NULL COMMENT '投诉内容',
    `evidence_urls` TEXT DEFAULT NULL COMMENT '证据图片 URLs (JSON)',
    `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/processing/resolved/closed/rejected',
    `priority` VARCHAR(20) NOT NULL DEFAULT 'normal' COMMENT '优先级：low/normal/high/urgent',
    `level` INT NOT NULL DEFAULT 1 COMMENT '投诉级别：1=普通 2=中级 3=高级',
    `handler_id` INT UNSIGNED DEFAULT NULL COMMENT '处理人 ID',
    `handler_type` VARCHAR(20) DEFAULT NULL COMMENT '处理人类型：admin/agent',
    `handle_result` TEXT DEFAULT NULL COMMENT '处理结果',
    `handle_time` DATETIME DEFAULT NULL COMMENT '处理时间',
    `resolution_type` VARCHAR(50) DEFAULT NULL COMMENT '解决方式：refund/compensate/apology/explain/other',
    `compensation_amount` DECIMAL(10,2) DEFAULT NULL COMMENT '赔偿金额',
    `satisfaction` INT DEFAULT NULL COMMENT '满意度评分 (1-5)',
    `user_feedback` TEXT DEFAULT NULL COMMENT '用户反馈',
    `is_anonymous` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否匿名：0=否 1=是',
    `is_escalated` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已升级：0=否 1=是',
    `escalate_count` INT NOT NULL DEFAULT 0 COMMENT '升级次数',
    `deadline` DATETIME DEFAULT NULL COMMENT '处理截止时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_complaint_no` (`complaint_no`),
    KEY `idx_complaint_user_id` (`user_id`),
    KEY `idx_complaint_merchant_id` (`merchant_id`),
    KEY `idx_complaint_order_id` (`order_id`),
    KEY `idx_complaint_appointment_id` (`appointment_id`),
    KEY `idx_complaint_type` (`complaint_type`),
    KEY `idx_complaint_status` (`status`),
    KEY `idx_complaint_priority` (`priority`),
    KEY `idx_complaint_level` (`level`),
    KEY `idx_complaint_handler_id` (`handler_id`),
    KEY `idx_complaint_created_at` (`created_at`),
    KEY `idx_complaint_deadline` (`deadline`),
    CONSTRAINT `fk_complaint_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_complaint_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_complaint_order` FOREIGN KEY (`order_id`) REFERENCES `product_order`(`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_complaint_appointment` FOREIGN KEY (`appointment_id`) REFERENCES `appointment`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='投诉表';

-- =====================================================
-- 5. 投诉升级表 (complaint_escalation)
-- 说明：记录投诉升级历史
-- =====================================================
DROP TABLE IF EXISTS `complaint_escalation`;
CREATE TABLE `complaint_escalation` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `complaint_id` INT UNSIGNED NOT NULL COMMENT '投诉 ID',
    `from_level` INT NOT NULL COMMENT '原级别',
    `to_level` INT NOT NULL COMMENT '升级后级别',
    `from_handler_id` INT UNSIGNED DEFAULT NULL COMMENT '原处理人 ID',
    `to_handler_id` INT UNSIGNED DEFAULT NULL COMMENT '新处理人 ID',
    `reason` TEXT NOT NULL COMMENT '升级原因',
    `description` TEXT DEFAULT NULL COMMENT '详细说明',
    `operator_id` INT UNSIGNED DEFAULT NULL COMMENT '操作人 ID',
    `operator_type` VARCHAR(20) DEFAULT NULL COMMENT '操作人类型：admin/agent/system',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_escalation_complaint_id` (`complaint_id`),
    KEY `idx_escalation_from_level` (`from_level`),
    KEY `idx_escalation_to_level` (`to_level`),
    KEY `idx_escalation_from_handler_id` (`from_handler_id`),
    KEY `idx_escalation_to_handler_id` (`to_handler_id`),
    KEY `idx_escalation_operator_id` (`operator_id`),
    KEY `idx_escalation_created_at` (`created_at`),
    CONSTRAINT `fk_escalation_complaint` FOREIGN KEY (`complaint_id`) REFERENCES `complaint`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='投诉升级表';

-- =====================================================
-- 6. 投诉处理记录表 (complaint_handle_log)
-- 说明：记录投诉处理的完整流程
-- =====================================================
DROP TABLE IF EXISTS `complaint_handle_log`;
CREATE TABLE `complaint_handle_log` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `complaint_id` INT UNSIGNED NOT NULL COMMENT '投诉 ID',
    `action` VARCHAR(50) NOT NULL COMMENT '操作类型：create/assign/process/resolve/close/reject/escalate',
    `from_status` VARCHAR(20) DEFAULT NULL COMMENT '原状态',
    `to_status` VARCHAR(20) DEFAULT NULL COMMENT '新状态',
    `handler_id` INT UNSIGNED DEFAULT NULL COMMENT '处理人 ID',
    `handler_type` VARCHAR(20) DEFAULT NULL COMMENT '处理人类型',
    `content` TEXT DEFAULT NULL COMMENT '操作内容',
    `attachments` TEXT DEFAULT NULL COMMENT '附件 URLs (JSON)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_handle_log_complaint_id` (`complaint_id`),
    KEY `idx_handle_log_action` (`action`),
    KEY `idx_handle_log_handler_id` (`handler_id`),
    KEY `idx_handle_log_created_at` (`created_at`),
    CONSTRAINT `fk_handle_log_complaint` FOREIGN KEY (`complaint_id`) REFERENCES `complaint`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='投诉处理记录表';

-- =====================================================
-- 7. 智能客服知识表 (chatbot_knowledge)
-- 说明：存储智能客服知识库
-- =====================================================
DROP TABLE IF EXISTS `chatbot_knowledge`;
CREATE TABLE `chatbot_knowledge` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `category` VARCHAR(50) NOT NULL COMMENT '知识分类：service/product/order/payment/refund/other',
    `question` VARCHAR(500) NOT NULL COMMENT '问题',
    `answer` TEXT NOT NULL COMMENT '答案',
    `keywords` VARCHAR(255) DEFAULT NULL COMMENT '关键词 (JSON)',
    `similar_questions` TEXT DEFAULT NULL COMMENT '相似问题 (JSON)',
    `answer_type` VARCHAR(20) NOT NULL DEFAULT 'text' COMMENT '答案类型：text/image/link/rich',
    `rich_content` TEXT DEFAULT NULL COMMENT '富文本内容 (JSON)',
    `hit_count` INT NOT NULL DEFAULT 0 COMMENT '命中次数',
    `useful_count` INT NOT NULL DEFAULT 0 COMMENT '有用次数',
    `useless_count` INT NOT NULL DEFAULT 0 COMMENT '无用次数',
    `accuracy_rate` DECIMAL(5,2) DEFAULT 0.00 COMMENT '准确率',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled/draft',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `created_by` INT UNSIGNED DEFAULT NULL COMMENT '创建人 ID',
    `updated_by` INT UNSIGNED DEFAULT NULL COMMENT '更新人 ID',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_knowledge_category` (`category`),
    KEY `idx_knowledge_status` (`status`),
    KEY `idx_knowledge_hit_count` (`hit_count`),
    KEY `idx_knowledge_sort` (`sort`),
    KEY `idx_knowledge_created_at` (`created_at`),
    FULLTEXT KEY `ft_question_answer` (`question`, `answer`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='智能客服知识表';

-- =====================================================
-- 8. 智能客服对话记录表 (chatbot_conversation)
-- 说明：记录用户与智能客服的对话
-- =====================================================
DROP TABLE IF EXISTS `chatbot_conversation`;
CREATE TABLE `chatbot_conversation` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `user_id` INT UNSIGNED DEFAULT NULL COMMENT '用户 ID',
    `merchant_id` INT UNSIGNED DEFAULT NULL COMMENT '商家 ID',
    `session_id` VARCHAR(50) DEFAULT NULL COMMENT '会话 ID',
    `user_message` TEXT NOT NULL COMMENT '用户消息',
    `bot_message` TEXT DEFAULT NULL COMMENT '机器人回复',
    `matched_knowledge_id` INT UNSIGNED DEFAULT NULL COMMENT '匹配的知识 ID',
    `confidence` DECIMAL(5,2) DEFAULT NULL COMMENT '置信度',
    `is_helpful` TINYINT(1) DEFAULT NULL COMMENT '是否有帮助：0=否 1=是',
    `is_transferred` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否转人工：0=否 1=是',
    `transfer_reason` VARCHAR(255) DEFAULT NULL COMMENT '转人工原因',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    KEY `idx_conversation_user_id` (`user_id`),
    KEY `idx_conversation_merchant_id` (`merchant_id`),
    KEY `idx_conversation_session_id` (`session_id`),
    KEY `idx_conversation_knowledge_id` (`matched_knowledge_id`),
    KEY `idx_conversation_created_at` (`created_at`),
    CONSTRAINT `fk_conversation_knowledge` FOREIGN KEY (`matched_knowledge_id`) REFERENCES `chatbot_knowledge`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='智能客服对话记录表';

-- =====================================================
-- 9. 客服工作统计表 (customer_service_statistics)
-- 说明：统计客服坐席的工作数据
-- =====================================================
DROP TABLE IF EXISTS `customer_service_statistics`;
CREATE TABLE `customer_service_statistics` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `agent_id` INT UNSIGNED NOT NULL COMMENT '客服坐席 ID',
    `stat_date` DATE NOT NULL COMMENT '统计日期',
    `total_sessions` INT NOT NULL DEFAULT 0 COMMENT '总会话数',
    `total_messages` INT NOT NULL DEFAULT 0 COMMENT '总消息数',
    `avg_response_time` INT DEFAULT 0 COMMENT '平均响应时间(秒)',
    `avg_session_duration` INT DEFAULT 0 COMMENT '平均会话时长(秒)',
    `satisfaction_rate` DECIMAL(5,2) DEFAULT 0.00 COMMENT '满意度',
    `avg_rating` DECIMAL(3,2) DEFAULT 0.00 COMMENT '平均评分',
    `complaint_count` INT NOT NULL DEFAULT 0 COMMENT '投诉数',
    `transfer_count` INT NOT NULL DEFAULT 0 COMMENT '转接数',
    `online_duration` INT DEFAULT 0 COMMENT '在线时长(秒)',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_agent_date` (`agent_id`, `stat_date`),
    KEY `idx_statistics_agent_id` (`agent_id`),
    KEY `idx_statistics_date` (`stat_date`),
    CONSTRAINT `fk_statistics_agent` FOREIGN KEY (`agent_id`) REFERENCES `customer_service_agent`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服工作统计表';

-- =====================================================
-- 10. 客服快捷回复表 (customer_service_quick_reply)
-- 说明：存储客服快捷回复模板
-- =====================================================
DROP TABLE IF EXISTS `customer_service_quick_reply`;
CREATE TABLE `customer_service_quick_reply` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `agent_id` INT UNSIGNED DEFAULT NULL COMMENT '客服坐席 ID (NULL表示公共)',
    `category` VARCHAR(50) DEFAULT NULL COMMENT '分类',
    `title` VARCHAR(100) NOT NULL COMMENT '标题',
    `content` TEXT NOT NULL COMMENT '内容',
    `use_count` INT NOT NULL DEFAULT 0 COMMENT '使用次数',
    `sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
    `status` VARCHAR(20) NOT NULL DEFAULT 'enabled' COMMENT '状态：enabled/disabled',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    KEY `idx_quick_reply_agent_id` (`agent_id`),
    KEY `idx_quick_reply_category` (`category`),
    KEY `idx_quick_reply_status` (`status`),
    KEY `idx_quick_reply_sort` (`sort`),
    CONSTRAINT `fk_quick_reply_agent` FOREIGN KEY (`agent_id`) REFERENCES `customer_service_agent`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客服快捷回复表';

-- =====================================================
-- 初始化数据
-- =====================================================

-- 插入默认客服坐席
INSERT INTO `customer_service_agent` (`agent_no`, `name`, `phone`, `email`, `department`, `status`, `service_types`, `skills`) VALUES
('CS001', '客服小王', '13800138001', 'wang@petshop.com', '用户服务部', 'offline', '["user"]', '["预约咨询","订单问题","退款处理"]'),
('CS002', '客服小李', '13800138002', 'li@petshop.com', '商家服务部', 'offline', '["merchant"]', '["入驻咨询","店铺管理","结算问题"]'),
('CS003', '客服小张', '13800138003', 'zhang@petshop.com', '平台运营部', 'offline', '["user","merchant"]', '["投诉处理","紧急问题","VIP服务"]');

-- 插入智能客服知识库示例数据
INSERT INTO `chatbot_knowledge` (`category`, `question`, `answer`, `keywords`, `similar_questions`, `status`, `sort`) VALUES
('service', '如何预约宠物服务？', '您可以通过以下步骤预约宠物服务：\n1. 在首页选择您需要的服务类型\n2. 浏览商家列表，选择合适的商家\n3. 查看服务详情，选择预约时间\n4. 填写宠物信息和联系方式\n5. 确认预约信息并提交', '["预约","服务","下单"]', '["怎么预约服务？","如何下单？","预约流程是什么？"]', 'enabled', 1),
('order', '如何查看我的订单？', '您可以在"我的订单"页面查看所有订单记录。具体步骤：\n1. 登录账号\n2. 点击底部导航栏"我的"\n3. 选择"我的订单"\n4. 可以按状态筛选订单', '["订单","查看","查询"]', '["订单在哪里看？","怎么查看订单？","订单记录在哪？"]', 'enabled', 2),
('payment', '支持哪些支付方式？', '我们平台支持以下支付方式：\n1. 微信支付\n2. 支付宝支付\n3. 银行卡支付\n4. 余额支付（需先充值）\n\n支付过程安全便捷，请放心使用。', '["支付","付款","方式"]', '["怎么付款？","能用什么支付？","支付方式有哪些？"]', 'enabled', 3),
('refund', '如何申请退款？', '申请退款步骤如下：\n1. 进入"我的订单"页面\n2. 找到需要退款的订单\n3. 点击"申请退款"按钮\n4. 选择退款原因并提交\n5. 等待商家审核\n\n退款审核通过后，款项将在1-3个工作日内原路返回。', '["退款","退货","申请"]', '["怎么退款？","能退款吗？","退款流程是什么？"]', 'enabled', 4),
('service', '服务不满意怎么办？', '如果您对服务不满意，可以采取以下措施：\n1. 直接与商家沟通协商\n2. 在订单详情页进行评价反馈\n3. 联系平台客服介入处理\n4. 如有必要，可申请退款或投诉\n\n我们会尽力保障您的权益。', '["不满意","投诉","问题"]', '["服务不好怎么办？","如何投诉？","对服务不满意"]', 'enabled', 5);

-- =====================================================
-- 迁移完成
-- =====================================================
