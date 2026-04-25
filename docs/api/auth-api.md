# 认证模块 API文档

## 概述
本文档包含认证模块的所有API接口定义，用于指导Go语言版本的实现。

## 接口列表

### 1. 用户登录

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/login | PostMapping | 使用手机号和密码登录 | 请求体: LoginRequest | ResponseEntity<ApiResponse<LoginResponse>> |

### 2. 用户注册

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/register | PostMapping | 注册新用户账号，手机号必填且唯一，用户名和邮箱可选 | 请求体: RegisterRequest | ResponseEntity<ApiResponse<LoginResponse>> |

### 3. 用户登出

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/logout | PostMapping | 退出登录 | 无 | ResponseEntity<ApiResponse<Map<String, Boolean>>> |

### 4. 获取当前用户信息

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/userinfo | GetMapping | 获取已登录用户的详细信息 | 无 | ResponseEntity<ApiResponse<UserDTO>> |

### 5. 更新用户信息

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/userinfo | PutMapping | 更新当前用户的个人信息 | 请求体: UserDTO | ResponseEntity<ApiResponse<UserDTO>> |

### 6. 修改密码

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/password | PutMapping | 修改当前用户的密码 | 请求体: ChangePasswordRequest | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 7. 发送验证码

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/sendVerifyCode | PostMapping | 发送邮箱验证码用于密码重置 | 请求体: SendVerifyCodeRequest | ResponseEntity<ApiResponse<Map<String, Boolean>>> |

### 8. 重置密码

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/resetPassword | PostMapping | 使用验证码重置密码 | 请求体: ResetPasswordRequest | ResponseEntity<ApiResponse<Map<String, Boolean>>> |

### 9. 商家登录

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/merchant/login | PostMapping | 商家使用手机号/邮箱和密码登录 | 请求体: LoginRequest | ResponseEntity<ApiResponse<LoginResponse>> |

### 10. 管理员登录

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/admin/login | PostMapping | 管理员使用用户名和密码登录 | 请求体: LoginRequest | ResponseEntity<ApiResponse<LoginResponse>> |

### 11. 商家注册

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/merchant/register | PostMapping | 注册新商家账号，手机号必填且唯一，邮箱可选 | 请求体: MerchantRegisterRequest | ResponseEntity<ApiResponse<Map<String, String>>> |

### 12. 管理员注册

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/auth/admin/register | PostMapping | 注册新管理员账号 | 请求体: AdminRegisterRequest | ResponseEntity<ApiResponse<Map<String, String>>> |


## 技术实现要点
- 使用标准HTTP方法
- 响应格式统一为JSON
- 错误处理遵循HTTP状态码规范
- 支持Go语言标准库实现
- 认证机制：JWT token
- 权限控制：基于角色的访问控制

生成时间: 2026-04-25 23:36:07