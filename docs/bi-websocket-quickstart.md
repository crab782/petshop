# BI WebSocket 快速启动指南

## 快速开始

### 1. 后端配置

#### 添加依赖（如需要）

在 `pom.xml` 中添加以下依赖（如果尚未包含）：

```xml
<dependencies>
    <!-- WebSocket -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-websocket</artifactId>
    </dependency>
    
    <!-- SockJS -->
    <dependency>
        <groupId>org.webjars</groupId>
        <artifactId>sockjs-client</artifactId>
        <version>1.5.1</version>
    </dependency>
    
    <!-- STOMP -->
    <dependency>
        <groupId>org.webjars</groupId>
        <artifactId>stomp-websocket</artifactId>
        <version>2.3.4</version>
    </dependency>
</dependencies>
```

#### 配置文件

在 `application.yml` 中添加：

```yaml
bi:
  push:
    enabled: true
    metrics-interval: 5000
    region-data-interval: 10000
    ranking-interval: 30000
    max-connections: 500
    heartbeat-timeout: 60000
    max-messages-per-second: 10
```

### 2. 启动后端

```bash
cd e:\g\petshop
./mvnw spring-boot:run
```

启动后，WebSocket 端点将在 `ws://localhost:8080/ws/bi` 可用。

### 3. 前端配置

#### 安装依赖

```bash
cd petshop-vue
npm install sockjs-client stompjs echarts
```

#### 使用示例组件

在管理端页面中使用 BI 仪表盘组件：

```vue
<template>
  <div>
    <BiDashboard />
  </div>
</template>

<script setup>
import BiDashboard from '@/views/admin/bi-dashboard/index.vue';
</script>
```

### 4. 启动前端

```bash
cd petshop-vue
npm run dev
```

前端开发服务器将在 `http://localhost:5173` 启动。

## 测试连接

### 方法 1：使用浏览器控制台

打开浏览器控制台，执行以下 JavaScript 代码：

```javascript
// 创建连接
const socket = new SockJS('/ws/bi');
const stompClient = Stomp.over(socket);

// 连接
stompClient.connect({
  'Authorization': 'Bearer YOUR_TOKEN_HERE'
}, () => {
  console.log('✓ 已连接');
  
  // 订阅指标
  stompClient.subscribe('/topic/metrics', (message) => {
    console.log('收到指标:', JSON.parse(message.body));
  });
  
  // 订阅警报
  stompClient.subscribe('/topic/alerts', (message) => {
    console.log('收到警报:', JSON.parse(message.body));
  });
});
```

### 方法 2：使用 Vue 组件

访问 `http://localhost:5173/admin/bi-dashboard` 查看实时数据仪表盘。

### 方法 3：使用 Postman 或其他 WebSocket 客户端

1. 打开 WebSocket 客户端
2. 连接到 `ws://localhost:8080/ws/bi`
3. 在 Header 中添加 `Authorization: Bearer YOUR_TOKEN`
4. 发送 STOMP CONNECT 帧
5. 发送 SUBSCRIBE 帧订阅 Topic

## 验证功能

### 1. 检查核心指标推送（每 5 秒）

打开浏览器控制台，应该看到类似输出：

```
收到指标：{
  "timestamp": "14:30:00",
  "totalUsers": 1500,
  "totalMerchants": 85,
  "todayAppointments": 120,
  "todayOrders": 250,
  "todayRevenue": 15000.00
}
```

### 2. 检查警报推送

当预约量超过 100 或订单量超过 200 时，将收到警报：

```
收到警报：{
  "title": "预约量激增警告",
  "alertLevel": "WARNING",
  "message": "今日预约量达到 120 单，可能超出服务能力"
}
```

### 3. 检查区域数据推送（每 10 秒）

```
收到区域数据：{
  "regionDistribution": {
    "北京": 25,
    "上海": 20
  },
  "topRegions": [...]
}
```

### 4. 检查排行榜推送（每 30 秒）

```
收到排行榜：[
  {
    "merchantId": 1,
    "merchantName": "宠爱之家",
    "orderCount": 150,
    "revenue": 25000.00
  }
]
```

## 常见问题排查

### 1. 连接失败

**错误**: `WebSocket connection failed`

**解决方法**:
- 检查后端是否启动
- 检查端口 8080 是否被占用
- 检查 JWT Token 是否有效
- 检查 CORS 配置

### 2. 认证失败

**错误**: `Access denied` 或 `401 Unauthorized`

**解决方法**:
- 确保 Token 有效且未过期
- 检查 Token 格式是否正确（Bearer + 空格 + Token）
- 尝试在 URL 参数中传递 Token：`/ws/bi?token=YOUR_TOKEN`

### 3. 收不到消息

**错误**: 连接成功但收不到推送

**解决方法**:
- 检查是否正确订阅 Topic
- 检查数据库中是否有数据
- 查看后端日志是否有错误
- 检查定时任务是否执行

### 4. 前端依赖问题

**错误**: `Cannot find module 'sockjs-client'`

**解决方法**:
```bash
npm install sockjs-client stompjs echarts --save
```

## 监控和调试

### 1. 后端日志

在 `application.yml` 中配置日志级别：

```yaml
logging:
  level:
    com.petshop.bi: DEBUG
    org.springframework.web.socket: DEBUG
```

### 2. 前端调试

在浏览器控制台中：

```javascript
// 查看连接状态
console.log(biWebSocketClient.isConnected());

// 查看订阅数量
console.log(biWebSocketClient.getSubscriptionCount());

// 手动断开并重连
biWebSocketClient.disconnect();
biWebSocketClient.connect(token);
```

### 3. 查看活跃连接

在后端代码中注入 `BiWebSocketManager`：

```java
@Autowired
private BiWebSocketManager biWebSocketManager;

// 获取当前连接数
int connections = biWebSocketManager.getActiveConnectionCount();
```

## 性能测试

### 使用 Apache JMeter

1. 下载并安装 JMeter
2. 添加 WebSocket Sampler 插件
3. 配置连接：
   - Server: localhost
   - Port: 8080
   - Path: /ws/bi
4. 添加认证 Header
5. 设置并发用户数（建议从 10 开始）
6. 运行测试并监控性能

## 生产部署注意事项

### 1. 安全配置

- 使用 WSS（WebSocket over SSL）
- 配置防火墙规则
- 实施更严格的速率限制
- 定期更新 JWT 密钥

### 2. 性能优化

- 使用 Redis 作为消息 broker（替代 Simple Broker）
- 配置负载均衡
- 实施连接池
- 监控服务器资源

### 3. 高可用

- 部署多个后端实例
- 配置会话粘滞（Sticky Sessions）
- 实施健康检查
- 配置自动故障转移

## 下一步

完成快速启动后，建议：

1. 阅读 [完整开发指南](./bi-websocket-guide.md)
2. 查看 [实现总结](./bi-websocket-implementation-summary.md)
3. 根据业务需求定制推送内容
4. 实现前端数据可视化
5. 添加自定义警报规则

## 技术支持

如有问题，请：

1. 查看项目文档
2. 检查后端和前端日志
3. 参考 Spring WebSocket 官方文档
4. 联系开发团队

祝使用愉快！
