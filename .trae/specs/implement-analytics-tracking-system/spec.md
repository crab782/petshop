# Analytics Tracking System Spec

## Why
当前系统缺乏用户行为追踪和系统事件监控能力，无法深入了解用户操作路径、功能使用情况和系统性能指标。需要构建一个完整的事件追踪系统，从前端捕获用户交互，到后端存储处理，再到可视化分析，形成完整的数据闭环，支持产品优化和运营决策。

## What Changes
- **前端事件追踪**: 实现用户交互和系统事件的自动捕获
- **后端事件接收**: 创建 RESTful API 接收和处理追踪数据
- **数据存储优化**: 设计高效的事件存储方案和索引策略
- **实时分析仪表板**: 提供事件数据的实时展示和分析功能
- **离线缓存机制**: 支持网络故障时的本地缓存和重试
- **性能监控**: 确保追踪系统对应用性能影响最小化

## Impact
- **Affected specs**: 所有前端页面、后端 API、数据库存储
- **Affected code**:
  - 前端：新增 tracking 模块、composables、API 调用
  - 后端：新增 TrackingController、TrackingService、实体类
  - 数据库：新增事件存储表、索引优化
- **系统性能**: 需要优化事件写入性能，考虑异步处理和批量写入

## ADDED Requirements

### Requirement: 前端事件追踪系统
The system SHALL provide comprehensive event tracking capabilities in the Vue3 frontend application.

#### 功能点
- **事件分类**
  - 用户交互事件（点击、滚动、输入、拖拽）
  - 页面访问事件（页面浏览、停留时长、跳出率）
  - 业务事件（下单、支付、预约、评价）
  - 系统事件（错误、性能指标、API 调用）
  - 自定义事件（支持业务自定义事件类型）

- **事件参数收集**
  - 事件名称（event_name）
  - 事件类别（event_category）
  - 事件时间戳（timestamp）
  - 用户标识（user_id、session_id、device_id）
  - 页面信息（page_url、page_title、referrer）
  - 设备信息（device_type、os、browser、screen_resolution）
  - 自定义参数（支持键值对扩展）

- **数据验证和格式化**
  - 事件名称格式验证（字母、数字、下划线）
  - 参数类型验证（字符串、数字、布尔值）
  - 必填字段检查
  - 数据清洗和标准化
  - 敏感信息脱敏处理

- **网络故障处理**
  - 本地存储缓存（IndexedDB/LocalStorage）
  - 离线队列管理
  - 自动重试机制（指数退避）
  - 批量发送优化
  - 网络状态监听

#### Scenario: 用户点击按钮追踪
- **WHEN** 用户点击"立即购买"按钮
- **THEN** 系统自动捕获点击事件，记录事件名称"button_click"、事件类别"interaction"、按钮标识"buy_now"、页面信息、用户信息，验证数据格式后发送到后端

#### Scenario: 离线事件缓存
- **WHEN** 用户在离线状态下产生事件
- **THEN** 系统将事件缓存到本地存储，待网络恢复后自动批量发送到服务器

### Requirement: 后端事件接收和处理
The system SHALL provide RESTful API endpoints to receive, validate, process, and store tracking events from the frontend.

#### 功能点
- **RESTful API 端点**
  - POST /api/tracking/events - 接收单个事件
  - POST /api/tracking/events/batch - 批量接收事件
  - GET /api/tracking/events - 查询事件列表
  - GET /api/tracking/events/stats - 获取事件统计

- **服务端验证**
  - 请求签名验证（防止伪造）
  - 数据格式验证
  - 业务规则验证
  - IP 白名单/黑名单
  - 请求频率限制（Rate Limiting）

- **事件处理**
  - 事件数据解析
  - 数据清洗和转换
  - 用户身份关联
  - 地理位置解析（基于 IP）
  - 设备信息解析
  - 事件去重处理

- **数据存储**
  - 原始事件存储（保留完整元数据）
  - 异步写入优化
  - 批量插入优化
  - 数据压缩存储
  - 分区表设计（按日期分区）

#### Scenario: 接收并存储事件
- **WHEN** 前端发送事件到 POST /api/tracking/events
- **THEN** 系统验证请求签名和数据格式，解析事件数据，关联用户信息，存储到数据库，返回成功响应

#### Scenario: 批量事件处理
- **WHEN** 前端批量发送 100 个事件到 POST /api/tracking/events/batch
- **THEN** 系统批量验证、批量处理、批量存储，返回处理结果统计

