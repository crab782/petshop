# API接口文档

## 1. 认证模块（Auth）

### 1.1 登录/注册

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/auth/login` | POST | 用户登录 | `{loginIdentifier: string, password: string}` | `{token: string}` |
| `/api/auth/register` | POST | 用户注册 | `{username?: string, password: string, email?: string, phone: string}` | `{token: string}` |
| `/api/auth/merchant/register` | POST | 商家注册 | `{password: string, email?: string, phone: string, contactPerson?: string, name?: string, logo?: string, address?: string}` | `{message: string}` |
| `/api/auth/admin/register` | POST | 管理员注册 | `{password: string, email?: string, phone: string, username?: string}` | `{message: string}` |
| `/api/auth/logout` | POST | 退出登录 | 无 | 无 |

### 1.2 用户信息管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/auth/userinfo` | GET | 获取用户信息 | 无 | `{id: number, username: string, email?: string, phone?: string, avatar?: string, role: string}` |
| `/api/auth/userinfo` | PUT | 更新用户信息 | `{username?: string, email?: string, phone?: string, avatar?: string}` | 无 |
| `/api/auth/password` | PUT | 修改密码 | `{oldPassword: string, newPassword: string}` | `{success: boolean, message: string}` |

### 1.3 密码重置

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/auth/sendVerifyCode` | POST | 发送验证码 | `{email: string}` | 无 |
| `/api/auth/resetPassword` | POST | 重置密码 | `{email: string, verifyCode: string, password: string}` | 无 |

## 2. 用户模块（User）

### 2.1 宠物管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/user/pets` | GET | 获取用户宠物列表 | 无 | `[{id: number, name: string, type: string, breed?: string, age?: number, gender?: string, avatar?: string, description?: string, userId: number}]` |
| `/api/user/pets/{id}` | GET | 获取宠物详情 | 无 | `{id: number, name: string, type: string, breed?: string, age?: number, gender?: string, avatar?: string, description?: string, userId: number}` |
| `/api/user/pets` | POST | 添加宠物 | `{name: string, type: string, breed?: string, age?: number, gender?: string, avatar?: string, description?: string, userId: number}` | `{id: number, name: string, type: string, breed?: string, age?: number, gender?: string, avatar?: string, description?: string, userId: number}` |
| `/api/user/pets/{id}` | PUT | 更新宠物信息 | `{name?: string, type?: string, breed?: string, age?: number, gender?: string, avatar?: string, description?: string}` | `{id: number, name: string, type: string, breed?: string, age?: number, gender?: string, avatar?: string, description?: string, userId: number}` |
| `/api/user/pets/{id}` | DELETE | 删除宠物 | 无 | 无 |

### 2.2 预约管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/user/appointments` | GET | 获取用户预约列表 | `{status?: string, keyword?: string, startDate?: string, endDate?: string, page?: number, pageSize?: number}` | `{total: number, data: Appointment[], totalPages: number, pageSize: number, page: number}` |
| `/api/user/appointments/{id}` | GET | 获取预约详情 | 无 | `{id: number, serviceId: number, serviceName: string, servicePrice: number, serviceDuration: number, merchantId: number, merchantName: string, merchantPhone: string, merchantAddress: string, petId: number, petName: string, petType: string, appointmentTime: string, status: string, totalPrice: number, remark?: string, createdAt: string, updatedAt: string}` |
| `/api/user/appointments` | POST | 创建预约 | `{serviceId: number, petId: number, appointmentTime: string, remark?: string}` | 无 |
| `/api/user/appointments/{id}/cancel` | PUT | 取消预约 | 无 | 无 |
| `/api/user/appointments/stats` | GET | 获取预约统计 | 无 | `{total: number, pending: number, confirmed: number, completed: number, cancelled: number}` |

### 2.3 地址管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/user/addresses` | GET | 获取用户地址列表 | 无 | `[{id?: number, userId?: number, contactName: string, phone: string, province: string, city: string, district: string, detailAddress: string, isDefault: boolean}]` |
| `/api/user/addresses` | POST | 添加地址 | `{contactName: string, phone: string, province: string, city: string, district: string, detailAddress: string, isDefault: boolean}` | `{id: number, userId: number, contactName: string, phone: string, province: string, city: string, district: string, detailAddress: string, isDefault: boolean}` |
| `/api/user/addresses/{id}` | PUT | 更新地址 | `{contactName?: string, phone?: string, province?: string, city?: string, district?: string, detailAddress?: string, isDefault?: boolean}` | `{id: number, userId: number, contactName: string, phone: string, province: string, city: string, district: string, detailAddress: string, isDefault: boolean}` |
| `/api/user/addresses/{id}` | DELETE | 删除地址 | 无 | 无 |
| `/api/user/addresses/{id}/default` | PUT | 设置默认地址 | 无 | 无 |

### 2.4 购物车管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/user/cart` | GET | 获取购物车列表 | 无 | `[{id: number, productId: number, productName: string, productImage?: string, price: number, quantity: number, merchantId: number, merchantName: string}]` |
| `/api/user/cart` | POST | 添加商品到购物车 | `{productId: number, quantity: number}` | 无 |
| `/api/user/cart` | PUT | 更新购物车商品数量 | `{cartId: number, quantity: number}` | 无 |
| `/api/user/cart/{id}` | DELETE | 从购物车移除商品 | 无 | 无 |
| `/api/user/cart/batch` | DELETE | 批量移除购物车商品 | `{ids: number[]}` | 无 |

