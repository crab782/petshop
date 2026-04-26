# 异常处理模块 API 接口文档

## 概述

本文档描述了异常处理模块的所有 API 接口。该模块提供了完整的异常捕获、记录、处理、统计和规则配置功能。

**基础路径**: `/api/admin`

**认证方式**: Bearer Token (JWT)

**响应格式**:
```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

---

## 1. 异常记录管理

### 1.1 获取异常列表

**接口**: `GET /api/admin/exceptions`

**描述**: 获取异常记录列表，支持多种筛选条件

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | integer | 否 | 页码，默认 1 |
| pageSize | integer | 否 | 每页数量，默认 20 |
| type | string | 否 | 异常类型：system/business/data/security/performance/other |
| level | string | 否 | 异常级别：critical/major/minor/warning/info |
| status | string | 否 | 状态：pending/processing/resolved/ignored/escalated |
| module | string | 否 | 模块名称 |
| keyword | string | 否 | 关键字搜索（标题、描述、错误码） |
| startDate | string | 否 | 开始日期（YYYY-MM-DD） |
| endDate | string | 否 | 结束日期（YYYY-MM-DD） |
| assignedTo | integer | 否 | 处理人 ID |
| orderBy | string | 否 | 排序字段，默认 occurredAt |
| order | string | 否 | 排序方向：asc/desc，默认 desc |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "type": "system",
      "level": "critical",
      "status": "pending",
      "title": "数据库连接失败",
      "description": "无法连接到主数据库服务器",
      "module": "database",
      "errorCode": "DB_CONN_001",
      "stackTrace": "...",
      "requestId": "req-123456",
      "userId": 100,
      "userName": "张三",
      "ipAddress": "192.168.1.100",
      "occurredAt": "2024-01-15T10:30:00Z",
      "createdAt": "2024-01-15T10:30:01Z",
      "updatedAt": "2024-01-15T10:30:01Z"
    }
  ]
}
```

---

### 1.2 获取异常详情

**接口**: `GET /api/admin/exceptions/:id`

**描述**: 获取单个异常的详细信息

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | integer | 是 | 异常 ID |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "type": "system",
    "level": "critical",
    "status": "processing",
    "title": "数据库连接失败",
    "description": "无法连接到主数据库服务器",
    "module": "database",
    "errorCode": "DB_CONN_001",
    "stackTrace": "java.sql.SQLException: Connection refused...",
    "requestId": "req-123456",
    "userId": 100,
    "userName": "张三",
    "merchantId": null,
    "merchantName": null,
    "orderId": null,
    "orderNo": null,
    "ipAddress": "192.168.1.100",
    "userAgent": "Mozilla/5.0...",
    "metadata": "{\"host\":\"db-master\",\"port\":3306}",
    "occurredAt": "2024-01-15T10:30:00Z",
    "createdAt": "2024-01-15T10:30:01Z",
    "updatedAt": "2024-01-15T11:00:00Z",
    "resolvedAt": null,
    "resolvedBy": null,
    "resolvedByName": null,
    "assignedTo": 1,
    "assignedToName": "管理员",
    "assignedAt": "2024-01-15T10:35:00Z"
  }
}
```

---

### 1.3 处理异常

**接口**: `POST /api/admin/exceptions/:id/handle`

**描述**: 对异常进行处理（分配、处理、解决、忽略、升级）

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | integer | 是 | 异常 ID |

**请求体**:

```json
{
  "action": "process",
  "comment": "正在排查数据库连接问题...",
  "assignedTo": 2,
  "attachments": ["file1.pdf", "file2.png"]
}
```

**请求体参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| action | string | 是 | 操作类型：assign/process/resolve/ignore/escalate |
| comment | string | 否 | 处理说明 |
| assignedTo | integer | 否 | 分配给的处理人 ID（仅 assign 操作需要） |
| attachments | array | 否 | 附件列表 |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "status": "processing",
    "assignedTo": 1,
    "assignedToName": "管理员",
    "updatedAt": "2024-01-15T11:00:00Z"
  }
}
```

