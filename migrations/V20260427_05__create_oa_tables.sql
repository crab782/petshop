-- =====================================================
-- 员工OA系统数据库迁移脚本
-- Employee OA System Database Migration
-- 
-- 版本：1.0.0
-- 创建日期：2026-04-27
-- 数据库：MySQL 8.x
-- 说明：包含审批流程、工单、知识库模块
-- =====================================================

-- 禁用外键检查
SET FOREIGN_KEY_CHECKS = 0;

-- 开启事务
START TRANSACTION;

-- 设置字符集
SET NAMES utf8mb4;

-- =====================================================
-- 1. approval_workflow（审批流程表）
-- 说明：记录审批流程信息
-- =====================================================
DROP TABLE IF EXISTS `approval_workflow`;
CREATE TABLE `approval_workflow` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `workflow_name` VARCHAR(200) NOT NULL COMMENT '流程名称',
    `workflow_type` ENUM('leave', 'reimbursement', 'purchase', 'contract', 'expense', 'overtime', 'business_trip', 'resignation', 'other') NOT NULL COMMENT '流程类型',
    `workflow_steps` JSON NOT NULL COMMENT '审批步骤配置 JSON（包含审批人、顺序、条件等）',
    `initiator_id` BIGINT UNSIGNED NOT NULL COMMENT '发起人 ID',
    `current_step` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT '当前审批步骤',
    `total_steps` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT '总审批步骤数',
    `workflow_data` JSON DEFAULT NULL COMMENT '流程业务数据 JSON',
    `attachment_urls` JSON DEFAULT NULL COMMENT '附件 URL 列表 JSON',
    `urgency_level` ENUM('normal', 'urgent', 'very_urgent') NOT NULL DEFAULT 'normal' COMMENT '紧急程度',
    `started_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '流程启动时间',
    `completed_at` DATETIME DEFAULT NULL COMMENT '流程完成时间',
    `status` ENUM('draft', 'pending', 'in_progress', 'approved', 'rejected', 'withdrawn', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT '流程状态',
    `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_workflow_type` (`workflow_type`),
    INDEX `idx_initiator_id` (`initiator_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_urgency_level` (`urgency_level`),
    INDEX `idx_current_step` (`current_step`),
    INDEX `idx_started_at` (`started_at`),
    INDEX `idx_completed_at` (`completed_at`),
    INDEX `idx_created_at` (`created_at`),
    INDEX `idx_workflow_type_status` (`workflow_type`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审批流程表';

-- =====================================================
-- 2. ticket（工单表）
-- 说明：记录工单信息
-- =====================================================
DROP TABLE IF EXISTS `ticket`;
CREATE TABLE `ticket` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `ticket_number` VARCHAR(50) NOT NULL COMMENT '工单编号（唯一标识）',
    `ticket_type` ENUM('incident', 'request', 'problem', 'change', 'task', 'complaint', 'feedback', 'other') NOT NULL COMMENT '工单类型',
    `priority` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium' COMMENT '优先级',
    `title` VARCHAR(300) NOT NULL COMMENT '工单标题',
    `description` TEXT NOT NULL COMMENT '工单描述',
    `reporter_id` BIGINT UNSIGNED NOT NULL COMMENT '报告人 ID',
    `assignee_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '处理人 ID',
    `team` VARCHAR(100) DEFAULT NULL COMMENT '处理团队',
    `category` VARCHAR(100) DEFAULT NULL COMMENT '工单分类',
    `sub_category` VARCHAR(100) DEFAULT NULL COMMENT '工单子分类',
    `source` ENUM('web', 'mobile', 'email', 'phone', 'api', 'other') NOT NULL DEFAULT 'web' COMMENT '来源渠道',
    `attachment_urls` JSON DEFAULT NULL COMMENT '附件 URL 列表 JSON',
    `related_tickets` JSON DEFAULT NULL COMMENT '关联工单 ID 列表 JSON',
    `tags` JSON DEFAULT NULL COMMENT '标签列表 JSON',
    `sla_due_at` DATETIME DEFAULT NULL COMMENT 'SLA 截止时间',
    `first_response_at` DATETIME DEFAULT NULL COMMENT '首次响应时间',
    `assigned_at` DATETIME DEFAULT NULL COMMENT '分配时间',
    `resolved_at` DATETIME DEFAULT NULL COMMENT '解决时间',
    `resolution` TEXT DEFAULT NULL COMMENT '解决方案',
    `satisfaction_rating` TINYINT UNSIGNED DEFAULT NULL COMMENT '满意度评分（1-5分）',
    `satisfaction_comment` VARCHAR(500) DEFAULT NULL COMMENT '满意度评价',
    `status` ENUM('new', 'open', 'in_progress', 'pending', 'resolved', 'closed', 'cancelled', 'reopened') NOT NULL DEFAULT 'new' COMMENT '工单状态',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_ticket_number` (`ticket_number`),
    INDEX `idx_ticket_type` (`ticket_type`),
    INDEX `idx_priority` (`priority`),
    INDEX `idx_reporter_id` (`reporter_id`),
    INDEX `idx_assignee_id` (`assignee_id`),
    INDEX `idx_team` (`team`),
    INDEX `idx_category` (`category`),
    INDEX `idx_status` (`status`),
    INDEX `idx_source` (`source`),
    INDEX `idx_sla_due_at` (`sla_due_at`),
    INDEX `idx_resolved_at` (`resolved_at`),
    INDEX `idx_created_at` (`created_at`),
    INDEX `idx_status_priority` (`status`, `priority`),
    INDEX `idx_assignee_status` (`assignee_id`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单表';

-- =====================================================
-- 3. knowledge_base（知识库表）
-- 说明：记录知识库文章
-- =====================================================
DROP TABLE IF EXISTS `knowledge_base`;
CREATE TABLE `knowledge_base` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `article_code` VARCHAR(50) DEFAULT NULL COMMENT '文章编号',
    `title` VARCHAR(300) NOT NULL COMMENT '文章标题',
    `summary` VARCHAR(500) DEFAULT NULL COMMENT '文章摘要',
    `content` TEXT NOT NULL COMMENT '文章内容',
    `category` VARCHAR(100) NOT NULL COMMENT '文章分类',
    `sub_category` VARCHAR(100) DEFAULT NULL COMMENT '文章子分类',
    `tags` JSON DEFAULT NULL COMMENT '标签列表 JSON',
    `author_id` BIGINT UNSIGNED NOT NULL COMMENT '作者 ID',
    `author_name` VARCHAR(100) DEFAULT NULL COMMENT '作者名称',
    `view_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览次数',
    `like_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞次数',
    `comment_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '评论次数',
    `favorite_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '收藏次数',
    `share_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '分享次数',
    `attachment_urls` JSON DEFAULT NULL COMMENT '附件 URL 列表 JSON',
    `related_articles` JSON DEFAULT NULL COMMENT '关联文章 ID 列表 JSON',
    `keywords` VARCHAR(500) DEFAULT NULL COMMENT '关键词（逗号分隔）',
    `is_top` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否置顶',
    `is_featured` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否推荐',
    `is_public` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否公开',
    `allow_comment` BOOLEAN NOT NULL DEFAULT TRUE COMMENT '是否允许评论',
    `version` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT '版本号',
    `parent_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '父文章 ID（用于版本管理）',
    `published_at` DATETIME DEFAULT NULL COMMENT '发布时间',
    `expired_at` DATETIME DEFAULT NULL COMMENT '过期时间',
    `status` ENUM('draft', 'pending_review', 'published', 'archived', 'deleted') NOT NULL DEFAULT 'draft' COMMENT '文章状态',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_article_code` (`article_code`),
    INDEX `idx_title` (`title`),
    INDEX `idx_category` (`category`),
    INDEX `idx_sub_category` (`sub_category`),
    INDEX `idx_author_id` (`author_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_is_top` (`is_top`),
    INDEX `idx_is_featured` (`is_featured`),
    INDEX `idx_is_public` (`is_public`),
    INDEX `idx_view_count` (`view_count`),
    INDEX `idx_published_at` (`published_at`),
    INDEX `idx_created_at` (`created_at`),
    INDEX `idx_category_status` (`category`, `status`),
    INDEX `idx_parent_id` (`parent_id`),
    FULLTEXT INDEX `ft_title_content` (`title`, `content`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库表';

-- =====================================================
-- 4. approval_step_record（审批步骤记录表）
-- 说明：记录审批流程各步骤的处理记录
-- =====================================================
DROP TABLE IF EXISTS `approval_step_record`;
CREATE TABLE `approval_step_record` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `workflow_id` BIGINT UNSIGNED NOT NULL COMMENT '审批流程 ID',
    `step_number` INT UNSIGNED NOT NULL COMMENT '步骤序号',
    `step_name` VARCHAR(100) NOT NULL COMMENT '步骤名称',
    `approver_id` BIGINT UNSIGNED NOT NULL COMMENT '审批人 ID',
    `approver_name` VARCHAR(100) DEFAULT NULL COMMENT '审批人名称',
    `action` ENUM('approve', 'reject', 'delegate', 'withdraw', 'transfer') NOT NULL COMMENT '操作类型',
    `comment` VARCHAR(1000) DEFAULT NULL COMMENT '审批意见',
    `attachment_urls` JSON DEFAULT NULL COMMENT '附件 URL 列表 JSON',
    `delegated_to` BIGINT UNSIGNED DEFAULT NULL COMMENT '委托给用户 ID',
    `transferred_to` BIGINT UNSIGNED DEFAULT NULL COMMENT '转交给用户 ID',
    `acted_at` DATETIME DEFAULT NULL COMMENT '操作时间',
    `due_at` DATETIME DEFAULT NULL COMMENT '截止时间',
    `status` ENUM('pending', 'approved', 'rejected', 'delegated', 'transferred', 'skipped') NOT NULL DEFAULT 'pending' COMMENT '步骤状态',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_workflow_id` (`workflow_id`),
    INDEX `idx_approver_id` (`approver_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_step_number` (`step_number`),
    INDEX `idx_acted_at` (`acted_at`),
    INDEX `idx_workflow_step` (`workflow_id`, `step_number`),
    CONSTRAINT `fk_step_record_workflow` FOREIGN KEY (`workflow_id`) REFERENCES `approval_workflow` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审批步骤记录表';

-- =====================================================
-- 5. ticket_comment（工单评论表）
-- 说明：记录工单的评论和沟通记录
-- =====================================================
DROP TABLE IF EXISTS `ticket_comment`;
CREATE TABLE `ticket_comment` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `ticket_id` BIGINT UNSIGNED NOT NULL COMMENT '工单 ID',
    `user_id` BIGINT UNSIGNED NOT NULL COMMENT '评论人 ID',
    `user_name` VARCHAR(100) DEFAULT NULL COMMENT '评论人名称',
    `content` TEXT NOT NULL COMMENT '评论内容',
    `comment_type` ENUM('public', 'internal', 'system') NOT NULL DEFAULT 'public' COMMENT '评论类型',
    `attachment_urls` JSON DEFAULT NULL COMMENT '附件 URL 列表 JSON',
    `parent_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '父评论 ID（用于回复）',
    `is_edited` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否已编辑',
    `edited_at` DATETIME DEFAULT NULL COMMENT '编辑时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_ticket_id` (`ticket_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_comment_type` (`comment_type`),
    INDEX `idx_parent_id` (`parent_id`),
    INDEX `idx_created_at` (`created_at`),
    CONSTRAINT `fk_comment_ticket` FOREIGN KEY (`ticket_id`) REFERENCES `ticket` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单评论表';

-- =====================================================
-- 6. ticket_history（工单历史记录表）
-- 说明：记录工单状态变更历史
-- =====================================================
DROP TABLE IF EXISTS `ticket_history`;
CREATE TABLE `ticket_history` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `ticket_id` BIGINT UNSIGNED NOT NULL COMMENT '工单 ID',
    `operator_id` BIGINT UNSIGNED NOT NULL COMMENT '操作人 ID',
    `operator_name` VARCHAR(100) DEFAULT NULL COMMENT '操作人名称',
    `action` VARCHAR(50) NOT NULL COMMENT '操作类型',
    `field_name` VARCHAR(100) DEFAULT NULL COMMENT '变更字段名',
    `old_value` TEXT DEFAULT NULL COMMENT '旧值',
    `new_value` TEXT DEFAULT NULL COMMENT '新值',
    `remark` VARCHAR(500) DEFAULT NULL COMMENT '备注',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    INDEX `idx_ticket_id` (`ticket_id`),
    INDEX `idx_operator_id` (`operator_id`),
    INDEX `idx_action` (`action`),
    INDEX `idx_created_at` (`created_at`),
    CONSTRAINT `fk_history_ticket` FOREIGN KEY (`ticket_id`) REFERENCES `ticket` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单历史记录表';

-- =====================================================
-- 7. knowledge_comment（知识库评论表）
-- 说明：记录知识库文章评论
-- =====================================================
DROP TABLE IF EXISTS `knowledge_comment`;
CREATE TABLE `knowledge_comment` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `article_id` BIGINT UNSIGNED NOT NULL COMMENT '文章 ID',
    `user_id` BIGINT UNSIGNED NOT NULL COMMENT '评论人 ID',
    `user_name` VARCHAR(100) DEFAULT NULL COMMENT '评论人名称',
    `content` VARCHAR(1000) NOT NULL COMMENT '评论内容',
    `parent_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '父评论 ID（用于回复）',
    `like_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞次数',
    `is_edited` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否已编辑',
    `edited_at` DATETIME DEFAULT NULL COMMENT '编辑时间',
    `status` ENUM('normal', 'hidden', 'deleted') NOT NULL DEFAULT 'normal' COMMENT '评论状态',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX `idx_article_id` (`article_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_parent_id` (`parent_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_created_at` (`created_at`),
    CONSTRAINT `fk_comment_article` FOREIGN KEY (`article_id`) REFERENCES `knowledge_base` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库评论表';

-- =====================================================
-- 8. knowledge_category（知识库分类表）
-- 说明：管理知识库分类
-- =====================================================
DROP TABLE IF EXISTS `knowledge_category`;
CREATE TABLE `knowledge_category` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键 ID',
    `category_name` VARCHAR(100) NOT NULL COMMENT '分类名称',
    `category_code` VARCHAR(50) NOT NULL COMMENT '分类代码',
    `parent_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '父分类 ID',
    `level` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '分类层级',
    `sort_order` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '排序序号',
    `icon` VARCHAR(100) DEFAULT NULL COMMENT '分类图标',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '分类描述',
    `article_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '文章数量',
    `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '分类状态',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    UNIQUE KEY `uk_category_code` (`category_code`),
    INDEX `idx_parent_id` (`parent_id`),
    INDEX `idx_level` (`level`),
    INDEX `idx_sort_order` (`sort_order`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库分类表';

-- =====================================================
-- 提交事务
-- =====================================================
COMMIT;

-- 恢复外键检查
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 迁移完成提示
-- =====================================================
SELECT '========================================' AS '';
SELECT '员工OA系统数据库迁移完成！' AS '状态';
SELECT '========================================' AS '';
SELECT '已创建表：' AS '';
SELECT '1. approval_workflow (审批流程表)' AS '';
SELECT '2. ticket (工单表)' AS '';
SELECT '3. knowledge_base (知识库表)' AS '';
SELECT '4. approval_step_record (审批步骤记录表)' AS '';
SELECT '5. ticket_comment (工单评论表)' AS '';
SELECT '6. ticket_history (工单历史记录表)' AS '';
SELECT '7. knowledge_comment (知识库评论表)' AS '';
SELECT '8. knowledge_category (知识库分类表)' AS '';
SELECT '========================================' AS '';