### 2.5 订单管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/user/orders` | GET | 获取用户订单列表 | `{status?: string, keyword?: string, startDate?: string, endDate?: string, page?: number, pageSize?: number}` | `{total: number, data: ProductOrder[], totalPages: number, pageSize: number, page: number}` |
| `/api/user/orders/{id}` | GET | 获取订单详情 | 无 | `{id: number, orderNo: string, status: string, createTime: string, payTime?: string, shipTime?: string, completeTime?: string, cancelTime?: string, totalPrice: number, freight: number, payMethod?: string, remark?: string, items: OrderItem[], address: OrderAddress, timeline?: OrderTimelineItem[], logisticsCompany?: string, trackingNumber?: string}` |
| `/api/user/orders` | POST | 创建订单 | `{productId: number, addressId: number, quantity: number}` | 无 |
| `/api/user/orders/{id}/pay` | POST | 支付订单 | `{payMethod: string}` | 无 |
| `/api/user/orders/{id}/cancel` | PUT | 取消订单 | 无 | 无 |
| `/api/user/orders/{id}/refund` | POST | 申请退款 | `{reason: string}` | 无 |
| `/api/user/orders/{id}/confirm` | PUT | 确认收货 | 无 | 无 |
| `/api/user/orders/{id}` | DELETE | 删除订单 | 无 | 无 |
| `/api/user/orders/batch-cancel` | PUT | 批量取消订单 | `{ids: number[]}` | 无 |
| `/api/user/orders/batch-delete` | DELETE | 批量删除订单 | `{ids: number[]}` | 无 |
| `/api/user/orders/preview` | POST | 预览订单 | `{items: [{productId: number, quantity: number}]}` | `{items: [{productId: number, productName: string, productImage: string, price: number, quantity: number, subtotal: number}], productTotal: number, shippingFee: number, discount: number, totalAmount: number}` |
| `/api/user/orders/{id}/pay/status` | GET | 获取支付状态 | 无 | `{orderId: number, payStatus: 'pending' | 'paying' | 'success' | 'failed', payTime?: string, transactionId?: string}` |

### 2.6 收藏管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/user/favorites` | GET | 获取收藏商家列表 | 无 | `[{id: number, merchantId: number, merchantName: string, merchantLogo: string, merchantAddress: string, merchantPhone: string, createdAt: string}]` |
| `/api/user/favorites` | POST | 添加商家收藏 | `{merchantId: number}` | `{id: number, userId: number, merchantId: number, createTime: string}` |
| `/api/user/favorites/{merchantId}` | DELETE | 取消商家收藏 | 无 | 无 |
| `/api/user/favorites/services` | GET | 获取收藏服务列表 | 无 | `[{id: number, serviceId: number, serviceName: string, serviceImage: string, servicePrice: number, serviceDuration: number, merchantId: number, merchantName: string, createdAt: string}]` |
| `/api/user/favorites/services` | POST | 添加服务收藏 | `{serviceId: number}` | 无 |
| `/api/user/favorites/services/{serviceId}` | DELETE | 取消服务收藏 | 无 | 无 |
| `/api/user/favorites/products` | POST | 添加商品收藏 | `{productId: number}` | 无 |
| `/api/user/favorites/products/{productId}` | DELETE | 取消商品收藏 | 无 | 无 |
| `/api/user/favorites/products/{productId}/check` | GET | 检查商品是否已收藏 | 无 | `{isFavorited: boolean}` |

### 2.7 评价管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/user/reviews` | GET | 获取用户评价列表 | `{type?: string, startDate?: string, endDate?: string, page?: number, size?: number}` | `{data: UserReview[], total: number}` |
| `/api/user/reviews` | POST | 添加评价 | `{appointmentId: number, merchantId: number, serviceId: number, rating: number, comment: string}` | 无 |
| `/api/user/reviews/{id}` | PUT | 更新评价 | `{rating: number, comment: string}` | 无 |
| `/api/user/reviews/{id}` | DELETE | 删除评价 | 无 | 无 |

### 2.8 个人中心

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/user/home/stats` | GET | 获取首页统计数据 | 无 | `{petCount: number, pendingAppointments: number, reviewCount: number}` |
| `/api/user/home/activities` | GET | 获取最近活动 | `{limit?: number}` | `[{id: number, type: 'appointment' | 'review' | 'order', title: string, time: string, status: string, statusColor: string, relatedId?: number}]` |
| `/api/user/services` | GET | 获取用户已购买服务 | `{keyword?: string, status?: string, page?: number, pageSize?: number}` | `{data: UserPurchasedService[], total: number}` |

## 3. 商家模块（Merchant）

### 3.1 商家信息管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/merchant/info` | GET | 获取商家信息 | 无 | `{id: number, name: string, contactPerson?: string, phone?: string, email?: string, address?: string, logo?: string, description?: string, status?: 'pending' | 'approved' | 'rejected', createdAt?: string}` |
| `/api/merchant/info` | PUT | 更新商家信息 | `{name?: string, contactPerson?: string, phone?: string, email?: string, address?: string, logo?: string, description?: string}` | `{id: number, name: string, contactPerson?: string, phone?: string, email?: string, address?: string, logo?: string, description?: string, status?: 'pending' | 'approved' | 'rejected', createdAt?: string}` |