---

### 1.4 批量处理异常

**接口**: `POST /api/admin/exceptions/batch/handle`

**描述**: 批量处理多个异常

**请求体**:

```json
{
  "ids": [1, 2, 3],
  "action": "process",
  "comment": "批量处理系统异常"
}
```

**请求体参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| ids | array | 是 | 异常 ID 列表 |
| action | string | 是 | 操作类型 |
| comment | string | 否 | 处理说明 |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "successCount": 3,
    "failedCount": 0
  }
}
```

---

### 1.5 获取异常处理历史

**接口**: `GET /api/admin/exceptions/:id/history`

**描述**: 获取异常的处理历史记录

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | integer | 是 | 异常 ID |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "exceptionId": 1,
      "handlerId": 1,
      "handlerName": "管理员",
      "action": "assign",
      "comment": "分配给技术团队处理",
      "attachments": [],
      "handledAt": "2024-01-15T10:35:00Z",
      "createdAt": "2024-01-15T10:35:00Z"
    },
    {
      "id": 2,
      "exceptionId": 1,
      "handlerId": 2,
      "handlerName": "李四",
      "action": "process",
      "comment": "正在检查数据库配置",
      "attachments": ["config.txt"],
      "handledAt": "2024-01-15T10:40:00Z",
      "createdAt": "2024-01-15T10:40:00Z"
    }
  ]
}
```

---

### 1.6 导出异常数据

**接口**: `GET /api/admin/exceptions/export`

**描述**: 导出异常数据为 Excel 文件

**请求参数**: 同获取异常列表

**响应**: Excel 文件（二进制流）

**Content-Type**: `application/vnd.ms-excel`

---

## 2. 异常统计

### 2.1 获取异常统计

**接口**: `GET /api/admin/exceptions/statistics`

**描述**: 获取异常统计数据

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "totalCount": 150,
    "pendingCount": 20,
    "processingCount": 30,
    "resolvedCount": 90,
    "ignoredCount": 5,
    "escalatedCount": 5,
    "criticalCount": 10,
    "majorCount": 30,
    "minorCount": 60,
    "warningCount": 40,
    "infoCount": 10,
    "resolutionRate": 60.0,
    "avgResolutionTime": 2.5,
    "trendData": [
      {
        "date": "2024-01-01",
        "count": 10,
        "resolvedCount": 8
      }
    ],
    "typeDistribution": [
      {
        "type": "system",
        "count": 50,
        "percentage": 33.33
      }
    ],
    "moduleDistribution": [
      {
        "module": "database",
        "count": 30,
        "percentage": 20.0
      }
    ]
  }
}
```

---

### 2.2 获取异常趋势

**接口**: `GET /api/admin/exceptions/trend`

**描述**: 获取异常趋势数据

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| startDate | string | 是 | 开始日期 |
| endDate | string | 是 | 结束日期 |
| type | string | 否 | 时间维度：day/week/month |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "date": "2024-01-01",
      "count": 10,
      "resolvedCount": 8
    },
    {
      "date": "2024-01-02",
      "count": 15,
      "resolvedCount": 12
    }
  ]
}
```

---

### 2.3 获取异常类型分布

**接口**: `GET /api/admin/exceptions/type-distribution`

**描述**: 获取异常类型分布统计

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "type": "system",
      "count": 50,
      "percentage": 33.33
    },
    {
      "type": "business",
      "count": 40,
      "percentage": 26.67
    }
  ]
}
```

---

### 2.4 获取异常模块分布

**接口**: `GET /api/admin/exceptions/module-distribution`

**描述**: 获取异常模块分布统计

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "module": "database",
      "count": 30,
      "percentage": 20.0
    },
    {
      "module": "payment",
      "count": 25,
      "percentage": 16.67
    }
  ]
}
```

---

## 3. 异常规则配置

### 3.1 获取异常规则列表

**接口**: `GET /api/admin/exception-rules`

