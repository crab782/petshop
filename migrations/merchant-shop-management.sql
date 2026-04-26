-- =============================================================
-- 商家端店铺管理模块数据库迁移脚本
-- 创建时间：2026-04-26
-- 说明：包含店铺信息管理、人员管理、设置配置、数据统计相关表
-- =============================================================

-- ----------------------------
-- 1. 店铺信息表
-- ----------------------------
DROP TABLE IF EXISTS `merchant_shop`;
CREATE TABLE `merchant_shop` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '店铺 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `shop_name` VARCHAR(100) NOT NULL COMMENT '店铺名称',
  `shop_address` VARCHAR(255) COMMENT '店铺地址',
  `shop_phone` VARCHAR(20) COMMENT '店铺电话',
  `shop_email` VARCHAR(100) COMMENT '店铺邮箱',
  `shop_description` TEXT COMMENT '店铺简介',
  `business_hours` VARCHAR(100) COMMENT '营业时间（JSON 格式）',
  `latitude` DECIMAL(10,8) COMMENT '纬度',
  `longitude` DECIMAL(11,8) COMMENT '经度',
  `avatar_url` VARCHAR(255) COMMENT '店铺头像 URL',
  `cover_url` VARCHAR(255) COMMENT '店铺封面 URL',
  `status` TINYINT DEFAULT 1 COMMENT '店铺状态（0：暂停营业，1：营业中，2：休息中）',
  `status_reason` VARCHAR(255) COMMENT '状态说明',
  `auto_status_switch` TINYINT DEFAULT 0 COMMENT '是否自动状态切换（0：否，1：是）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_shop_name` (`shop_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺信息表';