### 3.2 服务管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/merchant/services` | GET | 获取商家服务列表 | 无 | `[{id: number, name: string, description?: string, price: number, duration?: number, category?: string, image?: string, status?: 'enabled' | 'disabled', createdAt?: string}]` |
| `/api/merchant/services/{id}` | GET | 获取服务详情 | 无 | `{id: number, name: string, description?: string, price: number, duration?: number, category?: string, image?: string, status?: 'enabled' | 'disabled', createdAt?: string}` |
| `/api/merchant/services` | POST | 添加服务 | `{name: string, description?: string, price: number, duration?: number, category?: string, image?: string, status?: 'enabled' | 'disabled'}` | `{id: number, name: string, description?: string, price: number, duration?: number, category?: string, image?: string, status?: 'enabled' | 'disabled', createdAt?: string}` |
| `/api/merchant/services/{id}` | PUT | 更新服务 | `{name?: string, description?: string, price?: number, duration?: number, category?: string, image?: string, status?: 'enabled' | 'disabled'}` | `{id: number, name: string, description?: string, price: number, duration?: number, category?: string, image?: string, status?: 'enabled' | 'disabled', createdAt?: string}` |
| `/api/merchant/services/{id}` | DELETE | 删除服务 | 无 | 无 |
| `/api/merchant/services/batch/status` | PUT | 批量更新服务状态 | `{ids: number[], status: 'enabled' | 'disabled'}` | `[{id: number, name: string, description?: string, price: number, duration?: number, category?: string, image?: string, status?: 'enabled' | 'disabled', createdAt?: string}]` |
| `/api/merchant/services/batch` | DELETE | 批量删除服务 | `{ids: number[]}` | 无 |

### 3.3 商品管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/merchant/products` | GET | 获取商家商品列表 | 无 | `[{id: number, name: string, description?: string, price: number, stock: number, lowStockThreshold?: number, merchantId: number, image?: string, category?: string, status: 'enabled' | 'disabled', createdAt?: string, updatedAt?: string}]` |
| `/api/merchant/products/paged` | GET | 分页获取商家商品 | `{page: number, pageSize: number, name?: string, minPrice?: number, maxPrice?: number, stockStatus?: 'all' | 'in_stock' | 'out_of_stock', status?: 'all' | 'enabled' | 'disabled'}` | `{list: Product[], total: number, page: number, pageSize: number}` |
| `/api/merchant/products/{id}` | GET | 获取商品详情 | 无 | `{id: number, name: string, description?: string, price: number, stock: number, lowStockThreshold?: number, merchantId: number, image?: string, category?: string, status: 'enabled' | 'disabled', createdAt?: string, updatedAt?: string}` |
| `/api/merchant/products` | POST | 添加商品 | `{name: string, description?: string, price: number, stock: number, lowStockThreshold?: number, image?: string, category?: string, status: 'enabled' | 'disabled'}` | `{id: number, name: string, description?: string, price: number, stock: number, lowStockThreshold?: number, merchantId: number, image?: string, category?: string, status: 'enabled' | 'disabled', createdAt?: string, updatedAt?: string}` |
| `/api/merchant/products/{id}` | PUT | 更新商品 | `{name?: string, description?: string, price?: number, stock?: number, lowStockThreshold?: number, image?: string, category?: string, status?: 'enabled' | 'disabled'}` | `{id: number, name: string, description?: string, price: number, stock: number, lowStockThreshold?: number, merchantId: number, image?: string, category?: string, status: 'enabled' | 'disabled', createdAt?: string, updatedAt?: string}` |
| `/api/merchant/products/{id}` | DELETE | 删除商品 | 无 | 无 |
| `/api/merchant/products/{id}/status` | PUT | 更新商品状态 | `{status: 'enabled' | 'disabled'}` | `{id: number, name: string, description?: string, price: number, stock: number, lowStockThreshold?: number, merchantId: number, image?: string, category?: string, status: 'enabled' | 'disabled', createdAt?: string, updatedAt?: string}` |
| `/api/merchant/products/batch/status` | PUT | 批量更新商品状态 | `{ids: number[], status: 'enabled' | 'disabled'}` | `[{id: number, name: string, description?: string, price: number, stock: number, lowStockThreshold?: number, merchantId: number, image?: string, category?: string, status: 'enabled' | 'disabled', createdAt?: string, updatedAt?: string}]` |
| `/api/merchant/products/batch` | DELETE | 批量删除商品 | `{ids: number[]}` | 无 |

