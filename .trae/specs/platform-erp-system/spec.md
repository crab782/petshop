# 平台端 ERP 系统规格说明

## 1. 背景与目标

### 1.1 项目背景
宠物服务平台需要一个完整的平台端 ERP（企业资源计划）系统，用于平台管理员对全平台进行综合管理。当前系统缺乏店铺管理、商品管控、供应链管理、财务管理和库存全局监控等企业级功能，需要建设一套完整的 ERP 系统来支撑平台运营。

### 1.2 项目目标
- 建设平台端 ERP 系统，集成店铺管理、商品管控、供应链管理、财务管理、库存管理五大核心模块
- 在平台首页左侧菜单栏添加 ERP 系统入口
- 实现店铺入驻审核、资质管理、分级排名、违规处罚、注销管理、数据监控
- 实现商品审核、分类管理、质量管控、价格监控、库存全局监控
- 实现供应商管理、采购统筹、物流管理、冷链监控
- 实现平台财务管理、营收统计、佣金结算、税务辅助
- 实现全平台库存汇总、预警、调拨、滞销品管理

### 1.3 技术选型
- **后端框架**: Spring Boot 3.2.0 + MyBatis-Plus 3.5.5
- **前端框架**: Vue 3.5 + TypeScript + Element Plus 2.13
- **数据库**: MySQL 8.x
- **安全**: Spring Security + JWT
- **API 文档**: SpringDoc OpenAPI

## 2. 功能模块分析

### 2.1 店铺管理模块

#### 2.1.1 店铺入驻审核
- 商家入驻申请列表展示
- 审核通过/拒绝操作
- 审核历史记录
- 拒绝原因填写

#### 2.1.2 店铺资质管理
- 营业执照管理
- 经营许可证管理
- 资质有效期监控
- 资质到期提醒

#### 2.1.3 店铺分级管理
- 店铺等级评定（普通、优质、金牌、钻石）
- 等级评定标准配置
- 等级升降级管理
- 等级权益配置

#### 2.1.4 店铺排名管理
- 店铺综合排名（销量、评分、服务）
- 分类目排名
- 区域排名
- 排名更新策略

#### 2.1.5 店铺违规处理
- 违规行为记录
- 违规等级判定（轻微、一般、严重）
- 处罚措施（警告、降权、停业、关店）
- 处罚申诉处理

#### 2.1.6 店铺注销管理
- 注销申请审核
- 注销清算处理
- 用户数据迁移
- 店铺数据归档

#### 2.1.7 店铺数据监控
- 实时经营数据（订单量、销售额）
- 用户评价监控
- 异常数据预警
- 数据报表导出

### 2.2 商品管控模块

#### 2.2.1 全平台商品审核
- 新商品上架审核
- 商品信息审核（名称、描述、图片）
- 商品资质审核
- 审核流程管理

#### 2.2.2 商品分类管理
- 平台商品分类体系
- 分类层级管理（一级、二级、三级）
- 分类属性配置
- 分类排序调整

#### 2.2.3 商品质量管控
- 商品质量标准配置
- 质量问题反馈处理
- 商品抽检管理
- 质量评分体系

#### 2.2.4 违规商品处理
- 违规商品识别
- 下架处理
- 商家处罚
- 违规记录

#### 2.2.5 商品价格监控
- 价格异常检测（过高、过低）
- 价格波动监控
- 价格干预机制
- 价格调整通知

#### 2.2.6 商品全局库存监控
- 全平台商品库存汇总
- 库存预警（缺货、积压）
- 库存分布分析
- 库存调拨建议

### 2.3 供应链管理模块

#### 2.3.1 供应商入驻审核
- 供应商资质审核
- 供应商分类（商品供应商、服务供应商）
- 供应商等级评定
- 合作意向管理

#### 2.3.2 供应商管理
- 供应商信息管理
- 供应商评价
- 供应商分级
- 供应商黑名单

#### 2.3.3 采购统筹
- 采购需求汇总
- 采购计划制定
- 采购订单管理
- 采购成本分析

#### 2.3.4 采购监控
- 采购进度跟踪
- 采购质量检验
- 采购异常处理
- 采购对账

#### 2.3.5 物流合作商管理
- 物流商资质审核
- 物流服务评价
- 物流价格管理
- 物流商分级

#### 2.3.6 物流管控
- 物流订单跟踪
- 物流时效监控
- 物流异常处理
- 物流成本分析

#### 2.3.7 冷链物流全局监控
- 冷链车辆监控
- 温度实时监控
- 冷链异常预警
- 冷链质量追溯

