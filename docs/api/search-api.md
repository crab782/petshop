# Search API 文档

## 概述

本文档描述宠物服务平台的搜索API接口，用于Java到Go迁移。搜索API提供搜索建议、热门关键字、搜索历史等功能，部分接口需要用户认证。

### 基础信息

| 项目 | 说明 |
|------|------|
| 基础路径 | `/api` |
| 协议 | HTTP/HTTPS |
| 数据格式 | JSON |
| 认证要求 | 部分接口需要认证 |

### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 400 | 请求参数错误 |
| 401 | 未认证（需要登录） |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## DTO 结构定义

### SearchSuggestionsDTO 搜索建议数据传输对象

```go
type SearchSuggestionsDTO struct {
    Services  []ServiceDTO  `json:"services"`
    Products  []ProductDTO  `json:"products"`
    Merchants []MerchantDTO `json:"merchants"`
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| services | ServiceDTO[] | 服务搜索建议列表 |
| products | ProductDTO[] | 商品搜索建议列表 |
| merchants | MerchantDTO[] | 商家搜索建议列表 |

### HotKeywordDTO 热门关键字数据传输对象

```go
type HotKeywordDTO struct {
    Keyword string `json:"keyword"`
    Count   int64  `json:"count"`
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| keyword | string | 搜索关键字 |
| count | int64 | 搜索次数 |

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

### ProductDTO 商品数据传输对象

```go
type ProductDTO struct {
    ID          int     `json:"id"`
    Name        string  `json:"name"`
    Description string  `json:"description"`
    Price       float64 `json:"price"`
    Stock       int     `json:"stock"`
    MerchantID  int     `json:"merchantId"`
    Image       string  `json:"image"`
    Status      string  `json:"status"`
    Category    string  `json:"category"`
}
```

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

### 1. 获取搜索建议

根据关键字获取服务、商品、商家的搜索建议。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/search/suggestions` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| keyword | string | 是 | query | 搜索关键字 |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| services | ServiceDTO[] | 匹配的服务列表 |
| products | ProductDTO[] | 匹配的商品列表 |
| merchants | MerchantDTO[] | 匹配的商家列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/search/suggestions?keyword=宠物"
```

#### 示例响应

```json
{
  "services": [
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
  ],
  "products": [
    {
      "id": 1,
      "name": "宠物玩具",
      "description": "耐咬宠物玩具",
      "price": 29.90,
      "stock": 100,
      "merchantId": 1,
      "image": "https://example.com/toy.jpg",
      "status": "enabled",
      "category": "玩具"
    }
  ],
  "merchants": [
    {
      "id": 1,
      "name": "宠物乐园",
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

#### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 缺少keyword参数 |

#### Go 实现参考

```go
func (h *SearchHandler) GetSearchSuggestions(c *gin.Context) {
    keyword := c.Query("keyword")
    if keyword == "" {
        c.JSON(400, gin.H{"error": "keyword is required"})
        return
    }
    
    suggestions, err := h.searchService.GetSearchSuggestions(keyword)
    if err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }
    c.JSON(200, suggestions)
}
```

---

### 2. 获取热门搜索关键字

获取热门搜索关键字列表。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/search/hot-keywords` |
| **方法** | GET |
| **认证** | 不需要 |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| limit | int | 否 | query | 返回数量限制（默认10） |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| - | HotKeywordDTO[] | 热门关键字列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/search/hot-keywords?limit=10"
```

#### 示例响应

```json
[
  {
    "keyword": "宠物洗澡",
    "count": 1250
  },
  {
    "keyword": "狗粮",
    "count": 980
  },
  {
    "keyword": "宠物美容",
    "count": 856
  }
]
```

#### Go 实现参考

```go
func (h *SearchHandler) GetHotKeywords(c *gin.Context) {
    limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
    
    hotKeywords, err := h.searchService.GetHotKeywords(limit)
    if err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }
    c.JSON(200, hotKeywords)
}
```

---

### 3. 保存搜索历史

保存用户搜索关键字到历史记录（需要认证）。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/user/search-history` |
| **方法** | POST |
| **认证** | 需要（用户登录） |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| keyword | string | 是 | body | 搜索关键字 |

#### 请求体结构

```json
{
  "keyword": "宠物洗澡"
}
```

#### 响应结构

| 状态码 | 说明 |
|--------|------|
| 200 | 保存成功 |
| 401 | 未认证 |

#### 示例请求

```bash
curl -X POST "http://localhost:8080/api/user/search-history" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{"keyword": "宠物洗澡"}'
```

#### 示例响应

```json
{
  "code": 200,
  "message": "success"
}
```

#### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 保存成功 |
| 401 | 未认证（用户未登录） |

#### Go 实现参考

