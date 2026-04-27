# 风控规则引擎模块使用说明

## 模块概述

风控规则引擎模块提供了灵活的风险控制规则配置和执行能力，支持多种规则类型：
- 敏感词检测（sensitive_word）
- 图片 AI 审核（image_audit）
- 刷单识别（brush_order）
- 价格监控（price_monitor）
- 自定义规则（custom）

## 核心功能

### 1. 规则配置管理

#### API 接口

**获取所有规则**
```http
GET /api/risk/rules
```

**按类型获取规则**
```http
GET /api/risk/rules?ruleType=sensitive_word
```

**获取启用的规则**
```http
GET /api/risk/rules/enabled
```

**获取单个规则**
```http
GET /api/risk/rules/{id}
GET /api/risk/rules/code/{ruleCode}
```

**创建规则**
```http
POST /api/risk/rules
Content-Type: application/json
X-Operator-Id: 1

{
  "ruleCode": "SW_003",
  "ruleName": "敏感词 - 广告推广",
  "ruleType": "sensitive_word",
  "ruleDescription": "检测广告推广内容",
  "ruleExpression": "{\"operator\": \"contains\", \"field\": \"content\", \"keywords\": [\"微信\", \"QQ\", \"电话\"]}",
  "priority": 80,
  "thresholdValue": null,
  "actionType": "block",
  "enabled": true,
  "effectiveAt": null,
  "expiresAt": null
}
```

**更新规则**
```http
PUT /api/risk/rules/{id}
Content-Type: application/json
X-Operator-Id: 1

{
  "ruleName": "敏感词 - 广告推广（更新）",
  "priority": 85,
  "enabled": true
}
```

**删除规则**
```http
DELETE /api/risk/rules/{id}
```

**启用/禁用规则**
```http
PUT /api/risk/rules/{id}/enable
PUT /api/risk/rules/{id}/disable
```

**升级规则版本**
```http
PUT /api/risk/rules/{id}/version
```

### 2. 规则命中日志

#### API 接口

**获取日志列表**
```http
GET /api/risk/logs
GET /api/risk/logs?ruleId=1
GET /api/risk/logs?entityType=product&entityId=1
GET /api/risk/logs?userId=1
GET /api/risk/logs?merchantId=1
GET /api/risk/logs?startTime=2026-04-26T00:00:00&endTime=2026-04-27T23:59:59
```

**获取单个日志**
```http
GET /api/risk/logs/{id}
```

**获取统计数据**
```http
GET /api/risk/logs/stats?ruleId=1
GET /api/risk/logs/stats?startTime=2026-04-26T00:00:00&endTime=2026-04-27T23:59:59
```

**创建日志**
```http
POST /api/risk/logs
Content-Type: application/json

{
  "ruleId": 1,
  "ruleCode": "SW_001",
  "ruleName": "敏感词 - 出售活体",
  "entityType": "content",
  "entityId": 1,
  "userId": 1,
  "merchantId": 1,
  "hitValue": 100,
  "thresholdValue": 50,
  "actionTaken": "blocked",
  "hitContext": "{\"content\": \"出售宠物猫\"}"
}
```

### 3. 规则引擎执行

#### API 接口

**执行单条规则**
```http
POST /api/risk/engine/execute
Content-Type: application/json

{
  "ruleType": "sensitive_word",
  "entityType": "content",
  "entityId": 1,
  "userId": 1,
  "context": {
    "content": "出售宠物猫"
  }
}
```

**执行所有匹配规则**
```http
POST /api/risk/engine/execute-all
Content-Type: application/json

{
  "ruleType": "price_monitor",
  "entityType": "product",
  "entityId": 1,
  "merchantId": 1,
  "context": {
    "price": 100,
    "baseline_price": 1500
  }
}
```

**评估表达式**
```http
POST /api/risk/engine/evaluate?expression={"operator": "contains", "field": "content", "keywords": ["测试"]}
Content-Type: application/json

{
  "content": "这是一个测试内容"
}
```

## 规则表达式语法

### 1. 包含检测（contains）

检测字段值是否包含指定关键词：

```json
{
  "operator": "contains",
  "field": "content",
  "keywords": ["出售", "买卖", "售卖"],
  "replacement": "领养/转让"
}
```

### 2. 等于检测（equals）

检测字段值是否等于指定值：

```json
{
  "operator": "equals",
  "field": "price",
  "value": 1.00,
  "product_type": "live_pet"
}
```

### 3. 大于检测（greater_than）

检测字段值是否大于基准值的指定倍数：

```json
{
  "operator": "greater_than",
  "field": "price",
  "baseline_field": "baseline_price",
  "ratio": 3.0
}
```

### 4. 小于检测（less_than）

检测字段值是否小于基准值的指定比例：

```json
{
  "operator": "less_than",
  "field": "price",
  "baseline_field": "baseline_price",
  "ratio": 0.5
}
```

