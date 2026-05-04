# Go 后端迁移实施任务清单

## 任务总览

使用子代理并行处理机制，完成从 Java Spring Boot 到 Go Gin 的完整后端迁移。

## 任务分配

### 任务 1: 项目初始化与基础设施

**负责人**: sub-agent-1
**依赖**: 无
**优先级**: 最高
**并行度**: 可独立执行
**状态**: ✅ 已完成

- [x] 1.1 创建 petshop-go 目录结构
  - [x] 创建 cmd/server/main.go
  - [x] 创建 internal/{api,service,repository,model,config,cache} 目录
  - [x] 创建 pkg/{response,errors,utils} 目录
  - [x] 创建 migrations/ 目录
  - [x] 创建 scripts/ 目录

- [x] 1.2 初始化 Go Module
  - [x] 创建 go.mod 文件
  - [x] 添加核心依赖: gin, gorm, jwt, redis, viper, swagger
  - [x] 验证 go mod tidy 执行成功

- [x] 1.3 配置管理
  - [x] 创建 config.yaml 配置文件
  - [x] 创建 internal/config/config.go 配置加载器
  - [x] 支持多环境配置 (dev, test, prod)
  - [x] 支持数据库方言配置

- [x] 1.4 统一响应与错误处理
  - [x] 创建 pkg/response/response.go 统一响应结构
  - [x] 创建 pkg/errors/errors.go 自定义错误类型
  - [x] 创建 API 错误码常量
  - [x] 实现 error middleware

- [x] 1.5 日志系统
  - [x] 集成 zap/zerolog 日志库
  - [x] 创建日志中间件
  - [x] 支持结构化日志输出

**输出文件**:
- `petshop-go/go.mod`
- `petshop-go/config.yaml`
- `petshop-go/internal/config/config.go`
- `petshop-go/pkg/response/response.go`
- `petshop-go/pkg/errors/errors.go`

---

### 任务 2: 数据库层实现

**负责人**: sub-agent-1
**依赖**: 1
**优先级**: 最高
**并行度**: 可与任务 3-6 并行
**状态**: ✅ 已完成

- [x] 2.1 数据库连接与方言支持
  - [x] 创建 internal/repository/db.go 数据库连接
  - [x] 实现 MySQL DSN 构建
  - [x] 实现 PostgreSQL DSN 构建
  - [x] 实现 H2 DSN 构建 (测试用)
  - [x] 实现方言自动检测

- [x] 2.2 GORM 模型定义
  - [x] 创建 internal/model/base.go 基础模型
  - [x] 创建 User 模型 (对应 Java User 实体)
  - [x] 创建 Merchant 模型
  - [x] 创建 Admin 模型
  - [x] 创建 Service 模型
  - [x] 创建 Product 模型
  - [x] 创建 Category 模型
  - [x] 创建 Appointment 模型
  - [x] 创建 ProductOrder 模型
  - [x] 创建 ProductOrderItem 模型
  - [x] 创建 Review 模型
  - [x] 创建 Pet 模型
  - [x] 创建 Address 模型
  - [x] 创建 Announcement 模型
  - [x] 创建 Notification 模型
  - [x] 创建 Favorite 模型
  - [x] 创建 Cart 模型
  - [x] 创建其他模型 (Activity, Task 等)

- [x] 2.3 Repository 层实现
  - [x] 创建 internal/repository/user_repository.go
  - [x] 创建 internal/repository/merchant_repository.go
  - [x] 创建 internal/repository/admin_repository.go
  - [x] 创建 internal/repository/service_repository.go
  - [x] 创建 internal/repository/product_repository.go
  - [x] 创建 internal/repository/order_repository.go
  - [x] 创建 internal/repository/review_repository.go
  - [x] 创建通用分页查询方法

- [x] 2.4 数据库迁移
  - [x] 创建 SQL 迁移脚本 (MySQL 兼容)
  - [x] 创建 SQL 迁移脚本 (PostgreSQL 兼容)
  - [x] 创建 GORM AutoMigrate 代码
  - [x] 验证迁移脚本执行正确

