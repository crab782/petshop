# 库存管控功能测试指南

> 表名核对（2026-12-30）：第 115 行的 `inventory_out_record` 应为 `erp_inventory_out_record`，实际建表见 `src/main/resources/db/migration/V3__create_entity_tables.sql`。其余 `erp_inventory*` 表名与当前 Flyway 脚本一致。

## 测试准备

### 1. 数据库准备

确保以下数据库表存在：
- `erp_inventory` - 库存主表
- `erp_inventory_warning` - 库存预警表
- `erp_inventory_ledger` - 库存台账表
- `erp_inventory_in_record` - 入库记录表
- `erp_inventory_out_record` - 出库记录表
- `product` - 商品表（包含 stock 和 low_stock_threshold 字段）

### 2. 测试数据准备

```sql
-- 创建测试商品
INSERT INTO product (merchant_id, name, price, stock, low_stock_threshold, status) 
VALUES 
(1, '测试商品 1', 99.00, 100, 10, 'enabled'),
(1, '测试商品 2', 199.00, 5, 10, 'enabled'),  -- 低库存商品
(1, '测试商品 3', 299.00, 0, 10, 'enabled');  -- 缺货商品

-- 创建测试库存记录
INSERT INTO erp_inventory (merchant_id, inventory_type, business_id, name, current_quantity, available_quantity, locked_quantity, cost_price, status)
VALUES
(1, 'product', 1, '测试商品 1', 100, 100, 0, 50.00, 'normal'),
(1, 'product', 2, '测试商品 2', 5, 5, 0, 100.00, 'warning'),
(1, 'product', 3, '测试商品 3', 0, 0, 0, 150.00, 'shortage');
```

---

## 功能测试

### 测试 1：库存锁定功能

#### API 请求

```bash
POST http://localhost:8080/api/merchant/erp/inventory/lock/stock
Content-Type: application/x-www-form-urlencoded

merchantId=1&productId=1&quantity=5&orderNo=ORDER20260426001&lockType=ORDER
```

#### 预期响应

```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": {
    "success": true,
    "productId": 1,
    "lockedQuantity": 5,
    "availableStock": 95,
    "message": "库存锁定成功"
  }
}
```

#### 验证

```sql
-- 检查库存记录
SELECT * FROM erp_inventory WHERE business_id = 1;
-- 应该显示：current_quantity=100, locked_quantity=5, available_quantity=95

-- 检查台账记录
SELECT * FROM erp_inventory_ledger WHERE business_id = 1 ORDER BY created_at DESC LIMIT 1;
-- 应该显示一条锁定记录
```

---

### 测试 2：库存扣减功能

#### API 请求

```bash
POST http://localhost:8080/api/merchant/erp/inventory/deduct/stock
Content-Type: application/x-www-form-urlencoded

merchantId=1&productId=1&quantity=5&orderNo=ORDER20260426001&lockType=PAYMENT
```

#### 预期响应

```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": {
    "success": true,
    "productId": 1,
    "deductedQuantity": 5,
    "currentStock": 95,
    "message": "库存扣减成功"
  }
}
```

#### 验证

```sql
-- 检查库存记录
SELECT * FROM erp_inventory WHERE business_id = 1;
-- 应该显示：current_quantity=95, locked_quantity=0, available_quantity=95

-- 检查出库记录
SELECT * FROM inventory_out_record WHERE product_id = 1 ORDER BY created_at DESC LIMIT 1;
```

---

### 测试 3：释放锁定库存

#### API 请求

```bash
POST http://localhost:8080/api/merchant/erp/inventory/release/locked-stock
Content-Type: application/x-www-form-urlencoded

merchantId=1&productId=1&quantity=3&orderNo=ORDER20260426002&reason=订单取消
```

#### 预期响应

```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": {
    "success": true,
    "productId": 1,
    "releasedQuantity": 3,
    "availableStock": 98,
    "message": "锁定库存释放成功"
  }
}
```

---

### 测试 4：库存预警检查

#### API 请求

```bash
POST http://localhost:8080/api/merchant/erp/inventory/warning/check-and-generate
Content-Type: application/x-www-form-urlencoded

merchantId=1
```