```go
func (h *SearchHandler) SaveSearchHistory(c *gin.Context) {
    // 从上下文获取当前用户
    user, exists := c.Get("user")
    if !exists {
        c.Status(401)
        return
    }
    
    var request struct {
        Keyword string `json:"keyword"`
    }
    if err := c.ShouldBindJSON(&request); err != nil {
        c.JSON(400, gin.H{"error": err.Error()})
        return
    }
    
    if request.Keyword != "" {
        userID := user.(*User).ID
        h.searchService.SaveSearchHistory(userID, request.Keyword)
    }
    
    c.JSON(200, gin.H{"code": 200, "message": "success"})
}
```

---

### 4. 获取搜索历史

获取用户的搜索历史记录（需要认证）。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/user/search-history` |
| **方法** | GET |
| **认证** | 需要（用户登录） |

#### 请求参数

| 参数 | 类型 | 必填 | 位置 | 说明 |
|------|------|------|------|------|
| limit | int | 否 | query | 返回数量限制（默认10） |

#### 响应结构

| 字段 | 类型 | 说明 |
|------|------|------|
| - | string[] | 搜索历史关键字列表 |

#### 示例请求

```bash
curl -X GET "http://localhost:8080/api/user/search-history?limit=10" \
  -H "Authorization: Bearer {token}"
```

#### 示例响应

```json
[
  "宠物洗澡",
  "狗粮",
  "宠物美容",
  "猫砂"
]
```

#### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 401 | 未认证（用户未登录） |

#### Go 实现参考

```go
func (h *SearchHandler) GetSearchHistory(c *gin.Context) {
    // 从上下文获取当前用户
    user, exists := c.Get("user")
    if !exists {
        c.Status(401)
        return
    }
    
    limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
    userID := user.(*User).ID
    
    history, err := h.searchService.GetSearchHistory(userID, limit)
    if err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }
    c.JSON(200, history)
}
```

---

### 5. 清空搜索历史

清空用户的所有搜索历史记录（需要认证）。

| 属性 | 值 |
|------|-----|
| **路径** | `/api/user/search-history` |
| **方法** | DELETE |
| **认证** | 需要（用户登录） |

#### 请求参数

无

#### 响应结构

| 状态码 | 说明 |
|--------|------|
| 204 | 清空成功（无内容返回） |
| 401 | 未认证 |

#### 示例请求

```bash
curl -X DELETE "http://localhost:8080/api/user/search-history" \
  -H "Authorization: Bearer {token}"
```

#### 示例响应

```
HTTP/1.1 204 No Content
```

#### HTTP 状态码

| 状态码 | 说明 |
|--------|------|
| 204 | 清空成功 |
| 401 | 未认证（用户未登录） |

#### Go 实现参考

```go
func (h *SearchHandler) ClearSearchHistory(c *gin.Context) {
    // 从上下文获取当前用户
    user, exists := c.Get("user")
    if !exists {
        c.Status(401)
        return
    }
    
    userID := user.(*User).ID
    h.searchService.ClearSearchHistory(userID)
    
    c.Status(204)
}
```

---

## Go 路由配置参考

```go
func SetupSearchRoutes(r *gin.Engine, handlers *Handlers, authMiddleware gin.HandlerFunc) {
    // 公开搜索接口（无需认证）
    search := r.Group("/api/search")
    {
        search.GET("/suggestions", handlers.Search.GetSearchSuggestions)
        search.GET("/hot-keywords", handlers.Search.GetHotKeywords)
    }
    
    // 用户搜索历史接口（需要认证）
    userSearch := r.Group("/api/user/search-history")
    userSearch.Use(authMiddleware)
    {
        userSearch.POST("", handlers.Search.SaveSearchHistory)
        userSearch.GET("", handlers.Search.GetSearchHistory)
        userSearch.DELETE("", handlers.Search.ClearSearchHistory)
    }
}
```

---

## 数据存储建议

### 热门关键字存储

可以使用Redis Sorted Set存储热门关键字：

```go
// 增加关键字搜索次数
func (s *SearchService) IncrementHotKeyword(keyword string) error {
    return s.redis.ZIncrBy(context.Background(), "hot_keywords", 1, keyword).Err()
}

// 获取热门关键字
func (s *SearchService) GetHotKeywords(limit int) ([]HotKeywordDTO, error) {
    results, err := s.redis.ZRevRangeWithScores(context.Background(), "hot_keywords", 0, int64(limit-1)).Result()
    if err != nil {
        return nil, err
    }
    
    var hotKeywords []HotKeywordDTO
    for _, result := range results {
        hotKeywords = append(hotKeywords, HotKeywordDTO{
            Keyword: result.Member.(string),
            Count:   int64(result.Score),
        })
    }
    return hotKeywords, nil
}
```

### 用户搜索历史存储

可以使用Redis List存储用户搜索历史：

```go
// 保存搜索历史
func (s *SearchService) SaveSearchHistory(userID int, keyword string) error {
    key := fmt.Sprintf("search_history:%d", userID)
    
    // 使用LPUSH将新记录添加到列表头部
    pipe := s.redis.Pipeline()
    pipe.LPush(context.Background(), key, keyword)
    // 保留最近50条记录
    pipe.LTrim(context.Background(), key, 0, 49)
    // 设置过期时间（例如30天）
    pipe.Expire(context.Background(), key, 30*24*time.Hour)
    
    _, err := pipe.Exec(context.Background())
    return err
}

