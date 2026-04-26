# Auth API 文档 - Java to Go 迁移指南

## 目录

1. [API 概述](#1-api-概述)
2. [DTO 结构定义](#2-dto-结构定义)
3. [API 端点详细说明](#3-api-端点详细说明)
4. [JWT 认证机制](#4-jwt-认证机制)
5. [错误码定义](#5-错误码定义)
6. [Go 实现参考](#6-go-实现参考)

---

## 1. API 概述

### 1.1 模块描述

认证管理模块（Auth Module）是宠物服务平台的核心安全组件，负责处理用户身份验证、授权和会话管理。支持三种角色：普通用户（user）、商家（merchant）和管理员（admin）。

### 1.2 基础信息

| 属性 | 值 |
|------|-----|
| 基础路径 | `/api/auth` |
| 协议 | HTTP/HTTPS |
| 数据格式 | JSON |
| 认证方式 | JWT Bearer Token |
| 字符编码 | UTF-8 |

### 1.3 端点列表

| 序号 | 端点 | 方法 | 描述 | 认证要求 |
|------|------|------|------|----------|
| 1 | `/api/auth/login` | POST | 用户登录 | 否 |
| 2 | `/api/auth/register` | POST | 用户注册 | 否 |
| 3 | `/api/auth/merchant/login` | POST | 商家登录 | 否 |
| 4 | `/api/auth/merchant/register` | POST | 商家注册 | 否 |
| 5 | `/api/auth/admin/login` | POST | 管理员登录 | 否 |
| 6 | `/api/auth/admin/register` | POST | 管理员注册 | 否 |
| 7 | `/api/auth/logout` | POST | 用户登出 | 是 |
| 8 | `/api/auth/userinfo` | GET | 获取当前用户信息 | 是 |
| 9 | `/api/auth/userinfo` | PUT | 更新用户信息 | 是 |
| 10 | `/api/auth/password` | PUT | 修改密码 | 是 |
| 11 | `/api/auth/sendVerifyCode` | POST | 发送验证码 | 否 |
| 12 | `/api/auth/resetPassword` | POST | 重置密码 | 否 |

---

## 2. DTO 结构定义

### 2.1 通用响应结构 (ApiResponse)

**Java 定义：**
```java
public class ApiResponse<T> {
    private int code;
    private String message;
    private T data;
}
```

**Go 结构体：**
```go
type ApiResponse[T any] struct {
    Code    int    `json:"code"`
    Message string `json:"message"`
    Data    T      `json:"data"`
}

func Success[T any](data T) ApiResponse[T] {
    return ApiResponse[T]{Code: 200, Message: "success", Data: data}
}

func SuccessWithMessage[T any](message string, data T) ApiResponse[T] {
    return ApiResponse[T]{Code: 200, Message: message, Data: data}
}

func Error[T any](code int, message string) ApiResponse[T] {
    return ApiResponse[T]{Code: code, Message: message, Data: nil}
}
```

---

### 2.2 登录请求 (LoginRequest)

**Java 定义：**
```java
public class LoginRequest {
    private String username;   // 用户名/邮箱
    private String phone;      // 手机号
    private String password;   // 密码
    private String role;       // 角色
}
```

**Go 结构体：**
```go
type LoginRequest struct {
    Username string `json:"username" binding:"omitempty"` // 用户名或邮箱
    Phone    string `json:"phone" binding:"omitempty"`    // 手机号
    Password string `json:"password" binding:"required,min=1"` // 密码
    Role     string `json:"role" binding:"omitempty"`     // 角色
}

// GetLoginIdentifier 获取登录标识符（优先返回手机号，否则返回用户名）
func (r *LoginRequest) GetLoginIdentifier() string {
    if r.Phone != "" {
        return r.Phone
    }
    return r.Username
}

// SetLoginIdentifier 设置登录标识符（根据是否包含@判断是邮箱还是手机号）
func (r *LoginRequest) SetLoginIdentifier(identifier string) {
    if identifier == "" {
        return
    }
    if strings.Contains(identifier, "@") {
        r.Username = identifier
    } else {
        r.Phone = identifier
    }
}
```

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| username | string | 条件 | 用户名或邮箱 | 与 phone 二选一 |
| phone | string | 条件 | 手机号 | 与 username 二选一 |
| password | string | 是 | 密码 | 不能为空 |
| role | string | 否 | 用户角色 | user/merchant/admin |

---

### 2.3 用户注册请求 (RegisterRequest)

**Java 定义：**
```java
public class RegisterRequest {
    private String username;
    private String password;
    private String email;
    private String phone;
}
```

**Go 结构体：**
```go
type RegisterRequest struct {
    Username string `json:"username" binding:"omitempty,max=50"`   // 用户名
    Password string `json:"password" binding:"required,min=6"`      // 密码
    Email    string `json:"email" binding:"omitempty,email,max=100"` // 邮箱
    Phone    string `json:"phone" binding:"required,max=20"`        // 手机号（必填）
}
```

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| username | string | 否 | 用户名 | 最大50字符 |
| password | string | 是 | 密码 | 最小6字符 |
| email | string | 否 | 邮箱 | 邮箱格式，最大100字符 |
| phone | string | 是 | 手机号 | 最大20字符，唯一 |

---

### 2.4 商家注册请求 (MerchantRegisterRequest)

**Java 定义：**
```java
public class MerchantRegisterRequest {
    private String username;
    private String password;
    private String email;
    private String phone;
    private String contact_person;  // 联系人
    private String name;            // 商家名称
    private String logo;            // Logo URL
    private String address;         // 地址
}
```

**Go 结构体：**
```go
type MerchantRegisterRequest struct {
    Username      string `json:"username" binding:"omitempty,max=50"`
    Password      string `json:"password" binding:"required,min=6"`
    Email         string `json:"email" binding:"omitempty,email,max=100"`
    Phone         string `json:"phone" binding:"required,max=20"`
    ContactPerson string `json:"contact_person" binding:"omitempty,max=50"`
    Name          string `json:"name" binding:"omitempty,max=100"`
    Logo          string `json:"logo" binding:"omitempty,max=255"`
    Address       string `json:"address" binding:"omitempty,max=255"`
}
```

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| username | string | 否 | 用户名 | 最大50字符 |
| password | string | 是 | 密码 | 最小6字符 |
| email | string | 否 | 邮箱 | 邮箱格式，最大100字符 |
| phone | string | 是 | 手机号 | 最大20字符，唯一 |
| contact_person | string | 否 | 联系人 | 最大50字符 |
| name | string | 否 | 商家名称 | 最大100字符 |
| logo | string | 否 | Logo URL | 最大255字符 |
| address | string | 否 | 地址 | 最大255字符 |

---

### 2.5 管理员注册请求 (AdminRegisterRequest)

**Java 定义：**
```java
public class AdminRegisterRequest {
    private String username;
    private String password;
    private String email;
    private String phone;
}
```

**Go 结构体：**
```go
type AdminRegisterRequest struct {
    Username string `json:"username" binding:"required,max=50"`    // 用户名（必填）
    Password string `json:"password" binding:"required,min=6"`      // 密码
    Email    string `json:"email" binding:"omitempty,email,max=100"` // 邮箱
    Phone    string `json:"phone" binding:"omitempty,max=20"`       // 手机号
}
```

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| username | string | 是 | 用户名 | 最大50字符 |
| password | string | 是 | 密码 | 最小6字符 |
| email | string | 否 | 邮箱 | 邮箱格式，最大100字符 |
| phone | string | 否 | 手机号 | 最大20字符 |

---

### 2.6 登录响应 (LoginResponse)

**Java 定义：**
```java
public class LoginResponse {
    private String token;    // JWT Token
    private UserDTO user;    // 用户信息
}
```

**Go 结构体：**
```go
type LoginResponse struct {
    Token string  `json:"token"`  // JWT Token
    User  UserDTO `json:"user"`   // 用户信息
}
```

| 字段 | 类型 | 描述 |
|------|------|------|
| token | string | JWT 访问令牌 |
| user | UserDTO | 用户详细信息 |

---

### 2.7 JWT 响应 DTO (JwtResponseDTO)

**Java 定义：**
```java
public class JwtResponseDTO {
    private String token;
    private String type = "Bearer";
    private Integer id;
    private String username;
    private String email;
    private String role;
}
```

**Go 结构体：**
```go
type JwtResponseDTO struct {
    Token    string `json:"token"`
    Type     string `json:"type"`     // 默认 "Bearer"
    ID       int    `json:"id"`
    Username string `json:"username"`
    Email    string `json:"email"`
    Role     string `json:"role"`
}
```

---

### 2.8 用户信息 DTO (UserDTO)

**Java 定义：**
```java
public class UserDTO {
    private Integer id;
    private String username;
    private String email;
    private String phone;
    private String avatar;
    private String role;
}
```

**Go 结构体：**
```go
type UserDTO struct {
    ID       int    `json:"id"`
    Username string `json:"username"`
    Email    string `json:"email"`
    Phone    string `json:"phone"`
    Avatar   string `json:"avatar"`
    Role     string `json:"role"`
}
```

| 字段 | 类型 | 描述 |
|------|------|------|
| id | int | 用户ID |
| username | string | 用户名 |
| email | string | 邮箱 |
| phone | string | 手机号 |
| avatar | string | 头像URL |
| role | string | 角色（user/merchant/admin） |

---

### 2.9 修改密码请求 (ChangePasswordRequest)

**Java 定义：**
```java
public class ChangePasswordRequest {
    private String oldPassword;
    private String newPassword;
}
```

**Go 结构体：**
```go
type ChangePasswordRequest struct {
    OldPassword string `json:"oldPassword" binding:"required"`      // 旧密码
    NewPassword string `json:"newPassword" binding:"required,min=6"` // 新密码（至少6位）
}
```

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| oldPassword | string | 是 | 旧密码 | 不能为空 |
| newPassword | string | 是 | 新密码 | 最小6字符 |

---

### 2.10 重置密码请求 (ResetPasswordRequest)

**Java 定义：**
```java
public class ResetPasswordRequest {
    private String email;
    private String verifyCode;
    private String password;
}
```

**Go 结构体：**
```go
type ResetPasswordRequest struct {
    Email      string `json:"email" binding:"required,email"`      // 邮箱
    VerifyCode string `json:"verifyCode" binding:"required"`        // 验证码
    Password   string `json:"password" binding:"required,min=6"`    // 新密码
}
```

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| email | string | 是 | 邮箱 | 邮箱格式 |
| verifyCode | string | 是 | 验证码 | 不能为空 |
| password | string | 是 | 新密码 | 最小6字符 |

---

### 2.11 发送验证码请求 (SendVerifyCodeRequest)

**Java 定义：**
```java
public class SendVerifyCodeRequest {
    private String email;
}
```

**Go 结构体：**
```go
type SendVerifyCodeRequest struct {
    Email string `json:"email" binding:"required,email"` // 邮箱
}
```

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| email | string | 是 | 邮箱 | 邮箱格式 |

---

## 3. API 端点详细说明

### 3.1 用户登录

**端点信息**

| 属性 | 值 |
|------|-----|
| 路径 | `/api/auth/login` |
| 方法 | POST |
| 认证 | 否 |
| 描述 | 使用手机号/邮箱和密码登录 |

**请求参数**

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| loginIdentifier | string | 是 | 登录标识（手机号或邮箱） | 不能为空 |
| password | string | 是 | 密码 | 不能为空 |

**请求示例**
```json
{
  "loginIdentifier": "13800138000",
  "password": "123456"
}
```

**响应结构**

| 字段 | 类型 | 描述 |
|------|------|------|
| code | int | 状态码 |
| message | string | 消息 |
| data.token | string | JWT Token |
| data.user | UserDTO | 用户信息 |

**成功响应示例 (200)**
```json
{
  "code": 200,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "zhangsan",
      "email": "zhangsan@example.com",
      "phone": "13800138000",
      "avatar": "https://example.com/avatar.jpg",
      "role": "user"
    }
  }
}
```

**错误响应**

| HTTP状态码 | 错误码 | 错误消息 | 场景 |
|------------|--------|----------|------|
| 400 | 400 | Phone number is required | 登录标识为空 |
| 400 | 400 | Password is required | 密码为空 |
| 401 | 401 | Invalid credentials | 用户名或密码错误 |
| 500 | 500 | Login failed: {message} | 服务器内部错误 |

**业务逻辑流程**

```
1. 验证 loginIdentifier 和 password 是否为空
2. 根据 loginIdentifier 查询用户（支持手机号或邮箱）
3. 验证密码（BCrypt 比对）
4. 生成 JWT Token
5. 返回 Token 和用户信息
```

**Go Handler 签名**
```go
func (h *AuthHandler) Login(c *gin.Context) {
    var req LoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{Code: 400, Message: err.Error()})
        return
    }
    // ... 业务逻辑
}
```

---

### 3.2 用户注册

**端点信息**

| 属性 | 值 |
|------|-----|
| 路径 | `/api/auth/register` |
| 方法 | POST |
| 认证 | 否 |
| 描述 | 注册新用户账号 |

**请求参数**

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| phone | string | 是 | 手机号 | 必填，唯一 |
| password | string | 是 | 密码 | 最小6字符 |
| username | string | 否 | 用户名 | 可选 |
| email | string | 否 | 邮箱 | 可选 |

**请求示例**
```json
{
  "phone": "13800138000",
  "password": "123456",
  "username": "zhangsan",
  "email": "zhangsan@example.com"
}
```

**响应结构**

| 字段 | 类型 | 描述 |
|------|------|------|
| code | int | 状态码 |
| message | string | 消息 |
| data.token | string | JWT Token |
| data.user | UserDTO | 用户信息 |

**成功响应示例 (201)**
```json
{
  "code": 201,
  "message": "Registration successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "zhangsan",
      "email": "zhangsan@example.com",
      "phone": "13800138000",
      "avatar": null,
      "role": "user"
    }
  }
}
```

**错误响应**

| HTTP状态码 | 错误码 | 错误消息 | 场景 |
|------------|--------|----------|------|
| 400 | 400 | Phone number is required | 手机号为空 |
| 400 | 400 | Password must be at least 6 characters | 密码少于6位 |
| 400 | 400 | Phone already exists | 手机号已注册 |
| 500 | 500 | Registration failed: {message} | 服务器内部错误 |

**业务逻辑流程**

```
1. 验证 phone 和 password
2. 检查手机号是否已存在
3. 密码加密（BCrypt）
4. 创建用户记录
5. 生成 JWT Token
6. 返回 Token 和用户信息
```

**Go Handler 签名**
```go
func (h *AuthHandler) Register(c *gin.Context) {
    var req RegisterRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{Code: 400, Message: err.Error()})
        return
    }
    // ... 业务逻辑
}
```

---

### 3.3 商家登录

**端点信息**

| 属性 | 值 |
|------|-----|
| 路径 | `/api/auth/merchant/login` |
| 方法 | POST |
| 认证 | 否 |
| 描述 | 商家使用手机号/邮箱和密码登录 |

**请求参数**

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| loginIdentifier | string | 是 | 手机号或邮箱 | 不能为空 |
| password | string | 是 | 密码 | 不能为空 |

**请求示例**
```json
{
  "loginIdentifier": "merchant@example.com",
  "password": "123456"
}
```

**响应结构**

同用户登录响应。

**错误响应**

| HTTP状态码 | 错误码 | 错误消息 | 场景 |
|------------|--------|----------|------|
| 400 | 400 | Phone or email is required | 登录标识为空 |
| 401 | 401 | Invalid credentials | 用户名或密码错误 |
| 401 | 401 | Account not approved | 商家账号未审核通过 |

**业务逻辑流程**

```
1. 验证 loginIdentifier 和 password
2. 根据手机号或邮箱查询商家
3. 验证密码
4. 检查商家状态（是否审核通过）
5. 生成 JWT Token
6. 返回 Token 和商家信息
```

**Go Handler 签名**
```go
func (h *AuthHandler) MerchantLogin(c *gin.Context) {
    var req LoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{Code: 400, Message: err.Error()})
        return
    }
    // ... 业务逻辑
}
```

---

### 3.4 商家注册

**端点信息**

| 属性 | 值 |
|------|-----|
| 路径 | `/api/auth/merchant/register` |
| 方法 | POST |
| 认证 | 否 |
| 描述 | 注册新商家账号 |

**请求参数**

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| phone | string | 是 | 手机号 | 必填，唯一 |
| password | string | 是 | 密码 | 最小6字符 |
| name | string | 否 | 商家名称 | 最大100字符 |
| email | string | 否 | 邮箱 | 邮箱格式 |
| contact_person | string | 否 | 联系人 | 最大50字符 |
| address | string | 否 | 地址 | 最大255字符 |
| logo | string | 否 | Logo URL | 最大255字符 |

**请求示例**
```json
{
  "phone": "13900139000",
  "password": "123456",
  "name": "宠物之家",
  "email": "merchant@example.com",
  "contact_person": "王经理",
  "address": "北京市朝阳区xxx街道",
  "logo": "https://example.com/logo.jpg"
}
```

**响应结构**

| 字段 | 类型 | 描述 |
|------|------|------|
| code | int | 状态码 |
| message | string | 消息 |
| data.message | string | 注册成功消息 |

**成功响应示例 (201)**
```json
{
  "code": 201,
  "message": "Merchant registration successful",
  "data": {
    "message": "Registration successful, please wait for approval"
  }
}
```

**错误响应**

| HTTP状态码 | 错误码 | 错误消息 | 场景 |
|------------|--------|----------|------|
| 400 | 400 | Phone is required | 手机号为空 |
| 400 | 400 | Password must be at least 6 characters | 密码少于6位 |
| 400 | 400 | Phone already exists | 手机号已注册 |

**业务逻辑流程**

```
1. 验证 phone 和 password
2. 检查手机号是否已存在
3. 密码加密
4. 创建商家记录（状态为 pending）
5. 返回注册成功消息（需等待审核）
```

**Go Handler 签名**
```go
func (h *AuthHandler) MerchantRegister(c *gin.Context) {
    var req MerchantRegisterRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{Code: 400, Message: err.Error()})
        return
    }
    // ... 业务逻辑
}
```

---

### 3.5 管理员登录

**端点信息**

| 属性 | 值 |
|------|-----|
| 路径 | `/api/auth/admin/login` |
| 方法 | POST |
| 认证 | 否 |
| 描述 | 管理员使用用户名和密码登录 |

**请求参数**

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| loginIdentifier | string | 是 | 用户名 | 不能为空 |
| password | string | 是 | 密码 | 不能为空 |

**请求示例**
```json
{
  "loginIdentifier": "admin",
  "password": "admin123"
}
```

**响应结构**

同用户登录响应。

**Go Handler 签名**
```go
func (h *AuthHandler) AdminLogin(c *gin.Context) {
    var req LoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{Code: 400, Message: err.Error()})
        return
    }
    // ... 业务逻辑
}
```

---

### 3.6 管理员注册

**端点信息**

| 属性 | 值 |
|------|-----|
| 路径 | `/api/auth/admin/register` |
| 方法 | POST |
| 认证 | 否 |
| 描述 | 注册新管理员账号 |

**请求参数**

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| username | string | 是 | 用户名 | 必填，唯一 |
| password | string | 是 | 密码 | 最小6字符 |
| email | string | 否 | 邮箱 | 邮箱格式 |
| phone | string | 否 | 手机号 | 最大20字符 |

**请求示例**
```json
{
  "username": "admin2",
  "password": "admin123",
  "email": "admin2@example.com",
  "phone": "13800138001"
}
```

**响应结构**

| 字段 | 类型 | 描述 |
|------|------|------|
| code | int | 状态码 |
| message | string | 消息 |
| data.message | string | 注册成功消息 |

**Go Handler 签名**
```go
func (h *AuthHandler) AdminRegister(c *gin.Context) {
    var req AdminRegisterRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{Code: 400, Message: err.Error()})
        return
    }
    // ... 业务逻辑
}
```

---

### 3.7 用户登出

**端点信息**

| 属性 | 值 |
|------|-----|
| 路径 | `/api/auth/logout` |
| 方法 | POST |
| 认证 | 是 |
| 描述 | 退出登录，清除会话 |

**请求参数**

无请求体。

**请求头**

| 字段 | 值 | 描述 |
|------|-----|------|
| Authorization | Bearer {token} | JWT Token |

**响应结构**

| 字段 | 类型 | 描述 |
|------|------|------|
| code | int | 状态码 |
| message | string | 消息 |
| data.success | boolean | 是否成功 |

**成功响应示例 (200)**
```json
{
  "code": 200,
  "message": "Logout successful",
  "data": {
    "success": true
  }
}
```

**业务逻辑流程**

```
1. 从请求头获取 JWT Token
2. 将 Token 加入黑名单（可选）
3. 清除客户端会话
4. 返回成功响应
```

**Go Handler 签名**
```go
func (h *AuthHandler) Logout(c *gin.Context) {
    // 从上下文获取当前用户
    userID, _ := c.Get("userID")
    // ... 业务逻辑
    c.JSON(http.StatusOK, ApiResponse[map[string]bool]{
        Code:    200,
        Message: "Logout successful",
        Data:    map[string]bool{"success": true},
    })
}
```

---

### 3.8 获取当前用户信息

**端点信息**

| 属性 | 值 |
|------|-----|
| 路径 | `/api/auth/userinfo` |
| 方法 | GET |
| 认证 | 是 |
| 描述 | 获取已登录用户的详细信息 |

**请求参数**

无请求体。

**请求头**

| 字段 | 值 | 描述 |
|------|-----|------|
| Authorization | Bearer {token} | JWT Token |

**响应结构**

| 字段 | 类型 | 描述 |
|------|------|------|
| code | int | 状态码 |
| message | string | 消息 |
| data | UserDTO | 用户信息 |

**成功响应示例 (200)**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "username": "zhangsan",
    "email": "zhangsan@example.com",
    "phone": "13800138000",
    "avatar": "https://example.com/avatar.jpg",
    "role": "user"
  }
}
```

**错误响应**

| HTTP状态码 | 错误码 | 错误消息 | 场景 |
|------------|--------|----------|------|
| 401 | 401 | Unauthorized | Token 无效或过期 |
| 401 | 401 | User not found | 用户不存在 |

**Go Handler 签名**
```go
func (h *AuthHandler) GetUserInfo(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, ApiResponse[any]{Code: 401, Message: "Unauthorized"})
        return
    }
    // ... 查询用户信息
}
```

---

### 3.9 更新用户信息

**端点信息**

| 属性 | 值 |
|------|-----|
| 路径 | `/api/auth/userinfo` |
| 方法 | PUT |
| 认证 | 是 |
| 描述 | 更新当前用户的个人信息 |

**请求参数**

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| username | string | 否 | 用户名 | 最大50字符 |
| email | string | 否 | 邮箱 | 邮箱格式 |
| phone | string | 否 | 手机号 | 最大20字符 |
| avatar | string | 否 | 头像URL | 最大255字符 |

**请求头**

| 字段 | 值 | 描述 |
|------|-----|------|
| Authorization | Bearer {token} | JWT Token |

**请求示例**
```json
{
  "username": "zhangsan_new",
  "email": "newemail@example.com",
  "avatar": "https://example.com/new_avatar.jpg"
}
```

**响应结构**

| 字段 | 类型 | 描述 |
|------|------|------|
| code | int | 状态码 |
| message | string | 消息 |
| data | UserDTO | 更新后的用户信息 |

**成功响应示例 (200)**
```json
{
  "code": 200,
  "message": "User info updated successfully",
  "data": {
    "id": 1,
    "username": "zhangsan_new",
    "email": "newemail@example.com",
    "phone": "13800138000",
    "avatar": "https://example.com/new_avatar.jpg",
    "role": "user"
  }
}
```

**Go Handler 签名**
```go
func (h *AuthHandler) UpdateUserInfo(c *gin.Context) {
    var req UserDTO
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{Code: 400, Message: err.Error()})
        return
    }
    userID, _ := c.Get("userID")
    // ... 业务逻辑
}
```

---

### 3.10 修改密码

**端点信息**

| 属性 | 值 |
|------|-----|
| 路径 | `/api/auth/password` |
| 方法 | PUT |
| 认证 | 是 |
| 描述 | 修改当前用户的密码 |

**请求参数**

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| oldPassword | string | 是 | 旧密码 | 不能为空 |
| newPassword | string | 是 | 新密码 | 最小6字符 |

**请求头**

| 字段 | 值 | 描述 |
|------|-----|------|
| Authorization | Bearer {token} | JWT Token |

**请求示例**
```json
{
  "oldPassword": "123456",
  "newPassword": "newpassword123"
}
```

**响应结构**

| 字段 | 类型 | 描述 |
|------|------|------|
| code | int | 状态码 |
| message | string | 消息 |
| data.success | boolean | 是否成功 |
| data.message | string | 详细消息 |

**成功响应示例 (200)**
```json
{
  "code": 200,
  "message": "Password changed successfully",
  "data": {
    "success": true,
    "message": "Password updated"
  }
}
```

**错误响应**

| HTTP状态码 | 错误码 | 错误消息 | 场景 |
|------------|--------|----------|------|
| 400 | 400 | Old password is required | 旧密码为空 |
| 400 | 400 | New password must be at least 6 characters | 新密码少于6位 |
| 400 | 400 | Incorrect old password | 旧密码错误 |
| 401 | 401 | Unauthorized | Token 无效 |

**业务逻辑流程**

```
1. 验证 oldPassword 和 newPassword
2. 从 Token 获取当前用户ID
3. 查询用户并验证旧密码
4. 加密新密码并更新
5. 返回成功响应
```

**Go Handler 签名**
```go
func (h *AuthHandler) ChangePassword(c *gin.Context) {
    var req ChangePasswordRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{Code: 400, Message: err.Error()})
        return
    }
    userID, _ := c.Get("userID")
    // ... 业务逻辑
}
```

---

### 3.11 发送验证码

**端点信息**

| 属性 | 值 |
|------|-----|
| 路径 | `/api/auth/sendVerifyCode` |
| 方法 | POST |
| 认证 | 否 |
| 描述 | 发送邮箱验证码用于密码重置 |

**请求参数**

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| email | string | 是 | 邮箱 | 邮箱格式 |

**请求示例**
```json
{
  "email": "user@example.com"
}
```

**响应结构**

| 字段 | 类型 | 描述 |
|------|------|------|
| code | int | 状态码 |
| message | string | 消息 |
| data.success | boolean | 是否成功 |

**成功响应示例 (200)**
```json
{
  "code": 200,
  "message": "Verification code sent successfully",
  "data": {
    "success": true
  }
}
```

**错误响应**

| HTTP状态码 | 错误码 | 错误消息 | 场景 |
|------------|--------|----------|------|
| 400 | 400 | Email is required | 邮箱为空 |
| 400 | 400 | Email not found | 邮箱未注册 |

**业务逻辑流程**

```
1. 验证 email 格式
2. 检查邮箱是否已注册
3. 生成6位数字验证码
4. 将验证码存入缓存（Redis），设置过期时间（如5分钟）
5. 发送验证码邮件
6. 返回成功响应
```

**Go Handler 签名**
```go
func (h *AuthHandler) SendVerifyCode(c *gin.Context) {
    var req SendVerifyCodeRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{Code: 400, Message: err.Error()})
        return
    }
    // ... 业务逻辑
}
```

---

### 3.12 重置密码

**端点信息**

| 属性 | 值 |
|------|-----|
| 路径 | `/api/auth/resetPassword` |
| 方法 | POST |
| 认证 | 否 |
| 描述 | 使用验证码重置密码 |

**请求参数**

| 字段 | 类型 | 必需 | 描述 | 验证规则 |
|------|------|------|------|----------|
| email | string | 是 | 邮箱 | 邮箱格式 |
| verifyCode | string | 是 | 验证码 | 6位数字 |
| password | string | 是 | 新密码 | 最小6字符 |

**请求示例**
```json
{
  "email": "user@example.com",
  "verifyCode": "123456",
  "password": "newpassword123"
}
```

**响应结构**

| 字段 | 类型 | 描述 |
|------|------|------|
| code | int | 状态码 |
| message | string | 消息 |
| data.success | boolean | 是否成功 |

**成功响应示例 (200)**
```json
{
  "code": 200,
  "message": "Password reset successfully",
  "data": {
    "success": true
  }
}
```

**错误响应**

| HTTP状态码 | 错误码 | 错误消息 | 场景 |
|------------|--------|----------|------|
| 400 | 400 | Email is required | 邮箱为空 |
| 400 | 400 | Verification code is required | 验证码为空 |
| 400 | 400 | Password must be at least 6 characters | 密码少于6位 |
| 400 | 400 | Invalid verification code | 验证码错误或过期 |

**业务逻辑流程**

```
1. 验证 email、verifyCode 和 password
2. 从缓存获取该邮箱的验证码
3. 比对验证码
4. 加密新密码并更新用户密码
5. 删除缓存中的验证码
6. 返回成功响应
```

**Go Handler 签名**
```go
func (h *AuthHandler) ResetPassword(c *gin.Context) {
    var req ResetPasswordRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{Code: 400, Message: err.Error()})
        return
    }
    // ... 业务逻辑
}
```

---

## 4. JWT 认证机制

### 4.1 Token 格式

JWT Token 采用 Bearer 格式：

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4.2 Token 结构

JWT 包含三个部分，用点号分隔：

```
header.payload.signature
```

**Header 示例：**
```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Payload 示例：**
```json
{
  "sub": "13800138000",
  "iat": 1704067200,
  "exp": 1706659200,
  "role": "user",
  "userId": 1
}
```