### Requirement: 数据库存储优化
The system SHALL store all raw tracking events with complete metadata and optimize for query performance.

#### 功能点
- **事件存储表设计**
  - tracking_events（事件主表）
  - tracking_event_properties（事件属性表）
  - tracking_sessions（会话表）
  - tracking_users（追踪用户表）

- **索引策略**
  - 主键索引（id）
  - 时间索引（created_at）
  - 用户索引（user_id）
  - 事件名称索引（event_name）
  - 复合索引（event_name + created_at）
  - 分区索引（按日期分区）

- **数据完整性**
  - 外键约束
  - 数据校验规则
  - 唯一性约束（事件去重）
  - 级联删除规则

- **数据保留策略**
  - 原始数据保留期（如 90 天）
  - 聚合数据保留期（如 1 年）
  - 自动归档机制
  - 数据清理任务

- **合规性要求**
  - 用户同意追踪（GDPR）
  - 数据匿名化
  - 用户数据删除权利
  - 数据访问日志

#### Scenario: 高效查询事件
- **WHEN** 查询最近 7 天的"button_click"事件
- **THEN** 系统利用时间索引和事件名称索引，在 100ms 内返回结果

### Requirement: 实时分析仪表板
The system SHALL provide a real-time analytics dashboard for viewing and analyzing tracking data.

#### 功能点
- **实时结果表**
  - 事件总数统计
  - 事件类型分布
  - 用户活跃度统计
  - 页面访问排行
  - 事件趋势图（实时更新）

- **过滤和排序**
  - 按时间范围过滤
  - 按事件类型过滤
  - 按用户群体过滤
  - 按设备类型过滤
  - 按自定义属性过滤
  - 多维度排序

- **数据分段分析**
  - 用户分群（新用户/老用户）
  - 设备分段（移动端/PC 端）
  - 地域分段（省/市）
  - 渠道分段（来源渠道）
  - 自定义分段

- **可视化组件**
  - 折线图（趋势分析）
  - 柱状图（对比分析）
  - 饼图（占比分析）
  - 表格（详细数据）
  - 漏斗图（转化分析）
  - 热力图（点击热力图）

- **实时更新**
  - WebSocket 推送
  - 自动刷新（可配置间隔）
  - 数据变化提醒

#### Scenario: 查看实时仪表板
- **WHEN** 管理员访问分析仪表板页面
- **THEN** 显示实时事件统计、事件分布图表、用户活跃度趋势，数据每 10 秒自动刷新

#### Scenario: 多维度分析
- **WHEN** 管理员选择"移动端"设备类型和"最近 7 天"时间范围
- **THEN** 仪表板显示移动端用户在最近 7 天的事件统计和趋势分析

### Requirement: 性能和可靠性
The system SHALL optimize tracking implementation to minimize impact on application performance and ensure high availability.

#### 功能点
- **性能优化**
  - 异步事件发送（不阻塞主线程）
  - 批量发送优化（减少 HTTP 请求）
  - 本地缓存优化（减少存储开销）
  - 数据压缩传输（gzip）
  - CDN 加速（静态资源）

- **监控和告警**
  - 事件发送成功率监控
  - API 响应时间监控
  - 数据库写入性能监控
  - 存储空间监控
  - 异常告警（邮件/短信/钉钉）

- **高可用性**
  - 服务降级策略
  - 数据备份机制
  - 故障转移
  - 负载均衡

- **文档和培训**
  - API 文档（Swagger）
  - 集成指南
  - 最佳实践文档
  - 故障排查手册

#### Scenario: 性能监控
- **WHEN** 追踪系统运行时
- **THEN** 系统实时监控事件发送成功率、API 响应时间、数据库写入性能，当指标异常时自动告警

#### Scenario: 服务降级
- **WHEN** 后端服务不可用
- **THEN** 前端自动切换到本地缓存模式，继续收集事件，待服务恢复后自动同步

## MODIFIED Requirements

### Requirement: 前端应用初始化
前端应用初始化时需要集成追踪系统：
- 初始化追踪 SDK
- 配置追踪参数（采样率、白名单）
- 启用自动追踪（页面浏览、错误）

### Requirement: 后端安全配置
后端需要增加追踪相关的安全配置：
- 追踪 API 的 CORS 配置
- 追踪 API 的认证配置（可选）
- 追踪数据的访问权限控制

## REMOVED Requirements
无

## 技术栈要求

