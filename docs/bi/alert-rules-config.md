# 预警规则配置指南

## 1. 预警规则列表

### 1.1 规则分类

预警规则按业务类型分为以下几类：

```
预警规则体系
├── 商户风险预警
│   ├── 投诉率超标
│   ├── 退款率超标
│   ├── 违规经营
│   └── 资质过期
├── 订单异常预警
│   ├── 订单量骤降
│   ├── 订单量激增
│   ├── 取消率异常
│   └── 超时未发货
├── 交易风险预警
│   ├── GMV 异常波动
│   ├── 刷单嫌疑
│   ├── 套现风险
│   └── 欺诈交易
└── 用户体验预警
    ├── 差评率超标
    ├── 响应时间过长
    └── 履约率低下
```

### 1.2 详细规则说明

#### 1.2.1 投诉率超标 (ALERT_001)

| 配置项 | 值 |
|--------|-----|
| **规则编码** | ALERT_001 |
| **规则名称** | 投诉率超标预警 |
| **触发条件** | 近 7 天加权投诉率 > 阈值 |
| **预警级别** | 高/中/低（可配置） |
| **检测频率** | 每 5 分钟 |
| **统计周期** | 近 7 天 |
| **自动处置** | 是 |

**阈值配置**：
```yaml
alert:
  complaint-rate:
    low:
      threshold: 3%      # 低级别阈值
      action: notify     # 仅通知
      channels: [email]  # 通知渠道
    medium:
      threshold: 5%      # 中级别阈值
      action: downgrade  # 自动降权
      channels: [email, sms]
    high:
      threshold: 10%     # 高级别阈值
      action: freeze     # 自动冻结
      channels: [email, sms, phone]
```

**计算公式**：
```sql
SELECT 
  merchant_id,
  SUM(CASE 
    WHEN complaint_type IN ('SERVICE', 'QUALITY') THEN 1.5
    WHEN complaint_type IN ('LOGISTICS', 'PACKAGING') THEN 1.0
    ELSE 0.5
  END) AS weighted_complaints,
  COUNT(DISTINCT o.id) AS completed_orders,
  (SUM(CASE 
    WHEN complaint_type IN ('SERVICE', 'QUALITY') THEN 1.5
    WHEN complaint_type IN ('LOGISTICS', 'PACKAGING') THEN 1.0
    ELSE 0.5
  END) / COUNT(DISTINCT o.id)) * 100 AS complaint_rate
FROM user_complaint uc
JOIN order_info o ON uc.order_id = o.id
WHERE o.create_time >= DATE_SUB(NOW(), INTERVAL 7 DAY)
  AND o.order_status = 4  -- 已完成订单
GROUP BY merchant_id
HAVING complaint_rate > ?
```

#### 1.2.2 订单量骤降 (ALERT_002)

| 配置项 | 值 |
|--------|-----|
| **规则编码** | ALERT_002 |
| **规则名称** | 订单量骤降预警 |
| **触发条件** | 当日订单量环比下降 > 50% |
| **预警级别** | 中 |
| **检测频率** | 每 1 小时 |
| **统计周期** | 日环比 |
| **自动处置** | 否（仅告警） |

**计算公式**：
```
环比下降率 = (昨日订单量 - 今日订单量) / 昨日订单量 × 100%
```

**阈值配置**：
```yaml
alert:
  order-drop:
    threshold: 50%       # 下降超过 50% 触发
    min_orders: 10       # 最小订单数（避免小商户误报）
    action: notify
    channels: [email]
```

#### 1.2.3 GMV 异常 (ALERT_003)

| 配置项 | 值 |
|--------|-----|
| **规则编码** | ALERT_003 |
| **规则名称** | GMV 异常波动预警 |
| **触发条件** | 单日 GMV 波动 > 200% |
| **预警级别** | 高 |
| **检测频率** | 每 1 小时 |
| **统计周期** | 日同比/环比 |
| **自动处置** | 人工审核 |

**触发场景**：
- GMV 暴增 200% 以上（疑似刷单）
- GMV 暴跌 80% 以上（经营异常）

**阈值配置**：
```yaml
alert:
  gmv-anomaly:
    surge:
      threshold: 200%      # 暴增阈值
      action: review       # 人工审核
    drop:
      threshold: 80%       # 暴跌阈值
      action: notify
    min_gmv: 10000         # 最小 GMV（避免小额误报）
```

