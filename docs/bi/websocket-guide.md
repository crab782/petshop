# WebSocket 接入文档

## 1. WebSocket 端点说明

### 1.1 端点信息

| 配置项 | 值 |
|--------|-----|
| **WebSocket 端点** | `/ws/bi` |
| **协议** | STOMP over WebSocket |
| **认证方式** | JWT Token（通过 query 参数传递） |
| **心跳间隔** | 30 秒 |
| **重连策略** | 指数退避（1s, 2s, 4s, 8s, 16s, 30s） |
| **消息格式** | JSON |

### 1.2 连接 URL

**开发环境**：
```
ws://localhost:5173/ws/bi?token=<JWT_TOKEN>
```

**生产环境**：
```
wss://api.pet-service.com/ws/bi?token=<JWT_TOKEN>
```

### 1.3 后端配置

**WebSocket 配置类**：
```java
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // 注册 WebSocket 端点
        registry.addEndpoint("/ws/bi")
                .setAllowedOriginPatterns("*")
                .withSockJS()  // 支持 SockJS 回退
                .setHeartbeatTime(30000);  // 心跳时间 30 秒
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // 启用简单的消息代理
        registry.enableSimpleBroker(
            "/topic/realtime",    // 实时数据主题
            "/topic/alerts",      // 预警通知主题
            "/topic/regions",     // 地域数据主题
            "/topic/merchants"    // 商户数据主题
        );
        
        // 设置应用端点前缀
        registry.setApplicationDestinationPrefixes("/app");
        
        // 设置用户端点前缀
        registry.setUserDestinationPrefix("/user");
    }
    
    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new JwtChannelInterceptor());
    }
}
```

**JWT 认证拦截器**：
```java
@Component
public class JwtChannelInterceptor implements ChannelInterceptor {
    
    @Autowired
    private JwtTokenProvider tokenProvider;
    
    @Override
    public Message<?> preSend(Message<?> message, Channel channel) {
        if (message instanceof StompHeaderAccessor accessor) {
            // 从 query 参数获取 token
            String token = accessor.getFirstNativeHeader("token");
            
            if (StringUtils.hasText(token) && tokenProvider.validateToken(token)) {
                Authentication auth = tokenProvider.getAuthentication(token);
                SecurityContextHolder.getContext().setAuthentication(auth);
            } else {
                throw new AuthenticationException("Invalid token") {};
            }
        }
        return message;
    }
}
```

## 2. 连接建立流程

### 2.1 连接时序图

```
前端                         WebSocket 服务端                      业务服务
  │                              │                                   │
  │  1. 获取 JWT Token           │                                   │
  │  ─────────────────────────>  │                                   │
  │                              │                                   │
  │  2. 建立 WebSocket 连接      │                                   │
  │     (携带 token)             │                                   │
  │  ─────────────────────────>  │                                   │
  │                              │  3. 验证 Token                     │
  │                              │  ─────────────────────────────>   │
  │                              │                                   │
  │                              │  4. 返回认证结果                   │
  │                              │  <─────────────────────────────   │
  │                              │                                   │
  │  5. 连接成功                 │                                   │
  │  <─────────────────────────  │                                   │
  │                              │                                   │
  │  6. 订阅主题                 │                                   │
  │  ─────────────────────────>  │                                   │
  │                              │  7. 确认订阅                      │
  │                              │  ─────────────────────────────>   │
  │                              │                                   │
  │  8. 接收推送数据             │                                   │
  │  <─────────────────────────  │                                   │
  │                              │  9. 定时推送 (5 秒/次)              │
  │                              │  <─────────────────────────────   │
  │                              │                                   │
```

### 2.2 连接步骤

#### 步骤 1：获取 JWT Token

通过登录接口获取 Token：
```javascript
// 调用登录接口
const loginResponse = await api.post('/api/auth/login', {
  username: 'admin',
  password: 'password123'
});

const token = loginResponse.data.token;
```

#### 步骤 2：建立 WebSocket 连接

