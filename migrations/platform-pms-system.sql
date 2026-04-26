-- ============================================================
-- 平台 PMS 系统数据库迁移脚本
-- Platform PMS (Project Management System) Database Migration
-- 
-- 功能：平台管理员综合管理系统
-- - 服务项目管控
-- - 预约全局管理
-- - 运营项目管理
-- - 服务质量管控
--
-- 数据库：MySQL 8.x
-- 编码：UTF-8
-- 执行顺序：可在任意时间执行（使用 IF NOT EXISTS）
-- ============================================================

-- 设置字符集
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 1. pms_service_audit (服务审核表)
-- 用于记录商家提交的服务审核信息
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_service_audit (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '审核 ID',
  service_id INT NOT NULL COMMENT '服务 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  audit_type ENUM('new', 'modify', 'offline') NOT NULL COMMENT '审核类型：new-新增，modify-变更，offline-下架',
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审核状态：pending-待审核，approved-通过，rejected-拒绝',
  reason TEXT COMMENT '审核原因/备注',
  auditor_id INT COMMENT '审核人 ID（平台管理员）',
  audit_time TIMESTAMP NULL COMMENT '审核时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_service_id (service_id),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_auditor_id (auditor_id),
  INDEX idx_status (status),
  INDEX idx_audit_type (audit_type),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_pms_audit_service FOREIGN KEY (service_id) REFERENCES service(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pms_audit_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pms_audit_auditor FOREIGN KEY (auditor_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务审核表';

-- ============================================================
-- 2. pms_service_category (服务分类表)
-- 用于平台统一管理服务分类
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_service_category (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '分类 ID',
  name VARCHAR(100) NOT NULL COMMENT '分类名称',
  parent_id INT DEFAULT 0 COMMENT '父分类 ID（0 为一级分类）',
  level INT DEFAULT 1 COMMENT '分类层级（1-一级，2-二级，...）',
  sort INT DEFAULT 0 COMMENT '排序（数值越小越靠前）',
  icon VARCHAR(255) COMMENT '分类图标 URL',
  status ENUM('enabled', 'disabled') DEFAULT 'enabled' COMMENT '状态：enabled-启用，disabled-禁用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_parent_id (parent_id),
  INDEX idx_level (level),
  INDEX idx_status (status),
  INDEX idx_sort (sort),
  
  -- 外键约束（自引用）
  CONSTRAINT fk_pms_category_parent FOREIGN KEY (parent_id) REFERENCES pms_service_category(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务分类表';

-- ============================================================
-- 3. pms_service_standard (服务标准表)
-- 用于制定和发布服务标准规范
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_service_standard (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '标准 ID',
  category_id INT COMMENT '适用分类 ID',
  service_type VARCHAR(100) NOT NULL COMMENT '服务类型',
  standard_name VARCHAR(255) NOT NULL COMMENT '标准名称',
  content TEXT NOT NULL COMMENT '标准内容',
  version VARCHAR(50) COMMENT '版本号（如 v1.0.0）',
  effective_date DATE COMMENT '生效日期',
  status ENUM('draft', 'published', 'archived') DEFAULT 'draft' COMMENT '状态：draft-草稿，published-已发布，archived-已归档',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_category_id (category_id),
  INDEX idx_service_type (service_type),
  INDEX idx_status (status),
  INDEX idx_effective_date (effective_date),
  
  -- 外键约束
  CONSTRAINT fk_pms_standard_category FOREIGN KEY (category_id) REFERENCES pms_service_category(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务标准表';

-- ============================================================
-- 4. pms_price_guide (定价指导表)
-- 用于制定服务价格指导区间
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_price_guide (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '指导价 ID',
  service_type VARCHAR(100) NOT NULL COMMENT '服务类型',
  city_level VARCHAR(50) COMMENT '城市级别（如一线、二线、三线）',
  min_price DECIMAL(10,2) COMMENT '最低价格',
  max_price DECIMAL(10,2) COMMENT '最高价格',
  guide_price DECIMAL(10,2) COMMENT '指导价格',
  unit VARCHAR(50) COMMENT '计价单位（如次、小时、天）',
  effective_date DATE COMMENT '生效日期',
  status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态：active-有效，inactive-无效',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_service_type (service_type),
  INDEX idx_city_level (city_level),
  INDEX idx_status (status),
  INDEX idx_effective_date (effective_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='定价指导表';

-- ============================================================
-- 5. pms_service_quality_monitor (服务质量监控表)
-- 用于记录和监控商家服务质量数据
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_service_quality_monitor (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '监控 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  service_id INT COMMENT '服务 ID',
  monitor_date DATE NOT NULL COMMENT '监控日期',
  avg_rating DECIMAL(3,2) COMMENT '平均评分（1.00-5.00）',
  total_orders INT COMMENT '总订单数',
  completion_rate DECIMAL(5,2) COMMENT '完成率（百分比）',
  complaint_count INT DEFAULT 0 COMMENT '投诉次数',
  response_time_avg INT COMMENT '平均响应时间（分钟）',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_service_id (service_id),
  INDEX idx_monitor_date (monitor_date),
  INDEX idx_avg_rating (avg_rating),
  
  -- 外键约束
  CONSTRAINT fk_pms_quality_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pms_quality_service FOREIGN KEY (service_id) REFERENCES service(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务质量监控表';

-- ============================================================
-- 6. pms_violation_record (违规记录表)
-- 用于记录和处理商家违规信息
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_violation_record (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '违规 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  service_id INT COMMENT '服务 ID',
  violation_type VARCHAR(100) NOT NULL COMMENT '违规类型',
  description TEXT NOT NULL COMMENT '违规描述',
  evidence TEXT COMMENT '证据（图片 URL、文字描述等）',
  status ENUM('pending', 'investigating', 'penalized', 'closed') DEFAULT 'pending' COMMENT '处理状态：pending-待处理，investigating-调查中，penalized-已处罚，closed-已关闭',
  penalty_type VARCHAR(100) COMMENT '处罚类型（警告、罚款、停业等）',
  penalty_amount DECIMAL(10,2) COMMENT '处罚金额',
  reporter_id INT COMMENT '举报人 ID',
  handler_id INT COMMENT '处理人 ID（平台管理员）',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_service_id (service_id),
  INDEX idx_reporter_id (reporter_id),
  INDEX idx_handler_id (handler_id),
  INDEX idx_status (status),
  INDEX idx_violation_type (violation_type),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_pms_violation_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pms_violation_service FOREIGN KEY (service_id) REFERENCES service(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pms_violation_reporter FOREIGN KEY (reporter_id) REFERENCES user(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_pms_violation_handler FOREIGN KEY (handler_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='违规记录表';

-- ============================================================
-- 7. pms_appointment_exception (预约异常表)
-- 用于记录和处理预约异常情况
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_appointment_exception (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '异常 ID',
  appointment_id INT NOT NULL COMMENT '预约 ID',
  exception_type VARCHAR(100) NOT NULL COMMENT '异常类型（超时未确认、资源冲突、用户投诉等）',
  description TEXT COMMENT '异常描述',
  status ENUM('pending', 'handling', 'resolved', 'ignored') DEFAULT 'pending' COMMENT '处理状态：pending-待处理，handling-处理中，resolved-已解决，ignored-已忽略',
  handler_id INT COMMENT '处理人 ID（平台管理员）',
  handle_result TEXT COMMENT '处理结果',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_appointment_id (appointment_id),
  INDEX idx_handler_id (handler_id),
  INDEX idx_status (status),
  INDEX idx_exception_type (exception_type),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_pms_exception_appointment FOREIGN KEY (appointment_id) REFERENCES appointment(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pms_exception_handler FOREIGN KEY (handler_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='预约异常表';

-- ============================================================
-- 8. pms_resource_schedule (资源排班表)
-- 用于统筹管理全平台资源排班
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_resource_schedule (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '排班 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  resource_type ENUM('staff', 'vet', 'room', 'equipment') NOT NULL COMMENT '资源类型：staff-员工，vet-兽医，room-房间，equipment-设备',
  resource_id INT NOT NULL COMMENT '资源 ID',
  schedule_date DATE NOT NULL COMMENT '排班日期',
  start_time TIME NOT NULL COMMENT '开始时间',
  end_time TIME NOT NULL COMMENT '结束时间',
  status ENUM('available', 'booked', 'unavailable') DEFAULT 'available' COMMENT '状态：available-可用，booked-已预订，unavailable-不可用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_resource_type (resource_type),
  INDEX idx_schedule_date (schedule_date),
  INDEX idx_status (status),
  
  -- 外键约束
  CONSTRAINT fk_pms_schedule_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资源排班表';

-- ============================================================
-- 9. pms_operation_project (运营项目表)
-- 用于管理平台运营活动和项目
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_operation_project (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '项目 ID',
  project_name VARCHAR(255) NOT NULL COMMENT '项目名称',
  project_type ENUM('promotion', 'activity', 'cooperation') NOT NULL COMMENT '项目类型：promotion-推广，activity-活动，cooperation-合作',
  description TEXT COMMENT '项目描述',
  start_date DATE NOT NULL COMMENT '开始日期',
  end_date DATE NOT NULL COMMENT '结束日期',
  budget DECIMAL(12,2) COMMENT '预算',
  target_audience TEXT COMMENT '目标受众',
  expected_result TEXT COMMENT '预期结果',
  actual_result TEXT COMMENT '实际结果',
  status ENUM('planning', 'ongoing', 'completed', 'cancelled') DEFAULT 'planning' COMMENT '状态：planning-计划中，ongoing-进行中，completed-已完成，cancelled-已取消',
  manager_id INT COMMENT '负责人 ID（平台管理员）',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_project_type (project_type),
  INDEX idx_status (status),
  INDEX idx_manager_id (manager_id),
  INDEX idx_start_date (start_date),
  INDEX idx_end_date (end_date),
  
  -- 外键约束
  CONSTRAINT fk_pms_project_manager FOREIGN KEY (manager_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='运营项目表';

-- ============================================================
-- 10. pms_project_task (项目任务表)
-- 用于管理运营项目的具体任务
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_project_task (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '任务 ID',
  project_id INT NOT NULL COMMENT '项目 ID',
  task_name VARCHAR(255) NOT NULL COMMENT '任务名称',
  description TEXT COMMENT '任务描述',
  assignee_id INT COMMENT '执行人 ID（平台管理员）',
  due_date DATE COMMENT '截止日期',
  status ENUM('pending', 'in_progress', 'completed', 'blocked') DEFAULT 'pending' COMMENT '状态：pending-待处理，in_progress-进行中，completed-已完成，blocked-已阻塞',
  priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium' COMMENT '优先级：low-低，medium-中，high-高，urgent-紧急',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_project_id (project_id),
  INDEX idx_assignee_id (assignee_id),
  INDEX idx_status (status),
  INDEX idx_priority (priority),
  INDEX idx_due_date (due_date),
  
  -- 外键约束
  CONSTRAINT fk_pms_task_project FOREIGN KEY (project_id) REFERENCES pms_operation_project(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pms_task_assignee FOREIGN KEY (assignee_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='项目任务表';

-- ============================================================
-- 11. pms_project_metrics (项目指标表)
-- 用于记录运营项目的各项指标数据
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_project_metrics (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '指标 ID',
  project_id INT NOT NULL COMMENT '项目 ID',
  metric_date DATE NOT NULL COMMENT '指标日期',
  metric_name VARCHAR(100) NOT NULL COMMENT '指标名称（如参与人数、转化率、ROI 等）',
  metric_value DECIMAL(20,2) COMMENT '指标值',
  unit VARCHAR(50) COMMENT '单位',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_project_id (project_id),
  INDEX idx_metric_date (metric_date),
  INDEX idx_metric_name (metric_name),
  
  -- 外键约束
  CONSTRAINT fk_pms_metrics_project FOREIGN KEY (project_id) REFERENCES pms_operation_project(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='项目指标表';

-- ============================================================
-- 12. pms_service_training (服务培训表)
-- 用于管理平台服务培训项目
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_service_training (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '培训 ID',
  training_name VARCHAR(255) NOT NULL COMMENT '培训名称',
  training_type VARCHAR(100) COMMENT '培训类型（如技能培训、服务规范、产品知识等）',
  content TEXT COMMENT '培训内容',
  trainer VARCHAR(100) COMMENT '培训讲师',
  target_audience TEXT COMMENT '培训对象',
  start_time DATETIME COMMENT '开始时间',
  end_time DATETIME COMMENT '结束时间',
  status ENUM('planned', 'ongoing', 'completed', 'cancelled') DEFAULT 'planned' COMMENT '状态：planned-计划中，ongoing-进行中，completed-已完成，cancelled-已取消',
  materials TEXT COMMENT '培训资料（URL 或文件路径）',
  assessment_method TEXT COMMENT '考核方式',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_training_type (training_type),
  INDEX idx_status (status),
  INDEX idx_start_time (start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='服务培训表';

-- ============================================================
-- 13. pms_training_record (培训记录表)
-- 用于记录商家参与培训的情况
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_training_record (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '培训记录 ID',
  training_id INT NOT NULL COMMENT '培训 ID',
  merchant_id INT NOT NULL COMMENT '商家 ID',
  participant_name VARCHAR(100) COMMENT '参与人姓名',
  attendance ENUM('present', 'absent', 'late') DEFAULT 'present' COMMENT '出勤状态：present-出席，absent-缺席，late-迟到',
  score DECIMAL(5,2) COMMENT '考核分数',
  feedback TEXT COMMENT '反馈',
  completed_at TIMESTAMP NULL COMMENT '完成时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  
  -- 索引
  INDEX idx_training_id (training_id),
  INDEX idx_merchant_id (merchant_id),
  INDEX idx_attendance (attendance),
  INDEX idx_score (score),
  
  -- 外键约束
  CONSTRAINT fk_pms_record_training FOREIGN KEY (training_id) REFERENCES pms_service_training(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pms_record_merchant FOREIGN KEY (merchant_id) REFERENCES merchant(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='培训记录表';

-- ============================================================
-- 14. pms_improvement_suggestion (优化建议表)
-- 用于收集和管理系统优化建议
-- ============================================================
CREATE TABLE IF NOT EXISTS pms_improvement_suggestion (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '建议 ID',
  suggestion_type ENUM('service', 'process', 'product', 'other') NOT NULL COMMENT '建议类型：service-服务，process-流程，product-产品，other-其他',
  target_id INT COMMENT '目标对象 ID（如服务 ID、商家 ID 等）',
  title VARCHAR(255) NOT NULL COMMENT '建议标题',
  content TEXT NOT NULL COMMENT '建议内容',
  source ENUM('system', 'user', 'merchant', 'admin') DEFAULT 'system' COMMENT '来源：system-系统，user-用户，merchant-商家，admin-管理员',
  source_id INT COMMENT '来源 ID',
  status ENUM('pending', 'reviewing', 'adopted', 'rejected') DEFAULT 'pending' COMMENT '状态：pending-待处理，reviewing-审核中，adopted-已采纳，rejected-已拒绝',
  priority ENUM('low', 'medium', 'high') DEFAULT 'medium' COMMENT '优先级：low-低，medium-中，high-高',
  handler_id INT COMMENT '处理人 ID（平台管理员）',
  handle_result TEXT COMMENT '处理结果',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  
  -- 索引
  INDEX idx_suggestion_type (suggestion_type),
  INDEX idx_source (source),
  INDEX idx_status (status),
  INDEX idx_priority (priority),
  INDEX idx_handler_id (handler_id),
  INDEX idx_created_at (created_at),
  
  -- 外键约束
  CONSTRAINT fk_pms_suggestion_handler FOREIGN KEY (handler_id) REFERENCES admin(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='优化建议表';

-- 恢复外键约束检查
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 基础数据插入
-- ============================================================

-- ============================================================
-- 插入基础服务分类数据
-- ============================================================
INSERT INTO pms_service_category (name, parent_id, level, sort, icon, status) VALUES
('宠物服务', 0, 1, 1, '/icons/pet-service.svg', 'enabled'),
('宠物美容', 0, 1, 2, '/icons/pet-grooming.svg', 'enabled'),
('宠物医疗', 0, 1, 3, '/icons/pet-medical.svg', 'enabled'),
('宠物寄养', 0, 1, 4, '/icons/pet-boarding.svg', 'enabled'),
('宠物训练', 0, 1, 5, '/icons/pet-training.svg', 'enabled'),
('宠物洗护', 0, 1, 6, '/icons/pet-bathing.svg', 'enabled'),
('宠物殡葬', 0, 1, 7, '/icons/pet-funeral.svg', 'enabled'),
('其他服务', 0, 1, 8, '/icons/other-service.svg', 'enabled');

-- 插入二级分类（宠物美容的子分类）
INSERT INTO pms_service_category (name, parent_id, level, sort, icon, status) VALUES
('精致洗护', 2, 2, 1, '/icons/bathing.svg', 'enabled'),
('毛发修剪', 2, 2, 2, '/icons/haircut.svg', 'enabled'),
('造型设计', 2, 2, 3, '/icons/styling.svg', 'enabled'),
('SPA 护理', 2, 2, 4, '/icons/spa.svg', 'enabled'),
('指甲修剪', 2, 2, 5, '/icons/nail-care.svg', 'enabled'),
('牙齿清洁', 2, 2, 6, '/icons/dental-care.svg', 'enabled');

-- 插入二级分类（宠物医疗的子分类）
INSERT INTO pms_service_category (name, parent_id, level, sort, icon, status) VALUES
('疾病诊疗', 3, 2, 1, '/icons/diagnosis.svg', 'enabled'),
('疫苗接种', 3, 2, 2, '/icons/vaccine.svg', 'enabled'),
('绝育手术', 3, 2, 3, '/icons/surgery.svg', 'enabled'),
('健康检查', 3, 2, 4, '/icons/checkup.svg', 'enabled'),
('急诊服务', 3, 2, 5, '/icons/emergency.svg', 'enabled'),
('住院治疗', 3, 2, 6, '/icons/hospitalization.svg', 'enabled');

-- 插入二级分类（宠物寄养的子分类）
INSERT INTO pms_service_category (name, parent_id, level, sort, icon, status) VALUES
('日托服务', 4, 2, 1, '/icons/daycare.svg', 'enabled'),
('短期寄养', 4, 2, 2, '/icons/short-boarding.svg', 'enabled'),
('长期寄养', 4, 2, 3, '/icons/long-boarding.svg', 'enabled'),
('VIP 套房', 4, 2, 4, '/icons/vip-boarding.svg', 'enabled');

-- 插入二级分类（宠物训练的子分类）
INSERT INTO pms_service_category (name, parent_id, level, sort, icon, status) VALUES
('基础服从训练', 5, 2, 1, '/icons/basic-training.svg', 'enabled'),
('行为矫正训练', 5, 2, 2, '/icons/behavior-training.svg', 'enabled'),
('技能训练', 5, 2, 3, '/icons/skill-training.svg', 'enabled'),
('赛级训练', 5, 2, 4, '/icons/competition-training.svg', 'enabled');

-- ============================================================
-- 插入基础服务标准模板
-- ============================================================

-- 宠物美容服务标准
INSERT INTO pms_service_standard (category_id, service_type, standard_name, content, version, effective_date, status) VALUES
(2, 'grooming', '宠物美容服务标准规范', 
'一、服务前准备\n1. 确认宠物基本信息（品种、年龄、健康状况）\n2. 与宠物主人沟通服务需求和注意事项\n3. 检查美容工具设备的清洁和消毒情况\n\n二、服务流程\n1. 宠物健康状态检查\n2. 基础清洁（洗澡、吹干）\n3. 毛发梳理\n4. 指甲修剪\n5. 耳朵清洁\n6. 毛发修剪造型\n7. 最后整理和检查\n\n三、服务质量要求\n1. 毛发修剪整齐，无明显的参差不齐\n2. 指甲修剪适当，不伤及血线\n3. 耳朵清洁干净，无异味\n4. 宠物在整个过程中无明显不适\n5. 服务态度良好，耐心细致\n\n四、安全注意事项\n1. 使用专业美容工具，定期消毒\n2. 对易激惹的宠物采取适当防护措施\n3. 发现宠物异常情况及时告知主人\n4. 操作过程中避免伤害宠物', 
'v1.0.0', '2026-01-01', 'published'),

(2, 'grooming', '宠物洗澡服务标准规范', 
'一、水温控制\n1. 水温保持在 35-38 摄氏度\n2. 根据季节和宠物体型适当调整\n\n二、洗浴用品\n1. 使用宠物专用洗浴用品\n2. 根据宠物毛发类型选择合适的香波\n3. 禁止使用人用洗浴用品\n\n三、洗澡流程\n1. 梳理毛发，去除打结\n2. 充分淋湿毛发\n3. 涂抹香波并轻柔按摩\n4. 彻底冲洗干净\n5. 使用护毛素（如需要）\n6. 彻底吹干毛发\n\n四、注意事项\n1. 避免水进入耳朵和眼睛\n2. 洗澡时间不宜过长\n3. 确保彻底吹干，防止感冒\n4. 观察宠物皮肤状况，发现异常及时告知', 
'v1.0.0', '2026-01-01', 'published');

-- 宠物医疗服务标准
INSERT INTO pms_service_standard (category_id, service_type, standard_name, content, version, effective_date, status) VALUES
(3, 'medical', '宠物诊疗服务标准规范', 
'一、接诊流程\n1. 询问病史和症状\n2. 进行基础体格检查\n3. 必要时建议辅助检查\n4. 做出初步诊断\n5. 制定治疗方案\n6. 向主人说明病情和治疗方案\n\n二、诊疗规范\n1. 使用合格的诊疗设备\n2. 严格执行无菌操作\n3. 规范书写病历\n4. 合理用药，避免过度医疗\n5. 详细告知用药方法和注意事项\n\n三、医疗服务质量\n1. 诊断准确率达到行业标准\n2. 治疗有效率达到行业标准\n3. 医疗纠纷处理及时\n4. 定期参加继续教育培训\n\n四、医疗安全\n1. 严格执行消毒隔离制度\n2. 医疗废物规范处理\n3. 建立医疗风险评估机制\n4. 购买医疗责任保险', 
'v1.0.0', '2026-01-01', 'published'),

(3, 'vaccine', '宠物疫苗接种服务规范', 
'一、疫苗管理\n1. 从正规渠道采购疫苗\n2. 严格按照要求储存和运输\n3. 建立疫苗出入库台账\n4. 定期检查疫苗有效期\n\n二、接种前检查\n1. 确认宠物年龄符合接种要求\n2. 进行基础健康检查\n3. 询问既往病史和过敏史\n4. 确认接种时间间隔符合要求\n\n三、接种流程\n1. 核对疫苗信息和宠物信息\n2. 选择正确的接种部位和方法\n3. 严格执行无菌操作\n4. 接种后观察 15-30 分钟\n5. 发放免疫证明\n\n四、不良反应处理\n1. 告知主人可能的不良反应\n2. 建立不良反应记录\n3. 出现严重反应及时处理并上报', 
'v1.0.0', '2026-01-01', 'published');

-- 宠物寄养服务标准
INSERT INTO pms_service_standard (category_id, service_type, standard_name, content, version, effective_date, status) VALUES
(4, 'boarding', '宠物寄养服务标准规范', 
'一、寄养环境要求\n1. 寄养场所通风良好，采光充足\n2. 温度控制在适宜范围（18-26 摄氏度）\n3. 定期清洁消毒，保持环境卫生\n4. 不同种类的宠物分区寄养\n5. 设置独立隔离区\n\n二、入住流程\n1. 登记宠物基本信息\n2. 检查宠物健康状况\n3. 确认免疫证明在有效期内\n4. 签订寄养协议\n5. 了解宠物生活习惯和特殊需求\n\n三、日常护理\n1. 定时定量喂食\n2. 保证充足清洁的饮用水\n3. 每日清理排泄物\n4. 适当运动和活动\n5. 观察宠物精神状态和食欲\n\n四、安全管理\n1. 寄养笼舍牢固可靠\n2. 防止宠物逃脱\n3. 监控设备全覆盖\n4. 制定应急预案\n5. 购买寄养责任保险', 
'v1.0.0', '2026-01-01', 'published');

-- 宠物训练服务标准
INSERT INTO pms_service_standard (category_id, service_type, standard_name, content, version, effective_date, status) VALUES
(5, 'training', '宠物训练服务标准规范', 
'一、训练前评估\n1. 了解宠物基本信息和性格特点\n2. 评估宠物现有行为问题\n3. 与主人沟通训练目标和期望\n4. 制定个性化训练方案\n\n二、训练原则\n1. 采用正向强化训练法\n2. 禁止体罚和虐待\n3. 循序渐进，不急于求成\n4. 保持训练的一致性和连贯性\n5. 尊重宠物个体差异\n\n三、训练内容\n1. 基础服从训练（坐下、等待、过来等）\n2. 行为习惯训练（定点排便、不扑人等）\n3. 社会化训练\n4. 特殊技能训练（根据需求）\n\n四、训练效果评估\n1. 定期进行训练效果评估\n2. 向主人反馈训练进展\n3. 提供家庭训练指导\n4. 提供训练后跟踪服务', 
'v1.0.0', '2026-01-01', 'published');

-- ============================================================
-- 插入基础定价指导数据（示例数据）
-- ============================================================

INSERT INTO pms_price_guide (service_type, city_level, min_price, max_price, guide_price, unit, effective_date, status) VALUES
('grooming_basic', '一线', 80.00, 200.00, 120.00, '次', '2026-01-01', 'active'),
('grooming_basic', '二线', 60.00, 150.00, 90.00, '次', '2026-01-01', 'active'),
('grooming_basic', '三线', 50.00, 120.00, 70.00, '次', '2026-01-01', 'active'),
('grooming_deluxe', '一线', 200.00, 500.00, 300.00, '次', '2026-01-01', 'active'),
('grooming_deluxe', '二线', 150.00, 400.00, 240.00, '次', '2026-01-01', 'active'),
('grooming_deluxe', '三线', 120.00, 300.00, 180.00, '次', '2026-01-01', 'active'),
('medical_checkup', '一线', 100.00, 300.00, 180.00, '次', '2026-01-01', 'active'),
('medical_checkup', '二线', 80.00, 250.00, 150.00, '次', '2026-01-01', 'active'),
('vaccine_basic', '一线', 80.00, 150.00, 100.00, '针', '2026-01-01', 'active'),
('vaccine_basic', '二线', 60.00, 120.00, 80.00, '针', '2026-01-01', 'active'),
('boarding_daily', '一线', 80.00, 200.00, 120.00, '天', '2026-01-01', 'active'),
('boarding_daily', '二线', 60.00, 150.00, 90.00, '天', '2026-01-01', 'active'),
('training_basic', '一线', 200.00, 500.00, 300.00, '课时', '2026-01-01', 'active'),
('training_basic', '二线', 150.00, 400.00, 240.00, '课时', '2026-01-01', 'active');

-- ============================================================
-- 脚本完成提示
-- ============================================================
SELECT '平台 PMS 系统数据库迁移完成！' AS migration_status,
       '共创建 14 张表，插入基础分类数据和服务标准模板' AS migration_details;