#### 预期响应

```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": "预警检查完成，共生成 2 条预警"
}
```

#### 验证

```sql
-- 检查预警记录
SELECT * FROM erp_inventory_warning WHERE merchant_id = 1 ORDER BY created_at DESC;
-- 应该显示低库存预警记录（商品 2 和商品 3）
```

---

### 测试 5：获取预警列表

#### API 请求

```bash
GET http://localhost:8080/api/merchant/erp/inventory/warning/list-enhanced?merchantId=1&status=pending
```

#### 预期响应

```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "id": 1,
      "warningNumber": "WARN20260426000001",
      "merchantId": 1,
      "businessId": 2,
      "warningType": "low_stock",
      "warningLevel": "high",
      "warningContent": "低库存预警：当前可用库存 5，低于阈值 10",
      "handleStatus": "pending"
    }
  ]
}
```

---

### 测试 6：处理预警

#### API 请求

```bash
POST http://localhost:8080/api/merchant/erp/inventory/warning/process?id=1
Content-Type: application/x-www-form-urlencoded

handlerId=1&handleMeasure=已安排补货&handleResult=预计 3 天后到货
```

#### 预期响应

```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": "预警处理成功"
}
```

---

### 测试 7：库存周转率统计

#### API 请求

```bash
GET http://localhost:8080/api/merchant/erp/inventory/stats/turnover-rate?merchantId=1&startDate=2026-03-26T00:00:00&endDate=2026-04-26T23:59:59
```

#### 预期响应

```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": {
    "totalSales": 5000.00,
    "totalInventory": 10000.00,
    "avgTurnoverRate": 0.5000,
    "turnoverDays": 60.00,
    "productTurnover": [
      {
        "productId": 1,
        "productName": "测试商品 1",
        "inventoryValue": 5000.00,
        "salesValue": 2500.00,
        "turnoverRate": 0.5000
      }
    ]
  }
}
```

---

### 测试 8：滞销品分析

#### API 请求

```bash
GET http://localhost:8080/api/merchant/erp/inventory/stats/slow-moving?merchantId=1&days=90
```

#### 预期响应

```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": {
    "slowMovingProducts": [
      {
        "productId": 3,
        "productName": "测试商品 3",
        "currentStock": 0,
        "inventoryValue": 0.00,
        "daysWithoutSale": 90,
        "slowMovingLevel": "中度滞销"
      }
    ],
    "totalCount": 1,
    "thresholdDays": 90,
    "totalInventoryValue": 0.00
  }
}
```

---

### 测试 9：库存 ABC 分析

#### API 请求

```bash
GET http://localhost:8080/api/merchant/erp/inventory/stats/abc-analysis?merchantId=1
```

#### 预期响应

```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": {
    "totalValue": 15000.00,
    "abcItems": [
      {
        "productId": 1,
        "productName": "测试商品 1",
        "inventoryValue": 5000.00,
        "abcClass": "A",
        "cumulativePercentage": 33.33
      }
    ],
    "abcCount": {
      "A": 1,
      "B": 1,
      "C": 1
    },
    "abcValue": {
      "A": 5000.00,
      "B": 500.00,
      "C": 50.00
    }
  }
}
```

---

### 测试 10：库存汇总报表

#### API 请求

```bash
GET http://localhost:8080/api/merchant/erp/inventory/stats/summary-report?merchantId=1&startDate=2026-03-26T00:00:00&endDate=2026-04-26T23:59:59
```

#### 预期响应

```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": {
    "totalSkus": 3,
    "totalInventoryValue": 10000.00,
    "warningCount": 2,
    "totalInCount": 100,
    "totalOutCount": 50,
    "startDate": "2026-03-26T00:00:00",
    "endDate": "2026-04-26T23:59:59"
  }
}
```

---

## 前端页面测试

### 访问库存报表页面

1. 启动前端开发服务器：
```bash
cd petshop-vue
npm run dev
```

2. 访问库存报表页面：
```
http://localhost:5173/merchant/erp/inventory/report
```

### 测试要点