```javascript
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';

class WebSocketClient {
  constructor() {
    this.client = null;
    this.connected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 6;
    this.reconnectDelays = [1000, 2000, 4000, 8000, 16000, 30000];
  }
  
  /**
   * 连接 WebSocket
   */
  connect(token) {
    const socket = new SockJS('/ws/bi');
    this.client = Stomp.over(socket);
    
    // 配置心跳
    this.client.heartbeat.outgoing = 30000;  // 发送心跳间隔
    this.client.heartbeat.incoming = 30000;  // 接收心跳间隔
    
    // 连接头信息
    const headers = {
      token: token
    };
    
    this.client.connect(headers, 
      () => this.onConnected(),
      (error) => this.onConnectionError(error)
    );
  }
  
  /**
   * 连接成功回调
   */
  onConnected() {
    console.log('WebSocket 连接成功');
    this.connected = true;
    this.reconnectAttempts = 0;
    
    // 订阅主题
    this.subscribeTopics();
    
    // 触发连接成功事件
    this.emit('connected');
  }
  
  /**
   * 连接失败回调
   */
  onConnectionError(error) {
    console.error('WebSocket 连接失败:', error);
    this.connected = false;
    
    // 尝试重连
    this.scheduleReconnect();
  }
  
  /**
   * 安排重连
   */
  scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('达到最大重连次数');
      this.emit('maxReconnectAttemptsReached');
      return;
    }
    
    const delay = this.reconnectDelays[this.reconnectAttempts];
    console.log(`${delay / 1000}秒后尝试重连...`);
    
    setTimeout(() => {
      this.reconnectAttempts++;
      console.log(`第${this.reconnectAttempts}次重连`);
      this.connect(this.token);
    }, delay);
  }
}
```

## 3. 消息格式说明（STOMP 协议）

### 3.1 STOMP 帧结构

```
COMMAND
header1:value1
header2:value2

body^@
```

### 3.2 常用命令

| 命令 | 方向 | 说明 |
|------|------|------|
| CONNECT | 客户端→服务端 | 建立连接 |
| CONNECTED | 服务端→客户端 | 连接成功 |
| SUBSCRIBE | 客户端→服务端 | 订阅主题 |
| MESSAGE | 服务端→客户端 | 推送消息 |
| UNSUBSCRIBE | 客户端→服务端 | 取消订阅 |
| DISCONNECT | 客户端→服务端 | 断开连接 |
| ERROR | 服务端→客户端 | 错误通知 |

### 3.3 消息格式示例

#### 3.3.1 订阅消息

```javascript
// 订阅实时数据主题
client.subscribe('/topic/realtime', (message) => {
  const data = JSON.parse(message.body);
  console.log('收到实时数据:', data);
});
```

**STOMP 帧**：
```
SUBSCRIBE
id:sub-0
destination:/topic/realtime

^@
```

#### 3.3.2 推送消息

**服务端推送格式**：
```json
{
  "type": "REALTIME_METRICS",
  "timestamp": 1714204800000,
  "data": {
    "gmv": 125000.50,
    "orderCount": 1234,
    "activeMerchants": 567,
    "userRetention": 0.68
  }
}
```

**STOMP 帧**：
```
MESSAGE
destination:/topic/realtime
message-id:msg-001
content-type:application/json
timestamp:1714204800000

{"type":"REALTIME_METRICS","timestamp":1714204800000,"data":{...}}^@
```

### 3.4 消息类型定义

```typescript
// 消息类型枚举
enum MessageType {
  REALTIME_METRICS = 'REALTIME_METRICS',      // 实时指标
  REALTIME_GMV = 'REALTIME_GMV',              // 实时 GMV
  REALTIME_ORDERS = 'REALTIME_ORDERS',        // 实时订单
  REALTIME_MERCHANTS = 'REALTIME_MERCHANTS',  // 实时商户
  REALTIME_USERS = 'REALTIME_USERS',          // 实时用户
  ALERT_TRIGGERED = 'ALERT_TRIGGERED',        // 预警触发
  REGION_UPDATE = 'REGION_UPDATE',            // 地域更新
  MERCHANT_WEIGHT_CHANGE = 'MERCHANT_WEIGHT_CHANGE'  // 商户权重变更
}

// 通用消息结构
interface WebSocketMessage<T> {
  type: MessageType;
  timestamp: number;
  data: T;
}
```

## 4. 订阅主题列表

### 4.1 主题分类

```
订阅主题
├── /topic/realtime          # 实时数据
│   ├── 实时指标
│   ├── 实时 GMV
│   ├── 实时订单
│   ├── 实时商户
│   └── 实时用户
├── /topic/alerts            # 预警通知
│   ├── 预警触发
│   ├── 预警处置
│   └── 预警升级
├── /topic/regions           # 地域数据
│   ├── 地域统计
│   ├── 地域异常
│   └── 热力图数据
└── /topic/merchants         # 商户数据
    ├── 权重变更
    ├── 状态变更
    └── 违规通知
```

