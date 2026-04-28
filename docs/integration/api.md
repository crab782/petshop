# 第三方集成接口文档

## 概述

本文档详细描述了宠物服务平台第三方集成模块的API接口，包括支付、物流、地图、工具和数据五大集成模块。

## 基础信息

- **基础URL**: `http://localhost:8080/api`
- **认证方式**: Bearer Token (JWT)
- **数据格式**: JSON
- **字符编码**: UTF-8
- **API版本**: v1.0

## 通用响应格式

所有接口返回统一的响应格式：

```json
{
  "code": 200,
  "message": "success",
  "data": {},
  "timestamp": "2026-04-27T10:00:00Z"
}
```

### 响应状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未认证 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 429 | 请求过于频繁 |
| 500 | 服务器内部错误 |

---

## 1. 支付接口

### 1.1 获取可用支付方式

**接口地址**: `GET /payment/methods`

**功能描述**: 获取系统支持的支付方式列表

**请求参数**: 无

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "code": "wechat",
      "name": "微信支付",
      "description": "使用微信扫码或APP支付",
      "enabled": true
    },
    {
      "code": "alipay",
      "name": "支付宝",
      "description": "使用支付宝扫码或APP支付",
      "enabled": true
    },
    {
      "code": "unionpay",
      "name": "银联支付",
      "description": "使用银联卡支付",
      "enabled": true
    }
  ]
}
```

### 1.2 创建支付订单

**接口地址**: `POST /orders/{orderId}/pay`

**功能描述**: 为订单创建支付请求

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| orderId | Integer | 是 | 订单ID |

**请求参数**:

```json
{
  "pay_method": "wechat",
  "pay_type": "native",
  "return_url": "http://localhost:5173/payment/result",
  "notify_url": "http://localhost:8080/api/payment/callback/wechat"
}
```

**参数说明**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| pay_method | String | 是 | 支付方式: wechat, alipay, unionpay |
| pay_type | String | 否 | 支付类型: native, h5, jsapi, app |
| return_url | String | 否 | 支付完成跳转URL |
| notify_url | String | 否 | 支付回调URL |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "order_id": 12345,
    "out_trade_no": "PAY20260427100000",
    "pay_method": "wechat",
    "pay_type": "native",
    "code_url": "weixin://wxpay/bizpayurl?pr=abc123",
    "prepay_id": "wx123456789",
    "expire_time": "2026-04-27T10:30:00Z",
    "amount": 100.00
  }
}
```

### 1.3 查询支付状态

**接口地址**: `GET /payment/query/{orderId}`

**功能描述**: 查询订单支付状态

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| orderId | Integer | 是 | 订单ID |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "order_id": 12345,
    "out_trade_no": "PAY20260427100000",
    "transaction_id": "WX123456789",
    "pay_method": "wechat",
    "status": "paid",
    "amount": 100.00,
    "paid_time": "2026-04-27T10:05:00Z"
  }
}
```

### 1.4 申请退款

**接口地址**: `POST /payment/refund`

**功能描述**: 申请订单退款

**请求参数**:

```json
{
  "order_id": 12345,
  "refund_amount": 100.00,
  "refund_reason": "用户申请退款",
  "notify_url": "http://localhost:8080/api/payment/callback/wechat/refund"
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "refund_id": "REF123456",
    "order_id": 12345,
    "refund_amount": 100.00,
    "status": "processing"
  }
}
```

### 1.5 支付回调

**接口地址**: `POST /payment/callback/{payMethod}`

**功能描述**: 接收第三方支付平台的回调通知

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| payMethod | String | 是 | 支付方式: wechat, alipay, unionpay |

**请求参数**: 根据不同支付平台而定

**响应示例**:

```json
{
  "code": "SUCCESS",
  "message": "成功"
}
```

---

## 2. 物流接口

### 2.1 获取可用物流服务商

**接口地址**: `GET /logistics/providers`

**功能描述**: 获取系统支持的物流服务商列表

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "code": "SF",
      "name": "顺丰速运"
    },
    {
      "code": "JD",
      "name": "京东物流"
    },
    {
      "code": "ZTO",
      "name": "中通快递"
    }
  ]
}
```