### 4.3 Claims 定义

| Claim | 类型 | 描述 |
|-------|------|------|
| sub | string | 主题（用户名/手机号） |
| iat | int64 | 签发时间（Unix 时间戳） |
| exp | int64 | 过期时间（Unix 时间戳） |
| role | string | 用户角色 |
| userId | int | 用户ID |

### 4.4 Token 验证逻辑

**Java 实现：**
```java
public boolean validateJwtToken(String authToken) {
    try {
        Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(authToken);
        return true;
    } catch (MalformedJwtException e) {
        System.err.println("Invalid JWT token: " + e.getMessage());
    } catch (UnsupportedJwtException e) {
        System.err.println("JWT token is unsupported: " + e.getMessage());
    } catch (IllegalArgumentException e) {
        System.err.println("JWT claims string is empty: " + e.getMessage());
    }
    return false;
}
```

**Go 实现：**
```go
package utils

import (
    "errors"
    "time"
    "github.com/golang-jwt/jwt/v5"
)

var (
    ErrInvalidToken = errors.New("invalid token")
    ErrExpiredToken = errors.New("token has expired")
)

type JWTClaims struct {
    UserID int    `json:"userId"`
    Role   string `json:"role"`
    jwt.RegisteredClaims
}

type JWTUtils struct {
    secretKey []byte
    duration  time.Duration
}

func NewJWTUtils(secret string, duration time.Duration) *JWTUtils {
    return &JWTUtils{
        secretKey: []byte(secret),
        duration:  duration,
    }
}

// GenerateToken 生成 JWT Token
func (j *JWTUtils) GenerateToken(username string, userID int, role string) (string, error) {
    claims := JWTClaims{
        UserID: userID,
        Role:   role,
        RegisteredClaims: jwt.RegisteredClaims{
            Subject:   username,
            IssuedAt:  jwt.NewNumericDate(time.Now()),
            ExpiresAt: jwt.NewNumericDate(time.Now().Add(j.duration)),
        },
    }

    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    return token.SignedString(j.secretKey)
}

// ValidateToken 验证 JWT Token
func (j *JWTUtils) ValidateToken(tokenString string) (*JWTClaims, error) {
    token, err := jwt.ParseWithClaims(tokenString, &JWTClaims{}, func(token *jwt.Token) (interface{}, error) {
        if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
            return nil, ErrInvalidToken
        }
        return j.secretKey, nil
    })

    if err != nil {
        if errors.Is(err, jwt.ErrTokenExpired) {
            return nil, ErrExpiredToken
        }
        return nil, ErrInvalidToken
    }

    if claims, ok := token.Claims.(*JWTClaims); ok && token.Valid {
        return claims, nil
    }

    return nil, ErrInvalidToken
}

// GetUsernameFromToken 从 Token 获取用户名
func (j *JWTUtils) GetUsernameFromToken(tokenString string) (string, error) {
    claims, err := j.ValidateToken(tokenString)
    if err != nil {
        return "", err
    }
    return claims.Subject, nil
}
```