### 4.2 主题详细说明

#### 4.2.1 /topic/realtime - 实时数据主题

**订阅内容**：
- 核心指标（GMV、订单量、活跃商户、用户留存）
- 更新频率：5 秒/次

**消息格式**：
```json
{
  "type": "REALTIME_METRICS",
  "timestamp": 1714204800000,
  "data": {
    "gmv": {
      "today": 125000.50,
      "yesterday": 98000.00,
      "growth": 27.55
    },
    "orders": {
      "today": 1234,
      "yesterday": 1100,
      "growth": 12.18
    },
    "activeMerchants": {
      "current": 567,
      "yesterday": 520,
      "growth": 9.04
    },
    "userRetention": {
      "daily": 0.68,
      "weekly": 0.45,
      "monthly": 0.32
    }
  }
}
```

#### 4.2.2 /topic/alerts - 预警通知主题

**订阅内容**：
- 预警触发通知
- 预警处置通知
- 预警升级通知

**消息格式**：
```json
{
  "type": "ALERT_TRIGGERED",
  "timestamp": 1714204800000,
  "data": {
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
    "triggerTime": "2026-04-27 10:30:00",
    "handleUrl": "/admin/bi/alerts/ALT-20260427-001"
  }
}
```

#### 4.2.3 /topic/regions - 地域数据主题

**订阅内容**：
- 各省市订单统计
- 地域异常检测
- 热力图数据

**消息格式**：
```json
{
  "type": "REGION_UPDATE",
  "timestamp": 1714204800000,
  "data": {
    "regions": [
      {
        "code": "110000",
        "name": "北京市",
        "orderCount": 256,
        "gmv": 45000.00,
        "userCount": 189,
        "merchantCount": 45
      },
      {
        "code": "310000",
        "name": "上海市",
        "orderCount": 312,
        "gmv": 52000.00,
        "userCount": 234,
        "merchantCount": 56
      }
    ],
    "anomalies": [
      {
        "regionCode": "440000",
        "regionName": "广东省",
        "anomalyType": "SURGE",
        "changeRate": 350.5,
        "description": "订单量激增 350.5%"
      }
    ]
  }
}
```

#### 4.2.4 /topic/merchants - 商户数据主题

**订阅内容**：
- 商户权重变更
- 商户状态变更
- 商户违规通知

**消息格式**：
```json
{
  "type": "MERCHANT_WEIGHT_CHANGE",
  "timestamp": 1714204800000,
  "data": {
    "merchantId": 1001,
    "merchantName": "XX 宠物店",
    "previousWeight": 100,
    "currentWeight": 50,
    "changeReason": "投诉率超标",
    "changeTime": "2026-04-27 10:30:00",
    "expectedRecoverTime": "2026-05-04 10:30:00"
  }
}
```

### 4.3 订阅示例代码

```javascript
class BIWebSocketClient extends WebSocketClient {
  
  /**
   * 订阅所有主题
   */
  subscribeTopics() {
    this.subscribeRealtimeMetrics();
    this.subscribeAlerts();
    this.subscribeRegions();
    this.subscribeMerchants();
  }
  
  /**
   * 订阅实时指标
   */
  subscribeRealtimeMetrics() {
    this.client.subscribe('/topic/realtime', (message) => {
      const data = JSON.parse(message.body);
      
      switch (data.type) {
        case 'REALTIME_METRICS':
          this.handleRealtimeMetrics(data.data);
          break;
        case 'REALTIME_GMV':
          this.handleRealtimeGmv(data.data);
          break;
        case 'REALTIME_ORDERS':
          this.handleRealtimeOrders(data.data);
          break;
      }
    });
  }
  
  /**
   * 订阅预警通知
   */
  subscribeAlerts() {
    this.client.subscribe('/topic/alerts', (message) => {
      const data = JSON.parse(message.body);
      
      if (data.type === 'ALERT_TRIGGERED') {
        this.handleAlertTriggered(data.data);
      }
    });
  }
  
  /**
   * 订阅地域数据
   */
  subscribeRegions() {
    this.client.subscribe('/topic/regions', (message) => {
      const data = JSON.parse(message.body);
      
      if (data.type === 'REGION_UPDATE') {
        this.handleRegionUpdate(data.data);
      }
    });
  }
  
  /**
   * 订阅商户数据
   */
  subscribeMerchants() {
    this.client.subscribe('/topic/merchants', (message) => {
      const data = JSON.parse(message.body);
      
      if (data.type === 'MERCHANT_WEIGHT_CHANGE') {
        this.handleMerchantWeightChange(data.data);
      }
    });
  }
  
  // 消息处理回调
  handleRealtimeMetrics(data) {
    console.log('实时更新:', data);
    // 更新 Vuex/Pinia 状态
    this.store.commit('bi/updateMetrics', data);
  }
  
  handleAlertTriggered(alert) {
    console.log('预警触发:', alert);
    // 显示通知
    this.$notify({
      title: '预警通知',
      message: `${alert.ruleName} - ${alert.targetName}`,
      type: alert.alertLevel.toLowerCase(),
      duration: 5000
    });
    // 播放提示音
    this.playAlertSound();
  }
  
  handleRegionUpdate(data) {
    console.log('地域更新:', data);
    // 更新热力图
    this.updateHeatmap(data.regions);
  }
  
  handleMerchantWeightChange(data) {
    console.log('商户权重变更:', data);
    // 更新商户列表
    this.store.commit('merchant/updateWeight', data);
  }
}
```

