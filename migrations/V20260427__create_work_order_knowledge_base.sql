-- ============================================================
-- 平台员工 OA 系统增强 - 工单管理与知识库模块
-- 创建时间：2026-04-27
-- 数据库：MySQL 8.x
-- 说明：包含工单管理、知识库管理相关表结构
-- ============================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. work_order_type - 工单类型表
-- 说明：定义工单的分类类型，如技术支持、服务请求、投诉建议等
-- ============================================================
DROP TABLE IF EXISTS `work_order_type`;
CREATE TABLE `work_order_type` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '工单类型 ID',
  `type_name` VARCHAR(100) NOT NULL COMMENT '类型名称',
  `type_code` VARCHAR(50) NOT NULL COMMENT '类型编码（唯一标识，如：TECH_SUPPORT）',
  `parent_id` INT DEFAULT 0 COMMENT '父类型 ID（0 表示顶级类型）',
  `type_path` VARCHAR(500) COMMENT '类型路径（如：1/5/12/）',
  `level` INT DEFAULT 1 COMMENT '类型层级（从 1 开始）',
  `icon` VARCHAR(255) COMMENT '类型图标 URL',
  `description` VARCHAR(500) COMMENT '类型描述',
  `default_priority` ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal' COMMENT '默认优先级',
  `default_sla_hours` INT DEFAULT 72 COMMENT '默认 SLA 时限（小时）',
  `auto_assign` TINYINT(1) DEFAULT 0 COMMENT '是否自动分配（1-是，0-否）',
  `assign_rule` VARCHAR(100) COMMENT '分配规则（round_robin-轮询，least_load-最小负载，specified-指定人员）',
  `assignee_ids` TEXT COMMENT '指定处理人 ID 集合（JSON 数组）',
  `assignee_role_ids` TEXT COMMENT '指定处理角色 ID 集合（JSON 数组）',
  `need_approval` TINYINT(1) DEFAULT 0 COMMENT '是否需要审批（1-需要，0-不需要）',
  `approval_process_id` INT COMMENT '审批流程 ID',
  `allow_reopen` TINYINT(1) DEFAULT 1 COMMENT '是否允许重开工单（1-允许，0-不允许）',
  `max_reopen_times` INT DEFAULT 3 COMMENT '最大重开次数',
  `template_content` TEXT COMMENT '工单模板内容（JSON 格式）',
  `custom_fields` TEXT COMMENT '自定义字段配置（JSON 格式）',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `status` ENUM('enabled', 'disabled') DEFAULT 'enabled' COMMENT '状态（enabled-启用，disabled-禁用）',
  `creator_id` INT NOT NULL COMMENT '创建人 ID',
  `creator_name` VARCHAR(50) COMMENT '创建人姓名',
  `ip_address` VARCHAR(50) COMMENT '创建 IP 地址',
  `remark` VARCHAR(500) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_type_code` (`type_code`),
  KEY `idx_parent_id` (`parent_id`),
  KEY `idx_type_path` (`type_path`),
  KEY `idx_level` (`level`),
  KEY `idx_status` (`status`),
  KEY `idx_sort_order` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单类型表';

-- ============================================================
-- 2. work_order - 工单表
-- 说明：记录工单的基本信息和处理状态
-- ============================================================
DROP TABLE IF EXISTS `work_order`;
CREATE TABLE `work_order` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '工单 ID',
  `order_no` VARCHAR(50) NOT NULL COMMENT '工单编号（格式：WO202604270001）',
  `type_id` INT NOT NULL COMMENT '工单类型 ID',
  `type_name` VARCHAR(100) COMMENT '工单类型名称（冗余字段）',
  `title` VARCHAR(200) NOT NULL COMMENT '工单标题',
  `description` TEXT COMMENT '工单描述',
  `source` ENUM('web', 'app', 'phone', 'email', 'wechat', 'internal') DEFAULT 'web' COMMENT '工单来源',
  `priority` ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal' COMMENT '优先级',
  `status` ENUM('pending', 'assigned', 'processing', 'pending_approval', 'resolved', 'closed', 'reopened', 'cancelled') DEFAULT 'pending' COMMENT '工单状态',
  `creator_id` INT NOT NULL COMMENT '创建人 ID（提交人）',
  `creator_name` VARCHAR(50) NOT NULL COMMENT '创建人姓名',
  `creator_department` VARCHAR(100) COMMENT '创建人部门',
  `creator_phone` VARCHAR(20) COMMENT '创建人电话',
  `creator_email` VARCHAR(100) COMMENT '创建人邮箱',
  `assignee_id` INT COMMENT '当前处理人 ID',
  `assignee_name` VARCHAR(50) COMMENT '当前处理人姓名',
  `assignee_department` VARCHAR(100) COMMENT '处理人部门',
  `assign_time` DATETIME COMMENT '分配时间',
  `department_id` INT COMMENT '处理部门 ID',
  `department_name` VARCHAR(100) COMMENT '处理部门名称',
  `sla_hours` INT COMMENT 'SLA 时限（小时）',
  `sla_deadline` DATETIME COMMENT 'SLA 截止时间',
  `is_sla_breach` TINYINT(1) DEFAULT 0 COMMENT '是否 SLA 违规（1-是，0-否）',
  `first_response_time` DATETIME COMMENT '首次响应时间',
  `first_response_hours` DECIMAL(8,2) COMMENT '首次响应时长（小时）',
  `resolve_time` DATETIME COMMENT '解决时间',
  `resolve_hours` DECIMAL(8,2) COMMENT '解决时长（小时）',
  `close_time` DATETIME COMMENT '关闭时间',
  `total_hours` DECIMAL(8,2) COMMENT '总处理时长（小时）',
  `reopen_times` INT DEFAULT 0 COMMENT '重开次数',
  `last_reopen_time` DATETIME COMMENT '最后重开时间',
  `reopen_reason` VARCHAR(500) COMMENT '重开原因',
  `satisfaction_rating` INT COMMENT '满意度评分（1-5 分）',
  `satisfaction_comment` VARCHAR(500) COMMENT '满意度评价',
  `satisfaction_time` DATETIME COMMENT '评价时间',
  `attachments` TEXT COMMENT '附件列表（JSON 数组）',
  `form_data` TEXT COMMENT '表单数据（JSON 格式，存储自定义字段）',
  `related_order_id` INT COMMENT '关联工单 ID',
  `related_order_no` VARCHAR(50) COMMENT '关联工单编号',
  `related_type` VARCHAR(50) COMMENT '关联类型（parent-父工单，child-子工单，related-相关工单）',
  `tags` VARCHAR(200) COMMENT '标签（多个用逗号分隔）',
  `ip_address` VARCHAR(50) COMMENT '创建 IP 地址',
  `remark` VARCHAR(500) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_order_no` (`order_no`),
  KEY `idx_type_id` (`type_id`),
  KEY `idx_status` (`status`),
  KEY `idx_priority` (`priority`),
  KEY `idx_creator_id` (`creator_id`),
  KEY `idx_assignee_id` (`assignee_id`),
  KEY `idx_department_id` (`department_id`),
  KEY `idx_sla_deadline` (`sla_deadline`),
  KEY `idx_is_sla_breach` (`is_sla_breach`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_close_time` (`close_time`),
  KEY `idx_satisfaction_rating` (`satisfaction_rating`),
  CONSTRAINT `fk_work_order_type` FOREIGN KEY (`type_id`) REFERENCES `work_order_type` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单表';

-- ============================================================
-- 3. work_order_log - 工单处理记录表
-- 说明：记录工单的处理过程和操作日志
-- ============================================================
DROP TABLE IF EXISTS `work_order_log`;
CREATE TABLE `work_order_log` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '日志 ID',
  `order_id` INT NOT NULL COMMENT '工单 ID',
  `order_no` VARCHAR(50) COMMENT '工单编号（冗余字段）',
  `log_type` VARCHAR(50) NOT NULL COMMENT '日志类型（create-创建，assign-分配，transfer-转派，status-状态变更，priority-优先级变更，comment-评论，attachment-附件，resolve-解决，close-关闭，reopen-重开，cancel-取消，satisfaction-满意度评价）',
  `operator_id` INT NOT NULL COMMENT '操作人 ID',
  `operator_name` VARCHAR(50) NOT NULL COMMENT '操作人姓名',
  `operator_department` VARCHAR(100) COMMENT '操作人部门',
  `operator_role` VARCHAR(50) COMMENT '操作人角色',
  `action` VARCHAR(50) COMMENT '操作动作',
  `old_value` TEXT COMMENT '旧值（JSON 格式）',
  `new_value` TEXT COMMENT '新值（JSON 格式）',
  `content` TEXT COMMENT '日志内容/备注',
  `comment` VARCHAR(1000) COMMENT '评论内容',
  `attachments` TEXT COMMENT '附件（JSON 数组）',
  `from_assignee_id` INT COMMENT '原处理人 ID',
  `from_assignee_name` VARCHAR(50) COMMENT '原处理人姓名',
  `to_assignee_id` INT COMMENT '新处理人 ID',
  `to_assignee_name` VARCHAR(50) COMMENT '新处理人姓名',
  `from_status` VARCHAR(50) COMMENT '原状态',
  `to_status` VARCHAR(50) COMMENT '新状态',
  `from_priority` VARCHAR(50) COMMENT '原优先级',
  `to_priority` VARCHAR(50) COMMENT '新优先级',
  `time_spent` DECIMAL(8,2) COMMENT '花费时间（小时）',
  `is_internal` TINYINT(1) DEFAULT 0 COMMENT '是否内部备注（1-内部，0-公开）',
  `ip_address` VARCHAR(50) COMMENT '操作 IP 地址',
  `device_info` VARCHAR(200) COMMENT '设备信息',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  KEY `idx_order_id` (`order_id`),
  KEY `idx_order_no` (`order_no`),
  KEY `idx_log_type` (`log_type`),
  KEY `idx_operator_id` (`operator_id`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_is_internal` (`is_internal`),
  CONSTRAINT `fk_work_order_log_order` FOREIGN KEY (`order_id`) REFERENCES `work_order` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工单处理记录表';

-- ============================================================
-- 4. knowledge_category - 知识库分类表
-- 说明：管理知识库的分类结构
-- ============================================================
DROP TABLE IF EXISTS `knowledge_category`;
CREATE TABLE `knowledge_category` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '分类 ID',
  `category_name` VARCHAR(100) NOT NULL COMMENT '分类名称',
  `category_code` VARCHAR(50) COMMENT '分类编码',
  `parent_id` INT DEFAULT 0 COMMENT '父分类 ID（0 表示顶级分类）',
  `category_path` VARCHAR(500) COMMENT '分类路径（如：1/5/12/）',
  `level` INT DEFAULT 1 COMMENT '分类层级（从 1 开始）',
  `icon` VARCHAR(255) COMMENT '分类图标 URL',
  `description` VARCHAR(500) COMMENT '分类描述',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `article_count` INT DEFAULT 0 COMMENT '文章数量统计',
  `view_count` INT DEFAULT 0 COMMENT '浏览次数统计',
  `status` ENUM('enabled', 'disabled') DEFAULT 'enabled' COMMENT '状态（enabled-启用，disabled-禁用）',
  `allow_publish` TINYINT(1) DEFAULT 1 COMMENT '是否允许发布文章（1-允许，0-不允许）',
  `allowed_roles` TEXT COMMENT '允许发布文章的角色 ID 集合（JSON 数组）',
  `allowed_departments` TEXT COMMENT '允许发布文章的部门 ID 集合（JSON 数组）',
  `need_approval` TINYINT(1) DEFAULT 0 COMMENT '是否需要审核（1-需要，0-不需要）',
  `approval_process_id` INT COMMENT '审核流程 ID',
  `default_security_level` ENUM('public', 'internal', 'confidential') DEFAULT 'internal' COMMENT '默认安全级别',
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库分类表';

-- ============================================================
-- 5. knowledge_tag - 知识库标签表
-- 说明：管理知识库文章的标签
-- ============================================================
DROP TABLE IF EXISTS `knowledge_tag`;
CREATE TABLE `knowledge_tag` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '标签 ID',
  `tag_name` VARCHAR(50) NOT NULL COMMENT '标签名称',
  `tag_code` VARCHAR(50) COMMENT '标签编码',
  `tag_color` VARCHAR(20) DEFAULT '#409EFF' COMMENT '标签颜色（十六进制颜色值）',
  `icon` VARCHAR(255) COMMENT '标签图标 URL',
  `description` VARCHAR(200) COMMENT '标签描述',
  `article_count` INT DEFAULT 0 COMMENT '关联文章数量',
  `view_count` INT DEFAULT 0 COMMENT '浏览次数',
  `use_count` INT DEFAULT 0 COMMENT '使用次数',
  `is_hot` TINYINT(1) DEFAULT 0 COMMENT '是否热门标签（1-是，0-否）',
  `is_recommend` TINYINT(1) DEFAULT 0 COMMENT '是否推荐标签（1-是，0-否）',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `status` ENUM('enabled', 'disabled') DEFAULT 'enabled' COMMENT '状态（enabled-启用，disabled-禁用）',
  `creator_id` INT COMMENT '创建人 ID',
  `creator_name` VARCHAR(50) COMMENT '创建人姓名',
  `ip_address` VARCHAR(50) COMMENT '创建 IP 地址',
  `remark` VARCHAR(500) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_tag_name` (`tag_name`),
  KEY `idx_tag_code` (`tag_code`),
  KEY `idx_is_hot` (`is_hot`),
  KEY `idx_is_recommend` (`is_recommend`),
  KEY `idx_status` (`status`),
  KEY `idx_sort_order` (`sort_order`),
  KEY `idx_article_count` (`article_count`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库标签表';

-- ============================================================
-- 6. knowledge_base - 知识库表
-- 说明：管理知识库文章的基本信息
-- ============================================================
DROP TABLE IF EXISTS `knowledge_base`;
CREATE TABLE `knowledge_base` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '文章 ID',
  `article_no` VARCHAR(50) NOT NULL COMMENT '文章编号（格式：KB202604270001）',
  `title` VARCHAR(200) NOT NULL COMMENT '文章标题',
  `summary` VARCHAR(500) COMMENT '文章摘要',
  `content` LONGTEXT NOT NULL COMMENT '文章内容（支持 HTML/Markdown 格式）',
  `content_type` ENUM('html', 'markdown', 'text') DEFAULT 'html' COMMENT '内容格式',
  `category_id` INT NOT NULL COMMENT '分类 ID',
  `category_name` VARCHAR(100) COMMENT '分类名称（冗余字段）',
  `category_path` VARCHAR(500) COMMENT '分类路径（冗余字段）',
  `article_type` ENUM('article', 'faq', 'tutorial', 'policy', 'template', 'other') DEFAULT 'article' COMMENT '文章类型',
  `keyword` VARCHAR(200) COMMENT '关键字（多个用逗号分隔）',
  `source` VARCHAR(200) COMMENT '来源',
  `author` VARCHAR(100) COMMENT '作者',
  `author_id` INT NOT NULL COMMENT '作者 ID（创建人）',
  `author_name` VARCHAR(50) NOT NULL COMMENT '作者姓名',
  `author_department` VARCHAR(100) COMMENT '作者部门',
  `security_level` ENUM('public', 'internal', 'confidential') DEFAULT 'internal' COMMENT '安全级别（public-公开，internal-内部，confidential-机密）',
  `read_permission` ENUM('all', 'specified_departments', 'specified_persons') DEFAULT 'all' COMMENT '阅读权限',
  `allowed_department_ids` TEXT COMMENT '允许阅读的部门 ID 集合（JSON 数组）',
  `allowed_person_ids` TEXT COMMENT '允许阅读的人员 ID 集合（JSON 数组）',
  `allow_download` TINYINT(1) DEFAULT 1 COMMENT '是否允许下载（1-允许，0-不允许）',
  `allow_print` TINYINT(1) DEFAULT 1 COMMENT '是否允许打印（1-允许，0-不允许）',
  `allow_share` TINYINT(1) DEFAULT 0 COMMENT '是否允许分享（1-允许，0-不允许）',
  `watermark` TINYINT(1) DEFAULT 1 COMMENT '是否添加水印（1-是，0-否）',
  `status` ENUM('draft', 'pending_approval', 'published', 'rejected', 'archived', 'deleted') DEFAULT 'draft' COMMENT '文章状态',
  `publish_time` DATETIME COMMENT '发布时间',
  `publish_user_id` INT COMMENT '发布人 ID',
  `publish_user_name` VARCHAR(50) COMMENT '发布人姓名',
  `expiry_date` DATE COMMENT '失效日期',
  `version` VARCHAR(50) DEFAULT '1.0' COMMENT '版本号',
  `parent_article_id` INT COMMENT '父文章 ID（用于版本管理）',
  `attachments` TEXT COMMENT '附件列表（JSON 数组）',
  `cover_image` VARCHAR(500) COMMENT '封面图片 URL',
  `view_count` INT DEFAULT 0 COMMENT '浏览次数',
  `like_count` INT DEFAULT 0 COMMENT '点赞次数',
  `collect_count` INT DEFAULT 0 COMMENT '收藏次数',
  `comment_count` INT DEFAULT 0 COMMENT '评论次数',
  `download_count` INT DEFAULT 0 COMMENT '下载次数',
  `share_count` INT DEFAULT 0 COMMENT '分享次数',
  `avg_rating` DECIMAL(3,2) DEFAULT 0 COMMENT '平均评分（1-5 分）',
  `rating_count` INT DEFAULT 0 COMMENT '评分人数',
  `is_featured` TINYINT(1) DEFAULT 0 COMMENT '是否推荐（1-是，0-否）',
  `is_top` TINYINT(1) DEFAULT 0 COMMENT '是否置顶（1-是，0-否）',
  `is_hot` TINYINT(1) DEFAULT 0 COMMENT '是否热门（1-是，0-否）',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `effective_start_date` DATE COMMENT '生效开始日期',
  `effective_end_date` DATE COMMENT '生效结束日期',
  `related_article_ids` TEXT COMMENT '相关文章 ID 集合（JSON 数组）',
  `related_work_order_type_ids` TEXT COMMENT '关联工单类型 ID 集合（JSON 数组）',
  `ip_address` VARCHAR(50) COMMENT '创建 IP 地址',
  `remark` VARCHAR(500) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_article_no` (`article_no`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_article_type` (`article_type`),
  KEY `idx_author_id` (`author_id`),
  KEY `idx_security_level` (`security_level`),
  KEY `idx_status` (`status`),
  KEY `idx_publish_time` (`publish_time`),
  KEY `idx_view_count` (`view_count`),
  KEY `idx_like_count` (`like_count`),
  KEY `idx_avg_rating` (`avg_rating`),
  KEY `idx_is_featured` (`is_featured`),
  KEY `idx_is_top` (`is_top`),
  KEY `idx_is_hot` (`is_hot`),
  KEY `idx_sort_order` (`sort_order`),
  KEY `idx_created_at` (`created_at`),
  FULLTEXT KEY `ft_title_content` (`title`, `content`),
  CONSTRAINT `fk_knowledge_category` FOREIGN KEY (`category_id`) REFERENCES `knowledge_category` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库表';

-- ============================================================
-- 7. knowledge_article_tag - 知识库文章标签关联表
-- 说明：管理文章与标签的多对多关系
-- ============================================================
DROP TABLE IF EXISTS `knowledge_article_tag`;
CREATE TABLE `knowledge_article_tag` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '关联 ID',
  `article_id` INT NOT NULL COMMENT '文章 ID',
  `tag_id` INT NOT NULL COMMENT '标签 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  UNIQUE KEY `uk_article_tag` (`article_id`, `tag_id`),
  KEY `idx_article_id` (`article_id`),
  KEY `idx_tag_id` (`tag_id`),
  CONSTRAINT `fk_article_tag_article` FOREIGN KEY (`article_id`) REFERENCES `knowledge_base` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_article_tag_tag` FOREIGN KEY (`tag_id`) REFERENCES `knowledge_tag` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库文章标签关联表';

-- ============================================================
-- 8. knowledge_article_log - 知识库文章操作日志表
-- 说明：记录文章的操作日志
-- ============================================================
DROP TABLE IF EXISTS `knowledge_article_log`;
CREATE TABLE `knowledge_article_log` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '日志 ID',
  `article_id` INT NOT NULL COMMENT '文章 ID',
  `article_no` VARCHAR(50) COMMENT '文章编号（冗余字段）',
  `log_type` VARCHAR(50) NOT NULL COMMENT '日志类型（create-创建，edit-编辑，publish-发布，archive-归档，delete-删除，view-浏览，like-点赞，collect-收藏，comment-评论，download-下载，share-分享，rate-评分）',
  `operator_id` INT NOT NULL COMMENT '操作人 ID',
  `operator_name` VARCHAR(50) NOT NULL COMMENT '操作人姓名',
  `operator_department` VARCHAR(100) COMMENT '操作人部门',
  `action` VARCHAR(50) COMMENT '操作动作',
  `old_value` TEXT COMMENT '旧值（JSON 格式）',
  `new_value` TEXT COMMENT '新值（JSON 格式）',
  `content` TEXT COMMENT '日志内容',
  `rating` INT COMMENT '评分（1-5 分）',
  `comment` VARCHAR(1000) COMMENT '评论内容',
  `ip_address` VARCHAR(50) COMMENT '操作 IP 地址',
  `device_info` VARCHAR(200) COMMENT '设备信息',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  KEY `idx_article_id` (`article_id`),
  KEY `idx_article_no` (`article_no`),
  KEY `idx_log_type` (`log_type`),
  KEY `idx_operator_id` (`operator_id`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_article_log_article` FOREIGN KEY (`article_id`) REFERENCES `knowledge_base` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库文章操作日志表';

-- ============================================================
-- 9. knowledge_article_collection - 知识库文章收藏表
-- 说明：记录用户收藏的文章
-- ============================================================
DROP TABLE IF EXISTS `knowledge_article_collection`;
CREATE TABLE `knowledge_article_collection` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '收藏 ID',
  `article_id` INT NOT NULL COMMENT '文章 ID',
  `user_id` INT NOT NULL COMMENT '用户 ID',
  `user_name` VARCHAR(50) COMMENT '用户姓名',
  `collection_folder` VARCHAR(100) COMMENT '收藏夹名称',
  `is_deleted` TINYINT(1) DEFAULT 0 COMMENT '是否已删除（软删除）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_article_user` (`article_id`, `user_id`),
  KEY `idx_article_id` (`article_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_collection_folder` (`collection_folder`),
  CONSTRAINT `fk_collection_article` FOREIGN KEY (`article_id`) REFERENCES `knowledge_base` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库文章收藏表';

-- 恢复外键检查
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 初始化数据
-- ============================================================

-- 初始化工单类型数据
INSERT INTO `work_order_type` (`type_name`, `type_code`, `parent_id`, `type_path`, `level`, `icon`, `description`, `default_priority`, `default_sla_hours`, `auto_assign`, `sort_order`, `status`, `creator_id`, `creator_name`) VALUES
('技术支持', 'TECH_SUPPORT', 0, '/1/', 1, 'tech-support.png', '技术相关问题支持', 'normal', 48, 1, 1, 'enabled', 1, '系统管理员'),
('系统故障', 'SYSTEM_FAULT', 1, '/1/2/', 2, 'system-fault.png', '系统故障报修', 'high', 24, 1, 1, 'enabled', 1, '系统管理员'),
('软件问题', 'SOFTWARE_ISSUE', 1, '/1/3/', 2, 'software-issue.png', '软件使用问题', 'normal', 48, 1, 2, 'enabled', 1, '系统管理员'),
('硬件问题', 'HARDWARE_ISSUE', 1, '/1/4/', 2, 'hardware-issue.png', '硬件设备问题', 'normal', 72, 0, 3, 'enabled', 1, '系统管理员'),
('服务请求', 'SERVICE_REQUEST', 0, '/5/', 1, 'service-request.png', '服务相关请求', 'normal', 72, 0, 2, 'enabled', 1, '系统管理员'),
('账号权限', 'ACCOUNT_PERMISSION', 5, '/5/6/', 2, 'account-permission.png', '账号权限申请', 'normal', 48, 1, 1, 'enabled', 1, '系统管理员'),
('资源申请', 'RESOURCE_REQUEST', 5, '/5/7/', 2, 'resource-request.png', '资源申请（设备、软件等）', 'normal', 72, 0, 2, 'enabled', 1, '系统管理员'),
('投诉建议', 'COMPLAINT_SUGGESTION', 0, '/8/', 1, 'complaint-suggestion.png', '投诉与建议', 'high', 24, 1, 3, 'enabled', 1, '系统管理员'),
('业务咨询', 'BUSINESS_CONSULT', 0, '/9/', 1, 'business-consult.png', '业务相关咨询', 'low', 48, 0, 4, 'enabled', 1, '系统管理员');

-- 初始化知识库分类数据
INSERT INTO `knowledge_category` (`category_name`, `category_code`, `parent_id`, `category_path`, `level`, `icon`, `description`, `sort_order`, `status`, `default_security_level`, `creator_id`, `creator_name`) VALUES
('技术文档', 'CAT-TECH', 0, '/1/', 1, 'tech-doc.png', '技术相关文档', 1, 'enabled', 'internal', 1, '系统管理员'),
('系统操作手册', 'CAT-SYSTEM-MANUAL', 1, '/1/2/', 2, 'system-manual.png', '系统操作指南', 1, 'enabled', 'internal', 1, '系统管理员'),
('开发文档', 'CAT-DEV-DOC', 1, '/1/3/', 2, 'dev-doc.png', '开发相关文档', 2, 'enabled', 'confidential', 1, '系统管理员'),
('运维文档', 'CAT-OPS-DOC', 1, '/1/4/', 2, 'ops-doc.png', '运维相关文档', 3, 'enabled', 'confidential', 1, '系统管理员'),
('常见问题', 'CAT-FAQ', 0, '/5/', 1, 'faq.png', '常见问题解答', 2, 'enabled', 'public', 1, '系统管理员'),
('系统FAQ', 'CAT-SYSTEM-FAQ', 5, '/5/6/', 2, 'system-faq.png', '系统使用常见问题', 1, 'enabled', 'public', 1, '系统管理员'),
('业务FAQ', 'CAT-BUSINESS-FAQ', 5, '/5/7/', 2, 'business-faq.png', '业务相关常见问题', 2, 'enabled', 'public', 1, '系统管理员'),
('规章制度', 'CAT-POLICY', 0, '/8/', 1, 'policy.png', '公司规章制度', 3, 'enabled', 'internal', 1, '系统管理员'),
('人事制度', 'CAT-HR-POLICY', 8, '/8/9/', 2, 'hr-policy.png', '人事相关制度', 1, 'enabled', 'internal', 1, '系统管理员'),
('财务制度', 'CAT-FINANCE-POLICY', 8, '/8/10/', 2, 'finance-policy.png', '财务相关制度', 2, 'enabled', 'internal', 1, '系统管理员'),
('培训资料', 'CAT-TRAINING', 0, '/11/', 1, 'training.png', '培训相关资料', 4, 'enabled', 'internal', 1, '系统管理员'),
('入职培训', 'CAT-ONBOARDING', 11, '/11/12/', 2, 'onboarding.png', '新员工入职培训', 1, 'enabled', 'internal', 1, '系统管理员'),
('技能培训', 'CAT-SKILL-TRAINING', 11, '/11/13/', 2, 'skill-training.png', '专业技能培训', 2, 'enabled', 'internal', 1, '系统管理员');

-- 初始化知识库标签数据
INSERT INTO `knowledge_tag` (`tag_name`, `tag_code`, `tag_color`, `description`, `is_hot`, `is_recommend`, `sort_order`, `status`, `creator_id`, `creator_name`) VALUES
('系统操作', 'TAG-SYSTEM', '#409EFF', '系统操作相关', 1, 1, 1, 'enabled', 1, '系统管理员'),
('常见问题', 'TAG-FAQ', '#67C23A', '常见问题解答', 1, 1, 2, 'enabled', 1, '系统管理员'),
('技术支持', 'TAG-TECH', '#E6A23C', '技术支持相关', 1, 1, 3, 'enabled', 1, '系统管理员'),
('新手指南', 'TAG-BEGINNER', '#F56C6C', '新手入门指南', 1, 1, 4, 'enabled', 1, '系统管理员'),
('高级功能', 'TAG-ADVANCED', '#909399', '高级功能使用', 0, 1, 5, 'enabled', 1, '系统管理员'),
('最佳实践', 'TAG-BEST-PRACTICE', '#00D7FF', '最佳实践案例', 0, 1, 6, 'enabled', 1, '系统管理员'),
('故障排查', 'TAG-TROUBLESHOOT', '#FF6B6B', '故障排查指南', 1, 0, 7, 'enabled', 1, '系统管理员'),
('安全规范', 'TAG-SECURITY', '#FFA500', '安全相关规范', 0, 1, 8, 'enabled', 1, '系统管理员'),
('流程规范', 'TAG-PROCESS', '#9B59B6', '流程规范说明', 0, 0, 9, 'enabled', 1, '系统管理员'),
('培训教程', 'TAG-TUTORIAL', '#3498DB', '培训教程资料', 0, 0, 10, 'enabled', 1, '系统管理员');

-- ============================================================
-- 视图定义（可选）
-- ============================================================

-- 工单统计视图
CREATE OR REPLACE VIEW `v_work_order_stats` AS
SELECT 
    type_id,
    type_name,
    COUNT(*) AS total_count,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_count,
    SUM(CASE WHEN status = 'assigned' THEN 1 ELSE 0 END) AS assigned_count,
    SUM(CASE WHEN status = 'processing' THEN 1 ELSE 0 END) AS processing_count,
    SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved_count,
    SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closed_count,
    SUM(CASE WHEN status = 'reopened' THEN 1 ELSE 0 END) AS reopened_count,
    SUM(CASE WHEN is_sla_breach = 1 THEN 1 ELSE 0 END) AS sla_breach_count,
    AVG(resolve_hours) AS avg_resolve_hours,
    AVG(first_response_hours) AS avg_first_response_hours,
    AVG(satisfaction_rating) AS avg_satisfaction_rating
FROM work_order
GROUP BY type_id, type_name;

-- 知识库统计视图
CREATE OR REPLACE VIEW `v_knowledge_stats` AS
SELECT 
    category_id,
    category_name,
    COUNT(*) AS total_count,
    SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published_count,
    SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft_count,
    SUM(CASE WHEN status = 'pending_approval' THEN 1 ELSE 0 END) AS pending_approval_count,
    SUM(view_count) AS total_view_count,
    SUM(like_count) AS total_like_count,
    SUM(collect_count) AS total_collect_count,
    AVG(avg_rating) AS avg_rating
FROM knowledge_base
GROUP BY category_id, category_name;

-- 热门知识库文章视图
CREATE OR REPLACE VIEW `v_hot_knowledge_articles` AS
SELECT 
    id,
    article_no,
    title,
    category_name,
    author_name,
    view_count,
    like_count,
    collect_count,
    avg_rating,
    publish_time
FROM knowledge_base
WHERE status = 'published'
ORDER BY view_count DESC, like_count DESC, avg_rating DESC
LIMIT 100;

-- ============================================================
-- 结束
-- ============================================================