### 3.4 分类管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/merchant/categories` | GET | 获取分类列表 | 无 | `[{id: number, name: string, icon?: string, description?: string, sort: number, status: 'enabled' | 'disabled', productCount: number, createdAt?: string}]` |
| `/api/merchant/categories` | POST | 添加分类 | `{name: string, icon?: string, description?: string, sort: number, status: 'enabled' | 'disabled'}` | `{id: number, name: string, icon?: string, description?: string, sort: number, status: 'enabled' | 'disabled', productCount: number, createdAt?: string}` |
| `/api/merchant/categories/{id}` | PUT | 更新分类 | `{name?: string, icon?: string, description?: string, sort?: number, status?: 'enabled' | 'disabled'}` | `{id: number, name: string, icon?: string, description?: string, sort: number, status: 'enabled' | 'disabled', productCount: number, createdAt?: string}` |
| `/api/merchant/categories/{id}` | DELETE | 删除分类 | 无 | 无 |
| `/api/merchant/categories/{id}/status` | PUT | 更新分类状态 | `{status: 'enabled' | 'disabled'}` | `{id: number, name: string, icon?: string, description?: string, sort: number, status: 'enabled' | 'disabled', productCount: number, createdAt?: string}` |
| `/api/merchant/categories/batch/status` | PUT | 批量更新分类状态 | `{ids: number[], status: 'enabled' | 'disabled'}` | `[{id: number, name: string, icon?: string, description?: string, sort: number, status: 'enabled' | 'disabled', productCount: number, createdAt?: string}]` |
| `/api/merchant/categories/batch` | DELETE | 批量删除分类 | `{ids: number[]}` | 无 |

### 3.5 预约管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/merchant/appointments` | GET | 获取商家预约列表 | 无 | `[{id: number, userId: number, userName: string, serviceId: number, serviceName: string, merchantId: number, petName: string, appointmentTime: string, status: 'pending' | 'confirmed' | 'completed' | 'cancelled', remark?: string, totalPrice: number}]` |
| `/api/merchant/appointments/recent` | GET | 获取最近预约 | `{limit: number}` | `[{id: number, customerName: string, serviceName: string, status: 'pending' | 'confirmed' | 'completed' | 'cancelled', appointmentTime: string, totalPrice: number}]` |
| `/api/merchant/appointments/{id}/status` | PUT | 更新预约状态 | `{status: string, rejectReason?: string}` | `{id: number, userId: number, userName: string, serviceId: number, serviceName: string, merchantId: number, petName: string, appointmentTime: string, status: string, remark?: string, totalPrice: number}` |

### 3.6 订单管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/merchant/product-orders` | GET | 获取商家商品订单列表 | 无 | `[{id: number, userId: number, userName: string, productId: number, productName: string, quantity: number, totalPrice: number, status: string, address?: string, phone?: string, receiverName?: string, createTime: string, trackingNumber?: string, logisticsCompany?: string}]` |
| `/api/merchant/product-orders/{id}/status` | PUT | 更新商品订单状态 | `{status: string}` | `{id: number, userId: number, userName: string, productId: number, productName: string, quantity: number, totalPrice: number, status: string, address?: string, phone?: string, receiverName?: string, createTime: string, trackingNumber?: string, logisticsCompany?: string}` |
| `/api/merchant/product-orders/{id}/logistics` | PUT | 更新订单物流信息 | `{logisticsCompany: string, trackingNumber: string}` | `{id: number, userId: number, userName: string, productId: number, productName: string, quantity: number, totalPrice: number, status: string, address?: string, phone?: string, receiverName?: string, createTime: string, trackingNumber: string, logisticsCompany: string}` |

### 3.7 评价管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/merchant/reviews` | GET | 获取商家评价列表 | `{page: number, pageSize: number, rating?: number, startDate?: string, endDate?: string, keyword?: string}` | `{list: Review[], total: number, page: number, pageSize: number, ratingDistribution: {five: number, four: number, three: number, two: number, one: number}}` |
| `/api/merchant/reviews/recent` | GET | 获取最近评价 | `{limit: number}` | `[{id: number, userName: string, userAvatar?: string, rating: number, content: string, serviceName: string, reviewTime: string}]` |
| `/api/merchant/reviews/statistics` | GET | 获取评价统计 | 无 | `{averageRating: number, totalCount: number, ratingDistribution: {five: number, four: number, three: number, two: number, one: number}}` |
| `/api/merchant/reviews/{id}/reply` | PUT | 回复评价 | `{reply: string}` | `{id: number, userId: number, userName: string, userAvatar?: string, serviceId: number, serviceName: string, orderId: number, rating: number, content: string, reviewTime: string, replyStatus: 'replied', replyContent: string, replyTime: string}` |
| `/api/merchant/reviews/{id}` | DELETE | 删除评价 | 无 | 无 |