#### 1.2.4 退款率超标 (ALERT_004)

| 配置项 | 值 |
|--------|-----|
| **规则编码** | ALERT_004 |
| **规则名称** | 退款率超标预警 |
| **触发条件** | 近 7 天退款率 > 10% |
| **预警级别** | 中 |
| **检测频率** | 每 5 分钟 |
| **统计周期** | 近 7 天 |
| **自动处置** | 否（仅告警） |

**计算公式**：
```
退款率 = 近 7 天退款订单数 / 近 7 天完成订单数 × 100%
```

#### 1.2.5 刷单嫌疑 (ALERT_005)

| 配置项 | 值 |
|--------|-----|
| **规则编码** | ALERT_005 |
| **规则名称** | 刷单嫌疑预警 |
| **触发条件** | 同用户短时多单 |
| **预警级别** | 高 |
| **检测频率** | 实时 |
| **统计周期** | 1 小时 |
| **自动处置** | 自动冻结 |

**触发规则**：
```yaml
alert:
 刷单检测:
   time_window: 1h           # 时间窗口
   max_orders: 5             # 最大订单数
   same_device: true         # 检测设备指纹
   same_address: true        # 检测收货地址
   action: freeze            # 自动冻结
```

**检测 SQL**：
```sql
SELECT 
  user_id,
  merchant_id,
  COUNT(*) AS order_count,
  GROUP_CONCAT(id) AS order_ids
FROM order_info
WHERE create_time >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
GROUP BY user_id, merchant_id
HAVING order_count > 5
```

#### 1.2.6 地域异常 (ALERT_006)

| 配置项 | 值 |
|--------|-----|
| **规则编码** | ALERT_006 |
| **规则名称** | 地域订单异常预警 |
| **触发条件** | 某地区订单激增 300% |
| **预警级别** | 中 |
| **检测频率** | 每 1 小时 |
| **统计周期** | 小时环比 |
| **自动处置** | 限流 |

**阈值配置**：
```yaml
alert:
  region-anomaly:
    surge:
      threshold: 300%      # 激增阈值
      action: rate_limit   # 自动限流
    min_orders: 50         # 最小订单数
```

## 2. 阈值配置方法

### 2.1 配置方式

预警阈值支持两种配置方式：

#### 2.1.1 数据库配置

存储在 `bi_alert_config` 表：

```sql
CREATE TABLE bi_alert_config (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  rule_code VARCHAR(50) NOT NULL COMMENT '规则编码',
  rule_name VARCHAR(100) NOT NULL COMMENT '规则名称',
  threshold_value DECIMAL(10,2) NOT NULL COMMENT '阈值',
  threshold_type ENUM('PERCENT', 'VALUE') COMMENT '阈值类型',
  alert_level ENUM('LOW', 'MEDIUM', 'HIGH') COMMENT '预警级别',
  auto_action VARCHAR(50) COMMENT '自动处置措施',
  enabled TINYINT DEFAULT 1 COMMENT '是否启用',
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**配置示例**：
```sql
INSERT INTO bi_alert_config (rule_code, rule_name, threshold_value, threshold_type, alert_level, auto_action, enabled)
VALUES 
  ('ALERT_001', '投诉率超标', 5.00, 'PERCENT', 'MEDIUM', 'DOWNGRADE', 1),
  ('ALERT_002', '订单量骤降', 50.00, 'PERCENT', 'MEDIUM', 'NOTIFY', 1),
  ('ALERT_003', 'GMV 异常', 200.00, 'PERCENT', 'HIGH', 'REVIEW', 1),
  ('ALERT_004', '退款率超标', 10.00, 'PERCENT', 'MEDIUM', 'NOTIFY', 1),
  ('ALERT_005', '刷单嫌疑', 5.00, 'VALUE', 'HIGH', 'FREEZE', 1),
  ('ALERT_006', '地域异常', 300.00, 'PERCENT', 'MEDIUM', 'RATE_LIMIT', 1);
```

#### 2.1.2 配置文件配置

`application.yml`：

```yaml
bi:
  alert:
    rules:
      - code: ALERT_001
        name: 投诉率超标
        thresholds:
          - level: LOW
            value: 3.0
            action: NOTIFY
          - level: MEDIUM
            value: 5.0
            action: DOWNGRADE
          - level: HIGH
            value: 10.0
            action: FREEZE
        enabled: true
        check-interval: 300  # 检测间隔（秒）
