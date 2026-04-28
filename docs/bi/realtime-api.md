# BI 实时数据 API 文档

## 1. 实时数据 API

### 1.1 获取实时指标

#### GET /api/admin/bi/realtime/metrics

**接口说明**：获取核心实时指标数据（GMV、订单量、活跃商户、用户留存）

**请求参数**：无

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "gmv": {
      "today": 125000.50,
      "yesterday": 98000.00,
      "growth": 27.55,
      "hourlyTrend": [
        {"hour": "00", "value": 3200.00},
        {"hour": "01", "value": 2800.00},
        {"hour": "02", "value": 2500.00}
      ]
    },
    "orders": {
      "today": 1234,
      "yesterday": 1100,
      "growth": 12.18,
      "hourlyTrend": [
        {"hour": "00", "value": 45},
        {"hour": "01", "value": 38},
        {"hour": "02", "value": 32}
      ]
    },
    "activeMerchants": {
      "current": 567,
      "yesterday": 520,
      "growth": 9.04,
      "highlyActive": 123,
      "active": 344,
      "dormant": 100
    },
    "userRetention": {
      "daily": 0.68,
      "weekly": 0.45,
      "monthly": 0.32,
      "dailyChange": 0.02,
      "weeklyChange": -0.03,
      "monthlyChange": 0.01
    },
    "updateTime": "2026-04-27 10:30:00"
  }
}
```

**字段说明**：

| 字段 | 类型 | 说明 |
|------|------|------|
| gmv.today | number | 今日 GMV |
| gmv.yesterday | number | 昨日 GMV |
| gmv.growth | number | 同比增长率（%） |
| gmv.hourlyTrend | array | 小时趋势（24 小时） |
| orders.today | number | 今日订单量 |
| orders.yesterday | number | 昨日订单量 |
| orders.growth | number | 同比增长率（%） |
| activeMerchants.current | number | 当前活跃商户数 |
| activeMerchants.highlyActive | number | 高度活跃商户（订单≥10） |
| activeMerchants.active | number | 活跃商户（订单≥1） |
| activeMerchants.dormant | number | 沉睡商户（7 天无订单） |
| userRetention.daily | number | 日留存率 |
| userRetention.weekly | number | 周留存率 |
| userRetention.monthly | number | 月留存率 |

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 401 | 未授权 |
| 403 | 无权限 |
| 500 | 服务器错误 |

**使用示例**：
```javascript
// Vue 3 + TypeScript
import { api } from '@/utils/request';

export async function getRealtimeMetrics() {
  const response = await api.get('/api/admin/bi/realtime/metrics');
  return response.data;
}

// 使用
const metrics = await getRealtimeMetrics();
console.log('今日 GMV:', metrics.data.gmv.today);
```

---

### 1.2 获取实时 GMV

#### GET /api/admin/bi/realtime/gmv

**接口说明**：获取实时 GMV 数据（支持时间范围查询）

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| date | string | 否 | 日期（YYYY-MM-DD），默认今天 |
| compare | boolean | 否 | 是否对比昨日，默认 true |

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "current": {
      "date": "2026-04-27",
      "gmv": 125000.50,
      "orderCount": 1234,
      "avgOrderAmount": 101.30,
      "hourlyBreakdown": [
        {
          "hour": "00",
          "gmv": 3200.00,
          "orderCount": 45,
          "avgOrderAmount": 71.11
        },
        {
          "hour": "01",
          "gmv": 2800.00,
          "orderCount": 38,
          "avgOrderAmount": 73.68
        }
      ]
    },
    "previous": {
      "date": "2026-04-26",
      "gmv": 98000.00,
      "orderCount": 1100,
      "avgOrderAmount": 89.09
    },
    "comparison": {
      "gmvGrowth": 27.55,
      "orderGrowth": 12.18,
      "avgOrderGrowth": 13.71
    }
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 400 | 日期格式错误 |
| 401 | 未授权 |
| 500 | 服务器错误 |

**使用示例**：
```javascript
// 获取今日 GMV
const todayGmv = await api.get('/api/admin/bi/realtime/gmv');

