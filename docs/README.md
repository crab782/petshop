# 宠物服务平台 - Java to Go 迁移文档

> **Pet Service Platform - Java to Go Migration Documentation**

> 仓库级项目地图请查看 [PROJECT_MAP.md](./PROJECT_MAP.md)，文档状态清单请查看根目录 [DOCUMENTATION_INDEX.md](../DOCUMENTATION_INDEX.md)。

本文档是宠物服务平台从 Java Spring Boot 迁移到 Go 语言的完整技术文档集合。

---

## 📋 文档概述

### 文档目的

本文档旨在为开发团队提供：
- 完整的 Java 后端 API 接口规范
- Java 到 Go 的类型映射参考
- Spring Boot 到 Gin 的路由迁移指南
- Go 语言实现的代码示例和最佳实践

### 目标读者

- **Go 开发工程师**: 负责将 Java 后端迁移到 Go
- **前端开发工程师**: 需要了解 API 接口规范
- **技术架构师**: 评估迁移方案和技术选型
- **测试工程师**: 编写 API 测试用例

### 文档特点

- ✅ **完整性**: 覆盖所有 API 端点、DTO、数据库实体
- ✅ **对比性**: Java 和 Go 代码对照展示
- ✅ **实用性**: 提供可直接使用的 Go 代码示例
- ✅ **准确性**: 基于实际 Java 源代码生成

---

## 📁 文档结构

```
docs/
├── README.md                          # 本文档 - 文档导航入口
├── api/
│   ├── overview.md                    # API 架构概述
│   ├── endpoints-summary.md           # API 端点汇总表
│   ├── auth-api.md                    # 认证模块 API
│   ├── user-api.md                    # 用户模块 API
│   ├── merchant-api.md                # 商家模块 API
│   ├── admin-api.md                   # 平台模块 API
│   ├── public-api.md                  # 公共模块 API
│   └── search-api.md                  # 搜索模块 API
├── dto/
│   ├── request-dtos.md                # 请求 DTO 定义
│   ├── response-dtos.md               # 响应 DTO 定义
│   └── entity-mappings.md             # 实体映射文档
├── migration/
│   ├── java-to-go-types.md            # Java 到 Go 类型映射
│   ├── spring-to-gin-routing.md       # 路由映射指南
│   └── implementation-guide.md        # Go 实现指南
└── database/
    └── schema.md                      # 数据库表结构
```

---

## 🚀 快速开始

### 如何阅读本文档

#### 1. 了解整体架构

如果你是第一次接触本项目，建议按以下顺序阅读：

1. **[api/overview.md](./api/overview.md)** - 了解 API 整体架构、认证机制、通用规范
2. **[api/endpoints-summary.md](./api/endpoints-summary.md)** - 快速浏览所有 API 端点
3. **[migration/java-to-go-types.md](./migration/java-to-go-types.md)** - 了解类型映射规则

#### 2. 开发具体功能

当你需要开发某个具体功能时：

1. 查看对应模块的 API 文档（如 [user-api.md](./api/user-api.md)）
2. 参考 DTO 定义（[request-dtos.md](./dto/request-dtos.md)、[response-dtos.md](./dto/response-dtos.md)）
3. 查看 Go 实现指南（[implementation-guide.md](./migration/implementation-guide.md)）

#### 3. 关键概念说明

| 概念 | 说明 |
|------|------|
| **DTO** | Data Transfer Object，数据传输对象，用于 API 请求和响应 |
| **Entity** | 数据库实体，对应数据库表结构 |
| **JWT** | JSON Web Token，用于用户认证 |
| **ApiResponse** | 统一 API 响应包装器 |
| **PageResponse** | 统一分页响应结构 |

---

## 📚 API 文档导航

### 认证模块

负责用户身份验证和授权管理。

- **文档**: [auth-api.md](./api/auth-api.md)
- **端点数**: 12+
- **主要功能**:
  - 用户/商家/管理员登录
  - 用户/商家/管理员注册
  - 密码修改和重置
  - 验证码发送

### 用户模块

面向普通消费者的功能接口。

- **文档**: [user-api.md](./api/user-api.md)
- **端点数**: 60+
- **主要功能**:
  - 个人资料管理
  - 宠物管理
  - 服务预约
  - 商品订单
  - 收货地址
  - 评价管理
  - 收藏管理
  - 通知管理
  - 购物车

### 商家模块

面向服务提供商的功能接口。

- **文档**: [merchant-api.md](./api/merchant-api.md)
- **端点数**: 50+
- **主要功能**:
  - 商家资料管理
  - 服务管理
  - 商品管理
  - 预约处理
  - 订单管理
  - 评价回复
  - 分类管理
  - 统计分析
  - 店铺设置

### 平台模块

面向系统管理员的功能接口。

- **文档**: [admin-api.md](./api/admin-api.md)
- **端点数**: 60+
- **主要功能**:
  - 用户管理
  - 商家管理
  - 店铺审核
  - 服务/商品管理
  - 评价审核
  - 公告管理
  - 系统设置
  - 活动管理
  - 任务管理
  - 数据统计

### 公共模块

无需认证的公开查询接口。

- **文档**: [public-api.md](./api/public-api.md)
- **端点数**: 20+
- **主要功能**:
  - 服务查询
  - 商品查询
  - 商家查询
  - 公告查询

### 搜索模块

搜索相关功能接口。

- **文档**: [search-api.md](./api/search-api.md)
- **端点数**: 5
- **主要功能**:
  - 搜索建议
  - 热门关键词
  - 搜索历史

---

## 🔧 迁移资源导航

### 类型映射

Java 类型到 Go 类型的完整对照表。

