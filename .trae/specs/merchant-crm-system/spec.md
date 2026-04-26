# 商家端 CRM 系统规范

## Why
为商家提供完整的客户关系管理（CRM）系统，帮助商家进行店铺管理、客户管理、会员管理、营销管理、客户服务和复购管理，提升商家运营效率和客户满意度。

## What Changes
- **新增数据库表**：创建 CRM 相关的数据库表（客户、会员、营销、服务记录等）
- **新增后端 API**：实现 CRM 各模块的 RESTful API 接口
- **新增前端页面**：在商家端左侧菜单添加 CRM 入口，实现完整的 CRM 管理界面
- **集成现有系统**：与现有用户、订单、评价系统数据联动

## Impact
- **Affected specs**: 商家端页面功能模块、数据库表结构、API 接口规范
- **Affected code**: 
  - 后端：新增 entity、mapper、service、controller 层
  - 前端：新增 CRM 相关页面组件和路由
  - 数据库：新增 7 张 CRM 相关表

## ADDED Requirements

### Requirement 1: 客户管理模块
系统 SHALL 提供客户信息管理功能，包括：
- 客户信息归档（到店客户、线上客户自动归档）
- 客户标签分类（支持自定义标签）
- 客户画像分析（消费习惯、偏好分析）
- 客户需求记录
- 客户跟进记录（跟进时间、内容、结果）

#### Scenario: 客户自动归档
- **WHEN** 用户完成预约或订单
- **THEN** 系统自动创建客户记录并关联商家
- **AND** 标记客户来源（到店/线上）

### Requirement 2: 会员管理模块
系统 SHALL 提供店铺自有会员体系：
- 会员等级管理（普通会员、银卡会员、金卡会员、钻石会员）
- 会员积分管理（积分获取、消费、过期）
- 会员权益配置（折扣、优先预约、生日礼包）
- 会员续费管理
- 会员召回（流失会员激活）
- 会员流失预警（基于消费频率分析）

#### Scenario: 会员等级自动升级
- **WHEN** 会员消费金额或次数达到升级条件
- **THEN** 系统自动升级会员等级
- **AND** 发送升级通知

### Requirement 3: 营销管理模块
系统 SHALL 提供精准营销和活动管理：
- 优惠券管理（创建、发放、统计）
- 满减活动配置
- 折扣活动配置
- 拼团活动设置
- 秒杀活动设置
- 营销效果统计（核销率、转化率、ROI）
- 营销方案优化建议

#### Scenario: 创建优惠券活动
- **WHEN** 商家创建优惠券
- **THEN** 设置面额、使用门槛、有效期、发放数量
- **AND** 可指定适用商品或服务
- **AND** 可选择发放给特定客户群体

### Requirement 4: 客户服务模块
系统 SHALL 提供客户服务管理：
- 客户咨询管理（在线咨询、留言）
- 投诉处理（投诉接收、处理、反馈）
- 服务记录归档
- 客户满意度调查
- 客户评价管理（查看、回复）
- 客户纠纷处理

#### Scenario: 处理客户投诉
- **WHEN** 客户提交投诉
- **THEN** 商家收到通知
- **AND** 记录投诉内容、处理过程、处理结果
- **AND** 客户可对处理结果评价

### Requirement 5: 复购管理模块
系统 SHALL 提供复购管理功能：
- 客户复购提醒（基于消费周期）
- 复购优惠活动
- 复购数据分析（复购率、复购周期）
- 复购方案制定
- 老客户转介绍奖励（推荐有礼）

#### Scenario: 复购提醒
- **WHEN** 客户消费周期接近平均复购周期
- **THEN** 系统自动生成复购提醒
- **AND** 可发送优惠券或短信提醒

## MODIFIED Requirements

### Requirement: 商家端首页布局
- **修改**：在商家端左侧菜单添加"CRM 管理"菜单项
- **子菜单**：客户管理、会员管理、营销管理、客户服务、复购管理

### Requirement: 数据库表结构
- **新增表**：
  1. `crm_customer` - 客户信息表
  2. `crm_customer_tag` - 客户标签表
  3. `crm_customer_followup` - 客户跟进记录表
  4. `crm_member` - 会员信息表
  5. `crm_member_level` - 会员等级表
  6. `crm_marketing_campaign` - 营销活动表
  7. `crm_coupon` - 优惠券表
  8. `crm_coupon_instance` - 优惠券实例表（客户领取的券）
  9. `crm_service_request` - 客户服务请求表
  10. `crm_satisfaction_survey` - 满意度调查表
  11. `crm_referral` - 客户推荐记录表