### 2.4 财务管理模块

#### 2.4.1 平台营收统计
- 日/周/月营收统计
- 营收来源分析（商品、服务）
- 营收趋势图表
- 营收预测

#### 2.4.2 佣金结算
- 佣金比例配置
- 佣金计算
- 结算周期管理
- 结算单生成

#### 2.4.3 店铺保证金管理
- 保证金收取
- 保证金退还
- 保证金扣除
- 保证金余额监控

#### 2.4.4 退款管理
- 退款申请审核
- 退款处理
- 退款统计
- 退款异常处理

#### 2.4.5 平台费用管理
- 服务器成本管理
- 推广费用管理
- 运营成本统计
- 费用分摊

#### 2.4.6 财务报表
- 资产负债表
- 利润表
- 现金流量表
- 自定义报表

#### 2.4.7 税务申报辅助
- 税务数据统计
- 发票管理
- 纳税申报表生成
- 税务风险提示

#### 2.4.8 对账管理
- 平台与商家对账
- 平台与供应商对账
- 对账差异处理
- 对账历史记录

### 2.5 库存全局管理模块

#### 2.5.1 全平台商品库存汇总
- 商品库存总量统计
- 分类目库存统计
- 分商家库存统计
- 库存分布地图

#### 2.5.2 库存异常预警
- 缺货预警
- 超储预警
- 滞销预警
- 临期预警

#### 2.5.3 库存调拨统筹
- 调拨申请审核
- 调拨计划制定
- 调拨执行监控
- 调拨成本计算

#### 2.5.4 滞销品管理
- 滞销品识别
- 滞销品促销
- 滞销品清仓
- 滞销品统计

#### 2.5.5 临期商品管理
- 临期商品识别
- 临期预警
- 临期促销
- 临期下架

## 3. 数据库设计

### 3.1 店铺管理相关表

#### shop_audit (店铺审核表)
```sql
CREATE TABLE shop_audit (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  merchant_id BIGINT NOT NULL COMMENT '商家 ID',
  audit_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审核状态',
  audit_remark VARCHAR(500) COMMENT '审核备注',
  auditor_id BIGINT COMMENT '审核人 ID',
  audit_time DATETIME COMMENT '审核时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_merchant (merchant_id),
  INDEX idx_status (audit_status)
);
```

#### shop_qualification (店铺资质表)
```sql
CREATE TABLE shop_qualification (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  merchant_id BIGINT NOT NULL COMMENT '商家 ID',
  qualification_type ENUM('business_license', 'operation_permit', 'other') COMMENT '资质类型',
  qualification_name VARCHAR(100) COMMENT '资质名称',
  qualification_number VARCHAR(50) COMMENT '资质编号',
  issue_date DATE COMMENT '发证日期',
  expiry_date DATE COMMENT '到期日期',
  qualification_image VARCHAR(500) COMMENT '资质图片',
  status ENUM('valid', 'expiring', 'expired') DEFAULT 'valid' COMMENT '状态',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_merchant (merchant_id),
  INDEX idx_expiry (expiry_date)
);
```

#### shop_level (店铺等级表)
```sql
CREATE TABLE shop_level (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  merchant_id BIGINT NOT NULL COMMENT '商家 ID',
  level ENUM('normal', 'quality', 'gold', 'diamond') DEFAULT 'normal' COMMENT '等级',
  score INT DEFAULT 0 COMMENT '评分',
  evaluation_date DATE COMMENT '评定日期',
  next_evaluation_date DATE COMMENT '下次评定日期',
  privileges TEXT COMMENT '等级权益',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_merchant (merchant_id),
  INDEX idx_level (level)
);
```

#### shop_violation (店铺违规表)
```sql
CREATE TABLE shop_violation (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  merchant_id BIGINT NOT NULL COMMENT '商家 ID',
  violation_type VARCHAR(50) COMMENT '违规类型',
  violation_description TEXT COMMENT '违规描述',
  violation_level ENUM('minor', 'general', 'serious') COMMENT '违规等级',
  punishment ENUM('warning', 'demotion', 'suspension', 'closure') COMMENT '处罚措施',
  punishment_status ENUM('pending', 'executed', 'appealed') DEFAULT 'pending' COMMENT '处罚状态',
  appeal_reason TEXT COMMENT '申诉理由',
  appeal_result TEXT COMMENT '申诉结果',
  executor_id BIGINT COMMENT '执行人 ID',
  execution_time DATETIME COMMENT '执行时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_merchant (merchant_id),
  INDEX idx_level (violation_level)
);
```

