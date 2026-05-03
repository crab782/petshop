SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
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
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `role_id` INT AUTO_INCREMENT PRIMARY KEY,
  `permission_id` INT AUTO_INCREMENT PRIMARY KEY,
  `created_at` DATETIME NULL,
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
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT AUTO_INCREMENT PRIMARY KEY,
  `role_id` INT AUTO_INCREMENT PRIMARY KEY,
  `created_at` DATETIME NULL,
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


SET FOREIGN_KEY_CHECKS = 1;