### 3.8 统计报表

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/merchant/dashboard` | GET | 获取商家仪表盘数据 | 无 | `{todayOrders: number, pendingAppointments: number, todayRevenue: number, avgRating: number, orderGrowth: number, revenueGrowth: number, ratingCount: number}` |
| `/api/merchant/revenue-stats` | GET | 获取营收统计 | `{startDate: string, endDate: string}` | `{totalRevenue: number, orderCount: number, avgOrderValue: number, lastPeriodRevenue: number, growthRate: number, serviceRevenue: number, productRevenue: number, serviceOrderCount: number, productOrderCount: number, orderList: RevenueOrderItem[], topServices: TopServiceItem[], topProducts: TopProductItem[]}` |
| `/api/merchant/revenue-stats/export` | GET | 导出营收统计 | `{startDate: string, endDate: string}` | Blob (Excel文件) |
| `/api/merchant/appointment-stats` | GET | 获取预约统计 | `{startDate: string, endDate: string}` | `{totalCount: number, pendingCount: number, completedCount: number, cancelledCount: number, growthRate?: number, trendData: {date: string, count: number}[], sourceData: {name: string, value: number}[], hotServices: {name: string, count: number}[], dailyStats?: Record<string, {completedCount: number, cancelledCount: number, totalRevenue: number}>, hourData?: {hour: number, count: number}[]}` |
| `/api/merchant/appointment-stats/export` | GET | 导出预约统计 | `{startDate: string, endDate: string}` | Blob (Excel文件) |

### 3.9 商家设置

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/merchant/settings` | GET | 获取商家设置 | 无 | `{businessDays: number[], startTime: string, endTime: string, legalHolidayRest: boolean, customRestDays: string[], maxAppointments: number, advanceBookingHours: number, isOpen: boolean, notificationSettings: {appointmentReminder: boolean, orderReminder: boolean, reviewReminder: boolean, notifyViaSms: boolean, notifyViaEmail: boolean}}` |
| `/api/merchant/settings` | PUT | 更新商家设置 | `{businessDays: number[], startTime: string, endTime: string, legalHolidayRest: boolean, customRestDays: string[], maxAppointments: number, advanceBookingHours: number, isOpen: boolean, notificationSettings: {appointmentReminder: boolean, orderReminder: boolean, reviewReminder: boolean, notifyViaSms: boolean, notifyViaEmail: boolean}}` | `{businessDays: number[], startTime: string, endTime: string, legalHolidayRest: boolean, customRestDays: string[], maxAppointments: number, advanceBookingHours: number, isOpen: boolean, notificationSettings: {appointmentReminder: boolean, orderReminder: boolean, reviewReminder: boolean, notifyViaSms: boolean, notifyViaEmail: boolean}}` |
| `/api/merchant/settings/toggle-status` | POST | 切换店铺状态 | 无 | `{isOpen: boolean}` |
| `/api/merchant/change-password` | POST | 修改密码 | `{oldPassword: string, newPassword: string}` | 无 |
| `/api/merchant/bind-phone` | POST | 绑定手机号 | `{phone: string, verifyCode: string}` | 无 |
| `/api/merchant/bind-email` | POST | 绑定邮箱 | `{email: string, verifyCode: string}` | 无 |
| `/api/merchant/send-verify-code` | POST | 发送验证码 | `{type: 'phone' | 'email', target: string}` | 无 |

## 4. 管理员模块（Admin）

### 4.1 仪表盘

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/dashboard` | GET | 获取管理员仪表盘数据 | 无 | `{userCount: number, merchantCount: number, orderCount: number, serviceCount: number}` |

### 4.2 用户管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/users` | GET | 获取用户列表 | 无 | `[{id: number, username: string, email?: string, phone?: string, role: string, status: string, createTime: string}]` |
| `/api/admin/users/{id}` | GET | 获取用户详情 | 无 | `{id: number, username: string, email?: string, phone?: string, role: string, status: string, createTime: string, recentOrders: RecentOrder[], recentAppointments: RecentAppointment[], reviews: UserReview[]}` |
| `/api/admin/users/{id}/status` | PUT | 更新用户状态 | `{status: string}` | `{id: number, username: string, email?: string, phone?: string, role: string, status: string, createTime: string}` |
| `/api/admin/users/{id}` | DELETE | 删除用户 | 无 | 无 |
| `/api/admin/users/batch/status` | PUT | 批量更新用户状态 | `{ids: number[], status: string}` | 无 |
| `/api/admin/users/batch` | DELETE | 批量删除用户 | `{ids: number[]}` | 无 |

### 4.3 商家管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/merchants` | GET | 获取商家列表 | 无 | `[{id: number, name: string, description?: string, address?: string, phone?: string, status: string, rating?: number, createTime: string, licenseImage?: string, contactPerson?: string}]` |
| `/api/admin/merchants/pending` | GET | 获取待审核商家 | `{page?: number, pageSize?: number, keyword?: string}` | `[{id: number, name: string, description?: string, address?: string, phone?: string, status: string, rating?: number, createTime: string, licenseImage?: string, contactPerson?: string}]` |
| `/api/admin/merchants/{id}` | GET | 获取商家详情 | 无 | `MerchantDetail` |
| `/api/admin/merchants/{id}/status` | PUT | 更新商家状态 | `{status: string}` | `{id: number, name: string, description?: string, address?: string, phone?: string, status: string, rating?: number, createTime: string, licenseImage?: string, contactPerson?: string}` |
| `/api/admin/merchants/{id}/audit` | PUT | 审核商家 | `{status: string, reason?: string}` | `{id: number, name: string, description?: string, address?: string, phone?: string, status: string, rating?: number, createTime: string, licenseImage?: string, contactPerson?: string}` |
| `/api/admin/merchants/{id}` | DELETE | 删除商家 | 无 | 无 |

