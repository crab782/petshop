# 异常场景处理模块 API 文档

## 概述

本模块提供完整的异常处理机制，包括异常记录、异常处理规则、审计日志等功能。支持订单异常、服务异常、商品异常、系统异常等多种业务场景的异常处理。

### 核心功能

- **异常记录管理**: 记录、跟踪和处理系统中的各类异常
- **异常等级划分**: INFO、WARNING、ERROR、CRITICAL 四个等级
- **异常处理规则**: 可配置的处理规则，支持自动处理、人工处理、混合处理
- **补偿机制**: 支持多种补偿方式（退款、优惠券、积分、现金）
- **审计日志**: 完整的操作审计追踪
- **通知机制**: 用户通知和管理员通知

### 异常等级说明

| 等级 | 代码 | 说明 | 处理时效 |
|------|------|------|----------|
| INFO | 1 | 信息级，不影响业务 | 24 小时内 |
| WARNING | 2 | 警告级，可能影响体验 | 4 小时内 |
| ERROR | 3 | 错误级，影响业务功能 | 1 小时内 |
| CRITICAL | 4 | 严重级，严重影响系统 | 立即处理 |

### 异常状态说明

| 状态 | 代码 | 说明 |
|------|------|------|
| 待处理 | PENDING | 异常已记录，等待处理 |
| 处理中 | PROCESSING | 已分配处理人，正在处理 |
| 已解决 | RESOLVED | 问题已解决 |
| 已关闭 | CLOSED | 异常已关闭 |
| 已升级 | ESCALATED | 异常已升级处理 |

---

## API 接口列表

### 1. 异常记录管理

#### 1.1 查询异常列表

```
GET /api/exception/list
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| exceptionType | Integer | 否 | 异常类型 |
| status | String | 否 | 异常状态 |
| businessType | String | 否 | 业务类型 (order/service/product/system) |
| startTime | LocalDateTime | 否 | 开始时间 |
| endTime | LocalDateTime | 否 | 结束时间 |
| pageNum | Integer | 否 | 页码，默认 1 |
| pageSize | Integer | 否 | 每页条数，默认 20 |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [
      {
        "id": 1,
        "exceptionNo": "EX2026042612345678ABCD1234",
        "exceptionType": 1001,
        "exceptionLevel": 3,
        "exceptionStatus": "PENDING",
        "title": "订单创建失败",
        "description": "用户下单时系统异常",
        "businessId": "ORD123456",
        "businessType": "order",
        "userId": 1001,
        "occurTime": "2026-04-26T10:30:00"
      }
    ],
    "total": 1,
    "pageNum": 1,
    "pageSize": 20
  }
}
```

#### 1.2 获取异常详情

```
GET /api/exception/{id}
```

**路径参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | Long | 是 | 异常 ID |

#### 1.3 分配异常

```
POST /api/exception/{id}/assign
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| handlerId | Long | 是 | 处理人 ID |
| handlerName | String | 是 | 处理人姓名 |
| remark | String | 否 | 分配说明 |

#### 1.4 解决异常

```
POST /api/exception/{id}/resolve
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| solution | String | 是 | 解决方案 |
| handlerId | Long | 是 | 处理人 ID |
| handlerName | String | 是 | 处理人姓名 |

#### 1.5 关闭异常

```
POST /api/exception/{id}/close
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| remark | String | 是 | 关闭说明 |
| handlerId | Long | 是 | 处理人 ID |

#### 1.6 升级异常

```
POST /api/exception/{id}/escalate
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| reason | String | 是 | 升级原因 |

#### 1.7 查询待处理异常

```
GET /api/exception/pending
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| businessType | String | 否 | 业务类型 |
| limit | Integer | 否 | 数量限制，默认 20 |

#### 1.8 查询超时异常

```
GET /api/exception/overdue
```

#### 1.9 获取统计信息

```
GET /api/exception/statistics
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| exceptionType | Integer | 否 | 异常类型 |
| status | String | 否 | 状态 |
| startTime | LocalDateTime | 否 | 开始时间 |
| endTime | LocalDateTime | 否 | 结束时间 |

#### 1.10 获取处理进度

```
GET /api/exception/{id}/progress
```

#### 1.11 导出异常记录

