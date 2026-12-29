# PetShop Go Backend API

宠物服务平台的 Go 后端 API 文档。

## 概述

这是一个基于 Go + Gin + GORM 的宠物服务平台后端服务。

## 迁移文档

- [分步迁移执行计划](migration/00-迁移执行计划.md)
- [迁移进度记录](migration/01-进度记录.md)

## 技术栈

- **框架**: Gin (Web 框架)
- **ORM**: GORM
- **数据库**: MySQL, PostgreSQL, H2
- **缓存**: Redis
- **认证**: JWT

## 项目结构

```
petshop-go/
├── cmd/server/           # 主入口点
├── internal/
│   ├── api/             # API 路由和中间件
│   │   ├── handlers/    # 处理器
│   │   ├── middleware/  # 中间件
│   │   └── dto/        # 数据传输对象
│   ├── cache/          # Redis 缓存
│   ├── config/         # 配置管理
│   ├── model/          # 数据模型
│   ├── repository/     # 数据访问层
│   ├── security/       # 安全相关 (JWT)
│   └── service/        # 业务逻辑层
├── pkg/
│   ├── errors/         # 错误定义
│   └── response/       # 统一响应
├── docs/               # 文档
└── config.yaml         # 配置文件
```

## 快速开始

### 配置

编辑 `config.yaml`:

```yaml
server:
  host: 0.0.0.0
  port: 8080
  mode: debug
  name: petshop-go

database:
  dialect: mysql
  mysql:
    host: localhost
    port: 3306
    username: root
    password: "123456"
    dbname: petshop
    charset: utf8mb4

redis:
  host: localhost
  port: 6379
  password: ""
  db: 0

jwt:
  secret: your-secret-key
  expiration: 86400
```

### 运行

```bash
go run cmd/server/main.go
```

## API 端点

### 认证 (Auth)

| 方法   | 路径                          | 描述           | 认证 |
|--------|-------------------------------|----------------|------|
| POST   | /api/auth/login               | 用户登录       | 否   |
| POST   | /api/auth/register            | 用户注册       | 否   |
| POST   | /api/auth/merchant/login      | 商家登录       | 否   |
| POST   | /api/auth/merchant/register   | 商家注册       | 否   |
| POST   | /api/auth/admin/login         | 管理员登录     | 否   |
| POST   | /api/auth/admin/register      | 管理员注册     | 否   |
| GET    | /api/auth/userinfo            | 获取用户信息   | JWT  |
| PUT    | /api/auth/userinfo            | 更新用户信息   | JWT  |
| POST   | /api/auth/logout              | 登出           | JWT  |

### 用户 (User)

| 方法   | 路径                              | 描述           | 认证 |
|--------|-----------------------------------|----------------|------|
| GET    | /api/user/profile                 | 获取个人资料   | JWT  |
| PUT    | /api/user/profile                 | 更新个人资料   | JWT  |
| GET    | /api/user/pets                   | 获取宠物列表   | JWT  |
| POST   | /api/user/pets                   | 添加宠物       | JWT  |
| GET    | /api/user/pets/:id               | 获取宠物详情   | JWT  |
| PUT    | /api/user/pets/:id               | 更新宠物       | JWT  |
| DELETE | /api/user/pets/:id               | 删除宠物       | JWT  |
| GET    | /api/user/appointments            | 获取预约列表   | JWT  |
| POST   | /api/user/appointments            | 创建预约       | JWT  |
| GET    | /api/user/orders                  | 获取订单列表   | JWT  |
| POST   | /api/user/orders                  | 创建订单       | JWT  |
| POST   | /api/user/orders/:id/pay          | 支付订单       | JWT  |
| PUT    | /api/user/orders/:id/cancel       | 取消订单       | JWT  |
| GET    | /api/user/addresses               | 获取地址列表   | JWT  |
| POST   | /api/user/addresses               | 添加地址       | JWT  |
| GET    | /api/user/favorites               | 获取收藏列表   | JWT  |
| POST   | /api/user/favorites               | 添加收藏       | JWT  |
| GET    | /api/user/notifications           | 获取通知列表   | JWT  |
| GET    | /api/user/cart                    | 获取购物车     | JWT  |
| POST   | /api/user/cart                    | 添加到购物车   | JWT  |

### 商家 (Merchant)