// 获取指定日期 GMV
const specifiedGmv = await api.get('/api/admin/bi/realtime/gmv', {
  params: { date: '2026-04-26', compare: true }
});
```

---

### 1.3 获取实时订单

#### GET /api/admin/bi/realtime/orders

**接口说明**：获取实时订单统计数据

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 否 | 订单状态筛选 |

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "summary": {
      "total": 1567,
      "pending": 234,
      "paid": 890,
      "shipped": 345,
      "completed": 98,
      "cancelled": 67,
      "refunded": 23
    },
    "trend": {
      "hourly": [
        {"hour": "00", "count": 45},
        {"hour": "01", "count": 38}
      ],
      "byStatus": {
        "pending": 234,
        "paid": 890,
        "shipped": 345
      }
    },
    "topMerchants": [
      {
        "merchantId": 1001,
        "merchantName": "XX 宠物店",
        "orderCount": 156,
        "gmv": 23400.00
      },
      {
        "merchantId": 1002,
        "merchantName": "YY 宠物用品",
        "orderCount": 134,
        "gmv": 19800.00
      }
    ]
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 400 | 订单状态参数错误 |
| 401 | 未授权 |
| 500 | 服务器错误 |

---

### 1.4 获取实时商户

#### GET /api/admin/bi/realtime/merchants

**接口说明**：获取实时商户统计数据

**请求参数**：无

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "summary": {
      "total": 1234,
      "active": 567,
      "highlyActive": 123,
      "dormant": 100,
      "frozen": 12,
      "downgraded": 45
    },
    "activityDistribution": {
      "byOrderCount": [
        {"range": "0", "count": 100, "label": "无订单"},
        {"range": "1-9", "count": 344, "label": "一般活跃"},
        {"range": "10+", "count": 123, "label": "高度活跃"}
      ]
    },
    "topMerchants": [
      {
        "merchantId": 1001,
        "merchantName": "XX 宠物店",
        "orderCount": 156,
        "gmv": 23400.00,
        "rating": 4.8,
        "weight": 100
      }
    ],
    "recentDowngrades": [
      {
        "merchantId": 1003,
        "merchantName": "ZZ 宠物医院",
        "previousWeight": 100,
        "currentWeight": 50,
        "reason": "投诉率超标",
        "time": "2026-04-27 10:30:00"
      }
    ]
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 401 | 未授权 |
| 500 | 服务器错误 |

---

### 1.5 获取实时用户

#### GET /api/admin/bi/realtime/users

**接口说明**：获取实时用户统计数据

**请求参数**：无

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "summary": {
      "totalUsers": 50000,
      "todayActive": 12345,
      "todayNew": 567,
      "todayPaid": 3456
    },
    "retention": {
      "daily": {
        "rate": 0.68,
        "previous": 0.66,
        "change": 0.02
      },
      "weekly": {
        "rate": 0.45,
        "previous": 0.48,
        "change": -0.03
      },
      "monthly": {
        "rate": 0.32,
        "previous": 0.31,
        "change": 0.01
      }
    },
    "activityTrend": {
      "hourly": [
        {"hour": "00", "active": 234, "new": 12},
        {"hour": "01", "active": 198, "new": 8}
      ]
    }
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 401 | 未授权 |
| 500 | 服务器错误 |

---

## 2. 地域数据 API

### 2.1 获取地域统计

#### GET /api/admin/bi/regions/stats

**接口说明**：获取各省市的订单统计数据

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| level | string | 否 | 地域级别（province/city/district），默认 province |
| date | string | 否 | 日期（YYYY-MM-DD），默认今天 |

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "level": "province",
    "updateTime": "2026-04-27 10:30:00",
    "regions": [
      {
        "code": "110000",
        "name": "北京市",
        "orderCount": 256,
        "gmv": 45000.00,
        "userCount": 189,
        "merchantCount": 45,
        "avgOrderAmount": 175.78,
        "growth": 12.5
      },
      {
        "code": "310000",
        "name": "上海市",
        "orderCount": 312,
        "gmv": 52000.00,
        "userCount": 234,
        "merchantCount": 56,
        "avgOrderAmount": 166.67,
        "growth": 8.3
      },
      {
        "code": "440000",
        "name": "广东省",
        "orderCount": 456,
        "gmv": 78000.00,
        "userCount": 345,
        "merchantCount": 78,
        "avgOrderAmount": 171.05,
        "growth": 15.2
      }
    ]
  }
}
```

