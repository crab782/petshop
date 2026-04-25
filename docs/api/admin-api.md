# 管理员模块 API文档

## 概述
本文档包含管理员模块的所有API接口定义，用于指导Go语言版本的实现。

## 接口列表

### 1. 获取用户列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/users | GetMapping | 获取系统中所有用户的列表 | 无 | ResponseEntity<List<User>> |

### 2. 删除用户

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/users/{id} | DeleteMapping | 根据用户ID删除指定用户 | 无 | ResponseEntity<Void> |

### 3. 获取用户详情

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/users/{id} | GetMapping | 根据用户ID获取用户详细信息，包括宠物数量、订单数量、评价数量等 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 4. 更新用户状态

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/users/{id}/status | PutMapping | 更新指定用户的启用/禁用状态 | 无 | ResponseEntity<ApiResponse<User>> |

### 5. 批量更新用户状态

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/users/batch/status | PutMapping | 批量更新多个用户的启用/禁用状态 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 6. 批量删除用户

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/users/batch | DeleteMapping | 批量删除多个用户 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 7. 获取商家列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/merchants | GetMapping | 获取系统中所有商家的列表 | 无 | ResponseEntity<List<Merchant>> |

### 8. 更新商家状态

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/merchants/{id}/status | PutMapping | 更新指定商家的状态（approved/rejected/pending等） | 无 | ResponseEntity<ApiResponse<Merchant>> |

### 9. 删除商家

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/merchants/{id} | DeleteMapping | 根据商家ID删除指定商家 | 无 | ResponseEntity<Void> |

### 10. 获取商家详情

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/merchants/{id} | GetMapping | 根据商家ID获取商家详细信息，包括服务、商品、订单、评价等 | 无 | ResponseEntity<ApiResponse<MerchantDetailDTO>> |

### 11. 批量更新商家状态

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/merchants/batch/status | PutMapping | 批量更新多个商家的状态 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 12. 批量删除商家

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/merchants/batch | DeleteMapping | 批量删除多个商家 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 13. 获取待审核商家列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/merchants/pending | GetMapping | 分页获取待审核状态的商家列表 | 无 | ResponseEntity<ApiResponse<PageResponse<Merchant>>> |

### 14. 审核商家

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/merchants/{id}/audit | PutMapping | 审核商家入驻申请，通过或拒绝 | 无 | ResponseEntity<ApiResponse<Merchant>> |

### 15. 获取仪表盘统计数据

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/dashboard | GetMapping | 获取平台首页统计数据，包括用户数、商家数、订单数、服务数 | 无 | ResponseEntity<ApiResponse<DashboardStatsDTO>> |

### 16. 获取最近注册用户

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/users/recent | GetMapping | 获取最近注册的用户列表 | 无 | ResponseEntity<ApiResponse<PageResponse<User>>> |

### 17. 获取公告列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/announcements | GetMapping | 获取系统公告列表 | 无 | ResponseEntity<ApiResponse<PageResponse<Announcement>>> |

### 18. 创建公告

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/announcements | PostMapping | 创建新的系统公告 | 无 | ResponseEntity<ApiResponse<Announcement>> |

### 19. 更新公告

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/announcements/{id} | PutMapping | 更新指定公告的信息 | 无 | ResponseEntity<ApiResponse<Announcement>> |

### 20. 删除公告

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/announcements/{id} | DeleteMapping | 根据公告ID删除指定公告 | 无 | ResponseEntity<Void> |

### 21. 发布公告

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/announcements/{id}/publish | PutMapping | 发布指定公告 | 无 | ResponseEntity<ApiResponse<Announcement>> |

### 22. 下架公告

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/announcements/{id}/unpublish | PutMapping | 下架指定公告 | 无 | ResponseEntity<ApiResponse<Announcement>> |

### 23. 批量发布公告

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/announcements/batch/publish | PutMapping | 批量发布多个公告 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 24. 批量下架公告

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/announcements/batch/unpublish | PutMapping | 批量下架多个公告 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 25. 批量删除公告

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/announcements/batch | DeleteMapping | 批量删除多个公告 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 26. 获取系统设置

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/system/settings | GetMapping | 获取系统设置信息 | 无 | ResponseEntity<ApiResponse<SystemSettings>> |

