# 用户模块 API 文档 (User API Documentation)

> **Java to Go 迁移参考文档**  
> 本文档详细描述了用户端所有 API 接口，用于指导从 Java Spring Boot 到 Go 的迁移实现。

---

## 目录

1. [API 概述](#api-概述)
2. [DTO 定义](#dto-定义)
3. [个人资料管理](#个人资料管理)
4. [首页统计](#首页统计)
5. [宠物管理](#宠物管理)
6. [预约管理](#预约管理)
7. [订单管理](#订单管理)
8. [地址管理](#地址管理)
9. [评价管理](#评价管理)
10. [收藏管理](#收藏管理)
11. [通知管理](#通知管理)
12. [购物车管理](#购物车管理)
13. [我的服务](#我的服务)

---

## API 概述

### 基础信息

| 项目 | 说明 |
|------|------|
| **基础路径** | `/api/user` |
| **认证方式** | JWT Token (Bearer Token) |
| **Content-Type** | `application/json` |
| **响应格式** | 统一使用 `ApiResponse<T>` 包装 |

### 通用响应结构

```go
// ApiResponse 统一响应结构
type ApiResponse[T any] struct {
    Code    int    `json:"code"`    // 状态码: 200成功, 400请求错误, 401未授权, 404未找到, 500服务器错误
    Message string `json:"message"` // 提示信息
    Data    T      `json:"data"`    // 响应数据
}

// PageResponse 分页响应结构
type PageResponse[T any] struct {
    List      []T   `json:"list"`       // 数据列表
    Total     int64 `json:"total"`      // 总记录数
    Page      int   `json:"page"`       // 当前页码
    PageSize  int   `json:"pageSize"`   // 每页大小
    TotalPage int   `json:"totalPage"`  // 总页数
}
```

### HTTP 状态码

| 状态码 | 含义 | 使用场景 |
|--------|------|----------|
| 200 | OK | 请求成功 |
| 201 | Created | 资源创建成功 |
| 204 | No Content | 删除成功，无返回内容 |
| 400 | Bad Request | 请求参数错误 |
| 401 | Unauthorized | 未认证或Token过期 |
| 403 | Forbidden | 无权限访问 |
| 404 | Not Found | 资源不存在 |
| 409 | Conflict | 资源冲突（如重复收藏） |
| 500 | Internal Server Error | 服务器内部错误 |

---

## DTO 定义

### 用户相关 DTO

```go
// UserDTO 用户基础信息
type UserDTO struct {
    ID       int    `json:"id"`
    Username string `json:"username"`
    Email    string `json:"email"`
    Phone    string `json:"phone"`
    Avatar   string `json:"avatar"`
    Role     string `json:"role"`
}

// UserDetailDTO 用户详细信息
type UserDetailDTO struct {
    ID                int                `json:"id"`
    Username          string             `json:"username"`
    Email             string             `json:"email"`
    Phone             string             `json:"phone"`
    Avatar            string             `json:"avatar"`
    Status            string             `json:"status"`
    CreatedAt         time.Time          `json:"createdAt"`
    UpdatedAt         time.Time          `json:"updatedAt"`
    RecentOrders      []RecentOrder      `json:"recentOrders"`
    RecentAppointments []RecentAppointment `json:"recentAppointments"`
    RecentReviews     []RecentReview     `json:"recentReviews"`
}

type RecentOrder struct {
    ID           int       `json:"id"`
    OrderNo      string    `json:"orderNo"`
    TotalPrice   float64   `json:"totalPrice"`
    Status       string    `json:"status"`
    CreatedAt    time.Time `json:"createdAt"`
    MerchantName string    `json:"merchantName"`
}

type RecentAppointment struct {
    ID              int       `json:"id"`
    ServiceName     string    `json:"serviceName"`
    MerchantName    string    `json:"merchantName"`
    PetName         string    `json:"petName"`
    AppointmentTime time.Time `json:"appointmentTime"`
    TotalPrice      float64   `json:"totalPrice"`
    Status          string    `json:"status"`
    CreatedAt       time.Time `json:"createdAt"`
}

type RecentReview struct {
    ID           int       `json:"id"`
    ServiceName  string    `json:"serviceName"`
    MerchantName string    `json:"merchantName"`
    Rating       int       `json:"rating"`
    Comment      string    `json:"comment"`
    CreatedAt    time.Time `json:"createdAt"`
}
```

### 宠物相关 DTO

```go
// PetDTO 宠物信息
type PetDTO struct {
    ID          int     `json:"id"`
    Name        string  `json:"name"`
    Type        string  `json:"type"`        // 宠物类型: dog, cat, etc.
    Breed       string  `json:"breed"`       // 品种
    Age         int     `json:"age"`
    Gender      string  `json:"gender"`      // male/female
    Avatar      string  `json:"avatar"`
    Description string  `json:"description"`
    Weight      float64 `json:"weight"`
    BodyType    string  `json:"bodyType"`
    FurColor    string  `json:"furColor"`
    Personality string  `json:"personality"`
    UserID      int     `json:"userId"`
}
```

### 预约相关 DTO

```go
// AppointmentDTO 预约信息
type AppointmentDTO struct {
    ID              int       `json:"id"`
    UserID          int       `json:"userId"`
    ServiceID       int       `json:"serviceId"`
    MerchantID      int       `json:"merchantId"`
    ServiceName     string    `json:"serviceName"`
    MerchantName    string    `json:"merchantName"`
    AppointmentTime time.Time `json:"appointmentTime"`
    Status          string    `json:"status"`          // pending, confirmed, completed, cancelled
    Remark          string    `json:"remark"`
    TotalPrice      float64   `json:"totalPrice"`
    PetID           int       `json:"petId"`
    PetName         string    `json:"petName"`
    PetType         string    `json:"petType"`
    MerchantPhone   string    `json:"merchantPhone"`
    MerchantAddress string    `json:"merchantAddress"`
    ServicePrice    float64   `json:"servicePrice"`
    ServiceDuration int       `json:"serviceDuration"`
    CreatedAt       time.Time `json:"createdAt"`
    UpdatedAt       time.Time `json:"updatedAt"`
}

// CreateAppointmentRequest 创建预约请求
type CreateAppointmentRequest struct {
    ServiceID       int    `json:"serviceId" binding:"required"`
    PetID           int    `json:"petId" binding:"required"`
    AppointmentTime string `json:"appointmentTime" binding:"required"` // ISO 8601格式
    Remark          string `json:"remark"`
}
```

### 订单相关 DTO

```go
// OrderDTO 订单信息
type OrderDTO struct {
    ID           int                  `json:"id"`
    OrderNo      string               `json:"orderNo"`
    Status       string               `json:"status"`       // pending, paid, shipped, completed, cancelled
    CreateTime   time.Time            `json:"createTime"`
    PayTime      *time.Time           `json:"payTime"`
    ShipTime     *time.Time           `json:"shipTime"`
    CompleteTime *time.Time           `json:"completeTime"`
    CancelTime   *time.Time           `json:"cancelTime"`
    TotalPrice   float64              `json:"totalPrice"`
    Freight      float64              `json:"freight"`
    PayMethod    string               `json:"payMethod"`
    Remark       string               `json:"remark"`
    Items        []OrderItemDTO       `json:"items"`
    Address      OrderAddressDTO      `json:"address"`
    Timeline     []OrderTimelineItemDTO `json:"timeline"`
}

// OrderItemDTO 订单商品项
type OrderItemDTO struct {
    ID           int     `json:"id"`
    ProductID    int     `json:"productId"`
    ProductName  string  `json:"productName"`
    ProductImage string  `json:"productImage"`
    Price        float64 `json:"price"`
    Quantity     int     `json:"quantity"`
    Subtotal     float64 `json:"subtotal"`
}

// OrderAddressDTO 订单地址
type OrderAddressDTO struct {
    Name    string `json:"name"`
    Phone   string `json:"phone"`
    Address string `json:"address"`
}

// OrderTimelineItemDTO 订单时间线
type OrderTimelineItemDTO struct {
    Status      string `json:"status"`
    Time        string `json:"time"`
    Description string `json:"description"`
}

// CreateOrderRequest 创建订单请求
type CreateOrderRequest struct {
    Items         []OrderItemRequest `json:"items" binding:"required,min=1"`
    AddressID     int                `json:"addressId" binding:"required"`
    PaymentMethod string             `json:"paymentMethod" binding:"required"`
    Remark        string             `json:"remark"`
}

type OrderItemRequest struct {
    ProductID int `json:"productId" binding:"required"`
    Quantity  int `json:"quantity" binding:"required,min=1"`
}

// PreviewOrderRequest 预览订单请求
type PreviewOrderRequest struct {
    Items []OrderItemRequest `json:"items" binding:"required,min=1"`
}

// OrderPreviewDTO 订单预览
type OrderPreviewDTO struct {
    Items        []OrderPreviewItemDTO `json:"items"`
    ProductTotal float64               `json:"productTotal"`
    ShippingFee  float64               `json:"shippingFee"`
    Discount     float64               `json:"discount"`
    TotalAmount  float64               `json:"totalAmount"`
}

// OrderPreviewItemDTO 预览订单项
type OrderPreviewItemDTO struct {
    ProductID    int     `json:"productId"`
    ProductName  string  `json:"productName"`
    ProductImage string  `json:"productImage"`
    Price        float64 `json:"price"`
    Quantity     int     `json:"quantity"`
    Subtotal     float64 `json:"subtotal"`
}

// CreateOrderResponse 创建订单响应
type CreateOrderResponse struct {
    OrderID int    `json:"orderId"`
    OrderNo string `json:"orderNo"`
}

// PayOrderRequest 支付请求
type PayOrderRequest struct {
    PayMethod string `json:"payMethod" binding:"required"` // wechat, alipay, card
}

// PayResponse 支付响应
type PayResponse struct {
    PayID      int       `json:"payId"`
    QRCodeURL  string    `json:"qrCodeUrl"`
    RedirectURL string   `json:"redirectUrl"`
    ExpireTime time.Time `json:"expireTime"`
}

// PayStatusResponse 支付状态响应
type PayStatusResponse struct {
    OrderID       int        `json:"orderId"`
    PayStatus     string     `json:"payStatus"`     // pending, paying, success, failed
    PayTime       *time.Time `json:"payTime"`
    TransactionID string     `json:"transactionId"`
}

// RefundOrderRequest 退款请求
type RefundOrderRequest struct {
    Reason string `json:"reason" binding:"required"`
}
```

### 地址相关 DTO

```go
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

### 评价相关 DTO

```go
// ReviewDTO 评价信息
type ReviewDTO struct {
    ID            int       `json:"id"`
    UserID        int       `json:"userId"`
    UserName      string    `json:"userName"`
    MerchantID    int       `json:"merchantId"`
    ServiceID     int       `json:"serviceId"`
    AppointmentID int       `json:"appointmentId"`
    Rating        int       `json:"rating"`        // 1-5
    Comment       string    `json:"comment"`
    CreateTime    time.Time `json:"createTime"`
    ServiceName   string    `json:"serviceName"`
    MerchantName  string    `json:"merchantName"`
}

// CreateReviewRequest 创建评价请求
type CreateReviewRequest struct {
    AppointmentID int    `json:"appointmentId" binding:"required"`
    Rating        int    `json:"rating" binding:"required,min=1,max=5"`
    Comment       string `json:"comment"`
}

// UpdateReviewRequest 更新评价请求
type UpdateReviewRequest struct {
    Rating  *int    `json:"rating,omitempty"` // 1-5
    Comment *string `json:"comment,omitempty"`
}
```

### 收藏相关 DTO

```go
// FavoriteDTO 商家收藏
type FavoriteDTO struct {
    ID              int       `json:"id"`
    UserID          int       `json:"userId"`
    MerchantID      int       `json:"merchantId"`
    CreateTime      time.Time `json:"createTime"`
    MerchantName    string    `json:"merchantName"`
    MerchantLogo    string    `json:"merchantLogo"`
    MerchantAddress string    `json:"merchantAddress"`
    MerchantPhone   string    `json:"merchantPhone"`
}

// FavoriteServiceDTO 服务收藏
type FavoriteServiceDTO struct {
    ID              int     `json:"id"`
    ServiceID       int     `json:"serviceId"`
    ServiceName     string  `json:"serviceName"`
    ServiceImage    string  `json:"serviceImage"`
    ServicePrice    float64 `json:"servicePrice"`
    ServiceDuration int     `json:"serviceDuration"`
    MerchantID      int     `json:"merchantId"`
    MerchantName    string  `json:"merchantName"`
    CreatedAt       string  `json:"createdAt"`
}

// FavoriteProductDTO 商品收藏
type FavoriteProductDTO struct {
    ID           int     `json:"id"`
    ProductID    int     `json:"productId"`
    ProductName  string  `json:"productName"`
    ProductImage string  `json:"productImage"`
    ProductPrice float64 `json:"productPrice"`
    MerchantID   int     `json:"merchantId"`
    MerchantName string  `json:"merchantName"`
    CreatedAt    string  `json:"createdAt"`
}

// AddFavoriteRequest 添加收藏请求
type AddFavoriteRequest struct {
    MerchantID int `json:"merchantId"` // 商家收藏
    ServiceID  int `json:"serviceId"`  // 服务收藏
    ProductID  int `json:"productId"`  // 商品收藏
}

// FavoriteStatusResponse 收藏状态响应
type FavoriteStatusResponse struct {
    Favorited bool `json:"favorited"`
}
```

### 通知相关 DTO

```go
// NotificationDTO 通知信息
type NotificationDTO struct {
    ID        int       `json:"id"`
    Type      string    `json:"type"`      // order, appointment, system, review
    Title     string    `json:"title"`
    Summary   string    `json:"summary"`
    Content   string    `json:"content"`
    IsRead    bool      `json:"isRead"`
    CreateTime time.Time `json:"createTime"`
}

// UnreadCountResponse 未读数量响应
type UnreadCountResponse struct {
    Total     int64 `json:"total"`
    Order     int64 `json:"order"`
    Appointment int64 `json:"appointment"`
    System    int64 `json:"system"`
}

// BatchOperationRequest 批量操作请求
type BatchOperationRequest struct {
    IDs []int `json:"ids" binding:"required,min=1"`
}
```

### 购物车相关 DTO

```go
// CartDTO 购物车项
type CartDTO struct {
    ID           int     `json:"id"`
    ProductID    int     `json:"productId"`
    ProductName  string  `json:"productName"`
    ProductImage string  `json:"productImage"`
    Price        float64 `json:"price"`
    Quantity     int     `json:"quantity"`
    MerchantID   int     `json:"merchantId"`
    MerchantName string  `json:"merchantName"`
}

// CartItemRequest 购物车操作请求
type CartItemRequest struct {
    ProductID int `json:"productId" binding:"required"`
    Quantity  int `json:"quantity" binding:"required,min=1"`
}

// UpdateCartRequest 更新购物车请求
type UpdateCartRequest struct {
    Quantity int `json:"quantity" binding:"required,min=0"` // 0表示删除
}
```

### 首页统计相关 DTO

```go
// HomeStatsDTO 首页统计数据
type HomeStatsDTO struct {
    PetCount           int64 `json:"petCount"`
    PendingAppointments int64 `json:"pendingAppointments"`
    ReviewCount        int64 `json:"reviewCount"`
}

// ActivityDTO 活动记录
type ActivityDTO struct {
    ID         int    `json:"id"`
    Type       string `json:"type"`       // appointment, order, review
    Title      string `json:"title"`
    Time       string `json:"time"`
    Status     string `json:"status"`
    StatusColor string `json:"statusColor"`
    RelatedID  int    `json:"relatedId"`
}

// UserPurchasedServiceDTO 已购买服务
type UserPurchasedServiceDTO struct {
    ID          int       `json:"id"`
    Name        string    `json:"name"`
    Merchant    string    `json:"merchant"`
    MerchantID  int       `json:"merchantId"`
    Price       float64   `json:"price"`
    PurchaseDate time.Time `json:"purchaseDate"`
    ExpiryDate  time.Time `json:"expiryDate"`
    Status      string    `json:"status"`      // active, used, expired
    Category    string    `json:"category"`
    ServiceID   int       `json:"serviceId"`
}
```

---

## 个人资料管理

### 1. 获取个人资料

获取当前登录用户的个人资料信息。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/profile` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

无

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 用户ID |
| username | string | 用户名 |
| email | string | 邮箱 |
| phone | string | 手机号 |
| avatar | string | 头像URL |
| role | string | 角色: user |

#### 成功响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "username": "张三",
    "email": "zhangsan@example.com",
    "phone": "13800138000",
    "avatar": "https://example.com/avatar.jpg",
    "role": "user"
  }
}
```

#### Go Handler 实现参考

```go
func (h *UserHandler) GetProfile(c *gin.Context) {
    userID := c.GetInt("userID") // 从JWT中获取
    
    user, err := h.userService.GetByID(userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, ApiResponse[any]{
            Code:    500,
            Message: "获取用户信息失败",
        })
        return
    }
    
    c.JSON(http.StatusOK, ApiResponse[*UserDTO]{
        Code:    200,
        Message: "success",
        Data:    user,
    })
}
```

---

### 2. 更新个人资料

更新当前用户的个人资料信息。

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/profile` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| username | string | 否 | 用户名 | 长度1-50 |
| email | string | 否 | 邮箱 | 邮箱格式 |
| phone | string | 否 | 手机号 | 手机号格式 |
| avatar | string | 否 | 头像URL | URL格式 |

> **注意**: 密码字段不会被更新，需要在专门的密码修改接口处理。

#### 请求示例

```json
{
  "username": "张三",
  "email": "zhangsan@example.com",
  "phone": "13800138000",
  "avatar": "https://example.com/new-avatar.jpg"
}
```

#### 响应结构

返回更新后的完整用户信息。

#### 成功响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "username": "张三",
    "email": "zhangsan@example.com",
    "phone": "13800138000",
    "avatar": "https://example.com/new-avatar.jpg",
    "role": "user"
  }
}
```

#### 错误响应

| HTTP状态码 | 错误码 | 说明 |
|------------|--------|------|
| 400 | 400 | 请求参数验证失败 |
| 401 | 401 | 未授权访问 |
| 500 | 500 | 服务器内部错误 |

#### Go Handler 实现参考

```go
func (h *UserHandler) UpdateProfile(c *gin.Context) {
    userID := c.GetInt("userID")
    
    var req UserDTO
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{
            Code:    400,
            Message: "请求参数错误: " + err.Error(),
        })
        return
    }
    
    req.ID = userID
    updated, err := h.userService.Update(&req)
    if err != nil {
        c.JSON(http.StatusInternalServerError, ApiResponse[any]{
            Code:    500,
            Message: "更新失败: " + err.Error(),
        })
        return
    }
    
    c.JSON(http.StatusOK, ApiResponse[*UserDTO]{
        Code:    200,
        Message: "success",
        Data:    updated,
    })
}
```

---

## 首页统计

### 3. 获取首页统计数据

获取用户首页的统计信息，包括宠物数量、待处理预约数、评价数量。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/home/stats` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

无

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| petCount | int64 | 宠物数量 |
| pendingAppointments | int64 | 待处理预约数量 |
| reviewCount | int64 | 评价数量 |

#### 成功响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "petCount": 3,
    "pendingAppointments": 2,
    "reviewCount": 5
  }
}
```

#### 业务逻辑

1. 查询当前用户的宠物总数
2. 查询状态为 `pending` 的预约数量
3. 查询用户发布的评价总数

#### Go Handler 实现参考

```go
func (h *UserHandler) GetHomeStats(c *gin.Context) {
    userID := c.GetInt("userID")
    
    stats, err := h.userHomeService.GetHomeStats(userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, ApiResponse[any]{
            Code:    500,
            Message: "获取统计数据失败",
        })
        return
    }
    
    c.JSON(http.StatusOK, ApiResponse[*HomeStatsDTO]{
        Code:    200,
        Message: "success",
        Data:    stats,
    })
}
```

---

### 4. 获取最近活动

获取用户最近的活动记录，包括预约、订单、评价等。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/home/activities` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数 (Query)

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| limit | int | 否 | 10 | 返回记录数量限制 |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 活动ID |
| type | string | 活动类型: appointment, order, review |
| title | string | 活动标题 |
| time | string | 活动时间 |
| status | string | 状态 |
| statusColor | string | 状态颜色标识 |
| relatedId | int | 关联记录ID |

#### 成功响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "type": "appointment",
      "title": "预约了宠物洗澡服务",
      "time": "2024-01-15 14:30",
      "status": "待确认",
      "statusColor": "warning",
      "relatedId": 123
    },
    {
      "id": 2,
      "type": "order",
      "title": "购买了宠物食品",
      "time": "2024-01-14 10:00",
      "status": "已完成",
      "statusColor": "success",
      "relatedId": 456
    }
  ]
}
```

#### Go Handler 实现参考

```go
func (h *UserHandler) GetRecentActivities(c *gin.Context) {
    userID := c.GetInt("userID")
    limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
    
    activities, err := h.userHomeService.GetRecentActivities(userID, limit)
    if err != nil {
        c.JSON(http.StatusInternalServerError, ApiResponse[any]{
            Code:    500,
            Message: "获取活动记录失败",
        })
        return
    }
    
    c.JSON(http.StatusOK, ApiResponse[[]ActivityDTO]{
        Code:    200,
        Message: "success",
        Data:    activities,
    })
}
```

---

## 宠物管理

### 5. 获取宠物列表

获取当前用户的所有宠物列表。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/pets` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

