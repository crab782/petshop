# Go 后端迁移实施检查清单

## 项目结构检查

### 目录结构
- [ ] `petshop-go/cmd/server/main.go` 存在
- [ ] `petshop-go/internal/api/` 目录存在
- [ ] `petshop-go/internal/api/handlers/` 目录存在
- [ ] `petshop-go/internal/api/middleware/` 目录存在
- [ ] `petshop-go/internal/api/dto/` 目录存在
- [ ] `petshop-go/internal/service/` 目录存在
- [ ] `petshop-go/internal/repository/` 目录存在
- [ ] `petshop-go/internal/model/` 目录存在
- [ ] `petshop-go/internal/config/` 目录存在
- [ ] `petshop-go/internal/cache/` 目录存在
- [ ] `petshop-go/internal/security/` 目录存在
- [ ] `petshop-go/pkg/response/` 目录存在
- [ ] `petshop-go/pkg/errors/` 目录存在
- [ ] `petshop-go/pkg/utils/` 目录存在
- [ ] `petshop-go/migrations/` 目录存在
- [ ] `petshop-go/docs/` 目录存在

### Go Module 配置
- [ ] `petshop-go/go.mod` 存在
- [ ] `go.mod` 包含 gin 依赖
- [ ] `go.mod` 包含 gorm 依赖
- [ ] `go.mod` 包含 jwt 依赖
- [ ] `go.mod` 包含 redis 依赖
- [ ] `go.mod` 包含 viper 依赖
- [ ] `go.mod` 包含 swag 依赖

## 配置文件检查

### config.yaml
- [ ] 数据库配置存在 (MySQL, PostgreSQL, H2)
- [ ] Redis 配置存在
- [ ] JWT 配置存在
- [ ] 应用配置 (端口等) 存在
- [ ] 多环境配置支持

## 数据库层检查

### 模型定义
- [ ] User 模型定义正确
- [ ] Merchant 模型定义正确
- [ ] Admin 模型定义正确
- [ ] Service 模型定义正确
- [ ] Product 模型定义正确
- [ ] Category 模型定义正确
- [ ] Appointment 模型定义正确
- [ ] ProductOrder 模型定义正确
- [ ] ProductOrderItem 模型定义正确
- [ ] Review 模型定义正确
- [ ] Pet 模型定义正确
- [ ] Address 模型定义正确
- [ ] Announcement 模型定义正确
- [ ] Notification 模型定义正确
- [ ] Favorite 模型定义正确
- [ ] Cart 模型定义正确
- [ ] Activity 模型定义正确
- [ ] Task 模型定义正确
- [ ] SearchHistory 模型定义正确
- [ ] 所有模型包含 CreatedAt, UpdatedAt 字段
- [ ] 所有模型 GORM 标签正确

### Repository 层
- [ ] user_repository.go 实现
- [ ] merchant_repository.go 实现
- [ ] admin_repository.go 实现
- [ ] service_repository.go 实现
- [ ] product_repository.go 实现
- [ ] order_repository.go 实现
- [ ] appointment_repository.go 实现
- [ ] review_repository.go 实现
- [ ] pet_repository.go 实现
- [ ] address_repository.go 实现
- [ ] favorite_repository.go 实现
- [ ] notification_repository.go 实现
- [ ] cart_repository.go 实现
- [ ] announcement_repository.go 实现
- [ ] 分页查询方法正确实现
- [ ] 软删除支持正确实现

### 数据库迁移
- [ ] MySQL 迁移脚本存在
- [ ] PostgreSQL 迁移脚本存在
- [ ] GORM AutoMigrate 代码正确
- [ ] 迁移脚本语法正确

## 缓存层检查

### Redis 实现
- [ ] redis.go 连接实现
- [ ] GET/SET/DEL 操作正确
- [ ] SetNX (分布式锁) 正确实现
- [ ] 过期时间设置正确
- [ ] 连接池管理正确

### 缓存 Key 规范
- [ ] 缓存 Key 前缀常量定义
- [ ] Key 生成工具函数正确
- [ ] 过期时间常量定义

### 缓存策略
- [ ] 用户信息缓存实现
- [ ] 商家信息缓存实现
- [ ] 商品/服务缓存实现
- [ ] 搜索结果缓存实现

## 安全层检查

### JWT 实现
- [ ] jwt.go Claims 结构与 Java 兼容
- [ ] Token 生成正确
- [ ] Token 验证正确
- [ ] Token 刷新机制正确
- [ ] 角色信息正确包含

