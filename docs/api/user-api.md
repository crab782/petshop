# 用户模块 API文档

## 概述
本文档包含用户模块的所有API接口定义，用于指导Go语言版本的实现。

## 接口列表

### 1. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/profile | GetMapping | 无描述 | 无 | ResponseEntity<User> |

### 2. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/profile | PutMapping | 无描述 | 请求体: User | ResponseEntity<User> |

### 3. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/home/stats | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<HomeStatsDTO>> |

### 4. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/home/activities | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<ActivityDTO>>> |

### 5. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/pets | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<Pet>>> |

### 6. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/pets | PostMapping | 无描述 | 请求体: Pet | ResponseEntity<Pet> |

### 7. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/pets/{id} | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Pet | ResponseEntity<Pet> |

### 8. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/pets/{id} | DeleteMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<Void> |

### 9. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/pets/{id} | GetMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<Pet> |

### 10. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/appointments | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 11. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/appointments/{id} | GetMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<AppointmentDTO> |

### 12. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/appointments | PostMapping | 无描述 | 请求体: CreateAppointmentRequest | ResponseEntity<Map<String, Object>> |

### 13. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/appointments/{id}/cancel | PutMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<Void> |

### 14. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/appointments/stats | GetMapping | 无描述 | 无 | ResponseEntity<Map<String, Long>> |

### 15. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<PageResponse<OrderDTO>>> |

### 16. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id} | GetMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<OrderDTO> |

### 17. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders | PostMapping | 无描述 | 请求体: CreateOrderRequest | ResponseEntity<CreateOrderResponse> |

### 18. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/preview | PostMapping | 无描述 | 请求体: PreviewOrderRequest | ResponseEntity<OrderPreviewDTO> |

### 19. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id}/pay | PostMapping | 无描述 | 路径参数: id (Integer)<br>请求体: PayOrderRequest | ResponseEntity<PayResponse> |

### 20. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id}/pay/status | GetMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<PayStatusResponse> |

### 21. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id}/cancel | PutMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<Void> |

### 22. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id}/refund | PostMapping | 无描述 | 路径参数: id (Integer)<br>请求体: RefundOrderRequest | ResponseEntity<Void> |

### 23. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id}/confirm | PutMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<Void> |

### 24. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/{id} | DeleteMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<Void> |

### 25. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/batch-cancel | PutMapping | 无描述 | 请求体: BatchOperationRequest | ResponseEntity<Void> |

### 26. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/orders/batch-delete | DeleteMapping | 无描述 | 请求体: BatchOperationRequest | ResponseEntity<Void> |

### 27. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/services | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 28. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/addresses | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<AddressDTO>>> |

### 29. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/addresses | PostMapping | 无描述 | 请求体: Address | ResponseEntity<ApiResponse<AddressDTO>> |

### 30. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/addresses/{id} | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Address | ResponseEntity<ApiResponse<AddressDTO>> |

### 31. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/addresses/{id} | DeleteMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Void>> |

### 32. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/addresses/{id}/default | PutMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<AddressDTO>> |

### 33. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/reviews | PostMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<Review>> |

### 34. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/reviews | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<?>> |

### 35. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/reviews/{id} | GetMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Review>> |

### 36. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/reviews/{id} | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Map<String, | ResponseEntity<ApiResponse<Review>> |

### 37. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/reviews/{id} | DeleteMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Void>> |

### 38. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<com.petshop.dto.FavoriteDTO>>> |

### 39. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites | PostMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<com.petshop.dto.FavoriteDTO>> |

### 40. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/{id} | DeleteMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Void>> |

### 41. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/services | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<com.petshop.dto.FavoriteServiceDTO>>> |

### 42. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/services | PostMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<com.petshop.dto.FavoriteServiceDTO>> |

### 43. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/services/{id} | DeleteMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Void>> |

### 44. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/products | PostMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<com.petshop.dto.FavoriteProductDTO>> |

### 45. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/products/{id} | DeleteMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Void>> |

### 46. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/favorites/products/{id}/check | GetMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Map<String, Boolean>>> |

### 47. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<NotificationDTO>>> |

### 48. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications/{id}/read | PutMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Void>> |

### 49. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications/read-all | PutMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Void>> |

### 50. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications/batch-read | PutMapping | 无描述 | 请求体: BatchOperationRequest | ResponseEntity<ApiResponse<Void>> |

### 51. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications/{id} | DeleteMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Void>> |

### 52. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications/batch | DeleteMapping | 无描述 | 请求体: BatchOperationRequest | ResponseEntity<ApiResponse<Void>> |

### 53. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/user/notifications/unread-count | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |


## 技术实现要点
- 使用标准HTTP方法
- 响应格式统一为JSON
- 错误处理遵循HTTP状态码规范
- 支持Go语言标准库实现
- 认证机制：JWT token
- 权限控制：基于角色的访问控制

生成时间: 2026-04-25 23:36:07