无

#### 响应结构

返回 `PetDTO` 数组。

#### 成功响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "小白",
      "type": "dog",
      "breed": "金毛",
      "age": 3,
      "gender": "male",
      "avatar": "https://example.com/pet1.jpg",
      "description": "很乖的金毛",
      "weight": 25.5,
      "bodyType": "中型",
      "furColor": "金色",
      "personality": "温顺",
      "userId": 1
    }
  ]
}
```

#### Go Handler 实现参考

```go
func (h *PetHandler) GetPets(c *gin.Context) {
    userID := c.GetInt("userID")
    
    pets, err := h.petService.FindByUserID(userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, ApiResponse[any]{
            Code:    500,
            Message: "获取宠物列表失败",
        })
        return
    }
    
    c.JSON(http.StatusOK, ApiResponse[[]PetDTO]{
        Code:    200,
        Message: "success",
        Data:    pets,
    })
}
```

---

### 6. 添加宠物

添加一个新的宠物信息。

| 属性 | 值 |
|------|-----|
| **接口路径** | `POST /api/user/pets` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| name | string | 是 | 宠物名称 | 长度1-50 |
| type | string | 是 | 宠物类型 | dog, cat, bird, etc. |
| breed | string | 否 | 品种 | 长度1-50 |
| age | int | 是 | 年龄 | >= 0 |
| gender | string | 是 | 性别 | male/female |
| avatar | string | 否 | 头像URL | URL格式 |
| description | string | 否 | 描述 | 长度0-500 |
| weight | float64 | 否 | 体重(kg) | >= 0 |
| bodyType | string | 否 | 体型 | 小型/中型/大型 |
| furColor | string | 否 | 毛色 | 长度1-20 |
| personality | string | 否 | 性格特点 | 长度0-100 |

#### 请求示例

```json
{
  "name": "小白",
  "type": "dog",
  "breed": "金毛",
  "age": 3,
  "gender": "male",
  "avatar": "https://example.com/pet.jpg",
  "description": "很乖的金毛",
  "weight": 25.5,
  "bodyType": "中型",
  "furColor": "金色",
  "personality": "温顺友好"
}
```

#### 成功响应示例

```json
{
  "code": 201,
  "message": "success",
  "data": {
    "id": 1,
    "name": "小白",
    "type": "dog",
    "breed": "金毛",
    "age": 3,
    "gender": "male",
    "avatar": "https://example.com/pet.jpg",
    "description": "很乖的金毛",
    "weight": 25.5,
    "bodyType": "中型",
    "furColor": "金色",
    "personality": "温顺友好",
    "userId": 1
  }
}
```

#### Go Handler 实现参考

```go
func (h *PetHandler) AddPet(c *gin.Context) {
    userID := c.GetInt("userID")
    
    var req PetDTO
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{
            Code:    400,
            Message: "请求参数错误: " + err.Error(),
        })
        return
    }
    
    req.UserID = userID
    pet, err := h.petService.Create(&req)
    if err != nil {
        c.JSON(http.StatusInternalServerError, ApiResponse[any]{
            Code:    500,
            Message: "添加宠物失败: " + err.Error(),
        })
        return
    }
    
    c.JSON(http.StatusCreated, ApiResponse[*PetDTO]{
        Code:    201,
        Message: "success",
        Data:    pet,
    })
}
```

---

### 7. 更新宠物信息

更新指定宠物的信息。

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/pets/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 宠物ID |

#### 请求参数

与添加宠物相同，所有字段可选。

#### 响应结构

返回更新后的完整宠物信息。

#### 错误响应

| HTTP状态码 | 说明 |
|------------|------|
| 404 | 宠物不存在或不属于当前用户 |

#### Go Handler 实现参考

```go
func (h *PetHandler) UpdatePet(c *gin.Context) {
    userID := c.GetInt("userID")
    petID, _ := strconv.Atoi(c.Param("id"))
    
    // 验证宠物所有权
    existingPet, err := h.petService.FindByID(petID)
    if err != nil || existingPet.UserID != userID {
        c.JSON(http.StatusNotFound, ApiResponse[any]{
            Code:    404,
            Message: "宠物不存在",
        })
        return
    }
    
    var req PetDTO
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, ApiResponse[any]{
            Code:    400,
            Message: "请求参数错误: " + err.Error(),
        })
        return
    }
    
    req.ID = petID
    req.UserID = userID
    pet, err := h.petService.Update(&req)
    if err != nil {
        c.JSON(http.StatusInternalServerError, ApiResponse[any]{
            Code:    500,
            Message: "更新宠物失败: " + err.Error(),
        })
        return
    }
    
    c.JSON(http.StatusOK, ApiResponse[*PetDTO]{
        Code:    200,
        Message: "success",
        Data:    pet,
    })
}
```

---

### 8. 删除宠物

删除指定的宠物信息。

| 属性 | 值 |
|------|-----|
| **接口路径** | `DELETE /api/user/pets/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 宠物ID |