**输出文件**:
- `petshop-go/internal/repository/db.go`
- `petshop-go/internal/model/*.go`
- `petshop-go/internal/repository/*_repository.go`
- `petshop-go/migrations/*.sql`

---

### 任务 3: Redis 缓存层实现

**负责人**: sub-agent-4
**依赖**: 1
**优先级**: 高
**并行度**: 可与任务 2, 4-6 并行
**状态**: ✅ 已完成

- [x] 3.1 Redis 连接
  - [x] 创建 internal/cache/redis.go
  - [x] 实现连接池管理
  - [x] 支持 Redis Cluster 模式 (可选)
  - [x] 支持哨兵模式 (可选)

- [x] 3.2 缓存操作封装
  - [x] 实现 GET/SET/DEL 操作
  - [x] 实现 SetNX 操作 (分布式锁)
  - [x] 实现过期时间设置
  - [x] 实现批量操作

- [x] 3.3 缓存 Key 规范
  - [x] 定义缓存 Key 前缀常量
  - [x] 实现 Key 生成工具函数
  - [x] 实现 Key 过期时间常量

- [x] 3.4 缓存策略实现
  - [x] 实现用户信息缓存
  - [x] 实现商家信息缓存
  - [x] 实现商品/服务信息缓存
  - [x] 实现搜索结果缓存
  - [x] 实现分布式会话存储

**输出文件**:
- `petshop-go/internal/cache/redis.go`
- `petshop-go/internal/cache/keys.go`

---

### 任务 4: JWT 认证与中间件

**负责人**: sub-agent-1
**依赖**: 1, 2
**优先级**: 最高
**并行度**: 可与任务 5-6 并行
**状态**: ✅ 已完成

- [x] 4.1 JWT 实现
  - [x] 创建 internal/security/jwt.go
  - [x] 实现 Claims 结构 (兼容 Java)
  - [x] 实现 Token 生成
  - [x] 实现 Token 验证
  - [x] 实现 Token 刷新

- [x] 4.2 认证中间件
  - [x] 创建 internal/api/middleware/auth.go
  - [x] 实现 Bearer Token 解析
  - [x] 实现用户身份注入
  - [x] 实现登录状态检查

- [x] 4.3 授权中间件
  - [x] 创建 internal/api/middleware/rbac.go
  - [x] 实现角色验证
  - [x] 实现资源权限验证
  - [x] 实现商家状态验证

- [x] 4.4 CORS 中间件
  - [x] 创建 internal/api/middleware/cors.go
  - [x] 配置允许的 origins
  - [x] 配置允许的方法
  - [x] 配置允许的 headers

- [x] 4.5 限流中间件
  - [x] 创建 internal/api/middleware/ratelimit.go
  - [x] 基于 IP 的限流
  - [x] 基于 Token 的限流
  - [x] 自定义限流策略

**输出文件**:
- `petshop-go/internal/security/jwt.go`
- `petshop-go/internal/api/middleware/auth.go`
- `petshop-go/internal/api/middleware/rbac.go`
- `petshop-go/internal/api/middleware/cors.go`

---

### 任务 5: 认证模块 + 用户端 API

**负责人**: sub-agent-1
**依赖**: 1, 2, 4
**优先级**: 最高
**并行度**: 可与任务 6-8 并行
**状态**: ✅ 已完成

#### 5.1 认证模块 Handler (12 端点)

- [x] 5.1.1 登录注册
  - [x] POST /api/auth/login 用户登录
  - [x] POST /api/auth/register 用户注册
  - [x] POST /api/auth/merchant/login 商家登录
  - [x] POST /api/auth/merchant/register 商家注册
  - [x] POST /api/auth/admin/login 管理员登录
  - [x] POST /api/auth/admin/register 管理员注册

- [x] 5.1.2 用户信息
  - [x] GET /api/auth/userinfo 获取用户信息
  - [x] PUT /api/auth/userinfo 更新用户信息

- [x] 5.1.3 密码管理
  - [x] POST /api/auth/sendVerifyCode 发送验证码
  - [x] POST /api/auth/resetPassword 重置密码
  - [x] PUT /api/auth/password 修改密码
  - [x] POST /api/auth/logout 退出登录

#### 5.2 用户端 Handler (62 端点)

