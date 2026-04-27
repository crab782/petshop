# 金融与保险模块 API 接口文档

## 目录

1. [保险产品管理 API](#保险产品管理-api)
2. [保险保单管理 API](#保险保单管理-api)
3. [保险理赔管理 API](#保险理赔管理-api)
4. [分期方案管理 API](#分期方案管理-api)
5. [分期订单管理 API](#分期订单管理-api)
6. [商户贷款产品 API](#商户贷款产品-api)
7. [商户贷款申请 API](#商户贷款申请-api)
8. [商户贷款管理 API](#商户贷款管理-api)
9. [信用评估 API](#信用评估-api)

---

## 保险产品管理 API

### 1. 查询保险产品列表

**接口地址**: `GET /api/finance/insurance/products`

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| name | String | 否 | 产品名称（模糊查询） |
| type | String | 否 | 保险类型：pet_medical, live_quality |
| status | String | 否 | 产品状态：active, inactive |
| insuranceCompany | String | 否 | 保险公司名称 |
| page | int | 否 | 页码（从0开始），默认0 |
| size | int | 否 | 每页大小，默认10 |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "content": [
      {
        "id": 1,
        "name": "宠物医疗险-基础版",
        "type": "pet_medical",
        "insuranceCompany": "平安保险",
        "coverageAmount": 50000.00,
        "premiumRate": 0.0500,
        "minPremium": 100.00,
        "coveragePeriod": 365,
        "waitingPeriod": 30,
        "description": "宠物医疗保障计划",
        "status": "active",
        "createdAt": "2026-04-26T10:00:00",
        "updatedAt": "2026-04-26T10:00:00"
      }
    ],
    "totalElements": 1,
    "totalPages": 1,
    "size": 10,
    "number": 0
  }
}
```

### 2. 查询保险产品详情

**接口地址**: `GET /api/finance/insurance/products/{id}`

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Integer | 是 | 产品ID |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "name": "宠物医疗险-基础版",
    "type": "pet_medical",
    "insuranceCompany": "平安保险",
    "coverageAmount": 50000.00,
    "premiumRate": 0.0500,
    "minPremium": 100.00,
    "coveragePeriod": 365,
    "waitingPeriod": 30,
    "description": "宠物医疗保障计划",
    "terms": "保险条款内容...",
    "status": "active",
    "createdAt": "2026-04-26T10:00:00",
    "updatedAt": "2026-04-26T10:00:00"
  }
}
```

### 3. 创建保险产品

**接口地址**: `POST /api/finance/insurance/products`

**请求体**:

```json
{
  "name": "宠物医疗险-高级版",
  "type": "pet_medical",
  "insuranceCompany": "平安保险",
  "coverageAmount": 100000.00,
  "premiumRate": 0.0600,
  "minPremium": 200.00,
  "coveragePeriod": 365,
  "waitingPeriod": 30,
  "description": "高级宠物医疗保障计划",
  "terms": "保险条款内容..."
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 2,
    "name": "宠物医疗险-高级版",
    "status": "active",
    "createdAt": "2026-04-26T10:00:00"
  }
}
```

### 4. 更新保险产品

**接口地址**: `PUT /api/finance/insurance/products/{id}`

### 5. 删除保险产品

**接口地址**: `DELETE /api/finance/insurance/products/{id}`

### 6. 启用/禁用保险产品

**接口地址**: 
- 启用: `PUT /api/finance/insurance/products/{id}/enable`
- 禁用: `PUT /api/finance/insurance/products/{id}/disable`

---

## 保险保单管理 API

### 1. 购买保险

**接口地址**: `POST /api/finance/insurance/policy`

**请求体**:

```json
{
  "userId": 1,
  "petId": 1,
  "productId": 1,
  "merchantId": 1,
  "orderId": 1,
  "coverageAmount": 50000.00,
  "premium": 2500.00
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "购买成功",
  "data": {
    "id": 1,
    "policyNumber": "INS20260426000001",
    "userId": 1,
    "petId": 1,
    "productId": 1,
    "productName": "宠物医疗险-基础版",
    "productType": "pet_medical",
    "merchantId": 1,
    "coverageAmount": 50000.00,
    "premium": 2500.00,
    "startDate": "2026-05-26",
    "endDate": "2027-04-26",
    "status": "pending",
    "statusText": "待生效",
    "insuranceCompany": "平安保险",
    "coveragePeriod": 365,
    "waitingPeriod": 30,
    "createdAt": "2026-04-26T10:00:00"
  }
}
```

### 2. 查询保单详情

**接口地址**: `GET /api/finance/insurance/policy/{id}`

### 3. 查询用户保单列表

**接口地址**: `GET /api/finance/insurance/policy/user/{userId}`

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| status | String | 否 | 保单状态 |
| page | int | 否 | 页码 |
| size | int | 否 | 每页大小 |

### 4. 取消保单

**接口地址**: `PUT /api/finance/insurance/policy/{id}/cancel`

**请求体**:

```json
{
  "reason": "不想买了"
}
```

---

## 保险理赔管理 API

### 1. 提交理赔申请

**接口地址**: `POST /api/finance/insurance/claim`

**请求体**:

```json
{
  "policyId": 1,
  "userId": 1,
  "claimAmount": 5000.00,
  "reason": "宠物生病治疗",
  "description": "宠物感冒发烧，需要治疗",
  "evidenceImages": "image1.jpg,image2.jpg",
  "medicalRecords": "record1.pdf"
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "提交成功",
  "data": {
    "id": 1,
    "claimNumber": "CLM20260426000001",
    "policyId": 1,
    "policyNumber": "INS20260426000001",
    "userId": 1,
    "claimAmount": 5000.00,
    "reason": "宠物生病治疗",
    "status": "submitted",
    "statusText": "已提交",
    "submittedAt": "2026-04-26T10:00:00"
  }
}
```

### 2. 查询理赔详情

**接口地址**: `GET /api/finance/insurance/claim/{id}`

### 3. 查询用户理赔列表

**接口地址**: `GET /api/finance/insurance/claim/user/{userId}`

### 4. 审核理赔

**接口地址**: `PUT /api/finance/insurance/claim/{id}/audit`

**请求体**:

```json
{
  "status": "approved",
  "reviewerId": 1,
  "reviewComment": "审核通过",
  "approvedAmount": 4500.00
}
```

### 5. 批准理赔

**接口地址**: `PUT /api/finance/insurance/claim/{id}/approve`

### 6. 拒绝理赔

**接口地址**: `PUT /api/finance/insurance/claim/{id}/reject`

### 7. 标记为已赔付

**接口地址**: `PUT /api/finance/insurance/claim/{id}/paid`

---

## 分期方案管理 API

### 1. 查询分期方案列表

**接口地址**: `GET /api/finance/installment/plans`

### 2. 查询分期方案详情

**接口地址**: `GET /api/finance/installment/plans/{id}`

### 3. 计算分期

**接口地址**: `POST /api/finance/installment/plans/{id}/calculate`

**请求体**:

```json
{
  "totalAmount": 12000.00,
  "periods": 12
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "totalAmount": 12000.00,
    "downPayment": 2000.00,
    "loanAmount": 10000.00,
    "periods": 12,
    "interestRate": 0.12,
    "totalInterest": 1200.00,
    "totalRepayment": 11200.00,
    "monthlyPayment": 933.33
  }
}
```

---

## 分期订单管理 API

### 1. 创建分期订单

**接口地址**: `POST /api/finance/installment/orders`

**请求体**:

```json
{
  "userId": 1,
  "productOrderId": 1,
  "planId": 1,
  "totalAmount": 12000.00,
  "downPayment": 2000.00,
  "periods": 12
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 1,
    "orderNo": "INS20260426000001",
    "userId": 1,
    "totalAmount": 12000.00,
    "loanAmount": 10000.00,
    "periods": 12,
    "monthlyPayment": 933.33,
    "status": "pending"
  }
}
```

### 2. 查询分期订单详情

**接口地址**: `GET /api/finance/installment/orders/{id}`

### 3. 查询用户分期订单列表

**接口地址**: `GET /api/finance/installment/orders/user/{userId}`

### 4. 获取还款计划

**接口地址**: `GET /api/finance/installment/orders/{id}/repayments`

### 5. 还款

**接口地址**: `POST /api/finance/installment/orders/{id}/repay`

**请求体**:

```json
{
  "repaymentNo": 1,
  "amount": 933.33
}
```

### 6. 取消分期订单

**接口地址**: `PUT /api/finance/installment/orders/{id}/cancel`

---

## 商户贷款产品 API

### 1. 查询贷款产品列表

**接口地址**: `GET /api/finance/loan/products`

### 2. 查询贷款产品详情

**接口地址**: `GET /api/finance/loan/products/{id}`

### 3. 查询符合条件的贷款产品

**接口地址**: `GET /api/finance/loan/products/eligible`

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| amount | BigDecimal | 是 | 申请金额 |
| period | Integer | 是 | 申请期限（月） |

---

## 商户贷款申请 API

### 1. 提交贷款申请

**接口地址**: `POST /api/finance/loan/applications`

**请求体**:

```json
{
  "merchantId": 1,
  "productId": 1,
  "appliedAmount": 50000.00,
  "appliedPeriod": 12,
  "purpose": "店铺装修",
  "businessLicense": "license.pdf",
  "bankStatement": "statement.pdf"
}
```

### 2. 查询贷款申请详情

**接口地址**: `GET /api/finance/loan/applications/{id}`

### 3. 查询商户贷款申请列表

**接口地址**: `GET /api/finance/loan/applications/merchant/{merchantId}`

### 4. 审核贷款申请

**接口地址**: `PUT /api/finance/loan/applications/{id}/audit`

**请求体**:

```json
{
  "status": "approved",
  "approvedAmount": 50000.00,
  "approvedPeriod": 12,
  "interestRate": 0.008,
  "reviewComment": "审核通过"
}
```

---

## 商户贷款管理 API

### 1. 发放贷款

**接口地址**: `POST /api/finance/loan/disburse/{applicationId}`

**响应示例**:

```json
{
  "code": 200,
  "message": "发放成功",
  "data": {
    "id": 1,
    "loanNo": "ML20260426000001",
    "applicationId": 1,
    "merchantId": 1,
    "loanAmount": 50000.00,
    "period": 12,
    "interestRate": 0.008,
    "monthlyPayment": 4566.67,
    "totalRepayment": 54800.00,
    "status": "active",
    "disbursedAt": "2026-04-26T10:00:00"
  }
}
```

### 2. 查询贷款详情

**接口地址**: `GET /api/finance/loan/{id}`

### 3. 查询商户贷款列表

**接口地址**: `GET /api/finance/loan/merchant/{merchantId}`

### 4. 获取还款计划

**接口地址**: `GET /api/finance/loan/{id}/repayments`

### 5. 还款

**接口地址**: `POST /api/finance/loan/{id}/repay`

**请求体**:

```json
{
  "amount": 4566.67,
  "repaymentNo": 1
}
```

### 6. 提前还款

**接口地址**: `POST /api/finance/loan/{id}/prepay`

**请求体**:

```json
{
  "amount": 54800.00
}
```

### 7. 获取商户贷款统计

**接口地址**: `GET /api/finance/loan/merchant/{merchantId}/stats`

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "totalLoans": 5,
    "activeLoans": 2,
    "completedLoans": 2,
    "overdueLoans": 1,
    "totalLoanAmount": 250000.00,
    "remainingAmount": 100000.00
  }
}
```

---

## 信用评估 API

### 1. 执行用户信用评估

**接口地址**: `POST /api/finance/credit/assess/user/{userId}`

**响应示例**:

```json
{
  "code": 200,
  "message": "评估成功",
  "data": {
    "id": 1,
    "userId": 1,
    "creditScore": 750,
    "creditLevel": "A",
    "riskLevel": "low",
    "assessedAt": "2026-04-26T10:00:00",
    "validUntil": "2026-10-26"
  }
}
```

### 2. 执行商户信用评估

**接口地址**: `POST /api/finance/credit/assess/merchant/{merchantId}`

### 3. 查询最新信用评估

**接口地址**: 
- 用户: `GET /api/finance/credit/latest/user/{userId}`
- 商户: `GET /api/finance/credit/latest/merchant/{merchantId}`

### 4. 查询信用评估历史

**接口地址**: 
- 用户: `GET /api/finance/credit/history/user/{userId}`
- 商户: `GET /api/finance/credit/history/merchant/{merchantId}`

### 5. 获取信用统计数据

**接口地址**: `GET /api/finance/credit/statistics`

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "levelCounts": {
      "AAA": 10,
      "AA": 25,
      "A": 50,
      "BBB": 80,
      "BB": 60,
      "B": 40,
      "CCC": 20,
      "CC": 10,
      "C": 3,
      "D": 2
    },
    "riskCounts": {
      "low": 85,
      "medium": 95,
      "high": 25,
      "very_high": 5
    },
    "averageScore": 680.50,
    "totalAssessments": 300
  }
}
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
| 409 | 资源冲突 |
| 500 | 服务器内部错误 |

### 业务错误码

| 错误码 | 说明 |
|--------|------|
| INS001 | 保险产品不存在 |
| INS002 | 保单不存在 |
| INS003 | 保单状态不允许此操作 |
| INS004 | 理赔金额超过保额 |
| INS005 | 理赔申请不存在 |
| INS006 | 理赔状态不允许此操作 |
| INS007 | 分期方案不存在 |
| INS008 | 分期订单不存在 |
| INS009 | 分期金额超出范围 |
| INS010 | 分期期数不支持 |
| INS011 | 贷款产品不存在 |
| INS012 | 贷款申请不存在 |
| INS013 | 贷款申请未通过审核 |
| INS014 | 贷款不存在 |
| INS015 | 贷款状态不允许此操作 |
| INS016 | 还款金额不足 |
| INS017 | 还款计划不存在 |
| INS018 | 已还款，不能重复还款 |

---

## 通用说明

### 认证方式

所有 API 请求需要在请求头中携带 JWT Token：

```
Authorization: Bearer <token>
```

### 分页参数

所有列表查询接口支持以下分页参数：

| 参数名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| page | int | 0 | 页码（从0开始） |
| size | int | 10 | 每页大小 |

### 响应格式

所有接口统一返回以下格式：

```json
{
  "code": 200,
  "message": "success",
  "data": { ... }
}
```

### 日期时间格式

- 日期格式: `yyyy-MM-dd` (例: `2026-04-26`)
- 时间格式: `yyyy-MM-ddTHH:mm:ss` (例: `2026-04-26T10:00:00`)

### 金额格式

所有金额字段使用 `BigDecimal` 类型，保留2位小数。