### 4.5 Gin JWT 中间件

```go
package middleware

import (
    "net/http"
    "strings"
    "github.com/gin-gonic/gin"
    "petshop/utils"
)

func JWTAuth(jwtUtils *utils.JWTUtils) gin.HandlerFunc {
    return func(c *gin.Context) {
        authHeader := c.GetHeader("Authorization")
        if authHeader == "" {
            c.JSON(http.StatusUnauthorized, gin.H{"code": 401, "message": "Authorization header required"})
            c.Abort()
            return
        }

        parts := strings.SplitN(authHeader, " ", 2)
        if !(len(parts) == 2 && parts[0] == "Bearer") {
            c.JSON(http.StatusUnauthorized, gin.H{"code": 401, "message": "Authorization header format must be Bearer {token}"})
            c.Abort()
            return
        }

        claims, err := jwtUtils.ValidateToken(parts[1])
        if err != nil {
            c.JSON(http.StatusUnauthorized, gin.H{"code": 401, "message": err.Error()})
            c.Abort()
            return
        }

        // 将用户信息存入上下文
        c.Set("userID", claims.UserID)
        c.Set("username", claims.Subject)
        c.Set("role", claims.Role)
        c.Next()
    }
}

// RoleAuth 角色权限中间件
func RoleAuth(allowedRoles ...string) gin.HandlerFunc {
    return func(c *gin.Context) {
        role, exists := c.Get("role")
        if !exists {
            c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "Role not found"})
            c.Abort()
            return
        }

        for _, allowedRole := range allowedRoles {
            if role == allowedRole {
                c.Next()
                return
            }
        }

        c.JSON(http.StatusForbidden, gin.H{"code": 403, "message": "Insufficient permissions"})
        c.Abort()
    }
}
```

