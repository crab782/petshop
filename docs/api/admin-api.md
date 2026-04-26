# Admin API 文档 - Java to Go 迁移参考

## 目录

1. [API 概述](#api-概述)
2. [通用数据结构](#通用数据结构)
3. [Dashboard 仪表盘](#dashboard-仪表盘)
4. [用户管理](#用户管理)
5. [商家管理](#商家管理)
6. [店铺审核](#店铺审核)
7. [服务管理](#服务管理)
8. [商品管理](#商品管理)
9. [评价管理](#评价管理)
10. [公告管理](#公告管理)
11. [系统设置](#系统设置)
12. [活动管理](#活动管理)
13. [任务管理](#任务管理)
14. [角色权限管理](#角色权限管理)
15. [操作日志](#操作日志)

---

## API 概述

### 基础信息

| 项目 | 说明 |
|------|------|
| 基础路径 | `/api/admin` |
| 认证方式 | Session + Spring Security (ROLE_admin) |
| 内容类型 | `application/json` |
| 字符编码 | UTF-8 |

### 认证要求

所有 Admin API 端点都需要管理员身份认证。请求头中需要包含有效的 Session Cookie，且用户必须具有 `ROLE_admin` 权限。

### 通用响应格式

```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 204 | 操作成功，无返回内容 |
| 400 | 请求参数错误 |
| 401 | 未授权访问 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 通用数据结构

### Go 结构体定义参考

#### ApiResponse 通用响应

```go
package dto

// ApiResponse 通用API响应结构
type ApiResponse[T any] struct {
    Code    int    `json:"code"`
    Message string `json:"message"`
    Data    T      `json:"data"`
}

func Success[T any](data T) ApiResponse[T] {
    return ApiResponse[T]{
        Code:    200,
        Message: "success",
        Data:    data,
    }
}

func SuccessWithMessage[T any](message string, data T) ApiResponse[T] {
    return ApiResponse[T]{
        Code:    200,
        Message: message,
        Data:    data,
    }
}

func Error[T any](code int, message string) ApiResponse[T] {
    return ApiResponse[T]{
        Code:    code,
        Message: message,
        Data:    nil,
    }
}
```

#### PageResponse 分页响应

```go
package dto

// PageResponse 分页响应结构
type PageResponse[T any] struct {
    Data       []T   `json:"data"`
    Total      int64 `json:"total"`
    Page       int   `json:"page"`
    PageSize   int   `json:"pageSize"`
    TotalPages int   `json:"totalPages"`
}

// PageRequest 分页请求参数
type PageRequest struct {
    Page     int `form:"page" json:"page" binding:"min=0"`
    PageSize int `form:"pageSize" json:"pageSize" binding:"min=1,max=100"`
}

func (p *PageRequest) GetOffset() int {
    return p.Page * p.PageSize
}

func (p *PageRequest) GetLimit() int {
    return p.PageSize
}
```

#### DashboardStatsDTO 仪表盘统计

```go
package dto

// DashboardStatsDTO 仪表盘统计数据
type DashboardStatsDTO struct {
    UserCount     int64 `json:"userCount"`
    MerchantCount int64 `json:"merchantCount"`
    OrderCount    int64 `json:"orderCount"`
    ServiceCount  int64 `json:"serviceCount"`
}
```

#### UserDTO 用户数据传输对象

```go
package dto

// UserDTO 用户数据传输对象
type UserDTO struct {
    ID       int    `json:"id"`
    Username string `json:"username"`
    Email    string `json:"email"`
    Phone    string `json:"phone"`
    Avatar   string `json:"avatar"`
    Role     string `json:"role"`
}

// UserDetailDTO 用户详情DTO
type UserDetailDTO struct {
    ID        int       `json:"id"`
    Username  string    `json:"username"`
    Email     string    `json:"email"`
    Phone     string    `json:"phone"`
    Avatar    string    `json:"avatar"`
    Status    string    `json:"status"`
    CreatedAt time.Time `json:"createdAt"`
    UpdatedAt time.Time `json:"updatedAt"`
}

// UserStatsDTO 用户统计信息
type UserStatsDTO struct {
    PetCount         int64 `json:"petCount"`
    AppointmentCount int64 `json:"appointmentCount"`
    ReviewCount      int64 `json:"reviewCount"`
    OrderCount       int64 `json:"orderCount"`
}
```

#### MerchantDTO 商家数据传输对象

```go
package dto

// MerchantDTO 商家数据传输对象
type MerchantDTO struct {
    ID          int     `json:"id"`
    Name        string  `json:"name"`
    Logo        string  `json:"logo"`
    Contact     string  `json:"contact"`
    Phone       string  `json:"phone"`
    Address     string  `json:"address"`
    Description string  `json:"description"`
    Rating      float64 `json:"rating"`
    IsFavorited bool    `json:"isFavorited"`
}

// MerchantDetailDTO 商家详情DTO
type MerchantDetailDTO struct {
    ID              int            `json:"id"`
    Name            string         `json:"name"`
    ContactPerson   string         `json:"contactPerson"`
    Phone           string         `json:"phone"`
    Email           string         `json:"email"`
    Address         string         `json:"address"`
    Logo            string         `json:"logo"`
    Status          string         `json:"status"`
    CreatedAt       time.Time      `json:"createdAt"`
    UpdatedAt       time.Time      `json:"updatedAt"`
    Services        []ServiceDTO   `json:"services"`
    Products        []ProductDTO   `json:"products"`
    Appointments    []AppointmentDTO `json:"appointments"`
    Reviews         []ReviewDTO    `json:"reviews"`
    ServiceCount    int64          `json:"serviceCount"`
    ProductCount    int64          `json:"productCount"`
    AppointmentCount int64         `json:"appointmentCount"`
    ReviewCount     int64          `json:"reviewCount"`
    AverageRating   float64        `json:"averageRating"`
}
```

#### ServiceDTO 服务数据传输对象

```go
package dto

import "github.com/shopspring/decimal"

// ServiceDTO 服务数据传输对象
type ServiceDTO struct {
    ID           int             `json:"id"`
    Name         string          `json:"name"`
    Description  string          `json:"description"`
    Price        decimal.Decimal `json:"price"`
    Duration     int             `json:"duration"`
    MerchantID   int             `json:"merchantId"`
    MerchantName string          `json:"merchantName"`
    Category     string          `json:"category"`
    Image        string          `json:"image"`
    Status       string          `json:"status"`
}
```

#### ProductDTO 商品数据传输对象

```go
package dto

import "github.com/shopspring/decimal"

// ProductDTO 商品数据传输对象
type ProductDTO struct {
    ID          int             `json:"id"`
    Name        string          `json:"name"`
    Description string          `json:"description"`
    Price       decimal.Decimal `json:"price"`
    Stock       int             `json:"stock"`
    MerchantID  int             `json:"merchantId"`
    Image       string          `json:"image"`
    Status      string          `json:"status"`
    Category    string          `json:"category"`
}
```

#### ReviewDTO 评价数据传输对象

```go
package dto

// ReviewDTO 评价数据传输对象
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
    ServiceName   string    `json:"serviceName"`
    MerchantName  string    `json:"merchantName"`
}
```

#### AnnouncementDTO 公告数据传输对象

```go
package dto

// AnnouncementDTO 公告数据传输对象
type AnnouncementDTO struct {
    ID          int       `json:"id"`
    Title       string    `json:"title"`
    Content     string    `json:"content"`
    Status      string    `json:"status"`
    PublishTime time.Time `json:"publishTime"`
}
```

#### BatchOperationRequest 批量操作请求

```go
package dto

// BatchOperationRequest 批量操作请求
type BatchOperationRequest struct {
    IDs []int `json:"ids" binding:"required,min=1"`
}

// BatchStatusRequest 批量状态更新请求
type BatchStatusRequest struct {
    IDs    []int  `json:"ids" binding:"required,min=1"`
    Status string `json:"status" binding:"required"`
}

// BatchOperationResult 批量操作结果
type BatchOperationResult struct {
    UpdatedCount int `json:"updatedCount,omitempty"`
    DeletedCount int `json:"deletedCount,omitempty"`
    PublishedCount int `json:"publishedCount,omitempty"`
    UnpublishedCount int `json:"unpublishedCount,omitempty"`
}
```

#### RoleRequest 角色请求

```go
package dto

// RoleRequest 角色创建/更新请求
type RoleRequest struct {
    Name        string `json:"name" binding:"required"`
    Description string `json:"description"`
    Permissions []int  `json:"permissions"`
}
```

#### AuditRequest 审核请求

```go
package dto

// AuditRequest 审核请求
type AuditRequest struct {
    Status string `json:"status" binding:"required,oneof=approved rejected"`
    Reason string `json:"reason"`
}

// StatusUpdateRequest 状态更新请求
type StatusUpdateRequest struct {
    Status string `json:"status" binding:"required"`
}
```

---

## Dashboard 仪表盘

### 1. 获取仪表盘统计数据

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/dashboard` |
| 方法 | GET |
| 认证 | 需要 |

**响应结构**

| 字段 | 类型 | 说明 |
|------|------|------|
| userCount | int64 | 总用户数 |
| merchantCount | int64 | 总商家数 |
| orderCount | int64 | 总订单数 |
| serviceCount | int64 | 总服务数 |

**成功响应示例**

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "userCount": 1250,
    "merchantCount": 85,
    "orderCount": 3420,
    "serviceCount": 520
  }
}
```

**Go Handler 签名**

```go
func (h *AdminHandler) GetDashboardStats(c *gin.Context) {
    // 验证管理员权限
    if !h.isAdminAuthenticated(c) {
        c.JSON(http.StatusUnauthorized, dto.Error[any](401, "未授权访问"))
        return
    }
    
    stats, err := h.dashboardService.GetStats(c.Request.Context())
    if err != nil {
        c.JSON(http.StatusInternalServerError, dto.Error[any](500, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.Success(stats))
}
```

### 2. 获取待审核商家列表（仪表盘）

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/dashboard/pending-merchants` |
| 方法 | GET |
| 认证 | 需要 |

**查询参数**

| 参数 | 类型 | 必填 | 说明 | 默认值 |
|------|------|------|------|--------|
| page | int | 否 | 页码，从0开始 | 0 |
| pageSize | int | 否 | 每页数量 | 10 |

**Go Handler 签名**

```go
func (h *AdminHandler) GetPendingMerchantsForDashboard(c *gin.Context) {
    var req dto.PageRequest
    if err := c.ShouldBindQuery(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, err.Error()))
        return
    }
    
    merchants, total, err := h.merchantService.GetPendingMerchants(c.Request.Context(), "", req.Page, req.PageSize)
    // ...
}
```

---

## 用户管理

### 1. 获取用户列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/users` |
| 方法 | GET |
| 认证 | 需要 |

**响应结构**

返回 `[]User` 数组

**Go Handler 签名**

```go
func (h *AdminHandler) GetUsers(c *gin.Context) {
    if !h.isAdminAuthenticated(c) {
        c.JSON(http.StatusUnauthorized, dto.Error[any](401, "未授权访问"))
        return
    }
    
    users, err := h.userService.FindAll(c.Request.Context())
    if err != nil {
        c.JSON(http.StatusInternalServerError, dto.Error[any](500, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.Success(users))
}
```

### 2. 获取用户详情

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/users/{id}` |
| 方法 | GET |
| 认证 | 需要 |

**路径参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | int | 是 | 用户ID |

**响应结构**

| 字段 | 类型 | 说明 |
|------|------|------|
| user | UserDetailDTO | 用户基本信息 |
| stats | UserStatsDTO | 用户统计信息 |

**成功响应示例**

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "user": {
      "id": 1,
      "username": "张三",
      "email": "zhangsan@example.com",
      "phone": "13800138000",
      "avatar": "https://example.com/avatar.jpg",
      "status": "active",
      "createdAt": "2024-01-15T10:30:00",
      "updatedAt": "2024-03-20T14:20:00"
    },
    "stats": {
      "petCount": 2,
      "appointmentCount": 5,
      "reviewCount": 3,
      "orderCount": 8
    }
  }
}
```

**Go Handler 签名**

```go
func (h *AdminHandler) GetUserDetail(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, "Invalid user ID"))
        return
    }
    
    user, err := h.userService.FindByID(c.Request.Context(), id)
    if err != nil {
        if errors.Is(err, gorm.ErrRecordNotFound) {
            c.JSON(http.StatusNotFound, dto.Error[any](404, "User not found"))
            return
        }
        c.JSON(http.StatusInternalServerError, dto.Error[any](500, err.Error()))
        return
    }
    
    // 获取统计信息
    petCount := h.petService.CountByUserID(c.Request.Context(), id)
    appointmentCount := h.appointmentService.CountByUserID(c.Request.Context(), id)
    reviewCount := h.reviewService.CountByUserID(c.Request.Context(), id)
    orderCount := h.orderService.CountByUserID(c.Request.Context(), id)
    
    result := map[string]interface{}{
        "user": user,
        "stats": dto.UserStatsDTO{
            PetCount:         petCount,
            AppointmentCount: appointmentCount,
            ReviewCount:      reviewCount,
            OrderCount:       orderCount,
        },
    }
    
    c.JSON(http.StatusOK, dto.Success(result))
}
```

### 3. 更新用户状态

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/users/{id}/status` |
| 方法 | PUT |
| 认证 | 需要 |

**路径参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | int | 是 | 用户ID |

**请求体**

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| status | string | 是 | 用户状态 | `active` 或 `disabled` |

**请求示例**

```json
{
  "status": "disabled"
}
```

**Go Handler 签名**

```go
func (h *AdminHandler) UpdateUserStatus(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, "Invalid user ID"))
        return
    }
    
    var req dto.StatusUpdateRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, err.Error()))
        return
    }
    
    // 验证状态值
    if req.Status != "active" && req.Status != "disabled" {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, "Invalid status. Must be 'active' or 'disabled'"))
        return
    }
    
    user, err := h.userService.UpdateStatus(c.Request.Context(), id, req.Status)
    if err != nil {
        if errors.Is(err, gorm.ErrRecordNotFound) {
            c.JSON(http.StatusNotFound, dto.Error[any](404, "User not found"))
            return
        }
        c.JSON(http.StatusInternalServerError, dto.Error[any](500, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.SuccessWithMessage("User status updated", user))
}
```

### 4. 删除用户

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/users/{id}` |
| 方法 | DELETE |
| 认证 | 需要 |

**Go Handler 签名**

```go
func (h *AdminHandler) DeleteUser(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, "Invalid user ID"))
        return
    }
    
    if err := h.userService.Delete(c.Request.Context(), id); err != nil {
        c.JSON(http.StatusInternalServerError, dto.Error[any](500, err.Error()))
        return
    }
    
    c.Status(http.StatusNoContent)
}
```

### 5. 批量更新用户状态

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/users/batch/status` |
| 方法 | PUT |
| 认证 | 需要 |

**请求体**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| ids | []int | 是 | 用户ID列表 |
| status | string | 是 | 目标状态 |

**请求示例**

```json
{
  "ids": [1, 2, 3],
  "status": "active"
}
```

**响应结构**

| 字段 | 类型 | 说明 |
|------|------|------|
| updatedCount | int | 成功更新的数量 |

**Go Handler 签名**

```go
func (h *AdminHandler) BatchUpdateUserStatus(c *gin.Context) {
    var req dto.BatchStatusRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, err.Error()))
        return
    }
    
    if req.Status != "active" && req.Status != "disabled" {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, "Invalid status"))
        return
    }
    
    count, err := h.userService.BatchUpdateStatus(c.Request.Context(), req.IDs, req.Status)
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.SuccessWithMessage("Successfully updated", dto.BatchOperationResult{
        UpdatedCount: count,
    }))
}
```

### 6. 批量删除用户

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/users/batch` |
| 方法 | DELETE |
| 认证 | 需要 |

**Go Handler 签名**

```go
func (h *AdminHandler) BatchDeleteUsers(c *gin.Context) {
    var req dto.BatchOperationRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, err.Error()))
        return
    }
    
    count, err := h.userService.BatchDelete(c.Request.Context(), req.IDs)
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.SuccessWithMessage("Successfully deleted", dto.BatchOperationResult{
        DeletedCount: count,
    }))
}
```

### 7. 获取最近注册用户

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/users/recent` |
| 方法 | GET |
| 认证 | 需要 |

**查询参数**

| 参数 | 类型 | 必填 | 默认值 |
|------|------|------|--------|
| page | int | 否 | 0 |
| pageSize | int | 否 | 10 |

---

## 商家管理

### 1. 获取商家列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/merchants` |
| 方法 | GET |
| 认证 | 需要 |

**Go Handler 签名**

```go
func (h *AdminHandler) GetMerchants(c *gin.Context) {
    merchants, err := h.merchantService.FindAll(c.Request.Context())
    // ...
}
```

### 2. 获取商家详情

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/merchants/{id}` |
| 方法 | GET |
| 认证 | 需要 |

**响应结构**

返回 `MerchantDetailDTO`，包含商家基本信息、服务列表、商品列表、预约列表、评价列表及统计信息。

### 3. 更新商家状态

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/merchants/{id}/status` |
| 方法 | PUT |
| 认证 | 需要 |

**状态值说明**

| 状态值 | 说明 |
|--------|------|
| pending | 待审核 |
| approved | 已通过 |
| rejected | 已拒绝 |
| enabled | 启用 |
| disabled | 禁用 |

### 4. 删除商家

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/merchants/{id}` |
| 方法 | DELETE |
| 认证 | 需要 |

### 5. 批量更新商家状态

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/merchants/batch/status` |
| 方法 | PUT |
| 认证 | 需要 |

### 6. 批量删除商家

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/merchants/batch` |
| 方法 | DELETE |
| 认证 | 需要 |

### 7. 获取待审核商家列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/merchants/pending` |
| 方法 | GET |
| 认证 | 需要 |

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码 |
| pageSize | int | 否 | 每页数量 |
| keyword | string | 否 | 搜索关键字（商家名称或联系人） |

### 8. 审核商家

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/merchants/{id}/audit` |
| 方法 | PUT |
| 认证 | 需要 |

**请求体**

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| status | string | 是 | 审核结果 | `approved` 或 `rejected` |
| reason | string | 否 | 审核原因/备注 | |

**请求示例**

```json
{
  "status": "approved",
  "reason": "资质审核通过"
}
```

**业务逻辑流程**

```
1. 验证管理员权限
2. 验证审核状态值（approved/rejected）
3. 查询商家是否存在
4. 更新商家状态
5. 记录审核日志
6. 发送通知给商家（可选）
```

**Go Handler 签名**

```go
func (h *AdminHandler) AuditMerchant(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, "Invalid merchant ID"))
        return
    }
    
    var req dto.AuditRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, err.Error()))
        return
    }
    
    merchant, err := h.merchantService.Audit(c.Request.Context(), id, req.Status, req.Reason)
    if err != nil {
        if errors.Is(err, gorm.ErrRecordNotFound) {
            c.JSON(http.StatusNotFound, dto.Error[any](404, "Merchant not found"))
            return
        }
        c.JSON(http.StatusBadRequest, dto.Error[any](400, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.SuccessWithMessage("Merchant audit completed", merchant))
}
```

---

## 店铺审核

### 1. 获取待审核店铺列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/shops/pending` |
| 方法 | GET |
| 认证 | 需要 |

**说明**

此端点是 `/api/admin/merchants/pending` 的别名，用于店铺审核页面。

### 2. 审核店铺

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/shops/{id}/audit` |
| 方法 | PUT |
| 认证 | 需要 |

**说明**

此端点是 `/api/admin/merchants/{id}/audit` 的别名，功能相同。

---

## 服务管理

### 1. 获取服务列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/services` |
| 方法 | GET |
| 认证 | 需要 |

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码，从0开始 |
| pageSize | int | 否 | 每页数量 |
| keyword | string | 否 | 搜索关键字 |
| status | string | 否 | 状态筛选（enabled/disabled） |
| merchantId | int | 否 | 商家ID筛选 |

**Go Handler 签名**

```go
func (h *AdminHandler) GetServices(c *gin.Context) {
    var req struct {
        dto.PageRequest
        Keyword    string `form:"keyword"`
        Status     string `form:"status"`
        MerchantID int    `form:"merchantId"`
    }
    
    if err := c.ShouldBindQuery(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, err.Error()))
        return
    }
    
    services, total, err := h.serviceService.Search(c.Request.Context(), 
        req.Keyword, req.Status, req.MerchantID, req.Page, req.PageSize)
    // ...
}
```

### 2. 更新服务状态

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/services/{id}/status` |
| 方法 | PUT |
| 认证 | 需要 |

**请求体**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 是 | `enabled` 或 `disabled` |

### 3. 删除服务

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/services/{id}` |
| 方法 | DELETE |
| 认证 | 需要 |

### 4. 批量更新服务状态

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/services/batch/status` |
| 方法 | PUT |
| 认证 | 需要 |

### 5. 批量删除服务

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/services/batch` |
| 方法 | DELETE |
| 认证 | 需要 |

---

## 商品管理

### 1. 获取商品列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/products` |
| 方法 | GET |
| 认证 | 需要 |

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码 |
| pageSize | int | 否 | 每页数量 |
| keyword | string | 否 | 搜索关键字 |
| status | string | 否 | 状态筛选 |
| merchantId | int | 否 | 商家ID |
| category | string | 否 | 商品分类 |

### 2. 获取商品详情

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/products/{id}` |
| 方法 | GET |
| 认证 | 需要 |

### 3. 更新商品信息

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/products/{id}` |
| 方法 | PUT |
| 认证 | 需要 |

**请求体**

完整的 `Product` 实体对象。

**业务逻辑**

```
1. 验证商品是否存在
2. 保留原有的商家信息和创建时间
3. 更新商品信息
4. 返回更新后的商品
```

### 4. 更新商品状态

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/products/{id}/status` |
| 方法 | PUT |
| 认证 | 需要 |

### 5. 删除商品

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/products/{id}` |
| 方法 | DELETE |
| 认证 | 需要 |

### 6. 批量更新商品状态

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/products/batch/status` |
| 方法 | PUT |
| 认证 | 需要 |

### 7. 批量删除商品

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/products/batch` |
| 方法 | DELETE |
| 认证 | 需要 |

---

## 评价管理

### 1. 获取评价列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/reviews` |
| 方法 | GET |
| 认证 | 需要 |

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码 |
| pageSize | int | 否 | 每页数量 |
| rating | int | 否 | 评分筛选（1-5） |
| keyword | string | 否 | 搜索关键字 |
| merchantId | int | 否 | 商家ID |
| status | string | 否 | 状态（approved/rejected/pending） |

### 2. 获取待审核评价列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/reviews/pending` |
| 方法 | GET |
| 认证 | 需要 |

### 3. 审核评价

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/reviews/{id}/audit` |
| 方法 | PUT |
| 认证 | 需要 |

**请求体**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 是 | `approved` 或 `rejected` |
| reason | string | 否 | 审核原因 |

### 4. 批准评价

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/reviews/{id}/approve` |
| 方法 | PUT |
| 认证 | 需要 |

**说明**

快捷操作，直接将评价状态设置为 `approved`。

### 5. 标记评价违规

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/reviews/{id}/violation` |
| 方法 | PUT |
| 认证 | 需要 |

**说明**

快捷操作，直接将评价状态设置为 `rejected`。

### 6. 删除评价

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/reviews/{id}` |
| 方法 | DELETE |
| 认证 | 需要 |

### 7. 批量更新评价状态

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/reviews/batch/status` |
| 方法 | PUT |
| 认证 | 需要 |

### 8. 批量删除评价

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/reviews/batch` |
| 方法 | DELETE |
| 认证 | 需要 |

### 9. 获取待审核评价（审核页面）

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/reviews/audit` |
| 方法 | GET |
| 认证 | 需要 |

**说明**

此端点是 `/api/admin/reviews/pending` 的别名。

---

## 公告管理

### 1. 获取公告列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/announcements` |
| 方法 | GET |
| 认证 | 需要 |

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码 |
| pageSize | int | 否 | 每页数量 |
| status | string | 否 | 状态筛选 |

### 2. 创建公告

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `POST /api/admin/announcements` |
| 方法 | POST |
| 认证 | 需要 |

**请求体**

完整的 `Announcement` 实体对象。

### 3. 更新公告

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/announcements/{id}` |
| 方法 | PUT |
| 认证 | 需要 |

### 4. 删除公告

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/announcements/{id}` |
| 方法 | DELETE |
| 认证 | 需要 |

### 5. 发布公告

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/announcements/{id}/publish` |
| 方法 | PUT |
| 认证 | 需要 |

**业务逻辑**

```
1. 验证公告是否存在
2. 更新状态为 published
3. 设置发布时间
4. 返回更新后的公告
```

### 6. 下架公告

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/announcements/{id}/unpublish` |
| 方法 | PUT |
| 认证 | 需要 |

**业务逻辑**

```
1. 验证公告是否存在
2. 更新状态为 draft
3. 返回更新后的公告
```

### 7. 批量发布公告

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/announcements/batch/publish` |
| 方法 | PUT |
| 认证 | 需要 |

### 8. 批量下架公告

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/announcements/batch/unpublish` |
| 方法 | PUT |
| 认证 | 需要 |

### 9. 批量删除公告

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/announcements/batch` |
| 方法 | DELETE |
| 认证 | 需要 |

---

## 系统设置

### 1. 获取系统设置

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/system/settings` |
| 方法 | GET |
| 认证 | 需要 |

**响应结构**

返回 `SystemSettings` 实体对象。

### 2. 更新系统设置

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/system/settings` |
| 方法 | PUT |
| 认证 | 需要 |

**请求体**

完整的 `SystemSettings` 实体对象。

### 3. 获取邮件设置

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/system/settings/email` |
| 方法 | GET |
| 认证 | 需要 |

**响应结构**

| 字段 | 类型 | 说明 |
|------|------|------|
| smtp | string | SMTP服务器地址 |
| port | int | SMTP端口 |
| username | string | 邮箱用户名 |
| from | string | 发件人地址 |

### 4. 获取短信设置

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/system/settings/sms` |
| 方法 | GET |
| 认证 | 需要 |

**响应结构**

| 字段 | 类型 | 说明 |
|------|------|------|
| provider | string | 短信服务商 |
| apiKey | string | API密钥 |
| signName | string | 短信签名 |

### 5. 获取支付设置

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/system/settings/payment` |
| 方法 | GET |
| 认证 | 需要 |

**响应结构**

```json
{
  "wechat": {
    "appId": "wx...",
    "mchId": "123..."
  },
  "alipay": {
    "appId": "2024...",
    "notifyUrl": "https://..."
  }
}
```

### 6. 获取文件上传设置

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/system/settings/upload` |
| 方法 | GET |
| 认证 | 需要 |

**响应结构**

| 字段 | 类型 | 说明 |
|------|------|------|
| path | string | 上传路径 |
| maxFileSize | int64 | 最大文件大小（字节） |
| allowedFileTypes | string | 允许的文件类型 |

### 7. 获取系统配置

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/system/config` |
| 方法 | GET |
| 认证 | 需要 |

**响应结构**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 配置ID |
| websiteName | string | 网站名称 |
| websiteLogo | string | 网站Logo |
| contactEmail | string | 联系邮箱 |
| contactPhone | string | 联系电话 |
| copyright | string | 版权信息/备案号 |
| siteDescription | string | 网站描述 |
| siteKeywords | string | 网站关键词 |
| footerText | string | 页脚文本 |
| appointmentOpenTime | string | 预约开放时间 |
| minAdvanceHours | int | 最小提前小时数 |
| maxAdvanceDays | int | 最大提前天数 |
| enableReview | bool | 是否启用评价 |
| reviewCharLimit | int | 评价字数限制 |

### 8. 更新系统配置

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/system/config` |
| 方法 | PUT |
| 认证 | 需要 |

**请求示例**

```json
{
  "siteName": "宠物家园",
  "contactEmail": "support@petshop.com",
  "contactPhone": "400-123-4567",
  "icpNumber": "京ICP备12345678号"
}
```

**业务逻辑**

```
1. 查询现有配置（ID=1），不存在则创建
2. 根据请求体中的字段更新配置
3. 支持字段别名映射（如 websiteName -> siteName）
4. 保存并返回更新后的配置
```

**Go Handler 签名**

```go
func (h *AdminHandler) UpdateSystemConfig(c *gin.Context) {
    var req map[string]interface{}
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, err.Error()))
        return
    }
    
    config, err := h.systemConfigService.GetOrCreate(c.Request.Context())
    if err != nil {
        c.JSON(http.StatusInternalServerError, dto.Error[any](500, err.Error()))
        return
    }
    
    // 字段映射和更新
    if v, ok := req["siteName"].(string); ok {
        config.SiteName = v
    }
    if v, ok := req["websiteName"].(string); ok {
        config.SiteName = v
    }
    // ... 其他字段
    
    if err := h.systemConfigService.Update(c.Request.Context(), config); err != nil {
        c.JSON(http.StatusInternalServerError, dto.Error[any](500, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.SuccessWithMessage("System config updated", config))
}
```

---

## 活动管理

### 1. 获取活动列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/activities` |
| 方法 | GET |
| 认证 | 需要 |

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码 |
| pageSize | int | 否 | 每页数量 |
| keyword | string | 否 | 搜索关键字 |
| type | string | 否 | 活动类型 |
| status | string | 否 | 状态 |
| startDate | string | 否 | 开始日期（yyyy-MM-dd） |
| endDate | string | 否 | 结束日期（yyyy-MM-dd） |

### 2. 创建活动

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `POST /api/admin/activities` |
| 方法 | POST |
| 认证 | 需要 |

**验证规则**

| 字段 | 规则 |
|------|------|
| name | 必填，不能为空 |

### 3. 更新活动

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/activities/{id}` |
| 方法 | PUT |
| 认证 | 需要 |

### 4. 删除活动

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/activities/{id}` |
| 方法 | DELETE |
| 认证 | 需要 |

### 5. 更新活动状态

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/activities/{id}/status` |
| 方法 | PUT |
| 认证 | 需要 |

**请求体**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 是 | `enabled` 或 `disabled` |

---

## 任务管理

### 1. 获取任务列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/tasks` |
| 方法 | GET |
| 认证 | 需要 |

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码 |
| pageSize | int | 否 | 每页数量 |
| keyword | string | 否 | 搜索关键字 |
| type | string | 否 | 任务类型 |
| status | string | 否 | 状态 |

### 2. 创建定时任务

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `POST /api/admin/tasks` |
| 方法 | POST |
| 认证 | 需要 |

**验证规则**

| 字段 | 规则 |
|------|------|
| name | 必填 |
| type | 必填 |

### 3. 更新定时任务

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/tasks/{id}` |
| 方法 | PUT |
| 认证 | 需要 |

### 4. 删除定时任务

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/tasks/{id}` |
| 方法 | DELETE |
| 认证 | 需要 |

### 5. 执行定时任务

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `POST /api/admin/tasks/{id}/execute` |
| 方法 | POST |
| 认证 | 需要 |

**业务逻辑**

```
1. 验证任务是否存在
2. 手动触发任务执行
3. 返回执行结果
```

**Go Handler 签名**

```go
func (h *AdminHandler) ExecuteTask(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, "Invalid task ID"))
        return
    }
    
    result, err := h.scheduledTaskService.Execute(c.Request.Context(), id)
    if err != nil {
        if errors.Is(err, gorm.ErrRecordNotFound) {
            c.JSON(http.StatusNotFound, dto.Error[any](404, "Task not found"))
            return
        }
        c.JSON(http.StatusBadRequest, dto.Error[any](400, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.SuccessWithMessage("Task executed successfully", result))
}
```

---

## 角色权限管理

### 1. 获取角色列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/roles` |
| 方法 | GET |
| 认证 | 需要 |

**查询参数**

| 参数 | 类型 | 必填 | 说明 | 默认值 |
|------|------|------|------|--------|
| page | int | 否 | 页码，从1开始 | 1 |
| pageSize | int | 否 | 每页数量 | 10 |

**注意**

此端点页码从1开始，与其他端点不同。

### 2. 添加角色

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `POST /api/admin/roles` |
| 方法 | POST |
| 认证 | 需要 |

**请求体**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 角色名称 |
| description | string | 否 | 角色描述 |
| permissions | []int | 否 | 权限ID列表 |

**验证规则**

| 字段 | 规则 |
|------|------|
| name | 必填，不能为空 |

### 3. 更新角色

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `PUT /api/admin/roles/{id}` |
| 方法 | PUT |
| 认证 | 需要 |

### 4. 删除角色

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/roles/{id}` |
| 方法 | DELETE |
| 认证 | 需要 |

### 5. 获取权限列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/permissions` |
| 方法 | GET |
| 认证 | 需要 |

**响应结构**

返回 `[]Permission` 数组。

---

## 操作日志

### 1. 获取操作日志列表

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `GET /api/admin/operation-logs` |
| 方法 | GET |
| 认证 | 需要 |

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码，从1开始 |
| pageSize | int | 否 | 每页数量 |
| adminId | int | 否 | 操作人ID |
| action | string | 否 | 操作类型 |
| startDate | string | 否 | 开始日期（yyyy-MM-dd） |
| endDate | string | 否 | 结束日期（yyyy-MM-dd） |

**Go Handler 签名**

```go
func (h *AdminHandler) GetOperationLogs(c *gin.Context) {
    var req struct {
        Page      int    `form:"page" binding:"min=1"`
        PageSize  int    `form:"pageSize" binding:"min=1,max=100"`
        AdminID   int    `form:"adminId"`
        Action    string `form:"action"`
        StartDate string `form:"startDate"`
        EndDate   string `form:"endDate"`
    }
    
    if err := c.ShouldBindQuery(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.Error[any](400, err.Error()))
        return
    }
    
    // 解析日期
    var startDate, endDate *time.Time
    if req.StartDate != "" {
        if d, err := time.Parse("2006-01-02", req.StartDate); err == nil {
            startDate = &d
        }
    }
    if req.EndDate != "" {
        if d, err := time.Parse("2006-01-02", req.EndDate); err == nil {
            endDate = &d
        }
    }
    
    logs, total, err := h.operationLogService.GetLogs(c.Request.Context(), 
        req.AdminID, req.Action, startDate, endDate, req.Page, req.PageSize)
    // ...
}
```

### 2. 删除操作日志

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/operation-logs/{id}` |
| 方法 | DELETE |
| 认证 | 需要 |

### 3. 清空操作日志

**端点信息**

| 项目 | 值 |
|------|-----|
| 路径 | `DELETE /api/admin/operation-logs` |
| 方法 | DELETE |
| 认证 | 需要 |

**响应结构**

| 字段 | 类型 | 说明 |
|------|------|------|
| deletedCount | int64 | 删除的日志数量 |

---

## 附录

### 实体结构参考

#### User 实体

```go
package model

import "time"

// User 用户实体
type User struct {
    ID        int       `gorm:"primaryKey;autoIncrement" json:"id"`
    Username  string    `gorm:"size:100;not null" json:"username"`
    Email     string    `gorm:"size:100;uniqueIndex" json:"email"`
    Password  string    `gorm:"size:255;not null" json:"-"`
    Phone     string    `gorm:"size:20" json:"phone"`
    Avatar    string    `gorm:"size:255" json:"avatar"`
    Status    string    `gorm:"size:20;default:active" json:"status"`
    CreatedAt time.Time `gorm:"autoCreateTime" json:"createdAt"`
    UpdatedAt time.Time `gorm:"autoUpdateTime" json:"updatedAt"`
}
```

#### Merchant 实体

```go
package model

import "time"

// Merchant 商家实体
type Merchant struct {
    ID            int       `gorm:"primaryKey;autoIncrement" json:"id"`
    Name          string    `gorm:"size:100;not null" json:"name"`
    ContactPerson string    `gorm:"size:50" json:"contactPerson"`
    Phone         string    `gorm:"size:20" json:"phone"`
    Email         string    `gorm:"size:100" json:"email"`
    Password      string    `gorm:"size:255;not null" json:"-"`
    Address       string    `gorm:"size:255" json:"address"`
    Logo          string    `gorm:"size:255" json:"logo"`
    Status        string    `gorm:"size:20;default:pending" json:"status"`
    CreatedAt     time.Time `gorm:"autoCreateTime" json:"createdAt"`
    UpdatedAt     time.Time `gorm:"autoUpdateTime" json:"updatedAt"`
}
```

#### Announcement 实体

```go
package model

import "time"

// Announcement 公告实体
type Announcement struct {
    ID        int       `gorm:"primaryKey;autoIncrement" json:"id"`
    Title     string    `gorm:"size:255;not null" json:"title"`
    Content   string    `gorm:"type:text" json:"content"`
    Status    string    `gorm:"size:20;default:draft" json:"status"`
    CreatedAt time.Time `gorm:"autoCreateTime" json:"createdAt"`
    UpdatedAt time.Time `gorm:"autoUpdateTime" json:"updatedAt"`
}
```

#### Product 实体

```go
package model

import (
    "time"
    "github.com/shopspring/decimal"
)

// Product 商品实体
type Product struct {
    ID               int             `gorm:"primaryKey;autoIncrement" json:"id"`
    MerchantID       int             `gorm:"not null;index" json:"merchantId"`
    Name             string          `gorm:"size:100;not null" json:"name"`
    Description      string          `gorm:"type:text" json:"description"`
    Price            decimal.Decimal `gorm:"type:decimal(10,2);not null" json:"price"`
    Stock            int             `gorm:"default:0" json:"stock"`
    Image            string          `gorm:"size:255" json:"image"`
    Status           string          `gorm:"size:20;default:enabled" json:"status"`
    LowStockThreshold int            `gorm:"default:10" json:"lowStockThreshold"`
    Category         string          `gorm:"size:50" json:"category"`
    CreatedAt        time.Time       `gorm:"autoCreateTime" json:"createdAt"`
    UpdatedAt        time.Time       `gorm:"autoUpdateTime" json:"updatedAt"`
    
    // 关联
    Merchant *Merchant `gorm:"foreignKey:MerchantID" json:"merchant,omitempty"`
}
```

#### Service 实体

```go
package model

import (
    "time"
    "github.com/shopspring/decimal"
)

// Service 服务实体
type Service struct {
    ID          int             `gorm:"primaryKey;autoIncrement" json:"id"`
    MerchantID  int             `gorm:"not null;index" json:"merchantId"`
    Name        string          `gorm:"size:100;not null" json:"name"`
    Description string          `gorm:"type:text" json:"description"`
    Price       decimal.Decimal `gorm:"type:decimal(10,2);not null" json:"price"`
    Duration    int             `json:"duration"` // 服务时长（分钟）
    Category    string          `gorm:"size:50" json:"category"`
    Image       string          `gorm:"size:255" json:"image"`
    Status      string          `gorm:"size:20;default:enabled" json:"status"`
    CreatedAt   time.Time       `gorm:"autoCreateTime" json:"createdAt"`
    UpdatedAt   time.Time       `gorm:"autoUpdateTime" json:"updatedAt"`
    
    // 关联
    Merchant *Merchant `gorm:"foreignKey:MerchantID" json:"merchant,omitempty"`
}
```

#### Review 实体

```go
package model

import "time"

// Review 评价实体
type Review struct {
    ID            int       `gorm:"primaryKey;autoIncrement" json:"id"`
    UserID        int       `gorm:"not null;index" json:"userId"`
    MerchantID    int       `gorm:"not null;index" json:"merchantId"`
    ServiceID     int       `gorm:"index" json:"serviceId"`
    AppointmentID int       `gorm:"index" json:"appointmentId"`
    Rating        int       `gorm:"not null" json:"rating"` // 1-5
    Comment       string    `gorm:"type:text" json:"comment"`
    ReplyContent  string    `gorm:"type:text" json:"replyContent"`
    ReplyTime     *time.Time `json:"replyTime"`
    Status        string    `gorm:"size:20;default:pending" json:"status"`
    CreatedAt     time.Time `gorm:"autoCreateTime" json:"createdAt"`
    
    // 关联
    User        *User        `gorm:"foreignKey:UserID" json:"user,omitempty"`
    Merchant    *Merchant    `gorm:"foreignKey:MerchantID" json:"merchant,omitempty"`
    Service     *Service     `gorm:"foreignKey:ServiceID" json:"service,omitempty"`
    Appointment *Appointment `gorm:"foreignKey:AppointmentID" json:"appointment,omitempty"`
}
```

#### Activity 实体

```go
package model

import "time"

// Activity 活动实体
type Activity struct {
    ID          int       `gorm:"primaryKey;autoIncrement" json:"id"`
    Name        string    `gorm:"size:100;not null" json:"name"`
    Type        string    `gorm:"size:50" json:"type"`
    Description string    `gorm:"type:text" json:"description"`
    StartTime   time.Time `json:"startTime"`
    EndTime     time.Time `json:"endTime"`
    Status      string    `gorm:"size:20;default:enabled" json:"status"`
    CreatedAt   time.Time `gorm:"autoCreateTime" json:"createdAt"`
    UpdatedAt   time.Time `gorm:"autoUpdateTime" json:"updatedAt"`
}
```

#### ScheduledTask 实体

```go
package model

import "time"

// ScheduledTask 定时任务实体
type ScheduledTask struct {
    ID              int        `gorm:"primaryKey;autoIncrement" json:"id"`
    Name            string     `gorm:"size:100;not null" json:"name"`
    Type            string     `gorm:"size:50;not null" json:"type"`
    CronExpression  string     `gorm:"size:100" json:"cronExpression"`
    Description     string     `gorm:"type:text" json:"description"`
    Status          string     `gorm:"size:20;default:enabled" json:"status"`
    LastExecuteTime *time.Time `json:"lastExecuteTime"`
    NextExecuteTime *time.Time `json:"nextExecuteTime"`
    CreatedAt       time.Time  `gorm:"autoCreateTime" json:"createdAt"`
    UpdatedAt       time.Time  `gorm:"autoUpdateTime" json:"updatedAt"`
}
```

#### SystemConfig 实体

```go
package model

import "time"

// SystemConfig 系统配置实体
type SystemConfig struct {
    ID             int       `gorm:"primaryKey;autoIncrement" json:"id"`
    SiteName       string    `gorm:"size:100" json:"siteName"`
    Logo           string    `gorm:"size:255" json:"logo"`
    ContactEmail   string    `gorm:"size:100" json:"contactEmail"`
    ContactPhone   string    `gorm:"size:20" json:"contactPhone"`
    IcpNumber      string    `gorm:"size:50" json:"icpNumber"`
    SiteDescription string   `gorm:"type:text" json:"siteDescription"`
    SiteKeywords   string    `gorm:"type:text" json:"siteKeywords"`
    FooterText     string    `gorm:"type:text" json:"footerText"`
    CreatedAt      time.Time `gorm:"autoCreateTime" json:"createdAt"`
    UpdatedAt      time.Time `gorm:"autoUpdateTime" json:"updatedAt"`
}
```

#### SystemSettings 实体

```go
package model

import "time"

// SystemSettings 系统设置实体
type SystemSettings struct {
    ID               int       `gorm:"primaryKey;autoIncrement" json:"id"`
    EmailSmtp        string    `gorm:"size:100" json:"emailSmtp"`
    EmailPort        int       `json:"emailPort"`
    EmailUsername    string    `gorm:"size:100" json:"emailUsername"`
    EmailPassword    string    `gorm:"size:255" json:"-"`
    EmailFrom        string    `gorm:"size:100" json:"emailFrom"`
    SmsProvider      string    `gorm:"size:50" json:"smsProvider"`
    SmsApiKey        string    `gorm:"size:255" json:"-"`
    SmsApiSecret     string    `gorm:"size:255" json:"-"`
    SmsSignName      string    `gorm:"size:50" json:"smsSignName"`
    WechatAppId      string    `gorm:"size:100" json:"wechatAppId"`
    WechatAppSecret  string    `gorm:"size:255" json:"-"`
    WechatMchId      string    `gorm:"size:50" json:"wechatMchId"`
    WechatPayKey     string    `gorm:"size:255" json:"-"`
    WechatPayCert    string    `gorm:"type:text" json:"-"`
    AlipayAppId      string    `gorm:"size:100" json:"alipayAppId"`
    AlipayPrivateKey string    `gorm:"type:text" json:"-"`
    AlipayPublicKey  string    `gorm:"type:text" json:"-"`
    AlipayNotifyUrl  string    `gorm:"size:255" json:"alipayNotifyUrl"`
    UploadPath       string    `gorm:"size:255" json:"uploadPath"`
    MaxFileSize      int64     `json:"maxFileSize"`
    AllowedFileTypes string    `gorm:"size:255" json:"allowedFileTypes"`
    CreatedAt        time.Time `gorm:"autoCreateTime" json:"createdAt"`
    UpdatedAt        time.Time `gorm:"autoUpdateTime" json:"updatedAt"`
}
```

#### Role 实体

```go
package model

import "time"

// Role 角色实体
type Role struct {
    ID          int         `gorm:"primaryKey;autoIncrement" json:"id"`
    Name        string      `gorm:"size:50;not null;uniqueIndex" json:"name"`
    Description string      `gorm:"size:255" json:"description"`
    CreatedAt   time.Time   `gorm:"autoCreateTime" json:"createdAt"`
    UpdatedAt   time.Time   `gorm:"autoUpdateTime" json:"updatedAt"`
    
    // 关联
    Permissions []Permission `gorm:"many2many:role_permissions;" json:"permissions,omitempty"`
}
```

#### Permission 实体

```go
package model

import "time"

// Permission 权限实体
type Permission struct {
    ID          int       `gorm:"primaryKey;autoIncrement" json:"id"`
    Name        string    `gorm:"size:50;not null" json:"name"`
    Code        string    `gorm:"size:50;not null;uniqueIndex" json:"code"`
    Description string    `gorm:"size:255" json:"description"`
    CreatedAt   time.Time `gorm:"autoCreateTime" json:"createdAt"`
    
    // 关联
    Roles []Role `gorm:"many2many:role_permissions;" json:"-"`
}
```

#### OperationLog 实体

```go
package model

import "time"

// OperationLog 操作日志实体
type OperationLog struct {
    ID         int       `gorm:"primaryKey;autoIncrement" json:"id"`
    AdminID    int       `gorm:"index" json:"adminId"`
    AdminName  string    `gorm:"size:50" json:"adminName"`
    Action     string    `gorm:"size:100;index" json:"action"`
    TargetType string    `gorm:"size:50" json:"targetType"`
    TargetID   int       `json:"targetId"`
    Detail     string    `gorm:"type:text" json:"detail"`
    IPAddress  string    `gorm:"size:50" json:"ipAddress"`
    CreatedAt  time.Time `gorm:"autoCreateTime;index" json:"createdAt"`
}
```

### 路由注册示例

```go
package router

import (
    "github.com/gin-gonic/gin"
    "petshop/handler"
    "petshop/middleware"
)

func RegisterAdminRoutes(r *gin.Engine, adminHandler *handler.AdminHandler) {
    admin := r.Group("/api/admin")
    admin.Use(middleware.AdminAuth()) // 管理员认证中间件
    
    // Dashboard
    admin.GET("/dashboard", adminHandler.GetDashboardStats)
    admin.GET("/dashboard/pending-merchants", adminHandler.GetPendingMerchantsForDashboard)
    
    // Users
    admin.GET("/users", adminHandler.GetUsers)
    admin.GET("/users/recent", adminHandler.GetRecentUsers)
    admin.GET("/users/:id", adminHandler.GetUserDetail)
    admin.PUT("/users/:id/status", adminHandler.UpdateUserStatus)
    admin.DELETE("/users/:id", adminHandler.DeleteUser)
    admin.PUT("/users/batch/status", adminHandler.BatchUpdateUserStatus)
    admin.DELETE("/users/batch", adminHandler.BatchDeleteUsers)
    
    // Merchants
    admin.GET("/merchants", adminHandler.GetMerchants)
    admin.GET("/merchants/pending", adminHandler.GetPendingMerchants)
    admin.GET("/merchants/:id", adminHandler.GetMerchantDetail)
    admin.PUT("/merchants/:id/status", adminHandler.UpdateMerchantStatus)
    admin.DELETE("/merchants/:id", adminHandler.DeleteMerchant)
    admin.PUT("/merchants/:id/audit", adminHandler.AuditMerchant)
    admin.PUT("/merchants/batch/status", adminHandler.BatchUpdateMerchantStatus)
    admin.DELETE("/merchants/batch", adminHandler.BatchDeleteMerchants)
    
    // Shops (alias for merchants)
    admin.GET("/shops/pending", adminHandler.GetPendingMerchants)
    admin.PUT("/shops/:id/audit", adminHandler.AuditMerchant)
    
    // Services
    admin.GET("/services", adminHandler.GetServices)
    admin.PUT("/services/:id/status", adminHandler.UpdateServiceStatus)
    admin.DELETE("/services/:id", adminHandler.DeleteService)
    admin.PUT("/services/batch/status", adminHandler.BatchUpdateServiceStatus)
    admin.DELETE("/services/batch", adminHandler.BatchDeleteServices)
    
    // Products
    admin.GET("/products", adminHandler.GetProducts)
    admin.GET("/products/:id", adminHandler.GetProductDetail)
    admin.PUT("/products/:id", adminHandler.UpdateProduct)
    admin.PUT("/products/:id/status", adminHandler.UpdateProductStatus)
    admin.DELETE("/products/:id", adminHandler.DeleteProduct)
    admin.PUT("/products/batch/status", adminHandler.BatchUpdateProductStatus)
    admin.DELETE("/products/batch", adminHandler.BatchDeleteProducts)
    
    // Reviews
    admin.GET("/reviews", adminHandler.GetReviews)
    admin.GET("/reviews/pending", adminHandler.GetPendingReviews)
    admin.GET("/reviews/audit", adminHandler.GetPendingReviews) // alias
    admin.PUT("/reviews/:id/audit", adminHandler.AuditReview)
    admin.PUT("/reviews/:id/approve", adminHandler.ApproveReview)
    admin.PUT("/reviews/:id/violation", adminHandler.MarkReviewViolation)
    admin.DELETE("/reviews/:id", adminHandler.DeleteReview)
    admin.PUT("/reviews/batch/status", adminHandler.BatchUpdateReviewStatus)
    admin.DELETE("/reviews/batch", adminHandler.BatchDeleteReviews)
    
    // Announcements
    admin.GET("/announcements", adminHandler.GetAnnouncements)
    admin.POST("/announcements", adminHandler.CreateAnnouncement)
    admin.PUT("/announcements/:id", adminHandler.UpdateAnnouncement)
    admin.DELETE("/announcements/:id", adminHandler.DeleteAnnouncement)
    admin.PUT("/announcements/:id/publish", adminHandler.PublishAnnouncement)
    admin.PUT("/announcements/:id/unpublish", adminHandler.UnpublishAnnouncement)
    admin.PUT("/announcements/batch/publish", adminHandler.BatchPublishAnnouncements)
    admin.PUT("/announcements/batch/unpublish", adminHandler.BatchUnpublishAnnouncements)
    admin.DELETE("/announcements/batch", adminHandler.BatchDeleteAnnouncements)
    
    // System Settings
    admin.GET("/system/settings", adminHandler.GetSystemSettings)
    admin.PUT("/system/settings", adminHandler.UpdateSystemSettings)
    admin.GET("/system/settings/email", adminHandler.GetEmailSettings)
    admin.GET("/system/settings/sms", adminHandler.GetSmsSettings)
    admin.GET("/system/settings/payment", adminHandler.GetPaymentSettings)
    admin.GET("/system/settings/upload", adminHandler.GetUploadSettings)
    admin.GET("/system/config", adminHandler.GetSystemConfig)
    admin.PUT("/system/config", adminHandler.UpdateSystemConfig)
    
    // Activities
    admin.GET("/activities", adminHandler.GetActivities)
    admin.POST("/activities", adminHandler.CreateActivity)
    admin.PUT("/activities/:id", adminHandler.UpdateActivity)
    admin.DELETE("/activities/:id", adminHandler.DeleteActivity)
    admin.PUT("/activities/:id/status", adminHandler.UpdateActivityStatus)
    
    // Tasks
    admin.GET("/tasks", adminHandler.GetTasks)
    admin.POST("/tasks", adminHandler.CreateTask)
    admin.PUT("/tasks/:id", adminHandler.UpdateTask)
    admin.DELETE("/tasks/:id", adminHandler.DeleteTask)
    admin.POST("/tasks/:id/execute", adminHandler.ExecuteTask)
    
    // Roles & Permissions
    admin.GET("/roles", adminHandler.GetRoles)
    admin.POST("/roles", adminHandler.AddRole)
    admin.PUT("/roles/:id", adminHandler.UpdateRole)
    admin.DELETE("/roles/:id", adminHandler.DeleteRole)
    admin.GET("/permissions", adminHandler.GetPermissions)
    
    // Operation Logs
    admin.GET("/operation-logs", adminHandler.GetOperationLogs)
    admin.DELETE("/operation-logs/:id", adminHandler.DeleteOperationLog)
    admin.DELETE("/operation-logs", adminHandler.ClearOperationLogs)
}
```

### 中间件示例

```go
package middleware

import (
    "net/http"
    "github.com/gin-gonic/gin"
    "petshop/dto"
)

// AdminAuth 管理员认证中间件
func AdminAuth() gin.HandlerFunc {
    return func(c *gin.Context) {
        // 从Session或JWT中获取用户信息
        user, exists := c.Get("user")
        if !exists {
            c.JSON(http.StatusUnauthorized, dto.Error[any](401, "未登录"))
            c.Abort()
            return
        }
        
        // 验证是否为管理员
        // 根据实际的用户模型进行类型断言和权限检查
        // u, ok := user.(*model.User)
        // if !ok || u.Role != "admin" {
        //     c.JSON(http.StatusUnauthorized, dto.Error[any](401, "需要管理员权限"))
        //     c.Abort()
        //     return
        // }
        
        c.Next()
    }
}
```

---

## 状态码速查表

### 用户状态

| 状态值 | 说明 |
|--------|------|
| active | 正常 |
| disabled | 禁用 |

### 商家状态

| 状态值 | 说明 |
|--------|------|
| pending | 待审核 |
| approved | 已通过 |
| rejected | 已拒绝 |
| enabled | 启用 |
| disabled | 禁用 |

### 商品/服务状态

| 状态值 | 说明 |
|--------|------|
| enabled | 启用 |
| disabled | 禁用 |

### 评价状态

| 状态值 | 说明 |
|--------|------|
| pending | 待审核 |
| approved | 已通过 |
| rejected | 已拒绝/违规 |

### 公告状态

| 状态值 | 说明 |
|--------|------|
| draft | 草稿 |
| published | 已发布 |

### 活动状态

| 状态值 | 说明 |
|--------|------|
| enabled | 启用 |
| disabled | 禁用 |

### 任务状态

| 状态值 | 说明 |
|--------|------|
| enabled | 启用 |
| disabled | 禁用 |
| running | 运行中 |
