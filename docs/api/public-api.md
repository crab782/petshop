# Public API 文档

## 概述

本文档描述宠物服务平台的公共API接口，用于Java到Go迁移。这些接口**无需认证**即可访问，提供对服务、商家、商品和公告的公开查询功能。

### 基础信息

| 项目 | 说明 |
|------|------|
| 基础路径 | `/api` 或 `/api/public` |
| 协议 | HTTP/HTTPS |
| 数据格式 | JSON |
| 认证要求 | 无需认证（公开接口） |

### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 400 | 请求参数错误 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## DTO 结构定义

### ServiceDTO 服务数据传输对象

```go
type ServiceDTO struct {
    ID           int     `json:"id"`
    Name         string  `json:"name"`
    Description  string  `json:"description"`
    Price        float64 `json:"price"`
    Duration     int     `json:"duration"`
    MerchantID   int     `json:"merchantId"`
    MerchantName string  `json:"merchantName"`
    Category     string  `json:"category"`
    Image        string  `json:"image"`
    Status       string  `json:"status"`
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 服务ID |
| name | string | 服务名称 |
| description | string | 服务描述 |
| price | float64 | 服务价格 |
| duration | int | 服务时长（分钟） |
| merchantId | int | 所属商家ID |
| merchantName | string | 商家名称 |
| category | string | 服务分类 |
| image | string | 服务图片URL |
| status | string | 状态：enabled/disabled |

### ProductDTO 商品数据传输对象

```go
type ProductDTO struct {
    ID         int     `json:"id"`
    Name       string  `json:"name"`
    Description string `json:"description"`
    Price      float64 `json:"price"`
    Stock      int     `json:"stock"`
    MerchantID int     `json:"merchantId"`
    Image      string  `json:"image"`
    Status     string  `json:"status"`
    Category   string  `json:"category"`
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 商品ID |
| name | string | 商品名称 |
| description | string | 商品描述 |
| price | float64 | 商品价格 |
| stock | int | 库存数量 |
| merchantId | int | 所属商家ID |
| image | string | 商品图片URL |
| status | string | 状态：enabled/disabled |
| category | string | 商品分类 |

### MerchantDTO 商家数据传输对象

```go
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
```

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 商家ID |
| name | string | 商家名称 |
| logo | string | 商家Logo URL |
| contact | string | 联系人 |
| phone | string | 联系电话 |
| address | string | 商家地址 |
| description | string | 商家描述 |
| rating | float64 | 评分（1-5） |
| isFavorited | bool | 是否已收藏 |

### AnnouncementDTO 公告数据传输对象

```go
type AnnouncementDTO struct {
    ID          int       `json:"id"`
    Title       string    `json:"title"`
    Content     string    `json:"content"`
    Status      string    `json:"status"`
    PublishTime time.Time `json:"publishTime"`
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 公告ID |
| title | string | 公告标题 |
| content | string | 公告内容 |
| status | string | 状态：published/draft |
| publishTime | time.Time | 发布时间 |

### ReviewDTO 评价数据传输对象

```go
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

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 评价ID |
| userId | int | 用户ID |
| userName | string | 用户名 |
| merchantId | int | 商家ID |
| serviceId | int | 服务ID |
| appointmentId | int | 预约ID |
| rating | int | 评分（1-5） |
| comment | string | 评价内容 |
| createTime | time.Time | 创建时间 |
| serviceName | string | 服务名称 |
| merchantName | string | 商家名称 |

### ApiResponse 统一响应结构

```go
type ApiResponse[T any] struct {
    Code    int    `json:"code"`
    Message string `json:"message"`
    Data    T      `json:"data"`
}
```

---

## API 端点详情

### 1. 获取所有服务（公开）

获取所有可用的宠物服务列表。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/public/services` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

无

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| - | Service[] | 服务列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/public/services"
```

#### 示例响应

```json
[
  {
    "id": 1,
    "name": "宠物洗澡",
    "description": "专业宠物洗澡服务",
    "price": 50.00,
    "duration": 60,
    "merchantId": 1,
    "merchantName": "宠爱之家",
    "category": "洗护",
    "image": "https://example.com/bath.jpg",
    "status": "enabled"
  }
]
```

#### Go 实现参考

```go
func (h *PublicHandler) GetServices(c *gin.Context) {
    services, err := h.serviceService.FindAll()
    if err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }
    c.JSON(200, services)
}
```

---

### 2. 获取服务详情（公开）

根据ID获取指定服务的详细信息。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/public/services/{id}` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| id | int | 是 | path | 服务ID |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| - | Service | 服务详情 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/public/services/1"
```

#### 示例响应

```json
{
  "id": 1,
  "name": "宠物洗澡",
  "description": "专业宠物洗澡服务",
  "price": 50.00,
  "duration": 60,
  "merchantId": 1,
  "merchantName": "宠爱之家",
  "category": "洗护",
  "image": "https://example.com/bath.jpg",
  "status": "enabled"
}
```

#### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 404 | 服务不存在 |

#### Go 实现参考

```go
func (h *PublicHandler) GetService(c *gin.Context) {
    id, _ := strconv.Atoi(c.Param("id"))
    service, err := h.serviceService.FindByID(id)
    if err != nil || service == nil {
        c.Status(404)
        return
    }
    c.JSON(200, service)
}
```

---

### 3. 获取所有商家（公开）

获取所有已审核通过的商家列表。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/public/merchants` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

无

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| - | Merchant[] | 商家列表（仅status=approved） |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/public/merchants"
```

#### 示例响应

```json
[
  {
    "id": 1,
    "name": "宠爱之家",
    "logo": "https://example.com/logo.jpg",
    "contact": "张经理",
    "phone": "13800138000",
    "address": "北京市朝阳区xxx街道",
    "description": "专业宠物服务",
    "rating": 4.5,
    "isFavorited": false
  }
]
```

#### Go 实现参考

```go
func (h *PublicHandler) GetMerchants(c *gin.Context) {
    merchants, err := h.merchantService.FindAll()
    if err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }
    // 过滤已审核通过的商家
    var approved []Merchant
    for _, m := range merchants {
        if m.Status == "approved" {
            approved = append(approved, m)
        }
    }
    c.JSON(200, approved)
}
```

---

### 4. 获取商家详情（公开）

根据ID获取指定商家的详细信息。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/public/merchants/{id}` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| id | int | 是 | path | 商家ID |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| - | Merchant | 商家详情 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/public/merchants/1"
```

#### 示例响应

```json
{
  "id": 1,
  "name": "宠爱之家",
  "logo": "https://example.com/logo.jpg",
  "contact": "张经理",
  "phone": "13800138000",
  "address": "北京市朝阳区xxx街道",
  "description": "专业宠物服务",
  "rating": 4.5,
  "isFavorited": false
}
```

#### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 404 | 商家不存在或未审核通过 |

#### Go 实现参考

```go
func (h *PublicHandler) GetMerchant(c *gin.Context) {
    id, _ := strconv.Atoi(c.Param("id"))
    merchant, err := h.merchantService.FindByID(id)
    if err != nil || merchant == nil || merchant.Status != "approved" {
        c.Status(404)
        return
    }
    c.JSON(200, merchant)
}
```

---

### 5. 获取商家服务（公开）

根据商家ID获取该商家提供的所有服务。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/public/merchants/{id}/services` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| id | int | 是 | path | 商家ID |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| - | Service[] | 服务列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/public/merchants/1/services"
```

#### 示例响应

```json
[
  {
    "id": 1,
    "name": "宠物洗澡",
    "description": "专业宠物洗澡服务",
    "price": 50.00,
    "duration": 60,
    "merchantId": 1,
    "merchantName": "宠爱之家",
    "category": "洗护",
    "image": "https://example.com/bath.jpg",
    "status": "enabled"
  }
]
```

#### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 404 | 商家不存在或未审核通过 |

#### Go 实现参考

```go
func (h *PublicHandler) GetMerchantServices(c *gin.Context) {
    id, _ := strconv.Atoi(c.Param("id"))
    merchant, err := h.merchantService.FindByID(id)
    if err != nil || merchant == nil || merchant.Status != "approved" {
        c.Status(404)
        return
    }
    services, err := h.serviceService.FindByMerchantID(id)
    if err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }
    c.JSON(200, services)
}
```

---

### 6. 获取服务列表（带筛选）

获取服务列表，支持多种筛选条件。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/services` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| name | string | 否 | query | 服务名称关键字 |
| minPrice | float64 | 否 | query | 最低价格 |
| maxPrice | float64 | 否 | query | 最高价格 |
| minDuration | int | 否 | query | 最短时长（分钟） |
| maxDuration | int | 否 | query | 最长时长（分钟） |
| status | string | 否 | query | 状态筛选 |
| page | int | 否 | query | 页码（默认0） |
| pageSize | int | 否 | query | 每页数量（默认10） |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Service[] | 服务列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/services?name=洗澡&minPrice=30&maxPrice=100&page=0&pageSize=10"
```

#### 示例响应

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "宠物洗澡",
      "description": "专业宠物洗澡服务",
      "price": 50.00,
      "duration": 60,
      "merchantId": 1,
      "merchantName": "宠爱之家",
      "category": "洗护",
      "image": "https://example.com/bath.jpg",
      "status": "enabled"
    }
  ]
}
```

#### Go 实现参考

```go
func (h *ServiceHandler) GetServices(c *gin.Context) {
    name := c.Query("name")
    minPrice, _ := strconv.ParseFloat(c.Query("minPrice"), 64)
    maxPrice, _ := strconv.ParseFloat(c.Query("maxPrice"), 64)
    minDuration, _ := strconv.Atoi(c.Query("minDuration"))
    maxDuration, _ := strconv.Atoi(c.Query("maxDuration"))
    status := c.Query("status")
    page, _ := strconv.Atoi(c.DefaultQuery("page", "0"))
    pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "10"))
    
    services, err := h.serviceService.SearchServices(name, minPrice, maxPrice, 
        minDuration, maxDuration, status, page, pageSize)
    if err != nil {
        c.JSON(500, ApiResponse{Code: 500, Message: err.Error()})
        return
    }
    c.JSON(200, ApiResponse{Code: 200, Message: "success", Data: services})
}
```

---

### 7. 获取服务详情

根据ID获取指定服务的详细信息。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/services/{id}` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| id | int | 是 | path | 服务ID |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Service | 服务详情 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/services/1"
```

#### 示例响应

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "name": "宠物洗澡",
    "description": "专业宠物洗澡服务",
    "price": 50.00,
    "duration": 60,
    "merchantId": 1,
    "merchantName": "宠爱之家",
    "category": "洗护",
    "image": "https://example.com/bath.jpg",
    "status": "enabled"
  }
}
```

#### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 404 | 服务不存在 |

#### Go 实现参考

```go
func (h *ServiceHandler) GetServiceByID(c *gin.Context) {
    id, _ := strconv.Atoi(c.Param("id"))
    service, err := h.serviceService.FindByID(id)
    if err != nil || service == nil {
        c.JSON(404, ApiResponse{Code: 404, Message: "Service not found"})
        return
    }
    c.JSON(200, ApiResponse{Code: 200, Message: "success", Data: service})
}
```

---

### 8. 搜索服务

根据关键字搜索服务。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/services/search` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| keyword | string | 否 | query | 搜索关键字 |
| merchantId | int | 否 | query | 商家ID筛选 |
| sortBy | string | 否 | query | 排序字段（price/duration/name） |
| sortOrder | string | 否 | query | 排序方向（asc/desc） |
| page | int | 否 | query | 页码（默认0） |
| pageSize | int | 否 | query | 每页数量（默认10） |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Service[] | 服务列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/services/search?keyword=洗澡&sortBy=price&sortOrder=asc"
```

#### 示例响应

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "宠物洗澡",
      "description": "专业宠物洗澡服务",
      "price": 50.00,
      "duration": 60,
      "merchantId": 1,
      "merchantName": "宠爱之家",
      "category": "洗护",
      "image": "https://example.com/bath.jpg",
      "status": "enabled"
    }
  ]
}
```

#### Go 实现参考

```go
func (h *ServiceHandler) SearchServices(c *gin.Context) {
    keyword := c.Query("keyword")
    merchantID, _ := strconv.Atoi(c.Query("merchantId"))
    sortBy := c.Query("sortBy")
    sortOrder := c.Query("sortOrder")
    page, _ := strconv.Atoi(c.DefaultQuery("page", "0"))
    pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "10"))
    
    services, err := h.serviceService.SearchServices(keyword, merchantID, sortBy, sortOrder, page, pageSize)
    if err != nil {
        c.JSON(500, ApiResponse{Code: 500, Message: err.Error()})
        return
    }
    c.JSON(200, ApiResponse{Code: 200, Message: "success", Data: services})
}
```

---

### 9. 获取推荐服务

获取推荐服务列表。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/services/recommended` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| limit | int | 否 | query | 返回数量限制（默认10） |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Service[] | 推荐服务列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/services/recommended?limit=5"
```

#### 示例响应

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "宠物洗澡",
      "description": "专业宠物洗澡服务",
      "price": 50.00,
      "duration": 60,
      "merchantId": 1,
      "merchantName": "宠爱之家",
      "category": "洗护",
      "image": "https://example.com/bath.jpg",
      "status": "enabled"
    }
  ]
}
```