---

## 5. 错误码定义

### 5.1 HTTP 状态码

| 状态码 | 含义 | 使用场景 |
|--------|------|----------|
| 200 | OK | 请求成功 |
| 201 | Created | 创建成功（注册） |
| 400 | Bad Request | 请求参数错误 |
| 401 | Unauthorized | 未认证或认证失败 |
| 403 | Forbidden | 权限不足 |
| 500 | Internal Server Error | 服务器内部错误 |

### 5.2 业务错误码

| 错误码 | 错误消息 | 场景 |
|--------|----------|------|
| 400 | Phone number is required | 手机号为空 |
| 400 | Password is required | 密码为空 |
| 400 | Password must be at least 6 characters | 密码少于6位 |
| 400 | Email is required | 邮箱为空 |
| 400 | Verification code is required | 验证码为空 |
| 400 | Old password is required | 旧密码为空 |
| 400 | Phone already exists | 手机号已注册 |
| 400 | Email already exists | 邮箱已注册 |
| 400 | Username already exists | 用户名已存在 |
| 400 | Invalid verification code | 验证码错误或过期 |
| 400 | Incorrect old password | 旧密码错误 |
| 401 | Invalid credentials | 用户名或密码错误 |
| 401 | Unauthorized | Token 无效或过期 |
| 401 | User not found | 用户不存在 |
| 401 | Account not approved | 商家账号未审核通过 |
| 401 | Account disabled | 账号已禁用 |
| 403 | Insufficient permissions | 权限不足 |
| 500 | Internal server error | 服务器内部错误 |

