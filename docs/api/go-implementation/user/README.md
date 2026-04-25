# 用户模块 - Go语言实现

## 概述

本模块包含用户相关的API接口实现，包括用户个人信息管理、宠物管理、预约管理、订单管理、地址管理、评价管理、收藏管理和通知管理等功能。

## 接口列表

### 1. 获取用户个人信息

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/profile | GET | 获取用户个人信息 | 无 | `{"code": 200, "message": "success", "data": {...}}` |

### 2. 更新用户个人信息

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/profile | PUT | 更新用户个人信息 | 请求体: User | `{"code": 200, "message": "success", "data": {...}}` |

### 3. 获取用户首页统计数据

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/home/stats | GET | 获取用户首页统计数据 | 无 | `{"code": 200, "message": "success", "data": {...}}` |

### 4. 获取用户最近活动

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/home/activities | GET | 获取用户最近活动 | 无 | `{"code": 200, "message": "success", "data": [...]}` |

### 5. 获取用户宠物列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/pets | GET | 获取用户宠物列表 | 无 | `{"code": 200, "message": "success", "data": [...]}` |

### 6. 添加宠物

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/pets | POST | 添加宠物 | 请求体: Pet | `{"code": 200, "message": "success", "data": {...}}` |

### 7. 更新宠物信息

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/pets/{id} | PUT | 更新宠物信息 | 路径参数: id (Integer)<br>请求体: Pet | `{"code": 200, "message": "success", "data": {...}}` |

### 8. 删除宠物

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/pets/{id} | DELETE | 删除宠物 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": null}` |

### 9. 获取宠物详情

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/pets/{id} | GET | 获取宠物详情 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": {...}}` |

### 10. 获取用户预约列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/appointments | GET | 获取用户预约列表 | 无 | `{"code": 200, "message": "success", "data": {...}}` |

### 11. 获取预约详情

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/appointments/{id} | GET | 获取预约详情 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": {...}}` |

### 12. 创建预约

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/appointments | POST | 创建预约 | 请求体: CreateAppointmentRequest | `{"code": 200, "message": "success", "data": {...}}` |

### 13. 取消预约

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/appointments/{id}/cancel | PUT | 取消预约 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": null}` |

### 14. 获取预约统计数据

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/appointments/stats | GET | 获取预约统计数据 | 无 | `{"code": 200, "message": "success", "data": {...}}` |

### 15. 获取用户订单列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders | GET | 获取用户订单列表 | 无 | `{"code": 200, "message": "success", "data": {...}}` |

### 16. 获取订单详情

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id} | GET | 获取订单详情 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": {...}}` |

### 17. 创建订单

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders | POST | 创建订单 | 请求体: CreateOrderRequest | `{"code": 200, "message": "success", "data": {...}}` |

### 18. 预览订单

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/preview | POST | 预览订单 | 请求体: PreviewOrderRequest | `{"code": 200, "message": "success", "data": {...}}` |

### 19. 支付订单

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id}/pay | POST | 支付订单 | 路径参数: id (Integer)<br>请求体: PayOrderRequest | `{"code": 200, "message": "success", "data": {...}}` |

### 20. 查询支付状态

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id}/pay/status | GET | 查询支付状态 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": {...}}` |

### 21. 取消订单

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id}/cancel | PUT | 取消订单 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": null}` |

### 22. 申请退款

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id}/refund | POST | 申请退款 | 路径参数: id (Integer)<br>请求体: RefundOrderRequest | `{"code": 200, "message": "success", "data": null}` |

### 23. 确认收货

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id}/confirm | PUT | 确认收货 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": null}` |

### 24. 删除订单

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id} | DELETE | 删除订单 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": null}` |

### 25. 批量取消订单

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/batch-cancel | PUT | 批量取消订单 | 请求体: BatchOperationRequest | `{"code": 200, "message": "success", "data": null}` |

### 26. 批量删除订单

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/batch-delete | DELETE | 批量删除订单 | 请求体: BatchOperationRequest | `{"code": 200, "message": "success", "data": null}` |

### 27. 获取用户服务列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/services | GET | 获取用户服务列表 | 无 | `{"code": 200, "message": "success", "data": {...}}` |

### 28. 获取用户地址列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/addresses | GET | 获取用户地址列表 | 无 | `{"code": 200, "message": "success", "data": [...]}` |

### 29. 添加地址

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/addresses | POST | 添加地址 | 请求体: Address | `{"code": 200, "message": "success", "data": {...}}` |

