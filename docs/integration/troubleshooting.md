# 第三方集成故障排查

## 概述

本文档提供第三方集成模块的故障排查指南，帮助开发者快速定位和解决常见问题。

---

## 1. 支付故障排查

### 1.1 支付失败

#### 症状
- 支付请求返回错误
- 支付状态一直为pending
- 支付回调未触发

#### 排查步骤

**1. 检查支付配置**

```bash
# 检查环境变量
echo $WECHAT_APP_ID
echo $WECHAT_MCH_ID
echo $WECHAT_API_KEY

# 检查证书文件
ls -la /path/to/apiclient_cert.p12
```

**2. 检查网络连接**

```bash
# 测试微信支付API连通性
curl -v https://api.mch.weixin.qq.com

# 测试支付宝API连通性
curl -v https://openapi.alipay.com/gateway.do
```

**3. 检查日志**

```bash
# 查看支付日志
tail -f logs/petshop.log | grep -i payment

# 查看错误日志
tail -f logs/petshop.log | grep -i error
```

**4. 验证签名**

```java
// 验证签名是否正确
String sign = generateSignature(params, apiKey);
if (!sign.equals(receivedSign)) {
    log.error("签名验证失败");
}
```

#### 常见错误码

| 错误码 | 说明 | 解决方案 |
|--------|------|----------|
| INVALID_REQUEST | 请求参数错误 | 检查请求参数格式 |
| SIGNERROR | 签名错误 | 检查API密钥和签名算法 |
| NOTENOUGH | 余额不足 | 用户余额不足 |
| ORDERPAID | 订单已支付 | 检查订单状态 |
| SYSTEMERROR | 系统错误 | 重试或联系支付平台 |

### 1.2 回调未收到

#### 排查步骤

**1. 检查回调URL**

```bash
# 测试回调URL可访问性
curl -X POST https://api.pet-service.com/api/payment/callback/wechat \
  -H "Content-Type: application/json" \
  -d '{"test": true}'
```

**2. 检查防火墙规则**

```bash
# 检查防火墙状态
sudo ufw status

# 允许支付平台IP访问
sudo ufw allow from 101.226.89.0/24
```

**3. 检查日志**

```bash
# 查看回调日志
tail -f logs/petshop.log | grep -i callback
```

---

## 2. 物流故障排查

### 2.1 物流下单失败

#### 症状
- 物流订单创建失败
- 运单号未返回
- 电子面单生成失败

#### 排查步骤

**1. 检查物流商配置**

```bash
# 检查顺丰配置
echo $SF_PARTNER_ID
echo $SF_CHECK_WORD

# 检查京东物流配置
echo $JD_APP_KEY
echo $JD_APP_SECRET
```

**2. 检查API连通性**

```bash
# 测试顺丰API
curl -v https://bsp-oisp.sf-express.com

# 测试京东物流API
curl -v https://api.jdl.com
```

**3. 检查请求参数**

```java
// 验证必填参数
if (request.getSender() == null || request.getReceiver() == null) {
    throw new LogisticsException("发件人或收件人信息缺失");
}

if (request.getWeight() <= 0) {
    throw new LogisticsException("重量必须大于0");
}
```

#### 常见错误码

| 错误码 | 说明 | 解决方案 |
|--------|------|----------|
| INVALID_ADDRESS | 地址格式错误 | 检查地址格式 |
| SERVICE_UNAVAILABLE | 服务不可用 | 联系物流商 |
| QUOTA_EXCEEDED | 面单额度不足 | 充值面单额度 |
| NETWORK_ERROR | 网络错误 | 检查网络连接 |

### 2.2 物流轨迹未更新

#### 排查步骤

**1. 检查订阅状态**

```bash
# 查询订阅状态
curl -X GET https://api.pet-service.com/api/logistics/SF/subscription/SF1234567890
```

**2. 检查回调配置**

```bash
# 检查回调URL
echo $SF_CALLBACK_URL

# 测试回调URL
curl -X POST https://api.pet-service.com/api/logistics/callback/SF \
  -H "Content-Type: application/json" \
  -d '{"tracking_number": "SF1234567890"}'
```

---

## 3. 地图故障排查

### 3.1 地理编码失败

#### 症状
- 地址无法解析为坐标
- 返回空结果
- 响应时间过长

#### 排查步骤

**1. 检查API Key**

```bash
# 检查高德地图Key
echo $AMAP_KEY

# 检查百度地图AK
echo $BAIDU_MAP_AK
```

**2. 测试API**

```bash
# 测试高德地理编码API
curl "https://restapi.amap.com/v3/geocode/geo?key=$AMAP_KEY&address=北京市朝阳区"

# 测试百度地理编码API
curl "https://api.map.baidu.com/geocoding/v3/?ak=$BAIDU_MAP_AK&address=北京市朝阳区&output=json"
```

**3. 检查地址格式**

```java
// 验证地址格式
if (address == null || address.trim().isEmpty()) {
    return MapResult.GeocodingResult.failure("地址不能为空");
}

if (address.length() > 200) {
    return MapResult.GeocodingResult.failure("地址长度超过限制");
}
```

#### 常见错误码

| 错误码 | 说明 | 解决方案 |
|--------|------|----------|
| INVALID_KEY | API Key无效 | 检查API Key配置 |
| DAILY_QUERY_OVER_LIMIT | 日调用量超限 | 升级配额或使用缓存 |
| INVALID_ADDRESS | 地址格式错误 | 检查地址格式 |
| NETWORK_ERROR | 网络错误 | 检查网络连接 |

### 3.2 路线规划失败