### 2.2 创建物流订单

**接口地址**: `POST /logistics/{providerCode}/order/create`

**功能描述**: 创建物流运单

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| providerCode | String | 是 | 物流商代码: SF, JD, ZTO |

**请求参数**:

```json
{
  "order_id": "ORD123456",
  "service_type": "1",
  "sender": {
    "name": "张三",
    "phone": "13800138000",
    "address": "上海市浦东新区测试路456号"
  },
  "receiver": {
    "name": "李四",
    "phone": "13900139000",
    "address": "北京市朝阳区测试地址123号"
  },
  "weight": 1.5,
  "volume": 0.01,
  "remark": "易碎物品",
  "need_electronic_label": true
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "success": true,
    "tracking_number": "SF1234567890",
    "provider_code": "SF",
    "label_url": "http://example.com/label/SF1234567890.pdf",
    "label_no": "LBL123456",
    "estimated_delivery_time": "2026-04-29T18:00:00Z"
  }
}
```

### 2.3 查询物流订单

**接口地址**: `GET /logistics/{providerCode}/order/{trackingNumber}`

**功能描述**: 查询物流运单信息

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| providerCode | String | 是 | 物流商代码 |
| trackingNumber | String | 是 | 运单号 |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "tracking_number": "SF1234567890",
    "status": "in_transit",
    "status_desc": "运输中",
    "sender": {
      "name": "张三",
      "phone": "138****8000",
      "address": "上海市浦东新区"
    },
    "receiver": {
      "name": "李四",
      "phone": "139****9000",
      "address": "北京市朝阳区"
    },
    "weight": 1.5,
    "create_time": "2026-04-27T10:00:00Z"
  }
}
```

### 2.4 订阅物流跟踪

**接口地址**: `POST /logistics/{providerCode}/tracking/subscribe`

**功能描述**: 订阅物流轨迹更新通知

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| providerCode | String | 是 | 物流商代码 |

**请求参数**:

```json
{
  "tracking_number": "SF1234567890",
  "callback_url": "http://localhost:8080/api/logistics/callback/SF",
  "phone": "13800138000"
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "success": true,
    "tracking_number": "SF1234567890",
    "subscribe_time": "2026-04-27T10:00:00Z"
  }
}
```

### 2.5 获取物流轨迹

**接口地址**: `GET /logistics/{providerCode}/tracking/{trackingNumber}`

**功能描述**: 获取物流运单的完整轨迹信息

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| providerCode | String | 是 | 物流商代码 |
| trackingNumber | String | 是 | 运单号 |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "time": "2026-04-27T14:00:00Z",
      "status": "signed",
      "context": "快件已签收，签收人：本人",
      "location": "北京市朝阳区",
      "operator": "派送员小王"
    },
    {
      "time": "2026-04-27T10:00:00Z",
      "status": "dispatching",
      "context": "快件正在派送中",
      "location": "北京市朝阳区营业点",
      "operator": "派送员小王"
    },
    {
      "time": "2026-04-26T20:00:00Z",
      "status": "in_transit",
      "context": "快件已到达北京转运中心",
      "location": "北京市转运中心",
      "operator": "转运中心"
    }
  ]
}
```

### 2.6 取消物流订单

**接口地址**: `POST /logistics/{providerCode}/cancel`

**功能描述**: 取消物流运单

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| providerCode | String | 是 | 物流商代码 |

**请求参数**:

```json
{
  "tracking_number": "SF1234567890",
  "cancel_reason": "用户取消订单"
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "success": true,
    "tracking_number": "SF1234567890",
    "cancel_time": "2026-04-27T10:00:00Z"
  }
}
```

---

## 3. 地图接口

### 3.1 地理编码

**接口地址**: `GET /map/geocoding`

