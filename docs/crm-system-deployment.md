# CRM 系统部署和使用文档

## 目录

- [1. 系统概述](#1-系统概述)
  - [1.1 CRM 系统功能介绍](#11-crm-系统功能介绍)
  - [1.2 五大模块说明](#12-五大模块说明)
  - [1.3 技术架构](#13-技术架构)
- [2. 数据库部署](#2-数据库部署)
  - [2.1 部署前置条件](#21-部署前置条件)
  - [2.2 执行数据库迁移](#22-执行数据库迁移)
  - [2.3 验证表创建成功](#23-验证表创建成功)
- [3. 后端部署](#3-后端部署)
  - [3.1 编译和打包](#31-编译和打包)
  - [3.2 配置文件说明](#32-配置文件说明)
  - [3.3 定时任务配置](#33-定时任务配置)
  - [3.4 启用定时任务](#34-启用定时任务)
  - [3.5 启动后端服务](#35-启动后端服务)
- [4. 前端部署](#4-前端部署)
  - [4.1 安装依赖](#41-安装依赖)
  - [4.2 环境变量配置](#42-环境变量配置)
  - [4.3 编译打包](#43-编译打包)
  - [4.4 部署到生产环境](#44-部署到生产环境)
- [5. API 文档](#5-api-文档)
  - [5.1 API 接口列表](#51-api-接口列表)
  - [5.2 接口使用说明](#52-接口使用说明)
  - [5.3 请求/响应示例](#53-请求响应示例)
- [6. 用户使用手册](#6-用户使用手册)
  - [6.1 客户管理使用指南](#61-客户管理使用指南)
  - [6.2 会员管理使用指南](#62-会员管理使用指南)
  - [6.3 营销管理使用指南](#63-营销管理使用指南)
  - [6.4 客户服务使用指南](#64-客户服务使用指南)
  - [6.5 复购管理使用指南](#65-复购管理使用指南)
- [7. 常见问题](#7-常见问题)
  - [7.1 部署问题排查](#71-部署问题排查)
  - [7.2 定时任务不执行的处理](#72-定时任务不执行的处理)
  - [7.3 数据同步问题](#73-数据同步问题)
- [8. 附录](#8-附录)
  - [8.1 数据库表结构说明](#81-数据库表结构说明)
  - [8.2 定时任务 cron 表达式说明](#82-定时任务-cron-表达式说明)
  - [8.3 权限配置说明](#83-权限配置说明)

---

## 1. 系统概述

### 1.1 CRM 系统功能介绍

宠物服务平台 CRM（Customer Relationship Management，客户关系管理）系统是专为宠物服务行业设计的一站式客户管理解决方案。系统通过集成客户管理、会员管理、营销管理、客户服务和复购管理五大核心功能模块，帮助商家实现：

- **客户资源数字化**：建立完整的客户档案，记录客户基本信息、消费历史、服务偏好
- **会员体系精细化**：构建多级会员体系，通过积分、等级、权益激励客户持续消费
- **营销活动精准化**：基于客户数据分析，实施精准营销策略，提高转化率
- **服务流程标准化**：规范服务流程，提升服务质量和客户满意度
- **复购增长智能化**：通过数据分析和智能推荐，提高客户复购率，降低流失率

**适用场景**：
- 宠物美容店
- 宠物医院
- 宠物寄养中心
- 宠物用品商店
- 综合宠物服务中心

### 1.2 五大模块说明

#### 模块一：客户管理

**核心功能**：
- **客户信息管理**：录入、编辑、查询客户基本信息（姓名、联系方式、宠物信息等）
- **客户分类管理**：按客户价值、来源、消费习惯等维度进行分类
- **客户标签体系**：建立客户标签，支持自定义标签和智能标签
- **客户跟进记录**：记录每次客户沟通内容，支持下次跟进提醒
- **客户画像分析**：基于消费数据生成客户画像，包括消费能力、偏好、活跃度等

**业务价值**：
- 建立 360 度客户视图，全面了解客户需求
- 提升客户转化率，从潜在客户到成交客户
- 优化客户服务体验，提高客户满意度

#### 模块二：会员管理

**核心功能**：
- **会员等级体系**：支持多级会员等级（如普通、白银、黄金、铂金、钻石）
- **会员权益配置**：为不同等级会员配置不同权益（折扣、积分倍数、专属服务等）
- **会员积分管理**：积分获取、积分消费、积分兑换、积分有效期管理
- **会员生命周期**：新会员、活跃会员、沉默会员、流失会员的自动识别和转化
- **会员统计分析**：会员增长趋势、会员价值分析、会员留存率分析

**业务价值**：
- 提升客户忠诚度，增加客户粘性
- 激励客户持续消费，提高客单价
- 延长客户生命周期价值

#### 模块三：营销管理

**核心功能**：
- **营销活动管理**：创建和管理各类营销活动（满减、折扣、买赠、拼团、秒杀等）
- **优惠券管理**：优惠券模板创建、发放、核销、统计
- **精准营销**：基于客户标签和画像，定向推送营销信息
- **营销效果分析**：营销活动转化率、ROI 分析、优惠券核销率分析

**业务价值**：
- 提高营销精准度，降低营销成本
- 提升营销转化效果，增加销售收入
- 数据驱动营销决策，优化营销策略

#### 模块四：客户服务

**核心功能**：
- **服务预约管理**：客户在线预约服务，商家确认和安排
- **服务记录跟踪**：记录服务过程，支持服务评价
- **客户反馈收集**：收集客户对服务的意见和建议
- **投诉处理流程**：规范的投诉处理流程，支持满意度评价
- **客服工单管理**：客服工单分配、处理、跟踪、归档

**业务价值**：
- 提升客户满意度，建立良好口碑
- 优化服务质量，持续改进
- 及时处理客户问题，降低客户流失

#### 模块五：复购管理

**核心功能**：
- **复购数据分析**：复购率统计、复购周期分析、复购商品/服务分析
- **流失预警**：识别可能流失的客户，提前预警
- **智能推荐**：基于客户历史消费和偏好，智能推荐商品和服务
- **自动回购提醒**：根据消费周期，自动发送回购提醒
- **客户召回策略**：针对流失客户制定召回策略

**业务价值**：
- 提高客户复购率，增加稳定收入
- 降低客户流失率，减少获客成本
- 挖掘客户终身价值，实现持续增长

### 1.3 技术架构

```
┌─────────────────────────────────────────────────┐
│                 前端层 (Frontend)                │
│  Vue 3.5 + TypeScript + Element Plus + Pinia    │
│              端口：5173 (开发) / 80 (生产)       │
└───────────────────┬─────────────────────────────┘
                    │ HTTP/HTTPS
                    │ RESTful API
┌───────────────────▼─────────────────────────────┐
│                 后端层 (Backend)                 │
│    Spring Boot 3.2 + Spring Security + JWT       │
│              端口：8080                          │
└───────────────────┬─────────────────────────────┘
                    │ JDBC / MyBatis-Plus
┌───────────────────▼─────────────────────────────┐
│                数据层 (Database)                 │
│            MySQL 8.0 + UTF8MB4                   │
│              数据库：cg                          │
└─────────────────────────────────────────────────┘
```

**技术栈详情**：

| 层级 | 技术 | 版本 | 说明 |
|------|------|------|------|
| 前端框架 | Vue | 3.5 | 渐进式 JavaScript 框架 |
| 构建工具 | Vite | 8.x | 下一代前端构建工具 |
| UI 组件库 | Element Plus | 2.13 | 基于 Vue 3 的组件库 |
| 状态管理 | Pinia | 3.x | Vue 3 官方状态管理库 |
| 路由 | Vue Router | 5.x | Vue 官方路由 |
| 后端框架 | Spring Boot | 3.2.0 | Java 全栈框架 |
| 安全框架 | Spring Security | - | 认证和授权 |
| Token | JWT | - | JSON Web Token |
| ORM | MyBatis-Plus | 3.5.5 | Java 持久层框架 |
| 数据库 | MySQL | 8.x | 关系型数据库 |
| Java 版本 | JDK | 17 | Java 开发工具包 |

---

## 2. 数据库部署

### 2.1 部署前置条件

#### 系统要求

| 组件 | 最低要求 | 推荐配置 |
|------|---------|---------|
| CPU | 2 核 | 4 核及以上 |
| 内存 | 4GB | 8GB 及以上 |
| 磁盘 | 20GB 可用空间 | 50GB 及以上 SSD |
| 网络 | 稳定的网络连接 | 千兆网络 |

#### 软件环境

**必须安装的软件**：

1. **MySQL 8.0+**
   ```powershell
   # 检查 MySQL 是否安装
   mysql --version
   
   # 如未安装，访问 https://dev.mysql.com/downloads/mysql/ 下载安装
   ```

2. **JDK 17+**（后端编译和运行）
   ```powershell
   # 检查 JDK 是否安装
   java -version
   
   # 如未安装，访问 https://www.oracle.com/java/technologies/downloads/#jdk17-windows 下载安装
   ```

3. **Maven 3.8+**（后端构建工具）
   ```powershell
   # 检查 Maven 是否安装
   mvn --version
   
   # 如未安装，访问 https://maven.apache.org/download.cgi 下载安装
   ```

4. **Node.js 18+**（前端编译）
   ```powershell
   # 检查 Node.js 是否安装
   node --version
   npm --version
   
   # 如未安装，访问 https://nodejs.org/ 下载安装
   ```

#### 数据库准备

1. **创建数据库**
   ```sql
   -- 以 root 用户登录 MySQL
   mysql -u root -p
   
   -- 创建数据库（如已存在则跳过）
   CREATE DATABASE IF NOT EXISTS cg 
   DEFAULT CHARACTER SET utf8mb4 
   DEFAULT COLLATE utf8mb4_unicode_ci;
   
   -- 查看数据库
   SHOW DATABASES;
   
   -- 退出
   EXIT;
   ```

2. **验证数据库连接**
   ```powershell
   # 测试连接
   mysql -u root -p -e "SHOW DATABASES;"
   ```

### 2.2 执行数据库迁移

CRM 系统的数据库迁移脚本位于 `migrations/` 目录下，按顺序执行以下脚本：

#### 步骤一：创建 CRM 核心表

```powershell
# 进入项目根目录
cd e:\g\petshop

# 执行第一个迁移脚本，创建 14 张核心表
mysql -u root -p cg < migrations\001_create_crm_tables.sql
```

**创建的表清单**：

| 序号 | 表名 | 说明 |
|------|------|------|
| 1 | crm_customer | 客户表 |
| 2 | crm_customer_tag | 客户标签表 |
| 3 | crm_customer_tag_relation | 客户标签关系表 |
| 4 | crm_customer_followup | 客户跟进记录表 |
| 5 | crm_member_level | 会员等级表 |
| 6 | crm_member | 会员表 |
| 7 | crm_member_points_log | 会员积分流水表 |
| 8 | crm_marketing_campaign | 营销活动表 |
| 9 | crm_marketing_coupon | 优惠券表 |
| 10 | crm_coupon_instance | 优惠券实例表 |
| 11 | crm_service_request | 服务请求表 |
| 12 | crm_satisfaction_survey | 满意度调查表 |
| 13 | crm_survey_response | 调查回复表 |
| 14 | crm_referral | 客户推荐表 |

#### 步骤二：初始化会员等级数据

```powershell
# 执行第二个迁移脚本，初始化默认会员等级
mysql -u root -p cg < migrations\002_init_member_levels.sql
```

**初始化的数据**：

| 等级 | 等级代码 | 最低消费 | 最低积分 | 折扣率 | 积分倍率 |
|------|---------|---------|---------|-------|---------|
| 普通会员 | V1 | 0 元 | 0 分 | 100% | 1.0x |
| 白银会员 | V2 | 1000 元 | 1000 分 | 95% | 1.2x |
| 黄金会员 | V3 | 5000 元 | 5000 分 | 90% | 1.5x |
| 铂金会员 | V4 | 10000 元 | 10000 分 | 85% | 1.8x |
| 钻石会员 | V5 | 20000 元 | 20000 分 | 80% | 2.0x |

#### 步骤三：初始化客户标签数据（可选）

```powershell
# 执行第三个迁移脚本，初始化默认客户标签
mysql -u root -p cg < migrations\003_init_customer_tags.sql
```

**初始化的标签**：

- 高价值客户
- 活跃客户
- 沉睡客户
- 流失客户
- 新客户
- 宠物爱好者
- 价格敏感
- 品质优先

#### 步骤四：验证数据初始化

```powershell
# 验证会员等级数据
mysql -u root -p cg -e "SELECT id, name, level_code, min_consumption, discount_rate FROM crm_member_level ORDER BY sort;"

# 验证客户标签数据
mysql -u root -p cg -e "SELECT id, name, color, status FROM crm_customer_tag ORDER BY sort;"
```

### 2.3 验证表创建成功

#### 方法一：查看所有表

```sql
-- 登录 MySQL
mysql -u root -p

-- 使用数据库
USE cg;

-- 查看所有 CRM 表
SHOW TABLES LIKE 'crm_%';

-- 预期结果（14 张表）：
-- crm_customer
-- crm_customer_tag
-- crm_customer_tag_relation
-- crm_customer_followup
-- crm_member_level
-- crm_member
-- crm_member_points_log
-- crm_marketing_campaign
-- crm_marketing_coupon
-- crm_coupon_instance
-- crm_service_request
-- crm_satisfaction_survey
-- crm_survey_response
-- crm_referral
```

#### 方法二：查看表结构

```sql
-- 查看客户表结构
DESCRIBE crm_customer;

-- 查看会员等级表结构
DESCRIBE crm_member_level;

-- 查看营销活动表结构
DESCRIBE crm_marketing_campaign;
```

#### 方法三：使用脚本验证

```powershell
# 创建验证脚本
$verifyScript = @"
USE cg;

SELECT '验证 CRM 表创建情况...' AS message;

-- 检查表数量
SELECT COUNT(*) AS table_count 
FROM information_schema.tables 
WHERE table_schema = 'cg' 
AND table_name LIKE 'crm_%';

-- 检查会员等级数据
SELECT COUNT(*) AS member_level_count FROM crm_member_level;

-- 检查客户标签数据
SELECT COUNT(*) AS customer_tag_count FROM crm_customer_tag;

SELECT '验证完成！' AS message;
"@

# 执行验证
mysql -u root -p < $verifyScript
```

**预期输出**：
```
message: 验证 CRM 表创建情况...
table_count: 14
member_level_count: 5
customer_tag_count: 8
message: 验证完成！
```

---

## 3. 后端部署

### 3.1 编译和打包

#### 方式一：开发环境编译

```powershell
# 进入项目根目录
cd e:\g\petshop

# 清理并编译（包含测试）
./mvnw clean compile

# 跳过测试编译（推荐）
./mvnw clean compile -DskipTests
```

#### 方式二：生产环境打包

```powershell
# 清理并打包为可执行 JAR
./mvnw clean package -DskipTests

# 打包产物位置
# target/petshop-crm-0.0.1-SNAPSHOT.jar
```

#### 方式三：使用 IntelliJ IDEA

1. 打开项目到 IntelliJ IDEA
2. 点击右侧 Maven 面板
3. 展开 `Lifecycle`
4. 双击 `clean` 清理
5. 双击 `package` 打包

#### 编译成功标志

```
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
[INFO] Total time:  15.320 s
[INFO] Finished at: 2026-04-26T10:30:00+08:00
[INFO] ------------------------------------------------------------------------
```

### 3.2 配置文件说明

#### 主配置文件：application.yml

配置文件位置：`src/main/resources/application.yml`

```yaml
# ==================== 数据库配置 ====================
spring:
  datasource:
    # 数据库连接 URL
    # 格式：jdbc:mysql://主机：端口/数据库名？参数
    url: jdbc:mysql://localhost:3306/cg?useSSL=false&serverTimezone=Asia/Shanghai&characterEncoding=utf8&createDatabaseIfNotExist=true
    
    # 数据库用户名
    username: root
    
    # 数据库密码（生产环境建议使用环境变量）
    password: 123456
    
    # MySQL 驱动类名
    driver-class-name: com.mysql.cj.jdbc.Driver

  # JPA 配置
  jpa:
    hibernate:
      # DDL 策略：none-不自动创建表
      ddl-auto: none
    # 显示 SQL 语句
    show-sql: true
    properties:
      hibernate:
        # 格式化 SQL
        format_sql: true
        # MySQL 8 方言
        dialect: org.hibernate.dialect.MySQL8Dialect

# ==================== 服务器配置 ====================
server:
  # 服务端口
  port: 8080
  
  # 上下文路径（默认为/）
  servlet:
    context-path: /

# ==================== JWT 安全配置 ====================
jwt:
  # JWT 密钥（生产环境必须更换为强随机字符串）
  # 长度至少 32 个字符
  secret: petshop-default-secret-key-for-jwt-token-generation-and-validation-must-be-at-least-256-bits
  
  # Token 过期时间（毫秒）
  # 86400000 = 24 小时
  expiration: 86400000
  
  # Token 前缀
  token-prefix: "Bearer "
  
  # Token 所在请求头
  header: "Authorization"

# ==================== CORS 跨域配置 ====================
cors:
  # 允许的源地址（多个地址用逗号分隔）
  allowed-origins: http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,http://127.0.0.1:3000
  
  # 允许的 HTTP 方法
  allowed-methods: GET,POST,PUT,DELETE,OPTIONS,PATCH
  
  # 允许的请求头
  allowed-headers: Authorization,Content-Type,X-Requested-With,Accept,Origin
  
  # 是否允许携带凭证
  allow-credentials: true
  
  # 预检请求缓存时间（秒）
  max-age: 3600

# ==================== CRM 定时任务配置 ====================
crm:
  task:
    # 会员相关定时任务
    member:
      # 会员到期检查：每天早上 9 点执行
      expiring-check: 0 0 9 * * ?
      
      # 会员升级检查：每天凌晨 2 点执行
      upgrade-check: 0 0 2 * * ?
      
      # 会员积分过期检查：每月 1 号凌晨 3 点执行
      points-expiry: 0 0 3 1 * ?
    
    # 优惠券相关定时任务
    coupon:
      # 优惠券到期检查：每天上午 10 点执行
      expiring-check: 0 0 10 * * ?
    
    # 营销活动相关定时任务
    campaign:
      # 自动开始活动：每小时整点执行
      auto-start: 0 0 * * * ?
      
      # 自动结束活动：每小时整点执行
      auto-end: 0 0 * * * ?
    
    # 复购管理相关定时任务
    repurchase:
      # 回购提醒：每天上午 11 点执行
      reminder: 0 0 11 * * ?
      
      # 流失客户检查：每周一早上 8 点执行
      churn-check: 0 0 8 ? * MON
```

#### 使用环境变量（生产环境推荐）

```powershell
# 设置环境变量
$env:SPRING_DATASOURCE_URL="jdbc:mysql://prod-db:3306/cg?useSSL=true&serverTimezone=Asia/Shanghai"
$env:SPRING_DATASOURCE_USERNAME="crm_prod"
$env:SPRING_DATASOURCE_PASSWORD="secure_password_123"
$env:JWT_SECRET="production-secret-key-minimum-32-characters-long"

# 启动应用
java -jar target/petshop-crm-0.0.1-SNAPSHOT.jar
```

### 3.3 定时任务配置

CRM 系统包含以下定时任务：

#### 会员管理定时任务

**文件位置**：`src/main/java/com/petshop/task/CrmMemberTask.java`

| 任务方法 | 功能说明 | 默认 Cron 表达式 | 执行时间 |
|---------|---------|-----------------|---------|
| `checkMemberExpiring()` | 检查即将到期的会员 | `0 0 9 * * ?` | 每天 9:00 |
| `checkMemberUpgrades()` | 自动升级会员等级 | `0 0 2 * * ?` | 每天 2:00 |
| `checkPointsExpiry()` | 检查积分过期 | `0 0 3 1 * ?` | 每月 1 号 3:00 |

**任务说明**：

1. **会员到期检查**
   - 扫描未来 7 天内到期的会员
   - 发送到期提醒通知（短信/邮件）
   - 提供续费优惠信息

2. **会员自动升级**
   - 检查所有会员的消费金额和积分
   - 满足升级条件的自动升级
   - 发送升级通知和权益说明

3. **积分过期检查**
   - 检查即将过期的积分
   - 发送积分过期提醒
   - 清理已过期积分

#### 营销管理定时任务

**文件位置**：`src/main/java/com/petshop/task/CrmMarketingTask.java`

| 任务方法 | 功能说明 | 默认 Cron 表达式 | 执行时间 |
|---------|---------|-----------------|---------|
| `checkExpiringCoupons()` | 检查即将过期的优惠券 | `0 0 10 * * ?` | 每天 10:00 |
| `autoStartCampaigns()` | 自动开始到期的活动 | `0 0 * * * ?` | 每小时整点 |
| `autoEndCampaigns()` | 自动结束到期的活动 | `0 0 * * * ?` | 每小时整点 |

**任务说明**：

1. **优惠券到期检查**
   - 扫描未来 3 天内过期的优惠券
   - 发送到期提醒给用户
   - 刺激用户尽快使用

2. **活动自动开始**
   - 检查开始时间已到但未开始的活动
   - 自动将状态改为"进行中"
   - 发送活动开始通知

3. **活动自动结束**
   - 检查结束时间已到的活动
   - 自动将状态改为"已结束"
   - 统计活动效果数据

#### 复购管理定时任务

**文件位置**：`src/main/java/com/petshop/task/CrmRepurchaseTask.java`

| 任务方法 | 功能说明 | 默认 Cron 表达式 | 执行时间 |
|---------|---------|-----------------|---------|
| `sendRepurchaseReminders()` | 发送回购提醒 | `0 0 11 * * ?` | 每天 11:00 |
| `checkChurnCustomers()` | 检查流失客户 | `0 0 8 ? * MON` | 每周一 8:00 |

**任务说明**：

1. **回购提醒**
   - 根据客户历史消费周期
   - 预测客户应该回购的时间
   - 发送回购提醒和优惠券

2. **流失客户检查**
   - 识别超过 N 天未消费的客户
   - 标记为流失风险客户
   - 制定召回策略

### 3.4 启用定时任务

#### 方式一：使用 @EnableScheduling 注解

**启动类配置**：`src/main/java/com/petshop/PetshopApplication.java`

```java
package com.petshop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling  // 启用定时任务
public class PetshopApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(PetshopApplication.class, args);
    }
}
```

#### 方式二：通过配置文件启用/禁用

在 `application.yml` 中添加：

```yaml
spring:
  task:
    scheduling:
      # 启用定时任务
      enabled: true
      
      # 线程池配置
      pool:
        size: 10
        max-size: 20
        keep-alive: 60s
        queue-capacity: 100
```

#### 方式三：动态控制定时任务

创建配置类控制定时任务开关：

```java
package com.petshop.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "crm.task")
public class TaskProperties {
    
    private boolean enabled = true;
    
    // getters and setters
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
}
```

在定时任务中使用：

```java
@Component
public class CrmMemberTask {
    
    @Resource
    private TaskProperties taskProperties;
    
    @Scheduled(cron = "${crm.task.member.upgrade-check:0 0 2 * * ?}")
    public void checkMemberUpgrades() {
        // 如果定时任务被禁用，则不执行
        if (!taskProperties.isEnabled()) {
            return;
        }
        
        logger.info("开始执行会员等级自动升级定时任务");
        try {
            crmMemberService.autoUpgradeAllMembers();
            logger.info("会员等级自动升级完成");
        } catch (Exception e) {
            logger.error("会员等级自动升级失败", e);
        }
    }
}
```

### 3.5 启动后端服务

#### 方式一：使用 Maven 启动（开发环境）

```powershell
# 进入项目根目录
cd e:\g\petshop

# 启动后端服务（使用默认配置）
./mvnw spring-boot:run

# 指定环境启动
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

#### 方式二：使用 JAR 包启动（生产环境）

```powershell
# 启动服务
java -jar target/petshop-crm-0.0.1-SNAPSHOT.jar

# 指定环境启动
java -jar target/petshop-crm-0.0.1-SNAPSHOT.jar --spring.profiles.active=prod

# 使用环境变量启动
$env:SPRING_PROFILES_ACTIVE="prod"
java -jar target/petshop-crm-0.0.1-SNAPSHOT.jar
```

#### 方式三：使用 PowerShell 脚本启动

项目提供了完整的启动脚本：

```powershell
# 执行启动脚本
.\start-crm-system.ps1

# 带参数启动
.\start-crm-system.ps1 -SkipTests -ValidateCRM
```

#### 验证启动成功

1. **查看启动日志**
   ```
   
   2026-04-26 10:30:00.000  INFO 12345 --- [           main] com.petshop.PetshopApplication           : Started PetshopApplication in 15.320 seconds
   2026-04-26 10:30:00.001  INFO 12345 --- [           main] o.s.b.w.embedded.tomcat.TomcatWebServer  : Tomcat started on port(s): 8080 (http)
   
   ```

2. **访问健康检查接口**
   ```powershell
   # 使用 curl 测试
   curl http://localhost:8080/api/health
   
   # 预期返回
   {
     "code": 200,
     "message": "success",
     "data": {
       "status": "UP",
       "timestamp": "2026-04-26T10:30:00"
     }
   }
   ```

3. **访问 API 文档**
   
   浏览器打开：`http://localhost:8080/swagger-ui.html`
   
   检查是否存在以下 API 分组：
   - 客户管理 API
   - 会员管理 API
   - 营销管理 API
   - 客户服务 API
   - 复购管理 API

4. **检查端口占用**
   ```powershell
   # 检查 8080 端口
   netstat -ano | findstr :8080
   
   # 应该看到类似输出
   # TCP    0.0.0.0:8080           0.0.0.0:0              LISTENING       12345
   ```

---

## 4. 前端部署

### 4.1 安装依赖

#### 步骤一：进入前端项目目录

```powershell
# 进入前端项目目录
cd e:\g\petshop\petshop-vue
```

#### 步骤二：安装 Node.js 依赖

```powershell
# 使用默认源安装（可能较慢）
npm install

# 使用淘宝镜像加速（推荐）
npm install --registry=https://registry.npmmirror.com

# 或者使用 yarn
yarn install --registry https://registry.npmmirror.com
```

#### 步骤三：验证依赖安装成功

```powershell
# 检查 node_modules 目录
ls node_modules

# 查看已安装的主要依赖
npm list --depth=0
```

**预期输出**：
```
petshop-vue@1.0.0
├── vue@3.5.0
├── vue-router@5.0.0
├── pinia@3.0.0
├── element-plus@2.13.0
├── axios@1.6.0
├── typescript@5.0.0
└── vite@8.0.0
```

#### 常见问题：依赖安装失败

**问题 1：网络超时**
```powershell
# 清除 npm 缓存
npm cache clean --force

# 增加超时时间
npm config set fetch-retry-mintimeout 20000
npm config set fetch-retry-maxtimeout 120000

# 重新安装
npm install --registry=https://registry.npmmirror.com
```

**问题 2：node-sass 编译失败**
```powershell
# 使用 dart-sass 替代
npm uninstall node-sass
npm install sass sass-loader
```

**问题 3：权限问题**
```powershell
# 以管理员身份运行 PowerShell
# 或者修改 npm 全局目录
npm config set prefix "D:\npm-global"
```

### 4.2 环境变量配置

#### 环境配置文件

前端项目使用 `.env` 文件管理环境变量：

```
petshop-vue/
├── .env                    # 所有环境共用
├── .env.development        # 开发环境
├── .env.production         # 生产环境
└── .env.test              # 测试环境
```

#### 开发环境配置

创建或编辑 `.env.development`：

```env
# 应用标题
VITE_APP_TITLE=宠物服务平台 - CRM 系统

# API 基础地址
VITE_API_BASE_URL=http://localhost:8080

# 是否使用 Mock 数据
# true: 使用 Mock 数据（不依赖后端）
# false: 使用真实 API
VITE_USE_MOCK=false

# 版本号
VITE_APP_VERSION=1.0.0

# 是否启用性能监控
VITE_ENABLE_PERFORMANCE=false

# 日志级别：debug | info | warn | error
VITE_LOG_LEVEL=debug
```

#### 生产环境配置

创建或编辑 `.env.production`：

```env
# 应用标题
VITE_APP_TITLE=宠物服务平台 - CRM 系统

# API 基础地址（生产环境后端地址）
VITE_API_BASE_URL=https://api.petshop-crm.com

# 是否使用 Mock 数据（生产环境必须为 false）
VITE_USE_MOCK=false

# 版本号
VITE_APP_VERSION=1.0.0

# 是否启用性能监控
VITE_ENABLE_PERFORMANCE=true

# 日志级别
VITE_LOG_LEVEL=error

# CDN 地址（可选）
VITE_CDN_URL=https://cdn.petshop-crm.com
```

#### 环境变量使用

在代码中使用环境变量：

```typescript
// src/api/request.ts
import axios from 'axios'

const request = axios.create({
  // 使用环境变量配置 API 基础地址
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000
})

export default request
```

```vue
<!-- src/components/AppHeader.vue -->
<template>
  <div class="app-header">
    <h1>{{ appTitle }}</h1>
    <span class="version">v{{ version }}</span>
  </div>
</template>

<script setup lang="ts">
const appTitle = import.meta.env.VITE_APP_TITLE
const version = import.meta.env.VITE_APP_VERSION
</script>
```

### 4.3 编译打包

#### 开发环境运行

```powershell
# 进入前端项目目录
cd e:\g\petshop\petshop-vue

# 启动开发服务器
npm run dev

# 指定端口启动
npm run dev -- --port 5174

# 强制启动（端口被占用时）
npm run dev -- --force
```

**预期输出**：
```
  VITE v8.0.0  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

**访问地址**：`http://localhost:5173`

#### 生产环境构建

```powershell
# 编译打包
npm run build

# 预览构建结果
npm run preview

# 预览地址
# http://localhost:4173
```

**构建产物**：
```
petshop-vue/dist/
├── index.html              # 入口 HTML
├── assets/                 # 静态资源
│   ├── css/
│   │   ├── index.a1b2c3d4.css
│   │   └── vendor.e5f6g7h8.css
│   └── js/
│       ├── index.i9j0k1l2.js
│       ├── vendor.m3n4o5p6.js
│       └── chunk-q7r8s9t0.js
└── static/                 # 公共静态资源
    ├── images/
    └── fonts/
```

#### 代码检查和测试

```powershell
# TypeScript 类型检查
npm run type-check

# ESLint 代码检查
npm run lint

# ESLint 自动修复
npm run lint:fix

# 运行单元测试
npm run test

# 运行 E2E 测试
npm run test:e2e

# 生成测试覆盖率报告
npm run test:coverage
```

#### 构建分析

```powershell
# 分析打包产物大小
npm run build:analyze
```

生成 `stats.html` 文件，可视化查看各个模块的大小。

### 4.4 部署到生产环境

#### 方式一：Nginx 部署

**步骤一：安装 Nginx**

```powershell
# 下载 Nginx
# 访问：http://nginx.org/en/download.html
# 下载 Windows 版本并解压到 C:\nginx

# 验证安装
C:\nginx\nginx.exe -v
```

**步骤二：配置 Nginx**

编辑 `C:\nginx\conf\nginx.conf`：

```nginx
worker_processes  1;

events {
    worker_connections  1024;
}

http {
    include       mime.types;
    default_type  application/octet-stream;
    sendfile        on;
    keepalive_timeout  65;

    # 前端服务器配置
    server {
        listen       80;
        server_name  crm.petshop.com;

        # 前端静态文件目录
        root         D:/petshop/dist;
        index        index.html;

        # SPA 路由支持
        location / {
            try_files $uri $uri/ /index.html;
        }

        # 后端 API 代理
        location /api {
            proxy_pass         http://localhost:8080;
            proxy_set_header   Host $host;
            proxy_set_header   X-Real-IP $remote_addr;
            proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header   X-Forwarded-Proto $scheme;
            
            # 超时设置
            proxy_connect_timeout  60s;
            proxy_send_timeout     60s;
            proxy_read_timeout     60s;
        }

        # 静态资源缓存
        location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf)$ {
            expires  30d;
            add_header Cache-Control "public, immutable";
        }

        # Gzip 压缩
        gzip on;
        gzip_vary on;
        gzip_min_length 1024;
        gzip_types text/plain text/css text/xml text/javascript 
                   application/x-javascript application/xml+rss 
                   application/json application/javascript;
    }
}
```

**步骤三：启动 Nginx**

```powershell
# 启动 Nginx
C:\nginx\nginx.exe

# 重新加载配置
C:\nginx\nginx.exe -s reload

# 停止 Nginx
C:\nginx\nginx.exe -s stop
```

**步骤四：验证部署**

浏览器访问：`http://crm.petshop.com`

#### 方式二：Docker 部署

**步骤一：创建 Dockerfile**

在项目根目录创建 `Dockerfile`：

```dockerfile
# ==================== 构建阶段 ====================
FROM node:18-alpine AS builder

WORKDIR /app

# 复制 package.json
COPY package*.json ./

# 使用淘宝镜像安装依赖
RUN npm install --registry=https://registry.npmmirror.com

# 复制源代码
COPY . .

# 构建生产版本
RUN npm run build

# ==================== 运行阶段 ====================
FROM nginx:alpine

# 复制构建产物
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制 Nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]
```

**步骤二：创建 Nginx 配置**

创建 `nginx.conf`：

```nginx
server {
    listen 80;
    server_name localhost;

    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

**步骤三：创建 docker-compose.yml**

```yaml
version: '3.8'

services:
  # 前端服务
  frontend:
    build:
      context: ./petshop-vue
      dockerfile: ../Dockerfile
    ports:
      - "80:80"
    depends_on:
      - backend
    networks:
      - petshop-network

  # 后端服务
  backend:
    image: petshop-backend:latest
    ports:
      - "8080:8080"
    environment:
      - SPRING_DATASOURCE_URL=jdbc:mysql://mysql:3306/cg
      - SPRING_DATASOURCE_USERNAME=root
      - SPRING_DATASOURCE_PASSWORD=123456
    depends_on:
      - mysql
    networks:
      - petshop-network

  # MySQL 数据库
  mysql:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=123456
      - MYSQL_DATABASE=cg
    volumes:
      - mysql-data:/var/lib/mysql
      - ./migrations:/docker-entrypoint-initdb.d
    networks:
      - petshop-network

volumes:
  mysql-data:

networks:
  petshop-network:
    driver: bridge
```

**步骤四：构建和运行**

```powershell
# 构建镜像
docker-compose build

# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

**步骤五：验证部署**

浏览器访问：`http://localhost`

#### 方式三：使用启动脚本

项目提供了完整的启动脚本：

```powershell
# 执行启动脚本
.\start-crm-system.ps1

# 带参数启动
.\start-crm-system.ps1 -SkipTests -ValidateCRM -LogLevel Info
```

---

## 5. API 文档

### 5.1 API 接口列表

#### 客户管理 API

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 获取客户列表 | GET | `/api/crm/customers` | 分页查询客户列表 |
| 获取客户详情 | GET | `/api/crm/customers/{id}` | 根据 ID 查询客户详情 |
| 创建客户 | POST | `/api/crm/customers` | 创建新客户 |
| 更新客户 | PUT | `/api/crm/customers/{id}` | 更新客户信息 |
| 删除客户 | DELETE | `/api/crm/customers/{id}` | 删除客户 |
| 添加标签 | POST | `/api/crm/customers/{id}/tags` | 为客户添加标签 |
| 移除标签 | DELETE | `/api/crm/customers/{id}/tags/{tagId}` | 移除客户标签 |
| 添加跟进记录 | POST | `/api/crm/customers/{id}/followups` | 添加客户跟进记录 |
| 获取跟进记录 | GET | `/api/crm/customers/{id}/followups` | 获取客户跟进记录列表 |

#### 会员管理 API

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 获取会员列表 | GET | `/api/crm/members` | 分页查询会员列表 |
| 获取会员详情 | GET | `/api/crm/members/{id}` | 根据 ID 查询会员详情 |
| 创建会员 | POST | `/api/crm/members` | 创建新会员 |
| 更新会员 | PUT | `/api/crm/members/{id}` | 更新会员信息 |
| 会员升级 | POST | `/api/crm/members/{id}/upgrade` | 会员等级升级 |
| 获取积分 | GET | `/api/crm/members/{id}/points` | 获取会员积分 |
| 增加积分 | POST | `/api/crm/members/{id}/points` | 增加会员积分 |
| 消费积分 | POST | `/api/crm/members/{id}/points/consume` | 消费会员积分 |
| 获取会员等级 | GET | `/api/crm/member-levels` | 获取所有会员等级 |

#### 营销管理 API

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 获取活动列表 | GET | `/api/crm/campaigns` | 分页查询营销活动列表 |
| 获取活动详情 | GET | `/api/crm/campaigns/{id}` | 根据 ID 查询活动详情 |
| 创建活动 | POST | `/api/crm/campaigns` | 创建营销活动 |
| 更新活动 | PUT | `/api/crm/campaigns/{id}` | 更新营销活动 |
| 开始活动 | POST | `/api/crm/campaigns/{id}/start` | 开始营销活动 |
| 结束活动 | POST | `/api/crm/campaigns/{id}/end` | 结束营销活动 |
| 获取优惠券 | GET | `/api/crm/coupons` | 分页查询优惠券列表 |
| 创建优惠券 | POST | `/api/crm/coupons` | 创建优惠券模板 |
| 发放优惠券 | POST | `/api/crm/coupons/{id}/distribute` | 发放优惠券给用户 |
| 核销优惠券 | POST | `/api/crm/coupons/instance/{code}/use` | 核销优惠券 |

#### 客户服务 API

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 获取服务请求 | GET | `/api/crm/service-requests` | 分页查询服务请求 |
| 创建服务请求 | POST | `/api/crm/service-requests` | 创建服务请求 |
| 更新服务请求 | PUT | `/api/crm/service-requests/{id}` | 更新服务请求 |
| 分配客服 | POST | `/api/crm/service-requests/{id}/assign` | 分配客服处理 |
| 完成服务请求 | POST | `/api/crm/service-requests/{id}/complete` | 完成服务请求 |
| 获取满意度调查 | GET | `/api/crm/surveys` | 获取满意度调查列表 |
| 提交调查回复 | POST | `/api/crm/surveys/{id}/responses` | 提交调查回复 |
| 获取统计信息 | GET | `/api/crm/service/statistics` | 获取服务统计数据 |

#### 复购管理 API

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 获取复购分析 | GET | `/api/crm/repurchase/analysis` | 获取复购数据分析 |
| 获取流失预警 | GET | `/api/crm/repurchase/churn-warning` | 获取流失预警客户列表 |
| 发送回购提醒 | POST | `/api/crm/repurchase/send-reminder` | 发送回购提醒 |
| 获取智能推荐 | GET | `/api/crm/repurchase/recommendations` | 获取智能推荐列表 |
| 获取复购统计 | GET | `/api/crm/repurchase/statistics` | 获取复购统计数据 |

### 5.2 接口使用说明

#### 认证说明

所有 API 请求需要在请求头中携带 JWT Token：

```
Authorization: Bearer <your_jwt_token>
```

**获取 Token**：

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "123456"
}
```

**响应**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 86400000,
    "user": {
      "id": 1,
      "username": "admin",
      "role": "ADMIN"
    }
  }
}
```

#### 分页参数

列表接口支持分页查询，使用以下参数：

```
GET /api/crm/customers?page=1&size=10&sort=createdAt,desc
```

**参数说明**：

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| page | Integer | 1 | 页码（从 1 开始） |
| size | Integer | 10 | 每页大小 |
| sort | String | - | 排序字段，格式：`field,asc/desc` |

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "content": [...],
    "total": 100,
    "totalPages": 10,
    "size": 10,
    "number": 1
  }
}
```

#### 通用响应格式

所有 API 响应遵循统一格式：

```json
{
  "code": 200,
  "message": "success",
  "data": {},
  "timestamp": 1682500000000
}
```

**响应码说明**：

| 响应码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权（Token 无效或过期） |
| 403 | 禁止访问（权限不足） |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

### 5.3 请求/响应示例

#### 示例一：创建客户

**请求**：
```http
POST /api/crm/customers
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "name": "张三",
  "phone": "13800138000",
  "email": "zhangsan@example.com",
  "gender": "male",
  "birthday": "1990-01-01",
  "address": "北京市朝阳区 xxx 街道",
  "source": "web",
  "remark": "重要客户"
}
```

**响应**：
```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 1,
    "name": "张三",
    "phone": "13800138000",
    "email": "zhangsan@example.com",
    "gender": "male",
    "source": "web",
    "status": "active",
    "createdAt": "2026-04-26T10:30:00",
    "updatedAt": "2026-04-26T10:30:00"
  },
  "timestamp": 1682500000000
}
```

#### 示例二：查询客户列表

**请求**：
```http
GET /api/crm/customers?page=1&size=10&source=web&status=active
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**响应**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "content": [
      {
        "id": 1,
        "name": "张三",
        "phone": "13800138000",
        "email": "zhangsan@example.com",
        "source": "web",
        "status": "active",
        "totalConsumption": 5000.00,
        "createdAt": "2026-04-26T10:30:00"
      },
      {
        "id": 2,
        "name": "李四",
        "phone": "13900139000",
        "email": "lisi@example.com",
        "source": "web",
        "status": "active",
        "totalConsumption": 3000.00,
        "createdAt": "2026-04-26T11:30:00"
      }
    ],
    "total": 25,
    "totalPages": 3,
    "size": 10,
    "number": 1
  },
  "timestamp": 1682500000000
}
```

#### 示例三：会员升级

**请求**：
```http
POST /api/crm/members/1/upgrade
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "targetLevelId": 3,
  "reason": "累计消费满 5000 元"
}
```

**响应**：
```json
{
  "code": 200,
  "message": "升级成功",
  "data": {
    "memberId": 1,
    "oldLevel": {
      "id": 1,
      "name": "普通会员",
      "levelCode": "V1"
    },
    "newLevel": {
      "id": 3,
      "name": "黄金会员",
      "levelCode": "V3"
    },
    "upgradeTime": "2026-04-26T12:00:00"
  },
  "timestamp": 1682500000000
}
```

#### 示例四：发放优惠券

**请求**：
```http
POST /api/crm/coupons/1/distribute
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "targetType": "MEMBER_LEVEL",
  "targetIds": [1, 2, 3],
  "totalCount": 100,
  "sendNotification": true
}
```

**响应**：
```json
{
  "code": 200,
  "message": "发放成功",
  "data": {
    "couponId": 1,
    "couponName": "新人优惠券",
    "distributedCount": 100,
    "targetCount": 3,
    "notificationSent": true
  },
  "timestamp": 1682500000000
}
```

#### 示例五：获取复购分析

**请求**：
```http
GET /api/crm/repurchase/analysis?startDate=2026-01-01&endDate=2026-04-26
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**响应**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "overview": {
      "totalCustomers": 500,
      "repurchaseCustomers": 200,
      "repurchaseRate": 0.40,
      "avgRepurchaseCycle": 30
    },
    "trend": [
      {
        "date": "2026-01",
        "repurchaseRate": 0.35,
        "repurchaseCount": 50
      },
      {
        "date": "2026-02",
        "repurchaseRate": 0.38,
        "repurchaseCount": 60
      },
      {
        "date": "2026-03",
        "repurchaseRate": 0.40,
        "repurchaseCount": 70
      }
    ],
    "topServices": [
      {
        "serviceId": 1,
        "serviceName": "宠物美容",
        "repurchaseRate": 0.65
      },
      {
        "serviceId": 2,
        "serviceName": "宠物洗澡",
        "repurchaseRate": 0.55
      }
    ]
  },
  "timestamp": 1682500000000
}
```

---

## 6. 用户使用手册

### 6.1 客户管理使用指南

#### 6.1.1 客户列表管理

**功能说明**：
查看和管理所有客户信息，支持搜索、筛选、分页等功能。

**操作步骤**：

1. **进入客户列表页面**
   - 登录系统
   - 点击左侧菜单【客户管理】>【客户列表】

2. **查看客户信息**
   - 系统默认显示所有客户，按创建时间倒序排列
   - 列表显示：客户姓名、手机号、来源、等级、累计消费、状态等

3. **搜索客户**
   - 在搜索框输入客户姓名或手机号
   - 点击【搜索】按钮
   - 支持模糊搜索

4. **筛选客户**
   - 客户来源：线上/线下/推荐/walk-in
   - 客户等级：普通会员/白银会员/黄金会员等
   - 客户状态：活跃/潜在/流失
   - 创建时间：选择时间范围

5. **客户操作**
   - 查看详情：点击客户姓名进入详情页
   - 编辑：点击【编辑】按钮修改客户信息
   - 添加标签：为客户打标签
   - 添加跟进：记录客户跟进情况
   - 删除：点击【删除】按钮（谨慎操作）

#### 6.1.2 新增客户

**功能说明**：
录入新客户信息到系统中。

**操作步骤**：

1. **进入新增页面**
   - 在客户列表页面点击【新增客户】按钮

2. **填写客户信息**
   
   **基本信息**（必填项用 * 标注）：
   - 客户姓名 *：输入客户全名
   - 联系电话 *：输入 11 位手机号
   - 性别：选择男/女/未知
   - 生日：选择出生日期（可选）
   
   **联系信息**：
   - 邮箱：输入邮箱地址（可选）
   - 地址：输入详细地址（可选）
   
   **客户信息**：
   - 客户来源 *：选择来源渠道（线上/线下/推荐/walk-in）
   - 客户等级：选择初始等级（默认为普通会员）
   - 备注：输入备注信息（可选）

3. **保存客户**
   - 点击【保存】按钮
   - 系统自动验证必填项
   - 保存成功后跳转到客户列表

**注意事项**：
- 手机号格式必须正确
- 客户姓名不能为空
- 同一手机号会自动关联到同一客户

#### 6.1.3 客户详情

**功能说明**：
查看客户完整信息，包括基本信息、会员信息、消费记录、跟进记录等。

**页面结构**：

```
客户详情
├── 基本信息卡片
│   ├── 客户姓名、头像
│   ├── 手机号、邮箱
│   ├── 性别、生日
│   └── 地址、来源
├── 会员信息卡片
│   ├── 会员等级
│   ├── 会员积分
│   └── 累计消费
├── 标签列表
│   └── 已关联的标签
├── 消费记录
│   └── 历史消费明细
├── 跟进记录
│   └── 跟进历史
└── 操作按钮
    ├── 编辑客户
    ├── 添加标签
    └── 添加跟进
```

**操作说明**：

1. **查看基本信息**
   - 显示客户的所有基本信息

2. **查看会员信息**
   - 当前会员等级
   - 可用积分
   - 累计消费金额

3. **管理标签**
   - 点击【添加标签】
   - 选择一个或多个标签
   - 点击【确定】保存

4. **添加跟进记录**
   - 点击【添加跟进】
   - 选择跟进类型（电话/拜访/微信/短信/邮件）
   - 输入跟进内容
   - 设置下次跟进时间
   - 点击【保存】

#### 6.1.4 客户画像

**功能说明**：
基于客户消费数据和行为数据，生成客户画像分析。

**画像维度**：

1. **基础属性**
   - 性别分布
   - 年龄分布
   - 地域分布

2. **消费特征**
   - 消费能力：高/中/低
   - 消费频次：高频/中频/低频
   - 客单价：高/中/低
   - 偏好服务类型

3. **行为特征**
   - 活跃度：活跃/一般/沉默
   - 最近消费时间
   - 消费周期

4. **价值评估**
   - 客户价值评分（1-100 分）
   - 客户等级建议
   - 营销敏感度

**使用说明**：
- 在客户详情页点击【客户画像】标签
- 系统自动生成画像报告
- 根据画像制定个性化营销策略

### 6.2 会员管理使用指南

#### 6.2.1 会员等级管理

**功能说明**：
配置和管理会员等级体系，包括等级名称、权益、升级条件等。

**操作步骤**：

1. **进入等级管理页面**
   - 点击左侧菜单【会员管理】>【等级管理】

2. **查看等级列表**
   - 显示所有会员等级
   - 按等级排序（从低到高）

3. **创建会员等级**
   - 点击【新增等级】按钮
   - 填写等级信息：
     - 等级名称：如"钻石会员"
     - 等级代码：如"V5"
     - 等级图标：上传图标图片
     - 升级条件：设置消费金额和积分要求
     - 折扣率：设置会员折扣（如 8 折）
     - 积分倍率：设置积分倍数（如 2.0x）
     - 会员权益：选择或自定义权益
   - 点击【保存】

4. **编辑会员等级**
   - 点击等级卡片【编辑】按钮
   - 修改等级信息
   - 点击【保存】

5. **启用/禁用等级**
   - 点击等级卡片上的开关
   - 禁用后的等级不可被选择

**等级配置说明**：

| 配置项 | 说明 | 示例 |
|--------|------|------|
| 等级名称 | 会员等级的显示名称 | 黄金会员 |
| 等级代码 | 等级的唯一标识 | V3 |
| 升级条件 | 达到该等级需要的条件 | 消费满 5000 元且积分满 5000 分 |
| 折扣率 | 会员享受的折扣比例 | 0.90（9 折） |
| 积分倍率 | 消费时积分的倍数 | 1.5（1.5 倍积分） |
| 会员权益 | 该等级享受的权益 | 生日礼包、免费配送、专属客服 |

#### 6.2.2 会员列表管理

**功能说明**：
查看所有会员信息，支持搜索、筛选、导出等功能。

**操作步骤**：

1. **进入会员列表**
   - 点击左侧菜单【会员管理】>【会员列表】

2. **查看会员信息**
   - 会员姓名、头像
   - 会员等级
   - 会员积分
   - 累计消费
   - 会员状态
   - 到期时间

3. **搜索和筛选**
   - 按会员姓名/手机号搜索
   - 按会员等级筛选
   - 按会员状态筛选（新会员/活跃/沉默/流失）
   - 按会员有效期筛选

4. **会员操作**
   - 查看详情：点击进入会员详情页
   - 调整等级：手动调整会员等级
   - 积分操作：增加/减少积分
   - 发送消息：发送短信/邮件通知
   - 导出会员：导出会员列表为 Excel

#### 6.2.3 会员积分管理

**功能说明**：
管理会员积分，包括积分增加、积分消费、积分兑换等。

**积分获取方式**：

1. **消费获得**
   - 消费金额 × 积分倍率 = 获得积分
   - 例：消费 100 元，积分倍率 1.5，获得 150 积分

2. **行为获得**
   - 完善资料：+100 积分
   - 每日签到：+10 积分
   - 邀请好友：+200 积分
   - 发表评价：+50 积分

3. **活动获得**
   - 参加活动获得奖励积分
   - 生日礼包积分

**积分消费方式**：

1. **积分抵现**
   - 设置积分抵扣比例
   - 例：100 积分 = 1 元

2. **积分兑换**
   - 兑换商品
   - 兑换服务
   - 兑换优惠券

3. **积分抽奖**
   - 使用积分参与抽奖活动

**积分操作**：

1. **手动增加积分**
   - 进入会员详情页
   - 点击【积分操作】>【增加积分】
   - 输入积分数量和原因
   - 点击【确定】

2. **手动减少积分**
   - 进入会员详情页
   - 点击【积分操作】>【减少积分】
   - 输入积分数量和原因
   - 点击【确定】

3. **查看积分流水**
   - 进入会员详情页
   - 点击【积分流水】标签
   - 查看所有积分变动记录

#### 6.2.4 会员生命周期管理

**功能说明**：
自动识别会员所处生命周期阶段，并采取相应的运营策略。

**生命周期阶段**：

1. **新会员期（注册 0-7 天）**
   - 特征：刚注册，尚未消费或首次消费
   - 策略：
     - 发送欢迎短信和新人礼包
     - 引导完善资料
     - 推荐首次体验服务

2. **成长期（注册 7-30 天）**
   - 特征：开始消费，建立信任
   - 策略：
     - 推送优惠活动
     - 引导升级会员
     - 建立消费习惯

3. **成熟期（注册 30-90 天）**
   - 特征：稳定消费，忠诚度高
   - 策略：
     - 推荐高价值服务
     - 邀请参加 VIP 活动
     - 建立情感连接

4. **沉默期（90 天以上未消费）**
   - 特征：消费频次下降或停止消费
   - 策略：
     - 发送唤醒优惠券
     - 电话回访了解原因
     - 邀请参加召回活动

5. **流失期（180 天以上未消费）**
   - 特征：长时间未消费，可能已流失
   - 策略：
     - 发送大额召回优惠券
     - 专人电话回访
     - 提供特别关怀服务

**自动流转**：
- 系统根据会员消费行为自动更新状态
- 每天凌晨 2 点执行自动检查
- 触发状态变更时发送通知

### 6.3 营销管理使用指南

#### 6.3.1 创建营销活动

**功能说明**：
策划和创建各类营销活动，如满减、折扣、买赠等。

**活动类型**：

| 类型 | 说明 | 示例 |
|------|------|------|
| 满减活动 | 消费满一定金额减价 | 满 200 减 50 |
| 折扣活动 | 商品或服务打折 | 全场 8 折 |
| 买赠活动 | 购买指定商品赠送礼品 | 买狗粮送零食 |
| 拼团活动 | 多人拼团享受优惠价 | 3 人团立减 30% |
| 秒杀活动 | 限时限量超低价 | 9.9 元秒杀洗护套餐 |
| 套餐活动 | 组合服务优惠 | 美容 + 洗澡套餐 |

**创建步骤**：

1. **进入活动管理页面**
   - 点击左侧菜单【营销管理】>【营销活动】

2. **点击【新增活动】**
   - 进入活动创建表单

3. **填写活动信息**
   
   **基本信息**：
   - 活动名称 *：如"五一特惠活动"
   - 活动类型 *：选择满减/折扣/买赠等
   - 活动描述：详细介绍活动内容
   - 活动海报：上传活动宣传图片
   
   **活动时间**：
   - 开始时间 *：活动开始时间
   - 结束时间 *：活动结束时间
   
   **优惠规则**：
   - 根据活动类型设置相应规则
   - 满减：设置满减档位（满 200 减 50，满 500 减 150）
   - 折扣：设置折扣比例（8 折、85 折）
   - 买赠：设置购买条件和赠品
   
   **目标客户**：
   - 全部客户
   - 指定会员等级
   - 指定客户标签
   - 新客户专享
   
   **预算设置**：
   - 活动预算：总预算金额
   - 每人限享：每个客户限享次数

4. **发布活动**
   - 点击【保存并发布】
   - 活动状态变为"进行中"
   - 客户端可见活动信息

#### 6.3.2 优惠券管理

**功能说明**：
创建和管理优惠券，包括优惠券模板、发放、核销等。

**优惠券类型**：

| 类型 | 说明 | 示例 |
|------|------|------|
| 代金券 | 直接抵扣现金 | 50 元代金券 |
| 折扣券 | 享受折扣优惠 | 8 折优惠券 |
| 体验券 | 免费体验服务 | 免费洗澡一次 |
| 赠品券 | 兑换指定商品 | 兑换狗粮一袋 |

**创建优惠券模板**：

1. **进入优惠券页面**
   - 点击左侧菜单【营销管理】>【优惠券管理】

2. **点击【新增模板】**

3. **填写优惠券信息**
   
   **基本信息**：
   - 优惠券名称 *：如"新人 50 元代金券"
   - 优惠券类型 *：选择代金券/折扣券等
   - 优惠面值 *：50 元
   - 最低消费：满 200 元可用
   - 发放总量：1000 张
   - 每人限领：1 张
   
   **使用时间**：
   - 领取后 N 天有效：如领取后 7 天有效
   - 固定有效期：2026-05-01 至 2026-05-31
   
   **适用范围**：
   - 全场通用
   - 指定服务/商品
   - 指定商家
   
   **发放规则**：
   - 自动发放：满足条件自动发放
   - 手动领取：客户主动领取
   - 定向发放：指定客户发放

4. **保存模板**
   - 点击【保存】
   - 优惠券模板创建成功

**发放优惠券**：

1. **选择发放方式**
   - 活动发放：关联营销活动
   - 注册发放：新客户注册自动发放
   - 升级发放：会员升级奖励
   - 手动发放：后台手动发放

2. **设置发放数量**
   - 总发放数量
   - 每日发放数量
   - 剩余数量自动显示

3. **发送通知**
   - 短信通知
   - 邮件通知
   - APP 推送

**核销优惠券**：

1. **客户使用优惠券**
   - 下单时选择可用优惠券
   - 系统自动抵扣金额

2. **商家核销**
   - 扫描优惠券二维码
   - 输入优惠券码
   - 确认核销

3. **查看核销记录**
   - 已使用数量
   - 未使用数量
   - 已过期数量

#### 6.3.3 精准营销

**功能说明**：
基于客户标签和画像，向特定客户群体推送营销信息。

**操作步骤**：

1. **选择目标客户**
   - 按客户标签筛选
   - 按会员等级筛选
   - 按消费行为筛选
   - 按地域筛选

2. **制定营销策略**
   - 选择营销活动或优惠券
   - 设置推送内容
   - 选择推送渠道（短信/邮件/APP 推送）

3. **发送营销信息**
   - 设置发送时间
   - 立即发送或定时发送
   - 发送成功显示统计

4. **查看营销效果**
   - 触达人数
   - 打开人数
   - 核销人数
   - 转化金额
   - ROI 分析

**精准营销策略示例**：

| 客户群体 | 特征 | 营销策略 |
|---------|------|---------|
| 高价值客户 | 累计消费>10000 元 | 专属优惠券、VIP 活动邀请 |
| 沉睡客户 | 30 天未消费 | 唤醒优惠券、短信提醒 |
| 流失客户 | 90 天未消费 | 大额召回券、电话回访 |
| 新客户 | 注册<7 天 | 新人礼包、首单优惠 |
| 生日客户 | 本周生日 | 生日祝福、生日礼包 |

### 6.4 客户服务使用指南

#### 6.4.1 服务预约管理

**功能说明**：
管理客户的服务预约，包括预约确认、安排服务人员、完成服务等。

**预约流程**：

```
客户预约 → 商家确认 → 安排服务 → 提供服务 → 完成评价
```

**操作步骤**：

1. **查看预约列表**
   - 点击左侧菜单【客户服务】>【预约管理】
   - 显示所有预约记录
   - 按预约时间倒序排列

2. **筛选预约**
   - 按预约状态：待确认/已确认/已完成/已取消
   - 按预约日期：选择日期范围
   - 按服务项目：选择服务类型
   - 按客户姓名/手机号搜索

3. **确认预约**
   - 找到待确认的预约
   - 点击【确认】按钮
   - 选择服务人员
   - 选择服务房间/工位
   - 点击【确认预约】
   - 系统自动发送确认通知给客户

4. **完成预约**
   - 找到已确认的预约
   - 点击【完成】按钮
   - 填写服务完成情况
   - 上传服务照片（可选）
   - 点击【确认完成】
   - 系统自动发送完成通知给客户

5. **取消预约**
   - 找到要取消的预约
   - 点击【取消】按钮
   - 选择取消原因
   - 填写备注说明
   - 点击【确认取消】
   - 系统自动发送取消通知给客户

#### 6.4.2 服务记录管理

**功能说明**：
记录每次服务的详细情况，包括服务内容、服务人员、服务评价等。

**创建服务记录**：

1. **进入服务记录页面**
   - 点击左侧菜单【客户服务】>【服务记录】

2. **点击【新增记录】**

3. **填写服务信息**
   
   **基本信息**：
   - 客户 *：选择客户
   - 宠物 *：选择宠物
   - 服务项目 *：选择服务
   - 服务人员 *：选择服务人员
   - 服务时间 *：选择服务开始和结束时间
   
   **服务详情**：
   - 服务内容：详细描述服务过程
   - 使用产品：记录使用的产品
   - 服务备注：其他说明
   
   **服务照片**：
   - 上传服务前照片
   - 上传服务后照片

4. **保存记录**
   - 点击【保存】
   - 服务记录创建成功

#### 6.4.3 客户反馈处理

**功能说明**：
收集和处理客户的反馈意见，包括建议、投诉等。

**反馈类型**：

| 类型 | 说明 | 处理优先级 |
|------|------|-----------|
| 表扬 | 对服务的肯定和表扬 | 普通 |
| 建议 | 对服务改进的建议 | 普通 |
| 投诉 | 对服务不满的投诉 | 高 |
| 紧急投诉 | 严重问题投诉 | 紧急 |

**处理流程**：

```
接收反馈 → 记录详情 → 调查核实 → 处理方案 → 客户沟通 → 结果反馈 → 归档
```

**操作步骤**：

1. **查看反馈列表**
   - 点击左侧菜单【客户服务】>【客户反馈】
   - 显示所有反馈记录

2. **处理反馈**
   - 点击【处理】按钮
   - 填写处理意见
   - 选择处理方式
   - 设置处理状态

3. **回复客户**
   - 输入回复内容
   - 选择回复方式（电话/短信/邮件）
   - 发送回复

4. **跟踪回访**
   - 记录客户满意度
   - 跟踪处理结果
   - 形成闭环

#### 6.4.4 满意度调查

**功能说明**：
通过问卷调查收集客户对服务的满意度评价。

**创建调查问卷**：

1. **进入满意度调查页面**
   - 点击左侧菜单【客户服务】>【满意度调查】

2. **点击【新增问卷】**

3. **设计问卷**
   
   **问卷信息**：
   - 问卷标题：如"服务满意度调查"
   - 问卷说明：介绍问卷目的
   - 投放渠道：服务完成后/短信链接/邮件链接
   
   **题目设置**：
   - 评分题：整体满意度（1-5 星）
   - 选择题：服务环境、服务态度、专业技能等
   - 问答题：其他意见或建议

4. **发布问卷**
   - 点击【发布】
   - 问卷生效

**查看调查结果**：

1. **统计概览**
   - 参与人数
   - 平均评分
   - 满意度分布

2. **详细数据**
   - 每道题的统计数据
   - 客户具体评价

3. **趋势分析**
   - 满意度变化趋势
   - 改进建议汇总

### 6.5 复购管理使用指南

#### 6.5.1 复购数据分析

**功能说明**：
分析客户复购情况，包括复购率、复购周期、复购偏好等。

**查看复购数据**：

1. **进入复购分析页面**
   - 点击左侧菜单【复购管理】>【复购分析】

2. **复购概览**
   - 总体复购率：复购客户数 / 总客户数
   - 月度复购率：每月复购率趋势
   - 平均复购周期：客户平均多久复购一次
   - 复购客户数：周期内复购的客户数量

3. **复购趋势**
   - 选择时间范围（近 7 天/近 30 天/近 90 天/自定义）
   - 查看复购率变化趋势
   - 分析复购数据波动原因

4. **服务复购率**
   - 各服务的复购率排行
   - 找出高复购服务（优势项目）
   - 找出低复购服务（需改进）

5. **客户复购排行**
   - 复购次数最多的客户
   - 复购金额最高的客户
   - 复购周期最短的客户

**复购率计算**：

```
复购率 = (周期内消费 2 次及以上的客户数 / 总客户数) × 100%

例：
本月总客户数：500 人
复购客户数：200 人
复购率 = 200 / 500 × 100% = 40%
```

#### 6.5.2 流失预警

**功能说明**：
识别可能流失的客户，提前预警并采取挽留措施。

**预警规则**：

| 预警等级 | 触发条件 | 处理建议 |
|---------|---------|---------|
| 高风险 | 90 天未消费 | 专人电话回访 + 大额优惠券 |
| 中风险 | 60 天未消费 | 短信提醒 + 唤醒优惠券 |
| 低风险 | 30 天未消费 | APP 推送 + 小额优惠券 |

**查看预警客户**：

1. **进入流失预警页面**
   - 点击左侧菜单【复购管理】>【流失预警】

2. **查看预警列表**
   - 显示所有预警客户
   - 按预警等级排序（高→中→低）
   - 显示基本信息和最后消费时间

3. **处理预警客户**
   - 点击【处理】按钮
   - 选择处理方式：
     - 发送优惠券
     - 发送关怀短信
     - 电话回访
     - 标记为已处理
   - 记录处理结果

4. **预警统计**
   - 各等级预警客户数量
   - 处理率统计
   - 召回率统计

#### 6.5.3 智能推荐

**功能说明**：
基于客户历史消费和偏好，智能推荐商品和服务。

**推荐算法**：

1. **协同过滤**
   - 基于相似客户的消费偏好
   - "买了这个商品的客户也买了..."

2. **基于内容**
   - 基于客户历史消费记录
   - "您常买的商品..."

3. **基于规则**
   - 基于业务规则推荐
   - "换季推荐"、"搭配推荐"

**查看推荐列表**：

1. **进入智能推荐页面**
   - 点击左侧菜单【复购管理】>【智能推荐】

2. **选择客户**
   - 输入客户姓名或手机号
   - 系统显示该客户的推荐列表

3. **推荐内容**
   - 推荐服务：基于历史服务记录
   - 推荐商品：基于历史购买记录
   - 推荐理由：说明推荐依据

4. **发送推荐**
   - 选择推荐项
   - 点击【发送推荐】
   - 选择发送渠道（短信/邮件/APP）
   - 客户收到推荐信息

#### 6.5.4 回购提醒

**功能说明**：
根据客户消费周期，自动发送回购提醒。

**提醒规则**：

| 服务类型 | 平均周期 | 提醒时间 | 提醒内容 |
|---------|---------|---------|---------|
| 宠物洗澡 | 7-15 天 | 第 10 天 | 洗澡优惠券 |
| 宠物美容 | 30-45 天 | 第 35 天 | 美容套餐优惠 |
| 宠物护理 | 60-90 天 | 第 70 天 | 护理套餐提醒 |
| 疫苗接种 | 365 天 | 第 340 天 | 疫苗到期提醒 |

**设置提醒**：

1. **进入回购提醒页面**
   - 点击左侧菜单【复购管理】>【回购提醒】

2. **配置提醒规则**
   - 选择服务类型
   - 设置平均消费周期
   - 设置提前提醒天数
   - 设置提醒模板

3. **查看待提醒客户**
   - 系统自动计算应提醒客户
   - 显示客户列表和应提醒时间

4. **发送提醒**
   - 批量发送或单个发送
   - 选择发送渠道
   - 记录发送结果

**提醒效果统计**：

- 发送数量
- 打开数量
- 核销数量
- 转化金额
- ROI 分析

---

## 7. 常见问题

### 7.1 部署问题排查

#### 问题 1：数据库连接失败

**错误信息**：
```
com.mysql.cj.jdbc.exceptions.CommunicationsException: Communications link failure
```

**可能原因**：
1. MySQL 服务未启动
2. 数据库配置错误
3. 防火墙阻止连接
4. 数据库不存在

**解决方案**：

```powershell
# 1. 检查 MySQL 服务状态
Get-Service -Name mysql*

# 2. 启动 MySQL 服务（如未启动）
net start mysql

# 3. 验证数据库配置
# 检查 application.yml 中的配置
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/cg?useSSL=false&allowPublicKeyRetrieval=true
    username: root
    password: 正确的密码

# 4. 测试数据库连接
mysql -u root -p -e "SHOW DATABASES;"

# 5. 创建数据库（如不存在）
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS cg CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 6. 检查防火墙设置
# Windows 防火墙 -> 允许应用通过防火墙 -> MySQL
```

#### 问题 2：端口被占用

**错误信息**：
```
Port 8080 was already in use
```

**解决方案**：

```powershell
# 1. 查找占用端口的进程
netstat -ano | findstr :8080

# 2. 杀死占用端口的进程
taskkill /F /PID <进程 ID>

# 3. 或者修改服务端口
# 编辑 application.yml
server:
  port: 8081
```

#### 问题 3：前端依赖安装失败

**错误信息**：
```
npm ERR! network request failed
npm ERR! code ECONNRESET
```

**解决方案**：

```powershell
# 1. 使用淘宝镜像
npm config set registry https://registry.npmmirror.com

# 2. 清除 npm 缓存
npm cache clean --force

# 3. 删除 node_modules 和 package-lock.json
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json

# 4. 重新安装
npm install

# 5. 增加超时时间
npm config set fetch-retry-mintimeout 20000
npm config set fetch-retry-maxtimeout 120000
```

#### 问题 4：后端编译失败

**错误信息**：
```
[ERROR] COMPILATION ERROR
```

**解决方案**：

```powershell
# 1. 检查 JDK 版本
java -version
# 必须是 JDK 17+

# 2. 清理 Maven 缓存
./mvnw clean

# 3. 更新 Maven 依赖
./mvnw dependency:purge-local-repository

# 4. 重新编译（跳过测试）
./mvnw clean compile -DskipTests

# 5. 查看详细错误信息
./mvnw clean compile -X
```

#### 问题 5：跨域错误

**错误信息**：
```
Access to XMLHttpRequest at 'http://localhost:8080/api/...' 
has been blocked by CORS policy
```

**解决方案**：

1. **检查后端 CORS 配置**

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:5173")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

2. **检查 Vite 代理配置**

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
})
```

### 7.2 定时任务不执行的处理

#### 问题 1：定时任务未启用

**检查步骤**：

1. **检查启动类是否添加 @EnableScheduling**

```java
@SpringBootApplication
@EnableScheduling  // 必须有此注解
public class PetshopApplication {
    public static void main(String[] args) {
        SpringApplication.run(PetshopApplication.class, args);
    }
}
```

2. **检查配置文件是否启用定时任务**

```yaml
spring:
  task:
    scheduling:
      enabled: true  # 确保为 true
```

#### 问题 2：Cron 表达式错误

**检查步骤**：

1. **验证 Cron 表达式格式**

```yaml
# 正确的 Cron 表达式格式
# 秒 分 时 日 月 周

# 每天凌晨 2 点执行
crm:
  task:
    member:
      upgrade-check: 0 0 2 * * ?

# 每小时整点执行
crm:
  task:
    campaign:
      auto-start: 0 0 * * * ?
```

2. **使用 Cron 表达式验证工具**
   - 访问：https://cron.qqe2.com/
   - 输入 Cron 表达式验证

3. **查看定时任务日志**

```powershell
# 查看应用日志
Get-Content logs/application.log -Tail 100

# 搜索定时任务相关日志
Select-String -Path logs/application.log -Pattern "Scheduled"
```

#### 问题 3：定时任务执行失败

**错误日志**：
```
ERROR - 会员等级自动升级失败
java.lang.NullPointerException
```

**解决方案**：

1. **查看详细错误日志**

```powershell
# 查看完整错误堆栈
Get-Content logs/application.log | Select-String -Pattern "ERROR" -Context 5
```

2. **检查数据库连接**

```sql
-- 验证数据库表是否存在
USE cg;
SHOW TABLES LIKE 'crm_%';

-- 验证数据是否存在
SELECT COUNT(*) FROM crm_member;
SELECT COUNT(*) FROM crm_member_level;
```

3. **手动执行定时任务**

创建测试接口手动触发：

```java
@RestController
@RequestMapping("/api/crm/test")
public class CrmTestController {
    
    @Resource
    private CrmMemberTask crmMemberTask;
    
    @PostMapping("/upgrade-members")
    public ApiResponse<Void> upgradeMembers() {
        crmMemberTask.checkMemberUpgrades();
        return ApiResponse.success();
    }
}
```

4. **修复数据问题**

```sql
-- 检查会员数据完整性
SELECT m.id, m.user_id, m.level_id, ml.name as level_name
FROM crm_member m
LEFT JOIN crm_member_level ml ON m.level_id = ml.id
WHERE ml.id IS NULL;

-- 修复缺失的会员等级
UPDATE crm_member 
SET level_id = (SELECT id FROM crm_member_level WHERE level_code = 'V1')
WHERE level_id IS NULL;
```

### 7.3 数据同步问题

#### 问题 1：客户数据不一致

**场景**：
- 前端显示的客户信息与数据库不一致
- 缓存数据未更新

**解决方案**：

1. **清除 Redis 缓存**

```powershell
# 连接 Redis
redis-cli

# 清除 CRM 相关缓存
DEL crm:customer:1
DEL crm:member:1

# 或者清除所有 CRM 缓存
KEYS crm:* | xargs redis-cli DEL

# 退出
EXIT
```

2. **刷新前端数据**

```typescript
// 在 Vue 组件中刷新数据
onMounted(async () => {
  await fetchCustomerData()
})

// 或者使用 Pinia store
const customerStore = useCustomerStore()
await customerStore.fetchCustomer(id)
```

#### 问题 2：会员积分不同步

**场景**：
- 消费后积分未更新
- 积分流水与实际积分不符

**解决方案**：

1. **检查积分更新逻辑**

```java
@Transactional
public void addPoints(Long memberId, Integer points, String reason) {
    // 1. 增加积分
    CrmMember member = crmMemberMapper.selectById(memberId);
    member.setPoints(member.getPoints() + points);
    
    // 2. 记录积分流水
    CrmMemberPointsLog log = new CrmMemberPointsLog();
    log.setMemberId(memberId);
    log.setPoints(points);
    log.setReason(reason);
    log.setChangeType("ADD");
    crmMemberPointsLogMapper.insert(log);
    
    // 3. 更新会员信息
    crmMemberMapper.updateById(member);
    
    // 4. 清除缓存
    clearMemberCache(memberId);
}
```

2. **修复积分数据**

```sql
-- 计算会员实际积分（根据积分流水）
SELECT 
    m.id as member_id,
    m.points as current_points,
    COALESCE(SUM(pl.points), 0) as calculated_points
FROM crm_member m
LEFT JOIN crm_member_points_log pl ON m.id = pl.member_id
GROUP BY m.id, m.points
HAVING m.points != COALESCE(SUM(pl.points), 0);

-- 修复积分数据（谨慎使用）
UPDATE crm_member m
INNER JOIN (
    SELECT member_id, SUM(points) as total_points
    FROM crm_member_points_log
    GROUP BY member_id
) pl ON m.id = pl.member_id
SET m.points = pl.total_points;
```

#### 问题 3：营销活动状态不同步

**场景**：
- 活动已开始但状态仍为"草稿"
- 活动已结束但状态仍为"进行中"

**解决方案**：

1. **手动触发状态同步**

```java
@RestController
@RequestMapping("/api/crm/campaigns")
public class CrmCampaignController {
    
    @Resource
    private CrmMarketingService crmMarketingService;
    
    @PostMapping("/sync-status")
    public ApiResponse<Void> syncCampaignStatus() {
        // 同步活动状态
        crmMarketingService.syncCampaignStatus();
        return ApiResponse.success();
    }
}
```

2. **定时任务自动同步**

```java
@Scheduled(cron = "0 0 * * * ?")  // 每小时执行
public void syncCampaignStatus() {
    logger.info("开始同步营销活动状态");
    
    // 开始应开始的活动
    autoStartCampaigns();
    
    // 结束应结束的活动
    autoEndCampaigns();
    
    logger.info("营销活动状态同步完成");
}
```

3. **数据库直接修复**

```sql
-- 查看状态不一致的活动
SELECT id, campaign_name, start_time, end_time, status
FROM crm_marketing_campaign
WHERE (status = 'draft' AND start_time <= NOW())
   OR (status = 'active' AND end_time <= NOW());

-- 修复活动状态
UPDATE crm_marketing_campaign
SET status = CASE
    WHEN start_time <= NOW() AND end_time >= NOW() THEN 'active'
    WHEN end_time < NOW() THEN 'completed'
    ELSE 'draft'
END
WHERE status NOT IN ('active', 'completed');
```

---

## 8. 附录

### 8.1 数据库表结构说明

#### 客户相关表

**1. crm_customer - 客户表**

| 字段 | 类型 | 说明 | 备注 |
|------|------|------|------|
| id | INT UNSIGNED | 主键 ID | 自增 |
| user_id | INT UNSIGNED | 关联用户 ID | 外键 |
| name | VARCHAR(100) | 客户名称 | 必填 |
| phone | VARCHAR(20) | 联系电话 | - |
| email | VARCHAR(100) | 邮箱 | - |
| gender | VARCHAR(10) | 性别 | male/female/unknown |
| birthday | DATE | 生日 | - |
| address | VARCHAR(255) | 地址 | - |
| source | VARCHAR(50) | 客户来源 | web/app/referral/walk-in |
| level_id | INT UNSIGNED | 会员等级 ID | 外键 |
| total_consumption | DECIMAL(10,2) | 累计消费金额 | 默认 0.00 |
| last_visit_time | DATETIME | 最后到店时间 | - |
| remark | TEXT | 备注 | - |
| status | VARCHAR(20) | 状态 | active/potential/lost |
| created_at | DATETIME | 创建时间 | - |
| updated_at | DATETIME | 更新时间 | - |

**2. crm_customer_tag - 客户标签表**

| 字段 | 类型 | 说明 | 备注 |
|------|------|------|------|
| id | INT UNSIGNED | 主键 ID | 自增 |
| name | VARCHAR(50) | 标签名称 | 唯一 |
| color | VARCHAR(20) | 标签颜色 | 默认#1890ff |
| description | VARCHAR(255) | 标签描述 | - |
| sort | INT | 排序值 | 默认 0 |
| status | VARCHAR(20) | 状态 | enabled/disabled |
| created_at | DATETIME | 创建时间 | - |
| updated_at | DATETIME | 更新时间 | - |

**3. crm_member_level - 会员等级表**

| 字段 | 类型 | 说明 | 备注 |
|------|------|------|------|
| id | INT UNSIGNED | 主键 ID | 自增 |
| name | VARCHAR(50) | 等级名称 | - |
| level_code | VARCHAR(20) | 等级代码 | V1/V2/V3/V4/V5 |
| description | VARCHAR(255) | 等级描述 | - |
| min_consumption | DECIMAL(10,2) | 最低消费金额 | - |
| min_points | INT | 最低积分 | - |
| discount_rate | DECIMAL(3,2) | 折扣率 | 0.80-1.00 |
| points_rate | DECIMAL(3,2) | 积分倍率 | 1.0-2.0 |
| privileges | JSON | 会员权益 | JSON 格式 |
| sort | INT | 排序值 | - |
| status | VARCHAR(20) | 状态 | enabled/disabled |

#### 营销相关表

**4. crm_marketing_campaign - 营销活动表**

| 字段 | 类型 | 说明 | 备注 |
|------|------|------|------|
| id | INT UNSIGNED | 主键 ID | 自增 |
| campaign_name | VARCHAR(200) | 活动名称 | - |
| campaign_type | VARCHAR(50) | 活动类型 | discount/coupon/groupbuy |
| description | VARCHAR(1000) | 活动描述 | - |
| start_time | DATETIME | 开始时间 | - |
| end_time | DATETIME | 结束时间 | - |
| budget | DECIMAL(15,2) | 预算 | - |
| rules | JSON | 活动规则 | JSON 格式 |
| target_audience | JSON | 目标受众 | JSON 格式 |
| status | VARCHAR(20) | 状态 | draft/active/paused/completed |
| created_at | DATETIME | 创建时间 | - |
| updated_at | DATETIME | 更新时间 | - |

**5. crm_marketing_coupon - 优惠券表**

| 字段 | 类型 | 说明 | 备注 |
|------|------|------|------|
| id | INT UNSIGNED | 主键 ID | 自增 |
| campaign_id | BIGINT | 关联活动 ID | 外键 |
| coupon_name | VARCHAR(100) | 优惠券名称 | - |
| coupon_type | VARCHAR(50) | 优惠券类型 | discount/cash/gift |
| discount_value | DECIMAL(15,2) | 优惠金额/折扣率 | - |
| min_purchase | DECIMAL(15,2) | 最低消费金额 | - |
| total_count | INT | 发放总量 | - |
| issued_count | INT | 已发放数量 | - |
| used_count | INT | 已使用数量 | - |
| start_time | DATETIME | 开始时间 | - |
| end_time | DATETIME | 结束时间 | - |
| coupon_rules | JSON | 优惠券规则 | JSON 格式 |
| created_at | DATETIME | 创建时间 | - |
| updated_at | DATETIME | 更新时间 | - |

#### 服务相关表

**6. crm_service_request - 服务请求表**

| 字段 | 类型 | 说明 | 备注 |
|------|------|------|------|
| id | INT UNSIGNED | 主键 ID | 自增 |
| user_id | INT UNSIGNED | 用户 ID | 外键 |
| request_type | VARCHAR(50) | 请求类型 | complaint/suggestion/consultation |
| request_content | TEXT | 请求内容 | - |
| request_status | VARCHAR(20) | 请求状态 | pending/processing/completed |
| assigned_agent_id | INT UNSIGNED | 分配客服 ID | 外键 |
| response_time | DATETIME | 响应时间 | - |
| resolution_time | DATETIME | 解决时间 | - |
| satisfaction_score | TINYINT | 满意度评分 | 1-5 |
| priority | VARCHAR(20) | 优先级 | low/normal/high/urgent |
| created_at | DATETIME | 创建时间 | - |
| updated_at | DATETIME | 更新时间 | - |

### 8.2 定时任务 cron 表达式说明

#### Cron 表达式格式

```
秒 分 时 日 月 周
```

**字段说明**：

| 字段 | 允许值 | 特殊字符 |
|------|-------|---------|
| 秒 | 0-59 | , - * / |
| 分 | 0-59 | , - * / |
| 时 | 0-23 | , - * / |
| 日 | 1-31 | , - * ? / L W |
| 月 | 1-12 | , - * / |
| 周 | 1-7 或 SUN-SAT | , - * ? / L # |

**特殊字符说明**：

| 字符 | 说明 | 示例 |
|------|------|------|
| * | 每个值 | * 在分钟字段表示"每分钟" |
| ? | 不指定值 | 在日和周字段中使用 |
| - | 范围 | 10-12 在小时字段表示 10 点到 12 点 |
| , | 列举 | MON,WED,FRI 表示周一、三、五 |
| / | 增量 | 0/15 在分钟字段表示"每 15 分钟" |
| L | 最后 | L 在月份字段表示"最后一日" |
| # | 第几个周几 | 1#3 表示"每月第三个周一" |

#### 常用 Cron 表达式示例

**每分钟执行**：
```
0 * * * * ?
```

**每小时执行**：
```
0 0 * * * ?
```

**每天凌晨 2 点执行**：
```
0 0 2 * * ?
```

**每天早上 9 点 30 分执行**：
```
0 30 9 * * ?
```

**每周一早上 8 点执行**：
```
0 0 8 ? * MON
```

**每月 1 号凌晨 3 点执行**：
```
0 0 3 1 * ?
```

**每 15 分钟执行**：
```
0 0/15 * * * ?
```

**工作日早上 9 点执行**：
```
0 0 9 ? * MON-FRI
```

**CRM 系统定时任务配置**：

```yaml
crm:
  task:
    member:
      # 会员到期检查：每天早上 9 点
      expiring-check: 0 0 9 * * ?
      
      # 会员升级检查：每天凌晨 2 点
      upgrade-check: 0 0 2 * * ?
      
      # 积分过期检查：每月 1 号凌晨 3 点
      points-expiry: 0 0 3 1 * ?
    
    coupon:
      # 优惠券到期检查：每天上午 10 点
      expiring-check: 0 0 10 * * ?
    
    campaign:
      # 自动开始活动：每小时整点
      auto-start: 0 0 * * * ?
      
      # 自动结束活动：每小时整点
      auto-end: 0 0 * * * ?
    
    repurchase:
      # 回购提醒：每天上午 11 点
      reminder: 0 0 11 * * ?
      
      # 流失客户检查：每周一早上 8 点
      churn-check: 0 0 8 ? * MON
```

### 8.3 权限配置说明

#### 角色定义

| 角色代码 | 角色名称 | 说明 |
|---------|---------|------|
| SUPER_ADMIN | 超级管理员 | 系统最高权限 |
| ADMIN | 管理员 | 平台管理权限 |
| MERCHANT | 商家 | 商家管理权限 |
| CRM_MANAGER | CRM 经理 | CRM 系统管理权限 |
| CRM_OPERATOR | CRM 操作员 | CRM 系统操作权限 |
| CRM_VIEWER | CRM 查看员 | CRM 系统查看权限 |

#### 权限定义

**客户管理权限**：

| 权限代码 | 权限名称 | 说明 |
|---------|---------|------|
| CRM_CUSTOMER_VIEW | 查看客户 | 查看客户列表和详情 |
| CRM_CUSTOMER_CREATE | 创建客户 | 新增客户 |
| CRM_CUSTOMER_EDIT | 编辑客户 | 修改客户信息 |
| CRM_CUSTOMER_DELETE | 删除客户 | 删除客户 |
| CRM_CUSTOMER_TAG | 管理标签 | 为客户添加/移除标签 |
| CRM_CUSTOMER_FOLLOWUP | 客户跟进 | 添加跟进记录 |

**会员管理权限**：

| 权限代码 | 权限名称 | 说明 |
|---------|---------|------|
| CRM_MEMBER_VIEW | 查看会员 | 查看会员列表和详情 |
| CRM_MEMBER_CREATE | 创建会员 | 新增会员 |
| CRM_MEMBER_EDIT | 编辑会员 | 修改会员信息 |
| CRM_MEMBER_LEVEL | 管理等级 | 管理会员等级 |
| CRM_MEMBER_POINTS | 管理积分 | 增加/减少积分 |
| CRM_MEMBER_UPGRADE | 会员升级 | 手动升级会员 |

**营销管理权限**：

| 权限代码 | 权限名称 | 说明 |
|---------|---------|------|
| CRM_CAMPAIGN_VIEW | 查看活动 | 查看营销活动 |
| CRM_CAMPAIGN_CREATE | 创建活动 | 创建营销活动 |
| CRM_CAMPAIGN_EDIT | 编辑活动 | 修改营销活动 |
| CRM_CAMPAIGN_DELETE | 删除活动 | 删除营销活动 |
| CRM_COUPON_VIEW | 查看优惠券 | 查看优惠券 |
| CRM_COUPON_CREATE | 创建优惠券 | 创建优惠券模板 |
| CRM_COUPON_DISTRIBUTE | 发放优惠券 | 发放优惠券 |

**客户服务权限**：

| 权限代码 | 权限名称 | 说明 |
|---------|---------|------|
| CRM_SERVICE_VIEW | 查看服务 | 查看服务请求 |
| CRM_SERVICE_CREATE | 创建服务 | 创建服务请求 |
| CRM_SERVICE_ASSIGN | 分配服务 | 分配客服处理 |
| CRM_SERVICE_COMPLETE | 完成服务 | 完成服务请求 |

**复购管理权限**：

| 权限代码 | 权限名称 | 说明 |
|---------|---------|------|
| CRM_REPURCHASE_VIEW | 查看复购 | 查看复购数据 |
| CRM_REPURCHASE_ANALYSIS | 复购分析 | 查看复购分析报告 |
| CRM_REPURCHASE_REMINDER | 发送提醒 | 发送回购提醒 |
| CRM_REPURCHASE_RECOMMEND | 智能推荐 | 查看智能推荐 |

#### 角色权限配置

```yaml
# 角色权限配置
role-permissions:
  SUPER_ADMIN:
    - "*"  # 所有权限
  
  ADMIN:
    - "CRM_*"  # 所有 CRM 权限
  
  CRM_MANAGER:
    - "CRM_CUSTOMER_*"
    - "CRM_MEMBER_*"
    - "CRM_CAMPAIGN_*"
    - "CRM_COUPON_*"
    - "CRM_SERVICE_*"
    - "CRM_REPURCHASE_*"
  
  CRM_OPERATOR:
    - "CRM_CUSTOMER_VIEW"
    - "CRM_CUSTOMER_CREATE"
    - "CRM_CUSTOMER_EDIT"
    - "CRM_CUSTOMER_TAG"
    - "CRM_CUSTOMER_FOLLOWUP"
    - "CRM_MEMBER_VIEW"
    - "CRM_MEMBER_CREATE"
    - "CRM_MEMBER_EDIT"
    - "CRM_MEMBER_POINTS"
    - "CRM_CAMPAIGN_VIEW"
    - "CRM_CAMPAIGN_CREATE"
    - "CRM_CAMPAIGN_EDIT"
    - "CRM_COUPON_VIEW"
    - "CRM_COUPON_CREATE"
    - "CRM_COUPON_DISTRIBUTE"
    - "CRM_SERVICE_VIEW"
    - "CRM_SERVICE_CREATE"
    - "CRM_SERVICE_ASSIGN"
    - "CRM_SERVICE_COMPLETE"
    - "CRM_REPURCHASE_VIEW"
    - "CRM_REPURCHASE_REMINDER"
    - "CRM_REPURCHASE_RECOMMEND"
  
  CRM_VIEWER:
    - "CRM_CUSTOMER_VIEW"
    - "CRM_MEMBER_VIEW"
    - "CRM_CAMPAIGN_VIEW"
    - "CRM_COUPON_VIEW"
    - "CRM_SERVICE_VIEW"
    - "CRM_REPURCHASE_VIEW"
    - "CRM_REPURCHASE_ANALYSIS"
```

#### 权限注解使用

```java
@RestController
@RequestMapping("/api/crm/customers")
public class CrmCustomerController {
    
    // 需要查看客户权限
    @GetMapping
    @PreAuthorize("hasAuthority('CRM_CUSTOMER_VIEW')")
    public ApiResponse<Page<CustomerVO>> getCustomers(...) {
        // ...
    }
    
    // 需要创建客户权限
    @PostMapping
    @PreAuthorize("hasAuthority('CRM_CUSTOMER_CREATE')")
    public ApiResponse<CustomerVO> createCustomer(...) {
        // ...
    }
    
    // 需要编辑客户权限
    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('CRM_CUSTOMER_EDIT')")
    public ApiResponse<CustomerVO> updateCustomer(...) {
        // ...
    }
    
    // 需要删除客户权限
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('CRM_CUSTOMER_DELETE')")
    public ApiResponse<Void> deleteCustomer(@PathVariable Long id) {
        // ...
    }
}
```

---

**文档版本**: 1.0.0  
**最后更新**: 2026-04-26  
**维护者**: PetShop 团队  
**联系方式**: support@petshop.com
