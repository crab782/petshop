# BI 系统 API 文档

## 目录

1. [API 概述](#api 概述)
2. [认证授权](#认证授权)
3. [数据采集 API](#数据采集 api)
4. [数据分析 API](#数据分析 api)
5. [报表管理 API](#报表管理 api)
6. [预警管理 API](#预警管理 api)
7. [仪表板 API](#仪表板 api)
8. [智能建议 API](#智能建议 api)
9. [错误码说明](#错误码说明)

---

## API 概述

### 基本信息

- **基础路径**: `/api/admin/bi`
- **数据格式**: JSON
- **字符编码**: UTF-8
- **认证方式**: JWT Token

### 响应格式

所有 API 响应统一使用以下格式：

```json
{
  "code": 200,
  "message": "success",
  "data": {},
  "timestamp": 1704067200000
}
```

**字段说明**：

| 字段 | 类型 | 说明 |
|------|------|------|
| code | Integer | 响应码，200 表示成功 |
| message | String | 响应消息 |
| data | Object | 响应数据 |
| timestamp | Long | 响应时间戳 |

### 分页格式

列表接口返回的分页数据格式：

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "records": [],
    "total": 100,
    "size": 10,
    "current": 1,
    "pages": 10
  }
}
```

**字段说明**：

| 字段 | 类型 | 说明 |
|------|------|------|
| records | Array | 数据列表 |
| total | Integer | 总记录数 |
| size | Integer | 每页大小 |
| current | Integer | 当前页码 |
| pages | Integer | 总页数 |

---

## 认证授权

### 获取 Token

**接口**: `POST /api/auth/login`

**请求示例**：
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 7200
  }
}
```

### 使用 Token

在请求头中添加 Authorization：

```
Authorization: Bearer {token}
```

---

## 数据采集 API

### 1. 手动触发数据采集

**接口**: `POST /api/admin/bi/collection/manual`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| collectionType | String | 是 | 采集类型：user/merchant/product/order/service |

**请求示例**：
```bash
POST /api/admin/bi/collection/manual?collectionType=user
Authorization: Bearer {token}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "数据采集任务已触发",
  "data": null
}
```

### 2. 查询采集任务列表

**接口**: `GET /api/admin/bi/collection/tasks`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| current | Integer | 否 | 1 | 当前页码 |
| size | Integer | 否 | 10 | 每页大小 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "records": [
      {
        "id": 1,
        "taskName": "用户数据采集",
        "taskType": "user",
        "status": "running",
        "cronExpression": "0 0 * * * ?",
        "createdAt": "2024-01-01T00:00:00"
      }
    ],
    "total": 1,
    "size": 10,
    "current": 1,
    "pages": 1
  }
}
```

### 3. 创建采集任务

**接口**: `POST /api/admin/bi/collection/tasks`

**权限**: ADMIN

**请求体**：
```json
{
  "taskName": "新采集任务",
  "taskType": "user",
  "cronExpression": "0 0 2 * * ?",
  "isEnabled": true
}
```

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 2,
    "taskName": "新采集任务",
    "taskType": "user",
    "status": "pending"
  }
}
```

### 4. 更新采集任务

**接口**: `PUT /api/admin/bi/collection/tasks/{taskId}`

**权限**: ADMIN

**路径参数**：
- taskId: 任务 ID

**请求体**：
```json
{
  "taskName": "更新后的任务",
  "cronExpression": "0 0 3 * * ?",
  "isEnabled": false
}
```

### 5. 删除采集任务

**接口**: `DELETE /api/admin/bi/collection/tasks/{taskId}`

**权限**: ADMIN

### 6. 启动采集任务

**接口**: `POST /api/admin/bi/collection/tasks/{taskId}/start`

**权限**: ADMIN

### 7. 停止采集任务

**接口**: `POST /api/admin/bi/collection/tasks/{taskId}/stop`

**权限**: ADMIN

### 8. 查询采集日志

**接口**: `GET /api/admin/bi/collection/logs`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| current | Integer | 否 | 当前页码 |
| size | Integer | 否 | 每页大小 |
| taskType | String | 否 | 任务类型 |
| status | String | 否 | 执行状态 |
| startTime | String | 否 | 开始时间 |
| endTime | String | 否 | 结束时间 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "records": [
      {
        "id": 1,
        "taskId": 1,
        "taskName": "用户数据采集",
        "status": "success",
        "recordsCount": 1000,
        "startTime": "2024-01-01T00:00:00",
        "endTime": "2024-01-01T00:05:00",
        "duration": 300
      }
    ],
    "total": 100,
    "size": 10,
    "current": 1,
    "pages": 10
  }
}
```

---

## 数据分析 API

### 1. 用户增长分析

**接口**: `GET /api/admin/bi/analysis/users/growth`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startDate | String | 是 | 开始日期 (yyyy-MM-dd) |
| endDate | String | 是 | 结束日期 (yyyy-MM-dd) |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "totalUsers": 10000,
    "newUsers": 500,
    "growthRate": 0.05,
    "trend": [
      {"date": "2024-01-01", "value": 100},
      {"date": "2024-01-02", "value": 120}
    ]
  }
}
```

### 2. 用户行为分析

**接口**: `GET /api/admin/bi/analysis/users/behavior/{userId}`

**权限**: ADMIN

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "userId": 1,
    "visitCount": 50,
    "orderCount": 10,
    "favoriteCount": 20,
    "behaviorData": []
  }
}
```

### 3. 商家销售排名

**接口**: `GET /api/admin/bi/analysis/shops/sales-ranking`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| startDate | String | 是 | - | 开始日期 |
| endDate | String | 是 | - | 结束日期 |
| limit | Integer | 否 | 10 | 返回数量 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "rankings": [
      {
        "rank": 1,
        "merchantId": 1,
        "merchantName": "测试商家",
        "sales": 100000,
        "orderCount": 500
      }
    ]
  }
}
```

### 4. 商家服务质量分析

**接口**: `GET /api/admin/bi/analysis/shops/service-quality/{merchantId}`

**权限**: ADMIN

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "merchantId": 1,
    "averageScore": 4.5,
    "reviewCount": 200,
    "satisfactionRate": 0.95,
    "complaintCount": 5
  }
}
```

### 5. 商家对比分析

**接口**: `GET /api/admin/bi/analysis/shops/compare`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| merchantIds | Array | 是 | 商家 ID 列表 |
| metric | String | 是 | 对比指标：sales/orders/score |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "comparison": [
      {
        "merchantId": 1,
        "merchantName": "商家 A",
        "sales": 100000,
        "orders": 500,
        "score": 4.5
      }
    ]
  }
}
```