#### 响应

成功返回 HTTP 204 (No Content)。

#### 错误响应

| HTTP状态码 | 说明 |
|------------|------|
| 404 | 宠物不存在或不属于当前用户 |

#### Go Handler 实现参考

```go
func (h *PetHandler) DeletePet(c *gin.Context) {
    userID := c.GetInt("userID")
    petID, _ := strconv.Atoi(c.Param("id"))
    
    // 验证宠物所有权
    existingPet, err := h.petService.FindByID(petID)
    if err != nil || existingPet.UserID != userID {
        c.JSON(http.StatusNotFound, ApiResponse[any]{
            Code:    404,
            Message: "宠物不存在",
        })
        return
    }
    
    if err := h.petService.Delete(petID); err != nil {
        c.JSON(http.StatusInternalServerError, ApiResponse[any]{
            Code:    500,
            Message: "删除宠物失败: " + err.Error(),
        })
        return
    }
    
    c.Status(http.StatusNoContent)
}
```

---

### 9. 获取宠物详情

获取指定宠物的详细信息。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/pets/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 宠物ID |

#### 响应结构

返回 `PetDTO`。

#### 错误响应

| HTTP状态码 | 说明 |
|------------|------|
| 404 | 宠物不存在或不属于当前用户 |

---

## 预约管理