**字段说明**：

| 字段 | 类型 | 说明 |
|------|------|------|
| code | string | 地域编码（国标码） |
| name | string | 地域名称 |
| orderCount | number | 订单数量 |
| gmv | number | 成交总额 |
| userCount | number | 用户数量 |
| merchantCount | number | 商户数量 |
| avgOrderAmount | number | 平均订单金额 |
| growth | number | 环比增长率（%） |

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 400 | 地域级别参数错误 |
| 401 | 未授权 |
| 500 | 服务器错误 |

**使用示例**：
```javascript
// 获取省级数据
const provinceStats = await api.get('/api/admin/bi/regions/stats', {
  params: { level: 'province' }
});

// 获取市级数据
const cityStats = await api.get('/api/admin/bi/regions/stats', {
  params: { level: 'city', date: '2026-04-27' }
});
```

---

### 2.2 获取地域异常

#### GET /api/admin/bi/regions/anomalies

**接口说明**：获取地域异常检测结果（订单量骤增/骤降）

**请求参数**：无

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "updateTime": "2026-04-27 10:30:00",
    "anomalies": [
      {
        "regionCode": "440000",
        "regionName": "广东省",
        "anomalyType": "SURGE",
        "changeRate": 350.5,
        "currentValue": 456,
        "previousValue": 101,
        "description": "订单量激增 350.5%",
        "triggerTime": "2026-04-27 10:25:00",
        "suggestedAction": "RATE_LIMIT"
      },
      {
        "regionCode": "330000",
        "regionName": "浙江省",
        "anomalyType": "DROP",
        "changeRate": -65.2,
        "currentValue": 89,
        "previousValue": 256,
        "description": "订单量骤降 65.2%",
        "triggerTime": "2026-04-27 10:20:00",
        "suggestedAction": "INVESTIGATE"
      }
    ]
  }
}
```

**字段说明**：

| 字段 | 类型 | 说明 |
|------|------|------|
| regionCode | string | 地域编码 |
| regionName | string | 地域名称 |
| anomalyType | string | 异常类型（SURGE/DROP） |
| changeRate | number | 变化率（%） |
| currentValue | number | 当前值 |
| previousValue | number | 之前值 |
| description | string | 描述 |
| triggerTime | string | 触发时间 |
| suggestedAction | string | 建议处置措施 |

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 401 | 未授权 |
| 500 | 服务器错误 |

---

### 2.3 地域钻取分析

#### POST /api/admin/bi/regions/drill-down

**接口说明**：获取地域钻取数据（省→市→区）

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| regionCode | string | 是 | 地域编码 |
| level | string | 是 | 目标级别（province/city/district） |

**请求示例**：
```json
{
  "regionCode": "110000",
  "level": "city"
}
```

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "parentRegion": {
      "code": "110000",
      "name": "北京市",
      "orderCount": 256,
      "gmv": 45000.00
    },
    "children": [
      {
        "code": "110101",
        "name": "东城区",
        "orderCount": 45,
        "gmv": 8900.00,
        "userCount": 34,
        "merchantCount": 8
      },
      {
        "code": "110102",
        "name": "西城区",
        "orderCount": 52,
        "gmv": 9800.00,
        "userCount": 41,
        "merchantCount": 9
      },
      {
        "code": "110105",
        "name": "朝阳区",
        "orderCount": 78,
        "gmv": 15600.00,
        "userCount": 56,
        "merchantCount": 15
      }
    ]
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 400 | 参数错误 |
| 404 | 地域不存在 |
| 401 | 未授权 |
| 500 | 服务器错误 |

**使用示例**：
```javascript
// 钻取到北京市的区级数据
const drillDown = await api.post('/api/admin/bi/regions/drill-down', {
  regionCode: '110000',
  level: 'district'
});
```

---

### 2.4 获取热力图数据

#### GET /api/admin/bi/regions/heatmap

**接口说明**：获取热力图专用数据（GeoJSON 格式）

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| type | string | 否 | 数据类型（order/gmv/user），默认 order |
| level | string | 否 | 地域级别，默认 province |

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "type": "order",
    "level": "province",
    "updateTime": "2026-04-27 10:30:00",
    "maxValue": 456,
    "minValue": 12,
    "features": [
      {
        "type": "Feature",
        "properties": {
          "code": "110000",
          "name": "北京市",
          "value": 256,
          "orderCount": 256,
          "gmv": 45000.00
        },
        "geometry": {
          "type": "Polygon",
          "coordinates": [[[116.0, 39.0], [117.0, 39.0], [117.0, 40.0], [116.0, 40.0], [116.0, 39.0]]]
        }
      },
      {
        "type": "Feature",
        "properties": {
          "code": "310000",
          "name": "上海市",
          "value": 312,
          "orderCount": 312,
          "gmv": 52000.00
        },
        "geometry": {
          "type": "Polygon",
          "coordinates": [[[121.0, 31.0], [122.0, 31.0], [122.0, 32.0], [121.0, 32.0], [121.0, 31.0]]]
        }
      }
    ]
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 400 | 参数错误 |
| 401 | 未授权 |
| 500 | 服务器错误 |

**使用示例**：
```vue
<template>
  <div ref="mapContainer" class="heatmap-container"></div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import * as echarts from 'echarts';
