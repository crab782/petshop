# Request DTOs - Java to Go Migration Guide

## 目录

1. [DTO Overview](#dto-overview)
2. [认证相关请求DTO](#认证相关请求dto)
3. [订单相关请求DTO](#订单相关请求dto)
4. [预约相关请求DTO](#预约相关请求dto)
5. [用户相关请求DTO](#用户相关请求dto)
6. [商家相关请求DTO](#商家相关请求dto)
7. [系统相关请求DTO](#系统相关请求dto)

---

## DTO Overview

### 请求DTO约定

| 项目 | Java | Go |
|------|------|-----|
| 命名规范 | `XxxRequest` 或 `XxxRequestDTO` | `XxxRequest` |
| 验证注解 | Bean Validation (`@NotNull`, `@Size` 等) | `go-playground/validator` tags |
| JSON序列化 | Jackson (`@JsonProperty`) | `encoding/json` |
| 构建器模式 | Lombok `@Builder` 或手动Builder | 构造函数或工厂函数 |

### Go验证标签参考

```go
// 常用验证标签
validate:"required"           // 非空
validate:"min=1,max=100"     // 长度/数值范围
validate:"gte=0,lte=100"     // 大于等于/小于等于
validate:"email"             // 邮箱格式
validate:"url"               // URL格式
validate:"numeric"           // 数字
validate:"alphanum"          // 字母数字
validate:"oneof=active inactive pending"  // 枚举值
```

---

## 认证相关请求DTO

### 1. LoginRequest

用户登录请求（支持用户名/手机号登录）

**Java定义:**

```java
public class LoginRequest {
    private String username;
    private String phone;
    private String password;
    private String role;
    
    // Builder模式
    public static class Builder {
        private String username;
        private String phone;
        private String password;
        private String role;
        // ... builder methods
    }
}
```

**Go定义:**

```go
type LoginRequest struct {
    Username string `json:"username" validate:"omitempty,min=3,max=50"`
    Phone    string `json:"phone" validate:"omitempty,len=11,numeric"`
    Password string `json:"password" validate:"required,min=6,max=100"`
    Role     string `json:"role" validate:"omitempty,oneof=user merchant admin"`
}

// 自定义验证：用户名或手机号至少提供一个
func (r *LoginRequest) Validate() error {
    if r.Username == "" && r.Phone == "" {
        return errors.New("username or phone is required")
    }
    return nil
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 验证规则 | 说明 |
|--------|----------|--------|----------|------|
| username | String | string | min=3,max=50 | 用户名或邮箱 |
| phone | String | string | len=11,numeric | 手机号 |
| password | String | string | required,min=6 | 密码 |
| role | String | string | oneof=user merchant admin | 角色 |

**JSON示例:**

```json
{
  "username": "john_doe",
  "password": "password123",
  "role": "user"
}
```

```json
{
  "phone": "13800138000",
  "password": "password123",
  "role": "merchant"
}
```

---

### 2. LoginRequestDTO

简化版登录请求

**Java定义:**

```java
@Data
@Builder
public class LoginRequestDTO {
    private String username;
    private String password;
}
```

**Go定义:**

```go
type LoginRequestDTO struct {
    Username string `json:"username" validate:"required,min=3,max=50"`
    Password string `json:"password" validate:"required,min=6,max=100"`
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 验证规则 | 说明 |
|--------|----------|--------|----------|------|
| username | String | string | required,min=3,max=50 | 用户名 |
| password | String | string | required,min=6 | 密码 |

---

### 3. RegisterRequest

用户注册请求

**Java定义:**

```java
public class RegisterRequest {
    private String username;
    private String password;
    private String email;
    private String phone;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
type RegisterRequest struct {
    Username string `json:"username" validate:"required,min=3,max=50,alphanum"`
    Password string `json:"password" validate:"required,min=6,max=100"`
    Email    string `json:"email" validate:"required,email,max=100"`
    Phone    string `json:"phone" validate:"required,len=11,numeric"`
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 验证规则 | 说明 |
|--------|----------|--------|----------|------|
| username | String | string | required,min=3,max=50,alphanum | 用户名 |
| password | String | string | required,min=6 | 密码 |
| email | String | string | required,email,max=100 | 邮箱 |
| phone | String | string | required,len=11,numeric | 手机号 |

**JSON示例:**

```json
{
  "username": "john_doe",
  "password": "password123",
  "email": "john@example.com",
  "phone": "13800138000"
}
```

---

### 4. RegisterRequestDTO

简化版注册请求

**Java定义:**

```java
@Data
@Builder
public class RegisterRequestDTO {
    private String username;
    private String password;
    private String email;
    private String phone;
}
```

**Go定义:**

```go
type RegisterRequestDTO struct {
    Username string `json:"username" validate:"required,min=3,max=50"`
    Password string `json:"password" validate:"required,min=6"`
    Email    string `json:"email" validate:"required,email"`
    Phone    string `json:"phone" validate:"required,len=11,numeric"`
}
```

---

### 5. MerchantRegisterRequest

商家注册请求

**Java定义:**

```java
public class MerchantRegisterRequest {
    private String username;
    private String password;
    private String email;
    private String phone;
    private String contact_person;
    private String name;
    private String logo;
    private String address;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
type MerchantRegisterRequest struct {
    Username      string `json:"username" validate:"required,min=3,max=50"`
    Password      string `json:"password" validate:"required,min=6,max=100"`
    Email         string `json:"email" validate:"required,email,max=100"`
    Phone         string `json:"phone" validate:"required,len=11,numeric"`
    ContactPerson string `json:"contact_person" validate:"required,min=2,max=50"`
    Name          string `json:"name" validate:"required,min=2,max=100"`
    Logo          string `json:"logo" validate:"omitempty,url,max=500"`
    Address       string `json:"address" validate:"required,min=5,max=255"`
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 验证规则 | 说明 |
|--------|----------|--------|----------|------|
| username | String | string | required,min=3,max=50 | 登录用户名 |
| password | String | string | required,min=6 | 登录密码 |
| email | String | string | required,email,max=100 | 联系邮箱 |
| phone | String | string | required,len=11,numeric | 联系电话 |
| contact_person | String | string | required,min=2,max=50 | 联系人姓名 |
| name | String | string | required,min=2,max=100 | 商家名称 |
| logo | String | string | omitempty,url,max=500 | 商家Logo URL |
| address | String | string | required,min=5,max=255 | 商家地址 |

**JSON示例:**

```json
{
  "username": "pet_store_001",
  "password": "securePass123",
  "email": "contact@petstore.com",
  "phone": "13800138000",
  "contact_person": "张经理",
  "name": "爱宠之家",
  "logo": "https://example.com/logo.png",
  "address": "北京市朝阳区xxx街道xxx号"
}
```

---

### 6. AdminRegisterRequest

管理员注册请求

**Java定义:**

```java
public class AdminRegisterRequest {
    private String username;
    private String password;
    private String email;
    private String phone;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
type AdminRegisterRequest struct {
    Username string `json:"username" validate:"required,min=3,max=50"`
    Password string `json:"password" validate:"required,min=8,max=100"`
    Email    string `json:"email" validate:"required,email"`
    Phone    string `json:"phone" validate:"omitempty,len=11,numeric"`
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 验证规则 | 说明 |
|--------|----------|--------|----------|------|
| username | String | string | required,min=3,max=50 | 用户名 |
| password | String | string | required,min=8 | 密码（管理员要求更强） |
| email | String | string | required,email | 邮箱 |
| phone | String | string | omitempty,len=11,numeric | 手机号（可选） |

---

### 7. SendVerifyCodeRequest

发送验证码请求

**Java定义:**

```java
@Data
@Builder
public class SendVerifyCodeRequest {
    private String email;
}
```

**Go定义:**

```go
type SendVerifyCodeRequest struct {
    Email string `json:"email" validate:"required,email"`
}
```

---

### 8. ResetPasswordRequest

重置密码请求

**Java定义:**

```java
@Data
@Builder
public class ResetPasswordRequest {
    private String email;
    private String verifyCode;
    private String password;
}
```

**Go定义:**

```go
type ResetPasswordRequest struct {
    Email      string `json:"email" validate:"required,email"`
    VerifyCode string `json:"verifyCode" validate:"required,len=6,numeric"`
    Password   string `json:"password" validate:"required,min=6,max=100"`
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 验证规则 | 说明 |
|--------|----------|--------|----------|------|
| email | String | string | required,email | 邮箱 |
| verifyCode | String | string | required,len=6,numeric | 6位数字验证码 |
| password | String | string | required,min=6 | 新密码 |

---

### 9. ChangePasswordRequest

修改密码请求

**Java定义:**

```java
public class ChangePasswordRequest {
    private String oldPassword;
    private String newPassword;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
type ChangePasswordRequest struct {
    OldPassword string `json:"oldPassword" validate:"required"`
    NewPassword string `json:"newPassword" validate:"required,min=6,max=100,nefield=OldPassword"`
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 验证规则 | 说明 |
|--------|----------|--------|----------|------|
| oldPassword | String | string | required | 旧密码 |
| newPassword | String | string | required,min=6,nefield=OldPassword | 新密码（不能与旧密码相同） |

---

## 订单相关请求DTO

### 10. CreateOrderRequest

创建订单请求

**Java定义:**

```java
public class CreateOrderRequest {
    private List<OrderItemRequest> items;
    private Integer addressId;
    private String paymentMethod;
    private String remark;
    
    public static class OrderItemRequest {
        private Integer productId;
        private Integer quantity;
    }
}
```

**Go定义:**

```go
type CreateOrderRequest struct {
    Items         []OrderItemRequest `json:"items" validate:"required,min=1,dive"`
    AddressID     int                `json:"addressId" validate:"required,gt=0"`
    PaymentMethod string             `json:"paymentMethod" validate:"required,oneof=wechat alipay card"`
    Remark        string             `json:"remark" validate:"omitempty,max=500"`
}

type OrderItemRequest struct {
    ProductID int `json:"productId" validate:"required,gt=0"`
    Quantity  int `json:"quantity" validate:"required,gte=1,lte=99"`
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 验证规则 | 说明 |
|--------|----------|--------|----------|------|
| items | List<OrderItemRequest> | []OrderItemRequest | required,min=1 | 订单商品列表 |
| addressId | Integer | int | required,gt=0 | 收货地址ID |
| paymentMethod | String | string | required,oneof=wechat alipay card | 支付方式 |
| remark | String | string | omitempty,max=500 | 订单备注 |
| items[].productId | Integer | int | required,gt=0 | 商品ID |
| items[].quantity | Integer | int | required,gte=1,lte=99 | 购买数量 |

**JSON示例:**

```json
{
  "items": [
    {
      "productId": 1,
      "quantity": 2
    },
    {
      "productId": 3,
      "quantity": 1
    }
  ],
  "addressId": 5,
  "paymentMethod": "wechat",
  "remark": "请尽快发货"
}
```

---

### 11. PreviewOrderRequest

订单预览请求

**Java定义:**

```java
public class PreviewOrderRequest {
    private List<OrderItemRequest> items;
    
    public static class OrderItemRequest {
        private Integer productId;
        private Integer quantity;
    }
}
```

**Go定义:**

```go
type PreviewOrderRequest struct {
    Items []OrderItemRequest `json:"items" validate:"required,min=1,dive"`
}
```

---

### 12. PayOrderRequest

支付订单请求

**Java定义:**

```java
@Data
@Builder
public class PayOrderRequest {
    private String payMethod;
}
```

**Go定义:**

```go
type PayOrderRequest struct {
    PayMethod string `json:"payMethod" validate:"required,oneof=wechat alipay card"`
}
```

---

### 13. RefundOrderRequest

退款请求

**Java定义:**

```java
@Data
@Builder
public class RefundOrderRequest {
    private String reason;
}
```

**Go定义:**

```go
type RefundOrderRequest struct {
    Reason string `json:"reason" validate:"required,min=5,max=500"`
}
```

---

## 预约相关请求DTO

### 14. CreateAppointmentRequest

创建预约请求

**Java定义:**

```java
@Data
@Builder
public class CreateAppointmentRequest {
    private Integer serviceId;
    private Integer petId;
    private String appointmentTime;
    private String remark;
}
```

**Go定义:**

```go
type CreateAppointmentRequest struct {
    ServiceID       int    `json:"serviceId" validate:"required,gt=0"`
    PetID           int    `json:"petId" validate:"required,gt=0"`
    AppointmentTime string `json:"appointmentTime" validate:"required,datetime=2006-01-02 15:04:05"`
    Remark          string `json:"remark" validate:"omitempty,max=500"`
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 验证规则 | 说明 |
|--------|----------|--------|----------|------|
| serviceId | Integer | int | required,gt=0 | 服务ID |
| petId | Integer | int | required,gt=0 | 宠物ID |
| appointmentTime | String | string | required,datetime | 预约时间 |
| remark | String | string | omitempty,max=500 | 备注 |

**JSON示例:**

```json
{
  "serviceId": 1,
  "petId": 3,
  "appointmentTime": "2024-01-15 14:30:00",
  "remark": "请准备大号笼子"
}
```

---

## 用户相关请求DTO

### 15. RoleRequest

角色请求

**Java定义:**

```java
@Data
public class RoleRequest {
    private String name;
    private String description;
    private List<Integer> permissions;
}
```

**Go定义:**

```go
type RoleRequest struct {
    Name        string `json:"name" validate:"required,min=2,max=50"`
    Description string `json:"description" validate:"omitempty,max=200"`
    Permissions []int  `json:"permissions" validate:"omitempty,dive,gt=0"`
}
```

---

## 系统相关请求DTO

### 16. BatchOperationRequest

批量操作请求

**Java定义:**

```java
@Data
@Builder
public class BatchOperationRequest {
    private List<Integer> ids;
}
```

**Go定义:**

```go
type BatchOperationRequest struct {
    IDs []int `json:"ids" validate:"required,min=1,dive,gt=0"`
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 验证规则 | 说明 |
|--------|----------|--------|----------|------|
| ids | List<Integer> | []int | required,min=1,dive,gt=0 | ID列表 |

**JSON示例:**

```json
{
  "ids": [1, 2, 3, 4, 5]
}
```

---

## Go验证器初始化示例

```go
package validator

import (
    "github.com/go-playground/validator/v10"
    "en"
    "zh"
)

var validate *validator.Validate

func init() {
    validate = validator.New()
    
    // 注册中文翻译
    zhTrans := zh.New()
    uni := ut.New(zhTrans, zhTrans)
    trans, _ := uni.GetTranslator("zh")
    zhTranslations.RegisterDefaultTranslations(validate, trans)
    
    // 注册自定义验证器
    validate.RegisterValidation("datetime", validateDateTime)
}

func ValidateStruct(s interface{}) error {
    return validate.Struct(s)
}

func validateDateTime(fl validator.FieldLevel) bool {
    layout := fl.Param()
    _, err := time.Parse(layout, fl.Field().String())
    return err == nil
}
```

---

## 请求DTO汇总表

| DTO名称 | 用途 | 主要字段 |
|---------|------|----------|
| LoginRequest | 用户登录 | username/phone, password, role |
| LoginRequestDTO | 简化登录 | username, password |
| RegisterRequest | 用户注册 | username, password, email, phone |
| MerchantRegisterRequest | 商家注册 | 基础信息+商家信息 |
| AdminRegisterRequest | 管理员注册 | username, password, email |
| SendVerifyCodeRequest | 发送验证码 | email |
| ResetPasswordRequest | 重置密码 | email, verifyCode, password |
| ChangePasswordRequest | 修改密码 | oldPassword, newPassword |
| CreateOrderRequest | 创建订单 | items, addressId, paymentMethod |
| PreviewOrderRequest | 预览订单 | items |
| PayOrderRequest | 支付订单 | payMethod |
| RefundOrderRequest | 退款申请 | reason |
| CreateAppointmentRequest | 创建预约 | serviceId, petId, appointmentTime |
| RoleRequest | 角色管理 | name, description, permissions |
| BatchOperationRequest | 批量操作 | ids |
