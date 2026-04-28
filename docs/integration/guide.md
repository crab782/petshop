# 第三方集成使用指南

## 概述

本文档提供第三方集成模块的使用指南，帮助开发者快速集成和使用支付、物流、地图、工具和数据功能。

---

## 1. 支付集成使用指南

### 1.1 快速开始

#### 1.1.1 获取支付方式

```javascript
import { paymentApi } from '@/api/payment'

// 获取可用支付方式
const methods = await paymentApi.getPaymentMethods()
console.log(methods.data)
```

#### 1.1.2 创建支付

```javascript
// 创建订单并支付
const orderData = {
  merchant_id: 1,
  items: [{ product_id: 101, quantity: 2 }],
  shipping_address: "北京市朝阳区测试地址"
}

// 创建订单
const order = await orderApi.createOrder(orderData)

// 发起支付
const payment = await paymentApi.pay(order.data.id, {
  pay_method: 'wechat',
  pay_type: 'native'
})

// 获取支付二维码URL
const qrCodeUrl = payment.data.code_url
```

#### 1.1.3 查询支付状态

```javascript
// 轮询查询支付状态
const checkPaymentStatus = async (orderId) => {
  const result = await paymentApi.queryPayment(orderId)
  if (result.data.status === 'paid') {
    // 支付成功
    return true
  }
  return false
}

// 定时查询
const timer = setInterval(async () => {
  const paid = await checkPaymentStatus(orderId)
  if (paid) {
    clearInterval(timer)
    // 跳转到成功页面
  }
}, 3000)
```

### 1.2 支付回调处理

```java
@PostMapping("/api/payment/callback/wechat")
public String wechatCallback(HttpServletRequest request) {
    // 读取回调数据
    String callbackData = readRequestBody(request);
    
    // 验证签名
    if (!paymentService.verifyCallback("wechat", callbackData)) {
        return "FAIL";
    }
    
    // 处理回调
    PaymentCallback callback = paymentService.handleCallback("wechat", callbackData);
    
    // 更新订单状态
    orderService.updatePaymentStatus(callback.getOrderId(), callback.getStatus());
    
    return "SUCCESS";
}
```

### 1.3 退款处理

```javascript
// 申请退款
const refund = await paymentApi.refund({
  order_id: orderId,
  refund_amount: 100.00,
  refund_reason: "用户申请退款"
})

console.log("退款申请ID:", refund.data.refund_id)
```

---

## 2. 物流集成使用指南

### 2.1 快速开始

#### 2.1.1 获取物流商列表

```javascript
import { logisticsApi } from '@/api/logistics'

// 获取可用物流商
const providers = await logisticsApi.getAvailableProviders()
console.log(providers.data)
```

#### 2.1.2 创建物流订单

```javascript
// 发货
const shipData = {
  provider_code: 'SF',
  service_type: '1',
  sender: {
    name: "张三",
    phone: "13800138000",
    address: "上海市浦东新区测试路456号"
  },
  receiver: {
    name: "李四",
    phone: "13900139000",
    address: "北京市朝阳区测试地址123号"
  },
  weight: 1.5,
  remark: "易碎物品"
}

const result = await logisticsApi.createOrder('SF', shipData)
console.log("运单号:", result.data.tracking_number)
```

#### 2.1.3 查询物流轨迹

```javascript
// 查询物流信息
const tracking = await logisticsApi.getTrackingInfo('SF', 'SF1234567890')

tracking.data.forEach(track => {
  console.log(`${track.time} - ${track.context}`)
})
```

### 2.2 物流跟踪订阅

```javascript
// 订阅物流更新
await logisticsApi.subscribeTracking('SF', {
  tracking_number: 'SF1234567890',
  callback_url: 'https://api.pet-service.com/api/logistics/callback/SF',
  phone: '13800138000'
})
```

### 2.3 电子面单

```javascript
// 创建订单时请求电子面单
const shipData = {
  // ... 其他参数
  need_electronic_label: true
}

const result = await logisticsApi.createOrder('SF', shipData)

// 获取面单URL
const labelUrl = result.data.label_url
```

---

## 3. 地图集成使用指南

### 3.1 快速开始

#### 3.1.1 地理编码

```javascript
import { mapApi } from '@/api/map'

// 地址转坐标
const geocoding = await mapApi.geocoding('北京市朝阳区望京SOHO')
console.log("经度:", geocoding.data.longitude)
console.log("纬度:", geocoding.data.latitude)
```

#### 3.1.2 逆地理编码

```javascript
// 坐标转地址
const reverseGeocoding = await mapApi.reverseGeocoding(116.481028, 40.011538)
console.log("地址:", reverseGeocoding.data.formatted_address)
```

#### 3.1.3 路线规划

```javascript
// 规划路线
const route = await mapApi.planRoute({
  origin_longitude: 116.481028,
  origin_latitude: 40.011538,
  destination_longitude: 116.434446,
  destination_latitude: 39.908714,
  mode: 'driving'
})

console.log("距离:", route.data.distance, "米")
console.log("时间:", route.data.duration, "秒")
```

### 3.2 地点搜索

```javascript
// 搜索附近宠物医院
const places = await mapApi.searchPlaces({
  keywords: '宠物医院',
  longitude: 116.481028,
  latitude: 40.011538,
  radius: 5000
})

places.data.forEach(place => {
  console.log(`${place.name} - ${place.distance}米`)
})
```