## REMOVED Requirements
无

## 数据库表详细设计

### 1. crm_customer (客户信息表)
```sql
CREATE TABLE crm_customer (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL COMMENT '商家 ID',
  user_id INT COMMENT '关联用户 ID（线上客户）',
  customer_type ENUM('offline', 'online') NOT NULL COMMENT '客户类型：到店/线上',
  name VARCHAR(50) COMMENT '客户姓名',
  phone VARCHAR(20) COMMENT '联系电话',
  email VARCHAR(100) COMMENT '邮箱',
  gender ENUM('male', 'female', 'unknown') DEFAULT 'unknown' COMMENT '性别',
  birthday DATE COMMENT '生日',
  avatar VARCHAR(255) COMMENT '头像',
  total_consumption DECIMAL(10,2) DEFAULT 0 COMMENT '累计消费金额',
  total_orders INT DEFAULT 0 COMMENT '累计订单数',
  last_visit_date DATETIME COMMENT '最后到店时间',
  source VARCHAR(50) COMMENT '客户来源',
  status ENUM('active', 'inactive', 'blacklisted') DEFAULT 'active' COMMENT '状态',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_merchant (merchant_id),
  INDEX idx_user (user_id),
  INDEX idx_phone (phone),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
);
```

### 2. crm_customer_tag (客户标签表)
```sql
CREATE TABLE crm_customer_tag (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL COMMENT '商家 ID',
  tag_name VARCHAR(50) NOT NULL COMMENT '标签名称',
  tag_color VARCHAR(20) COMMENT '标签颜色',
  sort INT DEFAULT 0 COMMENT '排序',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_merchant (merchant_id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
);

CREATE TABLE crm_customer_tag_relation (
  id INT PRIMARY KEY AUTO_INCREMENT,
  customer_id INT NOT NULL,
  tag_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_customer_tag (customer_id, tag_id),
  FOREIGN KEY (customer_id) REFERENCES crm_customer(id),
  FOREIGN KEY (tag_id) REFERENCES crm_customer_tag(id)
);
```

### 3. crm_customer_followup (客户跟进记录表)
```sql
CREATE TABLE crm_customer_followup (
  id INT PRIMARY KEY AUTO_INCREMENT,
  customer_id INT NOT NULL,
  merchant_id INT NOT NULL,
  followup_type ENUM('phone', 'wechat', 'sms', 'visit', 'other') COMMENT '跟进方式',
  content TEXT COMMENT '跟进内容',
  next_followup_date DATETIME COMMENT '下次跟进时间',
  result VARCHAR(255) COMMENT '跟进结果',
  created_by INT COMMENT '跟进人 ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_customer (customer_id),
  INDEX idx_merchant (merchant_id),
  FOREIGN KEY (customer_id) REFERENCES crm_customer(id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
);
```

### 4. crm_member_level (会员等级表)
```sql
CREATE TABLE crm_member_level (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL,
  level_name VARCHAR(50) NOT NULL COMMENT '等级名称',
  level_code VARCHAR(20) NOT NULL COMMENT '等级代码：normal, silver, gold, diamond',
  min_consumption DECIMAL(10,2) DEFAULT 0 COMMENT '最低消费金额',
  min_orders INT DEFAULT 0 COMMENT '最低订单数',
  discount_rate DECIMAL(3,2) DEFAULT 1.00 COMMENT '折扣率',
  points_multiplier DECIMAL(3,2) DEFAULT 1.00 COMMENT '积分倍数',
  benefits TEXT COMMENT '权益说明（JSON 格式）',
  sort INT DEFAULT 0 COMMENT '排序',
  status ENUM('enabled', 'disabled') DEFAULT 'enabled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_merchant_code (merchant_id, level_code),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
);
```