### 认证中间件
- [ ] Bearer Token 解析正确
- [ ] 用户身份注入正确
- [ ] 登录状态检查正确

### 授权中间件
- [ ] 角色验证正确
- [ ] 资源权限验证正确
- [ ] 商家状态验证正确

### CORS 中间件
- [ ] 允许的 origins 配置正确
- [ ] 允许的方法配置正确
- [ ] 允许的 headers 配置正确

### 限流中间件
- [ ] 基于 IP 限流正确
- [ ] 基于 Token 限流正确

## API 处理器检查

### 认证模块 Handler (12 端点)
- [ ] POST /api/auth/login 实现
- [ ] POST /api/auth/register 实现
- [ ] POST /api/auth/merchant/login 实现
- [ ] POST /api/auth/merchant/register 实现
- [ ] POST /api/auth/admin/login 实现
- [ ] POST /api/auth/admin/register 实现
- [ ] POST /api/auth/logout 实现
- [ ] GET /api/auth/userinfo 实现
- [ ] PUT /api/auth/userinfo 实现
- [ ] POST /api/auth/sendVerifyCode 实现
- [ ] POST /api/auth/resetPassword 实现
- [ ] PUT /api/auth/password 实现

### 用户端 Handler (62 端点)
- [ ] GET/PUT /api/user/profile 实现
- [ ] GET /api/user/home/stats 实现
- [ ] GET /api/user/home/activities 实现
- [ ] GET/POST /api/user/pets 实现
- [ ] GET/PUT/DELETE /api/user/pets/:id 实现
- [ ] GET/POST /api/user/appointments 实现
- [ ] GET /api/user/appointments/:id 实现
- [ ] PUT /api/user/appointments/:id/cancel 实现
- [ ] GET /api/user/appointments/stats 实现
- [ ] GET/POST /api/user/orders 实现
- [ ] GET /api/user/orders/:id 实现
- [ ] POST /api/user/orders/preview 实现
- [ ] POST /api/user/orders/:id/pay 实现
- [ ] GET /api/user/orders/:id/pay/status 实现
- [ ] PUT /api/user/orders/:id/cancel 实现
- [ ] POST /api/user/orders/:id/refund 实现
- [ ] PUT /api/user/orders/:id/confirm 实现
- [ ] DELETE /api/user/orders/:id 实现
- [ ] PUT /api/user/orders/batch-cancel 实现
- [ ] DELETE /api/user/orders/batch-delete 实现
- [ ] GET/POST /api/user/addresses 实现
- [ ] PUT/DELETE /api/user/addresses/:id 实现
- [ ] PUT /api/user/addresses/:id/default 实现
- [ ] GET/POST /api/user/reviews 实现
- [ ] PUT/DELETE /api/user/reviews/:id 实现
- [ ] GET/POST/DELETE /api/user/favorites 实现
- [ ] GET/POST/DELETE /api/user/favorites/services 实现
- [ ] POST/DELETE /api/user/favorites/products 实现
- [ ] GET /api/user/favorites/products/:id/check 实现
- [ ] GET /api/user/notifications 实现
- [ ] PUT /api/user/notifications/:id/read 实现
- [ ] PUT /api/user/notifications/read-all 实现
- [ ] PUT /api/user/notifications/batch-read 实现
- [ ] DELETE /api/user/notifications/:id 实现
- [ ] DELETE /api/user/notifications/batch 实现
- [ ] GET /api/user/notifications/unread-count 实现
- [ ] GET/POST/PUT /api/user/cart 实现
- [ ] DELETE /api/user/cart/:id 实现
- [ ] DELETE /api/user/cart/batch 实现
- [ ] GET /api/user/services 实现
- [ ] GET /api/user/services/purchased 实现
- [ ] GET /api/user/services/:id 实现
- [ ] GET/POST/DELETE /api/user/search-history 实现

