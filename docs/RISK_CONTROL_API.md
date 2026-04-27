# 内容与交易风控模块 - API 接口文档

## 概述

本文档描述了内容与交易风控模块的所有 RESTful API 接口。

**基础路径**: `/api/risk`

**认证方式**: JWT Token（需要 ADMIN 角色）

**响应格式**:
```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

---

## 一、敏感词管理 API

### 1.1 获取敏感词列表

**接口**: `GET /api/risk/sensitive-words`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | Integer | 否 | 页码，默认 0 |
| size | Integer | 否 | 每页条数，默认 10 |
| word | String | 否 | 敏感词关键字 |
| category | String | 否 | 分类（politics/pornography/violence/fraud/advertisement/abuse/other） |
| level | String | 否 | 级别（low/medium/high/critical） |
| status | String | 否 | 状态（enabled/disabled） |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [
      {
        "id": 1,
        "word": "出售",
        "category": "other",
        "level": "medium",
        "status": "enabled",
        "createdAt": "2026-04-26T10:00:00"
      }
    ],
    "total": 50
  }
}
```

### 1.2 添加敏感词

**接口**: `POST /api/risk/sensitive-words`

**请求体**:
```json
{
  "word": "敏感词",
  "category": "other",
  "level": "medium",
  "status": "enabled"
}
```

### 1.3 更新敏感词

**接口**: `PUT /api/risk/sensitive-words/{id}`

**请求体**:
```json
{
  "word": "新敏感词",
  "category": "other",
  "level": "high",
  "status": "enabled"
}
```

### 1.4 删除敏感词

**接口**: `DELETE /api/risk/sensitive-words/{id}`

### 1.5 检测文本敏感词

**接口**: `POST /api/risk/sensitive-words/detect`

**请求体**:
```json
{
  "text": "这是要检测的文本"
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "hasSensitive": true,
    "sensitiveWords": ["出售", "买卖"],
    "count": 2
  }
}
```

### 1.6 过滤敏感词

**接口**: `POST /api/risk/sensitive-words/filter`

**请求体**:
```json
{
  "text": "这是包含敏感词的文本",
  "replacement": "***"
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "original": "这是包含敏感词的文本",
    "filtered": "这是包含***的文本",
    "replaced": ["敏感词"]
  }
}
```

---

## 二、图片审核 API

### 2.1 获取图片审核列表

**接口**: `GET /api/risk/image-audits`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | Integer | 否 | 页码 |
| size | Integer | 否 | 每页条数 |
| imageType | String | 否 | 图片类型 |
| auditResult | String | 否 | 审核结果（pass/fail/reviewing） |
| status | String | 否 | 状态 |

### 2.2 人工复审

**接口**: `POST /api/risk/image-audits/{id}/manual-review`

**请求体**:
```json
{
  "auditResult": "pass",
  "reviewOpinion": "审核通过"
}
```

### 2.3 加入黑名单

**接口**: `POST /api/risk/image-audits/{id}/blacklist`

**请求体**:
```json
{
  "blacklistType": "abuse",
  "reason": "发现虐待动物行为",
  "expireTime": "2027-04-27T00:00:00"
}
```

---

## 三、刷单监控 API

### 3.1 获取刷单记录列表

**接口**: `GET /api/risk/brush-orders`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | Integer | 否 | 页码 |
| size | Integer | 否 | 每页条数 |
| orderId | String | 否 | 订单 ID |
| userId | Integer | 否 | 用户 ID |
| ipAddress | String | 否 | IP 地址 |
| deviceId | String | 否 | 设备 ID |
| status | String | 否 | 状态 |

### 3.2 确认刷单

**接口**: `POST /api/risk/brush-orders/{id}/confirm`

**请求体**:
```json
{
  "handlerId": 1,
  "handleOpinion": "确认为刷单行为"
}
```

### 3.3 标记误报

**接口**: `POST /api/risk/brush-orders/{id}/false-positive`

**请求体**:
```json
{
  "handlerId": 1,
  "handleOpinion": "误报，正常订单"
}
```

### 3.4 获取用户风险评分

**接口**: `GET /api/risk/brush-orders/user/{userId}/risk-score`

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "userId": 123,
    "riskScore": 85.5,
    "riskLevel": "high",
    "detectionCount": 5
  }
}
```

---

## 四、价格监控 API

### 4.1 获取价格监控列表

**接口**: `GET /api/risk/price-monitors`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | Integer | 否 | 页码 |
| size | Integer | 否 | 每页条数 |
| productId | Integer | 否 | 商品 ID |
| merchantId | Integer | 否 | 商家 ID |
| abnormalType | String | 否 | 异常类型 |
| abnormalLevel | String | 否 | 异常级别 |

### 4.2 检测商品价格

**接口**: `POST /api/risk/price-monitor/detect`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| productId | Integer | 是 | 商品 ID |
| merchantId | Integer | 是 | 商家 ID |
| productName | String | 是 | 商品名称 |
| price | BigDecimal | 是 | 商品价格 |
| productType | String | 是 | 商品类型 |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "detected": true,
    "abnormalType": "flash_sale",
    "abnormalLevel": "critical",
    "shouldBlock": true,
    "autoBlocked": true,
    "blockReason": "检测到 1 元活体秒杀，属于严重异常价格行为"
  }
}
```