#### shop_closure (店铺注销表)
```sql
CREATE TABLE shop_closure (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  merchant_id BIGINT NOT NULL COMMENT '商家 ID',
  closure_reason TEXT COMMENT '注销原因',
  closure_type ENUM('voluntary', 'forced') COMMENT '注销类型',
  closure_status ENUM('pending', 'processing', 'completed', 'rejected') DEFAULT 'pending' COMMENT '注销状态',
  liquidation_status ENUM('pending', 'completed') DEFAULT 'pending' COMMENT '清算状态',
  data_archive_status ENUM('pending', 'completed') DEFAULT 'pending' COMMENT '数据归档状态',
  closure_time DATETIME COMMENT '注销时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_merchant (merchant_id),
  INDEX idx_status (closure_status)
);
```

### 3.2 商品管控相关表

#### product_audit (商品审核表)
```sql
CREATE TABLE product_audit (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT NOT NULL COMMENT '商品 ID',
  audit_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' COMMENT '审核状态',
  audit_remark VARCHAR(500) COMMENT '审核备注',
  auditor_id BIGINT COMMENT '审核人 ID',
  audit_time DATETIME COMMENT '审核时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_product (product_id),
  INDEX idx_status (audit_status)
);
```

#### product_category (商品分类表)
```sql
CREATE TABLE product_category (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  category_name VARCHAR(100) NOT NULL COMMENT '分类名称',
  parent_id BIGINT DEFAULT 0 COMMENT '父分类 ID',
  level INT DEFAULT 1 COMMENT '分类层级',
  sort_order INT DEFAULT 0 COMMENT '排序',
  icon VARCHAR(200) COMMENT '分类图标',
  status ENUM('enabled', 'disabled') DEFAULT 'enabled' COMMENT '状态',
  attributes TEXT COMMENT '分类属性',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_parent (parent_id),
  INDEX idx_level (level)
);
```

#### product_quality (商品质量表)
```sql
CREATE TABLE product_quality (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT NOT NULL COMMENT '商品 ID',
  quality_score DECIMAL(3,2) DEFAULT 5.00 COMMENT '质量评分',
  quality_issues TEXT COMMENT '质量问题记录',
  inspection_count INT DEFAULT 0 COMMENT '抽检次数',
  last_inspection_date DATE COMMENT '最后抽检日期',
  quality_status ENUM('normal', 'warning', 'problem') DEFAULT 'normal' COMMENT '质量状态',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_product (product_id),
  INDEX idx_score (quality_score)
);
```

#### product_price_monitor (商品价格监控表)
```sql
CREATE TABLE product_price_monitor (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT NOT NULL COMMENT '商品 ID',
  original_price DECIMAL(10,2) COMMENT '原始价格',
  current_price DECIMAL(10,2) COMMENT '当前价格',
  price_change_rate DECIMAL(5,2) COMMENT '价格变化率',
  price_status ENUM('normal', 'high', 'low', 'abnormal') DEFAULT 'normal' COMMENT '价格状态',
  intervention_required BOOLEAN DEFAULT FALSE COMMENT '是否需要干预',
  intervention_reason VARCHAR(500) COMMENT '干预原因',
  intervention_time DATETIME COMMENT '干预时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_product (product_id),
  INDEX idx_status (price_status)
);
```

### 3.3 供应链管理相关表

#### supplier (供应商表)
```sql
CREATE TABLE supplier (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  supplier_name VARCHAR(100) NOT NULL COMMENT '供应商名称',
  supplier_type ENUM('product', 'service') COMMENT '供应商类型',
  contact_person VARCHAR(50) COMMENT '联系人',
  contact_phone VARCHAR(20) COMMENT '联系电话',
  contact_email VARCHAR(100) COMMENT '联系邮箱',
  address VARCHAR(255) COMMENT '地址',
  qualification TEXT COMMENT '资质信息',
  level ENUM('normal', 'quality', 'gold', 'diamond') DEFAULT 'normal' COMMENT '等级',
  status ENUM('pending', 'active', 'inactive', 'blacklisted') DEFAULT 'pending' COMMENT '状态',
  rating DECIMAL(3,2) DEFAULT 0.00 COMMENT '评分',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_type (supplier_type),
  INDEX idx_status (status)
);
```