#### Go 实现参考

```go
func (h *ServiceHandler) GetRecommendedServices(c *gin.Context) {
    limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
    services, err := h.serviceService.GetRecommendedServices(limit)
    if err != nil {
        c.JSON(500, ApiResponse{Code: 500, Message: err.Error()})
        return
    }
    c.JSON(200, ApiResponse{Code: 200, Message: "success", Data: services})
}
```

---

### 10. 获取商品列表

获取商品列表，支持多种筛选条件。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/products` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| name | string | 否 | query | 商品名称关键字 |
| minPrice | float64 | 否 | query | 最低价格 |
| maxPrice | float64 | 否 | query | 最高价格 |
| minStock | int | 否 | query | 最小库存 |
| status | string | 否 | query | 状态筛选 |
| categoryId | int | 否 | query | 分类ID |
| page | int | 否 | query | 页码（默认0） |
| pageSize | int | 否 | query | 每页数量（默认10） |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Product[] | 商品列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/products?name=狗粮&minPrice=50&page=0&pageSize=10"
```

#### 示例响应

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "优质狗粮",
      "description": "高蛋白营养狗粮",
      "price": 128.00,
      "stock": 100,
      "merchantId": 1,
      "image": "https://example.com/dogfood.jpg",
      "status": "enabled",
      "category": "食品"
    }
  ]
}
```

#### Go 实现参考

```go
func (h *ProductHandler) GetProducts(c *gin.Context) {
    name := c.Query("name")
    minPrice, _ := strconv.ParseFloat(c.Query("minPrice"), 64)
    maxPrice, _ := strconv.ParseFloat(c.Query("maxPrice"), 64)
    minStock, _ := strconv.Atoi(c.Query("minStock"))
    status := c.Query("status")
    categoryID, _ := strconv.Atoi(c.Query("categoryId"))
    page, _ := strconv.Atoi(c.DefaultQuery("page", "0"))
    pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "10"))
    
    products, err := h.productService.SearchProducts(name, minPrice, maxPrice, 
        minStock, status, categoryID, page, pageSize)
    if err != nil {
        c.JSON(500, ApiResponse{Code: 500, Message: err.Error()})
        return
    }
    c.JSON(200, ApiResponse{Code: 200, Message: "success", Data: products})
}
```

---

### 11. 获取商品详情

根据ID获取指定商品的详细信息。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/products/{id}` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| id | int | 是 | path | 商品ID |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Product | 商品详情 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/products/1"
```

#### 示例响应

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "name": "优质狗粮",
    "description": "高蛋白营养狗粮",
    "price": 128.00,
    "stock": 100,
    "merchantId": 1,
    "image": "https://example.com/dogfood.jpg",
    "status": "enabled",
    "category": "食品"
  }
}
```

#### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 404 | 商品不存在 |

#### Go 实现参考

```go
func (h *ProductHandler) GetProductByID(c *gin.Context) {
    id, _ := strconv.Atoi(c.Param("id"))
    product, err := h.productService.FindByID(id)
    if err != nil || product == nil {
        c.JSON(404, ApiResponse{Code: 404, Message: "Product not found"})
        return
    }
    c.JSON(200, ApiResponse{Code: 200, Message: "success", Data: product})
}
```

---

### 12. 搜索商品

根据关键字搜索商品。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/products/search` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| keyword | string | 否 | query | 搜索关键字 |
| merchantId | int | 否 | query | 商家ID筛选 |
| sortBy | string | 否 | query | 排序字段（price/stock/name） |
| sortOrder | string | 否 | query | 排序方向（asc/desc） |
| page | int | 否 | query | 页码（默认0） |
| pageSize | int | 否 | query | 每页数量（默认10） |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Product[] | 商品列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/products/search?keyword=狗粮&sortBy=price&sortOrder=asc"
```

#### 示例响应

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "优质狗粮",
      "description": "高蛋白营养狗粮",
      "price": 128.00,
      "stock": 100,
      "merchantId": 1,
      "image": "https://example.com/dogfood.jpg",
      "status": "enabled",
      "category": "食品"
    }
  ]
}
```

#### Go 实现参考

```go
func (h *ProductHandler) SearchProducts(c *gin.Context) {
    keyword := c.Query("keyword")
    merchantID, _ := strconv.Atoi(c.Query("merchantId"))
    sortBy := c.Query("sortBy")
    sortOrder := c.Query("sortOrder")
    page, _ := strconv.Atoi(c.DefaultQuery("page", "0"))
    pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "10"))
    
    products, err := h.productService.SearchProducts(keyword, merchantID, sortBy, sortOrder, page, pageSize)
    if err != nil {
        c.JSON(500, ApiResponse{Code: 500, Message: err.Error()})
        return
    }
    c.JSON(200, ApiResponse{Code: 200, Message: "success", Data: products})
}
```

---

### 13. 获取商品评价

获取指定商品的评价列表。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/products/{id}/reviews` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| id | int | 是 | path | 商品ID |
| rating | int | 否 | query | 评分筛选（1-5） |
| page | int | 否 | query | 页码（默认0） |
| pageSize | int | 否 | query | 每页数量（默认10） |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Review[] | 评价列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/products/1/reviews?rating=5&page=0&pageSize=10"
```

#### 示例响应

```json
{
  "code": 200,
  "message": "success",
  "data": []
}
```

#### Go 实现参考

```go
func (h *ProductHandler) GetProductReviews(c *gin.Context) {
    id, _ := strconv.Atoi(c.Param("id"))
    rating, _ := strconv.Atoi(c.Query("rating"))
    page, _ := strconv.Atoi(c.DefaultQuery("page", "0"))
    pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "10"))
    
    reviews, err := h.reviewService.GetProductReviews(id, rating, page, pageSize)
    if err != nil {
        c.JSON(500, ApiResponse{Code: 500, Message: err.Error()})
        return
    }
    c.JSON(200, ApiResponse{Code: 200, Message: "success", Data: reviews})
}
```

---

### 14. 获取商家列表

获取所有商家列表。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/merchants` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