## 5. 前端接入示例代码

### 5.1 Vue 3 + TypeScript 示例

#### 5.1.1 Composable 封装

```typescript
// composables/useBIWebSocket.ts
import { ref, onMounted, onUnmounted } from 'vue';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import { useAuthStore } from '@/stores/auth';
import { useBIStore } from '@/stores/bi';

interface WebSocketMessage<T> {
  type: string;
  timestamp: number;
  data: T;
}

interface RealtimeMetrics {
  gmv: {
    today: number;
    yesterday: number;
    growth: number;
  };
  orders: {
    today: number;
    yesterday: number;
    growth: number;
  };
  activeMerchants: {
    current: number;
    yesterday: number;
    growth: number;
  };
  userRetention: {
    daily: number;
    weekly: number;
    monthly: number;
  };
}

interface AlertData {
  alertId: string;
  ruleCode: string;
  ruleName: string;
  alertLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  targetType: string;
  targetName: string;
  currentValue: number;
  threshold: number;
  autoAction: string;
}

export function useBIWebSocket() {
  const authStore = useAuthStore();
  const biStore = useBIStore();
  
  const connected = ref(false);
  const reconnecting = ref(false);
  const lastMessageTime = ref<number | null>(null);
  
  let client: Stomp.Client | null = null;
  let reconnectAttempts = 0;
  const maxReconnectAttempts = 6;
  const reconnectDelays = [1000, 2000, 4000, 8000, 16000, 30000];
  
  /**
   * 连接 WebSocket
   */
  const connect = () => {
    const token = authStore.token;
    if (!token) {
      console.error('未获取到 Token');
      return;
    }
    
    const socket = new SockJS('/ws/bi');
    client = Stomp.over(socket);
    
    client.heartbeat.outgoing = 30000;
    client.heartbeat.incoming = 30000;
    
    client.connect({ token }, 
      onConnected,
      onConnectionError
    );
  };
  
  /**
   * 连接成功
   */
  const onConnected = () => {
    console.log('WebSocket 连接成功');
    connected.value = true;
    reconnecting.value = false;
    reconnectAttempts = 0;
    
    subscribeTopics();
  };
  
  /**
   * 连接失败
   */
  const onConnectionError = (error: any) => {
    console.error('WebSocket 连接失败:', error);
    connected.value = false;
    
    scheduleReconnect();
  };
  
  /**
   * 安排重连
   */
  const scheduleReconnect = () => {
    if (reconnectAttempts >= maxReconnectAttempts) {
      console.error('达到最大重连次数');
      reconnecting.value = false;
      return;
    }
    
    reconnecting.value = true;
    const delay = reconnectDelays[reconnectAttempts];
    
    console.log(`${delay / 1000}秒后尝试第${reconnectAttempts + 1}次重连`);
    
    setTimeout(() => {
      reconnectAttempts++;
      connect();
    }, delay);
  };
  
  /**
   * 订阅主题
   */
  const subscribeTopics = () => {
    if (!client) return;
    
    // 订阅实时指标
    client.subscribe('/topic/realtime', (message) => {
      const data = JSON.parse(message.body) as WebSocketMessage<RealtimeMetrics>;
      lastMessageTime.value = data.timestamp;
      biStore.updateMetrics(data.data);
    });
    
    // 订阅预警通知
    client.subscribe('/topic/alerts', (message) => {
      const data = JSON.parse(message.body) as WebSocketMessage<AlertData>;
      biStore.addAlert(data.data);
      
      // 显示通知
      ElNotification({
        title: '预警通知',
        message: `${data.data.ruleName} - ${data.data.targetName}`,
        type: data.data.alertLevel.toLowerCase(),
        duration: 5000,
        position: 'bottom-right'
      });
    });
    
    // 订阅地域数据
    client.subscribe('/topic/regions', (message) => {
      const data = JSON.parse(message.body);
      biStore.updateRegionData(data.data);
    });
    
    // 订阅商户数据
    client.subscribe('/topic/merchants', (message) => {
      const data = JSON.parse(message.body);
      biStore.updateMerchantData(data.data);
    });
  };
  
  /**
   * 断开连接
   */
  const disconnect = () => {
    if (client) {
      client.disconnect(() => {
        console.log('WebSocket 已断开');
        connected.value = false;
      });
      client = null;
    }
  };
  
  /**
   * 手动重连
   */
  const reconnect = () => {
    reconnectAttempts = 0;
    disconnect();
    setTimeout(connect, 1000);
  };
  
  onMounted(() => {
    connect();
  });
  
  onUnmounted(() => {
    disconnect();
  });
  
  return {
    connected,
    reconnecting,
    lastMessageTime,
    reconnect,
    disconnect
  };
}
```

