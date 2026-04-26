-- ============================================================
-- 宠物服务平台 - OA 系统数据库迁移脚本
-- 版本：V8__create_oa_system
-- 创建时间：2026-04-26
-- 数据库：MySQL 8.x
-- 说明：创建平台端 OA 系统的所有数据库表（14 个表）
-- 包含：审批流程、公文管理、会议管理、任务管理、资料管理模块
-- ============================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. oa_approval_process - 审批流程定义表（平台级）
-- 说明：定义平台内部的审批流程模板
-- ============================================================
DROP TABLE IF EXISTS `oa_approval_process`;
CREATE TABLE `oa_approval_process` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '审批流程 ID',
  `process_name` VARCHAR(100) NOT NULL COMMENT '流程名称（如：请假审批、报销审批、采购审批）',
  `process_code` VARCHAR(50) NOT NULL COMMENT '流程编码（唯一标识，如：LEAVE_APPROVAL）',
  `process_type` VARCHAR(50) NOT NULL COMMENT '流程类型（leave-请假，expense-报销，purchase-采购，overtime-加班，travel-出差，other-其他）',
  `description` VARCHAR(500) COMMENT '流程描述',
  `icon` VARCHAR(255) COMMENT '流程图标 URL',
  `status` ENUM('enabled', 'disabled') DEFAULT 'enabled' COMMENT '状态（enabled-启用，disabled-禁用）',
  `approval_mode` ENUM('serial', 'parallel', 'hybrid') DEFAULT 'serial' COMMENT '审批方式（serial-串行，parallel-并行，hybrid-混合）',
  `timeout_hours` INT DEFAULT 72 COMMENT '审批超时时间（小时），超过自动通过/驳回',
  `timeout_action` ENUM('auto_pass', 'auto_reject', 'remind') DEFAULT 'remind' COMMENT '超时处理动作',
  `allow_revoke` TINYINT(1) DEFAULT 1 COMMENT '是否允许撤回（1-允许，0-不允许）',
  `allow_delegate` TINYINT(1) DEFAULT 1 COMMENT '是否允许委托审批（1-允许，0-不允许）',
  `visible_scope` ENUM('all', 'specified_departments') DEFAULT 'all' COMMENT '可见范围（all-全部，specified_departments-指定部门）',
  `create_admin_id` INT NOT NULL COMMENT '创建人 ID',
  `create_admin_name` VARCHAR(50) COMMENT '创建人姓名',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_process_code` (`process_code`),
  KEY `idx_process_type` (`process_type`),
  KEY `idx_status` (`status`),
  KEY `idx_create_admin` (`create_admin_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审批流程定义表';