### 4.4 服务管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/services` | GET | 获取服务列表 | 无 | `[{id: number, name: string, description?: string, price: number, merchantId: number, merchantName: string, category?: string, status?: 'enabled' | 'disabled', duration?: number, image?: string, createdAt?: string}]` |
| `/api/admin/services/{id}/status` | PUT | 更新服务状态 | `{status: string}` | `{id: number, name: string, description?: string, price: number, merchantId: number, merchantName: string, category?: string, status?: 'enabled' | 'disabled', duration?: number, image?: string, createdAt?: string}` |
| `/api/admin/services/{id}` | DELETE | 删除服务 | 无 | 无 |
| `/api/admin/services/batch/status` | PUT | 批量更新服务状态 | `{ids: number[], status: string}` | 无 |
| `/api/admin/services/batch` | DELETE | 批量删除服务 | `{ids: number[]}` | 无 |

### 4.5 商品管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/products` | GET | 获取商品列表 | 无 | `[{id: number, name: string, merchantId: number, merchantName: string, price: number, stock: number, sales: number, status: 'active' | 'inactive', description?: string, image?: string, createTime: string}]` |
| `/api/admin/products/{id}/status` | PUT | 更新商品状态 | `{status: string}` | `{id: number, name: string, merchantId: number, merchantName: string, price: number, stock: number, sales: number, status: string, description?: string, image?: string, createTime: string}` |
| `/api/admin/products/{id}` | DELETE | 删除商品 | 无 | 无 |
| `/api/admin/products/batch/status` | PUT | 批量更新商品状态 | `{ids: number[], status: string}` | 无 |
| `/api/admin/products/batch` | DELETE | 批量删除商品 | `{ids: number[]}` | 无 |

### 4.6 评价管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/reviews` | GET | 获取评价列表 | 无 | `[{id: number, serviceId: number, serviceName: string, merchantId: number, merchantName: string, userId: number, userName: string, rating: number, comment: string, status: 'pending' | 'approved' | 'violation', createdAt: string, appointmentId?: number, orderNo?: string}]` |
| `/api/admin/reviews/pending` | GET | 获取待审核评价 | 无 | `[{id: number, serviceId: number, serviceName: string, merchantId: number, merchantName: string, userId: number, userName: string, rating: number, comment: string, status: 'pending', createdAt: string, appointmentId?: number, orderNo?: string}]` |
| `/api/admin/reviews/{id}/approve` | PUT | 批准评价 | 无 | `{id: number, serviceId: number, serviceName: string, merchantId: number, merchantName: string, userId: number, userName: string, rating: number, comment: string, status: 'approved', createdAt: string, appointmentId?: number, orderNo?: string}` |
| `/api/admin/reviews/{id}/violation` | PUT | 标记评价违规 | 无 | `{id: number, serviceId: number, serviceName: string, merchantId: number, merchantName: string, userId: number, userName: string, rating: number, comment: string, status: 'violation', createdAt: string, appointmentId?: number, orderNo?: string}` |
| `/api/admin/reviews/{id}` | DELETE | 删除评价 | 无 | 无 |

### 4.7 系统设置

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/system/config` | GET | 获取系统配置 | 无 | `{websiteName: string, websiteLogo: string, contactPhone: string, contactEmail: string, copyright: string, appointmentOpenTime: string, minAdvanceHours: number, maxAdvanceDays: number, enableReview: boolean, reviewCharLimit: number}` |
| `/api/admin/system/config` | PUT | 更新系统配置 | `{websiteName: string, websiteLogo: string, contactPhone: string, contactEmail: string, copyright: string, appointmentOpenTime: string, minAdvanceHours: number, maxAdvanceDays: number, enableReview: boolean, reviewCharLimit: number}` | `{websiteName: string, websiteLogo: string, contactPhone: string, contactEmail: string, copyright: string, appointmentOpenTime: string, minAdvanceHours: number, maxAdvanceDays: number, enableReview: boolean, reviewCharLimit: number}` |

### 4.8 角色权限管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/roles` | GET | 获取角色列表 | 无 | `[{id: number, name: string, description?: string, permissions?: number[], permissionCount?: number}]` |
| `/api/admin/roles` | POST | 添加角色 | `{name: string, description?: string, permissions?: number[]}` | `{id: number, name: string, description?: string, permissions?: number[], permissionCount?: number}` |
| `/api/admin/roles/{id}` | PUT | 更新角色 | `{name?: string, description?: string, permissions?: number[]}` | `{id: number, name: string, description?: string, permissions?: number[], permissionCount?: number}` |
| `/api/admin/roles/{id}` | DELETE | 删除角色 | 无 | 无 |
| `/api/admin/permissions` | GET | 获取权限列表 | 无 | `[{id: number, name: string, code?: string, children?: Permission[]}]` |