### 商家端 Handler (52 端点)
- [ ] GET /api/merchant/profile 实现
- [ ] GET /api/merchant/info 实现
- [ ] PUT /api/merchant/profile 实现
- [ ] GET/POST /api/merchant/services 实现
- [ ] GET/PUT/DELETE /api/merchant/services/:id 实现
- [ ] PUT /api/merchant/services/batch/status 实现
- [ ] DELETE /api/merchant/services/batch 实现
- [ ] GET/POST /api/merchant/products 实现
- [ ] GET/PUT/DELETE /api/merchant/products/:id 实现
- [ ] GET /api/merchant/products/paged 实现
- [ ] PUT /api/merchant/products/:id/status 实现
- [ ] PUT /api/merchant/products/batch/status 实现
- [ ] DELETE /api/merchant/products/batch 实现
- [ ] GET /api/merchant/appointments 实现
- [ ] PUT /api/merchant/appointments/:id/status 实现
- [ ] GET /api/merchant/appointments/recent 实现
- [ ] GET /api/merchant/appointment-stats 实现
- [ ] GET /api/merchant/appointment-stats/export 实现
- [ ] GET /api/merchant/orders 实现
- [ ] PUT /api/merchant/orders/:id/status 实现
- [ ] GET /api/merchant/product-orders 实现
- [ ] PUT /api/merchant/product-orders/:id/status 实现
- [ ] PUT /api/merchant/product-orders/:id/logistics 实现
- [ ] GET /api/merchant/reviews 实现
- [ ] GET /api/merchant/reviews/statistics 实现
- [ ] GET /api/merchant/reviews/:id 实现
- [ ] PUT /api/merchant/reviews/:id/reply 实现
- [ ] DELETE /api/merchant/reviews/:id 实现
- [ ] GET /api/merchant/reviews/recent 实现
- [ ] GET/POST /api/merchant/categories 实现
- [ ] PUT/DELETE /api/merchant/categories/:id 实现
- [ ] PUT /api/merchant/categories/:id/status 实现
- [ ] PUT /api/merchant/categories/batch/status 实现
- [ ] DELETE /api/merchant/categories/batch 实现
- [ ] GET /api/merchant/dashboard 实现
- [ ] GET /api/merchant/revenue-stats 实现
- [ ] GET /api/merchant/revenue-stats/export 实现
- [ ] GET/PUT /api/merchant/settings 实现
- [ ] POST /api/merchant/settings/toggle-status 实现
- [ ] POST /api/merchant/change-password 实现
- [ ] POST /api/merchant/bind-phone 实现
- [ ] POST /api/merchant/bind-email 实现
- [ ] POST /api/merchant/send-verify-code 实现

### 平台端 Handler (65 端点)
- [ ] GET /api/admin/dashboard 实现
- [ ] GET /api/admin/dashboard/pending-merchants 实现
- [ ] GET /api/admin/users 实现
- [ ] DELETE /api/admin/users/:id 实现
- [ ] PUT /api/admin/users/:id/status 实现
- [ ] PUT /api/admin/users/batch/status 实现
- [ ] DELETE /api/admin/users/batch 实现
- [ ] GET /api/admin/users/recent 实现
- [ ] GET /api/admin/merchants 实现
- [ ] GET /api/admin/merchants/:id 实现
- [ ] PUT /api/admin/merchants/:id/status 实现
- [ ] DELETE /api/admin/merchants/:id 实现
- [ ] PUT /api/admin/merchants/batch/status 实现
- [ ] DELETE /api/admin/merchants/batch 实现
- [ ] GET /api/admin/merchants/pending 实现
- [ ] PUT /api/admin/merchants/:id/audit 实现
- [ ] GET /api/admin/shops/pending 实现
- [ ] PUT /api/admin/shops/:id/audit 实现
- [ ] GET /api/admin/services 实现
- [ ] PUT /api/admin/services/:id/status 实现
- [ ] DELETE /api/admin/services/:id 实现
- [ ] PUT /api/admin/services/batch/status 实现
- [ ] DELETE /api/admin/services/batch 实现
- [ ] GET /api/admin/products 实现
- [ ] GET /api/admin/products/:id 实现
- [ ] PUT /api/admin/products/:id 实现
- [ ] PUT /api/admin/products/:id/status 实现
- [ ] DELETE /api/admin/products/:id 实现
- [ ] PUT /api/admin/products/batch/status 实现
- [ ] DELETE /api/admin/products/batch 实现
- [ ] GET /api/admin/reviews 实现
- [ ] GET /api/admin/reviews/pending 实现
- [ ] PUT /api/admin/reviews/:id/audit 实现
- [ ] PUT /api/admin/reviews/:id/approve 实现
- [ ] PUT /api/admin/reviews/:id/violation 实现
- [ ] DELETE /api/admin/reviews/:id 实现
- [ ] PUT /api/admin/reviews/batch/status 实现
- [ ] DELETE /api/admin/reviews/batch 实现
- [ ] GET/POST /api/admin/announcements 实现
- [ ] PUT/DELETE /api/admin/announcements/:id 实现
- [ ] PUT /api/admin/announcements/:id/publish 实现
- [ ] PUT /api/admin/announcements/:id/unpublish 实现
- [ ] PUT /api/admin/announcements/batch/publish 实现
- [ ] PUT /api/admin/announcements/batch/unpublish 实现
- [ ] DELETE /api/admin/announcements/batch 实现
- [ ] GET/PUT /api/admin/system/config 实现
- [ ] GET/PUT /api/admin/system/settings 实现
- [ ] GET /api/admin/system/settings/email 实现
- [ ] GET /api/admin/system/settings/sms 实现
- [ ] GET /api/admin/system/settings/payment 实现
- [ ] GET /api/admin/system/settings/upload 实现
- [ ] GET/POST /api/admin/activities 实现
- [ ] PUT/DELETE /api/admin/activities/:id 实现
- [ ] PUT /api/admin/activities/:id/status 实现
- [ ] GET/POST /api/admin/tasks 实现
- [ ] PUT/DELETE /api/admin/tasks/:id 实现
- [ ] POST /api/admin/tasks/:id/execute 实现

