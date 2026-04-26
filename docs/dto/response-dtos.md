# Response DTOs - Java to Go Migration Guide

## 目录

1. [DTO Overview](#dto-overview)
2. [通用响应DTO](#通用响应dto)
3. [认证相关响应DTO](#认证相关响应dto)
4. [用户相关响应DTO](#用户相关响应dto)
5. [商家相关响应DTO](#商家相关响应dto)
6. [服务相关响应DTO](#服务相关响应dto)
7. [商品相关响应DTO](#商品相关响应dto)
8. [订单相关响应DTO](#订单相关响应dto)
9. [预约相关响应DTO](#预约相关响应dto)
10. [评价相关响应DTO](#评价相关响应dto)
11. [宠物相关响应DTO](#宠物相关响应dto)
12. [地址相关响应DTO](#地址相关响应dto)
13. [收藏相关响应DTO](#收藏相关响应dto)
14. [通知相关响应DTO](#通知相关响应dto)
15. [公告相关响应DTO](#公告相关响应dto)
16. [购物车相关响应DTO](#购物车相关响应dto)
17. [统计相关响应DTO](#统计相关响应dto)
18. [支付相关响应DTO](#支付相关响应dto)
19. [搜索相关响应DTO](#搜索相关响应dto)
20. [活动相关响应DTO](#活动相关响应dto)

---

## DTO Overview

### 响应DTO约定

| 项目 | Java | Go |
|------|------|-----|
| 命名规范 | `XxxDTO` 或 `XxxResponse` | `XxxDTO` 或 `XxxResponse` |
| JSON标签 | Jackson默认/ `@JsonProperty` | `json:"field_name,omitempty"` |
| 时间格式 | `LocalDateTime` / `Date` | `time.Time` + 自定义格式化 |
| 金额类型 | `BigDecimal` | `decimal.Decimal` (shopspring/decimal) |
| 空值处理 | `null` | 使用指针或 `omitempty` |

### Go JSON标签规范

```go
// 基础类型
type ExampleDTO struct {
    ID        int       `json:"id"`                           // 必填字段
    Name      string    `json:"name,omitempty"`               // 可选字符串
    Price     float64   `json:"price"`                        // 数字
    IsActive  bool      `json:"isActive"`                     // 布尔值
    CreatedAt time.Time `json:"createdAt" format:"2006-01-02 15:04:05"` // 时间
    
    // 嵌套对象
    User      *UserDTO   `json:"user,omitempty"`              // 可能为空的嵌套对象
    Items     []ItemDTO  `json:"items,omitempty"`             // 列表
}
```

---

## 通用响应DTO

### 1. ApiResponse<T>

统一API响应包装器

**Java定义:**

```java
public class ApiResponse<T> {
    private int code;
    private String message;
    private T data;
    
    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(200, "success", data);
    }
    
    public static <T> ApiResponse<T> error(int code, String message) {
        return new ApiResponse<>(code, message, null);
    }
}
```

**Go定义:**

```go
package dto

// ApiResponse 统一API响应
type ApiResponse[T any] struct {
    Code    int    `json:"code"`
    Message string `json:"message"`
    Data    T      `json:"data,omitempty"`
}

// Success 成功响应
func Success[T any](data T) ApiResponse[T] {
    return ApiResponse[T]{
        Code:    200,
        Message: "success",
        Data:    data,
    }
}

// SuccessWithMessage 带消息的成功响应
func SuccessWithMessage[T any](message string, data T) ApiResponse[T] {
    return ApiResponse[T]{
        Code:    200,
        Message: message,
        Data:    data,
    }
}

// Error 错误响应
func Error(code int, message string) ApiResponse[any] {
    return ApiResponse[any]{
        Code:    code,
        Message: message,
        Data:    nil,
    }
}

// ErrorWithData 带数据的错误响应
func ErrorWithData[T any](code int, message string, data T) ApiResponse[T] {
    return ApiResponse[T]{
        Code:    code,
        Message: message,
        Data:    data,
    }
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 说明 |
|--------|----------|--------|------|
| code | int | int | 状态码 |
| message | String | string | 响应消息 |
| data | T | T (泛型) | 响应数据 |

**JSON示例:**

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "name": "示例数据"
  }
}
```

```json
{
  "code": 500,
  "message": "服务器内部错误",
  "data": null
}
```

---

### 2. PageResponse<T>

分页响应

**Java定义:**

```java
public class PageResponse<T> {
    private List<T> data;
    private Long total;
    private Integer page;
    private Integer pageSize;
    private Integer totalPages;
    
    public static <T> Builder<T> builder() { ... }
}
```

**Go定义:**

```go
package dto

// PageResponse 分页响应
type PageResponse[T any] struct {
    Data       []T   `json:"data"`
    Total      int64 `json:"total"`
    Page       int   `json:"page"`
    PageSize   int   `json:"pageSize"`
    TotalPages int   `json:"totalPages"`
}

// NewPageResponse 创建分页响应
func NewPageResponse[T any](data []T, total int64, page, pageSize int) PageResponse[T] {
    totalPages := int((total + int64(pageSize) - 1) / int64(pageSize))
    if totalPages < 1 {
        totalPages = 1
    }
    return PageResponse[T]{
        Data:       data,
        Total:      total,
        Page:       page,
        PageSize:   pageSize,
        TotalPages: totalPages,
    }
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 说明 |
|--------|----------|--------|------|
| data | List<T> | []T | 数据列表 |
| total | Long | int64 | 总记录数 |
| page | Integer | int | 当前页码 |
| pageSize | Integer | int | 每页大小 |
| totalPages | Integer | int | 总页数 |

**JSON示例:**

```json
{
  "data": [
    {"id": 1, "name": "Item 1"},
    {"id": 2, "name": "Item 2"}
  ],
  "total": 100,
  "page": 1,
  "pageSize": 10,
  "totalPages": 10
}
```

---

## 认证相关响应DTO

### 3. JwtResponseDTO

JWT登录响应

**Java定义:**

```java
@Data
@Builder
public class JwtResponseDTO {
    private String token;
    @Builder.Default
    private String type = "Bearer";
    private Integer id;
    private String username;
    private String email;
    private String role;
}
```

**Go定义:**

```go
package dto

// JwtResponseDTO JWT登录响应
type JwtResponseDTO struct {
    Token    string `json:"token"`
    Type     string `json:"type"`
    ID       int    `json:"id"`
    Username string `json:"username"`
    Email    string `json:"email"`
    Role     string `json:"role"`
}

// NewJwtResponse 创建JWT响应
func NewJwtResponse(token string, id int, username, email, role string) JwtResponseDTO {
    return JwtResponseDTO{
        Token:    token,
        Type:     "Bearer",
        ID:       id,
        Username: username,
        Email:    email,
        Role:     role,
    }
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 说明 |
|--------|----------|--------|------|
| token | String | string | JWT令牌 |
| type | String | string | 令牌类型，默认"Bearer" |
| id | Integer | int | 用户ID |
| username | String | string | 用户名 |
| email | String | string | 邮箱 |
| role | String | string | 角色 |

**JSON示例:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "type": "Bearer",
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "role": "user"
}
```

---

### 4. LoginResponse

登录响应（包含用户信息）

**Java定义:**

```java
@Data
@Builder
public class LoginResponse {
    private String token;
    private UserDTO user;
}
```

**Go定义:**

```go
package dto

// LoginResponse 登录响应
type LoginResponse struct {
    Token string  `json:"token"`
    User  UserDTO `json:"user"`
}
```

---

## 用户相关响应DTO

### 5. UserDTO

用户基础信息DTO

**Java定义:**

```java
public class UserDTO {
    private Integer id;
    private String username;
    private String email;
    private String phone;
    private String avatar;
    private String role;
    
    public static class UserDTOBuilder { ... }
}
```

**Go定义:**

```go
package dto

// UserDTO 用户基础信息
type UserDTO struct {
    ID       int    `json:"id"`
    Username string `json:"username"`
    Email    string `json:"email"`
    Phone    string `json:"phone,omitempty"`
    Avatar   string `json:"avatar,omitempty"`
    Role     string `json:"role"`
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 说明 |
|--------|----------|--------|------|
| id | Integer | int | 用户ID |
| username | String | string | 用户名 |
| email | String | string | 邮箱 |
| phone | String | string | 手机号 |
| avatar | String | string | 头像URL |
| role | String | string | 角色 |

---

### 6. UserDetailDTO

用户详情DTO

**Java定义:**

```java
@Data
@Builder
public class UserDetailDTO {
    private Integer id;
    private String username;
    private String email;
    private String phone;
    private String avatar;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    private List<RecentOrder> recentOrders;
    private List<RecentAppointment> recentAppointments;
    private List<RecentReview> recentReviews;
    
    @Data
    @Builder
    public static class RecentOrder {
        private Integer id;
        private String orderNo;
        private BigDecimal totalPrice;
        private String status;
        private LocalDateTime createdAt;
        private String merchantName;
    }
    
    @Data
    @Builder
    public static class RecentAppointment {
        private Integer id;
        private String serviceName;
        private String merchantName;
        private String petName;
        private LocalDateTime appointmentTime;
        private BigDecimal totalPrice;
        private String status;
        private LocalDateTime createdAt;
    }
    
    @Data
    @Builder
    public static class RecentReview {
        private Integer id;
        private String serviceName;
        private String merchantName;
        private Integer rating;
        private String comment;
        private LocalDateTime createdAt;
    }
}
```

**Go定义:**

```go
package dto

import (
    "time"
    "github.com/shopspring/decimal"
)

// UserDetailDTO 用户详情
type UserDetailDTO struct {
    ID                int                  `json:"id"`
    Username          string               `json:"username"`
    Email             string               `json:"email"`
    Phone             string               `json:"phone,omitempty"`
    Avatar            string               `json:"avatar,omitempty"`
    Status            string               `json:"status"`
    CreatedAt         time.Time            `json:"createdAt"`
    UpdatedAt         time.Time            `json:"updatedAt"`
    RecentOrders      []RecentOrder        `json:"recentOrders,omitempty"`
    RecentAppointments []RecentAppointment `json:"recentAppointments,omitempty"`
    RecentReviews     []RecentReview       `json:"recentReviews,omitempty"`
}

// RecentOrder 最近订单
type RecentOrder struct {
    ID           int             `json:"id"`
    OrderNo      string          `json:"orderNo"`
    TotalPrice   decimal.Decimal `json:"totalPrice"`
    Status       string          `json:"status"`
    CreatedAt    time.Time       `json:"createdAt"`
    MerchantName string          `json:"merchantName"`
}

// RecentAppointment 最近预约
type RecentAppointment struct {
    ID              int             `json:"id"`
    ServiceName     string          `json:"serviceName"`
    MerchantName    string          `json:"merchantName"`
    PetName         string          `json:"petName"`
    AppointmentTime time.Time       `json:"appointmentTime"`
    TotalPrice      decimal.Decimal `json:"totalPrice"`
    Status          string          `json:"status"`
    CreatedAt       time.Time       `json:"createdAt"`
}

// RecentReview 最近评价
type RecentReview struct {
    ID           int       `json:"id"`
    ServiceName  string    `json:"serviceName"`
    MerchantName string    `json:"merchantName"`
    Rating       int       `json:"rating"`
    Comment      string    `json:"comment"`
    CreatedAt    time.Time `json:"createdAt"`
}
```

---

## 商家相关响应DTO

### 7. MerchantDTO

商家基础信息DTO

**Java定义:**

```java
@Data
@Builder
public class MerchantDTO {
    private Integer id;
    private String name;
    private String logo;
    private String contact;
    private String phone;
    private String address;
    private String description;
    private Double rating;
    private Boolean isFavorited;
}
```

**Go定义:**

```go
package dto

// MerchantDTO 商家基础信息
type MerchantDTO struct {
    ID          int     `json:"id"`
    Name        string  `json:"name"`
    Logo        string  `json:"logo,omitempty"`
    Contact     string  `json:"contact,omitempty"`
    Phone       string  `json:"phone,omitempty"`
    Address     string  `json:"address,omitempty"`
    Description string  `json:"description,omitempty"`
    Rating      float64 `json:"rating"`
    IsFavorited bool    `json:"isFavorited"`
}
```

---

### 8. MerchantDetailDTO

商家详情DTO

**Java定义:**

```java
public class MerchantDetailDTO {
    private Integer id;
    private String name;
    private String contactPerson;
    private String phone;
    private String email;
    private String address;
    private String logo;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    private List<ServiceDTO> services;
    private List<ProductDTO> products;
    private List<AppointmentDTO> appointments;
    private List<ReviewDTO> reviews;
    
    private Long serviceCount;
    private Long productCount;
    private Long appointmentCount;
    private Long reviewCount;
    private Double averageRating;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
package dto

import "time"

// MerchantDetailDTO 商家详情
type MerchantDetailDTO struct {
    ID               int              `json:"id"`
    Name             string           `json:"name"`
    ContactPerson    string           `json:"contactPerson"`
    Phone            string           `json:"phone"`
    Email            string           `json:"email"`
    Address          string           `json:"address"`
    Logo             string           `json:"logo,omitempty"`
    Status           string           `json:"status"`
    CreatedAt        time.Time        `json:"createdAt"`
    UpdatedAt        time.Time        `json:"updatedAt"`
    Services         []ServiceDTO     `json:"services,omitempty"`
    Products         []ProductDTO     `json:"products,omitempty"`
    Appointments     []AppointmentDTO `json:"appointments,omitempty"`
    Reviews          []ReviewDTO      `json:"reviews,omitempty"`
    ServiceCount     int64            `json:"serviceCount"`
    ProductCount     int64            `json:"productCount"`
    AppointmentCount int64            `json:"appointmentCount"`
    ReviewCount      int64            `json:"reviewCount"`
    AverageRating    float64          `json:"averageRating"`
}
```

---

## 服务相关响应DTO

### 9. ServiceDTO

服务DTO

**Java定义:**

```java
public class ServiceDTO {
    private Integer id;
    private String name;
    private String description;
    private BigDecimal price;
    private Integer duration;
    private Integer merchantId;
    private String merchantName;
    private String category;
    private String image;
    private String status;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
package dto

import "github.com/shopspring/decimal"

// ServiceDTO 服务信息
type ServiceDTO struct {
    ID          int             `json:"id"`
    Name        string          `json:"name"`
    Description string          `json:"description,omitempty"`
    Price       decimal.Decimal `json:"price"`
    Duration    int             `json:"duration"` // 分钟
    MerchantID  int             `json:"merchantId"`
    MerchantName string         `json:"merchantName,omitempty"`
    Category    string          `json:"category,omitempty"`
    Image       string          `json:"image,omitempty"`
    Status      string          `json:"status"`
}
```

**字段映射表:**

| 字段名 | Java类型 | Go类型 | 说明 |
|--------|----------|--------|------|
| id | Integer | int | 服务ID |
| name | String | string | 服务名称 |
| description | String | string | 服务描述 |
| price | BigDecimal | decimal.Decimal | 价格 |
| duration | Integer | int | 时长（分钟） |
| merchantId | Integer | int | 商家ID |
| merchantName | String | string | 商家名称 |
| category | String | string | 分类 |
| image | String | string | 图片URL |
| status | String | string | 状态 |

---

## 商品相关响应DTO

### 10. ProductDTO

商品DTO

**Java定义:**

```java
@Data
@Builder
public class ProductDTO {
    private Integer id;
    private String name;
    private String description;
    private BigDecimal price;
    private Integer stock;
    private Integer merchantId;
    private String image;
    private String status;
    private String category;
}
```

**Go定义:**

```go
package dto

import "github.com/shopspring/decimal"

// ProductDTO 商品信息
type ProductDTO struct {
    ID          int             `json:"id"`
    Name        string          `json:"name"`
    Description string          `json:"description,omitempty"`
    Price       decimal.Decimal `json:"price"`
    Stock       int             `json:"stock"`
    MerchantID  int             `json:"merchantId"`
    Image       string          `json:"image,omitempty"`
    Status      string          `json:"status"`
    Category    string          `json:"category,omitempty"`
}
```

---

## 订单相关响应DTO

### 11. OrderDTO

订单详情DTO

**Java定义:**

```java
public class OrderDTO {
    private Integer id;
    private String orderNo;
    private String status;
    private LocalDateTime createTime;
    private LocalDateTime payTime;
    private LocalDateTime shipTime;
    private LocalDateTime completeTime;
    private LocalDateTime cancelTime;
    private BigDecimal totalPrice;
    private BigDecimal freight;
    private String payMethod;
    private String remark;
    private List<OrderItemDTO> items;
    private OrderAddressDTO address;
    private List<OrderTimelineItemDTO> timeline;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
package dto

import (
    "time"
    "github.com/shopspring/decimal"
)

// OrderDTO 订单详情
type OrderDTO struct {
    ID           int                   `json:"id"`
    OrderNo      string                `json:"orderNo"`
    Status       string                `json:"status"`
    CreateTime   time.Time             `json:"createTime"`
    PayTime      *time.Time            `json:"payTime,omitempty"`
    ShipTime     *time.Time            `json:"shipTime,omitempty"`
    CompleteTime *time.Time            `json:"completeTime,omitempty"`
    CancelTime   *time.Time            `json:"cancelTime,omitempty"`
    TotalPrice   decimal.Decimal       `json:"totalPrice"`
    Freight      decimal.Decimal       `json:"freight"`
    PayMethod    string                `json:"payMethod,omitempty"`
    Remark       string                `json:"remark,omitempty"`
    Items        []OrderItemDTO        `json:"items"`
    Address      *OrderAddressDTO      `json:"address,omitempty"`
    Timeline     []OrderTimelineItemDTO `json:"timeline,omitempty"`
}
```

---

### 12. ProductOrderDTO

商品订单DTO（简化版）

**Java定义:**

```java
@Data
@Builder
public class ProductOrderDTO {
    private Integer id;
    private String productName;
    private String merchantName;
    private Integer quantity;
    private BigDecimal totalPrice;
    private String status;
    private String orderTime;
}
```

**Go定义:**

```go
package dto

import "github.com/shopspring/decimal"

// ProductOrderDTO 商品订单
type ProductOrderDTO struct {
    ID           int             `json:"id"`
    ProductName  string          `json:"productName"`
    MerchantName string          `json:"merchantName"`
    Quantity     int             `json:"quantity"`
    TotalPrice   decimal.Decimal `json:"totalPrice"`
    Status       string          `json:"status"`
    OrderTime    string          `json:"orderTime"`
}
```

---

### 13. OrderItemDTO

订单商品项DTO

**Java定义:**

```java
@Data
@Builder
public class OrderItemDTO {
    private Integer id;
    private Integer productId;
    private String productName;
    private String productImage;
    private BigDecimal price;
    private Integer quantity;
    private BigDecimal subtotal;
}
```

**Go定义:**

```go
package dto

import "github.com/shopspring/decimal"

// OrderItemDTO 订单商品项
type OrderItemDTO struct {
    ID           int             `json:"id"`
    ProductID    int             `json:"productId"`
    ProductName  string          `json:"productName"`
    ProductImage string          `json:"productImage,omitempty"`
    Price        decimal.Decimal `json:"price"`
    Quantity     int             `json:"quantity"`
    Subtotal     decimal.Decimal `json:"subtotal"`
}
```

---

### 14. OrderAddressDTO

订单地址DTO

**Java定义:**

```java
@Data
@Builder
public class OrderAddressDTO {
    private String name;
    private String phone;
    private String address;
}
```

**Go定义:**

```go
package dto

// OrderAddressDTO 订单地址
type OrderAddressDTO struct {
    Name    string `json:"name"`
    Phone   string `json:"phone"`
    Address string `json:"address"`
}
```

---

### 15. OrderTimelineItemDTO

订单时间线DTO

**Java定义:**

```java
public class OrderTimelineItemDTO {
    private String status;
    private String time;
    private String description;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
package dto

// OrderTimelineItemDTO 订单时间线
type OrderTimelineItemDTO struct {
    Status      string `json:"status"`
    Time        string `json:"time"`
    Description string `json:"description"`
}
```

---

### 16. OrderPreviewDTO

订单预览DTO

**Java定义:**

```java
@Data
@Builder
public class OrderPreviewDTO {
    private java.util.List<OrderPreviewItemDTO> items;
    private BigDecimal productTotal;
    private BigDecimal shippingFee;
    private BigDecimal discount;
    private BigDecimal totalAmount;
}
```

**Go定义:**

```go
package dto

import "github.com/shopspring/decimal"

// OrderPreviewDTO 订单预览
type OrderPreviewDTO struct {
    Items       []OrderPreviewItemDTO `json:"items"`
    ProductTotal decimal.Decimal      `json:"productTotal"`
    ShippingFee  decimal.Decimal      `json:"shippingFee"`
    Discount     decimal.Decimal      `json:"discount"`
    TotalAmount  decimal.Decimal      `json:"totalAmount"`
}
```

---

### 17. OrderPreviewItemDTO

订单预览商品项DTO

**Java定义:**

```java
public class OrderPreviewItemDTO {
    private Integer productId;
    private String productName;
    private String productImage;
    private BigDecimal price;
    private Integer quantity;
    private BigDecimal subtotal;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
package dto

import "github.com/shopspring/decimal"

// OrderPreviewItemDTO 订单预览商品项
type OrderPreviewItemDTO struct {
    ProductID    int             `json:"productId"`
    ProductName  string          `json:"productName"`
    ProductImage string          `json:"productImage,omitempty"`
    Price        decimal.Decimal `json:"price"`
    Quantity     int             `json:"quantity"`
    Subtotal     decimal.Decimal `json:"subtotal"`
}
```

---

### 18. CreateOrderResponse

创建订单响应

**Java定义:**

```java
public class CreateOrderResponse {
    private Integer orderId;
    private String orderNo;
}
```

**Go定义:**

```go
package dto

// CreateOrderResponse 创建订单响应
type CreateOrderResponse struct {
    OrderID int    `json:"orderId"`
    OrderNo string `json:"orderNo"`
}
```

---

## 预约相关响应DTO

### 19. AppointmentDTO

预约DTO

**Java定义:**

```java
@Data
@Builder
public class AppointmentDTO {
    private Integer id;
    private Integer userId;
    private Integer serviceId;
    private Integer merchantId;
    private String serviceName;
    private String merchantName;
    private LocalDateTime appointmentTime;
    private String status;
    private String remark;
    private BigDecimal totalPrice;
    private Integer petId;
    private String petName;
    private String petType;
    private String merchantPhone;
    private String merchantAddress;
    private BigDecimal servicePrice;
    private Integer serviceDuration;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
```

**Go定义:**

```go
package dto

import (
    "time"
    "github.com/shopspring/decimal"
)

// AppointmentDTO 预约信息
type AppointmentDTO struct {
    ID              int             `json:"id"`
    UserID          int             `json:"userId"`
    ServiceID       int             `json:"serviceId"`
    MerchantID      int             `json:"merchantId"`
    ServiceName     string          `json:"serviceName"`
    MerchantName    string          `json:"merchantName"`
    AppointmentTime time.Time       `json:"appointmentTime"`
    Status          string          `json:"status"`
    Remark          string          `json:"remark,omitempty"`
    TotalPrice      decimal.Decimal `json:"totalPrice"`
    PetID           int             `json:"petId"`
    PetName         string          `json:"petName"`
    PetType         string          `json:"petType,omitempty"`
    MerchantPhone   string          `json:"merchantPhone,omitempty"`
    MerchantAddress string          `json:"merchantAddress,omitempty"`
    ServicePrice    decimal.Decimal `json:"servicePrice"`
    ServiceDuration int             `json:"serviceDuration"`
    CreatedAt       time.Time       `json:"createdAt"`
    UpdatedAt       time.Time       `json:"updatedAt"`
}
```

---

## 评价相关响应DTO

### 20. ReviewDTO

评价DTO

**Java定义:**

```java
public class ReviewDTO {
    private Integer id;
    private Integer userId;
    private String userName;
    private Integer merchantId;
    private Integer serviceId;
    private Integer appointmentId;
    private Integer rating;
    private String comment;
    private LocalDateTime createTime;
    private String serviceName;
    private String merchantName;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
package dto

import "time"

// ReviewDTO 评价信息
type ReviewDTO struct {
    ID            int       `json:"id"`
    UserID        int       `json:"userId"`
    UserName      string    `json:"userName"`
    MerchantID    int       `json:"merchantId"`
    ServiceID     int       `json:"serviceId"`
    AppointmentID int       `json:"appointmentId"`
    Rating        int       `json:"rating"`
    Comment       string    `json:"comment"`
    CreateTime    time.Time `json:"createTime"`
    ServiceName   string    `json:"serviceName,omitempty"`
    MerchantName  string    `json:"merchantName,omitempty"`
}
```

---

## 宠物相关响应DTO

### 21. PetDTO

宠物DTO

**Java定义:**

```java
@Data
@Builder
public class PetDTO {
    private Integer id;
    private String name;
    private String type;
    private String breed;
    private Integer age;
    private String gender;
    private String avatar;
    private String description;
    private Double weight;
    private String bodyType;
    private String furColor;
    private String personality;
    private Integer userId;
}
```

**Go定义:**

```go
package dto

// PetDTO 宠物信息
type PetDTO struct {
    ID          int     `json:"id"`
    Name        string  `json:"name"`
    Type        string  `json:"type"`
    Breed       string  `json:"breed,omitempty"`
    Age         int     `json:"age"`
    Gender      string  `json:"gender"`
    Avatar      string  `json:"avatar,omitempty"`
    Description string  `json:"description,omitempty"`
    Weight      float64 `json:"weight,omitempty"`
    BodyType    string  `json:"bodyType,omitempty"`
    FurColor    string  `json:"furColor,omitempty"`
    Personality string  `json:"personality,omitempty"`
    UserID      int     `json:"userId"`
}
```

---

## 地址相关响应DTO

### 22. AddressDTO

地址DTO

**Java定义:**

```java
@Data
@Builder
public class AddressDTO {
    private Integer id;
    private Integer userId;
    private String contactName;
    private String phone;
    private String province;
    private String city;
    private String district;
    private String detailAddress;
    private Boolean isDefault;
}
```

**Go定义:**

```go
package dto

// AddressDTO 地址信息
type AddressDTO struct {
    ID            int    `json:"id"`
    UserID        int    `json:"userId"`
    ContactName   string `json:"contactName"`
    Phone         string `json:"phone"`
    Province      string `json:"province"`
    City          string `json:"city"`
    District      string `json:"district"`
    DetailAddress string `json:"detailAddress"`
    IsDefault     bool   `json:"isDefault"`
}
```

---

## 收藏相关响应DTO

### 23. FavoriteDTO

收藏商家DTO

**Java定义:**

```java
@Data
@Builder
public class FavoriteDTO {
    private Integer id;
    private Integer userId;
    private Integer merchantId;
    private LocalDateTime createTime;
    private String merchantName;
    private String merchantLogo;
    private String merchantAddress;
    private String merchantPhone;
}
```

**Go定义:**

```go
package dto

import "time"

// FavoriteDTO 收藏商家
type FavoriteDTO struct {
    ID              int       `json:"id"`
    UserID          int       `json:"userId"`
    MerchantID      int       `json:"merchantId"`
    CreateTime      time.Time `json:"createTime"`
    MerchantName    string    `json:"merchantName"`
    MerchantLogo    string    `json:"merchantLogo,omitempty"`
    MerchantAddress string    `json:"merchantAddress,omitempty"`
    MerchantPhone   string    `json:"merchantPhone,omitempty"`
}
```

---

### 24. FavoriteServiceDTO

收藏服务DTO

**Java定义:**

```java
public class FavoriteServiceDTO {
    private Integer id;
    private Integer serviceId;
    private String serviceName;
    private String serviceImage;
    private BigDecimal servicePrice;
    private Integer serviceDuration;
    private Integer merchantId;
    private String merchantName;
    private String createdAt;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
package dto

import "github.com/shopspring/decimal"

// FavoriteServiceDTO 收藏服务
type FavoriteServiceDTO struct {
    ID              int             `json:"id"`
    ServiceID       int             `json:"serviceId"`
    ServiceName     string          `json:"serviceName"`
    ServiceImage    string          `json:"serviceImage,omitempty"`
    ServicePrice    decimal.Decimal `json:"servicePrice"`
    ServiceDuration int             `json:"serviceDuration"`
    MerchantID      int             `json:"merchantId"`
    MerchantName    string          `json:"merchantName"`
    CreatedAt       string          `json:"createdAt"`
}
```

---

### 25. FavoriteProductDTO

收藏商品DTO

**Java定义:**

```java
public class FavoriteProductDTO {
    private Integer id;
    private Integer productId;
    private String productName;
    private String productImage;
    private BigDecimal productPrice;
    private Integer merchantId;
    private String merchantName;
    private String createdAt;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
package dto

import "github.com/shopspring/decimal"

// FavoriteProductDTO 收藏商品
type FavoriteProductDTO struct {
    ID           int             `json:"id"`
    ProductID    int             `json:"productId"`
    ProductName  string          `json:"productName"`
    ProductImage string          `json:"productImage,omitempty"`
    ProductPrice decimal.Decimal `json:"productPrice"`
    MerchantID   int             `json:"merchantId"`
    MerchantName string          `json:"merchantName"`
    CreatedAt    string          `json:"createdAt"`
}
```

---

## 通知相关响应DTO

### 26. NotificationDTO

通知DTO

**Java定义:**

```java
public class NotificationDTO {
    private Integer id;
    private String type;
    private String title;
    private String summary;
    private String content;
    private Boolean isRead;
    private LocalDateTime createTime;
    
    public static class Builder { ... }
}
```

**Go定义:**

```go
package dto

import "time"

// NotificationDTO 通知信息
type NotificationDTO struct {
    ID        int       `json:"id"`
    Type      string    `json:"type"`
    Title     string    `json:"title"`
    Summary   string    `json:"summary,omitempty"`
    Content   string    `json:"content,omitempty"`
    IsRead    bool      `json:"isRead"`
    CreateTime time.Time `json:"createTime"`
}
```

---

## 公告相关响应DTO

### 27. AnnouncementDTO

公告DTO

**Java定义:**

```java
@Data
@Builder
public class AnnouncementDTO {
    private Integer id;
    private String title;
    private String content;
    private String status;
    private LocalDateTime publishTime;
}
```

**Go定义:**

```go
package dto

import "time"

// AnnouncementDTO 公告信息
type AnnouncementDTO struct {
    ID          int       `json:"id"`
    Title       string    `json:"title"`
    Content     string    `json:"content"`
    Status      string    `json:"status"`
    PublishTime time.Time `json:"publishTime,omitempty"`
}
```

---

## 购物车相关响应DTO

### 28. CartDTO

购物车DTO

**Java定义:**

```java
@Data
@Builder
public class CartDTO {
    private Integer id;
    private Integer productId;
    private String productName;
    private String productImage;
    private BigDecimal price;
    private Integer quantity;
    private Integer merchantId;
    private String merchantName;
}
```

**Go定义:**

```go
package dto

import "github.com/shopspring/decimal"

// CartDTO 购物车项
type CartDTO struct {
    ID           int             `json:"id"`
    ProductID    int             `json:"productId"`
    ProductName  string          `json:"productName"`
    ProductImage string          `json:"productImage,omitempty"`
    Price        decimal.Decimal `json:"price"`
    Quantity     int             `json:"quantity"`
    MerchantID   int             `json:"merchantId"`
    MerchantName string          `json:"merchantName"`
}
```

---

## 统计相关响应DTO

### 29. DashboardStatsDTO

仪表盘统计DTO

**Java定义:**

```java
@Data
@Builder
public class DashboardStatsDTO {
    private long userCount;
    private long merchantCount;
    private long orderCount;
    private long serviceCount;
}
```

**Go定义:**

```go
package dto

// DashboardStatsDTO 仪表盘统计
type DashboardStatsDTO struct {
    UserCount    int64 `json:"userCount"`
    MerchantCount int64 `json:"merchantCount"`
    OrderCount   int64 `json:"orderCount"`
    ServiceCount int64 `json:"serviceCount"`
}
```

---

### 30. HomeStatsDTO

首页统计DTO

**Java定义:**

```java
public class HomeStatsDTO {
    private long petCount;
    private long pendingAppointments;
    private long reviewCount;
}
```

**Go定义:**

```go
package dto

// HomeStatsDTO 首页统计
type HomeStatsDTO struct {
    PetCount           int64 `json:"petCount"`
    PendingAppointments int64 `json:"pendingAppointments"`
    ReviewCount        int64 `json:"reviewCount"`
}
```

---

## 支付相关响应DTO

### 31. PayResponse

支付响应DTO

**Java定义:**

```java
@Data
@Builder
public class PayResponse {
    private Integer payId;
    private String qrCodeUrl;
    private String redirectUrl;
    private LocalDateTime expireTime;
}
```

**Go定义:**

```go
package dto

import "time"

// PayResponse 支付响应
type PayResponse struct {
    PayID       int       `json:"payId"`
    QRCodeURL   string    `json:"qrCodeUrl,omitempty"`
    RedirectURL string    `json:"redirectUrl,omitempty"`
    ExpireTime  time.Time `json:"expireTime"`
}
```

---

### 32. PayStatusResponse

支付状态响应DTO

**Java定义:**

```java
@Data
@Builder
public class PayStatusResponse {
    private Integer orderId;
    private String payStatus;
    private LocalDateTime payTime;
    private String transactionId;
}
```

**Go定义:**

```go
package dto

import "time"

// PayStatusResponse 支付状态响应
type PayStatusResponse struct {
    OrderID       int        `json:"orderId"`
    PayStatus     string     `json:"payStatus"`
    PayTime       *time.Time `json:"payTime,omitempty"`
    TransactionID string     `json:"transactionId,omitempty"`
}
```

---

## 搜索相关响应DTO

### 33. SearchSuggestionsDTO

搜索建议DTO

**Java定义:**

```java
@Data
@Builder
public class SearchSuggestionsDTO {
    private List<ServiceDTO> services;
    private List<ProductDTO> products;
    private List<MerchantDTO> merchants;
}
```

**Go定义:**

```go
package dto

// SearchSuggestionsDTO 搜索建议
type SearchSuggestionsDTO struct {
    Services  []ServiceDTO  `json:"services,omitempty"`
    Products  []ProductDTO  `json:"products,omitempty"`
    Merchants []MerchantDTO `json:"merchants,omitempty"`
}
```

---

### 34. HotKeywordDTO

热门搜索关键词DTO

**Java定义:**

```java
@Data
@Builder
public class HotKeywordDTO {
    private String keyword;
    private Long count;
}
```

**Go定义:**

```go
package dto

// HotKeywordDTO 热门搜索关键词
type HotKeywordDTO struct {
    Keyword string `json:"keyword"`
    Count   int64  `json:"count"`
}
```

---

## 活动相关响应DTO

### 35. ActivityDTO

活动DTO

**Java定义:**

```java
@Data
@Builder
public class ActivityDTO {
    private Integer id;
    private String type;
    private String title;
    private String time;
    private String status;
    private String statusColor;
    private Integer relatedId;
}
```

**Go定义:**

```go
package dto

// ActivityDTO 活动信息
type ActivityDTO struct {
    ID        int    `json:"id"`
    Type      string `json:"type"`
    Title     string `json:"title"`
    Time      string `json:"time"`
    Status    string `json:"status"`
    StatusColor string `json:"statusColor,omitempty"`
    RelatedID int    `json:"relatedId,omitempty"`
}
```

---

### 36. UserPurchasedServiceDTO

用户已购买服务DTO

**Java定义:**

```java
@Data
@Builder
public class UserPurchasedServiceDTO {
    private Integer id;
    private String name;
    private String merchant;
    private Integer merchantId;
    private BigDecimal price;
    private LocalDateTime purchaseDate;
    private LocalDateTime expiryDate;
    private String status;
    private String category;
    private Integer serviceId;
}
```

**Go定义:**

```go
package dto

import (
    "time"
    "github.com/shopspring/decimal"
)

// UserPurchasedServiceDTO 用户已购买服务
type UserPurchasedServiceDTO struct {
    ID           int             `json:"id"`
    Name         string          `json:"name"`
    Merchant     string          `json:"merchant"`
    MerchantID   int             `json:"merchantId"`
    Price        decimal.Decimal `json:"price"`
    PurchaseDate time.Time       `json:"purchaseDate"`
    ExpiryDate   *time.Time      `json:"expiryDate,omitempty"`
    Status       string          `json:"status"`
    Category     string          `json:"category,omitempty"`
    ServiceID    int             `json:"serviceId"`
}
```

---

## 响应DTO汇总表

| DTO名称 | 用途 | 关键字段 |
|---------|------|----------|
| ApiResponse<T> | 统一响应包装 | code, message, data |
| PageResponse<T> | 分页响应 | data, total, page, pageSize |
| JwtResponseDTO | JWT登录响应 | token, type, user info |
| LoginResponse | 登录响应 | token, user |
| UserDTO | 用户基础信息 | id, username, email, role |
| UserDetailDTO | 用户详情 | 基础信息+最近活动 |
| MerchantDTO | 商家基础信息 | id, name, rating, isFavorited |
| MerchantDetailDTO | 商家详情 | 基础信息+服务/商品/评价列表 |
| ServiceDTO | 服务信息 | id, name, price, duration |
| ProductDTO | 商品信息 | id, name, price, stock |
| OrderDTO | 订单详情 | 完整订单信息+时间线 |
| ProductOrderDTO | 简化订单 | id, name, price, status |
| OrderItemDTO | 订单商品项 | product info, price, quantity |
| OrderAddressDTO | 订单地址 | name, phone, address |
| OrderTimelineItemDTO | 订单时间线 | status, time, description |
| OrderPreviewDTO | 订单预览 | items, totals |
| OrderPreviewItemDTO | 预览商品项 | product info, subtotal |
| CreateOrderResponse | 创建订单响应 | orderId, orderNo |
| AppointmentDTO | 预约信息 | service, pet, time, status |
| ReviewDTO | 评价信息 | rating, comment, user info |
| PetDTO | 宠物信息 | name, type, breed, age |
| AddressDTO | 地址信息 | contact, phone, full address |
| FavoriteDTO | 收藏商家 | merchant info |
| FavoriteServiceDTO | 收藏服务 | service info |
| FavoriteProductDTO | 收藏商品 | product info |
| NotificationDTO | 通知信息 | type, title, content, isRead |
| AnnouncementDTO | 公告信息 | title, content, publishTime |
| CartDTO | 购物车项 | product info, quantity |
| DashboardStatsDTO | 仪表盘统计 | user, merchant, order counts |
| HomeStatsDTO | 首页统计 | pet, appointment, review counts |
| PayResponse | 支付响应 | qrCode, redirectUrl, expireTime |
| PayStatusResponse | 支付状态 | status, payTime, transactionId |
| SearchSuggestionsDTO | 搜索建议 | services, products, merchants |
| HotKeywordDTO | 热门关键词 | keyword, count |
| ActivityDTO | 活动信息 | type, title, status |
| UserPurchasedServiceDTO | 已购服务 | service info, purchaseDate |