| 方法   | 路径                                    | 描述           | 认证 |
|--------|-----------------------------------------|----------------|------|
| GET    | /api/merchant/merchant/profile          | 获取商家资料   | JWT+Merchant |
| PUT    | /api/merchant/merchant/profile         | 更新商家资料   | JWT+Merchant |
| GET    | /api/merchant/services                  | 获取服务列表   | JWT+Merchant |
| POST   | /api/merchant/services                  | 创建服务       | JWT+Merchant |
| GET    | /api/merchant/products                  | 获取商品列表   | JWT+Merchant |
| POST   | /api/merchant/products                  | 创建商品       | JWT+Merchant |
| GET    | /api/merchant/appointments              | 获取预约列表   | JWT+Merchant |
| PUT    | /api/merchant/appointments/:id/status  | 更新预约状态   | JWT+Merchant |
| GET    | /api/merchant/orders                    | 获取订单列表   | JWT+Merchant |
| PUT    | /api/merchant/orders/:id/status        | 更新订单状态   | JWT+Merchant |
| GET    | /api/merchant/reviews                   | 获取评价列表   | JWT+Merchant |
| GET    | /api/merchant/dashboard                | 获取仪表盘数据 | JWT+Merchant |
| GET    | /api/merchant/revenue-stats            | 营收统计       | JWT+Merchant |

### 管理员 (Admin)

| 方法   | 路径                                  | 描述           | 认证 |
|--------|---------------------------------------|----------------|------|
| GET    | /api/admin/admin/dashboard            | 获取仪表盘     | JWT+Admin |
| GET    | /api/admin/admin/users               | 用户列表       | JWT+Admin |
| DELETE | /api/admin/admin/users/:id           | 删除用户       | JWT+Admin |
| GET    | /api/admin/admin/merchants          | 商家列表       | JWT+Admin |
| PUT    | /api/admin/admin/merchants/:id/audit | 审核商家       | JWT+Admin |
| GET    | /api/admin/admin/services            | 服务列表       | JWT+Admin |
| GET    | /api/admin/admin/products            | 商品列表       | JWT+Admin |
| GET    | /api/admin/admin/reviews             | 评价列表       | JWT+Admin |
| GET    | /api/admin/admin/announcements       | 公告列表       | JWT+Admin |
| POST   | /api/admin/admin/announcements       | 创建公告       | JWT+Admin |
| GET    | /api/admin/admin/activities          | 活动列表       | JWT+Admin |
| GET    | /api/admin/admin/system/config        | 系统配置       | JWT+Admin |
| GET    | /api/admin/admin/erp/inventory       | ERP库存        | JWT+Admin |

### 公开接口 (Public)

| 方法   | 路径                          | 描述           | 认证 |
|--------|-------------------------------|----------------|------|
| GET    | /api/public/services          | 获取服务列表   | 否   |
| GET    | /api/public/services/:id      | 获取服务详情   | 否   |
| GET    | /api/public/merchants         | 获取商家列表   | 否   |
| GET    | /api/public/merchants/:id     | 获取商家详情   | 否   |
| GET    | /api/services                 | 获取服务列表   | 否   |
| GET    | /api/services/:id             | 获取服务详情   | 否   |
| GET    | /api/services/search          | 搜索服务       | 否   |
| GET    | /api/products                 | 获取商品列表   | 否   |
| GET    | /api/products/:id             | 获取商品详情   | 否   |
| GET    | /api/merchants                | 获取商家列表   | 否   |
| GET    | /api/merchants/:id            | 获取商家详情   | 否   |
| GET    | /api/announcements            | 获取公告列表   | 否   |
| GET    | /api/announcements/:id        | 获取公告详情   | 否   |
| GET    | /api/search/suggestions        | 搜索建议       | 否   |
| GET    | /api/search/hot-keywords       | 热门关键词     | 否   |

## 认证方式

API 使用 JWT Bearer Token 认证。

请求头:
```
Authorization: Bearer <token>
```

## 响应格式

所有 API 响应使用统一的 JSON 格式:

```json
{
  "code": 0,
  "message": "success",
  "data": { ... }
}
```

错误响应:
```json
{
  "code": 400,
  "message": "error message",
  "data": null
}
```

## 状态码

| 状态码 | 描述 |
|--------|------|
| 0     | 成功 |
| 400   | 请求参数错误 |
| 401   | 未认证 |
| 403   | 无权限 |
| 404   | 资源不存在 |
| 409   | 资源冲突 |
| 429   | 请求过于频繁 |
| 500   | 服务器内部错误 |

## 环境变量

可以通过环境变量覆盖配置文件中的设置:

- `SERVER_PORT` - 服务器端口
- `DATABASE_HOST` - 数据库主机
- `DATABASE_PORT` - 数据库端口
- `DATABASE_USERNAME` - 数据库用户名
- `DATABASE_PASSWORD` - 数据库密码
- `DATABASE_NAME` - 数据库名称
- `REDIS_HOST` - Redis 主机
- `REDIS_PORT` - Redis 端口
- `JWT_SECRET` - JWT 密钥

## 健康检查

```bash
GET /health
GET /ping
```