---

## 6. Go 实现参考

### 6.1 项目结构

```
petshop-go/
├── cmd/
│   └── api/
│       └── main.go
├── internal/
│   ├── handler/
│   │   └── auth_handler.go
│   ├── service/
│   │   └── auth_service.go
│   ├── repository/
│   │   └── user_repository.go
│   ├── model/
│   │   └── user.go
│   └── middleware/
│       └── jwt_middleware.go
├── pkg/
│   └── utils/
│       └── jwt.go
├── config/
│   └── config.go
└── go.mod
```

### 6.2 路由配置

```go
package router

import (
    "github.com/gin-gonic/gin"
    "petshop/internal/handler"
    "petshop/internal/middleware"
    "petshop/pkg/utils"
)

func SetupRouter(authHandler *handler.AuthHandler, jwtUtils *utils.JWTUtils) *gin.Engine {
    r := gin.Default()

    // 公开路由
    auth := r.Group("/api/auth")
    {
        auth.POST("/login", authHandler.Login)
        auth.POST("/register", authHandler.Register)
        auth.POST("/merchant/login", authHandler.MerchantLogin)
        auth.POST("/merchant/register", authHandler.MerchantRegister)
        auth.POST("/admin/login", authHandler.AdminLogin)
        auth.POST("/admin/register", authHandler.AdminRegister)
        auth.POST("/sendVerifyCode", authHandler.SendVerifyCode)
        auth.POST("/resetPassword", authHandler.ResetPassword)
    }

    // 需要认证的路由
    authWithJWT := r.Group("/api/auth")
    authWithJWT.Use(middleware.JWTAuth(jwtUtils))
    {
        authWithJWT.POST("/logout", authHandler.Logout)
        authWithJWT.GET("/userinfo", authHandler.GetUserInfo)
        authWithJWT.PUT("/userinfo", authHandler.UpdateUserInfo)
        authWithJWT.PUT("/password", authHandler.ChangePassword)
    }

    return r
}
```