### 3.3 导航功能

```javascript
// 生成导航URL
const navigation = await mapApi.getNavigationUrl({
  origin_longitude: 116.481028,
  origin_latitude: 40.011538,
  destination_longitude: 116.434446,
  destination_latitude: 39.908714,
  mode: 'driving'
})

// 打开导航
window.open(navigation.data.navigation_url)
```

---

## 4. 工具集成使用指南

### 4.1 在线编辑器

#### 4.1.1 创建文档

```javascript
import { editorApi } from '@/api/toolIntegration'

// 创建文档
const doc = await editorApi.createDocument({
  documentType: 'txt',
  title: '测试文档',
  content: '文档内容'
})

console.log("会话ID:", doc.data.data.sessionId)
```

#### 4.1.2 编辑文档

```javascript
// 编辑文档
await editorApi.editDocument({
  sessionId: 'SESSION123456',
  content: '更新后的内容'
})
```

### 4.2 文档协作

#### 4.2.1 创建协作会话

```javascript
import { collaborationApi } from '@/api/toolIntegration'

// 创建协作会话
const session = await collaborationApi.createSession({
  documentTitle: '协作文档',
  initialContent: '初始内容'
})

console.log("会话ID:", session.data.data.sessionId)
```

#### 4.2.2 加入协作

```javascript
// 加入协作会话
await collaborationApi.joinSession({
  sessionId: 'SESSION123456',
  userId: 1,
  userName: '测试用户'
})
```

### 4.3 视频编辑

#### 4.3.1 上传视频

```javascript
import { videoApi } from '@/api/toolIntegration'

// 上传视频
const video = await videoApi.uploadVideo({
  fileName: 'test.mp4',
  fileUrl: 'https://example.com/test.mp4',
  fileSize: 10485760,
  duration: 120
})

console.log("视频ID:", video.data.data.videoId)
```

#### 4.3.2 创建项目

```javascript
// 创建视频项目
const project = await videoApi.createProject({
  projectName: '测试项目',
  videoIds: ['VIDEO123', 'VIDEO456']
})

console.log("项目ID:", project.data.data.projectId)
```

---

## 5. 数据集成使用指南

### 5.1 查询数据

```javascript
import { dataApi } from '@/api/dataIntegration'

// 查询宠物品种
const breeds = await dataApi.query({
  adapterType: 'PET_BREED',
  queryType: 'list',
  params: {
    category: 'dog',
    page: 1,
    pageSize: 20
  }
})

console.log("品种列表:", breeds.data.data.list)
```

### 5.2 数据同步

```javascript
// 触发数据同步
const sync = await dataApi.sync({
  adapterType: 'PET_BREED',
  syncType: 'full'
})

console.log("同步任务ID:", sync.data.data.syncId)
```

### 5.3 查询同步状态

```javascript
// 查询同步状态
const status = await dataApi.getSyncStatus()
console.log("同步状态:", status.data)
```

---

## 6. 最佳实践

### 6.1 错误处理

```javascript
try {
  const result = await paymentApi.pay(orderId, paymentData)
  // 处理成功结果
} catch (error) {
  if (error.response) {
    // 服务器返回错误
    console.error('错误码:', error.response.data.code)
    console.error('错误信息:', error.response.data.message)
  } else if (error.request) {
    // 请求未到达服务器
    console.error('网络错误:', error.message)
  } else {
    // 其他错误
    console.error('错误:', error.message)
  }
}
```

### 6.2 重试机制

```javascript
const retryRequest = async (request, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await request()
    } catch (error) {
      if (i === maxRetries - 1) throw error
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)))
    }
  }
}

// 使用重试
const result = await retryRequest(() => paymentApi.queryPayment(orderId))
```

### 6.3 缓存使用

```javascript
// 使用缓存
const getWithCache = async (key, fetcher, ttl = 3600) => {
  const cached = localStorage.getItem(key)
  if (cached) {
    const { data, timestamp } = JSON.parse(cached)
    if (Date.now() - timestamp < ttl * 1000) {
      return data
    }
  }
  
  const data = await fetcher()
  localStorage.setItem(key, JSON.stringify({
    data,
    timestamp: Date.now()
  }))
  
  return data
}

// 使用示例
const providers = await getWithCache(
  'logistics_providers',
  () => logisticsApi.getAvailableProviders()
)
```

---

## 7. 常见问题

### 7.1 支付相关

**Q: 支付回调未收到？**
A: 检查回调URL是否可访问，确保服务器防火墙允许第三方支付平台访问。

**Q: 支付超时怎么办？**
A: 检查网络连接，确保支付接口响应时间在合理范围内。

### 7.2 物流相关

**Q: 物流轨迹未更新？**
A: 确保已订阅物流跟踪，检查回调URL配置是否正确。

**Q: 电子面单生成失败？**
A: 检查物流商配置是否正确，确保有足够的面单额度。

### 7.3 地图相关

**Q: 地理编码失败？**
A: 检查地址格式是否正确，确保地图服务API Key有效。

**Q: 请求频率限制？**
A: 地图服务有调用频率限制，建议使用缓存减少重复请求。

---

## 8. 技术支持

如有问题，请联系技术支持：
- 邮箱: support@pet-service.com
- 文档: https://docs.pet-service.com
- GitHub: https://github.com/pet-service/petshop
