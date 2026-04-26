# 异常处理模块快速参考指南

## 一、快速开始

### 1. 数据库初始化

```bash
# 进入项目根目录
cd e:\g\petshop

# 执行数据库迁移
mysql -u root -p123456 cg < migrations/exception_handling_module.sql
```

### 2. 验证安装

启动应用后访问：
- Swagger UI: http://localhost:8080/swagger-ui.html
- 异常列表接口：GET http://localhost:8080/api/exception/list

---

## 二、常用 API 速查

### 异常处理

| 操作 | 方法 | 路径 | 权限 |
|------|------|------|------|
| 查询列表 | GET | /api/exception/list | ADMIN/STAFF |
| 获取详情 | GET | /api/exception/{id} | ADMIN/STAFF |
| 分配处理人 | POST | /api/exception/{id}/assign | ADMIN |
| 解决异常 | POST | /api/exception/{id}/resolve | ADMIN/STAFF |
| 关闭异常 | POST | /api/exception/{id}/close | ADMIN |
| 升级异常 | POST | /api/exception/{id}/escalate | ADMIN |
| 待处理列表 | GET | /api/exception/pending | ADMIN/STAFF |
| 超时列表 | GET | /api/exception/overdue | ADMIN/STAFF |
| 统计信息 | GET | /api/exception/statistics | ADMIN/STAFF |
| 处理进度 | GET | /api/exception/{id}/progress | ADMIN/STAFF/USER |

### 规则管理

| 操作 | 方法 | 路径 | 权限 |
|------|------|------|------|
| 创建规则 | POST | /api/exception/rule | ADMIN |
| 更新规则 | PUT | /api/exception/rule | ADMIN |
| 删除规则 | DELETE | /api/exception/rule/{id} | ADMIN |
| 获取详情 | GET | /api/exception/rule/{id} | ADMIN/STAFF |
| 规则列表 | GET | /api/exception/rule/list | ADMIN/STAFF |
| 启用规则 | GET | /api/exception/rule/active | ALL |
| 版本历史 | GET | /api/exception/rule/{id}/versions | ADMIN/STAFF |
| 升级版本 | POST | /api/exception/rule/{id}/upgrade | ADMIN |
| 规则统计 | GET | /api/exception/rule/{id}/statistics | ADMIN/STAFF |
| 执行排名 | GET | /api/exception/rule/ranking | ADMIN/STAFF |

### 订单异常

| 操作 | 方法 | 路径 | 权限 |
|------|------|------|------|
| 上报异常 | POST | /api/exception/order/report | USER/MERCHANT/ADMIN |
| 处理异常 | POST | /api/exception/order/{id}/handle | ADMIN/STAFF |
| 执行补偿 | POST | /api/exception/order/{id}/compensate | ADMIN/STAFF |
| 异常统计 | GET | /api/exception/order/statistics | ADMIN/STAFF/MERCHANT |
| 我的异常 | GET | /api/exception/order/my-exceptions | USER |

---

## 三、异常代码速查

### 异常等级

| 等级 | 代码 | 说明 | 处理时效 |
|------|------|------|----------|
| INFO | 1 | 信息级 | 24 小时 |
| WARNING | 2 | 警告级 | 4 小时 |
| ERROR | 3 | 错误级 | 1 小时 |
| CRITICAL | 4 | 严重级 | 立即 |

### 异常状态

| 状态 | 代码 | 说明 |
|------|------|------|
| 待处理 | PENDING | 等待处理 |
| 处理中 | PROCESSING | 正在处理 |
| 已解决 | RESOLVED | 已解决 |
| 已关闭 | CLOSED | 已关闭 |
| 已升级 | ESCALATED | 已升级 |

### 订单异常类型

| 代码 | 类型 | 说明 |
|------|------|------|
| 1001 | ORDER_CREATE | 下单失败 |
| 1002 | ORDER_PAY | 支付失败 |
| 1003 | ORDER_DELIVERY | 发货失败 |
| 1004 | ORDER_RECEIVE | 收货异常 |
| 1005 | ORDER_CANCEL | 取消失败 |
| 1006 | ORDER_REFUND | 退款失败 |

### 服务异常类型

| 代码 | 类型 | 说明 |
|------|------|------|
| 2001 | SERVICE_QUALITY | 服务质量 |
| 2002 | SERVICE_STAFF_LEAVE | 人员请假 |
| 2003 | SERVICE_SCHEDULE | 排期冲突 |
| 2004 | SERVICE_NO_SHOW | 未履约 |
| 2005 | SERVICE_COMPLETION | 完成异常 |

### 商品异常类型

| 代码 | 类型 | 说明 |
|------|------|------|
| 3001 | PRODUCT_QUALITY | 质量问题 |
| 3002 | PRODUCT_EXPIRED | 已过期 |
| 3003 | PRODUCT_NEAR_EXPIRY | 临期 |
| 3004 | PRODUCT_RECALL | 召回 |
| 3005 | PRODUCT_STOCK | 库存 |
| 3006 | PRODUCT_DAMAGE | 破损 |

### 系统异常类型

| 代码 | 类型 | 说明 |
|------|------|------|
| 4001 | SYSTEM_CRASH | 崩溃 |
| 4002 | SYSTEM_TIMEOUT | 超时 |
| 4003 | SYSTEM_DATABASE | 数据库 |
| 4004 | SYSTEM_CACHE | 缓存 |
| 4005 | SYSTEM_NETWORK | 网络 |
| 4006 | SYSTEM_API | 接口 |
| 4007 | SYSTEM_DATA_LOSS | 数据丢失 |

### 补偿类型