```

### 2.2 动态调整

支持通过 API 动态调整阈值：

```java
// 更新预警阈值
PUT /api/admin/bi/alert-config/{ruleCode}
{
  "thresholdValue": 6.0,
  "alertLevel": "MEDIUM",
  "autoAction": "DOWNGRADE"
}
```

### 2.3 阈值优化建议

**原则**：
1. **渐进式调整**：每次调整幅度不超过 20%
2. **观察期**：调整后观察 7 天，统计误报率
3. **季节性**：大促期间适当放宽阈值
4. **分级管理**：不同等级商户使用不同阈值

**优化流程**：
```
收集误报数据 → 分析误报原因 → 调整阈值 → A/B 测试 → 全量上线
```

## 3. 自动处置措施说明

### 3.1 处置措施分类

| 措施编码 | 措施名称 | 说明 | 影响范围 |
|----------|----------|------|----------|
| NOTIFY | 通知告警 | 发送邮件/短信 | 无 |
| DOWNGRADE | 降权处理 | 降低搜索权重 | 搜索排名 |
| LIMIT | 功能限制 | 限制部分功能 | 活动报名 |
| REMOVE | 商品下架 | 强制下架商品 | 商品展示 |
| FREEZE | 店铺冻结 | 暂时关闭店铺 | 全店 |
| RATE_LIMIT | 限流 | 限制访问频率 | API 调用 |
| REVIEW | 人工审核 | 转入人工审核 | 待审核 |

### 3.2 降权处理 (DOWNGRADE)

**执行逻辑**：
```java
@Service
public class MerchantWeightService {
    
    /**
     * 执行降权
     * @param merchantId 商户 ID
     * @param violationSeverity 违规严重程度 (1-10)
     */
    public void downgrade(Long merchantId, int violationSeverity) {
        // 计算降权系数
        double violationFactor = Math.min(violationSeverity * 0.2, 0.8);
        
        // 查询当前权重
        MerchantWeight weight = getMerchantWeight(merchantId);
        
        // 计算新权重
        double newWeight = weight.getCurrentWeight() * (1 - violationFactor);
        
        // 更新权重
        weight.setCurrentWeight(newWeight);
        weight.setDowngradeReason("投诉率超标");
        weight.setDowngradeTime(LocalDateTime.now());
        weight.setExpectedRecoverTime(LocalDateTime.now().plusDays(7));
        
        merchantWeightMapper.updateById(weight);
        
        // 记录操作日志
        logWeightChange(merchantId, weight.getCurrentWeight(), "违规降权");
        
        // 发送通知
        notifyMerchant(merchantId, "您的店铺因投诉率超标已被降权");
    }
    
    /**
     * 恢复权重
     */
    public void recoverWeight(Long merchantId) {
        MerchantWeight weight = getMerchantWeight(merchantId);
        weight.setCurrentWeight(weight.getOriginalWeight());
        weight.setRecoverTime(LocalDateTime.now());
        merchantWeightMapper.updateById(weight);
    }
}
```

**影响说明**：
- **搜索排名**：权重降低 50%，排名下降
- **推荐优先级**：不再出现在推荐位
- **活动报名**：禁止参加平台活动
- **恢复时间**：7 天后自动恢复（如期间无新违规）

### 3.3 冻结处理 (FREEZE)

**执行逻辑**：
```java
@Service
public class MerchantFreezeService {
    
    @Transactional
    public void freezeMerchant(Long merchantId, String reason) {
        // 1. 更新商户状态
        MerchantInfo merchant = merchantInfoMapper.selectById(merchantId);
        merchant.setStatus("FROZEN");
        merchant.setFreezeReason(reason);
        merchant.setFreezeTime(LocalDateTime.now());
        merchantInfoMapper.updateById(merchant);
        
        // 2. 下架所有商品
        List<Long> productIds = productService.getProductIdsByMerchant(merchantId);
        productService.batchDown(productIds, "店铺冻结");
        
        // 3. 冻结资金
        accountService.freezeAccount(merchantId);
        
        // 4. 限制登录
        authService.revokeAllTokens(merchantId);
        
        // 5. 发送通知
        notifyMerchant(merchantId, "您的店铺已被冻结：" + reason);
        
        // 6. 记录日志
        logFreezeOperation(merchantId, reason);
    }
    