import 'echarts/map/js/china';
import { api } from '@/utils/request';

const mapContainer = ref(null);

onMounted(async () => {
  const response = await api.get('/api/admin/bi/regions/heatmap', {
    params: { type: 'order', level: 'province' }
  });
  
  const data = response.data.data;
  
  const chart = echarts.init(mapContainer.value);
  
  const option = {
    visualMap: {
      min: data.minValue,
      max: data.maxValue,
      left: 'left',
      top: 'bottom',
      text: ['高', '低'],
      calculable: true,
      inRange: {
        color: ['#e0f3f8', '#abd9e9', '#74add1', '#4575b4', '#313695']
      }
    },
    geo: {
      map: 'china',
      label: {
        show: true,
        color: '#fff'
      },
      itemStyle: {
        areaColor: '#323c48',
        borderColor: '#111'
      }
    },
    series: [
      {
        name: '订单量',
        type: 'map',
        geoIndex: 0,
        data: data.features.map(f => ({
          name: f.properties.name,
          value: f.properties.value
        }))
      }
    ]
  };
  
  chart.setOption(option);
});
</script>
```

---

## 3. 预警处置 API

### 3.1 获取预警处置列表

#### GET /api/admin/bi/alert-actions

**接口说明**：获取预警处置记录列表

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页大小，默认 20 |
| status | string | 否 | 处置状态（PENDING/PROCESSING/DONE/UNDO） |
| alertLevel | string | 否 | 预警级别（LOW/MEDIUM/HIGH） |

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 156,
    "pages": 8,
    "current": 1,
    "size": 20,
    "records": [
      {
        "id": 1,
        "alertId": "ALT-20260427-001",
        "ruleCode": "ALERT_001",
        "ruleName": "投诉率超标",
        "alertLevel": "HIGH",
        "targetType": "MERCHANT",
        "targetId": 1001,
        "targetName": "XX 宠物店",
        "currentValue": 6.5,
        "threshold": 5.0,
        "autoAction": "DOWNGRADE",
        "status": "DONE",
        "triggerTime": "2026-04-27 10:30:00",
        "handleTime": "2026-04-27 10:35:00",
        "handler": "admin",
        "remark": "已确认违规，执行降权"
      },
      {
        "id": 2,
        "alertId": "ALT-20260427-002",
        "ruleCode": "ALERT_002",
        "ruleName": "订单量骤降",
        "alertLevel": "MEDIUM",
        "targetType": "MERCHANT",
        "targetId": 1002,
        "targetName": "YY 宠物用品",
        "currentValue": 45,
        "threshold": 50,
        "autoAction": "NOTIFY",
        "status": "PENDING",
        "triggerTime": "2026-04-27 10:25:00",
        "handleTime": null,
        "handler": null,
        "remark": null
      }
    ]
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 400 | 参数错误 |
| 401 | 未授权 |
| 500 | 服务器错误 |

---

### 3.2 确认预警处置

#### POST /api/admin/bi/alert-actions/{id}/confirm

**接口说明**：确认预警处置（人工确认自动处置措施）

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | 预警处置 ID（路径参数） |

**请求体**：
```json
{
  "remark": "已核实，确认执行降权"
}
```

**响应格式**：
```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "id": 1,
    "alertId": "ALT-20260427-001",
    "status": "DONE",
    "handleTime": "2026-04-27 10:35:00",
    "handler": "admin",
    "remark": "已核实，确认执行降权"
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 400 | 参数错误 |
| 404 | 处置记录不存在 |
| 401 | 未授权 |
| 403 | 无权限 |
| 500 | 服务器错误 |