| 类型 | 代码 | 说明 |
|------|------|------|
| 无补偿 | NONE | 无 |
| 优惠券 | COUPON | 优惠券 |
| 退款 | REFUND | 退款 |
| 积分 | POINTS | 积分 |
| 现金 | CASH | 现金 |
| 其他 | OTHER | 其他 |

---

## 四、cURL 命令示例

### 1. 上报订单异常

```bash
curl -X POST http://localhost:8080/api/exception/order/report \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d "exceptionType=1002" \
  -d "orderId=ORD123456" \
  -d "description=支付时系统超时"
```

### 2. 分配异常

```bash
curl -X POST http://localhost:8080/api/exception/123/assign \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d "handlerId=1001" \
  -d "handlerName=张三" \
  -d "remark=请尽快处理"
```

### 3. 解决异常

```bash
curl -X POST http://localhost:8080/api/exception/123/resolve \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d "solution=已重新创建订单并补偿 20 元优惠券" \
  -d "handlerId=1001" \
  -d "handlerName=张三"
```

### 4. 执行补偿

```bash
curl -X POST http://localhost:8080/api/exception/order/123/compensate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d "compensationType=COUPON" \
  -d "compensationAmount=20"
```

### 5. 创建规则

```bash
curl -X POST http://localhost:8080/api/exception/rule \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "ruleName": "订单支付失败自动补偿",
    "ruleDescription": "支付失败自动发放 20 元优惠券",
    "ruleType": "AUTO",
    "applicableExceptionTypes": "[1002]",
    "businessType": "order",
    "priority": 1,
    "autoActions": "{\"type\": \"COUPON\", \"amount\": 20}",
    "timeoutMinutes": 30,
    "expectedResolveMinutes": 120,
    "compensationRules": "{\"type\": \"COUPON\", \"amount\": 20}"
  }'
```

### 6. 查询统计

```bash
curl -X GET "http://localhost:8080/api/exception/statistics?startTime=2026-04-01T00:00:00&endTime=2026-04-30T23:59:59" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 五、Java 代码示例

### 1. 创建并处理异常

```java
@Autowired
private ExceptionHandlerService exceptionHandlerService;

// 创建异常记录
ExceptionRecord record = ExceptionUtils.createExceptionRecord(
    ExceptionType.ORDER_PAY,
    "订单支付失败",
    "用户支付时系统超时，已扣款但订单未创建",
    exception,
    "ORD123456",
    "order",
    userId,
    merchantId
);

// 处理异常
ExceptionHandleResult result = exceptionHandlerService.handleException(record);

if (result.getSuccess()) {
    log.info("异常处理成功：{}", result.getExceptionNo());
} else {
    log.error("异常处理失败：{}", result.getMessage());
}
```

### 2. 执行补偿

```java
@Autowired
private ExceptionHandlerService exceptionHandlerService;

// 执行补偿
CompensationResult compResult = exceptionHandlerService.compensate(
    record,
    "COUPON",
    new BigDecimal("20")
);

if (compResult.getSuccess()) {
    log.info("补偿成功：{}", compResult.getMessage());
}
```

### 3. 查询异常统计

```java
@Autowired
private ExceptionRecordService exceptionRecordService;

// 查询待处理异常
List<ExceptionRecord> pending = exceptionRecordService.getPendingExceptions("order", 20);

// 查询超时异常
List<ExceptionRecord> overdue = exceptionRecordService.getOverdueExceptions();

// 统计信息
Map<String, Object> stats = exceptionRecordService.getExceptionStatistics(
    null,  // exceptionType
    "PENDING",  // status
    LocalDateTime.now().minusDays(7),  // startTime
    LocalDateTime.now()  // endTime
);
```

---

## 六、常见问题

### Q1: 如何添加新的异常类型？

**A**: 在 `ExceptionType.java` 枚举中添加新类型：

```java
NEW_TYPE(9001, "新异常类型", "new", "描述")
```

### Q2: 如何自定义异常处理器？

**A**: 继承 `BaseExceptionHandler` 类：

```java
@Service
public class CustomExceptionHandler extends BaseExceptionHandler {
    @Override
    protected ExceptionType[] getSupportedExceptionTypes() {
        return new ExceptionType[]{ExceptionType.NEW_TYPE};
    }
    
    @Override
    protected ExceptionHandleResult autoHandle(ExceptionRecord record, ExceptionRule rule) {
        // 实现自动处理逻辑
        return ExceptionHandleResult.success(...);
    }
    
    // 实现其他抽象方法...
}
```

### Q3: 如何配置自动补偿？

**A**: 创建规则时配置 `compensationRules`：

```json
{
  "compensationRules": "{\"type\": \"COUPON\", \"amount\": 20}"
}
```

### Q4: 异常如何自动升级？

**A**: 系统会自动检测超时异常并升级。也可手动调用：

```java
exceptionHandlerService.escalate(exceptionId, "升级原因");
```

### Q5: 如何导出异常记录？

**A**: 调用导出接口：

```bash
curl -X POST http://localhost:8080/api/exception/export \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d "ids=[1,2,3]" \
  -d "format=xlsx"
```

---

## 七、开发建议

1. **异常上报**: 在 catch 块中立即上报异常
2. **日志记录**: 记录完整的异常堆栈和上下文信息
3. **用户通知**: 及时处理并通知用户
4. **补偿措施**: 根据异常等级提供适当补偿
5. **审计追踪**: 所有操作都会记录审计日志

---

## 八、技术支持

- **API 文档**: http://localhost:8080/swagger-ui.html
- **完整文档**: docs/exception-handling-api-docs.md
- **总结文档**: docs/exception-handling-summary.md
- **数据库脚本**: migrations/exception_handling_module.sql