### 5. 计数检测（count）

检测指定时间窗口内的计数是否超过阈值：

```json
{
  "operator": "count",
  "field": "order_id",
  "time_window": 300,
  "user_field": "user_id",
  "threshold": 10
}
```

### 6. 分组计数检测（count_group_by）

检测按字段分组的数量是否超过阈值：

```json
{
  "operator": "count_group_by",
  "field": "user_id",
  "group_by": "ip_address",
  "time_window": 3600,
  "threshold": 5
}
```

### 7. AI 检测（ai_detect）

使用 AI 识别标签进行检测：

```json
{
  "operator": "ai_detect",
  "labels": ["abuse", "violence", "animal_abuse"],
  "confidence": 0.8
}
```

## 使用示例

### Java 代码示例

```java
@Autowired
private RuleEngineService ruleEngineService;

// 执行敏感词检测
public void checkSensitiveWords(String content, Integer userId) {
    Map<String, Object> context = new HashMap<>();
    context.put("content", content);
    
    RuleEngineExecuteRequest request = new RuleEngineExecuteRequest();
    request.setRuleType("sensitive_word");
    request.setEntityType("content");
    request.setEntityId(1);
    request.setUserId(userId);
    request.setContext(context);
    
    List<RuleEngineResult> results = ruleEngineService.executeAll(request);
    
    for (RuleEngineResult result : results) {
        if (result.isTriggered()) {
            if ("block".equals(result.getActionType())) {
                throw new RuntimeException("内容包含敏感词，已被拦截");
            } else if ("alert".equals(result.getActionType())) {
                log.warn("内容包含敏感词：{}", result.getRuleName());
            }
        }
    }
}

// 执行价格监控
public void checkPrice(Double price, Double baselinePrice, Integer productId) {
    Map<String, Object> context = new HashMap<>();
    context.put("price", price);
    context.put("baseline_price", baselinePrice);
    
    RuleEngineExecuteRequest request = new RuleEngineExecuteRequest();
    request.setRuleType("price_monitor");
    request.setEntityType("product");
    request.setEntityId(productId);
    request.setContext(context);
    
    List<RuleEngineResult> results = ruleEngineService.executeAll(request);
    
    for (RuleEngineResult result : results) {
        if (result.isTriggered() && "block".equals(result.getActionType())) {
            throw new RuntimeException("价格异常，已被拦截");
        }
    }
}
```

## 数据库表结构

### risk_rule_config - 风控规则配置表

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 主键 ID |
| rule_code | VARCHAR(50) | 规则编码（唯一） |
| rule_name | VARCHAR(100) | 规则名称 |
| rule_type | ENUM | 规则类型 |
| rule_description | VARCHAR(500) | 规则描述 |
| rule_expression | JSON | 规则表达式 |
| priority | INT | 优先级 |
| threshold_value | DECIMAL(20,4) | 阈值 |
| action_type | ENUM | 动作类型 |
| enabled | BOOLEAN | 是否启用 |
| version | INT | 版本号 |
| effective_at | TIMESTAMP | 生效时间 |
| expires_at | TIMESTAMP | 过期时间 |
| created_by | INT | 创建人 ID |
| updated_by | INT | 更新人 ID |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### risk_rule_hit_log - 风控规则命中日志表

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT | 主键 ID |
| rule_id | INT | 规则 ID |
| rule_code | VARCHAR(50) | 规则编码 |
| rule_name | VARCHAR(100) | 规则名称 |
| entity_type | ENUM | 实体类型 |
| entity_id | INT | 实体 ID |
| user_id | INT | 用户 ID |
| merchant_id | INT | 商家 ID |
| hit_value | DECIMAL(20,4) | 命中值 |
| threshold_value | DECIMAL(20,4) | 阈值 |
| action_taken | ENUM | 执行动作 |
| hit_context | JSON | 命中上下文 |
| hit_time | TIMESTAMP | 命中时间 |

## 注意事项

1. **规则优先级**：数字越大优先级越高，优先级高的规则先执行
2. **规则版本**：每次更新规则会自动增加版本号
3. **规则生效时间**：可设置规则的生效和过期时间，实现定时启停
4. **动作类型**：
   - block：拦截，立即停止后续操作
   - alert：告警，记录日志但不拦截
   - review：审核，标记为待审核状态
   - ignore：忽略，不采取任何行动
5. **性能考虑**：建议定期清理历史命中日志，避免数据量过大影响查询性能

## 扩展开发

### 添加新的规则操作符

1. 在 `RuleExpressionEvaluator` 类中添加新的评估方法
2. 在 `evaluate` 方法的 switch 语句中注册新的操作符
3. 编写单元测试验证新操作符的功能

### 添加新的规则类型

1. 在数据库中插入新规则类型的配置记录
2. 在业务代码中调用规则引擎执行
3. 根据执行结果采取相应的业务动作