#### 5.1.2 组件使用示例

```vue
<!-- views/admin/bi/RealtimeDashboard.vue -->
<template>
  <div class="realtime-dashboard">
    <!-- 连接状态 -->
    <div class="connection-status">
      <el-tag :type="connected ? 'success' : 'danger'">
        <el-icon v-if="connected"><Connection /></el-icon>
        <el-icon v-else><Disconnected /></el-icon>
        {{ connected ? '已连接' : '未连接' }}
      </el-tag>
      <el-tag v-if="reconnecting" type="warning">
        <el-icon><Loading /></el-icon>
        重连中...
      </el-tag>
      <span class="last-update">
        最后更新：{{ lastUpdateTime }}
      </span>
    </div>
    
    <!-- 核心指标看板 -->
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
    
    <!-- 预警列表 -->
    <AlertList :alerts="alerts" />
    
    <!-- 地域热力图 -->
    <RegionHeatmap :regions="regionData" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useBIStore } from '@/stores/bi';
import { useBIWebSocket } from '@/composables/useBIWebSocket';
import MetricCard from '@/components/bi/MetricCard.vue';
import AlertList from '@/components/bi/AlertList.vue';
import RegionHeatmap from '@/components/bi/RegionHeatmap.vue';
import { Connection, Disconnected, Loading } from '@element-plus/icons-vue';
import { ElNotification } from 'element-plus';

const biStore = useBIStore();

// 使用 WebSocket
const { connected, reconnecting, lastMessageTime } = useBIWebSocket();

// 计算属性
const metrics = computed(() => biStore.realtimeMetrics);
const alerts = computed(() => biStore.alerts);
const regionData = computed(() => biStore.regionData);

const lastUpdateTime = computed(() => {
  if (!lastMessageTime.value) return '-';
  return new Date(lastMessageTime.value).toLocaleTimeString();
});

const formatPercent = (value: number) => `${(value * 100).toFixed(2)}%`;
</script>

<style scoped>
.realtime-dashboard {
  padding: 20px;
}

.connection-status {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  
  .last-update {
    margin-left: auto;
    color: #909399;
    font-size: 14px;
  }
}
</style>
```

### 5.2 Pinia Store 配置

```typescript
// stores/bi.ts
import { defineStore } from 'pinia';

interface RealtimeMetrics {
  gmv: {
    today: number;
    yesterday: number;
    growth: number;
  };
  orders: {
    today: number;
    yesterday: number;
    growth: number;
  };
  activeMerchants: {
    current: number;
    yesterday: number;
    growth: number;
  };
  userRetention: {
    daily: number;
    weekly: number;
    monthly: number;
  };
}

interface Alert {
  alertId: string;
  ruleCode: string;
  ruleName: string;
  alertLevel: string;
  targetName: string;
  currentValue: number;
  triggerTime: string;
}

export const useBIStore = defineStore('bi', {
  state: () => ({
    realtimeMetrics: null as RealtimeMetrics | null,
    alerts: [] as Alert[],
    regionData: null as any,
    merchantData: null as any
  }),
  
  actions: {
    updateMetrics(metrics: RealtimeMetrics) {
      this.realtimeMetrics = metrics;
    },
    
    addAlert(alert: Alert) {
      this.alerts.unshift(alert);
      // 保留最近 100 条
      if (this.alerts.length > 100) {
        this.alerts.pop();
      }
    },
    
    updateRegionData(data: any) {
      this.regionData = data;
    },
    
    updateMerchantData(data: any) {
      this.merchantData = data;
    }
  }
});
```