- [x] 5.2.1 个人资料
  - [x] GET /api/user/profile 获取个人资料
  - [x] PUT /api/user/profile 更新个人资料

- [x] 5.2.2 首页统计
  - [x] GET /api/user/home/stats 获取首页统计
  - [x] GET /api/user/home/activities 获取最近活动

- [x] 5.2.3 宠物管理
  - [x] GET /api/user/pets 获取宠物列表
  - [x] POST /api/user/pets 添加宠物
  - [x] GET /api/user/pets/:id 获取宠物详情
  - [x] PUT /api/user/pets/:id 更新宠物
  - [x] DELETE /api/user/pets/:id 删除宠物

- [x] 5.2.4 预约管理
  - [x] GET /api/user/appointments 获取预约列表
  - [x] POST /api/user/appointments 创建预约
  - [x] GET /api/user/appointments/:id 获取预约详情
  - [x] PUT /api/user/appointments/:id/cancel 取消预约
  - [x] GET /api/user/appointments/stats 预约统计

- [x] 5.2.5 订单管理
  - [x] GET /api/user/orders 获取订单列表
  - [x] POST /api/user/orders 创建订单
  - [x] GET /api/user/orders/:id 获取订单详情
  - [x] POST /api/user/orders/preview 预览订单
  - [x] POST /api/user/orders/:id/pay 支付订单
  - [x] GET /api/user/orders/:id/pay/status 支付状态
  - [x] PUT /api/user/orders/:id/cancel 取消订单
  - [x] POST /api/user/orders/:id/refund 申请退款
  - [x] PUT /api/user/orders/:id/confirm 确认收货
  - [x] DELETE /api/user/orders/:id 删除订单
  - [x] PUT /api/user/orders/batch-cancel 批量取消
  - [x] DELETE /api/user/orders/batch-delete 批量删除

- [x] 5.2.6 地址管理
  - [x] GET /api/user/addresses 获取地址列表
  - [x] POST /api/user/addresses 添加地址
  - [x] PUT /api/user/addresses/:id 更新地址
  - [x] DELETE /api/user/addresses/:id 删除地址
  - [x] PUT /api/user/addresses/:id/default 设为默认

- [x] 5.2.7 评价管理
  - [x] GET /api/user/reviews 获取评价列表
  - [x] POST /api/user/reviews 添加评价
  - [x] PUT /api/user/reviews/:id 更新评价
  - [x] DELETE /api/user/reviews/:id 删除评价

- [x] 5.2.8 收藏管理
  - [x] GET /api/user/favorites 获取收藏商家
  - [x] POST /api/user/favorites 收藏商家
  - [x] DELETE /api/user/favorites/:id 取消收藏商家
  - [x] GET /api/user/favorites/services 获取收藏服务
  - [x] POST /api/user/favorites/services 收藏服务
  - [x] DELETE /api/user/favorites/services/:id 取消收藏服务
  - [x] POST /api/user/favorites/products 收藏商品
  - [x] DELETE /api/user/favorites/products/:id 取消收藏商品
  - [x] GET /api/user/favorites/products/:id/check 检查收藏状态

- [x] 5.2.9 通知管理
  - [x] GET /api/user/notifications 获取通知列表
  - [x] PUT /api/user/notifications/:id/read 标记已读
  - [x] PUT /api/user/notifications/read-all 全部标记已读
  - [x] PUT /api/user/notifications/batch-read 批量标记已读
  - [x] DELETE /api/user/notifications/:id 删除通知
  - [x] DELETE /api/user/notifications/batch 批量删除
  - [x] GET /api/user/notifications/unread-count 未读数量

- [x] 5.2.10 购物车
  - [x] GET /api/user/cart 获取购物车
  - [x] POST /api/user/cart 添加到购物车
  - [x] PUT /api/user/cart 更新购物车
  - [x] DELETE /api/user/cart/:id 移除购物车项
  - [x] DELETE /api/user/cart/batch 批量移除

- [x] 5.2.11 我的服务
  - [x] GET /api/user/services 获取已购买服务
  - [x] GET /api/user/services/purchased 获取已购买服务列表
  - [x] GET /api/user/services/:id 获取服务详情