**功能描述**: 将地址转换为经纬度坐标

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| address | String | 是 | 待解析的地址 |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "success": true,
    "address": "北京市朝阳区望京SOHO",
    "longitude": 116.481028,
    "latitude": 40.011538,
    "province": "北京市",
    "city": "北京市",
    "district": "朝阳区",
    "street": "望京街",
    "street_number": "10号"
  }
}
```

### 3.2 逆地理编码

**接口地址**: `GET /map/reverse-geocoding`

**功能描述**: 将经纬度坐标转换为地址

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| longitude | Double | 是 | 经度 |
| latitude | Double | 是 | 纬度 |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "success": true,
    "longitude": 116.481028,
    "latitude": 40.011538,
    "formatted_address": "北京市朝阳区望京街道望京SOHO",
    "province": "北京市",
    "city": "北京市",
    "district": "朝阳区",
    "township": "望京街道",
    "street": "望京街",
    "street_number": "10号"
  }
}
```

### 3.3 路线规划

**接口地址**: `POST /map/route`

**功能描述**: 规划两点之间的路线

**请求参数**:

```json
{
  "origin_longitude": 116.481028,
  "origin_latitude": 40.011538,
  "destination_longitude": 116.434446,
  "destination_latitude": 39.908714,
  "strategy": "0",
  "mode": "driving"
}
```

**参数说明**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| origin_longitude | Double | 是 | 起点经度 |
| origin_latitude | Double | 是 | 起点纬度 |
| destination_longitude | Double | 是 | 终点经度 |
| destination_latitude | Double | 是 | 终点纬度 |
| strategy | String | 否 | 路线策略: 0-推荐, 1-最快, 2-最短 |
| mode | String | 否 | 出行方式: driving, walking, transit |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "success": true,
    "distance": 12500,
    "duration": 1800,
    "steps": [
      {
        "instruction": "从起点出发",
        "road": "望京街",
        "distance": 500,
        "duration": 60,
        "action": "start"
      },
      {
        "instruction": "右转进入望京东路",
        "road": "望京东路",
        "distance": 1200,
        "duration": 120,
        "action": "turn_right"
      }
    ]
  }
}
```

### 3.4 地点搜索

**接口地址**: `POST /map/place/search`

**功能描述**: 搜索附近的地点

**请求参数**:

```json
{
  "keywords": "宠物医院",
  "longitude": 116.481028,
  "latitude": 40.011538,
  "radius": 5000,
  "page_size": 20,
  "page_num": 1
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": "B123456789",
      "name": "望京宠物医院",
      "address": "北京市朝阳区望京街10号",
      "longitude": 116.482000,
      "latitude": 40.012000,
      "distance": 150,
      "type": "宠物医院",
      "type_code": "090100",
      "tel": "010-12345678",
      "rating": "4.5",
      "cost": "100"
    }
  ]
}
```

### 3.5 生成导航URL

**接口地址**: `POST /map/navigation/url`

**功能描述**: 生成第三方地图导航URL

**请求参数**:

```json
{
  "origin_longitude": 116.481028,
  "origin_latitude": 40.011538,
  "destination_longitude": 116.434446,
  "destination_latitude": 39.908714,
  "mode": "driving"
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "navigation_url": "https://map.baidu.com/dir/116.481028,40.011538/116.434446,39.908714"
  }
}
```

---

## 4. 工具接口

### 4.1 执行工具操作

**接口地址**: `POST /integration/tool/execute`

**功能描述**: 执行指定的工具操作

**请求参数**:

```json
{
  "toolType": "editor",
  "operation": "create_document",
  "userId": 1,
  "userName": "测试用户",
  "params": {
    "documentType": "txt",
    "title": "测试文档",
    "content": "文档内容"
  },
  "timeout": 30000
}
```

**参数说明**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| toolType | String | 是 | 工具类型: editor, collaboration, video |
| operation | String | 是 | 操作类型 |
| userId | Integer | 否 | 用户ID |
| userName | String | 否 | 用户名 |
| params | Object | 否 | 操作参数 |
| timeout | Integer | 否 | 超时时间(毫秒) |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "requestId": "REQ123456",
    "success": true,
    "data": {
      "sessionId": "SESSION123456",
      "documentId": "DOC123456"
    },
    "timestamp": "2026-04-27T10:00:00Z",
    "executionTime": 150
  }
}
```

