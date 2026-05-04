# API 模块使用说明

## 目录结构

```
petshop-react/src/api/
├── axios.ts           # Axios 实例配置
├── interceptors.ts    # 请求/响应拦截器
├── index.ts          # 统一导出文件
├── auth.ts           # 认证相关 API
├── user.ts           # 用户端 API
├── merchant.ts       # 商家端 API
├── admin.ts          # 平台管理端 API
├── appointment.ts    # 预约相关 API
├── product.ts        # 商品相关 API
├── order.ts          # 订单相关 API
└── payment.ts        # 支付相关 API
```

## 快速开始

### 1. 导入 API 模块

```typescript
// 方式 1: 从 index 导入所有
import { login, getUserInfo, getProducts } from '@/api'

// 方式 2: 从具体模块导入
import { login, register } from '@/api/auth'
import { getUserPets, getServices } from '@/api/user'
import { getMerchantInfo, getMerchantServices } from '@/api/merchant'
```

### 2. 使用示例

#### 认证 API

```typescript
import { login, logout, getUserInfo } from '@/api/auth'

// 登录
const handleLogin = async () => {
  try {
    const response = await login({
      loginIdentifier: 'username',
      password: 'password123'
    })
    console.log('登录成功，token:', response.token)
  } catch (error) {
    console.error('登录失败:', error)
  }
}

// 获取用户信息
const handleGetUserInfo = async () => {
  try {
    const userInfo = await getUserInfo()
    console.log('用户信息:', userInfo)
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}
```

#### 用户端 API

```typescript
import { getUserPets, addPet, getServices, createAppointment } from '@/api/user'

// 获取宠物列表
const pets = await getUserPets()

// 添加宠物
const newPet = await addPet({
  name: '小白',
  type: 'dog',
  breed: 'Golden Retriever',
  age: 2,
  gender: 'male',
  userId: 1
})

// 获取服务列表
const services = await getServices({ type: 'grooming' })

// 创建预约
const appointment = await createAppointment({
  serviceId: 1,
  petId: 1,
  appointmentTime: '2024-01-01 10:00',
  notes: '请轻一点'
})
```

#### 商家端 API

```typescript
import { 
  getMerchantDashboard, 
  getMerchantServices, 
  addService 
} from '@/api/merchant'

// 获取商家仪表盘数据
const dashboard = await getMerchantDashboard()

// 获取服务列表
const services = await getMerchantServices()

// 添加新服务
const newService = await addService({
  name: '宠物美容',
  price: 100,
  duration: 60,
  category: 'grooming'
})
```

#### 平台端 API

```typescript
import { 
  getAdminDashboard, 
  getAllMerchants, 
  auditMerchant 
} from '@/api/admin'

// 获取管理员仪表盘
const dashboard = await getAdminDashboard()

// 获取所有商家
const merchants = await getAllMerchants()

// 审核商家
await auditMerchant(1, 'approved')
```

## API 响应格式

所有 API 调用都遵循统一的响应格式：

### 成功响应

```typescript
{
  code: 200,
  data: { /* 实际数据 */ },
  message: 'success'
}
```

### 失败响应

```typescript
{
  code: 400, // 或其他错误码
  message: '错误信息',
  data: null
}
```

## 错误处理

API 模块已内置统一的错误处理：

- **401**: 自动清除认证信息并跳转到登录页
- **403**: 无权限访问
- **404**: 资源不存在
- **500**: 服务器错误
- **网络错误**: 连接失败提示

## Token 管理

Token 根据当前路由自动选择：

- `/user/*`: 使用 `user_token`
- `/merchant/*`: 使用 `merchant_token`
- `/admin/*`: 使用 `admin_token`

Token 存储在 localStorage 或 sessionStorage 中。

## 类型定义

所有 API 都提供完整的 TypeScript 类型定义：

```typescript
import type { UserInfo, Product, Order } from '@/api'

const userInfo: UserInfo = await getUserInfo()
const products: Product[] = await getProducts()
```

## 主要 API 模块

### auth.ts - 认证模块
- `login()` - 登录
- `register()` - 注册
- `logout()` - 登出
- `getUserInfo()` - 获取用户信息
- `changePassword()` - 修改密码

### user.ts - 用户模块
- 宠物管理：`getUserPets()`, `addPet()`, `updatePet()`, `deletePet()`
- 预约管理：`getUserAppointments()`, `createAppointment()`, `cancelAppointment()`
- 服务查询：`getServices()`, `getServiceById()`
- 商品管理：`getProducts()`, `getProductById()`, `searchProducts()`
- 地址管理：`getAddresses()`, `addAddress()`, `updateAddress()`
- 订单管理：`getProductOrders()`, `createOrder()`, `payOrder()`
- 收藏夹：`getFavorites()`, `addFavorite()`, `removeFavorite()`

### merchant.ts - 商家模块
- 店铺管理：`getMerchantInfo()`, `updateMerchantInfo()`
- 服务管理：`getMerchantServices()`, `addService()`, `updateService()`
- 商品管理：`getMerchantProducts()`, `addProduct()`, `updateProduct()`
- 订单管理：`getMerchantOrders()`, `updateOrderStatus()`
- 统计数据：`getMerchantRevenueStats()`, `getMerchantAppointmentStats()`
- 评价管理：`getMerchantReviews()`, `replyReview()`

### admin.ts - 平台模块
- 仪表盘：`getAdminDashboard()`
- 用户管理：`getAllUsers()`, `updateUserStatus()`, `deleteUser()`
- 商家管理：`getAllMerchants()`, `auditMerchant()`, `deleteMerchant()`
- 服务管理：`getAllServices()`, `updateServiceStatus()`
- 商品管理：`getAllProducts()`, `updateProductStatus()`
- 系统配置：`getSystemConfig()`, `updateSystemConfig()`

### appointment.ts - 预约模块
- `getAvailableSlots()` - 获取可预约时间段
- `createAppointment()` - 创建预约
- `payAppointment()` - 支付预约
- `getAppointmentPayStatus()` - 获取支付状态

### product.ts - 商品模块
- `getProducts()` - 获取商品列表
- `getProductById()` - 获取商品详情
- `searchProducts()` - 搜索商品
- `getCategories()` - 获取分类

### order.ts - 订单模块
- `getOrders()` - 获取订单列表
- `getOrderById()` - 获取订单详情
- `cancelOrder()` - 取消订单
- `refundOrder()` - 退款订单
- `previewOrder()` - 预览订单

### payment.ts - 支付模块
- `paymentApi.createPayment()` - 创建支付
- `paymentApi.queryPayment()` - 查询支付
- `paymentApi.refund()` - 退款
- `paymentApi.getEnabledPaymentMethods()` - 获取支付方式

## 注意事项

1. **API 基础 URL**: 通过环境变量 `VITE_API_BASE_URL` 配置，默认为 `http://localhost:8080`
2. **超时时间**: 15 秒
3. **请求格式**: JSON (`Content-Type: application/json`)
4. **认证**: 自动添加 JWT Token 到请求头
5. **错误处理**: 统一的错误处理和提示

## 开发指南

### 添加新的 API

1. 在对应的模块文件中添加接口定义和函数
2. 使用 `api.get/post/put/delete` 方法
3. 定义清晰的 TypeScript 类型
4. 添加必要的文档注释

示例：

```typescript
// 在 user.ts 中添加
export interface NewFeature {
  id: number
  name: string
}

export const getNewFeature = (id: number) => {
  return api.get<NewFeature>(`/api/user/new-feature/${id}`)
}
```