1. ✅ **库存概览卡片显示**
   - 总库存 SKU 数
   - 库存总金额
   - 预警商品数
   - 期间入库/出库数

2. ✅ **库存周转率分析**
   - 图表显示正常
   - 数据表格正确
   - 日期范围选择有效

3. ✅ **滞销品分析**
   - 滞销天数筛选有效
   - 滞销等级标签颜色正确

4. ✅ **ABC 分析**
   - 饼图显示正常
   - ABC 分类说明清晰

5. ✅ **库龄分析**
   - 库龄分布饼图正常
   - 库龄说明完整

6. ✅ **库存结构分析**
   - 结构饼图正常
   - 结构分析说明完整

---

## 集成测试场景

### 场景 1：完整的订单流程

1. **用户下单** → 锁定库存
2. **用户支付** → 扣减库存
3. **商家发货** → 出库记录
4. **用户确认收货** → 完成

### 场景 2：订单取消流程

1. **用户下单** → 锁定库存
2. **用户取消订单** → 释放锁定库存
3. **库存恢复可用**

### 场景 3：库存预警处理流程

1. **系统自动检查** → 生成预警
2. **商家收到预警通知**
3. **商家处理预警** → 补货/促销
4. **预警解除**

---

## 性能测试

### 并发锁定测试

使用 JMeter 或类似工具进行并发测试：

```
线程数：100
循环次数：10
接口：/api/merchant/erp/inventory/lock/stock
```

**预期结果：**
- 无超卖现象
- 库存数据准确
- 响应时间 < 200ms

---

## 测试检查清单

- [ ] 库存锁定功能正常
- [ ] 库存扣减功能正常
- [ ] 库存释放功能正常
- [ ] 预警自动生成正常
- [ ] 预警处理功能正常
- [ ] 周转率统计准确
- [ ] 滞销品分析准确
- [ ] ABC 分析准确
- [ ] 库龄分析准确
- [ ] 前端页面显示正常
- [ ] 图表渲染正常
- [ ] 数据导出功能（如有）
- [ ] 并发测试通过
- [ ] 事务回滚测试通过

---

## 常见问题排查

### 问题 1：库存锁定失败

**可能原因：**
- 库存不足
- 商品不存在
- 数据库锁竞争

**排查方法：**
```sql
-- 检查商品库存
SELECT stock, low_stock_threshold FROM product WHERE id = ?;

-- 检查锁定记录
SELECT * FROM erp_inventory WHERE business_id = ?;
```

### 问题 2：预警未生成

**可能原因：**
- 定时任务未执行
- 阈值设置不正确
- 库存状态判断逻辑错误

**排查方法：**
```sql
-- 检查定时任务日志
SELECT * FROM sys_job_log WHERE job_name LIKE '%warning%' ORDER BY create_time DESC;

-- 检查预警阈值设置
SELECT * FROM erp_inventory_warning WHERE merchant_id = ?;
```

### 问题 3：统计数据不准确

**可能原因：**
- 台账记录缺失
- 计算逻辑错误
- 日期范围不正确

**排查方法：**
```sql
-- 检查台账记录完整性
SELECT COUNT(*) FROM erp_inventory_ledger WHERE merchant_id = ?;

-- 验证周转率计算
SELECT SUM(change_quantity) FROM erp_inventory_ledger 
WHERE merchant_id = ? AND change_type = 'sales';
```

---

## 测试报告模板

```markdown
# 库存管控功能测试报告

## 测试概况
- 测试日期：2026-04-26
- 测试人员：XXX
- 测试环境：开发环境

## 测试结果

### 功能测试
- 库存锁定：✅ 通过
- 库存扣减：✅ 通过
- 库存释放：✅ 通过
- 预警生成：✅ 通过
- 预警处理：✅ 通过

### 统计报表
- 周转率分析：✅ 通过
- 滞销品分析：✅ 通过
- ABC 分析：✅ 通过
- 库龄分析：✅ 通过

### 前端页面
- 报表页面：✅ 通过
- 图表显示：✅ 通过

## 发现的问题
1. [问题描述]
2. [问题描述]

## 建议
1. [改进建议]
2. [改进建议]
```

---

祝测试顺利！
