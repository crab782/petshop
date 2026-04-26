# 平台管理系统 (PMS) 规格说明书

## Why
为平台管理员提供一个综合性的管理系统，实现对全平台服务项目、预约、运营项目和服务质量的统一管控，提升平台运营效率和服务质量。

## What Changes
- **新增平台 PMS 主页面**：作为 PMS 系统的入口和仪表盘
- **服务项目管控模块**：服务审核、分类管理、标准制定、质量监控、违规处理
- **预约全局管理模块**：数据汇总、异常处理、资源统筹、体验优化
- **运营项目管理模块**：活动策划、执行监控、效果统计
- **服务质量管控模块**：评价汇总、质量评分、异常处理、培训管理
- **后端 API 接口**：完整的 CRUD 和统计分析接口
- **数据库表结构**：新增必要的业务表
- **前端路由和菜单**：在平台端左侧菜单添加 PMS 入口

## Impact
- **受影响的功能**：平台端首页、菜单系统、权限管理
- **受影响的代码**：
  - 后端：新增 PMS 相关 Controller、Service、Entity、Mapper
  - 前端：新增 PMS 相关页面组件、API 调用模块、路由配置
  - 数据库：新增业务表
- **依赖关系**：依赖现有的用户管理、商家管理、服务管理等基础功能

## ADDED Requirements

### Requirement: 服务项目管控
系统 SHALL 提供以下功能：
- 全平台服务项目审核（新增服务审核、服务变更审核）
- 服务分类管理（分类 CRUD、层级管理）
- 服务标准制定（服务流程、服务规范）
- 定价指导制定（价格区间、指导价设置）
- 服务质量监控（实时监控、异常预警）
- 违规服务处理（举报处理、违规记录、处罚）
- 服务优化建议（数据分析、改进建议）

#### Scenario: 服务审核流程
- **WHEN** 商家提交新服务或服务变更
- **THEN** 平台管理员可在 PMS 系统中查看并审核
- **THEN** 审核通过后服务才能上架

### Requirement: 预约全局管理
系统 SHALL 提供以下功能：
- 全平台预约数据汇总（实时数据、历史数据）
- 预约监控（预约量、完成率、取消率）
- 预约异常处理（超时未确认、资源冲突）
- 资源统筹（技师/兽医/店铺资源分配）
- 预约体验优化（等待时间分析、满意度分析）

#### Scenario: 预约异常处理
- **WHEN** 预约超过 30 分钟未被商家确认
- **THEN** 系统在异常列表中显示并提醒管理员
- **THEN** 管理员可介入协调处理

### Requirement: 运营项目管理
系统 SHALL 提供以下功能：
- 平台运营活动策划（活动创建、规则设置）
- 推广项目管理（推广渠道、预算管理）
- 合作项目管理（合作伙伴、合作内容）
- 项目执行监控（进度跟踪、数据监控）
- 效果统计分析（参与人数、转化率、ROI）
- 项目复盘优化（总结报告、改进建议）

#### Scenario: 运营活动管理
- **WHEN** 管理员创建促销活动
- **THEN** 设置活动时间、参与条件、优惠力度
- **THEN** 系统自动统计活动效果数据

### Requirement: 服务质量管控
系统 SHALL 提供以下功能：
- 全平台服务评价汇总（按商家、服务类型、时间）
- 用户反馈汇总（投诉、建议、表扬）
- 服务质量评分（多维度评分、排名）
- 服务异常处理（投诉处理、纠纷调解）
- 服务标准优化（基于数据分析优化标准）
- 店铺服务培训（培训计划、培训资料、考核）

#### Scenario: 服务质量评分
- **WHEN** 每月 1 号
- **THEN** 系统自动计算各商家上月服务质量评分
- **THEN** 生成评分报告并通知相关商家

### Requirement: PMS 系统入口
系统 SHALL 提供：
- 在平台端首页左侧菜单添加"PMS 管理"入口
- 点击后进入 PMS 主页面
- PMS 主页展示各模块入口和关键数据概览

## MODIFIED Requirements

### Requirement: 平台端菜单系统
**修改内容**：
- 在左侧菜单添加一级菜单项"PMS 管理"
- 子菜单包括：
  - PMS 首页
  - 服务项目管控（包含 5 个子菜单）
  - 预约全局管理（包含 4 个子菜单）
  - 运营项目管理（包含 4 个子菜单）
  - 服务质量管控（包含 5 个子菜单）

### Requirement: 平台管理员权限
**修改内容**：
- 添加 PMS 相关权限点
- 平台管理员默认拥有 PMS 所有权限

## REMOVED Requirements
无

## 数据库表结构

### 新增表

#### 1. pms_service_audit (服务审核表)
```sql
CREATE TABLE pms_service_audit (
  id INT PRIMARY KEY AUTO_INCREMENT,
  service_id INT NOT NULL,
  merchant_id INT NOT NULL,
  audit_type ENUM('new', 'modify', 'offline') NOT NULL,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  reason TEXT,
  auditor_id INT,
  audit_time TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (service_id) REFERENCES service(id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id),
  FOREIGN KEY (auditor_id) REFERENCES admin(id)
);
```