### 5. crm_member (会员信息表)
```sql
CREATE TABLE crm_member (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL,
  user_id INT NOT NULL,
  level_id INT,
  member_no VARCHAR(50) UNIQUE COMMENT '会员卡号',
  points INT DEFAULT 0 COMMENT '积分',
  total_points INT DEFAULT 0 COMMENT '累计积分',
  consumed_points INT DEFAULT 0 COMMENT '已消费积分',
  expire_date DATETIME COMMENT '会员过期时间',
  status ENUM('active', 'expired', 'frozen') DEFAULT 'active',
  join_date DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '入会时间',
  last_consumption_date DATETIME COMMENT '最后消费时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_merchant (merchant_id),
  INDEX idx_user (user_id),
  INDEX idx_level (level_id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id),
  FOREIGN KEY (user_id) REFERENCES user(id),
  FOREIGN KEY (level_id) REFERENCES crm_member_level(id)
);

CREATE TABLE crm_member_points_log (
  id INT PRIMARY KEY AUTO_INCREMENT,
  member_id INT NOT NULL,
  change_type ENUM('earn', 'consume', 'expire', 'adjust') COMMENT '变更类型',
  change_amount INT NOT NULL COMMENT '变更数量',
  balance_after_change INT COMMENT '变更后余额',
  description VARCHAR(255) COMMENT '说明',
  related_order_id INT COMMENT '关联订单 ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (member_id) REFERENCES crm_member(id)
);
```

### 6. crm_marketing_campaign (营销活动表)
```sql
CREATE TABLE crm_marketing_campaign (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL,
  campaign_name VARCHAR(100) NOT NULL COMMENT '活动名称',
  campaign_type ENUM('coupon', 'discount', 'full_reduction', 'group_buy', 'flash_sale') COMMENT '活动类型',
  description TEXT COMMENT '活动描述',
  start_date DATETIME NOT NULL COMMENT '开始时间',
  end_date DATETIME NOT NULL COMMENT '结束时间',
  budget DECIMAL(10,2) COMMENT '预算',
  target_audience TEXT COMMENT '目标客户群（JSON）',
  status ENUM('draft', 'active', 'ended', 'paused') DEFAULT 'draft',
  stats_data JSON COMMENT '统计数据（参与人数、核销数等）',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_merchant (merchant_id),
  INDEX idx_status (status),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
);
```

### 7. crm_coupon (优惠券表)
```sql
CREATE TABLE crm_coupon (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL,
  campaign_id INT COMMENT '关联活动 ID',
  coupon_name VARCHAR(100) NOT NULL COMMENT '券名称',
  coupon_type ENUM('cash', 'discount', 'full_reduction') COMMENT '券类型',
  value DECIMAL(10,2) NOT NULL COMMENT '面额/折扣',
  min_purchase DECIMAL(10,2) DEFAULT 0 COMMENT '最低消费金额',
  max_discount DECIMAL(10,2) COMMENT '最大折扣金额（折扣券用）',
  total_quantity INT NOT NULL COMMENT '发放总量',
  issued_quantity INT DEFAULT 0 COMMENT '已发放数量',
  used_quantity INT DEFAULT 0 COMMENT '已使用数量',
  per_user_limit INT DEFAULT 1 COMMENT '每人限领',
  applicable_services TEXT COMMENT '适用服务（JSON）',
  applicable_products TEXT COMMENT '适用商品（JSON）',
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  status ENUM('active', 'inactive', 'exhausted') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (merchant_id) REFERENCES merchant(id),
  FOREIGN KEY (campaign_id) REFERENCES crm_marketing_campaign(id)
);
```

### 8. crm_coupon_instance (优惠券实例表)
```sql
CREATE TABLE crm_coupon_instance (
  id INT PRIMARY KEY AUTO_INCREMENT,
  coupon_id INT NOT NULL,
  customer_id INT NOT NULL,
  user_id INT NOT NULL,
  status ENUM('unused', 'used', 'expired', 'locked') DEFAULT 'unused',
  used_time DATETIME COMMENT '使用时间',
  related_order_id INT COMMENT '关联订单 ID',
  valid_from DATETIME NOT NULL,
  valid_until DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_customer (customer_id),
  INDEX idx_status (status),
  FOREIGN KEY (coupon_id) REFERENCES crm_coupon(id),
  FOREIGN KEY (customer_id) REFERENCES crm_customer(id),
  FOREIGN KEY (user_id) REFERENCES user(id)
);
```