### 6. 产品销售趋势分析

**接口**: `GET /api/admin/bi/analysis/products/sales-trend/{productId}`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| startDate | String | 是 | - | 开始日期 |
| endDate | String | 是 | - | 结束日期 |
| period | String | 否 | day | 时间维度：day/week/month |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "productId": 1,
    "trend": [
      {"date": "2024-01-01", "sales": 100, "amount": 10000}
    ]
  }
}
```

### 7. 产品库存周转分析

**接口**: `GET /api/admin/bi/analysis/products/inventory-turnover`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startDate | String | 是 | 开始日期 |
| endDate | String | 是 | 结束日期 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "turnoverRate": 5.5,
    "turnoverDays": 66,
    "inventoryData": []
  }
}
```

### 8. 产品 ABC 分类分析

**接口**: `GET /api/admin/bi/analysis/products/abc-classification`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| category | String | 否 | all | 分类 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "classification": [
      {
        "abcClass": "A",
        "productCount": 10,
        "salesContribution": 0.7
      }
    ]
  }
}
```

### 9. 热门产品分析

**接口**: `GET /api/admin/bi/analysis/products/hot-selling`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| limit | Integer | 否 | 10 | 返回数量 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "products": [
      {
        "productId": 1,
        "productName": "热销商品",
        "sales": 1000,
        "amount": 100000
      }
    ]
  }
}
```

### 10. 营销活动参与度分析

**接口**: `GET /api/admin/bi/analysis/marketing/campaigns/{campaignId}/participation`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startDate | String | 是 | 开始日期 |
| endDate | String | 是 | 结束日期 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "campaignId": 1,
    "participantCount": 500,
    "conversionRate": 0.15,
    "roi": 2.5
  }
}
```

### 11. 多维度分析 - 时间维度

**接口**: `GET /api/admin/bi/analysis/multi-dimension/time`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| period | String | 是 | 时间周期：day/week/month |
| metrics | Array | 是 | 指标列表：sales/orders/users |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "period": "day",
    "analysis": []
  }
}
```