### 6.3 完整 Handler 实现

```go
package handler

import (
    "net/http"
    "github.com/gin-gonic/gin"
    "petshop/internal/dto"
    "petshop/internal/service"
)

type AuthHandler struct {
    authService service.AuthService
}

func NewAuthHandler(authService service.AuthService) *AuthHandler {
    return &AuthHandler{authService: authService}
}

// Login 用户登录
func (h *AuthHandler) Login(c *gin.Context) {
    var req dto.LoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    response, err := h.authService.Login(c.Request.Context(), req)
    if err != nil {
        c.JSON(http.StatusUnauthorized, dto.ApiResponse[any]{
            Code:    401,
            Message: err.Error(),
        })
        return
    }

    c.JSON(http.StatusOK, dto.ApiResponse[dto.LoginResponse]{
        Code:    200,
        Message: "Login successful",
        Data:    response,
    })
}

// Register 用户注册
func (h *AuthHandler) Register(c *gin.Context) {
    var req dto.RegisterRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    response, err := h.authService.Register(c.Request.Context(), req)
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    c.JSON(http.StatusCreated, dto.ApiResponse[dto.LoginResponse]{
        Code:    201,
        Message: "Registration successful",
        Data:    response,
    })
}

// Logout 用户登出
func (h *AuthHandler) Logout(c *gin.Context) {
    if err := h.authService.Logout(c.Request.Context()); err != nil {
        c.JSON(http.StatusInternalServerError, dto.ApiResponse[any]{
            Code:    500,
            Message: err.Error(),
        })
        return
    }

    c.JSON(http.StatusOK, dto.ApiResponse[map[string]bool]{
        Code:    200,
        Message: "Logout successful",
        Data:    map[string]bool{"success": true},
    })
}

// GetUserInfo 获取当前用户信息
func (h *AuthHandler) GetUserInfo(c *gin.Context) {
    userID, exists := c.Get("userID")
    if !exists {
        c.JSON(http.StatusUnauthorized, dto.ApiResponse[any]{
            Code:    401,
            Message: "Unauthorized",
        })
        return
    }

    user, err := h.authService.GetCurrentUser(c.Request.Context(), userID.(int))
    if err != nil {
        c.JSON(http.StatusUnauthorized, dto.ApiResponse[any]{
            Code:    401,
            Message: err.Error(),
        })
        return
    }

    c.JSON(http.StatusOK, dto.ApiResponse[dto.UserDTO]{
        Code:    200,
        Message: "success",
        Data:    user,
    })
}

// UpdateUserInfo 更新用户信息
func (h *AuthHandler) UpdateUserInfo(c *gin.Context) {
    var req dto.UserDTO
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    userID, _ := c.Get("userID")
    updatedUser, err := h.authService.UpdateUserInfo(c.Request.Context(), userID.(int), req)
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    c.JSON(http.StatusOK, dto.ApiResponse[dto.UserDTO]{
        Code:    200,
        Message: "User info updated successfully",
        Data:    updatedUser,
    })
}

// ChangePassword 修改密码
func (h *AuthHandler) ChangePassword(c *gin.Context) {
    var req dto.ChangePasswordRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    userID, _ := c.Get("userID")
    result, err := h.authService.ChangePassword(c.Request.Context(), userID.(int), req)
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    c.JSON(http.StatusOK, dto.ApiResponse[map[string]interface{}]{
        Code:    200,
        Message: "Password changed successfully",
        Data:    result,
    })
}

// SendVerifyCode 发送验证码
func (h *AuthHandler) SendVerifyCode(c *gin.Context) {
    var req dto.SendVerifyCodeRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    if err := h.authService.SendVerifyCode(c.Request.Context(), req); err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    c.JSON(http.StatusOK, dto.ApiResponse[map[string]bool]{
        Code:    200,
        Message: "Verification code sent successfully",
        Data:    map[string]bool{"success": true},
    })
}

// ResetPassword 重置密码
func (h *AuthHandler) ResetPassword(c *gin.Context) {
    var req dto.ResetPasswordRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    if err := h.authService.ResetPassword(c.Request.Context(), req); err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    c.JSON(http.StatusOK, dto.ApiResponse[map[string]bool]{
        Code:    200,
        Message: "Password reset successfully",
        Data:    map[string]bool{"success": true},
    })
}

// MerchantLogin 商家登录
func (h *AuthHandler) MerchantLogin(c *gin.Context) {
    var req dto.LoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    response, err := h.authService.MerchantLogin(c.Request.Context(), req)
    if err != nil {
        c.JSON(http.StatusUnauthorized, dto.ApiResponse[any]{
            Code:    401,
            Message: err.Error(),
        })
        return
    }

    c.JSON(http.StatusOK, dto.ApiResponse[dto.LoginResponse]{
        Code:    200,
        Message: "Merchant login successful",
        Data:    response,
    })
}

// MerchantRegister 商家注册
func (h *AuthHandler) MerchantRegister(c *gin.Context) {
    var req dto.MerchantRegisterRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    response, err := h.authService.MerchantRegister(c.Request.Context(), req)
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    c.JSON(http.StatusCreated, dto.ApiResponse[map[string]string]{
        Code:    201,
        Message: "Merchant registration successful",
        Data:    response,
    })
}

// AdminLogin 管理员登录
func (h *AuthHandler) AdminLogin(c *gin.Context) {
    var req dto.LoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    response, err := h.authService.AdminLogin(c.Request.Context(), req)
    if err != nil {
        c.JSON(http.StatusUnauthorized, dto.ApiResponse[any]{
            Code:    401,
            Message: err.Error(),
        })
        return
    }

    c.JSON(http.StatusOK, dto.ApiResponse[dto.LoginResponse]{
        Code:    200,
        Message: "Admin login successful",
        Data:    response,
    })
}

// AdminRegister 管理员注册
func (h *AuthHandler) AdminRegister(c *gin.Context) {
    var req dto.AdminRegisterRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    response, err := h.authService.AdminRegister(c.Request.Context(), req)
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
            Code:    400,
            Message: err.Error(),
        })
        return
    }

    c.JSON(http.StatusCreated, dto.ApiResponse[map[string]string]{
        Code:    201,
        Message: "Admin registration successful",
        Data:    response,
    })
}
```