#### 2. pms_service_category (服务分类表)
```sql
CREATE TABLE pms_service_category (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  parent_id INT DEFAULT 0,
  level INT DEFAULT 1,
  sort INT DEFAULT 0,
  icon VARCHAR(255),
  status ENUM('enabled', 'disabled') DEFAULT 'enabled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 3. pms_service_standard (服务标准表)
```sql
CREATE TABLE pms_service_standard (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category_id INT,
  service_type VARCHAR(100) NOT NULL,
  standard_name VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  version VARCHAR(50),
  effective_date DATE,
  status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 4. pms_price_guide (定价指导表)
```sql
CREATE TABLE pms_price_guide (
  id INT PRIMARY KEY AUTO_INCREMENT,
  service_type VARCHAR(100) NOT NULL,
  city_level VARCHAR(50),
  min_price DECIMAL(10,2),
  max_price DECIMAL(10,2),
  guide_price DECIMAL(10,2),
  unit VARCHAR(50),
  effective_date DATE,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 5. pms_service_quality_monitor (服务质量监控表)
```sql
CREATE TABLE pms_service_quality_monitor (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL,
  service_id INT,
  monitor_date DATE NOT NULL,
  avg_rating DECIMAL(3,2),
  total_orders INT,
  completion_rate DECIMAL(5,2),
  complaint_count INT,
  response_time_avg INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (merchant_id) REFERENCES merchant(id),
  FOREIGN KEY (service_id) REFERENCES service(id)
);
```

#### 6. pms_violation_record (违规记录表)
```sql
CREATE TABLE pms_violation_record (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL,
  service_id INT,
  violation_type VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  evidence TEXT,
  status ENUM('pending', 'investigating', 'penalized', 'closed') DEFAULT 'pending',
  penalty_type VARCHAR(100),
  penalty_amount DECIMAL(10,2),
  reporter_id INT,
  handler_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (merchant_id) REFERENCES merchant(id),
  FOREIGN KEY (service_id) REFERENCES service(id),
  FOREIGN KEY (reporter_id) REFERENCES user(id),
  FOREIGN KEY (handler_id) REFERENCES admin(id)
);
```

#### 7. pms_appointment_exception (预约异常表)
```sql
CREATE TABLE pms_appointment_exception (
  id INT PRIMARY KEY AUTO_INCREMENT,
  appointment_id INT NOT NULL,
  exception_type VARCHAR(100) NOT NULL,
  description TEXT,
  status ENUM('pending', 'handling', 'resolved', 'ignored') DEFAULT 'pending',
  handler_id INT,
  handle_result TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (appointment_id) REFERENCES appointment(id),
  FOREIGN KEY (handler_id) REFERENCES admin(id)
);
```

#### 8. pms_resource_schedule (资源排班表)
```sql
CREATE TABLE pms_resource_schedule (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL,
  resource_type ENUM('staff', 'vet', 'room', 'equipment') NOT NULL,
  resource_id INT NOT NULL,
  schedule_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status ENUM('available', 'booked', 'unavailable') DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
);
```

#### 9. pms_operation_project (运营项目表)
```sql
CREATE TABLE pms_operation_project (
  id INT PRIMARY KEY AUTO_INCREMENT,
  project_name VARCHAR(255) NOT NULL,
  project_type ENUM('promotion', 'activity', 'cooperation') NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  budget DECIMAL(12,2),
  target_audience TEXT,
  expected_result TEXT,
  actual_result TEXT,
  status ENUM('planning', 'ongoing', 'completed', 'cancelled') DEFAULT 'planning',
  manager_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (manager_id) REFERENCES admin(id)
);
```

#### 10. pms_project_task (项目任务表)
```sql
CREATE TABLE pms_project_task (
  id INT PRIMARY KEY AUTO_INCREMENT,
  project_id INT NOT NULL,
  task_name VARCHAR(255) NOT NULL,
  description TEXT,
  assignee_id INT,
  due_date DATE,
  status ENUM('pending', 'in_progress', 'completed', 'blocked') DEFAULT 'pending',
  priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES pms_operation_project(id),
  FOREIGN KEY (assignee_id) REFERENCES admin(id)
);
```

#### 11. pms_project_metrics (项目指标表)
```sql
CREATE TABLE pms_project_metrics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  project_id INT NOT NULL,
  metric_date DATE NOT NULL,
  metric_name VARCHAR(100) NOT NULL,
  metric_value DECIMAL(20,2),
  unit VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES pms_operation_project(id)
);
```

#### 12. pms_service_training (服务培训表)
```sql
CREATE TABLE pms_service_training (
  id INT PRIMARY KEY AUTO_INCREMENT,
  training_name VARCHAR(255) NOT NULL,
  training_type VARCHAR(100),
  content TEXT,
  trainer VARCHAR(100),
  target_audience TEXT,
  start_time DATETIME,
  end_time DATETIME,
  status ENUM('planned', 'ongoing', 'completed', 'cancelled') DEFAULT 'planned',
  materials TEXT,
  assessment_method TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 13. pms_training_record (培训记录表)
```sql
CREATE TABLE pms_training_record (
  id INT PRIMARY KEY AUTO_INCREMENT,
  training_id INT NOT NULL,
  merchant_id INT NOT NULL,
  participant_name VARCHAR(100),
  attendance ENUM('present', 'absent', 'late') DEFAULT 'present',
  score DECIMAL(5,2),
  feedback TEXT,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (training_id) REFERENCES pms_service_training(id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
);
```

#### 14. pms_improvement_suggestion (优化建议表)
```sql
CREATE TABLE pms_improvement_suggestion (
  id INT PRIMARY KEY AUTO_INCREMENT,
  suggestion_type ENUM('service', 'process', 'product', 'other') NOT NULL,
  target_id INT,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  source ENUM('system', 'user', 'merchant', 'admin') DEFAULT 'system',
  source_id INT,
  status ENUM('pending', 'reviewing', 'adopted', 'rejected') DEFAULT 'pending',
  priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
  handler_id INT,
  handle_result TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (handler_id) REFERENCES admin(id)
);
```
