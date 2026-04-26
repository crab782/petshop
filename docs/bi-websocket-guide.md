# BI WebSocket 实时推送功能

## 功能概述

BI WebSocket 实时推送功能基于 Spring WebSocket + STOMP 协议实现，支持向管理端、商家端和用户端实时推送业务指标、警报信息、区域数据和排行榜数据。

## 技术特性

- **实时推送**: 基于 WebSocket 实现全双工通信，推送延迟 < 1 秒
- **高并发**: 支持 100+ 并发连接
- **消息过滤**: 支持按用户角色过滤消息
- **速率限制**: 每连接每秒最多处理 10 条消息
- **心跳检测**: 60 秒超时自动断开
- **认证授权**: 基于 JWT 的 WebSocket 认证

## 目录结构

```
src/main/java/com/petshop/bi/
├── config/
│   ├── WebSocketConfig.java          # WebSocket 配置
│   ├── BiWebSocketManager.java       # 连接管理器
│   └── BiPushProperties.java         # 推送配置属性
├── entity/
│   ├── BiMessage.java                # 消息实体
│   └── BiAlert.java                  # 警报实体
├── handler/
│   └── BiWebSocketHandler.java       # WebSocket 处理器
├── interceptor/
│   └── BiAuthInterceptor.java        # 认证拦截器
├── broker/
│   └── BiMessageBroker.java          # 消息代理
├── service/
│   ├── BiPushService.java            # 推送服务接口
│   └── impl/
│       └── BiPushServiceImpl.java    # 推送服务实现
└── schedule/
    └── BiPushSchedule.java           # 定时推送任务
```

## 配置说明

### 1. 应用配置 (application.yml)

```yaml
bi:
  push:
    enabled: true                    # 是否启用推送
    metrics-interval: 5000           # 核心指标推送间隔 (毫秒)
    region-data-interval: 10000      # 区域数据推送间隔 (毫秒)
    ranking-interval: 30000          # 排行榜推送间隔 (毫秒)
    max-connections: 500             # 最大连接数
    heartbeat-timeout: 60000         # 心跳超时时间 (毫秒)
    max-messages-per-second: 10      # 每秒最大消息数
```

### 2. WebSocket 端点

- **URL**: `ws://localhost:8080/ws/bi`
- **认证**: 通过 Authorization Header 或 token 参数传递 JWT
- **协议**: STOMP over WebSocket

## 使用方法

### 前端连接示例 (JavaScript)

```javascript
// 1. 创建 WebSocket 连接
const socket = new SockJS('/ws/bi');
const stompClient = Stomp.over(socket);

// 2. 连接并认证
stompClient.connect({
  'Authorization': 'Bearer ' + token
}, () => {
  console.log('已连接到 BI WebSocket');
  
  // 3. 订阅消息
  stompClient.subscribe('/topic/metrics', (message) => {
    const data = JSON.parse(message.body);
    console.log('收到核心指标:', data);
  });
  
  stompClient.subscribe('/topic/alerts', (message) => {
    const alert = JSON.parse(message.body);
    console.log('收到警报:', alert);
  });
  
  stompClient.subscribe('/topic/region-data', (message) => {
    const data = JSON.parse(message.body);
    console.log('收到区域数据:', data);
  });
  
  stompClient.subscribe('/topic/ranking', (message) => {
    const data = JSON.parse(message.body);
    console.log('收到排行榜:', data);
  });
}, (error) => {
  console.error('连接失败:', error);
});

// 4. 发送心跳
setInterval(() => {
  if (stompClient.connected) {
    stompClient.send('', {}, 'PING');
  }
}, 25000);
```

### Vue 3 组合式 API 示例

```vue
<template>
  <div class="bi-dashboard">
    <div v-if="connected">
      <h3>核心指标</h3>
      <div>{{ metrics.todayRevenue }}</div>
    </div>
    <div v-else>未连接</div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';

const connected = ref(false);
const metrics = ref({});
const stompClient = ref(null);

onMounted(() => {
  connect();
});

onUnmounted(() => {
  disconnect();
});

function connect() {
  const socket = new SockJS('/ws/bi');
  stompClient.value = Stomp.over(socket);
  
  const token = localStorage.getItem('token');
  stompClient.value.connect({
    'Authorization': 'Bearer ' + token
  }, () => {
    connected.value = true;
    
    stompClient.value.subscribe('/topic/metrics', (message) => {
      metrics.value = JSON.parse(message.body);
    });
  });
}

function disconnect() {
  if (stompClient.value) {
    stompClient.value.disconnect();
    connected.value = false;
  }
}
</script>
```

## 消息格式

### 核心指标消息

```json
{
  "type": "/topic/metrics",
  "timestamp": "2026-04-26 10:30:00",
  "data": {
    "timestamp": "10:30:00",
    "totalUsers": 1500,
    "totalMerchants": 85,
    "todayAppointments": 120,
    "todayOrders": 250,
    "todayRevenue": 15000.00,
    "appointmentRevenue": 8000.00,
    "productRevenue": 7000.00
  }
}
```

### 警报消息

```json
{
  "type": "/topic/alerts/warning",
  "timestamp": "2026-04-26 10:30:00",
  "data": {
    "id": 1,
    "alertType": "APPOINTMENT_SURGE",
    "alertLevel": "WARNING",
    "title": "预约量激增警告",
    "message": "今日预约量达到 120 单，可能超出服务能力",
    "metricName": "todayAppointments",
    "currentValue": 120,
    "thresholdValue": 100,
    "triggerTime": "2026-04-26T10:30:00",
    "isHandled": false
  }
}
```