```
POST /api/exception/export
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| ids | List<Long> | 是 | 异常 ID 列表 |
| format | String | 否 | 导出格式，默认 xlsx |

---

### 2. 异常规则管理

#### 2.1 创建规则

```
POST /api/exception/rule
```

**请求体**:

```json
{
  "ruleName": "订单支付失败处理规则",
  "ruleDescription": "自动处理订单支付失败异常",
  "ruleType": "AUTO",
  "applicableExceptionTypes": "[1002]",
  "businessType": "order",
  "triggerConditions": "{\"amount\": {\"gt\": 100}}",
  "priority": 1,
  "autoActions": "{\"type\": \"REFUND\", \"rate\": 1.0}",
  "notificationStrategy": "{\"user\": true, \"admin\": true}",
  "escalationStrategy": "{\"timeout\": 60, \"level\": 3}",
  "timeoutMinutes": 30,
  "expectedResolveMinutes": 120,
  "compensationRules": "{\"type\": \"COUPON\", \"amount\": 20}"
}
```

#### 2.2 更新规则

```
PUT /api/exception/rule
```

#### 2.3 删除规则

```
DELETE /api/exception/rule/{id}
```

#### 2.4 获取规则详情

```
GET /api/exception/rule/{id}
```

#### 2.5 查询规则列表

```
GET /api/exception/rule/list
```

#### 2.6 获取启用的规则

```
GET /api/exception/rule/active
```

#### 2.7 获取规则版本历史

```
GET /api/exception/rule/{id}/versions
```

#### 2.8 升级规则版本

```
POST /api/exception/rule/{id}/upgrade
```

#### 2.9 获取规则统计信息

```
GET /api/exception/rule/{id}/statistics
```

#### 2.10 获取规则执行排名

```
GET /api/exception/rule/ranking
```

---

### 3. 异常审计日志

#### 3.1 查询审计日志列表

```
GET /api/exception/audit-log/list
```

#### 3.2 获取审计日志详情

```
GET /api/exception/audit-log/{id}
```

#### 3.3 查询敏感操作日志

```
GET /api/exception/audit-log/sensitive
```

#### 3.4 查询高风险操作日志

```
GET /api/exception/audit-log/high-risk
```

#### 3.5 获取统计信息

```
GET /api/exception/audit-log/statistics
```

#### 3.6 导出审计日志

```
POST /api/exception/audit-log/export
```

---

### 4. 订单异常管理

#### 4.1 上报订单异常

```
POST /api/exception/order/report
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| exceptionType | Integer | 是 | 异常类型 (1001-下单失败，1002-支付失败，等) |
| orderId | String | 是 | 订单 ID |
| description | String | 是 | 问题描述 |
| remark | String | 否 | 备注 |

#### 4.2 处理订单异常

```
POST /api/exception/order/{id}/handle
```

#### 4.3 执行补偿

```
POST /api/exception/order/{id}/compensate
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| compensationType | String | 是 | 补偿类型 (REFUND/COUPON/POINTS/CASH) |
| compensationAmount | BigDecimal | 是 | 补偿金额 |

#### 4.4 查询订单异常统计

```
GET /api/exception/order/statistics
```

#### 4.5 获取我的订单异常

```
GET /api/exception/order/my-exceptions
```

---

### 5. 服务异常管理

#### 5.1 上报服务异常

```
POST /api/exception/service/report
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| exceptionType | Integer | 是 | 异常类型 (2001-服务质量，2002-人员请假，等) |
| serviceId | String | 是 | 服务 ID |
| appointmentId | String | 否 | 预约 ID |
| description | String | 是 | 问题描述 |

#### 5.2 申请服务替换

```
POST /api/exception/service/{id}/replace
```

#### 5.3 申请退款

```
POST /api/exception/service/{id}/refund
```

#### 5.4 提交安抚方案

```
POST /api/exception/service/{id}/comfort
```

---

### 6. 商品异常管理

#### 6.1 上报商品异常

```
POST /api/exception/product/report
```

**请求参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| exceptionType | Integer | 是 | 异常类型 (3001-质量，3002-过期，3003-临期，等) |
| productId | String | 是 | 商品 ID |
| orderId | String | 否 | 订单 ID |
| description | String | 是 | 问题描述 |
| images | String | 否 | 图片 URL 列表 (JSON 数组) |

#### 6.2 发起商品召回

```
POST /api/exception/product/recall
```

#### 6.3 举报异常商品

```
POST /api/exception/product/report-bad
```

---

### 7. 系统异常管理

#### 7.1 上报系统异常

```
POST /api/exception/system/report
```

#### 7.2 触发系统降级

```
POST /api/exception/system/degrade
```

#### 7.3 触发系统熔断

```
POST /api/exception/system/circuit-break
```

#### 7.4 数据恢复

```
POST /api/exception/system/recover
```

---

## 异常类型代码表

### 订单异常 (1001-1006)