#### purchase_order (采购订单表)
```sql
CREATE TABLE purchase_order (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_no VARCHAR(50) NOT NULL COMMENT '采购单号',
  supplier_id BIGINT NOT NULL COMMENT '供应商 ID',
  product_id BIGINT COMMENT '商品 ID',
  quantity INT NOT NULL COMMENT '采购数量',
  unit_price DECIMAL(10,2) NOT NULL COMMENT '单价',
  total_amount DECIMAL(10,2) NOT NULL COMMENT '总金额',
  order_status ENUM('pending', 'approved', 'processing', 'completed', 'cancelled') DEFAULT 'pending' COMMENT '订单状态',
  delivery_date DATE COMMENT '交货日期',
  delivery_status ENUM('pending', 'partial', 'completed') DEFAULT 'pending' COMMENT '交货状态',
  quality_check_status ENUM('pending', 'passed', 'failed') DEFAULT 'pending' COMMENT '质检状态',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_supplier (supplier_id),
  INDEX idx_product (product_id),
  INDEX idx_status (order_status)
);
```

#### logistics_provider (物流商表)
```sql
CREATE TABLE logistics_provider (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  provider_name VARCHAR(100) NOT NULL COMMENT '物流商名称',
  logistics_type ENUM('standard', 'cold_chain', 'express') COMMENT '物流类型',
  contact_person VARCHAR(50) COMMENT '联系人',
  contact_phone VARCHAR(20) COMMENT '联系电话',
  qualification TEXT COMMENT '资质信息',
  service_score DECIMAL(3,2) DEFAULT 0.00 COMMENT '服务评分',
  price_level ENUM('low', 'medium', 'high') DEFAULT 'medium' COMMENT '价格水平',
  status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '状态',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_type (logistics_type),
  INDEX idx_status (status)
);
```

#### cold_chain_monitor (冷链监控表)
```sql
CREATE TABLE cold_chain_monitor (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_id BIGINT NOT NULL COMMENT '订单 ID',
  vehicle_id VARCHAR(50) COMMENT '车辆 ID',
  current_temperature DECIMAL(5,2) COMMENT '当前温度',
  target_temperature DECIMAL(5,2) COMMENT '目标温度',
  temperature_status ENUM('normal', 'warning', 'abnormal') DEFAULT 'normal' COMMENT '温度状态',
  location VARCHAR(255) COMMENT '当前位置',
  monitor_time DATETIME COMMENT '监控时间',
  alarm_triggered BOOLEAN DEFAULT FALSE COMMENT '是否触发报警',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_order (order_id),
  INDEX idx_status (temperature_status)
);
```

### 3.4 财务管理相关表

#### platform_revenue (平台营收表)
```sql
CREATE TABLE platform_revenue (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  revenue_date DATE NOT NULL COMMENT '营收日期',
  revenue_type ENUM('product', 'service', 'commission', 'other') COMMENT '营收类型',
  amount DECIMAL(12,2) NOT NULL COMMENT '金额',
  merchant_id BIGINT COMMENT '商家 ID',
  order_id BIGINT COMMENT '订单 ID',
  remark VARCHAR(500) COMMENT '备注',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_date (revenue_date),
  INDEX idx_type (revenue_type)
);
```

#### commission_settlement (佣金结算表)
```sql
CREATE TABLE commission_settlement (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  settlement_no VARCHAR(50) NOT NULL COMMENT '结算单号',
  merchant_id BIGINT NOT NULL COMMENT '商家 ID',
  settlement_period_start DATE COMMENT '结算周期开始',
  settlement_period_end DATE COMMENT '结算周期结束',
  total_sales DECIMAL(12,2) COMMENT '总销售额',
  commission_rate DECIMAL(5,2) COMMENT '佣金比例',
  commission_amount DECIMAL(10,2) COMMENT '佣金金额',
  settlement_status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending' COMMENT '结算状态',
  settlement_time DATETIME COMMENT '结算时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_merchant (merchant_id),
  INDEX idx_status (settlement_status)
);
```

#### deposit_management (保证金管理表)
```sql
CREATE TABLE deposit_management (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  merchant_id BIGINT NOT NULL COMMENT '商家 ID',
  deposit_amount DECIMAL(10,2) NOT NULL COMMENT '保证金金额',
  deposit_status ENUM('active', 'refunded', 'deducted') DEFAULT 'active' COMMENT '保证金状态',
  refund_amount DECIMAL(10,2) COMMENT '退还金额',
  deduct_amount DECIMAL(10,2) COMMENT '扣除金额',
  deduct_reason VARCHAR(500) COMMENT '扣除原因',
  refund_time DATETIME COMMENT '退还时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_merchant (merchant_id),
  INDEX idx_status (deposit_status)
);
```

