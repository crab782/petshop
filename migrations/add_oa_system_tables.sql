-- ============================================================
-- 商家端 OA 系统数据库迁移脚本
-- 创建时间：2026-04-26
-- 描述：创建商家端 OA 系统的所有数据库表
-- ============================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. 创建 oa_approval (审批流程表)
-- ============================================================
DROP TABLE IF EXISTS `oa_approval`;
CREATE TABLE `oa_approval` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
    `merchant_id` INT NOT NULL COMMENT '商家 ID',
    `name` VARCHAR(200) NOT NULL COMMENT '审批名称',
    `type` VARCHAR(50) NOT NULL COMMENT '审批类型：leave-请假，reimburse-报销，purchase-采购，order-订单，permission-权限',
    `status` VARCHAR(50) DEFAULT 'pending' COMMENT '状态：pending-待审批，approving-审批中，approved-已通过，rejected-已拒绝，withdrawn-已撤回',
    `current_node` INT DEFAULT 1 COMMENT '当前审批节点',
    `applicant_id` INT NOT NULL COMMENT '申请人 ID',
    `approver_ids` TEXT COMMENT '审批人 ID 列表（JSON 数组）',
    `content` TEXT COMMENT '审批内容',
    `attachment` VARCHAR(500) COMMENT '附件路径',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX `idx_merchant_id` (`merchant_id`),
    INDEX `idx_applicant_id` (`applicant_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_type` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审批流程表';

-- ============================================================
-- 2. 创建 oa_approval_node (审批节点表)
-- ============================================================
DROP TABLE IF EXISTS `oa_approval_node`;
CREATE TABLE `oa_approval_node` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
    `approval_id` INT NOT NULL COMMENT '审批 ID',
    `node_name` VARCHAR(100) NOT NULL COMMENT '节点名称',
    `node_order` INT NOT NULL COMMENT '节点顺序',
    `approver_id` INT NOT NULL COMMENT '审批人 ID',
    `status` VARCHAR(50) DEFAULT 'pending' COMMENT '状态：pending-待审批，approved-已通过，rejected-已拒绝',
    `approved_at` TIMESTAMP NULL COMMENT '审批时间',
    `comment` VARCHAR(500) COMMENT '审批意见',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (`approval_id`) REFERENCES `oa_approval`(`id`) ON DELETE CASCADE,
    INDEX `idx_approval_id` (`approval_id`),
    INDEX `idx_approver_id` (`approver_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审批节点表';

-- ============================================================
-- 3. 创建 oa_approval_record (审批记录表)
-- ============================================================
DROP TABLE IF EXISTS `oa_approval_record`;
CREATE TABLE `oa_approval_record` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
    `approval_id` INT NOT NULL COMMENT '审批 ID',
    `node_id` INT COMMENT '节点 ID',
    `operator_id` INT NOT NULL COMMENT '操作人 ID',
    `action` VARCHAR(50) NOT NULL COMMENT '操作：submit-提交，approve-通过，reject-拒绝，withdraw-撤回',
    `comment` VARCHAR(500) COMMENT '操作意见',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (`approval_id`) REFERENCES `oa_approval`(`id`) ON DELETE CASCADE,
    INDEX `idx_approval_id` (`approval_id`),
    INDEX `idx_operator_id` (`operator_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审批记录表';

-- ============================================================
-- 4. 创建 oa_document (公文表)
-- ============================================================
DROP TABLE IF EXISTS `oa_document`;
CREATE TABLE `oa_document` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
    `merchant_id` INT NOT NULL COMMENT '商家 ID',
    `title` VARCHAR(200) NOT NULL COMMENT '公文标题',
    `content` TEXT NOT NULL COMMENT '公文内容',
    `type` VARCHAR(50) NOT NULL COMMENT '类型：notice-通知，announcement-公告，regulation-规章制度',
    `status` VARCHAR(50) DEFAULT 'published' COMMENT '状态：draft-草稿，published-已发布，archived-已归档',
    `publisher_id` INT NOT NULL COMMENT '发布人 ID',
    `read_scope` VARCHAR(500) COMMENT '阅读范围（JSON 数组，空表示所有人）',
    `view_count` INT DEFAULT 0 COMMENT '阅读次数',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
    INDEX `idx_merchant_id` (`merchant_id`),
    INDEX `idx_publisher_id` (`publisher_id`),
    INDEX `idx_type` (`type`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='公文表';

-- ============================================================
-- 5. 创建 oa_document_read (公文阅读记录表)
-- ============================================================
DROP TABLE IF EXISTS `oa_document_read`;
CREATE TABLE `oa_document_read` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
    `document_id` INT NOT NULL COMMENT '公文 ID',
    `user_id` INT NOT NULL COMMENT '用户 ID',
    `read_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '阅读时间',
    `status` VARCHAR(50) DEFAULT 'read' COMMENT '状态：read-已读，unread-未读',
    FOREIGN KEY (`document_id`) REFERENCES `oa_document`(`id`) ON DELETE CASCADE,
    UNIQUE KEY `uk_document_user` (`document_id`, `user_id`),
    INDEX `idx_document_id` (`document_id`),
    INDEX `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='公文阅读记录表';

-- ============================================================
-- 6. 创建 oa_meeting (会议表)
-- ============================================================
DROP TABLE IF EXISTS `oa_meeting`;
CREATE TABLE `oa_meeting` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
    `merchant_id` INT NOT NULL COMMENT '商家 ID',
    `title` VARCHAR(200) NOT NULL COMMENT '会议标题',
    `content` TEXT COMMENT '会议内容',
    `location` VARCHAR(200) COMMENT '会议地点',
    `start_time` DATETIME NOT NULL COMMENT '开始时间',
    `end_time` DATETIME NOT NULL COMMENT '结束时间',
    `organizer_id` INT NOT NULL COMMENT '组织者 ID',
    `attendees` TEXT COMMENT '参会人员 ID 列表（JSON 数组）',
    `minutes` TEXT COMMENT '会议纪要',
    `status` VARCHAR(50) DEFAULT 'scheduled' COMMENT '状态：scheduled-已安排，ongoing-进行中，completed-已完成，cancelled-已取消',
    `reminder_sent` TINYINT(1) DEFAULT 0 COMMENT '是否已发送提醒',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
    INDEX `idx_merchant_id` (`merchant_id`),
    INDEX `idx_organizer_id` (`organizer_id`),
    INDEX `idx_start_time` (`start_time`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会议表';

-- ============================================================
-- 7. 创建 oa_task (任务表)
-- ============================================================
DROP TABLE IF EXISTS `oa_task`;
CREATE TABLE `oa_task` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
    `merchant_id` INT NOT NULL COMMENT '商家 ID',
    `title` VARCHAR(200) NOT NULL COMMENT '任务标题',
    `description` TEXT COMMENT '任务描述',
    `assigner_id` INT NOT NULL COMMENT '分配人 ID',
    `assignee_id` INT NOT NULL COMMENT '执行人 ID',
    `priority` VARCHAR(50) DEFAULT 'medium' COMMENT '优先级：low-低，medium-中，high-高，urgent-紧急',
    `status` VARCHAR(50) DEFAULT 'pending' COMMENT '状态：pending-待处理，in_progress-进行中，completed-已完成，cancelled-已取消',
    `deadline` DATETIME COMMENT '截止时间',
    `progress` INT DEFAULT 0 COMMENT '进度（0-100）',
    `completed_at` TIMESTAMP NULL COMMENT '完成时间',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
    INDEX `idx_merchant_id` (`merchant_id`),
    INDEX `idx_assigner_id` (`assigner_id`),
    INDEX `idx_assignee_id` (`assignee_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_deadline` (`deadline`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务表';

-- ============================================================
-- 8. 创建 oa_task_log (任务日志表)
-- ============================================================
DROP TABLE IF EXISTS `oa_task_log`;
CREATE TABLE `oa_task_log` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
    `task_id` INT NOT NULL COMMENT '任务 ID',
    `operator_id` INT NOT NULL COMMENT '操作人 ID',
    `action` VARCHAR(50) NOT NULL COMMENT '操作：create-创建，assign-分配，update_progress-更新进度，complete-完成，cancel-取消',
    `old_value` VARCHAR(500) COMMENT '旧值',
    `new_value` VARCHAR(500) COMMENT '新值',
    `progress` INT COMMENT '当前进度',
    `comment` VARCHAR(500) COMMENT '备注',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (`task_id`) REFERENCES `oa_task`(`id`) ON DELETE CASCADE,
    INDEX `idx_task_id` (`task_id`),
    INDEX `idx_operator_id` (`operator_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='任务日志表';

-- ============================================================
-- 9. 创建 oa_material (资料表)
-- ============================================================
DROP TABLE IF EXISTS `oa_material`;
CREATE TABLE `oa_material` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
    `merchant_id` INT NOT NULL COMMENT '商家 ID',
    `title` VARCHAR(200) NOT NULL COMMENT '资料标题',
    `file_path` VARCHAR(500) NOT NULL COMMENT '文件路径',
    `file_name` VARCHAR(200) NOT NULL COMMENT '文件名',
    `file_size` BIGINT COMMENT '文件大小（字节）',
    `category` VARCHAR(100) COMMENT '分类：shop-店铺资料，training-培训资料，business-业务资料',
    `uploader_id` INT NOT NULL COMMENT '上传人 ID',
    `permission` VARCHAR(50) DEFAULT 'public' COMMENT '权限：public-公开，private-私密，specified-指定人员',
    `allowed_user_ids` TEXT COMMENT '允许访问的用户 ID 列表（JSON 数组，permission=specified 时使用）',
    `download_count` INT DEFAULT 0 COMMENT '下载次数',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
    INDEX `idx_merchant_id` (`merchant_id`),
    INDEX `idx_uploader_id` (`uploader_id`),
    INDEX `idx_category` (`category`),
    INDEX `idx_permission` (`permission`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='资料表';

-- ============================================================
-- 10. 创建 oa_reminder (提醒表)
-- ============================================================
DROP TABLE IF EXISTS `oa_reminder`;
CREATE TABLE `oa_reminder` (
    `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
    `merchant_id` INT NOT NULL COMMENT '商家 ID',
    `user_id` INT NOT NULL COMMENT '用户 ID',
    `type` VARCHAR(50) NOT NULL COMMENT '类型：approval-审批，meeting-会议，task-任务，document-公文',
    `target_id` INT COMMENT '目标 ID（审批 ID/会议 ID/任务 ID/公文 ID）',
    `title` VARCHAR(200) NOT NULL COMMENT '提醒标题',
    `content` TEXT COMMENT '提醒内容',
    `is_read` TINYINT(1) DEFAULT 0 COMMENT '是否已读：0-未读，1-已读',
    `read_at` TIMESTAMP NULL COMMENT '阅读时间',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (`merchant_id`) REFERENCES `merchant`(`id`) ON DELETE CASCADE,
    INDEX `idx_merchant_id` (`merchant_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_type` (`type`),
    INDEX `idx_is_read` (`is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='提醒表';

-- 恢复外键检查
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 数据验证查询（可选）
-- ============================================================
-- 查看所有创建的表
-- SHOW TABLES LIKE 'oa_%';

-- 查看表结构
-- DESCRIBE oa_approval;
-- DESCRIBE oa_approval_node;
-- DESCRIBE oa_approval_record;
-- DESCRIBE oa_document;
-- DESCRIBE oa_document_read;
-- DESCRIBE oa_meeting;
-- DESCRIBE oa_task;
-- DESCRIBE oa_task_log;
-- DESCRIBE oa_material;
-- DESCRIBE oa_reminder;