### 12. 多维度分析 - 分类维度

**接口**: `GET /api/admin/bi/analysis/multi-dimension/category`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| categoryType | String | 否 | product | 分类类型 |
| metrics | Array | 是 | - | 指标列表 |

### 13. 自定义多维度分析

**接口**: `GET /api/admin/bi/analysis/multi-dimension/custom`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| dimensions | Array | 是 | 维度列表 |
| metrics | Array | 是 | 指标列表 |
| filters | Object | 否 | 过滤条件 |

---

## 报表管理 API

### 1. 查询报表列表

**接口**: `GET /api/admin/bi/reports`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| current | Integer | 否 | 当前页码 |
| size | Integer | 否 | 每页大小 |
| reportType | String | 否 | 报表类型 |
| businessDomain | String | 否 | 业务域 |
| status | Integer | 否 | 状态：0-下架 1-发布 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "records": [
      {
        "id": 1,
        "reportCode": "RPT001",
        "reportName": "销售日报",
        "reportType": "dashboard",
        "businessDomain": "sales",
        "status": 1,
        "createdAt": "2024-01-01T00:00:00"
      }
    ],
    "total": 10,
    "size": 10,
    "current": 1,
    "pages": 1
  }
}
```

### 2. 获取报表详情

**接口**: `GET /api/admin/bi/reports/{reportId}`

**权限**: ADMIN

### 3. 创建报表

**接口**: `POST /api/admin/bi/reports`

**权限**: ADMIN

**请求体**：
```json
{
  "reportName": "新报表",
  "reportType": "dashboard",
  "businessDomain": "sales",
  "reportConfig": {},
  "dataSourceConfig": {}
}
```

### 4. 更新报表

**接口**: `PUT /api/admin/bi/reports/{reportId}`

**权限**: ADMIN

### 5. 删除报表

**接口**: `DELETE /api/admin/bi/reports/{reportId}`

**权限**: ADMIN

### 6. 发布报表

**接口**: `POST /api/admin/bi/reports/{reportId}/publish`

**权限**: ADMIN

### 7. 下架报表

**接口**: `POST /api/admin/bi/reports/{reportId}/unpublish`

**权限**: ADMIN

### 8. 导出报表

**接口**: `GET /api/admin/bi/reports/{reportId}/export`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| format | String | 否 | pdf | 导出格式：pdf/excel/csv |

**响应**: 文件流

### 9. 生成分享链接

**接口**: `POST /api/admin/bi/reports/{reportId}/share`

**权限**: ADMIN

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "shareLink": "http://localhost:5173/bi/reports/view?token=abc123",
    "expiresAt": "2024-01-08T00:00:00"
  }
}
```

### 10. 获取报表模板列表

**接口**: `GET /api/admin/bi/reports/templates`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| templateType | String | 否 | 模板类型 |

### 11. 刷新报表数据

**接口**: `POST /api/admin/bi/reports/{reportId}/refresh`

**权限**: ADMIN

### 12. 克隆报表

**接口**: `POST /api/admin/bi/reports/{reportId}/clone`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| newName | String | 是 | 新报表名称 |

---

## 预警管理 API

### 1. 查询告警规则列表