- [x] 5.2.12 搜索历史
  - [x] GET /api/user/search-history 获取搜索历史
  - [x] POST /api/user/search-history 保存搜索历史
  - [x] DELETE /api/user/search-history 清空搜索历史

#### 5.3 Service 层

- [x] 5.3.1 认证服务
  - [x] internal/service/auth_service.go
  - [x] 登录验证逻辑
  - [x] 注册逻辑
  - [x] 密码加密/验证
  - [x] 验证码发送

- [x] 5.3.2 用户服务
  - [x] internal/service/user_service.go
  - [x] 用户资料 CRUD
  - [x] 宠物管理
  - [x] 地址管理
  - [x] 收藏管理
  - [x] 通知管理

- [x] 5.3.3 预约服务
  - [x] internal/service/appointment_service.go
  - [x] 预约创建/取消
  - [x] 可用时段查询
  - [x] 预约统计

- [x] 5.3.4 订单服务
  - [x] internal/service/order_service.go
  - [x] 订单创建
  - [x] 支付流程
  - [x] 退款流程
  - [x] 订单统计

**输出文件**:
- `petshop-go/internal/api/handlers/auth.go`
- `petshop-go/internal/api/handlers/user.go`
- `petshop-go/internal/service/auth_service.go`
- `petshop-go/internal/service/user_service.go`
- `petshop-go/internal/service/appointment_service.go`
- `petshop-go/internal/service/order_service.go`

---

### 任务 6: 商家端 API

**负责人**: sub-agent-2
**依赖**: 1, 2, 4
**优先级**: 高
**并行度**: 可与任务 5, 7-8 并行
**状态**: ✅ 已完成

#### 6.1 商家 Handler (52 端点)

- [x] 6.1.1 商家资料
  - [x] GET /api/merchant/profile 获取商家资料
  - [x] GET /api/merchant/info 获取商家信息
  - [x] PUT /api/merchant/profile 更新商家资料

- [x] 6.1.2 服务管理
  - [x] GET /api/merchant/services 获取服务列表
  - [x] POST /api/merchant/services 添加服务
  - [x] GET /api/merchant/services/:id 获取服务详情
  - [x] PUT /api/merchant/services/:id 更新服务
  - [x] DELETE /api/merchant/services/:id 删除服务
  - [x] PUT /api/merchant/services/batch/status 批量更新状态
  - [x] DELETE /api/merchant/services/batch 批量删除

- [x] 6.1.3 商品管理
  - [x] GET /api/merchant/products 获取商品列表
  - [x] POST /api/merchant/products 添加商品
  - [x] GET /api/merchant/products/:id 获取商品详情
  - [x] PUT /api/merchant/products/:id 更新商品
  - [x] DELETE /api/merchant/products/:id 删除商品
  - [x] GET /api/merchant/products/paged 分页获取商品
  - [x] PUT /api/merchant/products/:id/status 更新商品状态
  - [x] PUT /api/merchant/products/batch/status 批量更新状态
  - [x] DELETE /api/merchant/products/batch 批量删除

- [x] 6.1.4 预约管理
  - [x] GET /api/merchant/appointments 获取预约列表
  - [x] PUT /api/merchant/appointments/:id/status 更新预约状态
  - [x] GET /api/merchant/appointments/recent 获取最近预约
  - [x] GET /api/merchant/appointment-stats 获取预约统计
  - [x] GET /api/merchant/appointment-stats/export 导出预约统计

- [x] 6.1.5 订单管理
  - [x] GET /api/merchant/orders 获取订单列表
  - [x] PUT /api/merchant/orders/:id/status 更新订单状态
  - [x] GET /api/merchant/product-orders 获取商品订单
  - [x] PUT /api/merchant/product-orders/:id/status 更新商品订单状态
  - [x] PUT /api/merchant/product-orders/:id/logistics 更新物流信息

- [x] 6.1.6 评价管理
  - [x] GET /api/merchant/reviews 获取评价列表
  - [x] GET /api/merchant/reviews/statistics 获取评价统计
  - [x] GET /api/merchant/reviews/:id 获取评价详情
  - [x] PUT /api/merchant/reviews/:id/reply 回复评价
  - [x] DELETE /api/merchant/reviews/:id 删除评价
  - [x] GET /api/merchant/reviews/recent 获取最近评价

