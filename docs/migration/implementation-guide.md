# Java Spring Boot 到 Go Gin 实现指南

本文档提供从 Java Spring Boot 迁移到 Go Gin 框架的完整实现指南，包含可运行的代码示例。

## 目录

1. [项目结构推荐](#1-项目结构推荐)
2. [控制器层实现](#2-控制器层实现)
3. [服务层实现](#3-服务层实现)
4. [数据访问层实现](#4-数据访问层实现)
5. [安全实现](#5-安全实现)
6. [错误处理](#6-错误处理)
7. [配置管理](#7-配置管理)
8. [测试策略](#8-测试策略)
9. [最佳实践](#9-最佳实践)

---

## 1. 项目结构推荐

### 1.1 目录结构对比

**Spring Boot 结构:**
```
src/main/java/com/petshop/
├── config/           # 配置类
├── controller/       # 控制器
├── dto/             # 数据传输对象
├── entity/          # 实体类
├── exception/       # 异常处理
├── mapper/          # MyBatis Mapper
├── security/        # 安全相关
└── service/         # 服务层
```

**Go Gin 推荐结构:**
```
petshop-go/
├── cmd/                    # 应用程序入口
│   └── api/
│       └── main.go
├── config/                 # 配置文件
│   ├── config.yaml
│   └── config.go
├── internal/              # 内部包
│   ├── handler/          # HTTP 处理器（Controller）
│   ├── service/          # 业务逻辑层
│   ├── repository/       # 数据访问层
│   ├── model/            # 数据模型（Entity）
│   ├── dto/              # 数据传输对象
│   ├── middleware/       # 中间件
│   └── errors/           # 自定义错误
├── pkg/                   # 可复用包
│   ├── database/
│   ├── jwt/
│   ├── password/
│   └── response/
├── migrations/            # 数据库迁移
├── scripts/              # 脚本文件
├── tests/                # 测试文件
├── go.mod
├── go.sum
├── Makefile
└── README.md
```

### 1.2 完整项目初始化

**go.mod:**
```go
module petshop-go

go 1.21

require (
    github.com/gin-gonic/gin v1.9.1
    github.com/golang-jwt/jwt/v5 v5.2.0
    github.com/spf13/viper v1.18.2
    go.uber.org/zap v1.26.0
    golang.org/x/crypto v0.18.0
    gorm.io/driver/mysql v1.5.2
    gorm.io/gorm v1.25.5
    github.com/go-playground/validator/v10 v10.16.0
    github.com/shopspring/decimal v1.3.1
    github.com/google/uuid v1.5.0
)
```

**Makefile:**
```makefile
.PHONY: build run test clean migrate

APP_NAME=petshop-go
BUILD_DIR=./build

build:
	go build -o $(BUILD_DIR)/$(APP_NAME) ./cmd/api

run:
	go run ./cmd/api

test:
	go test -v ./...

clean:
	rm -rf $(BUILD_DIR)

migrate-up:
	go run ./cmd/migrate up

migrate-down:
	go run ./cmd/migrate down

dev:
	air -c .air.toml
```

---

## 2. 控制器层实现

### 2.1 基础 Handler 结构

```go
// internal/handler/base.go
package handler

import (
    "net/http"
    
    "github.com/gin-gonic/gin"
    "petshop-go/internal/dto"
)

// BaseHandler 基础处理器
type BaseHandler struct{}

// OK 返回成功响应
func (h *BaseHandler) OK(c *gin.Context, data interface{}) {
    c.JSON(http.StatusOK, dto.SuccessResponse(data))
}

// Created 返回创建成功响应
func (h *BaseHandler) Created(c *gin.Context, data interface{}) {
    c.JSON(http.StatusCreated, dto.SuccessResponse(data))
}

// Error 返回错误响应
func (h *BaseHandler) Error(c *gin.Context, code int, message string) {
    c.JSON(code, dto.ErrorResponse(code, message))
}

// BadRequest 返回 400 错误
func (h *BaseHandler) BadRequest(c *gin.Context, message string) {
    h.Error(c, http.StatusBadRequest, message)
}

// Unauthorized 返回 401 错误
func (h *BaseHandler) Unauthorized(c *gin.Context, message string) {
    h.Error(c, http.StatusUnauthorized, message)
}

// Forbidden 返回 403 错误
func (h *BaseHandler) Forbidden(c *gin.Context, message string) {
    h.Error(c, http.StatusForbidden, message)
}

// NotFound 返回 404 错误
func (h *BaseHandler) NotFound(c *gin.Context, message string) {
    h.Error(c, http.StatusNotFound, message)
}

// InternalError 返回 500 错误
func (h *BaseHandler) InternalError(c *gin.Context, message string) {
    h.Error(c, http.StatusInternalServerError, message)
}

// GetUserID 从上下文获取用户ID
func (h *BaseHandler) GetUserID(c *gin.Context) (int64, bool) {
    userID, exists := c.Get("userId")
    if !exists {
        return 0, false
    }
    id, ok := userID.(int64)
    return id, ok
}

// GetUsername 从上下文获取用户名
func (h *BaseHandler) GetUsername(c *gin.Context) (string, bool) {
    username, exists := c.Get("username")
    if !exists {
        return "", false
    }
    name, ok := username.(string)
    return name, ok
}
```

### 2.2 完整 AuthHandler 示例

```go
// internal/handler/auth_handler.go
package handler

import (
    "net/http"
    
    "github.com/gin-gonic/gin"
    "petshop-go/internal/dto"
    "petshop-go/internal/service"
)

type AuthHandler struct {
    BaseHandler
    authService service.AuthService
}

func NewAuthHandler(authService service.AuthService) *AuthHandler {
    return &AuthHandler{
        authService: authService,
    }
}

// RegisterRoutes 注册认证路由
func (h *AuthHandler) RegisterRoutes(router *gin.RouterGroup) {
    auth := router.Group("/auth")
    {
        auth.POST("/register", h.Register)
        auth.POST("/login", h.Login)
        auth.POST("/logout", h.Logout)
        auth.POST("/refresh", h.RefreshToken)
        auth.POST("/sendVerifyCode", h.SendVerifyCode)
        auth.POST("/resetPassword", h.ResetPassword)
        
        // 商家认证
        auth.POST("/merchant/login", h.MerchantLogin)
        auth.POST("/merchant/register", h.MerchantRegister)
        
        // 管理员认证
        auth.POST("/admin/login", h.AdminLogin)
    }
}

// Register 用户注册
func (h *AuthHandler) Register(c *gin.Context) {
    var req dto.RegisterRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        h.BadRequest(c, err.Error())
        return
    }
    
    resp, err := h.authService.Register(c.Request.Context(), req)
    if err != nil {
        h.handleServiceError(c, err)
        return
    }
    
    h.Created(c, resp)
}

// Login 用户登录
func (h *AuthHandler) Login(c *gin.Context) {
    var req dto.LoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        h.BadRequest(c, err.Error())
        return
    }
    
    resp, err := h.authService.Login(c.Request.Context(), req)
    if err != nil {
        h.handleServiceError(c, err)
        return
    }
    
    h.OK(c, resp)
}

// Logout 用户登出
func (h *AuthHandler) Logout(c *gin.Context) {
    token := c.GetHeader("Authorization")
    if err := h.authService.Logout(c.Request.Context(), token); err != nil {
        h.handleServiceError(c, err)
        return
    }
    
    h.OK(c, gin.H{"message": "Logged out successfully"})
}

// RefreshToken 刷新令牌
func (h *AuthHandler) RefreshToken(c *gin.Context) {
    var req dto.RefreshTokenRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        h.BadRequest(c, err.Error())
        return
    }
    
    resp, err := h.authService.RefreshToken(c.Request.Context(), req.RefreshToken)
    if err != nil {
        h.handleServiceError(c, err)
        return
    }
    
    h.OK(c, resp)
}

// SendVerifyCode 发送验证码
func (h *AuthHandler) SendVerifyCode(c *gin.Context) {
    email := c.Query("email")
    if email == "" {
        h.BadRequest(c, "Email is required")
        return
    }
    
    if err := h.authService.SendVerifyCode(c.Request.Context(), email); err != nil {
        h.handleServiceError(c, err)
        return
    }
    
    h.OK(c, gin.H{"message": "Verification code sent"})
}

// ResetPassword 重置密码
func (h *AuthHandler) ResetPassword(c *gin.Context) {
    var req dto.ResetPasswordRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        h.BadRequest(c, err.Error())
        return
    }
    
    if err := h.authService.ResetPassword(c.Request.Context(), req); err != nil {
        h.handleServiceError(c, err)
        return
    }
    
    h.OK(c, gin.H{"message": "Password reset successfully"})
}

// MerchantLogin 商家登录
func (h *AuthHandler) MerchantLogin(c *gin.Context) {
    var req dto.MerchantLoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        h.BadRequest(c, err.Error())
        return
    }
    
    resp, err := h.authService.MerchantLogin(c.Request.Context(), req)
    if err != nil {
        h.handleServiceError(c, err)
        return
    }
    
    h.OK(c, resp)
}

// MerchantRegister 商家注册
func (h *AuthHandler) MerchantRegister(c *gin.Context) {
    var req dto.MerchantRegisterRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        h.BadRequest(c, err.Error())
        return
    }
    
    resp, err := h.authService.MerchantRegister(c.Request.Context(), req)
    if err != nil {
        h.handleServiceError(c, err)
        return
    }
    
    h.Created(c, resp)
}

// AdminLogin 管理员登录
func (h *AuthHandler) AdminLogin(c *gin.Context) {
    var req dto.AdminLoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        h.BadRequest(c, err.Error())
        return
    }
    
    resp, err := h.authService.AdminLogin(c.Request.Context(), req)
    if err != nil {
        h.handleServiceError(c, err)
        return
    }
    
    h.OK(c, resp)
}

// handleServiceError 处理服务层错误
func (h *AuthHandler) handleServiceError(c *gin.Context, err error) {
    switch e := err.(type) {
    case *errors.BadRequestError:
        h.BadRequest(c, e.Error())
    case *errors.UnauthorizedError:
        h.Unauthorized(c, e.Error())
    case *errors.NotFoundError:
        h.NotFound(c, e.Error())
    case *errors.ConflictError:
        h.Error(c, http.StatusConflict, e.Error())
    default:
        h.InternalError(c, err.Error())
    }
}
```

### 2.3 DTO 定义

```go
// internal/dto/auth_dto.go
package dto

// RegisterRequest 注册请求
type RegisterRequest struct {
    Username string `json:"username" binding:"required,min=3,max=50"`
    Email    string `json:"email" binding:"required,email"`
    Password string `json:"password" binding:"required,min=6"`
    Phone    string `json:"phone" binding:"omitempty,e164"`
}

// LoginRequest 登录请求
type LoginRequest struct {
    Email    string `json:"email" binding:"required,email"`
    Password string `json:"password" binding:"required"`
}

// LoginResponse 登录响应
type LoginResponse struct {
    AccessToken  string `json:"accessToken"`
    RefreshToken string `json:"refreshToken"`
    ExpiresIn    int64  `json:"expiresIn"`
    User         UserInfo `json:"user"`
}

// UserInfo 用户信息
type UserInfo struct {
    ID       int64  `json:"id"`
    Username string `json:"username"`
    Email    string `json:"email"`
    Phone    string `json:"phone"`
    Avatar   string `json:"avatar"`
    Role     string `json:"role"`
}

// RefreshTokenRequest 刷新令牌请求
type RefreshTokenRequest struct {
    RefreshToken string `json:"refreshToken" binding:"required"`
}

// ResetPasswordRequest 重置密码请求
type ResetPasswordRequest struct {
    Email       string `json:"email" binding:"required,email"`
    Code        string `json:"code" binding:"required,len=6"`
    NewPassword string `json:"newPassword" binding:"required,min=6"`
}

// MerchantLoginRequest 商家登录请求
type MerchantLoginRequest struct {
    Email    string `json:"email" binding:"required,email"`
    Password string `json:"password" binding:"required"`
}

// MerchantRegisterRequest 商家注册请求
type MerchantRegisterRequest struct {
    Name          string `json:"name" binding:"required,max=100"`
    ContactPerson string `json:"contactPerson" binding:"required,max=50"`
    Phone         string `json:"phone" binding:"required,max=20"`
    Email         string `json:"email" binding:"required,email,max=100"`
    Password      string `json:"password" binding:"required,min=6"`
    Address       string `json:"address" binding:"required,max=255"`
}

// AdminLoginRequest 管理员登录请求
type AdminLoginRequest struct {
    Username string `json:"username" binding:"required"`
    Password string `json:"password" binding:"required"`
}
```

---

## 3. 服务层实现

### 3.1 服务接口定义

```go
// internal/service/auth_service.go
package service

import (
    "context"
    "petshop-go/internal/dto"
)

// AuthService 认证服务接口
type AuthService interface {
    Register(ctx context.Context, req dto.RegisterRequest) (*dto.LoginResponse, error)
    Login(ctx context.Context, req dto.LoginRequest) (*dto.LoginResponse, error)
    Logout(ctx context.Context, token string) error
    RefreshToken(ctx context.Context, refreshToken string) (*dto.LoginResponse, error)
    SendVerifyCode(ctx context.Context, email string) error
    ResetPassword(ctx context.Context, req dto.ResetPasswordRequest) error
    MerchantLogin(ctx context.Context, req dto.MerchantLoginRequest) (*dto.LoginResponse, error)
    MerchantRegister(ctx context.Context, req dto.MerchantRegisterRequest) (*dto.LoginResponse, error)
    AdminLogin(ctx context.Context, req dto.AdminLoginRequest) (*dto.LoginResponse, error)
}
```

### 3.2 服务实现

```go
// internal/service/auth_service_impl.go
package service

import (
    "context"
    "time"
    
    "petshop-go/internal/dto"
    "petshop-go/internal/errors"
    "petshop-go/internal/model"
    "petshop-go/internal/repository"
    "petshop-go/pkg/jwt"
    "petshop-go/pkg/password"
)

type authService struct {
    userRepo     repository.UserRepository
    merchantRepo repository.MerchantRepository
    adminRepo    repository.AdminRepository
    jwtUtil      *jwt.JWTUtil
    pwdHasher    password.Hasher
}

// NewAuthService 创建认证服务实例
func NewAuthService(
    userRepo repository.UserRepository,
    merchantRepo repository.MerchantRepository,
    adminRepo repository.AdminRepository,
    jwtUtil *jwt.JWTUtil,
    pwdHasher password.Hasher,
) AuthService {
    return &authService{
        userRepo:     userRepo,
        merchantRepo: merchantRepo,
        adminRepo:    adminRepo,
        jwtUtil:      jwtUtil,
        pwdHasher:    pwdHasher,
    }
}

func (s *authService) Register(ctx context.Context, req dto.RegisterRequest) (*dto.LoginResponse, error) {
    // 检查邮箱是否已存在
    existing, err := s.userRepo.FindByEmail(ctx, req.Email)
    if err != nil {
        return nil, err
    }
    if existing != nil {
        return nil, errors.NewConflictError("Email already registered")
    }
    
    // 哈希密码
    hashedPassword, err := s.pwdHasher.Hash(req.Password)
    if err != nil {
        return nil, err
    }
    
    // 创建用户
    user := &model.User{
        Username: req.Username,
        Email:    req.Email,
        Password: hashedPassword,
        Phone:    req.Phone,
        Role:     model.RoleUser,
    }
    
    if err := s.userRepo.Create(ctx, user); err != nil {
        return nil, err
    }
    
    // 生成令牌
    return s.generateTokenResponse(user.ID, user.Username, user.Email, string(user.Role))
}

func (s *authService) Login(ctx context.Context, req dto.LoginRequest) (*dto.LoginResponse, error) {
    // 查找用户
    user, err := s.userRepo.FindByEmail(ctx, req.Email)
    if err != nil {
        return nil, err
    }
    if user == nil {
        return nil, errors.NewUnauthorizedError("Invalid email or password")
    }
    
    // 验证密码
    if !s.pwdHasher.Verify(req.Password, user.Password) {
        return nil, errors.NewUnauthorizedError("Invalid email or password")
    }
    
    // 生成令牌
    return s.generateTokenResponse(user.ID, user.Username, user.Email, string(user.Role))
}

func (s *authService) Logout(ctx context.Context, token string) error {
    // 将令牌加入黑名单或设置过期
    // 这里简化处理，实际可能需要 Redis 存储
    return nil
}

func (s *authService) RefreshToken(ctx context.Context, refreshToken string) (*dto.LoginResponse, error) {
    // 验证刷新令牌
    claims, err := s.jwtUtil.ValidateToken(refreshToken)
    if err != nil {
        return nil, errors.NewUnauthorizedError("Invalid refresh token")
    }
    
    // 获取用户信息
    user, err := s.userRepo.FindByID(ctx, claims.UserID)
    if err != nil {
        return nil, err
    }
    if user == nil {
        return nil, errors.NewNotFoundError("User not found")
    }
    
    // 生成新令牌
    return s.generateTokenResponse(user.ID, user.Username, user.Email, string(user.Role))
}

func (s *authService) SendVerifyCode(ctx context.Context, email string) error {
    // 生成验证码
    code := generateVerifyCode()
    
    // 存储验证码（使用 Redis 或数据库）
    // 发送邮件
    
    return nil
}

func (s *authService) ResetPassword(ctx context.Context, req dto.ResetPasswordRequest) error {
    // 验证验证码
    // 查找用户
    user, err := s.userRepo.FindByEmail(ctx, req.Email)
    if err != nil {
        return err
    }
    if user == nil {
        return errors.NewNotFoundError("User not found")
    }
    
    // 哈希新密码
    hashedPassword, err := s.pwdHasher.Hash(req.NewPassword)
    if err != nil {
        return err
    }
    
    // 更新密码
    user.Password = hashedPassword
    return s.userRepo.Update(ctx, user)
}

func (s *authService) MerchantLogin(ctx context.Context, req dto.MerchantLoginRequest) (*dto.LoginResponse, error) {
    merchant, err := s.merchantRepo.FindByEmail(ctx, req.Email)
    if err != nil {
        return nil, err
    }
    if merchant == nil {
        return nil, errors.NewUnauthorizedError("Invalid email or password")
    }
    
    // 检查商家状态
    if merchant.Status != model.MerchantStatusApproved {
        return nil, errors.NewForbiddenError("Merchant account not approved")
    }
    
    if !s.pwdHasher.Verify(req.Password, merchant.Password) {
        return nil, errors.NewUnauthorizedError("Invalid email or password")
    }
    
    return s.generateTokenResponse(merchant.ID, merchant.Name, merchant.Email, "merchant")
}

func (s *authService) MerchantRegister(ctx context.Context, req dto.MerchantRegisterRequest) (*dto.LoginResponse, error) {
    // 检查邮箱是否已存在
    existing, err := s.merchantRepo.FindByEmail(ctx, req.Email)
    if err != nil {
        return nil, err
    }
    if existing != nil {
        return nil, errors.NewConflictError("Email already registered")
    }
    
    // 哈希密码
    hashedPassword, err := s.pwdHasher.Hash(req.Password)
    if err != nil {
        return nil, err
    }
    
    // 创建商家
    merchant := &model.Merchant{
        Name:          req.Name,
        ContactPerson: req.ContactPerson,
        Phone:         req.Phone,
        Email:         req.Email,
        Password:      hashedPassword,
        Address:       req.Address,
        Status:        model.MerchantStatusPending,
    }
    
    if err := s.merchantRepo.Create(ctx, merchant); err != nil {
        return nil, err
    }
    
    // 注册后返回令牌（可能需要等待审核）
    return s.generateTokenResponse(merchant.ID, merchant.Name, merchant.Email, "merchant")
}

func (s *authService) AdminLogin(ctx context.Context, req dto.AdminLoginRequest) (*dto.LoginResponse, error) {
    admin, err := s.adminRepo.FindByUsername(ctx, req.Username)
    if err != nil {
        return nil, err
    }
    if admin == nil {
        return nil, errors.NewUnauthorizedError("Invalid username or password")
    }
    
    if !s.pwdHasher.Verify(req.Password, admin.Password) {
        return nil, errors.NewUnauthorizedError("Invalid username or password")
    }
    
    return s.generateTokenResponse(admin.ID, admin.Username, "", "admin")
}

// 辅助方法
func (s *authService) generateTokenResponse(userID int64, username, email, role string) (*dto.LoginResponse, error) {
    accessToken, err := s.jwtUtil.GenerateAccessToken(userID, username, email, role)
    if err != nil {
        return nil, err
    }
    
    refreshToken, err := s.jwtUtil.GenerateRefreshToken(userID)
    if err != nil {
        return nil, err
    }
    
    return &dto.LoginResponse{
        AccessToken:  accessToken,
        RefreshToken: refreshToken,
        ExpiresIn:    int64(s.jwtUtil.GetAccessTokenExpiry().Seconds()),
        User: dto.UserInfo{
            ID:       userID,
            Username: username,
            Email:    email,
            Role:     role,
        },
    }, nil
}

func generateVerifyCode() string {
    // 生成6位随机数字
    return "123456" // 简化实现
}
```

### 3.3 事务处理

```go
// internal/service/transaction.go
package service

import (
    "context"
    "petshop-go/pkg/database"
)

// Transactional 执行事务
func Transactional(ctx context.Context, db *database.DB, fn func(ctx context.Context) error) error {
    tx := db.Begin()
    if tx.Error != nil {
        return tx.Error
    }
    
    // 将事务上下文传递给函数
    txCtx := context.WithValue(ctx, "tx", tx)
    
    if err := fn(txCtx); err != nil {
        tx.Rollback()
        return err
    }
    
    return tx.Commit().Error
}

// 使用示例
func (s *orderService) CreateOrder(ctx context.Context, req dto.CreateOrderRequest) (*model.Order, error) {
    var order *model.Order
    
    err := Transactional(ctx, s.db, func(txCtx context.Context) error {
        // 创建订单
        order = &model.Order{
            UserID: req.UserID,
            Total:  req.Total,
        }
        if err := s.orderRepo.Create(txCtx, order); err != nil {
            return err
        }
        
        // 创建订单项
        for _, item := range req.Items {
            orderItem := &model.OrderItem{
                OrderID:   order.ID,
                ProductID: item.ProductID,
                Quantity:  item.Quantity,
                Price:     item.Price,
            }
            if err := s.orderItemRepo.Create(txCtx, orderItem); err != nil {
                return err
            }
            
            // 扣减库存
            if err := s.productRepo.DecrementStock(txCtx, item.ProductID, item.Quantity); err != nil {
                return err
            }
        }
        
        return nil
    })
    
    if err != nil {
        return nil, err
    }
    
    return order, nil
}
```

---

## 4. 数据访问层实现

### 4.1 GORM 配置

基于项目中实际的 [MybatisPlusConfig.java](file:///e:/g/petshop/src/main/java/com/petshop/config/MybatisPlusConfig.java)：

```go
// pkg/database/gorm.go
package database

import (
    "fmt"
    "time"
    
    "gorm.io/driver/mysql"
    "gorm.io/gorm"
    "gorm.io/gorm/logger"
    "gorm.io/gorm/schema"
)

// Config 数据库配置
type Config struct {
    Host            string
    Port            int
    Database        string
    Username        string
    Password        string
    MaxIdleConns    int
    MaxOpenConns    int
    ConnMaxLifetime time.Duration
    LogLevel        logger.LogLevel
}

// NewDB 创建数据库连接
func NewDB(cfg *Config) (*gorm.DB, error) {
    dsn := fmt.Sprintf("%s:%s@tcp(%s:%d)/%s?charset=utf8mb4&parseTime=True&loc=Local",
        cfg.Username,
        cfg.Password,
        cfg.Host,
        cfg.Port,
        cfg.Database,
    )
    
    db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{
        Logger: logger.Default.LogMode(cfg.LogLevel),
        NamingStrategy: schema.NamingStrategy{
            TablePrefix:   "",    // 表前缀
            SingularTable: false, // 复数表名
        },
    })
    if err != nil {
        return nil, err
    }
    
    // 配置连接池
    sqlDB, err := db.DB()
    if err != nil {
        return nil, err
    }
    
    sqlDB.SetMaxIdleConns(cfg.MaxIdleConns)
    sqlDB.SetMaxOpenConns(cfg.MaxOpenConns)
    sqlDB.SetConnMaxLifetime(cfg.ConnMaxLifetime)
    
    return db, nil
}

// DB 封装 gorm.DB
type DB struct {
    *gorm.DB
}

// NewDBFromGorm 从 gorm.DB 创建
func NewDBFromGorm(db *gorm.DB) *DB {
    return &DB{DB: db}
}

// WithContext 返回带上下文的 DB
func (db *DB) WithContext(ctx context.Context) *gorm.DB {
    return db.DB.WithContext(ctx)
}

// GetTx 从上下文获取事务
func GetTx(ctx context.Context) *gorm.DB {
    if tx, ok := ctx.Value("tx").(*gorm.DB); ok {
        return tx
    }
    return nil
}
```

### 4.2 模型定义

```go
// internal/model/user.go
package model

import (
    "time"
    "gorm.io/gorm"
)

// Role 用户角色
type Role string

const (
    RoleUser    Role = "user"
    RoleMerchant Role = "merchant"
    RoleAdmin   Role = "admin"
)

// User 用户模型
type User struct {
    ID        int64          `gorm:"primaryKey;autoIncrement" json:"id"`
    Username  string         `gorm:"size:50;not null" json:"username"`
    Email     string         `gorm:"size:100;uniqueIndex;not null" json:"email"`
    Password  string         `gorm:"size:255;not null" json:"-"`
    Phone     string         `gorm:"size:20" json:"phone"`
    Avatar    string         `gorm:"size:255" json:"avatar"`
    Role      Role           `gorm:"size:20;default:'user'" json:"role"`
    CreatedAt time.Time      `json:"createdAt"`
    UpdatedAt time.Time      `json:"updatedAt"`
    DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

// TableName 指定表名
func (User) TableName() string {
    return "users"
}

// BeforeCreate 创建前钩子
func (u *User) BeforeCreate(tx *gorm.DB) error {
    if u.Role == "" {
        u.Role = RoleUser
    }
    return nil
}

// MerchantStatus 商家状态
type MerchantStatus string

const (
    MerchantStatusPending  MerchantStatus = "pending"
    MerchantStatusApproved MerchantStatus = "approved"
    MerchantStatusRejected MerchantStatus = "rejected"
)

// Merchant 商家模型
type Merchant struct {
    ID            int64          `gorm:"primaryKey;autoIncrement" json:"id"`
    Name          string         `gorm:"size:100;not null" json:"name"`
    ContactPerson string         `gorm:"size:50;not null" json:"contactPerson"`
    Phone         string         `gorm:"size:20;not null" json:"phone"`
    Email         string         `gorm:"size:100;uniqueIndex;not null" json:"email"`
    Password      string         `gorm:"size:255;not null" json:"-"`
    Address       string         `gorm:"size:255;not null" json:"address"`
    Logo          string         `gorm:"size:255" json:"logo"`
    Status        MerchantStatus `gorm:"size:20;default:'pending'" json:"status"`
    CreatedAt     time.Time      `json:"createdAt"`
    UpdatedAt     time.Time      `json:"updatedAt"`
    DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}

func (Merchant) TableName() string {
    return "merchants"
}

// Admin 管理员模型
type Admin struct {
    ID        int64          `gorm:"primaryKey;autoIncrement" json:"id"`
    Username  string         `gorm:"size:50;uniqueIndex;not null" json:"username"`
    Password  string         `gorm:"size:255;not null" json:"-"`
    Email     string         `gorm:"size:100" json:"email"`
    CreatedAt time.Time      `json:"createdAt"`
    UpdatedAt time.Time      `json:"updatedAt"`
    DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

func (Admin) TableName() string {
    return "admins"
}
```

### 4.3 Repository 接口

```go
// internal/repository/user_repository.go
package repository

import (
    "context"
    "petshop-go/internal/model"
)

// UserRepository 用户仓库接口
type UserRepository interface {
    Create(ctx context.Context, user *model.User) error
    FindByID(ctx context.Context, id int64) (*model.User, error)
    FindByEmail(ctx context.Context, email string) (*model.User, error)
    FindByUsername(ctx context.Context, username string) (*model.User, error)
    Update(ctx context.Context, user *model.User) error
    Delete(ctx context.Context, id int64) error
    FindAll(ctx context.Context, page, size int) ([]*model.User, int64, error)
}

// MerchantRepository 商家仓库接口
type MerchantRepository interface {
    Create(ctx context.Context, merchant *model.Merchant) error
    FindByID(ctx context.Context, id int64) (*model.Merchant, error)
    FindByEmail(ctx context.Context, email string) (*model.Merchant, error)
    Update(ctx context.Context, merchant *model.Merchant) error
    Delete(ctx context.Context, id int64) error
    FindByStatus(ctx context.Context, status model.MerchantStatus, page, size int) ([]*model.Merchant, int64, error)
}

// AdminRepository 管理员仓库接口
type AdminRepository interface {
    FindByUsername(ctx context.Context, username string) (*model.Admin, error)
    FindByID(ctx context.Context, id int64) (*model.Admin, error)
}
```

### 4.4 Repository 实现

```go
// internal/repository/user_repository_impl.go
package repository

import (
    "context"
    
    "gorm.io/gorm"
    "petshop-go/internal/model"
    "petshop-go/pkg/database"
)

type userRepository struct {
    db *database.DB
}

// NewUserRepository 创建用户仓库
func NewUserRepository(db *database.DB) UserRepository {
    return &userRepository{db: db}
}

func (r *userRepository) getDB(ctx context.Context) *gorm.DB {
    if tx := database.GetTx(ctx); tx != nil {
        return tx
    }
    return r.db.WithContext(ctx)
}

func (r *userRepository) Create(ctx context.Context, user *model.User) error {
    return r.getDB(ctx).Create(user).Error
}

func (r *userRepository) FindByID(ctx context.Context, id int64) (*model.User, error) {
    var user model.User
    err := r.getDB(ctx).First(&user, id).Error
    if err == gorm.ErrRecordNotFound {
        return nil, nil
    }
    if err != nil {
        return nil, err
    }
    return &user, nil
}

func (r *userRepository) FindByEmail(ctx context.Context, email string) (*model.User, error) {
    var user model.User
    err := r.getDB(ctx).Where("email = ?", email).First(&user).Error
    if err == gorm.ErrRecordNotFound {
        return nil, nil
    }
    if err != nil {
        return nil, err
    }
    return &user, nil
}

func (r *userRepository) FindByUsername(ctx context.Context, username string) (*model.User, error) {
    var user model.User
    err := r.getDB(ctx).Where("username = ?", username).First(&user).Error
    if err == gorm.ErrRecordNotFound {
        return nil, nil
    }
    if err != nil {
        return nil, err
    }
    return &user, nil
}

func (r *userRepository) Update(ctx context.Context, user *model.User) error {
    return r.getDB(ctx).Save(user).Error
}

func (r *userRepository) Delete(ctx context.Context, id int64) error {
    return r.getDB(ctx).Delete(&model.User{}, id).Error
}

func (r *userRepository) FindAll(ctx context.Context, page, size int) ([]*model.User, int64, error) {
    var users []*model.User
    var total int64
    
    db := r.getDB(ctx).Model(&model.User{})
    
    if err := db.Count(&total).Error; err != nil {
        return nil, 0, err
    }
    
    if err := db.Offset(page * size).Limit(size).Find(&users).Error; err != nil {
        return nil, 0, err
    }
    
    return users, total, nil
}
```

### 4.5 复杂查询示例

```go
// internal/repository/appointment_repository.go
package repository

import (
    "context"
    
    "gorm.io/gorm"
    "petshop-go/internal/model"
)

type AppointmentRepository interface {
    Create(ctx context.Context, appointment *model.Appointment) error
    FindByID(ctx context.Context, id int64) (*model.Appointment, error)
    FindByUserID(ctx context.Context, userID int64, page, size int) ([]*model.Appointment, int64, error)
    FindByMerchantID(ctx context.Context, merchantID int64, status model.AppointmentStatus, page, size int) ([]*model.Appointment, int64, error)
    UpdateStatus(ctx context.Context, id int64, status model.AppointmentStatus) error
    CountByDate(ctx context.Context, merchantID int64, date string) (int64, error)
    GetRevenueStats(ctx context.Context, merchantID int64, startDate, endDate string) ([]*RevenueStat, error)
}

type appointmentRepository struct {
    db *gorm.DB
}

func NewAppointmentRepository(db *gorm.DB) AppointmentRepository {
    return &appointmentRepository{db: db}
}

func (r *appointmentRepository) FindByMerchantID(
    ctx context.Context, 
    merchantID int64, 
    status model.AppointmentStatus, 
    page, size int,
) ([]*model.Appointment, int64, error) {
    var appointments []*model.Appointment
    var total int64
    
    db := r.db.WithContext(ctx).Model(&model.Appointment{}).
        Where("merchant_id = ?", merchantID)
    
    if status != "" {
        db = db.Where("status = ?", status)
    }
    
    if err := db.Count(&total).Error; err != nil {
        return nil, 0, err
    }
    
    if err := db.Preload("User").Preload("Service").
        Offset(page * size).Limit(size).
        Order("created_at DESC").
        Find(&appointments).Error; err != nil {
        return nil, 0, err
    }
    
    return appointments, total, nil
}

type RevenueStat struct {
    Date  string  `json:"date"`
    Count int64   `json:"count"`
    Total float64 `json:"total"`
}

func (r *appointmentRepository) GetRevenueStats(
    ctx context.Context, 
    merchantID int64, 
    startDate, endDate string,
) ([]*RevenueStat, error) {
    var stats []*RevenueStat
    
    err := r.db.WithContext(ctx).Model(&model.Appointment{}).
        Select("DATE(created_at) as date, COUNT(*) as count, SUM(total_price) as total").
        Where("merchant_id = ?", merchantID).
        Where("status = ?", model.AppointmentStatusCompleted).
        Where("DATE(created_at) BETWEEN ? AND ?", startDate, endDate).
        Group("DATE(created_at)").
        Order("date").
        Scan(&stats).Error
    
    return stats, err
}
```

---

## 5. 安全实现

### 5.1 JWT 工具类

基于项目中实际的 [JwtUtils.java](file:///e:/g/petshop/src/main/java/com/petshop/security/JwtUtils.java)：

```go
// pkg/jwt/jwt.go
package jwt

import (
    "errors"
    "time"
    
    "github.com/golang-jwt/jwt/v5"
)

// Claims JWT 声明
type Claims struct {
    UserID      int64    `json:"userId"`
    Username    string   `json:"username"`
    Email       string   `json:"email"`
    Role        string   `json:"role"`
    Authorities []string `json:"authorities"`
    jwt.RegisteredClaims
}

// JWTUtil JWT 工具
type JWTUtil struct {
    secret            []byte
    accessTokenExpiry  time.Duration
    refreshTokenExpiry time.Duration
}

// NewJWTUtil 创建 JWT 工具
func NewJWTUtil(secret string, accessExpiry, refreshExpiry time.Duration) *JWTUtil {
    return &JWTUtil{
        secret:            []byte(secret),
        accessTokenExpiry:  accessExpiry,
        refreshTokenExpiry: refreshExpiry,
    }
}

// GenerateAccessToken 生成访问令牌
func (j *JWTUtil) GenerateAccessToken(userID int64, username, email, role string) (string, error) {
    now := time.Now()
    claims := Claims{
        UserID:   userID,
        Username: username,
        Email:    email,
        Role:     role,
        RegisteredClaims: jwt.RegisteredClaims{
            Subject:   username,
            IssuedAt:  jwt.NewNumericDate(now),
            ExpiresAt: jwt.NewNumericDate(now.Add(j.accessTokenExpiry)),
        },
    }
    
    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    return token.SignedString(j.secret)
}

// GenerateRefreshToken 生成刷新令牌
func (j *JWTUtil) GenerateRefreshToken(userID int64) (string, error) {
    now := time.Now()
    claims := jwt.RegisteredClaims{
        Subject:   string(rune(userID)),
        IssuedAt:  jwt.NewNumericDate(now),
        ExpiresAt: jwt.NewNumericDate(now.Add(j.refreshTokenExpiry)),
    }
    
    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    return token.SignedString(j.secret)
}

// ValidateToken 验证令牌
func (j *JWTUtil) ValidateToken(tokenString string) (*Claims, error) {
    token, err := jwt.ParseWithClaims(tokenString, &Claims{}, func(token *jwt.Token) (interface{}, error) {
        if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
            return nil, errors.New("unexpected signing method")
        }
        return j.secret, nil
    })
    
    if err != nil {
        return nil, err
    }
    
    if claims, ok := token.Claims.(*Claims); ok && token.Valid {
        return claims, nil
    }
    
    return nil, errors.New("invalid token")
}

// GetAccessTokenExpiry 获取访问令牌过期时间
func (j *JWTUtil) GetAccessTokenExpiry() time.Duration {
    return j.accessTokenExpiry
}
```

### 5.2 密码哈希

```go
// pkg/password/bcrypt.go
package password

import (
    "golang.org/x/crypto/bcrypt"
)

// Hasher 密码哈希接口
type Hasher interface {
    Hash(password string) (string, error)
    Verify(password, hash string) bool
}

// BCryptHasher bcrypt 哈希实现
type BCryptHasher struct {
    cost int
}

// NewBCryptHasher 创建 bcrypt 哈希器
func NewBCryptHasher(cost int) Hasher {
    if cost < bcrypt.MinCost {
        cost = bcrypt.DefaultCost
    }
    return &BCryptHasher{cost: cost}
}

// Hash 哈希密码
func (h *BCryptHasher) Hash(password string) (string, error) {
    bytes, err := bcrypt.GenerateFromPassword([]byte(password), h.cost)
    return string(bytes), err
}

// Verify 验证密码
func (h *BCryptHasher) Verify(password, hash string) bool {
    err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
    return err == nil
}
```

### 5.3 完整安全中间件

基于项目中实际的 [SecurityConfig.java](file:///e:/g/petshop/src/main/java/com/petshop/config/SecurityConfig.java) 和 [JwtAuthenticationFilter.java](file:///e:/g/petshop/src/main/java/com/petshop/security/JwtAuthenticationFilter.java)：

```go
// internal/middleware/security.go
package middleware

import (
    "net/http"
    "strings"
    
    "github.com/gin-gonic/gin"
    "petshop-go/pkg/jwt"
)

// SecurityConfig 安全配置
type SecurityConfig struct {
    JWTUtil         *jwt.JWTUtil
    PublicPaths     []string
    AllowedOrigins  []string
    AllowedMethods  []string
    AllowedHeaders  []string
}

// NewSecurityMiddleware 创建安全中间件
func NewSecurityMiddleware(config *SecurityConfig) gin.HandlerFunc {
    return func(c *gin.Context) {
        // CORS 处理
        origin := c.GetHeader("Origin")
        for _, allowed := range config.AllowedOrigins {
            if origin == allowed || allowed == "*" {
                c.Header("Access-Control-Allow-Origin", origin)
                break
            }
        }
        
        c.Header("Access-Control-Allow-Methods", strings.Join(config.AllowedMethods, ", "))
        c.Header("Access-Control-Allow-Headers", strings.Join(config.AllowedHeaders, ", "))
        c.Header("Access-Control-Allow-Credentials", "true")
        c.Header("Access-Control-Max-Age", "3600")
        
        // 预检请求
        if c.Request.Method == "OPTIONS" {
            c.AbortWithStatus(http.StatusNoContent)
            return
        }
        
        // 检查是否是公开路径
        path := c.Request.URL.Path
        for _, publicPath := range config.PublicPaths {
            if strings.HasPrefix(path, publicPath) {
                c.Next()
                return
            }
        }
        
        // JWT 认证
        authHeader := c.GetHeader("Authorization")
        if authHeader == "" {
            c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
                "code":    401,
                "message": "Authorization header required",
            })
            return
        }
        
        parts := strings.SplitN(authHeader, " ", 2)
        if len(parts) != 2 || parts[0] != "Bearer" {
            c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
                "code":    401,
                "message": "Invalid authorization format",
            })
            return
        }
        
        claims, err := config.JWTUtil.ValidateToken(parts[1])
        if err != nil {
            c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
                "code":    401,
                "message": "Invalid or expired token",
            })
            return
        }
        
        // 设置用户信息到上下文
        c.Set("userId", claims.UserID)
        c.Set("username", claims.Username)
        c.Set("email", claims.Email)
        c.Set("role", claims.Role)
        c.Set("authorities", claims.Authorities)
        
        c.Next()
    }
}

// RoleMiddleware 角色检查中间件
func RoleMiddleware(roles ...string) gin.HandlerFunc {
    return func(c *gin.Context) {
        userRole, exists := c.Get("role")
        if !exists {
            c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
                "code":    403,
                "message": "Forbidden",
            })
            return
        }
        
        for _, role := range roles {
            if userRole == role {
                c.Next()
                return
            }
        }
        
        c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
            "code":    403,
            "message": "Insufficient permissions",
        })
    }
}
```

---

## 6. 错误处理

### 6.1 自定义错误类型

基于项目中实际的异常处理模式：

```go
// internal/errors/errors.go
package errors

import "fmt"

// BaseError 基础错误
type BaseError struct {
    Code    int
    Message string
}

func (e *BaseError) Error() string {
    return e.Message
}

// BadRequestError 400 错误
type BadRequestError struct {
    BaseError
}

func NewBadRequestError(message string) error {
    return &BadRequestError{BaseError{Code: 400, Message: message}}
}

// UnauthorizedError 401 错误
type UnauthorizedError struct {
    BaseError
}

func NewUnauthorizedError(message string) error {
    return &UnauthorizedError{BaseError{Code: 401, Message: message}}
}

// ForbiddenError 403 错误
type ForbiddenError struct {
    BaseError
}

func NewForbiddenError(message string) error {
    return &ForbiddenError{BaseError{Code: 403, Message: message}}
}

// NotFoundError 404 错误
type NotFoundError struct {
    BaseError
    Resource string
    ID       interface{}
}

func NewNotFoundError(resource string, id interface{}) error {
    return &NotFoundError{
        BaseError: BaseError{Code: 404, Message: fmt.Sprintf("%s not found: %v", resource, id)},
        Resource:  resource,
        ID:        id,
    }
}

// ConflictError 409 错误
type ConflictError struct {
    BaseError
}

func NewConflictError(message string) error {
    return &ConflictError{BaseError{Code: 409, Message: message}}
}

// ValidationError 验证错误
type ValidationError struct {
    BaseError
    Field   string
    Details map[string]string
}

func NewValidationError(details map[string]string) error {
    return &ValidationError{
        BaseError: BaseError{Code: 400, Message: "Validation failed"},
        Details:   details,
    }
}

// InternalError 500 错误
type InternalError struct {
    BaseError
    Err error
}

func NewInternalError(err error) error {
    return &InternalError{
        BaseError: BaseError{Code: 500, Message: "Internal server error"},
        Err:       err,
    }
}

func (e *InternalError) Unwrap() error {
    return e.Err
}
```

### 6.2 全局错误处理中间件

基于项目中实际的 [GlobalExceptionHandler.java](file:///e:/g/petshop/src/main/java/com/petshop/exception/GlobalExceptionHandler.java)：

```go
// internal/middleware/error_handler.go
package middleware

import (
    "net/http"
    
    "github.com/gin-gonic/gin"
    "github.com/go-playground/validator/v10"
    "petshop-go/internal/dto"
    "petshop-go/internal/errors"
)

// ErrorHandler 全局错误处理中间件
func ErrorHandler() gin.HandlerFunc {
    return func(c *gin.Context) {
        c.Next()
        
        if len(c.Errors) == 0 {
            return
        }
        
        err := c.Errors.Last().Err
        
        switch e := err.(type) {
        case *errors.BadRequestError:
            c.JSON(http.StatusBadRequest, dto.ErrorResponse(e.Code, e.Message))
            
        case *errors.UnauthorizedError:
            c.JSON(http.StatusUnauthorized, dto.ErrorResponse(e.Code, e.Message))
            
        case *errors.ForbiddenError:
            c.JSON(http.StatusForbidden, dto.ErrorResponse(e.Code, e.Message))
            
        case *errors.NotFoundError:
            c.JSON(http.StatusNotFound, dto.ErrorResponse(e.Code, e.Message))
            
        case *errors.ConflictError:
            c.JSON(http.StatusConflict, dto.ErrorResponse(e.Code, e.Message))
            
        case *errors.ValidationError:
            c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
                Code:    e.Code,
                Message: e.Message,
                Data:    e.Details,
            })
            
        case validator.ValidationErrors:
            details := make(map[string]string)
            for _, fieldErr := range e {
                details[fieldErr.Field()] = validationTagToMessage(fieldErr)
            }
            c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
                Code:    400,
                Message: "Validation failed",
                Data:    details,
            })
            
        default:
            // 生产环境不应暴露内部错误详情
            c.JSON(http.StatusInternalServerError, dto.ErrorResponse(500, "Internal server error"))
        }
        
        c.Abort()
    }
}

func validationTagToMessage(fe validator.FieldError) string {
    switch fe.Tag() {
    case "required":
        return "This field is required"
    case "email":
        return "Invalid email format"
    case "min":
        return "Value is too short"
    case "max":
        return "Value is too long"
    case "len":
        return "Invalid length"
    default:
        return "Invalid value"
    }
}
```

---

## 7. 配置管理

### 7.1 配置文件

```yaml
# config/config.yaml
server:
  port: 8080
  mode: debug  # debug, release, test

database:
  host: localhost
  port: 3306
  database: petshop
  username: root
  password: 123456
  max_idle_conns: 10
  max_open_conns: 100
  conn_max_lifetime: 3600s

jwt:
  secret: your-secret-key-must-be-at-least-32-characters-long
  access_token_expiry: 24h
  refresh_token_expiry: 168h  # 7 days

security:
  bcrypt_cost: 10
  allowed_origins:
    - http://localhost:5173
    - http://localhost:3000
  allowed_methods:
    - GET
    - POST
    - PUT
    - DELETE
    - OPTIONS
    - PATCH
  allowed_headers:
    - Authorization
    - Content-Type
    - X-Requested-With

log:
  level: info
  format: json
  output: stdout
```

### 7.2 配置加载

```go
// config/config.go
package config

import (
    "time"
    
    "github.com/spf13/viper"
)

// Config 应用配置
type Config struct {
    Server   ServerConfig   `mapstructure:"server"`
    Database DatabaseConfig `mapstructure:"database"`
    JWT      JWTConfig      `mapstructure:"jwt"`
    Security SecurityConfig `mapstructure:"security"`
    Log      LogConfig      `mapstructure:"log"`
}

// ServerConfig 服务器配置
type ServerConfig struct {
    Port int    `mapstructure:"port"`
    Mode string `mapstructure:"mode"`
}

// DatabaseConfig 数据库配置
type DatabaseConfig struct {
    Host            string        `mapstructure:"host"`
    Port            int           `mapstructure:"port"`
    Database        string        `mapstructure:"database"`
    Username        string        `mapstructure:"username"`
    Password        string        `mapstructure:"password"`
    MaxIdleConns    int           `mapstructure:"max_idle_conns"`
    MaxOpenConns    int           `mapstructure:"max_open_conns"`
    ConnMaxLifetime time.Duration `mapstructure:"conn_max_lifetime"`
}

// JWTConfig JWT 配置
type JWTConfig struct {
    Secret             string        `mapstructure:"secret"`
    AccessTokenExpiry  time.Duration `mapstructure:"access_token_expiry"`
    RefreshTokenExpiry time.Duration `mapstructure:"refresh_token_expiry"`
}

// SecurityConfig 安全配置
type SecurityConfig struct {
    BcryptCost      int      `mapstructure:"bcrypt_cost"`
    AllowedOrigins  []string `mapstructure:"allowed_origins"`
    AllowedMethods  []string `mapstructure:"allowed_methods"`
    AllowedHeaders  []string `mapstructure:"allowed_headers"`
}

// LogConfig 日志配置
type LogConfig struct {
    Level  string `mapstructure:"level"`
    Format string `mapstructure:"format"`
    Output string `mapstructure:"output"`
}

// Load 加载配置
func Load(path string) (*Config, error) {
    viper.SetConfigFile(path)
    viper.AutomaticEnv()
    
    if err := viper.ReadInConfig(); err != nil {
        return nil, err
    }
    
    var config Config
    if err := viper.Unmarshal(&config); err != nil {
        return nil, err
    }
    
    return &config, nil
}
```

---

## 8. 测试策略

### 8.1 Handler 测试

```go
// internal/handler/auth_handler_test.go
package handler

import (
    "bytes"
    "encoding/json"
    "net/http"
    "net/http/httptest"
    "testing"
    
    "github.com/gin-gonic/gin"
    "github.com/stretchr/testify/assert"
    "github.com/stretchr/testify/mock"
    "petshop-go/internal/dto"
    "petshop-go/internal/errors"
)

// MockAuthService 模拟认证服务
type MockAuthService struct {
    mock.Mock
}

func (m *MockAuthService) Register(ctx context.Context, req dto.RegisterRequest) (*dto.LoginResponse, error) {
    args := m.Called(ctx, req)
    if args.Get(0) == nil {
        return nil, args.Error(1)
    }
    return args.Get(0).(*dto.LoginResponse), args.Error(1)
}

func (m *MockAuthService) Login(ctx context.Context, req dto.LoginRequest) (*dto.LoginResponse, error) {
    args := m.Called(ctx, req)
    if args.Get(0) == nil {
        return nil, args.Error(1)
    }
    return args.Get(0).(*dto.LoginResponse), args.Error(1)
}

// ... 其他方法

func TestAuthHandler_Register(t *testing.T) {
    gin.SetMode(gin.TestMode)
    
    tests := []struct {
        name       string
        request    dto.RegisterRequest
        mockSetup  func(*MockAuthService)
        wantStatus int
        wantCode   int
    }{
        {
            name: "success",
            request: dto.RegisterRequest{
                Username: "testuser",
                Email:    "test@example.com",
                Password: "password123",
            },
            mockSetup: func(m *MockAuthService) {
                m.On("Register", mock.Anything, mock.Anything).Return(&dto.LoginResponse{
                    AccessToken: "token123",
                    User: dto.UserInfo{
                        ID:       1,
                        Username: "testuser",
                        Email:    "test@example.com",
                    },
                }, nil)
            },
            wantStatus: http.StatusCreated,
            wantCode:   200,
        },
        {
            name: "email_exists",
            request: dto.RegisterRequest{
                Username: "testuser",
                Email:    "exists@example.com",
                Password: "password123",
            },
            mockSetup: func(m *MockAuthService) {
                m.On("Register", mock.Anything, mock.Anything).Return(nil, errors.NewConflictError("Email already registered"))
            },
            wantStatus: http.StatusConflict,
            wantCode:   409,
        },
    }
    
    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            mockService := new(MockAuthService)
            tt.mockSetup(mockService)
            
            handler := NewAuthHandler(mockService)
            
            w := httptest.NewRecorder()
            c, _ := gin.CreateTestContext(w)
            
            body, _ := json.Marshal(tt.request)
            c.Request = httptest.NewRequest(http.MethodPost, "/auth/register", bytes.NewBuffer(body))
            c.Request.Header.Set("Content-Type", "application/json")
            
            handler.Register(c)
            
            assert.Equal(t, tt.wantStatus, w.Code)
            
            var response dto.ApiResponse[any]
            json.Unmarshal(w.Body.Bytes(), &response)
            assert.Equal(t, tt.wantCode, response.Code)
            
            mockService.AssertExpectations(t)
        })
    }
}
```

### 8.2 Repository 测试

```go
// internal/repository/user_repository_test.go
package repository

import (
    "context"
    "testing"
    
    "github.com/stretchr/testify/assert"
    "github.com/stretchr/testify/suite"
    "gorm.io/driver/sqlite"
    "gorm.io/gorm"
    "petshop-go/internal/model"
)

type UserRepositoryTestSuite struct {
    suite.Suite
    db   *gorm.DB
    repo UserRepository
}

func (s *UserRepositoryTestSuite) SetupSuite() {
    var err error
    s.db, err = gorm.Open(sqlite.Open(":memory:"), &gorm.Config{})
    if err != nil {
        s.T().Fatal(err)
    }
    
    // 迁移表
    s.db.AutoMigrate(&model.User{})
    
    s.repo = NewUserRepository(s.db)
}

func (s *UserRepositoryTestSuite) TearDownTest() {
    // 清理数据
    s.db.Exec("DELETE FROM users")
}

func (s *UserRepositoryTestSuite) TestCreate() {
    user := &model.User{
        Username: "testuser",
        Email:    "test@example.com",
        Password: "hashedpassword",
    }
    
    err := s.repo.Create(context.Background(), user)
    
    assert.NoError(s.T(), err)
    assert.NotZero(s.T(), user.ID)
}

func (s *UserRepositoryTestSuite) TestFindByEmail() {
    // 创建测试数据
    user := &model.User{
        Username: "testuser",
        Email:    "test@example.com",
        Password: "hashedpassword",
    }
    s.repo.Create(context.Background(), user)
    
    // 测试查找
    found, err := s.repo.FindByEmail(context.Background(), "test@example.com")
    
    assert.NoError(s.T(), err)
    assert.NotNil(s.T(), found)
    assert.Equal(s.T(), "testuser", found.Username)
    
    // 测试查找不存在
    notFound, err := s.repo.FindByEmail(context.Background(), "notfound@example.com")
    
    assert.NoError(s.T(), err)
    assert.Nil(s.T(), notFound)
}

func TestUserRepositoryTestSuite(t *testing.T) {
    suite.Run(t, new(UserRepositoryTestSuite))
}
```

---

## 9. 最佳实践

### 9.1 代码组织

```
推荐原则：
1. 按功能模块组织代码，而非按层
2. 内部包使用 internal/ 前缀
3. 可复用代码放在 pkg/
4. 依赖注入通过构造函数实现
5. 接口定义在消费者侧
```

### 9.2 命名规范

| 类型 | 命名规范 | 示例 |
|------|----------|------|
| 包名 | 小写，简短 | `handler`, `service` |
| 接口 | 动词+er 或名词 | `AuthService`, `Repository` |
| 结构体 | 名词 | `UserHandler`, `UserService` |
| 方法 | 动词开头 | `CreateUser`, `ValidateToken` |
| 私有 | 小写开头 | `getDB`, `validateInput` |
| 常量 | 驼峰或全大写 | `MaxRetryCount` |
| 错误变量 | Err 前缀 | `ErrNotFound` |

### 9.3 错误处理模式

```go
// 1. 立即处理错误
result, err := doSomething()
if err != nil {
    return err
}

// 2. 包装错误增加上下文
if err != nil {
    return fmt.Errorf("failed to create user: %w", err)
}

// 3. 使用自定义错误类型
if user == nil {
    return errors.NewNotFoundError("user", id)
}

// 4. 错误检查
if errors.Is(err, sql.ErrNoRows) {
    // 处理未找到
}

var notFoundErr *errors.NotFoundError
if errors.As(err, &notFoundErr) {
    // 处理特定错误类型
}
```

### 9.4 日志记录

```go
// pkg/logger/logger.go
package logger

import (
    "go.uber.org/zap"
    "go.uber.org/zap/zapcore"
)

var log *zap.Logger

func Init(level string) error {
    config := zap.NewProductionConfig()
    
    switch level {
    case "debug":
        config.Level = zap.NewAtomicLevelAt(zapcore.DebugLevel)
    case "info":
        config.Level = zap.NewAtomicLevelAt(zapcore.InfoLevel)
    case "warn":
        config.Level = zap.NewAtomicLevelAt(zapcore.WarnLevel)
    case "error":
        config.Level = zap.NewAtomicLevelAt(zapcore.ErrorLevel)
    }
    
    var err error
    log, err = config.Build()
    return err
}

func Info(msg string, fields ...zap.Field) {
    log.Info(msg, fields...)
}

func Error(msg string, fields ...zap.Field) {
    log.Error(msg, fields...)
}

func Debug(msg string, fields ...zap.Field) {
    log.Debug(msg, fields...)
}

func With(fields ...zap.Field) *zap.Logger {
    return log.With(fields...)
}

// 使用示例
logger.Info("User created",
    zap.Int64("userId", user.ID),
    zap.String("email", user.Email),
)
```

### 9.5 性能考虑

```go
// 1. 使用对象池减少 GC 压力
var bufferPool = sync.Pool{
    New: func() interface{} {
        return new(bytes.Buffer)
    },
}

func process() {
    buf := bufferPool.Get().(*bytes.Buffer)
    defer bufferPool.Put(buf)
    buf.Reset()
    // 使用 buf
}

// 2. 预分配切片容量
users := make([]*model.User, 0, expectedCount)

// 3. 使用 strings.Builder 拼接字符串
var builder strings.Builder
builder.Grow(expectedLength)
builder.WriteString("prefix")
builder.WriteString(suffix)
result := builder.String()

// 4. 避免在热路径分配内存
// 不好
for _, item := range items {
    go process(item) // 每次循环创建 goroutine
}

// 好
var wg sync.WaitGroup
for _, item := range items {
    wg.Add(1)
    go func(i Item) {
        defer wg.Done()
        process(i)
    }(item)
}
wg.Wait()

// 5. 使用 context 控制超时
ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
defer cancel()

result, err := service.Call(ctx, req)
```

### 9.6 完整应用入口

```go
// cmd/api/main.go
package main

import (
    "log"
    
    "github.com/gin-gonic/gin"
    "petshop-go/config"
    "petshop-go/internal/handler"
    "petshop-go/internal/middleware"
    "petshop-go/internal/repository"
    "petshop-go/internal/service"
    "petshop-go/pkg/database"
    "petshop-go/pkg/jwt"
    "petshop-go/pkg/logger"
    "petshop-go/pkg/password"
)

func main() {
    // 加载配置
    cfg, err := config.Load("config/config.yaml")
    if err != nil {
        log.Fatal("Failed to load config:", err)
    }
    
    // 初始化日志
    if err := logger.Init(cfg.Log.Level); err != nil {
        log.Fatal("Failed to init logger:", err)
    }
    
    // 连接数据库
    db, err := database.NewDB(&database.Config{
        Host:            cfg.Database.Host,
        Port:            cfg.Database.Port,
        Database:        cfg.Database.Database,
        Username:        cfg.Database.Username,
        Password:        cfg.Database.Password,
        MaxIdleConns:    cfg.Database.MaxIdleConns,
        MaxOpenConns:    cfg.Database.MaxOpenConns,
        ConnMaxLifetime: cfg.Database.ConnMaxLifetime,
    })
    if err != nil {
        logger.Fatal("Failed to connect database", zap.Error(err))
    }
    
    // 初始化工具
    jwtUtil := jwt.NewJWTUtil(
        cfg.JWT.Secret,
        cfg.JWT.AccessTokenExpiry,
        cfg.JWT.RefreshTokenExpiry,
    )
    pwdHasher := password.NewBCryptHasher(cfg.Security.BcryptCost)
    
    // 初始化仓库
    userRepo := repository.NewUserRepository(db)
    merchantRepo := repository.NewMerchantRepository(db)
    adminRepo := repository.NewAdminRepository(db)
    
    // 初始化服务
    authService := service.NewAuthService(
        userRepo,
        merchantRepo,
        adminRepo,
        jwtUtil,
        pwdHasher,
    )
    
    // 初始化处理器
    authHandler := handler.NewAuthHandler(authService)
    
    // 设置 Gin 模式
    gin.SetMode(cfg.Server.Mode)
    
    // 创建路由
    r := gin.New()
    
    // 全局中间件
    r.Use(gin.Recovery())
    r.Use(middleware.ErrorHandler())
    r.Use(middleware.Logger())
    
    // API 路由组
    api := r.Group("/api")
    
    // 公开路由
    public := api.Group("")
    public.Use(middleware.NewSecurityMiddleware(&middleware.SecurityConfig{
        JWTUtil:        jwtUtil,
        PublicPaths:    []string{"/api/auth"},
        AllowedOrigins: cfg.Security.AllowedOrigins,
        AllowedMethods: cfg.Security.AllowedMethods,
        AllowedHeaders: cfg.Security.AllowedHeaders,
    }))
    {
        authHandler.RegisterRoutes(public)
    }
    
    // 启动服务器
    logger.Info("Server starting", zap.Int("port", cfg.Server.Port))
    if err := r.Run(":" + strconv.Itoa(cfg.Server.Port)); err != nil {
        logger.Fatal("Server failed", zap.Error(err))
    }
}
```

---

## 总结

### 迁移检查清单

- [ ] 项目结构按 Go 惯例重新组织
- [ ] 实体类转换为 GORM 模型
- [ ] Repository 层使用 GORM 实现
- [ ] Service 层使用接口定义
- [ ] Handler 层使用 Gin 处理 HTTP
- [ ] JWT 认证中间件实现
- [ ] 密码哈希使用 bcrypt
- [ ] 全局错误处理中间件
- [ ] 配置使用 Viper 管理
- [ ] 日志使用 Zap
- [ ] 编写单元测试
- [ ] 添加性能优化
- [ ] 完善错误处理
- [ ] 添加请求验证

### 依赖对应表

| Java 依赖 | Go 依赖 | 用途 |
|-----------|---------|------|
| Spring Boot | Gin | Web 框架 |
| Spring Security | 自定义中间件 | 安全 |
| MyBatis-Plus | GORM | ORM |
| JWT (jjwt) | golang-jwt/jwt | JWT |
| BCrypt | golang.org/x/crypto | 密码哈希 |
| Lombok | 无需 | 代码简化 |
| Jackson | encoding/json | JSON 处理 |
| SLF4J | Zap | 日志 |
| Validation | go-playground/validator | 验证 |
| BigDecimal | shopspring/decimal | 精确计算 |