#### refund_management (退款管理表)
```sql
CREATE TABLE refund_management (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  refund_no VARCHAR(50) NOT NULL COMMENT '退款单号',
  order_id BIGINT NOT NULL COMMENT '订单 ID',
  refund_amount DECIMAL(10,2) NOT NULL COMMENT '退款金额',
  refund_reason TEXT COMMENT '退款原因',
  refund_status ENUM('pending', 'approved', 'processing', 'completed', 'rejected') DEFAULT 'pending' COMMENT '退款状态',
  auditor_id BIGINT COMMENT '审核人 ID',
  audit_time DATETIME COMMENT '审核时间',
  refund_time DATETIME COMMENT '退款时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_order (order_id),
  INDEX idx_status (refund_status)
);
```

#### financial_statement (财务报表表)
```sql
CREATE TABLE financial_statement (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  statement_type ENUM('balance_sheet', 'income_statement', 'cash_flow') COMMENT '报表类型',
  statement_period ENUM('daily', 'weekly', 'monthly', 'yearly') COMMENT '报表周期',
  period_start DATE COMMENT '周期开始',
  period_end DATE COMMENT '周期结束',
  statement_data JSON COMMENT '报表数据',
  status ENUM('draft', 'finalized') DEFAULT 'draft' COMMENT '状态',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_type (statement_type),
  INDEX idx_period (statement_period)
);
```

### 3.5 库存管理相关表

#### inventory_summary (库存汇总表)
```sql
CREATE TABLE inventory_summary (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT NOT NULL COMMENT '商品 ID',
  merchant_id BIGINT NOT NULL COMMENT '商家 ID',
  total_stock INT NOT NULL COMMENT '总库存',
  available_stock INT NOT NULL COMMENT '可用库存',
  locked_stock INT DEFAULT 0 COMMENT '锁定库存',
  warehouse_location VARCHAR(100) COMMENT '仓库位置',
  last_check_time DATETIME COMMENT '最后盘点时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_product (product_id),
  INDEX idx_merchant (merchant_id)
);
```

#### inventory_warning (库存预警表)
```sql
CREATE TABLE inventory_warning (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT NOT NULL COMMENT '商品 ID',
  warning_type ENUM('shortage', 'overstock', 'slow_moving', 'expiring') COMMENT '预警类型',
  warning_level ENUM('low', 'medium', 'high') COMMENT '预警等级',
  current_stock INT COMMENT '当前库存',
  warning_threshold INT COMMENT '预警阈值',
  warning_status ENUM('pending', 'handled', 'ignored') DEFAULT 'pending' COMMENT '预警状态',
  handler_id BIGINT COMMENT '处理人 ID',
  handle_remark VARCHAR(500) COMMENT '处理备注',
  handle_time DATETIME COMMENT '处理时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_product (product_id),
  INDEX idx_type (warning_type)
);
```

#### inventory_transfer (库存调拨表)
```sql
CREATE TABLE inventory_transfer (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  transfer_no VARCHAR(50) NOT NULL COMMENT '调拨单号',
  product_id BIGINT NOT NULL COMMENT '商品 ID',
  from_merchant_id BIGINT NOT NULL COMMENT '调出商家 ID',
  to_merchant_id BIGINT NOT NULL COMMENT '调入商家 ID',
  quantity INT NOT NULL COMMENT '调拨数量',
  transfer_status ENUM('pending', 'approved', 'processing', 'completed', 'cancelled') DEFAULT 'pending' COMMENT '调拨状态',
  transfer_cost DECIMAL(10,2) COMMENT '调拨成本',
  transfer_time DATETIME COMMENT '调拨时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_product (product_id),
  INDEX idx_from (from_merchant_id),
  INDEX idx_to (to_merchant_id)
);
```

#### slow_moving_product (滞销品表)
```sql
CREATE TABLE slow_moving_product (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT NOT NULL COMMENT '商品 ID',
  merchant_id BIGINT NOT NULL COMMENT '商家 ID',
  days_unsold INT COMMENT '未售出天数',
  stock_quantity INT COMMENT '库存数量',
  identification_date DATE COMMENT '识别日期',
  handling_status ENUM('pending', 'promoting', 'clearing', 'removed') DEFAULT 'pending' COMMENT '处理状态',
  handling_method ENUM('promotion', 'discount', 'donation', 'discard') COMMENT '处理方式',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_product (product_id),
  INDEX idx_merchant (merchant_id)
);
```