// 获取搜索历史
func (s *SearchService) GetSearchHistory(userID int, limit int) ([]string, error) {
    key := fmt.Sprintf("search_history:%d", userID)
    return s.redis.LRange(context.Background(), key, 0, int64(limit-1)).Result()
}

// 清空搜索历史
func (s *SearchService) ClearSearchHistory(userID int) error {
    key := fmt.Sprintf("search_history:%d", userID)
    return s.redis.Del(context.Background(), key).Err()
}
```

---

## 搜索建议实现参考

```go
func (s *SearchService) GetSearchSuggestions(keyword string) (*SearchSuggestionsDTO, error) {
    var wg sync.WaitGroup
    var services []ServiceDTO
    var products []ProductDTO
    var merchants []MerchantDTO
    var errServices, errProducts, errMerchants error
    
    wg.Add(3)
    
    // 并发查询服务
    go func() {
        defer wg.Done()
        services, errServices = s.serviceRepo.SearchByKeyword(keyword, 5)
    }()
    
    // 并发查询商品
    go func() {
        defer wg.Done()
        products, errProducts = s.productRepo.SearchByKeyword(keyword, 5)
    }()
    
    // 并发查询商家
    go func() {
        defer wg.Done()
        merchants, errMerchants = s.merchantRepo.SearchByKeyword(keyword, 5)
    }()
    
    wg.Wait()
    
    // 检查错误
    if errServices != nil {
        return nil, errServices
    }
    if errProducts != nil {
        return nil, errProducts
    }
    if errMerchants != nil {
        return nil, errMerchants
    }
    
    return &SearchSuggestionsDTO{
        Services:  services,
        Products:  products,
        Merchants: merchants,
    }, nil
}
```

---

## 数据库查询示例

### MySQL 搜索查询

```go
// 服务搜索
func (r *ServiceRepository) SearchByKeyword(keyword string, limit int) ([]ServiceDTO, error) {
    var services []Service
    err := r.db.Where("name LIKE ? AND status = ?", "%"+keyword+"%", "enabled").
        Limit(limit).
        Find(&services).Error
    if err != nil {
        return nil, err
    }
    
    // 转换为DTO
    var dtos []ServiceDTO
    for _, s := range services {
        dtos = append(dtos, ServiceDTO{
            ID:          s.ID,
            Name:        s.Name,
            Description: s.Description,
            Price:       s.Price,
            Duration:    s.Duration,
            MerchantID:  s.MerchantID,
            Category:    s.Category,
            Image:       s.Image,
            Status:      s.Status,
        })
    }
    return dtos, nil
}

// 商品搜索
func (r *ProductRepository) SearchByKeyword(keyword string, limit int) ([]ProductDTO, error) {
    var products []Product
    err := r.db.Where("name LIKE ? AND status = ?", "%"+keyword+"%", "enabled").
        Limit(limit).
        Find(&products).Error
    if err != nil {
        return nil, err
    }
    
    // 转换为DTO
    var dtos []ProductDTO
    for _, p := range products {
        dtos = append(dtos, ProductDTO{
            ID:          p.ID,
            Name:        p.Name,
            Description: p.Description,
            Price:       p.Price,
            Stock:       p.Stock,
            MerchantID:  p.MerchantID,
            Image:       p.Image,
            Status:      p.Status,
            Category:    p.Category,
        })
    }
    return dtos, nil
}

// 商家搜索
func (r *MerchantRepository) SearchByKeyword(keyword string, limit int) ([]MerchantDTO, error) {
    var merchants []Merchant
    err := r.db.Where("name LIKE ? AND status = ?", "%"+keyword+"%", "approved").
        Limit(limit).
        Find(&merchants).Error
    if err != nil {
        return nil, err
    }
    
    // 转换为DTO
    var dtos []MerchantDTO
    for _, m := range merchants {
        dtos = append(dtos, MerchantDTO{
            ID:          m.ID,
            Name:        m.Name,
            Logo:        m.Logo,
            Contact:     m.ContactPerson,
            Phone:       m.Phone,
            Address:     m.Address,
            Description: m.Address, // 注意：原实体没有description字段
        })
    }
    return dtos, nil
}
```

---

## 接口汇总

| 序号 | 接口路径 | 方法 | 认证 | 功能描述 |
|------|----------|------|------|----------|
| 1 | /api/search/suggestions | GET | 否 | 获取搜索建议 |
| 2 | /api/search/hot-keywords | GET | 否 | 获取热门搜索关键字 |
| 3 | /api/user/search-history | POST | 是 | 保存搜索历史 |
| 4 | /api/user/search-history | GET | 是 | 获取搜索历史 |
| 5 | /api/user/search-history | DELETE | 是 | 清空搜索历史 |

---

*文档生成时间: 2026-04-25*