### 27. 更新系统设置

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/system/settings | PutMapping | 更新系统设置信息 | 无 | ResponseEntity<ApiResponse<SystemSettings>> |

### 28. 获取邮件设置

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/system/settings/email | GetMapping | 获取邮件相关设置 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 29. 获取短信设置

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/system/settings/sms | GetMapping | 获取短信相关设置 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 30. 获取支付设置

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/system/settings/payment | GetMapping | 获取支付相关设置 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 31. 获取文件上传设置

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/system/settings/upload | GetMapping | 获取文件上传相关设置 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 32. 获取待审核商家（仪表盘）

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/dashboard/pending-merchants | GetMapping | 仪表盘页面获取待审核商家列表 | 无 | ResponseEntity<ApiResponse<PageResponse<Merchant>>> |

### 33. 获取商品列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/products | GetMapping | 分页获取商品列表，支持多条件筛选 | 无 | ResponseEntity<ApiResponse<PageResponse<Product>>> |

### 34. 获取商品详情

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/products/{id} | GetMapping | 根据商品ID获取商品详细信息 | 无 | ResponseEntity<ApiResponse<Product>> |

### 35. 更新商品信息

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/products/{id} | PutMapping | 更新指定商品的信息 | 无 | ResponseEntity<ApiResponse<Product>> |

### 36. 更新商品状态

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/products/{id}/status | PutMapping | 更新指定商品的启用/禁用状态 | 无 | ResponseEntity<ApiResponse<Product>> |

### 37. 删除商品

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/products/{id} | DeleteMapping | 根据商品ID删除指定商品 | 无 | ResponseEntity<Void> |

### 38. 批量更新商品状态

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/products/batch/status | PutMapping | 批量更新多个商品的启用/禁用状态 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 39. 批量删除商品

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/products/batch | DeleteMapping | 批量删除多个商品 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 40. 获取服务列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/services | GetMapping | 分页获取服务列表，支持多条件筛选 | 无 | ResponseEntity<ApiResponse<PageResponse<com.petshop.entity.Service>>> |

### 41. 更新服务状态

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/services/{id}/status | PutMapping | 更新指定服务的启用/禁用状态 | 无 | ResponseEntity<ApiResponse<com.petshop.entity.Service>> |

### 42. 删除服务

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/services/{id} | DeleteMapping | 根据服务ID删除指定服务 | 无 | ResponseEntity<Void> |

### 43. 批量更新服务状态

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/services/batch/status | PutMapping | 批量更新多个服务的启用/禁用状态 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 44. 批量删除服务

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/services/batch | DeleteMapping | 批量删除多个服务 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 45. 获取评价列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/reviews | GetMapping | 分页获取评价列表，支持多条件筛选 | 无 | ResponseEntity<ApiResponse<PageResponse<Review>>> |

### 46. 获取待审核评价列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/reviews/pending | GetMapping | 分页获取待审核状态的评价列表 | 无 | ResponseEntity<ApiResponse<PageResponse<Review>>> |

### 47. 审核评价

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/reviews/{id}/audit | PutMapping | 审核评价内容，通过或拒绝 | 无 | ResponseEntity<ApiResponse<Review>> |

### 48. 删除评价

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/reviews/{id} | DeleteMapping | 根据评价ID删除指定评价 | 无 | ResponseEntity<Void> |

### 49. 批准评价

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/reviews/{id}/approve | PutMapping | 批准指定评价 | 无 | ResponseEntity<ApiResponse<Review>> |

### 50. 标记评价违规

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/reviews/{id}/violation | PutMapping | 标记指定评价为违规 | 无 | ResponseEntity<ApiResponse<Review>> |

### 51. 批量更新评价状态

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/reviews/batch/status | PutMapping | 批量更新多个评价的审核状态 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 52. 批量删除评价

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/reviews/batch | DeleteMapping | 批量删除多个评价 | 无 | ResponseEntity<ApiResponse<Map<String, Integer>>> |