### 前端
- **追踪 SDK**: 自研轻量级追踪库
- **存储**: IndexedDB / LocalStorage
- **网络**: Axios + 离线队列
- **可视化**: ECharts

### 后端
- **框架**: Spring Boot 3.2.0
- **ORM**: MyBatis-Plus 3.5.5
- **数据库**: MySQL 8.x（分区表）
- **缓存**: Redis（可选，用于实时统计）
- **异步处理**: Spring Async / 消息队列（可选）

## 数据库设计

### tracking_events（事件主表）
```sql
CREATE TABLE tracking_events (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    event_id VARCHAR(64) UNIQUE NOT NULL COMMENT '事件唯一标识',
    event_name VARCHAR(128) NOT NULL COMMENT '事件名称',
    event_category VARCHAR(64) COMMENT '事件类别',
    user_id BIGINT COMMENT '用户ID',
    session_id VARCHAR(64) COMMENT '会话ID',
    device_id VARCHAR(64) COMMENT '设备ID',
    page_url VARCHAR(512) COMMENT '页面URL',
    page_title VARCHAR(256) COMMENT '页面标题',
    referrer VARCHAR(512) COMMENT '来源页面',
    device_type VARCHAR(32) COMMENT '设备类型',
    os VARCHAR(64) COMMENT '操作系统',
    browser VARCHAR(64) COMMENT '浏览器',
    screen_resolution VARCHAR(32) COMMENT '屏幕分辨率',
    ip_address VARCHAR(64) COMMENT 'IP地址',
    country VARCHAR(64) COMMENT '国家',
    province VARCHAR(64) COMMENT '省份',
    city VARCHAR(64) COMMENT '城市',
    timestamp DATETIME NOT NULL COMMENT '事件时间戳',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_event_name (event_name),
    INDEX idx_user_id (user_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_event_name_timestamp (event_name, timestamp)
) PARTITION BY RANGE (TO_DAYS(timestamp));
```

### tracking_event_properties（事件属性表）
```sql
CREATE TABLE tracking_event_properties (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    event_id VARCHAR(64) NOT NULL COMMENT '事件ID',
    property_key VARCHAR(128) NOT NULL COMMENT '属性键',
    property_value TEXT COMMENT '属性值',
    property_type VARCHAR(32) COMMENT '属性类型',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_event_id (event_id),
    FOREIGN KEY (event_id) REFERENCES tracking_events(event_id) ON DELETE CASCADE
);
```

### tracking_sessions（会话表）
```sql
CREATE TABLE tracking_sessions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    session_id VARCHAR(64) UNIQUE NOT NULL COMMENT '会话ID',
    user_id BIGINT COMMENT '用户ID',
    device_id VARCHAR(64) COMMENT '设备ID',
    start_time DATETIME NOT NULL COMMENT '会话开始时间',
    end_time DATETIME COMMENT '会话结束时间',
    duration INT COMMENT '会话时长（秒）',
    page_views INT DEFAULT 0 COMMENT '页面浏览数',
    events_count INT DEFAULT 0 COMMENT '事件数',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_session_id (session_id),
    INDEX idx_user_id (user_id),
    INDEX idx_start_time (start_time)
);
```

### tracking_users（追踪用户表）
```sql
CREATE TABLE tracking_users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    device_id VARCHAR(64) UNIQUE NOT NULL COMMENT '设备ID',
    user_id BIGINT COMMENT '用户ID（登录后关联）',
    first_visit DATETIME NOT NULL COMMENT '首次访问时间',
    last_visit DATETIME COMMENT '最后访问时间',
    visit_count INT DEFAULT 0 COMMENT '访问次数',
    device_type VARCHAR(32) COMMENT '设备类型',
    os VARCHAR(64) COMMENT '操作系统',
    browser VARCHAR(64) COMMENT '浏览器',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_device_id (device_id),
    INDEX idx_user_id (user_id)
);
```

## 性能要求
- 前端事件发送延迟 < 100ms（不阻塞主线程）
- 后端 API 响应时间 < 200ms（P95）
- 数据库写入 TPS > 1000
- 批量写入 TPS > 5000
- 查询响应时间 < 500ms（百万级数据）
- 事件丢失率 < 0.1%
- 系统可用性 > 99.9%

## 安全要求
- 数据传输加密（HTTPS）
- 敏感信息脱敏
- 用户隐私保护（GDPR 合规）
- 防止数据伪造（请求签名）
- 访问权限控制