-- ----------------------------
-- 2. 店铺资质认证表
-- ----------------------------
DROP TABLE IF EXISTS `merchant_qualification`;
CREATE TABLE `merchant_qualification` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '资质 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `qualification_type` TINYINT NOT NULL COMMENT '资质类型（1：营业执照，2：行业许可证，3：其他资质）',
  `qualification_name` VARCHAR(100) NOT NULL COMMENT '资质名称',
  `qualification_number` VARCHAR(50) COMMENT '资质编号',
  `issue_date` DATE COMMENT '发证日期',
  `expiry_date` DATE COMMENT '有效期至',
  `issuing_authority` VARCHAR(100) COMMENT '发证机关',
  `image_url` VARCHAR(255) NOT NULL COMMENT '资质图片 URL',
  `status` TINYINT DEFAULT 1 COMMENT '状态（0：无效，1：有效，2：过期）',
  `remark` VARCHAR(255) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_type` (`qualification_type`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺资质认证表';

-- ----------------------------
-- 3. 店铺头像封面表（记录历史）
-- ----------------------------
DROP TABLE IF EXISTS `merchant_avatar_cover`;
CREATE TABLE `merchant_avatar_cover` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `type` TINYINT NOT NULL COMMENT '类型（1：头像，2：封面）',
  `old_url` VARCHAR(255) COMMENT '旧图片 URL',
  `new_url` VARCHAR(255) NOT NULL COMMENT '新图片 URL',
  `changed_by` INT COMMENT '操作人 ID',
  `changed_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  `remark` VARCHAR(255) COMMENT '备注',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_type` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺头像封面历史记录表';

-- ----------------------------
-- 4. 店铺员工表
-- ----------------------------
DROP TABLE IF EXISTS `shop_employee`;
CREATE TABLE `shop_employee` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '员工 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `employee_no` VARCHAR(20) NOT NULL COMMENT '员工编号',
  `employee_name` VARCHAR(50) NOT NULL COMMENT '员工姓名',
  `gender` TINYINT COMMENT '性别（0：女，1：男）',
  `phone` VARCHAR(20) NOT NULL COMMENT '联系电话',
  `email` VARCHAR(100) COMMENT '邮箱',
  `id_card` VARCHAR(18) COMMENT '身份证号',
  `avatar_url` VARCHAR(255) COMMENT '头像 URL',
  `entry_date` DATE NOT NULL COMMENT '入职日期',
  `leave_date` DATE COMMENT '离职日期',
  `status` TINYINT DEFAULT 1 COMMENT '状态（0：离职，1：在职，2：试用期）',
  `user_id` INT COMMENT '关联用户 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_employee_no` (`employee_no`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺员工表';

-- ----------------------------
-- 5. 店铺岗位表
-- ----------------------------
DROP TABLE IF EXISTS `shop_position`;
CREATE TABLE `shop_position` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '岗位 ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `position_name` VARCHAR(50) NOT NULL COMMENT '岗位名称',
  `position_type` TINYINT NOT NULL COMMENT '岗位类型（1：店长，2：店员，3：技师，4：兽医，5：美容师，6：训犬师）',
  `position_level` TINYINT DEFAULT 1 COMMENT '岗位级别（1-5）',
  `base_salary` DECIMAL(10,2) COMMENT '基本工资',
  `commission_rate` DECIMAL(5,2) COMMENT '提成比例（%）',
  `description` VARCHAR(255) COMMENT '岗位描述',
  `permissions` TEXT COMMENT '权限配置（JSON）',
  `status` TINYINT DEFAULT 1 COMMENT '状态（0：禁用，1：启用）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_type` (`position_type`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺岗位表';

-- ----------------------------
-- 6. 员工岗位关联表
-- ----------------------------
DROP TABLE IF EXISTS `shop_employee_position`;
CREATE TABLE `shop_employee_position` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `employee_id` INT NOT NULL COMMENT '员工 ID',
  `position_id` INT NOT NULL COMMENT '岗位 ID',
  `is_primary` TINYINT DEFAULT 1 COMMENT '是否主岗位（0：否，1：是）',
  `assigned_date` DATE NOT NULL COMMENT '分配日期',
  `removed_date` DATE COMMENT '移除日期',
  `assigned_by` INT COMMENT '分配人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_employee_position` (`employee_id`, `position_id`),
  INDEX `idx_employee_id` (`employee_id`),
  INDEX `idx_position_id` (`position_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='员工岗位关联表';

-- ----------------------------
-- 7. 员工角色权限表
-- ----------------------------
DROP TABLE IF EXISTS `shop_employee_role`;
CREATE TABLE `shop_employee_role` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `employee_id` INT NOT NULL COMMENT '员工 ID',
  `role_code` VARCHAR(50) NOT NULL COMMENT '角色代码',
  `role_name` VARCHAR(50) NOT NULL COMMENT '角色名称',
  `permissions` TEXT COMMENT '权限列表（JSON）',
  `granted_by` INT COMMENT '授权人 ID',
  `granted_date` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '授权时间',
  `expiry_date` DATE COMMENT '过期日期',
  `status` TINYINT DEFAULT 1 COMMENT '状态（0：禁用，1：启用）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_employee_id` (`employee_id`),
  INDEX `idx_role_code` (`role_code`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='员工角色权限表';

-- ----------------------------
-- 8. 员工考勤表
-- ----------------------------
DROP TABLE IF EXISTS `shop_attendance`;
CREATE TABLE `shop_attendance` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `employee_id` INT NOT NULL COMMENT '员工 ID',
  `attendance_date` DATE NOT NULL COMMENT '考勤日期',
  `check_in_time` DATETIME COMMENT '签到时间',
  `check_out_time` DATETIME COMMENT '签退时间',
  `work_hours` DECIMAL(5,2) COMMENT '工作时长（小时）',
  `attendance_type` TINYINT DEFAULT 1 COMMENT '考勤类型（1：正常，2：迟到，3：早退，4：缺勤，5：请假）',
  `leave_type` TINYINT COMMENT '请假类型（1：事假，2：病假，3：年假，4：调休）',
  `leave_days` DECIMAL(5,2) COMMENT '请假天数',
  `remark` VARCHAR(255) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_employee_id` (`employee_id`),
  INDEX `idx_date` (`attendance_date`),
  INDEX `idx_type` (`attendance_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='员工考勤表';

-- ----------------------------
-- 9. 员工薪资表
-- ----------------------------
DROP TABLE IF EXISTS `shop_salary`;
CREATE TABLE `shop_salary` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `employee_id` INT NOT NULL COMMENT '员工 ID',
  `salary_month` VARCHAR(7) NOT NULL COMMENT '薪资月份（YYYY-MM）',
  `base_salary` DECIMAL(10,2) DEFAULT 0 COMMENT '基本工资',
  `commission` DECIMAL(10,2) DEFAULT 0 COMMENT '提成',
  `performance_bonus` DECIMAL(10,2) DEFAULT 0 COMMENT '绩效奖金',
  `allowance` DECIMAL(10,2) DEFAULT 0 COMMENT '补贴',
  `deduction` DECIMAL(10,2) DEFAULT 0 COMMENT '扣款',
  `total_salary` DECIMAL(10,2) DEFAULT 0 COMMENT '应发工资',
  `actual_salary` DECIMAL(10,2) DEFAULT 0 COMMENT '实发工资',
  `tax` DECIMAL(10,2) DEFAULT 0 COMMENT '个税',
  `social_security` DECIMAL(10,2) DEFAULT 0 COMMENT '社保',
  `payment_date` DATE COMMENT '发放日期',
  `payment_status` TINYINT DEFAULT 0 COMMENT '发放状态（0：未发放，1：已发放）',
  `remark` VARCHAR(255) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_employee_month` (`employee_id`, `salary_month`),
  INDEX `idx_employee_id` (`employee_id`),
  INDEX `idx_salary_month` (`salary_month`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='员工薪资表';

-- ----------------------------
-- 10. 员工绩效考核表
-- ----------------------------
DROP TABLE IF EXISTS `shop_performance`;
CREATE TABLE `shop_performance` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `employee_id` INT NOT NULL COMMENT '员工 ID',
  `assessment_month` VARCHAR(7) NOT NULL COMMENT '考核月份（YYYY-MM）',
  `kpi_score` DECIMAL(5,2) COMMENT 'KPI 评分',
  `work_score` DECIMAL(5,2) COMMENT '工作表现评分',
  `attitude_score` DECIMAL(5,2) COMMENT '工作态度评分',
  `total_score` DECIMAL(5,2) COMMENT '总分',
  `rating` TINYINT COMMENT '评级（1：A，2：B，3：C，4：D，5：E）',
  `comment` TEXT COMMENT '评价说明',
  `assessed_by` INT COMMENT '考核人 ID',
  `assessed_date` DATE COMMENT '考核日期',
  `status` TINYINT DEFAULT 0 COMMENT '状态（0：待考核，1：已考核，2：已确认）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_employee_month` (`employee_id`, `assessment_month`),
  INDEX `idx_employee_id` (`employee_id`),
  INDEX `idx_assessment_month` (`assessment_month`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='员工绩效考核表';

-- ----------------------------
-- 11. 员工培训表
-- ----------------------------
DROP TABLE IF EXISTS `shop_training`;
CREATE TABLE `shop_training` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `employee_id` INT NOT NULL COMMENT '员工 ID',
  `training_name` VARCHAR(100) NOT NULL COMMENT '培训名称',
  `training_type` TINYINT COMMENT '培训类型（1：入职培训，2：技能培训，3：安全培训，4：其他）',
  `training_content` TEXT COMMENT '培训内容',
  `trainer` VARCHAR(50) COMMENT '培训讲师',
  `start_time` DATETIME NOT NULL COMMENT '开始时间',
  `end_time` DATETIME NOT NULL COMMENT '结束时间',
  `training_hours` DECIMAL(5,2) COMMENT '培训时长（小时）',
  `score` DECIMAL(5,2) COMMENT '考核分数',
  `result` TINYINT COMMENT '考核结果（0：不合格，1：合格，2：优秀）',
  `certificate` VARCHAR(255) COMMENT '证书 URL',
  `remark` VARCHAR(255) COMMENT '备注',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_employee_id` (`employee_id`),
  INDEX `idx_training_type` (`training_type`),
  INDEX `idx_result` (`result`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='员工培训表';

-- ----------------------------
-- 12. 店铺定价策略表
-- ----------------------------
DROP TABLE IF EXISTS `shop_pricing`;
CREATE TABLE `shop_pricing` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `target_type` TINYINT NOT NULL COMMENT '定价目标类型（1：服务，2：商品）',
  `target_id` INT NOT NULL COMMENT '定价目标 ID（服务 ID 或商品 ID）',
  `original_price` DECIMAL(10,2) NOT NULL COMMENT '原价',
  `member_price` DECIMAL(10,2) COMMENT '会员价',
  `promotion_price` DECIMAL(10,2) COMMENT '活动价',
  `cost_price` DECIMAL(10,2) COMMENT '成本价（仅商品）',
  `min_price` DECIMAL(10,2) COMMENT '最低价格',
  `price_strategy` TINYINT DEFAULT 1 COMMENT '价格策略（1：固定价，2：动态价，3：时段价）',
  `valid_from` DATE COMMENT '生效开始日期',
  `valid_to` DATE COMMENT '生效结束日期',
  `status` TINYINT DEFAULT 1 COMMENT '状态（0：禁用，1：启用）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_target` (`target_type`, `target_id`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺定价策略表';

-- ----------------------------
-- 13. 店铺预约规则表
-- ----------------------------
DROP TABLE IF EXISTS `shop_appointment_rule`;
CREATE TABLE `shop_appointment_rule` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `service_id` INT COMMENT '服务 ID（NULL 表示通用规则）',
  `rule_type` TINYINT NOT NULL COMMENT '规则类型（1：预约时段，2：预约限制，3：取消规则）',
  `rule_key` VARCHAR(50) NOT NULL COMMENT '规则键',
  `rule_value` TEXT NOT NULL COMMENT '规则值（JSON）',
  `description` VARCHAR(255) COMMENT '规则说明',
  `priority` INT DEFAULT 0 COMMENT '优先级',
  `status` TINYINT DEFAULT 1 COMMENT '状态（0：禁用，1：启用）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_service_id` (`service_id`),
  INDEX `idx_rule_type` (`rule_type`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺预约规则表';

-- ----------------------------
-- 14. 店铺排队规则表
-- ----------------------------
DROP TABLE IF EXISTS `shop_queue_rule`;
CREATE TABLE `shop_queue_rule` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `max_queue_size` INT DEFAULT 50 COMMENT '最大排队人数',
  `call_interval` INT DEFAULT 5 COMMENT '叫号间隔（分钟）',
  `timeout_minutes` INT DEFAULT 30 COMMENT '超时时间（分钟）',
  `vip_priority` TINYINT DEFAULT 1 COMMENT 'VIP 优先（0：否，1：是）',
  `auto_call` TINYINT DEFAULT 1 COMMENT '自动叫号（0：否，1：是）',
  `status` TINYINT DEFAULT 1 COMMENT '状态（0：禁用，1：启用）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺排队规则表';

-- ----------------------------
-- 15. 店铺优惠活动表
-- ----------------------------
DROP TABLE IF EXISTS `shop_promotion`;
CREATE TABLE `shop_promotion` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `promotion_name` VARCHAR(100) NOT NULL COMMENT '活动名称',
  `promotion_type` TINYINT NOT NULL COMMENT '活动类型（1：满减，2：折扣，3：优惠券，4：套餐，5：团购）',
  `promotion_desc` VARCHAR(255) COMMENT '活动描述',
  `discount_value` DECIMAL(10,2) COMMENT '优惠金额/折扣率',
  `min_amount` DECIMAL(10,2) COMMENT '最低消费金额',
  `max_discount` DECIMAL(10,2) COMMENT '最大优惠金额',
  `start_time` DATETIME NOT NULL COMMENT '开始时间',
  `end_time` DATETIME NOT NULL COMMENT '结束时间',
  `total_quantity` INT COMMENT '总数量',
  `used_quantity` INT DEFAULT 0 COMMENT '已使用数量',
  `per_user_limit` INT DEFAULT 1 COMMENT '每人限领',
  `applicable_services` TEXT COMMENT '适用服务（JSON）',
  `applicable_products` TEXT COMMENT '适用商品（JSON）',
  `status` TINYINT DEFAULT 1 COMMENT '状态（0：已结束，1：进行中，2：未开始）',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_type` (`promotion_type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_time` (`start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺优惠活动表';

-- ----------------------------
-- 16. 店铺公告表
-- ----------------------------
DROP TABLE IF EXISTS `shop_announcement`;
CREATE TABLE `shop_announcement` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `title` VARCHAR(100) NOT NULL COMMENT '公告标题',
  `content` TEXT NOT NULL COMMENT '公告内容',
  `announcement_type` TINYINT DEFAULT 1 COMMENT '公告类型（1：通知，2：活动，3：放假，4：其他）',
  `priority` TINYINT DEFAULT 1 COMMENT '优先级（1：普通，2：重要，3：紧急）',
  `publish_time` DATETIME COMMENT '发布时间',
  `expiry_time` DATETIME COMMENT '过期时间',
  `view_count` INT DEFAULT 0 COMMENT '阅读次数',
  `is_top` TINYINT DEFAULT 0 COMMENT '是否置顶（0：否，1：是）',
  `status` TINYINT DEFAULT 0 COMMENT '状态（0：草稿，1：已发布，2：已下架）',
  `created_by` INT COMMENT '创建人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_type` (`announcement_type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_publish_time` (`publish_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺公告表';

-- ----------------------------
-- 17. 店铺消息推送表
-- ----------------------------
DROP TABLE IF EXISTS `shop_notification`;
CREATE TABLE `shop_notification` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `notification_type` TINYINT NOT NULL COMMENT '消息类型（1：预约提醒，2：订单提醒，3：评价提醒，4：系统通知）',
  `title` VARCHAR(100) NOT NULL COMMENT '消息标题',
  `content` TEXT NOT NULL COMMENT '消息内容',
  `target_type` TINYINT COMMENT '目标类型（1：全部，2：指定员工，3：指定岗位）',
  `target_ids` TEXT COMMENT '目标 ID 列表（JSON）',
  `send_method` TINYINT DEFAULT 1 COMMENT '发送方式（1：站内信，2：短信，3：邮件，4：微信）',
  `send_time` DATETIME COMMENT '发送时间',
  `send_status` TINYINT DEFAULT 0 COMMENT '发送状态（0：未发送，1：已发送，2：发送失败）',
  `read_count` INT DEFAULT 0 COMMENT '已读人数',
  `created_by` INT COMMENT '创建人 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_type` (`notification_type`),
  INDEX `idx_send_status` (`send_status`),
  INDEX `idx_send_time` (`send_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺消息推送表';

-- ----------------------------
-- 18. 店铺日统计表
-- ----------------------------
DROP TABLE IF EXISTS `shop_statistics_daily`;
CREATE TABLE `shop_statistics_daily` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `stat_date` DATE NOT NULL COMMENT '统计日期',
  `revenue` DECIMAL(12,2) DEFAULT 0 COMMENT '营收总额',
  `service_revenue` DECIMAL(12,2) DEFAULT 0 COMMENT '服务收入',
  `product_revenue` DECIMAL(12,2) DEFAULT 0 COMMENT '商品收入',
  `order_count` INT DEFAULT 0 COMMENT '订单总数',
  `service_order_count` INT DEFAULT 0 COMMENT '服务订单数',
  `product_order_count` INT DEFAULT 0 COMMENT '商品订单数',
  `appointment_count` INT DEFAULT 0 COMMENT '预约数',
  `customer_count` INT DEFAULT 0 COMMENT '客户数',
  `new_customer_count` INT DEFAULT 0 COMMENT '新增客户数',
  `avg_order_value` DECIMAL(10,2) DEFAULT 0 COMMENT '客单价',
  `refund_count` INT DEFAULT 0 COMMENT '退款数',
  `refund_amount` DECIMAL(12,2) DEFAULT 0 COMMENT '退款金额',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_merchant_date` (`merchant_id`, `stat_date`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_date` (`stat_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺日统计表';

-- ----------------------------
-- 19. 店铺月统计表
-- ----------------------------
DROP TABLE IF EXISTS `shop_statistics_monthly`;
CREATE TABLE `shop_statistics_monthly` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `stat_month` VARCHAR(7) NOT NULL COMMENT '统计月份（YYYY-MM）',
  `revenue` DECIMAL(12,2) DEFAULT 0 COMMENT '营收总额',
  `service_revenue` DECIMAL(12,2) DEFAULT 0 COMMENT '服务收入',
  `product_revenue` DECIMAL(12,2) DEFAULT 0 COMMENT '商品收入',
  `order_count` INT DEFAULT 0 COMMENT '订单总数',
  `service_order_count` INT DEFAULT 0 COMMENT '服务订单数',
  `product_order_count` INT DEFAULT 0 COMMENT '商品订单数',
  `appointment_count` INT DEFAULT 0 COMMENT '预约数',
  `customer_count` INT DEFAULT 0 COMMENT '客户数',
  `new_customer_count` INT DEFAULT 0 COMMENT '新增客户数',
  `avg_order_value` DECIMAL(10,2) DEFAULT 0 COMMENT '客单价',
  `refund_count` INT DEFAULT 0 COMMENT '退款数',
  `refund_amount` DECIMAL(12,2) DEFAULT 0 COMMENT '退款金额',
  `top_service_id` INT COMMENT '最热服务 ID',
  `top_product_id` INT COMMENT '最热商品 ID',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_merchant_month` (`merchant_id`, `stat_month`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_month` (`stat_month`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺月统计表';

-- ----------------------------
-- 20. 店铺年统计表
-- ----------------------------
DROP TABLE IF EXISTS `shop_statistics_yearly`;
CREATE TABLE `shop_statistics_yearly` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `stat_year` INT NOT NULL COMMENT '统计年份',
  `revenue` DECIMAL(12,2) DEFAULT 0 COMMENT '营收总额',
  `service_revenue` DECIMAL(12,2) DEFAULT 0 COMMENT '服务收入',
  `product_revenue` DECIMAL(12,2) DEFAULT 0 COMMENT '商品收入',
  `order_count` INT DEFAULT 0 COMMENT '订单总数',
  `service_order_count` INT DEFAULT 0 COMMENT '服务订单数',
  `product_order_count` INT DEFAULT 0 COMMENT '商品订单数',
  `appointment_count` INT DEFAULT 0 COMMENT '预约数',
  `customer_count` INT DEFAULT 0 COMMENT '客户数',
  `new_customer_count` INT DEFAULT 0 COMMENT '新增客户数',
  `avg_order_value` DECIMAL(10,2) DEFAULT 0 COMMENT '客单价',
  `refund_count` INT DEFAULT 0 COMMENT '退款数',
  `refund_amount` DECIMAL(12,2) DEFAULT 0 COMMENT '退款金额',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY `uk_merchant_year` (`merchant_id`, `stat_year`),
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_year` (`stat_year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='店铺年统计表';

-- ----------------------------
-- 21. 数据预警表
-- ----------------------------
DROP TABLE IF EXISTS `shop_data_warning`;
CREATE TABLE `shop_data_warning` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  `merchant_id` INT NOT NULL COMMENT '商家 ID',
  `warning_type` TINYINT NOT NULL COMMENT '预警类型（1：营收异常，2：订单异常，3：库存预警，4：差评预警）',
  `warning_level` TINYINT NOT NULL COMMENT '预警级别（1：提示，2：警告，3：严重）',
  `warning_title` VARCHAR(100) NOT NULL COMMENT '预警标题',
  `warning_content` TEXT NOT NULL COMMENT '预警内容',
  `warning_value` VARCHAR(255) COMMENT '预警值',
  `threshold_value` VARCHAR(255) COMMENT '阈值',
  `is_handled` TINYINT DEFAULT 0 COMMENT '是否已处理（0：否，1：是）',
  `handled_by` INT COMMENT '处理人 ID',
  `handled_time` DATETIME COMMENT '处理时间',
  `handled_remark` VARCHAR(255) COMMENT '处理说明',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_merchant_id` (`merchant_id`),
  INDEX `idx_type` (`warning_type`),
  INDEX `idx_level` (`warning_level`),
  INDEX `idx_handled` (`is_handled`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据预警表';

-- ----------------------------
-- 初始化数据
-- ----------------------------

-- 插入默认岗位类型
INSERT INTO `shop_position` (`merchant_id`, `position_name`, `position_type`, `position_level`, `status`) VALUES
(1, '店长', 1, 5, 1),
(1, '店员', 2, 1, 1),
(1, '技师', 3, 3, 1),
(1, '兽医', 4, 4, 1),
(1, '美容师', 5, 3, 1),
(1, '训犬师', 6, 3, 1);

-- 插入默认预约规则
INSERT INTO `shop_appointment_rule` (`merchant_id`, `service_id`, `rule_type`, `rule_key`, `rule_value`, `description`, `status`) VALUES
(1, NULL, 1, 'time_slots', '{"slots": ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00"]}', '默认预约时段', 1),
(1, NULL, 2, 'advance_booking', '{"min_hours": 2, "max_days": 30}', '最少提前 2 小时，最多提前 30 天', 1),
(1, NULL, 3, 'cancel_rule', '{"free_cancel_hours": 24, "cancel_fee_rate": 0.5}', '24 小时内取消收取 50% 费用', 1);

-- 插入默认排队规则
INSERT INTO `shop_queue_rule` (`merchant_id`, `max_queue_size`, `call_interval`, `timeout_minutes`, `vip_priority`, `auto_call`, `status`) VALUES
(1, 50, 5, 30, 1, 1, 1);