    /**
     * 解冻
     */
    @Transactional
    public void unfreezeMerchant(Long merchantId) {
        MerchantInfo merchant = merchantInfoMapper.selectById(merchantId);
        merchant.setStatus("ACTIVE");
        merchant.setUnfreezeTime(LocalDateTime.now());
        merchantInfoMapper.updateById(merchant);
        
        // 恢复商品上架
        // 解冻资金
        // 允许登录
        
        notifyMerchant(merchantId, "您的店铺已解冻");
    }
}
```

**冻结期限**：
- **临时冻结**：24 小时（系统自动解冻）
- **短期冻结**：7 天（需人工审核解冻）
- **长期冻结**：30 天（需申诉）
- **永久冻结**：永久（不可恢复）

### 3.4 下架处理 (REMOVE)

**执行逻辑**：
```java
@Service
public class ProductRemoveService {
    
    @Transactional
    public void removeProduct(Long productId, String reason) {
        ProductInfo product = productInfoMapper.selectById(productId);
        product.setStatus("REMOVED");
        product.setRemoveReason(reason);
        product.setRemoveTime(LocalDateTime.now());
        productInfoMapper.updateById(product);
        
        // 记录违规历史
        ProductViolation violation = new ProductViolation();
        violation.setProductId(productId);
        violation.setMerchantId(product.getMerchantId());
        violation.setReason(reason);
        violation.setViolationTime(LocalDateTime.now());
        productViolationMapper.insert(violation);
        
        // 通知商户
        notifyMerchant(product.getMerchantId(), 
            "商品已下架：" + product.getName() + "，原因：" + reason);
    }
}
```

### 3.5 限流处理 (RATE_LIMIT)

**配置示例**：
```yaml
rate-limit:
  rules:
    - name: 地域限流
      condition: "region == '异常地区'"
      limit: 100  # 每分钟最多 100 单
      duration: 3600  # 持续 1 小时
```

**实现逻辑**：
```java
@Component
public class RateLimitInterceptor {
    
    @Autowired
    private RedisTemplate<String, String> redisTemplate;
    
    public boolean isAllowed(String key, int limit, int windowSeconds) {
        String redisKey = "rate_limit:" + key;
        Long count = redisTemplate.opsForValue().increment(redisKey);
        
        if (count == 1) {
            redisTemplate.expire(redisKey, windowSeconds, TimeUnit.SECONDS);
        }
        
        return count <= limit;
    }
}
```

## 4. 告警通知配置

### 4.1 通知渠道

支持以下通知渠道：

| 渠道 | 编码 | 适用场景 | 配置方式 |
|------|------|----------|----------|
| 邮件 | EMAIL | 所有预警 | SMTP 配置 |
| 短信 | SMS | 高/中级预警 | 短信平台配置 |
| 电话 | PHONE | 高级别预警 | 语音通知平台 |
| 站内信 | INTERNAL | 所有预警 | 系统内置 |
| Webhook | WEBHOOK | 第三方集成 | URL 配置 |

### 4.2 通知配置

#### 4.2.1 邮件通知

**配置**：
```yaml
spring:
  mail:
    host: smtp.petshop.com
    port: 587
    username: alert@petshop.com
    password: ${MAIL_PASSWORD}
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true

bi:
  alert:
    notification:
      email:
        enabled: true
        recipients:
          - admin@petshop.com
          - risk@petshop.com
        template: alert-email-template