### 公共 Handler (21 端点)
- [ ] GET /api/public/services 实现
- [ ] GET /api/public/services/:id 实现
- [ ] GET /api/services 实现
- [ ] GET /api/services/:id 实现
- [ ] GET /api/services/search 实现
- [ ] GET /api/services/recommended 实现
- [ ] GET /api/products 实现
- [ ] GET /api/products/:id 实现
- [ ] GET /api/products/search 实现
- [ ] GET /api/products/:id/reviews 实现
- [ ] GET /api/public/merchants 实现
- [ ] GET /api/public/merchants/:id 实现
- [ ] GET /api/merchants 实现
- [ ] GET /api/merchants/search 实现
- [ ] GET /api/merchant/:id 实现
- [ ] GET /api/merchant/:id/services 实现
- [ ] GET /api/merchant/:id/products 实现
- [ ] GET /api/merchant/:id/reviews 实现
- [ ] GET /api/merchant/:id/available-slots 实现
- [ ] GET /api/announcements 实现
- [ ] GET /api/announcements/:id 实现

### 搜索 Handler (5 端点)
- [ ] GET /api/search/suggestions 实现
- [ ] GET /api/search/hot-keywords 实现

## DTO 检查

### 请求 DTO
- [ ] LoginRequest 定义正确
- [ ] RegisterRequest 定义正确
- [ ] CreateAppointmentRequest 定义正确
- [ ] CreateOrderRequest 定义正确
- [ ] UpdateProfileRequest 定义正确
- [ ] 所有请求 DTO JSON 标签正确
- [ ] 所有请求 DTO 验证规则正确

### 响应 DTO
- [ ] UserResponse 定义正确
- [ ] MerchantResponse 定义正确
- [ ] ServiceResponse 定义正确
- [ ] ProductResponse 定义正确
- [ ] OrderResponse 定义正确
- [ ] AppointmentResponse 定义正确
- [ ] ReviewResponse 定义正确
- [ ] PageResponse 定义正确
- [ ] ApiResponse 定义正确

## 路由整合检查
- [ ] router.go 存在
- [ ] 所有 Handler 路由正确注册
- [ ] 中间件顺序正确
- [ ] 分组路由正确配置
- [ ] Swagger 路由正确配置

## 响应格式检查
- [ ] 成功响应格式正确
- [ ] 错误响应格式正确
- [ ] 分页响应格式正确
- [ ] 状态码正确

## 编译检查
- [ ] go build 执行成功
- [ ] go vet 无警告
- [ ] 无未使用的导入
- [ ] 无未定义的标识符

## 测试检查

### 单元测试
- [ ] Service 层测试覆盖
- [ ] Repository 层测试覆盖 (使用 mock)
- [ ] Handler 层测试覆盖 (使用 httptest)
- [ ] JWT 测试覆盖
- [ ] 缓存测试覆盖

### 集成测试
- [ ] API 集成测试覆盖
- [ ] 数据库集成测试覆盖 (H2)
- [ ] Redis 集成测试覆盖

## 文档检查
- [ ] README.md 存在
- [ ] Swagger UI 可访问
- [ ] API 文档正确生成