### 10. 获取预约列表

获取当前用户的预约列表，支持筛选和分页。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/appointments` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数 (Query)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 否 | 状态筛选: pending, confirmed, completed, cancelled |
| keyword | string | 否 | 关键词搜索（服务名称、商家名称） |
| startDate | datetime | 否 | 开始日期 (ISO 8601格式) |
| endDate | datetime | 否 | 结束日期 (ISO 8601格式) |
| page | int | 否 | 页码，默认0 |
| pageSize | int | 否 | 每页大小，默认10 |

#### 响应结构

```go
type AppointmentListResponse struct {
    List     []AppointmentDTO `json:"list"`
    Total    int64            `json:"total"`
    Page     int              `json:"page"`
    PageSize int              `json:"pageSize"`
}
```

#### 成功响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [
      {
        "id": 1,
        "serviceId": 10,
        "merchantId": 5,
        "serviceName": "宠物洗澡",
        "merchantName": "爱心宠物店",
        "appointmentTime": "2024-01-20T14:00:00",
        "status": "confirmed",
        "remark": "请温柔对待",
        "totalPrice": 80.00,
        "petId": 1,
        "petName": "小白",
        "petType": "dog",
        "merchantPhone": "13800138001",
        "merchantAddress": "北京市朝阳区xxx",
        "servicePrice": 80.00,
        "serviceDuration": 60,
        "createdAt": "2024-01-15T10:00:00",
        "updatedAt": "2024-01-15T10:30:00"
      }
    ],
    "total": 10,
    "page": 0,
    "pageSize": 10
  }
}
```