无

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Merchant[] | 商家列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/merchants"
```

#### 示例响应

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "宠爱之家",
      "logo": "https://example.com/logo.jpg",
      "contact": "张经理",
      "phone": "13800138000",
      "address": "北京市朝阳区xxx街道",
      "description": "专业宠物服务",
      "rating": 4.5,
      "isFavorited": false
    }
  ]
}
```

---

### 15. 搜索商家

根据关键字搜索商家。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/merchants/search` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| keyword | string | 否 | query | 搜索关键字 |
| page | int | 否 | query | 页码（默认0） |
| pageSize | int | 否 | query | 每页数量（默认10） |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Merchant[] | 商家列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/merchants/search?keyword=宠爱"
```

---

### 16. 获取商家详情

根据ID获取商家详情。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/merchant/{id}` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| id | int | 是 | path | 商家ID |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Merchant | 商家详情 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/merchant/1"
```

---

### 17. 获取商家服务列表

获取指定商家的所有服务。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/merchant/{id}/services` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| id | int | 是 | path | 商家ID |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Service[] | 服务列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/merchant/1/services"
```

---

### 18. 获取商家商品列表

获取指定商家的所有商品。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/merchant/{id}/products` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| id | int | 是 | path | 商家ID |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Product[] | 商品列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/merchant/1/products"
```

---

### 19. 获取商家评价列表

获取指定商家的所有评价。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/merchant/{id}/reviews` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| id | int | 是 | path | 商家ID |
| page | int | 否 | query | 页码（默认0） |
| pageSize | int | 否 | query | 每页数量（默认10） |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | Review[] | 评价列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/merchant/1/reviews"
```

---

### 20. 获取商家可预约时段

获取指定商家的可预约时间段。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/merchant/{id}/available-slots` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| id | int | 是 | path | 商家ID |
| date | string | 否 | query | 日期（格式：YYYY-MM-DD） |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| code | int | 响应码 |
| message | string | 响应消息 |
| data | TimeSlot[] | 可预约时段列表 |

```go
type TimeSlot struct {
    StartTime string `json:"startTime"`
    EndTime   string `json:"endTime"`
    Available bool   `json:"available"`
}
```

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/merchant/1/available-slots?date=2026-04-25"
```