### 4.9 操作日志

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/operation-logs` | GET | 获取操作日志 | `{params?: any}` | `[{id: number, operator: string, operationType: string, description: string, ipAddress: string, operationTime: string}]` |
| `/api/admin/operation-logs/{id}` | DELETE | 删除操作日志 | 无 | 无 |
| `/api/admin/operation-logs` | DELETE | 清空操作日志 | 无 | 无 |

### 4.10 活动管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/activities` | GET | 获取活动列表 | `{params?: any}` | `[{id: number, name: string, type: string, description?: string, startTime: string, endTime: string, status: 'pending' | 'active' | 'ended' | 'disabled', createTime?: string}]` |
| `/api/admin/activities` | POST | 添加活动 | `{name: string, type: string, description?: string, startTime: string, endTime: string, status: 'pending' | 'active' | 'ended' | 'disabled'}` | `{id: number, name: string, type: string, description?: string, startTime: string, endTime: string, status: string, createTime?: string}` |
| `/api/admin/activities/{id}` | PUT | 更新活动 | `{name?: string, type?: string, description?: string, startTime?: string, endTime?: string, status?: 'pending' | 'active' | 'ended' | 'disabled'}` | `{id: number, name: string, type: string, description?: string, startTime: string, endTime: string, status: string, createTime?: string}` |
| `/api/admin/activities/{id}` | DELETE | 删除活动 | 无 | 无 |
| `/api/admin/activities/{id}/status` | PUT | 切换活动状态 | `{status: string}` | `{id: number, name: string, type: string, description?: string, startTime: string, endTime: string, status: string, createTime?: string}` |

### 4.11 任务管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/tasks` | GET | 获取任务列表 | `{params?: any}` | `[{id: number, name: string, type: string, description?: string, cronExpression?: string, executeTime?: string, status: 'pending' | 'running' | 'completed' | 'failed', result?: string, createdAt: string, updatedAt: string}]` |
| `/api/admin/tasks` | POST | 添加任务 | `{name: string, type: string, description?: string, cronExpression?: string, executeTime?: string, status: 'pending' | 'running' | 'completed' | 'failed'}` | `{id: number, name: string, type: string, description?: string, cronExpression?: string, executeTime?: string, status: string, result?: string, createdAt: string, updatedAt: string}` |
| `/api/admin/tasks/{id}` | PUT | 更新任务 | `{name?: string, type?: string, description?: string, cronExpression?: string, executeTime?: string, status?: 'pending' | 'running' | 'completed' | 'failed'}` | `{id: number, name: string, type: string, description?: string, cronExpression?: string, executeTime?: string, status: string, result?: string, createdAt: string, updatedAt: string}` |
| `/api/admin/tasks/{id}` | DELETE | 删除任务 | 无 | 无 |
| `/api/admin/tasks/{id}/execute` | POST | 执行任务 | 无 | `{id: number, name: string, type: string, description?: string, cronExpression?: string, executeTime?: string, status: string, result?: string, createdAt: string, updatedAt: string}` |

### 4.12 店铺审核

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/shops/pending` | GET | 获取待审核店铺 | `{page?: number, pageSize?: number, keyword?: string}` | `[{id: number, name: string, applicant?: string, applicantPhone?: string, address?: string, description?: string, createTime: string, licenseImage?: string}]` |
| `/api/admin/shops/{id}/audit` | PUT | 审核店铺 | `{status: string, reason?: string}` | `{id: number, name: string, applicant?: string, applicantPhone?: string, address?: string, description?: string, createTime: string, licenseImage?: string}` |

### 4.13 公告管理

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/admin/announcements` | POST | 添加公告 | `{title: string, content: string}` | `{id: number, title: string, content: string, status: 'published' | 'draft', publishTime: string}` |
| `/api/admin/announcements/{id}` | PUT | 更新公告 | `{title: string, content: string}` | `{id: number, title: string, content: string, status: 'published' | 'draft', publishTime: string}` |
| `/api/admin/announcements/{id}` | DELETE | 删除公告 | 无 | 无 |
| `/api/admin/announcements/{id}/publish` | PUT | 发布公告 | 无 | `{id: number, title: string, content: string, status: 'published', publishTime: string}` |
| `/api/admin/announcements/{id}/unpublish` | PUT | 下架公告 | 无 | `{id: number, title: string, content: string, status: 'draft', publishTime: string}` |

## 5. 公共模块（Public）

### 5.1 服务相关

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/services` | GET | 获取服务列表 | `{type?: string}` | `[{id: number, name: string, description?: string, price: number, duration?: number, image?: string, merchantId: number, merchantName: string, category?: string, rating?: number, reviewCount?: number, status?: 'enabled' | 'disabled', createdAt?: string, updatedAt?: string}]` |
| `/api/services/{id}` | GET | 获取服务详情 | 无 | `{id: number, name: string, description?: string, price: number, duration?: number, image?: string, merchantId: number, merchantName: string, category?: string, rating?: number, reviewCount?: number, status?: 'enabled' | 'disabled', createdAt?: string, updatedAt?: string}` |
| `/api/services/search` | GET | 搜索服务 | `{keyword: string}` | `[{id: number, name: string, description?: string, price: number, duration?: number, image?: string, merchantId: number, merchantName: string, category?: string, rating?: number, reviewCount?: number, status?: 'enabled' | 'disabled', createdAt?: string, updatedAt?: string}]` |
| `/api/services/recommended` | GET | 获取推荐服务 | `{limit?: number}` | `[{id: number, name: string, description?: string, price: number, duration?: number, image?: string, merchantId: number, merchantName: string, category?: string, rating?: number, reviewCount?: number, status?: 'enabled' | 'disabled', createdAt?: string, updatedAt?: string}]` |

### 5.2 商品相关

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/products` | GET | 获取商品列表 | `{name?: string, categoryId?: string, page?: number, pageSize?: number}` | `[{id: number, name: string, description?: string, price: number, stock: number, merchantId: number, merchantName?: string, image?: string, category?: string, sales?: number, rating?: number, status?: 'enabled' | 'disabled', createdAt?: string}]` |
| `/api/products/{id}` | GET | 获取商品详情 | 无 | `{id: number, name: string, description?: string, price: number, stock: number, merchantId: number, merchantName?: string, image?: string, category?: string, sales?: number, rating?: number, status?: 'enabled' | 'disabled', createdAt?: string}` |
| `/api/products/search` | GET | 搜索商品 | `{keyword: string}` | `[{id: number, name: string, description?: string, price: number, stock: number, merchantId: number, merchantName?: string, image?: string, category?: string, sales?: number, rating?: number, status?: 'enabled' | 'disabled', createdAt?: string}]` |
| `/api/products/{id}/reviews` | GET | 获取商品评价 | 无 | `Review[]` |