#### Go Handler 实现参考

```go
func (h *AppointmentHandler) GetAppointments(c *gin.Context) {
    userID := c.GetInt("userID")
    
    // 解析查询参数
    status := c.Query("status")
    keyword := c.Query("keyword")
    startDate := c.Query("startDate")
    endDate := c.Query("endDate")
    page, _ := strconv.Atoi(c.DefaultQuery("page", "0"))
    pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "10"))
    
    result, err := h.appointmentService.FindByUserIDWithFilters(
        userID, status, keyword, startDate, endDate, page, pageSize,
    )
    if err != nil {
        c.JSON(http.StatusInternalServerError, ApiResponse[any]{
            Code:    500,
            Message: "获取预约列表失败",
        })
        return
    }
    
    c.JSON(http.StatusOK, ApiResponse[map[string]any]{
        Code:    200,
        Message: "success",
        Data:    result,
    })
}
```

---

### 11. 获取预约详情

获取指定预约的详细信息。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/appointments/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 预约ID |

#### 响应结构

返回 `AppointmentDTO`。

#### 错误响应

| HTTP状态码 | 说明 |
|------------|------|
| 404 | 预约不存在或不属于当前用户 |

---

### 12. 创建预约

创建一个新的服务预约。

| 属性 | 值 |
|------|-----|
| **接口路径** | `POST /api/user/appointments` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| serviceId | int | 是 | 服务ID | > 0 |
| petId | int | 是 | 宠物ID | > 0，必须属于当前用户 |
| appointmentTime | string | 是 | 预约时间 | ISO 8601格式 |
| remark | string | 否 | 备注 | 长度0-500 |

#### 请求示例

```json
{
  "serviceId": 10,
  "petId": 1,
  "appointmentTime": "2024-01-20T14:00:00",
  "remark": "请温柔对待，狗狗有点怕生"
}
```

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 创建的预约ID |
| success | bool | 是否成功 |

#### 成功响应示例

```json
{
  "id": 123,
  "success": true
}
```

#### 错误响应

| HTTP状态码 | 错误信息 | 说明 |
|------------|----------|------|
| 400 | Service not found | 服务不存在 |
| 400 | Pet not found or does not belong to user | 宠物不存在或不属于当前用户 |
| 400 | Invalid appointment time format | 时间格式错误 |

#### 业务逻辑

1. 验证服务是否存在
2. 验证宠物是否存在且属于当前用户
3. 解析并验证预约时间格式
4. 创建预约记录，状态默认为 `pending`
5. 返回预约ID

#### Go Handler 实现参考

```go
func (h *AppointmentHandler) CreateAppointment(c *gin.Context) {
    userID := c.GetInt("userID")
    
    var req CreateAppointmentRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    // 验证服务
    service, err := h.serviceService.FindByID(req.ServiceID)
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Service not found"})
        return
    }
    
    // 验证宠物
    pet, err := h.petService.FindByID(req.PetID)
    if err != nil || pet.UserID != userID {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Pet not found or does not belong to user"})
        return
    }
    
    // 解析时间
    appointmentTime, err := time.Parse(time.RFC3339, req.AppointmentTime)
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid appointment time format"})
        return
    }
    
    // 创建预约
    appointment, err := h.appointmentService.Create(userID, service, pet, appointmentTime, req.Remark)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusCreated, gin.H{
        "id": appointment.ID,
        "success": true,
    })
}
```

---

### 13. 取消预约

取消指定的预约。

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/appointments/{id}/cancel` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 预约ID |

#### 响应

成功返回 HTTP 200。

#### 错误响应

| HTTP状态码 | 说明 |
|------------|------|
| 404 | 预约不存在或无法取消 |

#### 业务逻辑

- 只能取消状态为 `pending` 或 `confirmed` 的预约
- 取消后状态变为 `cancelled`

---

### 14. 获取预约统计

获取当前用户的预约统计数据。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/appointments/stats` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| pending | int64 | 待处理数量 |
| confirmed | int64 | 已确认数量 |
| completed | int64 | 已完成数量 |
| cancelled | int64 | 已取消数量 |

#### 成功响应示例

```json
{
  "pending": 2,
  "confirmed": 3,
  "completed": 10,
  "cancelled": 1
}
```

---

## 订单管理

### 15. 获取订单列表

获取当前用户的商品订单列表。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/orders` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数 (Query)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 否 | 状态: pending, paid, shipped, completed, cancelled |
| keyword | string | 否 | 关键词搜索 |
| startDate | datetime | 否 | 开始日期 |
| endDate | datetime | 否 | 结束日期 |
| page | int | 否 | 页码，默认1 |
| pageSize | int | 否 | 每页大小，默认10 |

#### 响应结构

返回 `PageResponse<OrderDTO>`。

#### 成功响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [
      {
        "id": 1,
        "orderNo": "ORDER202401150001",
        "status": "paid",
        "createTime": "2024-01-15T10:00:00",
        "payTime": "2024-01-15T10:05:00",
        "totalPrice": 299.00,
        "freight": 10.00,
        "payMethod": "wechat",
        "items": [
          {
            "id": 1,
            "productId": 10,
            "productName": "宠物狗粮",
            "productImage": "https://example.com/dog-food.jpg",
            "price": 149.00,
            "quantity": 2,
            "subtotal": 298.00
          }
        ],
        "address": {
          "name": "张三",
          "phone": "13800138000",
          "address": "北京市朝阳区xxx街道xxx号"
        },
        "timeline": [
          {
            "status": "订单创建",
            "time": "2024-01-15 10:00",
            "description": "订单已创建，等待付款"
          },
          {
            "status": "已付款",
            "time": "2024-01-15 10:05",
            "description": "订单已付款，等待发货"
          }
        ]
      }
    ],
    "total": 20,
    "page": 1,
    "pageSize": 10,
    "totalPage": 2
  }
}
```

---

### 16. 获取订单详情

获取指定订单的详细信息。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/orders/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 订单ID |

#### 响应结构

返回 `OrderDTO`。

---

### 17. 创建订单

创建一个新的商品订单。

| 属性 | 值 |
|------|-----|
| **接口路径** | `POST /api/user/orders` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| items | array | 是 | 商品列表 |
| items[].productId | int | 是 | 商品ID |
| items[].quantity | int | 是 | 数量，>=1 |
| addressId | int | 是 | 收货地址ID |
| paymentMethod | string | 是 | 支付方式: wechat, alipay, card |
| remark | string | 否 | 订单备注 |

#### 请求示例

```json
{
  "items": [
    {
      "productId": 10,
      "quantity": 2
    },
    {
      "productId": 15,
      "quantity": 1
    }
  ],
  "addressId": 5,
  "paymentMethod": "wechat",
  "remark": "请尽快发货"
}
```

#### 响应结构

返回 `CreateOrderResponse`。

#### 成功响应示例

```json
{
  "orderId": 123,
  "orderNo": "ORDER202401150001"
}
```