### 区域数据消息

```json
{
  "type": "/topic/region-data",
  "timestamp": "2026-04-26 10:30:00",
  "data": {
    "timestamp": "10:30:00",
    "regionDistribution": {
      "北京": 25,
      "上海": 20,
      "广州": 15,
      "深圳": 18
    },
    "totalRegions": 4,
    "topRegions": [
      {"name": "北京", "count": 25},
      {"name": "上海", "count": 20},
      {"name": "深圳", "count": 18}
    ]
  }
}
```

### 排行榜消息

```json
{
  "type": "/topic/ranking",
  "timestamp": "2026-04-26 10:30:00",
  "data": [
    {
      "merchantId": 1,
      "merchantName": "宠爱之家",
      "orderCount": 150,
      "revenue": 25000.00
    },
    {
      "merchantId": 2,
      "merchantName": "宠物乐园",
      "orderCount": 120,
      "revenue": 20000.00
    }
  ]
}
```

## 推送策略

### 1. 核心指标推送 (每 5 秒)
- 总用户数
- 总商家数
- 今日预约数
- 今日订单数
- 今日营收
- 预约收入
- 商品收入

### 2. 警报推送 (实时)
- 预约量激增 (>100 单)
- 订单量激增 (>200 单)
- 其他业务异常

### 3. 区域数据推送 (每 10 秒)
- 商家区域分布
- 区域 TOP10 排名

### 4. 排行榜推送 (每 30 秒)
- 商家订单量排行
- 服务销量排行

## 认证与授权

### JWT 认证流程

1. 前端获取 JWT Token（通过登录接口）
2. 连接 WebSocket 时在 Header 中携带 Token
3. BiAuthInterceptor 验证 Token 有效性
4. 验证通过后建立连接，失败则拒绝连接

### 角色权限

- **ADMIN**: 可接收所有消息，包括管理警报
- **MERCHANT**: 可接收公共消息和自己的店铺数据
- **USER**: 可接收公共消息和自己的订单数据

## 性能优化

### 1. 连接管理
- 使用 ConcurrentHashMap 存储活跃连接
- 定期清理不活跃连接（30 秒间隔）
- 心跳检测超时自动断开（60 秒）

### 2. 消息速率限制
- 每连接每秒最多 10 条消息
- 使用滑动窗口算法实现限流
- 超限消息直接丢弃并记录日志

### 3. 异步消息发送
- 使用@Async 异步发送消息
- 配置专用线程池（核心 10 线程，最大 100 线程）
- 避免阻塞主线程

## 监控与日志

### 连接监控

```java
@Autowired
private BiWebSocketManager biWebSocketManager;

// 获取当前连接数
int connections = biWebSocketManager.getActiveConnectionCount();

// 检查是否达到连接限制
boolean isLimited = biWebSocketManager.isConnectionLimitReached();
```

### 日志级别

- **INFO**: 连接建立/断开、警报推送
- **DEBUG**: 消息推送详情
- **WARN**: 速率限制、心跳超时
- **ERROR**: 推送失败、认证失败

## 常见问题

### 1. 连接失败
- 检查 JWT Token 是否有效
- 检查 WebSocket 端点 URL 是否正确
- 检查 CORS 配置是否允许跨域

### 2. 消息接收不到
- 确认订阅的 Topic 是否正确
- 确认消息格式是否匹配
- 检查网络连接是否稳定

### 3. 性能问题
- 检查并发连接数是否超过限制
- 检查消息速率是否过高
- 考虑增加线程池大小

## 扩展功能

### 1. 添加新的推送类型

```java
// 在 BiPushService 中添加方法
void pushCustomData(Object data);

// 在 BiPushServiceImpl 中实现
@Override
public void pushCustomData(Object data) {
    biMessageBroker.broadcast("/topic/custom", data);
}

// 在 BiPushSchedule 中定时调用
@Scheduled(fixedRate = 60000)
public void pushCustomData() {
    // 准备数据
    biPushService.pushCustomData(data);
}
```

### 2. 添加新的警报类型

```java
BiAlert alert = BiAlert.builder()
    .alertType("CUSTOM_ALERT")
    .alertLevel("WARNING")
    .title("自定义警报")
    .message("警报内容")
    .metricName("custom_metric")
    .currentValue(100)
    .thresholdValue(80)
    .triggerTime(LocalDateTime.now())
    .isHandled(false)
    .build();

biPushService.pushAlert(alert);
```

## 测试建议

### 1. 单元测试
- 测试 BiMessageBroker 的消息发送
- 测试 BiPushServiceImpl 的推送逻辑
- 测试 BiAuthInterceptor 的认证逻辑

### 2. 压力测试
- 使用 Apache JMeter 进行 WebSocket 压力测试
- 测试 100+ 并发连接的性能
- 测试消息延迟和吞吐量

### 3. 集成测试
- 测试前后端 WebSocket 集成
- 测试消息订阅和推送
- 测试认证和授权流程

## 参考资料

- [Spring WebSocket 官方文档](https://docs.spring.io/spring-framework/docs/current/reference/html/web.html#websocket)
- [STOMP 协议规范](https://stomp.github.io/)
- [SockJS GitHub](https://github.com/sockjs/sockjs-client)
