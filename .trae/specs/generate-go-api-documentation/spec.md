# Java后端API接口完整技术文档 - Go语言迁移指南

## 1. 项目概述

### 1.1 背景

宠物服务平台后端采用Spring Boot 3.2.0构建，需要将现有Java API接口完整迁移至Go语言技术栈。本文档旨在生成完整、详细、符合行业标准的API技术文档，为Go语言重构提供全面的技术参考，确保Go实现的接口与Java版本保持完全一致。

### 1.2 目标

1. 完整记录所有API接口的功能特性、请求参数、响应格式
2. 详细描述错误码、认证方式及业务逻辑
3. 提供足够的技术细节以支持Go语言接口实现
4. 使用子代理并行处理机制提高文档生成效率

### 1.3 技术栈

**源技术栈 (Java)**
- 框架: Spring Boot 3.2.0
- ORM: MyBatis-Plus 3.5.5
- 数据库: MySQL 8.x
- 安全: Spring Security + JWT
- API文档: SpringDoc OpenAPI (Swagger)
- Java版本: 17

**目标技术栈 (Go)**
- 框架: Gin 或 Echo
- ORM: GORM 或 SQLx
- 数据库: MySQL 8.x
- 安全: JWT (golang-jwt)
- API文档: Swagger UI 或 REDoc

## 2. 文档要求

### 2.1 接口覆盖范围

本文档需覆盖以下所有控制器中的接口：

1. **认证控制器** - AuthController, AuthApiController
2. **用户控制器** - UserController, UserApiController
3. **商家控制器** - MerchantController, MerchantApiController
4. **管理员控制器** - AdminController, AdminApiController
5. **公共接口** - PublicApiController, SearchApiController
6. **业务控制器** - ProductController, ServiceController, CartController, AnnouncementApiController, HomeController, RedisLockController

### 2.2 接口文档规范

每个API接口需包含以下信息：

- 接口路径 (Endpoint)
- HTTP方法
- 功能描述
- 认证要求
- 请求头参数
- 请求体参数 (Query/Path/Body)
- 响应格式
- 成功响应示例
- 错误响应示例
- 错误码说明
- 业务逻辑说明

### 2.3 技术细节要求

**认证方式**
- JWT token格式
- Token有效期
- 刷新机制
- 权限角色定义

**请求参数**
- 参数名称
- 参数类型
- 必填/可选
- 参数说明
- 验证规则

**响应格式**
- 统一响应结构
- 分页数据结构
- 业务错误码
- HTTP状态码映射

## 3. 文档结构

### 3.1 主文档结构

```
1. 认证接口 (Authentication)
   - 用户注册/登录
   - 商家注册/登录
   - 管理员登录
   - Token刷新

2. 用户接口 (User API)
   - 个人信息管理
   - 宠物管理
   - 预约管理
   - 订单管理
   - 地址管理
   - 收藏管理
   - 通知管理

3. 商家接口 (Merchant API)
   - 商家资料
   - 服务管理
   - 商品管理
   - 预约/订单管理
   - 评价管理
   - 统计数据

4. 管理员接口 (Admin API)
   - 用户管理
   - 商家管理
   - 服务管理
   - 商品管理
   - 评价管理
   - 公告管理
   - 系统设置

5. 公共接口 (Public API)
   - 服务列表
   - 商品列表
   - 商家列表
   - 公告列表
   - 搜索功能

6. 购物车接口 (Cart API)

7. 数据模型 (Data Models)
   - DTO定义
   - 实体类
   - 枚举定义

8. 错误码 (Error Codes)

9. 认证详情 (Authentication Details)

## 4. 输出要求

### 4.1 文档格式

- 主文档: Markdown格式 (api-documentation-go.md)
- 辅助文档: OpenAPI 3.0 JSON/YAML格式
- 可选: Postman Collection

### 4.2 并行处理策略

使用子代理并行处理以下模块：

1. 认证接口分析 - 并行读取AuthController和AuthApiController
2. 用户接口分析 - 并行读取UserController和UserApiController
3. 商家接口分析 - 并行读取MerchantController和MerchantApiController
4. 管理员接口分析 - 并行读取AdminController和AdminApiController
5. 公共接口分析 - 并行读取PublicApiController和SearchApiController
6. 业务接口分析 - 并行读取ProductController、ServiceController等
7. DTO分析 - 并行读取所有DTO类
8. 安全配置分析 - 并行读取Security配置

### 4.3 验证清单

- [ ] 所有Controller文件已读取
- [ ] 所有API接口已记录
- [ ] 所有请求参数已定义
- [ ] 所有响应格式已示例化
- [ ] 错误码已整理
- [ ] 认证机制已描述
- [ ] 业务逻辑已说明

## 5. 验收标准

### 5.1 完整性检查

- 100% API接口覆盖率
- 100% 参数定义完整性
- 100% 响应示例完整性
- 100% 错误码覆盖

### 5.2 准确性检查

- 接口路径准确性
- HTTP方法准确性
- 参数类型准确性
- 响应结构准确性

### 5.3 可用性检查

- Go语言开发者可直接使用文档实现接口
- 无需参考Java源代码
- 文档自包含所有必要信息