### 30. 更新地址

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/addresses/{id} | PUT | 更新地址 | 路径参数: id (Integer)<br>请求体: Address | `{"code": 200, "message": "success", "data": {...}}` |

### 31. 删除地址

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/addresses/{id} | DELETE | 删除地址 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": null}` |

### 32. 设置默认地址

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/addresses/{id}/default | PUT | 设置默认地址 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": {...}}` |

### 33. 创建评价

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/reviews | POST | 创建评价 | 请求体: Map<String, Object> | `{"code": 200, "message": "success", "data": {...}}` |

### 34. 获取用户评价列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/reviews | GET | 获取用户评价列表 | 无 | `{"code": 200, "message": "success", "data": {...}}` |

### 35. 获取评价详情

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/reviews/{id} | GET | 获取评价详情 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": {...}}` |

### 36. 更新评价

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/reviews/{id} | PUT | 更新评价 | 路径参数: id (Integer)<br>请求体: Map<String, Object> | `{"code": 200, "message": "success", "data": {...}}` |

### 37. 删除评价

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/reviews/{id} | DELETE | 删除评价 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": null}` |

### 38. 获取用户收藏列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites | GET | 获取用户收藏列表 | 无 | `{"code": 200, "message": "success", "data": [...]}` |

### 39. 添加收藏

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites | POST | 添加收藏 | 请求体: Map<String, Object> | `{"code": 200, "message": "success", "data": {...}}` |

### 40. 删除收藏

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/{id} | DELETE | 删除收藏 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": null}` |

### 41. 获取用户服务收藏列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/services | GET | 获取用户服务收藏列表 | 无 | `{"code": 200, "message": "success", "data": [...]}` |

### 42. 添加服务收藏

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/services | POST | 添加服务收藏 | 请求体: Map<String, Object> | `{"code": 200, "message": "success", "data": {...}}` |

### 43. 删除服务收藏

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/services/{id} | DELETE | 删除服务收藏 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": null}` |

### 44. 添加商品收藏

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/products | POST | 添加商品收藏 | 请求体: Map<String, Object> | `{"code": 200, "message": "success", "data": {...}}` |

### 45. 删除商品收藏

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/products/{id} | DELETE | 删除商品收藏 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": null}` |

### 46. 检查商品收藏状态

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/products/{id}/check | GET | 检查商品收藏状态 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": {"isFavorited": true}}` |

### 47. 获取用户通知列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications | GET | 获取用户通知列表 | 无 | `{"code": 200, "message": "success", "data": [...]}` |

### 48. 标记通知已读

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications/{id}/read | PUT | 标记通知已读 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": null}` |

### 49. 标记所有通知已读

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications/read-all | PUT | 标记所有通知已读 | 无 | `{"code": 200, "message": "success", "data": null}` |

### 50. 批量标记通知已读

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications/batch-read | PUT | 批量标记通知已读 | 请求体: BatchOperationRequest | `{"code": 200, "message": "success", "data": null}` |

### 51. 删除通知

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications/{id} | DELETE | 删除通知 | 路径参数: id (Integer) | `{"code": 200, "message": "success", "data": null}` |

### 52. 批量删除通知

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications/batch | DELETE | 批量删除通知 | 请求体: BatchOperationRequest | `{"code": 200, "message": "success", "data": null}` |

### 53. 获取未读通知数量

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications/unread-count | GET | 获取未读通知数量 | 无 | `{"code": 200, "message": "success", "data": {"count": 5}}` |

## 实现要点

1. **用户认证**：使用JWT认证，确保只有登录用户才能访问
2. **权限控制**：确保用户只能访问自己的数据
3. **数据验证**：对所有输入参数进行验证
4. **错误处理**：统一的错误处理机制
5. **分页查询**：支持分页查询大量数据
6. **事务处理**：确保数据操作的原子性

## 示例代码

### 获取用户宠物列表

```go
func GetPets(c *gin.Context) {
    userID := getUserIDFromToken(c)
    
    pets, err := petService.GetPetsByUserID(userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "获取宠物列表失败"})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{
        "code":    200,
        "message": "success",
        "data":    pets,
    })
}
```

## 依赖包

- `github.com/gin-gonic/gin` - Web框架
- `github.com/golang-jwt/jwt/v5` - JWT认证
- `gorm.io/gorm` - ORM框架
- `gorm.io/driver/mysql` - MySQL驱动