**描述**: 获取异常规则配置列表

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| enabled | boolean | 否 | 是否启用 |
| type | string | 否 | 异常类型 |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "数据库连接异常规则",
      "description": "监控数据库连接相关异常",
      "type": "system",
      "level": "critical",
      "module": "database",
      "errorCodePattern": "DB_.*",
      "keywords": ["数据库", "连接"],
      "threshold": 3,
      "timeWindow": 300,
      "autoAssign": true,
      "assignedTo": 1,
      "assignedToName": "管理员",
      "notifyEmail": true,
      "notifySms": false,
      "notifyDingtalk": true,
      "escalationLevel": 2,
      "escalationThreshold": 5,
      "escalationTime": 30,
      "enabled": true,
      "priority": 10,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-15T00:00:00Z"
    }
  ]
}
```

---

### 3.2 创建异常规则

**接口**: `POST /api/admin/exception-rules`

**描述**: 创建新的异常规则

**请求体**:

```json
{
  "name": "支付异常规则",
  "description": "监控支付相关异常",
  "type": "business",
  "level": "major",
  "module": "payment",
  "errorCodePattern": "PAY_.*",
  "keywords": ["支付", "订单"],
  "threshold": 5,
  "timeWindow": 600,
  "autoAssign": true,
  "assignedTo": 2,
  "notifyEmail": true,
  "notifySms": true,
  "notifyDingtalk": false,
  "escalationLevel": 1,
  "escalationThreshold": 10,
  "escalationTime": 60,
  "enabled": true,
  "priority": 5
}
```

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 2,
    "name": "支付异常规则",
    "createdAt": "2024-01-15T12:00:00Z",
    "updatedAt": "2024-01-15T12:00:00Z"
  }
}
```

---

### 3.3 更新异常规则

**接口**: `PUT /api/admin/exception-rules/:id`

**描述**: 更新现有异常规则

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | integer | 是 | 规则 ID |

**请求体**: 同创建异常规则（所有字段可选）

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 2,
    "name": "支付异常规则 - 已更新",
    "updatedAt": "2024-01-15T13:00:00Z"
  }
}
```

---

### 3.4 删除异常规则

**接口**: `DELETE /api/admin/exception-rules/:id`

**描述**: 删除异常规则

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | integer | 是 | 规则 ID |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": null
}
```

---

### 3.5 切换规则启用状态

**接口**: `PUT /api/admin/exception-rules/:id/toggle`

**描述**: 切换异常规则的启用/禁用状态

**路径参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | integer | 是 | 规则 ID |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 2,
    "enabled": false,
    "updatedAt": "2024-01-15T14:00:00Z"
  }
}
```

---

## 4. 审计日志

### 4.1 获取审计日志列表

**接口**: `GET /api/admin/exception-audit-logs`

**描述**: 获取异常管理审计日志

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| page | integer | 否 | 页码 |
| pageSize | integer | 否 | 每页数量 |
| exceptionId | integer | 否 | 异常 ID |
| ruleId | integer | 否 | 规则 ID |
| operatorId | integer | 否 | 操作人 ID |
| action | string | 否 | 操作类型 |
| targetType | string | 否 | 目标类型：exception/rule/statistics |
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |

**响应示例**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "exceptionId": 1,
      "ruleId": null,
      "operatorId": 1,
      "operatorName": "管理员",
      "action": "assign",
      "targetType": "exception",
      "targetId": 1,
      "oldValues": "{\"status\":\"pending\"}",
      "newValues": "{\"status\":\"processing\",\"assignedTo\":1}",
      "comment": "分配给技术团队",
      "ipAddress": "192.168.1.1",
      "userAgent": "Mozilla/5.0...",
      "createdAt": "2024-01-15T10:35:00Z"
    }
  ]
}
```

---

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 拒绝访问 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 注意事项

1. 所有请求都需要在 Header 中携带 Authorization: Bearer {token}
2. 日期格式统一使用 ISO 8601 格式或 YYYY-MM-DD
3. 分页参数 page 从 1 开始
4. 批量操作最多支持 100 条记录
5. 导出功能可能需要较长时间，建议设置合理的筛选条件