- **文档**: [java-to-go-types.md](./migration/java-to-go-types.md)
- **内容**:
  - 基本类型映射
  - 集合类型映射
  - 时间类型映射
  - 特殊类型处理
  - 验证规则映射

### 路由映射

Spring Boot 路由到 Gin 路由的转换指南。

- **文档**: [spring-to-gin-routing.md](./migration/spring-to-gin-routing.md)
- **内容**:
  - 路由定义对比
  - 中间件对应关系
  - 注解映射
  - 路径参数处理
  - 查询参数处理

### 实现指南

Go 语言实现的完整指南。

- **文档**: [implementation-guide.md](./migration/implementation-guide.md)
- **内容**:
  - 项目结构建议
  - 控制器实现
  - 服务层实现
  - 数据访问层实现
  - 安全实现
  - 错误处理
  - 配置管理
  - 测试策略

---

## 🗄️ 数据库文档

### 数据库表结构

完整的数据库表结构文档。

- **文档**: [schema.md](./database/schema.md)
- **内容**:
  - 27 张表的详细定义
  - 字段类型和约束
  - 表关系说明
  - 索引信息
  - ER 图

### 主要数据表

| 表名 | 说明 | 记录数预估 |
|------|------|-----------|
| user | 用户表 | 百万级 |
| merchant | 商家表 | 万级 |
| service | 服务表 | 十万级 |
| product | 商品表 | 百万级 |
| appointment | 预约表 | 百万级 |
| product_order | 商品订单表 | 百万级 |
| review | 评价表 | 百万级 |

---

## 💻 DTO 文档

### 请求 DTO

所有 API 请求的数据结构定义。

- **文档**: [request-dtos.md](./dto/request-dtos.md)
- **内容**:
  - 认证相关 DTO
  - 订单相关 DTO
  - 预约相关 DTO
  - 用户相关 DTO
  - 商家相关 DTO
  - 系统相关 DTO

### 响应 DTO

所有 API 响应的数据结构定义。

- **文档**: [response-dtos.md](./dto/response-dtos.md)
- **内容**:
  - 通用响应结构
  - 用户相关 DTO
  - 商家相关 DTO
  - 服务相关 DTO
  - 商品相关 DTO
  - 订单相关 DTO
  - 评价相关 DTO

### 实体映射

Java 实体到 Go 实体的映射关系。

- **文档**: [entity-mappings.md](./dto/entity-mappings.md)
- **内容**:
  - 类型映射表
  - 验证规则映射
  - 注解对应关系
  - 常见模式

---

## 📊 API 统计

### 端点数量统计

| 模块 | 端点数 | 认证要求 |
|------|--------|----------|
| 认证模块 | 12 | 部分 |
| 用户模块 | 60+ | 全部 |
| 商家模块 | 50+ | 全部 |
| 平台模块 | 60+ | 全部 |
| 公共模块 | 20+ | 无 |
| 搜索模块 | 5 | 部分 |
| **总计** | **200+** | - |

### DTO 数量统计

| 类型 | 数量 |
|------|------|
| 请求 DTO | 40+ |
| 响应 DTO | 50+ |
| 实体 DTO | 30+ |

---

## 🔐 认证说明

### JWT 认证

所有需要认证的 API 都需要在请求头中携带 JWT Token：

```
Authorization: Bearer <your_jwt_token>
```

### 角色权限

| 角色 | 标识 | 可访问模块 |
|------|------|-----------|
| 普通用户 | `user` | 用户模块、公共模块、搜索模块 |
| 商家 | `merchant` | 商家模块、公共模块、搜索模块 |
| 管理员 | `admin` | 平台模块、公共模块、搜索模块 |

---

## ⚠️ 注意事项

### 开发注意事项

1. **类型安全**: Go 是静态类型语言，注意类型转换
2. **错误处理**: Go 使用显式错误返回，不同于 Java 的异常机制
3. **并发处理**: Go 原生支持协程，注意并发安全
4. **空值处理**: Go 没有 null，使用零值或指针

### 迁移注意事项

1. **接口一致性**: 确保 Go 实现的 API 与 Java 版本行为一致
2. **数据兼容性**: 保持数据库结构不变，确保数据兼容
3. **认证兼容**: JWT 格式和密钥需要保持一致
4. **测试覆盖**: 编写充分的测试用例验证功能

---

## 📖 使用建议

### 对于 Go 开发工程师

1. 先阅读 [overview.md](./api/overview.md) 了解整体架构
2. 参考 [java-to-go-types.md](./migration/java-to-go-types.md) 了解类型映射
3. 查看 [implementation-guide.md](./migration/implementation-guide.md) 获取实现指导
4. 开发时对照具体 API 文档和 DTO 定义

### 对于前端开发工程师

1. 查看 [endpoints-summary.md](./api/endpoints-summary.md) 快速了解所有端点
2. 参考具体模块的 API 文档了解接口详情
3. 查看 DTO 文档了解数据结构

### 对于测试工程师

1. 参考 API 文档编写测试用例
2. 使用 DTO 定义构造测试数据
3. 注意认证要求和权限控制

---

## 🔄 版本信息

| 项目 | 版本 |
|------|------|
| 文档版本 | 1.0.0 |
| 最后更新 | 2026-04-25 |
| Java 版本 | Spring Boot 3.2.0 |
| 目标 Go 版本 | Go 1.21+ |
| API 版本 | v1 |

---

## 📞 技术支持

如有问题或建议，请联系：

- **技术负责人**: [待填写]
- **开发团队**: [待填写]
- **文档维护**: [待填写]

---

## 📝 更新日志

### v1.0.0 (2026-04-25)

- ✅ 初始版本发布
- ✅ 完成所有 API 文档
- ✅ 完成 DTO 定义文档
- ✅ 完成迁移指南
- ✅ 完成数据库文档

---

**Happy Coding! 🚀**