**使用示例**：
```javascript
// 确认处置
await api.post('/api/admin/bi/alert-actions/1/confirm', {
  remark: '已核实，确认执行降权'
});
```

---

### 3.3 撤销预警处置

#### POST /api/admin/bi/alert-actions/{id}/undo

**接口说明**：撤销预警处置（恢复原状）

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | 预警处置 ID（路径参数） |

**请求体**：
```json
{
  "reason": "误报，商户已申诉成功"
}
```

**响应格式**：
```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "id": 1,
    "alertId": "ALT-20260427-001",
    "status": "UNDO",
    "undoTime": "2026-04-27 11:00:00",
    "undoReason": "误报，商户已申诉成功"
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 400 | 参数错误 |
| 404 | 处置记录不存在 |
| 401 | 未授权 |
| 403 | 无权限 |
| 500 | 服务器错误 |

**使用示例**：
```javascript
// 撤销处置
await api.post('/api/admin/bi/alert-actions/1/undo', {
  reason: '误报，商户已申诉成功'
});
```

---

## 4. 店铺权重 API

### 4.1 获取商户权重

#### GET /api/admin/bi/merchants/{id}/weight

**接口说明**：获取指定商户的权重信息

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | 商户 ID（路径参数） |

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "merchantId": 1001,
    "merchantName": "XX 宠物店",
    "originalWeight": 100,
    "currentWeight": 50,
    "weightHistory": [
      {
        "weight": 100,
        "changeTime": "2026-04-01 00:00:00",
        "reason": "初始权重"
      },
      {
        "weight": 50,
        "changeTime": "2026-04-27 10:30:00",
        "reason": "投诉率超标"
      }
    ],
    "downgradeInfo": {
      "downgradeTime": "2026-04-27 10:30:00",
      "downgradeReason": "投诉率超标",
      "expectedRecoverTime": "2026-05-04 10:30:00"
    },
    "restrictions": [
      "搜索排名下降",
      "禁止参加活动",
      "推荐位隐藏"
    ]
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 404 | 商户不存在 |
| 401 | 未授权 |
| 500 | 服务器错误 |

---

### 4.2 更新商户权重

#### PUT /api/admin/bi/merchants/{id}/weight

**接口说明**：手动更新商户权重（人工调整）

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | 商户 ID（路径参数） |

**请求体**：
```json
{
  "weight": 80,
  "reason": "商户申诉成功，人工恢复权重",
  "effectiveDays": 30
}
```

**响应格式**：
```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "merchantId": 1001,
    "previousWeight": 50,
    "currentWeight": 80,
    "updateTime": "2026-04-27 11:00:00",
    "reason": "商户申诉成功，人工恢复权重",
    "effectiveDays": 30,
    "expireTime": "2026-05-27 11:00:00"
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 400 | 权重值超出范围（0-100） |
| 404 | 商户不存在 |
| 401 | 未授权 |
| 403 | 无权限 |
| 500 | 服务器错误 |