**接口**: `GET /api/admin/bi/alerts/rules`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| current | Integer | 否 | 当前页码 |
| size | Integer | 否 | 每页大小 |
| alertLevel | String | 否 | 告警级别 |
| isEnabled | Boolean | 否 | 是否启用 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "records": [
      {
        "id": 1,
        "ruleName": "销售额告警",
        "metricCode": "sales",
        "ruleType": "threshold",
        "threshold": 1000,
        "alertLevel": "HIGH",
        "isEnabled": true
      }
    ],
    "total": 10,
    "size": 10,
    "current": 1,
    "pages": 1
  }
}
```

### 2. 创建告警规则

**接口**: `POST /api/admin/bi/alerts/rules`

**权限**: ADMIN

**请求体**：
```json
{
  "ruleName": "新告警规则",
  "metricCode": "sales",
  "ruleType": "threshold",
  "threshold": 1000,
  "operator": "lt",
  "alertLevel": "HIGH",
  "isEnabled": true,
  "notificationMethods": ["email", "sms"]
}
```

### 3. 更新告警规则

**接口**: `PUT /api/admin/bi/alerts/rules/{ruleId}`

**权限**: ADMIN

### 4. 删除告警规则

**接口**: `DELETE /api/admin/bi/alerts/rules/{ruleId}`

**权限**: ADMIN

### 5. 启用告警规则

**接口**: `POST /api/admin/bi/alerts/rules/{ruleId}/enable`

**权限**: ADMIN

### 6. 禁用告警规则

**接口**: `POST /api/admin/bi/alerts/rules/{ruleId}/disable`

**权限**: ADMIN

### 7. 测试告警规则

**接口**: `POST /api/admin/bi/alerts/rules/{ruleId}/test`

**权限**: ADMIN

### 8. 查询告警日志

**接口**: `GET /api/admin/bi/alerts/logs`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| current | Integer | 否 | 当前页码 |
| size | Integer | 否 | 每页大小 |
| startDate | String | 否 | 开始时间 |
| endDate | String | 否 | 结束时间 |
| alertLevel | String | 否 | 告警级别 |
| isHandled | Boolean | 否 | 是否已处理 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "records": [
      {
        "id": 1,
        "ruleId": 1,
        "ruleName": "销售额告警",
        "alertLevel": "HIGH",
        "alertContent": "销售额低于阈值",
        "alertData": "{\"current\": 800, \"threshold\": 1000}",
        "isHandled": false,
        "createdAt": "2024-01-01T00:00:00"
      }
    ],
    "total": 100,
    "size": 10,
    "current": 1,
    "pages": 10
  }
}
```

### 9. 处理告警

**接口**: `POST /api/admin/bi/alerts/logs/{logId}/handle`

**权限**: ADMIN

**请求体**：
```json
{
  "remark": "已处理"
}
```

### 10. 批量删除告警日志

**接口**: `DELETE /api/admin/bi/alerts/logs`

**权限**: ADMIN

**请求体**：
```json
{
  "ids": [1, 2, 3]
}
```

---

## 仪表板 API

### 1. 获取概览数据

**接口**: `GET /api/admin/bi/dashboard/overview`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| refresh | Boolean | 否 | false | 是否刷新缓存 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "totalUsers": 10000,
    "totalRevenue": 500000,
    "totalOrders": 2000,
    "totalMerchants": 100,
    "averageOrderValue": 250,
    "userGrowthRate": 0.05
  }
}
```

### 2. 获取趋势数据

**接口**: `GET /api/admin/bi/dashboard/trend`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startDate | String | 是 | 开始日期 |
| endDate | String | 是 | 结束日期 |
| metricType | String | 是 | 指标类型：sales/orders/users/revenue |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "metricType": "sales",
    "trend": [
      {"date": "2024-01-01", "value": 10000},
      {"date": "2024-01-02", "value": 12000}
    ]
  }
}
```

### 3. 获取排名数据

**接口**: `GET /api/admin/bi/dashboard/ranking`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| rankingType | String | 是 | - | 排名类型：shop/product/user |
| limit | Integer | 否 | 10 | 返回数量 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "rankingType": "shop",
    "rankings": [
      {
        "rank": 1,
        "id": 1,
        "name": "商家 A",
        "value": 100000
      }
    ]
  }
}
```

### 4. 获取告警数据

**接口**: `GET /api/admin/bi/dashboard/alert`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| limit | Integer | 否 | 10 | 返回数量 |

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "alerts": [
      {
        "id": 1,
        "alertLevel": "HIGH",
        "alertContent": "销售额低于阈值",
        "createdAt": "2024-01-01T00:00:00"
      }
    ]
  }
}
```

### 5. 获取实时数据

**接口**: `GET /api/admin/bi/dashboard/realtime`

**权限**: ADMIN

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "realtimeUsers": 50,
    "realtimeOrders": 10,
    "realtimeRevenue": 5000,
    "lastUpdateTime": "2024-01-01T00:00:00"
  }
}
```

### 6. 获取快捷入口

**接口**: `GET /api/admin/bi/dashboard/quick-actions`

**权限**: ADMIN

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "actions": [
      {
        "name": "新建报表",
        "icon": "plus",
        "link": "/bi/reports/create"
      }
    ]
  }
}
```