| 代码 | 类型 | 说明 |
|------|------|------|
| 1001 | ORDER_CREATE | 订单创建异常 |
| 1002 | ORDER_PAY | 订单支付异常 |
| 1003 | ORDER_DELIVERY | 订单发货异常 |
| 1004 | ORDER_RECEIVE | 订单收货异常 |
| 1005 | ORDER_CANCEL | 订单取消异常 |
| 1006 | ORDER_REFUND | 订单退款异常 |

### 服务异常 (2001-2005)

| 代码 | 类型 | 说明 |
|------|------|------|
| 2001 | SERVICE_QUALITY | 服务质量异常 |
| 2002 | SERVICE_STAFF_LEAVE | 服务人员异常 |
| 2003 | SERVICE_SCHEDULE | 服务排期异常 |
| 2004 | SERVICE_NO_SHOW | 服务未履约 |
| 2005 | SERVICE_COMPLETION | 服务完成异常 |

### 商品异常 (3001-3006)

| 代码 | 类型 | 说明 |
|------|------|------|
| 3001 | PRODUCT_QUALITY | 商品质量异常 |
| 3002 | PRODUCT_EXPIRED | 商品过期异常 |
| 3003 | PRODUCT_NEAR_EXPIRY | 商品临期异常 |
| 3004 | PRODUCT_RECALL | 商品召回异常 |
| 3005 | PRODUCT_STOCK | 商品库存异常 |
| 3006 | PRODUCT_DAMAGE | 商品破损异常 |

### 系统异常 (4001-4007)

| 代码 | 类型 | 说明 |
|------|------|------|
| 4001 | SYSTEM_CRASH | 系统崩溃 |
| 4002 | SYSTEM_TIMEOUT | 系统超时 |
| 4003 | SYSTEM_DATABASE | 数据库异常 |
| 4004 | SYSTEM_CACHE | 缓存异常 |
| 4005 | SYSTEM_NETWORK | 网络异常 |
| 4006 | SYSTEM_API | 接口异常 |
| 4007 | SYSTEM_DATA_LOSS | 数据丢失 |

---

## 补偿类型说明

| 类型 | 代码 | 说明 |
|------|------|------|
| 无补偿 | NONE | 不需要补偿 |
| 优惠券 | COUPON | 发放优惠券 |
| 退款 | REFUND | 原路退款 |
| 积分 | POINTS | 补偿积分 |
| 现金 | CASH | 现金补偿 |
| 其他 | OTHER | 其他补偿方式 |

---

## 使用示例

### 示例 1: 上报订单支付失败

```bash
curl -X POST http://localhost:8080/api/exception/order/report \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "Authorization: Bearer <token>" \
  -d "exceptionType=1002" \
  -d "orderId=ORD123456" \
  -d "description=支付时系统超时，用户已扣款但订单未创建"
```

### 示例 2: 分配异常给处理人

```bash
curl -X POST http://localhost:8080/api/exception/123/assign \
  -H "Authorization: Bearer <token>" \
  -d "handlerId=1001" \
  -d "handlerName=张三" \
  -d "remark=请尽快处理"
```

### 示例 3: 解决异常

```bash
curl -X POST http://localhost:8080/api/exception/123/resolve \
  -H "Authorization: Bearer <token>" \
  -d "solution=已重新创建订单并补偿 20 元优惠券" \
  -d "handlerId=1001" \
  -d "handlerName=张三"
```

### 示例 4: 执行补偿

```bash
curl -X POST http://localhost:8080/api/exception/order/123/compensate \
  -H "Authorization: Bearer <token>" \
  -d "compensationType=COUPON" \
  -d "compensationAmount=20"
```

### 示例 5: 创建处理规则

```bash
curl -X POST http://localhost:8080/api/exception/rule \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "ruleName": "订单支付失败自动补偿规则",
    "ruleDescription": "支付失败自动发放 20 元优惠券",
    "ruleType": "AUTO",
    "applicableExceptionTypes": "[1002]",
    "businessType": "order",
    "priority": 1,
    "autoActions": "{\"type\": \"COUPON\", \"amount\": 20}",
    "timeoutMinutes": 30,
    "expectedResolveMinutes": 120
  }'
```

---

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 注意事项

1. 所有需要登录的接口都需要在请求头中携带 JWT Token
2. 时间格式使用 ISO 8601 格式：`yyyy-MM-dd'T'HH:mm:ss`
3. 金额单位为元，保留两位小数
4. 分页参数 pageNum 从 1 开始，pageSize 最大为 100
5. 敏感操作会记录审计日志