#### expiring_product (临期商品表)
```sql
CREATE TABLE expiring_product (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT NOT NULL COMMENT '商品 ID',
  merchant_id BIGINT NOT NULL COMMENT '商家 ID',
  expiry_date DATE NOT NULL COMMENT '到期日期',
  days_to_expiry INT COMMENT '距离到期天数',
  stock_quantity INT COMMENT '库存数量',
  warning_status ENUM('normal', 'warning', 'expired') DEFAULT 'normal' COMMENT '预警状态',
  handling_status ENUM('pending', 'promoting', 'removed') DEFAULT 'pending' COMMENT '处理状态',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_product (product_id),
  INDEX idx_expiry (expiry_date)
);
```

## 4. API 接口设计

### 4.1 店铺管理 API

#### 店铺审核
- GET /api/admin/shop/audit/list - 获取店铺审核列表
- GET /api/admin/shop/audit/{id} - 获取店铺审核详情
- PUT /api/admin/shop/audit/{id}/approve - 审核通过
- PUT /api/admin/shop/audit/{id}/reject - 审核拒绝

#### 店铺资质
- GET /api/admin/shop/qualification/list - 获取店铺资质列表
- GET /api/admin/shop/qualification/{id} - 获取店铺资质详情
- PUT /api/admin/shop/qualification/{id}/update - 更新店铺资质
- GET /api/admin/shop/qualification/expiring - 获取即将到期资质

#### 店铺等级
- GET /api/admin/shop/level/list - 获取店铺等级列表
- PUT /api/admin/shop/level/{id}/update - 更新店铺等级
- PUT /api/admin/shop/level/evaluate - 执行等级评定

#### 店铺违规
- GET /api/admin/shop/violation/list - 获取店铺违规列表
- POST /api/admin/shop/violation/create - 创建违规记录
- PUT /api/admin/shop/violation/{id}/punish - 执行处罚
- PUT /api/admin/shop/violation/{id}/appeal - 处理申诉

#### 店铺注销
- GET /api/admin/shop/closure/list - 获取店铺注销列表
- PUT /api/admin/shop/closure/{id}/approve - 审核注销
- PUT /api/admin/shop/closure/{id}/liquidate - 执行清算
- PUT /api/admin/shop/closure/{id}/archive - 数据归档

#### 店铺数据监控
- GET /api/admin/shop/monitor/dashboard - 获取店铺监控仪表盘
- GET /api/admin/shop/monitor/{id}/detail - 获取店铺详情数据
- GET /api/admin/shop/monitor/alert - 获取异常预警
- GET /api/admin/shop/monitor/export - 导出数据报表

### 4.2 商品管控 API

#### 商品审核
- GET /api/admin/product/audit/list - 获取商品审核列表
- PUT /api/admin/product/audit/{id}/approve - 审核通过
- PUT /api/admin/product/audit/{id}/reject - 审核拒绝

#### 商品分类
- GET /api/admin/product/category/list - 获取商品分类列表
- POST /api/admin/product/category/create - 创建分类
- PUT /api/admin/product/category/{id}/update - 更新分类
- DELETE /api/admin/product/category/{id}/delete - 删除分类

#### 商品质量
- GET /api/admin/product/quality/list - 获取商品质量列表
- GET /api/admin/product/quality/{id}/detail - 获取商品质量详情
- PUT /api/admin/product/quality/{id}/inspect - 执行抽检
- POST /api/admin/product/quality/issue - 记录质量问题

#### 价格监控
- GET /api/admin/product/price/list - 获取商品价格列表
- GET /api/admin/product/price/abnormal - 获取价格异常商品
- PUT /api/admin/product/price/{id}/intervene - 价格干预
- GET /api/admin/product/price/trend - 获取价格趋势

#### 库存监控
- GET /api/admin/product/inventory/summary - 获取库存汇总
- GET /api/admin/product/inventory/warning - 获取库存预警
- GET /api/admin/product/inventory/distribution - 获取库存分布

### 4.3 供应链管理 API

#### 供应商管理
- GET /api/admin/supplier/list - 获取供应商列表
- POST /api/admin/supplier/create - 创建供应商
- PUT /api/admin/supplier/{id}/update - 更新供应商
- PUT /api/admin/supplier/{id}/level - 更新供应商等级
- PUT /api/admin/supplier/{id}/blacklist - 加入黑名单

#### 采购管理
- GET /api/admin/purchase/order/list - 获取采购订单列表
- POST /api/admin/purchase/order/create - 创建采购订单
- PUT /api/admin/purchase/order/{id}/approve - 审核订单
- PUT /api/admin/purchase/order/{id}/quality - 质检结果
- GET /api/admin/purchase/statistics - 采购统计

