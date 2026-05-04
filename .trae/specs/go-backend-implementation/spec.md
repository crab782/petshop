# 宠物服务平台 - Go 后端迁移实现规范

## 为什么

当前宠物服务平台使用 Spring Boot 3.2.0 构建，需要迁移至 Go 语言以提升性能、降低资源消耗。随着业务增长，Java 后端在并发处理和响应延迟方面面临挑战，而 Go 语言凭借其优秀的并发模型（goroutine）和高效的运行时表现，能够更好地支撑高并发场景。同时，保持对 MySQL、PostgreSQL、H2 三种数据库的兼容性以及 Redis 缓存支持，确保系统在不同部署环境下稳定运行。

## 什么变化

### 核心技术变更

- **框架变更**: Spring Boot 3.2.0 → Gin 1.9+
- **ORM 变更**: MyBatis-Plus 3.5.5 → GORM 1.25+
- **安全变更**: Spring Security + JWT → 纯 JWT (golang-jwt/jwt v5)
- **数据库支持**: MySQL 8.x (主要) + PostgreSQL (兼容) + H2 (测试)
- **缓存支持**: Redis 5.0+ (使用 go-redis/redis v9)
- **API 文档**: SpringDoc OpenAPI → Swagger Gin Middleware (swaggo/gin-swagger)

### 多数据库兼容性

GORM 1.25+ 原生支持 MySQL、PostgreSQL、SQLite（含 H2 兼容模式），通过 `gorm.Open()` 的 DSN 配置自动适配。迁移层需要：

1. 数据库驱动自动发现（基于 DSN 前缀）
2. 方言特定类型处理（如 PostgreSQL 的 UUID、JSONB）
3. 迁移脚本兼容 MySQL 和 PostgreSQL 语法
4. 单元测试使用 H2 内存数据库

### 子代理架构设计

采用子代理并行处理，确保三端（用户端、商家端、平台端）API 同时开发：

- **子代理 1**: 认证模块 + 用户端核心 API
- **子代理 2**: 商家端完整 API
- **子代理 3**: 平台端完整 API + ERP 系统
- **子代理 4**: 公共 API + 搜索 API + 基础设施

## 影响

### 影响的规格

- API 接口定义（215 个端点）
- 数据库实体映射（27 张表）
- DTO 定义（50+ 个）
- JWT 认证机制
- Redis 缓存策略

### 影响的代码

- 全部 Java 源代码 → Go 源代码
- 数据库迁移脚本（MyBatis → GORM）
- 配置文件（application.yml → config.yaml）
- 测试用例（JUnit → Go testing）

## 新增需求

### Requirement: Go 项目结构

系统 SHALL 提供符合 Go 项目标准结构的代码组织：

```go
petshop-go/
├── cmd/
│   └── server/
│       └── main.go           # 应用入口
├── internal/
│   ├── api/
│   │   ├── router.go         # 路由定义
│   │   ├── middleware/       # 中间件
│   │   │   ├── auth.go       # JWT 认证
│   │   │   ├── cors.go       # 跨域
│   │   │   └── logging.go    # 日志
│   │   ├── handlers/         # 处理器（按模块）
│   │   │   ├── auth.go
│   │   │   ├── user.go
│   │   │   ├── merchant.go
│   │   │   ├── admin.go
│   │   │   ├── public.go
│   │   │   └── search.go
│   │   └── dto/              # 请求/响应 DTO
│   │       ├── request/
│   │       └── response/
│   ├── service/             # 业务逻辑层
│   ├── repository/           # 数据访问层
│   ├── model/                # 数据模型
│   ├── config/               # 配置
│   └── cache/                # Redis 缓存
├── pkg/
│   ├── response/             # 统一响应
│   ├── errors/              # 错误处理
│   └── utils/               # 工具函数
├── migrations/              # 数据库迁移
├── scripts/                 # 辅助脚本
├── config.yaml              # 配置文件
├── go.mod
├── go.sum
└── Makefile
```

### Requirement: 数据库多方言支持

系统 SHALL 提供统一的数据库抽象层，支持 MySQL、PostgreSQL、H2 三种数据库：