---

### 18. 预览订单

预览订单金额，不实际创建订单。

| 属性 | 值 |
|------|-----|
| **接口路径** | `POST /api/user/orders/preview` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| items | array | 是 | 商品列表 |
| items[].productId | int | 是 | 商品ID |
| items[].quantity | int | 是 | 数量 |

#### 响应结构

返回 `OrderPreviewDTO`。

#### 成功响应示例

```json
{
  "items": [
    {
      "productId": 10,
      "productName": "宠物狗粮",
      "productImage": "https://example.com/dog-food.jpg",
      "price": 149.00,
      "quantity": 2,
      "subtotal": 298.00
    }
  ],
  "productTotal": 298.00,
  "shippingFee": 10.00,
  "discount": 0.00,
  "totalAmount": 308.00
}
```

---

### 19. 支付订单

对指定订单进行支付。

| 属性 | 值 |
|------|-----|
| **接口路径** | `POST /api/user/orders/{id}/pay` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 订单ID |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| payMethod | string | 是 | 支付方式: wechat, alipay, card |

#### 响应结构

返回 `PayResponse`。

#### 成功响应示例

```json
{
  "payId": 456,
  "qrCodeUrl": "https://api.example.com/pay/qrcode/456",
  "redirectUrl": "https://pay.example.com/order/456",
  "expireTime": "2024-01-15T10:15:00"
}
```

---

### 20. 查询支付状态

查询订单的支付状态。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/orders/{id}/pay/status` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 订单ID |

#### 响应结构

返回 `PayStatusResponse`。

#### 成功响应示例

```json
{
  "orderId": 123,
  "payStatus": "success",
  "payTime": "2024-01-15T10:05:00",
  "transactionId": "WX202401150001"
}
```

---

### 21. 取消订单

取消指定的订单。

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/orders/{id}/cancel` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 订单ID |

#### 响应

成功返回 HTTP 200。

---

### 22. 申请退款

对已支付的订单申请退款。

| 属性 | 值 |
|------|-----|
| **接口路径** | `POST /api/user/orders/{id}/refund` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 订单ID |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| reason | string | 是 | 退款原因 |

---

### 23. 确认收货

确认收到订单商品。

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/orders/{id}/confirm` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 订单ID |

---

### 24. 删除订单

删除指定的订单（仅支持已取消或已完成订单）。

| 属性 | 值 |
|------|-----|
| **接口路径** | `DELETE /api/user/orders/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 订单ID |

#### 响应

成功返回 HTTP 204。

---

### 25. 批量取消订单

批量取消多个订单。

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/orders/batch-cancel` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| ids | array[int] | 是 | 订单ID列表 |

#### 请求示例

```json
{
  "ids": [1, 2, 3]
}
```

---

### 26. 批量删除订单

批量删除多个订单。

| 属性 | 值 |
|------|-----|
| **接口路径** | `DELETE /api/user/orders/batch-delete` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| ids | array[int] | 是 | 订单ID列表 |

---

## 我的服务

### 27. 获取已购买服务

获取用户已购买的服务列表。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/services` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数 (Query)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 否 | 状态: active, used, expired |
| keyword | string | 否 | 关键词搜索 |
| page | int | 否 | 页码，默认0 |
| pageSize | int | 否 | 每页大小，默认10 |

#### 响应结构

返回包含 `UserPurchasedServiceDTO` 列表的分页数据。

#### 成功响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [
      {
        "id": 1,
        "name": "宠物洗澡服务",
        "merchant": "爱心宠物店",
        "merchantId": 5,
        "price": 80.00,
        "purchaseDate": "2024-01-15T10:00:00",
        "expiryDate": "2024-07-15T10:00:00",
        "status": "active",
        "category": "grooming",
        "serviceId": 10
      }
    ],
    "total": 5,
    "page": 0,
    "pageSize": 10
  }
}
```

---

## 地址管理

### 28. 获取地址列表

获取当前用户的所有收货地址。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/addresses` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 响应结构

返回 `AddressDTO` 数组。

#### 成功响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "userId": 1,
      "contactName": "张三",
      "phone": "13800138000",
      "province": "北京市",
      "city": "北京市",
      "district": "朝阳区",
      "detailAddress": "xxx街道xxx号xxx室",
      "isDefault": true
    }
  ]
}
```

---

### 29. 添加地址

添加一个新的收货地址。

| 属性 | 值 |
|------|-----|
| **接口路径** | `POST /api/user/addresses` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| contactName | string | 是 | 联系人姓名 | 长度1-50 |
| phone | string | 是 | 联系电话 | 手机号格式 |
| province | string | 是 | 省份 | 长度1-50 |
| city | string | 是 | 城市 | 长度1-50 |
| district | string | 是 | 区县 | 长度1-50 |
| detailAddress | string | 是 | 详细地址 | 长度1-255 |
| isDefault | bool | 否 | 是否默认 | 默认为false |

#### 业务逻辑

- 如果用户没有地址，第一个地址自动设为默认

#### 成功响应示例

```json
{
  "code": 201,
  "message": "success",
  "data": {
    "id": 1,
    "userId": 1,
    "contactName": "张三",
    "phone": "13800138000",
    "province": "北京市",
    "city": "北京市",
    "district": "朝阳区",
    "detailAddress": "xxx街道xxx号xxx室",
    "isDefault": true
  }
}
```

---

### 30. 更新地址

更新指定的收货地址。

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/addresses/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 地址ID |

#### 请求参数

与添加地址相同，所有字段可选。

#### 错误响应

| HTTP状态码 | 说明 |
|------------|------|
| 404 | 地址不存在 |

---

### 31. 删除地址

删除指定的收货地址。

| 属性 | 值 |
|------|-----|
| **接口路径** | `DELETE /api/user/addresses/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 地址ID |

#### 响应

成功返回 HTTP 200。

---

### 32. 设置默认地址

将指定地址设为默认地址。

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/addresses/{id}/default` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 地址ID |

#### 响应

返回更新后的 `AddressDTO`。

---

## 评价管理

### 33. 添加评价

对已完成的服务预约添加评价。

| 属性 | 值 |
|------|-----|
| **接口路径** | `POST /api/user/reviews` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| appointmentId | int | 是 | 预约ID | > 0 |
| rating | int | 是 | 评分 | 1-5 |
| comment | string | 否 | 评价内容 | 长度0-500 |

#### 请求示例

```json
{
  "appointmentId": 123,
  "rating": 5,
  "comment": "服务很好，狗狗洗得很干净！"
}
```

#### 错误响应

| HTTP状态码 | 错误信息 | 说明 |
|------------|----------|------|
| 400 | 评分不能为空 | rating未提供 |
| 400 | 评分必须在1-5之间 | rating超出范围 |
| 404 | 预约不存在 | appointmentId无效 |
| 400 | 只能评价已完成的预约 | 预约状态不是completed |
| 400 | 该预约已评价 | 重复评价 |

#### 业务逻辑

1. 验证预约是否存在且属于当前用户
2. 验证预约状态为 `completed`
3. 验证该预约未被评价过
4. 创建评价记录

---

### 34. 获取评价列表

获取当前用户的评价列表。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/reviews` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数 (Query)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| rating | int | 否 | 评分筛选: 1-5 |
| page | int | 否 | 页码，默认0 |
| size | int | 否 | 每页大小，默认10 |