### 5.3 商家相关

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/merchants` | GET | 获取商家列表 | `{name?: string, minRating?: number, page?: number, pageSize?: number}` | `{data: [{id: number, name: string, logo?: string, address?: string, phone?: string, rating?: number, serviceCount: number, isFavorited?: boolean}], total: number}` |
| `/api/merchants/search` | GET | 搜索商家 | `{keyword: string}` | `[{id: number, name: string, logo?: string, contact?: string, contactPerson?: string, phone?: string, email?: string, address?: string, description?: string, rating?: number, reviewCount?: number, serviceCount?: number, productCount?: number, status?: 'pending' | 'approved' | 'rejected' | 'disabled', isFavorited?: boolean, createdAt?: string, updatedAt?: string}]` |
| `/api/merchant/{id}` | GET | 获取商家详情 | 无 | `{id: number, name: string, logo?: string, contact?: string, contactPerson?: string, phone?: string, email?: string, address?: string, description?: string, rating?: number, reviewCount?: number, serviceCount?: number, productCount?: number, status?: 'pending' | 'approved' | 'rejected' | 'disabled', isFavorited?: boolean, createdAt?: string, updatedAt?: string}` |
| `/api/merchant/{id}/services` | GET | 获取商家服务 | 无 | `[{id: number, name: string, description?: string, price: number, duration?: number, image?: string, merchantId: number, merchantName: string, category?: string, rating?: number, reviewCount?: number, status?: 'enabled' | 'disabled', createdAt?: string, updatedAt?: string}]` |
| `/api/merchant/{id}/products` | GET | 获取商家商品 | 无 | `[{id: number, name: string, description?: string, price: number, stock: number, merchantId: number, merchantName?: string, image?: string, category?: string, sales?: number, rating?: number, status?: 'enabled' | 'disabled', createdAt?: string}]` |
| `/api/merchant/{id}/reviews` | GET | 获取商家评价 | 无 | `[{id: number, userId: number, userName: string, merchantId: number, rating: number, content: string, createTime: string}]` |
| `/api/merchant/{id}/available-slots` | GET | 获取可用预约时段 | `{date: string}` | `{date: string, slots: [{time: string, available: boolean}], workingHours: {start: string, end: string}}` |

### 5.4 搜索功能

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/search/suggestions` | GET | 获取搜索建议 | `{keyword: string}` | `{services: Service[], products: Product[], merchants: MerchantInfo[]}` |
| `/api/search/hot-keywords` | GET | 获取热门关键词 | `{limit?: number}` | `[{keyword: string, count: number}]` |
| `/api/user/search-history` | POST | 保存搜索历史 | `{keyword: string}` | 无 |
| `/api/user/search-history` | GET | 获取搜索历史 | `{limit?: number}` | `[string]` |
| `/api/user/search-history` | DELETE | 清空搜索历史 | 无 | 无 |

### 5.5 公告相关

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/announcements` | GET | 获取公告列表 | 无 | `[{id: number, title: string, content: string, status: 'published' | 'draft', publishTime: string}]` |
| `/api/announcements/{id}` | GET | 获取公告详情 | 无 | `{id: number, title: string, content: string, status: 'published' | 'draft', publishTime: string}` |

### 5.6 通知相关

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/user/notifications` | GET | 获取通知列表 | `{type?: string, isRead?: boolean}` | `[{id: number, type: 'system' | 'order' | 'appointment' | 'review', title: string, summary: string, content: string, isRead: boolean, createTime: string}]` |
| `/api/user/notifications/{id}/read` | PUT | 标记通知为已读 | 无 | 无 |
| `/api/user/notifications/read-all` | PUT | 标记所有通知为已读 | 无 | 无 |
| `/api/user/notifications/batch-read` | PUT | 批量标记通知为已读 | `{ids: number[]}` | 无 |
| `/api/user/notifications/{id}` | DELETE | 删除通知 | 无 | 无 |
| `/api/user/notifications/batch` | DELETE | 批量删除通知 | `{ids: number[]}` | 无 |
| `/api/user/notifications/unread-count` | GET | 获取未读通知数量 | 无 | `{count: number}` |
