# 托管账户（Escrow）模块说明

## 概述

托管账户模块为宠物服务平台提供安全的交易担保机制。买家支付后，资金暂时冻结在托管账户中，待买家确认收货或服务完成后，资金才会释放给商家。

## 核心功能

### 1. 账户管理
- **创建账户**: 为用户和商家自动创建托管账户
- **账户查询**: 查询账户余额、冻结余额
- **交易历史**: 查看所有资金流水记录

### 2. 资金托管流程
```
用户支付 → 资金转入用户托管账户 → 冻结资金 → 
商家发货/提供服务 → 用户确认 → 解冻并释放资金给商家
```

### 3. 保证期管理
- **商品订单**: 发货后 7 天自动确认收货
- **服务订单**: 服务完成后 3 天自动释放资金
- **定时任务**: 每天凌晨自动处理超时订单

## 数据库表结构

### escrow_account - 托管账户表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 账户 ID |
| user_id | INT | 用户 ID |
| merchant_id | INT | 商家 ID |
| account_type | VARCHAR | 账户类型 (USER/MERCHANT) |
| balance | DECIMAL | 账户余额 |
| frozen_balance | DECIMAL | 冻结余额 |
| status | VARCHAR | 账户状态 (ACTIVE/FROZEN/CLOSED) |

### escrow_transaction - 托管流水表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 交易 ID |
| account_id | INT | 账户 ID |
| transaction_type | VARCHAR | 交易类型 |
| amount | DECIMAL | 交易金额 |
| balance_before | DECIMAL | 交易前余额 |
| balance_after | DECIMAL | 交易后余额 |
| related_order_id | INT | 关联订单 ID |
| description | VARCHAR | 交易描述 |

## 交易类型说明

| 类型 | 说明 | 触发时机 |
|------|------|----------|
| TRANSFER_IN | 转入 | 支付成功，资金进入托管账户 |
| TRANSFER_OUT | 转出 | 退款或提现 |
| FREEZE | 冻结 | 支付成功后立即冻结 |
| UNFREEZE | 解冻 | 确认收货/服务完成后解冻 |
| RELEASE | 释放 | 资金从冻结状态转为可用 |

## API 接口

### 1. 获取托管账户信息
```
GET /api/escrow/account
```

### 2. 获取交易历史
```
GET /api/escrow/transactions
参数:
- startDate: 开始时间 (可选)
- endDate: 结束时间 (可选)
- transactionType: 交易类型 (可选)
- page: 页码 (默认 0)
- size: 每页大小 (默认 20)
```

### 3. 确认收货（商品订单）
```
POST /api/escrow/orders/{orderId}/confirm-receipt
```

### 4. 确认服务完成（服务订单）
```
POST /api/escrow/orders/{orderId}/confirm-completion
```

### 5. 商家确认发货
```
POST /api/escrow/orders/{orderId}/confirm-delivery
```

### 6. 获取账户余额统计
```
GET /api/escrow/account/stats
返回:
{
  "balance": 1000.00,      // 总余额
  "frozenBalance": 200.00, // 冻结余额
  "availableBalance": 800.00 // 可用余额
}
```

## 服务层方法

### EscrowAccountService

```java
// 创建账户
EscrowAccount createAccount(Integer userId, Integer merchantId, String accountType);

// 获取账户
EscrowAccount getAccount(Integer userId, Integer merchantId);

// 冻结金额
EscrowTransaction freezeAmount(Integer accountId, BigDecimal amount, 
                               Integer orderId, String description);

// 解冻金额
EscrowTransaction unfreezeAmount(Integer accountId, BigDecimal amount, 
                                 Integer orderId, String description);

// 转入资金
EscrowTransaction transferIn(Integer accountId, BigDecimal amount, 
                             Integer orderId, String description);

// 转出资金
EscrowTransaction transferOut(Integer accountId, BigDecimal amount, 
                              Integer orderId, String description);

// 获取交易历史
Page<EscrowTransaction> getTransactionHistory(Integer accountId, 
                                              LocalDateTime startDate,
                                              LocalDateTime endDate, 
                                              String transactionType,
                                              Pageable pageable);

// 确认收货
boolean confirmReceipt(Integer orderId, Integer userId);

// 确认服务完成
boolean confirmServiceCompletion(Integer orderId, Integer userId);

// 确认发货
boolean confirmDelivery(Integer orderId, Integer merchantId);

// 自动确认收货
int autoConfirmReceipt();

// 自动释放资金
int autoReleaseFunds();

// 释放资金并分账
boolean releaseFundsAndDistribute(Integer orderId);
```

## 订单状态流转

### 商品订单
```
PENDING_PAYMENT → PAID → IN_ESCROW → SHIPPED → COMPLETED
                                    ↓
                              (用户确认或自动确认)
```

### 服务订单
```
PENDING_PAYMENT → PAID → IN_ESCROW → COMPLETED
                              ↓
                        (服务完成确认)
```

## 定时任务

### EscrowScheduledTasks