### 7. 获取仪表板配置

**接口**: `GET /api/admin/bi/dashboard/config`

**权限**: ADMIN

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "layout": "grid",
    "refreshInterval": 30,
    "components": ["overview", "trend", "ranking"]
  }
}
```

### 8. 更新仪表板配置

**接口**: `PUT /api/admin/bi/dashboard/config`

**权限**: ADMIN

**请求体**：
```json
{
  "layout": "list",
  "refreshInterval": 60,
  "components": ["overview", "trend"]
}
```

---

## 智能建议 API

### 1. 获取运营建议

**接口**: `GET /api/admin/bi/recommendations/operational`

**权限**: ADMIN

**响应示例**：
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "type": "OPERATIONAL",
      "title": "优化服务流程",
      "content": "根据数据分析，当前服务流程存在优化空间",
      "suggestion": "建议简化预约流程，减少客户等待时间",
      "priority": "HIGH",
      "status": "PENDING"
    }
  ]
}
```

### 2. 获取营销建议

**接口**: `GET /api/admin/bi/recommendations/marketing`

**权限**: ADMIN

### 3. 获取产品优化建议

**接口**: `GET /api/admin/bi/recommendations/product-optimization`

**权限**: ADMIN

### 4. 获取店铺管理建议

**接口**: `GET /api/admin/bi/recommendations/shop-management`

**权限**: ADMIN

### 5. 分页获取建议

**接口**: `GET /api/admin/bi/recommendations`

**权限**: ADMIN

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| current | Integer | 否 | 当前页码 |
| size | Integer | 否 | 每页大小 |
| type | String | 否 | 建议类型 |
| businessDomain | String | 否 | 业务域 |
| status | String | 否 | 状态 |

### 6. 获取建议详情

**接口**: `GET /api/admin/bi/recommendations/{id}`

**权限**: ADMIN

### 7. 采纳建议

**接口**: `POST /api/admin/bi/recommendations/{id}/adopt`

**权限**: ADMIN

### 8. 拒绝建议

**接口**: `POST /api/admin/bi/recommendations/{id}/reject`

**权限**: ADMIN

**请求体**：
```json
{
  "reason": "不采纳原因"
}
```

### 9. 提交反馈

**接口**: `POST /api/admin/bi/recommendations/{id}/feedback`

**权限**: ADMIN

**请求体**：
```json
{
  "feedback": "实施反馈内容"
}
```

### 10. 删除建议

**接口**: `DELETE /api/admin/bi/recommendations/{id}`

**权限**: ADMIN

### 11. 批量采纳建议

**接口**: `POST /api/admin/bi/recommendations/batch-adopt`

**权限**: ADMIN

**请求体**：
```json
{
  "ids": [1, 2, 3],
  "adoptedBy": "admin"
}
```

### 12. 生成建议

**接口**: `POST /api/admin/bi/recommendations/generate`

**权限**: ADMIN

---

## 错误码说明

### 成功

| 错误码 | 说明 |
|-------|------|
| 200 | 请求成功 |

### 客户端错误

| 错误码 | 说明 |
|-------|------|
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 禁止访问 |
| 404 | 资源不存在 |
| 405 | 方法不允许 |

### 服务端错误

| 错误码 | 说明 |
|-------|------|
| 500 | 服务器内部错误 |
| 501 | 功能未实现 |
| 502 | 网关错误 |
| 503 | 服务不可用 |

### 业务错误码

| 错误码 | 说明 |
|-------|------|
| 1001 | 数据采集任务不存在 |
| 1002 | 采集任务名称重复 |
| 1003 | Cron 表达式无效 |
| 2001 | 分析任务执行失败 |
| 2002 | 分析结果不存在 |
| 3001 | 报表不存在 |
| 3002 | 报表编码重复 |
| 3003 | 不支持的导出格式 |
| 4001 | 告警规则不存在 |
| 4002 | 告警规则名称重复 |
| 4003 | 告警规则未启用 |
| 5001 | 仪表板配置不存在 |
| 6001 | 建议不存在 |

---

## 附录

### 相关文档

- [用户指南](./USER_GUIDE.md)
- [部署指南](./DEPLOYMENT.md)
- [维护手册](./MAINTENANCE.md)

### 版本信息

- API 版本：v1.0
- 最后更新：2024-01-01