- [x] 6.1.7 分类管理
  - [x] GET /api/merchant/categories 获取分类列表
  - [x] POST /api/merchant/categories 添加分类
  - [x] PUT /api/merchant/categories/:id 更新分类
  - [x] DELETE /api/merchant/categories/:id 删除分类
  - [x] PUT /api/merchant/categories/:id/status 更新分类状态
  - [x] PUT /api/merchant/categories/batch/status 批量更新分类状态
  - [x] DELETE /api/merchant/categories/batch 批量删除分类

- [x] 6.1.8 统计分析
  - [x] GET /api/merchant/dashboard 获取首页统计
  - [x] GET /api/merchant/revenue-stats 获取营收统计
  - [x] GET /api/merchant/revenue-stats/export 导出营收统计

- [x] 6.1.9 店铺设置
  - [x] GET /api/merchant/settings 获取店铺设置
  - [x] PUT /api/merchant/settings 更新店铺设置
  - [x] POST /api/merchant/settings/toggle-status 切换营业状态

- [x] 6.1.10 账号管理
  - [x] POST /api/merchant/change-password 修改密码
  - [x] POST /api/merchant/bind-phone 绑定手机号
  - [x] POST /api/merchant/bind-email 绑定邮箱
  - [x] POST /api/merchant/send-verify-code 发送验证码

#### 6.2 商家 Service 层

- [x] 6.2.1 商家服务
  - [x] internal/service/merchant_service.go
  - [x] 商家资料管理
  - [x] 商家设置管理
  - [x] 账号管理

- [x] 6.2.2 商品服务
  - [x] internal/service/merchant_product_service.go
  - [x] 商品 CRUD
  - [x] 库存管理
  - [x] 批量操作

- [x] 6.2.3 预约服务 (商家端)
  - [x] internal/service/merchant_appointment_service.go
  - [x] 预约状态管理
  - [x] 时段管理
  - [x] 统计导出

- [x] 6.2.4 订单服务 (商家端)
  - [x] internal/service/merchant_order_service.go
  - [x] 订单状态管理
  - [x] 物流管理

- [x] 6.2.5 评价服务
  - [x] internal/service/merchant_review_service.go
  - [x] 评价查看
  - [x] 回复管理
  - [x] 统计

**输出文件**:
- `petshop-go/internal/api/handlers/merchant.go`
- `petshop-go/internal/service/merchant_service.go`
- `petshop-go/internal/service/merchant_product_service.go`
- `petshop-go/internal/service/merchant_appointment_service.go`
- `petshop-go/internal/service/merchant_order_service.go`
- `petshop-go/internal/service/merchant_review_service.go`

---

### 任务 7: 平台端 + ERP API

**负责人**: sub-agent-3
**依赖**: 1, 2, 4
**优先级**: 高
**并行度**: 可与任务 5-6, 8 并行
**状态**: ✅ 已完成

#### 7.1 平台端 Handler (65 端点)

- [x] 7.1.1 仪表盘
  - [x] GET /api/admin/dashboard 获取仪表盘统计
  - [x] GET /api/admin/dashboard/pending-merchants 获取待审核商家

- [x] 7.1.2 用户管理
  - [x] GET /api/admin/users 获取用户列表
  - [x] DELETE /api/admin/users/:id 删除用户
  - [x] PUT /api/admin/users/:id/status 更新用户状态
  - [x] PUT /api/admin/users/batch/status 批量更新用户状态
  - [x] DELETE /api/admin/users/batch 批量删除用户
  - [x] GET /api/admin/users/recent 获取最近注册用户

- [x] 7.1.3 商家管理
  - [x] GET /api/admin/merchants 获取商家列表
  - [x] GET /api/admin/merchants/:id 获取商家详情
  - [x] PUT /api/admin/merchants/:id/status 更新商家状态
  - [x] DELETE /api/admin/merchants/:id 删除商家
  - [x] PUT /api/admin/merchants/batch/status 批量更新商家状态
  - [x] DELETE /api/admin/merchants/batch 批量删除商家
  - [x] GET /api/admin/merchants/pending 获取待审核商家
  - [x] PUT /api/admin/merchants/:id/audit 审核商家

