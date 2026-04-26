# 商家端 API 文档 (Java to Go 迁移指南)

## 目录

1. [API 概览](#api-概览)
2. [DTO 定义](#dto-定义)
3. [资料管理](#资料管理)
4. [服务管理](#服务管理)
5. [商品管理](#商品管理)
6. [预约管理](#预约管理)
7. [订单管理](#订单管理)
8. [评价管理](#评价管理)
9. [分类管理](#分类管理)
10. [统计分析](#统计分析)
11. [店铺设置](#店铺设置)
12. [账号管理](#账号管理)

---

## API 概览

### 模块说明

商家端 API 模块提供宠物服务平台的商家运营管理功能，包括：

- **资料管理**: 商家信息查看与编辑
- **服务管理**: 宠物服务项目的 CRUD 操作
- **商品管理**: 宠物商品的管理与库存控制
- **预约管理**: 服务预约的处理与状态流转
- **订单管理**: 商品订单的处理与物流管理
- **评价管理**: 用户评价查看与回复
- **分类管理**: 商品分类的管理
- **统计分析**: 营收与预约数据统计
- **店铺设置**: 营业状态与通知配置
- **账号管理**: 密码修改与联系方式绑定

### 认证方式

所有商家端 API 均需要 JWT 认证，请求头需携带：

```
Authorization: Bearer <access_token>
```

### 基础路径

```
/api/merchant
```

### 统一响应格式

```json
{
  "code": 200,
  "message": "操作成功",
  "data": { ... }
}
```

---

## DTO 定义

### MerchantDTO

商家基础信息传输对象

**Java 定义:**
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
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

**Go 实现:**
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

---

### MerchantDetailDTO

商家详细信息传输对象

**Java 定义:**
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
}
```

**Go 实现:**
```go
type MerchantDetailDTO struct {
    ID              int                `json:"id"`
    Name            string             `json:"name"`
    ContactPerson   string             `json:"contactPerson"`
    Phone           string             `json:"phone"`
    Email           string             `json:"email"`
    Address         string             `json:"address"`
    Logo            string             `json:"logo"`
    Status          string             `json:"status"`
    CreatedAt       time.Time          `json:"createdAt"`
    UpdatedAt       time.Time          `json:"updatedAt"`
    Services        []ServiceDTO       `json:"services"`
    Products        []ProductDTO       `json:"products"`
    Appointments    []AppointmentDTO   `json:"appointments"`
    Reviews         []ReviewDTO        `json:"reviews"`
    ServiceCount    int64              `json:"serviceCount"`
    ProductCount    int64              `json:"productCount"`
    AppointmentCount int64             `json:"appointmentCount"`
    ReviewCount     int64              `json:"reviewCount"`
    AverageRating   float64            `json:"averageRating"`
}
```

---

### ServiceDTO

服务信息传输对象

**Java 定义:**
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
}
```

**Go 实现:**
```go
type ServiceDTO struct {
    ID          int       `json:"id"`
    Name        string    `json:"name"`
    Description string    `json:"description"`
    Price       float64   `json:"price"`
    Duration    int       `json:"duration"`
    MerchantID  int       `json:"merchantId"`
    MerchantName string   `json:"merchantName"`
    Category    string    `json:"category"`
    Image       string    `json:"image"`
    Status      string    `json:"status"`
}
```

---

### ProductDTO

商品信息传输对象

**Java 定义:**
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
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

**Go 实现:**
```go
type ProductDTO struct {
    ID          int       `json:"id"`
    Name        string    `json:"name"`
    Description string    `json:"description"`
    Price       float64   `json:"price"`
    Stock       int       `json:"stock"`
    MerchantID  int       `json:"merchantId"`
    Image       string    `json:"image"`
    Status      string    `json:"status"`
    Category    string    `json:"category"`
}
```

---

### ReviewDTO

评价信息传输对象

**Java 定义:**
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
}
```

**Go 实现:**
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

---

### DashboardStatsDTO

首页统计数据传输对象

**Java 定义:**
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDTO {
    private long userCount;
    private long merchantCount;
    private long orderCount;
    private long serviceCount;
}
```

**Go 实现:**
```go
type DashboardStatsDTO struct {
    UserCount    int64 `json:"userCount"`
    MerchantCount int64 `json:"merchantCount"`
    OrderCount   int64 `json:"orderCount"`
    ServiceCount int64 `json:"serviceCount"`
}
```

---

### BatchOperationRequest

批量操作请求对象

**Java 定义:**
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BatchOperationRequest {
    private List<Integer> ids;
}
```

**Go 实现:**
```go
type BatchOperationRequest struct {
    IDs []int `json:"ids" binding:"required,min=1"`
}
```

---

## 资料管理

### 获取商家资料

获取当前登录商家的详细信息。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/profile` |
| **Method** | GET |
| **认证** | 需要 JWT |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 商家ID |
| name | string | 商家名称 |
| contactPerson | string | 联系人 |
| phone | string | 联系电话 |
| email | string | 邮箱 |
| address | string | 地址 |
| logo | string | Logo URL |
| status | string | 状态(pending/approved/rejected) |
| createdAt | datetime | 创建时间 |
| updatedAt | datetime | 更新时间 |

**成功响应示例:**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "name": "萌宠之家",
    "contactPerson": "张三",
    "phone": "13800138000",
    "email": "merchant@example.com",
    "address": "北京市朝阳区xxx街道",
    "logo": "https://example.com/logo.jpg",
    "status": "approved",
    "createdAt": "2024-01-01T10:00:00",
    "updatedAt": "2024-01-15T14:30:00"
  }
}
```

**HTTP 状态码:**

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 401 | 未授权 |
| 500 | 服务器错误 |

**Go Handler 签名:**
```go
func (h *MerchantHandler) GetProfile(c *gin.Context) {
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

### 获取商家信息

与 `/profile` 接口功能相同，获取当前登录商家信息。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/info` |
| **Method** | GET |
| **认证** | 需要 JWT |

**响应结构:** 同 `/profile`

---

### 更新商家资料

更新当前登录商家的资料信息。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/profile` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| name | string | 是 | 商家名称 | 最大100字符 |
| contactPerson | string | 是 | 联系人 | 最大50字符 |
| phone | string | 是 | 联系电话 | 最大20字符 |
| email | string | 是 | 邮箱 | 邮箱格式 |
| address | string | 是 | 地址 | 最大255字符 |
| logo | string | 否 | Logo URL | - |

**请求示例:**
```json
{
  "name": "萌宠之家",
  "contactPerson": "张三",
  "phone": "13800138000",
  "email": "merchant@example.com",
  "address": "北京市朝阳区xxx街道",
  "logo": "https://example.com/logo.jpg"
}
```

**业务逻辑:**
1. 验证商家身份
2. 设置商家ID为当前登录商家
3. 保留原有密码和状态字段
4. 更新商家信息

**Go Handler 签名:**
```go
func (h *MerchantHandler) UpdateProfile(c *gin.Context) {
    var req UpdateMerchantRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(400, ApiResponse{Code: 400, Message: err.Error()})
        return
    }
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

### 更新商家信息

与 `/profile` PUT 接口功能相同。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/info` |
| **Method** | PUT |
| **认证** | 需要 JWT |

---

## 服务管理

### 获取服务列表

获取当前商家所有服务项目。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/services` |
| **Method** | GET |
| **认证** | 需要 JWT |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 服务ID |
| name | string | 服务名称 |
| description | string | 服务描述 |
| price | decimal | 价格 |
| duration | int | 时长(分钟) |
| image | string | 图片URL |
| status | string | 状态(enabled/disabled) |
| createdAt | datetime | 创建时间 |

**成功响应示例:**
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
      "image": "https://example.com/bath.jpg",
      "status": "enabled",
      "createdAt": "2024-01-01T10:00:00"
    }
  ]
}
```

**Go Handler 签名:**
```go
func (h *MerchantHandler) GetServices(c *gin.Context) {
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

### 获取服务详情

获取指定服务的详细信息。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/services/{id}` |
| **Method** | GET |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 服务ID |

**错误场景:**

| HTTP 状态码 | 错误信息 | 说明 |
|-------------|----------|------|
| 404 | 服务不存在 | 服务ID无效 |
| 403 | 无权查看此服务 | 非当前商家的服务 |

---

### 添加服务

添加新的服务项目。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/services` |
| **Method** | POST |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| name | string | 是 | 服务名称 | 非空，最大100字符 |
| description | string | 否 | 服务描述 | - |
| price | decimal | 是 | 价格 | 大于等于0 |
| duration | int | 是 | 时长(分钟) | 大于0 |
| image | string | 否 | 图片URL | - |

**请求示例:**
```json
{
  "name": "宠物美容",
  "description": "专业宠物美容服务，包括洗澡、剪毛、修指甲",
  "price": 120.00,
  "duration": 90,
  "image": "https://example.com/grooming.jpg"
}
```

**业务逻辑:**
1. 验证商家身份
2. 验证必填字段
3. 验证价格和时长有效性
4. 设置商家关联
5. 创建服务记录

**Go Handler 签名:**
```go
func (h *MerchantHandler) AddService(c *gin.Context) {
    var req CreateServiceRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(400, ApiResponse{Code: 400, Message: err.Error()})
        return
    }
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

### 更新服务

更新指定服务的信息。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/services/{id}` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 服务ID |

**请求参数:** 同添加服务

**业务逻辑:**
1. 验证商家身份
2. 验证服务存在且属于当前商家
3. 验证必填字段
4. 保留创建时间
5. 更新服务信息

**错误场景:**

| HTTP 状态码 | 错误信息 | 说明 |
|-------------|----------|------|
| 404 | 服务不存在 | 服务ID无效 |
| 403 | 无权操作此服务 | 非当前商家的服务 |
| 400 | 服务名称不能为空 | 名称验证失败 |
| 400 | 服务价格无效 | 价格小于0 |
| 400 | 服务时长无效 | 时长小于等于0 |

---

### 删除服务

删除指定的服务项目。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/services/{id}` |
| **Method** | DELETE |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 服务ID |

**业务逻辑:**
1. 验证商家身份
2. 验证服务存在且属于当前商家
3. 删除服务记录

---

### 批量更新服务状态

批量启用或禁用服务。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/services/batch/status` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| ids | []int | 是 | 服务ID列表 | 非空 |
| status | string | 是 | 目标状态 | enabled/disabled |

**请求示例:**
```json
{
  "ids": [1, 2, 3],
  "status": "enabled"
}
```

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| updatedCount | int | 成功更新数量 |
| requestedCount | int | 请求更新数量 |

**响应示例:**
```json
{
  "code": 200,
  "message": "批量更新服务状态成功",
  "data": {
    "updatedCount": 3,
    "requestedCount": 3
  }
}
```

---

### 批量删除服务

批量删除服务项目。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/services/batch` |
| **Method** | DELETE |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| ids | []int | 是 | 服务ID列表 |

**业务逻辑:**
1. 验证所有服务存在且属于当前商家
2. 逐个删除服务

**错误场景:**

| HTTP 状态码 | 错误信息 | 说明 |
|-------------|----------|------|
| 400 | 服务ID列表不能为空 | ids为空 |
| 404 | 服务ID X 不存在或无权限 | 某个服务无效 |

---

## 商品管理

### 获取商品列表

获取当前商家所有商品。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/products` |
| **Method** | GET |
| **认证** | 需要 JWT |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 商品ID |
| name | string | 商品名称 |
| description | string | 商品描述 |
| price | decimal | 价格 |
| stock | int | 库存 |
| image | string | 图片URL |
| status | string | 状态(enabled/disabled) |
| category | string | 分类 |
| createdAt | datetime | 创建时间 |

---

### 分页获取商品

分页查询商品列表，支持筛选和排序。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/products/paged` |
| **Method** | GET |
| **认证** | 需要 JWT |

**查询参数:**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | int | 否 | 0 | 页码(从0开始) |
| pageSize | int | 否 | 10 | 每页大小 |
| sortBy | string | 否 | createdAt | 排序字段 |
| sortDir | string | 否 | desc | 排序方向(asc/desc) |
| status | string | 否 | - | 状态筛选 |
| name | string | 否 | - | 名称关键字 |
| category | string | 否 | - | 分类筛选 |
| minPrice | decimal | 否 | - | 最低价格 |
| maxPrice | decimal | 否 | - | 最高价格 |
| stockStatus | string | 否 | - | 库存状态 |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| list | []Product | 商品列表 |
| total | int64 | 总记录数 |
| page | int | 当前页码 |
| pageSize | int | 每页大小 |

**响应示例:**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [...],
    "total": 100,
    "page": 0,
    "pageSize": 10
  }
}
```

**Go Handler 签名:**
```go
func (h *MerchantHandler) GetProductsPaged(c *gin.Context) {
    var req ProductListRequest
    if err := c.ShouldBindQuery(&req); err != nil {
        c.JSON(400, ApiResponse{Code: 400, Message: err.Error()})
        return
    }
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

### 获取商品详情

获取指定商品的详细信息。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/products/{id}` |
| **Method** | GET |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 商品ID |

---

### 添加商品

添加新的商品。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/products` |
| **Method** | POST |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| name | string | 是 | 商品名称 | 非空 |
| description | string | 否 | 商品描述 | - |
| price | decimal | 是 | 价格 | 大于等于0 |
| stock | int | 是 | 库存 | 大于等于0 |
| image | string | 否 | 图片URL | - |
| category | string | 否 | 分类 | - |

**请求示例:**
```json
{
  "name": "宠物狗粮",
  "description": "高品质宠物狗粮，5kg装",
  "price": 199.00,
  "stock": 100,
  "image": "https://example.com/dog-food.jpg",
  "category": "食品"
}
```

---

### 更新商品

更新指定商品的信息。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/products/{id}` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 商品ID |

**请求参数:** 同添加商品

---

### 删除商品

删除指定的商品。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/products/{id}` |
| **Method** | DELETE |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 商品ID |

---

### 更新商品状态

启用或禁用单个商品。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/products/{id}/status` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 商品ID |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| status | string | 是 | 目标状态 | enabled/disabled |

---

### 批量更新商品状态

批量启用或禁用商品。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/products/batch/status` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| ids | []int | 是 | 商品ID列表 |
| status | string | 是 | 目标状态(enabled/disabled) |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| updatedCount | int | 更新数量 |
| ids | []int | 更新的ID列表 |
| status | string | 目标状态 |

---

### 批量删除商品

批量删除商品。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/products/batch` |
| **Method** | DELETE |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| ids | []int | 是 | 商品ID列表 |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| deletedCount | int | 删除数量 |
| ids | []int | 删除的ID列表 |

---

## 预约管理

### 获取预约列表

获取当前商家的所有服务预约。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/appointments` |
| **Method** | GET |
| **认证** | 需要 JWT |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 预约ID |
| userId | int | 用户ID |
| userName | string | 用户名称 |
| petId | int | 宠物ID |
| petName | string | 宠物名称 |
| serviceId | int | 服务ID |
| serviceName | string | 服务名称 |
| appointmentTime | datetime | 预约时间 |
| status | string | 状态(pending/confirmed/completed/cancelled) |
| totalPrice | decimal | 总金额 |
| notes | string | 备注 |
| createdAt | datetime | 创建时间 |

**状态说明:**

| 状态 | 说明 | 颜色 |
|------|------|------|
| pending | 待处理 | 黄色 |
| confirmed | 已确认 | 蓝色 |
| completed | 已完成 | 绿色 |
| cancelled | 已取消 | 灰色 |

**Go Handler 签名:**
```go
func (h *MerchantHandler) GetAppointments(c *gin.Context) {
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

### 获取最近预约

获取最近的几条预约记录。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/appointments/recent` |
| **Method** | GET |
| **认证** | 需要 JWT |

**查询参数:**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| limit | int | 否 | 5 | 返回数量限制 |

---

### 更新预约状态

更新预约的处理状态。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/appointments/{id}/status` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 预约ID |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 | 验证规则 |
|------|------|------|------|----------|
| status | string | 是 | 新状态 | pending/confirmed/completed/cancelled |

**状态流转规则:**

```
pending -> confirmed -> completed
pending -> cancelled
confirmed -> cancelled
```

**业务逻辑:**
1. 验证商家身份
2. 验证预约存在且属于当前商家
3. 验证状态值有效性
4. 验证状态流转合法性
5. 更新预约状态

**错误场景:**

| HTTP 状态码 | 错误信息 | 说明 |
|-------------|----------|------|
| 400 | 状态值不能为空 | status为空 |
| 400 | 无效的预约状态 | 状态值不在允许列表 |
| 400 | 状态流转无效 | 不符合流转规则 |
| 404 | 预约不存在 | 预约ID无效 |
| 403 | 无权操作此预约 | 非当前商家的预约 |

**Go Handler 签名:**
```go
func (h *MerchantHandler) UpdateAppointmentStatus(c *gin.Context) {
    appointmentID, _ := strconv.Atoi(c.Param("id"))
    var req UpdateStatusRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(400, ApiResponse{Code: 400, Message: err.Error()})
        return
    }
    merchantID := c.GetInt("merchantID")
    // 实现逻辑，包含状态流转验证
}
```

---

### 获取预约统计

获取预约统计数据。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/appointment-stats` |
| **Method** | GET |
| **认证** | 需要 JWT |

**查询参数:**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| startDate | string | 否 | 本月第一天 | 开始日期(YYYY-MM-DD) |
| endDate | string | 否 | 今天 | 结束日期(YYYY-MM-DD) |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| totalAppointments | int | 总预约数 |
| pendingCount | int | 待处理数 |
| confirmedCount | int | 已确认数 |
| completedCount | int | 已完成数 |
| cancelledCount | int | 已取消数 |
| completionRate | float64 | 完成率 |
| totalRevenue | decimal | 总收入 |

---

### 导出预约统计

导出预约统计数据为Excel或CSV。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/appointment-stats/export` |
| **Method** | GET |
| **认证** | 需要 JWT |

**查询参数:**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| startDate | string | 否 | 本月第一天 | 开始日期 |
| endDate | string | 否 | 今天 | 结束日期 |
| format | string | 否 | excel | 导出格式(excel/csv) |

**响应:**
- Content-Type: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` (excel)
- Content-Type: `text/csv` (csv)
- Content-Disposition: `attachment; filename=appointment-stats.{format}`

---

## 订单管理

### 获取商品订单列表

获取当前商家的商品订单。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/orders` |
| **Method** | GET |
| **认证** | 需要 JWT |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 订单ID |
| userId | int | 用户ID |
| userName | string | 用户名称 |
| totalPrice | decimal | 订单总金额 |
| status | string | 订单状态 |
| shippingAddress | string | 收货地址 |
| logisticsCompany | string | 物流公司 |
| logisticsNumber | string | 物流单号 |
| createdAt | datetime | 创建时间 |

**状态说明:**

| 状态 | 说明 | 颜色 |
|------|------|------|
| pending | 待支付 | 黄色 |
| paid | 已支付 | 蓝色 |
| shipped | 已发货 | 橙色 |
| completed | 已完成 | 绿色 |
| cancelled | 已取消 | 灰色 |

**状态流转:**
```
pending -> paid -> shipped -> completed
pending -> cancelled
paid -> cancelled (需退款)
```

---

### 更新订单状态

更新商品订单状态。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/orders/{id}/status` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 订单ID |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 是 | 新状态 |

---

### 分页获取商品订单

分页查询商品订单。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/product-orders` |
| **Method** | GET |
| **认证** | 需要 JWT |

**查询参数:**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| status | string | 否 | - | 状态筛选 |
| page | int | 否 | 0 | 页码 |
| pageSize | int | 否 | 10 | 每页大小 |

---

### 更新商品订单状态

更新商品订单状态。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/product-orders/{id}/status` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 订单ID |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 是 | 新状态(pending/paid/shipped/completed/cancelled) |

---

### 更新物流信息

更新订单的物流信息并标记为已发货。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/product-orders/{id}/logistics` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 订单ID |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| logisticsCompany | string | 是 | 物流公司名称 |
| trackingNumber | string | 是 | 物流单号 |

**请求示例:**
```json
{
  "logisticsCompany": "顺丰速运",
  "trackingNumber": "SF1234567890"
}
```

**业务逻辑:**
1. 验证商家身份
2. 验证订单存在且属于当前商家
3. 验证物流信息完整性
4. 设置物流信息
5. 自动将订单状态更新为 shipped

**Go Handler 签名:**
```go
func (h *MerchantHandler) UpdateLogisticsInfo(c *gin.Context) {
    orderID, _ := strconv.Atoi(c.Param("id"))
    var req UpdateLogisticsRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(400, ApiResponse{Code: 400, Message: err.Error()})
        return
    }
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

## 评价管理

### 获取评价列表

分页获取商家的评价列表。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/reviews` |
| **Method** | GET |
| **认证** | 需要 JWT |

**查询参数:**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | int | 否 | 0 | 页码 |
| size | int | 否 | 10 | 每页大小 |
| sortBy | string | 否 | createdAt | 排序字段 |
| sortDir | string | 否 | desc | 排序方向(asc/desc) |
| rating | int | 否 | - | 评分筛选(1-5) |
| keyword | string | 否 | - | 关键字搜索 |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| content | []Review | 评价列表 |
| totalElements | int64 | 总记录数 |
| totalPages | int | 总页数 |
| currentPage | int | 当前页码 |
| pageSize | int | 每页大小 |
| hasNext | bool | 是否有下一页 |
| hasPrevious | bool | 是否有上一页 |

**Go Handler 签名:**
```go
func (h *MerchantHandler) GetReviews(c *gin.Context) {
    var req ReviewListRequest
    if err := c.ShouldBindQuery(&req); err != nil {
        c.JSON(400, ApiResponse{Code: 400, Message: err.Error()})
        return
    }
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

### 获取评价统计

获取商家的评价统计数据。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/reviews/statistics` |
| **Method** | GET |
| **认证** | 需要 JWT |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| averageRating | float64 | 平均评分 |
| totalReviews | int | 总评价数 |
| rating5Count | int | 5星评价数 |
| rating4Count | int | 4星评价数 |
| rating3Count | int | 3星评价数 |
| rating2Count | int | 2星评价数 |
| rating1Count | int | 1星评价数 |

**响应示例:**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "averageRating": 4.5,
    "totalReviews": 100,
    "rating5Count": 60,
    "rating4Count": 25,
    "rating3Count": 10,
    "rating2Count": 3,
    "rating1Count": 2
  }
}
```

---

### 获取评价详情

获取指定评价的详细信息。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/reviews/{id}` |
| **Method** | GET |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 评价ID |

---

### 回复评价

商家回复用户的评价。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/reviews/{id}/reply` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 评价ID |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| reply | string | 是 | 回复内容 |

**请求示例:**
```json
{
  "reply": "感谢您的评价，我们会继续努力提供更好的服务！"
}
```

**业务逻辑:**
1. 验证商家身份
2. 验证评价存在且属于当前商家
3. 验证回复内容非空
4. 保存回复内容

**Go Handler 签名:**
```go
func (h *MerchantHandler) ReplyToReview(c *gin.Context) {
    reviewID, _ := strconv.Atoi(c.Param("id"))
    var req ReplyReviewRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(400, ApiResponse{Code: 400, Message: err.Error()})
        return
    }
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

### 删除评价

删除指定的评价。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/reviews/{id}` |
| **Method** | DELETE |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 评价ID |

---

### 获取最近评价

获取最近的几条评价。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/reviews/recent` |
| **Method** | GET |
| **认证** | 需要 JWT |

**查询参数:**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| limit | int | 否 | 5 | 返回数量限制 |

---

## 分类管理

### 获取分类列表

获取当前商家的所有商品分类。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/categories` |
| **Method** | GET |
| **认证** | 需要 JWT |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 分类ID |
| name | string | 分类名称 |
| icon | string | 图标URL |
| sort | int | 排序值 |
| status | string | 状态(enabled/disabled) |
| productCount | int | 商品数量 |
| createdAt | datetime | 创建时间 |

**Go Handler 签名:**
```go
func (h *MerchantHandler) GetCategories(c *gin.Context) {
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

### 添加分类

添加新的商品分类。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/categories` |
| **Method** | POST |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 分类名称 |
| icon | string | 否 | 图标URL |
| sort | int | 否 | 排序值(默认0) |

**请求示例:**
```json
{
  "name": "宠物食品",
  "icon": "https://example.com/food-icon.png",
  "sort": 1
}
```

---

### 更新分类

更新指定的商品分类。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/categories/{id}` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 分类ID |

**请求参数:** 同添加分类

---

### 删除分类

删除指定的商品分类。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/categories/{id}` |
| **Method** | DELETE |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 分类ID |

**错误场景:**

| HTTP 状态码 | 错误信息 | 说明 |
|-------------|----------|------|
| 400 | 分类下存在商品，无法删除 | 该分类有商品关联 |

---

### 更新分类状态

启用或禁用单个分类。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/categories/{id}/status` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**路径参数:**

| 参数 | 类型 | 说明 |
|------|------|------|
| id | int | 分类ID |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 是 | 目标状态(enabled/disabled) |

---

### 批量更新分类状态

批量启用或禁用分类。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/categories/batch/status` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| ids | []int | 是 | 分类ID列表 |
| status | string | 是 | 目标状态 |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| updatedCount | int | 更新数量 |
| ids | []int | 更新的ID列表 |
| status | string | 目标状态 |

---

### 批量删除分类

批量删除分类。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/categories/batch` |
| **Method** | DELETE |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| ids | []int | 是 | 分类ID列表 |

**业务逻辑:**
1. 验证所有分类存在且属于当前商家
2. 验证分类下无商品
3. 批量删除分类

---

## 统计分析

### 获取首页统计数据

获取商家首页的统计数据概览。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/dashboard` |
| **Method** | GET |
| **认证** | 需要 JWT |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| todayOrderCount | int | 今日订单数 |
| pendingAppointmentCount | int | 待处理预约数 |
| todayRevenue | decimal | 今日收入 |
| averageRating | float64 | 平均评分 |
| recentAppointments | []Appointment | 最近预约列表 |
| recentReviews | []Review | 最近评价列表 |

**响应示例:**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "todayOrderCount": 10,
    "pendingAppointmentCount": 5,
    "todayRevenue": 1500.00,
    "averageRating": 4.8,
    "recentAppointments": [...],
    "recentReviews": [...]
  }
}
```

**Go Handler 签名:**
```go
func (h *MerchantHandler) GetDashboardStats(c *gin.Context) {
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

### 获取营收统计

获取商家的营收统计数据。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/revenue-stats` |
| **Method** | GET |
| **认证** | 需要 JWT |

**查询参数:**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| startDate | string | 否 | 本月第一天 | 开始日期(YYYY-MM-DD) |
| endDate | string | 否 | 今天 | 结束日期(YYYY-MM-DD) |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| totalRevenue | decimal | 总收入 |
| serviceRevenue | decimal | 服务收入 |
| productRevenue | decimal | 商品收入 |
| orderCount | int | 订单总数 |
| serviceOrderCount | int | 服务订单数 |
| productOrderCount | int | 商品订单数 |
| averageOrderValue | decimal | 平均客单价 |
| dailyStats | []DailyStat | 每日统计 |

**DailyStat 结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| date | string | 日期 |
| revenue | decimal | 收入 |
| orderCount | int | 订单数 |

---

### 导出营收统计

导出营收统计数据。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/revenue-stats/export` |
| **Method** | GET |
| **认证** | 需要 JWT |

**查询参数:**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| startDate | string | 否 | 本月第一天 | 开始日期 |
| endDate | string | 否 | 今天 | 结束日期 |
| format | string | 否 | excel | 导出格式(excel/csv) |

**响应:**
- Content-Type: 根据format参数
- Content-Disposition: `attachment; filename=revenue-stats.{format}`

**业务逻辑:**
1. 查询指定日期范围的营收数据
2. 生成CSV或Excel格式
3. 返回文件下载

**Go Handler 签名:**
```go
func (h *MerchantHandler) ExportRevenueStats(c *gin.Context) {
    merchantID := c.GetInt("merchantID")
    startDate := c.DefaultQuery("startDate", time.Now().Format("2006-01-01"))
    endDate := c.DefaultQuery("endDate", time.Now().Format("2006-01-01"))
    format := c.DefaultQuery("format", "excel")
    // 实现逻辑
}
```

---

## 店铺设置

### 获取店铺设置

获取当前商家的店铺设置信息。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/settings` |
| **Method** | GET |
| **认证** | 需要 JWT |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| isOpen | bool | 营业状态 |
| appointmentNotification | bool | 预约提醒开关 |
| orderNotification | bool | 订单提醒开关 |
| reviewNotification | bool | 评价提醒开关 |
| notificationType | string | 通知类型(sms/email/both) |

**Go Handler 签名:**
```go
func (h *MerchantHandler) GetSettings(c *gin.Context) {
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

### 更新店铺设置

更新店铺设置信息。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/settings` |
| **Method** | PUT |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| isOpen | bool | 否 | 营业状态 |
| appointmentNotification | bool | 否 | 预约提醒 |
| orderNotification | bool | 否 | 订单提醒 |
| reviewNotification | bool | 否 | 评价提醒 |
| notificationType | string | 否 | 通知类型 |

**请求示例:**
```json
{
  "isOpen": true,
  "appointmentNotification": true,
  "orderNotification": true,
  "reviewNotification": false,
  "notificationType": "sms"
}
```

---

### 切换店铺营业状态

切换店铺的营业/休息状态。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/settings/toggle-status` |
| **Method** | POST |
| **认证** | 需要 JWT |

**响应结构:**

| 字段 | 类型 | 说明 |
|------|------|------|
| isOpen | bool | 新的营业状态 |

**响应示例:**
```json
{
  "code": 200,
  "message": "店铺已开启营业",
  "data": {
    "isOpen": true
  }
}
```

**业务逻辑:**
1. 验证商家身份
2. 切换营业状态
3. 返回新的状态

**Go Handler 签名:**
```go
func (h *MerchantHandler) ToggleShopStatus(c *gin.Context) {
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

## 账号管理

### 修改密码

修改商家登录密码。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/change-password` |
| **Method** | POST |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| oldPassword | string | 是 | 原密码 |
| newPassword | string | 是 | 新密码 |

**请求示例:**
```json
{
  "oldPassword": "oldPass123",
  "newPassword": "newPass456"
}
```

**业务逻辑:**
1. 验证商家身份
2. 验证参数完整性
3. 验证原密码正确性
4. 更新为新密码(加密存储)

**错误场景:**

| HTTP 状态码 | 错误信息 | 说明 |
|-------------|----------|------|
| 400 | 参数不完整 | 缺少密码字段 |
| 400 | 原密码错误 | 原密码验证失败 |

**Go Handler 签名:**
```go
func (h *MerchantHandler) ChangePassword(c *gin.Context) {
    var req ChangePasswordRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(400, ApiResponse{Code: 400, Message: err.Error()})
        return
    }
    merchantID := c.GetInt("merchantID")
    // 实现逻辑
}
```

---

### 绑定手机号

绑定或修改商家手机号。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/bind-phone` |
| **Method** | POST |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号 |
| verifyCode | string | 是 | 验证码 |

**请求示例:**
```json
{
  "phone": "13800138000",
  "verifyCode": "123456"
}
```

**业务逻辑:**
1. 验证商家身份
2. 验证参数完整性
3. 验证验证码(需集成短信服务)
4. 更新手机号

---

### 绑定邮箱

绑定或修改商家邮箱。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/bind-email` |
| **Method** | POST |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| email | string | 是 | 邮箱地址 |
| verifyCode | string | 是 | 验证码 |

**请求示例:**
```json
{
  "email": "merchant@example.com",
  "verifyCode": "123456"
}
```

**业务逻辑:**
1. 验证商家身份
2. 验证参数完整性
3. 验证验证码(需集成邮件服务)
4. 更新邮箱

---

### 发送验证码

发送手机或邮箱验证码。

| 属性 | 值 |
|------|-----|
| **Path** | `/api/merchant/send-verify-code` |
| **Method** | POST |
| **认证** | 需要 JWT |

**请求参数:**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| target | string | 是 | 目标(手机号或邮箱) |
| type | string | 是 | 类型(phone/email) |

**请求示例:**
```json
{
  "target": "13800138000",
  "type": "phone"
}
```

**业务逻辑:**
1. 验证商家身份
2. 验证参数完整性
3. 生成验证码
4. 发送验证码(短信或邮件)

**Go Handler 签名:**
```go
func (h *MerchantHandler) SendVerifyCode(c *gin.Context) {
    var req SendVerifyCodeRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(400, ApiResponse{Code: 400, Message: err.Error()})
        return
    }
    merchantID := c.GetInt("merchantID")
    // 实现逻辑，集成短信/邮件服务
}
```

---

## 附录: Go 请求/响应结构定义

### 请求结构

```go
// 更新商家资料请求
type UpdateMerchantRequest struct {
    Name          string `json:"name" binding:"required,max=100"`
    ContactPerson string `json:"contactPerson" binding:"required,max=50"`
    Phone         string `json:"phone" binding:"required,max=20"`
    Email         string `json:"email" binding:"required,email,max=100"`
    Address       string `json:"address" binding:"required,max=255"`
    Logo          string `json:"logo"`
}

// 创建服务请求
type CreateServiceRequest struct {
    Name        string  `json:"name" binding:"required,max=100"`
    Description string  `json:"description"`
    Price       float64 `json:"price" binding:"required,gte=0"`
    Duration    int     `json:"duration" binding:"required,gt=0"`
    Image       string  `json:"image"`
}

// 创建商品请求
type CreateProductRequest struct {
    Name        string  `json:"name" binding:"required,max=100"`
    Description string  `json:"description"`
    Price       float64 `json:"price" binding:"required,gte=0"`
    Stock       int     `json:"stock" binding:"required,gte=0"`
    Image       string  `json:"image"`
    Category    string  `json:"category"`
}

// 商品列表查询请求
type ProductListRequest struct {
    Page        int     `form:"page,default=0"`
    PageSize    int     `form:"pageSize,default=10"`
    SortBy      string  `form:"sortBy,default=createdAt"`
    SortDir     string  `form:"sortDir,default=desc"`
    Status      string  `form:"status"`
    Name        string  `form:"name"`
    Category    string  `form:"category"`
    MinPrice    float64 `form:"minPrice"`
    MaxPrice    float64 `form:"maxPrice"`
    StockStatus string  `form:"stockStatus"`
}

// 更新状态请求
type UpdateStatusRequest struct {
    Status string `json:"status" binding:"required"`
}

// 批量状态更新请求
type BatchUpdateStatusRequest struct {
    IDs    []int  `json:"ids" binding:"required,min=1"`
    Status string `json:"status" binding:"required,oneof=enabled disabled"`
}

// 更新物流信息请求
type UpdateLogisticsRequest struct {
    LogisticsCompany string `json:"logisticsCompany" binding:"required"`
    TrackingNumber   string `json:"trackingNumber" binding:"required"`
}

// 评价列表查询请求
type ReviewListRequest struct {
    Page    int    `form:"page,default=0"`
    Size    int    `form:"size,default=10"`
    SortBy  string `form:"sortBy,default=createdAt"`
    SortDir string `form:"sortDir,default=desc"`
    Rating  int    `form:"rating"`
    Keyword string `form:"keyword"`
}

// 回复评价请求
type ReplyReviewRequest struct {
    Reply string `json:"reply" binding:"required"`
}

// 创建分类请求
type CreateCategoryRequest struct {
    Name string `json:"name" binding:"required,max=100"`
    Icon string `json:"icon"`
    Sort int    `json:"sort,default=0"`
}

// 修改密码请求
type ChangePasswordRequest struct {
    OldPassword string `json:"oldPassword" binding:"required"`
    NewPassword string `json:"newPassword" binding:"required,min=6"`
}

// 绑定手机请求
type BindPhoneRequest struct {
    Phone      string `json:"phone" binding:"required"`
    VerifyCode string `json:"verifyCode" binding:"required,len=6"`
}

// 绑定邮箱请求
type BindEmailRequest struct {
    Email      string `json:"email" binding:"required,email"`
    VerifyCode string `json:"verifyCode" binding:"required,len=6"`
}

// 发送验证码请求
type SendVerifyCodeRequest struct {
    Target string `json:"target" binding:"required"`
    Type   string `json:"type" binding:"required,oneof=phone email"`
}

// 店铺设置请求
type UpdateSettingsRequest struct {
    IsOpen                  bool   `json:"isOpen"`
    AppointmentNotification bool   `json:"appointmentNotification"`
    OrderNotification       bool   `json:"orderNotification"`
    ReviewNotification      bool   `json:"reviewNotification"`
    NotificationType        string `json:"notificationType" binding:"omitempty,oneof=sms email both"`
}
```

### 响应结构

```go
// 统一响应结构
type ApiResponse struct {
    Code    int         `json:"code"`
    Message string      `json:"message"`
    Data    interface{} `json:"data,omitempty"`
}

// 分页响应结构
type PageResponse struct {
    Content       interface{} `json:"content"`
    TotalElements int64       `json:"totalElements"`
    TotalPages    int         `json:"totalPages"`
    CurrentPage   int         `json:"currentPage"`
    PageSize      int         `json:"pageSize"`
    HasNext       bool        `json:"hasNext"`
    HasPrevious   bool        `json:"hasPrevious"`
}

// 批量操作响应
type BatchOperationResponse struct {
    UpdatedCount   int   `json:"updatedCount,omitempty"`
    DeletedCount   int   `json:"deletedCount,omitempty"`
    RequestedCount int   `json:"requestedCount,omitempty"`
    IDs            []int `json:"ids,omitempty"`
    Status         string `json:"status,omitempty"`
}

// 评价统计响应
type ReviewStatisticsResponse struct {
    AverageRating float64 `json:"averageRating"`
    TotalReviews  int     `json:"totalReviews"`
    Rating5Count  int     `json:"rating5Count"`
    Rating4Count  int     `json:"rating4Count"`
    Rating3Count  int     `json:"rating3Count"`
    Rating2Count  int     `json:"rating2Count"`
    Rating1Count  int     `json:"rating1Count"`
}

// 首页统计响应
type DashboardStatsResponse struct {
    TodayOrderCount         int              `json:"todayOrderCount"`
    PendingAppointmentCount int              `json:"pendingAppointmentCount"`
    TodayRevenue            float64          `json:"todayRevenue"`
    AverageRating           float64          `json:"averageRating"`
    RecentAppointments      []AppointmentDTO `json:"recentAppointments"`
    RecentReviews           []ReviewDTO      `json:"recentReviews"`
}

// 营收统计响应
type RevenueStatsResponse struct {
    TotalRevenue      float64      `json:"totalRevenue"`
    ServiceRevenue    float64      `json:"serviceRevenue"`
    ProductRevenue    float64      `json:"productRevenue"`
    OrderCount        int          `json:"orderCount"`
    ServiceOrderCount int          `json:"serviceOrderCount"`
    ProductOrderCount int          `json:"productOrderCount"`
    AverageOrderValue float64      `json:"averageOrderValue"`
    DailyStats        []DailyStat  `json:"dailyStats"`
}

type DailyStat struct {
    Date       string  `json:"date"`
    Revenue    float64 `json:"revenue"`
    OrderCount int     `json:"orderCount"`
}

// 预约统计响应
type AppointmentStatsResponse struct {
    TotalAppointments int     `json:"totalAppointments"`
    PendingCount      int     `json:"pendingCount"`
    ConfirmedCount    int     `json:"confirmedCount"`
    CompletedCount    int     `json:"completedCount"`
    CancelledCount    int     `json:"cancelledCount"`
    CompletionRate    float64 `json:"completionRate"`
    TotalRevenue      float64 `json:"totalRevenue"`
}

// 店铺设置响应
type SettingsResponse struct {
    IsOpen                  bool   `json:"isOpen"`
    AppointmentNotification bool   `json:"appointmentNotification"`
    OrderNotification       bool   `json:"orderNotification"`
    ReviewNotification      bool   `json:"reviewNotification"`
    NotificationType        string `json:"notificationType"`
}

// 切换状态响应
type ToggleStatusResponse struct {
    IsOpen bool `json:"isOpen"`
}
```

---

## 附录: 路由注册示例

```go
func RegisterMerchantRoutes(r *gin.Engine, handler *MerchantHandler, authMiddleware gin.HandlerFunc) {
    merchant := r.Group("/api/merchant")
    merchant.Use(authMiddleware)
    {
        // 资料管理
        merchant.GET("/profile", handler.GetProfile)
        merchant.GET("/info", handler.GetInfo)
        merchant.PUT("/profile", handler.UpdateProfile)
        merchant.PUT("/info", handler.UpdateInfo)

        // 服务管理
        merchant.GET("/services", handler.GetServices)
        merchant.GET("/services/:id", handler.GetServiceById)
        merchant.POST("/services", handler.AddService)
        merchant.PUT("/services/:id", handler.UpdateService)
        merchant.DELETE("/services/:id", handler.DeleteService)
        merchant.PUT("/services/batch/status", handler.BatchUpdateServicesStatus)
        merchant.DELETE("/services/batch", handler.BatchDeleteServices)

        // 商品管理
        merchant.GET("/products", handler.GetProducts)
        merchant.GET("/products/paged", handler.GetProductsPaged)
        merchant.GET("/products/:id", handler.GetProductById)
        merchant.POST("/products", handler.AddProduct)
        merchant.PUT("/products/:id", handler.UpdateProduct)
        merchant.DELETE("/products/:id", handler.DeleteProduct)
        merchant.PUT("/products/:id/status", handler.UpdateProductStatus)
        merchant.PUT("/products/batch/status", handler.BatchUpdateProductStatus)
        merchant.DELETE("/products/batch", handler.BatchDeleteProducts)

        // 预约管理
        merchant.GET("/appointments", handler.GetAppointments)
        merchant.GET("/appointments/recent", handler.GetRecentAppointments)
        merchant.PUT("/appointments/:id/status", handler.UpdateAppointmentStatus)
        merchant.GET("/appointment-stats", handler.GetAppointmentStats)
        merchant.GET("/appointment-stats/export", handler.ExportAppointmentStats)

        // 订单管理
        merchant.GET("/orders", handler.GetOrders)
        merchant.PUT("/orders/:id/status", handler.UpdateOrderStatus)
        merchant.GET("/product-orders", handler.GetProductOrders)
        merchant.PUT("/product-orders/:id/status", handler.UpdateProductOrderStatus)
        merchant.PUT("/product-orders/:id/logistics", handler.UpdateLogisticsInfo)

        // 评价管理
        merchant.GET("/reviews", handler.GetReviews)
        merchant.GET("/reviews/statistics", handler.GetReviewsStatistics)
        merchant.GET("/reviews/:id", handler.GetReviewById)
        merchant.PUT("/reviews/:id/reply", handler.ReplyToReview)
        merchant.DELETE("/reviews/:id", handler.DeleteReview)
        merchant.GET("/reviews/recent", handler.GetRecentReviews)

        // 分类管理
        merchant.GET("/categories", handler.GetCategories)
        merchant.POST("/categories", handler.AddCategory)
        merchant.PUT("/categories/:id", handler.UpdateCategory)
        merchant.DELETE("/categories/:id", handler.DeleteCategory)
        merchant.PUT("/categories/:id/status", handler.UpdateCategoryStatus)
        merchant.PUT("/categories/batch/status", handler.BatchUpdateCategoryStatus)
        merchant.DELETE("/categories/batch", handler.BatchDeleteCategories)

        // 统计分析
        merchant.GET("/dashboard", handler.GetDashboardStats)
        merchant.GET("/revenue-stats", handler.GetRevenueStats)
        merchant.GET("/revenue-stats/export", handler.ExportRevenueStats)

        // 店铺设置
        merchant.GET("/settings", handler.GetSettings)
        merchant.PUT("/settings", handler.UpdateSettings)
        merchant.POST("/settings/toggle-status", handler.ToggleShopStatus)

        // 账号管理
        merchant.POST("/change-password", handler.ChangePassword)
        merchant.POST("/bind-phone", handler.BindPhone)
        merchant.POST("/bind-email", handler.BindEmail)
        merchant.POST("/send-verify-code", handler.SendVerifyCode)
    }
}
```

---

## 状态码汇总

| HTTP 状态码 | 说明 | 使用场景 |
|-------------|------|----------|
| 200 | 成功 | 正常响应 |
| 201 | 已创建 | 资源创建成功 |
| 400 | 请求参数错误 | 参数验证失败 |
| 401 | 未授权 | JWT 无效或过期 |
| 403 | 禁止访问 | 无权操作资源 |
| 404 | 资源不存在 | 资源ID无效 |
| 500 | 服务器错误 | 内部错误 |

---

## 状态值枚举

### 商家状态
- `pending` - 待审核
- `approved` - 已通过
- `rejected` - 已拒绝

### 服务/商品/分类状态
- `enabled` - 启用
- `disabled` - 禁用

### 预约状态
- `pending` - 待处理
- `confirmed` - 已确认
- `completed` - 已完成
- `cancelled` - 已取消

### 商品订单状态
- `pending` - 待支付
- `paid` - 已支付
- `shipped` - 已发货
- `completed` - 已完成
- `cancelled` - 已取消

### 通知类型
- `sms` - 短信
- `email` - 邮件
- `both` - 短信+邮件