```go
// internal/repository/repository.go
type Repository interface {
    // 自动根据 DSN 判断方言
    AutoMigrate(models ...interface{}) error
    // 方言特定操作
    GetDialect() string // "mysql" | "postgres" | "h2"
}

// 方言适配示例
func GetDSN(driver, host, port, dbname, user, password string) string {
    switch driver {
    case "mysql":
        return fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local",
            user, password, host, port, dbname)
    case "postgres":
        return fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
            host, port, user, password, dbname)
    case "h2":
        return fmt.Sprintf("%s:%s@tcp(%s:%s)/%s",
            user, password, host, port, dbname) + "?mode=MySQL"
    default:
        return ""
    }
}
```

### Requirement: JWT 认证机制

系统 SHALL 提供与原 Java 系统兼容的 JWT 认证：

```go
// Claims 结构（需与 Java 版本兼容）
type Claims struct {
    UserID   int64  `json:"userId"`
    Username string `json:"username"`
    Role     string `json:"role"` // "user" | "merchant" | "admin"
    MerchantID int64 `json:"merchantId,omitempty"` // 商家端额外字段
    jwt.RegisteredClaims
}

// Token 生成
func GenerateToken(userID int64, username, role string, merchantID int64) (string, error)

// Token 验证
func ValidateToken(tokenString string) (*Claims, error)
```

### Requirement: Redis 缓存支持

系统 SHALL 提供 Redis 缓存抽象，保持与原系统一致的缓存策略：

```go
// internal/cache/cache.go
type Cache interface {
    Get(ctx context.Context, key string) (string, error)
    Set(ctx context.Context, key string, value interface{}, expiration time.Duration) error
    Del(ctx context.Context, keys ...string) error
    SetNX(ctx context.Context, key string, value interface{}, expiration time.Duration) (bool, error)
}

// 缓存 Key 规范
const (
    CacheKeyUserPrefix     = "petshop:user:"
    CacheKeyMerchantPrefix = "petshop:merchant:"
    CacheKeyProductPrefix  = "petshop:product:"
    CacheKeyServicePrefix  = "petshop:service:"
)
```

### Requirement: API 兼容性

系统 SHALL 提供与 Java 后端完全一致的 API 接口：

| 模块 | 端点数 | 认证要求 | 说明 |
|------|--------|----------|------|
| 认证模块 | 12 | 混合 | 登录、注册、密码管理 |
| 用户模块 | 62 | JWT | 宠物、预约、订单、地址、评价、收藏、通知、购物车 |
| 商家模块 | 52 | JWT+角色 | 服务、商品、预约、订单、评价、分类、统计 |
| 平台模块 | 65 | JWT+Admin | 用户、商家、店铺审核、服务、商品、评价、公告、系统、任务 |
| 公共模块 | 21 | 无 | 服务、商品、商家、公告查询 |
| 搜索模块 | 5 | 混合 | 搜索建议、热门关键词、搜索历史 |
| **总计** | **217** | **186 需认证** | |

### Requirement: 统一响应格式

系统 SHALL 提供与 Java 系统一致的响应格式：

```go
// Success Response
{
    "success": true,
    "code": 200,
    "message": "操作成功",
    "data": { ... }
}

// Error Response
{
    "success": false,
    "code": 400,
    "message": "参数错误",
    "error": "invalid parameter"
}

// Paginated Response
{
    "success": true,
    "code": 200,
    "message": "操作成功",
    "data": {
        "records": [...],
        "total": 100,
        "page": 1,
        "pageSize": 10
    }
}
```

## 修改需求

### Requirement: 现有 API 路径保持不变

所有 `/api/*` 路径必须与 Java 系统完全一致：

```go
// 认证模块
POST   /api/auth/login
POST   /api/auth/register
POST   /api/auth/merchant/login
POST   /api/auth/merchant/register
POST   /api/auth/admin/login
POST   /api/auth/admin/register
POST   /api/auth/logout
GET    /api/auth/userinfo
PUT    /api/auth/userinfo
POST   /api/auth/sendVerifyCode
POST   /api/auth/resetPassword
PUT    /api/auth/password

// 用户模块 (/api/user/*)
GET    /api/user/profile
PUT    /api/user/profile
GET    /api/user/home/stats
GET    /api/user/home/activities
GET    /api/user/pets
POST   /api/user/pets
GET    /api/user/pets/:id
PUT    /api/user/pets/:id
DELETE /api/user/pets/:id
// ... 共 62 个端点

// 商家模块 (/api/merchant/*)
GET    /api/merchant/profile
GET    /api/merchant/info
PUT    /api/merchant/profile
GET    /api/merchant/services
POST   /api/merchant/services
// ... 共 52 个端点

// 平台模块 (/api/admin/*)
GET    /api/admin/dashboard
GET    /api/admin/users
DELETE /api/admin/users/:id
// ... 共 65 个端点
```