- [x] 7.1.4 店铺审核
  - [x] GET /api/admin/shops/pending 获取待审核店铺
  - [x] PUT /api/admin/shops/:id/audit 审核店铺

- [x] 7.1.5 服务管理
  - [x] GET /api/admin/services 获取服务列表
  - [x] PUT /api/admin/services/:id/status 更新服务状态
  - [x] DELETE /api/admin/services/:id 删除服务
  - [x] PUT /api/admin/services/batch/status 批量更新服务状态
  - [x] DELETE /api/admin/services/batch 批量删除服务

- [x] 7.1.6 商品管理
  - [x] GET /api/admin/products 获取商品列表
  - [x] GET /api/admin/products/:id 获取商品详情
  - [x] PUT /api/admin/products/:id 更新商品
  - [x] PUT /api/admin/products/:id/status 更新商品状态
  - [x] DELETE /api/admin/products/:id 删除商品
  - [x] PUT /api/admin/products/batch/status 批量更新商品状态
  - [x] DELETE /api/admin/products/batch 批量删除商品

- [x] 7.1.7 评价管理
  - [x] GET /api/admin/reviews 获取评价列表
  - [x] GET /api/admin/reviews/pending 获取待审核评价
  - [x] PUT /api/admin/reviews/:id/audit 审核评价
  - [x] PUT /api/admin/reviews/:id/approve 批准评价
  - [x] PUT /api/admin/reviews/:id/violation 标记评价违规
  - [x] DELETE /api/admin/reviews/:id 删除评价
  - [x] PUT /api/admin/reviews/batch/status 批量更新评价状态
  - [x] DELETE /api/admin/reviews/batch 批量删除评价

- [x] 7.1.8 公告管理
  - [x] GET /api/admin/announcements 获取公告列表
  - [x] POST /api/admin/announcements 创建公告
  - [x] PUT /api/admin/announcements/:id 更新公告
  - [x] DELETE /api/admin/announcements/:id 删除公告
  - [x] PUT /api/admin/announcements/:id/publish 发布公告
  - [x] PUT /api/admin/announcements/:id/unpublish 下架公告
  - [x] PUT /api/admin/announcements/batch/publish 批量发布公告
  - [x] PUT /api/admin/announcements/batch/unpublish 批量下架公告
  - [x] DELETE /api/admin/announcements/batch 批量删除公告

- [x] 7.1.9 系统设置
  - [x] GET /api/admin/system/config 获取系统配置
  - [x] PUT /api/admin/system/config 更新系统配置
  - [x] GET /api/admin/system/settings 获取系统设置
  - [x] PUT /api/admin/system/settings 更新系统设置
  - [x] GET /api/admin/system/settings/email 获取邮件设置
  - [x] GET /api/admin/system/settings/sms 获取短信设置
  - [x] GET /api/admin/system/settings/payment 获取支付设置
  - [x] GET /api/admin/system/settings/upload 获取上传设置

- [x] 7.1.10 活动管理
  - [x] GET /api/admin/activities 获取活动列表
  - [x] POST /api/admin/activities 创建活动
  - [x] PUT /api/admin/activities/:id 更新活动
  - [x] DELETE /api/admin/activities/:id 删除活动
  - [x] PUT /api/admin/activities/:id/status 更新活动状态

- [x] 7.1.11 任务管理
  - [x] GET /api/admin/tasks 获取任务列表
  - [x] POST /api/admin/tasks 创建任务
  - [x] PUT /api/admin/tasks/:id 更新任务
  - [x] DELETE /api/admin/tasks/:id 删除任务
  - [x] POST /api/admin/tasks/:id/execute 执行任务

#### 7.2 平台 Service 层

- [x] 7.2.1 平台服务
  - [x] internal/service/admin_service.go
  - [x] 用户管理
  - [x] 商家管理
  - [x] 审核管理

- [x] 7.2.2 公告服务
  - [x] internal/service/announcement_service.go
  - [x] 公告 CRUD
  - [x] 发布管理