#### 响应结构

返回分页的 `ReviewDTO` 列表。

---

### 35. 获取评价详情

获取指定评价的详细信息。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/reviews/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 评价ID |

#### 错误响应

| HTTP状态码 | 说明 |
|------------|------|
| 404 | 评价不存在 |
| 403 | 无权查看此评价 |

---

### 36. 更新评价

更新指定的评价内容。

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/reviews/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 评价ID |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| rating | int | 否 | 评分 | 1-5 |
| comment | string | 否 | 评价内容 | 长度0-500 |

#### 错误响应

| HTTP状态码 | 说明 |
|------------|------|
| 404 | 评价不存在 |
| 403 | 无权修改此评价 |
| 400 | 评分必须在1-5之间 |

---

### 37. 删除评价

删除指定的评价。

| 属性 | 值 |
|------|-----|
| **接口路径** | `DELETE /api/user/reviews/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 评价ID |

#### 错误响应

| HTTP状态码 | 说明 |
|------------|------|
| 404 | 评价不存在 |
| 403 | 无权删除此评价 |

---

## 收藏管理

### 38. 获取商家收藏列表

获取当前用户收藏的商家列表。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/favorites` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 响应结构

返回 `FavoriteDTO` 数组。

---

### 39. 添加商家收藏

收藏一个商家。

| 属性 | 值 |
|------|-----|
| **接口路径** | `POST /api/user/favorites` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| merchantId | int | 是 | 商家ID |

#### 错误响应

| HTTP状态码 | 错误信息 | 说明 |
|------------|----------|------|
| 400 | 缺少merchantId参数 | 参数未提供 |
| 404 | 商家不存在 | merchantId无效 |
| 409 | 已经收藏过该商家 | 重复收藏 |

---

### 40. 取消商家收藏

取消收藏指定的商家。

| 属性 | 值 |
|------|-----|
| **接口路径** | `DELETE /api/user/favorites/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 收藏记录ID |

#### 错误响应

| HTTP状态码 | 说明 |
|------------|------|
| 404 | 收藏不存在 |

---

### 41. 获取服务收藏列表

获取当前用户收藏的服务列表。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/favorites/services` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 响应结构

返回 `FavoriteServiceDTO` 数组。

---

### 42. 添加服务收藏

收藏一个服务。

| 属性 | 值 |
|------|-----|
| **接口路径** | `POST /api/user/favorites/services` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| serviceId | int | 是 | 服务ID |

#### 错误响应

| HTTP状态码 | 错误信息 | 说明 |
|------------|----------|------|
| 400 | 缺少serviceId参数 | 参数未提供 |
| 404 | 服务不存在 | serviceId无效 |
| 409 | 已经收藏过该服务 | 重复收藏 |

---

### 43. 取消服务收藏

取消收藏指定的服务。

| 属性 | 值 |
|------|-----|
| **接口路径** | `DELETE /api/user/favorites/services/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 收藏记录ID |

---

### 44. 添加商品收藏

收藏一个商品。

| 属性 | 值 |
|------|-----|
| **接口路径** | `POST /api/user/favorites/products` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| productId | int | 是 | 商品ID |

#### 错误响应

| HTTP状态码 | 错误信息 | 说明 |
|------------|----------|------|
| 400 | 缺少productId参数 | 参数未提供 |
| 404 | 商品不存在 | productId无效 |
| 409 | 已经收藏过该商品 | 重复收藏 |

---

### 45. 取消商品收藏

取消收藏指定的商品。

| 属性 | 值 |
|------|-----|
| **接口路径** | `DELETE /api/user/favorites/products/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 收藏记录ID |

---

### 46. 检查商品收藏状态

检查当前用户是否收藏了指定的商品。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/favorites/products/{id}/check` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 商品ID |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| favorited | bool | 是否已收藏 |

#### 成功响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "favorited": true
  }
}
```

---

## 通知管理

### 47. 获取通知列表

获取当前用户的通知列表。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/notifications` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数 (Query)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| type | string | 否 | 类型筛选: order, appointment, system, review |
| isRead | bool | 否 | 已读状态筛选 |

#### 响应结构

返回 `NotificationDTO` 数组。

#### 成功响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "type": "order",
      "title": "订单已发货",
      "summary": "您的订单 ORDER202401150001 已发货",
      "content": "您的订单已发货，物流单号：SF1234567890",
      "isRead": false,
      "createTime": "2024-01-15T14:00:00"
    }
  ]
}
```

---

### 48. 标记通知已读

将指定通知标记为已读。

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/notifications/{id}/read` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 通知ID |

#### 错误响应

| HTTP状态码 | 说明 |
|------------|------|
| 403 | 无权操作此通知 |

---

### 49. 标记所有通知已读

将所有通知标记为已读。

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/notifications/read-all` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 响应

成功返回 HTTP 200。

---

### 50. 批量标记通知已读

批量标记多个通知为已读。

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/notifications/batch-read` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| ids | array[int] | 是 | 通知ID列表 |

---

### 51. 删除通知

删除指定的通知。

| 属性 | 值 |
|------|-----|
| **接口路径** | `DELETE /api/user/notifications/{id}` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 路径参数

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 通知ID |

#### 错误响应

| HTTP状态码 | 说明 |
|------------|------|
| 403 | 无权删除此通知 |

---

### 52. 批量删除通知

批量删除多个通知。

| 属性 | 值 |
|------|-----|
| **接口路径** | `DELETE /api/user/notifications/batch` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| ids | array[int] | 是 | 通知ID列表 |

---

### 53. 获取未读通知数量

获取当前用户的未读通知数量统计。

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/notifications/unread-count` |
| **认证要求** | 需要 JWT Token |
| **Content-Type** | `application/json` |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| total | int64 | 未读总数 |
| order | int64 | 订单类未读数 |
| appointment | int64 | 预约类未读数 |
| system | int64 | 系统类未读数 |