## 6. 断线重连机制

### 6.1 重连策略

**指数退避算法**：
```javascript
const reconnectDelays = [1000, 2000, 4000, 8000, 16000, 30000];
// 重连间隔：1s → 2s → 4s → 8s → 16s → 30s（最大）
```

### 6.2 心跳检测

**配置**：
```javascript
client.heartbeat.outgoing = 30000;  // 每 30 秒发送心跳
client.heartbeat.incoming = 30000;  // 期望 30 秒内收到服务端心跳
```

**心跳帧**：
```
CONNECT
heart-beat:30000,30000
token:eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

^@
```

### 6.3 重连流程

```
检测到断线
    │
    ▼
停止当前连接
    │
    ▼
检查重连次数
    │
    ├─ 未超限 ──→ 等待延迟时间 ──→ 重新连接 ──→ 成功？─┬─ 是 ──→ 重置重连计数
    │                                               │
    └─ 已超限 ──→ 触发最大重连事件                   └─ 否 ──→ 重连计数 +1
```

### 6.4 重连代码实现

```typescript
class WebSocketClient {
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 6;
  private reconnectDelays = [1000, 2000, 4000, 8000, 16000, 30000];
  private reconnectTimer: number | null = null;
  
  /**
   * 检测连接状态
   */
  private checkConnection() {
    if (!this.client || !this.client.connected) {
      this.handleDisconnection();
    }
  }
  
  /**
   * 处理断线
   */
  private handleDisconnection() {
    console.warn('检测到连接断开');
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    
    this.scheduleReconnect();
  }
  
  /**
   * 安排重连
   */
  private scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.emit('maxReconnectAttemptsReached');
      return;
    }
    
    const delay = this.reconnectDelays[this.reconnectAttempts];
    console.log(`计划重连：${delay}ms 后，尝试次数：${this.reconnectAttempts + 1}`);
    
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectAttempts++;
      this.connect(this.token);
    }, delay);
  }
  
  /**
   * 重置重连状态
   */
  private resetReconnectState() {
    this.reconnectAttempts = 0;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
  
  /**
   * 连接成功后调用
   */
  private onConnected() {
    this.resetReconnectState();
    this.subscribeTopics();
    this.emit('connected');
  }
}
```

### 6.5 服务端心跳配置

```java
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws/bi")
                .setAllowedOriginPatterns("*")
                .withSockJS()
                .setHeartbeatTime(30000);  // 30 秒心跳
    }
    
    @Override
    public void configureWebSocketTransport(WebSocketTransportRegistration registration) {
        registration
            .setSendTimeLimit(15000)      // 发送超时 15 秒
            .setSendBufferSizeLimit(512 * 1024)  // 发送缓冲区 512KB
            .setTimeToFirstMessage(30000);     // 首条消息超时 30 秒
    }
}
```

## 7. 附录

### 7.1 相关文档
- [实时数据功能说明](./realtime-data-guide.md)
- [预警规则配置指南](./alert-rules-config.md)
- [API 文档](./realtime-api.md)

### 7.2 依赖安装

```bash
# 安装 SockJS 和 STOMP
npm install sockjs-client stompjs

# TypeScript 类型定义
npm install -D @types/sockjs-client @types/stompjs
```

### 7.3 常见问题

#### Q1: 连接后立即断开？
**A**: 检查 Token 是否有效，确保 JWT 未过期

#### Q2: 收不到推送消息？
**A**: 确认订阅主题正确，检查主题路径是否匹配

#### Q3: 重连失败？
**A**: 检查网络连接，确认服务端 WebSocket 服务正常运行

### 7.4 变更记录
| 版本 | 日期 | 变更内容 | 作者 |
|------|------|----------|------|
| v1.0 | 2026-04-27 | 初始版本 | - |