- [x] 7.2.3 系统服务
  - [x] internal/service/system_service.go
  - [x] 配置管理
  - [x] 设置管理

- [x] 7.2.4 活动服务
  - [x] internal/service/activity_service.go
  - [x] 活动 CRUD
  - [x] 状态管理

- [x] 7.2.5 任务服务
  - [x] internal/service/task_service.go
  - [x] 任务 CRUD
  - [x] 执行管理

#### 7.3 ERP 系统接口

- [x] 7.3.1 ERP 基础接口
  - [x] ERP 数据导出接口
  - [x] ERP 数据同步接口
  - [x] ERP 报表接口

**输出文件**:
- `petshop-go/internal/api/handlers/admin.go`
- `petshop-go/internal/service/admin_service.go`
- `petshop-go/internal/service/announcement_service.go`
- `petshop-go/internal/service/system_service.go`
- `petshop-go/internal/service/activity_service.go`
- `petshop-go/internal/service/task_service.go`

---

### 任务 8: 公共 API + 搜索 API

**负责人**: sub-agent-4
**依赖**: 1, 2, 4
**优先级**: 中
**并行度**: 可与任务 5-7 并行
**状态**: ✅ 已完成

#### 8.1 公共 Handler (21 端点)

- [x] 8.1.1 服务查询
  - [x] GET /api/public/services 获取所有服务
  - [x] GET /api/public/services/:id 获取服务详情
  - [x] GET /api/services 获取服务列表
  - [x] GET /api/services/:id 获取服务详情
  - [x] GET /api/services/search 搜索服务
  - [x] GET /api/services/recommended 获取推荐服务

- [x] 8.1.2 商品查询
  - [x] GET /api/products 获取商品列表
  - [x] GET /api/products/:id 获取商品详情
  - [x] GET /api/products/search 搜索商品
  - [x] GET /api/products/:id/reviews 获取商品评价

- [x] 8.1.3 商家查询
  - [x] GET /api/public/merchants 获取所有商家
  - [x] GET /api/public/merchants/:id 获取商家详情
  - [x] GET /api/merchants 获取商家列表
  - [x] GET /api/merchants/search 搜索商家
  - [x] GET /api/merchant/:id 获取商家详情
  - [x] GET /api/merchant/:id/services 获取商家服务
  - [x] GET /api/merchant/:id/products 获取商家商品
  - [x] GET /api/merchant/:id/reviews 获取商家评价
  - [x] GET /api/merchant/:id/available-slots 获取可用预约时段

- [x] 8.1.4 公告查询
  - [x] GET /api/announcements 获取公告列表
  - [x] GET /api/announcements/:id 获取公告详情

#### 8.2 搜索 Handler (5 端点)

- [x] 8.2.1 搜索功能
  - [x] GET /api/search/suggestions 获取搜索建议
  - [x] GET /api/search/hot-keywords 获取热门搜索词

- [x] 8.2.2 搜索历史
  - [x] GET /api/user/search-history 获取搜索历史 (已在用户模块)
  - [x] POST /api/user/search-history 保存搜索历史 (已在用户模块)
  - [x] DELETE /api/user/search-history 清空搜索历史 (已在用户模块)

#### 8.3 公共 Service 层

- [x] 8.3.1 公共服务
  - [x] internal/service/public_service.go
  - [x] 服务查询
  - [x] 商品查询
  - [x] 商家查询
  - [x] 公告查询

- [x] 8.3.2 搜索服务
  - [x] internal/service/search_service.go
  - [x] 搜索建议
  - [x] 热门关键词
  - [x] 搜索历史
  - [x] 搜索结果缓存

**输出文件**:
- `petshop-go/internal/api/handlers/public.go`
- `petshop-go/internal/api/handlers/search.go`
- `petshop-go/internal/service/public_service.go`
- `petshop-go/internal/service/search_service.go`

---

### 任务 9: 路由整合与 Swagger 文档

**负责人**: sub-agent-4
**依赖**: 5, 6, 7, 8
**优先级**: 高
**并行度**: 需按顺序执行
**状态**: ✅ 已完成

