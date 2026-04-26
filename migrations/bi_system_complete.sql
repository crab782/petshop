-- ============================================================
-- BI 系统数据库完整迁移脚本
-- 描述：宠物服务平台 BI 分析系统
-- 版本：v1.0.0
-- 创建日期：2026-04-26
-- MySQL 版本：8.x
-- 字符集：UTF8MB4
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. BI 数据仓库表 - 聚合数据存储
-- ============================================================
DROP TABLE IF EXISTS `bi_data_warehouse`;
CREATE TABLE `bi_data_warehouse` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `warehouse_code` VARCHAR(64) NOT NULL COMMENT '数据仓库编码',
  `warehouse_name` VARCHAR(200) NOT NULL COMMENT '数据仓库名称',
  `data_type` VARCHAR(50) NOT NULL COMMENT '数据类型：daily/monthly/yearly/custom',
  `business_domain` VARCHAR(50) NOT NULL COMMENT '业务域：user/merchant/order/service/product/revenue',
  `metric_date` DATE NOT NULL COMMENT '指标日期',
  `metric_period` VARCHAR(20) DEFAULT NULL COMMENT '统计周期：day/week/month/quarter/year',
  `dimension_json` JSON DEFAULT NULL COMMENT '维度 JSON 数据',
  `metric_values` JSON NOT NULL COMMENT '指标值 JSON 数据',
  `data_source` VARCHAR(100) DEFAULT NULL COMMENT '数据来源表',
  `version` INT DEFAULT 1 COMMENT '数据版本号',
  `is_latest` TINYINT(1) DEFAULT 1 COMMENT '是否最新版本：0-否，1-是',
  `collection_time` DATETIME DEFAULT NULL COMMENT '采集时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_warehouse_period_date` (`warehouse_code`, `metric_period`, `metric_date`),
  KEY `idx_business_domain` (`business_domain`),
  KEY `idx_metric_date` (`metric_date`),
  KEY `idx_data_type` (`data_type`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 数据仓库表';

-- ============================================================
-- 2. BI 数据仓库维度表 - 维度定义
-- ============================================================
DROP TABLE IF EXISTS `bi_data_warehouse_dimension`;
CREATE TABLE `bi_data_warehouse_dimension` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `dimension_code` VARCHAR(64) NOT NULL COMMENT '维度编码',
  `dimension_name` VARCHAR(200) NOT NULL COMMENT '维度名称',
  `dimension_type` VARCHAR(50) NOT NULL COMMENT '维度类型：time/user/merchant/service/product/region/channel',
  `parent_dimension_code` VARCHAR(64) DEFAULT NULL COMMENT '父维度编码',
  `level` INT DEFAULT 1 COMMENT '层级：1-顶层，2-子层，3-孙层',
  `source_table` VARCHAR(100) DEFAULT NULL COMMENT '来源表名',
  `source_field` VARCHAR(100) DEFAULT NULL COMMENT '来源字段',
  `data_type` VARCHAR(50) DEFAULT NULL COMMENT '数据类型：string/int/decimal/date/boolean',
  `dimension_values` JSON DEFAULT NULL COMMENT '维度值列表（枚举类型）',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '维度描述',
  `is_active` TINYINT(1) DEFAULT 1 COMMENT '是否启用：0-否，1-是',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_dimension_code` (`dimension_code`),
  KEY `idx_dimension_type` (`dimension_type`),
  KEY `idx_parent_dimension` (`parent_dimension_code`),
  KEY `idx_is_active` (`is_active`),
  CONSTRAINT `fk_dimension_parent` FOREIGN KEY (`parent_dimension_code`) REFERENCES `bi_data_warehouse_dimension` (`dimension_code`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 数据仓库维度表';

-- ============================================================
-- 3. BI 数据仓库指标表 - 指标定义
-- ============================================================
DROP TABLE IF EXISTS `bi_data_warehouse_metric`;
CREATE TABLE `bi_data_warehouse_metric` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `metric_code` VARCHAR(64) NOT NULL COMMENT '指标编码',
  `metric_name` VARCHAR(200) NOT NULL COMMENT '指标名称',
  `metric_type` VARCHAR(50) NOT NULL COMMENT '指标类型：count/sum/avg/ratio/rate/growth',
  `business_domain` VARCHAR(50) NOT NULL COMMENT '业务域：user/merchant/order/service/product/revenue',
  `warehouse_code` VARCHAR(64) NOT NULL COMMENT '所属数据仓库编码',
  `parent_metric_code` VARCHAR(64) DEFAULT NULL COMMENT '父指标编码',
  `calculation_method` VARCHAR(500) DEFAULT NULL COMMENT '计算方法说明',
  `formula_expression` VARCHAR(1000) DEFAULT NULL COMMENT '公式表达式',
  `data_type` VARCHAR(50) NOT NULL COMMENT '数据类型：int/decimal/percentage/currency',
  `data_precision` INT DEFAULT 2 COMMENT '数据精度（小数位数）',
  `unit` VARCHAR(50) DEFAULT NULL COMMENT '单位：个/元/%/小时等',
  `min_value` DECIMAL(20,6) DEFAULT NULL COMMENT '最小值',
  `max_value` DECIMAL(20,6) DEFAULT NULL COMMENT '最大值',
  `target_value` DECIMAL(20,6) DEFAULT NULL COMMENT '目标值',
  `warning_threshold` DECIMAL(20,6) DEFAULT NULL COMMENT '预警阈值',
  `critical_threshold` DECIMAL(20,6) DEFAULT NULL COMMENT '严重阈值',
  `comparison_metrics` JSON DEFAULT NULL COMMENT '对比指标列表',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '指标描述',
  `is_active` TINYINT(1) DEFAULT 1 COMMENT '是否启用：0-否，1-是',
  `is_core` TINYINT(1) DEFAULT 0 COMMENT '是否核心指标：0-否，1-是',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_metric_code` (`metric_code`),
  KEY `idx_business_domain` (`business_domain`),
  KEY `idx_warehouse_code` (`warehouse_code`),
  KEY `idx_metric_type` (`metric_type`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_is_core` (`is_core`),
  CONSTRAINT `fk_metric_parent` FOREIGN KEY (`parent_metric_code`) REFERENCES `bi_data_warehouse_metric` (`metric_code`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_metric_warehouse` FOREIGN KEY (`warehouse_code`) REFERENCES `bi_data_warehouse` (`warehouse_code`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 数据仓库指标表';

-- ============================================================
-- 4. BI 报表表 - 报表定义
-- ============================================================
DROP TABLE IF EXISTS `bi_report`;
CREATE TABLE `bi_report` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `report_code` VARCHAR(64) NOT NULL COMMENT '报表编码',
  `report_name` VARCHAR(200) NOT NULL COMMENT '报表名称',
  `report_type` VARCHAR(50) NOT NULL COMMENT '报表类型：dashboard/list/chart/pivot/custom',
  `business_domain` VARCHAR(50) NOT NULL COMMENT '业务域：user/merchant/order/service/product/revenue',
  `template_id` BIGINT DEFAULT NULL COMMENT '报表模板 ID',
  `report_config` JSON NOT NULL COMMENT '报表配置（包含布局、样式、交互等）',
  `data_source_config` JSON NOT NULL COMMENT '数据源配置',
  `metric_codes` JSON DEFAULT NULL COMMENT '包含的指标编码列表',
  `dimension_codes` JSON DEFAULT NULL COMMENT '包含的维度编码列表',
  `filter_config` JSON DEFAULT NULL COMMENT '筛选条件配置',
  `chart_config` JSON DEFAULT NULL COMMENT '图表配置（图表类型、颜色、坐标轴等）',
  `refresh_interval` INT DEFAULT 300 COMMENT '刷新间隔（秒），0-不自动刷新',
  `is_public` TINYINT(1) DEFAULT 0 COMMENT '是否公开：0-否，1-是',
  `is_default` TINYINT(1) DEFAULT 0 COMMENT '是否默认报表：0-否，1-是',
  `owner_type` VARCHAR(50) DEFAULT NULL COMMENT '所有者类型：platform/merchant/user',
  `owner_id` BIGINT DEFAULT NULL COMMENT '所有者 ID',
  `view_roles` JSON DEFAULT NULL COMMENT '可查看的角色列表',
  `edit_roles` JSON DEFAULT NULL COMMENT '可编辑的角色列表',
  `status` VARCHAR(20) DEFAULT 'draft' COMMENT '状态：draft/published/archived',
  `view_count` BIGINT DEFAULT 0 COMMENT '浏览次数',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '报表描述',
  `created_by` BIGINT DEFAULT NULL COMMENT '创建人 ID',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_report_code` (`report_code`),
  KEY `idx_report_type` (`report_type`),
  KEY `idx_business_domain` (`business_domain`),
  KEY `idx_template_id` (`template_id`),
  KEY `idx_owner` (`owner_type`, `owner_id`),
  KEY `idx_status` (`status`),
  KEY `idx_is_public` (`is_public`),
  CONSTRAINT `fk_report_template` FOREIGN KEY (`template_id`) REFERENCES `bi_report_template` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 报表定义表';

-- ============================================================
-- 5. BI 报表模板表 - 报表模板
-- ============================================================
DROP TABLE IF EXISTS `bi_report_template`;
CREATE TABLE `bi_report_template` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `template_code` VARCHAR(64) NOT NULL COMMENT '模板编码',
  `template_name` VARCHAR(200) NOT NULL COMMENT '模板名称',
  `template_type` VARCHAR(50) NOT NULL COMMENT '模板类型：dashboard/list/chart/pivot',
  `business_domain` VARCHAR(50) NOT NULL COMMENT '业务域：user/merchant/order/service/product/revenue',
  `template_config` JSON NOT NULL COMMENT '模板配置（布局、组件配置）',
  `default_metrics` JSON DEFAULT NULL COMMENT '默认指标列表',
  `default_dimensions` JSON DEFAULT NULL COMMENT '默认维度列表',
  `default_filters` JSON DEFAULT NULL COMMENT '默认筛选条件',
  `preview_image` VARCHAR(500) DEFAULT NULL COMMENT '预览图 URL',
  `category` VARCHAR(50) DEFAULT NULL COMMENT '分类：overview/analysis/monitor/custom',
  `version` VARCHAR(20) DEFAULT '1.0.0' COMMENT '模板版本',
  `is_builtin` TINYINT(1) DEFAULT 0 COMMENT '是否内置模板：0-否，1-是',
  `is_active` TINYINT(1) DEFAULT 1 COMMENT '是否启用：0-否，1-是',
  `usage_count` BIGINT DEFAULT 0 COMMENT '使用次数',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '模板描述',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_template_code` (`template_code`),
  KEY `idx_template_type` (`template_type`),
  KEY `idx_business_domain` (`business_domain`),
  KEY `idx_category` (`category`),
  KEY `idx_is_builtin` (`is_builtin`),
  KEY `idx_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 报表模板表';

-- ============================================================
-- 6. BI 报表导出日志表 - 导出记录
-- ============================================================
DROP TABLE IF EXISTS `bi_report_export_log`;
CREATE TABLE `bi_report_export_log` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `report_id` BIGINT NOT NULL COMMENT '报表 ID',
  `export_type` VARCHAR(50) NOT NULL COMMENT '导出类型：excel/pdf/csv/image',
  `file_name` VARCHAR(500) NOT NULL COMMENT '文件名称',
  `file_path` VARCHAR(1000) DEFAULT NULL COMMENT '文件存储路径',
  `file_size` BIGINT DEFAULT NULL COMMENT '文件大小（字节）',
  `export_params` JSON DEFAULT NULL COMMENT '导出参数（时间范围、筛选条件等）',
  `export_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '导出状态：pending/processing/completed/failed',
  `error_message` VARCHAR(1000) DEFAULT NULL COMMENT '错误信息',
  `download_url` VARCHAR(1000) DEFAULT NULL COMMENT '下载 URL',
  `download_count` INT DEFAULT 0 COMMENT '下载次数',
  `expire_time` DATETIME DEFAULT NULL COMMENT '过期时间',
  `exported_by` BIGINT NOT NULL COMMENT '导出人 ID',
  `exported_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '导出时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_report_id` (`report_id`),
  KEY `idx_export_type` (`export_type`),
  KEY `idx_export_status` (`export_status`),
  KEY `idx_exported_by` (`exported_by`),
  KEY `idx_exported_at` (`exported_at`),
  CONSTRAINT `fk_export_report` FOREIGN KEY (`report_id`) REFERENCES `bi_report` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 报表导出日志表';

-- ============================================================
-- 7. BI 告警规则表 - 告警规则配置
-- ============================================================
DROP TABLE IF EXISTS `bi_alert_rule`;
CREATE TABLE `bi_alert_rule` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `rule_code` VARCHAR(64) NOT NULL COMMENT '规则编码',
  `rule_name` VARCHAR(200) NOT NULL COMMENT '规则名称',
  `rule_type` VARCHAR(50) NOT NULL COMMENT '规则类型：threshold/trend/anomaly/custom',
  `business_domain` VARCHAR(50) NOT NULL COMMENT '业务域：user/merchant/order/service/product/revenue',
  `metric_code` VARCHAR(64) NOT NULL COMMENT '关联指标编码',
  `condition_type` VARCHAR(50) NOT NULL COMMENT '条件类型：gt/lt/eq/between/range',
  `threshold_value` DECIMAL(20,6) DEFAULT NULL COMMENT '阈值',
  `threshold_min` DECIMAL(20,6) DEFAULT NULL COMMENT '最小阈值',
  `threshold_max` DECIMAL(20,6) DEFAULT NULL COMMENT '最大阈值',
  `comparison_period` VARCHAR(20) DEFAULT NULL COMMENT '对比周期：day/week/month',
  `comparison_ratio` DECIMAL(10,4) DEFAULT NULL COMMENT '对比比例（%）',
  `alert_level` VARCHAR(20) NOT NULL DEFAULT 'warning' COMMENT '告警级别：info/warning/critical',
  `alert_frequency` VARCHAR(20) DEFAULT 'once' COMMENT '告警频率：once/hourly/daily/always',
  `check_interval` INT DEFAULT 300 COMMENT '检查间隔（秒）',
  `effective_time_start` TIME DEFAULT NULL COMMENT '生效时间开始',
  `effective_time_end` TIME DEFAULT NULL COMMENT '生效时间结束',
  `effective_days` VARCHAR(20) DEFAULT '1,2,3,4,5,6,7' COMMENT '生效星期：1-7',
  `notification_channels` JSON DEFAULT NULL COMMENT '通知渠道：sms/email/webhook/dingtalk/wechat',
  `notification_recipients` JSON DEFAULT NULL COMMENT '通知接收人列表',
  `alert_template` VARCHAR(1000) DEFAULT NULL COMMENT '告警消息模板',
  `callback_url` VARCHAR(500) DEFAULT NULL COMMENT '回调 URL',
  `is_active` TINYINT(1) DEFAULT 1 COMMENT '是否启用：0-否，1-是',
  `trigger_count` BIGINT DEFAULT 0 COMMENT '触发次数',
  `last_trigger_time` DATETIME DEFAULT NULL COMMENT '最后触发时间',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '规则描述',
  `created_by` BIGINT DEFAULT NULL COMMENT '创建人 ID',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_rule_code` (`rule_code`),
  KEY `idx_rule_type` (`rule_type`),
  KEY `idx_business_domain` (`business_domain`),
  KEY `idx_metric_code` (`metric_code`),
  KEY `idx_alert_level` (`alert_level`),
  KEY `idx_is_active` (`is_active`),
  CONSTRAINT `fk_rule_metric` FOREIGN KEY (`metric_code`) REFERENCES `bi_data_warehouse_metric` (`metric_code`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 告警规则表';

-- ============================================================
-- 8. BI 告警日志表 - 告警触发记录
-- ============================================================
DROP TABLE IF EXISTS `bi_alert_log`;
CREATE TABLE `bi_alert_log` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `rule_id` BIGINT NOT NULL COMMENT '告警规则 ID',
  `alert_code` VARCHAR(64) NOT NULL COMMENT '告警编码',
  `alert_level` VARCHAR(20) NOT NULL COMMENT '告警级别：info/warning/critical',
  `metric_code` VARCHAR(64) NOT NULL COMMENT '指标编码',
  `metric_value` DECIMAL(20,6) NOT NULL COMMENT '指标值',
  `threshold_value` DECIMAL(20,6) DEFAULT NULL COMMENT '阈值',
  `alert_content` TEXT NOT NULL COMMENT '告警内容',
  `alert_data` JSON DEFAULT NULL COMMENT '告警时数据快照',
  `notification_status` VARCHAR(20) DEFAULT 'pending' COMMENT '通知状态：pending/sent/failed',
  `notification_result` JSON DEFAULT NULL COMMENT '通知结果',
  `is_processed` TINYINT(1) DEFAULT 0 COMMENT '是否已处理：0-否，1-是',
  `processed_by` BIGINT DEFAULT NULL COMMENT '处理人 ID',
  `processed_time` DATETIME DEFAULT NULL COMMENT '处理时间',
  `process_remark` VARCHAR(500) DEFAULT NULL COMMENT '处理备注',
  `triggered_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '触发时间',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_rule_id` (`rule_id`),
  KEY `idx_alert_level` (`alert_level`),
  KEY `idx_metric_code` (`metric_code`),
  KEY `idx_notification_status` (`notification_status`),
  KEY `idx_is_processed` (`is_processed`),
  KEY `idx_triggered_at` (`triggered_at`),
  CONSTRAINT `fk_alert_rule` FOREIGN KEY (`rule_id`) REFERENCES `bi_alert_rule` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 告警日志表';

-- ============================================================
-- 9. BI 告警通知表 - 告警通知记录
-- ============================================================
DROP TABLE IF EXISTS `bi_alert_notification`;
CREATE TABLE `bi_alert_notification` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `alert_log_id` BIGINT NOT NULL COMMENT '告警日志 ID',
  `notification_channel` VARCHAR(50) NOT NULL COMMENT '通知渠道：sms/email/webhook/dingtalk/wechat',
  `recipient` VARCHAR(200) NOT NULL COMMENT '接收者：手机号/邮箱/webhook URL 等',
  `notification_title` VARCHAR(500) DEFAULT NULL COMMENT '通知标题',
  `notification_content` TEXT NOT NULL COMMENT '通知内容',
  `send_status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '发送状态：pending/sending/sent/failed',
  `error_message` VARCHAR(1000) DEFAULT NULL COMMENT '错误信息',
  `retry_count` INT DEFAULT 0 COMMENT '重试次数',
  `max_retry_count` INT DEFAULT 3 COMMENT '最大重试次数',
  `sent_time` DATETIME DEFAULT NULL COMMENT '发送时间',
  `response_data` JSON DEFAULT NULL COMMENT '响应数据',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_alert_log_id` (`alert_log_id`),
  KEY `idx_notification_channel` (`notification_channel`),
  KEY `idx_send_status` (`send_status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_notification_alert` FOREIGN KEY (`alert_log_id`) REFERENCES `bi_alert_log` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 告警通知表';

-- ============================================================
-- 10. BI 数据采集日志表 - 采集记录
-- ============================================================
DROP TABLE IF EXISTS `bi_collection_log`;
CREATE TABLE `bi_collection_log` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `task_id` BIGINT DEFAULT NULL COMMENT '采集任务 ID',
  `collection_type` VARCHAR(50) NOT NULL COMMENT '采集类型：full/incremental/realtime',
  `source_type` VARCHAR(50) NOT NULL COMMENT '数据源类型：mysql/api/file/kafka',
  `source_config` JSON DEFAULT NULL COMMENT '数据源配置',
  `target_table` VARCHAR(100) NOT NULL COMMENT '目标表名',
  `collection_start_time` DATETIME NOT NULL COMMENT '采集开始时间',
  `collection_end_time` DATETIME DEFAULT NULL COMMENT '采集结束时间',
  `record_count` BIGINT DEFAULT 0 COMMENT '采集记录数',
  `success_count` BIGINT DEFAULT 0 COMMENT '成功记录数',
  `failed_count` BIGINT DEFAULT 0 COMMENT '失败记录数',
  `data_size` BIGINT DEFAULT 0 COMMENT '数据大小（字节）',
  `collection_status` VARCHAR(20) NOT NULL DEFAULT 'running' COMMENT '采集状态：running/completed/failed/cancelled',
  `error_message` VARCHAR(2000) DEFAULT NULL COMMENT '错误信息',
  `warning_message` VARCHAR(2000) DEFAULT NULL COMMENT '警告信息',
  `execution_log` TEXT DEFAULT NULL COMMENT '执行日志',
  `collected_by` VARCHAR(100) DEFAULT NULL COMMENT '采集执行者',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_task_id` (`task_id`),
  KEY `idx_collection_type` (`collection_type`),
  KEY `idx_source_type` (`source_type`),
  KEY `idx_target_table` (`target_table`),
  KEY `idx_collection_status` (`collection_status`),
  KEY `idx_collection_start_time` (`collection_start_time`),
  CONSTRAINT `fk_collection_task` FOREIGN KEY (`task_id`) REFERENCES `bi_collection_task` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 数据采集日志表';

-- ============================================================
-- 11. BI 数据采集任务表 - 采集任务配置
-- ============================================================
DROP TABLE IF EXISTS `bi_collection_task`;
CREATE TABLE `bi_collection_task` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `task_code` VARCHAR(64) NOT NULL COMMENT '任务编码',
  `task_name` VARCHAR(200) NOT NULL COMMENT '任务名称',
  `task_type` VARCHAR(50) NOT NULL COMMENT '任务类型：full/incremental/realtime',
  `business_domain` VARCHAR(50) NOT NULL COMMENT '业务域：user/merchant/order/service/product/revenue',
  `source_type` VARCHAR(50) NOT NULL COMMENT '数据源类型：mysql/api/file/kafka',
  `source_config` JSON NOT NULL COMMENT '数据源配置',
  `target_table` VARCHAR(100) NOT NULL COMMENT '目标表名',
  `target_config` JSON DEFAULT NULL COMMENT '目标表配置',
  `field_mapping` JSON DEFAULT NULL COMMENT '字段映射关系',
  `transform_rules` JSON DEFAULT NULL COMMENT '数据转换规则',
  `schedule_type` VARCHAR(20) NOT NULL DEFAULT 'manual' COMMENT '调度类型：manual/cron/fixed_rate/fixed_delay',
  `cron_expression` VARCHAR(100) DEFAULT NULL COMMENT 'Cron 表达式',
  `schedule_interval` INT DEFAULT 3600 COMMENT '调度间隔（秒）',
  `last_execution_time` DATETIME DEFAULT NULL COMMENT '最后执行时间',
  `next_execution_time` DATETIME DEFAULT NULL COMMENT '下次执行时间',
  `timeout_seconds` INT DEFAULT 3600 COMMENT '超时时间（秒）',
  `retry_count` INT DEFAULT 0 COMMENT '重试次数',
  `max_retry_count` INT DEFAULT 3 COMMENT '最大重试次数',
  `retry_interval` INT DEFAULT 300 COMMENT '重试间隔（秒）',
  `is_active` TINYINT(1) DEFAULT 1 COMMENT '是否启用：0-否，1-是',
  `is_running` TINYINT(1) DEFAULT 0 COMMENT '是否运行中：0-否，1-是',
  `execution_count` BIGINT DEFAULT 0 COMMENT '执行次数',
  `success_count` BIGINT DEFAULT 0 COMMENT '成功次数',
  `failed_count` BIGINT DEFAULT 0 COMMENT '失败次数',
  `total_records` BIGINT DEFAULT 0 COMMENT '累计采集记录数',
  `owner_type` VARCHAR(50) DEFAULT 'platform' COMMENT '所有者类型：platform/merchant',
  `owner_id` BIGINT DEFAULT NULL COMMENT '所有者 ID',
  `notification_config` JSON DEFAULT NULL COMMENT '通知配置',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '任务描述',
  `created_by` BIGINT DEFAULT NULL COMMENT '创建人 ID',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_task_code` (`task_code`),
  KEY `idx_task_type` (`task_type`),
  KEY `idx_business_domain` (`business_domain`),
  KEY `idx_source_type` (`source_type`),
  KEY `idx_schedule_type` (`schedule_type`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_is_running` (`is_running`),
  KEY `idx_owner` (`owner_type`, `owner_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='BI 数据采集任务表';

-- ============================================================
-- 初始化数据 - 维度定义
-- ============================================================

-- 时间维度
INSERT INTO `bi_data_warehouse_dimension` (`dimension_code`, `dimension_name`, `dimension_type`, `level`, `source_table`, `source_field`, `data_type`, `description`, `is_active`, `sort_order`) VALUES
('time_year', '年度', 'time', 1, NULL, NULL, 'int', '年度维度', 1, 1),
('time_quarter', '季度', 'time', 2, NULL, NULL, 'int', '季度维度', 1, 2),
('time_month', '月份', 'time', 2, NULL, NULL, 'int', '月份维度', 1, 3),
('time_week', '周', 'time', 2, NULL, NULL, 'int', '周维度', 1, 4),
('time_day', '日', 'time', 3, NULL, NULL, 'date', '日维度', 1, 5),
('time_hour', '小时', 'time', 3, NULL, NULL, 'int', '小时维度', 1, 6);

-- 用户维度
INSERT INTO `bi_data_warehouse_dimension` (`dimension_code`, `dimension_name`, `dimension_type`, `level`, `source_table`, `source_field`, `data_type`, `description`, `is_active`, `sort_order`) VALUES
('user_level', '用户等级', 'user', 1, 'user', 'level', 'string', '用户等级维度', 1, 10),
('user_gender', '用户性别', 'user', 1, 'user', 'gender', 'string', '用户性别维度', 1, 11),
('user_region', '用户地区', 'user', 1, 'user', 'region', 'string', '用户地区维度', 1, 12);

-- 商家维度
INSERT INTO `bi_data_warehouse_dimension` (`dimension_code`, `dimension_name`, `dimension_type`, `level`, `source_table`, `source_field`, `data_type`, `description`, `is_active`, `sort_order`) VALUES
('merchant_id', '商家 ID', 'merchant', 1, 'merchant', 'id', 'int', '商家 ID 维度', 1, 20),
('merchant_name', '商家名称', 'merchant', 1, 'merchant', 'name', 'string', '商家名称维度', 1, 21),
('merchant_status', '商家状态', 'merchant', 1, 'merchant', 'status', 'string', '商家状态维度', 1, 22),
('merchant_region', '商家地区', 'merchant', 1, 'merchant', 'region', 'string', '商家地区维度', 1, 23);

-- 服务维度
INSERT INTO `bi_data_warehouse_dimension` (`dimension_code`, `dimension_name`, `dimension_type`, `level`, `source_table`, `source_field`, `data_type`, `description`, `is_active`, `sort_order`) VALUES
('service_id', '服务 ID', 'service', 1, 'service', 'id', 'int', '服务 ID 维度', 1, 30),
('service_name', '服务名称', 'service', 1, 'service', 'name', 'string', '服务名称维度', 1, 31),
('service_type', '服务类型', 'service', 1, 'service', 'type', 'string', '服务类型维度', 1, 32),
('service_price_range', '服务价格区间', 'service', 1, NULL, NULL, 'string', '服务价格区间维度', 1, 33);

-- 商品维度
INSERT INTO `bi_data_warehouse_dimension` (`dimension_code`, `dimension_name`, `dimension_type`, `level`, `source_table`, `source_field`, `data_type`, `description`, `is_active`, `sort_order`) VALUES
('product_id', '商品 ID', 'product', 1, 'product', 'id', 'int', '商品 ID 维度', 1, 40),
('product_name', '商品名称', 'product', 1, 'product', 'name', 'string', '商品名称维度', 1, 41),
('product_category', '商品分类', 'product', 1, 'product', 'category', 'string', '商品分类维度', 1, 42),
('product_brand', '商品品牌', 'product', 1, 'product', 'brand', 'string', '商品品牌维度', 1, 43);

-- 订单维度
INSERT INTO `bi_data_warehouse_dimension` (`dimension_code`, `dimension_name`, `dimension_type`, `level`, `source_table`, `source_field`, `data_type`, `description`, `is_active`, `sort_order`) VALUES
('order_status', '订单状态', 'order', 1, 'appointment', 'status', 'string', '订单状态维度', 1, 50),
('order_type', '订单类型', 'order', 1, NULL, NULL, 'string', '订单类型维度（服务/商品）', 1, 51),
('payment_method', '支付方式', 'order', 1, 'product_order', 'payment_method', 'string', '支付方式维度', 1, 52);

-- ============================================================
-- 初始化数据 - 指标定义
-- ============================================================

-- 用户指标
INSERT INTO `bi_data_warehouse_metric` (`metric_code`, `metric_name`, `metric_type`, `business_domain`, `warehouse_code`, `data_type`, `data_precision`, `unit`, `description`, `is_active`, `is_core`, `sort_order`) VALUES
('user_total', '用户总数', 'count', 'user', 'daily_user', 'int', 0, '个', '累计用户总数', 1, 1, 1),
('user_new', '新增用户数', 'count', 'user', 'daily_user', 'int', 0, '个', '每日新增用户数', 1, 1, 2),
('user_active', '活跃用户数', 'count', 'user', 'daily_user', 'int', 0, '个', '每日活跃用户数', 1, 1, 3),
('user_retention_rate', '用户留存率', 'rate', 'user', 'daily_user', 'percentage', 2, '%', '用户留存比率', 1, 1, 4);

-- 商家指标
INSERT INTO `bi_data_warehouse_metric` (`metric_code`, `metric_name`, `metric_type`, `business_domain`, `warehouse_code`, `data_type`, `data_precision`, `unit`, `description`, `is_active`, `is_core`, `sort_order`) VALUES
('merchant_total', '商家总数', 'count', 'merchant', 'daily_merchant', 'int', 0, '个', '累计商家总数', 1, 1, 1),
('merchant_approved', '已审核商家数', 'count', 'merchant', 'daily_merchant', 'int', 0, '个', '已通过审核的商家数', 1, 0, 2),
('merchant_active', '活跃商家数', 'count', 'merchant', 'daily_merchant', 'int', 0, '个', '每日有订单的活跃商家数', 1, 1, 3);

-- 订单指标
INSERT INTO `bi_data_warehouse_metric` (`metric_code`, `metric_name`, `metric_type`, `business_domain`, `warehouse_code`, `data_type`, `data_precision`, `unit`, `description`, `is_active`, `is_core`, `sort_order`) VALUES
('order_total', '订单总数', 'count', 'order', 'daily_order', 'int', 0, '个', '累计订单总数', 1, 1, 1),
('order_daily', '日订单数', 'count', 'order', 'daily_order', 'int', 0, '个', '每日订单数量', 1, 1, 2),
('order_completed', '完成订单数', 'count', 'order', 'daily_order', 'int', 0, '个', '已完成的订单数', 1, 1, 3),
('order_cancelled', '取消订单数', 'count', 'order', 'daily_order', 'int', 0, '个', '已取消的订单数', 1, 0, 4),
('order_completion_rate', '订单完成率', 'rate', 'order', 'daily_order', 'percentage', 2, '%', '订单完成比率', 1, 1, 5);

-- 服务指标
INSERT INTO `bi_data_warehouse_metric` (`metric_code`, `metric_name`, `metric_type`, `business_domain`, `warehouse_code`, `data_type`, `data_precision`, `unit`, `description`, `is_active`, `is_core`, `sort_order`) VALUES
('service_total', '服务总数', 'count', 'service', 'daily_service', 'int', 0, '个', '累计服务总数', 1, 0, 1),
('service_booked', '预约服务数', 'count', 'service', 'daily_service', 'int', 0, '个', '被预约的服务次数', 1, 1, 2),
('service_revenue', '服务收入', 'sum', 'service', 'daily_service', 'decimal', 2, '元', '服务总收入', 1, 1, 3);

-- 商品指标
INSERT INTO `bi_data_warehouse_metric` (`metric_code`, `metric_name`, `metric_type`, `business_domain`, `warehouse_code`, `data_type`, `data_precision`, `unit`, `description`, `is_active`, `is_core`, `sort_order`) VALUES
('product_total', '商品总数', 'count', 'product', 'daily_product', 'int', 0, '个', '累计商品总数', 1, 0, 1),
('product_sold', '销售商品数', 'count', 'product', 'daily_product', 'int', 0, '个', '已销售的商品数量', 1, 1, 2),
('product_revenue', '商品收入', 'sum', 'product', 'daily_product', 'decimal', 2, '元', '商品总收入', 1, 1, 3),
('product_stock_warning', '库存预警商品数', 'count', 'product', 'daily_product', 'int', 0, '个', '库存不足的商品数量', 1, 0, 4);

-- 营收指标
INSERT INTO `bi_data_warehouse_metric` (`metric_code`, `metric_name`, `metric_type`, `business_domain`, `warehouse_code`, `data_type`, `data_precision`, `unit`, `description`, `is_active`, `is_core`, `sort_order`) VALUES
('revenue_total', '总收入', 'sum', 'revenue', 'daily_revenue', 'decimal', 2, '元', '平台总收入', 1, 1, 1),
('revenue_service', '服务收入', 'sum', 'revenue', 'daily_revenue', 'decimal', 2, '元', '服务业务总收入', 1, 1, 2),
('revenue_product', '商品收入', 'sum', 'revenue', 'daily_revenue', 'decimal', 2, '元', '商品业务总收入', 1, 1, 3),
('revenue_daily_avg', '日均收入', 'avg', 'revenue', 'daily_revenue', 'decimal', 2, '元', '平均每日收入', 1, 1, 4),
('revenue_growth_rate', '收入增长率', 'growth', 'revenue', 'daily_revenue', 'percentage', 2, '%', '收入环比增长率', 1, 1, 5);

-- ============================================================
-- 初始化数据 - 报表模板
-- ============================================================

INSERT INTO `bi_report_template` (`template_code`, `template_name`, `template_type`, `business_domain`, `template_config`, `category`, `is_builtin`, `is_active`, `description`) VALUES
('overview_dashboard', '概览仪表板', 'dashboard', 'revenue', 
'{"layout":[{"type":"metric_card","metrics":["revenue_total","order_total","user_total","merchant_total"]},{"type":"chart","chartType":"line","metrics":["revenue_total"]},{"type":"chart","chartType":"pie","metrics":["revenue_service","revenue_product"]}]}',
'overview', 1, 1, '平台运营概览仪表板'),

('user_analysis', '用户分析报表', 'dashboard', 'user', 
'{"layout":[{"type":"metric_card","metrics":["user_total","user_new","user_active"]},{"type":"chart","chartType":"line","metrics":["user_new"]},{"type":"chart","chartType":"bar","metrics":["user_retention_rate"]}]}',
'analysis', 1, 1, '用户增长和分析报表'),

('order_monitor', '订单监控报表', 'dashboard', 'order', 
'{"layout":[{"type":"metric_card","metrics":["order_daily","order_completed","order_completion_rate"]},{"type":"chart","chartType":"line","metrics":["order_daily"]},{"type":"table","columns":["order_id","user","amount","status","time"]}]}',
'monitoring', 1, 1, '订单实时监控报表'),

('revenue_analysis', '营收分析报表', 'dashboard', 'revenue', 
'{"layout":[{"type":"metric_card","metrics":["revenue_total","revenue_daily_avg","revenue_growth_rate"]},{"type":"chart","chartType":"line","metrics":["revenue_total"]},{"type":"chart","chartType":"pie","metrics":["revenue_service","revenue_product"]}]}',
'analysis', 1, 1, '营收分析和趋势报表');

-- ============================================================
-- 初始化数据 - 告警规则
-- ============================================================

INSERT INTO `bi_alert_rule` (`rule_code`, `rule_name`, `rule_type`, `business_domain`, `metric_code`, `condition_type`, `threshold_value`, `alert_level`, `alert_frequency`, `check_interval`, `notification_channels`, `is_active`, `description`) VALUES
('order_drop_alert', '订单骤降告警', 'threshold', 'order', 'order_daily', 'lt', 10, 'critical', 'once', 300, '["email","webhook"]', 1, '当日订单数低于 10 单时触发告警'),
('revenue_warning', '收入预警', 'threshold', 'revenue', 'revenue_daily_avg', 'lt', 1000, 'warning', 'daily', 3600, '["email"]', 1, '日均收入低于 1000 元时触发预警'),
('order_completion_low', '订单完成率低', 'threshold', 'order', 'order_completion_rate', 'lt', 80, 'warning', 'once', 600, '["email","dingtalk"]', 1, '订单完成率低于 80% 时触发告警'),
('system_error_spike', '系统异常高峰', 'anomaly', 'order', 'order_cancelled', 'gt', 50, 'critical', 'hourly', 1800, '["sms","email","webhook"]', 1, '取消订单数异常增高时触发告警');

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 迁移完成
-- ============================================================
