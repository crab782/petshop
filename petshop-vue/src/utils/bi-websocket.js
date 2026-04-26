/**
 * BI WebSocket 客户端工具类
 * 
 * 使用方法:
 * 1. 导入：import BiWebSocketClient from '@/utils/bi-websocket';
 * 2. 初始化：const wsClient = new BiWebSocketClient();
 * 3. 连接：wsClient.connect(token);
 * 4. 订阅消息：wsClient.subscribeMetrics(callback);
 * 5. 断开：wsClient.disconnect();
 */

class BiWebSocketClient {
  constructor() {
    this.socket = null;
    this.stompClient = null;
    this.connected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
    this.heartbeatInterval = null;
    this.subscriptions = new Map();
  }

  /**
   * 连接到 WebSocket 服务器
   * @param {string} token - JWT Token
   * @param {string} baseUrl - WebSocket 基础 URL，默认为 '/ws/bi'
   */
  connect(token, baseUrl = '/ws/bi') {
    return new Promise((resolve, reject) => {
      try {
        // 创建 SockJS 连接
        this.socket = new SockJS(baseUrl);
        this.stompClient = Stomp.over(this.socket);

        // 禁用日志输出（可选）
        // this.stompClient.debug = null;

        // 连接并认证
        this.stompClient.connect(
          {
            'Authorization': `Bearer ${token}`
          },
          () => {
            this.connected = true;
            this.reconnectAttempts = 0;
            console.log('✓ 已连接到 BI WebSocket');
            
            // 启动心跳
            this.startHeartbeat();
            
            // 恢复订阅
            this.restoreSubscriptions();
            
            resolve(this.stompClient);
          },
          (error) => {
            console.error('✗ WebSocket 连接失败:', error);
            this.connected = false;
            reject(error);
            
            // 尝试重连
            this.scheduleReconnect(token, baseUrl);
          }
        );

        // 监听连接关闭
        this.socket.onclose = () => {
          console.log('WebSocket 连接已关闭');
          this.connected = false;
          this.stopHeartbeat();
        };

        // 监听错误
        this.socket.onerror = (error) => {
          console.error('WebSocket 错误:', error);
        };
      } catch (error) {
        console.error('创建 WebSocket 连接失败:', error);
        reject(error);
      }
    });
  }

  /**
   * 断开连接
   */
  disconnect() {
    this.stopHeartbeat();
    
    if (this.stompClient) {
      this.stompClient.disconnect(() => {
        console.log('已断开 WebSocket 连接');
      });
      this.stompClient = null;
    }
    
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    
    this.connected = false;
    this.subscriptions.clear();
  }

  /**
   * 启动心跳检测
   */
  startHeartbeat() {
    this.stopHeartbeat();
    
    this.heartbeatInterval = setInterval(() => {
      if (this.connected && this.stompClient) {
        this.stompClient.send('', {}, 'PING');
        console.debug('发送心跳 PING');
      }
    }, 25000); // 25 秒发送一次心跳
  }

  /**
   * 停止心跳检测
   */
  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /**
   * 订阅核心指标消息
   * @param {function} callback - 消息回调函数
   * @returns {string} 订阅 ID
   */
  subscribeMetrics(callback) {
    return this.subscribe('/topic/metrics', callback);
  }

  /**
   * 订阅警报消息
   * @param {function} callback - 消息回调函数
   * @param {string} level - 警报级别 (critical/warning/info)，可选
   * @returns {string} 订阅 ID
   */
  subscribeAlerts(callback, level = null) {
    const destination = level ? `/topic/alerts/${level}` : '/topic/alerts';
    return this.subscribe(destination, callback);
  }

  /**
   * 订阅区域数据消息
   * @param {function} callback - 消息回调函数
   * @returns {string} 订阅 ID
   */
  subscribeRegionData(callback) {
    return this.subscribe('/topic/region-data', callback);
  }

  /**
   * 订阅排行榜消息
   * @param {function} callback - 消息回调函数
   * @returns {string} 订阅 ID
   */
  subscribeRanking(callback) {
    return this.subscribe('/topic/ranking', callback);
  }

  /**
   * 通用订阅方法
   * @param {string} destination - 订阅目标
   * @param {function} callback - 消息回调函数
   * @returns {string} 订阅 ID
   */
  subscribe(destination, callback) {
    if (!this.stompClient || !this.connected) {
      console.warn('WebSocket 未连接，无法订阅');
      return null;
    }

    const subscription = this.stompClient.subscribe(destination, (message) => {
      try {
        const data = JSON.parse(message.body);
        callback(data);
      } catch (error) {
        console.error('解析消息失败:', error);
      }
    });

    const subscriptionId = `${destination}_${Date.now()}`;
    this.subscriptions.set(subscriptionId, { destination, callback, subscription });
    
    console.log(`✓ 已订阅: ${destination}`);
    return subscriptionId;
  }

  /**
   * 取消订阅
   * @param {string} subscriptionId - 订阅 ID
   */
  unsubscribe(subscriptionId) {
    const subscriptionInfo = this.subscriptions.get(subscriptionId);
    if (subscriptionInfo) {
      subscriptionInfo.subscription.unsubscribe();
      this.subscriptions.delete(subscriptionId);
      console.log(`✓ 已取消订阅: ${subscriptionInfo.destination}`);
    }
  }

  /**
   * 取消所有订阅
   */
  unsubscribeAll() {
    this.subscriptions.forEach((_, id) => {
      this.unsubscribe(id);
    });
  }

  /**
   * 恢复订阅（重连时使用）
   */
  restoreSubscriptions() {
    if (!this.connected) return;

    this.subscriptions.forEach((info, id) => {
      const newSubscription = this.stompClient.subscribe(info.destination, (message) => {
        try {
          const data = JSON.parse(message.body);
          info.callback(data);
        } catch (error) {
          console.error('解析消息失败:', error);
        }
      });
      
      info.subscription = newSubscription;
    });

    console.log(`✓ 已恢复 ${this.subscriptions.size} 个订阅`);
  }

  /**
   * 安排重连
   */
  scheduleReconnect(token, baseUrl) {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('达到最大重连次数，停止重连');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * this.reconnectAttempts;
    
    console.log(`准备重连 (${this.reconnectAttempts}/${this.maxReconnectAttempts})，延迟：${delay}ms`);
    
    setTimeout(() => {
      console.log('开始重连...');
      this.connect(token, baseUrl).catch(console.error);
    }, delay);
  }

  /**
   * 获取连接状态
   * @returns {boolean} 是否已连接
   */
  isConnected() {
    return this.connected;
  }

  /**
   * 获取订阅数量
   * @returns {number} 订阅数量
   */
  getSubscriptionCount() {
    return this.subscriptions.size;
  }
}

// 导出单例
const biWebSocketClient = new BiWebSocketClient();
export default biWebSocketClient;