### 4.2 批量执行工具操作

**接口地址**: `POST /integration/tool/batch`

**功能描述**: 批量执行多个工具操作

**请求参数**:

```json
[
  {
    "toolType": "editor",
    "operation": "create_document",
    "params": {
      "documentType": "txt",
      "title": "文档1",
      "content": "内容1"
    }
  },
  {
    "toolType": "editor",
    "operation": "create_document",
    "params": {
      "documentType": "txt",
      "title": "文档2",
      "content": "内容2"
    }
  }
]
```

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "requestId": "REQ123456",
      "success": true,
      "data": {
        "sessionId": "SESSION123456"
      }
    },
    {
      "requestId": "REQ123457",
      "success": true,
      "data": {
        "sessionId": "SESSION123457"
      }
    }
  ]
}
```

### 4.3 获取可用工具列表

**接口地址**: `GET /integration/tool/available`

**功能描述**: 获取系统支持的工具列表

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": [
    "editor",
    "collaboration",
    "video"
  ]
}
```

### 4.4 检查工具状态

**接口地址**: `GET /integration/tool/status/{toolType}`

**功能描述**: 检查指定工具的可用状态

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| toolType | String | 是 | 工具类型 |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "available": true,
    "version": "1.0.0",
    "last_check_time": "2026-04-27T10:00:00Z"
  }
}
```

---

## 5. 数据接口

### 5.1 查询数据

**接口地址**: `POST /integration/data/query`

**功能描述**: 从数据适配器查询数据

**请求参数**:

```json
{
  "adapterType": "PET_BREED",
  "queryType": "list",
  "params": {
    "category": "dog",
    "page": 1,
    "pageSize": 20,
    "sortBy": "name",
    "sortOrder": "asc"
  }
}
```

**参数说明**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| adapterType | String | 是 | 适配器类型: PET_BREED, MEDICAL, INDUSTRY |
| queryType | String | 是 | 查询类型: list, byId |
| params | Object | 否 | 查询参数 |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "success": true,
    "data": {
      "list": [
        {
          "id": "1",
          "name": "金毛寻回犬",
          "category": "dog",
          "size": "large",
          "origin": "英国"
        },
        {
          "id": "2",
          "name": "拉布拉多",
          "category": "dog",
          "size": "large",
          "origin": "加拿大"
        }
      ],
      "total": 100,
      "page": 1,
      "pageSize": 20
    }
  }
}
```

### 5.2 同步数据

**接口地址**: `POST /integration/data/sync`

**功能描述**: 触发数据同步任务

**请求参数**:

```json
{
  "adapterType": "PET_BREED",
  "syncType": "full",
  "force": false,
  "lastSyncTime": "2026-04-26T00:00:00Z"
}
```

**参数说明**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| adapterType | String | 是 | 适配器类型 |
| syncType | String | 是 | 同步类型: full, incremental |
| force | Boolean | 否 | 是否强制同步 |
| lastSyncTime | String | 否 | 上次同步时间(增量同步时使用) |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "success": true,
    "data": {
      "syncId": "SYNC123456",
      "status": "processing",
      "startTime": "2026-04-27T10:00:00Z"
    }
  }
}
```

### 5.3 查询同步状态

**接口地址**: `GET /integration/data/sync/status`

**功能描述**: 查询数据同步任务状态

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "PET_BREED": {
      "status": "completed",
      "lastSyncTime": "2026-04-27T02:00:00Z",
      "nextSyncTime": "2026-04-28T02:00:00Z",
      "recordCount": 500
    },
    "MEDICAL": {
      "status": "processing",
      "progress": 60,
      "startTime": "2026-04-27T03:00:00Z"
    }
  }
}
```