**使用示例**：
```javascript
// 恢复商户权重
await api.put('/api/admin/bi/merchants/1001/weight', {
  weight: 80,
  reason: '商户申诉成功，人工恢复权重',
  effectiveDays: 30
});
```

---

### 4.3 获取商户权重列表

#### GET /api/admin/bi/merchants/weights

**接口说明**：获取商户权重列表（支持筛选和排序）

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页大小，默认 20 |
| weightRange | string | 否 | 权重范围（0-30/31-60/61-100） |
| status | string | 否 | 状态（NORMAL/DOWNGRADED/FROZEN） |
| sortBy | string | 否 | 排序字段（weight/updateTime），默认 weight |
| sortOrder | string | 否 | 排序方式（asc/desc），默认 desc |

**响应格式**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 156,
    "pages": 8,
    "current": 1,
    "size": 20,
    "records": [
      {
        "merchantId": 1001,
        "merchantName": "XX 宠物店",
        "currentWeight": 100,
        "originalWeight": 100,
        "status": "NORMAL",
        "orderCount": 156,
        "gmv": 23400.00,
        "rating": 4.8,
        "updateTime": "2026-04-27 10:00:00"
      },
      {
        "merchantId": 1002,
        "merchantName": "YY 宠物用品",
        "currentWeight": 50,
        "originalWeight": 100,
        "status": "DOWNGRADED",
        "orderCount": 45,
        "gmv": 5600.00,
        "rating": 4.2,
        "downgradeReason": "投诉率超标",
        "expectedRecoverTime": "2026-05-04 10:30:00",
        "updateTime": "2026-04-27 10:30:00"
      }
    ]
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| 400 | 参数错误 |
| 401 | 未授权 |
| 500 | 服务器错误 |

---

## 5. 综合使用示例

### 5.1 实时监控大屏

```vue
<template>
  <div class="realtime-dashboard">
    <!-- 核心指标 -->
    <el-row :gutter="20">
      <el-col :span="6">
        <MetricCard
          title="今日 GMV"
          :value="metrics.gmv?.today"
          :growth="metrics.gmv?.growth"
          prefix="¥"
        />
      </el-col>
      <el-col :span="6">
        <MetricCard
          title="今日订单"
          :value="metrics.orders?.today"
          :growth="metrics.orders?.growth"
        />
      </el-col>
      <el-col :span="6">
        <MetricCard
          title="活跃商户"
          :value="metrics.activeMerchants?.current"
          :growth="metrics.activeMerchants?.growth"
        />
      </el-col>
      <el-col :span="6">
        <MetricCard
          title="日留存率"
          :value="metrics.userRetention?.daily"
          :format="formatPercent"
        />
      </el-col>
    </el-row>
    
    <!-- 地域热力图 -->
    <RegionHeatmap />
    
    <!-- 预警列表 -->
    <AlertList />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { api } from '@/utils/request';
import MetricCard from '@/components/bi/MetricCard.vue';
import RegionHeatmap from '@/components/bi/RegionHeatmap.vue';
import AlertList from '@/components/bi/AlertList.vue';

const metrics = ref<any>(null);
let timer: number | null = null;

// 获取实时指标
const fetchMetrics = async () => {
  const response = await api.get('/api/admin/bi/realtime/metrics');
  metrics.value = response.data.data;
};

// 格式化百分比
const formatPercent = (value: number) => `${(value * 100).toFixed(2)}%`;

onMounted(() => {
  fetchMetrics();
  // 每 5 秒刷新
  timer = window.setInterval(fetchMetrics, 5000);
});

onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
  }
});
</script>
```

### 5.2 预警处置流程

