# API 概述文档

> **宠物服务平台 - Java to Go 迁移指南**  
> 本文档提供API架构的全面概述，用于指导从Java Spring Boot到Go的迁移实现。

---

## 目录

1. [项目概述](#1-项目概述)
2. [技术栈对比](#2-技术栈对比)
3. [API架构](#3-api架构)
4. [认证与授权](#4-认证与授权)
5. [通用规范](#5-通用规范)
6. [API模块概览](#6-api模块概览)
7. [相关文档](#7-相关文档)

---

## 1. 项目概述

### 1.1 项目介绍

宠物服务平台是一个综合性的电商+预约服务平台，采用三端分离架构：

- **用户端 (User)**: 面向普通消费者，提供宠物服务预约、商品购买、个人中心等功能
- **商家端 (Merchant)**: 面向服务提供商，提供服务管理、商品管理、订单处理、数据分析等功能
- **平台端 (Admin)**: 面向系统管理员，提供用户管理、商家审核、内容管理、系统配置等功能

### 1.2 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                        API Gateway                          │
│                    (Nginx / Kong / Traefik)                 │
└───────────────────────┬─────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
┌───────▼──────┐ ┌──────▼──────┐ ┌──────▼──────┐
│   用户端API   │ │  商家端API   │ │  平台端API   │
│  /api/user/* │ │/api/merchant│ │ /api/admin/*│
└───────┬──────┘ └──────┬──────┘ └──────┬──────┘
        │               │               │
        └───────────────┼───────────────┘
                        │
┌───────────────────────▼─────────────────────────────────────┐
│                     核心业务服务                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ 认证服务  │ │ 用户服务  │ │ 商家服务  │ │ 订单服务  │       │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ 服务管理  │ │ 商品管理  │ │ 预约管理  │ │ 评价管理  │       │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │
└─────────────────────────────────────────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────────────────┐
│                      数据存储层                              │
│              MySQL 8.x + Redis (缓存)                       │
└─────────────────────────────────────────────────────────────┘
```

### 1.3 基础信息

| 属性 | 值 |
|------|-----|
| **基础URL** | `http://localhost:8080` (开发环境) |
| **API前缀** | `/api` |
| **协议** | HTTP/HTTPS |
| **数据格式** | JSON |
| **字符编码** | UTF-8 |
| **认证方式** | JWT Bearer Token |

---

## 2. 技术栈对比

### 2.1 Java vs Go 技术栈

| 组件 | Java (Spring Boot) | Go (Gin) |
|------|-------------------|----------|
| **Web框架** | Spring Boot 3.2.0 | Gin 1.9+ |
| **ORM** | MyBatis-Plus 3.5.5 | GORM 1.25+ |
| **数据库** | MySQL 8.x | MySQL 8.x |
| **缓存** | Redis | Redis (go-redis) |
| **认证** | Spring Security + JWT | JWT (golang-jwt) |
| **验证** | Bean Validation | go-playground/validator |
| **日志** | SLF4J + Logback | Zap / Logrus |
| **配置** | application.yml | Viper / 自定义 |
| **构建工具** | Maven | Go Modules |
| **Java/Go版本** | Java 17 | Go 1.21+ |

### 2.2 框架特性对比

#### Spring Boot vs Gin

| 特性 | Spring Boot | Gin |
|------|-------------|-----|
| 依赖注入 | 内置IoC容器 | 手动注入或使用wire |
| 路由定义 | 注解驱动 (@GetMapping) | 代码驱动 (r.GET) |
| 中间件 | 过滤器/拦截器 | HandlerFunc链 |
| 自动配置 | 自动配置 | 手动配置 |
| 启动速度 | 较慢 (~5-10s) | 快 (<1s) |
| 内存占用 | 较高 (~200MB+) | 较低 (~20MB+) |

### 2.3 ORM对比

#### MyBatis-Plus vs GORM

| 特性 | MyBatis-Plus | GORM |
|------|--------------|------|
| 代码生成 | 支持 | 支持 |
| 分页插件 | 内置 | 需要扩展 |
| 关联查询 | XML/注解 | Preload/Joins |
| 乐观锁 | 内置支持 | 手动实现 |
| 逻辑删除 | 内置支持 | 手动实现 |

---

## 3. API架构

### 3.1 模块划分

API按功能划分为6个主要模块：

| 模块 | 基础路径 | 描述 | 认证要求 |
|------|----------|------|----------|
| **认证模块** | `/api/auth/*` | 登录、注册、密码管理 | 部分需要 |
| **用户模块** | `/api/user/*` | 用户端功能 | 需要 |
| **商家模块** | `/api/merchant/*` | 商家端功能 | 需要 |
| **平台模块** | `/api/admin/*` | 管理员功能 | 需要 |
| **公共模块** | `/api/public/*` | 公开查询接口 | 不需要 |
| **搜索模块** | `/api/search/*` | 搜索相关接口 | 部分需要 |

### 3.2 角色权限

系统支持三种用户角色：

| 角色 | 标识 | 权限范围 |
|------|------|----------|
| **普通用户** | `user` | 访问用户端API |
| **商家** | `merchant` | 访问商家端API |
| **管理员** | `admin` | 访问平台端API |

---

## 4. 认证与授权

### 4.1 JWT认证机制

系统使用JWT (JSON Web Token) 进行身份认证：

```
┌──────────┐                    ┌──────────┐                    ┌──────────┐
│  客户端   │ ──(1)登录请求────> │  服务器   │ ──(2)生成Token──> │  客户端   │
│          │                    │          │                    │          │
│          │ <─(3)返回Token────│          │                    │          │
│          │                    │          │                    │          │
│          │ ─(4)API请求+Token─>│          │ ──(5)验证Token───> │  资源    │
│          │                    │          │                    │          │
│          │ <─(6)返回数据─────│          │ <──(7)授权访问────│          │
└──────────┘                    └──────────┘                    └──────────┘
```

### 4.2 Token格式

**请求头格式：**
```
Authorization: Bearer <jwt_token>
```

**Token Claims：**

| Claim | 类型 | 说明 |
|-------|------|------|
| `sub` | string | 用户ID |
| `role` | string | 用户角色 (user/merchant/admin) |
| `iat` | int64 | 签发时间 (Unix时间戳) |
| `exp` | int64 | 过期时间 (Unix时间戳) |

### 4.3 Go实现示例

```go
// JWT工具类
package jwt

import (
    "time"
    "github.com/golang-jwt/jwt/v5"
)

type Claims struct {
    UserID int    `json:"sub"`
    Role   string `json:"role"`
    jwt.RegisteredClaims
}

func GenerateToken(userID int, role string, secret string, expiry time.Duration) (string, error) {
    claims := Claims{
        UserID: userID,
        Role:   role,
        RegisteredClaims: jwt.RegisteredClaims{
            ExpiresAt: jwt.NewNumericDate(time.Now().Add(expiry)),
            IssuedAt:  jwt.NewNumericDate(time.Now()),
        },
    }
    
    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    return token.SignedString([]byte(secret))
}

func ParseToken(tokenString string, secret string) (*Claims, error) {
    token, err := jwt.ParseWithClaims(tokenString, &Claims{}, func(token *jwt.Token) (interface{}, error) {
        return []byte(secret), nil
    })
    
    if claims, ok := token.Claims.(*Claims); ok && token.Valid {
        return claims, nil
    }
    return nil, err
}
```

### 4.4 Gin中间件实现

```go
// 认证中间件
func AuthMiddleware(secret string) gin.HandlerFunc {
    return func(c *gin.Context) {
        authHeader := c.GetHeader("Authorization")
        if authHeader == "" {
            c.JSON(401, gin.H{"code": 401, "message": "missing authorization header"})
            c.Abort()
            return
        }
        
        parts := strings.SplitN(authHeader, " ", 2)
        if !(len(parts) == 2 && parts[0] == "Bearer") {
            c.JSON(401, gin.H{"code": 401, "message": "invalid authorization format"})
            c.Abort()
            return
        }
        
        claims, err := jwt.ParseToken(parts[1], secret)
        if err != nil {
            c.JSON(401, gin.H{"code": 401, "message": "invalid or expired token"})
            c.Abort()
            return
        }
        
        // 将用户信息存入上下文
        c.Set("userID", claims.UserID)
        c.Set("role", claims.Role)
        c.Next()
    }
}

// 角色权限中间件
func RoleMiddleware(allowedRoles ...string) gin.HandlerFunc {
    return func(c *gin.Context) {
        role, exists := c.Get("role")
        if !exists {
            c.JSON(403, gin.H{"code": 403, "message": "forbidden"})
            c.Abort()
            return
        }
        
        for _, allowed := range allowedRoles {
            if role == allowed {
                c.Next()
                return
            }
        }
        
        c.JSON(403, gin.H{"code": 403, "message": "insufficient permissions"})
        c.Abort()
    }
}
```

---

## 5. 通用规范

### 5.1 统一响应格式

所有API响应使用统一的包装格式：

**Go结构体定义：**
```go
type ApiResponse[T any] struct {
    Code    int    `json:"code"`    // 状态码
    Message string `json:"message"` // 提示信息
    Data    T      `json:"data"`    // 响应数据
}

// 成功响应
func Success[T any](data T) ApiResponse[T] {
    return ApiResponse[T]{
        Code:    200,
        Message: "success",
        Data:    data,
    }
}

// 错误响应
func Error(code int, message string) ApiResponse[any] {
    return ApiResponse[any]{
        Code:    code,
        Message: message,
        Data:    nil,
    }
}
```

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "username": "john_doe"
  }
}
```

### 5.2 HTTP状态码

| 状态码 | 含义 | 使用场景 |
|--------|------|----------|
| 200 | OK | 请求成功 |
| 201 | Created | 资源创建成功 |
| 204 | No Content | 删除成功，无返回内容 |
| 400 | Bad Request | 请求参数错误 |
| 401 | Unauthorized | 未认证或Token过期 |
| 403 | Forbidden | 无权限访问 |
| 404 | Not Found | 资源不存在 |
| 409 | Conflict | 资源冲突 |
| 422 | Unprocessable Entity | 验证失败 |
| 500 | Internal Server Error | 服务器内部错误 |

### 5.3 分页规范

**请求参数：**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | int | 否 | 1 | 当前页码 |
| pageSize | int | 否 | 10 | 每页大小 |

**响应结构：**

```go
type PageResponse[T any] struct {
    List      []T   `json:"list"`       // 数据列表
    Total     int64 `json:"total"`      // 总记录数
    Page      int   `json:"page"`       // 当前页码
    PageSize  int   `json:"pageSize"`   // 每页大小
    TotalPage int   `json:"totalPage"`  // 总页数
}
```

**Go分页实现示例：**
```go
func Paginate[T any](query *gorm.DB, page, pageSize int) (*PageResponse[T], error) {
    var total int64
    if err := query.Count(&total).Error; err != nil {
        return nil, err
    }
    
    var items []T
    offset := (page - 1) * pageSize
    if err := query.Offset(offset).Limit(pageSize).Find(&items).Error; err != nil {
        return nil, err
    }
    
    totalPage := int(math.Ceil(float64(total) / float64(pageSize)))
    
    return &PageResponse[T]{
        List:      items,
        Total:     total,
        Page:      page,
        PageSize:  pageSize,
        TotalPage: totalPage,
    }, nil
}
```

### 5.4 错误处理规范

**错误码定义：**

| 错误码 | 含义 | 说明 |
|--------|------|------|
| 200 | 成功 | 操作成功完成 |
| 400 | 请求参数错误 | 参数缺失或格式不正确 |
| 401 | 未授权 | Token无效或过期 |
| 403 | 禁止访问 | 权限不足 |
| 404 | 资源不存在 | 请求的资源未找到 |
| 409 | 资源冲突 | 数据已存在或状态冲突 |
| 422 | 验证失败 | 业务规则验证失败 |
| 500 | 服务器错误 | 服务器内部错误 |

**Go错误处理示例：**
```go
// 自定义错误类型
type AppError struct {
    Code    int
    Message string
}

func (e *AppError) Error() string {
    return e.Message
}

// 预定义错误
var (
    ErrInvalidParams = &AppError{Code: 400, Message: "invalid parameters"}
    ErrUnauthorized  = &AppError{Code: 401, Message: "unauthorized"}
    ErrForbidden     = &AppError{Code: 403, Message: "forbidden"}
    ErrNotFound      = &AppError{Code: 404, Message: "resource not found"}
    ErrConflict      = &AppError{Code: 409, Message: "resource conflict"}
    ErrInternal      = &AppError{Code: 500, Message: "internal server error"}
)

// Handler中的错误处理
func GetUser(c *gin.Context) {
    id := c.Param("id")
    userID, err := strconv.Atoi(id)
    if err != nil {
        c.JSON(400, Error(400, "invalid user id"))
        return
    }
    
    user, err := userService.GetByID(userID)
    if err != nil {
        if errors.Is(err, gorm.ErrRecordNotFound) {
            c.JSON(404, Error(404, "user not found"))
            return
        }
        c.JSON(500, Error(500, "internal server error"))
        return
    }
    
    c.JSON(200, Success(user))
}
```

### 5.5 时间格式规范

**统一使用ISO 8601格式：**
```
YYYY-MM-DDTHH:mm:ssZ
```

**Go时间处理：**
```go
import "time"

// 序列化格式
const TimeFormat = "2006-01-02T15:04:05Z"

// 自定义时间类型
type JSONTime time.Time

func (t JSONTime) MarshalJSON() ([]byte, error) {
    return []byte(`"` + time.Time(t).Format(TimeFormat) + `"`), nil
}

func (t *JSONTime) UnmarshalJSON(data []byte) error {
    parsed, err := time.Parse(`"`+TimeFormat+`"`, string(data))
    if err != nil {
        return err
    }
    *t = JSONTime(parsed)
    return nil
}
```

---

## 6. API模块概览

### 6.1 认证模块 (Auth)

| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/auth/login` | POST | 用户登录 | 否 |
| `/api/auth/register` | POST | 用户注册 | 否 |
| `/api/auth/merchant/login` | POST | 商家登录 | 否 |
| `/api/auth/merchant/register` | POST | 商家注册 | 否 |
| `/api/auth/admin/login` | POST | 管理员登录 | 否 |
| `/api/auth/logout` | POST | 退出登录 | 是 |
| `/api/auth/userinfo` | GET | 获取用户信息 | 是 |
| `/api/auth/password` | PUT | 修改密码 | 是 |

**详细文档：** [auth-api.md](./auth-api.md)

### 6.2 用户模块 (User)

| 功能模块 | 端点前缀 | 主要端点数 |
|----------|----------|------------|
| 个人资料 | `/api/user/profile` | 2 |
| 首页统计 | `/api/user/home` | 2 |
| 宠物管理 | `/api/user/pets` | 5 |
| 预约管理 | `/api/user/appointments` | 5 |
| 订单管理 | `/api/user/orders` | 10+ |
| 地址管理 | `/api/user/addresses` | 5 |
| 评价管理 | `/api/user/reviews` | 4 |
| 收藏管理 | `/api/user/favorites` | 8 |
| 通知管理 | `/api/user/notifications` | 6 |
| 购物车 | `/api/user/cart` | 5 |

**详细文档：** [user-api.md](./user-api.md)

### 6.3 商家模块 (Merchant)

| 功能模块 | 端点前缀 | 主要端点数 |
|----------|----------|------------|
| 商家资料 | `/api/merchant/profile` | 3 |
| 服务管理 | `/api/merchant/services` | 7 |
| 商品管理 | `/api/merchant/products` | 8 |
| 预约管理 | `/api/merchant/appointments` | 4 |
| 订单管理 | `/api/merchant/orders` | 4 |
| 评价管理 | `/api/merchant/reviews` | 5 |
| 分类管理 | `/api/merchant/categories` | 6 |
| 统计分析 | `/api/merchant/dashboard` | 4 |
| 店铺设置 | `/api/merchant/settings` | 3 |

**详细文档：** [merchant-api.md](./merchant-api.md)

### 6.4 平台模块 (Admin)

| 功能模块 | 端点前缀 | 主要端点数 |
|----------|----------|------------|
| 用户管理 | `/api/admin/users` | 6 |
| 商家管理 | `/api/admin/merchants` | 8 |
| 店铺审核 | `/api/admin/shops` | 2 |
| 服务管理 | `/api/admin/services` | 5 |
| 商品管理 | `/api/admin/products` | 6 |
| 评价管理 | `/api/admin/reviews` | 7 |
| 公告管理 | `/api/admin/announcements` | 8 |
| 系统设置 | `/api/admin/system` | 6 |
| 活动管理 | `/api/admin/activities` | 5 |
| 任务管理 | `/api/admin/tasks` | 5 |
| 仪表盘 | `/api/admin/dashboard` | 2 |

**详细文档：** [admin-api.md](./admin-api.md)

### 6.5 公共模块 (Public)

| 功能模块 | 端点前缀 | 主要端点数 |
|----------|----------|------------|
| 服务查询 | `/api/public/services` | 2 |
| 商家查询 | `/api/public/merchants` | 2 |
| 服务列表 | `/api/services` | 4 |
| 商品列表 | `/api/products` | 4 |
| 商家详情 | `/api/merchant/{id}` | 4 |
| 公告查询 | `/api/announcements` | 2 |

**详细文档：** [public-api.md](./public-api.md)

### 6.6 搜索模块 (Search)

| 端点 | 方法 | 描述 |
|------|------|------|
| `/api/search/suggestions` | GET | 搜索建议 |
| `/api/search/hot-keywords` | GET | 热门搜索词 |
| `/api/user/search-history` | GET | 获取搜索历史 |
| `/api/user/search-history` | POST | 保存搜索历史 |
| `/api/user/search-history` | DELETE | 清空搜索历史 |

**详细文档：** [search-api.md](./search-api.md)

---

## 7. 相关文档

### 7.1 API文档

| 文档 | 描述 |
|------|------|
| [auth-api.md](./auth-api.md) | 认证模块API详细文档 |
| [user-api.md](./user-api.md) | 用户模块API详细文档 |
| [merchant-api.md](./merchant-api.md) | 商家模块API详细文档 |
| [admin-api.md](./admin-api.md) | 平台模块API详细文档 |
| [public-api.md](./public-api.md) | 公共模块API详细文档 |
| [search-api.md](./search-api.md) | 搜索模块API详细文档 |
| [endpoints-summary.md](./endpoints-summary.md) | API端点汇总表 |

### 7.2 DTO文档

| 文档 | 描述 |
|------|------|
| [../dto/request-dtos.md](../dto/request-dtos.md) | 所有请求DTO定义 |
| [../dto/response-dtos.md](../dto/response-dtos.md) | 所有响应DTO定义 |
| [../dto/entity-mappings.md](../dto/entity-mappings.md) | 实体映射文档 |

### 7.3 迁移文档

| 文档 | 描述 |
|------|------|
| [../migration/java-to-go-types.md](../migration/java-to-go-types.md) | Java到Go类型映射 |
| [../migration/spring-to-gin-routing.md](../migration/spring-to-gin-routing.md) | 路由映射指南 |
| [../migration/implementation-guide.md](../migration/implementation-guide.md) | Go实现指南 |

### 7.4 数据库文档

| 文档 | 描述 |
|------|------|
| [../database/schema.md](../database/schema.md) | 数据库表结构文档 |

---

## 版本信息

- **文档版本**: 1.0.0
- **最后更新**: 2026-04-25
- **Java版本**: Spring Boot 3.2.0
- **目标Go版本**: Go 1.21+
- **API版本**: v1