#### 示例响应

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "startTime": "09:00",
      "endTime": "10:00",
      "available": true
    },
    {
      "startTime": "10:00",
      "endTime": "11:00",
      "available": false
    }
  ]
}
```

---

### 21. 获取公告列表

获取所有已发布的公告列表。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/announcements` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

无

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| - | AnnouncementDTO[] | 公告列表（仅status=published） |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/announcements"
```

#### 示例响应

```json
[
  {
    "id": 1,
    "title": "平台升级公告",
    "content": "系统将于今晚进行升级维护...",
    "status": "published",
    "publishTime": "2026-04-20T10:00:00"
  }
]
```

#### Go 实现参考

```go
func (h *AnnouncementHandler) GetAnnouncements(c *gin.Context) {
    announcements, err := h.announcementService.FindAllPublished()
    if err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }
    c.JSON(200, announcements)
}
```

---

### 22. 获取公告详情

根据ID获取指定公告的详细信息。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/announcements/{id}` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| id | int | 是 | path | 公告ID |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| - | AnnouncementDTO | 公告详情 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/announcements/1"
```

#### 示例响应

```json
{
  "id": 1,
  "title": "平台升级公告",
  "content": "系统将于今晚进行升级维护...",
  "status": "published",
  "publishTime": "2026-04-20T10:00:00"
}
```

#### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 404 | 公告不存在 |

#### Go 实现参考

```go
func (h *AnnouncementHandler) GetAnnouncement(c *gin.Context) {
    id, _ := strconv.Atoi(c.Param("id"))
    announcement, err := h.announcementService.FindByID(id)
    if err != nil || announcement == nil {
        c.Status(404)
        return
    }
    c.JSON(200, announcement)
}
```

---

## Go 路由配置参考

```go
func SetupPublicRoutes(r *gin.Engine, handlers *Handlers) {
    // Public API 路由（无需认证）
    public := r.Group("/api/public")
    {
        public.GET("/services", handlers.Public.GetServices)
        public.GET("/services/:id", handlers.Public.GetService)
        public.GET("/merchants", handlers.Public.GetMerchants)
        public.GET("/merchants/:id", handlers.Public.GetMerchant)
        public.GET("/merchants/:id/services", handlers.Public.GetMerchantServices)
    }
    
    // Services API
    services := r.Group("/api/services")
    {
        services.GET("", handlers.Service.GetServices)
        services.GET("/:id", handlers.Service.GetServiceByID)
        services.GET("/search", handlers.Service.SearchServices)
        services.GET("/recommended", handlers.Service.GetRecommendedServices)
    }
    
    // Products API
    products := r.Group("/api/products")
    {
        products.GET("", handlers.Product.GetProducts)
        products.GET("/:id", handlers.Product.GetProductByID)
        products.GET("/search", handlers.Product.SearchProducts)
        products.GET("/:id/reviews", handlers.Product.GetProductReviews)
    }
    
    // Merchants API
    merchants := r.Group("/api/merchants")
    {
        merchants.GET("", handlers.Merchant.GetMerchants)
        merchants.GET("/search", handlers.Merchant.SearchMerchants)
    }
    
    // Merchant API（单数形式）
    merchant := r.Group("/api/merchant")
    {
        merchant.GET("/:id", handlers.Merchant.GetMerchantByID)
        merchant.GET("/:id/services", handlers.Merchant.GetMerchantServices)
        merchant.GET("/:id/products", handlers.Merchant.GetMerchantProducts)
        merchant.GET("/:id/reviews", handlers.Merchant.GetMerchantReviews)
        merchant.GET("/:id/available-slots", handlers.Merchant.GetAvailableSlots)
    }
    
    // Announcements API
    announcements := r.Group("/api/announcements")
    {
        announcements.GET("", handlers.Announcement.GetAnnouncements)
        announcements.GET("/:id", handlers.Announcement.GetAnnouncement)
    }
}
```

---

## 数据模型定义

### Service 实体

```go
type Service struct {
    ID          int       `json:"id" gorm:"primaryKey;autoIncrement"`
    MerchantID  int       `json:"merchantId" gorm:"column:merchant_id"`
    Name        string    `json:"name" gorm:"column:name"`
    Description string    `json:"description" gorm:"column:description"`
    Price       float64   `json:"price" gorm:"column:price"`
    Duration    int       `json:"duration" gorm:"column:duration"`
    Category    string    `json:"category" gorm:"column:category"`
    Image       string    `json:"image" gorm:"column:image"`
    Status      string    `json:"status" gorm:"column:status;default:enabled"`
    CreatedAt   time.Time `json:"createdAt" gorm:"column:created_at;autoCreateTime"`
    UpdatedAt   time.Time `json:"updatedAt" gorm:"column:updated_at;autoUpdateTime"`
    Merchant    *Merchant `json:"merchant,omitempty" gorm:"foreignKey:MerchantID"`
}
```

### Merchant 实体

```go
type Merchant struct {
    ID            int       `json:"id" gorm:"primaryKey;autoIncrement"`
    Name          string    `json:"name" gorm:"column:name"`
    ContactPerson string    `json:"contactPerson" gorm:"column:contact_person"`
    Phone         string    `json:"phone" gorm:"column:phone"`
    Email         string    `json:"email" gorm:"column:email"`
    Password      string    `json:"-" gorm:"column:password"`
    Address       string    `json:"address" gorm:"column:address"`
    Logo          string    `json:"logo" gorm:"column:logo"`
    Status        string    `json:"status" gorm:"column:status;default:pending"`
    CreatedAt     time.Time `json:"createdAt" gorm:"column:created_at;autoCreateTime"`
    UpdatedAt     time.Time `json:"updatedAt" gorm:"column:updated_at;autoUpdateTime"`
}
```

### Product 实体

```go
type Product struct {
    ID               int       `json:"id" gorm:"primaryKey;autoIncrement"`
    MerchantID       int       `json:"merchantId" gorm:"column:merchant_id"`
    Name             string    `json:"name" gorm:"column:name"`
    Description      string    `json:"description" gorm:"column:description"`
    Price            float64   `json:"price" gorm:"column:price"`
    Stock            int       `json:"stock" gorm:"column:stock"`
    Image            string    `json:"image" gorm:"column:image"`
    Status           string    `json:"status" gorm:"column:status;default:enabled"`
    LowStockThreshold int      `json:"lowStockThreshold" gorm:"column:low_stock_threshold;default:10"`
    Category         string    `json:"category" gorm:"column:category"`
    CreatedAt        time.Time `json:"createdAt" gorm:"column:created_at;autoCreateTime"`
    UpdatedAt        time.Time `json:"updatedAt" gorm:"column:updated_at;autoUpdateTime"`
    Merchant         *Merchant `json:"merchant,omitempty" gorm:"foreignKey:MerchantID"`
}
```

### Review 实体

```go
type Review struct {
    ID            int       `json:"id" gorm:"primaryKey;autoIncrement"`
    UserID        int       `json:"userId" gorm:"column:user_id"`
    MerchantID    int       `json:"merchantId" gorm:"column:merchant_id"`
    ServiceID     int       `json:"serviceId" gorm:"column:service_id"`
    AppointmentID int       `json:"appointmentId" gorm:"column:appointment_id"`
    Rating        int       `json:"rating" gorm:"column:rating"`
    Comment       string    `json:"comment" gorm:"column:comment"`
    ReplyContent  string    `json:"replyContent" gorm:"column:reply_content"`
    ReplyTime     time.Time `json:"replyTime" gorm:"column:reply_time"`
    CreatedAt     time.Time `json:"createdAt" gorm:"column:created_at;autoCreateTime"`
    Status        string    `json:"status" gorm:"column:status;default:pending"`
    User          *User     `json:"user,omitempty" gorm:"foreignKey:UserID"`
    Merchant      *Merchant `json:"merchant,omitempty" gorm:"foreignKey:MerchantID"`
    Service       *Service  `json:"service,omitempty" gorm:"foreignKey:ServiceID"`
}
```

### Announcement 实体

```go
type Announcement struct {
    ID        int       `json:"id" gorm:"primaryKey;autoIncrement"`
    Title     string    `json:"title" gorm:"column:title"`
    Content   string    `json:"content" gorm:"column:content"`
    Status    string    `json:"status" gorm:"column:status;default:draft"`
    CreatedAt time.Time `json:"createdAt" gorm:"column:created_at;autoCreateTime"`
    UpdatedAt time.Time `json:"updatedAt" gorm:"column:updated_at;autoUpdateTime"`
}
```

---

*文档生成时间: 2026-04-25*