#### 排查步骤

**1. 检查坐标格式**

```java
// 验证坐标范围
if (longitude < -180 || longitude > 180) {
    throw new MapException("经度范围错误");
}

if (latitude < -90 || latitude > 90) {
    throw new MapException("纬度范围错误");
}
```

**2. 检查起终点距离**

```java
// 计算距离
double distance = calculateDistance(origin, destination);
if (distance > 5000000) { // 5000公里
    throw new MapException("起终点距离过远");
}
```

---

## 4. 工具故障排查

### 4.1 工具执行失败

#### 症状
- 工具操作超时
- 执行结果错误
- 资源未释放

#### 排查步骤

**1. 检查工具状态**

```bash
# 检查工具可用性
curl -X GET https://api.pet-service.com/api/integration/tool/status/editor
```

**2. 检查资源使用**

```bash
# 检查内存使用
free -m

# 检查磁盘空间
df -h

# 检查进程
ps aux | grep java
```

**3. 检查超时配置**

```yaml
integration:
  tool:
    editor:
      timeout: 30000  # 30秒
    video:
      timeout: 60000  # 60秒
```

#### 常见错误码

| 错误码 | 说明 | 解决方案 |
|--------|------|----------|
| TOOL_TIMEOUT | 工具执行超时 | 增加超时时间 |
| TOOL_UNAVAILABLE | 工具不可用 | 检查工具服务状态 |
| RESOURCE_EXHAUSTED | 资源耗尽 | 释放资源或扩容 |
| INVALID_PARAMS | 参数错误 | 检查参数格式 |

---

## 5. 数据故障排查

### 5.1 数据查询失败

#### 症状
- 查询返回空结果
- 查询超时
- 数据不一致

#### 排查步骤

**1. 检查数据源连接**

```bash
# 检查数据源API
curl -X GET https://api.petbreeds.com/health

# 检查网络连接
ping api.petbreeds.com
```

**2. 检查缓存状态**

```bash
# 检查Redis连接
redis-cli ping

# 检查缓存键
redis-cli keys "mapGeocoding:*"
```

**3. 检查数据同步状态**

```bash
# 查询同步状态
curl -X GET https://api.pet-service.com/api/integration/data/sync/status
```

### 5.2 数据同步失败

#### 排查步骤

**1. 检查同步配置**

```yaml
integration:
  data:
    sync:
      enabled: true
      cron: "0 0 2 * * ?"
      batch-size: 1000
```

**2. 检查同步日志**

```bash
# 查看同步日志
tail -f logs/petshop.log | grep -i "data sync"
```

**3. 手动触发同步**

```bash
# 手动触发全量同步
curl -X POST https://api.pet-service.com/api/integration/data/sync \
  -H "Content-Type: application/json" \
  -d '{"adapterType": "PET_BREED", "syncType": "full"}'
```

---

## 6. 性能问题排查

### 6.1 响应时间过长

#### 排查步骤

**1. 检查网络延迟**

```bash
# 测试网络延迟
ping api.pet-service.com

# 测试DNS解析
nslookup api.pet-service.com
```

**2. 检查服务器性能**

```bash
# 检查CPU使用率
top

# 检查内存使用
free -m

# 检查磁盘IO
iostat -x 1
```

**3. 检查数据库性能**

```sql
-- 查看慢查询
SHOW VARIABLES LIKE 'slow_query%';

-- 查看连接数
SHOW STATUS LIKE 'Threads_connected';
```

**4. 检查缓存命中率**

```bash
# 检查Redis命中率
redis-cli info stats | grep keyspace
```

### 6.2 并发问题

#### 排查步骤

**1. 检查连接池配置**

```yaml
spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
```

**2. 检查线程池配置**

```yaml
spring:
  task:
    execution:
      pool:
        core-size: 10
        max-size: 50
        queue-capacity: 100
```

**3. 检查限流配置**

```yaml
rate-limit:
  enabled: true
  default-limit: 100
```

---

## 7. 日志分析

### 7.1 日志位置

```
logs/
├── petshop.log          # 主日志
├── error.log            # 错误日志
├── payment.log          # 支付日志
├── logistics.log        # 物流日志
├── map.log              # 地图日志
└── integration.log      # 集成日志
```

### 7.2 日志级别

```yaml
logging:
  level:
    root: INFO
    com.petshop: DEBUG
    com.petshop.integration: TRACE
```

### 7.3 日志查询

```bash
# 查询错误日志
grep -i error logs/petshop.log

# 查询特定时间段的日志
sed -n '/2026-04-27 10:00/,/2026-04-27 11:00/p' logs/petshop.log

# 实时查看日志
tail -f logs/petshop.log
```

---

## 8. 监控告警

### 8.1 监控指标

- API响应时间
- 错误率
- 成功率
- 并发数
- 资源使用率

### 8.2 告警规则

```yaml
alerts:
  - name: high_error_rate
    condition: error_rate > 0.05
    duration: 5m
    severity: critical
    
  - name: slow_response
    condition: avg_response_time > 1000
    duration: 5m
    severity: warning
    
  - name: service_down
    condition: success_rate < 0.95
    duration: 1m
    severity: critical
```

---

## 9. 联系支持

如遇到无法解决的问题，请联系技术支持：

- **技术支持邮箱**: support@pet-service.com
- **紧急联系电话**: 400-123-4567
- **工单系统**: https://support.pet-service.com
- **文档中心**: https://docs.pet-service.com

提供以下信息以便快速定位问题：

1. 错误信息和错误码
2. 请求参数和响应
3. 日志片段
4. 发生时间
5. 复现步骤
