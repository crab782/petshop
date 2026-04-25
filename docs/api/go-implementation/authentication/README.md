# 认证模块 - Go语言实现

## 概述

本模块包含认证相关的API接口实现，包括用户、商家和管理员的登录、注册、登出等功能。

## 接口列表

### 1. 用户登录

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/login | POST | 使用手机号和密码登录 | 请求体: LoginRequest | `{"code": 200, "message": "success", "data": {"token": "...", "user": {...}}}` |

#### 请求体结构

```go
type LoginRequest struct {
    Phone    string `json:"phone" binding:"required"`
    Password string `json:"password" binding:"required"`
}
```

#### 响应结构

```go
type LoginResponse struct {
    Token string   `json:"token"`
    User  UserInfo `json:"user"`
}

type UserInfo struct {
    ID       uint   `json:"id"`
    Username string `json:"username"`
    Phone    string `json:"phone"`
    Email    string `json:"email"`
    Avatar   string `json:"avatar"`
}
```

### 2. 用户注册

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/register | POST | 注册新用户账号，手机号必填且唯一，用户名和邮箱可选 | 请求体: RegisterRequest | `{"code": 200, "message": "success", "data": {"token": "...", "user": {...}}}` |

#### 请求体结构

```go
type RegisterRequest struct {
    Username string `json:"username"`
    Phone    string `json:"phone" binding:"required"`
    Email    string `json:"email"`
    Password string `json:"password" binding:"required,min=6"`
}
```

### 3. 用户登出

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/logout | POST | 退出登录 | 无 | `{"code": 200, "message": "success", "data": {"success": true}}` |

### 4. 获取当前用户信息

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/userinfo | GET | 获取已登录用户的详细信息 | 无 | `{"code": 200, "message": "success", "data": {...}}` |

### 5. 更新用户信息

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/userinfo | PUT | 更新当前用户的个人信息 | 请求体: UserDTO | `{"code": 200, "message": "success", "data": {...}}` |

### 6. 修改密码

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/password | PUT | 修改当前用户的密码 | 请求体: ChangePasswordRequest | `{"code": 200, "message": "success", "data": {"success": true}}` |

#### 请求体结构

```go
type ChangePasswordRequest struct {
    OldPassword string `json:"oldPassword" binding:"required"`
    NewPassword string `json:"newPassword" binding:"required,min=6"`
}
```

### 7. 发送验证码

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/sendVerifyCode | POST | 发送邮箱验证码用于密码重置 | 请求体: SendVerifyCodeRequest | `{"code": 200, "message": "success", "data": {"success": true}}` |

#### 请求体结构

```go
type SendVerifyCodeRequest struct {
    Email string `json:"email" binding:"required,email"`
}
```

### 8. 重置密码

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/resetPassword | POST | 使用验证码重置密码 | 请求体: ResetPasswordRequest | `{"code": 200, "message": "success", "data": {"success": true}}` |

#### 请求体结构

```go
type ResetPasswordRequest struct {
    Email       string `json:"email" binding:"required,email"`
    VerifyCode  string `json:"verifyCode" binding:"required"`
    NewPassword string `json:"newPassword" binding:"required,min=6"`
}
```

### 9. 商家登录

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/merchant/login | POST | 商家使用手机号/邮箱和密码登录 | 请求体: LoginRequest | `{"code": 200, "message": "success", "data": {"token": "...", "merchant": {...}}}` |

### 10. 管理员登录

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/admin/login | POST | 管理员使用用户名和密码登录 | 请求体: LoginRequest | `{"code": 200, "message": "success", "data": {"token": "...", "admin": {...}}}` |

### 11. 商家注册

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/merchant/register | POST | 注册新商家账号，手机号必填且唯一，邮箱可选 | 请求体: MerchantRegisterRequest | `{"code": 200, "message": "success", "data": {"message": "注册成功，等待审核"}}` |

#### 请求体结构

```go
type MerchantRegisterRequest struct {
    Name          string `json:"name" binding:"required"`
    ContactPerson string `json:"contactPerson" binding:"required"`
    Phone         string `json:"phone" binding:"required"`
    Email         string `json:"email"`
    Password      string `json:"password" binding:"required,min=6"`
    Address       string `json:"address" binding:"required"`
    Logo          string `json:"logo"`
}
```

### 12. 管理员注册

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/admin/register | POST | 注册新管理员账号 | 请求体: AdminRegisterRequest | `{"code": 200, "message": "success", "data": {"message": "注册成功"}}` |

#### 请求体结构

```go
type AdminRegisterRequest struct {
    Username string `json:"username" binding:"required"`
    Password string `json:"password" binding:"required,min=6"`
    Email    string `json:"email" binding:"required,email"`
    Phone    string `json:"phone"`
}
```

## 实现要点

1. **JWT认证**：使用JWT生成和验证token
2. **密码加密**：使用bcrypt对密码进行加密存储
3. **验证码处理**：实现邮箱验证码发送和验证
4. **权限控制**：基于角色的访问控制
5. **统一响应**：使用标准的API响应格式
6. **错误处理**：统一的错误处理机制

## 示例代码

### 登录接口实现

```go
func Login(c *gin.Context) {
    var req LoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"code": 400, "message": "参数错误"})
        return
    }
    
    // 验证用户
    user, err := userService.VerifyUser(req.Phone, req.Password)
    if err != nil {
        c.JSON(http.StatusUnauthorized, gin.H{"code": 401, "message": "手机号或密码错误"})
        return
    }
    
    // 生成token
    token, err := jwt.GenerateToken(user.ID, "user")
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "生成token失败"})
        return
    }
    
    // 构建响应
    c.JSON(http.StatusOK, gin.H{
        "code":    200,
        "message": "success",
        "data": gin.H{
            "token": token,
            "user": gin.H{
                "id":       user.ID,
                "username": user.Username,
                "phone":    user.Phone,
                "email":    user.Email,
                "avatar":   user.Avatar,
            },
        },
    })
}
```

## 依赖包

- `github.com/gin-gonic/gin` - Web框架
- `github.com/golang-jwt/jwt/v5` - JWT认证
- `golang.org/x/crypto/bcrypt` - 密码加密
- `gorm.io/gorm` - ORM框架
- `gorm.io/driver/mysql` - MySQL驱动