### 9. crm_service_request (客户服务请求表)
```sql
CREATE TABLE crm_service_request (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL,
  user_id INT NOT NULL,
  customer_id INT,
  request_type ENUM('consultation', 'complaint', 'suggestion', 'after_sales') COMMENT '请求类型',
  subject VARCHAR(200) COMMENT '主题',
  content TEXT NOT NULL COMMENT '内容',
  images TEXT COMMENT '图片（JSON 数组）',
  status ENUM('pending', 'processing', 'resolved', 'closed') DEFAULT 'pending',
  priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
  assigned_to INT COMMENT '处理人 ID',
  response_content TEXT COMMENT '回复内容',
  response_time DATETIME COMMENT '回复时间',
  satisfaction_rating INT COMMENT '满意度评分（1-5）',
  satisfaction_comment TEXT COMMENT '满意度评价',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_merchant (merchant_id),
  INDEX idx_status (status),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id),
  FOREIGN KEY (user_id) REFERENCES user(id)
);
```

### 10. crm_satisfaction_survey (满意度调查表)
```sql
CREATE TABLE crm_satisfaction_survey (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL,
  survey_name VARCHAR(100) NOT NULL COMMENT '调查名称',
  survey_type ENUM('service', 'product', 'overall') COMMENT '调查类型',
  questions JSON NOT NULL COMMENT '问题列表',
  status ENUM('active', 'inactive') DEFAULT 'active',
  start_date DATETIME,
  end_date DATETIME,
  total_responses INT DEFAULT 0,
  avg_rating DECIMAL(3,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (merchant_id) REFERENCES merchant(id)
);

CREATE TABLE crm_survey_response (
  id INT PRIMARY KEY AUTO_INCREMENT,
  survey_id INT NOT NULL,
  customer_id INT,
  user_id INT,
  answers JSON NOT NULL COMMENT '答案',
  overall_rating INT COMMENT '总体评分',
  comments TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (survey_id) REFERENCES crm_satisfaction_survey(id)
);
```

### 11. crm_referral (客户推荐记录表)
```sql
CREATE TABLE crm_referral (
  id INT PRIMARY KEY AUTO_INCREMENT,
  merchant_id INT NOT NULL,
  referrer_customer_id INT NOT NULL COMMENT '推荐人 ID',
  referred_customer_id INT NOT NULL COMMENT '被推荐人 ID',
  referral_code VARCHAR(50) NOT NULL COMMENT '推荐码',
  status ENUM('pending', 'completed', 'invalid') DEFAULT 'pending',
  reward_type ENUM('points', 'coupon', 'cash') COMMENT '奖励类型',
  reward_value DECIMAL(10,2) COMMENT '奖励金额/积分',
  reward_status ENUM('pending', 'issued', 'used') DEFAULT 'pending',
  completed_date DATETIME COMMENT '完成时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_referrer (referrer_customer_id),
  INDEX idx_referred (referred_customer_id),
  FOREIGN KEY (merchant_id) REFERENCES merchant(id),
  FOREIGN KEY (referrer_customer_id) REFERENCES crm_customer(id),
  FOREIGN KEY (referred_customer_id) REFERENCES crm_customer(id)
);
```

## 技术实现要点

### 后端实现
1. **Entity 层**：创建所有 CRM 相关实体类，使用 Lombok @Data 注解
2. **Mapper 层**：使用 MyBatis-Plus 的 BaseMapper
3. **Service 层**：实现业务逻辑，包括客户自动归档、会员等级自动升级等
4. **Controller 层**：提供 RESTful API，统一返回 ApiResponse<T>
5. **定时任务**：实现会员过期、优惠券过期、复购提醒等定时任务

### 前端实现
1. **页面组件**：使用 Vue 3 + TypeScript + Element Plus
2. **API 调用**：在 src/api/ 创建 crm.ts 模块
3. **路由配置**：在 router/index.ts 添加 CRM 相关路由
4. **状态管理**：使用 Pinia 管理 CRM 相关状态
5. **图表展示**：使用 ECharts 展示客户画像、营销效果等数据

### 数据同步
1. **订单完成时**：自动创建/更新客户记录
2. **消费完成后**：更新会员积分、消费统计
3. **评价提交时**：同步到客户服务模块

## 性能优化
1. 客户列表、会员列表支持分页和筛选
2. 统计数据使用缓存，定时更新
3. 大数据量查询使用异步处理
4. 图片上传使用 CDN 加速