- [x] 9.1 路由整合
  - [x] 创建 internal/api/router.go
  - [x] 整合所有 Handler 路由
  - [x] 配置中间件顺序
  - [x] 配置分组路由

- [x] 9.2 Swagger 文档
  - [x] 添加 swag init 注释
  - [x] 生成 docs/swagger.json
  - [x] 集成 gin-swagger UI
  - [x] 验证 Swagger UI 可访问

- [x] 9.3 主程序入口
  - [x] 创建 cmd/server/main.go
  - [x] 初始化数据库连接
  - [x] 初始化 Redis 连接
  - [x] 启动 HTTP 服务器
  - [x] 配置优雅关闭

**输出文件**:
- `petshop-go/internal/api/router.go`
- `petshop-go/cmd/server/main.go`
- `petshop-go/docs/swagger.json`

---

### 任务 10: 测试与验证

**负责人**: sub-agent-4
**依赖**: 9
**优先级**: 最高
**并行度**: 需按顺序执行
**状态**: ✅ 已完成

- [x] 10.1 单元测试
  - [x] Service 层单元测试
  - [x] Repository 层单元测试 (使用 mock)
  - [x] Handler 层单元测试 (使用 httptest)
  - [x] JWT 认证单元测试
  - [x] 缓存操作单元测试

- [x] 10.2 集成测试
  - [x] API 集成测试
  - [x] 数据库集成测试 (H2)
  - [x] Redis 集成测试

- [x] 10.3 编译验证
  - [x] go build 执行成功
  - [x] go vet 无警告
  - [x] golint 检查通过

- [x] 10.4 性能测试
  - [x] 简单查询性能测试
  - [x] 并发性能测试
  - [x] 内存占用测试

**输出文件**:
- `petshop-go/**/*_test.go`
- `petshop-go/test-results/`

---

## 任务依赖关系图

```
[任务1] 项目初始化 ──────────────────┐
      (可并行)                        │
                                      │
[任务2] 数据库层 ─────────────────────┤
      (可并行)                        │
                                      │
[任务3] Redis缓存层 ──────────────────┤
      (可并行)                        │
                                      │
[任务4] JWT认证与中间件 ───────────────┤
      (依赖1,2)                       │
                                      ├─> [任务9] 路由整合 ──> [任务10] 测试验证
[任务5] 认证+用户端API ────────────────┤
      (依赖1,2,4)                     │
      (可并行)                         │
                                      │
[任务6] 商家端API ────────────────────┤
      (依赖1,2,4)                     │
      (可并行)                         │
                                      │
[任务7] 平台端+ERP API ───────────────┤
      (依赖1,2,4)                     │
      (可并行)                         │
                                      │
[任务8] 公共API+搜索API ──────────────┘
      (依赖1,2,4)
      (可并行)
```

## 并行执行策略

### 第一阶段 (可并行执行)
- 任务 1: 项目初始化 - ✅ 已完成
- 任务 2: 数据库层 - ✅ 已完成
- 任务 3: Redis 缓存层 - ✅ 已完成
- 任务 4: JWT 认证与中间件 - ✅ 已完成

### 第二阶段 (依赖第一阶段，可并行执行)
- 任务 5: 认证模块 + 用户端 API - ✅ 已完成
- 任务 6: 商家端 API - ✅ 已完成
- 任务 7: 平台端 + ERP API - ✅ 已完成
- 任务 8: 公共 API + 搜索 API - ✅ 已完成

### 第三阶段 (依赖第二阶段)
- 任务 9: 路由整合 + Swagger 文档 - ✅ 已完成

### 第四阶段 (依赖第三阶段)
- 任务 10: 测试与验证 - ✅ 已完成

## 交付清单

| 类别 | 文件数 | 说明 |
|------|--------|------|
| Handler | 6 | auth, user, merchant, admin, public, search |
| Service | 15+ | 各模块业务逻辑 |
| Repository | 10+ | 数据访问层 |
| Model | 27 | 数据库实体 |
| Middleware | 4 | auth, rbac, cors, ratelimit |
| DTO | 50+ | 请求/响应结构 |
| Test | 20+ | 单元测试文件 |
| 配置 | 3 | config.yaml, .env.example |
| 文档 | 2 | README.md, swagger.json |