#### 物流管理
- GET /api/admin/logistics/provider/list - 获取物流商列表
- POST /api/admin/logistics/provider/create - 创建物流商
- PUT /api/admin/logistics/provider/{id}/update - 更新物流商
- GET /api/admin/logistics/order/track - 物流订单跟踪
- GET /api/admin/logistics/statistics - 物流统计

#### 冷链监控
- GET /api/admin/cold-chain/monitor/list - 获取冷链监控列表
- GET /api/admin/cold-chain/monitor/realtime - 实时监控数据
- GET /api/admin/cold-chain/monitor/alarm - 获取温度报警
- GET /api/admin/cold-chain/trace/{id} - 冷链追溯

### 4.4 财务管理 API

#### 营收统计
- GET /api/admin/finance/revenue/dashboard - 营收仪表盘
- GET /api/admin/finance/revenue/statistics - 营收统计
- GET /api/admin/finance/revenue/trend - 营收趋势
- GET /api/admin/finance/revenue/export - 导出数据

#### 佣金结算
- GET /api/admin/finance/commission/list - 佣金结算列表
- POST /api/admin/finance/commission/calculate - 计算佣金
- PUT /api/admin/finance/commission/{id}/settle - 执行结算
- GET /api/admin/finance/commission/statement - 结算单

#### 保证金管理
- GET /api/admin/finance/deposit/list - 保证金列表
- PUT /api/admin/finance/deposit/{id}/refund - 退还保证金
- PUT /api/admin/finance/deposit/{id}/deduct - 扣除保证金
- GET /api/admin/finance/deposit/summary - 保证金汇总

#### 退款管理
- GET /api/admin/finance/refund/list - 退款列表
- PUT /api/admin/finance/refund/{id}/approve - 审核退款
- PUT /api/admin/finance/refund/{id}/reject - 拒绝退款
- GET /api/admin/finance/refund/statistics - 退款统计

#### 财务报表
- GET /api/admin/finance/statement/list - 财务报表列表
- POST /api/admin/finance/statement/generate - 生成报表
- GET /api/admin/finance/statement/{id}/view - 查看报表
- GET /api/admin/finance/statement/export - 导出报表

#### 对账管理
- GET /api/admin/finance/reconciliation/list - 对账列表
- POST /api/admin/finance/reconciliation/generate - 生成对账单
- PUT /api/admin/finance/reconciliation/{id}/confirm - 确认对账
- GET /api/admin/finance/reconciliation/difference - 对账差异

### 4.5 库存管理 API

#### 库存汇总
- GET /api/admin/inventory/summary/dashboard - 库存仪表盘
- GET /api/admin/inventory/summary/list - 库存汇总列表
- GET /api/admin/inventory/summary/category - 分类目库存
- GET /api/admin/inventory/summary/merchant - 分商家库存
- GET /api/admin/inventory/summary/map - 库存分布地图

#### 库存预警
- GET /api/admin/inventory/warning/list - 库存预警列表
- PUT /api/admin/inventory/warning/{id}/handle - 处理预警
- GET /api/admin/inventory/warning/statistics - 预警统计

#### 库存调拨
- GET /api/admin/inventory/transfer/list - 库存调拨列表
- POST /api/admin/inventory/transfer/create - 创建调拨
- PUT /api/admin/inventory/transfer/{id}/approve - 审核调拨
- PUT /api/admin/inventory/transfer/{id}/execute - 执行调拨

#### 滞销品管理
- GET /api/admin/inventory/slow-moving/list - 滞销品列表
- PUT /api/admin/inventory/slow-moving/{id}/promote - 促销活动
- PUT /api/admin/inventory/slow-moving/{id}/clear - 清仓处理
- GET /api/admin/inventory/slow-moving/statistics - 滞销统计

#### 临期商品管理
- GET /api/admin/inventory/expiring/list - 临期商品列表
- PUT /api/admin/inventory/expiring/{id}/promote - 临期促销
- PUT /api/admin/inventory/expiring/{id}/remove - 下架处理
- GET /api/admin/inventory/expiring/warning - 临期预警

## 5. 前端页面设计

### 5.1 平台端布局调整
- 在 AdminLayout.vue 左侧菜单添加"ERP 管理"一级菜单
- 展开后显示：店铺管理、商品管控、供应链管理、财务管理、库存管理

### 5.2 店铺管理页面

#### 店铺审核页面
- 审核列表（表格展示、状态筛选、搜索）
- 审核详情弹窗（资质信息、审核操作）
- 审核历史记录