### 4.3 处理价格监控

**接口**: `PUT /api/risk/price-monitors/{id}/handle`

**请求体**:
```json
{
  "handleOpinion": "确认为恶意竞争，已下架商品",
  "handleResult": "removed"
}
```

### 4.4 获取 1 元秒杀记录

**接口**: `GET /api/risk/price-monitor/flash-sales`

---

## 五、风控规则 API

### 5.1 获取规则列表

**接口**: `GET /api/risk/rules`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | Integer | 否 | 页码 |
| size | Integer | 否 | 每页条数 |
| ruleType | String | 否 | 规则类型 |
| enabled | Boolean | 否 | 是否启用 |

### 5.2 创建规则

**接口**: `POST /api/risk/rules`

**请求体**:
```json
{
  "ruleCode": "PM_004",
  "ruleName": "异常低价检测",
  "ruleType": "price_monitor",
  "ruleDescription": "检测价格低于基准价 50% 的商品",
  "ruleExpression": {
    "operator": "less_than",
    "field": "price",
    "baseline_field": "baseline_price",
    "ratio": 0.5
  },
  "priority": 80,
  "thresholdValue": 50.00,
  "actionType": "block",
  "enabled": true
}
```

### 5.3 更新规则

**接口**: `PUT /api/risk/rules/{id}`

### 5.4 启用规则

**接口**: `POST /api/risk/rules/{id}/enable`

### 5.5 禁用规则

**接口**: `POST /api/risk/rules/{id}/disable`

### 5.6 执行规则引擎

**接口**: `POST /api/risk/engine/execute`

**请求体**:
```json
{
  "entityType": "product",
  "entityId": 123,
  "userId": 456,
  "merchantId": 789,
  "context": {
    "price": 1.00,
    "productType": "活体宠物"
  }
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "triggered": true,
    "hitRules": [
      {
        "ruleCode": "PM_002",
        "ruleName": "1 元秒杀拦截",
        "action": "block"
      }
    ],
    "shouldBlock": true
  }
}
```

---

## 六、审计日志 API

### 6.1 获取日志列表

**接口**: `GET /api/risk/audit-logs`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | Integer | 否 | 页码 |
| size | Integer | 否 | 每页条数 |
| contentType | String | 否 | 内容类型 |
| action | String | 否 | 操作类型 |
| operatorId | Integer | 否 | 操作人 ID |
| startTime | String | 否 | 开始时间 |
| endTime | String | 否 | 结束时间 |

### 6.2 导出日志

**接口**: `GET /api/risk/audit-logs/export`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startTime | String | 是 | 开始时间 |
| endTime | String | 是 | 结束时间 |
| contentType | String | 否 | 内容类型 |

**响应**: Excel 文件（application/vnd.openxmlformats-officedocument.spreadsheetml.sheet）

### 6.3 获取仪表板统计

**接口**: `GET /api/risk/audit-logs/dashboard`

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "todayLogs": 150,
    "totalLogs": 5000,
    "actionStats": [
      {"action": "approve", "count": 100},
      {"action": "reject", "count": 50}
    ],
    "contentTypeStats": [
      {"contentType": "review", "count": 80},
      {"contentType": "product", "count": 70}
    ]
  }
}
```

---

## 七、风控仪表板 API

### 7.1 获取风控仪表板数据

**接口**: `GET /api/risk/dashboard`

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "todayWarnings": 25,
    "pendingHandle": 15,
    "handledToday": 30,
    "riskTrend": [
      {"date": "2026-04-26", "count": 25},
      {"date": "2026-04-27", "count": 30}
    ],
    "riskTypeDistribution": [
      {"type": "sensitive_word", "count": 10},
      {"type": "brush_order", "count": 8},
      {"type": "price_abnormal", "count": 7}
    ]
  }
}
```

### 7.2 获取预警信息列表

**接口**: `GET /api/risk/warnings`

---

## 八、错误码说明

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 九、使用示例

### 9.1 敏感词检测流程

```javascript
// 1. 检测文本
const detectResult = await fetch('/api/risk/sensitive-words/detect', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: '这是要检测的文本' })
})

// 2. 如果有敏感词，进行过滤
if (detectResult.data.hasSensitive) {
  const filterResult = await fetch('/api/risk/sensitive-words/filter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      text: '这是要检测的文本',
      replacement: '***'
    })
  })
  // 使用过滤后的文本
  console.log(filterResult.data.filtered)
}
```

### 9.2 价格监控流程

```javascript
// 发布商品时检测价格
const priceCheck = await fetch('/api/risk/price-monitor/detect', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    productId: 123,
    merchantId: 456,
    productName: '猫咪',
    price: 1.00,
    productType: '活体宠物 - 猫'
  })
})

// 如果应该拦截，阻止发布
if (priceCheck.data.shouldBlock) {
  alert(priceCheck.data.blockReason)
  return false
}
```

---

## 十、更新日志

- v1.0 (2026-04-27): 初始版本，包含所有风控 API 接口