### Requirement: 请求/响应参数兼容

DTO 字段名、类型、验证规则必须与 Java 系统一致：

```go
// 示例：用户登录请求
type LoginRequest struct {
    LoginIdentifier string `json:"loginIdentifier" binding:"required"` // 手机号/邮箱/用户名
    Password        string `json:"password" binding:"required,min=6"`
}

// 示例：用户信息响应
type UserResponse struct {
    ID        int64  `json:"id"`
    Username  string `json:"username"`
    Phone     string `json:"phone"`
    Email     string `json:"email"`
    Avatar    string `json:"avatar"`
    Status    string `json:"status"`
    CreatedAt string `json:"createdAt"`
}
```

## 移除需求

### Requirement: Spring 框架依赖移除

原 Java 系统的 Spring 相关组件不再需要：

- ~~Spring Security~~ → Go JWT Middleware
- ~~Spring Data JPA/MyBatis-Plus~~ → GORM
- ~~SpringDoc OpenAPI~~ → swaggo/gin-swagger
- ~~application.yml~~ → config.yaml (Viper)

## 子代理任务分配

### 子代理 1: 认证 + 用户端 API

**职责**:
- 项目初始化（Go Module、结构、配置）
- JWT 认证机制实现
- 统一响应和错误处理
- 认证模块 API（12 端点）
- 用户模块 API（62 端点）

**交付物**:
- `internal/api/handlers/auth.go`
- `internal/api/handlers/user.go`
- `internal/service/auth_service.go`
- `internal/service/user_service.go`
- `internal/repository/user_repository.go`
- `internal/model/user.go`, `pet.go`, `address.go`

### 子代理 2: 商家端 API

**职责**:
- 商家模块 API（52 端点）
- 服务管理 CRUD
- 商品管理 CRUD
- 预约/订单管理
- 评价管理
- 分类管理
- 统计分析

**交付物**:
- `internal/api/handlers/merchant.go`
- `internal/service/merchant_service.go`
- `internal/service/service_service.go`
- `internal/service/product_service.go`
- `internal/repository/merchant_repository.go`
- `internal/model/merchant.go`, `service.go`, `product.go`, `order.go`

### 子代理 3: 平台端 + ERP API

**职责**:
- 平台模块 API（65 端点）
- 用户/商家管理
- 服务/商品审核
- 公告管理
- 系统设置
- 活动/任务管理
- ERP 系统接口

**交付物**:
- `internal/api/handlers/admin.go`
- `internal/service/admin_service.go`
- `internal/repository/admin_repository.go`
- `internal/model/announcement.go`, `activity.go`, `task.go`

### 子代理 4: 公共 API + 基础设施

**职责**:
- 公共模块 API（21 端点）
- 搜索模块 API（5 端点）
- Redis 缓存实现
- 数据库多方言支持
- Swagger 文档生成
- 单元测试框架

**交付物**:
- `internal/api/handlers/public.go`
- `internal/api/handlers/search.go`
- `internal/cache/redis.go`
- `internal/repository/db.go`
- `docs/swagger.json`
- `*_test.go` 测试文件

## 验收标准

### 功能验收

- [ ] 所有 217 个 API 端点可正常访问
- [ ] JWT 认证/授权正常工作
- [ ] 用户、商家、管理员三种角色权限隔离
- [ ] 分页、筛选、排序功能正确
- [ ] 批量操作支持
- [ ] 错误处理返回统一格式

### 数据库验收

- [ ] MySQL 8.x 完整支持
- [ ] PostgreSQL 兼容性验证
- [ ] H2 测试数据库支持
- [ ] 数据库迁移脚本正确执行
- [ ] 27 张表创建/更新正常

### 缓存验收

- [ ] Redis 连接正常
- [ ] 缓存读写功能正常
- [ ] 缓存过期策略正确
- [ ] 缓存穿透/雪崩防护

### 性能验收

- [ ] 简单查询响应 < 50ms
- [ ] 复杂查询响应 < 200ms
- [ ] 并发支持 > 500 QPS
- [ ] 内存占用 < 200MB

### 测试验收

- [ ] 单元测试覆盖率 > 70%
- [ ] API 集成测试通过
- [ ] 数据库操作测试通过
- [ ] 缓存操作测试通过
