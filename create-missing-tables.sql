-- Petshop Database Migration Script
-- Generated: 2026-05-03T19:01:15.461Z
-- Description: Create 522 missing tables
-- Database: petshop (MySQL 8.0)
-- Existing tables: 28
-- New tables: 522

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `ab_test`;
CREATE TABLE IF NOT EXISTS `ab_test` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `experiment_key` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `traffic_allocation` INT NULL,
  `creator_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ab_test';

DROP TABLE IF EXISTS `ab_test_group`;
CREATE TABLE IF NOT EXISTS `ab_test_group` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `ab_test_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `traffic_weight` INT NULL,
  `config` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ab_test_group';

DROP TABLE IF EXISTS `ab_test_result`;
CREATE TABLE IF NOT EXISTS `ab_test_result` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `ab_test_id` INT NULL,
  `group_id` INT NULL,
  `user_id` INT NULL,
  `metric_name` VARCHAR(255) NULL,
  `metric_value` VARCHAR(255) NULL,
  `event_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ab_test_result';

DROP TABLE IF EXISTS `adoption_application`;
CREATE TABLE IF NOT EXISTS `adoption_application` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `pet_id` INT NULL,
  `user_name` VARCHAR(255) NULL,
  `user_phone` VARCHAR(255) NULL,
  `user_email` VARCHAR(255) NULL,
  `user_address` VARCHAR(255) NULL,
  `housing_type` VARCHAR(255) NULL,
  `has_other_pets` TINYINT(1) NULL,
  `pet_experience` VARCHAR(255) NULL,
  `adoption_reason` VARCHAR(255) NULL,
  `care_plan` VARCHAR(255) NULL,
  `review_notes` VARCHAR(255) NULL,
  `reviewed_by` INT NULL,
  `reviewed_at` DATETIME NULL,
  `follow_up7d_reminder_time` DATETIME NULL,
  `follow_up30d_reminder_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='adoption_application';

DROP TABLE IF EXISTS `analytics_business_metrics`;
CREATE TABLE IF NOT EXISTS `analytics_business_metrics` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `metric_date` DATE NULL,
  `metric_type` VARCHAR(255) NULL,
  `shop_id` BIGINT NULL,
  `total_orders` INT NULL,
  `completed_orders` INT NULL,
  `cancelled_orders` INT NULL,
  `total_revenue` DECIMAL(10,2) NULL,
  `actual_revenue` DECIMAL(10,2) NULL,
  `refund_amount` DECIMAL(10,2) NULL,
  `total_users` INT NULL,
  `new_users` INT NULL,
  `active_users` INT NULL,
  `returning_users` INT NULL,
  `conversion_rate` DECIMAL(10,2) NULL,
  `avg_order_value` DECIMAL(10,2) NULL,
  `repurchase_rate` DECIMAL(10,2) NULL,
  `service_bookings` INT NULL,
  `service_completed` INT NULL,
  `service_satisfaction` DECIMAL(10,2) NULL,
  `product_views` INT NULL,
  `product_sales` INT NULL,
  `extra_metrics` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_business_metrics';

DROP TABLE IF EXISTS `analytics_chart_configs`;
CREATE TABLE IF NOT EXISTS `analytics_chart_configs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `chart_name` VARCHAR(255) NULL,
  `chart_code` VARCHAR(255) NULL,
  `chart_type` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `data_source` VARCHAR(255) NULL,
  `query_config` VARCHAR(255) NULL,
  `chart_config` VARCHAR(255) NULL,
  `drill_down_config` VARCHAR(255) NULL,
  `link_charts` VARCHAR(255) NULL,
  `refresh_interval` INT NULL,
  `cache_enabled` TINYINT(1) NULL,
  `cache_ttl` INT NULL,
  `is_public` TINYINT(1) NULL,
  `is_builtin` TINYINT(1) NULL,
  `status` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_chart_configs';

DROP TABLE IF EXISTS `analytics_daily_stats`;
CREATE TABLE IF NOT EXISTS `analytics_daily_stats` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `stat_date` DATE NULL,
  `stat_type` VARCHAR(255) NULL,
  `dimension_key` VARCHAR(255) NULL,
  `dimension_value` VARCHAR(255) NULL,
  `metric_name` VARCHAR(255) NULL,
  `metric_value` DECIMAL(10,2) NULL,
  `metric_count` BIGINT NULL,
  `metric_sum` DECIMAL(10,2) NULL,
  `metric_avg` DECIMAL(10,2) NULL,
  `metric_max` DECIMAL(10,2) NULL,
  `metric_min` DECIMAL(10,2) NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_daily_stats';

DROP TABLE IF EXISTS `analytics_dashboard_configs`;
CREATE TABLE IF NOT EXISTS `analytics_dashboard_configs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `dashboard_name` VARCHAR(255) NULL,
  `dashboard_code` VARCHAR(255) NULL,
  `dashboard_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `layout_config` VARCHAR(255) NULL,
  `chart_configs` VARCHAR(255) NULL,
  `filter_config` VARCHAR(255) NULL,
  `refresh_interval` INT NULL,
  `auto_refresh` TINYINT(1) NULL,
  `is_public` TINYINT(1) NULL,
  `is_default` TINYINT(1) NULL,
  `is_builtin` TINYINT(1) NULL,
  `status` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_dashboard_configs';

DROP TABLE IF EXISTS `analytics_data_source`;
CREATE TABLE IF NOT EXISTS `analytics_data_source` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `source_name` VARCHAR(255) NULL,
  `source_code` VARCHAR(255) NULL,
  `source_type` VARCHAR(255) NULL,
  `connection_config` VARCHAR(255) NULL,
  `table_name` VARCHAR(255) NULL,
  `query_fields` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `is_active` TINYINT(1) NULL,
  `sync_enabled` TINYINT(1) NULL,
  `sync_interval` INT NULL,
  `last_sync_time` DATETIME NULL,
  `sync_status` VARCHAR(255) NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_data_source';

DROP TABLE IF EXISTS `analytics_dimension`;
CREATE TABLE IF NOT EXISTS `analytics_dimension` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `dimension_name` VARCHAR(255) NULL,
  `dimension_code` VARCHAR(255) NULL,
  `dimension_type` VARCHAR(255) NULL,
  `business_domain` VARCHAR(255) NULL,
  `data_source` VARCHAR(255) NULL,
  `field_name` VARCHAR(255) NULL,
  `field_type` VARCHAR(255) NULL,
  `date_format` VARCHAR(255) NULL,
  `value_mapping` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `is_builtin` TINYINT(1) NULL,
  `is_active` TINYINT(1) NULL,
  `sort_order` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_dimension';

DROP TABLE IF EXISTS `analytics_event`;
CREATE TABLE IF NOT EXISTS `analytics_event` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `session_id` VARCHAR(255) NULL,
  `event_type` VARCHAR(255) NULL,
  `event_name` VARCHAR(255) NULL,
  `event_category` VARCHAR(255) NULL,
  `event_action` VARCHAR(255) NULL,
  `event_label` VARCHAR(255) NULL,
  `event_value` DECIMAL(10,2) NULL,
  `page_url` VARCHAR(255) NULL,
  `page_title` VARCHAR(255) NULL,
  `referrer_url` VARCHAR(255) NULL,
  `device_type` VARCHAR(255) NULL,
  `browser` VARCHAR(255) NULL,
  `browser_version` VARCHAR(255) NULL,
  `os` VARCHAR(255) NULL,
  `os_version` VARCHAR(255) NULL,
  `screen_resolution` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `geo_country` VARCHAR(255) NULL,
  `geo_province` VARCHAR(255) NULL,
  `geo_city` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `product_id` INT NULL,
  `service_id` INT NULL,
  `order_id` INT NULL,
  `custom_properties` VARCHAR(255) NULL,
  `utm_source` VARCHAR(255) NULL,
  `utm_medium` VARCHAR(255) NULL,
  `utm_campaign` VARCHAR(255) NULL,
  `utm_term` VARCHAR(255) NULL,
  `utm_content` VARCHAR(255) NULL,
  `event_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_event';

DROP TABLE IF EXISTS `analytics_funnel_stats`;
CREATE TABLE IF NOT EXISTS `analytics_funnel_stats` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `funnel_id` BIGINT NULL,
  `funnel_name` VARCHAR(255) NULL,
  `stat_date` DATE NULL,
  `step_name` VARCHAR(255) NULL,
  `step_order` INT NULL,
  `user_count` BIGINT NULL,
  `conversion_rate` DECIMAL(10,2) NULL,
  `drop_off_rate` DECIMAL(10,2) NULL,
  `avg_time_spent` INT NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_funnel_stats';

DROP TABLE IF EXISTS `analytics_hourly_stats`;
CREATE TABLE IF NOT EXISTS `analytics_hourly_stats` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `stat_time` DATETIME NULL,
  `stat_type` VARCHAR(255) NULL,
  `dimension_key` VARCHAR(255) NULL,
  `dimension_value` VARCHAR(255) NULL,
  `metric_name` VARCHAR(255) NULL,
  `metric_value` DECIMAL(10,2) NULL,
  `metric_count` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_hourly_stats';

DROP TABLE IF EXISTS `analytics_metric`;
CREATE TABLE IF NOT EXISTS `analytics_metric` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `metric_name` VARCHAR(255) NULL,
  `metric_code` VARCHAR(255) NULL,
  `metric_type` VARCHAR(255) NULL,
  `business_domain` VARCHAR(255) NULL,
  `calculation_type` VARCHAR(255) NULL,
  `calculation_formula` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `decimal_places` INT NULL,
  `description` VARCHAR(255) NULL,
  `data_source` VARCHAR(255) NULL,
  `field_name` VARCHAR(255) NULL,
  `aggregation_type` VARCHAR(255) NULL,
  `is_builtin` TINYINT(1) NULL,
  `is_active` TINYINT(1) NULL,
  `sort_order` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_metric';

DROP TABLE IF EXISTS `analytics_predictions`;
CREATE TABLE IF NOT EXISTS `analytics_predictions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `prediction_type` VARCHAR(255) NULL,
  `target_date` DATE NULL,
  `dimension_key` VARCHAR(255) NULL,
  `dimension_value` VARCHAR(255) NULL,
  `algorithm` VARCHAR(255) NULL,
  `predicted_value` DECIMAL(10,2) NULL,
  `confidence_lower` DECIMAL(10,2) NULL,
  `confidence_upper` DECIMAL(10,2) NULL,
  `confidence_level` DECIMAL(10,2) NULL,
  `accuracy_score` DECIMAL(10,2) NULL,
  `model_params` VARCHAR(255) NULL,
  `feature_importance` VARCHAR(255) NULL,
  `training_data_range` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_predictions';

DROP TABLE IF EXISTS `analytics_realtime_metrics`;
CREATE TABLE IF NOT EXISTS `analytics_realtime_metrics` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `metric_key` VARCHAR(255) NULL,
  `metric_value` DECIMAL(10,2) NULL,
  `metric_unit` VARCHAR(255) NULL,
  `trend_direction` VARCHAR(255) NULL,
  `trend_percentage` DECIMAL(10,2) NULL,
  `previous_value` DECIMAL(10,2) NULL,
  `data_time` DATETIME NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_realtime_metrics';

DROP TABLE IF EXISTS `analytics_report_config`;
CREATE TABLE IF NOT EXISTS `analytics_report_config` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `report_name` VARCHAR(255) NULL,
  `report_code` VARCHAR(255) NULL,
  `report_type` VARCHAR(255) NULL,
  `business_domain` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `dimensions` VARCHAR(255) NULL,
  `metrics` VARCHAR(255) NULL,
  `filters` VARCHAR(255) NULL,
  `chart_type` VARCHAR(255) NULL,
  `chart_config` VARCHAR(255) NULL,
  `data_source` VARCHAR(255) NULL,
  `sql_template` VARCHAR(255) NULL,
  `cache_enabled` TINYINT(1) NULL,
  `cache_ttl` INT NULL,
  `refresh_interval` INT NULL,
  `is_public` TINYINT(1) NULL,
  `is_builtin` TINYINT(1) NULL,
  `status` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_by` BIGINT NULL,
  `creator_name` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `view_count` INT NULL,
  `remark` VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_report_config';

DROP TABLE IF EXISTS `analytics_report_fields`;
CREATE TABLE IF NOT EXISTS `analytics_report_fields` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `report_id` BIGINT NULL,
  `field_name` VARCHAR(255) NULL,
  `field_label` VARCHAR(255) NULL,
  `field_type` VARCHAR(255) NULL,
  `data_type` VARCHAR(255) NULL,
  `format_pattern` VARCHAR(255) NULL,
  `aggregation_type` VARCHAR(255) NULL,
  `is_dimension` TINYINT(1) NULL,
  `is_metric` TINYINT(1) NULL,
  `is_required` TINYINT(1) NULL,
  `is_sortable` TINYINT(1) NULL,
  `is_filterable` TINYINT(1) NULL,
  `sort_order` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_report_fields';

DROP TABLE IF EXISTS `analytics_report_logs`;
CREATE TABLE IF NOT EXISTS `analytics_report_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `report_id` BIGINT NULL,
  `report_name` VARCHAR(255) NULL,
  `execution_type` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `duration_ms` BIGINT NULL,
  `status` VARCHAR(255) NULL,
  `row_count` INT NULL,
  `file_path` VARCHAR(255) NULL,
  `file_size` BIGINT NULL,
  `error_message` VARCHAR(255) NULL,
  `executed_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_report_logs';

DROP TABLE IF EXISTS `analytics_service_stats`;
CREATE TABLE IF NOT EXISTS `analytics_service_stats` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `stat_date` DATE NULL,
  `service_id` BIGINT NULL,
  `service_name` VARCHAR(255) NULL,
  `category_id` BIGINT NULL,
  `shop_id` BIGINT NULL,
  `view_count` INT NULL,
  `booking_count` INT NULL,
  `completed_count` INT NULL,
  `cancel_count` INT NULL,
  `no_show_count` INT NULL,
  `total_revenue` DECIMAL(10,2) NULL,
  `avg_rating` DECIMAL(10,2) NULL,
  `review_count` INT NULL,
  `avg_duration` INT NULL,
  `on_time_rate` DECIMAL(10,2) NULL,
  `customer_satisfaction` DECIMAL(10,2) NULL,
  `repeat_booking_rate` DECIMAL(10,2) NULL,
  `peak_hours` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_service_stats';

DROP TABLE IF EXISTS `analytics_user_behavior`;
CREATE TABLE IF NOT EXISTS `analytics_user_behavior` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL,
  `behavior_date` DATE NULL,
  `page_views` INT NULL,
  `unique_page_views` INT NULL,
  `session_count` INT NULL,
  `avg_session_duration` INT NULL,
  `bounce_rate` DECIMAL(10,2) NULL,
  `login_count` INT NULL,
  `search_count` INT NULL,
  `favorite_count` INT NULL,
  `cart_count` INT NULL,
  `order_count` INT NULL,
  `order_amount` DECIMAL(10,2) NULL,
  `service_book_count` INT NULL,
  `devices` VARCHAR(255) NULL,
  `channels` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='analytics_user_behavior';

DROP TABLE IF EXISTS `recommendation_result`;
CREATE TABLE IF NOT EXISTS `recommendation_result` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `strategy_id` INT NULL,
  `recommend_type` VARCHAR(255) NULL,
  `recommend_item_id` INT NULL,
  `recommend_item_type` VARCHAR(255) NULL,
  `score` DECIMAL(10,2) NULL,
  `rank_position` INT NULL,
  `reason` VARCHAR(255) NULL,
  `is_exposed` TINYINT(1) NULL,
  `exposed_at` DATETIME NULL,
  `is_clicked` TINYINT(1) NULL,
  `clicked_at` DATETIME NULL,
  `is_converted` TINYINT(1) NULL,
  `converted_at` DATETIME NULL,
  `conversion_type` VARCHAR(255) NULL,
  `conversion_order_id` INT NULL,
  `conversion_amount` DECIMAL(10,2) NULL,
  `dwell_time_seconds` INT NULL,
  `scene` VARCHAR(255) NULL,
  `device_type` VARCHAR(255) NULL,
  `batch_id` VARCHAR(255) NULL,
  `algorithm_version` VARCHAR(255) NULL,
  `feature_vector` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='recommendation_result';

DROP TABLE IF EXISTS `recommendation_strategy`;
CREATE TABLE IF NOT EXISTS `recommendation_strategy` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `strategy_name` VARCHAR(255) NULL,
  `strategy_code` VARCHAR(255) NULL,
  `strategy_type` VARCHAR(255) NULL,
  `algorithm_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `config_json` VARCHAR(255) NULL,
  `weight` DECIMAL(10,2) NULL,
  `priority` INT NULL,
  `status` VARCHAR(255) NULL,
  `is_default` TINYINT(1) NULL,
  `target_segment_id` INT NULL,
  `apply_scene` VARCHAR(255) NULL,
  `min_score_threshold` DECIMAL(10,2) NULL,
  `max_recommend_count` INT NULL,
  `enable_diversity` TINYINT(1) NULL,
  `diversity_factor` DECIMAL(10,2) NULL,
  `enable_fallback` TINYINT(1) NULL,
  `fallback_strategy_id` INT NULL,
  `ab_test_enabled` TINYINT(1) NULL,
  `ab_test_ratio` DECIMAL(10,2) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='recommendation_strategy';

DROP TABLE IF EXISTS `segment_rule`;
CREATE TABLE IF NOT EXISTS `segment_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `segment_id` INT NULL,
  `rule_name` VARCHAR(255) NULL,
  `rule_type` VARCHAR(255) NULL,
  `field_name` VARCHAR(255) NULL,
  `operator` VARCHAR(255) NULL,
  `field_value` VARCHAR(255) NULL,
  `logic_operator` VARCHAR(255) NULL,
  `parent_rule_id` INT NULL,
  `priority` INT NULL,
  `status` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='segment_rule';

DROP TABLE IF EXISTS `user_segment`;
CREATE TABLE IF NOT EXISTS `user_segment` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `segment_name` VARCHAR(255) NULL,
  `segment_code` VARCHAR(255) NULL,
  `segment_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `user_count` INT NULL,
  `status` VARCHAR(255) NULL,
  `is_dynamic` TINYINT(1) NULL,
  `refresh_frequency` VARCHAR(255) NULL,
  `last_refresh_time` DATETIME NULL,
  `next_refresh_time` DATETIME NULL,
  `color_code` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='user_segment';

DROP TABLE IF EXISTS `api_application`;
CREATE TABLE IF NOT EXISTS `api_application` (
  `id` INT NULL,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `app_type` VARCHAR(255) NULL,
  `owner_id` INT NULL,
  `owner_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `callback_url` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `website` VARCHAR(255) NULL,
  `contact_name` VARCHAR(255) NULL,
  `contact_email` VARCHAR(255) NULL,
  `contact_phone` VARCHAR(255) NULL,
  `auditor_id` INT NULL,
  `audited_at` DATETIME NULL,
  `audit_remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='api_application';

DROP TABLE IF EXISTS `api_call_log`;
CREATE TABLE IF NOT EXISTS `api_call_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `api_key_id` BIGINT NULL,
  `access_key` VARCHAR(255) NULL,
  `request_id` VARCHAR(255) NULL,
  `request_method` VARCHAR(255) NULL,
  `request_path` VARCHAR(255) NULL,
  `request_params` VARCHAR(255) NULL,
  `request_body` VARCHAR(255) NULL,
  `response_code` INT NULL,
  `response_body` VARCHAR(255) NULL,
  `response_time` BIGINT NULL,
  `duration` BIGINT NULL,
  `client_ip` VARCHAR(255) NULL,
  `user_agent` VARCHAR(255) NULL,
  `error_message` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='api_call_log';

DROP TABLE IF EXISTS `api_key`;
CREATE TABLE IF NOT EXISTS `api_key` (
  `id` INT NULL,
  `app_id` INT NULL,
  `access_key` VARCHAR(255) NULL,
  `secret_key` VARCHAR(255) NULL,
  `key_name` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `expires_at` DATETIME NULL,
  `last_used_at` DATETIME NULL,
  `ip_whitelist` VARCHAR(255) NULL,
  `daily_limit` INT NULL,
  `rate_limit` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='api_key';

DROP TABLE IF EXISTS `api_permission`;
CREATE TABLE IF NOT EXISTS `api_permission` (
  `id` INT NULL,
  `app_id` INT NULL,
  `api_path` VARCHAR(255) NULL,
  `api_name` VARCHAR(255) NULL,
  `permission_type` VARCHAR(255) NULL,
  `enabled` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='api_permission';

DROP TABLE IF EXISTS `sdk_version`;
CREATE TABLE IF NOT EXISTS `sdk_version` (
  `id` INT NULL,
  `sdk_name` VARCHAR(255) NULL,
  `version` VARCHAR(255) NULL,
  `language` VARCHAR(255) NULL,
  `download_url` VARCHAR(255) NULL,
  `doc_url` VARCHAR(255) NULL,
  `changelog` VARCHAR(255) NULL,
  `is_latest` TINYINT(1) NULL,
  `enabled` TINYINT(1) NULL,
  `released_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='sdk_version';

DROP TABLE IF EXISTS `webhook_event`;
CREATE TABLE IF NOT EXISTS `webhook_event` (
  `id` INT NULL,
  `subscription_id` INT NULL,
  `event_type` VARCHAR(255) NULL,
  `event_data` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `http_status` INT NULL,
  `response_body` VARCHAR(255) NULL,
  `retry_count` INT NULL,
  `max_retries` INT NULL,
  `next_retry_at` DATETIME NULL,
  `sent_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='webhook_event';

DROP TABLE IF EXISTS `webhook_subscription`;
CREATE TABLE IF NOT EXISTS `webhook_subscription` (
  `id` INT NULL,
  `app_id` INT NULL,
  `event_type` VARCHAR(255) NULL,
  `callback_url` VARCHAR(255) NULL,
  `secret` VARCHAR(255) NULL,
  `enabled` TINYINT(1) NULL,
  `retry_count` INT NULL,
  `timeout_seconds` INT NULL,
  `last_triggered_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='webhook_subscription';

DROP TABLE IF EXISTS `api_access_log`;
CREATE TABLE IF NOT EXISTS `api_access_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `access_key` VARCHAR(255) NULL,
  `api_path` VARCHAR(255) NULL,
  `method` VARCHAR(255) NULL,
  `status_code` INT NULL,
  `response_time` BIGINT NULL,
  `ip_address` VARCHAR(255) NULL,
  `request_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='api_access_log';

DROP TABLE IF EXISTS `api_rate_limit`;
CREATE TABLE IF NOT EXISTS `api_rate_limit` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `access_key` VARCHAR(255) NULL,
  `api_path` VARCHAR(255) NULL,
  `request_count` INT NULL,
  `window_start` DATETIME NULL,
  `window_end` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='api_rate_limit';

DROP TABLE IF EXISTS `appointment_rule`;
CREATE TABLE IF NOT EXISTS `appointment_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rule_name` VARCHAR(255) NULL,
  `rule_type` VARCHAR(255) NULL,
  `min_advance_time` INT NULL,
  `max_advance_time` INT NULL,
  `cancel_deadline` INT NULL,
  `cancel_penalty_rate` DECIMAL(10,2) NULL,
  `auto_confirm_timeout` INT NULL,
  `auto_complete_timeout` INT NULL,
  `time_slot_duration` INT NULL,
  `max_appointments_per_slot` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='appointment_rule';

DROP TABLE IF EXISTS `approval_history`;
CREATE TABLE IF NOT EXISTS `approval_history` (
  `id` BIGINT NULL,
  `workflow_id` BIGINT NULL,
  `node_order` INT NULL,
  `node_name` VARCHAR(255) NULL,
  `operator_id` BIGINT NULL,
  `operator_name` VARCHAR(255) NULL,
  `action` VARCHAR(255) NULL,
  `comment` VARCHAR(255) NULL,
  `operated_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='approval_history';

DROP TABLE IF EXISTS `approval_workflow`;
CREATE TABLE IF NOT EXISTS `approval_workflow` (
  `id` BIGINT NULL,
  `workflow_no` VARCHAR(255) NULL,
  `type` VARCHAR(50) NULL,
  `title` VARCHAR(255) NULL,
  `applicant_id` BIGINT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `reason` VARCHAR(255) NULL,
  `business_id` BIGINT NULL,
  `business_type` VARCHAR(255) NULL,
  `attachment_urls` VARCHAR(255) NULL,
  `current_node_id` BIGINT NULL,
  `current_node_name` VARCHAR(255) NULL,
  `current_approver_id` BIGINT NULL,
  `current_approver_name` VARCHAR(255) NULL,
  `status` VARCHAR(50) NULL,
  `urgency_level` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `finished_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='approval_workflow';

DROP TABLE IF EXISTS `auction_bid`;
CREATE TABLE IF NOT EXISTS `auction_bid` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT NULL,
  `user_id` INT NULL,
  `bid_amount` DECIMAL(10,2) NULL,
  `order_id` INT NULL,
  `payment_deadline` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='auction_bid';

DROP TABLE IF EXISTS `audit_api_log`;
CREATE TABLE IF NOT EXISTS `audit_api_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `request_id` VARCHAR(255) NULL,
  `request_url` VARCHAR(255) NULL,
  `request_method` VARCHAR(255) NULL,
  `request_params` VARCHAR(255) NULL,
  `request_headers` VARCHAR(255) NULL,
  `response_code` INT NULL,
  `response_body` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `user_type` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `ip_location` VARCHAR(255) NULL,
  `user_agent` VARCHAR(255) NULL,
  `execution_time` INT NULL,
  `request_time` DATETIME NULL,
  `is_blocked` TINYINT(1) NULL,
  `block_reason` VARCHAR(255) NULL,
  `is_crawler` TINYINT(1) NULL,
  `crawler_type` VARCHAR(255) NULL,
  `rate_limit_key` VARCHAR(255) NULL,
  `rate_limit_count` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='audit_api_log';

DROP TABLE IF EXISTS `audit_ip_blacklist`;
CREATE TABLE IF NOT EXISTS `audit_ip_blacklist` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `ip_address` VARCHAR(255) NULL,
  `ip_range` VARCHAR(255) NULL,
  `block_type` VARCHAR(255) NULL,
  `block_reason` VARCHAR(255) NULL,
  `block_level` VARCHAR(255) NULL,
  `related_event` VARCHAR(255) NULL,
  `evidence_data` VARCHAR(255) NULL,
  `enabled` TINYINT(1) NULL,
  `expire_at` DATETIME NULL,
  `hit_count` INT NULL,
  `operator_id` INT NULL,
  `operator_name` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='audit_ip_blacklist';

DROP TABLE IF EXISTS `audit_login_log`;
CREATE TABLE IF NOT EXISTS `audit_login_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `username` VARCHAR(255) NULL,
  `user_type` VARCHAR(255) NULL,
  `login_time` DATETIME NULL,
  `login_ip` VARCHAR(255) NULL,
  `login_location` VARCHAR(255) NULL,
  `login_result` VARCHAR(255) NULL,
  `failure_reason` VARCHAR(255) NULL,
  `device_type` VARCHAR(255) NULL,
  `device_info` VARCHAR(255) NULL,
  `browser_info` VARCHAR(255) NULL,
  `os_info` VARCHAR(255) NULL,
  `session_id` VARCHAR(255) NULL,
  `is_abnormal` TINYINT(1) NULL,
  `abnormal_type` VARCHAR(255) NULL,
  `is_first_login` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='audit_login_log';

DROP TABLE IF EXISTS `audit_operation_log`;
CREATE TABLE IF NOT EXISTS `audit_operation_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `operator_id` INT NULL,
  `operator_name` VARCHAR(255) NULL,
  `operation_type` VARCHAR(255) NULL,
  `operation_module` VARCHAR(255) NULL,
  `operation_target_id` INT NULL,
  `operation_target_name` VARCHAR(255) NULL,
  `operation_description` VARCHAR(255) NULL,
  `request_url` VARCHAR(255) NULL,
  `request_method` VARCHAR(255) NULL,
  `request_params` VARCHAR(255) NULL,
  `response_code` INT NULL,
  `before_data` VARCHAR(255) NULL,
  `after_data` VARCHAR(255) NULL,
  `diff_data` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `ip_location` VARCHAR(255) NULL,
  `user_agent` VARCHAR(255) NULL,
  `session_id` VARCHAR(255) NULL,
  `execution_time` INT NULL,
  `status` VARCHAR(255) NULL,
  `error_message` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='audit_operation_log';

DROP TABLE IF EXISTS `audit_rate_limit_config`;
CREATE TABLE IF NOT EXISTS `audit_rate_limit_config` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rule_name` VARCHAR(255) NULL,
  `rule_type` VARCHAR(255) NULL,
  `api_pattern` VARCHAR(255) NULL,
  `limit_key` VARCHAR(255) NULL,
  `limit_window` INT NULL,
  `limit_count` INT NULL,
  `limit_action` VARCHAR(255) NULL,
  `block_duration` INT NULL,
  `enabled` TINYINT(1) NULL,
  `priority` INT NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='audit_rate_limit_config';

DROP TABLE IF EXISTS `audit_security_alert`;
CREATE TABLE IF NOT EXISTS `audit_security_alert` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `alert_type` VARCHAR(255) NULL,
  `alert_level` VARCHAR(255) NULL,
  `alert_title` VARCHAR(255) NULL,
  `alert_content` VARCHAR(255) NULL,
  `alert_source` VARCHAR(255) NULL,
  `related_user_id` INT NULL,
  `related_ip` VARCHAR(255) NULL,
  `related_request_id` VARCHAR(255) NULL,
  `evidence_data` VARCHAR(255) NULL,
  `notification_sent` TINYINT(1) NULL,
  `notification_time` DATETIME NULL,
  `notification_methods` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handle_result` VARCHAR(255) NULL,
  `handled_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='audit_security_alert';

DROP TABLE IF EXISTS `bi_alert_action`;
CREATE TABLE IF NOT EXISTS `bi_alert_action` (
  `id` BIGINT NULL,
  `alert_log_id` BIGINT NULL,
  `alert_rule_id` BIGINT NULL,
  `action_type` VARCHAR(255) NULL,
  `target_type` VARCHAR(255) NULL,
  `target_id` BIGINT NULL,
  `before_status` VARCHAR(255) NULL,
  `after_status` VARCHAR(255) NULL,
  `action_params` VARCHAR(255) NULL,
  `action_reason` VARCHAR(255) NULL,
  `executor_id` BIGINT NULL,
  `executor_name` VARCHAR(255) NULL,
  `execute_time` DATETIME NULL,
  `is_confirmed` TINYINT(1) NULL,
  `confirmer_id` BIGINT NULL,
  `confirm_time` DATETIME NULL,
  `is_undone` TINYINT(1) NULL,
  `undoer_id` BIGINT NULL,
  `undo_time` DATETIME NULL,
  `undo_reason` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `create_time` DATETIME NULL,
  `update_time` DATETIME NULL,
  `version` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='bi_alert_action';

DROP TABLE IF EXISTS `bi_alert_log`;
CREATE TABLE IF NOT EXISTS `bi_alert_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rule_id` BIGINT NULL,
  `alert_code` VARCHAR(255) NULL,
  `alert_level` VARCHAR(255) NULL,
  `metric_code` VARCHAR(255) NULL,
  `metric_value` DECIMAL(10,2) NULL,
  `threshold_value` DECIMAL(10,2) NULL,
  `alert_content` VARCHAR(255) NULL,
  `alert_data` VARCHAR(255) NULL,
  `notification_status` VARCHAR(255) NULL,
  `notification_result` VARCHAR(255) NULL,
  `is_processed` TINYINT(1) NULL,
  `processed_by` BIGINT NULL,
  `processed_time` DATETIME NULL,
  `process_remark` VARCHAR(255) NULL,
  `triggered_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='bi_alert_log';

DROP TABLE IF EXISTS `bi_alert_rule`;
CREATE TABLE IF NOT EXISTS `bi_alert_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rule_code` VARCHAR(255) NULL,
  `rule_name` VARCHAR(255) NULL,
  `rule_type` VARCHAR(255) NULL,
  `business_domain` VARCHAR(255) NULL,
  `metric_code` VARCHAR(255) NULL,
  `condition_type` VARCHAR(255) NULL,
  `threshold_value` DECIMAL(10,2) NULL,
  `threshold_min` DECIMAL(10,2) NULL,
  `threshold_max` DECIMAL(10,2) NULL,
  `comparison_period` VARCHAR(255) NULL,
  `comparison_ratio` DECIMAL(10,2) NULL,
  `alert_level` VARCHAR(255) NULL,
  `alert_frequency` VARCHAR(255) NULL,
  `check_interval` INT NULL,
  `effective_time_start` VARCHAR(255) NULL,
  `effective_time_end` VARCHAR(255) NULL,
  `effective_days` VARCHAR(255) NULL,
  `notification_channels` VARCHAR(255) NULL,
  `notification_recipients` VARCHAR(255) NULL,
  `alert_template` VARCHAR(255) NULL,
  `callback_url` VARCHAR(255) NULL,
  `is_active` TINYINT(1) NULL,
  `trigger_count` BIGINT NULL,
  `last_trigger_time` DATETIME NULL,
  `description` VARCHAR(255) NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='bi_alert_rule';

DROP TABLE IF EXISTS `bi_collection_log`;
CREATE TABLE IF NOT EXISTS `bi_collection_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `task_id` BIGINT NULL,
  `collection_type` VARCHAR(255) NULL,
  `source_type` VARCHAR(255) NULL,
  `source_config` VARCHAR(255) NULL,
  `target_table` VARCHAR(255) NULL,
  `collection_start_time` DATETIME NULL,
  `collection_end_time` DATETIME NULL,
  `record_count` BIGINT NULL,
  `success_count` BIGINT NULL,
  `failed_count` BIGINT NULL,
  `data_size` BIGINT NULL,
  `collection_status` VARCHAR(255) NULL,
  `error_message` VARCHAR(255) NULL,
  `warning_message` VARCHAR(255) NULL,
  `execution_log` VARCHAR(255) NULL,
  `collected_by` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='bi_collection_log';

DROP TABLE IF EXISTS `bi_collection_task`;
CREATE TABLE IF NOT EXISTS `bi_collection_task` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `task_code` VARCHAR(255) NULL,
  `task_name` VARCHAR(255) NULL,
  `task_type` VARCHAR(255) NULL,
  `business_domain` VARCHAR(255) NULL,
  `source_type` VARCHAR(255) NULL,
  `source_config` VARCHAR(255) NULL,
  `target_table` VARCHAR(255) NULL,
  `target_config` VARCHAR(255) NULL,
  `field_mapping` VARCHAR(255) NULL,
  `transform_rules` VARCHAR(255) NULL,
  `schedule_type` VARCHAR(255) NULL,
  `cron_expression` VARCHAR(255) NULL,
  `schedule_interval` INT NULL,
  `last_execution_time` DATETIME NULL,
  `next_execution_time` DATETIME NULL,
  `timeout_seconds` INT NULL,
  `retry_count` INT NULL,
  `max_retry_count` INT NULL,
  `retry_interval` INT NULL,
  `is_active` TINYINT(1) NULL,
  `is_running` TINYINT(1) NULL,
  `execution_count` BIGINT NULL,
  `success_count` BIGINT NULL,
  `failed_count` BIGINT NULL,
  `total_records` BIGINT NULL,
  `owner_type` VARCHAR(255) NULL,
  `owner_id` BIGINT NULL,
  `notification_config` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='bi_collection_task';

DROP TABLE IF EXISTS `bi_data_warehouse`;
CREATE TABLE IF NOT EXISTS `bi_data_warehouse` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `warehouse_code` VARCHAR(255) NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `data_type` VARCHAR(255) NULL,
  `business_domain` VARCHAR(255) NULL,
  `metric_date` DATE NULL,
  `metric_period` VARCHAR(255) NULL,
  `dimension_values` VARCHAR(255) NULL,
  `metric_values` VARCHAR(255) NULL,
  `data_source` VARCHAR(255) NULL,
  `version` INT NULL,
  `is_latest` TINYINT(1) NULL,
  `collection_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='bi_data_warehouse';

DROP TABLE IF EXISTS `bi_merchant_weight`;
CREATE TABLE IF NOT EXISTS `bi_merchant_weight` (
  `id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `merchant_name` VARCHAR(255) NULL,
  `base_weight` DECIMAL(10,2) NULL,
  `dynamic_weight` DECIMAL(10,2) NULL,
  `total_weight` DECIMAL(10,2) NULL,
  `weight_level` VARCHAR(255) NULL,
  `service_score` DECIMAL(10,2) NULL,
  `satisfaction_score` DECIMAL(10,2) NULL,
  `fulfillment_rate` DECIMAL(10,2) NULL,
  `complaint_rate` DECIMAL(10,2) NULL,
  `violation_count` INT NULL,
  `is_demoted` TINYINT(1) NULL,
  `demote_reason` VARCHAR(255) NULL,
  `demote_time` DATETIME NULL,
  `expected_recover_time` DATETIME NULL,
  `is_restricted` TINYINT(1) NULL,
  `restrict_reason` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `create_time` DATETIME NULL,
  `update_time` DATETIME NULL,
  `updater_id` BIGINT NULL,
  `version` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='bi_merchant_weight';

DROP TABLE IF EXISTS `bi_recommendation`;
CREATE TABLE IF NOT EXISTS `bi_recommendation` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `recommendation_code` VARCHAR(255) NULL,
  `recommendation_type` VARCHAR(255) NULL,
  `business_domain` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `suggestion` VARCHAR(255) NULL,
  `priority` INT NULL,
  `priority_level` VARCHAR(255) NULL,
  `expected_impact` VARCHAR(255) NULL,
  `implementation_difficulty` VARCHAR(255) NULL,
  `related_data` VARCHAR(255) NULL,
  `generated_at` DATETIME NULL,
  `expires_at` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `feedback` VARCHAR(255) NULL,
  `feedback_at` DATETIME NULL,
  `adopted_at` DATETIME NULL,
  `adopted_by` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='bi_recommendation';

DROP TABLE IF EXISTS `bi_report`;
CREATE TABLE IF NOT EXISTS `bi_report` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `report_code` VARCHAR(255) NULL,
  `report_name` VARCHAR(255) NULL,
  `report_type` VARCHAR(255) NULL,
  `business_domain` VARCHAR(255) NULL,
  `template_id` BIGINT NULL,
  `report_config` VARCHAR(255) NULL,
  `data_source_config` VARCHAR(255) NULL,
  `metric_codes` VARCHAR(255) NULL,
  `dimension_codes` VARCHAR(255) NULL,
  `filter_config` VARCHAR(255) NULL,
  `chart_config` VARCHAR(255) NULL,
  `refresh_interval` INT NULL,
  `is_public` TINYINT(1) NULL,
  `is_default` TINYINT(1) NULL,
  `owner_type` VARCHAR(255) NULL,
  `owner_id` BIGINT NULL,
  `view_roles` VARCHAR(255) NULL,
  `edit_roles` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `view_count` BIGINT NULL,
  `description` VARCHAR(255) NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='bi_report';

DROP TABLE IF EXISTS `bi_report_template`;
CREATE TABLE IF NOT EXISTS `bi_report_template` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `template_code` VARCHAR(255) NULL,
  `template_name` VARCHAR(255) NULL,
  `template_type` VARCHAR(255) NULL,
  `business_domain` VARCHAR(255) NULL,
  `template_config` VARCHAR(255) NULL,
  `default_metrics` VARCHAR(255) NULL,
  `default_dimensions` VARCHAR(255) NULL,
  `default_filters` VARCHAR(255) NULL,
  `preview_image` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `version` VARCHAR(255) NULL,
  `is_builtin` TINYINT(1) NULL,
  `is_active` TINYINT(1) NULL,
  `usage_count` BIGINT NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='bi_report_template';

DROP TABLE IF EXISTS `category_access_rule`;
CREATE TABLE IF NOT EXISTS `category_access_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `category_type` VARCHAR(255) NULL,
  `category_id` INT NULL,
  `rule_type` VARCHAR(255) NULL,
  `rule_name` VARCHAR(255) NULL,
  `rule_description` VARCHAR(255) NULL,
  `required_materials` VARCHAR(50) NULL,
  `is_mandatory` INT NULL,
  `sort_order` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='category_access_rule';

DROP TABLE IF EXISTS `category_attribute`;
CREATE TABLE IF NOT EXISTS `category_attribute` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `category_type` VARCHAR(255) NULL,
  `category_id` INT NULL,
  `attribute_name` VARCHAR(255) NULL,
  `attribute_type` VARCHAR(255) NULL,
  `attribute_values` VARCHAR(50) NULL,
  `default_value` VARCHAR(255) NULL,
  `is_required` INT NULL,
  `is_searchable` INT NULL,
  `sort_order` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='category_attribute';

DROP TABLE IF EXISTS `category_operation_log`;
CREATE TABLE IF NOT EXISTS `category_operation_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `operator_id` INT NULL,
  `operator_type` VARCHAR(255) NULL,
  `operation_type` VARCHAR(255) NULL,
  `target_type` VARCHAR(255) NULL,
  `target_id` INT NULL,
  `ip_address` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='category_operation_log';

DROP TABLE IF EXISTS `product_category`;
CREATE TABLE IF NOT EXISTS `product_category` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `parent_id` INT NULL,
  `level` INT NULL,
  `name` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `status` VARCHAR(255) NULL,
  `is_leaf` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_category';

DROP TABLE IF EXISTS `service_category`;
CREATE TABLE IF NOT EXISTS `service_category` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `parent_id` INT NULL,
  `level` INT NULL,
  `name` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `status` VARCHAR(255) NULL,
  `is_leaf` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='service_category';

DROP TABLE IF EXISTS `service_template`;
CREATE TABLE IF NOT EXISTS `service_template` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `template_name` VARCHAR(255) NULL,
  `category_id` INT NULL,
  `description` VARCHAR(255) NULL,
  `base_price` DECIMAL(10,2) NULL,
  `base_duration` INT NULL,
  `template_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='service_template';

DROP TABLE IF EXISTS `service_template_item`;
CREATE TABLE IF NOT EXISTS `service_template_item` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `template_id` INT NULL,
  `item_name` VARCHAR(255) NULL,
  `item_description` VARCHAR(255) NULL,
  `price_adjustment` DECIMAL(10,2) NULL,
  `duration_adjustment` INT NULL,
  `is_optional` INT NULL,
  `sort_order` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='service_template_item';

DROP TABLE IF EXISTS `chatbot_log`;
CREATE TABLE IF NOT EXISTS `chatbot_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL,
  `session_id` VARCHAR(255) NULL,
  `question` VARCHAR(255) NULL,
  `intent` VARCHAR(255) NULL,
  `intent_confidence` DOUBLE NULL,
  `response` VARCHAR(255) NULL,
  `query_result` VARCHAR(255) NULL,
  `is_escalated` TINYINT(1) NULL,
  `attempt_count` INT NULL,
  `status` VARCHAR(255) NULL,
  `feedback` VARCHAR(255) NULL,
  `feedback_rating` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='chatbot_log';

DROP TABLE IF EXISTS `cold_chain_monitor`;
CREATE TABLE IF NOT EXISTS `cold_chain_monitor` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `purchase_order_id` BIGINT NULL,
  `logistics_no` VARCHAR(255) NULL,
  `logistics_provider_id` BIGINT NULL,
  `product_id` BIGINT NULL,
  `product_name` VARCHAR(255) NULL,
  `sensor_id` VARCHAR(255) NULL,
  `current_temperature` DECIMAL(10,2) NULL,
  `min_required_temp` DECIMAL(10,2) NULL,
  `max_required_temp` DECIMAL(10,2) NULL,
  `temperature_status` INT NULL,
  `humidity` DECIMAL(10,2) NULL,
  `min_required_humidity` DECIMAL(10,2) NULL,
  `max_required_humidity` DECIMAL(10,2) NULL,
  `humidity_status` INT NULL,
  `location` VARCHAR(255) NULL,
  `transport_status` INT NULL,
  `shipment_time` DATETIME NULL,
  `estimated_arrival` DATETIME NULL,
  `actual_arrival` DATETIME NULL,
  `warning_status` INT NULL,
  `warning_time` DATETIME NULL,
  `warning_handle_status` INT NULL,
  `warning_handle_remark` VARCHAR(255) NULL,
  `monitor_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='cold_chain_monitor';

DROP TABLE IF EXISTS `commission_settlement`;
CREATE TABLE IF NOT EXISTS `commission_settlement` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `settlement_no` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `cycle_type` INT NULL,
  `cycle_start_date` DATETIME NULL,
  `cycle_end_date` DATETIME NULL,
  `total_orders` INT NULL,
  `total_order_amount` DECIMAL(10,2) NULL,
  `refund_orders` INT NULL,
  `total_refund_amount` DECIMAL(10,2) NULL,
  `total_commission` DECIMAL(10,2) NULL,
  `platform_fee` DECIMAL(10,2) NULL,
  `activity_subsidy` DECIMAL(10,2) NULL,
  `penalty_amount` DECIMAL(10,2) NULL,
  `other_deduction` DECIMAL(10,2) NULL,
  `actual_settlement_amount` DECIMAL(10,2) NULL,
  `settlement_status` INT NULL,
  `settlement_time` DATETIME NULL,
  `settlement_method` INT NULL,
  `bank_name` VARCHAR(255) NULL,
  `bank_account` VARCHAR(255) NULL,
  `account_name` VARCHAR(255) NULL,
  `transfer_voucher` VARCHAR(255) NULL,
  `auditor_id` BIGINT NULL,
  `audit_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='commission_settlement';

DROP TABLE IF EXISTS `platform_compliance_policy`;
CREATE TABLE IF NOT EXISTS `platform_compliance_policy` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `policy_name` VARCHAR(255) NULL,
  `policy_code` VARCHAR(255) NULL,
  `policy_type` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `version` VARCHAR(255) NULL,
  `previous_version` VARCHAR(255) NULL,
  `change_log` VARCHAR(255) NULL,
  `effective_date` DATE NULL,
  `expiry_date` DATE NULL,
  `is_mandatory` TINYINT(1) NULL,
  `apply_scope` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `publish_time` DATETIME NULL,
  `published_at` DATETIME NULL,
  `published_by` INT NULL,
  `sort_order` INT NULL,
  `audit_time` DATETIME NULL,
  `auditor_id` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_compliance_policy';

DROP TABLE IF EXISTS `config_audit`;
CREATE TABLE IF NOT EXISTS `config_audit` (
  `id` BIGINT NULL,
  `config_id` INT NULL,
  `config_key` VARCHAR(255) NULL,
  `audit_type` VARCHAR(255) NULL,
  `old_value` VARCHAR(255) NULL,
  `new_value` VARCHAR(255) NULL,
  `audit_reason` VARCHAR(255) NULL,
  `audit_status` VARCHAR(255) NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `applied_at` DATETIME NULL,
  `auditor_id` INT NULL,
  `auditor_name` VARCHAR(255) NULL,
  `audited_at` DATETIME NULL,
  `audit_comment` VARCHAR(255) NULL,
  `reject_reason` VARCHAR(255) NULL,
  `priority` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='config_audit';

DROP TABLE IF EXISTS `config_history`;
CREATE TABLE IF NOT EXISTS `config_history` (
  `id` BIGINT NULL,
  `config_id` INT NULL,
  `config_key` VARCHAR(255) NULL,
  `old_value` VARCHAR(255) NULL,
  `new_value` VARCHAR(255) NULL,
  `change_type` VARCHAR(255) NULL,
  `change_reason` VARCHAR(255) NULL,
  `change_source` VARCHAR(255) NULL,
  `version` INT NULL,
  `changed_by` INT NULL,
  `changed_by_name` VARCHAR(255) NULL,
  `changed_at` DATETIME NULL,
  `ip_address` VARCHAR(255) NULL,
  `user_agent` VARCHAR(255) NULL,
  `rollback_from_id` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='config_history';

DROP TABLE IF EXISTS `config_item`;
CREATE TABLE IF NOT EXISTS `config_item` (
  `id` INT NULL,
  `config_key` VARCHAR(255) NULL,
  `config_value` VARCHAR(255) NULL,
  `config_name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `config_group` VARCHAR(255) NULL,
  `config_type` VARCHAR(255) NULL,
  `default_value` VARCHAR(255) NULL,
  `is_encrypted` INT NULL,
  `is_enabled` INT NULL,
  `is_readonly` INT NULL,
  `need_audit` INT NULL,
  `sort_order` INT NULL,
  `validation_rule` VARCHAR(255) NULL,
  `options` VARCHAR(255) NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_by` INT NULL,
  `updated_at` DATETIME NULL,
  `remark` VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='config_item';

DROP TABLE IF EXISTS `config_center`;
CREATE TABLE IF NOT EXISTS `config_center` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `config_key` VARCHAR(255) NULL,
  `config_value` VARCHAR(255) NULL,
  `config_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `module` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `version` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` VARCHAR(255) NULL,
  `updated_by` VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='config_center';

DROP TABLE IF EXISTS `knowledge_category`;
CREATE TABLE IF NOT EXISTS `knowledge_category` (
  `id` INT NULL,
  `name` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `parent_id` INT NULL,
  `level` INT NULL,
  `sort_order` INT NULL,
  `status` VARCHAR(255) NULL,
  `article_count` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='knowledge_category';

DROP TABLE IF EXISTS `kol`;
CREATE TABLE IF NOT EXISTS `kol` (
  `id` INT NULL,
  `user_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `avatar` VARCHAR(255) NULL,
  `bio` VARCHAR(255) NULL,
  `tags` VARCHAR(255) NULL,
  `expertise` VARCHAR(255) NULL,
  `fans_count` INT NULL,
  `content_count` INT NULL,
  `like_count` INT NULL,
  `cooperation_count` INT NULL,
  `influence_score` DECIMAL(10,2) NULL,
  `cooperation_price` DECIMAL(10,2) NULL,
  `contact` VARCHAR(255) NULL,
  `social_accounts` VARCHAR(255) NULL,
  `verify_status` VARCHAR(255) NULL,
  `verified_at` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `is_recommend` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='kol';

DROP TABLE IF EXISTS `kol_cooperation`;
CREATE TABLE IF NOT EXISTS `kol_cooperation` (
  `id` INT NULL,
  `kol_id` INT NULL,
  `partner_type` VARCHAR(255) NULL,
  `partner_id` INT NULL,
  `title` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `cooperation_type` VARCHAR(255) NULL,
  `cooperation_content` VARCHAR(255) NULL,
  `product_ids` VARCHAR(255) NULL,
  `service_ids` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `fee` DECIMAL(10,2) NULL,
  `payment_status` VARCHAR(255) NULL,
  `paid_at` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `result` VARCHAR(255) NULL,
  `rating` INT NULL,
  `review` VARCHAR(255) NULL,
  `reviewed_at` DATETIME NULL,
  `remarks` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='kol_cooperation';

DROP TABLE IF EXISTS `pet_knowledge`;
CREATE TABLE IF NOT EXISTS `pet_knowledge` (
  `id` INT NULL,
  `category_id` INT NULL,
  `title` VARCHAR(255) NULL,
  `summary` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `cover_image` VARCHAR(255) NULL,
  `author_id` INT NULL,
  `author_type` VARCHAR(255) NULL,
  `tags` VARCHAR(255) NULL,
  `view_count` INT NULL,
  `like_count` INT NULL,
  `collect_count` INT NULL,
  `comment_count` INT NULL,
  `share_count` INT NULL,
  `status` VARCHAR(255) NULL,
  `is_top` TINYINT(1) NULL,
  `is_recommend` TINYINT(1) NULL,
  `published_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pet_knowledge';

DROP TABLE IF EXISTS `ugc_comment`;
CREATE TABLE IF NOT EXISTS `ugc_comment` (
  `id` INT NULL,
  `content_id` INT NULL,
  `user_id` INT NULL,
  `parent_id` INT NULL,
  `reply_user_id` INT NULL,
  `content` VARCHAR(255) NULL,
  `images` VARCHAR(255) NULL,
  `like_count` INT NULL,
  `reply_count` INT NULL,
  `status` VARCHAR(255) NULL,
  `audit_status` VARCHAR(255) NULL,
  `audit_remark` VARCHAR(255) NULL,
  `auditor_id` INT NULL,
  `audited_at` DATETIME NULL,
  `is_top` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ugc_comment';

DROP TABLE IF EXISTS `ugc_content`;
CREATE TABLE IF NOT EXISTS `ugc_content` (
  `id` INT NULL,
  `user_id` INT NULL,
  `content_type` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `media_urls` VARCHAR(255) NULL,
  `cover_image` VARCHAR(255) NULL,
  `pet_ids` VARCHAR(255) NULL,
  `tags` VARCHAR(255) NULL,
  `topic_id` INT NULL,
  `location` VARCHAR(255) NULL,
  `view_count` INT NULL,
  `like_count` INT NULL,
  `comment_count` INT NULL,
  `share_count` INT NULL,
  `collect_count` INT NULL,
  `status` VARCHAR(255) NULL,
  `reject_reason` VARCHAR(255) NULL,
  `publish_at` DATETIME NULL,
  `is_top` TINYINT(1) NULL,
  `is_hot` TINYINT(1) NULL,
  `is_recommend` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ugc_content';

DROP TABLE IF EXISTS `ugc_like`;
CREATE TABLE IF NOT EXISTS `ugc_like` (
  `id` INT NULL,
  `user_id` INT NULL,
  `target_type` VARCHAR(255) NULL,
  `target_id` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ugc_like';

DROP TABLE IF EXISTS `conversion_funnel`;
CREATE TABLE IF NOT EXISTS `conversion_funnel` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `funnel_name` VARCHAR(255) NULL,
  `funnel_code` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `steps` VARCHAR(255) NULL,
  `total_steps` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='conversion_funnel';

DROP TABLE IF EXISTS `coupon`;
CREATE TABLE IF NOT EXISTS `coupon` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `coupon_name` VARCHAR(255) NULL,
  `coupon_code` VARCHAR(255) NULL,
  `coupon_type` VARCHAR(255) NULL,
  `discount_type` VARCHAR(255) NULL,
  `discount_value` DECIMAL(10,2) NULL,
  `min_purchase` DECIMAL(10,2) NULL,
  `max_discount` DECIMAL(10,2) NULL,
  `total_quantity` INT NULL,
  `issued_quantity` INT NULL,
  `used_quantity` INT NULL,
  `per_user_limit` INT NULL,
  `valid_from` DATE NULL,
  `valid_to` DATE NULL,
  `applicable_scope` VARCHAR(255) NULL,
  `applicable_ids` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `description` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='coupon';

DROP TABLE IF EXISTS `crm_customer_service_agent`;
CREATE TABLE IF NOT EXISTS `crm_customer_service_agent` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `agent_no` VARCHAR(255) NULL,
  `name` VARCHAR(255) NULL,
  `avatar` VARCHAR(255) NULL,
  `phone` VARCHAR(255) NULL,
  `email` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `position` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `max_concurrent_tickets` INT NULL,
  `current_tickets` INT NULL,
  `total_resolved` INT NULL,
  `avg_response_time` INT NULL,
  `avg_satisfaction` DOUBLE NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_customer_service_agent';

DROP TABLE IF EXISTS `crm_customer_service_satisfaction`;
CREATE TABLE IF NOT EXISTS `crm_customer_service_satisfaction` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `ticket_id` INT NULL,
  `customer_id` INT NULL,
  `customer_name` VARCHAR(255) NULL,
  `agent_id` INT NULL,
  `agent_name` VARCHAR(255) NULL,
  `satisfaction_score` INT NULL,
  `service_attitude_score` INT NULL,
  `professionalism_score` INT NULL,
  `response_speed_score` INT NULL,
  `solution_effectiveness_score` INT NULL,
  `comment` VARCHAR(255) NULL,
  `is_anonymous` TINYINT(1) NULL,
  `is_reply` TINYINT(1) NULL,
  `reply_content` VARCHAR(255) NULL,
  `reply_time` DATETIME NULL,
  `survey_date` DATE NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_customer_service_satisfaction';

DROP TABLE IF EXISTS `crm_customer_service_script`;
CREATE TABLE IF NOT EXISTS `crm_customer_service_script` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `script_no` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `scenario` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `keywords` VARCHAR(255) NULL,
  `is_active` TINYINT(1) NULL,
  `sort_order` INT NULL,
  `usage_count` INT NULL,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_customer_service_script';

DROP TABLE IF EXISTS `crm_customer_service_ticket`;
CREATE TABLE IF NOT EXISTS `crm_customer_service_ticket` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `ticket_no` VARCHAR(255) NULL,
  `customer_id` INT NULL,
  `customer_name` VARCHAR(255) NULL,
  `customer_phone` VARCHAR(255) NULL,
  `service_type` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `priority` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `agent_id` INT NULL,
  `agent_name` VARCHAR(255) NULL,
  `response_content` VARCHAR(255) NULL,
  `response_time` DATETIME NULL,
  `resolve_time` DATETIME NULL,
  `satisfaction_score` INT NULL,
  `satisfaction_comment` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_customer_service_ticket';

DROP TABLE IF EXISTS `crm_member_benefit`;
CREATE TABLE IF NOT EXISTS `crm_member_benefit` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `level_id` INT NULL,
  `benefit_type` VARCHAR(255) NULL,
  `benefit_name` VARCHAR(255) NULL,
  `benefit_value` DECIMAL(10,2) NULL,
  `description` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_member_benefit';

DROP TABLE IF EXISTS `crm_member_points`;
CREATE TABLE IF NOT EXISTS `crm_member_points` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `member_id` INT NULL,
  `total_points` INT NULL,
  `available_points` INT NULL,
  `used_points` INT NULL,
  `frozen_points` INT NULL,
  `last_change_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_member_points';

DROP TABLE IF EXISTS `crm_member_points_log`;
CREATE TABLE IF NOT EXISTS `crm_member_points_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `member_id` INT NULL,
  `user_id` INT NULL,
  `change_type` VARCHAR(255) NULL,
  `change_amount` INT NULL,
  `balance_before` INT NULL,
  `balance_after` INT NULL,
  `related_order_id` INT NULL,
  `related_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `reference_id` BIGINT NULL,
  `operator_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_member_points_log';

DROP TABLE IF EXISTS `crm_member_statistics`;
CREATE TABLE IF NOT EXISTS `crm_member_statistics` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `stat_date` DATE NULL,
  `total_members` INT NULL,
  `active_members` INT NULL,
  `new_members` INT NULL,
  `expired_members` INT NULL,
  `renewal_members` INT NULL,
  `total_consumption` DECIMAL(10,2) NULL,
  `avg_consumption` DECIMAL(10,2) NULL,
  `level1_count` INT NULL,
  `level2_count` INT NULL,
  `level3_count` INT NULL,
  `level4_count` INT NULL,
  `level5_count` INT NULL,
  `total_points_issued` INT NULL,
  `total_points_used` INT NULL,
  `member_rate` DECIMAL(10,2) NULL,
  `renewal_rate` DECIMAL(10,2) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_member_statistics';

DROP TABLE IF EXISTS `crm_reputation_incentive`;
CREATE TABLE IF NOT EXISTS `crm_reputation_incentive` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `type` VARCHAR(255) NULL,
  `incentive_type` VARCHAR(255) NULL,
  `incentive_coupon_id` INT NULL,
  `start_date` DATETIME NULL,
  `end_date` DATETIME NULL,
  `applicable_merchants` VARCHAR(255) NULL,
  `applicable_services` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_reputation_incentive';

DROP TABLE IF EXISTS `crm_reputation_review`;
CREATE TABLE IF NOT EXISTS `crm_reputation_review` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `review_id` INT NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `service_id` INT NULL,
  `appointment_id` INT NULL,
  `rating` INT NULL,
  `comment` VARCHAR(255) NULL,
  `reply_content` VARCHAR(255) NULL,
  `reply_time` DATETIME NULL,
  `verify_remark` VARCHAR(255) NULL,
  `verified_by` INT NULL,
  `verified_at` DATETIME NULL,
  `incentive_id` INT NULL,
  `incentive_amount` DECIMAL(10,2) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_reputation_review';

DROP TABLE IF EXISTS `crm_reputation_statistics`;
CREATE TABLE IF NOT EXISTS `crm_reputation_statistics` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `stat_date` DATE NULL,
  `improvement_suggestions` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_reputation_statistics';

DROP TABLE IF EXISTS `crm_user_behavior`;
CREATE TABLE IF NOT EXISTS `crm_user_behavior` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `behavior_type` VARCHAR(255) NULL,
  `behavior_content` VARCHAR(255) NULL,
  `target_type` VARCHAR(255) NULL,
  `target_id` INT NULL,
  `duration` INT NULL,
  `device_type` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_user_behavior';

DROP TABLE IF EXISTS `crm_user_profile`;
CREATE TABLE IF NOT EXISTS `crm_user_profile` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `nickname` VARCHAR(255) NULL,
  `gender` VARCHAR(255) NULL,
  `birthday` DATETIME NULL,
  `avatar` VARCHAR(255) NULL,
  `phone` VARCHAR(255) NULL,
  `email` VARCHAR(255) NULL,
  `total_consumption` DECIMAL(10,2) NULL,
  `order_count` INT NULL,
  `last_order_time` DATETIME NULL,
  `member_level` VARCHAR(255) NULL,
  `points` INT NULL,
  `risk_level` VARCHAR(255) NULL,
  `churn_risk` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_user_profile';

DROP TABLE IF EXISTS `crm_user_risk`;
CREATE TABLE IF NOT EXISTS `crm_user_risk` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `risk_type` VARCHAR(255) NULL,
  `risk_level` VARCHAR(255) NULL,
  `risk_description` VARCHAR(255) NULL,
  `violation_type` VARCHAR(255) NULL,
  `violation_count` INT NULL,
  `last_violation_time` DATETIME NULL,
  `churn_probability` DOUBLE NULL,
  `churn_reason` VARCHAR(255) NULL,
  `warning_level` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_user_risk';

DROP TABLE IF EXISTS `crm_user_tag`;
CREATE TABLE IF NOT EXISTS `crm_user_tag` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `tag_name` VARCHAR(255) NULL,
  `tag_type` VARCHAR(255) NULL,
  `tag_value` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_user_tag';

DROP TABLE IF EXISTS `crm_coupon`;
CREATE TABLE IF NOT EXISTS `crm_coupon` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `coupon_name` VARCHAR(255) NULL,
  `coupon_type` VARCHAR(255) NULL,
  `coupon_code` VARCHAR(255) NULL,
  `discount_type` VARCHAR(255) NULL,
  `discount_value` DECIMAL(10,2) NULL,
  `min_purchase` DECIMAL(10,2) NULL,
  `max_discount` DECIMAL(10,2) NULL,
  `valid_from` DATE NULL,
  `valid_to` DATE NULL,
  `total_quantity` INT NULL,
  `issued_quantity` INT NULL,
  `used_quantity` INT NULL,
  `per_user_limit` INT NULL,
  `applicable_services` VARCHAR(255) NULL,
  `applicable_products` VARCHAR(255) NULL,
  `applicable_merchants` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_coupon';

DROP TABLE IF EXISTS `crm_coupon_instance`;
CREATE TABLE IF NOT EXISTS `crm_coupon_instance` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `coupon_id` INT NULL,
  `user_id` INT NULL,
  `coupon_code` VARCHAR(255) NULL,
  `valid_from` DATE NULL,
  `valid_to` DATE NULL,
  `used_at` DATETIME NULL,
  `used_order_id` INT NULL,
  `obtained_from` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_coupon_instance';

DROP TABLE IF EXISTS `crm_customer`;
CREATE TABLE IF NOT EXISTS `crm_customer` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `customer_no` VARCHAR(255) NULL,
  `name` VARCHAR(255) NULL,
  `gender` VARCHAR(255) NULL,
  `birthday` DATE NULL,
  `phone` VARCHAR(255) NULL,
  `email` VARCHAR(255) NULL,
  `wechat` VARCHAR(255) NULL,
  `qq` VARCHAR(255) NULL,
  `source` VARCHAR(255) NULL,
  `level` VARCHAR(255) NULL,
  `join_date` DATE NULL,
  `total_consumption` DECIMAL(10,2) NULL,
  `consumption_count` INT NULL,
  `last_consumption_date` DATE NULL,
  `points` INT NULL,
  `tags` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `owner_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_customer';

DROP TABLE IF EXISTS `crm_customer_followup`;
CREATE TABLE IF NOT EXISTS `crm_customer_followup` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `customer_id` INT NULL,
  `followup_type` VARCHAR(255) NULL,
  `followup_method` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `next_followup_date` DATETIME NULL,
  `next_followup_content` VARCHAR(255) NULL,
  `followed_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_customer_followup';

DROP TABLE IF EXISTS `crm_customer_tag`;
CREATE TABLE IF NOT EXISTS `crm_customer_tag` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `customer_id` INT NULL,
  `tag_name` VARCHAR(255) NULL,
  `tag_color` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_customer_tag';

DROP TABLE IF EXISTS `crm_marketing_campaign`;
CREATE TABLE IF NOT EXISTS `crm_marketing_campaign` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `campaign_name` VARCHAR(255) NULL,
  `campaign_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `budget` DECIMAL(10,2) NULL,
  `actual_cost` DECIMAL(10,2) NULL,
  `target_audience` VARCHAR(255) NULL,
  `expected_reach` INT NULL,
  `actual_reach` INT NULL,
  `expected_conversion` DECIMAL(10,2) NULL,
  `actual_conversion` DECIMAL(10,2) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_marketing_campaign';

DROP TABLE IF EXISTS `crm_member`;
CREATE TABLE IF NOT EXISTS `crm_member` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `phone` VARCHAR(255) NULL,
  `member_no` VARCHAR(255) NULL,
  `level_id` INT NULL,
  `points` INT NULL,
  `total_points` INT NULL,
  `consumed_points` INT NULL,
  `total_consumption` DECIMAL(10,2) NULL,
  `consumption_count` INT NULL,
  `last_consumption_date` DATE NULL,
  `join_date` DATE NULL,
  `expire_date` DATE NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_member';

DROP TABLE IF EXISTS `crm_member_level`;
CREATE TABLE IF NOT EXISTS `crm_member_level` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `level_name` VARCHAR(255) NULL,
  `level_code` VARCHAR(255) NULL,
  `min_points` INT NULL,
  `max_points` INT NULL,
  `discount_rate` DECIMAL(10,2) NULL,
  `description` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_member_level';

DROP TABLE IF EXISTS `crm_referral`;
CREATE TABLE IF NOT EXISTS `crm_referral` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `referrer_id` INT NULL,
  `referrer_type` VARCHAR(255) NULL,
  `referee_id` INT NULL,
  `referee_type` VARCHAR(255) NULL,
  `referral_code` VARCHAR(255) NULL,
  `referral_type` VARCHAR(255) NULL,
  `referrer_reward` DECIMAL(10,2) NULL,
  `referee_reward` DECIMAL(10,2) NULL,
  `reward_type` VARCHAR(255) NULL,
  `related_order_id` INT NULL,
  `remark` VARCHAR(255) NULL,
  `processed_at` DATETIME NULL,
  `processed_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_referral';

DROP TABLE IF EXISTS `crm_satisfaction_survey`;
CREATE TABLE IF NOT EXISTS `crm_satisfaction_survey` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `survey_title` VARCHAR(255) NULL,
  `survey_description` VARCHAR(255) NULL,
  `survey_type` VARCHAR(255) NULL,
  `related_type` VARCHAR(255) NULL,
  `related_id` INT NULL,
  `questions` VARCHAR(255) NULL,
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `target_audience` VARCHAR(255) NULL,
  `total_responses` INT NULL,
  `average_rating` DOUBLE NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_satisfaction_survey';

DROP TABLE IF EXISTS `crm_service_request`;
CREATE TABLE IF NOT EXISTS `crm_service_request` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `request_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `customer_id` INT NULL,
  `request_type` VARCHAR(255) NULL,
  `priority` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `assigned_to` INT NULL,
  `handled_by` INT NULL,
  `solution` VARCHAR(255) NULL,
  `satisfaction_rating` INT NULL,
  `satisfaction_comment` VARCHAR(255) NULL,
  `response_time` DATETIME NULL,
  `resolved_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_service_request';

DROP TABLE IF EXISTS `crm_survey_response`;
CREATE TABLE IF NOT EXISTS `crm_survey_response` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `survey_id` INT NULL,
  `user_id` INT NULL,
  `customer_id` INT NULL,
  `answers` VARCHAR(255) NULL,
  `overall_rating` INT NULL,
  `comments` VARCHAR(255) NULL,
  `is_anonymous` TINYINT(1) NULL,
  `ip_address` VARCHAR(255) NULL,
  `completed` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='crm_survey_response';

DROP TABLE IF EXISTS `chatbot_conversation`;
CREATE TABLE IF NOT EXISTS `chatbot_conversation` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `session_id` VARCHAR(255) NULL,
  `user_message` VARCHAR(255) NULL,
  `bot_message` VARCHAR(255) NULL,
  `matched_knowledge_id` BIGINT NULL,
  `confidence` DECIMAL(10,2) NULL,
  `is_helpful` TINYINT(1) NULL,
  `is_transferred` TINYINT(1) NULL,
  `transfer_reason` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='chatbot_conversation';

DROP TABLE IF EXISTS `chatbot_knowledge`;
CREATE TABLE IF NOT EXISTS `chatbot_knowledge` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `knowledge_no` VARCHAR(255) NULL,
  `category_id` BIGINT NULL,
  `category_path` VARCHAR(255) NULL,
  `question` VARCHAR(255) NULL,
  `question_keywords` VARCHAR(255) NULL,
  `question_patterns` VARCHAR(255) NULL,
  `answer` VARCHAR(255) NULL,
  `answer_type` VARCHAR(255) NULL,
  `answer_rich` VARCHAR(255) NULL,
  `related_questions` VARCHAR(255) NULL,
  `synonyms` VARCHAR(255) NULL,
  `intent_tags` VARCHAR(255) NULL,
  `entity_tags` VARCHAR(255) NULL,
  `priority` INT NULL,
  `match_type` VARCHAR(255) NULL,
  `match_score_threshold` DOUBLE NULL,
  `hit_count` INT NULL,
  `useful_count` INT NULL,
  `not_useful_count` INT NULL,
  `accuracy_rate` DOUBLE NULL,
  `last_hit_time` DATETIME NULL,
  `effective_start_time` DATETIME NULL,
  `effective_end_time` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `source` VARCHAR(255) NULL,
  `creator_id` INT NULL,
  `creator_name` VARCHAR(255) NULL,
  `auditor_id` INT NULL,
  `auditor_name` VARCHAR(255) NULL,
  `audit_time` DATETIME NULL,
  `audit_comment` VARCHAR(255) NULL,
  `version` INT NULL,
  `tags` VARCHAR(255) NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='chatbot_knowledge';

DROP TABLE IF EXISTS `complaint`;
CREATE TABLE IF NOT EXISTS `complaint` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `complaint_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `order_id` BIGINT NULL,
  `appointment_id` INT NULL,
  `service_id` INT NULL,
  `product_id` INT NULL,
  `complaint_type` VARCHAR(255) NULL,
  `complaint_category` VARCHAR(255) NULL,
  `priority` INT NULL,
  `status` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `evidence_urls` VARCHAR(255) NULL,
  `claim_amount` DECIMAL(10,2) NULL,
  `claim_type` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handler_type` VARCHAR(255) NULL,
  `assign_time` DATETIME NULL,
  `first_response_time` DATETIME NULL,
  `resolve_time` DATETIME NULL,
  `close_time` DATETIME NULL,
  `resolve_result` VARCHAR(255) NULL,
  `resolve_description` VARCHAR(255) NULL,
  `compensation_amount` DECIMAL(10,2) NULL,
  `compensation_type` VARCHAR(255) NULL,
  `user_satisfaction` INT NULL,
  `user_feedback` VARCHAR(255) NULL,
  `is_escalated` TINYINT(1) NULL,
  `escalation_level` INT NULL,
  `is_public` TINYINT(1) NULL,
  `tags` VARCHAR(255) NULL,
  `source` VARCHAR(255) NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='complaint';

DROP TABLE IF EXISTS `complaint_escalation`;
CREATE TABLE IF NOT EXISTS `complaint_escalation` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `escalation_no` VARCHAR(255) NULL,
  `complaint_id` BIGINT NULL,
  `from_level` INT NULL,
  `to_level` INT NULL,
  `from_handler_id` INT NULL,
  `from_handler_name` VARCHAR(255) NULL,
  `to_handler_id` INT NULL,
  `to_handler_name` VARCHAR(255) NULL,
  `escalation_type` VARCHAR(255) NULL,
  `escalation_reason` VARCHAR(255) NULL,
  `escalation_description` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_result` VARCHAR(255) NULL,
  `approve_comment` VARCHAR(255) NULL,
  `sla_deadline` DATETIME NULL,
  `is_timeout` TINYINT(1) NULL,
  `timeout_duration` INT NULL,
  `notify_sent` TINYINT(1) NULL,
  `notify_time` DATETIME NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='complaint_escalation';

DROP TABLE IF EXISTS `customer_service_agent`;
CREATE TABLE IF NOT EXISTS `customer_service_agent` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `agent_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `agent_name` VARCHAR(255) NULL,
  `avatar` VARCHAR(255) NULL,
  `agent_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `skill_groups` VARCHAR(255) NULL,
  `max_concurrent` INT NULL,
  `current_concurrent` INT NULL,
  `total_sessions` INT NULL,
  `total_messages` INT NULL,
  `avg_response_time` INT NULL,
  `avg_satisfaction` DOUBLE NULL,
  `total_satisfaction_count` INT NULL,
  `total_rating_sum` INT NULL,
  `online_time_today` INT NULL,
  `service_time_today` INT NULL,
  `last_online_time` DATETIME NULL,
  `last_service_time` DATETIME NULL,
  `work_start_time` DATETIME NULL,
  `work_end_time` DATETIME NULL,
  `work_days` VARCHAR(255) NULL,
  `auto_reply_enabled` TINYINT(1) NULL,
  `auto_reply_message` VARCHAR(255) NULL,
  `welcome_message` VARCHAR(255) NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='customer_service_agent';

DROP TABLE IF EXISTS `customer_service_message`;
CREATE TABLE IF NOT EXISTS `customer_service_message` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `session_id` BIGINT NULL,
  `message_no` VARCHAR(255) NULL,
  `sender_type` VARCHAR(255) NULL,
  `sender_id` INT NULL,
  `sender_name` VARCHAR(255) NULL,
  `sender_avatar` VARCHAR(255) NULL,
  `message_type` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `media_url` VARCHAR(255) NULL,
  `media_type` VARCHAR(255) NULL,
  `media_size` BIGINT NULL,
  `media_duration` INT NULL,
  `thumbnail_url` VARCHAR(255) NULL,
  `file_name` VARCHAR(255) NULL,
  `file_ext` VARCHAR(255) NULL,
  `is_read` TINYINT(1) NULL,
  `read_time` DATETIME NULL,
  `is_recalled` TINYINT(1) NULL,
  `recall_time` DATETIME NULL,
  `reply_to_id` BIGINT NULL,
  `extra_data` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `user_agent` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='customer_service_message';

DROP TABLE IF EXISTS `customer_service_session`;
CREATE TABLE IF NOT EXISTS `customer_service_session` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `session_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `agent_id` INT NULL,
  `channel` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `priority` INT NULL,
  `source` VARCHAR(255) NULL,
  `queue_time` DATETIME NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `wait_duration` INT NULL,
  `service_duration` INT NULL,
  `satisfaction_rating` INT NULL,
  `satisfaction_comment` VARCHAR(255) NULL,
  `tags` VARCHAR(255) NULL,
  `last_message_time` DATETIME NULL,
  `unread_count` INT NULL,
  `transfer_count` INT NULL,
  `transfer_from` INT NULL,
  `transfer_to` INT NULL,
  `transfer_reason` VARCHAR(255) NULL,
  `related_order_id` BIGINT NULL,
  `related_appointment_id` INT NULL,
  `related_complaint_id` BIGINT NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='customer_service_session';

DROP TABLE IF EXISTS `currency_config`;
CREATE TABLE IF NOT EXISTS `currency_config` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `currency_code` VARCHAR(255) NULL,
  `currency_name` VARCHAR(255) NULL,
  `currency_symbol` VARCHAR(255) NULL,
  `currency_name_en` VARCHAR(255) NULL,
  `is_base` TINYINT(1) NULL,
  `is_active` TINYINT(1) NULL,
  `decimal_places` INT NULL,
  `symbol_position` VARCHAR(255) NULL,
  `thousand_separator` VARCHAR(255) NULL,
  `decimal_separator` VARCHAR(255) NULL,
  `format_pattern` VARCHAR(255) NULL,
  `region_code` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='currency_config';

DROP TABLE IF EXISTS `currency_rate`;
CREATE TABLE IF NOT EXISTS `currency_rate` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `from_currency` VARCHAR(255) NULL,
  `to_currency` VARCHAR(255) NULL,
  `rate` DECIMAL(10,2) NULL,
  `inverse_rate` DECIMAL(10,2) NULL,
  `rate_date` DATETIME NULL,
  `rate_time` DATETIME NULL,
  `rate_source` VARCHAR(255) NULL,
  `is_live` TINYINT(1) NULL,
  `buy_rate` DECIMAL(10,2) NULL,
  `sell_rate` DECIMAL(10,2) NULL,
  `middle_rate` DECIMAL(10,2) NULL,
  `spread` DECIMAL(10,2) NULL,
  `is_active` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='currency_rate';

DROP TABLE IF EXISTS `currency_rate_history`;
CREATE TABLE IF NOT EXISTS `currency_rate_history` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `from_currency` VARCHAR(255) NULL,
  `to_currency` VARCHAR(255) NULL,
  `rate` DECIMAL(10,2) NULL,
  `rate_timestamp` DATETIME NULL,
  `rate_source` VARCHAR(255) NULL,
  `rate_type` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='currency_rate_history';

DROP TABLE IF EXISTS `delivery_method`;
CREATE TABLE IF NOT EXISTS `delivery_method` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `code` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `buyer_operation` VARCHAR(255) NULL,
  `seller_operation` VARCHAR(255) NULL,
  `platform_responsibility` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='delivery_method';

DROP TABLE IF EXISTS `department`;
CREATE TABLE IF NOT EXISTS `department` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `pet_type_id` INT NULL,
  `description` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='department';

DROP TABLE IF EXISTS `deposit_management`;
CREATE TABLE IF NOT EXISTS `deposit_management` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `deposit_type` INT NULL,
  `required_amount` DECIMAL(10,2) NULL,
  `paid_amount` DECIMAL(10,2) NULL,
  `frozen_amount` DECIMAL(10,2) NULL,
  `available_amount` DECIMAL(10,2) NULL,
  `deducted_amount` DECIMAL(10,2) NULL,
  `refunded_amount` DECIMAL(10,2) NULL,
  `supplement_amount` DECIMAL(10,2) NULL,
  `payment_status` INT NULL,
  `payment_time` DATETIME NULL,
  `payment_method` INT NULL,
  `payment_voucher` VARCHAR(255) NULL,
  `refund_apply_time` DATETIME NULL,
  `refund_status` INT NULL,
  `refund_time` DATETIME NULL,
  `refund_reason` VARCHAR(255) NULL,
  `deduct_reason` VARCHAR(255) NULL,
  `auditor_id` BIGINT NULL,
  `audit_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='deposit_management';

DROP TABLE IF EXISTS `platform_dispute_process`;
CREATE TABLE IF NOT EXISTS `platform_dispute_process` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `dispute_id` BIGINT NULL,
  `process_type` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `attachments` VARCHAR(255) NULL,
  `operator_id` BIGINT NULL,
  `operator_type` VARCHAR(255) NULL,
  `operator_name` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_dispute_process';

DROP TABLE IF EXISTS `distributed_lock`;
CREATE TABLE IF NOT EXISTS `distributed_lock` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `lock_key` VARCHAR(255) NULL,
  `lock_value` VARCHAR(255) NULL,
  `holder_id` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `acquired_at` DATETIME NULL,
  `expire_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='distributed_lock';

DROP TABLE IF EXISTS `platform_distribution`;
CREATE TABLE IF NOT EXISTS `platform_distribution` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `parent_distributor_id` INT NULL,
  `distributor_level` INT NULL,
  `distributor_code` VARCHAR(255) NULL,
  `distributor_type` VARCHAR(255) NULL,
  `company_name` VARCHAR(255) NULL,
  `business_license` VARCHAR(255) NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `team_commission_rate` DECIMAL(10,2) NULL,
  `total_sales` DECIMAL(10,2) NULL,
  `total_commission` DECIMAL(10,2) NULL,
  `withdrawn_commission` DECIMAL(10,2) NULL,
  `pending_commission` DECIMAL(10,2) NULL,
  `available_commission` DECIMAL(10,2) NULL,
  `total_referrals` INT NULL,
  `total_team_members` INT NULL,
  `bank_account` VARCHAR(255) NULL,
  `bank_name` VARCHAR(255) NULL,
  `account_holder` VARCHAR(255) NULL,
  `alipay_account` VARCHAR(255) NULL,
  `wechat_account` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `audit_status` VARCHAR(255) NULL,
  `audit_time` DATETIME NULL,
  `auditor_id` INT NULL,
  `reject_reason` VARCHAR(255) NULL,
  `join_time` DATETIME NULL,
  `quit_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_distribution';

DROP TABLE IF EXISTS `platform_distribution_order`;
CREATE TABLE IF NOT EXISTS `platform_distribution_order` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NULL,
  `order_type` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `distributor_id` INT NULL,
  `distributor_level` INT NULL,
  `order_amount` DECIMAL(10,2) NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `commission_amount` DECIMAL(10,2) NULL,
  `commission_status` VARCHAR(255) NULL,
  `confirm_time` DATETIME NULL,
  `payment_time` DATETIME NULL,
  `settlement_time` DATETIME NULL,
  `cancel_time` DATETIME NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_distribution_order';

DROP TABLE IF EXISTS `distribution_record`;
CREATE TABLE IF NOT EXISTS `distribution_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NULL,
  `order_type` VARCHAR(255) NULL,
  `order_amount` DECIMAL(10,2) NULL,
  `rule_id` INT NULL,
  `merchant_id` INT NULL,
  `platform_amount` DECIMAL(10,2) NULL,
  `merchant_amount` DECIMAL(10,2) NULL,
  `distributor_amount` DECIMAL(10,2) NULL,
  `distributor_id` INT NULL,
  `distributor_level` INT NULL,
  `other_amounts` VARCHAR(255) NULL,
  `handling_fee` DECIMAL(10,2) NULL,
  `total_distributed` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `distributed_at` DATETIME NULL,
  `failure_reason` VARCHAR(255) NULL,
  `retry_count` INT NULL,
  `last_retry_at` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='distribution_record';

DROP TABLE IF EXISTS `distribution_rule`;
CREATE TABLE IF NOT EXISTS `distribution_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rule_name` VARCHAR(255) NULL,
  `rule_type` VARCHAR(255) NULL,
  `rule_code` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `category_id` INT NULL,
  `platform_rate` DECIMAL(10,2) NULL,
  `merchant_rate` DECIMAL(10,2) NULL,
  `distributor_rate` DECIMAL(10,2) NULL,
  `other_rates` VARCHAR(255) NULL,
  `priority` INT NULL,
  `min_amount` DECIMAL(10,2) NULL,
  `max_amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `effective_at` DATETIME NULL,
  `expires_at` DATETIME NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='distribution_rule';

DROP TABLE IF EXISTS `platform_distribution_withdrawal`;
CREATE TABLE IF NOT EXISTS `platform_distribution_withdrawal` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `distributor_id` INT NULL,
  `withdrawal_amount` DECIMAL(10,2) NULL,
  `handling_fee` DECIMAL(10,2) NULL,
  `actual_amount` DECIMAL(10,2) NULL,
  `withdrawal_method` VARCHAR(255) NULL,
  `bank_account` VARCHAR(255) NULL,
  `bank_name` VARCHAR(255) NULL,
  `account_holder` VARCHAR(255) NULL,
  `alipay_account` VARCHAR(255) NULL,
  `wechat_account` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `apply_time` DATETIME NULL,
  `audit_time` DATETIME NULL,
  `auditor_id` INT NULL,
  `audit_remark` VARCHAR(255) NULL,
  `reject_reason` VARCHAR(255) NULL,
  `payment_time` DATETIME NULL,
  `payment_no` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_distribution_withdrawal';

DROP TABLE IF EXISTS `document_permission`;
CREATE TABLE IF NOT EXISTS `document_permission` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `document_id` INT NULL,
  `document_type` VARCHAR(255) NULL,
  `permission_type` VARCHAR(255) NULL,
  `creator_id` INT NULL,
  `merchant_id` INT NULL,
  `authorized_user_ids` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='document_permission';

DROP TABLE IF EXISTS `document_preview`;
CREATE TABLE IF NOT EXISTS `document_preview` (
  `id` BIGINT NULL,
  `document_id` BIGINT NULL,
  `document_type` VARCHAR(255) NULL,
  `original_file_name` VARCHAR(255) NULL,
  `file_path` VARCHAR(255) NULL,
  `file_size` BIGINT NULL,
  `file_format` VARCHAR(255) NULL,
  `preview_url` VARCHAR(255) NULL,
  `thumbnail_url` VARCHAR(255) NULL,
  `total_pages` INT NULL,
  `watermark_text` VARCHAR(255) NULL,
  `watermark_image_url` VARCHAR(255) NULL,
  `watermark_position` VARCHAR(255) NULL,
  `watermark_opacity` INT NULL,
  `allow_download` TINYINT(1) NULL,
  `allow_print` TINYINT(1) NULL,
  `expire_minutes` INT NULL,
  `cache_key` VARCHAR(255) NULL,
  `convert_status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `expired_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='document_preview';

DROP TABLE IF EXISTS `document_preview_cache`;
CREATE TABLE IF NOT EXISTS `document_preview_cache` (
  `id` BIGINT NULL,
  `document_id` BIGINT NULL,
  `file_path` VARCHAR(255) NULL,
  `file_hash` VARCHAR(255) NULL,
  `file_format` VARCHAR(255) NULL,
  `provider` VARCHAR(255) NULL,
  `preview_file_path` VARCHAR(255) NULL,
  `preview_url` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `page_count` INT NULL,
  `file_size` BIGINT NULL,
  `conversion_time_ms` BIGINT NULL,
  `access_count` INT NULL,
  `last_accessed_at` DATETIME NULL,
  `expires_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='document_preview_cache';

DROP TABLE IF EXISTS `document_preview_record`;
CREATE TABLE IF NOT EXISTS `document_preview_record` (
  `id` BIGINT NULL,
  `preview_id` BIGINT NULL,
  `document_id` BIGINT NULL,
  `user_id` BIGINT NULL,
  `user_type` VARCHAR(255) NULL,
  `user_name` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `device_info` VARCHAR(255) NULL,
  `browser_info` VARCHAR(255) NULL,
  `duration` INT NULL,
  `viewed_pages` INT NULL,
  `downloaded` TINYINT(1) NULL,
  `printed` TINYINT(1) NULL,
  `preview_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='document_preview_record';

DROP TABLE IF EXISTS `document_thumbnail`;
CREATE TABLE IF NOT EXISTS `document_thumbnail` (
  `id` BIGINT NULL,
  `preview_id` BIGINT NULL,
  `document_id` BIGINT NULL,
  `page_number` INT NULL,
  `thumbnail_url` VARCHAR(255) NULL,
  `resolution` VARCHAR(255) NULL,
  `width` INT NULL,
  `height` INT NULL,
  `file_size` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='document_thumbnail';

DROP TABLE IF EXISTS `erp_commission_settlement`;
CREATE TABLE IF NOT EXISTS `erp_commission_settlement` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `settlement_no` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `settlement_date` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_commission_settlement';

DROP TABLE IF EXISTS `erp_deposit_management`;
CREATE TABLE IF NOT EXISTS `erp_deposit_management` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `merchant_name` VARCHAR(255) NULL,
  `deposit_type` INT NULL,
  `amount` DOUBLE NULL,
  `payment_status` INT NULL,
  `payment_voucher` VARCHAR(255) NULL,
  `type` INT NULL,
  `status` VARCHAR(255) NULL,
  `payment_type` VARCHAR(255) NULL,
  `transaction_no` VARCHAR(255) NULL,
  `audit_opinion` VARCHAR(255) NULL,
  `audit_time` DATETIME NULL,
  `refund_reason` VARCHAR(255) NULL,
  `refund_amount` DOUBLE NULL,
  `refund_transaction_no` VARCHAR(255) NULL,
  `refund_time` DATETIME NULL,
  `deduct_reason` VARCHAR(255) NULL,
  `handler_id` BIGINT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handle_time` DATETIME NULL,
  `handle_remark` VARCHAR(255) NULL,
  `deposit_date` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_deposit_management';

DROP TABLE IF EXISTS `erp_finance_balance_sheet`;
CREATE TABLE IF NOT EXISTS `erp_finance_balance_sheet` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `report_number` VARCHAR(255) NULL,
  `report_type` VARCHAR(255) NULL,
  `report_date` DATETIME NULL,
  `period` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `asset_type` VARCHAR(255) NULL,
  `asset_subject` VARCHAR(255) NULL,
  `asset_subject_code` VARCHAR(255) NULL,
  `beginning_balance` DECIMAL(10,2) NULL,
  `ending_balance` DECIMAL(10,2) NULL,
  `change_amount` DECIMAL(10,2) NULL,
  `change_rate` DECIMAL(10,2) NULL,
  `liability_type` VARCHAR(255) NULL,
  `liability_subject` VARCHAR(255) NULL,
  `liability_subject_code` VARCHAR(255) NULL,
  `liability_beginning_balance` DECIMAL(10,2) NULL,
  `liability_ending_balance` DECIMAL(10,2) NULL,
  `equity_type` VARCHAR(255) NULL,
  `equity_subject` VARCHAR(255) NULL,
  `equity_subject_code` VARCHAR(255) NULL,
  `equity_beginning_balance` DECIMAL(10,2) NULL,
  `equity_ending_balance` DECIMAL(10,2) NULL,
  `total_assets` DECIMAL(10,2) NULL,
  `total_liabilities` DECIMAL(10,2) NULL,
  `total_equity` DECIMAL(10,2) NULL,
  `asset_liability_ratio` DECIMAL(10,2) NULL,
  `current_ratio` DECIMAL(10,2) NULL,
  `quick_ratio` DECIMAL(10,2) NULL,
  `analysis` VARCHAR(255) NULL,
  `creator_id` INT NULL,
  `creator_name` VARCHAR(255) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_finance_balance_sheet';

DROP TABLE IF EXISTS `erp_finance_cash_flow`;
CREATE TABLE IF NOT EXISTS `erp_finance_cash_flow` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `report_number` VARCHAR(255) NULL,
  `report_type` VARCHAR(255) NULL,
  `report_date` DATETIME NULL,
  `period` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `cash_flow_type` VARCHAR(255) NULL,
  `subject_code` VARCHAR(255) NULL,
  `subject_name` VARCHAR(255) NULL,
  `cash_inflow` DECIMAL(10,2) NULL,
  `cash_outflow` DECIMAL(10,2) NULL,
  `net_cash_flow` DECIMAL(10,2) NULL,
  `operating_cash_inflow` DECIMAL(10,2) NULL,
  `operating_cash_outflow` DECIMAL(10,2) NULL,
  `operating_net_cash_flow` DECIMAL(10,2) NULL,
  `investing_cash_inflow` DECIMAL(10,2) NULL,
  `investing_cash_outflow` DECIMAL(10,2) NULL,
  `investing_net_cash_flow` DECIMAL(10,2) NULL,
  `financing_cash_inflow` DECIMAL(10,2) NULL,
  `financing_cash_outflow` DECIMAL(10,2) NULL,
  `financing_net_cash_flow` DECIMAL(10,2) NULL,
  `cash_equivalent_beginning` DECIMAL(10,2) NULL,
  `cash_equivalent_ending` DECIMAL(10,2) NULL,
  `cash_increase` DECIMAL(10,2) NULL,
  `free_cash_flow` DECIMAL(10,2) NULL,
  `operating_cash_ratio` DECIMAL(10,2) NULL,
  `cash_coverage_ratio` DECIMAL(10,2) NULL,
  `analysis` VARCHAR(255) NULL,
  `creator_id` INT NULL,
  `creator_name` VARCHAR(255) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_finance_cash_flow';

DROP TABLE IF EXISTS `erp_finance_cost`;
CREATE TABLE IF NOT EXISTS `erp_finance_cost` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `cost_number` VARCHAR(255) NULL,
  `cost_type` VARCHAR(255) NULL,
  `period_start_date` DATETIME NULL,
  `period_end_date` DATETIME NULL,
  `cost_date` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `product_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `direct_material_cost` DECIMAL(10,2) NULL,
  `direct_labor_cost` DECIMAL(10,2) NULL,
  `manufacturing_overhead` DECIMAL(10,2) NULL,
  `total_production_cost` DECIMAL(10,2) NULL,
  `purchase_cost` DECIMAL(10,2) NULL,
  `transport_cost` DECIMAL(10,2) NULL,
  `storage_cost` DECIMAL(10,2) NULL,
  `loss_cost` DECIMAL(10,2) NULL,
  `packaging_cost` DECIMAL(10,2) NULL,
  `labor_cost` DECIMAL(10,2) NULL,
  `management_expense` DECIMAL(10,2) NULL,
  `sales_expense` DECIMAL(10,2) NULL,
  `finance_expense` DECIMAL(10,2) NULL,
  `rd_expense` DECIMAL(10,2) NULL,
  `other_expense` DECIMAL(10,2) NULL,
  `total_cost` DECIMAL(10,2) NULL,
  `unit_cost` DECIMAL(10,2) NULL,
  `quantity` INT NULL,
  `allocation_method` VARCHAR(255) NULL,
  `cost_variance` DECIMAL(10,2) NULL,
  `cost_variance_rate` DECIMAL(10,2) NULL,
  `variance_analysis` VARCHAR(255) NULL,
  `cost_control_measure` VARCHAR(255) NULL,
  `calculator_id` INT NULL,
  `calculator_name` VARCHAR(255) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_finance_cost';

DROP TABLE IF EXISTS `erp_finance_expense`;
CREATE TABLE IF NOT EXISTS `erp_finance_expense` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `expense_number` VARCHAR(255) NULL,
  `expense_type` VARCHAR(255) NULL,
  `expense_category` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `expense_date` DATETIME NULL,
  `department_id` INT NULL,
  `department_name` VARCHAR(255) NULL,
  `employee_id` INT NULL,
  `employee_name` VARCHAR(255) NULL,
  `expense_subject` VARCHAR(255) NULL,
  `expense_amount` DECIMAL(10,2) NULL,
  `tax_amount` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `payment_method` VARCHAR(255) NULL,
  `invoice_type` VARCHAR(255) NULL,
  `invoice_number` VARCHAR(255) NULL,
  `invoice_attachment` VARCHAR(255) NULL,
  `expense_description` VARCHAR(255) NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `apply_time` DATETIME NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `approve_opinion` VARCHAR(255) NULL,
  `payment_status` VARCHAR(255) NULL,
  `payment_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_finance_expense';

DROP TABLE IF EXISTS `erp_finance_income_statement`;
CREATE TABLE IF NOT EXISTS `erp_finance_income_statement` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `report_number` VARCHAR(255) NULL,
  `report_type` VARCHAR(255) NULL,
  `report_date` DATETIME NULL,
  `period` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `subject_code` VARCHAR(255) NULL,
  `subject_name` VARCHAR(255) NULL,
  `current_amount` DECIMAL(10,2) NULL,
  `previous_amount` DECIMAL(10,2) NULL,
  `change_amount` DECIMAL(10,2) NULL,
  `change_rate` DECIMAL(10,2) NULL,
  `operating_revenue` DECIMAL(10,2) NULL,
  `operating_cost` DECIMAL(10,2) NULL,
  `gross_profit` DECIMAL(10,2) NULL,
  `operating_expense` DECIMAL(10,2) NULL,
  `sales_expense` DECIMAL(10,2) NULL,
  `management_expense` DECIMAL(10,2) NULL,
  `finance_expense` DECIMAL(10,2) NULL,
  `operating_profit` DECIMAL(10,2) NULL,
  `non_operating_income` DECIMAL(10,2) NULL,
  `non_operating_expense` DECIMAL(10,2) NULL,
  `total_profit` DECIMAL(10,2) NULL,
  `income_tax` DECIMAL(10,2) NULL,
  `net_profit` DECIMAL(10,2) NULL,
  `yoy_revenue_growth` DECIMAL(10,2) NULL,
  `yoy_profit_growth` DECIMAL(10,2) NULL,
  `gross_profit_rate` DECIMAL(10,2) NULL,
  `operating_profit_rate` DECIMAL(10,2) NULL,
  `net_profit_rate` DECIMAL(10,2) NULL,
  `analysis` VARCHAR(255) NULL,
  `creator_id` INT NULL,
  `creator_name` VARCHAR(255) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_finance_income_statement';

DROP TABLE IF EXISTS `erp_finance_invoice`;
CREATE TABLE IF NOT EXISTS `erp_finance_invoice` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `invoice_number` VARCHAR(255) NULL,
  `invoice_code` VARCHAR(255) NULL,
  `invoice_type` VARCHAR(255) NULL,
  `invoice_status` VARCHAR(255) NULL,
  `invoice_date` DATETIME NULL,
  `buyer_name` VARCHAR(255) NULL,
  `buyer_tax_number` VARCHAR(255) NULL,
  `buyer_address` VARCHAR(255) NULL,
  `buyer_phone` VARCHAR(255) NULL,
  `buyer_bank` VARCHAR(255) NULL,
  `buyer_bank_account` VARCHAR(255) NULL,
  `seller_name` VARCHAR(255) NULL,
  `seller_tax_number` VARCHAR(255) NULL,
  `seller_address` VARCHAR(255) NULL,
  `seller_phone` VARCHAR(255) NULL,
  `seller_bank` VARCHAR(255) NULL,
  `seller_bank_account` VARCHAR(255) NULL,
  `item_name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `quantity` INT NULL,
  `unit_price` DECIMAL(10,2) NULL,
  `amount` DECIMAL(10,2) NULL,
  `tax_rate` DECIMAL(10,2) NULL,
  `tax_amount` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `total_amount_cn` VARCHAR(255) NULL,
  `invoice_attachment` VARCHAR(255) NULL,
  `related_doc_type` VARCHAR(255) NULL,
  `related_doc_id` INT NULL,
  `related_doc_number` VARCHAR(255) NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `apply_time` DATETIME NULL,
  `drawer_id` INT NULL,
  `drawer_name` VARCHAR(255) NULL,
  `draw_time` DATETIME NULL,
  `reviewer_id` INT NULL,
  `reviewer_name` VARCHAR(255) NULL,
  `review_time` DATETIME NULL,
  `send_method` VARCHAR(255) NULL,
  `send_time` DATETIME NULL,
  `receive_name` VARCHAR(255) NULL,
  `receive_phone` VARCHAR(255) NULL,
  `receive_address` VARCHAR(255) NULL,
  `is_red_letter` TINYINT(1) NULL,
  `red_letter_reason` VARCHAR(255) NULL,
  `original_invoice_id` INT NULL,
  `original_invoice_number` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_finance_invoice';

DROP TABLE IF EXISTS `erp_finance_profit`;
CREATE TABLE IF NOT EXISTS `erp_finance_profit` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `analysis_number` VARCHAR(255) NULL,
  `analysis_type` VARCHAR(255) NULL,
  `period_start_date` DATETIME NULL,
  `period_end_date` DATETIME NULL,
  `analysis_date` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `product_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `category_id` INT NULL,
  `category_name` VARCHAR(255) NULL,
  `sales_amount` DECIMAL(10,2) NULL,
  `sales_cost` DECIMAL(10,2) NULL,
  `gross_profit` DECIMAL(10,2) NULL,
  `gross_profit_rate` DECIMAL(10,2) NULL,
  `operating_expense` DECIMAL(10,2) NULL,
  `operating_profit` DECIMAL(10,2) NULL,
  `operating_profit_rate` DECIMAL(10,2) NULL,
  `non_operating_income` DECIMAL(10,2) NULL,
  `non_operating_expense` DECIMAL(10,2) NULL,
  `total_profit` DECIMAL(10,2) NULL,
  `income_tax` DECIMAL(10,2) NULL,
  `net_profit` DECIMAL(10,2) NULL,
  `net_profit_rate` DECIMAL(10,2) NULL,
  `same_period_profit` DECIMAL(10,2) NULL,
  `yoy_growth_rate` DECIMAL(10,2) NULL,
  `mom_growth_rate` DECIMAL(10,2) NULL,
  `target_profit` DECIMAL(10,2) NULL,
  `target_completion_rate` DECIMAL(10,2) NULL,
  `profit_contribution_rate` DECIMAL(10,2) NULL,
  `break_even_point` DECIMAL(10,2) NULL,
  `safety_margin` DECIMAL(10,2) NULL,
  `profit_analysis` VARCHAR(255) NULL,
  `improvement_suggestion` VARCHAR(255) NULL,
  `analyst_id` INT NULL,
  `analyst_name` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_finance_profit';

DROP TABLE IF EXISTS `erp_finance_reconciliation`;
CREATE TABLE IF NOT EXISTS `erp_finance_reconciliation` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `reconciliation_number` VARCHAR(255) NULL,
  `reconciliation_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `period_start_date` DATETIME NULL,
  `period_end_date` DATETIME NULL,
  `reconciliation_date` DATETIME NULL,
  `business_type` VARCHAR(255) NULL,
  `receivable_amount` DECIMAL(10,2) NULL,
  `actual_amount` DECIMAL(10,2) NULL,
  `difference_amount` DECIMAL(10,2) NULL,
  `difference_rate` DECIMAL(10,2) NULL,
  `difference_reason` VARCHAR(255) NULL,
  `difference_remark` VARCHAR(255) NULL,
  `process_method` VARCHAR(255) NULL,
  `processor_id` INT NULL,
  `processor_name` VARCHAR(255) NULL,
  `processed_time` DATETIME NULL,
  `payment_method` VARCHAR(255) NULL,
  `payment_channel` VARCHAR(255) NULL,
  `channel_reconciliation_number` VARCHAR(255) NULL,
  `channel_receivable_amount` DECIMAL(10,2) NULL,
  `channel_actual_amount` DECIMAL(10,2) NULL,
  `channel_fee` DECIMAL(10,2) NULL,
  `channel_settlement_amount` DECIMAL(10,2) NULL,
  `total_orders` INT NULL,
  `success_orders` INT NULL,
  `failed_orders` INT NULL,
  `refund_orders` INT NULL,
  `refund_amount` DECIMAL(10,2) NULL,
  `total_fee` DECIMAL(10,2) NULL,
  `adjustment_amount` DECIMAL(10,2) NULL,
  `adjustment_reason` VARCHAR(255) NULL,
  `reconciler_id` INT NULL,
  `reconciler_name` VARCHAR(255) NULL,
  `reconciliation_result` VARCHAR(255) NULL,
  `reconciliation_description` VARCHAR(255) NULL,
  `confirmer_id` INT NULL,
  `confirmer_name` VARCHAR(255) NULL,
  `confirm_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_finance_reconciliation';

DROP TABLE IF EXISTS `erp_finance_report`;
CREATE TABLE IF NOT EXISTS `erp_finance_report` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `report_no` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `report_type` VARCHAR(255) NULL,
  `start_date` DATETIME NULL,
  `end_date` DATETIME NULL,
  `total_revenue` DECIMAL(10,2) NULL,
  `total_expense` DECIMAL(10,2) NULL,
  `net_profit` DECIMAL(10,2) NULL,
  `report_data` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `generated_by` BIGINT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `generated_time` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_finance_report';

DROP TABLE IF EXISTS `erp_finance_revenue`;
CREATE TABLE IF NOT EXISTS `erp_finance_revenue` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `revenue_no` VARCHAR(255) NULL,
  `revenue_type` VARCHAR(255) NULL,
  `amount` DECIMAL(10,2) NULL,
  `revenue_date` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_finance_revenue';

DROP TABLE IF EXISTS `erp_finance_statement`;
CREATE TABLE IF NOT EXISTS `erp_finance_statement` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `statement_no` VARCHAR(255) NULL,
  `statement_type` INT NULL,
  `statement_name` VARCHAR(255) NULL,
  `amount` DECIMAL(10,2) NULL,
  `statement_date` DATETIME NULL,
  `status` INT NULL,
  `export_path` VARCHAR(255) NULL,
  `export_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_finance_statement';

DROP TABLE IF EXISTS `erp_finance_tax`;
CREATE TABLE IF NOT EXISTS `erp_finance_tax` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `tax_number` VARCHAR(255) NULL,
  `tax_type` VARCHAR(255) NULL,
  `declaration_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `period_start_date` DATETIME NULL,
  `period_end_date` DATETIME NULL,
  `declaration_date` DATETIME NULL,
  `payment_deadline` DATETIME NULL,
  `actual_payment_date` DATETIME NULL,
  `tax_base` DECIMAL(10,2) NULL,
  `tax_rate` DECIMAL(10,2) NULL,
  `tax_payable` DECIMAL(10,2) NULL,
  `tax_reduction` DECIMAL(10,2) NULL,
  `reduction_reason` VARCHAR(255) NULL,
  `tax_paid` DECIMAL(10,2) NULL,
  `tax_refund` DECIMAL(10,2) NULL,
  `late_fee` DECIMAL(10,2) NULL,
  `fine` DECIMAL(10,2) NULL,
  `total_payable` DECIMAL(10,2) NULL,
  `taxpayer_id` VARCHAR(255) NULL,
  `taxpayer_name` VARCHAR(255) NULL,
  `taxpayer_type` VARCHAR(255) NULL,
  `collection_method` VARCHAR(255) NULL,
  `tax_authority` VARCHAR(255) NULL,
  `tax_agent` VARCHAR(255) NULL,
  `declaration_method` VARCHAR(255) NULL,
  `tax_form` VARCHAR(255) NULL,
  `attachment` VARCHAR(255) NULL,
  `payment_method` VARCHAR(255) NULL,
  `payment_voucher_number` VARCHAR(255) NULL,
  `payment_voucher_attachment` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `handler_name` VARCHAR(255) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_finance_tax';

DROP TABLE IF EXISTS `erp_refund_management`;
CREATE TABLE IF NOT EXISTS `erp_refund_management` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `refund_no` VARCHAR(255) NULL,
  `order_id` BIGINT NULL,
  `order_type` INT NULL,
  `merchant_id` BIGINT NULL,
  `user_id` BIGINT NULL,
  `refund_type` INT NULL,
  `refund_reason` INT NULL,
  `refund_description` VARCHAR(255) NULL,
  `refund_evidence` VARCHAR(255) NULL,
  `order_amount` DECIMAL(10,2) NULL,
  `apply_refund_amount` DECIMAL(10,2) NULL,
  `shipping_amount` DECIMAL(10,2) NULL,
  `actual_refund_amount` DECIMAL(10,2) NULL,
  `refund_status` INT NULL,
  `apply_time` DATETIME NULL,
  `merchant_audit_time` DATETIME NULL,
  `merchant_audit_opinion` INT NULL,
  `merchant_audit_remark` VARCHAR(255) NULL,
  `platform_intervention` INT NULL,
  `platform_opinion` VARCHAR(255) NULL,
  `platform_handle_time` DATETIME NULL,
  `return_logistics_no` VARCHAR(255) NULL,
  `return_logistics_company` VARCHAR(255) NULL,
  `return_time` DATETIME NULL,
  `receive_confirm_time` DATETIME NULL,
  `refund_time` DATETIME NULL,
  `refund_method` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_refund_management';

DROP TABLE IF EXISTS `erp_inventory`;
CREATE TABLE IF NOT EXISTS `erp_inventory` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `inventory_type` VARCHAR(255) NULL,
  `business_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `current_quantity` INT NULL,
  `available_quantity` INT NULL,
  `locked_quantity` INT NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `warehouse_id` INT NULL,
  `zone_id` INT NULL,
  `shelf_id` INT NULL,
  `location_id` INT NULL,
  `batch_number` VARCHAR(255) NULL,
  `production_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `is_near_expiry` TINYINT(1) NULL,
  `status` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_inventory';

DROP TABLE IF EXISTS `erp_inventory_check`;
CREATE TABLE IF NOT EXISTS `erp_inventory_check` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `check_number` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `warehouse_id` INT NULL,
  `zone_id` INT NULL,
  `check_type` VARCHAR(255) NULL,
  `check_scope` VARCHAR(255) NULL,
  `scope` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `check_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `completed_time` DATETIME NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `cancelled_time` DATETIME NULL,
  `checker_id` INT NULL,
  `checker_name` VARCHAR(255) NULL,
  `supervisor_id` INT NULL,
  `supervisor_name` VARCHAR(255) NULL,
  `total_items` INT NULL,
  `checked_items` INT NULL,
  `book_count` INT NULL,
  `actual_count` INT NULL,
  `difference` INT NULL,
  `difference_type` VARCHAR(255) NULL,
  `surplus_items` INT NULL,
  `loss_items` INT NULL,
  `surplus_amount` DECIMAL(10,2) NULL,
  `loss_amount` DECIMAL(10,2) NULL,
  `difference_amount` DECIMAL(10,2) NULL,
  `difference_reason` VARCHAR(255) NULL,
  `handling_opinion` VARCHAR(255) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `approve_status` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_inventory_check';

DROP TABLE IF EXISTS `erp_inventory_consumable`;
CREATE TABLE IF NOT EXISTS `erp_inventory_consumable` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `inventory_id` INT NULL,
  `merchant_id` INT NULL,
  `consumable_id` INT NULL,
  `consumable_name` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `consumable_type` VARCHAR(255) NULL,
  `brand` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `material` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `current_quantity` INT NULL,
  `available_quantity` INT NULL,
  `locked_quantity` INT NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `sale_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `manufacturer` VARCHAR(255) NULL,
  `production_area` VARCHAR(255) NULL,
  `batch_number` VARCHAR(255) NULL,
  `production_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `remaining_days` INT NULL,
  `is_near_expiry` TINYINT(1) NULL,
  `is_sterile` TINYINT(1) NULL,
  `sterilization_method` VARCHAR(255) NULL,
  `storage_condition` VARCHAR(255) NULL,
  `warehouse_id` INT NULL,
  `zone_id` INT NULL,
  `shelf_id` INT NULL,
  `location_id` INT NULL,
  `status` VARCHAR(255) NULL,
  `min_stock_warning` INT NULL,
  `max_stock_warning` INT NULL,
  `is_disposable` TINYINT(1) NULL,
  `registration_number` VARCHAR(255) NULL,
  `product_standard` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_inventory_consumable';

DROP TABLE IF EXISTS `erp_inventory_in_record`;
CREATE TABLE IF NOT EXISTS `erp_inventory_in_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `in_number` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `in_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `zone_id` INT NULL,
  `shelf_id` INT NULL,
  `location_id` INT NULL,
  `inventory_id` INT NULL,
  `inventory_type` VARCHAR(255) NULL,
  `business_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `in_quantity` INT NULL,
  `qualified_quantity` INT NULL,
  `unqualified_quantity` INT NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `batch_number` VARCHAR(255) NULL,
  `production_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `supplier_id` INT NULL,
  `supplier_name` VARCHAR(255) NULL,
  `purchase_order_id` INT NULL,
  `source_number` VARCHAR(255) NULL,
  `checker_id` INT NULL,
  `checker_name` VARCHAR(255) NULL,
  `check_time` DATETIME NULL,
  `check_result` VARCHAR(255) NULL,
  `check_remark` VARCHAR(255) NULL,
  `in_storekeeper_id` INT NULL,
  `in_storekeeper_name` VARCHAR(255) NULL,
  `in_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_inventory_in_record';

DROP TABLE IF EXISTS `erp_inventory_ledger`;
CREATE TABLE IF NOT EXISTS `erp_inventory_ledger` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `inventory_id` INT NULL,
  `inventory_type` VARCHAR(255) NULL,
  `business_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `change_type` VARCHAR(255) NULL,
  `change_sub_type` VARCHAR(255) NULL,
  `before_quantity` INT NULL,
  `change_quantity` INT NULL,
  `after_quantity` INT NULL,
  `before_available_quantity` INT NULL,
  `change_available_quantity` INT NULL,
  `after_available_quantity` INT NULL,
  `before_locked_quantity` INT NULL,
  `change_locked_quantity` INT NULL,
  `after_locked_quantity` INT NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `before_amount` DECIMAL(10,2) NULL,
  `change_amount` DECIMAL(10,2) NULL,
  `after_amount` DECIMAL(10,2) NULL,
  `related_doc_type` VARCHAR(255) NULL,
  `related_doc_id` INT NULL,
  `related_doc_number` VARCHAR(255) NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `zone_id` INT NULL,
  `shelf_id` INT NULL,
  `location_id` INT NULL,
  `batch_number` VARCHAR(255) NULL,
  `operator_id` INT NULL,
  `operator_name` VARCHAR(255) NULL,
  `operate_time` DATETIME NULL,
  `change_reason` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_inventory_ledger';

DROP TABLE IF EXISTS `erp_inventory_medicine`;
CREATE TABLE IF NOT EXISTS `erp_inventory_medicine` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `inventory_id` INT NULL,
  `merchant_id` INT NULL,
  `medicine_id` INT NULL,
  `medicine_name` VARCHAR(255) NULL,
  `generic_name` VARCHAR(255) NULL,
  `english_name` VARCHAR(255) NULL,
  `pinyin_code` VARCHAR(255) NULL,
  `dosage_form` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `current_quantity` INT NULL,
  `available_quantity` INT NULL,
  `locked_quantity` INT NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `retail_price` DECIMAL(10,2) NULL,
  `member_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `approval_number` VARCHAR(255) NULL,
  `drug_approval_number` VARCHAR(255) NULL,
  `manufacturer` VARCHAR(255) NULL,
  `production_area` VARCHAR(255) NULL,
  `batch_number` VARCHAR(255) NULL,
  `production_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `remaining_days` INT NULL,
  `is_near_expiry` TINYINT(1) NULL,
  `is_prescription` TINYINT(1) NULL,
  `is_insurance` TINYINT(1) NULL,
  `is_special` TINYINT(1) NULL,
  `storage_condition` VARCHAR(255) NULL,
  `is_cold_chain` TINYINT(1) NULL,
  `temperature_requirement` VARCHAR(255) NULL,
  `warehouse_id` INT NULL,
  `zone_id` INT NULL,
  `shelf_id` INT NULL,
  `location_id` INT NULL,
  `status` VARCHAR(255) NULL,
  `min_stock_warning` INT NULL,
  `max_stock_warning` INT NULL,
  `gsp_check_status` VARCHAR(255) NULL,
  `checker` VARCHAR(255) NULL,
  `check_date` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_inventory_medicine';

DROP TABLE IF EXISTS `erp_inventory_out_record`;
CREATE TABLE IF NOT EXISTS `erp_inventory_out_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `out_number` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `out_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `zone_id` INT NULL,
  `shelf_id` INT NULL,
  `location_id` INT NULL,
  `inventory_id` INT NULL,
  `inventory_type` VARCHAR(255) NULL,
  `business_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `out_quantity` INT NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `sale_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `batch_number` VARCHAR(255) NULL,
  `customer_id` INT NULL,
  `customer_name` VARCHAR(255) NULL,
  `sales_order_id` INT NULL,
  `target_number` VARCHAR(255) NULL,
  `out_method` VARCHAR(255) NULL,
  `logistics_company` VARCHAR(255) NULL,
  `logistics_number` VARCHAR(255) NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `apply_time` DATETIME NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `approve_opinion` VARCHAR(255) NULL,
  `out_storekeeper_id` INT NULL,
  `out_storekeeper_name` VARCHAR(255) NULL,
  `out_time` DATETIME NULL,
  `receiver_name` VARCHAR(255) NULL,
  `receiver_phone` VARCHAR(255) NULL,
  `receiver_address` VARCHAR(255) NULL,
  `loss_reason` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_inventory_out_record';

DROP TABLE IF EXISTS `erp_inventory_product`;
CREATE TABLE IF NOT EXISTS `erp_inventory_product` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `inventory_id` INT NULL,
  `merchant_id` INT NULL,
  `product_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `brand` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `current_quantity` INT NULL,
  `available_quantity` INT NULL,
  `locked_quantity` INT NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `sale_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `warehouse_id` INT NULL,
  `zone_id` INT NULL,
  `shelf_id` INT NULL,
  `location_id` INT NULL,
  `batch_number` VARCHAR(255) NULL,
  `barcode` VARCHAR(255) NULL,
  `production_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `remaining_days` INT NULL,
  `is_near_expiry` TINYINT(1) NULL,
  `status` VARCHAR(255) NULL,
  `min_stock_warning` INT NULL,
  `max_stock_warning` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_inventory_product';

DROP TABLE IF EXISTS `erp_inventory_transfer`;
CREATE TABLE IF NOT EXISTS `erp_inventory_transfer` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `transfer_number` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `transfer_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `from_warehouse_id` INT NULL,
  `from_warehouse_name` VARCHAR(255) NULL,
  `from_zone_id` INT NULL,
  `from_shelf_id` INT NULL,
  `from_location_id` INT NULL,
  `to_warehouse_id` INT NULL,
  `to_warehouse_name` VARCHAR(255) NULL,
  `to_zone_id` INT NULL,
  `to_location_id` INT NULL,
  `inventory_id` INT NULL,
  `inventory_type` VARCHAR(255) NULL,
  `business_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `transfer_quantity` INT NULL,
  `actual_send_quantity` INT NULL,
  `actual_receive_quantity` INT NULL,
  `difference_quantity` INT NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `difference_amount` DECIMAL(10,2) NULL,
  `difference_reason` VARCHAR(255) NULL,
  `transfer_reason` VARCHAR(255) NULL,
  `transport_method` VARCHAR(255) NULL,
  `logistics_company` VARCHAR(255) NULL,
  `logistics_number` VARCHAR(255) NULL,
  `expected_send_time` DATETIME NULL,
  `actual_send_time` DATETIME NULL,
  `expected_receive_time` DATETIME NULL,
  `actual_receive_time` DATETIME NULL,
  `sender_id` INT NULL,
  `sender_name` VARCHAR(255) NULL,
  `receiver_id` INT NULL,
  `receiver_name` VARCHAR(255) NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `apply_time` DATETIME NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `approve_opinion` VARCHAR(255) NULL,
  `approve_remark` VARCHAR(255) NULL,
  `reject_reason` VARCHAR(255) NULL,
  `rejecter_id` INT NULL,
  `reject_time` DATETIME NULL,
  `completed_time` DATETIME NULL,
  `executor_id` INT NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `cancelled_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_inventory_transfer';

DROP TABLE IF EXISTS `erp_inventory_warning`;
CREATE TABLE IF NOT EXISTS `erp_inventory_warning` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `warning_number` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `inventory_id` INT NULL,
  `inventory_type` VARCHAR(255) NULL,
  `business_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `current_quantity` INT NULL,
  `warning_type` VARCHAR(255) NULL,
  `warning_level` VARCHAR(255) NULL,
  `warning_threshold` INT NULL,
  `warning_value` DECIMAL(10,2) NULL,
  `warning_content` VARCHAR(255) NULL,
  `handle_status` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handle_time` DATETIME NULL,
  `handle_measure` VARCHAR(255) NULL,
  `handle_result` VARCHAR(255) NULL,
  `is_notified` TINYINT(1) NULL,
  `notify_method` VARCHAR(255) NULL,
  `notify_time` DATETIME NULL,
  `is_auto_handle` TINYINT(1) NULL,
  `auto_handle_rule` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_inventory_warning';

DROP TABLE IF EXISTS `erp_purchase_check`;
CREATE TABLE IF NOT EXISTS `erp_purchase_check` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `check_number` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `purchase_order_id` INT NULL,
  `purchase_order_number` VARCHAR(255) NULL,
  `in_record_id` INT NULL,
  `in_record_number` VARCHAR(255) NULL,
  `supplier_id` INT NULL,
  `supplier_name` VARCHAR(255) NULL,
  `check_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `product_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `purchase_quantity` INT NULL,
  `actual_quantity` INT NULL,
  `qualified_quantity` INT NULL,
  `unqualified_quantity` INT NULL,
  `shortage_quantity` INT NULL,
  `overplus_quantity` INT NULL,
  `purchase_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `batch_number` VARCHAR(255) NULL,
  `production_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `remaining_days` INT NULL,
  `check_method` VARCHAR(255) NULL,
  `sampling_rate` DECIMAL(10,2) NULL,
  `check_standard` VARCHAR(255) NULL,
  `check_items` VARCHAR(255) NULL,
  `check_result_desc` VARCHAR(255) NULL,
  `unqualified_reason` VARCHAR(255) NULL,
  `handle_method` VARCHAR(255) NULL,
  `handle_description` VARCHAR(255) NULL,
  `checker_id` INT NULL,
  `checker_name` VARCHAR(255) NULL,
  `check_time` DATETIME NULL,
  `reviewer_id` INT NULL,
  `reviewer_name` VARCHAR(255) NULL,
  `review_time` DATETIME NULL,
  `review_opinion` VARCHAR(255) NULL,
  `supplier_confirm` TINYINT(1) NULL,
  `supplier_confirm_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_purchase_check';

DROP TABLE IF EXISTS `erp_purchase_order`;
CREATE TABLE IF NOT EXISTS `erp_purchase_order` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_number` VARCHAR(255) NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `cancelled_time` DATETIME NULL,
  `reject_reason` VARCHAR(255) NULL,
  `reject_time` DATETIME NULL,
  `quality_status` VARCHAR(255) NULL,
  `receipt_time` DATETIME NULL,
  `refund_status` VARCHAR(255) NULL,
  `refund_reason` VARCHAR(255) NULL,
  `refund_amount` VARCHAR(255) NULL,
  `refund_time` DATETIME NULL,
  `merchant_id` INT NULL,
  `purchase_type` VARCHAR(255) NULL,
  `purchase_method` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `supplier_id` INT NULL,
  `supplier_name` VARCHAR(255) NULL,
  `contact_person` VARCHAR(255) NULL,
  `contact_phone` VARCHAR(255) NULL,
  `purchaser_id` INT NULL,
  `purchaser_name` VARCHAR(255) NULL,
  `purchase_department` VARCHAR(255) NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `total_items` INT NULL,
  `total_quantity` INT NULL,
  `received_quantity` INT NULL,
  `unreceived_quantity` INT NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `received_amount` DECIMAL(10,2) NULL,
  `unreceived_amount` DECIMAL(10,2) NULL,
  `discount_amount` DECIMAL(10,2) NULL,
  `freight` DECIMAL(10,2) NULL,
  `other_fee` DECIMAL(10,2) NULL,
  `payable_amount` DECIMAL(10,2) NULL,
  `paid_amount` DECIMAL(10,2) NULL,
  `unpaid_amount` DECIMAL(10,2) NULL,
  `payment_method` VARCHAR(255) NULL,
  `payment_term_days` INT NULL,
  `expected_delivery_date` DATETIME NULL,
  `actual_delivery_date` DATETIME NULL,
  `delivery_address` VARCHAR(255) NULL,
  `receiver_name` VARCHAR(255) NULL,
  `receiver_phone` VARCHAR(255) NULL,
  `transport_method` VARCHAR(255) NULL,
  `logistics_company` VARCHAR(255) NULL,
  `logistics_number` VARCHAR(255) NULL,
  `required_date` DATETIME NULL,
  `order_source` VARCHAR(255) NULL,
  `source_plan_id` INT NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `apply_time` DATETIME NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `approve_opinion` VARCHAR(255) NULL,
  `buyer_id` INT NULL,
  `buyer_name` VARCHAR(255) NULL,
  `buy_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_purchase_order';

DROP TABLE IF EXISTS `erp_purchase_order_item`;
CREATE TABLE IF NOT EXISTS `erp_purchase_order_item` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `purchase_order_id` INT NULL,
  `merchant_id` INT NULL,
  `product_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `product_spec` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `quantity` INT NULL,
  `received_quantity` INT NULL,
  `unit_price` DECIMAL(10,2) NULL,
  `total_price` DECIMAL(10,2) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_purchase_order_item';

DROP TABLE IF EXISTS `erp_purchase_plan`;
CREATE TABLE IF NOT EXISTS `erp_purchase_plan` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `plan_number` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `plan_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `plan_name` VARCHAR(255) NULL,
  `purchase_department` VARCHAR(255) NULL,
  `person_in_charge_id` INT NULL,
  `person_in_charge_name` VARCHAR(255) NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `start_date` DATETIME NULL,
  `end_date` DATETIME NULL,
  `total_items` INT NULL,
  `total_quantity` INT NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `executed_amount` DECIMAL(10,2) NULL,
  `unexecuted_amount` DECIMAL(10,2) NULL,
  `completion_rate` DECIMAL(10,2) NULL,
  `priority` VARCHAR(255) NULL,
  `purchase_reason` VARCHAR(255) NULL,
  `plan_description` VARCHAR(255) NULL,
  `required_delivery_date` DATETIME NULL,
  `delivery_address` VARCHAR(255) NULL,
  `budget_number` VARCHAR(255) NULL,
  `budget_amount` DECIMAL(10,2) NULL,
  `is_over_budget` TINYINT(1) NULL,
  `over_budget_reason` VARCHAR(255) NULL,
  `recommended_supplier_id` INT NULL,
  `recommended_supplier_name` VARCHAR(255) NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `apply_time` DATETIME NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `approve_opinion` VARCHAR(255) NULL,
  `reject_reason` VARCHAR(255) NULL,
  `reject_time` DATETIME NULL,
  `execute_time` DATETIME NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `cancelled_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_purchase_plan';

DROP TABLE IF EXISTS `erp_purchase_refund`;
CREATE TABLE IF NOT EXISTS `erp_purchase_refund` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `refund_number` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `purchase_order_id` INT NULL,
  `purchase_order_number` VARCHAR(255) NULL,
  `in_record_id` INT NULL,
  `in_record_number` VARCHAR(255) NULL,
  `check_id` INT NULL,
  `check_number` VARCHAR(255) NULL,
  `supplier_id` INT NULL,
  `supplier_name` VARCHAR(255) NULL,
  `refund_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `product_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `return_quantity` INT NULL,
  `purchase_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `refund_amount` DECIMAL(10,2) NULL,
  `deduction_amount` DECIMAL(10,2) NULL,
  `deduction_reason` VARCHAR(255) NULL,
  `actual_refund_amount` DECIMAL(10,2) NULL,
  `batch_number` VARCHAR(255) NULL,
  `return_reason` VARCHAR(255) NULL,
  `return_description` VARCHAR(255) NULL,
  `problem_description` VARCHAR(255) NULL,
  `evidence_images` VARCHAR(255) NULL,
  `handle_method` VARCHAR(255) NULL,
  `return_method` VARCHAR(255) NULL,
  `logistics_company` VARCHAR(255) NULL,
  `logistics_number` VARCHAR(255) NULL,
  `sender_name` VARCHAR(255) NULL,
  `sender_phone` VARCHAR(255) NULL,
  `sender_address` VARCHAR(255) NULL,
  `send_time` DATETIME NULL,
  `receiver_name` VARCHAR(255) NULL,
  `receiver_phone` VARCHAR(255) NULL,
  `receiver_address` VARCHAR(255) NULL,
  `receive_time` DATETIME NULL,
  `refund_method` VARCHAR(255) NULL,
  `refund_account` VARCHAR(255) NULL,
  `refund_time` DATETIME NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `apply_time` DATETIME NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `approve_opinion` VARCHAR(255) NULL,
  `supplier_confirm` TINYINT(1) NULL,
  `supplier_confirm_time` DATETIME NULL,
  `supplier_opinion` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_purchase_refund';

DROP TABLE IF EXISTS `erp_purchase_report`;
CREATE TABLE IF NOT EXISTS `erp_purchase_report` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `report_type` VARCHAR(255) NULL,
  `report_name` VARCHAR(255) NULL,
  `period_start_date` DATETIME NULL,
  `period_end_date` DATETIME NULL,
  `statistic_date` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `total_orders` INT NULL,
  `completed_orders` INT NULL,
  `processing_orders` INT NULL,
  `cancelled_orders` INT NULL,
  `total_quantity` INT NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `received_amount` DECIMAL(10,2) NULL,
  `unreceived_amount` DECIMAL(10,2) NULL,
  `receive_rate` DECIMAL(10,2) NULL,
  `return_count` INT NULL,
  `return_amount` DECIMAL(10,2) NULL,
  `return_rate` DECIMAL(10,2) NULL,
  `qualified_amount` DECIMAL(10,2) NULL,
  `unqualified_amount` DECIMAL(10,2) NULL,
  `quality_rate` DECIMAL(10,2) NULL,
  `total_suppliers` INT NULL,
  `new_suppliers` INT NULL,
  `eliminated_suppliers` INT NULL,
  `cooperation_suppliers` INT NULL,
  `total_purchasers` INT NULL,
  `avg_purchaser_amount` DECIMAL(10,2) NULL,
  `purchase_cost` DECIMAL(10,2) NULL,
  `transport_cost` DECIMAL(10,2) NULL,
  `other_cost` DECIMAL(10,2) NULL,
  `total_cost` DECIMAL(10,2) NULL,
  `budget_amount` DECIMAL(10,2) NULL,
  `budget_execution_rate` DECIMAL(10,2) NULL,
  `is_over_budget` TINYINT(1) NULL,
  `over_budget_amount` DECIMAL(10,2) NULL,
  `same_period_amount` DECIMAL(10,2) NULL,
  `yoy_growth_rate` DECIMAL(10,2) NULL,
  `mom_growth_rate` DECIMAL(10,2) NULL,
  `cost_saving_amount` DECIMAL(10,2) NULL,
  `cost_saving_rate` DECIMAL(10,2) NULL,
  `avg_delivery_days` INT NULL,
  `on_time_delivery_rate` DECIMAL(10,2) NULL,
  `urgent_purchase_count` INT NULL,
  `urgent_purchase_rate` DECIMAL(10,2) NULL,
  `report_data` VARCHAR(255) NULL,
  `report_analysis` VARCHAR(255) NULL,
  `improvement_suggestion` VARCHAR(255) NULL,
  `creator_id` INT NULL,
  `creator_name` VARCHAR(255) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `publish_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_purchase_report';

DROP TABLE IF EXISTS `erp_supplier`;
CREATE TABLE IF NOT EXISTS `erp_supplier` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `supplier_code` VARCHAR(255) NULL,
  `supplier_name` VARCHAR(255) NULL,
  `supplier_type` VARCHAR(255) NULL,
  `credit_code` VARCHAR(255) NULL,
  `legal_representative` VARCHAR(255) NULL,
  `registered_capital` VARCHAR(255) NULL,
  `establish_date` DATETIME NULL,
  `business_term` VARCHAR(255) NULL,
  `contact_person` VARCHAR(255) NULL,
  `contact_position` VARCHAR(255) NULL,
  `contact_phone` VARCHAR(255) NULL,
  `contact_mobile` VARCHAR(255) NULL,
  `fax` VARCHAR(255) NULL,
  `email` VARCHAR(255) NULL,
  `website` VARCHAR(255) NULL,
  `province` VARCHAR(255) NULL,
  `city` VARCHAR(255) NULL,
  `district` VARCHAR(255) NULL,
  `address` VARCHAR(255) NULL,
  `postal_code` VARCHAR(255) NULL,
  `bank_name` VARCHAR(255) NULL,
  `bank_account` VARCHAR(255) NULL,
  `tax_number` VARCHAR(255) NULL,
  `business_scope` VARCHAR(255) NULL,
  `main_products` VARCHAR(255) NULL,
  `supplier_level` VARCHAR(255) NULL,
  `cooperation_status` VARCHAR(255) NULL,
  `cooperation_start_date` DATETIME NULL,
  `cooperation_end_date` DATETIME NULL,
  `payment_method` VARCHAR(255) NULL,
  `payment_term_days` INT NULL,
  `credit_level` VARCHAR(255) NULL,
  `credit_limit` VARCHAR(255) NULL,
  `delivery_rate` VARCHAR(255) NULL,
  `quality_rate` VARCHAR(255) NULL,
  `total_score` DOUBLE NULL,
  `is_priority` TINYINT(1) NULL,
  `is_strategic_partner` TINYINT(1) NULL,
  `business_license_attachment` VARCHAR(255) NULL,
  `license_attachment` VARCHAR(255) NULL,
  `other_attachments` VARCHAR(255) NULL,
  `approve_status` VARCHAR(255) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `approve_opinion` VARCHAR(255) NULL,
  `rejecter_id` INT NULL,
  `reject_time` DATETIME NULL,
  `reject_reason` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_supplier';

DROP TABLE IF EXISTS `erp_supplier_evaluation`;
CREATE TABLE IF NOT EXISTS `erp_supplier_evaluation` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `supplier_id` INT NULL,
  `supplier_name` VARCHAR(255) NULL,
  `evaluation_type` VARCHAR(255) NULL,
  `period_start_date` DATETIME NULL,
  `period_end_date` DATETIME NULL,
  `evaluation_date` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `quality_score` DECIMAL(10,2) NULL,
  `quality_comment` VARCHAR(255) NULL,
  `delivery_score` DECIMAL(10,2) NULL,
  `delivery_comment` VARCHAR(255) NULL,
  `price_score` DECIMAL(10,2) NULL,
  `price_comment` VARCHAR(255) NULL,
  `service_score` DECIMAL(10,2) NULL,
  `service_comment` VARCHAR(255) NULL,
  `credit_score` DECIMAL(10,2) NULL,
  `credit_comment` VARCHAR(255) NULL,
  `cooperation_score` DECIMAL(10,2) NULL,
  `cooperation_comment` VARCHAR(255) NULL,
  `innovation_score` DECIMAL(10,2) NULL,
  `innovation_comment` VARCHAR(255) NULL,
  `total_score` DECIMAL(10,2) NULL,
  `total_level` VARCHAR(255) NULL,
  `delivery_rate` DECIMAL(10,2) NULL,
  `quality_rate` DECIMAL(10,2) NULL,
  `order_completion_rate` DECIMAL(10,2) NULL,
  `complaint_count` INT NULL,
  `return_count` INT NULL,
  `cooperation_order_count` INT NULL,
  `cooperation_amount` DECIMAL(10,2) NULL,
  `main_advantages` VARCHAR(255) NULL,
  `main_disadvantages` VARCHAR(255) NULL,
  `improvement_suggestion` VARCHAR(255) NULL,
  `is_continue_cooperation` TINYINT(1) NULL,
  `is_priority_supplier` TINYINT(1) NULL,
  `is_strategic_partner` TINYINT(1) NULL,
  `evaluator_id` INT NULL,
  `evaluator_name` VARCHAR(255) NULL,
  `evaluator_department` VARCHAR(255) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `approve_opinion` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_supplier_evaluation';

DROP TABLE IF EXISTS `erp_sales_analysis`;
CREATE TABLE IF NOT EXISTS `erp_sales_analysis` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `analysis_type` VARCHAR(255) NULL,
  `period_start_date` DATETIME NULL,
  `period_end_date` DATETIME NULL,
  `analysis_date` DATETIME NULL,
  `analysis_object_id` INT NULL,
  `analysis_object_name` VARCHAR(255) NULL,
  `sales_quantity` INT NULL,
  `sales_amount` DECIMAL(10,2) NULL,
  `sales_cost` DECIMAL(10,2) NULL,
  `gross_profit` DECIMAL(10,2) NULL,
  `gross_profit_rate` DECIMAL(10,2) NULL,
  `sales_proportion` DECIMAL(10,2) NULL,
  `profit_proportion` DECIMAL(10,2) NULL,
  `yoy_growth_rate` DECIMAL(10,2) NULL,
  `mom_growth_rate` DECIMAL(10,2) NULL,
  `trend_analysis` VARCHAR(255) NULL,
  `trend_slope` DECIMAL(10,2) NULL,
  `seasonality_index` DECIMAL(10,2) NULL,
  `customer_count` INT NULL,
  `new_customer_count` INT NULL,
  `lost_customer_count` INT NULL,
  `customer_retention_rate` DECIMAL(10,2) NULL,
  `avg_purchase_frequency` DECIMAL(10,2) NULL,
  `avg_purchase_interval` INT NULL,
  `avg_customer_amount` DECIMAL(10,2) NULL,
  `avg_item_price` DECIMAL(10,2) NULL,
  `conversion_rate` DECIMAL(10,2) NULL,
  `cross_sell_rate` DECIMAL(10,2) NULL,
  `inventory_turnover_rate` DECIMAL(10,2) NULL,
  `inventory_turnover_days` INT NULL,
  `hot_sale_index` DECIMAL(10,2) NULL,
  `slow_sale_index` DECIMAL(10,2) NULL,
  `lifecycle_stage` VARCHAR(255) NULL,
  `abc_classification` VARCHAR(255) NULL,
  `bcg_classification` VARCHAR(255) NULL,
  `analysis_conclusion` VARCHAR(255) NULL,
  `existing_problems` VARCHAR(255) NULL,
  `improvement_suggestion` VARCHAR(255) NULL,
  `action_plan` VARCHAR(255) NULL,
  `analyst_id` INT NULL,
  `analyst_name` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_sales_analysis';

DROP TABLE IF EXISTS `erp_sales_discount`;
CREATE TABLE IF NOT EXISTS `erp_sales_discount` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `discount_type` VARCHAR(255) NULL,
  `discount_name` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `apply_scope` VARCHAR(255) NULL,
  `apply_product_ids` VARCHAR(255) NULL,
  `apply_category_ids` VARCHAR(255) NULL,
  `apply_brands` VARCHAR(255) NULL,
  `discount_rule` VARCHAR(255) NULL,
  `discount_rate` INT NULL,
  `reduction_condition` DECIMAL(10,2) NULL,
  `reduction_amount` DECIMAL(10,2) NULL,
  `max_discount_amount` DECIMAL(10,2) NULL,
  `min_purchase_amount` DECIMAL(10,2) NULL,
  `per_person_limit` INT NULL,
  `total_issue_count` INT NULL,
  `received_count` INT NULL,
  `used_count` INT NULL,
  `remaining_count` INT NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `available_time_slots` VARCHAR(255) NULL,
  `apply_user_type` VARCHAR(255) NULL,
  `apply_member_level` VARCHAR(255) NULL,
  `is_stackable` TINYINT(1) NULL,
  `priority` INT NULL,
  `description` VARCHAR(255) NULL,
  `usage_instruction` VARCHAR(255) NULL,
  `disclaimer` VARCHAR(255) NULL,
  `promotion_images` VARCHAR(255) NULL,
  `creator_id` INT NULL,
  `creator_name` VARCHAR(255) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `publish_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_sales_discount';

DROP TABLE IF EXISTS `erp_sales_exception`;
CREATE TABLE IF NOT EXISTS `erp_sales_exception` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `exception_number` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `exception_type` VARCHAR(255) NULL,
  `exception_level` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `related_doc_type` VARCHAR(255) NULL,
  `related_doc_id` INT NULL,
  `related_doc_number` VARCHAR(255) NULL,
  `product_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `customer_id` INT NULL,
  `customer_name` VARCHAR(255) NULL,
  `customer_phone` VARCHAR(255) NULL,
  `order_amount` DECIMAL(10,2) NULL,
  `exception_description` VARCHAR(255) NULL,
  `exception_reason` VARCHAR(255) NULL,
  `impact_scope` VARCHAR(255) NULL,
  `impact_amount` DECIMAL(10,2) NULL,
  `evidence_materials` VARCHAR(255) NULL,
  `handling_plan` VARCHAR(255) NULL,
  `handling_measure` VARCHAR(255) NULL,
  `handling_result` VARCHAR(255) NULL,
  `compensation_amount` DECIMAL(10,2) NULL,
  `compensation_method` VARCHAR(255) NULL,
  `customer_satisfaction` VARCHAR(255) NULL,
  `customer_feedback` VARCHAR(255) NULL,
  `finder_id` INT NULL,
  `finder_name` VARCHAR(255) NULL,
  `find_time` DATETIME NULL,
  `handler_id` INT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handle_time` DATETIME NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `close_time` DATETIME NULL,
  `preventive_measure` VARCHAR(255) NULL,
  `responsible_department` VARCHAR(255) NULL,
  `responsible_person_id` INT NULL,
  `responsible_person_name` VARCHAR(255) NULL,
  `penalty_measure` VARCHAR(255) NULL,
  `is_archived` TINYINT(1) NULL,
  `archive_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_sales_exception';

DROP TABLE IF EXISTS `erp_sales_ledger`;
CREATE TABLE IF NOT EXISTS `erp_sales_ledger` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `ledger_date` DATETIME NULL,
  `ledger_type` VARCHAR(255) NULL,
  `related_doc_type` VARCHAR(255) NULL,
  `related_doc_id` INT NULL,
  `related_doc_number` VARCHAR(255) NULL,
  `product_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `quantity` INT NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `sale_price` DECIMAL(10,2) NULL,
  `sales_amount` DECIMAL(10,2) NULL,
  `cost_amount` DECIMAL(10,2) NULL,
  `gross_profit` DECIMAL(10,2) NULL,
  `gross_profit_rate` DECIMAL(10,2) NULL,
  `discount_amount` DECIMAL(10,2) NULL,
  `promotion_amount` DECIMAL(10,2) NULL,
  `freight_amount` DECIMAL(10,2) NULL,
  `receivable_amount` DECIMAL(10,2) NULL,
  `actual_amount` DECIMAL(10,2) NULL,
  `payment_method` VARCHAR(255) NULL,
  `payment_status` VARCHAR(255) NULL,
  `customer_id` INT NULL,
  `customer_name` VARCHAR(255) NULL,
  `customer_type` VARCHAR(255) NULL,
  `member_level` VARCHAR(255) NULL,
  `points` INT NULL,
  `used_points` INT NULL,
  `earned_points` INT NULL,
  `salesman_id` INT NULL,
  `salesman_name` VARCHAR(255) NULL,
  `sales_department` VARCHAR(255) NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `out_record_number` VARCHAR(255) NULL,
  `in_record_number` VARCHAR(255) NULL,
  `business_summary` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_sales_ledger';

DROP TABLE IF EXISTS `erp_sales_order`;
CREATE TABLE IF NOT EXISTS `erp_sales_order` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_no` VARCHAR(255) NULL,
  `customer_id` BIGINT NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_sales_order';

DROP TABLE IF EXISTS `erp_sales_order_item`;
CREATE TABLE IF NOT EXISTS `erp_sales_order_item` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` BIGINT NULL,
  `product_id` BIGINT NULL,
  `product_name` VARCHAR(255) NULL,
  `sku_id` BIGINT NULL,
  `sku_code` VARCHAR(255) NULL,
  `quantity` INT NULL,
  `unit_price` DECIMAL(10,2) NULL,
  `total_price` DECIMAL(10,2) NULL,
  `discount_amount` DECIMAL(10,2) NULL,
  `final_price` DECIMAL(10,2) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_sales_order_item';

DROP TABLE IF EXISTS `erp_sales_ranking`;
CREATE TABLE IF NOT EXISTS `erp_sales_ranking` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `ranking_type` VARCHAR(255) NULL,
  `ranking_dimension` VARCHAR(255) NULL,
  `period_type` VARCHAR(255) NULL,
  `period_start_date` DATETIME NULL,
  `period_end_date` DATETIME NULL,
  `ranking_date` DATETIME NULL,
  `ranking_scope` VARCHAR(255) NULL,
  `scope_id` INT NULL,
  `product_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `category_id` INT NULL,
  `category_name` VARCHAR(255) NULL,
  `brand` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `sales_quantity` INT NULL,
  `sales_amount` DECIMAL(10,2) NULL,
  `sales_cost` DECIMAL(10,2) NULL,
  `gross_profit` DECIMAL(10,2) NULL,
  `gross_profit_rate` DECIMAL(10,2) NULL,
  `current_ranking` INT NULL,
  `previous_ranking` INT NULL,
  `ranking_change` VARCHAR(255) NULL,
  `ranking_change_value` INT NULL,
  `highest_ranking` INT NULL,
  `days_on_list` INT NULL,
  `customer_count` INT NULL,
  `new_customer_count` INT NULL,
  `repeat_customer_count` INT NULL,
  `positive_review_count` INT NULL,
  `neutral_review_count` INT NULL,
  `negative_review_count` INT NULL,
  `positive_rate` DECIMAL(10,2) NULL,
  `avg_rating` DECIMAL(10,2) NULL,
  `favorite_count` INT NULL,
  `view_count` INT NULL,
  `cart_count` INT NULL,
  `conversion_rate` DECIMAL(10,2) NULL,
  `return_quantity` INT NULL,
  `return_rate` DECIMAL(10,2) NULL,
  `stock_quantity` INT NULL,
  `inventory_turnover_rate` DECIMAL(10,2) NULL,
  `is_out_of_stock` TINYINT(1) NULL,
  `is_hot_sale` TINYINT(1) NULL,
  `is_new_product` TINYINT(1) NULL,
  `total_score` DECIMAL(10,2) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_sales_ranking';

DROP TABLE IF EXISTS `sales_return`;
CREATE TABLE IF NOT EXISTS `sales_return` (
  `id` BIGINT NULL,
  `return_no` VARCHAR(255) NULL,
  `order_id` BIGINT NULL,
  `order_no` VARCHAR(255) NULL,
  `customer_id` BIGINT NULL,
  `customer_name` VARCHAR(255) NULL,
  `return_reason` VARCHAR(255) NULL,
  `return_description` VARCHAR(255) NULL,
  `return_images` VARCHAR(255) NULL,
  `total_quantity` INT NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `return_status` VARCHAR(255) NULL,
  `auditor_id` BIGINT NULL,
  `audit_time` DATETIME NULL,
  `audit_opinion` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_by` BIGINT NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='sales_return';

DROP TABLE IF EXISTS `erp_sales_statistics`;
CREATE TABLE IF NOT EXISTS `erp_sales_statistics` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `statistics_type` VARCHAR(255) NULL,
  `statistics_dimension` VARCHAR(255) NULL,
  `period_start_date` DATETIME NULL,
  `period_end_date` DATETIME NULL,
  `statistics_date` DATETIME NULL,
  `product_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `category_id` INT NULL,
  `category_name` VARCHAR(255) NULL,
  `statistics_merchant_id` INT NULL,
  `statistics_merchant_name` VARCHAR(255) NULL,
  `region` VARCHAR(255) NULL,
  `total_orders` INT NULL,
  `completed_orders` INT NULL,
  `cancelled_orders` INT NULL,
  `total_quantity` INT NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `avg_order_amount` DECIMAL(10,2) NULL,
  `avg_customer_amount` DECIMAL(10,2) NULL,
  `total_customers` INT NULL,
  `new_customers` INT NULL,
  `repeat_customers` INT NULL,
  `repeat_rate` DECIMAL(10,2) NULL,
  `sales_cost` DECIMAL(10,2) NULL,
  `gross_profit` DECIMAL(10,2) NULL,
  `gross_profit_rate` DECIMAL(10,2) NULL,
  `discount_amount` DECIMAL(10,2) NULL,
  `promotion_amount` DECIMAL(10,2) NULL,
  `freight_amount` DECIMAL(10,2) NULL,
  `return_quantity` INT NULL,
  `return_amount` DECIMAL(10,2) NULL,
  `return_rate` DECIMAL(10,2) NULL,
  `refund_quantity` INT NULL,
  `refund_amount` DECIMAL(10,2) NULL,
  `refund_rate` DECIMAL(10,2) NULL,
  `same_period_amount` DECIMAL(10,2) NULL,
  `yoy_growth_rate` DECIMAL(10,2) NULL,
  `mom_growth_rate` DECIMAL(10,2) NULL,
  `target_amount` DECIMAL(10,2) NULL,
  `target_completion_rate` DECIMAL(10,2) NULL,
  `ranking` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_sales_statistics';

DROP TABLE IF EXISTS `erp_stock_in_record`;
CREATE TABLE IF NOT EXISTS `erp_stock_in_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `record_no` VARCHAR(255) NULL,
  `warehouse_id` BIGINT NULL,
  `supplier_id` BIGINT NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `operator_id` BIGINT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_stock_in_record';

DROP TABLE IF EXISTS `erp_cold_chain_record`;
CREATE TABLE IF NOT EXISTS `erp_cold_chain_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `warehouse_id` INT NULL,
  `zone_id` INT NULL,
  `shelf_id` INT NULL,
  `location_id` INT NULL,
  `temperature` DECIMAL(10,2) NULL,
  `humidity` DECIMAL(10,2) NULL,
  `min_temperature` DECIMAL(10,2) NULL,
  `max_temperature` DECIMAL(10,2) NULL,
  `is_alert` TINYINT(1) NULL,
  `alert_reason` VARCHAR(255) NULL,
  `record_time` DATETIME NULL,
  `recorded_by` INT NULL,
  `device_id` INT NULL,
  `device_name` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_cold_chain_record';

DROP TABLE IF EXISTS `erp_cold_chain_temperature`;
CREATE TABLE IF NOT EXISTS `erp_cold_chain_temperature` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `zone_id` INT NULL,
  `zone_name` VARCHAR(255) NULL,
  `monitor_point_id` INT NULL,
  `monitor_point_name` VARCHAR(255) NULL,
  `monitor_point_location` VARCHAR(255) NULL,
  `temperature_type` VARCHAR(255) NULL,
  `temperature_value` DECIMAL(10,2) NULL,
  `humidity_value` DECIMAL(10,2) NULL,
  `temperature_unit` VARCHAR(255) NULL,
  `min_temperature` DECIMAL(10,2) NULL,
  `max_temperature` DECIMAL(10,2) NULL,
  `min_humidity` DECIMAL(10,2) NULL,
  `max_humidity` DECIMAL(10,2) NULL,
  `temperature_status` VARCHAR(255) NULL,
  `humidity_status` VARCHAR(255) NULL,
  `is_out_of_limit` TINYINT(1) NULL,
  `out_of_limit_type` VARCHAR(255) NULL,
  `out_of_limit_duration` INT NULL,
  `out_of_limit_count` INT NULL,
  `alarm_status` VARCHAR(255) NULL,
  `alarm_level` VARCHAR(255) NULL,
  `alarm_content` VARCHAR(255) NULL,
  `alarm_time` DATETIME NULL,
  `alarm_method` VARCHAR(255) NULL,
  `alarm_recipients` VARCHAR(255) NULL,
  `handle_status` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handle_time` DATETIME NULL,
  `handle_measure` VARCHAR(255) NULL,
  `handle_result` VARCHAR(255) NULL,
  `device_code` VARCHAR(255) NULL,
  `device_name` VARCHAR(255) NULL,
  `device_type` VARCHAR(255) NULL,
  `device_status` VARCHAR(255) NULL,
  `battery_level` INT NULL,
  `signal_strength` INT NULL,
  `last_communication_time` DATETIME NULL,
  `monitor_method` VARCHAR(255) NULL,
  `recorder_id` INT NULL,
  `recorder_name` VARCHAR(255) NULL,
  `batch_number` VARCHAR(255) NULL,
  `product_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `transport_number` VARCHAR(255) NULL,
  `vehicle_number` VARCHAR(255) NULL,
  `temperature_curve` VARCHAR(255) NULL,
  `humidity_curve` VARCHAR(255) NULL,
  `upload_time` DATETIME NULL,
  `is_synced` TINYINT(1) NULL,
  `sync_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_cold_chain_temperature';

DROP TABLE IF EXISTS `erp_stock_out_record`;
CREATE TABLE IF NOT EXISTS `erp_stock_out_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `record_no` VARCHAR(255) NULL,
  `warehouse_id` BIGINT NULL,
  `product_id` BIGINT NULL,
  `quantity` INT NULL,
  `status` VARCHAR(255) NULL,
  `out_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_stock_out_record';

DROP TABLE IF EXISTS `erp_warehouse`;
CREATE TABLE IF NOT EXISTS `erp_warehouse` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `warehouse_code` VARCHAR(255) NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `warehouse_type` VARCHAR(255) NULL,
  `warehouse_level` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `province` VARCHAR(255) NULL,
  `city` VARCHAR(255) NULL,
  `district` VARCHAR(255) NULL,
  `address` VARCHAR(255) NULL,
  `postal_code` VARCHAR(255) NULL,
  `area` DECIMAL(10,2) NULL,
  `used_area` DECIMAL(10,2) NULL,
  `available_area` DECIMAL(10,2) NULL,
  `usage_rate` DECIMAL(10,2) NULL,
  `volume` DECIMAL(10,2) NULL,
  `load_capacity` DECIMAL(10,2) NULL,
  `manager_id` INT NULL,
  `manager_name` VARCHAR(255) NULL,
  `contact_person` VARCHAR(255) NULL,
  `contact_phone` VARCHAR(255) NULL,
  `email` VARCHAR(255) NULL,
  `min_temperature` DECIMAL(10,2) NULL,
  `max_temperature` DECIMAL(10,2) NULL,
  `min_humidity` DECIMAL(10,2) NULL,
  `max_humidity` DECIMAL(10,2) NULL,
  `is_cold_chain` TINYINT(1) NULL,
  `is_constant_temperature` TINYINT(1) NULL,
  `is_dangerous` TINYINT(1) NULL,
  `is_bonded` TINYINT(1) NULL,
  `is_gsp_certified` TINYINT(1) NULL,
  `gsp_certify_expiry_date` DATETIME NULL,
  `description` VARCHAR(255) NULL,
  `images` VARCHAR(255) NULL,
  `layout_image` VARCHAR(255) NULL,
  `enable_date` DATETIME NULL,
  `close_date` DATETIME NULL,
  `close_reason` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_warehouse';

DROP TABLE IF EXISTS `erp_warehouse_equipment`;
CREATE TABLE IF NOT EXISTS `erp_warehouse_equipment` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `equipment_code` VARCHAR(255) NULL,
  `equipment_name` VARCHAR(255) NULL,
  `equipment_type` VARCHAR(255) NULL,
  `equipment_category` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `zone_id` INT NULL,
  `zone_name` VARCHAR(255) NULL,
  `location` VARCHAR(255) NULL,
  `brand` VARCHAR(255) NULL,
  `model` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `manufacturer` VARCHAR(255) NULL,
  `supplier` VARCHAR(255) NULL,
  `purchase_date` DATETIME NULL,
  `enable_date` DATETIME NULL,
  `purchase_amount` DECIMAL(10,2) NULL,
  `original_value` DECIMAL(10,2) NULL,
  `net_value` DECIMAL(10,2) NULL,
  `residual_value` DECIMAL(10,2) NULL,
  `depreciation_years` INT NULL,
  `depreciated_months` INT NULL,
  `monthly_depreciation` DECIMAL(10,2) NULL,
  `accumulated_depreciation` DECIMAL(10,2) NULL,
  `warranty_period` INT NULL,
  `warranty_expiry_date` DATETIME NULL,
  `next_maintenance_date` DATETIME NULL,
  `last_maintenance_date` DATETIME NULL,
  `maintenance_cycle` INT NULL,
  `maintenance_records` VARCHAR(255) NULL,
  `repair_records` VARCHAR(255) NULL,
  `failure_records` VARCHAR(255) NULL,
  `usage_hours` DECIMAL(10,2) NULL,
  `rated_load` DECIMAL(10,2) NULL,
  `max_load` DECIMAL(10,2) NULL,
  `length` DECIMAL(10,2) NULL,
  `width` DECIMAL(10,2) NULL,
  `height` DECIMAL(10,2) NULL,
  `weight` DECIMAL(10,2) NULL,
  `power` DECIMAL(10,2) NULL,
  `voltage` VARCHAR(255) NULL,
  `energy_type` VARCHAR(255) NULL,
  `operation_requirement` VARCHAR(255) NULL,
  `safety_notes` VARCHAR(255) NULL,
  `operator_id` INT NULL,
  `operator_name` VARCHAR(255) NULL,
  `custodian_id` INT NULL,
  `custodian_name` VARCHAR(255) NULL,
  `images` VARCHAR(255) NULL,
  `manual` VARCHAR(255) NULL,
  `certificate` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_warehouse_equipment';

DROP TABLE IF EXISTS `erp_warehouse_location`;
CREATE TABLE IF NOT EXISTS `erp_warehouse_location` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `zone_id` INT NULL,
  `zone_name` VARCHAR(255) NULL,
  `shelf_id` INT NULL,
  `shelf_name` VARCHAR(255) NULL,
  `location_code` VARCHAR(255) NULL,
  `location_name` VARCHAR(255) NULL,
  `full_code` VARCHAR(255) NULL,
  `row_number` VARCHAR(255) NULL,
  `column_number` VARCHAR(255) NULL,
  `layer_number` VARCHAR(255) NULL,
  `grid_number` VARCHAR(255) NULL,
  `location_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `length` DECIMAL(10,2) NULL,
  `width` DECIMAL(10,2) NULL,
  `height` DECIMAL(10,2) NULL,
  `volume` DECIMAL(10,2) NULL,
  `load_capacity` DECIMAL(10,2) NULL,
  `current_quantity` INT NULL,
  `max_quantity` INT NULL,
  `min_quantity` INT NULL,
  `quantity_usage_rate` DECIMAL(10,2) NULL,
  `product_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `batch_number` VARCHAR(255) NULL,
  `allow_mix` TINYINT(1) NULL,
  `is_fifo` TINYINT(1) NULL,
  `is_picking_location` TINYINT(1) NULL,
  `picking_priority` INT NULL,
  `putaway_priority` INT NULL,
  `temperature_requirement` VARCHAR(255) NULL,
  `humidity_requirement` VARCHAR(255) NULL,
  `special_requirement` VARCHAR(255) NULL,
  `apply_product_types` VARCHAR(255) NULL,
  `apply_categories` VARCHAR(255) NULL,
  `last_check_time` DATETIME NULL,
  `last_in_time` DATETIME NULL,
  `last_out_time` DATETIME NULL,
  `location_label` VARCHAR(255) NULL,
  `barcode` VARCHAR(255) NULL,
  `qr_code` VARCHAR(255) NULL,
  `rfid_tag` VARCHAR(255) NULL,
  `images` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_warehouse_location';

DROP TABLE IF EXISTS `erp_warehouse_shelf`;
CREATE TABLE IF NOT EXISTS `erp_warehouse_shelf` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `zone_id` INT NULL,
  `zone_name` VARCHAR(255) NULL,
  `shelf_code` VARCHAR(255) NULL,
  `shelf_name` VARCHAR(255) NULL,
  `shelf_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `shelf_group` VARCHAR(255) NULL,
  `row_number` VARCHAR(255) NULL,
  `column_number` VARCHAR(255) NULL,
  `layers` INT NULL,
  `locations_per_layer` INT NULL,
  `total_locations` INT NULL,
  `used_locations` INT NULL,
  `available_locations` INT NULL,
  `length` DECIMAL(10,2) NULL,
  `width` DECIMAL(10,2) NULL,
  `height` DECIMAL(10,2) NULL,
  `load_capacity` DECIMAL(10,2) NULL,
  `layer_load_capacity` DECIMAL(10,2) NULL,
  `self_weight` DECIMAL(10,2) NULL,
  `material` VARCHAR(255) NULL,
  `color` VARCHAR(255) NULL,
  `manufacturer` VARCHAR(255) NULL,
  `brand` VARCHAR(255) NULL,
  `model` VARCHAR(255) NULL,
  `purchase_date` DATETIME NULL,
  `enable_date` DATETIME NULL,
  `warranty_period` INT NULL,
  `warranty_expiry_date` DATETIME NULL,
  `supplier` VARCHAR(255) NULL,
  `purchase_amount` DECIMAL(10,2) NULL,
  `apply_product_types` VARCHAR(255) NULL,
  `apply_categories` VARCHAR(255) NULL,
  `storage_strategy` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `images` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_warehouse_shelf';

DROP TABLE IF EXISTS `erp_warehouse_staff`;
CREATE TABLE IF NOT EXISTS `erp_warehouse_staff` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `staff_code` VARCHAR(255) NULL,
  `staff_name` VARCHAR(255) NULL,
  `gender` VARCHAR(255) NULL,
  `birth_date` DATETIME NULL,
  `age` INT NULL,
  `id_card` VARCHAR(255) NULL,
  `phone` VARCHAR(255) NULL,
  `email` VARCHAR(255) NULL,
  `emergency_contact` VARCHAR(255) NULL,
  `emergency_phone` VARCHAR(255) NULL,
  `address` VARCHAR(255) NULL,
  `hire_date` DATETIME NULL,
  `resignation_date` DATETIME NULL,
  `resignation_reason` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `position` VARCHAR(255) NULL,
  `position_level` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `zone_id` INT NULL,
  `zone_name` VARCHAR(255) NULL,
  `supervisor_id` INT NULL,
  `supervisor_name` VARCHAR(255) NULL,
  `job_type` VARCHAR(255) NULL,
  `job_responsibilities` VARCHAR(255) NULL,
  `shift_type` VARCHAR(255) NULL,
  `shift_time` VARCHAR(255) NULL,
  `base_salary` DECIMAL(10,2) NULL,
  `position_allowance` DECIMAL(10,2) NULL,
  `performance_coefficient` DECIMAL(10,2) NULL,
  `education` VARCHAR(255) NULL,
  `major` VARCHAR(255) NULL,
  `graduated_school` VARCHAR(255) NULL,
  `graduation_date` DATETIME NULL,
  `work_experience_years` INT NULL,
  `professional_certificate` VARCHAR(255) NULL,
  `forklift_certificate` VARCHAR(255) NULL,
  `health_certificate` VARCHAR(255) NULL,
  `health_certificate_expiry` DATETIME NULL,
  `training_records` VARCHAR(255) NULL,
  `skill_level` VARCHAR(255) NULL,
  `performance_score` DECIMAL(10,2) NULL,
  `reward_punishment_records` VARCHAR(255) NULL,
  `attendance_records` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_warehouse_staff';

DROP TABLE IF EXISTS `erp_warehouse_zone`;
CREATE TABLE IF NOT EXISTS `erp_warehouse_zone` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `warehouse_id` INT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `zone_code` VARCHAR(255) NULL,
  `zone_name` VARCHAR(255) NULL,
  `zone_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `floor` VARCHAR(255) NULL,
  `area` DECIMAL(10,2) NULL,
  `used_area` DECIMAL(10,2) NULL,
  `available_area` DECIMAL(10,2) NULL,
  `usage_rate` DECIMAL(10,2) NULL,
  `total_shelves` INT NULL,
  `used_shelves` INT NULL,
  `available_shelves` INT NULL,
  `total_locations` INT NULL,
  `used_locations` INT NULL,
  `available_locations` INT NULL,
  `location_usage_rate` DECIMAL(10,2) NULL,
  `storage_capacity` INT NULL,
  `current_stock` INT NULL,
  `stock_usage_rate` DECIMAL(10,2) NULL,
  `min_temperature` DECIMAL(10,2) NULL,
  `max_temperature` DECIMAL(10,2) NULL,
  `min_humidity` DECIMAL(10,2) NULL,
  `max_humidity` DECIMAL(10,2) NULL,
  `is_cold_chain` TINYINT(1) NULL,
  `is_constant_temperature` TINYINT(1) NULL,
  `is_dangerous` TINYINT(1) NULL,
  `is_special_management` TINYINT(1) NULL,
  `apply_product_types` VARCHAR(255) NULL,
  `apply_categories` VARCHAR(255) NULL,
  `storage_strategy` VARCHAR(255) NULL,
  `picking_strategy` VARCHAR(255) NULL,
  `replenishment_strategy` VARCHAR(255) NULL,
  `replenishment_point` INT NULL,
  `replenishment_quantity` INT NULL,
  `person_in_charge_id` INT NULL,
  `person_in_charge_name` VARCHAR(255) NULL,
  `person_in_charge_phone` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `layout_image` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='erp_warehouse_zone';

DROP TABLE IF EXISTS `examination`;
CREATE TABLE IF NOT EXISTS `examination` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medical_record_id` INT NULL,
  `examination_type` VARCHAR(255) NULL,
  `examination_date` DATE NULL,
  `result` VARCHAR(255) NULL,
  `report_url` VARCHAR(255) NULL,
  `doctor_notes` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='examination';

DROP TABLE IF EXISTS `exception_audit_log`;
CREATE TABLE IF NOT EXISTS `exception_audit_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `log_no` VARCHAR(255) NULL,
  `exception_id` BIGINT NULL,
  `exception_no` VARCHAR(255) NULL,
  `audit_operation` VARCHAR(255) NULL,
  `operator_id` BIGINT NULL,
  `operator_name` VARCHAR(255) NULL,
  `operator_role` VARCHAR(255) NULL,
  `operator_ip` VARCHAR(255) NULL,
  `operator_agent` VARCHAR(255) NULL,
  `operation_module` VARCHAR(255) NULL,
  `table_name` VARCHAR(255) NULL,
  `record_id` BIGINT NULL,
  `before_data` VARCHAR(255) NULL,
  `after_data` VARCHAR(255) NULL,
  `changed_fields` VARCHAR(255) NULL,
  `operation_remark` VARCHAR(255) NULL,
  `operation_result` VARCHAR(255) NULL,
  `error_message` VARCHAR(255) NULL,
  `operation_duration` BIGINT NULL,
  `is_sensitive` TINYINT(1) NULL,
  `sensitive_reason` VARCHAR(255) NULL,
  `need_approval` TINYINT(1) NULL,
  `approval_status` VARCHAR(255) NULL,
  `approver_id` BIGINT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approval_time` DATETIME NULL,
  `approval_opinion` VARCHAR(255) NULL,
  `risk_level` VARCHAR(255) NULL,
  `risk_assessment` VARCHAR(255) NULL,
  `business_id` VARCHAR(255) NULL,
  `business_type` VARCHAR(255) NULL,
  `extra_info` VARCHAR(255) NULL,
  `operation_time` DATETIME NULL,
  `create_time` DATETIME NULL,
  `deleted` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='exception_audit_log';

DROP TABLE IF EXISTS `exception_process_record`;
CREATE TABLE IF NOT EXISTS `exception_process_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `exception_id` BIGINT NULL,
  `step` INT NULL,
  `operation_type` VARCHAR(255) NULL,
  `operator_id` BIGINT NULL,
  `operator_name` VARCHAR(255) NULL,
  `operator_role` VARCHAR(255) NULL,
  `operation_remark` VARCHAR(255) NULL,
  `before_status` VARCHAR(255) NULL,
  `after_status` VARCHAR(255) NULL,
  `before_level` INT NULL,
  `after_level` INT NULL,
  `assigned_to` BIGINT NULL,
  `assigned_to_name` VARCHAR(255) NULL,
  `escalation_reason` VARCHAR(255) NULL,
  `escalated_level` INT NULL,
  `solution` VARCHAR(255) NULL,
  `compensation_measure` VARCHAR(255) NULL,
  `compensation_amount` VARCHAR(255) NULL,
  `compensation_type` VARCHAR(255) NULL,
  `satisfaction_rating` INT NULL,
  `user_feedback` VARCHAR(255) NULL,
  `attachments` VARCHAR(255) NULL,
  `internal_note` VARCHAR(255) NULL,
  `operation_time` DATETIME NULL,
  `create_time` DATETIME NULL,
  `update_time` DATETIME NULL,
  `deleted` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='exception_process_record';

DROP TABLE IF EXISTS `exception_record`;
CREATE TABLE IF NOT EXISTS `exception_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `exception_no` VARCHAR(255) NULL,
  `exception_type` INT NULL,
  `exception_level` INT NULL,
  `exception_status` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `stack_trace` VARCHAR(255) NULL,
  `location` VARCHAR(255) NULL,
  `business_id` VARCHAR(255) NULL,
  `business_type` VARCHAR(255) NULL,
  `user_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `request_url` VARCHAR(255) NULL,
  `request_method` VARCHAR(255) NULL,
  `request_params` VARCHAR(255) NULL,
  `user_ip` VARCHAR(255) NULL,
  `user_agent` VARCHAR(255) NULL,
  `handler_id` BIGINT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handle_remark` VARCHAR(255) NULL,
  `handle_result` VARCHAR(255) NULL,
  `compensation` VARCHAR(255) NULL,
  `compensation_amount` VARCHAR(255) NULL,
  `notified` TINYINT(1) NULL,
  `notify_time` DATETIME NULL,
  `admin_notified` TINYINT(1) NULL,
  `admin_notify_time` DATETIME NULL,
  `occur_time` DATETIME NULL,
  `handle_start_time` DATETIME NULL,
  `handle_end_time` DATETIME NULL,
  `expected_resolve_time` DATETIME NULL,
  `actual_resolve_time` DATETIME NULL,
  `response_time_minutes` INT NULL,
  `resolve_time_minutes` INT NULL,
  `is_overdue` TINYINT(1) NULL,
  `overdue_reason` VARCHAR(255) NULL,
  `escalation_count` INT NULL,
  `last_escalation_time` DATETIME NULL,
  `parent_exception_id` BIGINT NULL,
  `source` VARCHAR(255) NULL,
  `impact_scope` VARCHAR(255) NULL,
  `affected_user_count` INT NULL,
  `economic_loss` VARCHAR(255) NULL,
  `alert_triggered` TINYINT(1) NULL,
  `alert_level` INT NULL,
  `alert_time` DATETIME NULL,
  `alert_receivers` VARCHAR(255) NULL,
  `rule_id` BIGINT NULL,
  `rule_version` VARCHAR(255) NULL,
  `extra_data` VARCHAR(255) NULL,
  `create_time` DATETIME NULL,
  `update_time` DATETIME NULL,
  `create_by` BIGINT NULL,
  `update_by` BIGINT NULL,
  `deleted` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='exception_record';

DROP TABLE IF EXISTS `exception_rule`;
CREATE TABLE IF NOT EXISTS `exception_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rule_no` VARCHAR(255) NULL,
  `rule_name` VARCHAR(255) NULL,
  `rule_description` VARCHAR(255) NULL,
  `rule_type` VARCHAR(255) NULL,
  `applicable_exception_types` VARCHAR(255) NULL,
  `business_type` VARCHAR(255) NULL,
  `trigger_conditions` VARCHAR(255) NULL,
  `priority` INT NULL,
  `auto_actions` VARCHAR(255) NULL,
  `notification_strategy` VARCHAR(255) NULL,
  `escalation_strategy` VARCHAR(255) NULL,
  `timeout_minutes` INT NULL,
  `expected_resolve_minutes` INT NULL,
  `compensation_rules` VARCHAR(255) NULL,
  `default_handler_id` BIGINT NULL,
  `default_handler_name` VARCHAR(255) NULL,
  `backup_handlers` VARCHAR(255) NULL,
  `rule_version` VARCHAR(255) NULL,
  `previous_version_id` BIGINT NULL,
  `rule_status` VARCHAR(255) NULL,
  `effective_time` DATETIME NULL,
  `expire_time` DATETIME NULL,
  `execution_count` INT NULL,
  `success_count` INT NULL,
  `failure_count` INT NULL,
  `avg_process_minutes` DOUBLE NULL,
  `rule_rating` DOUBLE NULL,
  `is_system_rule` TINYINT(1) NULL,
  `remark` VARCHAR(255) NULL,
  `extra_config` VARCHAR(255) NULL,
  `create_time` DATETIME NULL,
  `update_time` DATETIME NULL,
  `create_by` BIGINT NULL,
  `update_by` BIGINT NULL,
  `deleted` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='exception_rule';

DROP TABLE IF EXISTS `expiring_product`;
CREATE TABLE IF NOT EXISTS `expiring_product` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `product_id` BIGINT NULL,
  `product_name` VARCHAR(255) NULL,
  `product_spec` VARCHAR(255) NULL,
  `batch_no` VARCHAR(255) NULL,
  `current_stock` INT NULL,
  `sale_price` DECIMAL(10,2) NULL,
  `total_value` DECIMAL(10,2) NULL,
  `production_date` DATETIME NULL,
  `shelf_life` INT NULL,
  `expiry_date` DATETIME NULL,
  `remaining_days` INT NULL,
  `expiring_threshold` INT NULL,
  `expiring_level` INT NULL,
  `warning_status` INT NULL,
  `warning_time` DATETIME NULL,
  `handle_suggestion` INT NULL,
  `handle_measure` VARCHAR(255) NULL,
  `handle_status` INT NULL,
  `handler_id` BIGINT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handle_time` DATETIME NULL,
  `handle_remark` VARCHAR(255) NULL,
  `expiry_handle` INT NULL,
  `expiry_handle_time` DATETIME NULL,
  `expiry_handle_remark` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='expiring_product';

DROP TABLE IF EXISTS `finance_transaction`;
CREATE TABLE IF NOT EXISTS `finance_transaction` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `transaction_no` VARCHAR(255) NULL,
  `business_no` VARCHAR(255) NULL,
  `business_type` VARCHAR(255) NULL,
  `transaction_type` VARCHAR(255) NULL,
  `account_type` VARCHAR(255) NULL,
  `account_id` INT NULL,
  `account_name` VARCHAR(255) NULL,
  `counter_account_type` VARCHAR(255) NULL,
  `counter_account_id` INT NULL,
  `counter_account_name` VARCHAR(255) NULL,
  `transaction_amount` DECIMAL(10,2) NULL,
  `balance_before` DECIMAL(10,2) NULL,
  `balance_after` DECIMAL(10,2) NULL,
  `currency` VARCHAR(255) NULL,
  `payment_method` VARCHAR(255) NULL,
  `payment_channel` VARCHAR(255) NULL,
  `third_party_no` VARCHAR(255) NULL,
  `transaction_status` VARCHAR(255) NULL,
  `transaction_time` DATETIME NULL,
  `complete_time` DATETIME NULL,
  `order_id` INT NULL,
  `order_no` VARCHAR(255) NULL,
  `settlement_id` BIGINT NULL,
  `invoice_id` BIGINT NULL,
  `finance_period` VARCHAR(255) NULL,
  `is_reconciled` INT NULL,
  `reconcile_time` DATETIME NULL,
  `reconciler_id` INT NULL,
  `voucher_no` VARCHAR(255) NULL,
  `voucher_attachment` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `operator_id` INT NULL,
  `operator_name` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='finance_transaction';

DROP TABLE IF EXISTS `finance_invoice`;
CREATE TABLE IF NOT EXISTS `finance_invoice` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `invoice_apply_no` VARCHAR(255) NULL,
  `invoice_code` VARCHAR(255) NULL,
  `invoice_no` VARCHAR(255) NULL,
  `invoice_type` VARCHAR(255) NULL,
  `invoice_status` VARCHAR(255) NULL,
  `apply_type` VARCHAR(255) NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `apply_time` DATETIME NULL,
  `buyer_name` VARCHAR(255) NULL,
  `buyer_tax_id` VARCHAR(255) NULL,
  `buyer_address` VARCHAR(255) NULL,
  `buyer_phone` VARCHAR(255) NULL,
  `buyer_bank` VARCHAR(255) NULL,
  `buyer_bank_account` VARCHAR(255) NULL,
  `seller_name` VARCHAR(255) NULL,
  `seller_tax_id` VARCHAR(255) NULL,
  `seller_address` VARCHAR(255) NULL,
  `seller_phone` VARCHAR(255) NULL,
  `seller_bank` VARCHAR(255) NULL,
  `seller_bank_account` VARCHAR(255) NULL,
  `item_name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `quantity` INT NULL,
  `unit_price` DECIMAL(10,2) NULL,
  `amount` DECIMAL(10,2) NULL,
  `tax_rate` DECIMAL(10,2) NULL,
  `tax_amount` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `total_amount_cn` VARCHAR(255) NULL,
  `related_type` VARCHAR(255) NULL,
  `related_id` BIGINT NULL,
  `related_no` VARCHAR(255) NULL,
  `drawer_id` INT NULL,
  `drawer_name` VARCHAR(255) NULL,
  `issue_time` DATETIME NULL,
  `auditor_id` INT NULL,
  `auditor_name` VARCHAR(255) NULL,
  `audit_time` DATETIME NULL,
  `invoice_attachment` VARCHAR(255) NULL,
  `invoice_image` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='finance_invoice';

DROP TABLE IF EXISTS `platform_income`;
CREATE TABLE IF NOT EXISTS `platform_income` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `income_no` VARCHAR(255) NULL,
  `income_type` VARCHAR(255) NULL,
  `source_type` VARCHAR(255) NULL,
  `source_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `user_id` BIGINT NULL,
  `order_no` VARCHAR(255) NULL,
  `income_amount` DECIMAL(10,2) NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `service_fee_rate` DECIMAL(10,2) NULL,
  `tax_amount` DECIMAL(10,2) NULL,
  `net_income` DECIMAL(10,2) NULL,
  `payment_method` VARCHAR(255) NULL,
  `payment_channel` VARCHAR(255) NULL,
  `transaction_no` VARCHAR(255) NULL,
  `income_date` DATE NULL,
  `settlement_status` VARCHAR(255) NULL,
  `settlement_id` BIGINT NULL,
  `settled_at` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_income';

DROP TABLE IF EXISTS `settlement`;
CREATE TABLE IF NOT EXISTS `settlement` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `settlement_no` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `settlement_period_start` DATE NULL,
  `settlement_period_end` DATE NULL,
  `total_order_amount` DECIMAL(10,2) NULL,
  `total_service_amount` DECIMAL(10,2) NULL,
  `total_product_amount` DECIMAL(10,2) NULL,
  `total_refund_amount` DECIMAL(10,2) NULL,
  `platform_commission` DECIMAL(10,2) NULL,
  `service_fee` DECIMAL(10,2) NULL,
  `penalty_amount` DECIMAL(10,2) NULL,
  `adjustment_amount` DECIMAL(10,2) NULL,
  `settlement_amount` DECIMAL(10,2) NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `order_count` INT NULL,
  `service_order_count` INT NULL,
  `product_order_count` INT NULL,
  `refund_order_count` INT NULL,
  `status` VARCHAR(255) NULL,
  `submitted_at` DATETIME NULL,
  `completed_at` DATETIME NULL,
  `bank_name` VARCHAR(255) NULL,
  `bank_account` VARCHAR(255) NULL,
  `account_name` VARCHAR(255) NULL,
  `transaction_no` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='settlement';

DROP TABLE IF EXISTS `settlement_detail`;
CREATE TABLE IF NOT EXISTS `settlement_detail` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `settlement_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `order_type` VARCHAR(255) NULL,
  `order_id` INT NULL,
  `order_no` VARCHAR(255) NULL,
  `order_amount` DECIMAL(10,2) NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `commission_amount` DECIMAL(10,2) NULL,
  `service_fee_rate` DECIMAL(10,2) NULL,
  `service_fee_amount` DECIMAL(10,2) NULL,
  `refund_amount` DECIMAL(10,2) NULL,
  `settlement_amount` DECIMAL(10,2) NULL,
  `order_time` DATETIME NULL,
  `complete_time` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='settlement_detail';

DROP TABLE IF EXISTS `tax_report`;
CREATE TABLE IF NOT EXISTS `tax_report` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `report_no` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `report_type` VARCHAR(255) NULL,
  `tax_type` VARCHAR(255) NULL,
  `report_period_start` DATE NULL,
  `report_period_end` DATE NULL,
  `total_revenue` DECIMAL(10,2) NULL,
  `total_taxable_amount` DECIMAL(10,2) NULL,
  `tax_rate` DECIMAL(10,2) NULL,
  `tax_amount` DECIMAL(10,2) NULL,
  `deductible_amount` DECIMAL(10,2) NULL,
  `actual_tax_amount` DECIMAL(10,2) NULL,
  `paid_tax_amount` DECIMAL(10,2) NULL,
  `unpaid_tax_amount` DECIMAL(10,2) NULL,
  `tax_authority` VARCHAR(255) NULL,
  `tax_declaration_no` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `submitted_at` DATETIME NULL,
  `approved_at` DATETIME NULL,
  `paid_at` DATETIME NULL,
  `approver_id` BIGINT NULL,
  `attachment_urls` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `is_deleted` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='tax_report';

DROP TABLE IF EXISTS `financial_statement`;
CREATE TABLE IF NOT EXISTS `financial_statement` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `statement_name` VARCHAR(255) NULL,
  `statement_type` INT NULL,
  `period_type` INT NULL,
  `statement_date` DATE NULL,
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `statement_status` INT NULL,
  `status` INT NULL,
  `audit_opinion` VARCHAR(255) NULL,
  `publish_time` DATETIME NULL,
  `generated_by` BIGINT NULL,
  `generated_time` DATETIME NULL,
  `auditor_id` BIGINT NULL,
  `audit_time` DATETIME NULL,
  `statement_file` VARCHAR(255) NULL,
  `export_path` VARCHAR(255) NULL,
  `export_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='financial_statement';

DROP TABLE IF EXISTS `platform_flash_order`;
CREATE TABLE IF NOT EXISTS `platform_flash_order` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `flash_sale_id` INT NULL,
  `user_id` INT NULL,
  `order_type` VARCHAR(255) NULL,
  `service_id` INT NULL,
  `product_id` INT NULL,
  `quantity` INT NULL,
  `flash_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `payment_status` VARCHAR(255) NULL,
  `payment_time` DATETIME NULL,
  `order_status` VARCHAR(255) NULL,
  `cancel_time` DATETIME NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `refund_time` DATETIME NULL,
  `ip_address` VARCHAR(255) NULL,
  `user_agent` VARCHAR(255) NULL,
  `is_bot` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_flash_order';

DROP TABLE IF EXISTS `flash_sale`;
CREATE TABLE IF NOT EXISTS `flash_sale` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `activity_name` VARCHAR(255) NULL,
  `product_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `flash_price` DECIMAL(10,2) NULL,
  `original_price` DECIMAL(10,2) NULL,
  `total_quantity` INT NULL,
  `sold_quantity` INT NULL,
  `limit_per_user` INT NULL,
  `status` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='flash_sale';

DROP TABLE IF EXISTS `funnel_step`;
CREATE TABLE IF NOT EXISTS `funnel_step` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `funnel_id` BIGINT NULL,
  `user_id` BIGINT NULL,
  `step_number` INT NULL,
  `step_name` VARCHAR(255) NULL,
  `completed_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='funnel_step';

DROP TABLE IF EXISTS `gray_release`;
CREATE TABLE IF NOT EXISTS `gray_release` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `service_name` VARCHAR(255) NULL,
  `version` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `gray_ratio` INT NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `creator_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='gray_release';

DROP TABLE IF EXISTS `gray_rule`;
CREATE TABLE IF NOT EXISTS `gray_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `gray_release_id` INT NULL,
  `rule_type` VARCHAR(255) NULL,
  `rule_key` VARCHAR(255) NULL,
  `rule_value` VARCHAR(255) NULL,
  `operator` VARCHAR(255) NULL,
  `priority` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='gray_rule';

DROP TABLE IF EXISTS `gray_whitelist`;
CREATE TABLE IF NOT EXISTS `gray_whitelist` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `gray_release_id` INT NULL,
  `user_id` INT NULL,
  `user_type` VARCHAR(255) NULL,
  `reason` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `creator_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='gray_whitelist';

DROP TABLE IF EXISTS `platform_group_buying`;
CREATE TABLE IF NOT EXISTS `platform_group_buying` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `activity_name` VARCHAR(255) NULL,
  `activity_type` VARCHAR(255) NULL,
  `service_id` INT NULL,
  `product_id` INT NULL,
  `merchant_id` INT NULL,
  `group_size` INT NULL,
  `group_price` DECIMAL(10,2) NULL,
  `original_price` DECIMAL(10,2) NULL,
  `discount_rate` DECIMAL(10,2) NULL,
  `max_groups` INT NULL,
  `max_join_per_user` INT NULL,
  `virtual_groups` INT NULL,
  `auto_join` TINYINT(1) NULL,
  `auto_refund` TINYINT(1) NULL,
  `refund_time` INT NULL,
  `share_title` VARCHAR(255) NULL,
  `share_description` VARCHAR(255) NULL,
  `share_image` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `auto_start` TINYINT(1) NULL,
  `total_participants` INT NULL,
  `total_groups` INT NULL,
  `total_sales` DECIMAL(10,2) NULL,
  `success_rate` DECIMAL(10,2) NULL,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_group_buying';

DROP TABLE IF EXISTS `platform_group_order`;
CREATE TABLE IF NOT EXISTS `platform_group_order` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `group_buying_id` INT NULL,
  `group_id` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `order_type` VARCHAR(255) NULL,
  `service_id` INT NULL,
  `product_id` INT NULL,
  `quantity` INT NULL,
  `group_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `is_leader` TINYINT(1) NULL,
  `group_status` VARCHAR(255) NULL,
  `group_start_time` DATETIME NULL,
  `group_end_time` DATETIME NULL,
  `group_success_time` DATETIME NULL,
  `payment_status` VARCHAR(255) NULL,
  `payment_time` DATETIME NULL,
  `refund_time` DATETIME NULL,
  `refund_reason` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_group_order';

DROP TABLE IF EXISTS `hardware_device`;
CREATE TABLE IF NOT EXISTS `hardware_device` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `device_name` VARCHAR(255) NULL,
  `device_code` VARCHAR(255) NULL,
  `device_type` VARCHAR(255) NULL,
  `device_model` VARCHAR(255) NULL,
  `manufacturer` VARCHAR(255) NULL,
  `serial_number` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `shop_id` BIGINT NULL,
  `location` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `port` INT NULL,
  `protocol` VARCHAR(255) NULL,
  `connection_config` VARCHAR(255) NULL,
  `status` INT NULL,
  `online_status` INT NULL,
  `last_heartbeat` DATETIME NULL,
  `firmware_version` VARCHAR(255) NULL,
  `last_data_at` DATETIME NULL,
  `data_count` INT NULL,
  `error_count` INT NULL,
  `last_error` VARCHAR(255) NULL,
  `latitude` DECIMAL(10,2) NULL,
  `longitude` DECIMAL(10,2) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='hardware_device';

DROP TABLE IF EXISTS `health_package`;
CREATE TABLE IF NOT EXISTS `health_package` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `price` DECIMAL(10,2) NULL,
  `duration_days` INT NULL,
  `services_included` VARCHAR(255) NULL,
  `pet_type_id` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='health_package';

DROP TABLE IF EXISTS `his_consultation_record`;
CREATE TABLE IF NOT EXISTS `his_consultation_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medical_record_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `pet_id` BIGINT NULL,
  `doctor_id` BIGINT NULL,
  `doctor_name` VARCHAR(255) NULL,
  `consultation_time` DATETIME NULL,
  `inquiry_content` VARCHAR(255) NULL,
  `clinical_symptoms` VARCHAR(255) NULL,
  `preliminary_diagnosis` VARCHAR(255) NULL,
  `diagnosis_code` VARCHAR(255) NULL,
  `suggested_examinations` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `remarks` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_consultation_record';

DROP TABLE IF EXISTS `his_diagnosis_result`;
CREATE TABLE IF NOT EXISTS `his_diagnosis_result` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medical_record_id` BIGINT NULL,
  `consultation_record_id` BIGINT NULL,
  `diagnosis_type` VARCHAR(255) NULL,
  `diagnosis_name` VARCHAR(255) NULL,
  `diagnosis_code` VARCHAR(255) NULL,
  `diagnosis_description` VARCHAR(255) NULL,
  `diagnosis_basis` VARCHAR(255) NULL,
  `differential_diagnosis` VARCHAR(255) NULL,
  `severity_level` VARCHAR(255) NULL,
  `prognosis` VARCHAR(255) NULL,
  `doctor_id` BIGINT NULL,
  `doctor_name` VARCHAR(255) NULL,
  `diagnosis_time` DATETIME NULL,
  `review_status` VARCHAR(255) NULL,
  `reviewer_id` BIGINT NULL,
  `review_time` DATETIME NULL,
  `review_comment` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_diagnosis_result';

DROP TABLE IF EXISTS `his_disinfection_record`;
CREATE TABLE IF NOT EXISTS `his_disinfection_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `object_type` VARCHAR(255) NULL,
  `object_id` BIGINT NULL,
  `object_name` VARCHAR(255) NULL,
  `disinfection_type` VARCHAR(255) NULL,
  `disinfection_method` VARCHAR(255) NULL,
  `disinfectant_name` VARCHAR(255) NULL,
  `disinfectant_concentration` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `duration` INT NULL,
  `temperature` VARCHAR(255) NULL,
  `humidity` VARCHAR(255) NULL,
  `operator_id` BIGINT NULL,
  `operator_name` VARCHAR(255) NULL,
  `supervisor_id` BIGINT NULL,
  `supervisor_name` VARCHAR(255) NULL,
  `disinfection_effect` VARCHAR(255) NULL,
  `biological_test_result` VARCHAR(255) NULL,
  `biological_test_time` DATETIME NULL,
  `biological_tester` VARCHAR(255) NULL,
  `next_disinfection_time` DATETIME NULL,
  `disinfection_description` VARCHAR(255) NULL,
  `exception_description` VARCHAR(255) NULL,
  `exception_treatment` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_disinfection_record';

DROP TABLE IF EXISTS `his_drug`;
CREATE TABLE IF NOT EXISTS `his_drug` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `category_id` BIGINT NULL,
  `category_name` VARCHAR(255) NULL,
  `drug_name` VARCHAR(255) NULL,
  `generic_name` VARCHAR(255) NULL,
  `drug_code` VARCHAR(255) NULL,
  `barcode` VARCHAR(255) NULL,
  `pinyin_code` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `dosage_form` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `manufacturer` VARCHAR(255) NULL,
  `batch_number` VARCHAR(255) NULL,
  `approval_number` VARCHAR(255) NULL,
  `purchase_price` DECIMAL(10,2) NULL,
  `retail_price` DECIMAL(10,2) NULL,
  `member_price` DECIMAL(10,2) NULL,
  `shelf_life` INT NULL,
  `production_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `storage_condition` VARCHAR(255) NULL,
  `indications` VARCHAR(255) NULL,
  `usage_dosage` VARCHAR(255) NULL,
  `adverse_reactions` VARCHAR(255) NULL,
  `contraindications` VARCHAR(255) NULL,
  `precautions` VARCHAR(255) NULL,
  `image_url` VARCHAR(255) NULL,
  `instruction_manual` VARCHAR(255) NULL,
  `special_type` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_drug';

DROP TABLE IF EXISTS `his_drug_category`;
CREATE TABLE IF NOT EXISTS `his_drug_category` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `parent_id` BIGINT NULL,
  `category_name` VARCHAR(255) NULL,
  `category_code` VARCHAR(255) NULL,
  `level` INT NULL,
  `icon` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_drug_category';

DROP TABLE IF EXISTS `his_drug_inbound`;
CREATE TABLE IF NOT EXISTS `his_drug_inbound` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `inbound_number` VARCHAR(255) NULL,
  `drug_id` BIGINT NULL,
  `drug_name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `batch_number` VARCHAR(255) NULL,
  `production_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `purchase_price` DECIMAL(10,2) NULL,
  `inbound_amount` DECIMAL(10,2) NULL,
  `supplier_id` BIGINT NULL,
  `supplier_name` VARCHAR(255) NULL,
  `supplier_contact` VARCHAR(255) NULL,
  `supplier_phone` VARCHAR(255) NULL,
  `purchase_order_number` VARCHAR(255) NULL,
  `inbound_type` VARCHAR(255) NULL,
  `warehouse` VARCHAR(255) NULL,
  `storage_location` VARCHAR(255) NULL,
  `inspector_id` BIGINT NULL,
  `inspector_name` VARCHAR(255) NULL,
  `inspection_time` DATETIME NULL,
  `inspection_result` VARCHAR(255) NULL,
  `unqualified_reason` VARCHAR(255) NULL,
  `operator_id` BIGINT NULL,
  `operator_name` VARCHAR(255) NULL,
  `inbound_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_drug_inbound';

DROP TABLE IF EXISTS `his_drug_inventory`;
CREATE TABLE IF NOT EXISTS `his_drug_inventory` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `drug_id` BIGINT NULL,
  `drug_name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `batch_number` VARCHAR(255) NULL,
  `production_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `purchase_price` DECIMAL(10,2) NULL,
  `retail_price` DECIMAL(10,2) NULL,
  `inventory_amount` DECIMAL(10,2) NULL,
  `storage_location` VARCHAR(255) NULL,
  `storage_condition` VARCHAR(255) NULL,
  `supplier_id` BIGINT NULL,
  `supplier_name` VARCHAR(255) NULL,
  `inbound_order_id` BIGINT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_drug_inventory';

DROP TABLE IF EXISTS `his_drug_outbound`;
CREATE TABLE IF NOT EXISTS `his_drug_outbound` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `outbound_number` VARCHAR(255) NULL,
  `drug_id` BIGINT NULL,
  `drug_name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `batch_number` VARCHAR(255) NULL,
  `expiry_date` DATETIME NULL,
  `retail_price` DECIMAL(10,2) NULL,
  `outbound_amount` DECIMAL(10,2) NULL,
  `outbound_type` VARCHAR(255) NULL,
  `related_order_id` BIGINT NULL,
  `related_order_number` VARCHAR(255) NULL,
  `receiver_id` BIGINT NULL,
  `receiver_name` VARCHAR(255) NULL,
  `receiver_department` VARCHAR(255) NULL,
  `receiver_phone` VARCHAR(255) NULL,
  `warehouse` VARCHAR(255) NULL,
  `sender_id` BIGINT NULL,
  `sender_name` VARCHAR(255) NULL,
  `send_time` DATETIME NULL,
  `reviewer_id` BIGINT NULL,
  `reviewer_name` VARCHAR(255) NULL,
  `review_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_drug_outbound';

DROP TABLE IF EXISTS `his_drug_stock_warning`;
CREATE TABLE IF NOT EXISTS `his_drug_stock_warning` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `drug_id` BIGINT NULL,
  `drug_name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `current_quantity` INT NULL,
  `min_stock_warning` INT NULL,
  `max_stock` INT NULL,
  `warning_type` VARCHAR(255) NULL,
  `warning_level` VARCHAR(255) NULL,
  `warning_content` VARCHAR(255) NULL,
  `suggestion` VARCHAR(255) NULL,
  `handler_id` BIGINT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handle_time` DATETIME NULL,
  `handle_description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_drug_stock_warning';

DROP TABLE IF EXISTS `his_examination_application`;
CREATE TABLE IF NOT EXISTS `his_examination_application` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `application_no` VARCHAR(255) NULL,
  `visit_id` BIGINT NULL,
  `application_number` VARCHAR(255) NULL,
  `medical_record_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `pet_id` BIGINT NULL,
  `pet_name` VARCHAR(255) NULL,
  `pet_type` VARCHAR(255) NULL,
  `pet_age` INT NULL,
  `pet_gender` VARCHAR(255) NULL,
  `pet_weight` DECIMAL(10,2) NULL,
  `doctor_id` BIGINT NULL,
  `doctor_name` VARCHAR(255) NULL,
  `department_id` BIGINT NULL,
  `department_name` VARCHAR(255) NULL,
  `examination_item_id` BIGINT NULL,
  `examination_item_name` VARCHAR(255) NULL,
  `examination_purpose` VARCHAR(255) NULL,
  `clinical_symptoms` VARCHAR(255) NULL,
  `clinical_diagnosis` VARCHAR(255) NULL,
  `preliminary_diagnosis` VARCHAR(255) NULL,
  `application_type` VARCHAR(255) NULL,
  `priority` VARCHAR(255) NULL,
  `appointment_time` DATETIME NULL,
  `application_status` VARCHAR(255) NULL,
  `examination_notes` VARCHAR(255) NULL,
  `payment_status` VARCHAR(255) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `cancel_time` DATETIME NULL,
  `complete_time` DATETIME NULL,
  `specimen_collection_time` DATETIME NULL,
  `specimen_receive_time` DATETIME NULL,
  `remarks` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_examination_application';

DROP TABLE IF EXISTS `his_examination_item`;
CREATE TABLE IF NOT EXISTS `his_examination_item` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `item_code` VARCHAR(255) NULL,
  `item_name` VARCHAR(255) NULL,
  `item_category` VARCHAR(255) NULL,
  `item_description` VARCHAR(255) NULL,
  `indications` VARCHAR(255) NULL,
  `contraindications` VARCHAR(255) NULL,
  `precautions` VARCHAR(255) NULL,
  `examination_part` VARCHAR(255) NULL,
  `standard_price` DECIMAL(10,2) NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `execution_department` VARCHAR(255) NULL,
  `duration` INT NULL,
  `report_template` VARCHAR(255) NULL,
  `normal_reference` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_examination_item';

DROP TABLE IF EXISTS `his_examination_result`;
CREATE TABLE IF NOT EXISTS `his_examination_result` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `application_id` BIGINT NULL,
  `application_no` VARCHAR(255) NULL,
  `examination_item_id` BIGINT NULL,
  `item_name` VARCHAR(255) NULL,
  `item_type` VARCHAR(255) NULL,
  `pet_id` BIGINT NULL,
  `pet_name` VARCHAR(255) NULL,
  `examiner_id` BIGINT NULL,
  `examiner_name` VARCHAR(255) NULL,
  `examination_time` DATETIME NULL,
  `result_description` VARCHAR(255) NULL,
  `result_data` VARCHAR(255) NULL,
  `result_conclusion` VARCHAR(255) NULL,
  `result_status` VARCHAR(255) NULL,
  `critical_value_note` VARCHAR(255) NULL,
  `is_critical` TINYINT(1) NULL,
  `reviewer_id` BIGINT NULL,
  `reviewer_name` VARCHAR(255) NULL,
  `review_status` VARCHAR(255) NULL,
  `review_time` DATETIME NULL,
  `review_opinion` VARCHAR(255) NULL,
  `result_record_time` DATETIME NULL,
  `specimen_collection_time` DATETIME NULL,
  `specimen_receive_time` DATETIME NULL,
  `report_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_examination_result';

DROP TABLE IF EXISTS `his_medical_record`;
CREATE TABLE IF NOT EXISTS `his_medical_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `record_number` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `pet_id` BIGINT NULL,
  `pet_name` VARCHAR(255) NULL,
  `pet_type` VARCHAR(255) NULL,
  `pet_breed` VARCHAR(255) NULL,
  `pet_age` INT NULL,
  `pet_weight` DECIMAL(10,2) NULL,
  `pet_gender` VARCHAR(255) NULL,
  `owner_id` BIGINT NULL,
  `owner_name` VARCHAR(255) NULL,
  `owner_phone` VARCHAR(255) NULL,
  `doctor_id` BIGINT NULL,
  `doctor_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `chief_complaint` VARCHAR(255) NULL,
  `present_illness` VARCHAR(255) NULL,
  `past_history` VARCHAR(255) NULL,
  `physical_examination` VARCHAR(255) NULL,
  `preliminary_diagnosis` VARCHAR(255) NULL,
  `confirmed_diagnosis` VARCHAR(255) NULL,
  `diagnosis_code` VARCHAR(255) NULL,
  `treatment_plan` VARCHAR(255) NULL,
  `medical_advice` VARCHAR(255) NULL,
  `prescription_id` BIGINT NULL,
  `examination_ids` VARCHAR(255) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `paid_amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `record_type` VARCHAR(255) NULL,
  `urgency_level` VARCHAR(255) NULL,
  `archived_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_medical_record';

DROP TABLE IF EXISTS `his_medical_record_attachment`;
CREATE TABLE IF NOT EXISTS `his_medical_record_attachment` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medical_record_id` BIGINT NULL,
  `attachment_type` VARCHAR(255) NULL,
  `file_name` VARCHAR(255) NULL,
  `file_path` VARCHAR(255) NULL,
  `file_size` BIGINT NULL,
  `mime_type` VARCHAR(255) NULL,
  `uploaded_by` BIGINT NULL,
  `uploaded_at` DATETIME NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_medical_record_attachment';

DROP TABLE IF EXISTS `his_medical_record_detail`;
CREATE TABLE IF NOT EXISTS `his_medical_record_detail` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medical_record_id` BIGINT NULL,
  `detail_type` VARCHAR(255) NULL,
  `item_id` BIGINT NULL,
  `item_name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `quantity` INT NULL,
  `unit_price` VARCHAR(255) NULL,
  `total_price` VARCHAR(255) NULL,
  `execute_status` VARCHAR(255) NULL,
  `execute_doctor_id` BIGINT NULL,
  `execute_doctor_name` VARCHAR(255) NULL,
  `execute_time` DATETIME NULL,
  `description` VARCHAR(255) NULL,
  `execute_result` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_medical_record_detail';

DROP TABLE IF EXISTS `his_medical_record_permission`;
CREATE TABLE IF NOT EXISTS `his_medical_record_permission` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medical_record_id` BIGINT NULL,
  `user_id` BIGINT NULL,
  `user_type` VARCHAR(255) NULL,
  `permission_type` VARCHAR(255) NULL,
  `granted_by` BIGINT NULL,
  `granted_at` DATETIME NULL,
  `expire_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_medical_record_permission';

DROP TABLE IF EXISTS `his_prescription`;
CREATE TABLE IF NOT EXISTS `his_prescription` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `prescription_number` VARCHAR(255) NULL,
  `medical_record_id` BIGINT NULL,
  `treatment_plan_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `pet_id` BIGINT NULL,
  `pet_name` VARCHAR(255) NULL,
  `pet_weight` DECIMAL(10,2) NULL,
  `prescription_type` VARCHAR(255) NULL,
  `prescription_content` VARCHAR(255) NULL,
  `total_dosage` VARCHAR(255) NULL,
  `dosage_frequency` VARCHAR(255) NULL,
  `administration_route` VARCHAR(255) NULL,
  `treatment_duration` INT NULL,
  `prescription_amount` DECIMAL(10,2) NULL,
  `doctor_id` BIGINT NULL,
  `doctor_name` VARCHAR(255) NULL,
  `pharmacist_id` BIGINT NULL,
  `pharmacist_name` VARCHAR(255) NULL,
  `review_status` VARCHAR(255) NULL,
  `review_time` DATETIME NULL,
  `review_comment` VARCHAR(255) NULL,
  `dispensing_status` VARCHAR(255) NULL,
  `dispenser_id` BIGINT NULL,
  `dispense_time` DATETIME NULL,
  `prescription_status` VARCHAR(255) NULL,
  `validity_period` INT NULL,
  `expire_time` DATETIME NULL,
  `remarks` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_prescription';

DROP TABLE IF EXISTS `his_prescription_item`;
CREATE TABLE IF NOT EXISTS `his_prescription_item` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `prescription_id` BIGINT NULL,
  `item_type` VARCHAR(255) NULL,
  `item_id` BIGINT NULL,
  `item_name` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `quantity` INT NULL,
  `unit_price` DECIMAL(10,2) NULL,
  `total_price` DECIMAL(10,2) NULL,
  `dosage_usage` VARCHAR(255) NULL,
  `single_dosage` VARCHAR(255) NULL,
  `frequency` VARCHAR(255) NULL,
  `remarks` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_prescription_item';

DROP TABLE IF EXISTS `his_surgery_appointment`;
CREATE TABLE IF NOT EXISTS `his_surgery_appointment` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `surgery_room_id` BIGINT NULL,
  `surgery_room_name` VARCHAR(255) NULL,
  `medical_record_id` BIGINT NULL,
  `pet_id` BIGINT NULL,
  `pet_name` VARCHAR(255) NULL,
  `pet_type` VARCHAR(255) NULL,
  `owner_id` BIGINT NULL,
  `owner_name` VARCHAR(255) NULL,
  `owner_phone` VARCHAR(255) NULL,
  `surgeon_id` BIGINT NULL,
  `surgeon_name` VARCHAR(255) NULL,
  `assistant_doctor_id` BIGINT NULL,
  `assistant_doctor_name` VARCHAR(255) NULL,
  `anesthesiologist_id` BIGINT NULL,
  `anesthesiologist_name` VARCHAR(255) NULL,
  `service_id` BIGINT NULL,
  `service_name` VARCHAR(255) NULL,
  `surgery_type` VARCHAR(255) NULL,
  `surgery_level` VARCHAR(255) NULL,
  `appointment_time` DATETIME NULL,
  `estimated_start_time` DATETIME NULL,
  `estimated_end_time` DATETIME NULL,
  `actual_start_time` DATETIME NULL,
  `actual_end_time` DATETIME NULL,
  `anesthesia_method` VARCHAR(255) NULL,
  `surgery_fee` DECIMAL(10,2) NULL,
  `anesthesia_fee` DECIMAL(10,2) NULL,
  `total_fee` DECIMAL(10,2) NULL,
  `preoperative_diagnosis` VARCHAR(255) NULL,
  `preoperative_notes` VARCHAR(255) NULL,
  `postoperative_notes` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_surgery_appointment';

DROP TABLE IF EXISTS `his_surgery_instrument`;
CREATE TABLE IF NOT EXISTS `his_surgery_instrument` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `instrument_number` VARCHAR(255) NULL,
  `instrument_name` VARCHAR(255) NULL,
  `instrument_category` VARCHAR(255) NULL,
  `instrument_type` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `brand` VARCHAR(255) NULL,
  `manufacturer` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `unit_price` DECIMAL(10,2) NULL,
  `storage_location` VARCHAR(255) NULL,
  `sterile_expiry_date` DATETIME NULL,
  `last_disinfection_time` DATETIME NULL,
  `next_disinfection_time` DATETIME NULL,
  `last_maintenance_time` DATETIME NULL,
  `next_maintenance_time` DATETIME NULL,
  `image_url` VARCHAR(255) NULL,
  `usage_instruction` VARCHAR(255) NULL,
  `precautions` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_surgery_instrument';

DROP TABLE IF EXISTS `his_surgery_record`;
CREATE TABLE IF NOT EXISTS `his_surgery_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `appointment_id` BIGINT NULL,
  `medical_record_id` BIGINT NULL,
  `pet_id` BIGINT NULL,
  `pet_name` VARCHAR(255) NULL,
  `owner_id` BIGINT NULL,
  `owner_name` VARCHAR(255) NULL,
  `surgeon_id` BIGINT NULL,
  `surgeon_name` VARCHAR(255) NULL,
  `assistant_doctor_id` BIGINT NULL,
  `assistant_doctor_name` VARCHAR(255) NULL,
  `anesthesiologist_id` BIGINT NULL,
  `anesthesiologist_name` VARCHAR(255) NULL,
  `surgery_room_id` BIGINT NULL,
  `surgery_room_name` VARCHAR(255) NULL,
  `service_id` BIGINT NULL,
  `service_name` VARCHAR(255) NULL,
  `surgery_type` VARCHAR(255) NULL,
  `surgery_level` VARCHAR(255) NULL,
  `anesthesia_method` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `duration` INT NULL,
  `preoperative_diagnosis` VARCHAR(255) NULL,
  `postoperative_diagnosis` VARCHAR(255) NULL,
  `surgery_process` VARCHAR(255) NULL,
  `surgery_findings` VARCHAR(255) NULL,
  `treatment_method` VARCHAR(255) NULL,
  `instruments_used` VARCHAR(255) NULL,
  `drugs_used` VARCHAR(255) NULL,
  `blood_loss` DECIMAL(10,2) NULL,
  `infusion_volume` DECIMAL(10,2) NULL,
  `blood_transfusion` VARCHAR(255) NULL,
  `anesthesia_effect` VARCHAR(255) NULL,
  `intraoperative_complications` VARCHAR(255) NULL,
  `complications_treatment` VARCHAR(255) NULL,
  `surgery_result` VARCHAR(255) NULL,
  `postoperative_notes` VARCHAR(255) NULL,
  `postoperative_advice` VARCHAR(255) NULL,
  `surgery_images` VARCHAR(255) NULL,
  `pathology_submission` VARCHAR(255) NULL,
  `recorded_by` BIGINT NULL,
  `recorded_by_name` VARCHAR(255) NULL,
  `recorded_time` DATETIME NULL,
  `reviewed_by` BIGINT NULL,
  `reviewed_by_name` VARCHAR(255) NULL,
  `reviewed_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_surgery_record';

DROP TABLE IF EXISTS `his_surgery_room`;
CREATE TABLE IF NOT EXISTS `his_surgery_room` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `room_number` VARCHAR(255) NULL,
  `room_name` VARCHAR(255) NULL,
  `room_type` VARCHAR(255) NULL,
  `room_level` VARCHAR(255) NULL,
  `floor` VARCHAR(255) NULL,
  `area` DECIMAL(10,2) NULL,
  `capacity` INT NULL,
  `equipment_description` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `current_doctor_id` BIGINT NULL,
  `current_doctor_name` VARCHAR(255) NULL,
  `current_appointment_id` BIGINT NULL,
  `last_disinfection_time` DATETIME NULL,
  `next_disinfection_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_surgery_room';

DROP TABLE IF EXISTS `his_treatment_fee`;
CREATE TABLE IF NOT EXISTS `his_treatment_fee` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medical_record_id` BIGINT NULL,
  `prescription_id` BIGINT NULL,
  `examination_id` BIGINT NULL,
  `treatment_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `pet_id` BIGINT NULL,
  `fee_type` VARCHAR(255) NULL,
  `fee_item_name` VARCHAR(255) NULL,
  `fee_item_id` BIGINT NULL,
  `quantity` INT NULL,
  `unit_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `discount_amount` DECIMAL(10,2) NULL,
  `actual_amount` DECIMAL(10,2) NULL,
  `payment_status` VARCHAR(255) NULL,
  `payment_time` DATETIME NULL,
  `payment_method` VARCHAR(255) NULL,
  `doctor_id` BIGINT NULL,
  `doctor_name` VARCHAR(255) NULL,
  `executor_id` BIGINT NULL,
  `executor_name` VARCHAR(255) NULL,
  `execution_time` DATETIME NULL,
  `remarks` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_treatment_fee';

DROP TABLE IF EXISTS `his_treatment_plan`;
CREATE TABLE IF NOT EXISTS `his_treatment_plan` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medical_record_id` BIGINT NULL,
  `diagnosis_result_id` BIGINT NULL,
  `plan_name` VARCHAR(255) NULL,
  `plan_type` VARCHAR(255) NULL,
  `plan_description` VARCHAR(255) NULL,
  `treatment_goal` VARCHAR(255) NULL,
  `treatment_cycle` INT NULL,
  `treatment_frequency` VARCHAR(255) NULL,
  `medication_instructions` VARCHAR(255) NULL,
  `precautions` VARCHAR(255) NULL,
  `expected_effect` VARCHAR(255) NULL,
  `estimated_cost` DECIMAL(10,2) NULL,
  `doctor_id` BIGINT NULL,
  `doctor_name` VARCHAR(255) NULL,
  `plan_time` DATETIME NULL,
  `execution_status` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `review_status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_treatment_plan';

DROP TABLE IF EXISTS `his_treatment_record`;
CREATE TABLE IF NOT EXISTS `his_treatment_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `treatment_plan_id` BIGINT NULL,
  `medical_record_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `pet_id` BIGINT NULL,
  `treatment_id` BIGINT NULL,
  `treatment_name` VARCHAR(255) NULL,
  `treatment_type` VARCHAR(255) NULL,
  `treatment_description` VARCHAR(255) NULL,
  `doctor_id` BIGINT NULL,
  `doctor_name` VARCHAR(255) NULL,
  `nurse_id` BIGINT NULL,
  `nurse_name` VARCHAR(255) NULL,
  `planned_execution_time` DATETIME NULL,
  `actual_execution_time` DATETIME NULL,
  `duration` INT NULL,
  `quantity` INT NULL,
  `process_record` VARCHAR(255) NULL,
  `treatment_result` VARCHAR(255) NULL,
  `adverse_reactions` VARCHAR(255) NULL,
  `handling_measures` VARCHAR(255) NULL,
  `execution_status` VARCHAR(255) NULL,
  `fee_id` BIGINT NULL,
  `remarks` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `updated_by` BIGINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_treatment_record';

DROP TABLE IF EXISTS `his_examination_application_item`;
CREATE TABLE IF NOT EXISTS `his_examination_application_item` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `application_id` BIGINT NULL,
  `examination_item_id` BIGINT NULL,
  `item_code` VARCHAR(255) NULL,
  `item_name` VARCHAR(255) NULL,
  `item_type` VARCHAR(255) NULL,
  `price` DECIMAL(10,2) NULL,
  `quantity` INT NULL,
  `subtotal` DECIMAL(10,2) NULL,
  `specimen_type` VARCHAR(255) NULL,
  `examination_requirement` VARCHAR(255) NULL,
  `execution_status` VARCHAR(255) NULL,
  `execution_department_id` BIGINT NULL,
  `execution_department_name` VARCHAR(255) NULL,
  `operator_id` BIGINT NULL,
  `operator_name` VARCHAR(255) NULL,
  `execution_time` DATETIME NULL,
  `remarks` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_examination_application_item';

DROP TABLE IF EXISTS `his_examination_report`;
CREATE TABLE IF NOT EXISTS `his_examination_report` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `report_no` VARCHAR(255) NULL,
  `application_id` BIGINT NULL,
  `application_no` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `merchant_name` VARCHAR(255) NULL,
  `visit_id` BIGINT NULL,
  `pet_id` BIGINT NULL,
  `pet_name` VARCHAR(255) NULL,
  `pet_type` VARCHAR(255) NULL,
  `pet_breed` VARCHAR(255) NULL,
  `pet_age` INT NULL,
  `pet_gender` VARCHAR(255) NULL,
  `pet_weight` DOUBLE NULL,
  `owner_name` VARCHAR(255) NULL,
  `owner_phone` VARCHAR(255) NULL,
  `examination_item_id` BIGINT NULL,
  `item_name` VARCHAR(255) NULL,
  `item_type` VARCHAR(255) NULL,
  `clinical_diagnosis` VARCHAR(255) NULL,
  `clinical_symptoms` VARCHAR(255) NULL,
  `specimen_type` VARCHAR(255) NULL,
  `specimen_collection_time` DATETIME NULL,
  `specimen_receive_time` DATETIME NULL,
  `examiner_id` BIGINT NULL,
  `examiner_name` VARCHAR(255) NULL,
  `examination_time` DATETIME NULL,
  `examination_location` VARCHAR(255) NULL,
  `result_data` VARCHAR(255) NULL,
  `result_description` VARCHAR(255) NULL,
  `result_conclusion` VARCHAR(255) NULL,
  `suggestions` VARCHAR(255) NULL,
  `result_status` VARCHAR(255) NULL,
  `report_doctor_id` BIGINT NULL,
  `report_doctor_name` VARCHAR(255) NULL,
  `report_time` DATETIME NULL,
  `reviewer_id` BIGINT NULL,
  `reviewer_name` VARCHAR(255) NULL,
  `review_time` DATETIME NULL,
  `report_status` VARCHAR(255) NULL,
  `is_printed` TINYINT(1) NULL,
  `print_time` DATETIME NULL,
  `is_sent` TINYINT(1) NULL,
  `send_time` DATETIME NULL,
  `pdf_path` VARCHAR(255) NULL,
  `remarks` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='his_examination_report';

DROP TABLE IF EXISTS `hospitalization`;
CREATE TABLE IF NOT EXISTS `hospitalization` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `pet_id` INT NULL,
  `medical_record_id` INT NULL,
  `admission_date` DATE NULL,
  `discharge_date` DATE NULL,
  `bed_number` VARCHAR(255) NULL,
  `daily_fee` DECIMAL(10,2) NULL,
  `total_fee` DECIMAL(10,2) NULL,
  `care_notes` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='hospitalization';

DROP TABLE IF EXISTS `i18n_content`;
CREATE TABLE IF NOT EXISTS `i18n_content` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `entity_type` VARCHAR(255) NULL,
  `entity_id` BIGINT NULL,
  `field_name` VARCHAR(255) NULL,
  `language_code` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='i18n_content';

DROP TABLE IF EXISTS `i18n_language`;
CREATE TABLE IF NOT EXISTS `i18n_language` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `language_code` VARCHAR(255) NULL,
  `language_name` VARCHAR(255) NULL,
  `native_name` VARCHAR(255) NULL,
  `is_default` TINYINT(1) NULL,
  `is_active` TINYINT(1) NULL,
  `is_rtl` TINYINT(1) NULL,
  `flag_icon` VARCHAR(255) NULL,
  `date_format` VARCHAR(255) NULL,
  `time_format` VARCHAR(255) NULL,
  `decimal_separator` VARCHAR(255) NULL,
  `thousand_separator` VARCHAR(255) NULL,
  `currency_symbol` VARCHAR(255) NULL,
  `currency_position` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='i18n_language';

DROP TABLE IF EXISTS `i18n_translation_memory`;
CREATE TABLE IF NOT EXISTS `i18n_translation_memory` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `source_language` VARCHAR(255) NULL,
  `target_language` VARCHAR(255) NULL,
  `source_text` VARCHAR(255) NULL,
  `target_text` VARCHAR(255) NULL,
  `content_type` VARCHAR(255) NULL,
  `context` VARCHAR(255) NULL,
  `match_quality` DECIMAL(10,2) NULL,
  `usage_count` INT NULL,
  `last_used_at` DATETIME NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='i18n_translation_memory';

DROP TABLE IF EXISTS `insurance`;
CREATE TABLE IF NOT EXISTS `insurance` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `pet_id` INT NULL,
  `insurance_company` VARCHAR(255) NULL,
  `policy_number` VARCHAR(255) NULL,
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `coverage_amount` DECIMAL(10,2) NULL,
  `claim_count` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='insurance';

DROP TABLE IF EXISTS `inventory_prediction`;
CREATE TABLE IF NOT EXISTS `inventory_prediction` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `product_id` BIGINT NULL,
  `product_name` VARCHAR(255) NULL,
  `product_sku` VARCHAR(255) NULL,
  `current_stock` INT NULL,
  `safety_stock` INT NULL,
  `avg_daily_sales` DECIMAL(10,2) NULL,
  `sales_trend` VARCHAR(255) NULL,
  `predicted_demand` INT NULL,
  `predicted_days` INT NULL,
  `replenishment_quantity` INT NULL,
  `replenishment_priority` INT NULL,
  `prediction_model` VARCHAR(255) NULL,
  `prediction_accuracy` DECIMAL(10,2) NULL,
  `confidence_level` DECIMAL(10,2) NULL,
  `historical_data_range` INT NULL,
  `seasonality_factor` DECIMAL(10,2) NULL,
  `promotion_impact` DECIMAL(10,2) NULL,
  `prediction_status` INT NULL,
  `prediction_date` DATETIME NULL,
  `valid_until` DATETIME NULL,
  `actual_demand` INT NULL,
  `deviation_rate` DECIMAL(10,2) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='inventory_prediction';

DROP TABLE IF EXISTS `inventory_summary`;
CREATE TABLE IF NOT EXISTS `inventory_summary` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `product_id` BIGINT NULL,
  `product_name` VARCHAR(255) NULL,
  `product_spec` VARCHAR(255) NULL,
  `warehouse_id` BIGINT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `warehouse_location` VARCHAR(255) NULL,
  `initial_stock` INT NULL,
  `inbound_stock` INT NULL,
  `outbound_stock` INT NULL,
  `transfer_in_stock` INT NULL,
  `transfer_out_stock` INT NULL,
  `return_in_stock` INT NULL,
  `damage_stock` INT NULL,
  `current_stock` INT NULL,
  `available_stock` INT NULL,
  `locked_stock` INT NULL,
  `transit_stock` INT NULL,
  `warning_stock` INT NULL,
  `min_stock` INT NULL,
  `max_stock` INT NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `total_cost` DECIMAL(10,2) NULL,
  `stock_status` INT NULL,
  `statistics_date` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='inventory_summary';

DROP TABLE IF EXISTS `inventory_transfer`;
CREATE TABLE IF NOT EXISTS `inventory_transfer` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `transfer_no` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `product_id` BIGINT NULL,
  `product_name` VARCHAR(255) NULL,
  `product_spec` VARCHAR(255) NULL,
  `from_warehouse_id` BIGINT NULL,
  `from_warehouse_name` VARCHAR(255) NULL,
  `from_warehouse_location` VARCHAR(255) NULL,
  `to_warehouse_id` BIGINT NULL,
  `to_warehouse_name` VARCHAR(255) NULL,
  `to_warehouse_location` VARCHAR(255) NULL,
  `transfer_quantity` INT NULL,
  `transfer_price` VARCHAR(255) NULL,
  `total_amount` VARCHAR(255) NULL,
  `transfer_type` INT NULL,
  `transfer_reason` INT NULL,
  `transfer_description` VARCHAR(255) NULL,
  `transfer_status` INT NULL,
  `applicant_id` BIGINT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `apply_time` DATETIME NULL,
  `auditor_id` BIGINT NULL,
  `auditor_name` VARCHAR(255) NULL,
  `audit_time` DATETIME NULL,
  `audit_remark` VARCHAR(255) NULL,
  `sender_id` BIGINT NULL,
  `sender_name` VARCHAR(255) NULL,
  `send_time` DATETIME NULL,
  `receiver_id` BIGINT NULL,
  `receiver_name` VARCHAR(255) NULL,
  `receive_time` DATETIME NULL,
  `receive_remark` VARCHAR(255) NULL,
  `logistics_no` VARCHAR(255) NULL,
  `logistics_company` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='inventory_transfer';

DROP TABLE IF EXISTS `inventory_warning`;
CREATE TABLE IF NOT EXISTS `inventory_warning` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `product_id` BIGINT NULL,
  `product_name` VARCHAR(255) NULL,
  `product_spec` VARCHAR(255) NULL,
  `warehouse_id` BIGINT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `warning_type` INT NULL,
  `warning_level` INT NULL,
  `current_stock` INT NULL,
  `warning_threshold` INT NULL,
  `min_stock` INT NULL,
  `max_stock` INT NULL,
  `warning_title` VARCHAR(255) NULL,
  `warning_content` VARCHAR(255) NULL,
  `warning_status` INT NULL,
  `handler_id` BIGINT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handle_measure` VARCHAR(255) NULL,
  `handle_remark` VARCHAR(255) NULL,
  `handle_time` DATETIME NULL,
  `warning_time` DATETIME NULL,
  `notify_status` INT NULL,
  `notify_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='inventory_warning';

DROP TABLE IF EXISTS `knowledge_article`;
CREATE TABLE IF NOT EXISTS `knowledge_article` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `summary` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `tags` VARCHAR(255) NULL,
  `cover_image` VARCHAR(255) NULL,
  `author_id` BIGINT NULL,
  `author_name` VARCHAR(255) NULL,
  `pet_type` VARCHAR(255) NULL,
  `pet_breed` VARCHAR(255) NULL,
  `source` VARCHAR(255) NULL,
  `source_url` VARCHAR(255) NULL,
  `publish_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='knowledge_article';

DROP TABLE IF EXISTS `knowledge_base`;
CREATE TABLE IF NOT EXISTS `knowledge_base` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `tags` VARCHAR(255) NULL,
  `author_id` BIGINT NULL,
  `author_name` VARCHAR(255) NULL,
  `reject_reason` VARCHAR(255) NULL,
  `reviewer_id` BIGINT NULL,
  `reviewer_name` VARCHAR(255) NULL,
  `reviewed_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='knowledge_base';

DROP TABLE IF EXISTS `kol_collaboration`;
CREATE TABLE IF NOT EXISTS `kol_collaboration` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `kol_name` VARCHAR(255) NULL,
  `kol_platform` VARCHAR(255) NULL,
  `kol_account` VARCHAR(255) NULL,
  `kol_follower_count` INT NULL,
  `merchant_id` BIGINT NULL,
  `product_id` BIGINT NULL,
  `collaboration_type` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `contract_amount` DECIMAL(10,2) NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `promotion_link` VARCHAR(255) NULL,
  `promotion_code` VARCHAR(255) NULL,
  `total_clicks` INT NULL,
  `total_views` INT NULL,
  `total_conversions` INT NULL,
  `total_sales` DECIMAL(10,2) NULL,
  `total_commission` DECIMAL(10,2) NULL,
  `settled_commission` DECIMAL(10,2) NULL,
  `pending_commission` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `settlement_status` VARCHAR(255) NULL,
  `last_settlement_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='kol_collaboration';

DROP TABLE IF EXISTS `language_config`;
CREATE TABLE IF NOT EXISTS `language_config` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `language_code` VARCHAR(255) NULL,
  `language_name` VARCHAR(255) NULL,
  `native_name` VARCHAR(255) NULL,
  `is_default` TINYINT(1) NULL,
  `is_active` TINYINT(1) NULL,
  `is_rtl` TINYINT(1) NULL,
  `flag_icon` VARCHAR(255) NULL,
  `date_format` VARCHAR(255) NULL,
  `time_format` VARCHAR(255) NULL,
  `decimal_separator` VARCHAR(255) NULL,
  `thousand_separator` VARCHAR(255) NULL,
  `currency_symbol` VARCHAR(255) NULL,
  `currency_position` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `translation_engine` VARCHAR(255) NULL,
  `api_key` VARCHAR(255) NULL,
  `api_endpoint` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='language_config';

DROP TABLE IF EXISTS `logistics_provider`;
CREATE TABLE IF NOT EXISTS `logistics_provider` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `provider_name` VARCHAR(255) NULL,
  `provider_code` VARCHAR(255) NULL,
  `provider_logo` VARCHAR(255) NULL,
  `logistics_type` INT NULL,
  `service_phone` VARCHAR(255) NULL,
  `service_email` VARCHAR(255) NULL,
  `website` VARCHAR(255) NULL,
  `company_address` VARCHAR(255) NULL,
  `contact_person` VARCHAR(255) NULL,
  `contact_phone` VARCHAR(255) NULL,
  `cooperation_status` INT NULL,
  `service_areas` VARCHAR(255) NULL,
  `support_cold_chain` INT NULL,
  `support_cod` INT NULL,
  `avg_delivery_time` INT NULL,
  `base_freight` DECIMAL(10,2) NULL,
  `additional_freight` DECIMAL(10,2) NULL,
  `total_shipment_count` INT NULL,
  `on_time_rate` DECIMAL(10,2) NULL,
  `damage_rate` DECIMAL(10,2) NULL,
  `complaint_rate` DECIMAL(10,2) NULL,
  `service_score` DECIMAL(10,2) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='logistics_provider';

DROP TABLE IF EXISTS `device_data`;
CREATE TABLE IF NOT EXISTS `device_data` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `device_id` BIGINT NULL,
  `data_type` VARCHAR(255) NULL,
  `data_value` DECIMAL(10,2) NULL,
  `unit` VARCHAR(255) NULL,
  `data_time` DATETIME NULL,
  `collect_time` DATETIME NULL,
  `upload_time` DATETIME NULL,
  `data_status` VARCHAR(255) NULL,
  `alarm_status` VARCHAR(255) NULL,
  `alarm_level` INT NULL,
  `alarm_message` VARCHAR(255) NULL,
  `raw_data` VARCHAR(255) NULL,
  `processed_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='device_data';

DROP TABLE IF EXISTS `provider_audit`;
CREATE TABLE IF NOT EXISTS `provider_audit` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `provider_id` BIGINT NULL,
  `audit_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `auditor_id` BIGINT NULL,
  `auditor_name` VARCHAR(255) NULL,
  `audit_time` DATETIME NULL,
  `audit_result` VARCHAR(255) NULL,
  `reject_reason` VARCHAR(255) NULL,
  `qualification_url` VARCHAR(255) NULL,
  `business_license` VARCHAR(255) NULL,
  `legal_person` VARCHAR(255) NULL,
  `id_card` VARCHAR(255) NULL,
  `bank_account` VARCHAR(255) NULL,
  `bank_name` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='provider_audit';

DROP TABLE IF EXISTS `provider_type`;
CREATE TABLE IF NOT EXISTS `provider_type` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `code` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `api_endpoint` VARCHAR(255) NULL,
  `integration_guide` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='provider_type';

DROP TABLE IF EXISTS `saas_integration`;
CREATE TABLE IF NOT EXISTS `saas_integration` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `provider_id` BIGINT NULL,
  `integration_name` VARCHAR(255) NULL,
  `integration_type` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `shop_id` BIGINT NULL,
  `app_id` VARCHAR(255) NULL,
  `app_secret` VARCHAR(255) NULL,
  `access_token` VARCHAR(255) NULL,
  `token_expire_time` DATETIME NULL,
  `refresh_token` VARCHAR(255) NULL,
  `api_version` VARCHAR(255) NULL,
  `sync_status` VARCHAR(255) NULL,
  `last_sync_time` DATETIME NULL,
  `sync_frequency` INT NULL,
  `config_json` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `monthly_fee` DECIMAL(10,2) NULL,
  `usage_count` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='saas_integration';

DROP TABLE IF EXISTS `service_provider`;
CREATE TABLE IF NOT EXISTS `service_provider` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `type_id` BIGINT NULL,
  `contact_person` VARCHAR(255) NULL,
  `phone` VARCHAR(255) NULL,
  `email` VARCHAR(255) NULL,
  `address` VARCHAR(255) NULL,
  `logo` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `api_key` VARCHAR(255) NULL,
  `api_secret` VARCHAR(255) NULL,
  `callback_url` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `rating` DECIMAL(10,2) NULL,
  `service_count` INT NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `settlement_cycle` INT NULL,
  `contract_start` DATETIME NULL,
  `contract_end` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='service_provider';

DROP TABLE IF EXISTS `marketing_coupon`;
CREATE TABLE IF NOT EXISTS `marketing_coupon` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `template_id` BIGINT NULL,
  `coupon_code` VARCHAR(255) NULL,
  `coupon_name` VARCHAR(255) NULL,
  `coupon_type` VARCHAR(255) NULL,
  `discount_type` VARCHAR(255) NULL,
  `discount_value` DECIMAL(10,2) NULL,
  `min_order_amount` DECIMAL(10,2) NULL,
  `max_discount_amount` DECIMAL(10,2) NULL,
  `total_quantity` INT NULL,
  `used_quantity` INT NULL,
  `per_limit` INT NULL,
  `valid_type` INT NULL,
  `valid_days` INT NULL,
  `valid_start_time` DATETIME NULL,
  `valid_end_time` DATETIME NULL,
  `apply_scope` VARCHAR(255) NULL,
  `apply_merchant_ids` VARCHAR(255) NULL,
  `apply_category_ids` VARCHAR(255) NULL,
  `apply_product_ids` VARCHAR(255) NULL,
  `apply_service_ids` VARCHAR(255) NULL,
  `user_level_limit` VARCHAR(255) NULL,
  `new_user_only` TINYINT(1) NULL,
  `first_order_only` TINYINT(1) NULL,
  `stackable` TINYINT(1) NULL,
  `priority` INT NULL,
  `status` VARCHAR(255) NULL,
  `publish_status` VARCHAR(255) NULL,
  `publish_time` DATETIME NULL,
  `description` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `deleted` TINYINT(1) NULL,
  `user_id` INT NULL,
  `batch_no` VARCHAR(255) NULL,
  `source_type` VARCHAR(255) NULL,
  `source_id` INT NULL,
  `used_time` DATETIME NULL,
  `used_order_id` INT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='marketing_coupon';

DROP TABLE IF EXISTS `marketing_coupon_template`;
CREATE TABLE IF NOT EXISTS `marketing_coupon_template` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `template_name` VARCHAR(255) NULL,
  `template_code` VARCHAR(255) NULL,
  `coupon_type` VARCHAR(255) NULL,
  `discount_type` VARCHAR(255) NULL,
  `discount_value` DECIMAL(10,2) NULL,
  `min_order_amount` DECIMAL(10,2) NULL,
  `max_discount_amount` DECIMAL(10,2) NULL,
  `total_quantity` INT NULL,
  `issued_quantity` INT NULL,
  `used_quantity` INT NULL,
  `per_limit` INT NULL,
  `valid_type` INT NULL,
  `valid_days` INT NULL,
  `valid_start_time` DATETIME NULL,
  `valid_end_time` DATETIME NULL,
  `apply_scope` VARCHAR(255) NULL,
  `apply_merchant_ids` VARCHAR(255) NULL,
  `apply_category_ids` VARCHAR(255) NULL,
  `apply_product_ids` VARCHAR(255) NULL,
  `apply_service_ids` VARCHAR(255) NULL,
  `user_level_limit` VARCHAR(255) NULL,
  `new_user_only` TINYINT(1) NULL,
  `first_order_only` TINYINT(1) NULL,
  `stackable` TINYINT(1) NULL,
  `priority` INT NULL,
  `status` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `deleted` TINYINT(1) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='marketing_coupon_template';

DROP TABLE IF EXISTS `marketing_group_buy_activity`;
CREATE TABLE IF NOT EXISTS `marketing_group_buy_activity` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `activity_name` VARCHAR(255) NULL,
  `activity_code` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `product_id` BIGINT NULL,
  `service_id` BIGINT NULL,
  `sku_id` BIGINT NULL,
  `original_price` DECIMAL(10,2) NULL,
  `group_price` DECIMAL(10,2) NULL,
  `group_size` INT NULL,
  `min_group_size` INT NULL,
  `total_quantity` INT NULL,
  `sold_quantity` INT NULL,
  `per_limit` INT NULL,
  `group_valid_hours` INT NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `audit_status` VARCHAR(255) NULL,
  `audit_remark` VARCHAR(255) NULL,
  `group_type` VARCHAR(255) NULL,
  `allow_single_buy` TINYINT(1) NULL,
  `single_buy_price` DECIMAL(10,2) NULL,
  `virtual_group_enabled` TINYINT(1) NULL,
  `description` VARCHAR(255) NULL,
  `banner_image` VARCHAR(255) NULL,
  `detail_images` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `recommend_weight` INT NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `deleted` TINYINT(1) NULL,
  `joined_count` INT NULL,
  `success_count` INT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='marketing_group_buy_activity';

DROP TABLE IF EXISTS `marketing_live_activity`;
CREATE TABLE IF NOT EXISTS `marketing_live_activity` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `activity_name` VARCHAR(255) NULL,
  `activity_code` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `anchor_id` BIGINT NULL,
  `anchor_name` VARCHAR(255) NULL,
  `anchor_avatar` VARCHAR(255) NULL,
  `cover_image` VARCHAR(255) NULL,
  `share_image` VARCHAR(255) NULL,
  `live_type` VARCHAR(255) NULL,
  `live_room_id` VARCHAR(255) NULL,
  `push_url` VARCHAR(255) NULL,
  `pull_url` VARCHAR(255) NULL,
  `hls_url` VARCHAR(255) NULL,
  `scheduled_start_time` DATETIME NULL,
  `scheduled_end_time` DATETIME NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `actual_start_time` DATETIME NULL,
  `actual_end_time` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `audit_status` VARCHAR(255) NULL,
  `audit_remark` VARCHAR(255) NULL,
  `view_count` INT NULL,
  `like_count` INT NULL,
  `comment_count` INT NULL,
  `share_count` INT NULL,
  `follow_count` INT NULL,
  `product_count` INT NULL,
  `description` VARCHAR(255) NULL,
  `notice` VARCHAR(255) NULL,
  `replay_enabled` TINYINT(1) NULL,
  `replay_url` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `recommend_weight` INT NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `deleted` TINYINT(1) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='marketing_live_activity';

DROP TABLE IF EXISTS `marketing_member_benefit`;
CREATE TABLE IF NOT EXISTS `marketing_member_benefit` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `benefit_name` VARCHAR(255) NULL,
  `benefit_code` VARCHAR(255) NULL,
  `benefit_type` VARCHAR(255) NULL,
  `benefit_icon` VARCHAR(255) NULL,
  `benefit_value` DECIMAL(10,2) NULL,
  `benefit_unit` VARCHAR(255) NULL,
  `benefit_desc` VARCHAR(255) NULL,
  `applicable_levels` VARCHAR(255) NULL,
  `usage_limit_type` VARCHAR(255) NULL,
  `usage_limit_value` INT NULL,
  `usage_period` VARCHAR(255) NULL,
  `valid_days` INT NULL,
  `auto_grant` TINYINT(1) NULL,
  `grant_condition` VARCHAR(255) NULL,
  `redeem_points` INT NULL,
  `redeem_limit` INT NULL,
  `description` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `deleted` TINYINT(1) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='marketing_member_benefit';

DROP TABLE IF EXISTS `marketing_member_level`;
CREATE TABLE IF NOT EXISTS `marketing_member_level` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `level_name` VARCHAR(255) NULL,
  `level_code` VARCHAR(255) NULL,
  `level_rank` INT NULL,
  `level_icon` VARCHAR(255) NULL,
  `level_badge` VARCHAR(255) NULL,
  `upgrade_type` VARCHAR(255) NULL,
  `upgrade_points` INT NULL,
  `upgrade_amount` DECIMAL(10,2) NULL,
  `min_consumption` DECIMAL(10,2) NULL,
  `min_points` DECIMAL(10,2) NULL,
  `sort` INT NULL,
  `upgrade_orders` INT NULL,
  `upgrade_days` INT NULL,
  `discount_rate` DECIMAL(10,2) NULL,
  `points_rate` DECIMAL(10,2) NULL,
  `free_shipping` TINYINT(1) NULL,
  `birthday_bonus` DECIMAL(10,2) NULL,
  `monthly_coupon` TINYINT(1) NULL,
  `monthly_coupon_amount` DECIMAL(10,2) NULL,
  `exclusive_service` TINYINT(1) NULL,
  `priority_support` TINYINT(1) NULL,
  `level_benefits` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `deleted` TINYINT(1) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='marketing_member_level';

DROP TABLE IF EXISTS `marketing_member_points_log`;
CREATE TABLE IF NOT EXISTS `marketing_member_points_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL,
  `points` INT NULL,
  `points_type` VARCHAR(255) NULL,
  `change_type` VARCHAR(255) NULL,
  `source_type` VARCHAR(255) NULL,
  `source_id` BIGINT NULL,
  `order_no` VARCHAR(255) NULL,
  `amount` DECIMAL(10,2) NULL,
  `balance_before` INT NULL,
  `balance_after` INT NULL,
  `description` VARCHAR(255) NULL,
  `operator_id` BIGINT NULL,
  `operator_type` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='marketing_member_points_log';

DROP TABLE IF EXISTS `marketing_seckill_activity`;
CREATE TABLE IF NOT EXISTS `marketing_seckill_activity` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `activity_name` VARCHAR(255) NULL,
  `activity_code` VARCHAR(255) NULL,
  `activity_type` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `product_id` BIGINT NULL,
  `service_id` BIGINT NULL,
  `sku_id` BIGINT NULL,
  `original_price` DECIMAL(10,2) NULL,
  `seckill_price` DECIMAL(10,2) NULL,
  `total_quantity` INT NULL,
  `sold_quantity` INT NULL,
  `locked_quantity` INT NULL,
  `per_limit` INT NULL,
  `daily_limit` INT NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `time_slot` VARCHAR(255) NULL,
  `warm_up_start_time` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `audit_status` VARCHAR(255) NULL,
  `audit_remark` VARCHAR(255) NULL,
  `anti_bot_enabled` TINYINT(1) NULL,
  `captcha_required` TINYINT(1) NULL,
  `queue_enabled` TINYINT(1) NULL,
  `stock_deduction_mode` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `banner_image` VARCHAR(255) NULL,
  `detail_images` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `recommend_weight` INT NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `deleted` TINYINT(1) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='marketing_seckill_activity';

DROP TABLE IF EXISTS `marketing_user_coupon`;
CREATE TABLE IF NOT EXISTS `marketing_user_coupon` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL,
  `coupon_id` BIGINT NULL,
  `template_id` BIGINT NULL,
  `coupon_code` VARCHAR(255) NULL,
  `coupon_name` VARCHAR(255) NULL,
  `coupon_type` VARCHAR(255) NULL,
  `discount_type` VARCHAR(255) NULL,
  `discount_value` DECIMAL(10,2) NULL,
  `min_order_amount` DECIMAL(10,2) NULL,
  `max_discount_amount` DECIMAL(10,2) NULL,
  `order_id` BIGINT NULL,
  `order_no` VARCHAR(255) NULL,
  `order_amount` DECIMAL(10,2) NULL,
  `discount_amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `source` VARCHAR(255) NULL,
  `source_id` BIGINT NULL,
  `valid_start_time` DATETIME NULL,
  `valid_end_time` DATETIME NULL,
  `use_time` DATETIME NULL,
  `receive_time` DATETIME NULL,
  `expire_remind` TINYINT(1) NULL,
  `remind_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='marketing_user_coupon';

DROP TABLE IF EXISTS `marketing_user_member`;
CREATE TABLE IF NOT EXISTS `marketing_user_member` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL,
  `member_no` VARCHAR(255) NULL,
  `level_id` BIGINT NULL,
  `level_name` VARCHAR(255) NULL,
  `level_rank` INT NULL,
  `total_points` INT NULL,
  `available_points` INT NULL,
  `used_points` INT NULL,
  `expired_points` INT NULL,
  `frozen_points` INT NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `total_orders` INT NULL,
  `total_paid_amount` DECIMAL(10,2) NULL,
  `growth_value` INT NULL,
  `next_level_growth` INT NULL,
  `member_source` VARCHAR(255) NULL,
  `register_time` DATETIME NULL,
  `upgrade_time` DATETIME NULL,
  `expire_time` DATETIME NULL,
  `last_active_time` DATETIME NULL,
  `last_order_time` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `auto_renew` TINYINT(1) NULL,
  `renewal_remind` TINYINT(1) NULL,
  `benefits_used` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='marketing_user_member';

DROP TABLE IF EXISTS `platform_marketing_channel`;
CREATE TABLE IF NOT EXISTS `platform_marketing_channel` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `channel_name` VARCHAR(255) NULL,
  `channel_code` VARCHAR(255) NULL,
  `channel_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `contact_person` VARCHAR(255) NULL,
  `contact_phone` VARCHAR(255) NULL,
  `contact_email` VARCHAR(255) NULL,
  `cooperation_type` VARCHAR(255) NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `min_settlement_amount` DECIMAL(10,2) NULL,
  `settlement_cycle` VARCHAR(255) NULL,
  `tracking_code` VARCHAR(255) NULL,
  `tracking_url` VARCHAR(255) NULL,
  `api_key` VARCHAR(255) NULL,
  `api_secret` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `total_clicks` INT NULL,
  `total_conversions` INT NULL,
  `budget` DECIMAL(10,2) NULL,
  `actual_cost` DECIMAL(10,2) NULL,
  `conversion_rate` DECIMAL(10,2) NULL,
  `total_revenue` DECIMAL(10,2) NULL,
  `total_commission` DECIMAL(10,2) NULL,
  `last_settlement_date` DATE NULL,
  `remark` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_marketing_channel';

DROP TABLE IF EXISTS `medical_record`;
CREATE TABLE IF NOT EXISTS `medical_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `appointment_id` INT NULL,
  `pet_id` INT NULL,
  `doctor_id` INT NULL,
  `visit_date` DATE NULL,
  `department_id` INT NULL,
  `pet_type_id` INT NULL,
  `chief_complaint` VARCHAR(255) NULL,
  `soap_notes` VARCHAR(255) NULL,
  `diagnosis` VARCHAR(255) NULL,
  `treatment_plan` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='medical_record';

DROP TABLE IF EXISTS `medical_record_attachment`;
CREATE TABLE IF NOT EXISTS `medical_record_attachment` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `record_id` INT NULL,
  `file_url` VARCHAR(255) NULL,
  `file_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='medical_record_attachment';

DROP TABLE IF EXISTS `medical_record_template`;
CREATE TABLE IF NOT EXISTS `medical_record_template` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `pet_type_id` INT NULL,
  `department_id` INT NULL,
  `template_content` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='medical_record_template';

DROP TABLE IF EXISTS `medical_resource_schedule`;
CREATE TABLE IF NOT EXISTS `medical_resource_schedule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `resource_type` VARCHAR(255) NULL,
  `resource_name` VARCHAR(255) NULL,
  `resource_code` VARCHAR(255) NULL,
  `total_capacity` INT NULL,
  `used_capacity` INT NULL,
  `available_capacity` INT NULL,
  `predicted_demand` INT NULL,
  `peak_hours` VARCHAR(255) NULL,
  `avg_service_time` INT NULL,
  `utilization_rate` DECIMAL(10,2) NULL,
  `predicted_utilization` DECIMAL(10,2) NULL,
  `scheduling_recommendation` VARCHAR(255) NULL,
  `optimization_suggestions` VARCHAR(255) NULL,
  `schedule_date` DATETIME NULL,
  `time_slot` VARCHAR(255) NULL,
  `staff_required` INT NULL,
  `staff_assigned` INT NULL,
  `equipment_required` VARCHAR(255) NULL,
  `special_requirements` VARCHAR(255) NULL,
  `schedule_status` INT NULL,
  `prediction_model` VARCHAR(255) NULL,
  `confidence_score` DECIMAL(10,2) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='medical_resource_schedule';

DROP TABLE IF EXISTS `membership_level`;
CREATE TABLE IF NOT EXISTS `membership_level` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `discount_rate` DECIMAL(10,2) NULL,
  `benefits` VARCHAR(255) NULL,
  `price` DECIMAL(10,2) NULL,
  `duration_days` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='membership_level';

DROP TABLE IF EXISTS `merchant_application`;
CREATE TABLE IF NOT EXISTS `merchant_application` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `application_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `merchant_type` VARCHAR(255) NULL,
  `merchant_name` VARCHAR(255) NULL,
  `unified_social_credit_code` VARCHAR(255) NULL,
  `rejection_reason` VARCHAR(255) NULL,
  `submitted_at` DATETIME NULL,
  `reviewed_at` DATETIME NULL,
  `reviewed_by` INT NULL,
  `withdrawn_at` DATETIME NULL,
  `withdrawn_reason` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_application';

DROP TABLE IF EXISTS `merchant_credit`;
CREATE TABLE IF NOT EXISTS `merchant_credit` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `credit_amount` DECIMAL(10,2) NULL,
  `used_amount` DECIMAL(10,2) NULL,
  `available_amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_credit';

DROP TABLE IF EXISTS `merchant_exit`;
CREATE TABLE IF NOT EXISTS `merchant_exit` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `exit_type` VARCHAR(255) NULL,
  `exit_reason` VARCHAR(255) NULL,
  `exit_description` VARCHAR(255) NULL,
  `settlement_amount` DECIMAL(10,2) NULL,
  `pending_order_count` INT NULL,
  `pending_refund_amount` DECIMAL(10,2) NULL,
  `violation_records` VARCHAR(255) NULL,
  `blacklist_days` INT NULL,
  `apply_time` DATETIME NULL,
  `reviewed_by` INT NULL,
  `reviewed_at` DATETIME NULL,
  `settlement_completed_at` DATETIME NULL,
  `closed_at` DATETIME NULL,
  `closure_reason` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_exit';

DROP TABLE IF EXISTS `merchant_kyc`;
CREATE TABLE IF NOT EXISTS `merchant_kyc` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `kyc_type` VARCHAR(255) NULL,
  `legal_person_name` VARCHAR(255) NULL,
  `legal_person_id_card` VARCHAR(255) NULL,
  `legal_person_id_card_front` VARCHAR(255) NULL,
  `legal_person_id_card_back` VARCHAR(255) NULL,
  `legal_person_face_photo` VARCHAR(255) NULL,
  `bank_name` VARCHAR(255) NULL,
  `bank_account` VARCHAR(255) NULL,
  `bank_account_name` VARCHAR(255) NULL,
  `contact_phone` VARCHAR(255) NULL,
  `contact_email` VARCHAR(255) NULL,
  `contact_address` VARCHAR(255) NULL,
  `review_remark` VARCHAR(255) NULL,
  `reviewed_at` DATETIME NULL,
  `reviewed_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_kyc';

DROP TABLE IF EXISTS `merchant_permission`;
CREATE TABLE IF NOT EXISTS `merchant_permission` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `role_id` INT NULL,
  `permission_code` VARCHAR(255) NULL,
  `permission_name` VARCHAR(255) NULL,
  `module` VARCHAR(255) NULL,
  `action` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_permission';

DROP TABLE IF EXISTS `merchant_qualification`;
CREATE TABLE IF NOT EXISTS `merchant_qualification` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `qualification_type` VARCHAR(255) NULL,
  `qualification_name` VARCHAR(255) NULL,
  `qualification_code` VARCHAR(255) NULL,
  `issuer` VARCHAR(255) NULL,
  `issue_date` DATE NULL,
  `expiry_date` DATE NULL,
  `file_urls` VARCHAR(255) NULL,
  `review_remark` VARCHAR(255) NULL,
  `reviewed_at` DATETIME NULL,
  `reviewed_by` INT NULL,
  `verified_at` DATETIME NULL,
  `verification_remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_qualification';

DROP TABLE IF EXISTS `merchant_role`;
CREATE TABLE IF NOT EXISTS `merchant_role` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `permissions` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_role';

DROP TABLE IF EXISTS `merchant_settlement`;
CREATE TABLE IF NOT EXISTS `merchant_settlement` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `period` VARCHAR(255) NULL,
  `total_order_amount` DECIMAL(10,2) NULL,
  `platform_commission` DECIMAL(10,2) NULL,
  `settlement_amount` DECIMAL(10,2) NULL,
  `order_count` INT NULL,
  `status` VARCHAR(255) NULL,
  `confirm_time` DATETIME NULL,
  `confirm_by` BIGINT NULL,
  `objection_reason` VARCHAR(255) NULL,
  `objection_time` DATETIME NULL,
  `objection_status` VARCHAR(255) NULL,
  `objection_handle_time` DATETIME NULL,
  `objection_handle_result` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_settlement';

DROP TABLE IF EXISTS `merchant_shop`;
CREATE TABLE IF NOT EXISTS `merchant_shop` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `shop_name` VARCHAR(255) NULL,
  `shop_logo` VARCHAR(255) NULL,
  `shop_banner` VARCHAR(255) NULL,
  `shop_description` VARCHAR(255) NULL,
  `province` VARCHAR(255) NULL,
  `city` VARCHAR(255) NULL,
  `district` VARCHAR(255) NULL,
  `detail_address` VARCHAR(255) NULL,
  `latitude` DECIMAL(10,2) NULL,
  `longitude` DECIMAL(10,2) NULL,
  `business_license` VARCHAR(255) NULL,
  `contact_phone` VARCHAR(255) NULL,
  `contact_email` VARCHAR(255) NULL,
  `business_hours` VARCHAR(255) NULL,
  `rating` DECIMAL(10,2) NULL,
  `total_sales` INT NULL,
  `total_reviews` INT NULL,
  `is_open` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_shop';

DROP TABLE IF EXISTS `merchant_tier`;
CREATE TABLE IF NOT EXISTS `merchant_tier` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `tier_level` INT NULL,
  `tier_name` VARCHAR(255) NULL,
  `tier_icon` VARCHAR(255) NULL,
  `privilege_config` VARCHAR(255) NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `service_fee_rate` DECIMAL(10,2) NULL,
  `min_upgrade_score` INT NULL,
  `min_downgrade_score` INT NULL,
  `monthly_gmv` DECIMAL(10,2) NULL,
  `monthly_order_count` INT NULL,
  `monthly_complaint_rate` DECIMAL(10,2) NULL,
  `average_service_score` DECIMAL(10,2) NULL,
  `tier_start_time` DATETIME NULL,
  `tier_end_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_tier';

DROP TABLE IF EXISTS `merchant_user`;
CREATE TABLE IF NOT EXISTS `merchant_user` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `username` VARCHAR(255) NULL,
  `phone` VARCHAR(255) NULL,
  `email` VARCHAR(255) NULL,
  `password` VARCHAR(255) NULL,
  `avatar` VARCHAR(255) NULL,
  `position` VARCHAR(255) NULL,
  `real_name` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_user';

DROP TABLE IF EXISTS `message`;
CREATE TABLE IF NOT EXISTS `message` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `type` VARCHAR(255) NULL,
  `channel` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `is_read` TINYINT(1) NULL,
  `priority` INT NULL,
  `template_id` BIGINT NULL,
  `template_vars` VARCHAR(255) NULL,
  `related_type` VARCHAR(255) NULL,
  `related_id` BIGINT NULL,
  `retry_count` INT NULL,
  `max_retry` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='message';

DROP TABLE IF EXISTS `message_preference`;
CREATE TABLE IF NOT EXISTS `message_preference` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL,
  `channels` VARCHAR(255) NULL,
  `types` VARCHAR(255) NULL,
  `quiet_mode_start` VARCHAR(255) NULL,
  `quiet_mode_end` VARCHAR(255) NULL,
  `email_enabled` TINYINT(1) NULL,
  `sms_enabled` TINYINT(1) NULL,
  `in_app_enabled` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='message_preference';

DROP TABLE IF EXISTS `message_send_record`;
CREATE TABLE IF NOT EXISTS `message_send_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `message_id` BIGINT NULL,
  `channel` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `receiver` VARCHAR(255) NULL,
  `send_time` DATETIME NULL,
  `delivered_time` DATETIME NULL,
  `error_msg` VARCHAR(255) NULL,
  `retry_count` INT NULL,
  `max_retry` INT NULL,
  `next_retry_time` DATETIME NULL,
  `external_id` VARCHAR(255) NULL,
  `callback_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='message_send_record';

DROP TABLE IF EXISTS `message_template`;
CREATE TABLE IF NOT EXISTS `message_template` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `code` VARCHAR(255) NULL,
  `type` VARCHAR(255) NULL,
  `channels` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `variables` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `version` INT NULL,
  `description` VARCHAR(255) NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `is_deleted` TINYINT(1) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='message_template';

DROP TABLE IF EXISTS `alert_log`;
CREATE TABLE IF NOT EXISTS `alert_log` (
  `id` INT NULL,
  `rule_id` INT NULL,
  `rule_name` VARCHAR(255) NULL,
  `metric_id` INT NULL,
  `metric_name` VARCHAR(255) NULL,
  `alert_level` VARCHAR(255) NULL,
  `alert_status` VARCHAR(255) NULL,
  `trigger_value` DECIMAL(10,2) NULL,
  `threshold_value` DECIMAL(10,2) NULL,
  `condition_desc` VARCHAR(255) NULL,
  `alert_title` VARCHAR(255) NULL,
  `alert_content` VARCHAR(255) NULL,
  `alert_detail` VARCHAR(255) NULL,
  `trigger_time` DATETIME NULL,
  `resolved_time` DATETIME NULL,
  `acknowledged_time` DATETIME NULL,
  `acknowledged_by` INT NULL,
  `acknowledged_note` VARCHAR(255) NULL,
  `handled_time` DATETIME NULL,
  `handled_by` INT NULL,
  `handle_result` VARCHAR(255) NULL,
  `handle_note` VARCHAR(255) NULL,
  `notify_status` VARCHAR(255) NULL,
  `notify_sent_time` DATETIME NULL,
  `notify_count` INT NULL,
  `last_notify_time` DATETIME NULL,
  `entity_type` VARCHAR(255) NULL,
  `entity_id` INT NULL,
  `tags` VARCHAR(255) NULL,
  `extra_info` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='alert_log';

DROP TABLE IF EXISTS `alert_notification`;
CREATE TABLE IF NOT EXISTS `alert_notification` (
  `id` INT NULL,
  `alert_log_id` INT NULL,
  `rule_id` INT NULL,
  `channel` VARCHAR(255) NULL,
  `receiver_type` VARCHAR(255) NULL,
  `receiver_id` INT NULL,
  `receiver_name` VARCHAR(255) NULL,
  `receiver_contact` VARCHAR(255) NULL,
  `notify_title` VARCHAR(255) NULL,
  `notify_content` VARCHAR(255) NULL,
  `template_id` INT NULL,
  `template_params` VARCHAR(255) NULL,
  `send_status` VARCHAR(255) NULL,
  `send_time` DATETIME NULL,
  `retry_count` INT NULL,
  `max_retry` INT NULL,
  `next_retry_time` DATETIME NULL,
  `fail_reason` VARCHAR(255) NULL,
  `third_party_response` VARCHAR(255) NULL,
  `read_status` INT NULL,
  `read_time` DATETIME NULL,
  `entity_type` VARCHAR(255) NULL,
  `entity_id` INT NULL,
  `extra_info` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='alert_notification';

DROP TABLE IF EXISTS `alert_rule`;
CREATE TABLE IF NOT EXISTS `alert_rule` (
  `id` INT NULL,
  `rule_name` VARCHAR(255) NULL,
  `rule_code` VARCHAR(255) NULL,
  `metric_id` INT NULL,
  `rule_type` VARCHAR(255) NULL,
  `alert_level` VARCHAR(255) NULL,
  `condition_type` VARCHAR(255) NULL,
  `threshold_value` DECIMAL(10,2) NULL,
  `threshold_upper` DECIMAL(10,2) NULL,
  `duration` INT NULL,
  `trigger_count` INT NULL,
  `stat_period` INT NULL,
  `stat_method` VARCHAR(255) NULL,
  `notify_channels` VARCHAR(255) NULL,
  `notify_receivers` VARCHAR(255) NULL,
  `notify_template_id` INT NULL,
  `silence_period` INT NULL,
  `recovery_notify` INT NULL,
  `description` VARCHAR(255) NULL,
  `suggestion` VARCHAR(255) NULL,
  `entity_type` VARCHAR(255) NULL,
  `entity_id` INT NULL,
  `enabled` INT NULL,
  `tags` VARCHAR(255) NULL,
  `extra_config` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `deleted` INT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='alert_rule';

DROP TABLE IF EXISTS `monitor_metric`;
CREATE TABLE IF NOT EXISTS `monitor_metric` (
  `id` INT NULL,
  `metric_name` VARCHAR(255) NULL,
  `metric_code` VARCHAR(255) NULL,
  `metric_type` VARCHAR(255) NULL,
  `metric_category` VARCHAR(255) NULL,
  `metric_unit` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `data_source_type` VARCHAR(255) NULL,
  `data_source_config` VARCHAR(255) NULL,
  `collect_interval` INT NULL,
  `threshold_min` DECIMAL(10,2) NULL,
  `threshold_max` DECIMAL(10,2) NULL,
  `warning_threshold_min` DECIMAL(10,2) NULL,
  `warning_threshold_max` DECIMAL(10,2) NULL,
  `current_value` DECIMAL(10,2) NULL,
  `last_value` DECIMAL(10,2) NULL,
  `last_collect_time` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `enabled` INT NULL,
  `entity_type` VARCHAR(255) NULL,
  `entity_id` INT NULL,
  `tags` VARCHAR(255) NULL,
  `extra_config` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `deleted` INT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='monitor_metric';

DROP TABLE IF EXISTS `monitoring_alert`;
CREATE TABLE IF NOT EXISTS `monitoring_alert` (
  `id` BIGINT NULL,
  `alert_type` VARCHAR(255) NULL,
  `alert_level` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `source` VARCHAR(255) NULL,
  `metric_type` VARCHAR(255) NULL,
  `threshold` DOUBLE NULL,
  `actual_value` DOUBLE NULL,
  `service_name` VARCHAR(255) NULL,
  `instance_id` VARCHAR(255) NULL,
  `target_id` BIGINT NULL,
  `target_type` VARCHAR(255) NULL,
  `notification_method` VARCHAR(255) NULL,
  `notification_status` VARCHAR(255) NULL,
  `notification_recipient` VARCHAR(255) NULL,
  `notification_time` DATETIME NULL,
  `handler_id` BIGINT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handled_at` DATETIME NULL,
  `handle_remark` VARCHAR(255) NULL,
  `solution` VARCHAR(255) NULL,
  `trigger_count` INT NULL,
  `first_triggered_at` DATETIME NULL,
  `last_triggered_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='monitoring_alert';

DROP TABLE IF EXISTS `no_show_record`;
CREATE TABLE IF NOT EXISTS `no_show_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `appointment_id` INT NULL,
  `no_show_at` DATETIME NULL,
  `reason` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='no_show_record';

DROP TABLE IF EXISTS `knowledge_tag`;
CREATE TABLE IF NOT EXISTS `knowledge_tag` (
  `id` INT NULL,
  `tag_name` VARCHAR(255) NULL,
  `tag_code` VARCHAR(255) NULL,
  `color` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `use_count` INT NULL,
  `sort` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='knowledge_tag';

DROP TABLE IF EXISTS `oa_asset`;
CREATE TABLE IF NOT EXISTS `oa_asset` (
  `id` INT NULL,
  `asset_no` VARCHAR(255) NULL,
  `asset_name` VARCHAR(255) NULL,
  `asset_type` VARCHAR(50) NULL,
  `specification` VARCHAR(255) NULL,
  `brand` VARCHAR(255) NULL,
  `unit` VARCHAR(255) NULL,
  `quantity` INT NULL,
  `unit_price` DECIMAL(10,2) NULL,
  `total_price` DECIMAL(10,2) NULL,
  `supplier` VARCHAR(255) NULL,
  `supplier_contact` VARCHAR(255) NULL,
  `supplier_phone` VARCHAR(255) NULL,
  `purchase_date` DATETIME NULL,
  `department_id` INT NULL,
  `department_name` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `user_name` VARCHAR(255) NULL,
  `user_phone` VARCHAR(255) NULL,
  `location` VARCHAR(255) NULL,
  `status` VARCHAR(50) NULL,
  `depreciation_years` INT NULL,
  `depreciated_amount` DECIMAL(10,2) NULL,
  `residual_value` DECIMAL(10,2) NULL,
  `warranty_period` INT NULL,
  `warranty_expiry_date` DATETIME NULL,
  `image_url` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_asset';

DROP TABLE IF EXISTS `oa_contact`;
CREATE TABLE IF NOT EXISTS `oa_contact` (
  `id` INT NULL,
  `user_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `gender` INT NULL,
  `avatar` VARCHAR(255) NULL,
  `department_id` INT NULL,
  `department_name` VARCHAR(255) NULL,
  `position` VARCHAR(255) NULL,
  `employee_no` VARCHAR(255) NULL,
  `phone` VARCHAR(255) NULL,
  `extension` VARCHAR(255) NULL,
  `email` VARCHAR(255) NULL,
  `wechat_work_id` VARCHAR(255) NULL,
  `dingtalk_id` VARCHAR(255) NULL,
  `office_location` VARCHAR(255) NULL,
  `supervisor_id` INT NULL,
  `supervisor_name` VARCHAR(255) NULL,
  `join_date` DATETIME NULL,
  `leave_date` DATETIME NULL,
  `status` INT NULL,
  `sort` INT NULL,
  `is_public` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_contact';

DROP TABLE IF EXISTS `oa_leave`;
CREATE TABLE IF NOT EXISTS `oa_leave` (
  `id` INT NULL,
  `leave_no` VARCHAR(255) NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `position` VARCHAR(255) NULL,
  `leave_type` VARCHAR(50) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `days` DOUBLE NULL,
  `reason` VARCHAR(255) NULL,
  `handover_user_id` INT NULL,
  `handover_user_name` VARCHAR(255) NULL,
  `handover_items` VARCHAR(255) NULL,
  `attachment_urls` VARCHAR(255) NULL,
  `status` VARCHAR(50) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approval_opinion` VARCHAR(255) NULL,
  `approval_time` DATETIME NULL,
  `cancel_time` DATETIME NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `actual_start_time` DATETIME NULL,
  `actual_end_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_leave';

DROP TABLE IF EXISTS `oa_library`;
CREATE TABLE IF NOT EXISTS `oa_library` (
  `id` INT NULL,
  `book_no` VARCHAR(255) NULL,
  `isbn` VARCHAR(255) NULL,
  `book_name` VARCHAR(255) NULL,
  `author` VARCHAR(255) NULL,
  `publisher` VARCHAR(255) NULL,
  `publish_date` DATETIME NULL,
  `edition` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `keywords` VARCHAR(255) NULL,
  `summary` VARCHAR(255) NULL,
  `cover_url` VARCHAR(255) NULL,
  `total_quantity` INT NULL,
  `available_quantity` INT NULL,
  `borrowed_quantity` INT NULL,
  `status` VARCHAR(50) NULL,
  `location` VARCHAR(255) NULL,
  `shelf_no` VARCHAR(255) NULL,
  `price` VARCHAR(255) NULL,
  `entry_date` DATETIME NULL,
  `manager_id` INT NULL,
  `manager_name` VARCHAR(255) NULL,
  `borrower_id` INT NULL,
  `borrower_name` VARCHAR(255) NULL,
  `borrower_department` VARCHAR(255) NULL,
  `borrow_date` DATETIME NULL,
  `due_date` DATETIME NULL,
  `return_date` DATETIME NULL,
  `renew_count` INT NULL,
  `max_renew_count` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_library';

DROP TABLE IF EXISTS `oa_notice`;
CREATE TABLE IF NOT EXISTS `oa_notice` (
  `id` INT NULL,
  `notice_no` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `notice_type` VARCHAR(50) NULL,
  `notice_level` VARCHAR(50) NULL,
  `publisher_id` INT NULL,
  `publisher_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `receiver_ids` VARCHAR(255) NULL,
  `receiver_names` VARCHAR(255) NULL,
  `receiver_department_ids` VARCHAR(255) NULL,
  `receiver_department_names` VARCHAR(255) NULL,
  `is_all_staff` INT NULL,
  `need_receipt` INT NULL,
  `publish_time` DATETIME NULL,
  `deadline` DATETIME NULL,
  `is_top` INT NULL,
  `status` INT NULL,
  `read_count` INT NULL,
  `unread_count` INT NULL,
  `confirmed_count` INT NULL,
  `attachment_urls` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_notice';

DROP TABLE IF EXISTS `oa_overtime`;
CREATE TABLE IF NOT EXISTS `oa_overtime` (
  `id` INT NULL,
  `overtime_no` VARCHAR(255) NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `position` VARCHAR(255) NULL,
  `overtime_type` VARCHAR(50) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `hours` DOUBLE NULL,
  `reason` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `location` VARCHAR(255) NULL,
  `participant_count` INT NULL,
  `participant_ids` VARCHAR(255) NULL,
  `participant_names` VARCHAR(255) NULL,
  `compensation_type` INT NULL,
  `attachment_urls` VARCHAR(255) NULL,
  `status` VARCHAR(50) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approval_opinion` VARCHAR(255) NULL,
  `approval_time` DATETIME NULL,
  `actual_start_time` DATETIME NULL,
  `actual_end_time` DATETIME NULL,
  `actual_hours` DOUBLE NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_overtime';

DROP TABLE IF EXISTS `oa_performance`;
CREATE TABLE IF NOT EXISTS `oa_performance` (
  `id` INT NULL,
  `performance_no` VARCHAR(255) NULL,
  `employee_id` INT NULL,
  `employee_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `position` VARCHAR(255) NULL,
  `performance_type` VARCHAR(50) NULL,
  `period_start_date` DATETIME NULL,
  `period_end_date` DATETIME NULL,
  `year` INT NULL,
  `month` INT NULL,
  `quarter` INT NULL,
  `self_score` DECIMAL(10,2) NULL,
  `self_comment` VARCHAR(255) NULL,
  `supervisor_score` DECIMAL(10,2) NULL,
  `supervisor_comment` VARCHAR(255) NULL,
  `supervisor_id` INT NULL,
  `supervisor_name` VARCHAR(255) NULL,
  `peer_score` DECIMAL(10,2) NULL,
  `peer_comment` VARCHAR(255) NULL,
  `subordinate_score` DECIMAL(10,2) NULL,
  `subordinate_comment` VARCHAR(255) NULL,
  `customer_score` DECIMAL(10,2) NULL,
  `customer_comment` VARCHAR(255) NULL,
  `total_score` DECIMAL(10,2) NULL,
  `performance_level` VARCHAR(255) NULL,
  `performance_ratio` DECIMAL(10,2) NULL,
  `performance_bonus` DECIMAL(10,2) NULL,
  `status` VARCHAR(50) NULL,
  `confirm_status` INT NULL,
  `confirm_time` DATETIME NULL,
  `interview_record` VARCHAR(255) NULL,
  `interview_time` DATETIME NULL,
  `improvement_plan` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_performance';

DROP TABLE IF EXISTS `oa_project`;
CREATE TABLE IF NOT EXISTS `oa_project` (
  `id` INT NULL,
  `project_no` VARCHAR(255) NULL,
  `project_name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `project_type` VARCHAR(255) NULL,
  `manager_id` INT NULL,
  `manager_name` VARCHAR(255) NULL,
  `member_ids` VARCHAR(255) NULL,
  `member_names` VARCHAR(255) NULL,
  `priority` VARCHAR(50) NULL,
  `status` VARCHAR(50) NULL,
  `planned_start_date` DATETIME NULL,
  `planned_end_date` DATETIME NULL,
  `actual_start_date` DATETIME NULL,
  `actual_end_date` DATETIME NULL,
  `budget` DECIMAL(10,2) NULL,
  `actual_cost` DECIMAL(10,2) NULL,
  `progress` INT NULL,
  `objectives` VARCHAR(255) NULL,
  `scope` VARCHAR(255) NULL,
  `deliverables` VARCHAR(255) NULL,
  `risks` VARCHAR(255) NULL,
  `milestones` VARCHAR(255) NULL,
  `customer_name` VARCHAR(255) NULL,
  `customer_contact` VARCHAR(255) NULL,
  `customer_phone` VARCHAR(255) NULL,
  `document_urls` VARCHAR(255) NULL,
  `completion_percentage` INT NULL,
  `quality_score` INT NULL,
  `customer_satisfaction` INT NULL,
  `summary` VARCHAR(255) NULL,
  `lessons_learned` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_project';

DROP TABLE IF EXISTS `oa_reimbursement`;
CREATE TABLE IF NOT EXISTS `oa_reimbursement` (
  `id` INT NULL,
  `reimbursement_no` VARCHAR(255) NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `position` VARCHAR(255) NULL,
  `reimbursement_type` VARCHAR(50) NULL,
  `amount` DECIMAL(10,2) NULL,
  `reason` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `occurrence_date` DATETIME NULL,
  `receipt_count` INT NULL,
  `receipt_urls` VARCHAR(255) NULL,
  `account_name` VARCHAR(255) NULL,
  `account_number` VARCHAR(255) NULL,
  `bank_name` VARCHAR(255) NULL,
  `attachment_urls` VARCHAR(255) NULL,
  `status` VARCHAR(50) NULL,
  `current_node_id` INT NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approval_opinion` VARCHAR(255) NULL,
  `approval_time` DATETIME NULL,
  `payment_status` INT NULL,
  `payment_time` DATETIME NULL,
  `payment_user_id` INT NULL,
  `payment_user_name` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_reimbursement';

DROP TABLE IF EXISTS `oa_schedule`;
CREATE TABLE IF NOT EXISTS `oa_schedule` (
  `id` INT NULL,
  `schedule_no` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `schedule_type` VARCHAR(50) NULL,
  `creator_id` INT NULL,
  `creator_name` VARCHAR(255) NULL,
  `owner_id` INT NULL,
  `owner_name` VARCHAR(255) NULL,
  `participant_ids` VARCHAR(255) NULL,
  `participant_names` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `location` VARCHAR(255) NULL,
  `status` VARCHAR(50) NULL,
  `priority` INT NULL,
  `need_reminder` INT NULL,
  `reminder_time` INT NULL,
  `reminder_type` INT NULL,
  `is_recurring` INT NULL,
  `recurring_rule` VARCHAR(255) NULL,
  `recurring_end_date` DATETIME NULL,
  `completed_time` DATETIME NULL,
  `completion_note` VARCHAR(255) NULL,
  `attachment_urls` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_schedule';

DROP TABLE IF EXISTS `oa_training`;
CREATE TABLE IF NOT EXISTS `oa_training` (
  `id` INT NULL,
  `training_no` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `training_type` VARCHAR(50) NULL,
  `trainer` VARCHAR(255) NULL,
  `trainer_introduction` VARCHAR(255) NULL,
  `trainer_contact` VARCHAR(255) NULL,
  `training_mode` INT NULL,
  `location` VARCHAR(255) NULL,
  `online_url` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `duration` DECIMAL(10,2) NULL,
  `target_audience` VARCHAR(255) NULL,
  `planned_capacity` INT NULL,
  `actual_enrollment` INT NULL,
  `actual_attendance` INT NULL,
  `status` VARCHAR(50) NULL,
  `budget` DECIMAL(10,2) NULL,
  `actual_expense` DECIMAL(10,2) NULL,
  `material_urls` VARCHAR(255) NULL,
  `video_url` VARCHAR(255) NULL,
  `assessment_method` INT NULL,
  `assessment_content` VARCHAR(255) NULL,
  `average_score` DECIMAL(10,2) NULL,
  `pass_rate` DECIMAL(10,2) NULL,
  `satisfaction_score` DECIMAL(10,2) NULL,
  `summary` VARCHAR(255) NULL,
  `improvement_suggestions` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_training';

DROP TABLE IF EXISTS `oa_travel`;
CREATE TABLE IF NOT EXISTS `oa_travel` (
  `id` INT NULL,
  `travel_no` VARCHAR(255) NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `position` VARCHAR(255) NULL,
  `travel_type` VARCHAR(50) NULL,
  `destination` VARCHAR(255) NULL,
  `departure_time` DATETIME NULL,
  `return_time` DATETIME NULL,
  `days` INT NULL,
  `reason` VARCHAR(255) NULL,
  `task` VARCHAR(255) NULL,
  `estimated_budget` DECIMAL(10,2) NULL,
  `transportation` VARCHAR(255) NULL,
  `companion_ids` VARCHAR(255) NULL,
  `companion_names` VARCHAR(255) NULL,
  `attachment_urls` VARCHAR(255) NULL,
  `status` VARCHAR(50) NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `approval_opinion` VARCHAR(255) NULL,
  `approval_time` DATETIME NULL,
  `actual_departure_time` DATETIME NULL,
  `actual_return_time` DATETIME NULL,
  `actual_expense` DECIMAL(10,2) NULL,
  `summary` VARCHAR(255) NULL,
  `reimbursement_status` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_travel';

DROP TABLE IF EXISTS `oa_vehicle`;
CREATE TABLE IF NOT EXISTS `oa_vehicle` (
  `id` INT NULL,
  `vehicle_no` VARCHAR(255) NULL,
  `license_plate` VARCHAR(255) NULL,
  `vehicle_name` VARCHAR(255) NULL,
  `vehicle_type` VARCHAR(50) NULL,
  `brand_model` VARCHAR(255) NULL,
  `color` VARCHAR(255) NULL,
  `vin` VARCHAR(255) NULL,
  `engine_no` VARCHAR(255) NULL,
  `purchase_date` DATETIME NULL,
  `purchase_price` DECIMAL(10,2) NULL,
  `mileage` DECIMAL(10,2) NULL,
  `displacement` DECIMAL(10,2) NULL,
  `seats` INT NULL,
  `driver_id` INT NULL,
  `driver_name` VARCHAR(255) NULL,
  `driver_phone` VARCHAR(255) NULL,
  `status` VARCHAR(50) NULL,
  `current_location` VARCHAR(255) NULL,
  `insurance_expiry_date` DATETIME NULL,
  `insurance_company` VARCHAR(255) NULL,
  `insurance_policy_no` VARCHAR(255) NULL,
  `inspection_expiry_date` DATETIME NULL,
  `maintenance_interval` INT NULL,
  `last_maintenance_date` DATETIME NULL,
  `next_maintenance_date` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_vehicle';

DROP TABLE IF EXISTS `oa_work_report`;
CREATE TABLE IF NOT EXISTS `oa_work_report` (
  `id` INT NULL,
  `report_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `user_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `position` VARCHAR(255) NULL,
  `report_type` VARCHAR(50) NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `work_content` VARCHAR(255) NULL,
  `completion_status` VARCHAR(255) NULL,
  `problems` VARCHAR(255) NULL,
  `solutions` VARCHAR(255) NULL,
  `next_plan` VARCHAR(255) NULL,
  `support_needed` VARCHAR(255) NULL,
  `report_date` DATETIME NULL,
  `start_date` DATETIME NULL,
  `end_date` DATETIME NULL,
  `attachment_urls` VARCHAR(255) NULL,
  `submit_status` INT NULL,
  `reader_ids` VARCHAR(255) NULL,
  `reader_names` VARCHAR(255) NULL,
  `read_user_ids` VARCHAR(255) NULL,
  `comment` VARCHAR(255) NULL,
  `rating` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_work_report';

DROP TABLE IF EXISTS `work_order`;
CREATE TABLE IF NOT EXISTS `work_order` (
  `id` INT NULL,
  `order_no` VARCHAR(255) NULL,
  `type_id` INT NULL,
  `type_name` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `priority` INT NULL,
  `status` VARCHAR(255) NULL,
  `creator_id` INT NULL,
  `creator_name` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `handler_name` VARCHAR(255) NULL,
  `department_id` INT NULL,
  `department_name` VARCHAR(255) NULL,
  `source` VARCHAR(255) NULL,
  `contact_person` VARCHAR(255) NULL,
  `contact_phone` VARCHAR(255) NULL,
  `contact_email` VARCHAR(255) NULL,
  `attachment_urls` VARCHAR(255) NULL,
  `solution` VARCHAR(255) NULL,
  `expected_time` DATETIME NULL,
  `completed_time` DATETIME NULL,
  `rating` INT NULL,
  `rating_comment` VARCHAR(255) NULL,
  `rating_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='work_order';

DROP TABLE IF EXISTS `work_order_log`;
CREATE TABLE IF NOT EXISTS `work_order_log` (
  `id` INT NULL,
  `work_order_id` INT NULL,
  `order_no` VARCHAR(255) NULL,
  `action` VARCHAR(255) NULL,
  `action_desc` VARCHAR(255) NULL,
  `before_status` VARCHAR(255) NULL,
  `after_status` VARCHAR(255) NULL,
  `before_handler_id` INT NULL,
  `before_handler_name` VARCHAR(255) NULL,
  `after_handler_id` INT NULL,
  `after_handler_name` VARCHAR(255) NULL,
  `operator_id` INT NULL,
  `operator_name` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `attachment_urls` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='work_order_log';

DROP TABLE IF EXISTS `work_order_type`;
CREATE TABLE IF NOT EXISTS `work_order_type` (
  `id` INT NULL,
  `type_name` VARCHAR(255) NULL,
  `type_code` VARCHAR(255) NULL,
  `parent_id` INT NULL,
  `description` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `sort` INT NULL,
  `default_department_id` INT NULL,
  `default_department_name` VARCHAR(255) NULL,
  `default_handler_id` INT NULL,
  `default_handler_name` VARCHAR(255) NULL,
  `sla_response_time` INT NULL,
  `sla_resolve_time` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='work_order_type';

DROP TABLE IF EXISTS `oa_approval`;
CREATE TABLE IF NOT EXISTS `oa_approval` (
  `id` INT NULL,
  `approval_no` VARCHAR(255) NULL,
  `type` VARCHAR(50) NULL,
  `applicant_id` INT NULL,
  `applicant_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `creator_id` INT NULL,
  `title` VARCHAR(255) NULL,
  `current_node` INT NULL,
  `end_time` DATETIME NULL,
  `reason` VARCHAR(255) NULL,
  `attachment_urls` VARCHAR(255) NULL,
  `current_node_id` INT NULL,
  `status` VARCHAR(50) NULL,
  `urgency_level` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `finished_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_approval';

DROP TABLE IF EXISTS `oa_approval_instance`;
CREATE TABLE IF NOT EXISTS `oa_approval_instance` (
  `id` INT NULL,
  `approval_id` INT NULL,
  `process_id` INT NULL,
  `node_name` VARCHAR(255) NULL,
  `node_order` INT NULL,
  `node_approver` INT NULL,
  `node_approver_name` VARCHAR(255) NULL,
  `node_status` VARCHAR(255) NULL,
  `approval_opinion` VARCHAR(255) NULL,
  `approved_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_approval_instance';

DROP TABLE IF EXISTS `oa_approval_node`;
CREATE TABLE IF NOT EXISTS `oa_approval_node` (
  `id` INT NULL,
  `approval_id` INT NULL,
  `node_name` VARCHAR(255) NULL,
  `node_order` INT NULL,
  `approver_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `node_approver` INT NULL,
  `node_status` VARCHAR(255) NULL,
  `approver_role` VARCHAR(255) NULL,
  `is_approved` TINYINT(1) NULL,
  `opinion` VARCHAR(255) NULL,
  `approved_at` DATETIME NULL,
  `approve_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_approval_node';

DROP TABLE IF EXISTS `oa_approval_process`;
CREATE TABLE IF NOT EXISTS `oa_approval_process` (
  `id` INT NULL,
  `name` VARCHAR(255) NULL,
  `type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `node_config` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `is_active` TINYINT(1) NULL,
  `creator_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_approval_process';

DROP TABLE IF EXISTS `oa_approval_record`;
CREATE TABLE IF NOT EXISTS `oa_approval_record` (
  `id` INT NULL,
  `approval_id` INT NULL,
  `node_id` INT NULL,
  `approver_id` INT NULL,
  `operator_id` INT NULL,
  `approver_name` VARCHAR(255) NULL,
  `action` VARCHAR(255) NULL,
  `opinion` VARCHAR(255) NULL,
  `comment` VARCHAR(255) NULL,
  `status` VARCHAR(50) NULL,
  `approved_at` DATETIME NULL,
  `ip_address` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_approval_record';

DROP TABLE IF EXISTS `oa_document`;
CREATE TABLE IF NOT EXISTS `oa_document` (
  `id` BIGINT NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `type` VARCHAR(50) NULL,
  `document_no` VARCHAR(255) NULL,
  `publisher_id` INT NULL,
  `publisher_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `status` VARCHAR(50) NULL,
  `attachment_url` VARCHAR(255) NULL,
  `read_count` INT NULL,
  `need_confirm` TINYINT(1) NULL,
  `confirm_count` INT NULL,
  `published_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_document';

DROP TABLE IF EXISTS `oa_document_read`;
CREATE TABLE IF NOT EXISTS `oa_document_read` (
  `id` INT NULL,
  `document_id` INT NULL,
  `reader_id` INT NULL,
  `reader_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `is_confirmed` TINYINT(1) NULL,
  `confirmed_at` DATETIME NULL,
  `read_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_document_read';

DROP TABLE IF EXISTS `oa_material`;
CREATE TABLE IF NOT EXISTS `oa_material` (
  `id` INT NULL,
  `merchant_id` INT NULL,
  `title` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `category` INT NULL,
  `tags` VARCHAR(255) NULL,
  `file_url` VARCHAR(255) NULL,
  `file_type` VARCHAR(255) NULL,
  `file_size` BIGINT NULL,
  `uploader_id` INT NULL,
  `uploader_name` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `download_count` INT NULL,
  `view_count` INT NULL,
  `is_public` TINYINT(1) NULL,
  `status` INT NULL,
  `permission_type` VARCHAR(255) NULL,
  `visible_user_ids` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_material';

DROP TABLE IF EXISTS `oa_material_category`;
CREATE TABLE IF NOT EXISTS `oa_material_category` (
  `id` INT NULL,
  `name` VARCHAR(255) NULL,
  `parent_id` INT NULL,
  `icon` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `status` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_material_category';

DROP TABLE IF EXISTS `oa_meeting`;
CREATE TABLE IF NOT EXISTS `oa_meeting` (
  `id` INT NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `location` VARCHAR(255) NULL,
  `meeting_room_id` INT NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `host_id` INT NULL,
  `host_name` VARCHAR(255) NULL,
  `attendee_ids` VARCHAR(255) NULL,
  `attendee_names` VARCHAR(255) NULL,
  `meeting_minutes` VARCHAR(255) NULL,
  `attachment_url` VARCHAR(255) NULL,
  `status` INT NULL,
  `creator_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_meeting';

DROP TABLE IF EXISTS `oa_meeting_room`;
CREATE TABLE IF NOT EXISTS `oa_meeting_room` (
  `id` INT NULL,
  `name` VARCHAR(255) NULL,
  `location` VARCHAR(255) NULL,
  `capacity` INT NULL,
  `facilities` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `status` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_meeting_room';

DROP TABLE IF EXISTS `oa_operation_log`;
CREATE TABLE IF NOT EXISTS `oa_operation_log` (
  `id` BIGINT NULL,
  `merchant_id` INT NULL,
  `operator_id` INT NULL,
  `operator_name` VARCHAR(255) NULL,
  `operation_type` VARCHAR(255) NULL,
  `object_type` VARCHAR(255) NULL,
  `object_id` INT NULL,
  `detail` VARCHAR(255) NULL,
  `before_data` VARCHAR(255) NULL,
  `after_data` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `user_agent` VARCHAR(255) NULL,
  `operation_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_operation_log';

DROP TABLE IF EXISTS `oa_reminder`;
CREATE TABLE IF NOT EXISTS `oa_reminder` (
  `id` INT NULL,
  `type` VARCHAR(50) NULL,
  `reminder_type` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `related_id` INT NULL,
  `related_type` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `receiver_id` INT NULL,
  `receiver_name` VARCHAR(255) NULL,
  `sender_id` INT NULL,
  `sender_name` VARCHAR(255) NULL,
  `remind_at` DATETIME NULL,
  `is_read` TINYINT(1) NULL,
  `read_at` DATETIME NULL,
  `is_processed` TINYINT(1) NULL,
  `processed_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_reminder';

DROP TABLE IF EXISTS `oa_task`;
CREATE TABLE IF NOT EXISTS `oa_task` (
  `id` INT NULL,
  `merchant_id` INT NULL,
  `title` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `type` INT NULL,
  `priority` VARCHAR(50) NULL,
  `status` VARCHAR(50) NULL,
  `creator_id` INT NULL,
  `creator_name` VARCHAR(255) NULL,
  `owner_id` INT NULL,
  `owner_name` VARCHAR(255) NULL,
  `participant_ids` VARCHAR(255) NULL,
  `participant_names` VARCHAR(255) NULL,
  `planned_start_time` DATETIME NULL,
  `planned_end_time` DATETIME NULL,
  `actual_start_time` DATETIME NULL,
  `actual_end_time` DATETIME NULL,
  `attachment_url` VARCHAR(255) NULL,
  `progress` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_task';

DROP TABLE IF EXISTS `oa_task_log`;
CREATE TABLE IF NOT EXISTS `oa_task_log` (
  `id` INT NULL,
  `task_id` INT NULL,
  `operator_id` INT NULL,
  `operator_name` VARCHAR(255) NULL,
  `action` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `previous_status` VARCHAR(255) NULL,
  `new_status` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='oa_task_log';

DROP TABLE IF EXISTS `operating_room_schedule`;
CREATE TABLE IF NOT EXISTS `operating_room_schedule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medical_record_id` INT NULL,
  `room_number` VARCHAR(255) NULL,
  `scheduled_date` DATE NULL,
  `start_time` TIME NULL,
  `end_time` TIME NULL,
  `surgeon_id` INT NULL,
  `status` VARCHAR(255) NULL,
  `notes` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='operating_room_schedule';

DROP TABLE IF EXISTS `operation_attendance`;
CREATE TABLE IF NOT EXISTS `operation_attendance` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `attendance_date` DATE NULL,
  `clock_in_time` DATETIME NULL,
  `clock_out_time` DATETIME NULL,
  `work_hours` DECIMAL(10,2) NULL,
  `attendance_status` VARCHAR(255) NULL,
  `location` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='operation_attendance';

DROP TABLE IF EXISTS `operation_performance`;
CREATE TABLE IF NOT EXISTS `operation_performance` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `assessment_month` VARCHAR(255) NULL,
  `kpi_score` DECIMAL(10,2) NULL,
  `work_attitude` DECIMAL(10,2) NULL,
  `work_quality` DECIMAL(10,2) NULL,
  `work_efficiency` DECIMAL(10,2) NULL,
  `team_cooperation` DECIMAL(10,2) NULL,
  `total_score` DECIMAL(10,2) NULL,
  `assessment_level` VARCHAR(255) NULL,
  `assessor_id` INT NULL,
  `assessment_comment` VARCHAR(255) NULL,
  `improvement_plan` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='operation_performance';

DROP TABLE IF EXISTS `operation_permission`;
CREATE TABLE IF NOT EXISTS `operation_permission` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `permission_name` VARCHAR(255) NULL,
  `permission_code` VARCHAR(255) NULL,
  `permission_type` VARCHAR(255) NULL,
  `resource_path` VARCHAR(255) NULL,
  `parent_id` INT NULL,
  `sort_order` INT NULL,
  `icon` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='operation_permission';

DROP TABLE IF EXISTS `operation_role`;
CREATE TABLE IF NOT EXISTS `operation_role` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `role_name` VARCHAR(255) NULL,
  `role_code` VARCHAR(255) NULL,
  `role_description` VARCHAR(255) NULL,
  `role_level` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='operation_role';

DROP TABLE IF EXISTS `operation_role_permission`;
CREATE TABLE IF NOT EXISTS `operation_role_permission` (
  `role_id` INT NOT NULL AUTO_INCREMENT,
  `permission_id` INT NOT NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`role_id`, `permission_id`),
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='operation_role_permission';

DROP TABLE IF EXISTS `operation_salary`;
CREATE TABLE IF NOT EXISTS `operation_salary` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `salary_month` VARCHAR(255) NULL,
  `base_salary` DECIMAL(10,2) NULL,
  `performance_salary` DECIMAL(10,2) NULL,
  `bonus` DECIMAL(10,2) NULL,
  `deduction` DECIMAL(10,2) NULL,
  `actual_salary` DECIMAL(10,2) NULL,
  `social_security` DECIMAL(10,2) NULL,
  `tax` DECIMAL(10,2) NULL,
  `payment_date` DATE NULL,
  `payment_status` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='operation_salary';

DROP TABLE IF EXISTS `operation_user`;
CREATE TABLE IF NOT EXISTS `operation_user` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(255) NULL,
  `password` VARCHAR(255) NULL,
  `real_name` VARCHAR(255) NULL,
  `employee_id` VARCHAR(255) NULL,
  `email` VARCHAR(255) NULL,
  `phone` VARCHAR(255) NULL,
  `avatar` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `position` VARCHAR(255) NULL,
  `entry_date` DATE NULL,
  `status` VARCHAR(255) NULL,
  `last_login_time` DATETIME NULL,
  `last_login_ip` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='operation_user';

DROP TABLE IF EXISTS `operation_user_role`;
CREATE TABLE IF NOT EXISTS `operation_user_role` (
  `user_id` INT NOT NULL AUTO_INCREMENT,
  `role_id` INT NOT NULL,
  `created_at` DATETIME NULL,
  PRIMARY KEY (`user_id`, `role_id`),
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='operation_user_role';

DROP TABLE IF EXISTS `escrow_account`;
CREATE TABLE IF NOT EXISTS `escrow_account` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `user_type` VARCHAR(255) NULL,
  `account_no` VARCHAR(255) NULL,
  `account_name` VARCHAR(255) NULL,
  `account_type` VARCHAR(255) NULL,
  `balance` DECIMAL(10,2) NULL,
  `frozen_amount` DECIMAL(10,2) NULL,
  `pending_amount` DECIMAL(10,2) NULL,
  `total_income` DECIMAL(10,2) NULL,
  `total_outcome` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `bank_name` VARCHAR(255) NULL,
  `bank_account` VARCHAR(255) NULL,
  `alipay_account` VARCHAR(255) NULL,
  `wechat_account` VARCHAR(255) NULL,
  `last_transaction_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='escrow_account';

DROP TABLE IF EXISTS `escrow_transaction`;
CREATE TABLE IF NOT EXISTS `escrow_transaction` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `transaction_no` VARCHAR(255) NULL,
  `account_id` INT NULL,
  `user_id` INT NULL,
  `transaction_type` VARCHAR(255) NULL,
  `business_type` VARCHAR(255) NULL,
  `business_id` INT NULL,
  `amount` DECIMAL(10,2) NULL,
  `balance_before` DECIMAL(10,2) NULL,
  `balance_after` DECIMAL(10,2) NULL,
  `frozen_amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `operator_id` INT NULL,
  `operator_type` VARCHAR(255) NULL,
  `transaction_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='escrow_transaction';

DROP TABLE IF EXISTS `invoice`;
CREATE TABLE IF NOT EXISTS `invoice` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `invoice_code` VARCHAR(255) NULL,
  `invoice_no` VARCHAR(255) NULL,
  `unique_invoice_no` VARCHAR(255) NULL,
  `order_id` INT NULL,
  `order_type` VARCHAR(255) NULL,
  `order_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `invoice_type` VARCHAR(255) NULL,
  `invoice_title` VARCHAR(255) NULL,
  `taxpayer_id` VARCHAR(255) NULL,
  `invoice_amount` DECIMAL(10,2) NULL,
  `tax_amount` DECIMAL(10,2) NULL,
  `without_tax_amount` DECIMAL(10,2) NULL,
  `invoice_content` VARCHAR(255) NULL,
  `buyer_name` VARCHAR(255) NULL,
  `buyer_phone` VARCHAR(255) NULL,
  `buyer_email` VARCHAR(255) NULL,
  `buyer_address` VARCHAR(255) NULL,
  `buyer_bank` VARCHAR(255) NULL,
  `buyer_bank_account` VARCHAR(255) NULL,
  `seller_name` VARCHAR(255) NULL,
  `seller_taxpayer_id` VARCHAR(255) NULL,
  `seller_address` VARCHAR(255) NULL,
  `seller_phone` VARCHAR(255) NULL,
  `seller_bank` VARCHAR(255) NULL,
  `seller_bank_account` VARCHAR(255) NULL,
  `issue_status` VARCHAR(255) NULL,
  `issue_time` DATETIME NULL,
  `invoice_url` VARCHAR(255) NULL,
  `pdf_url` VARCHAR(255) NULL,
  `red_letter_status` VARCHAR(255) NULL,
  `red_letter_reason` VARCHAR(255) NULL,
  `red_letter_time` DATETIME NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='invoice';

DROP TABLE IF EXISTS `invoice_application`;
CREATE TABLE IF NOT EXISTS `invoice_application` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `invoice_no` VARCHAR(255) NULL,
  `order_id` INT NULL,
  `order_type` VARCHAR(255) NULL,
  `order_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `invoice_type` VARCHAR(255) NULL,
  `invoice_title` VARCHAR(255) NULL,
  `taxpayer_id` VARCHAR(255) NULL,
  `invoice_amount` DECIMAL(10,2) NULL,
  `invoice_content` VARCHAR(255) NULL,
  `buyer_name` VARCHAR(255) NULL,
  `buyer_phone` VARCHAR(255) NULL,
  `buyer_email` VARCHAR(255) NULL,
  `buyer_address` VARCHAR(255) NULL,
  `buyer_bank` VARCHAR(255) NULL,
  `buyer_bank_account` VARCHAR(255) NULL,
  `delivery_method` VARCHAR(255) NULL,
  `delivery_address` VARCHAR(255) NULL,
  `audit_status` VARCHAR(255) NULL,
  `audit_time` DATETIME NULL,
  `auditor_id` INT NULL,
  `audit_remark` VARCHAR(255) NULL,
  `invoice_status` VARCHAR(255) NULL,
  `invoice_code` VARCHAR(255) NULL,
  `invoice_url` VARCHAR(255) NULL,
  `issue_time` DATETIME NULL,
  `reject_reason` VARCHAR(255) NULL,
  `cancel_time` DATETIME NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='invoice_application';

DROP TABLE IF EXISTS `order_item`;
CREATE TABLE IF NOT EXISTS `order_item` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NULL,
  `order_type` VARCHAR(255) NULL,
  `product_id` INT NULL,
  `service_id` INT NULL,
  `item_name` VARCHAR(255) NULL,
  `item_image` VARCHAR(255) NULL,
  `unit_price` DECIMAL(10,2) NULL,
  `quantity` INT NULL,
  `subtotal` DECIMAL(10,2) NULL,
  `discount_amount` DECIMAL(10,2) NULL,
  `merchant_id` INT NULL,
  `sku_code` VARCHAR(255) NULL,
  `specification` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='order_item';

DROP TABLE IF EXISTS `order_unified`;
CREATE TABLE IF NOT EXISTS `order_unified` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_no` VARCHAR(255) NULL,
  `order_type` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `pay_amount` DECIMAL(10,2) NULL,
  `freight_amount` DECIMAL(10,2) NULL,
  `discount_amount` DECIMAL(10,2) NULL,
  `coupon_amount` DECIMAL(10,2) NULL,
  `points_amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `pay_method` VARCHAR(255) NULL,
  `pay_status` VARCHAR(255) NULL,
  `transaction_id` VARCHAR(255) NULL,
  `paid_at` DATETIME NULL,
  `shipping_address` VARCHAR(255) NULL,
  `receiver_name` VARCHAR(255) NULL,
  `receiver_phone` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `completed_at` DATETIME NULL,
  `cancelled_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='order_unified';

DROP TABLE IF EXISTS `refund_application`;
CREATE TABLE IF NOT EXISTS `refund_application` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `refund_no` VARCHAR(255) NULL,
  `order_id` INT NULL,
  `order_type` VARCHAR(255) NULL,
  `order_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `refund_type` VARCHAR(255) NULL,
  `refund_reason` VARCHAR(255) NULL,
  `refund_description` VARCHAR(255) NULL,
  `refund_amount` DECIMAL(10,2) NULL,
  `evidence_images` VARCHAR(255) NULL,
  `audit_status` VARCHAR(255) NULL,
  `audit_time` DATETIME NULL,
  `auditor_id` INT NULL,
  `audit_remark` VARCHAR(255) NULL,
  `refund_status` VARCHAR(255) NULL,
  `refund_time` DATETIME NULL,
  `transaction_id` VARCHAR(255) NULL,
  `reject_reason` VARCHAR(255) NULL,
  `cancel_time` DATETIME NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='refund_application';

DROP TABLE IF EXISTS `refund_transaction`;
CREATE TABLE IF NOT EXISTS `refund_transaction` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `refund_no` VARCHAR(255) NULL,
  `transaction_no` VARCHAR(255) NULL,
  `refund_application_id` INT NULL,
  `order_id` INT NULL,
  `order_type` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `refund_amount` DECIMAL(10,2) NULL,
  `handling_fee` DECIMAL(10,2) NULL,
  `actual_refund` DECIMAL(10,2) NULL,
  `pay_method` VARCHAR(255) NULL,
  `refund_channel` VARCHAR(255) NULL,
  `transaction_id` VARCHAR(255) NULL,
  `refund_status` VARCHAR(255) NULL,
  `refund_time` DATETIME NULL,
  `fail_reason` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `operator_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='refund_transaction';

DROP TABLE IF EXISTS `pet_chip`;
CREATE TABLE IF NOT EXISTS `pet_chip` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `chip_code` VARCHAR(255) NULL,
  `pet_id` INT NULL,
  `implant_date` DATETIME NULL,
  `implant_location` VARCHAR(255) NULL,
  `chip_brand` VARCHAR(255) NULL,
  `is_active` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pet_chip';

DROP TABLE IF EXISTS `pet_identity`;
CREATE TABLE IF NOT EXISTS `pet_identity` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `type` VARCHAR(255) NULL,
  `breed` VARCHAR(255) NULL,
  `age` INT NULL,
  `gender` VARCHAR(255) NULL,
  `color` VARCHAR(255) NULL,
  `weight` DOUBLE NULL,
  `health_status` VARCHAR(255) NULL,
  `sterilization_status` TINYINT(1) NULL,
  `description` VARCHAR(255) NULL,
  `avatar` VARCHAR(255) NULL,
  `is_lost` TINYINT(1) NULL,
  `chip_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pet_identity';

DROP TABLE IF EXISTS `pet_immunity`;
CREATE TABLE IF NOT EXISTS `pet_immunity` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `pet_id` INT NULL,
  `vaccine_name` VARCHAR(255) NULL,
  `vaccine_batch` VARCHAR(255) NULL,
  `immunity_date` DATETIME NULL,
  `validity_period` INT NULL,
  `next_immunity_date` DATETIME NULL,
  `veterinary_id` INT NULL,
  `immunity_certificate` VARCHAR(255) NULL,
  `is_valid` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pet_immunity';

DROP TABLE IF EXISTS `pet_nutrition_requirement`;
CREATE TABLE IF NOT EXISTS `pet_nutrition_requirement` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `pet_type` VARCHAR(255) NULL,
  `breed` VARCHAR(255) NULL,
  `age_range` VARCHAR(255) NULL,
  `weight_range_min` DECIMAL(10,2) NULL,
  `weight_range_max` DECIMAL(10,2) NULL,
  `health_condition` VARCHAR(255) NULL,
  `protein_min` DECIMAL(10,2) NULL,
  `protein_max` DECIMAL(10,2) NULL,
  `fat_min` DECIMAL(10,2) NULL,
  `fat_max` DECIMAL(10,2) NULL,
  `fiber_min` DECIMAL(10,2) NULL,
  `fiber_max` DECIMAL(10,2) NULL,
  `calcium_min` DECIMAL(10,2) NULL,
  `calcium_max` DECIMAL(10,2) NULL,
  `phosphorus_min` DECIMAL(10,2) NULL,
  `phosphorus_max` DECIMAL(10,2) NULL,
  `special_requirements` VARCHAR(255) NULL,
  `recommended_food_types` VARCHAR(255) NULL,
  `avoid_ingredients` VARCHAR(255) NULL,
  `prescription_food_recommendations` VARCHAR(255) NULL,
  `notes` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pet_nutrition_requirement';

DROP TABLE IF EXISTS `pet_type`;
CREATE TABLE IF NOT EXISTS `pet_type` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `code` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `special_requirements` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pet_type';

DROP TABLE IF EXISTS `platform_announcement`;
CREATE TABLE IF NOT EXISTS `platform_announcement` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `announcement_type` VARCHAR(255) NULL,
  `priority` VARCHAR(255) NULL,
  `publish_time` DATETIME NULL,
  `expire_time` DATETIME NULL,
  `target_audience` VARCHAR(255) NULL,
  `attachment_url` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_announcement';

DROP TABLE IF EXISTS `platform_info`;
CREATE TABLE IF NOT EXISTS `platform_info` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `platform_name` VARCHAR(255) NULL,
  `platform_logo` VARCHAR(255) NULL,
  `platform_description` VARCHAR(255) NULL,
  `customer_service_phone` VARCHAR(255) NULL,
  `customer_service_email` VARCHAR(255) NULL,
  `business_license` VARCHAR(255) NULL,
  `registered_address` VARCHAR(255) NULL,
  `website_url` VARCHAR(255) NULL,
  `icp_filing` VARCHAR(255) NULL,
  `version` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_info';

DROP TABLE IF EXISTS `platform_policy`;
CREATE TABLE IF NOT EXISTS `platform_policy` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `policy_name` VARCHAR(255) NULL,
  `policy_type` VARCHAR(255) NULL,
  `policy_content` VARCHAR(255) NULL,
  `applicable_scope` VARCHAR(255) NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `min_amount` DECIMAL(10,2) NULL,
  `max_amount` DECIMAL(10,2) NULL,
  `effective_date` DATE NULL,
  `expiry_date` DATE NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_policy';

DROP TABLE IF EXISTS `platform_rule`;
CREATE TABLE IF NOT EXISTS `platform_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rule_name` VARCHAR(255) NULL,
  `rule_code` VARCHAR(255) NULL,
  `rule_category` VARCHAR(255) NULL,
  `rule_content` VARCHAR(255) NULL,
  `rule_version` VARCHAR(255) NULL,
  `effective_date` DATE NULL,
  `expiry_date` DATE NULL,
  `interpretation` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_rule';

DROP TABLE IF EXISTS `platform_setting`;
CREATE TABLE IF NOT EXISTS `platform_setting` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `setting_key` VARCHAR(255) NULL,
  `setting_value` VARCHAR(255) NULL,
  `setting_type` VARCHAR(255) NULL,
  `setting_group` VARCHAR(255) NULL,
  `setting_name` VARCHAR(255) NULL,
  `setting_description` VARCHAR(255) NULL,
  `is_public` TINYINT(1) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_setting';

DROP TABLE IF EXISTS `pricing_rule`;
CREATE TABLE IF NOT EXISTS `pricing_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rule_name` VARCHAR(255) NULL,
  `rule_type` VARCHAR(255) NULL,
  `applicable_scope` VARCHAR(255) NULL,
  `pricing_method` VARCHAR(255) NULL,
  `base_price` DECIMAL(10,2) NULL,
  `min_price` DECIMAL(10,2) NULL,
  `max_price` DECIMAL(10,2) NULL,
  `price_unit` VARCHAR(255) NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `effective_date` DATE NULL,
  `expiry_date` DATE NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pricing_rule';

DROP TABLE IF EXISTS `promotion_rule`;
CREATE TABLE IF NOT EXISTS `promotion_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rule_name` VARCHAR(255) NULL,
  `promotion_type` VARCHAR(255) NULL,
  `discount_value` DECIMAL(10,2) NULL,
  `discount_type` VARCHAR(255) NULL,
  `min_purchase_amount` DECIMAL(10,2) NULL,
  `max_discount_amount` DECIMAL(10,2) NULL,
  `applicable_scope` VARCHAR(255) NULL,
  `usage_limit` INT NULL,
  `per_user_limit` INT NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='promotion_rule';

DROP TABLE IF EXISTS `transaction_rule`;
CREATE TABLE IF NOT EXISTS `transaction_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rule_name` VARCHAR(255) NULL,
  `rule_type` VARCHAR(255) NULL,
  `payment_methods` VARCHAR(255) NULL,
  `min_payment_amount` DECIMAL(10,2) NULL,
  `max_payment_amount` DECIMAL(10,2) NULL,
  `refund_deadline` INT NULL,
  `refund_fee_rate` DECIMAL(10,2) NULL,
  `settlement_cycle` INT NULL,
  `settlement_min_amount` DECIMAL(10,2) NULL,
  `escrow_period` INT NULL,
  `auto_confirm_days` INT NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='transaction_rule';

DROP TABLE IF EXISTS `platform_revenue`;
CREATE TABLE IF NOT EXISTS `platform_revenue` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `revenue_date` DATETIME NULL,
  `revenue_type` INT NULL,
  `merchant_id` BIGINT NULL,
  `order_id` BIGINT NULL,
  `order_type` INT NULL,
  `order_amount` DECIMAL(10,2) NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `commission_amount` DECIMAL(10,2) NULL,
  `refund_amount` DECIMAL(10,2) NULL,
  `actual_revenue` DECIMAL(10,2) NULL,
  `settlement_status` INT NULL,
  `settlement_time` DATETIME NULL,
  `settlement_cycle` INT NULL,
  `settlement_batch_no` VARCHAR(255) NULL,
  `payment_method` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_revenue';

DROP TABLE IF EXISTS `platform_satisfaction_survey`;
CREATE TABLE IF NOT EXISTS `platform_satisfaction_survey` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `survey_name` VARCHAR(255) NULL,
  `survey_code` VARCHAR(255) NULL,
  `survey_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `questions` VARCHAR(255) NULL,
  `trigger_type` VARCHAR(255) NULL,
  `trigger_conditions` VARCHAR(255) NULL,
  `target_audience` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `max_responses` INT NULL,
  `reward_points` INT NULL,
  `reward_coupon_id` INT NULL,
  `total_responses` INT NULL,
  `avg_score` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_satisfaction_survey';

DROP TABLE IF EXISTS `platform_survey_response`;
CREATE TABLE IF NOT EXISTS `platform_survey_response` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `survey_id` INT NULL,
  `user_id` INT NULL,
  `appointment_id` INT NULL,
  `product_order_id` INT NULL,
  `merchant_id` INT NULL,
  `answers` VARCHAR(255) NULL,
  `overall_score` DECIMAL(10,2) NULL,
  `satisfaction_level` VARCHAR(255) NULL,
  `suggestions` VARCHAR(255) NULL,
  `is_anonymous` TINYINT(1) NULL,
  `reward_points_awarded` TINYINT(1) NULL,
  `reward_coupon_awarded` TINYINT(1) NULL,
  `ip_address` VARCHAR(255) NULL,
  `device_info` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_survey_response';

DROP TABLE IF EXISTS `pms_appointment`;
CREATE TABLE IF NOT EXISTS `pms_appointment` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `user_id` INT NULL,
  `pet_id` INT NULL,
  `service_item_id` INT NULL,
  `technician_id` INT NULL,
  `appointment_no` VARCHAR(255) NULL,
  `appointment_date` DATE NULL,
  `appointment_time` TIME NULL,
  `duration` INT NULL,
  `escrow_status` VARCHAR(255) NULL,
  `channel` VARCHAR(255) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `deposit_amount` DECIMAL(10,2) NULL,
  `paid_amount` DECIMAL(10,2) NULL,
  `notes` VARCHAR(255) NULL,
  `user_requirements` VARCHAR(255) NULL,
  `internal_notes` VARCHAR(255) NULL,
  `reminder_time` DATETIME NULL,
  `completed_at` DATETIME NULL,
  `cancel_reason` VARCHAR(255) NULL,
  `cancelled_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_appointment';

DROP TABLE IF EXISTS `pms_appointment_exception`;
CREATE TABLE IF NOT EXISTS `pms_appointment_exception` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `appointment_id` INT NULL,
  `exception_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `handle_method` VARCHAR(255) NULL,
  `handle_result` VARCHAR(255) NULL,
  `compensation_amount` DECIMAL(10,2) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_appointment_exception';

DROP TABLE IF EXISTS `pms_appointment_queue`;
CREATE TABLE IF NOT EXISTS `pms_appointment_queue` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `appointment_id` INT NULL,
  `queue_number` VARCHAR(255) NULL,
  `expected_time` DATETIME NULL,
  `actual_start_time` DATETIME NULL,
  `actual_end_time` DATETIME NULL,
  `wait_duration` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_appointment_queue';

DROP TABLE IF EXISTS `pms_appointment_reminder`;
CREATE TABLE IF NOT EXISTS `pms_appointment_reminder` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `appointment_id` INT NULL,
  `reminder_type` VARCHAR(255) NULL,
  `reminder_time` DATETIME NULL,
  `reminder_content` VARCHAR(255) NULL,
  `recipient_phone` VARCHAR(255) NULL,
  `recipient_name` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_appointment_reminder';

DROP TABLE IF EXISTS `pms_improvement_suggestion`;
CREATE TABLE IF NOT EXISTS `pms_improvement_suggestion` (
  `id` INT NULL,
  `suggestion_type` VARCHAR(255) NULL,
  `target_id` INT NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `source_id` INT NULL,
  `handler_id` INT NULL,
  `handle_result` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_improvement_suggestion';

DROP TABLE IF EXISTS `pms_operation_project`;
CREATE TABLE IF NOT EXISTS `pms_operation_project` (
  `id` INT NULL,
  `project_name` VARCHAR(255) NULL,
  `project_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `budget` DECIMAL(10,2) NULL,
  `target_audience` VARCHAR(255) NULL,
  `expected_result` VARCHAR(255) NULL,
  `actual_result` VARCHAR(255) NULL,
  `manager_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_operation_project';

DROP TABLE IF EXISTS `pms_price_guide`;
CREATE TABLE IF NOT EXISTS `pms_price_guide` (
  `id` INT NULL,
  `service_item_id` INT NULL,
  `service_category_id` INT NULL,
  `merchant_id` INT NULL,
  `price_type` VARCHAR(255) NULL,
  `min_price` DECIMAL(10,2) NULL,
  `max_price` DECIMAL(10,2) NULL,
  `recommended_price` DECIMAL(10,2) NULL,
  `discount_rate` DECIMAL(10,2) NULL,
  `guide_price` DECIMAL(10,2) NULL,
  `description` VARCHAR(255) NULL,
  `sort` INT NULL,
  `market_level` INT NULL,
  `region` VARCHAR(255) NULL,
  `effective_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_price_guide';

DROP TABLE IF EXISTS `pms_project_metrics`;
CREATE TABLE IF NOT EXISTS `pms_project_metrics` (
  `id` INT NULL,
  `project_id` INT NULL,
  `metric_date` DATE NULL,
  `metric_name` VARCHAR(255) NULL,
  `metric_value` DECIMAL(10,2) NULL,
  `unit` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_project_metrics';

DROP TABLE IF EXISTS `pms_project_task`;
CREATE TABLE IF NOT EXISTS `pms_project_task` (
  `id` INT NULL,
  `project_id` INT NULL,
  `task_name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `assignee_id` INT NULL,
  `due_date` DATE NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_project_task';

DROP TABLE IF EXISTS `pms_resource_schedule`;
CREATE TABLE IF NOT EXISTS `pms_resource_schedule` (
  `id` INT NULL,
  `merchant_id` INT NULL,
  `resource_type` VARCHAR(255) NULL,
  `resource_id` INT NULL,
  `schedule_date` DATE NULL,
  `start_time` TIME NULL,
  `end_time` TIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_resource_schedule';

DROP TABLE IF EXISTS `pms_review_tag`;
CREATE TABLE IF NOT EXISTS `pms_review_tag` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `tag_name` VARCHAR(255) NULL,
  `tag_type` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `usage_count` INT NULL,
  `status` INT NULL,
  `is_system` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_review_tag';

DROP TABLE IF EXISTS `pms_service_audit`;
CREATE TABLE IF NOT EXISTS `pms_service_audit` (
  `id` INT NULL,
  `service_id` INT NULL,
  `merchant_id` INT NULL,
  `audit_type` VARCHAR(255) NULL,
  `reason` VARCHAR(255) NULL,
  `auditor_id` INT NULL,
  `audit_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_audit';

DROP TABLE IF EXISTS `pms_service_category`;
CREATE TABLE IF NOT EXISTS `pms_service_category` (
  `id` INT NULL,
  `parent_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `code` VARCHAR(255) NULL,
  `icon` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_category';

DROP TABLE IF EXISTS `pms_service_exception`;
CREATE TABLE IF NOT EXISTS `pms_service_exception` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `record_id` INT NULL,
  `appointment_id` INT NULL,
  `exception_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `severity_level` VARCHAR(255) NULL,
  `reporter_id` INT NULL,
  `report_time` DATETIME NULL,
  `handler_id` INT NULL,
  `handle_plan` VARCHAR(255) NULL,
  `handle_process` VARCHAR(255) NULL,
  `handle_result` VARCHAR(255) NULL,
  `compensation_amount` DECIMAL(10,2) NULL,
  `loss_amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_exception';

DROP TABLE IF EXISTS `pms_service_feedback`;
CREATE TABLE IF NOT EXISTS `pms_service_feedback` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `record_id` INT NULL,
  `user_id` INT NULL,
  `appointment_id` INT NULL,
  `feedback_type` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `photos` VARCHAR(50) NULL,
  `contact_info` VARCHAR(255) NULL,
  `response_status` VARCHAR(255) NULL,
  `response_content` VARCHAR(255) NULL,
  `responder_id` INT NULL,
  `response_time` DATETIME NULL,
  `satisfaction_score` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_feedback';

DROP TABLE IF EXISTS `pms_service_improvement`;
CREATE TABLE IF NOT EXISTS `pms_service_improvement` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `source_type` VARCHAR(255) NULL,
  `source_id` INT NULL,
  `problem_description` VARCHAR(255) NULL,
  `root_cause` VARCHAR(255) NULL,
  `improvement_plan` VARCHAR(255) NULL,
  `expected_effect` VARCHAR(255) NULL,
  `responsible_person` VARCHAR(255) NULL,
  `deadline` DATE NULL,
  `implementation_status` VARCHAR(255) NULL,
  `effect_evaluation` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_improvement';

DROP TABLE IF EXISTS `pms_service_item`;
CREATE TABLE IF NOT EXISTS `pms_service_item` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `category_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `code` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `type` VARCHAR(255) NULL,
  `duration` INT NULL,
  `price` DECIMAL(10,2) NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `unit` VARCHAR(255) NULL,
  `status` INT NULL,
  `service_process_id` INT NULL,
  `standard_id` INT NULL,
  `sort_order` INT NULL,
  `is_popular` INT NULL,
  `icon` VARCHAR(255) NULL,
  `images` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_item';

DROP TABLE IF EXISTS `pms_service_package`;
CREATE TABLE IF NOT EXISTS `pms_service_package` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `type` VARCHAR(255) NULL,
  `original_price` DECIMAL(10,2) NULL,
  `package_price` DECIMAL(10,2) NULL,
  `discount_rate` DECIMAL(10,2) NULL,
  `validity_period` INT NULL,
  `purchase_limit` INT NULL,
  `status` INT NULL,
  `sales_count` INT NULL,
  `icon` VARCHAR(255) NULL,
  `images` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_package';

DROP TABLE IF EXISTS `pms_service_package_item`;
CREATE TABLE IF NOT EXISTS `pms_service_package_item` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `package_id` INT NULL,
  `service_item_id` INT NULL,
  `quantity` INT NULL,
  `sequence` INT NULL,
  `is_required` INT NULL,
  `discount_rate` DECIMAL(10,2) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_package_item';

DROP TABLE IF EXISTS `pms_service_process`;
CREATE TABLE IF NOT EXISTS `pms_service_process` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `service_item_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `steps` VARCHAR(255) NULL,
  `estimated_duration` INT NULL,
  `status` INT NULL,
  `version` VARCHAR(255) NULL,
  `is_default` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_process';

DROP TABLE IF EXISTS `pms_service_quality_check`;
CREATE TABLE IF NOT EXISTS `pms_service_quality_check` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `record_id` INT NULL,
  `inspector_id` INT NULL,
  `check_date` DATE NULL,
  `check_type` VARCHAR(255) NULL,
  `total_score` DECIMAL(10,2) NULL,
  `pass_status` INT NULL,
  `issues_found` VARCHAR(255) NULL,
  `improvement_suggestions` VARCHAR(255) NULL,
  `follow_up_required` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_quality_check';

DROP TABLE IF EXISTS `pms_service_quality_monitor`;
CREATE TABLE IF NOT EXISTS `pms_service_quality_monitor` (
  `id` INT NULL,
  `merchant_id` INT NULL,
  `service_id` INT NULL,
  `monitor_date` DATE NULL,
  `avg_rating` DECIMAL(10,2) NULL,
  `total_orders` INT NULL,
  `completion_rate` DECIMAL(10,2) NULL,
  `complaint_count` INT NULL,
  `response_time_avg` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_quality_monitor';

DROP TABLE IF EXISTS `pms_service_record`;
CREATE TABLE IF NOT EXISTS `pms_service_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `appointment_id` INT NULL,
  `user_id` INT NULL,
  `pet_id` INT NULL,
  `technician_id` INT NULL,
  `service_item_id` INT NULL,
  `record_no` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `actual_duration` INT NULL,
  `status` VARCHAR(255) NULL,
  `service_result` VARCHAR(255) NULL,
  `before_photos` VARCHAR(50) NULL,
  `after_photos` VARCHAR(50) NULL,
  `quality_score` DECIMAL(10,2) NULL,
  `customer_satisfaction` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_record';

DROP TABLE IF EXISTS `pms_service_record_item`;
CREATE TABLE IF NOT EXISTS `pms_service_record_item` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `record_id` INT NULL,
  `service_item_id` INT NULL,
  `technician_id` INT NULL,
  `step_name` VARCHAR(255) NULL,
  `step_sequence` INT NULL,
  `operation_content` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `duration` INT NULL,
  `status` VARCHAR(255) NULL,
  `photos` VARCHAR(50) NULL,
  `notes` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_record_item';

DROP TABLE IF EXISTS `pms_service_review`;
CREATE TABLE IF NOT EXISTS `pms_service_review` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `user_id` INT NULL,
  `appointment_id` INT NULL,
  `record_id` INT NULL,
  `service_item_id` INT NULL,
  `technician_id` INT NULL,
  `overall_rating` INT NULL,
  `service_rating` INT NULL,
  `environment_rating` INT NULL,
  `attitude_rating` INT NULL,
  `skill_rating` INT NULL,
  `content` VARCHAR(255) NULL,
  `photos` VARCHAR(50) NULL,
  `videos` VARCHAR(50) NULL,
  `tags` VARCHAR(50) NULL,
  `is_anonymous` INT NULL,
  `merchant_response` VARCHAR(255) NULL,
  `response_time` DATETIME NULL,
  `is_visible` INT NULL,
  `help_count` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_review';

DROP TABLE IF EXISTS `pms_service_standard`;
CREATE TABLE IF NOT EXISTS `pms_service_standard` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `service_item_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `code` VARCHAR(255) NULL,
  `standard_type` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `check_items` VARCHAR(255) NULL,
  `version` VARCHAR(255) NULL,
  `status` INT NULL,
  `is_mandatory` INT NULL,
  `sort` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_standard';

DROP TABLE IF EXISTS `pms_service_training`;
CREATE TABLE IF NOT EXISTS `pms_service_training` (
  `id` INT NULL,
  `training_name` VARCHAR(255) NULL,
  `training_type` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `trainer` VARCHAR(255) NULL,
  `target_audience` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `materials` VARCHAR(255) NULL,
  `assessment_method` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_service_training';

DROP TABLE IF EXISTS `pms_technician`;
CREATE TABLE IF NOT EXISTS `pms_technician` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `user_id` INT NULL,
  `employee_no` VARCHAR(255) NULL,
  `name` VARCHAR(255) NULL,
  `technician_type` VARCHAR(255) NULL,
  `level` VARCHAR(255) NULL,
  `phone` VARCHAR(255) NULL,
  `email` VARCHAR(255) NULL,
  `avatar` VARCHAR(255) NULL,
  `bio` VARCHAR(255) NULL,
  `specialization` VARCHAR(50) NULL,
  `certificates` VARCHAR(50) NULL,
  `work_status` VARCHAR(255) NULL,
  `hire_date` DATE NULL,
  `resignation_date` DATE NULL,
  `commission_rate` DECIMAL(10,2) NULL,
  `base_salary` DECIMAL(10,2) NULL,
  `total_services` INT NULL,
  `total_revenue` DECIMAL(10,2) NULL,
  `avg_rating` DECIMAL(10,2) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_technician';

DROP TABLE IF EXISTS `pms_technician_assessment`;
CREATE TABLE IF NOT EXISTS `pms_technician_assessment` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `technician_id` INT NULL,
  `assessment_type` VARCHAR(255) NULL,
  `assessment_period` VARCHAR(255) NULL,
  `assessment_date` DATE NULL,
  `total_score` DECIMAL(10,2) NULL,
  `performance_level` VARCHAR(255) NULL,
  `bonus_amount` DECIMAL(10,2) NULL,
  `feedback` VARCHAR(255) NULL,
  `improvement_plan` VARCHAR(255) NULL,
  `assessor_id` INT NULL,
  `status` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_technician_assessment';

DROP TABLE IF EXISTS `pms_technician_commission`;
CREATE TABLE IF NOT EXISTS `pms_technician_commission` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `technician_id` INT NULL,
  `settlement_period` VARCHAR(255) NULL,
  `settlement_date` DATE NULL,
  `total_services` INT NULL,
  `total_revenue` DECIMAL(10,2) NULL,
  `base_commission` DECIMAL(10,2) NULL,
  `bonus_commission` DECIMAL(10,2) NULL,
  `deduction` DECIMAL(10,2) NULL,
  `actual_commission` DECIMAL(10,2) NULL,
  `payment_status` VARCHAR(255) NULL,
  `payment_date` DATE NULL,
  `notes` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_technician_commission';

DROP TABLE IF EXISTS `pms_technician_leave`;
CREATE TABLE IF NOT EXISTS `pms_technician_leave` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `technician_id` INT NULL,
  `leave_type` VARCHAR(255) NULL,
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `total_days` DECIMAL(10,2) NULL,
  `reason` VARCHAR(255) NULL,
  `approver_id` INT NULL,
  `approve_status` VARCHAR(255) NULL,
  `approve_time` DATETIME NULL,
  `remarks` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_technician_leave';

DROP TABLE IF EXISTS `pms_technician_schedule`;
CREATE TABLE IF NOT EXISTS `pms_technician_schedule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `technician_id` INT NULL,
  `work_date` DATE NULL,
  `shift_type` VARCHAR(255) NULL,
  `start_time` TIME NULL,
  `end_time` TIME NULL,
  `work_hours` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `actual_clock_in` DATETIME NULL,
  `actual_clock_out` DATETIME NULL,
  `notes` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_technician_schedule';

DROP TABLE IF EXISTS `pms_technician_skill`;
CREATE TABLE IF NOT EXISTS `pms_technician_skill` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `technician_id` INT NULL,
  `skill_category` VARCHAR(255) NULL,
  `skill_level` INT NULL,
  `certification` VARCHAR(255) NULL,
  `certified_date` DATE NULL,
  `expiry_date` DATE NULL,
  `status` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_technician_skill';

DROP TABLE IF EXISTS `pms_technician_training`;
CREATE TABLE IF NOT EXISTS `pms_technician_training` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `technician_id` INT NULL,
  `training_type` VARCHAR(255) NULL,
  `training_name` VARCHAR(255) NULL,
  `training_content` VARCHAR(255) NULL,
  `trainer` VARCHAR(255) NULL,
  `start_date` DATETIME NULL,
  `end_date` DATETIME NULL,
  `duration` INT NULL,
  `training_result` VARCHAR(255) NULL,
  `certificate_obtained` INT NULL,
  `training_cost` DECIMAL(10,2) NULL,
  `status` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_technician_training';

DROP TABLE IF EXISTS `pms_training_record`;
CREATE TABLE IF NOT EXISTS `pms_training_record` (
  `id` INT NULL,
  `training_id` INT NULL,
  `merchant_id` INT NULL,
  `participant_name` VARCHAR(255) NULL,
  `score` DECIMAL(10,2) NULL,
  `feedback` VARCHAR(255) NULL,
  `completed_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_training_record';

DROP TABLE IF EXISTS `pms_violation_record`;
CREATE TABLE IF NOT EXISTS `pms_violation_record` (
  `id` INT NULL,
  `merchant_id` INT NULL,
  `service_id` INT NULL,
  `violation_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `evidence` VARCHAR(255) NULL,
  `penalty_type` VARCHAR(255) NULL,
  `penalty_amount` DECIMAL(10,2) NULL,
  `reporter_id` INT NULL,
  `handler_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pms_violation_record';

DROP TABLE IF EXISTS `policy_consent`;
CREATE TABLE IF NOT EXISTS `policy_consent` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `policy_id` INT NULL,
  `agreed` TINYINT(1) NULL,
  `consent_time` DATETIME NULL,
  `ip_address` VARCHAR(255) NULL,
  `user_agent` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='policy_consent';

DROP TABLE IF EXISTS `inventory_replenishment`;
CREATE TABLE IF NOT EXISTS `inventory_replenishment` (
  `id` BIGINT NULL,
  `replenishment_no` VARCHAR(255) NULL,
  `product_id` BIGINT NULL,
  `product_name` VARCHAR(255) NULL,
  `product_sku` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `merchant_name` VARCHAR(255) NULL,
  `warehouse_id` BIGINT NULL,
  `warehouse_name` VARCHAR(255) NULL,
  `current_stock` INT NULL,
  `safety_stock` INT NULL,
  `reorder_point` INT NULL,
  `suggested_quantity` INT NULL,
  `predicted_demand` INT NULL,
  `prediction_period_days` INT NULL,
  `lead_time_days` INT NULL,
  `unit_cost` DECIMAL(10,2) NULL,
  `estimated_total_cost` DECIMAL(10,2) NULL,
  `urgency_level` VARCHAR(255) NULL,
  `replenishment_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `prediction_model_id` BIGINT NULL,
  `prediction_accuracy` DECIMAL(10,2) NULL,
  `historical_sales_data` VARCHAR(255) NULL,
  `seasonal_factor` DECIMAL(10,2) NULL,
  `trend_factor` DECIMAL(10,2) NULL,
  `approved_by` BIGINT NULL,
  `approved_name` VARCHAR(255) NULL,
  `approved_at` DATETIME NULL,
  `purchase_order_id` BIGINT NULL,
  `purchase_order_no` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='inventory_replenishment';

DROP TABLE IF EXISTS `pet_supply_demand`;
CREATE TABLE IF NOT EXISTS `pet_supply_demand` (
  `id` BIGINT NULL,
  `record_no` VARCHAR(255) NULL,
  `pet_type` VARCHAR(255) NULL,
  `pet_breed` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `merchant_name` VARCHAR(255) NULL,
  `region` VARCHAR(255) NULL,
  `record_date` DATETIME NULL,
  `prediction_period_start` DATETIME NULL,
  `prediction_period_end` DATETIME NULL,
  `supply_quantity` INT NULL,
  `predicted_supply` INT NULL,
  `demand_quantity` INT NULL,
  `predicted_demand` INT NULL,
  `supply_demand_ratio` DECIMAL(10,2) NULL,
  `gap_quantity` INT NULL,
  `gap_type` VARCHAR(255) NULL,
  `avg_price` DECIMAL(10,2) NULL,
  `predicted_price` DECIMAL(10,2) NULL,
  `price_trend` VARCHAR(255) NULL,
  `price_change_rate` DECIMAL(10,2) NULL,
  `market_status` VARCHAR(255) NULL,
  `recommendation` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `prediction_model_id` BIGINT NULL,
  `historical_data` VARCHAR(255) NULL,
  `seasonal_factor` DECIMAL(10,2) NULL,
  `festival_factor` DECIMAL(10,2) NULL,
  `trend_factor` DECIMAL(10,2) NULL,
  `external_factors` VARCHAR(255) NULL,
  `confidence_level` DECIMAL(10,2) NULL,
  `data_sources` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='pet_supply_demand';

DROP TABLE IF EXISTS `prediction_model`;
CREATE TABLE IF NOT EXISTS `prediction_model` (
  `id` BIGINT NULL,
  `model_code` VARCHAR(255) NULL,
  `model_name` VARCHAR(255) NULL,
  `model_type` VARCHAR(255) NULL,
  `algorithm_type` VARCHAR(255) NULL,
  `model_params` VARCHAR(255) NULL,
  `train_start_time` DATETIME NULL,
  `train_end_time` DATETIME NULL,
  `train_sample_count` INT NULL,
  `accuracy` DECIMAL(10,2) NULL,
  `mse` DECIMAL(10,2) NULL,
  `rmse` DECIMAL(10,2) NULL,
  `mae` DECIMAL(10,2) NULL,
  `model_status` VARCHAR(255) NULL,
  `prediction_period` VARCHAR(255) NULL,
  `prediction_steps` INT NULL,
  `merchant_id` BIGINT NULL,
  `creator_id` BIGINT NULL,
  `creator_name` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='prediction_model';

DROP TABLE IF EXISTS `prediction_result`;
CREATE TABLE IF NOT EXISTS `prediction_result` (
  `id` BIGINT NULL,
  `prediction_no` VARCHAR(255) NULL,
  `model_id` BIGINT NULL,
  `model_name` VARCHAR(255) NULL,
  `prediction_type` VARCHAR(255) NULL,
  `target_entity_type` VARCHAR(255) NULL,
  `target_entity_id` BIGINT NULL,
  `target_entity_name` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `prediction_time` DATETIME NULL,
  `prediction_period_start` DATETIME NULL,
  `prediction_period_end` DATETIME NULL,
  `predicted_value` DECIMAL(10,2) NULL,
  `confidence_lower` DECIMAL(10,2) NULL,
  `confidence_upper` DECIMAL(10,2) NULL,
  `confidence_level` DECIMAL(10,2) NULL,
  `actual_value` DECIMAL(10,2) NULL,
  `prediction_error` DECIMAL(10,2) NULL,
  `error_rate` DECIMAL(10,2) NULL,
  `prediction_status` VARCHAR(255) NULL,
  `feature_importance` VARCHAR(255) NULL,
  `prediction_factors` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='prediction_result';

DROP TABLE IF EXISTS `prescription`;
CREATE TABLE IF NOT EXISTS `prescription` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medical_record_id` INT NULL,
  `doctor_id` INT NULL,
  `prescription_date` DATE NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='prescription';

DROP TABLE IF EXISTS `prescription_item`;
CREATE TABLE IF NOT EXISTS `prescription_item` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `prescription_id` INT NULL,
  `medicine_id` INT NULL,
  `quantity` INT NULL,
  `dosage` VARCHAR(255) NULL,
  `usage_instructions` VARCHAR(255) NULL,
  `frequency` VARCHAR(255) NULL,
  `duration_days` INT NULL,
  `price` DECIMAL(10,2) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='prescription_item';

DROP TABLE IF EXISTS `platform_privacy_config`;
CREATE TABLE IF NOT EXISTS `platform_privacy_config` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `config_key` VARCHAR(255) NULL,
  `config_value` VARCHAR(255) NULL,
  `config_type` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `is_required` TINYINT(1) NULL,
  `is_enabled` TINYINT(1) NULL,
  `version` VARCHAR(255) NULL,
  `effective_date` DATE NULL,
  `expiry_date` DATE NULL,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_privacy_config';

DROP TABLE IF EXISTS `privacy_consent`;
CREATE TABLE IF NOT EXISTS `privacy_consent` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `consent_type` VARCHAR(255) NULL,
  `agreed` TINYINT(1) NULL,
  `consent_content` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `user_agent` VARCHAR(255) NULL,
  `consent_time` DATETIME NULL,
  `withdraw_time` DATETIME NULL,
  `withdraw_reason` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='privacy_consent';

DROP TABLE IF EXISTS `product_audit`;
CREATE TABLE IF NOT EXISTS `product_audit` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` BIGINT NULL,
  `product_name` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `audit_type` INT NULL,
  `audit_status` INT NULL,
  `audit_reason` VARCHAR(255) NULL,
  `auditor_id` BIGINT NULL,
  `auditor_name` VARCHAR(255) NULL,
  `audit_time` DATETIME NULL,
  `reject_reason` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_audit';

DROP TABLE IF EXISTS `product_price_monitor`;
CREATE TABLE IF NOT EXISTS `product_price_monitor` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `original_price` DECIMAL(10,2) NULL,
  `current_price` DECIMAL(10,2) NULL,
  `min_price` DECIMAL(10,2) NULL,
  `max_price` DECIMAL(10,2) NULL,
  `avg_price` DECIMAL(10,2) NULL,
  `fluctuation_rate` DECIMAL(10,2) NULL,
  `warning_threshold` DECIMAL(10,2) NULL,
  `is_warning` INT NULL,
  `warning_type` INT NULL,
  `warning_time` DATETIME NULL,
  `handle_status` INT NULL,
  `handle_remark` VARCHAR(255) NULL,
  `monitor_start` DATETIME NULL,
  `monitor_end` DATETIME NULL,
  `old_price` DOUBLE NULL,
  `new_price` DOUBLE NULL,
  `price_change` DOUBLE NULL,
  `change_rate` DOUBLE NULL,
  `change_reason` VARCHAR(255) NULL,
  `record_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_price_monitor';

DROP TABLE IF EXISTS `product_quality`;
CREATE TABLE IF NOT EXISTS `product_quality` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `quality_level` INT NULL,
  `inspection_report` VARCHAR(255) NULL,
  `inspection_agency` VARCHAR(255) NULL,
  `inspection_time` DATETIME NULL,
  `shelf_life` INT NULL,
  `production_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `quality_status` INT NULL,
  `reject_reason` VARCHAR(255) NULL,
  `spot_check_record` VARCHAR(255) NULL,
  `quality_type` INT NULL,
  `result` INT NULL,
  `remark` VARCHAR(255) NULL,
  `inspector_id` BIGINT NULL,
  `status` INT NULL,
  `passed` TINYINT(1) NULL,
  `score` DOUBLE NULL,
  `description` VARCHAR(255) NULL,
  `report_url` VARCHAR(255) NULL,
  `inspect_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_quality';

DROP TABLE IF EXISTS `product_recommendation`;
CREATE TABLE IF NOT EXISTS `product_recommendation` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `scenario` VARCHAR(255) NULL,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `trigger_condition` VARCHAR(255) NULL,
  `product_ids` VARCHAR(255) NULL,
  `discount_price` DECIMAL(10,2) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_recommendation';

DROP TABLE IF EXISTS `product_review`;
CREATE TABLE IF NOT EXISTS `product_review` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `product_id` INT NULL,
  `order_id` INT NULL,
  `order_item_id` INT NULL,
  `rating` INT NULL,
  `content` VARCHAR(255) NULL,
  `images` VARCHAR(255) NULL,
  `video_url` VARCHAR(255) NULL,
  `reply_content` VARCHAR(255) NULL,
  `reply_time` DATETIME NULL,
  `explanation_content` VARCHAR(255) NULL,
  `explanation_time` DATETIME NULL,
  `audit_time` DATETIME NULL,
  `audit_reject_reason` VARCHAR(255) NULL,
  `flag_reason` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_review';

DROP TABLE IF EXISTS `product_review_image_audit`;
CREATE TABLE IF NOT EXISTS `product_review_image_audit` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `review_id` INT NULL,
  `image_url` VARCHAR(255) NULL,
  `audit_result` VARCHAR(255) NULL,
  `reject_reason` VARCHAR(255) NULL,
  `auditor_id` INT NULL,
  `audited_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_review_image_audit';

DROP TABLE IF EXISTS `product_review_tag`;
CREATE TABLE IF NOT EXISTS `product_review_tag` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT NULL,
  `tag_name` VARCHAR(255) NULL,
  `tag_type` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_review_tag';

DROP TABLE IF EXISTS `product_sku`;
CREATE TABLE IF NOT EXISTS `product_sku` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT NULL,
  `merchant_id` INT NULL,
  `sku_code` VARCHAR(255) NULL,
  `specs` VARCHAR(255) NULL,
  `spec_text` VARCHAR(255) NULL,
  `price` DECIMAL(10,2) NULL,
  `original_price` DECIMAL(10,2) NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `stock` INT NULL,
  `image` VARCHAR(255) NULL,
  `barcode` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_sku';

DROP TABLE IF EXISTS `product_spec`;
CREATE TABLE IF NOT EXISTS `product_spec` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `code` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_spec';

DROP TABLE IF EXISTS `product_spec_category`;
CREATE TABLE IF NOT EXISTS `product_spec_category` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `category_id` INT NULL,
  `spec_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_spec_category';

DROP TABLE IF EXISTS `product_spec_template`;
CREATE TABLE IF NOT EXISTS `product_spec_template` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `category_ids` VARCHAR(255) NULL,
  `specs` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_spec_template';

DROP TABLE IF EXISTS `product_spec_value`;
CREATE TABLE IF NOT EXISTS `product_spec_value` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `spec_id` INT NULL,
  `value` VARCHAR(255) NULL,
  `code` VARCHAR(255) NULL,
  `image` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='product_spec_value';

DROP TABLE IF EXISTS `promotion_discount`;
CREATE TABLE IF NOT EXISTS `promotion_discount` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `activity_name` VARCHAR(255) NULL,
  `discount_type` INT NULL,
  `discount_rate` DECIMAL(10,2) NULL,
  `max_discount_amount` DECIMAL(10,2) NULL,
  `applicable_product_ids` VARCHAR(255) NULL,
  `applicable_category_ids` VARCHAR(255) NULL,
  `min_purchase_amount` DECIMAL(10,2) NULL,
  `total_limit` INT NULL,
  `used_count` INT NULL,
  `per_user_limit` INT NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `status` INT NULL,
  `description` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='promotion_discount';

DROP TABLE IF EXISTS `promotion_flash_sale`;
CREATE TABLE IF NOT EXISTS `promotion_flash_sale` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `activity_name` VARCHAR(255) NULL,
  `product_id` INT NULL,
  `service_id` INT NULL,
  `flash_price` DECIMAL(10,2) NULL,
  `original_price` DECIMAL(10,2) NULL,
  `total_quantity` INT NULL,
  `sold_quantity` INT NULL,
  `limit_per_user` INT NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `purchase_start_time` DATETIME NULL,
  `purchase_end_time` DATETIME NULL,
  `status` INT NULL,
  `anti_bot_enabled` TINYINT(1) NULL,
  `captcha_required` TINYINT(1) NULL,
  `description` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='promotion_flash_sale';

DROP TABLE IF EXISTS `promotion_full_reduction`;
CREATE TABLE IF NOT EXISTS `promotion_full_reduction` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `activity_name` VARCHAR(255) NULL,
  `activity_type` INT NULL,
  `threshold_amount` DECIMAL(10,2) NULL,
  `threshold_quantity` INT NULL,
  `reduction_amount` DECIMAL(10,2) NULL,
  `max_discount_amount` DECIMAL(10,2) NULL,
  `applicable_scope` INT NULL,
  `applicable_product_ids` VARCHAR(255) NULL,
  `applicable_category_ids` VARCHAR(255) NULL,
  `total_limit` INT NULL,
  `used_count` INT NULL,
  `per_user_limit` INT NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `status` INT NULL,
  `description` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='promotion_full_reduction';

DROP TABLE IF EXISTS `promotion_group_buying`;
CREATE TABLE IF NOT EXISTS `promotion_group_buying` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `activity_name` VARCHAR(255) NULL,
  `product_id` INT NULL,
  `service_id` INT NULL,
  `group_size` INT NULL,
  `group_price` DECIMAL(10,2) NULL,
  `original_price` DECIMAL(10,2) NULL,
  `max_groups` INT NULL,
  `created_groups` INT NULL,
  `max_join_per_user` INT NULL,
  `virtual_groups` INT NULL,
  `auto_join` TINYINT(1) NULL,
  `auto_refund` TINYINT(1) NULL,
  `refund_time` INT NULL,
  `share_title` VARCHAR(255) NULL,
  `share_description` VARCHAR(255) NULL,
  `share_image` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `status` INT NULL,
  `description` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='promotion_group_buying';

DROP TABLE IF EXISTS `promotion_group_member`;
CREATE TABLE IF NOT EXISTS `promotion_group_member` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `group_order_id` INT NULL,
  `group_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `is_leader` TINYINT(1) NULL,
  `joined_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='promotion_group_member';

DROP TABLE IF EXISTS `promotion_group_order`;
CREATE TABLE IF NOT EXISTS `promotion_group_order` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `group_buying_id` INT NULL,
  `group_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `product_id` INT NULL,
  `service_id` INT NULL,
  `quantity` INT NULL,
  `order_price` DECIMAL(10,2) NULL,
  `group_status` INT NULL,
  `order_status` INT NULL,
  `group_success_time` DATETIME NULL,
  `group_fail_time` DATETIME NULL,
  `refund_time` DATETIME NULL,
  `paid_at` DATETIME NULL,
  `ip_address` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='promotion_group_order';

DROP TABLE IF EXISTS `promotion_stack_rule`;
CREATE TABLE IF NOT EXISTS `promotion_stack_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `rule_name` VARCHAR(255) NULL,
  `priority` INT NULL,
  `applicable_promotions` VARCHAR(255) NULL,
  `stack_type` INT NULL,
  `stack_rules` VARCHAR(255) NULL,
  `max_stack_count` INT NULL,
  `calculation_order` VARCHAR(255) NULL,
  `status` INT NULL,
  `description` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='promotion_stack_rule';

DROP TABLE IF EXISTS `promotion_usage_log`;
CREATE TABLE IF NOT EXISTS `promotion_usage_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `promotion_type` INT NULL,
  `promotion_id` INT NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `order_id` INT NULL,
  `discount_amount` DECIMAL(10,2) NULL,
  `order_amount` DECIMAL(10,2) NULL,
  `ip_address` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='promotion_usage_log';

DROP TABLE IF EXISTS `purchase_order`;
CREATE TABLE IF NOT EXISTS `purchase_order` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_no` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `supplier_id` BIGINT NULL,
  `order_type` INT NULL,
  `product_id` BIGINT NULL,
  `product_name` VARCHAR(255) NULL,
  `quantity` INT NULL,
  `unit_price` DECIMAL(10,2) NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `discount_amount` DECIMAL(10,2) NULL,
  `actual_amount` DECIMAL(10,2) NULL,
  `expected_delivery_date` DATETIME NULL,
  `actual_delivery_date` DATETIME NULL,
  `delivery_address` VARCHAR(255) NULL,
  `receiver_name` VARCHAR(255) NULL,
  `receiver_phone` VARCHAR(255) NULL,
  `order_status` INT NULL,
  `payment_status` INT NULL,
  `payment_method` INT NULL,
  `payment_time` DATETIME NULL,
  `logistics_no` VARCHAR(255) NULL,
  `logistics_company` VARCHAR(255) NULL,
  `acceptance_status` INT NULL,
  `acceptance_by` VARCHAR(255) NULL,
  `acceptance_time` DATETIME NULL,
  `acceptance_remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='purchase_order';

DROP TABLE IF EXISTS `platform_qualification_audit`;
CREATE TABLE IF NOT EXISTS `platform_qualification_audit` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `audit_type` VARCHAR(255) NULL,
  `document_name` VARCHAR(255) NULL,
  `document_number` VARCHAR(255) NULL,
  `document_images` VARCHAR(255) NULL,
  `issue_authority` VARCHAR(255) NULL,
  `issue_date` DATE NULL,
  `valid_from` DATE NULL,
  `valid_to` DATE NULL,
  `audit_status` VARCHAR(255) NULL,
  `audit_time` DATETIME NULL,
  `auditor_id` INT NULL,
  `audit_remark` VARCHAR(255) NULL,
  `reject_reason` VARCHAR(255) NULL,
  `reminder_sent` TINYINT(1) NULL,
  `last_reminder_date` DATE NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_qualification_audit';

DROP TABLE IF EXISTS `qualification_template`;
CREATE TABLE IF NOT EXISTS `qualification_template` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_type` VARCHAR(255) NULL,
  `business_type` VARCHAR(255) NULL,
  `qualification_type` VARCHAR(255) NULL,
  `qualification_name` VARCHAR(255) NULL,
  `material_requirements` VARCHAR(255) NULL,
  `review_standard` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='qualification_template';

DROP TABLE IF EXISTS `queue`;
CREATE TABLE IF NOT EXISTS `queue` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `appointment_id` INT NULL,
  `queue_number` INT NULL,
  `check_in_at` DATETIME NULL,
  `called_at` DATETIME NULL,
  `served_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='queue';

DROP TABLE IF EXISTS `recommendation_algorithm`;
CREATE TABLE IF NOT EXISTS `recommendation_algorithm` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `algorithm_name` VARCHAR(255) NULL,
  `algorithm_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `weight` DECIMAL(10,2) NULL,
  `min_score_threshold` DECIMAL(10,2) NULL,
  `max_recommendations` INT NULL,
  `config_params` VARCHAR(255) NULL,
  `priority` INT NULL,
  `version` VARCHAR(255) NULL,
  `created_by` BIGINT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='recommendation_algorithm';

DROP TABLE IF EXISTS `recommendation_log`;
CREATE TABLE IF NOT EXISTS `recommendation_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL,
  `pet_id` BIGINT NULL,
  `algorithm_type` VARCHAR(255) NULL,
  `product_id` BIGINT NULL,
  `product_name` VARCHAR(255) NULL,
  `product_category` VARCHAR(255) NULL,
  `recommendation_score` DECIMAL(10,2) NULL,
  `recommendation_reason` VARCHAR(255) NULL,
  `position` INT NULL,
  `click_time` DATETIME NULL,
  `purchase_time` DATETIME NULL,
  `order_id` BIGINT NULL,
  `session_id` VARCHAR(255) NULL,
  `device_type` VARCHAR(255) NULL,
  `page_url` VARCHAR(255) NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='recommendation_log';

DROP TABLE IF EXISTS `referral`;
CREATE TABLE IF NOT EXISTS `referral` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medical_record_id` INT NULL,
  `from_department_id` INT NULL,
  `to_department_id` INT NULL,
  `reason` VARCHAR(255) NULL,
  `referral_date` DATE NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='referral';

DROP TABLE IF EXISTS `refund_management`;
CREATE TABLE IF NOT EXISTS `refund_management` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `refund_no` VARCHAR(255) NULL,
  `order_id` BIGINT NULL,
  `order_type` INT NULL,
  `merchant_id` BIGINT NULL,
  `user_id` BIGINT NULL,
  `refund_type` INT NULL,
  `refund_reason` INT NULL,
  `refund_description` VARCHAR(255) NULL,
  `refund_evidence` VARCHAR(255) NULL,
  `order_amount` DECIMAL(10,2) NULL,
  `apply_refund_amount` DECIMAL(10,2) NULL,
  `shipping_amount` DECIMAL(10,2) NULL,
  `actual_refund_amount` DECIMAL(10,2) NULL,
  `refund_status` INT NULL,
  `apply_time` DATETIME NULL,
  `merchant_audit_time` DATETIME NULL,
  `merchant_audit_opinion` INT NULL,
  `merchant_audit_remark` VARCHAR(255) NULL,
  `platform_intervention` INT NULL,
  `platform_opinion` VARCHAR(255) NULL,
  `platform_handle_time` DATETIME NULL,
  `return_logistics_no` VARCHAR(255) NULL,
  `return_logistics_company` VARCHAR(255) NULL,
  `return_time` DATETIME NULL,
  `receive_confirm_time` DATETIME NULL,
  `refund_time` DATETIME NULL,
  `refund_method` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='refund_management';

DROP TABLE IF EXISTS `region_compliance`;
CREATE TABLE IF NOT EXISTS `region_compliance` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `region_code` VARCHAR(255) NULL,
  `compliance_type` VARCHAR(255) NULL,
  `compliance_name` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `requirements` VARCHAR(255) NULL,
  `mandatory` TINYINT(1) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='region_compliance';

DROP TABLE IF EXISTS `region_config`;
CREATE TABLE IF NOT EXISTS `region_config` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `region_code` VARCHAR(255) NULL,
  `region_name` VARCHAR(255) NULL,
  `default_language` VARCHAR(255) NULL,
  `default_currency` VARCHAR(255) NULL,
  `timezone` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `tax_rate` DECIMAL(10,2) NULL,
  `tax_included` TINYINT(1) NULL,
  `supported_languages` VARCHAR(255) NULL,
  `supported_currencies` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='region_config';

DROP TABLE IF EXISTS `region_data_protection`;
CREATE TABLE IF NOT EXISTS `region_data_protection` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `region_code` VARCHAR(255) NULL,
  `protection_type` VARCHAR(255) NULL,
  `protection_name` VARCHAR(255) NULL,
  `protection_code` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `mandatory` TINYINT(1) NULL,
  `requirements` VARCHAR(255) NULL,
  `data_localization_required` VARCHAR(255) NULL,
  `approved_data_centers` VARCHAR(255) NULL,
  `cross_border_transfer_rules` VARCHAR(255) NULL,
  `effective_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `authority` VARCHAR(255) NULL,
  `reference_url` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='region_data_protection';

DROP TABLE IF EXISTS `region_payment_config`;
CREATE TABLE IF NOT EXISTS `region_payment_config` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `region_code` VARCHAR(255) NULL,
  `payment_method` VARCHAR(255) NULL,
  `payment_name` VARCHAR(255) NULL,
  `payment_type` VARCHAR(255) NULL,
  `is_active` TINYINT(1) NULL,
  `is_default` TINYINT(1) NULL,
  `processing_fee_rate` DECIMAL(10,2) NULL,
  `supported_currencies` VARCHAR(255) NULL,
  `sort_order` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='region_payment_config';

DROP TABLE IF EXISTS `reminder`;
CREATE TABLE IF NOT EXISTS `reminder` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `pet_id` INT NULL,
  `reminder_type` VARCHAR(255) NULL,
  `reminder_date` DATE NULL,
  `message` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='reminder';

DROP TABLE IF EXISTS `risk_attack_record`;
CREATE TABLE IF NOT EXISTS `risk_attack_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `attack_type` VARCHAR(255) NULL,
  `source_ip` VARCHAR(255) NULL,
  `target_url` VARCHAR(255) NULL,
  `attack_payload` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `block_reason` VARCHAR(255) NULL,
  `attack_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_attack_record';

DROP TABLE IF EXISTS `risk_data_access_log`;
CREATE TABLE IF NOT EXISTS `risk_data_access_log` (
  `id` BIGINT NULL,
  `user_id` BIGINT NULL,
  `user_name` VARCHAR(255) NULL,
  `data_type` VARCHAR(255) NULL,
  `data_id` BIGINT NULL,
  `access_type` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `access_detail` VARCHAR(255) NULL,
  `is_compliant` TINYINT(1) NULL,
  `non_compliant_reason` VARCHAR(255) NULL,
  `risk_level` VARCHAR(255) NULL,
  `create_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_data_access_log';

DROP TABLE IF EXISTS `risk_data_anomaly`;
CREATE TABLE IF NOT EXISTS `risk_data_anomaly` (
  `id` BIGINT NULL,
  `anomaly_type` VARCHAR(255) NULL,
  `data_type` VARCHAR(255) NULL,
  `data_id` BIGINT NULL,
  `user_id` BIGINT NULL,
  `user_name` VARCHAR(255) NULL,
  `anomaly_description` VARCHAR(255) NULL,
  `anomaly_detail` VARCHAR(255) NULL,
  `risk_level` VARCHAR(255) NULL,
  `handle_status` VARCHAR(255) NULL,
  `handler_id` BIGINT NULL,
  `handle_time` DATETIME NULL,
  `handle_description` VARCHAR(255) NULL,
  `create_time` DATETIME NULL,
  `update_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_data_anomaly';

DROP TABLE IF EXISTS `risk_login_log`;
CREATE TABLE IF NOT EXISTS `risk_login_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL,
  `username` VARCHAR(255) NULL,
  `login_ip` VARCHAR(255) NULL,
  `login_location` VARCHAR(255) NULL,
  `login_device` VARCHAR(255) NULL,
  `login_status` VARCHAR(255) NULL,
  `fail_reason` VARCHAR(255) NULL,
  `login_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_login_log';

DROP TABLE IF EXISTS `risk_merchant_qualification`;
CREATE TABLE IF NOT EXISTS `risk_merchant_qualification` (
  `id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `merchant_name` VARCHAR(255) NULL,
  `qualification_type` VARCHAR(255) NULL,
  `qualification_name` VARCHAR(255) NULL,
  `qualification_no` VARCHAR(255) NULL,
  `qualification_images` VARCHAR(255) NULL,
  `issue_authority` VARCHAR(255) NULL,
  `issue_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `audit_status` VARCHAR(255) NULL,
  `auditor_id` BIGINT NULL,
  `audit_time` DATETIME NULL,
  `audit_opinion` VARCHAR(255) NULL,
  `is_expiry_reminder` TINYINT(1) NULL,
  `reminder_days` INT NULL,
  `is_fake` TINYINT(1) NULL,
  `creator_id` BIGINT NULL,
  `create_time` DATETIME NULL,
  `updater_id` BIGINT NULL,
  `update_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_merchant_qualification';

DROP TABLE IF EXISTS `risk_audit_log`;
CREATE TABLE IF NOT EXISTS `risk_audit_log` (
  `id` INT NULL,
  `content_type` VARCHAR(255) NULL,
  `content_id` INT NULL,
  `action` VARCHAR(255) NULL,
  `operator_id` INT NULL,
  `operator_type` VARCHAR(255) NULL,
  `reason` VARCHAR(255) NULL,
  `details` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_audit_log';

DROP TABLE IF EXISTS `risk_brush_order_detection`;
CREATE TABLE IF NOT EXISTS `risk_brush_order_detection` (
  `id` BIGINT NULL,
  `order_id` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `device_id` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `detection_type` VARCHAR(255) NULL,
  `confidence_score` DECIMAL(10,2) NULL,
  `related_orders` VARCHAR(255) NULL,
  `pattern_description` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_brush_order_detection';

DROP TABLE IF EXISTS `risk_brush_user`;
CREATE TABLE IF NOT EXISTS `risk_brush_user` (
  `id` BIGINT NULL,
  `user_id` INT NULL,
  `ip_address` VARCHAR(255) NULL,
  `device_id` VARCHAR(255) NULL,
  `risk_score` DECIMAL(10,2) NULL,
  `risk_level` VARCHAR(255) NULL,
  `detection_count` INT NULL,
  `related_user_ids` VARCHAR(255) NULL,
  `related_order_ids` VARCHAR(255) NULL,
  `pattern_type` VARCHAR(255) NULL,
  `pattern_description` VARCHAR(255) NULL,
  `blacklisted` TINYINT(1) NULL,
  `blacklisted_at` DATETIME NULL,
  `blacklist_reason` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `handle_opinion` VARCHAR(255) NULL,
  `handled_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_brush_user';

DROP TABLE IF EXISTS `risk_content`;
CREATE TABLE IF NOT EXISTS `risk_content` (
  `id` BIGINT NULL,
  `content_id` BIGINT NULL,
  `content_type` VARCHAR(255) NULL,
  `content_text` VARCHAR(255) NULL,
  `content_url` VARCHAR(255) NULL,
  `audit_status` VARCHAR(255) NULL,
  `machine_audit_result` VARCHAR(255) NULL,
  `manual_audit_result` VARCHAR(255) NULL,
  `reject_reason` VARCHAR(255) NULL,
  `hit_sensitive_words` VARCHAR(255) NULL,
  `risk_level` VARCHAR(255) NULL,
  `risk_score` INT NULL,
  `auditor_id` BIGINT NULL,
  `audit_time` DATETIME NULL,
  `create_time` DATETIME NULL,
  `update_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_content';

DROP TABLE IF EXISTS `risk_content_audit`;
CREATE TABLE IF NOT EXISTS `risk_content_audit` (
  `id` INT NULL,
  `content_type` VARCHAR(255) NULL,
  `content_id` INT NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `content_text` VARCHAR(255) NULL,
  `content_images` VARCHAR(255) NULL,
  `audit_status` VARCHAR(255) NULL,
  `reject_reason` VARCHAR(255) NULL,
  `sensitive_words` VARCHAR(255) NULL,
  `auditor_id` INT NULL,
  `audited_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_content_audit';

DROP TABLE IF EXISTS `risk_content_report`;
CREATE TABLE IF NOT EXISTS `risk_content_report` (
  `id` INT NULL,
  `content_type` VARCHAR(255) NULL,
  `content_id` INT NULL,
  `reporter_id` INT NULL,
  `report_reason` VARCHAR(255) NULL,
  `report_type` VARCHAR(255) NULL,
  `evidence` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `handle_result` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_content_report';

DROP TABLE IF EXISTS `risk_data_compliance_check`;
CREATE TABLE IF NOT EXISTS `risk_data_compliance_check` (
  `id` INT NULL,
  `check_type` VARCHAR(255) NULL,
  `entity_type` VARCHAR(255) NULL,
  `entity_id` INT NULL,
  `check_items` VARCHAR(255) NULL,
  `check_result` VARCHAR(255) NULL,
  `violations` VARCHAR(255) NULL,
  `risk_level` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `rectification_deadline` DATE NULL,
  `rectified` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_data_compliance_check';

DROP TABLE IF EXISTS `risk_data_export_audit`;
CREATE TABLE IF NOT EXISTS `risk_data_export_audit` (
  `id` INT NULL,
  `user_id` INT NULL,
  `export_type` VARCHAR(255) NULL,
  `data_scope` VARCHAR(255) NULL,
  `record_count` INT NULL,
  `file_size` BIGINT NULL,
  `export_reason` VARCHAR(255) NULL,
  `approval_status` VARCHAR(255) NULL,
  `approver_id` INT NULL,
  `downloaded` TINYINT(1) NULL,
  `downloaded_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_data_export_audit';

DROP TABLE IF EXISTS `risk_fake_qualification`;
CREATE TABLE IF NOT EXISTS `risk_fake_qualification` (
  `id` INT NULL,
  `qualification_id` INT NULL,
  `entity_type` VARCHAR(255) NULL,
  `entity_id` INT NULL,
  `fake_type` VARCHAR(255) NULL,
  `detection_method` VARCHAR(255) NULL,
  `confidence_score` DECIMAL(10,2) NULL,
  `evidence` VARCHAR(255) NULL,
  `penalty_type` VARCHAR(255) NULL,
  `penalty_amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_fake_qualification';

DROP TABLE IF EXISTS `risk_image_audit`;
CREATE TABLE IF NOT EXISTS `risk_image_audit` (
  `id` BIGINT NULL,
  `image_url` VARCHAR(255) NULL,
  `image_type` VARCHAR(255) NULL,
  `entity_id` INT NULL,
  `upload_user_id` INT NULL,
  `audit_source` VARCHAR(255) NULL,
  `ai_service` VARCHAR(255) NULL,
  `audit_result` VARCHAR(255) NULL,
  `violation_types` VARCHAR(255) NULL,
  `ai_confidence_score` DECIMAL(10,2) NULL,
  `ai_labels` VARCHAR(255) NULL,
  `manual_reviewer_id` INT NULL,
  `manual_review_opinion` VARCHAR(255) NULL,
  `manual_review_at` DATETIME NULL,
  `blacklisted` TINYINT(1) NULL,
  `blacklist_reason` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_image_audit';

DROP TABLE IF EXISTS `risk_image_blacklist`;
CREATE TABLE IF NOT EXISTS `risk_image_blacklist` (
  `id` BIGINT NULL,
  `image_hash` VARCHAR(255) NULL,
  `image_url` VARCHAR(255) NULL,
  `blacklist_type` VARCHAR(255) NULL,
  `reason` VARCHAR(255) NULL,
  `entity_type` VARCHAR(255) NULL,
  `entity_id` INT NULL,
  `operator_id` INT NULL,
  `expires_at` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_image_blacklist';

DROP TABLE IF EXISTS `risk_login_record`;
CREATE TABLE IF NOT EXISTS `risk_login_record` (
  `id` INT NULL,
  `user_id` INT NULL,
  `entity_type` VARCHAR(255) NULL,
  `login_type` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `location` VARCHAR(255) NULL,
  `device_info` VARCHAR(255) NULL,
  `browser` VARCHAR(255) NULL,
  `login_status` VARCHAR(255) NULL,
  `failure_reason` VARCHAR(255) NULL,
  `is_risky` TINYINT(1) NULL,
  `risk_score` DECIMAL(10,2) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_login_record';

DROP TABLE IF EXISTS `risk_malicious_order`;
CREATE TABLE IF NOT EXISTS `risk_malicious_order` (
  `id` INT NULL,
  `order_id` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `behavior_type` VARCHAR(255) NULL,
  `frequency` INT NULL,
  `blacklisted` TINYINT(1) NULL,
  `reason` VARCHAR(255) NULL,
  `evidence` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_malicious_order';

DROP TABLE IF EXISTS `risk_model`;
CREATE TABLE IF NOT EXISTS `risk_model` (
  `id` BIGINT NULL,
  `model_name` VARCHAR(255) NULL,
  `model_type` VARCHAR(255) NULL,
  `model_version` VARCHAR(255) NULL,
  `algorithm` VARCHAR(255) NULL,
  `parameters` VARCHAR(255) NULL,
  `model_path` VARCHAR(255) NULL,
  `accuracy` DOUBLE NULL,
  `recall` DOUBLE NULL,
  `f1_score` DOUBLE NULL,
  `model_status` VARCHAR(255) NULL,
  `training_start_time` DATETIME NULL,
  `training_end_time` DATETIME NULL,
  `deploy_time` DATETIME NULL,
  `creator_id` BIGINT NULL,
  `updater_id` BIGINT NULL,
  `create_time` DATETIME NULL,
  `update_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_model';

DROP TABLE IF EXISTS `risk_price_baseline`;
CREATE TABLE IF NOT EXISTS `risk_price_baseline` (
  `id` BIGINT NULL,
  `product_type` VARCHAR(255) NULL,
  `category_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `baseline_type` VARCHAR(255) NULL,
  `baseline_price` DECIMAL(10,2) NULL,
  `min_price` DECIMAL(10,2) NULL,
  `max_price` DECIMAL(10,2) NULL,
  `sample_size` INT NULL,
  `data_source` VARCHAR(255) NULL,
  `update_frequency` VARCHAR(255) NULL,
  `last_updated_at` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_price_baseline';

DROP TABLE IF EXISTS `risk_price_monitor`;
CREATE TABLE IF NOT EXISTS `risk_price_monitor` (
  `id` BIGINT NULL,
  `product_id` INT NULL,
  `merchant_id` INT NULL,
  `product_name` VARCHAR(255) NULL,
  `current_price` DECIMAL(10,2) NULL,
  `baseline_price` DECIMAL(10,2) NULL,
  `price_deviation` DECIMAL(10,2) NULL,
  `abnormal_type` VARCHAR(255) NULL,
  `abnormal_level` VARCHAR(255) NULL,
  `trigger_rule` VARCHAR(255) NULL,
  `auto_blocked` TINYINT(1) NULL,
  `block_reason` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `handle_opinion` VARCHAR(255) NULL,
  `handle_result` VARCHAR(255) NULL,
  `handled_at` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_price_monitor';

DROP TABLE IF EXISTS `risk_qualification_audit`;
CREATE TABLE IF NOT EXISTS `risk_qualification_audit` (
  `id` INT NULL,
  `qualification_id` INT NULL,
  `audit_type` VARCHAR(255) NULL,
  `audit_status` VARCHAR(255) NULL,
  `audit_opinion` VARCHAR(255) NULL,
  `auditor_id` INT NULL,
  `audited_at` DATETIME NULL,
  `rejection_reason` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_qualification_audit';

DROP TABLE IF EXISTS `risk_qualification_expiry`;
CREATE TABLE IF NOT EXISTS `risk_qualification_expiry` (
  `id` INT NULL,
  `qualification_id` INT NULL,
  `entity_type` VARCHAR(255) NULL,
  `entity_id` INT NULL,
  `expiry_date` DATE NULL,
  `reminder_days` INT NULL,
  `reminder_sent` TINYINT(1) NULL,
  `reminder_sent_at` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_qualification_expiry';

DROP TABLE IF EXISTS `risk_qualification_record`;
CREATE TABLE IF NOT EXISTS `risk_qualification_record` (
  `id` INT NULL,
  `entity_type` VARCHAR(255) NULL,
  `entity_id` INT NULL,
  `qualification_type` VARCHAR(255) NULL,
  `qualification_name` VARCHAR(255) NULL,
  `qualification_number` VARCHAR(255) NULL,
  `issuer` VARCHAR(255) NULL,
  `issue_date` DATE NULL,
  `expiry_date` DATE NULL,
  `images` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `verified` TINYINT(1) NULL,
  `verified_at` DATETIME NULL,
  `verified_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_qualification_record';

DROP TABLE IF EXISTS `risk_rule`;
CREATE TABLE IF NOT EXISTS `risk_rule` (
  `id` INT NULL,
  `rule_code` VARCHAR(255) NULL,
  `rule_name` VARCHAR(255) NULL,
  `rule_type` VARCHAR(255) NULL,
  `expression` VARCHAR(255) NULL,
  `action` VARCHAR(255) NULL,
  `priority` INT NULL,
  `threshold` DECIMAL(10,2) NULL,
  `enabled` TINYINT(1) NULL,
  `description` VARCHAR(255) NULL,
  `version` VARCHAR(255) NULL,
  `created_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_rule';

DROP TABLE IF EXISTS `risk_security_event`;
CREATE TABLE IF NOT EXISTS `risk_security_event` (
  `id` INT NULL,
  `event_type` VARCHAR(255) NULL,
  `event_level` VARCHAR(255) NULL,
  `source_ip` VARCHAR(255) NULL,
  `target_url` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `session_id` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `evidence` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_security_event';

DROP TABLE IF EXISTS `risk_sensitive_word`;
CREATE TABLE IF NOT EXISTS `risk_sensitive_word` (
  `id` BIGINT NULL,
  `word` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `level` VARCHAR(255) NULL,
  `severity` INT NULL,
  `hit_count` INT NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_sensitive_word';

DROP TABLE IF EXISTS `risk_transaction`;
CREATE TABLE IF NOT EXISTS `risk_transaction` (
  `id` BIGINT NULL,
  `transaction_id` VARCHAR(255) NULL,
  `order_id` BIGINT NULL,
  `order_no` VARCHAR(255) NULL,
  `user_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `risk_type` VARCHAR(255) NULL,
  `risk_level` VARCHAR(255) NULL,
  `risk_score` DECIMAL(10,2) NULL,
  `transaction_amount` DECIMAL(10,2) NULL,
  `description` VARCHAR(255) NULL,
  `evidence` VARCHAR(255) NULL,
  `handle_status` VARCHAR(255) NULL,
  `handle_type` VARCHAR(255) NULL,
  `handler_id` BIGINT NULL,
  `handle_result` VARCHAR(255) NULL,
  `handle_remark` VARCHAR(255) NULL,
  `handle_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_transaction';

DROP TABLE IF EXISTS `risk_transaction_record`;
CREATE TABLE IF NOT EXISTS `risk_transaction_record` (
  `id` INT NULL,
  `transaction_id` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `risk_type` VARCHAR(255) NULL,
  `risk_level` VARCHAR(255) NULL,
  `risk_score` DECIMAL(10,2) NULL,
  `description` VARCHAR(255) NULL,
  `evidence` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `handle_result` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_transaction_record';

DROP TABLE IF EXISTS `risk_transaction_warning`;
CREATE TABLE IF NOT EXISTS `risk_transaction_warning` (
  `id` INT NULL,
  `transaction_id` VARCHAR(255) NULL,
  `warning_type` VARCHAR(255) NULL,
  `warning_level` VARCHAR(255) NULL,
  `trigger_rule` VARCHAR(255) NULL,
  `trigger_value` DECIMAL(10,2) NULL,
  `threshold` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `notified` TINYINT(1) NULL,
  `notified_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_transaction_warning';

DROP TABLE IF EXISTS `risk_vulnerability_record`;
CREATE TABLE IF NOT EXISTS `risk_vulnerability_record` (
  `id` INT NULL,
  `vulnerability_type` VARCHAR(255) NULL,
  `severity` VARCHAR(255) NULL,
  `affected_system` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `cve_number` VARCHAR(255) NULL,
  `patch_available` TINYINT(1) NULL,
  `patch_applied` TINYINT(1) NULL,
  `discovered_at` DATETIME NULL,
  `patched_at` DATETIME NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_vulnerability_record';

DROP TABLE IF EXISTS `risk_warning`;
CREATE TABLE IF NOT EXISTS `risk_warning` (
  `id` INT NULL,
  `warning_type` VARCHAR(255) NULL,
  `warning_level` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `trigger_rule` VARCHAR(255) NULL,
  `trigger_value` DECIMAL(10,2) NULL,
  `related_data` VARCHAR(255) NULL,
  `entity_type` VARCHAR(255) NULL,
  `entity_id` INT NULL,
  `status` VARCHAR(255) NULL,
  `handler_id` INT NULL,
  `handle_result` VARCHAR(255) NULL,
  `notify_method` VARCHAR(255) NULL,
  `notify_status` VARCHAR(255) NULL,
  `notified_at` DATETIME NULL,
  `handled_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_warning';

DROP TABLE IF EXISTS `risk_warning_config`;
CREATE TABLE IF NOT EXISTS `risk_warning_config` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `warning_type` VARCHAR(255) NULL,
  `warning_level` VARCHAR(255) NULL,
  `threshold` DECIMAL(10,2) NULL,
  `notify_method` VARCHAR(255) NULL,
  `notify_target` VARCHAR(255) NULL,
  `enabled` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_warning_config';

DROP TABLE IF EXISTS `risk_warning_record`;
CREATE TABLE IF NOT EXISTS `risk_warning_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `config_id` BIGINT NULL,
  `warning_type` VARCHAR(255) NULL,
  `warning_level` VARCHAR(255) NULL,
  `warning_content` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `handle_result` VARCHAR(255) NULL,
  `warning_time` DATETIME NULL,
  `handle_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_warning_record';

DROP TABLE IF EXISTS `risk_rule_config`;
CREATE TABLE IF NOT EXISTS `risk_rule_config` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rule_code` VARCHAR(255) NULL,
  `rule_name` VARCHAR(255) NULL,
  `rule_type` VARCHAR(255) NULL,
  `rule_description` VARCHAR(255) NULL,
  `rule_expression` VARCHAR(255) NULL,
  `priority` INT NULL,
  `threshold_value` DECIMAL(10,2) NULL,
  `action_type` VARCHAR(255) NULL,
  `enabled` TINYINT(1) NULL,
  `version` INT NULL,
  `effective_at` DATETIME NULL,
  `expires_at` DATETIME NULL,
  `created_by` INT NULL,
  `updated_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_rule_config';

DROP TABLE IF EXISTS `risk_rule_hit_log`;
CREATE TABLE IF NOT EXISTS `risk_rule_hit_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `rule_id` INT NULL,
  `rule_code` VARCHAR(255) NULL,
  `rule_name` VARCHAR(255) NULL,
  `entity_type` VARCHAR(255) NULL,
  `entity_id` INT NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `hit_value` DECIMAL(10,2) NULL,
  `threshold_value` DECIMAL(10,2) NULL,
  `action_taken` VARCHAR(255) NULL,
  `hit_context` VARCHAR(255) NULL,
  `hit_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='risk_rule_hit_log';

DROP TABLE IF EXISTS `schedule`;
CREATE TABLE IF NOT EXISTS `schedule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` INT NULL,
  `service_id` INT NULL,
  `schedule_date` DATE NULL,
  `total_slots` INT NULL,
  `available_slots` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='schedule';

DROP TABLE IF EXISTS `service_department`;
CREATE TABLE IF NOT EXISTS `service_department` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `service_id` INT NULL,
  `department_id` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='service_department';

DROP TABLE IF EXISTS `platform_service_dispute`;
CREATE TABLE IF NOT EXISTS `platform_service_dispute` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `dispute_no` VARCHAR(255) NULL,
  `appointment_id` BIGINT NULL,
  `product_order_id` BIGINT NULL,
  `user_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `dispute_type` VARCHAR(255) NULL,
  `dispute_level` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `evidence_images` VARCHAR(255) NULL,
  `evidence_files` VARCHAR(255) NULL,
  `claim_amount` DECIMAL(10,2) NULL,
  `claim_type` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `handler_id` BIGINT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handle_result` VARCHAR(255) NULL,
  `handle_time` DATETIME NULL,
  `user_satisfaction` INT NULL,
  `merchant_response` VARCHAR(255) NULL,
  `merchant_response_time` DATETIME NULL,
  `platform_opinion` VARCHAR(255) NULL,
  `platform_opinion_time` DATETIME NULL,
  `mediation_record` VARCHAR(255) NULL,
  `arbitration_record` VARCHAR(255) NULL,
  `refund_amount` DECIMAL(10,2) NULL,
  `compensation_amount` DECIMAL(10,2) NULL,
  `close_reason` VARCHAR(255) NULL,
  `close_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='platform_service_dispute';

DROP TABLE IF EXISTS `service_integration`;
CREATE TABLE IF NOT EXISTS `service_integration` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `integration_name` VARCHAR(255) NULL,
  `integration_code` VARCHAR(255) NULL,
  `integration_type` VARCHAR(255) NULL,
  `provider_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `shop_id` BIGINT NULL,
  `config_json` VARCHAR(255) NULL,
  `sync_config` VARCHAR(255) NULL,
  `mapping_rules` VARCHAR(255) NULL,
  `status` INT NULL,
  `last_sync_at` DATETIME NULL,
  `sync_count` INT NULL,
  `error_count` INT NULL,
  `last_error` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='service_integration';

DROP TABLE IF EXISTS `shop_announcement`;
CREATE TABLE IF NOT EXISTS `shop_announcement` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `title` VARCHAR(255) NULL,
  `content` VARCHAR(255) NULL,
  `announcement_type` VARCHAR(255) NULL,
  `priority` INT NULL,
  `is_top` TINYINT(1) NULL,
  `status` VARCHAR(255) NULL,
  `publish_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_announcement';

DROP TABLE IF EXISTS `shop_appointment_rule`;
CREATE TABLE IF NOT EXISTS `shop_appointment_rule` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `rule_name` VARCHAR(255) NULL,
  `service_type` VARCHAR(255) NULL,
  `min_advance_hours` INT NULL,
  `max_advance_days` INT NULL,
  `duration_minutes` INT NULL,
  `price` DECIMAL(10,2) NULL,
  `max_appointments_per_slot` INT NULL,
  `cancellation_limit_hours` INT NULL,
  `status` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_appointment_rule';

DROP TABLE IF EXISTS `shop_audit`;
CREATE TABLE IF NOT EXISTS `shop_audit` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `shop_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `audit_type` INT NULL,
  `audit_status` INT NULL,
  `audit_reason` VARCHAR(255) NULL,
  `auditor_id` BIGINT NULL,
  `auditor_name` VARCHAR(255) NULL,
  `audit_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_audit';

DROP TABLE IF EXISTS `shop_closure`;
CREATE TABLE IF NOT EXISTS `shop_closure` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `shop_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `closure_type` INT NULL,
  `closure_reason` INT NULL,
  `closure_description` VARCHAR(255) NULL,
  `reason` VARCHAR(255) NULL,
  `expected_days` INT NULL,
  `expected_reopen_date` DATE NULL,
  `actual_reopen_date` DATE NULL,
  `reopen_reason` VARCHAR(255) NULL,
  `status` INT NULL,
  `approval_opinion` VARCHAR(255) NULL,
  `approval_time` DATETIME NULL,
  `apply_time` DATETIME NULL,
  `closure_status` INT NULL,
  `pending_orders` INT NULL,
  `refund_amount` DECIMAL(10,2) NULL,
  `deposit_amount` DECIMAL(10,2) NULL,
  `return_deposit` DECIMAL(10,2) NULL,
  `deduct_deposit` DECIMAL(10,2) NULL,
  `auditor_id` BIGINT NULL,
  `audit_time` DATETIME NULL,
  `audit_remark` VARCHAR(255) NULL,
  `closure_time` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_closure';

DROP TABLE IF EXISTS `shop_data_warning`;
CREATE TABLE IF NOT EXISTS `shop_data_warning` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `shop_id` INT NULL,
  `merchant_id` INT NULL,
  `warning_type` VARCHAR(255) NULL,
  `warning_level` VARCHAR(255) NULL,
  `warning_title` VARCHAR(255) NULL,
  `warning_content` VARCHAR(255) NULL,
  `warning_data` VARCHAR(255) NULL,
  `threshold_value` DECIMAL(10,2) NULL,
  `current_value` DECIMAL(10,2) NULL,
  `is_handled` TINYINT(1) NULL,
  `handled_by` INT NULL,
  `handled_time` DATETIME NULL,
  `handle_remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_data_warning';

DROP TABLE IF EXISTS `shop_employee`;
CREATE TABLE IF NOT EXISTS `shop_employee` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `shop_id` INT NULL,
  `merchant_id` INT NULL,
  `position` VARCHAR(255) NULL,
  `department` VARCHAR(255) NULL,
  `entry_date` DATETIME NULL,
  `leave_date` DATETIME NULL,
  `employee_name` VARCHAR(255) NULL,
  `gender` VARCHAR(255) NULL,
  `avatar` VARCHAR(255) NULL,
  `phone` VARCHAR(255) NULL,
  `email` VARCHAR(255) NULL,
  `id_card` VARCHAR(255) NULL,
  `position_id` INT NULL,
  `employee_number` VARCHAR(255) NULL,
  `hire_date` DATE NULL,
  `resignation_date` DATE NULL,
  `base_salary` DECIMAL(10,2) NULL,
  `work_status` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_employee';

DROP TABLE IF EXISTS `shop_employee_attendance`;
CREATE TABLE IF NOT EXISTS `shop_employee_attendance` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `employee_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `attendance_date` DATETIME NULL,
  `clock_in_time` DATETIME NULL,
  `clock_out_time` DATETIME NULL,
  `work_hours` DOUBLE NULL,
  `status` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_employee_attendance';

DROP TABLE IF EXISTS `shop_employee_performance`;
CREATE TABLE IF NOT EXISTS `shop_employee_performance` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `employee_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `assessment_month` DATETIME NULL,
  `performance_score` DOUBLE NULL,
  `performance_level` VARCHAR(255) NULL,
  `base_salary` DECIMAL(10,2) NULL,
  `performance_salary` DECIMAL(10,2) NULL,
  `bonus` DECIMAL(10,2) NULL,
  `deduction` DECIMAL(10,2) NULL,
  `total_salary` DECIMAL(10,2) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_employee_performance';

DROP TABLE IF EXISTS `shop_level`;
CREATE TABLE IF NOT EXISTS `shop_level` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `shop_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `level_name` VARCHAR(255) NULL,
  `level_code` VARCHAR(255) NULL,
  `level_icon` VARCHAR(255) NULL,
  `level_description` VARCHAR(255) NULL,
  `min_rating` DECIMAL(10,2) NULL,
  `min_orders` INT NULL,
  `min_revenue` DECIMAL(10,2) NULL,
  `current_level` INT NULL,
  `valid_from` DATETIME NULL,
  `valid_to` DATETIME NULL,
  `status` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_level';

DROP TABLE IF EXISTS `shop_position`;
CREATE TABLE IF NOT EXISTS `shop_position` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `shop_id` INT NULL,
  `merchant_id` INT NULL,
  `position_name` VARCHAR(255) NULL,
  `position_code` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `responsibilities` VARCHAR(255) NULL,
  `requirements` VARCHAR(255) NULL,
  `min_salary` DECIMAL(10,2) NULL,
  `max_salary` DECIMAL(10,2) NULL,
  `sort_order` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_position';

DROP TABLE IF EXISTS `shop_pricing`;
CREATE TABLE IF NOT EXISTS `shop_pricing` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `shop_id` INT NULL,
  `merchant_id` INT NULL,
  `pricing_type` VARCHAR(255) NULL,
  `pricing_name` VARCHAR(255) NULL,
  `pricing_code` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `discount_rate` DECIMAL(10,2) NULL,
  `min_amount` DECIMAL(10,2) NULL,
  `max_amount` DECIMAL(10,2) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `applicable_services` VARCHAR(255) NULL,
  `applicable_products` VARCHAR(255) NULL,
  `priority` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_pricing';

DROP TABLE IF EXISTS `shop_promotion`;
CREATE TABLE IF NOT EXISTS `shop_promotion` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `promotion_name` VARCHAR(255) NULL,
  `promotion_type` VARCHAR(255) NULL,
  `discount_value` DECIMAL(10,2) NULL,
  `min_purchase_amount` DECIMAL(10,2) NULL,
  `max_discount_amount` DECIMAL(10,2) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `applicable_services` VARCHAR(255) NULL,
  `applicable_products` VARCHAR(255) NULL,
  `usage_limit` INT NULL,
  `used_count` INT NULL,
  `status` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_promotion';

DROP TABLE IF EXISTS `shop_qualification`;
CREATE TABLE IF NOT EXISTS `shop_qualification` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `shop_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `qualification_type` INT NULL,
  `qualification_name` VARCHAR(255) NULL,
  `qualification_number` VARCHAR(255) NULL,
  `qualification_image` VARCHAR(255) NULL,
  `issuing_authority` VARCHAR(255) NULL,
  `valid_from` DATETIME NULL,
  `valid_to` DATETIME NULL,
  `status` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_qualification';

DROP TABLE IF EXISTS `shop_setting`;
CREATE TABLE IF NOT EXISTS `shop_setting` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `setting_key` VARCHAR(255) NULL,
  `setting_value` VARCHAR(255) NULL,
  `setting_type` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_setting';

DROP TABLE IF EXISTS `shop_statistics`;
CREATE TABLE IF NOT EXISTS `shop_statistics` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `statistics_date` DATETIME NULL,
  `statistics_type` VARCHAR(255) NULL,
  `total_revenue` DECIMAL(10,2) NULL,
  `total_orders` INT NULL,
  `total_appointments` INT NULL,
  `total_customers` INT NULL,
  `new_customers` INT NULL,
  `total_services` INT NULL,
  `total_products` INT NULL,
  `avg_order_value` DECIMAL(10,2) NULL,
  `completion_rate` DOUBLE NULL,
  `satisfaction_rate` DOUBLE NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_statistics';

DROP TABLE IF EXISTS `shop_statistics_daily`;
CREATE TABLE IF NOT EXISTS `shop_statistics_daily` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `shop_id` INT NULL,
  `merchant_id` INT NULL,
  `statistics_date` DATE NULL,
  `total_revenue` DECIMAL(10,2) NULL,
  `service_revenue` DECIMAL(10,2) NULL,
  `product_revenue` DECIMAL(10,2) NULL,
  `total_orders` INT NULL,
  `service_orders` INT NULL,
  `product_orders` INT NULL,
  `total_customers` INT NULL,
  `new_customers` INT NULL,
  `total_appointments` INT NULL,
  `completed_appointments` INT NULL,
  `cancelled_appointments` INT NULL,
  `total_reviews` INT NULL,
  `positive_reviews` INT NULL,
  `average_rating` DECIMAL(10,2) NULL,
  `refund_count` INT NULL,
  `refund_amount` DECIMAL(10,2) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_statistics_daily';

DROP TABLE IF EXISTS `shop_statistics_monthly`;
CREATE TABLE IF NOT EXISTS `shop_statistics_monthly` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `shop_id` INT NULL,
  `merchant_id` INT NULL,
  `statistics_year` INT NULL,
  `statistics_month` INT NULL,
  `statistics_date` DATE NULL,
  `total_revenue` DECIMAL(10,2) NULL,
  `service_revenue` DECIMAL(10,2) NULL,
  `product_revenue` DECIMAL(10,2) NULL,
  `total_orders` INT NULL,
  `service_orders` INT NULL,
  `product_orders` INT NULL,
  `total_customers` INT NULL,
  `new_customers` INT NULL,
  `repeat_customers` INT NULL,
  `total_appointments` INT NULL,
  `completed_appointments` INT NULL,
  `cancelled_appointments` INT NULL,
  `no_show_appointments` INT NULL,
  `total_reviews` INT NULL,
  `positive_reviews` INT NULL,
  `negative_reviews` INT NULL,
  `average_rating` DECIMAL(10,2) NULL,
  `refund_count` INT NULL,
  `refund_amount` DECIMAL(10,2) NULL,
  `total_employees` INT NULL,
  `new_employees` INT NULL,
  `resigned_employees` INT NULL,
  `total_products` INT NULL,
  `total_services` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_statistics_monthly';

DROP TABLE IF EXISTS `shop_violation`;
CREATE TABLE IF NOT EXISTS `shop_violation` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `shop_id` BIGINT NULL,
  `merchant_id` BIGINT NULL,
  `violation_type` INT NULL,
  `violation_title` VARCHAR(255) NULL,
  `violation_description` VARCHAR(255) NULL,
  `violation_evidence` VARCHAR(255) NULL,
  `penalty_type` INT NULL,
  `penalty_amount` DECIMAL(10,2) NULL,
  `penalty_reason` VARCHAR(255) NULL,
  `penalty_status` INT NULL,
  `penalty_by` BIGINT NULL,
  `penalty_time` DATETIME NULL,
  `appeal_status` INT NULL,
  `appeal_content` VARCHAR(255) NULL,
  `appeal_time` DATETIME NULL,
  `status` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='shop_violation';

DROP TABLE IF EXISTS `slow_moving_product`;
CREATE TABLE IF NOT EXISTS `slow_moving_product` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `merchant_id` BIGINT NULL,
  `product_id` BIGINT NULL,
  `product_name` VARCHAR(255) NULL,
  `product_spec` VARCHAR(255) NULL,
  `product_category` VARCHAR(255) NULL,
  `current_stock` INT NULL,
  `cost_price` DECIMAL(10,2) NULL,
  `sale_price` DECIMAL(10,2) NULL,
  `total_cost` DECIMAL(10,2) NULL,
  `total_value` DECIMAL(10,2) NULL,
  `first_inbound_date` DATETIME NULL,
  `last_sale_date` DATETIME NULL,
  `slow_moving_days` INT NULL,
  `slow_moving_threshold` INT NULL,
  `sales30days` INT NULL,
  `sales60days` INT NULL,
  `sales90days` INT NULL,
  `avg_daily_sales` DECIMAL(10,2) NULL,
  `estimated_clear_days` INT NULL,
  `slow_moving_level` INT NULL,
  `slow_moving_reason` INT NULL,
  `handle_suggestion` INT NULL,
  `handle_measure` VARCHAR(255) NULL,
  `handle_status` INT NULL,
  `handler_id` BIGINT NULL,
  `handler_name` VARCHAR(255) NULL,
  `handle_time` DATETIME NULL,
  `handle_remark` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='slow_moving_product';

DROP TABLE IF EXISTS `supplier`;
CREATE TABLE IF NOT EXISTS `supplier` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `supplier_name` VARCHAR(255) NULL,
  `supplier_code` VARCHAR(255) NULL,
  `supplier_type` INT NULL,
  `contact_person` VARCHAR(255) NULL,
  `contact_phone` VARCHAR(255) NULL,
  `contact_email` VARCHAR(255) NULL,
  `company_address` VARCHAR(255) NULL,
  `business_license` VARCHAR(255) NULL,
  `business_license_image` VARCHAR(255) NULL,
  `bank_name` VARCHAR(255) NULL,
  `bank_account` VARCHAR(255) NULL,
  `tax_number` VARCHAR(255) NULL,
  `product_category` VARCHAR(255) NULL,
  `cooperation_status` INT NULL,
  `supplier_level` INT NULL,
  `total_purchase_amount` DECIMAL(10,2) NULL,
  `total_purchase_count` INT NULL,
  `performance_score` DECIMAL(10,2) NULL,
  `quality_score` DECIMAL(10,2) NULL,
  `service_score` DECIMAL(10,2) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='supplier';

DROP TABLE IF EXISTS `supply_demand_match`;
CREATE TABLE IF NOT EXISTS `supply_demand_match` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `pet_breed` VARCHAR(255) NULL,
  `pet_type` VARCHAR(255) NULL,
  `region` VARCHAR(255) NULL,
  `service_type` VARCHAR(255) NULL,
  `demand_quantity` INT NULL,
  `supply_quantity` INT NULL,
  `gap_quantity` INT NULL,
  `match_rate` DECIMAL(10,2) NULL,
  `demand_trend` VARCHAR(255) NULL,
  `supply_trend` VARCHAR(255) NULL,
  `price_trend` VARCHAR(255) NULL,
  `avg_price` DECIMAL(10,2) NULL,
  `price_change_rate` DECIMAL(10,2) NULL,
  `market_saturation` DECIMAL(10,2) NULL,
  `competition_level` VARCHAR(255) NULL,
  `opportunity_score` DECIMAL(10,2) NULL,
  `risk_level` VARCHAR(255) NULL,
  `recommendations` VARCHAR(255) NULL,
  `analysis_period_start` DATETIME NULL,
  `analysis_period_end` DATETIME NULL,
  `data_sources` VARCHAR(255) NULL,
  `prediction_accuracy` DECIMAL(10,2) NULL,
  `match_status` INT NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='supply_demand_match';

DROP TABLE IF EXISTS `tax_filing`;
CREATE TABLE IF NOT EXISTS `tax_filing` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `filing_period` VARCHAR(255) NULL,
  `filing_type` INT NULL,
  `taxable_income` DECIMAL(10,2) NULL,
  `sales_amount` DECIMAL(10,2) NULL,
  `service_income` DECIMAL(10,2) NULL,
  `product_income` DECIMAL(10,2) NULL,
  `commission_income` DECIMAL(10,2) NULL,
  `advertising_income` DECIMAL(10,2) NULL,
  `membership_income` DECIMAL(10,2) NULL,
  `other_income` DECIMAL(10,2) NULL,
  `deductible_cost` DECIMAL(10,2) NULL,
  `deductible_expense` DECIMAL(10,2) NULL,
  `taxable_amount` DECIMAL(10,2) NULL,
  `tax_rate` DECIMAL(10,2) NULL,
  `tax_payable` DECIMAL(10,2) NULL,
  `prepaid_tax` DECIMAL(10,2) NULL,
  `tax_balance` DECIMAL(10,2) NULL,
  `filing_status` INT NULL,
  `filed_by` BIGINT NULL,
  `filed_time` DATETIME NULL,
  `auditor_id` BIGINT NULL,
  `audit_time` DATETIME NULL,
  `audit_remark` VARCHAR(255) NULL,
  `tax_authority` VARCHAR(255) NULL,
  `filing_serial_no` VARCHAR(255) NULL,
  `filing_file` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='tax_filing';

DROP TABLE IF EXISTS `third_party_provider`;
CREATE TABLE IF NOT EXISTS `third_party_provider` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `provider_name` VARCHAR(255) NULL,
  `provider_code` VARCHAR(255) NULL,
  `provider_type` VARCHAR(255) NULL,
  `api_endpoint` VARCHAR(255) NULL,
  `api_key` VARCHAR(255) NULL,
  `api_secret` VARCHAR(255) NULL,
  `app_id` VARCHAR(255) NULL,
  `app_secret` VARCHAR(255) NULL,
  `callback_url` VARCHAR(255) NULL,
  `config_json` VARCHAR(255) NULL,
  `status` INT NULL,
  `description` VARCHAR(255) NULL,
  `contact_person` VARCHAR(255) NULL,
  `contact_phone` VARCHAR(255) NULL,
  `contact_email` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='third_party_provider';

DROP TABLE IF EXISTS `ticket`;
CREATE TABLE IF NOT EXISTS `ticket` (
  `id` BIGINT NULL,
  `title` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `type` VARCHAR(255) NULL,
  `priority` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `creator_id` BIGINT NULL,
  `creator_name` VARCHAR(255) NULL,
  `assignee_id` BIGINT NULL,
  `assignee_name` VARCHAR(255) NULL,
  `merchant_id` BIGINT NULL,
  `order_id` BIGINT NULL,
  `pet_id` BIGINT NULL,
  `attachment_url` VARCHAR(255) NULL,
  `solution` VARCHAR(255) NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL,
  `assigned_at` DATETIME NULL,
  `resolved_at` DATETIME NULL,
  `closed_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ticket';

DROP TABLE IF EXISTS `time_slot`;
CREATE TABLE IF NOT EXISTS `time_slot` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `schedule_id` INT NULL,
  `start_time` TIME NULL,
  `end_time` TIME NULL,
  `total_slots` INT NULL,
  `available_slots` INT NULL,
  `max_capacity` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='time_slot';

DROP TABLE IF EXISTS `tracking_event`;
CREATE TABLE IF NOT EXISTS `tracking_event` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL,
  `session_id` VARCHAR(255) NULL,
  `event_type` VARCHAR(255) NULL,
  `element_id` VARCHAR(255) NULL,
  `page_url` VARCHAR(255) NULL,
  `duration` BIGINT NULL,
  `keyword` VARCHAR(255) NULL,
  `search_results` VARCHAR(255) NULL,
  `properties` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='tracking_event';

DROP TABLE IF EXISTS `trade_mode`;
CREATE TABLE IF NOT EXISTS `trade_mode` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `code` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `workflow_config` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='trade_mode';

DROP TABLE IF EXISTS `treatment_order`;
CREATE TABLE IF NOT EXISTS `treatment_order` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `medical_record_id` INT NULL,
  `service_id` INT NULL,
  `estimated_amount` DECIMAL(10,2) NULL,
  `actual_amount` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `notes` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='treatment_order';

DROP TABLE IF EXISTS `user_ban`;
CREATE TABLE IF NOT EXISTS `user_ban` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `ban_reason` VARCHAR(255) NULL,
  `ban_start` DATETIME NULL,
  `ban_end` DATETIME NULL,
  `banned_by` INT NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='user_ban';

DROP TABLE IF EXISTS `user_behavior_log`;
CREATE TABLE IF NOT EXISTS `user_behavior_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL,
  `session_id` VARCHAR(255) NULL,
  `behavior_type` VARCHAR(255) NULL,
  `target_type` VARCHAR(255) NULL,
  `target_id` BIGINT NULL,
  `target_name` VARCHAR(255) NULL,
  `page_url` VARCHAR(255) NULL,
  `referrer_url` VARCHAR(255) NULL,
  `device_type` VARCHAR(255) NULL,
  `browser` VARCHAR(255) NULL,
  `os` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `location` VARCHAR(255) NULL,
  `duration` INT NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='user_behavior_log';

DROP TABLE IF EXISTS `user_membership`;
CREATE TABLE IF NOT EXISTS `user_membership` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `level_id` INT NULL,
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='user_membership';

DROP TABLE IF EXISTS `user_session`;
CREATE TABLE IF NOT EXISTS `user_session` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL,
  `session_id` VARCHAR(255) NULL,
  `device_type` VARCHAR(255) NULL,
  `browser` VARCHAR(255) NULL,
  `os` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `location` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `duration` INT NULL,
  `page_views` INT NULL,
  `is_bounce` TINYINT(1) NULL,
  `entry_page` VARCHAR(255) NULL,
  `exit_page` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='user_session';

DROP TABLE IF EXISTS `verification_code`;
CREATE TABLE IF NOT EXISTS `verification_code` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NULL,
  `order_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `code` VARCHAR(255) NULL,
  `verified_at` DATETIME NULL,
  `verified_by` INT NULL,
  `verification_remark` VARCHAR(255) NULL,
  `expires_at` DATETIME NULL,
  `verification_type` VARCHAR(255) NULL,
  `extra_data` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='verification_code';

DROP TABLE IF EXISTS `webhook_log`;
CREATE TABLE IF NOT EXISTS `webhook_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `event_id` INT NULL,
  `subscription_id` INT NULL,
  `attempt_number` INT NULL,
  `request_url` VARCHAR(255) NULL,
  `request_method` VARCHAR(255) NULL,
  `request_headers` VARCHAR(255) NULL,
  `request_body` VARCHAR(255) NULL,
  `response_code` INT NULL,
  `response_headers` VARCHAR(255) NULL,
  `response_body` VARCHAR(255) NULL,
  `duration` INT NULL,
  `status` VARCHAR(255) NULL,
  `error_message` VARCHAR(255) NULL,
  `ip_address` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='webhook_log';

DROP TABLE IF EXISTS `wf_process_definition`;
CREATE TABLE IF NOT EXISTS `wf_process_definition` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `process_key` VARCHAR(255) NULL,
  `process_name` VARCHAR(255) NULL,
  `category` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `bpmn_xml` VARCHAR(255) NULL,
  `deployment_id` VARCHAR(255) NULL,
  `version` INT NULL,
  `suspended` TINYINT(1) NULL,
  `create_time` DATETIME NULL,
  `update_time` DATETIME NULL,
  `create_by` BIGINT NULL,
  `update_by` BIGINT NULL,
  `deleted` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='wf_process_definition';

DROP TABLE IF EXISTS `wf_process_instance`;
CREATE TABLE IF NOT EXISTS `wf_process_instance` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `process_definition_id` VARCHAR(255) NULL,
  `process_instance_id` VARCHAR(255) NULL,
  `business_key` VARCHAR(255) NULL,
  `business_type` VARCHAR(255) NULL,
  `title` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `initiator` VARCHAR(255) NULL,
  `start_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `end_reason` VARCHAR(255) NULL,
  `create_time` DATETIME NULL,
  `update_time` DATETIME NULL,
  `create_by` BIGINT NULL,
  `update_by` BIGINT NULL,
  `deleted` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='wf_process_instance';

DROP TABLE IF EXISTS `wf_task`;
CREATE TABLE IF NOT EXISTS `wf_task` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `task_id` VARCHAR(255) NULL,
  `task_name` VARCHAR(255) NULL,
  `process_instance_id` VARCHAR(255) NULL,
  `process_definition_id` VARCHAR(255) NULL,
  `assignee` VARCHAR(255) NULL,
  `owner` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `priority` VARCHAR(255) NULL,
  `due_date` DATETIME NULL,
  `create_time` DATETIME NULL,
  `claim_time` DATETIME NULL,
  `end_time` DATETIME NULL,
  `parent_task_id` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `created_time` DATETIME NULL,
  `updated_time` DATETIME NULL,
  `create_by` BIGINT NULL,
  `update_by` BIGINT NULL,
  `deleted` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='wf_task';

DROP TABLE IF EXISTS `wf_task_comment`;
CREATE TABLE IF NOT EXISTS `wf_task_comment` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `task_id` VARCHAR(255) NULL,
  `process_instance_id` VARCHAR(255) NULL,
  `user_id` VARCHAR(255) NULL,
  `message` VARCHAR(255) NULL,
  `type` VARCHAR(255) NULL,
  `full_message` VARCHAR(255) NULL,
  `create_time` DATETIME NULL,
  `create_by` BIGINT NULL,
  `deleted` TINYINT(1) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='wf_task_comment';

DROP TABLE IF EXISTS `collection_record`;
CREATE TABLE IF NOT EXISTS `collection_record` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `loan_type` VARCHAR(255) NULL,
  `loan_id` INT NULL,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `overdue_amount` DECIMAL(10,2) NULL,
  `overdue_days` INT NULL,
  `collection_method` VARCHAR(255) NULL,
  `collection_status` VARCHAR(255) NULL,
  `collector_id` INT NULL,
  `collection_note` VARCHAR(255) NULL,
  `promised_payment_date` DATE NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='collection_record';

DROP TABLE IF EXISTS `credit_assessment`;
CREATE TABLE IF NOT EXISTS `credit_assessment` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NULL,
  `merchant_id` INT NULL,
  `credit_score` INT NULL,
  `credit_level` VARCHAR(255) NULL,
  `assessment_data` VARCHAR(255) NULL,
  `risk_level` VARCHAR(255) NULL,
  `assessed_at` DATETIME NULL,
  `valid_until` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='credit_assessment';

DROP TABLE IF EXISTS `installment_order`;
CREATE TABLE IF NOT EXISTS `installment_order` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_no` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `product_order_id` INT NULL,
  `appointment_id` INT NULL,
  `plan_id` INT NULL,
  `total_amount` DECIMAL(10,2) NULL,
  `down_payment` DECIMAL(10,2) NULL,
  `loan_amount` DECIMAL(10,2) NULL,
  `periods` INT NULL,
  `interest_rate` DECIMAL(10,2) NULL,
  `total_interest` DECIMAL(10,2) NULL,
  `total_repayment` DECIMAL(10,2) NULL,
  `monthly_payment` DECIMAL(10,2) NULL,
  `first_payment_date` DATE NULL,
  `status` VARCHAR(255) NULL,
  `provider_order_no` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='installment_order';

DROP TABLE IF EXISTS `installment_plan`;
CREATE TABLE IF NOT EXISTS `installment_plan` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `provider` VARCHAR(255) NULL,
  `min_amount` DECIMAL(10,2) NULL,
  `max_amount` DECIMAL(10,2) NULL,
  `periods` VARCHAR(255) NULL,
  `interest_rates` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='installment_plan';

DROP TABLE IF EXISTS `installment_repayment`;
CREATE TABLE IF NOT EXISTS `installment_repayment` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NULL,
  `repayment_no` INT NULL,
  `repayment_amount` DECIMAL(10,2) NULL,
  `principal` DECIMAL(10,2) NULL,
  `interest` DECIMAL(10,2) NULL,
  `due_date` DATE NULL,
  `paid_amount` DECIMAL(10,2) NULL,
  `paid_date` DATE NULL,
  `status` VARCHAR(255) NULL,
  `overdue_days` INT NULL,
  `overdue_fee` DECIMAL(10,2) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='installment_repayment';

DROP TABLE IF EXISTS `insurance_claim`;
CREATE TABLE IF NOT EXISTS `insurance_claim` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `claim_number` VARCHAR(255) NULL,
  `policy_id` INT NULL,
  `user_id` INT NULL,
  `claim_amount` DECIMAL(10,2) NULL,
  `approved_amount` DECIMAL(10,2) NULL,
  `reason` VARCHAR(255) NULL,
  `description` VARCHAR(255) NULL,
  `evidence_images` VARCHAR(255) NULL,
  `medical_records` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `submitted_at` DATETIME NULL,
  `reviewed_at` DATETIME NULL,
  `reviewer_id` INT NULL,
  `review_comment` VARCHAR(255) NULL,
  `paid_at` DATETIME NULL,
  `insurance_company_claim_no` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='insurance_claim';

DROP TABLE IF EXISTS `insurance_policy`;
CREATE TABLE IF NOT EXISTS `insurance_policy` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `policy_number` VARCHAR(255) NULL,
  `user_id` INT NULL,
  `pet_id` INT NULL,
  `product_id` INT NULL,
  `merchant_id` INT NULL,
  `order_id` INT NULL,
  `coverage_amount` DECIMAL(10,2) NULL,
  `premium` DECIMAL(10,2) NULL,
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `status` VARCHAR(255) NULL,
  `insurance_company_order_no` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='insurance_policy';

DROP TABLE IF EXISTS `insurance_product`;
CREATE TABLE IF NOT EXISTS `insurance_product` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `type` VARCHAR(255) NULL,
  `insurance_company` VARCHAR(255) NULL,
  `coverage_amount` DECIMAL(10,2) NULL,
  `premium_rate` DECIMAL(10,2) NULL,
  `min_premium` DECIMAL(10,2) NULL,
  `coverage_period` INT NULL,
  `waiting_period` INT NULL,
  `description` VARCHAR(255) NULL,
  `terms` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='insurance_product';

DROP TABLE IF EXISTS `merchant_loan`;
CREATE TABLE IF NOT EXISTS `merchant_loan` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `loan_no` VARCHAR(255) NULL,
  `application_id` INT NULL,
  `merchant_id` INT NULL,
  `loan_amount` DECIMAL(10,2) NULL,
  `period` INT NULL,
  `interest_rate` DECIMAL(10,2) NULL,
  `total_repayment` DECIMAL(10,2) NULL,
  `monthly_payment` DECIMAL(10,2) NULL,
  `first_payment_date` DATE NULL,
  `status` VARCHAR(255) NULL,
  `disbursed_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_loan';

DROP TABLE IF EXISTS `merchant_loan_application`;
CREATE TABLE IF NOT EXISTS `merchant_loan_application` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `application_no` VARCHAR(255) NULL,
  `merchant_id` INT NULL,
  `product_id` INT NULL,
  `apply_amount` DECIMAL(10,2) NULL,
  `apply_period` INT NULL,
  `annual_revenue` DECIMAL(10,2) NULL,
  `monthly_avg_revenue` DECIMAL(10,2) NULL,
  `credit_score` INT NULL,
  `approved_amount` DECIMAL(10,2) NULL,
  `approved_period` INT NULL,
  `interest_rate` DECIMAL(10,2) NULL,
  `status` VARCHAR(255) NULL,
  `submitted_at` DATETIME NULL,
  `reviewed_at` DATETIME NULL,
  `reviewer_id` INT NULL,
  `review_comment` VARCHAR(255) NULL,
  `disbursed_at` DATETIME NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_loan_application';

DROP TABLE IF EXISTS `merchant_loan_product`;
CREATE TABLE IF NOT EXISTS `merchant_loan_product` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NULL,
  `min_amount` DECIMAL(10,2) NULL,
  `max_amount` DECIMAL(10,2) NULL,
  `min_period` INT NULL,
  `max_period` INT NULL,
  `min_interest_rate` DECIMAL(10,2) NULL,
  `max_interest_rate` DECIMAL(10,2) NULL,
  `requirement` VARCHAR(255) NULL,
  `status` VARCHAR(255) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_loan_product';

DROP TABLE IF EXISTS `merchant_loan_repayment`;
CREATE TABLE IF NOT EXISTS `merchant_loan_repayment` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `loan_id` INT NULL,
  `repayment_no` INT NULL,
  `repayment_amount` DECIMAL(10,2) NULL,
  `principal` DECIMAL(10,2) NULL,
  `interest` DECIMAL(10,2) NULL,
  `due_date` DATE NULL,
  `paid_amount` DECIMAL(10,2) NULL,
  `paid_date` DATE NULL,
  `status` VARCHAR(255) NULL,
  `overdue_days` INT NULL,
  `overdue_fee` DECIMAL(10,2) NULL,
  `created_at` DATETIME NULL,
  `updated_at` DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='merchant_loan_repayment';

SET FOREIGN_KEY_CHECKS = 1;