### 6.4 Service 接口定义

```go
package service

import (
    "context"
    "petshop/internal/dto"
)

type AuthService interface {
    Login(ctx context.Context, req dto.LoginRequest) (dto.LoginResponse, error)
    Register(ctx context.Context, req dto.RegisterRequest) (dto.LoginResponse, error)
    Logout(ctx context.Context) error
    GetCurrentUser(ctx context.Context, userID int) (dto.UserDTO, error)
    UpdateUserInfo(ctx context.Context, userID int, req dto.UserDTO) (dto.UserDTO, error)
    ChangePassword(ctx context.Context, userID int, req dto.ChangePasswordRequest) (map[string]interface{}, error)
    SendVerifyCode(ctx context.Context, req dto.SendVerifyCodeRequest) error
    ResetPassword(ctx context.Context, req dto.ResetPasswordRequest) error
    MerchantLogin(ctx context.Context, req dto.LoginRequest) (dto.LoginResponse, error)
    MerchantRegister(ctx context.Context, req dto.MerchantRegisterRequest) (map[string]string, error)
    AdminLogin(ctx context.Context, req dto.LoginRequest) (dto.LoginResponse, error)
    AdminRegister(ctx context.Context, req dto.AdminRegisterRequest) (map[string]string, error)
}
```

---

## 附录

### A. 依赖库

Go 项目需要以下依赖：

```go
// go.mod
require (
    github.com/gin-gonic/gin v1.9.1
    github.com/golang-jwt/jwt/v5 v5.0.0
    github.com/go-playground/validator/v10 v10.15.0
    golang.org/x/crypto v0.12.0
    gorm.io/gorm v1.25.0
    gorm.io/driver/mysql v1.5.0
    github.com/redis/go-redis/v9 v9.0.0
)
```

### B. 配置示例

```yaml
# config.yaml
server:
  port: 8080
  mode: debug

database:
  host: localhost
  port: 3306
  username: root
  password: 123456
  database: cg
  charset: utf8mb4

jwt:
  secret: "your-secret-key-must-be-at-least-32-characters-long"
  expiration: 720h  # 30天

redis:
  host: localhost
  port: 6379
  password: ""
  db: 0

email:
  smtp_host: smtp.example.com
  smtp_port: 587
  username: noreply@example.com
  password: your-email-password
```

---

*文档版本: 1.0*  
*最后更新: 2026-04-25*  
*作者: PetShop Team*