```typescript
// api/bi/alert.ts
import { api } from '@/utils/request';

export interface AlertAction {
  id: number;
  alertId: string;
  ruleCode: string;
  ruleName: string;
  alertLevel: string;
  targetName: string;
  currentValue: number;
  status: string;
  triggerTime: string;
}

/**
 * 获取预警处置列表
 */
export async function getAlertActions(params: {
  page?: number;
  size?: number;
  status?: string;
  alertLevel?: string;
}) {
  return api.get('/api/admin/bi/alert-actions', { params });
}

/**
 * 确认处置
 */
export async function confirmAlertAction(id: number, remark: string) {
  return api.post(`/api/admin/bi/alert-actions/${id}/confirm`, { remark });
}

/**
 * 撤销处置
 */
export async function undoAlertAction(id: number, reason: string) {
  return api.post(`/api/admin/bi/alert-actions/${id}/undo`, { reason });
}

/**
 * 获取商户权重
 */
export async function getMerchantWeight(merchantId: number) {
  return api.get(`/api/admin/bi/merchants/${merchantId}/weight`);
}

/**
 * 更新商户权重
 */
export async function updateMerchantWeight(
  merchantId: number,
  weight: number,
  reason: string,
  effectiveDays?: number
) {
  return api.put(`/api/admin/bi/merchants/${merchantId}/weight`, {
    weight,
    reason,
    effectiveDays
  });
}
```

```vue
<!-- views/admin/bi/AlertManagement.vue -->
<template>
  <div class="alert-management">
    <el-table :data="alerts" style="width: 100%">
      <el-table-column prop="ruleName" label="规则名称" />
      <el-table-column prop="targetName" label="目标" />
      <el-table-column prop="alertLevel" label="级别">
        <template #default="{ row }">
          <el-tag :type="row.alertLevel.toLowerCase()">
            {{ row.alertLevel }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="{ row }">
          <el-button
            v-if="row.status === 'PENDING'"
            type="primary"
            size="small"
            @click="handleConfirm(row)"
          >
            确认
          </el-button>
          <el-button
            v-if="row.status === 'DONE'"
            type="warning"
            size="small"
            @click="handleUndo(row)"
          >
            撤销
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getAlertActions, confirmAlertAction, undoAlertAction } from '@/api/bi/alert';
import { ElMessage, ElMessageBox } from 'element-plus';

const alerts = ref<AlertAction[]>([]);

const fetchAlerts = async () => {
  const response = await getAlertActions({ page: 1, size: 20 });
  alerts.value = response.data.data.records;
};

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    PENDING: 'warning',
    PROCESSING: 'primary',
    DONE: 'success',
    UNDO: 'info'
  };
  return map[status] || 'info';
};

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    PENDING: '待处理',
    PROCESSING: '处理中',
    DONE: '已完成',
    UNDO: '已撤销'
  };
  return map[status] || status;
};

const handleConfirm = async (row: AlertAction) => {
  try {
    await ElMessageBox.prompt('请输入处理备注', '确认处置', {
      confirmButtonText: '确认',
      cancelButtonText: '取消'
    }).then(async ({ value }) => {
      await confirmAlertAction(row.id, value);
      ElMessage.success('处置已确认');
      fetchAlerts();
    });
  } catch {
    // 取消
  }
};

const handleUndo = async (row: AlertAction) => {
  try {
    await ElMessageBox.prompt('请输入撤销原因', '撤销处置', {
      confirmButtonText: '确认',
      cancelButtonText: '取消'
    }).then(async ({ value }) => {
      await undoAlertAction(row.id, value);
      ElMessage.success('处置已撤销');
      fetchAlerts();
    });
  } catch {
    // 取消
  }
};

onMounted(() => {
  fetchAlerts();
});
</script>
```

## 6. 附录

### 6.1 相关文档
- [实时数据功能说明](./realtime-data-guide.md)
- [预警规则配置指南](./alert-rules-config.md)
- [WebSocket 接入文档](./websocket-guide.md)

### 6.2 错误码汇总

| 错误码 | HTTP 状态码 | 说明 |
|--------|------------|------|
| 200 | 200 | 成功 |
| 400 | 400 | 请求参数错误 |
| 401 | 401 | 未授权（Token 无效或过期） |
| 403 | 403 | 无权限 |
| 404 | 404 | 资源不存在 |
| 500 | 500 | 服务器内部错误 |

### 6.3 变更记录
| 版本 | 日期 | 变更内容 | 作者 |
|------|------|----------|------|
| v1.0 | 2026-04-27 | 初始版本 | - |
