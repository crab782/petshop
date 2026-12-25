-- Document Preview Tables
-- 文档预览功能相关表结构

-- 文档预览表
CREATE TABLE IF NOT EXISTS `document_preview` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `document_id` BIGINT NOT NULL COMMENT '文档ID',
    `document_type` VARCHAR(50) NOT NULL COMMENT '文档类型',
    `original_file_name` VARCHAR(255) NOT NULL COMMENT '原始文件名',
    `file_path` VARCHAR(500) NOT NULL COMMENT '文件路径',
    `file_size` BIGINT DEFAULT 0 COMMENT '文件大小(字节)',
    `file_format` VARCHAR(20) DEFAULT '' COMMENT '文件格式',
    `preview_url` VARCHAR(1000) DEFAULT '' COMMENT '预览URL',
    `thumbnail_url` VARCHAR(1000) DEFAULT '' COMMENT '缩略图URL',
    `total_pages` INT DEFAULT 1 COMMENT '总页数',
    `watermark_text` VARCHAR(255) DEFAULT '' COMMENT '水印文本',
    `watermark_image_url` VARCHAR(500) DEFAULT '' COMMENT '水印图片URL',
    `watermark_position` VARCHAR(20) DEFAULT 'center' COMMENT '水印位置',
    `watermark_opacity` INT DEFAULT 30 COMMENT '水印透明度(0-100)',
    `allow_download` TINYINT(1) DEFAULT 0 COMMENT '是否允许下载',
    `allow_print` TINYINT(1) DEFAULT 0 COMMENT '是否允许打印',
    `expire_minutes` INT DEFAULT 60 COMMENT '预览链接有效期(分钟)',
    `cache_key` VARCHAR(64) DEFAULT '' COMMENT '缓存键',
    `convert_status` VARCHAR(20) DEFAULT 'pending' COMMENT '转换状态',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `expired_at` DATETIME DEFAULT NULL COMMENT '过期时间',
    PRIMARY KEY (`id`),
    INDEX `idx_document_id` (`document_id`, `document_type`),
    INDEX `idx_cache_key` (`cache_key`),
    INDEX `idx_expired_at` (`expired_at`),
    INDEX `idx_convert_status` (`convert_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='文档预览表';

-- 文档预览记录表
CREATE TABLE IF NOT EXISTS `document_preview_record` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `preview_id` BIGINT NOT NULL COMMENT '预览ID',
    `document_id` BIGINT NOT NULL COMMENT '文档ID',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `user_type` VARCHAR(20) NOT NULL COMMENT '用户类型',
    `user_name` VARCHAR(100) DEFAULT '' COMMENT '用户名',
    `ip_address` VARCHAR(50) DEFAULT '' COMMENT 'IP地址',
    `device_info` VARCHAR(500) DEFAULT '' COMMENT '设备信息',
    `browser_info` VARCHAR(500) DEFAULT '' COMMENT '浏览器信息',
    `duration` INT DEFAULT 0 COMMENT '预览时长(秒)',
    `viewed_pages` INT DEFAULT 0 COMMENT '预览页数',
    `downloaded` TINYINT(1) DEFAULT 0 COMMENT '是否下载',
    `printed` TINYINT(1) DEFAULT 0 COMMENT '是否打印',
    `preview_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '预览时间',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    INDEX `idx_preview_id` (`preview_id`),
    INDEX `idx_document_id` (`document_id`),
    INDEX `idx_user_id` (`user_id`, `user_type`),
    INDEX `idx_preview_time` (`preview_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='文档预览记录表';

-- 文档缩略图表
CREATE TABLE IF NOT EXISTS `document_thumbnail` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `preview_id` BIGINT NOT NULL COMMENT '预览ID',
    `document_id` BIGINT NOT NULL COMMENT '文档ID',
    `page_number` INT NOT NULL COMMENT '页码',
    `thumbnail_url` VARCHAR(500) NOT NULL COMMENT '缩略图URL',
    `resolution` VARCHAR(20) DEFAULT 'medium' COMMENT '分辨率',
    `width` INT DEFAULT 0 COMMENT '宽度',
    `height` INT DEFAULT 0 COMMENT '高度',
    `file_size` BIGINT DEFAULT 0 COMMENT '文件大小(字节)',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    INDEX `idx_preview_id` (`preview_id`),
    INDEX `idx_document_id` (`document_id`),
    UNIQUE INDEX `uk_preview_page_resolution` (`preview_id`, `page_number`, `resolution`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='文档缩略图表';