#### 成功响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 10,
    "order": 3,
    "appointment": 2,
    "system": 5
  }
}
```

---

## 购物车管理

> **注意**: 购物车功能在 Java 版本中使用前端存储或 Session，以下接口为推荐实现。

### 推荐购物车接口

#### 获取购物车列表

| 属性 | 值 |
|------|-----|
| **接口路径** | `GET /api/user/cart` |
| **认证要求** | 需要 JWT Token |

#### 添加商品到购物车

| 属性 | 值 |
|------|-----|
| **接口路径** | `POST /api/user/cart` |
| **认证要求** | 需要 JWT Token |
| **请求参数** | `CartItemRequest` |

#### 更新购物车商品数量

| 属性 | 值 |
|------|-----|
| **接口路径** | `PUT /api/user/cart/{id}` |
| **认证要求** | 需要 JWT Token |
| **请求参数** | `UpdateCartRequest` |

#### 删除购物车商品

| 属性 | 值 |
|------|-----|
| **接口路径** | `DELETE /api/user/cart/{id}` |
| **认证要求** | 需要 JWT Token |

#### 清空购物车

| 属性 | 值 |
|------|-----|
| **接口路径** | `DELETE /api/user/cart` |
| **认证要求** | 需要 JWT Token |

---

## Go 项目结构参考

### 推荐目录结构

```
project/
├── cmd/
│   └── api/
│       └── main.go              # 应用程序入口
├── internal/
│   ├── handler/                 # HTTP处理器
│   │   ├── user_handler.go
│   │   ├── pet_handler.go
│   │   ├── appointment_handler.go
│   │   ├── order_handler.go
│   │   ├── address_handler.go
│   │   ├── review_handler.go
│   │   ├── favorite_handler.go
│   │   └── notification_handler.go
│   ├── service/                 # 业务逻辑层
│   │   ├── user_service.go
│   │   ├── pet_service.go
│   │   └── ...
│   ├── repository/              # 数据访问层
│   │   ├── user_repository.go
│   │   └── ...
│   ├── model/                   # 数据模型
│   │   ├── user.go
│   │   ├── pet.go
│   │   └── ...
│   ├── dto/                     # 数据传输对象
│   │   ├── user_dto.go
│   │   ├── request/
│   │   └── response/
│   ├── middleware/              # 中间件
│   │   ├── auth_middleware.go
│   │   └── cors_middleware.go
│   └── pkg/
│       ├── response/            # 统一响应
│       └── validator/           # 参数验证
├── configs/                     # 配置文件
├── migrations/                  # 数据库迁移
└── go.mod
```

### 路由注册示例

```go
func SetupRoutes(r *gin.Engine, handlers *Handlers) {
    // 用户模块路由
    user := r.Group("/api/user")
    user.Use(middleware.JWTAuth())
    {
        // 个人资料
        user.GET("/profile", handlers.User.GetProfile)
        user.PUT("/profile", handlers.User.UpdateProfile)
        
        // 首页统计
        user.GET("/home/stats", handlers.User.GetHomeStats)
        user.GET("/home/activities", handlers.User.GetRecentActivities)
        
        // 宠物管理
        user.GET("/pets", handlers.Pet.GetPets)
        user.POST("/pets", handlers.Pet.AddPet)
        user.GET("/pets/:id", handlers.Pet.GetPetByID)
        user.PUT("/pets/:id", handlers.Pet.UpdatePet)
        user.DELETE("/pets/:id", handlers.Pet.DeletePet)
        
        // 预约管理
        user.GET("/appointments", handlers.Appointment.GetAppointments)
        user.POST("/appointments", handlers.Appointment.CreateAppointment)
        user.GET("/appointments/:id", handlers.Appointment.GetAppointmentByID)
        user.PUT("/appointments/:id/cancel", handlers.Appointment.CancelAppointment)
        user.GET("/appointments/stats", handlers.Appointment.GetAppointmentStats)
        
        // 订单管理
        user.GET("/orders", handlers.Order.GetOrders)
        user.POST("/orders", handlers.Order.CreateOrder)
        user.POST("/orders/preview", handlers.Order.PreviewOrder)
        user.GET("/orders/:id", handlers.Order.GetOrderByID)
        user.POST("/orders/:id/pay", handlers.Order.PayOrder)
        user.GET("/orders/:id/pay/status", handlers.Order.GetPayStatus)
        user.PUT("/orders/:id/cancel", handlers.Order.CancelOrder)
        user.POST("/orders/:id/refund", handlers.Order.RefundOrder)
        user.PUT("/orders/:id/confirm", handlers.Order.ConfirmReceive)
        user.DELETE("/orders/:id", handlers.Order.DeleteOrder)
        user.PUT("/orders/batch-cancel", handlers.Order.BatchCancel)
        user.DELETE("/orders/batch-delete", handlers.Order.BatchDelete)
        
        // 我的服务
        user.GET("/services", handlers.User.GetPurchasedServices)
        
        // 地址管理
        user.GET("/addresses", handlers.Address.GetAddresses)
        user.POST("/addresses", handlers.Address.AddAddress)
        user.PUT("/addresses/:id", handlers.Address.UpdateAddress)
        user.DELETE("/addresses/:id", handlers.Address.DeleteAddress)
        user.PUT("/addresses/:id/default", handlers.Address.SetDefaultAddress)
        
        // 评价管理
        user.GET("/reviews", handlers.Review.GetReviews)
        user.POST("/reviews", handlers.Review.AddReview)
        user.GET("/reviews/:id", handlers.Review.GetReviewByID)
        user.PUT("/reviews/:id", handlers.Review.UpdateReview)
        user.DELETE("/reviews/:id", handlers.Review.DeleteReview)
        
        // 收藏管理
        user.GET("/favorites", handlers.Favorite.GetFavoriteMerchants)
        user.POST("/favorites", handlers.Favorite.AddMerchantFavorite)
        user.DELETE("/favorites/:id", handlers.Favorite.RemoveMerchantFavorite)
        user.GET("/favorites/services", handlers.Favorite.GetFavoriteServices)
        user.POST("/favorites/services", handlers.Favorite.AddServiceFavorite)
        user.DELETE("/favorites/services/:id", handlers.Favorite.RemoveServiceFavorite)
        user.POST("/favorites/products", handlers.Favorite.AddProductFavorite)
        user.DELETE("/favorites/products/:id", handlers.Favorite.RemoveProductFavorite)
        user.GET("/favorites/products/:id/check", handlers.Favorite.CheckProductFavoriteStatus)
        
        // 通知管理
        user.GET("/notifications", handlers.Notification.GetNotifications)
        user.PUT("/notifications/:id/read", handlers.Notification.MarkAsRead)
        user.PUT("/notifications/read-all", handlers.Notification.MarkAllAsRead)
        user.PUT("/notifications/batch-read", handlers.Notification.BatchMarkAsRead)
        user.DELETE("/notifications/:id", handlers.Notification.DeleteNotification)
        user.DELETE("/notifications/batch", handlers.Notification.BatchDelete)
        user.GET("/notifications/unread-count", handlers.Notification.GetUnreadCount)
    }
}
```

---

## 附录

### 状态码枚举

```go
// 预约状态
const (
    AppointmentStatusPending    = "pending"    // 待处理
    AppointmentStatusConfirmed  = "confirmed"  // 已确认
    AppointmentStatusCompleted  = "completed"  // 已完成
    AppointmentStatusCancelled  = "cancelled"  // 已取消
)

// 订单状态
const (
    OrderStatusPending   = "pending"   // 待支付
    OrderStatusPaid      = "paid"      // 已支付
    OrderStatusShipped   = "shipped"   // 已发货
    OrderStatusCompleted = "completed" // 已完成
    OrderStatusCancelled = "cancelled" // 已取消
)

// 支付状态
const (
    PayStatusPending = "pending" // 待支付
    PayStatusPaying  = "paying"  // 支付中
    PayStatusSuccess = "success" // 支付成功
    PayStatusFailed  = "failed"  // 支付失败
)

// 通知类型
const (
    NotificationTypeOrder       = "order"       // 订单通知
    NotificationTypeAppointment = "appointment" // 预约通知
    NotificationTypeSystem      = "system"      // 系统通知
    NotificationTypeReview      = "review"      // 评价通知
)

// 宠物类型
const (
    PetTypeDog  = "dog"  // 狗
    PetTypeCat  = "cat"  // 猫
    PetTypeBird = "bird" // 鸟
    PetTypeOther = "other" // 其他
)

// 宠物性别
const (
    PetGenderMale   = "male"   // 公
    PetGenderFemale = "female" // 母
)
```

---

*文档生成时间: 2026-04-25*  
*版本: v1.0*  
*适用迁移: Java Spring Boot → Go Gin*