#### 店铺资质页面
- 资质列表（店铺名称、资质类型、有效期）
- 资质详情（图片预览）
- 到期提醒（红色高亮即将到期资质）

#### 店铺等级页面
- 等级列表（店铺、等级、评分）
- 等级评定（批量评定、手动调整）
- 等级权益配置

#### 店铺违规页面
- 违规列表（店铺、违规类型、等级、处罚）
- 违规处理（创建违规、执行处罚）
- 申诉处理

#### 店铺注销页面
- 注销列表（店铺、注销类型、状态）
- 注销审核
- 清算管理
- 数据归档

#### 店铺数据监控页面
- 数据仪表盘（图表展示）
- 实时监控数据
- 异常预警列表
- 数据报表导出

### 5.3 商品管控页面

#### 商品审核页面
- 待审核列表
- 审核操作（通过、拒绝）
- 审核历史

#### 商品分类页面
- 分类树形结构
- 分类编辑（新增、修改、删除）
- 分类属性配置

#### 商品质量页面
- 质量列表（商品、评分、状态）
- 质检记录
- 质量问题处理

#### 价格监控页面
- 价格列表（商品、当前价、原价、变化率）
- 价格异常商品（高亮显示）
- 价格干预操作
- 价格趋势图表

#### 库存监控页面
- 库存汇总表格
- 库存预警列表
- 库存分布地图

### 5.4 供应链管理页面

#### 供应商管理页面
- 供应商列表
- 供应商详情
- 供应商评价
- 黑名单管理

#### 采购管理页面
- 采购订单列表
- 采购订单详情
- 采购进度跟踪
- 采购统计图表

#### 物流管理页面
- 物流商列表
- 物流订单跟踪
- 物流时效统计
- 物流成本分析

#### 冷链监控页面
- 冷链订单列表
- 温度实时监控图表
- 温度报警列表
- 冷链追溯

### 5.5 财务管理页面

#### 营收统计页面
- 营收仪表盘（卡片展示关键指标）
- 营收趋势图表（折线图）
- 营收来源分析（饼图）
- 数据导出

#### 佣金结算页面
- 结算列表
- 结算详情
- 结算单生成
- 结算历史

#### 保证金管理页面
- 保证金列表
- 保证金操作（退还、扣除）
- 保证金汇总

#### 退款管理页面
- 退款列表
- 退款审核
- 退款统计

#### 财务报表页面
- 报表列表
- 报表生成
- 报表查看（表格、图表）
- 报表导出

#### 对账管理页面
- 对账单列表
- 对账单生成
- 对账确认
- 差异处理

### 5.6 库存管理页面

#### 库存汇总页面
- 库存仪表盘
- 库存汇总表格
- 分类目库存
- 分商家库存
- 库存分布地图

#### 库存预警页面
- 预警列表（预警类型、等级、商品）
- 预警处理
- 预警统计

#### 库存调拨页面
- 调拨列表
- 调拨申请
- 调拨审核
- 调拨执行

#### 滞销品管理页面
- 滞销品列表
- 滞销品促销
- 滞销品清仓
- 滞销统计

#### 临期商品管理页面
- 临期商品列表
- 临期预警
- 临期促销
- 临期下架

## 6. 影响范围

### 6.1 数据库影响
- 新增 20+ 张表
- 部分现有表需要添加字段或索引

### 6.2 后端影响
- 新增 5 个 Controller
- 新增 20+ Service
- 新增 20+ Mapper
- 新增大量 DTO

### 6.3 前端影响
- AdminLayout.vue 菜单调整
- 新增 30+ 页面组件
- 新增大量 API 调用模块

## 7. 开发计划

### Phase 1: 数据库设计（2 天）
- [ ] 创建所有数据库表
- [ ] 添加索引和约束
- [ ] 准备测试数据

### Phase 2: 后端 API 开发（5 天）
- [ ] 店铺管理 API
- [ ] 商品管控 API
- [ ] 供应链管理 API
- [ ] 财务管理 API
- [ ] 库存管理 API

### Phase 3: 前端页面开发（5 天）
- [ ] 布局调整和菜单
- [ ] 店铺管理页面
- [ ] 商品管控页面
- [ ] 供应链管理页面
- [ ] 财务管理页面
- [ ] 库存管理页面

### Phase 4: 集成测试（2 天）
- [ ] API 测试
- [ ] 前后端联调
- [ ] 性能测试

### Phase 5: 优化上线（1 天）
- [ ] 代码审查
- [ ] 性能优化
- [ ] 部署上线