### 53. 获取系统配置

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/system/config | GetMapping | 获取网站基本配置信息，如站点名称、Logo、联系方式等 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 54. 更新系统配置

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/system/config | PutMapping | 更新网站基本配置信息 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 55. 获取活动列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/activities | GetMapping | 分页获取活动列表，支持多条件筛选 | 无 | ResponseEntity<ApiResponse<PageResponse<Activity>>> |

### 56. 创建活动

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/activities | PostMapping | 创建新的活动 | 无 | ResponseEntity<ApiResponse<Activity>> |

### 57. 更新活动

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/activities/{id} | PutMapping | 更新指定活动的信息 | 无 | ResponseEntity<ApiResponse<Activity>> |

### 58. 删除活动

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/activities/{id} | DeleteMapping | 根据活动ID删除指定活动 | 无 | ResponseEntity<Void> |

### 59. 更新活动状态

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/activities/{id}/status | PutMapping | 更新指定活动的启用/禁用状态 | 无 | ResponseEntity<ApiResponse<Activity>> |

### 60. 获取待审核店铺列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/shops/pending | GetMapping | 分页获取待审核状态的店铺列表 | 无 | ResponseEntity<ApiResponse<PageResponse<Merchant>>> |

### 61. 审核店铺

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/shops/{id}/audit | PutMapping | 审核店铺申请，通过或拒绝 | 无 | ResponseEntity<ApiResponse<Merchant>> |

### 62. 获取任务列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/tasks | GetMapping | 分页获取定时任务列表，支持多条件筛选 | 无 | ResponseEntity<ApiResponse<PageResponse<ScheduledTask>>> |

### 63. 创建定时任务

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/tasks | PostMapping | 创建新的定时任务 | 无 | ResponseEntity<ApiResponse<ScheduledTask>> |

### 64. 更新定时任务

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/tasks/{id} | PutMapping | 更新指定定时任务的信息 | 无 | ResponseEntity<ApiResponse<ScheduledTask>> |

### 65. 删除定时任务

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/tasks/{id} | DeleteMapping | 根据任务ID删除指定定时任务 | 无 | ResponseEntity<Void> |

### 66. 执行定时任务

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/tasks/{id}/execute | PostMapping | 手动执行指定的定时任务 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 67. 获取角色列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/roles | GetMapping | 分页获取角色列表 | 无 | ResponseEntity<ApiResponse<PageResponse<Role>>> |

### 68. 添加角色

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/roles | PostMapping | 创建新的角色 | 请求体: RoleRequest | ResponseEntity<ApiResponse<Role>> |

### 69. 更新角色

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/roles/{id} | PutMapping | 更新指定角色的信息 | 无 | ResponseEntity<ApiResponse<Role>> |

### 70. 删除角色

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/roles/{id} | DeleteMapping | 根据角色ID删除指定角色 | 无 | ResponseEntity<ApiResponse<Void>> |

### 71. 获取权限列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/permissions | GetMapping | 获取所有权限列表 | 无 | ResponseEntity<ApiResponse<List<Permission>>> |

### 72. 获取操作日志列表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/operation-logs | GetMapping | 分页获取操作日志列表，支持筛选 | 无 | ResponseEntity<ApiResponse<PageResponse<OperationLog>>> |

### 73. 删除操作日志

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/operation-logs/{id} | DeleteMapping | 根据日志ID删除指定操作日志 | 无 | ResponseEntity<ApiResponse<Void>> |

### 74. 清空操作日志

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/operation-logs | DeleteMapping | 清空所有操作日志 | 无 | ResponseEntity<ApiResponse<Map<String, Object>>> |

### 75. 获取待审核评价（审核页面）

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| /api/admin/reviews/audit | GetMapping | 审核页面获取待审核评价列表，路径别名 | 无 | ResponseEntity<ApiResponse<PageResponse<Review>>> |


## 技术实现要点
- 使用标准HTTP方法
- 响应格式统一为JSON
- 错误处理遵循HTTP状态码规范
- 支持Go语言标准库实现
- 认证机制：JWT token
- 权限控制：基于角色的访问控制

生成时间: 2026-04-25 23:36:07