```java
// 每天凌晨 2 点执行自动确认收货
@Scheduled(cron = "0 0 2 * * ?")
public void autoConfirmReceiptTask()

// 每天凌晨 3 点执行自动释放资金
@Scheduled(cron = "0 0 3 * * ?")
public void autoReleaseFundsTask()
```

## 事件监听

### PaymentSuccessListener

监听支付成功事件，自动执行:
1. 创建用户和商家托管账户（如不存在）
2. 将支付金额转入用户托管账户
3. 冻结相应金额
4. 更新订单托管状态为 IN_ESCROW

```java
@EventListener(PaymentSuccessEvent.class)
@Transactional
public void handlePaymentSuccess(PaymentSuccessEvent event)
```

## 集成说明

### 1. 与 PaymentService 集成
- 支付成功后触发 PaymentSuccessEvent
- PaymentSuccessListener 监听事件并处理资金托管

### 2. 与 ProductOrderService 集成
- 添加 getOrdersAutoConfirmReceipt() 方法
- 返回需要自动确认的商品订单列表

### 3. 与 AppointmentService 集成
- 添加 getOrdersAutoReleaseFunds() 方法
- 返回需要自动释放资金的服务订单列表

### 4. 与 DistributionService 集成
- 资金释放时触发分账
- 根据分账规则分配资金给平台和商家

## 使用示例

### 用户确认收货
```java
@Autowired
private EscrowAccountService escrowAccountService;

@PostMapping("/orders/{id}/confirm")
public ApiResponse<Void> confirmReceipt(@PathVariable Integer id, 
                                        @AuthenticationPrincipal UserDetails user) {
    Integer userId = Integer.parseInt(user.getUsername());
    boolean success = escrowAccountService.confirmReceipt(id, userId);
    return success ? ApiResponse.success() : ApiResponse.error("确认失败");
}
```

### 查询账户余额
```java
@GetMapping("/balance")
public ApiResponse<BigDecimal> getBalance(@AuthenticationPrincipal UserDetails user) {
    Integer userId = Integer.parseInt(user.getUsername());
    EscrowAccount account = escrowAccountService.getUserAccount(userId);
    return ApiResponse.success(account.getBalance());
}
```

## 注意事项

### 1. 事务管理
- 所有资金操作必须使用@Transactional 注解
- 确保操作的原子性，防止数据不一致

### 2. 并发控制
- 使用数据库乐观锁（版本号或余额校验）
- 防止重复扣款或超额冻结

### 3. 异常处理
- 资金操作失败时及时回滚
- 记录详细的错误日志
- 提供友好的错误提示

### 4. 安全性
- 验证用户权限，防止越权操作
- 金额计算使用 BigDecimal
- 所有操作记录流水

### 5. 性能优化
- 添加必要的数据库索引
- 定时任务分批处理
- 考虑使用缓存减少数据库查询

## 测试建议

### 单元测试
```java
@Test
public void testFreezeAmount() {
    // 测试冻结金额
    EscrowAccount account = escrowAccountService.createAccount(1, null, "USER");
    escrowAccountService.transferIn(account.getId(), new BigDecimal("100"), 1, "测试");
    EscrowTransaction tx = escrowAccountService.freezeAmount(
        account.getId(), new BigDecimal("50"), 1, "测试冻结");
    
    assertNotNull(tx);
    assertEquals("FREEZE", tx.getTransactionType());
}
```

### 集成测试
1. 测试完整的支付 - 托管 - 确认流程
2. 测试定时任务自动确认功能
3. 测试异常场景（余额不足、重复操作等）

## 部署说明

### 1. 数据库迁移
```bash
# 执行迁移脚本
mysql -u root -p petshop < migrations/V20260426__create_escrow_accounts.sql
```

### 2. 启用定时任务
确保应用配置中启用定时任务:
```properties
spring.task.scheduling.enabled=true
```

### 3. 配置扫描路径
确保 Spring 扫描到相关组件:
```java
@ComponentScan(basePackages = {
    "com.petshop.orderhub",
    "com.petshop.config"
})
```

## 监控与告警

### 关键指标
- 托管账户总数
- 冻结资金总额
- 待确认订单数量
- 自动确认成功率

### 告警规则
- 冻结失败率 > 1%
- 定时任务执行失败
- 账户余额异常波动

## 常见问题

### Q: 为什么需要托管账户？
A: 托管账户提供交易担保，保护买卖双方权益，确保资金安全。

### Q: 保证期可以自定义吗？
A: 可以，修改 EscrowAccountServiceImpl 中的常量:
```java
private static final int PRODUCT_GUARANTEE_DAYS = 7;  // 商品保证期
private static final int SERVICE_GUARANTEE_DAYS = 3;  // 服务保证期
```

### Q: 如何处理退款？
A: 退款时从未冻结的金额中扣除，原路返回给用户。

### Q: 分账比例如何设置？
A: 通过 distribution_rule 表配置，支持不同订单类型设置不同比例。

## 版本历史

### v1.0.0 (2026-04-26)
- 初始版本
- 实现基本的资金托管功能
- 支持自动确认收货和释放资金
- 集成支付系统和分账系统

## 联系方式

如有问题，请联系开发团队或查看项目文档。