```

**邮件模板**：
```html
<!DOCTYPE html>
<html>
<head>
    <style>
        .alert-high { border-left: 4px solid #f56c6c; }
        .alert-medium { border-left: 4px solid #e6a23c; }
        .alert-low { border-left: 4px solid #409eff; }
    </style>
</head>
<body>
    <div class="alert-${alertLevel}">
        <h2>预警通知</h2>
        <p><strong>预警级别：</strong>${alertLevel}</p>
        <p><strong>规则名称：</strong>${ruleName}</p>
        <p><strong>触发对象：</strong>${targetName}</p>
        <p><strong>触发时间：</strong>${triggerTime}</p>
        <p><strong>当前值：</strong>${currentValue}</p>
        <p><strong>阈值：</strong>${threshold}</p>
        <p><strong>处置措施：</strong>${action}</p>
        <p><strong>处理链接：</strong><a href="${handleUrl}">立即处理</a></p>
    </div>
</body>
</html>
```

#### 4.2.2 短信通知

**配置**：
```yaml
bi:
  alert:
    notification:
      sms:
        enabled: true
        provider: aliyun
        accessKeyId: ${ALIYUN_ACCESS_KEY_ID}
        accessKeySecret: ${ALIYUN_ACCESS_KEY_SECRET}
        signName: 宠物服务平台
        templateCode: SMS_123456789
        recipients:
          - "13800138000"
          - "13900139000"
```

**短信模板**：
```
【宠物服务平台】预警通知：${ruleName}，触发对象${targetName}，
当前值${currentValue}，阈值${threshold}，
已执行${action}。请及时处理：${handleUrl}
```

#### 4.2.3 站内信通知

**实现**：
```java
@Service
public class AlertNotificationService {
    
    @Autowired
    private InternalMessageService messageService;
    
    public void sendInternalMessage(AlertTrigger alert) {
        InternalMessage message = new InternalMessage();
        message.setTitle("预警通知：" + alert.getRuleName());
        message.setContent(buildMessageContent(alert));
        message.setRecipientId(alert.getTargetId());
        message.setType("ALERT");
        message.setLevel(alert.getAlertLevel());
        message.setLink(alert.getHandleUrl());
        
        messageService.send(message);
    }
}
```

### 4.3 通知升级策略

**升级规则**：
```yaml
notification:
  escalation:
    # 30 分钟未处理，升级通知
    timeout: 30m
    # 升级路径
    levels:
      - level: 1
        channels: [email, internal]
        recipients: [operator]
      - level: 2
        channels: [email, sms]
        recipients: [manager]
      - level: 3
        channels: [email, sms, phone]
        recipients: [director]
```

## 5. 规则优化建议

### 5.1 误报处理

**常见误报场景**：
1. **大促期间订单激增** → 临时调整阈值
2. **新商户冷启动** → 设置保护期
3. **系统故障** → 设置数据质量检查

**优化措施**：
```yaml
optimization:
  # 白名单机制
  whitelist:
    merchants: [1001, 1002, 1003]  # 免检商户
    rules: [ALERT_002]             # 免检规则
  
  # 保护期设置
  protection:
    new_merchant_days: 30          # 新商户 30 天保护期
    max_alerts_per_day: 10         # 每日最多告警数
  
  # 缓冲区间
  buffer:
    complaint_rate: 0.5%           # 投诉率缓冲
    order_drop: 5%                 # 订单下降缓冲
```

### 5.2 规则迭代

**迭代流程**：
```
1. 收集告警数据（每周）
2. 分析误报/漏报原因
3. 调整阈值或规则逻辑
4. A/B 测试（小流量）
5. 效果评估
6. 全量上线
```

**效果评估指标**：
- **准确率**：准确告警数 / 总告警数 > 80%
- **召回率**：准确告警数 / 实际异常数 > 90%
- **误报率**：误报告警数 / 总告警数 < 20%

### 5.3 性能优化

**优化建议**：
1. **缓存中间结果**：将统计结果缓存到 Redis
2. **增量计算**：只计算增量数据
3. **异步执行**：告警检测异步化
4. **批量处理**：批量查询和更新

**示例**：
```java
@Component
public class AlertCheckScheduler {
    
    @Scheduled(fixedRate = 300000)  // 5 分钟
    @Async
    public void checkAllRules() {
        List<AlertRule> rules = alertRuleMapper.selectEnabledRules();
        
        // 并行执行
        rules.parallelStream().forEach(rule -> {
            try {
                checkRule(rule);
            } catch (Exception e) {
                log.error("规则检测失败：" + rule.getName(), e);
            }
        });
    }
}
```

## 6. 附录

### 6.1 相关文档
- [实时数据功能说明](./realtime-data-guide.md)
- [WebSocket 接入文档](./websocket-guide.md)
- [API 文档](./realtime-api.md)

### 6.2 配置模板下载
- [预警规则配置模板](./templates/alert-config-template.yml)
- [通知模板配置](./templates/notification-templates.yml)

### 6.3 变更记录
| 版本 | 日期 | 变更内容 | 作者 |
|------|------|----------|------|
| v1.0 | 2026-04-27 | 初始版本 | - |