-- ============================================================
-- 2. oa_approval_node - 审批节点表
-- 说明：定义审批流程中的各个节点和审批人
-- ============================================================
DROP TABLE IF EXISTS `oa_approval_node`;
CREATE TABLE `oa_approval_node` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '审批节点 ID',
  `process_id` INT NOT NULL COMMENT '所属审批流程 ID',
  `node_name` VARCHAR(100) NOT NULL COMMENT '节点名称（如：部门经理审批、财务审批、总经理审批）',
  `node_type` ENUM('approver', 'cc', 'start') DEFAULT 'approver' COMMENT '节点类型（approver-审批人，cc-抄送人，start-发起人）',
  `node_order` INT NOT NULL DEFAULT 1 COMMENT '节点顺序（从 1 开始，数字越小越靠前）',
  `approval_level` INT DEFAULT 1 COMMENT '审批级别（1-一级审批，2-二级审批，以此类推）',
  `approver_type` ENUM('specified_person', 'specified_role', 'department_head', 'admin') DEFAULT 'specified_person' COMMENT '审批人类型',
  `approver_ids` TEXT COMMENT '审批人 ID 集合（JSON 数组，如：[1,2,3]）',
  `role_ids` TEXT COMMENT '角色 ID 集合（JSON 数组，当 approver_type=specified_role 时使用）',
  `department_ids` TEXT COMMENT '部门 ID 集合（JSON 数组）',
  `need_all_agree` TINYINT(1) DEFAULT 1 COMMENT '多人审批时是否需要全部同意（1-需要，0-一人同意即可）',
  `auto_pass_condition` VARCHAR(50) DEFAULT 'all_agree' COMMENT '自动通过条件（all_agree-全部同意，one_agree-一人同意，majority-多数人同意）',
  `timeout_hours` INT COMMENT '节点超时时间（小时），覆盖流程级设置',
  `reminder_hours` INT DEFAULT 24 COMMENT '提醒间隔时间（小时）',
  `conditions` TEXT COMMENT '节点触发条件（JSON 格式，用于条件分支）',
  `status` ENUM('enabled', 'disabled') DEFAULT 'enabled' COMMENT '状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  KEY `idx_process_id` (`process_id`),
  KEY `idx_node_order` (`node_order`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_oa_node_process` FOREIGN KEY (`process_id`) REFERENCES `oa_approval_process` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审批节点表';

-- ============================================================
-- 3. oa_approval_instance - 审批实例表
-- 说明：记录每次审批申请的实例信息
-- ============================================================
DROP TABLE IF EXISTS `oa_approval_instance`;
CREATE TABLE `oa_approval_instance` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '审批实例 ID',
  `instance_no` VARCHAR(50) NOT NULL COMMENT '实例编号（格式：AP202604260001）',
  `process_id` INT NOT NULL COMMENT '审批流程 ID',
  `process_name` VARCHAR(100) COMMENT '流程名称（冗余字段，方便查询）',
  `process_code` VARCHAR(50) COMMENT '流程编码（冗余字段）',
  `title` VARCHAR(200) NOT NULL COMMENT '审批标题',
  `content` TEXT COMMENT '审批内容详情',
  `applicant_id` INT NOT NULL COMMENT '申请人 ID（admin_id）',
  `applicant_name` VARCHAR(50) NOT NULL COMMENT '申请人姓名',
  `applicant_department` VARCHAR(100) COMMENT '申请人部门',
  `applicant_position` VARCHAR(100) COMMENT '申请人职位',
  `current_node_id` INT COMMENT '当前审批节点 ID',
  `current_node_name` VARCHAR(100) COMMENT '当前审批节点名称',
  `current_approver_ids` TEXT COMMENT '当前审批人 ID 集合（JSON 数组）',
  `status` ENUM('pending', 'approving', 'approved', 'rejected', 'revoked', 'cancelled') DEFAULT 'pending' COMMENT '审批状态',
  `priority` ENUM('low', 'normal', 'urgent', 'very_urgent') DEFAULT 'normal' COMMENT '优先级',
  `attachments` TEXT COMMENT '附件列表（JSON 数组，存储文件 URL）',
  `form_data` TEXT COMMENT '表单数据（JSON 格式，存储动态表单字段）',
  `expected_amount` DECIMAL(10,2) DEFAULT 0 COMMENT '预期金额（用于报销、采购等涉及金额的审批）',
  `actual_amount` DECIMAL(10,2) DEFAULT 0 COMMENT '实际金额',
  `start_time` DATETIME COMMENT '审批开始时间',
  `end_time` DATETIME COMMENT '审批结束时间',
  `timeout_at` DATETIME COMMENT '预计超时时间',
  `is_timeout` TINYINT(1) DEFAULT 0 COMMENT '是否已超时',
  `ip_address` VARCHAR(50) COMMENT '提交 IP 地址',
  `remark` VARCHAR(500) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_instance_no` (`instance_no`),
  KEY `idx_process_id` (`process_id`),
  KEY `idx_applicant_id` (`applicant_id`),
  KEY `idx_status` (`status`),
  KEY `idx_priority` (`priority`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_oa_instance_process` FOREIGN KEY (`process_id`) REFERENCES `oa_approval_process` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审批实例表';

-- ============================================================
-- 4. oa_approval_record - 审批记录表
-- 说明：记录审批过程中的每一条审批记录
-- ============================================================
DROP TABLE IF EXISTS `oa_approval_record`;
CREATE TABLE `oa_approval_record` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '审批记录 ID',
  `instance_id` INT NOT NULL COMMENT '审批实例 ID',
  `node_id` INT NOT NULL COMMENT '审批节点 ID',
  `node_name` VARCHAR(100) COMMENT '节点名称',
  `node_order` INT COMMENT '节点顺序',
  `approver_id` INT NOT NULL COMMENT '审批人 ID（admin_id）',
  `approver_name` VARCHAR(50) NOT NULL COMMENT '审批人姓名',
  `action` ENUM('approve', 'reject', 'delegate', 'transfer', 'cc', 'revoke') NOT NULL COMMENT '审批动作',
  `opinion` VARCHAR(1000) COMMENT '审批意见',
  `reject_reason` VARCHAR(500) COMMENT '驳回原因',
  `delegate_to` INT COMMENT '委托给谁（当 action=delegate 时）',
  `transfer_to` INT COMMENT '转交给谁（当 action=transfer 时）',
  `attachments` TEXT COMMENT '审批附件（JSON 数组）',
  `ip_address` VARCHAR(50) COMMENT '操作 IP 地址',
  `approval_time` DATETIME NOT NULL COMMENT '审批时间',
  `is_timeout` TINYINT(1) DEFAULT 0 COMMENT '是否超时审批',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序（用于同节点多人审批）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  KEY `idx_instance_id` (`instance_id`),
  KEY `idx_node_id` (`node_id`),
  KEY `idx_approver_id` (`approver_id`),
  KEY `idx_action` (`action`),
  KEY `idx_approval_time` (`approval_time`),
  CONSTRAINT `fk_oa_record_instance` FOREIGN KEY (`instance_id`) REFERENCES `oa_approval_instance` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='审批记录表';

-- ============================================================
-- 5. oa_document - 公文表（平台级）
-- 说明：管理平台内部的公文、通知、公告等文档
-- ============================================================
DROP TABLE IF EXISTS `oa_document`;
CREATE TABLE `oa_document` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '公文 ID',
  `doc_number` VARCHAR(50) NOT NULL COMMENT '公文编号（如：[2026] 第 001 号）',
  `doc_type` VARCHAR(50) NOT NULL COMMENT '公文类型（notice-通知，announcement-公告，decision-决定，report-报告，memo-备忘录，letter-函，meeting_note-会议纪要）',
  `title` VARCHAR(200) NOT NULL COMMENT '公文标题',
  `subject` VARCHAR(500) COMMENT '公文主题/摘要',
  `content` LONGTEXT NOT NULL COMMENT '公文内容（支持 HTML 格式）',
  `keyword` VARCHAR(200) COMMENT '关键字（多个用逗号分隔）',
  `security_level` ENUM('public', 'internal', 'confidential', 'top_secret') DEFAULT 'internal' COMMENT '密级（public-公开，internal-内部，confidential-机密，top_secret-绝密）',
  `urgency_level` ENUM('normal', 'urgent', 'very_urgent') DEFAULT 'normal' COMMENT '紧急程度',
  `sender_department` VARCHAR(100) COMMENT '发文部门',
  `sender_id` INT NOT NULL COMMENT '发文人 ID',
  `sender_name` VARCHAR(50) NOT NULL COMMENT '发文人姓名',
  `recipient_scope` ENUM('all', 'specified_departments', 'specified_persons') DEFAULT 'all' COMMENT '接收范围',
  `recipient_department_ids` TEXT COMMENT '接收部门 ID 集合（JSON 数组）',
  `recipient_person_ids` TEXT COMMENT '接收人 ID 集合（JSON 数组）',
  `cc_department_ids` TEXT COMMENT '抄送部门 ID 集合（JSON 数组）',
  `cc_person_ids` TEXT COMMENT '抄送人 ID 集合（JSON 数组）',
  `status` ENUM('draft', 'pending_approval', 'approved', 'published', 'withdrawn') DEFAULT 'draft' COMMENT '公文状态',
  `publish_time` DATETIME COMMENT '发布时间',
  `effective_date` DATE COMMENT '生效日期',
  `expiry_date` DATE COMMENT '失效日期',
  `attachments` TEXT COMMENT '附件列表（JSON 数组）',
  `template_id` INT COMMENT '使用的公文模板 ID',
  `view_count` INT DEFAULT 0 COMMENT '阅读次数',
  `read_required` TINYINT(1) DEFAULT 1 COMMENT '是否需要阅读确认（1-需要，0-不需要）',
  `read_rate` DECIMAL(5,2) DEFAULT 0 COMMENT '阅读率（百分比）',
  `allow_comment` TINYINT(1) DEFAULT 0 COMMENT '是否允许评论（1-允许，0-不允许）',
  `allow_download` TINYINT(1) DEFAULT 1 COMMENT '是否允许下载（1-允许，0-不允许）',
  `allow_print` TINYINT(1) DEFAULT 1 COMMENT '是否允许打印（1-允许，0-不允许）',
  `watermark` TINYINT(1) DEFAULT 1 COMMENT '是否添加水印（1-是，0-否）',
  `ip_address` VARCHAR(50) COMMENT '创建 IP 地址',
  `remark` VARCHAR(500) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_doc_number` (`doc_number`),
  KEY `idx_doc_type` (`doc_type`),
  KEY `idx_security_level` (`security_level`),
  KEY `idx_status` (`status`),
  KEY `idx_sender_id` (`sender_id`),
  KEY `idx_publish_time` (`publish_time`),
  KEY `idx_effective_date` (`effective_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='公文表';

-- ============================================================
-- 6. oa_document_read - 公文阅读记录表
-- 说明：记录公文的阅读情况
-- ============================================================
DROP TABLE IF EXISTS `oa_document_read`;
CREATE TABLE `oa_document_read` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '阅读记录 ID',
  `document_id` INT NOT NULL COMMENT '公文 ID',
  `reader_id` INT NOT NULL COMMENT '阅读人 ID（admin_id）',
  `reader_name` VARCHAR(50) NOT NULL COMMENT '阅读人姓名',
  `reader_department` VARCHAR(100) COMMENT '阅读人部门',
  `read_status` ENUM('unread', 'read', 'confirmed') DEFAULT 'unread' COMMENT '阅读状态（unread-未读，read-已读，confirmed-已确认）',
  `read_time` DATETIME COMMENT '阅读时间',
  `confirm_time` DATETIME COMMENT '确认时间',
  `read_duration` INT COMMENT '阅读时长（秒）',
  `ip_address` VARCHAR(50) COMMENT '阅读 IP 地址',
  `device_info` VARCHAR(200) COMMENT '设备信息',
  `comment` VARCHAR(500) COMMENT '评论/反馈',
  `is_deleted` TINYINT(1) DEFAULT 0 COMMENT '是否已删除（软删除）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_doc_reader` (`document_id`, `reader_id`),
  KEY `idx_document_id` (`document_id`),
  KEY `idx_reader_id` (`reader_id`),
  KEY `idx_read_status` (`read_status`),
  KEY `idx_read_time` (`read_time`),
  CONSTRAINT `fk_oa_doc_read_document` FOREIGN KEY (`document_id`) REFERENCES `oa_document` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='公文阅读记录表';

-- ============================================================
-- 7. oa_meeting - 会议表（平台级）
-- 说明：管理平台内部的会议安排
-- ============================================================
DROP TABLE IF EXISTS `oa_meeting`;
CREATE TABLE `oa_meeting` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '会议 ID',
  `meeting_no` VARCHAR(50) NOT NULL COMMENT '会议编号（格式：MT20260426001）',
  `meeting_title` VARCHAR(200) NOT NULL COMMENT '会议标题',
  `meeting_type` VARCHAR(50) NOT NULL COMMENT '会议类型（regular-例会，temporary-临时会议，training-培训，seminar-研讨会，video-视频会议，other-其他）',
  `meeting_theme` VARCHAR(500) COMMENT '会议主题',
  `content` TEXT COMMENT '会议内容详情',
  `organizer_id` INT NOT NULL COMMENT '组织者 ID',
  `organizer_name` VARCHAR(50) NOT NULL COMMENT '组织者姓名',
  `organizer_department` VARCHAR(100) COMMENT '组织者部门',
  `meeting_room_id` INT COMMENT '会议室 ID',
  `meeting_room_name` VARCHAR(100) COMMENT '会议室名称（冗余字段）',
  `start_time` DATETIME NOT NULL COMMENT '会议开始时间',
  `end_time` DATETIME NOT NULL COMMENT '会议结束时间',
  `timezone` VARCHAR(50) DEFAULT 'Asia/Shanghai' COMMENT '时区',
  `is_recurring` TINYINT(1) DEFAULT 0 COMMENT '是否周期性会议（1-是，0-否）',
  `recurring_rule` VARCHAR(100) COMMENT '周期规则（daily-每天，weekly-每周，monthly-每月）',
  `recurring_end_date` DATE COMMENT '周期结束日期',
  `max_participants` INT COMMENT '最大参会人数',
  `participant_ids` TEXT COMMENT '参会人员 ID 集合（JSON 数组）',
  `participant_departments` TEXT COMMENT '参会部门 ID 集合（JSON 数组）',
  `required_attendees` TEXT COMMENT '必须参会人员 ID 集合（JSON 数组）',
  `optional_attendees` TEXT COMMENT '可选参会人员 ID 集合（JSON 数组）',
  `cc_ids` TEXT COMMENT '抄送人 ID 集合（JSON 数组）',
  `meeting_mode` ENUM('offline', 'online', 'hybrid') DEFAULT 'offline' COMMENT '会议形式（offline-线下，online-线上，hybrid-混合）',
  `meeting_link` VARCHAR(500) COMMENT '线上会议链接',
  `meeting_password` VARCHAR(50) COMMENT '会议密码',
  `agenda` TEXT COMMENT '会议议程（JSON 数组）',
  `materials` TEXT COMMENT '会议资料（JSON 数组，文件 URL）',
  `equipment_requirements` VARCHAR(500) COMMENT '设备需求（投影仪、音响、视频会议系统等）',
  `catering_requirements` VARCHAR(500) COMMENT '餐饮需求',
  `budget` DECIMAL(10,2) DEFAULT 0 COMMENT '会议预算',
  `actual_cost` DECIMAL(10,2) DEFAULT 0 COMMENT '实际花费',
  `status` ENUM('draft', 'scheduled', 'ongoing', 'completed', 'cancelled', 'postponed') DEFAULT 'draft' COMMENT '会议状态',
  `reminder_time` INT DEFAULT 30 COMMENT '提前提醒时间（分钟）',
  `allow_invite_outside` TINYINT(1) DEFAULT 0 COMMENT '是否允许邀请外部人员（1-允许，0-不允许）',
  `need_signin` TINYINT(1) DEFAULT 1 COMMENT '是否需要签到（1-需要，0-不需要）',
  `signin_method` ENUM('qr_code', 'face', 'manual') DEFAULT 'manual' COMMENT '签到方式',
  `meeting_minutes` TEXT COMMENT '会议纪要',
  `meeting_summary` VARCHAR(1000) COMMENT '会议总结',
  `follow_up_tasks` TEXT COMMENT '后续任务（JSON 数组）',
  `recording_url` VARCHAR(500) COMMENT '会议录像 URL',
  `creator_id` INT NOT NULL COMMENT '创建人 ID',
  `ip_address` VARCHAR(50) COMMENT '创建 IP 地址',
  `remark` VARCHAR(500) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_meeting_no` (`meeting_no`),
  KEY `idx_meeting_type` (`meeting_type`),
  KEY `idx_meeting_room_id` (`meeting_room_id`),
  KEY `idx_start_time` (`start_time`),
  KEY `idx_end_time` (`end_time`),
  KEY `idx_organizer_id` (`organizer_id`),
  KEY `idx_status` (`status`),
  KEY `idx_is_recurring` (`is_recurring`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会议表';

-- ============================================================
-- 8. oa_meeting_room - 会议室表
-- 说明：管理平台内部的会议室资源
-- ============================================================
DROP TABLE IF EXISTS `oa_meeting_room`;
CREATE TABLE `oa_meeting_room` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '会议室 ID',
  `room_name` VARCHAR(100) NOT NULL COMMENT '会议室名称',
  `room_code` VARCHAR(50) NOT NULL COMMENT '会议室编码（唯一标识）',
  `room_type` VARCHAR(50) DEFAULT 'meeting' COMMENT '会议室类型（meeting-会议室，training-培训室，video-视频会议室，board-董事会会议室，multi-function-多功能厅）',
  `floor` VARCHAR(50) COMMENT '所在楼层',
  `building` VARCHAR(100) COMMENT '所在楼宇',
  `capacity` INT DEFAULT 10 COMMENT '容纳人数',
  `area` DECIMAL(8,2) COMMENT '面积（平方米）',
  `description` VARCHAR(500) COMMENT '会议室描述',
  `facilities` TEXT COMMENT '设施设备（JSON 数组，如：["投影仪", "音响", "白板", "视频会议系统"]）',
  `support_video` TINYINT(1) DEFAULT 0 COMMENT '是否支持视频会议（1-支持，0-不支持）',
  `support_recording` TINYINT(1) DEFAULT 0 COMMENT '是否支持录像（1-支持，0-不支持）',
  `support_catering` TINYINT(1) DEFAULT 0 COMMENT '是否提供餐饮（1-提供，0-不提供）',
  `photo` VARCHAR(255) COMMENT '会议室照片 URL',
  `status` ENUM('available', 'occupied', 'maintenance', 'disabled') DEFAULT 'available' COMMENT '状态（available-可用，occupied-使用中，maintenance-维护中，disabled-禁用）',
  `bookable` TINYINT(1) DEFAULT 1 COMMENT '是否可预订（1-可预订，0-不可预订）',
  `min_book_duration` INT DEFAULT 30 COMMENT '最小时长（分钟）',
  `max_book_duration` INT DEFAULT 480 COMMENT '最大时长（分钟）',
  `advance_book_days` INT DEFAULT 30 COMMENT '可提前预订天数',
  `bookable_hours` VARCHAR(200) COMMENT '可预订时间段（JSON 格式，如：{"monday":{"start":"09:00","end":"18:00"}}）',
  `responsible_person` VARCHAR(50) COMMENT '负责人',
  `contact_phone` VARCHAR(20) COMMENT '联系电话',
  `usage_count` INT DEFAULT 0 COMMENT '使用次数统计',
  `avg_rating` DECIMAL(3,2) DEFAULT 0 COMMENT '平均评分',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `ip_address` VARCHAR(50) COMMENT '创建 IP 地址',
  `remark` VARCHAR(500) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_room_code` (`room_code`),
  KEY `idx_room_type` (`room_type`),
  KEY `idx_status` (`status`),
  KEY `idx_bookable` (`bookable`),
  KEY `idx_sort_order` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会议室表';

-- ============================================================
-- 9. oa_task - 任务表（平台级）
-- 说明：管理平台内部的工作任务
-- ============================================================
DROP TABLE IF EXISTS `oa_task`;
CREATE TABLE `oa_task` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '任务 ID',
  `task_no` VARCHAR(50) NOT NULL COMMENT '任务编号（格式：TK20260426001）',
  `task_name` VARCHAR(200) NOT NULL COMMENT '任务名称',
  `task_type` VARCHAR(50) DEFAULT 'general' COMMENT '任务类型（general-一般任务，urgent-紧急任务，project-项目任务，meeting-会议任务，approval-审批任务，other-其他）',
  `task_priority` ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal' COMMENT '任务优先级',
  `task_description` TEXT COMMENT '任务描述',
  `parent_task_id` INT COMMENT '父任务 ID（用于任务分解）',
  `project_id` INT COMMENT '关联项目 ID',
  `source_type` VARCHAR(50) DEFAULT 'manual' COMMENT '任务来源（manual-手动创建，meeting-会议生成，approval-审批生成，system-系统生成）',
  `source_id` INT COMMENT '来源 ID（如会议 ID、审批 ID 等）',
  `creator_id` INT NOT NULL COMMENT '创建人 ID',
  `creator_name` VARCHAR(50) NOT NULL COMMENT '创建人姓名',
  `owner_id` INT NOT NULL COMMENT '任务负责人 ID',
  `owner_name` VARCHAR(50) NOT NULL COMMENT '任务负责人姓名',
  `owner_department` VARCHAR(100) COMMENT '任务负责人部门',
  `participant_ids` TEXT COMMENT '参与人 ID 集合（JSON 数组）',
  `cc_ids` TEXT COMMENT '抄送人 ID 集合（JSON 数组）',
  `supervisor_id` INT COMMENT '任务监督人 ID',
  `supervisor_name` VARCHAR(50) COMMENT '任务监督人姓名',
  `start_date` DATE COMMENT '计划开始日期',
  `end_date` DATE COMMENT '计划结束日期',
  `actual_start_date` DATE COMMENT '实际开始日期',
  `actual_end_date` DATE COMMENT '实际结束日期',
  `estimated_hours` DECIMAL(8,2) COMMENT '预估工时',
  `actual_hours` DECIMAL(8,2) COMMENT '实际工时',
  `progress` INT DEFAULT 0 COMMENT '进度百分比（0-100）',
  `status` ENUM('not_started', 'in_progress', 'paused', 'completed', 'cancelled', 'overdue') DEFAULT 'not_started' COMMENT '任务状态',
  `completion_criteria` VARCHAR(500) COMMENT '完成标准',
  `deliverables` TEXT COMMENT '交付物（JSON 数组）',
  `attachments` TEXT COMMENT '附件列表（JSON 数组）',
  `tags` VARCHAR(200) COMMENT '标签（多个用逗号分隔）',
  `reminder_settings` TEXT COMMENT '提醒设置（JSON 格式）',
  `is_recurring` TINYINT(1) DEFAULT 0 COMMENT '是否周期性任务',
  `recurring_rule` VARCHAR(100) COMMENT '周期规则',
  `parent_task_name` VARCHAR(200) COMMENT '父任务名称（冗余字段）',
  `dependency_task_ids` TEXT COMMENT '前置任务 ID 集合（JSON 数组）',
  `blocked_reason` VARCHAR(500) COMMENT '阻塞原因',
  `overdue_days` INT DEFAULT 0 COMMENT '逾期天数',
  `completion_rate` DECIMAL(5,2) DEFAULT 0 COMMENT '完成率',
  `quality_score` INT COMMENT '质量评分（1-5 分）',
  `creator_comments` VARCHAR(1000) COMMENT '创建人备注',
  `owner_comments` VARCHAR(1000) COMMENT '负责人备注',
  `supervisor_comments` VARCHAR(1000) COMMENT '监督人备注',
  `ip_address` VARCHAR(50) COMMENT '创建 IP 地址',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_task_no` (`task_no`),
  KEY `idx_task_type` (`task_type`),
  KEY `idx_task_priority` (`task_priority`),
  KEY `idx_parent_task_id` (`parent_task_id`),
  KEY `idx_owner_id` (`owner_id`),
  KEY `idx_creator_id` (`creator_id`),
  KEY `idx_status` (`status`),
  KEY `idx_start_date` (`start_date`),
  KEY `idx_end_date` (`end_date`),
  KEY `idx_progress` (`progress`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务表';

-- ============================================================
-- 10. oa_task_log - 任务日志表
-- 说明：记录任务的操作日志和进度更新
-- ============================================================
DROP TABLE IF EXISTS `oa_task_log`;
CREATE TABLE `oa_task_log` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '任务日志 ID',
  `task_id` INT NOT NULL COMMENT '任务 ID',
  `log_type` VARCHAR(50) NOT NULL COMMENT '日志类型（create-创建，assign-分配，progress-进度更新，status-状态变更，comment-评论，attachment-附件，complete-完成，cancel-取消，other-其他）',
  `operator_id` INT NOT NULL COMMENT '操作人 ID',
  `operator_name` VARCHAR(50) NOT NULL COMMENT '操作人姓名',
  `operator_department` VARCHAR(100) COMMENT '操作人部门',
  `old_value` TEXT COMMENT '旧值（JSON 格式，记录变更前的值）',
  `new_value` TEXT COMMENT '新值（JSON 格式，记录变更后的值）',
  `content` TEXT COMMENT '日志内容',
  `comment` VARCHAR(1000) COMMENT '评论/备注',
  `attachments` TEXT COMMENT '附件（JSON 数组）',
  `time_spent` DECIMAL(8,2) COMMENT '花费时间（小时）',
  `progress_before` INT COMMENT '变更前进度',
  `progress_after` INT COMMENT '变更后进度',
  `ip_address` VARCHAR(50) COMMENT '操作 IP 地址',
  `device_info` VARCHAR(200) COMMENT '设备信息',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  KEY `idx_task_id` (`task_id`),
  KEY `idx_log_type` (`log_type`),
  KEY `idx_operator_id` (`operator_id`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_oa_task_log_task` FOREIGN KEY (`task_id`) REFERENCES `oa_task` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务日志表';

-- ============================================================
-- 11. oa_material - 资料表（平台级）
-- 说明：管理平台内部的文档资料、学习材料等
-- ============================================================
DROP TABLE IF EXISTS `oa_material`;
CREATE TABLE `oa_material` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '资料 ID',
  `material_no` VARCHAR(50) NOT NULL COMMENT '资料编号（格式：ML20260426001）',
  `title` VARCHAR(200) NOT NULL COMMENT '资料标题',
  `category_id` INT NOT NULL COMMENT '资料分类 ID',
  `category_name` VARCHAR(100) COMMENT '分类名称（冗余字段）',
  `material_type` VARCHAR(50) NOT NULL COMMENT '资料类型（document-文档，video-视频，audio-音频，image-图片，archive-压缩包，other-其他）',
  `file_type` VARCHAR(50) COMMENT '文件类型（pdf, doc, docx, xls, xlsx, ppt, pptx, mp4, mp3, jpg, png, zip, rar 等）',
  `file_size` BIGINT DEFAULT 0 COMMENT '文件大小（字节）',
  `file_url` VARCHAR(500) NOT NULL COMMENT '文件存储 URL',
  `cover_image` VARCHAR(500) COMMENT '封面图片 URL',
  `description` TEXT COMMENT '资料描述/摘要',
  `keyword` VARCHAR(200) COMMENT '关键字（多个用逗号分隔）',
  `author` VARCHAR(100) COMMENT '作者/上传者',
  `uploader_id` INT NOT NULL COMMENT '上传者 ID',
  `uploader_name` VARCHAR(50) NOT NULL COMMENT '上传者姓名',
  `uploader_department` VARCHAR(100) COMMENT '上传者部门',
  `source` VARCHAR(200) COMMENT '来源',
  `version` VARCHAR(50) DEFAULT '1.0' COMMENT '版本号',
  `parent_material_id` INT COMMENT '父资料 ID（用于资料版本管理）',
  `security_level` ENUM('public', 'internal', 'confidential', 'top_secret') DEFAULT 'internal' COMMENT '密级',
  `download_permission` ENUM('all', 'specified_departments', 'specified_persons') DEFAULT 'all' COMMENT '下载权限',
  `allowed_department_ids` TEXT COMMENT '允许下载的部门 ID 集合（JSON 数组）',
  `allowed_person_ids` TEXT COMMENT '允许下载的人员 ID 集合（JSON 数组）',
  `allow_download` TINYINT(1) DEFAULT 1 COMMENT '是否允许下载（1-允许，0-不允许）',
  `allow_print` TINYINT(1) DEFAULT 1 COMMENT '是否允许打印（1-允许，0-不允许）',
  `allow_share` TINYINT(1) DEFAULT 0 COMMENT '是否允许分享（1-允许，0-不允许）',
  `watermark` TINYINT(1) DEFAULT 1 COMMENT '是否添加水印（1-是，0-否）',
  `expiry_date` DATE COMMENT '失效日期',
  `status` ENUM('draft', 'published', 'archived', 'deleted') DEFAULT 'draft' COMMENT '资料状态',
  `publish_time` DATETIME COMMENT '发布时间',
  `download_count` INT DEFAULT 0 COMMENT '下载次数',
  `view_count` INT DEFAULT 0 COMMENT '浏览次数',
  `collect_count` INT DEFAULT 0 COMMENT '收藏次数',
  `avg_rating` DECIMAL(3,2) DEFAULT 0 COMMENT '平均评分',
  `is_featured` TINYINT(1) DEFAULT 0 COMMENT '是否推荐（1-是，0-否）',
  `is_top` TINYINT(1) DEFAULT 0 COMMENT '是否置顶（1-是，0-否）',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `tags` VARCHAR(200) COMMENT '标签（多个用逗号分隔）',
  `ip_address` VARCHAR(50) COMMENT '上传 IP 地址',
  `remark` VARCHAR(500) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_material_no` (`material_no`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_material_type` (`material_type`),
  KEY `idx_file_type` (`file_type`),
  KEY `idx_uploader_id` (`uploader_id`),
  KEY `idx_security_level` (`security_level`),
  KEY `idx_status` (`status`),
  KEY `idx_publish_time` (`publish_time`),
  KEY `idx_download_count` (`download_count`),
  KEY `idx_view_count` (`view_count`),
  KEY `idx_sort_order` (`sort_order`),
  KEY `idx_is_featured` (`is_featured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资料表';

-- ============================================================
-- 12. oa_material_category - 资料分类表
-- 说明：管理资料的分类结构
-- ============================================================
DROP TABLE IF EXISTS `oa_material_category`;
CREATE TABLE `oa_material_category` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '分类 ID',
  `category_name` VARCHAR(100) NOT NULL COMMENT '分类名称',
  `parent_id` INT DEFAULT 0 COMMENT '父分类 ID（0 表示顶级分类）',
  `category_path` VARCHAR(500) COMMENT '分类路径（如：1/5/12/）',
  `level` INT DEFAULT 1 COMMENT '分类层级（从 1 开始）',
  `category_code` VARCHAR(50) COMMENT '分类编码',
  `icon` VARCHAR(255) COMMENT '分类图标',
  `description` VARCHAR(500) COMMENT '分类描述',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `material_count` INT DEFAULT 0 COMMENT '资料数量统计',
  `status` ENUM('enabled', 'disabled') DEFAULT 'enabled' COMMENT '状态',
  `allow_upload` TINYINT(1) DEFAULT 1 COMMENT '是否允许上传资料（1-允许，0-不允许）',
  `allowed_roles` TEXT COMMENT '允许上传的角色 ID 集合（JSON 数组）',
  `allowed_departments` TEXT COMMENT '允许上传的部门 ID 集合（JSON 数组）',
  `default_security_level` ENUM('public', 'internal', 'confidential', 'top_secret') DEFAULT 'internal' COMMENT '默认密级',
  `creator_id` INT COMMENT '创建人 ID',
  `creator_name` VARCHAR(50) COMMENT '创建人姓名',
  `ip_address` VARCHAR(50) COMMENT '创建 IP 地址',
  `remark` VARCHAR(500) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_category_path` (`category_path`),
  KEY `idx_level` (`level`),
  KEY `idx_category_code` (`category_code`),
  KEY `idx_status` (`status`),
  KEY `idx_sort_order` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资料分类表';

-- ============================================================
-- 13. oa_meeting_attendee - 会议参会人员表
-- 说明：记录会议参会人员的详细信息
-- ============================================================
DROP TABLE IF EXISTS `oa_meeting_attendee`;
CREATE TABLE `oa_meeting_attendee` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '参会 ID',
  `meeting_id` INT NOT NULL COMMENT '会议 ID',
  `attendee_id` INT NOT NULL COMMENT '参会人员 ID',
  `attendee_name` VARCHAR(50) NOT NULL COMMENT '参会人员姓名',
  `attendee_department` VARCHAR(100) COMMENT '参会人员部门',
  `attendee_type` ENUM('required', 'optional', 'cc') DEFAULT 'required' COMMENT '参会类型（required-必须，optional-可选，cc-抄送）',
  `attendee_status` ENUM('pending', 'accepted', 'rejected', 'tentative') DEFAULT 'pending' COMMENT '参会状态',
  `reply_time` DATETIME COMMENT '回复时间',
  `signin_status` ENUM('not_signed', 'signed') DEFAULT 'not_signed' COMMENT '签到状态',
  `signin_time` DATETIME COMMENT '签到时间',
  `signin_ip` VARCHAR(50) COMMENT '签到 IP 地址',
  `feedback` VARCHAR(500) COMMENT '参会反馈',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_meeting_attendee` (`meeting_id`, `attendee_id`),
  KEY `idx_meeting_id` (`meeting_id`),
  KEY `idx_attendee_id` (`attendee_id`),
  KEY `idx_attendee_status` (`attendee_status`),
  KEY `idx_signin_status` (`signin_status`),
  CONSTRAINT `fk_oa_attendee_meeting` FOREIGN KEY (`meeting_id`) REFERENCES `oa_meeting` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会议参会人员表';

-- ============================================================
-- 14. oa_reminder - 提醒表（平台级）
-- 说明：管理平台内部的各类提醒通知
-- ============================================================
DROP TABLE IF EXISTS `oa_reminder`;
CREATE TABLE `oa_reminder` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '提醒 ID',
  `admin_id` INT NOT NULL COMMENT '管理员 ID',
  `type` VARCHAR(50) NOT NULL COMMENT '提醒类型（approval-审批，meeting-会议，task-任务，document-公文，other-其他）',
  `target_id` INT COMMENT '目标 ID（审批 ID/会议 ID/任务 ID/公文 ID）',
  `target_type` VARCHAR(50) COMMENT '目标类型（oa_approval_instance/oa_meeting/oa_task/oa_document）',
  `title` VARCHAR(200) NOT NULL COMMENT '提醒标题',
  `content` TEXT COMMENT '提醒内容',
  `priority` ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal' COMMENT '优先级',
  `is_read` TINYINT(1) DEFAULT 0 COMMENT '是否已读（0-未读，1-已读）',
  `read_time` DATETIME COMMENT '阅读时间',
  `reminder_time` DATETIME COMMENT '提醒时间',
  `expire_time` DATETIME COMMENT '过期时间',
  `is_deleted` TINYINT(1) DEFAULT 0 COMMENT '是否已删除（软删除）',
  `link_url` VARCHAR(500) COMMENT '跳转链接',
  `extra_data` TEXT COMMENT '扩展数据（JSON 格式）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  KEY `idx_admin_id` (`admin_id`),
  KEY `idx_type` (`type`),
  KEY `idx_target_id` (`target_id`),
  KEY `idx_is_read` (`is_read`),
  KEY `idx_reminder_time` (`reminder_time`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='提醒表';

-- 恢复外键检查
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 初始化数据
-- ============================================================

-- 初始化会议室数据
INSERT INTO `oa_meeting_room` (`room_name`, `room_code`, `room_type`, `floor`, `building`, `capacity`, `facilities`, `support_video`, `status`, `bookable`, `min_book_duration`, `max_book_duration`, `advance_book_days`, `sort_order`) VALUES
('第一会议室', 'ROOM-001', 'meeting', '1 楼', '总部大楼', 10, '["投影仪", "白板", "音响"]', 0, 'available', 1, 30, 480, 30, 1),
('第二会议室', 'ROOM-002', 'meeting', '1 楼', '总部大楼', 15, '["投影仪", "白板", "视频会议系统"]', 1, 'available', 1, 30, 480, 30, 2),
('培训室', 'ROOM-003', 'training', '2 楼', '总部大楼', 50, '["投影仪", "音响", "麦克风", "录像设备"]', 1, 'available', 1, 60, 480, 30, 3),
('视频会议室', 'ROOM-004', 'video', '3 楼', '总部大楼', 20, '["视频会议系统", "投影仪", "音响", "录像设备"]', 1, 'available', 1, 30, 480, 30, 4),
('董事会会议室', 'ROOM-005', 'board', '4 楼', '总部大楼', 30, '["投影仪", "音响", "视频会议系统", "高档桌椅"]', 1, 'available', 1, 60, 480, 30, 5);

-- 初始化资料分类数据
INSERT INTO `oa_material_category` (`category_name`, `parent_id`, `category_path`, `level`, `category_code`, `description`, `sort_order`, `status`, `default_security_level`) VALUES
('公司制度', 0, '/1/', 1, 'CAT-POLICY', '公司各项规章制度', 1, 'enabled', 'internal'),
('人事制度', 1, '/1/2/', 2, 'CAT-HR', '人事相关制度', 1, 'enabled', 'internal'),
('财务制度', 1, '/1/3/', 2, 'CAT-FINANCE', '财务相关制度', 2, 'enabled', 'internal'),
('行政制度', 1, '/1/4/', 2, 'CAT-ADMIN', '行政相关制度', 3, 'enabled', 'internal'),
('培训资料', 0, '/5/', 1, 'CAT-TRAINING', '员工培训资料', 2, 'enabled', 'internal'),
('入职培训', 5, '/5/6/', 2, 'CAT-ONBOARDING', '新员工入职培训资料', 1, 'enabled', 'internal'),
('技能培训', 5, '/5/7/', 2, 'CAT-SKILL', '专业技能培训资料', 2, 'enabled', 'internal'),
('管理培训', 5, '/5/8/', 2, 'CAT-MANAGEMENT', '管理能力培训资料', 3, 'enabled', 'internal'),
('业务文档', 0, '/9/', 1, 'CAT-BUSINESS', '业务相关文档', 3, 'enabled', 'internal'),
('产品文档', 9, '/9/10/', 2, 'CAT-PRODUCT', '产品相关文档', 1, 'enabled', 'internal'),
('技术文档', 9, '/9/11/', 2, 'CAT-TECH', '技术相关文档', 2, 'enabled', 'internal'),
('市场文档', 9, '/9/12/', 2, 'CAT-MARKETING', '市场相关文档', 3, 'enabled', 'internal');

-- 初始化审批流程数据
INSERT INTO `oa_approval_process` (`process_name`, `process_code`, `process_type`, `description`, `approval_mode`, `timeout_hours`, `timeout_action`, `allow_revoke`, `allow_delegate`, `status`, `create_admin_id`, `create_admin_name`) VALUES
('请假审批', 'LEAVE_APPROVAL', 'leave', '员工请假审批流程', 'serial', 48, 'remind', 1, 1, 'enabled', 1, '系统管理员'),
('报销审批', 'EXPENSE_APPROVAL', 'expense', '费用报销审批流程', 'serial', 72, 'remind', 1, 0, 'enabled', 1, '系统管理员'),
('采购审批', 'PURCHASE_APPROVAL', 'purchase', '采购申请审批流程', 'serial', 72, 'remind', 1, 0, 'enabled', 1, '系统管理员'),
('加班审批', 'OVERTIME_APPROVAL', 'overtime', '员工加班审批流程', 'serial', 24, 'auto_pass', 1, 1, 'enabled', 1, '系统管理员'),
('出差审批', 'TRAVEL_APPROVAL', 'travel', '员工出差审批流程', 'serial', 48, 'remind', 1, 1, 'enabled', 1, '系统管理员'),
('用印审批', 'SEAL_APPROVAL', 'other', '公章使用审批流程', 'serial', 24, 'remind', 0, 0, 'enabled', 1, '系统管理员'),
('合同审批', 'CONTRACT_APPROVAL', 'other', '合同审批流程', 'serial', 120, 'remind', 1, 0, 'enabled', 1, '系统管理员'),
('付款审批', 'PAYMENT_APPROVAL', 'other', '付款申请审批流程', 'serial', 72, 'remind', 0, 0, 'enabled', 1, '系统管理员');

-- ============================================================
-- 视图定义（可选）
-- ============================================================

-- 审批实例统计视图
CREATE OR REPLACE VIEW `v_approval_stats` AS
SELECT 
    process_id,
    process_name,
    COUNT(*) AS total_count,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_count,
    SUM(CASE WHEN status = 'approving' THEN 1 ELSE 0 END) AS approving_count,
    SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved_count,
    SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected_count,
    SUM(CASE WHEN status = 'revoked' THEN 1 ELSE 0 END) AS revoked_count,
    AVG(TIMESTAMPDIFF(HOUR, created_at, end_time)) AS avg_approval_hours
FROM oa_approval_instance
GROUP BY process_id, process_name;

-- 任务统计视图
CREATE OR REPLACE VIEW `v_task_stats` AS
SELECT 
    owner_id,
    owner_name,
    COUNT(*) AS total_tasks,
    SUM(CASE WHEN status = 'not_started' THEN 1 ELSE 0 END) AS not_started_count,
    SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_count,
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_count,
    SUM(CASE WHEN status = 'overdue' THEN 1 ELSE 0 END) AS overdue_count,
    AVG(progress) AS avg_progress
FROM oa_task
GROUP BY owner_id, owner_name;

-- 会议室使用统计视图
CREATE OR REPLACE VIEW `v_meeting_room_stats` AS
SELECT 
    r.id AS room_id,
    r.room_name,
    r.room_code,
    COUNT(m.id) AS total_meetings,
    SUM(CASE WHEN m.status = 'completed' THEN 1 ELSE 0 END) AS completed_meetings,
    SUM(CASE WHEN m.status = 'scheduled' THEN 1 ELSE 0 END) AS scheduled_meetings,
    SUM(TIMESTAMPDIFF(HOUR, m.start_time, m.end_time)) AS total_hours
FROM oa_meeting_room r
LEFT JOIN oa_meeting m ON r.id = m.meeting_room_id AND m.status != 'cancelled'
GROUP BY r.id, r.room_name, r.room_code;

-- ============================================================
-- 结束
-- ============================================================