### 5.4 获取可用适配器

**接口地址**: `GET /integration/data/adapters`

**功能描述**: 获取系统支持的数据适配器列表

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "type": "PET_BREED",
      "name": "宠物品种数据",
      "available": true,
      "version": "1.0.0"
    },
    {
      "type": "MEDICAL",
      "name": "医疗数据",
      "available": true,
      "version": "1.0.0"
    },
    {
      "type": "INDUSTRY",
      "name": "行业数据",
      "available": true,
      "version": "1.0.0"
    }
  ]
}
```

### 5.5 数据健康检查

**接口地址**: `GET /integration/data/health`

**功能描述**: 检查数据服务健康状态

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "status": "healthy",
    "adapters": {
      "PET_BREED": {
        "available": true,
        "responseTime": 50,
        "lastCheckTime": "2026-04-27T10:00:00Z"
      },
      "MEDICAL": {
        "available": true,
        "responseTime": 80,
        "lastCheckTime": "2026-04-27T10:00:00Z"
      }
    }
  }
}
```

---

## 错误码说明

### 通用错误码

| 错误码 | 说明 |
|--------|------|
| INVALID_PARAMETER | 参数错误 |
| UNAUTHORIZED | 未认证 |
| FORBIDDEN | 无权限 |
| NOT_FOUND | 资源不存在 |
| INTERNAL_ERROR | 服务器内部错误 |
| RATE_LIMIT_EXCEEDED | 请求过于频繁 |

### 支付错误码

| 错误码 | 说明 |
|--------|------|
| PAYMENT_METHOD_NOT_SUPPORTED | 不支持的支付方式 |
| PAYMENT_ORDER_NOT_FOUND | 支付订单不存在 |
| PAYMENT_SIGNATURE_ERROR | 支付签名错误 |
| PAYMENT_TIMEOUT | 支付超时 |
| PAYMENT_AMOUNT_ERROR | 支付金额错误 |

### 物流错误码

| 错误码 | 说明 |
|--------|------|
| LOGISTICS_PROVIDER_NOT_FOUND | 物流商不存在 |
| LOGISTICS_ORDER_CREATE_FAILED | 物流订单创建失败 |
| LOGISTICS_TRACKING_NOT_FOUND | 物流轨迹不存在 |
| LOGISTICS_ORDER_CANCEL_FAILED | 物流订单取消失败 |

### 地图错误码

| 错误码 | 说明 |
|--------|------|
| MAP_GEOCODING_FAILED | 地理编码失败 |
| MAP_ROUTE_PLANNING_FAILED | 路线规划失败 |
| MAP_PLACE_NOT_FOUND | 地点不存在 |
| MAP_SERVICE_UNAVAILABLE | 地图服务不可用 |

### 工具错误码

| 错误码 | 说明 |
|--------|------|
| TOOL_NOT_FOUND | 工具不存在 |
| TOOL_OPERATION_NOT_SUPPORTED | 不支持的操作 |
| TOOL_EXECUTION_FAILED | 工具执行失败 |
| TOOL_TIMEOUT | 工具执行超时 |

### 数据错误码

| 错误码 | 说明 |
|--------|------|
| DATA_ADAPTER_NOT_FOUND | 数据适配器不存在 |
| DATA_QUERY_FAILED | 数据查询失败 |
| DATA_SYNC_FAILED | 数据同步失败 |
| DATA_CACHE_ERROR | 数据缓存错误 |

---

## 附录

### 认证说明

所有接口（除公开接口外）需要在请求头中携带JWT Token：

```
Authorization: Bearer <token>
```

### 限流说明

- 支付接口: 10次/分钟
- 物流接口: 20次/分钟
- 地图接口: 100次/分钟
- 工具接口: 30次/分钟
- 数据接口: 50次/分钟

### 版本历史

| 版本 | 日期 | 说明 |
|------|------|------|
| v1.0 | 2026-04-27 | 初始版本 |
