# 商家模块 API文档

## 概述
本文档包含商家模块的所有API接口定义，用于指导Go语言版本的实现。

## 接口列表

### 1. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/profile | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Merchant>> |

### 2. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/info | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Merchant>> |

### 3. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/profile | PutMapping | 无描述 | 请求体: Merchant | ResponseEntity<ApiResponse<Merchant>> |

### 4. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/info | PutMapping | 无描述 | 请求体: Merchant | ResponseEntity<ApiResponse<Merchant>> |

### 5. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/services | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<Service>>> |

### 6. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/services | PostMapping | 无描述 | 请求体: Service | ResponseEntity<ApiResponse<Service>> |

### 7. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/services/{id} | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Service | ResponseEntity<ApiResponse<Service>> |

### 8. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/services/{id} | DeleteMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Void>> |

### 9. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/services/batch/status | PutMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 10. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/services/batch | DeleteMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 11. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/services/{id} | GetMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Service>> |

### 12. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/appointments | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<Appointment>>> |

### 13. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/appointments/{id}/status | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Map<String, | ResponseEntity<ApiResponse<Appointment>> |

### 14. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/appointments/recent | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<Appointment>>> |

### 15. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/appointment-stats | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 16. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/appointment-stats/export | GetMapping | 无描述 | 无 | ResponseEntity<byte[]> |

### 17. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/orders | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<ProductOrder>>> |

### 18. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/orders/{id}/status | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Map<String, | ResponseEntity<ApiResponse<ProductOrder>> |

### 19. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/product-orders | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<ProductOrder>>> |

### 20. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/product-orders/{id}/status | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Map<String, | ResponseEntity<ApiResponse<ProductOrder>> |

### 21. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/product-orders/{id}/logistics | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Map<String, | ResponseEntity<ApiResponse<ProductOrder>> |

### 22. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/products | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<Product>>> |

### 23. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/products | PostMapping | 无描述 | 请求体: Product | ResponseEntity<ApiResponse<Product>> |

### 24. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/products/{id} | GetMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Product>> |

### 25. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/products/{id} | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Product | ResponseEntity<ApiResponse<Product>> |

### 26. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/products/{id} | DeleteMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Void>> |

### 27. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/products/paged | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 28. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/products/{id}/status | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Map<String, | ResponseEntity<ApiResponse<Product>> |

### 29. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/products/batch/status | PutMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 30. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/products/batch | DeleteMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 31. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/categories | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<Category>>> |

### 32. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/categories | PostMapping | 无描述 | 请求体: Category | ResponseEntity<ApiResponse<Category>> |

### 33. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/categories/{id} | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Category | ResponseEntity<ApiResponse<Category>> |

### 34. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/categories/{id} | DeleteMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Void>> |

### 35. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/categories/{id}/status | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Map<String, | ResponseEntity<ApiResponse<Category>> |

### 36. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/categories/batch/status | PutMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 37. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/categories/batch | DeleteMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 38. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/reviews | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 39. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/reviews/statistics | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 40. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/reviews/{id} | GetMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Review>> |

### 41. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/reviews/{id}/reply | PutMapping | 无描述 | 路径参数: id (Integer)<br>请求体: Map<String, | ResponseEntity<ApiResponse<Review>> |

### 42. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/reviews/{id} | DeleteMapping | 无描述 | 路径参数: id (Integer) | ResponseEntity<ApiResponse<Void>> |

### 43. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/reviews/recent | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<List<Review>>> |

### 44. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/change-password | PostMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<Void>> |

### 45. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/bind-phone | PostMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<Void>> |

### 46. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/bind-email | PostMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<Void>> |

### 47. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/send-verify-code | PostMapping | 无描述 | 请求体: Map<String, | ResponseEntity<ApiResponse<Void>> |

### 48. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/dashboard | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 49. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/revenue-stats | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 50. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/revenue-stats/export | GetMapping | 无描述 | 无 | ResponseEntity<byte[]> |

### 51. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/settings | GetMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 52. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/settings | PutMapping | 无描述 | 请求体: MerchantSettings | ResponseEntity<ApiResponse<MerchantSettings>> |

### 53. 未命名接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/merchant/settings/toggle-status | PostMapping | 无描述 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |


## 技术实现要点
- 使用标准HTTP方法
- 响应格式统一为JSON
- 错误处理遵循HTTP状态码规范
- 支持Go语言标准库实现
- 认证机制：JWT token
- 权限控制：基于角色的访问控制

生成时间: 2026-04-25 23:36:07