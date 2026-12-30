# 商品库存管控功能实现总结

> 表名核对（2026-12-30）：本文第 59–63 行列出的 `inventory_in_record`、`inventory_out_record`、`inventory_ledger`、`inventory_check`、`inventory_transfer` 缺少 `erp_` 前缀；当前 Flyway 脚本 `src/main/resources/db/migration/V3__create_entity_tables.sql` 中的实际表名为 `erp_inventory*`。

## 概述

本次实现了完整的商品库存管控系统，包括库存预警、库存操作记录、库存锁定机制和库存统计报表四大核心功能模块。

## 实现的功能模块

### 1. 库存预警系统 ✅

#### 后端实现

**新增服务接口和实现类：**
- `InventoryWarningEnhancedService` - 库存预警增强服务接口
- `InventoryWarningEnhancedServiceImpl` - 库存预警增强服务实现类

**主要功能：**
- ✅ **低库存预警**：当可用库存低于阈值时自动触发预警
  - 支持多级预警级别（low/medium/high/critical）
  - 根据商品设置的 `lowStockThreshold` 自动判断
  - 预警级别根据库存低于阈值的百分比自动判定

- ✅ **超储预警**：当库存超过最高库存时触发预警
  - 防止库存积压，优化资金占用
  - 自动计算超储程度并分级预警

- ✅ **近效期预警**：商品距离过期 30 天内自动预警
  - 支持分批次的有效期管理
  - 根据距离过期天数自动分级（7 天/15 天/30 天）

- ✅ **已过期预警**：商品已过期立即触发紧急预警

- ✅ **自动预警生成**：定时任务每天 8 点自动检查并生成预警
  - 使用 Spring Schedule 实现定时任务
  - 支持手动触发预警检查

- ✅ **预警阈值设置**：支持为每个商品设置最低/最高库存阈值

- ✅ **预警处理**：支持单个/批量处理预警，记录处理措施和结果

#### API 接口

```java
POST /api/merchant/erp/inventory/warning/check-and-generate
GET  /api/merchant/erp/inventory/warning/list-enhanced
GET  /api/merchant/erp/inventory/warning/statistics-enhanced
POST /api/merchant/erp/inventory/warning/process
POST /api/merchant/erp/inventory/warning/batch-process-enhanced
POST /api/merchant/erp/inventory/warning/set-threshold-enhanced
```

---

### 2. 库存操作记录 ✅

#### 后端实现

**已有的数据库表：**
- `inventory_in_record` - 入库记录表
- `inventory_out_record` - 出库记录表
- `inventory_ledger` - 库存台账（流水记录）
- `inventory_check` - 库存盘点表
- `inventory_transfer` - 库存调拨表

**主要功能：**
- ✅ **入库管理**：支持采购入库、退货入库、调拨入库等
- ✅ **出库管理**：支持销售出库、退货出库、调拨出库、报损出库等
- ✅ **库存盘点**：支持定期盘点、动态盘点，自动处理盘盈盘亏
- ✅ **库存调拨**：支持仓库间调拨，包含申请、审批、执行流程
- ✅ **库存台账**：完整记录每次库存变动，包含变动前后结存

#### 台账记录字段说明

```java
public class InventoryLedger {
    private Integer id;
    private Integer merchantId;
    private Integer inventoryId;
    private String changeType; // in/out/adjust/transfer/check
    private Integer changeQuantity; // 变动数量（正数增加，负数减少）
    private Integer beforeBalance; // 变动前结存
    private Integer afterBalance; // 变动后结存
    private String sourceNo; // 来源单号
    private String remark; // 备注
}
```

---

### 3. 库存锁定机制 ✅

#### 后端实现

**新增服务接口和实现类：**
- `InventoryLockService` - 库存锁定服务接口
- `InventoryLockServiceImpl` - 库存锁定服务实现类

**主要功能：**
- ✅ **下单锁定**：用户下单时锁定库存，防止超卖
  - 锁定后库存从"可用库存"转入"锁定库存"
  - 支持批量锁定（多个商品）

- ✅ **支付扣减**：用户支付后扣减锁定库存
  - 从"锁定库存"扣减为实际出库
  - 同步更新商品总库存

- ✅ **订单取消释放**：订单取消时释放锁定库存
  - 锁定库存转回可用库存
  - 记录释放原因

- ✅ **库存状态查询**：实时查询商品的库存状态
  - 当前库存、锁定库存、可用库存
  - 库存状态判断（充足/正常/紧张/缺货）

#### 库存状态流转

```
总库存 = 可用库存 + 锁定库存

下单：可用库存 → 锁定库存
支付：锁定库存 → 扣减（出库）
取消：锁定库存 → 可用库存
```

#### API 接口

```java
POST /api/merchant/erp/inventory/lock/stock          // 锁定库存
POST /api/merchant/erp/inventory/deduct/stock        // 扣减库存
POST /api/merchant/erp/inventory/release/locked-stock // 释放锁定库存
GET  /api/merchant/erp/inventory/stock-status        // 获取库存状态
POST /api/merchant/erp/inventory/lock/batch          // 批量锁定库存
```

#### 与订单服务集成

在 `OrderUnifiedServiceImpl` 中已有 `lockStock` 方法，可以集成新的库存锁定服务：

```java
@Autowired
private InventoryLockService inventoryLockService;

@Override
@Transactional(rollbackFor = Exception.class)
public CreateOrderResponse createProductOrder(Integer userId, CreateOrderRequest request) {
    // ... 创建订单逻辑
    
    // 锁定库存
    List<Map<String, Integer>> items = orderItems.stream()
        .map(item -> {
            Map<String, Integer> map = new HashMap<>();
            map.put("productId", item.getItemId());
            map.put("quantity", item.getQuantity());
            return map;
        })
        .collect(Collectors.toList());
    
    inventoryLockService.batchLockStock(merchantId, items, orderNo, "ORDER");
    
    return new CreateOrderResponse(order.getId(), order.getOrderNo());
}
```

---

### 4. 库存统计报表 ✅

#### 后端实现

**新增服务接口和实现类：**
- `InventoryStatsService` - 库存统计服务接口
- `InventoryStatsServiceImpl` - 库存统计服务实现类

**主要功能：**
- ✅ **库存周转率分析**
  - 计算指定期间内的库存周转率
  - 周转率 = 销售金额 / 平均库存金额
  - 周转天数 = 30 / 周转率
  - 支持按商品明细查看周转率

- ✅ **滞销品分析**
  - 识别超过指定天数未销售的商品
  - 滞销等级分类（轻度/中度/重度/严重）
  - 统计滞销商品数量和库存价值

- ✅ **库存结构分析**
  - 按商品分类统计库存占比
  - 分析各类别库存价值分布
  - 优化库存结构建议

- ✅ **库龄分析**
  - 按库龄区间统计库存分布（0-30 天/31-60 天/61-90 天/91-180 天/180 天以上）
  - 识别积压库存，提前预警

- ✅ **ABC 分析**
  - 根据帕累托原则对商品进行 ABC 分类
  - A 类商品：占库存总金额 70%（重点管理）
  - B 类商品：占库存总金额 20%（常规管理）
  - C 类商品：占库存总金额 10%（简化管理）

- ✅ **库存汇总报表**
  - 总库存 SKU 数
  - 库存总金额
  - 预警商品数
  - 期间入库/出库数量

#### API 接口

```java
GET /api/merchant/erp/inventory/stats/turnover-rate      // 库存周转率
GET /api/merchant/erp/inventory/stats/slow-moving        // 滞销品分析
GET /api/merchant/erp/inventory/stats/structure-analysis // 库存结构分析
GET /api/merchant/erp/inventory/stats/age-analysis       // 库龄分析
GET /api/merchant/erp/inventory/stats/abc-analysis       // ABC 分析
GET /api/merchant/erp/inventory/stats/summary-report     // 汇总报表
```

---

### 5. 前端页面实现 ✅

#### 库存报表页面

**文件：** `petshop-vue/src/views/merchant/erp/inventory/report.vue`

**功能模块：**
- ✅ 库存概览统计卡片（SKU 数、总金额、预警数、入库/出库数）
- ✅ 库存周转率分析（图表 + 表格）
- ✅ 滞销品分析（支持按天数筛选）
- ✅ ABC 分析（饼图展示）
- ✅ 库龄分析（饼图 + 说明）
- ✅ 库存结构分析（饼图 + 说明）
- ✅ 导出报表功能

**使用的 UI 组件：**
- Element Plus 的 Tabs、Table、Card、Statistic、DatePicker 等组件
- ECharts 图表库（柱状图、饼图）
- 响应式布局

---

## 数据库表结构

### 核心表说明

#### 1. inventory（库存主表）
```sql
- id: 主键
- merchant_id: 商家 ID
- inventory_type: 库存类型（product/medicine/consumable）
- business_id: 关联业务 ID
- current_quantity: 当前库存数量
- available_quantity: 可用库存数量
- locked_quantity: 锁定库存数量
- cost_price: 成本单价
- total_amount: 库存总金额
- status: 库存状态（normal/warning/shortage/expired）
```

#### 2. inventory_warning（库存预警表）
```sql
- id: 主键
- warning_number: 预警单号
- merchant_id: 商家 ID
- inventory_type: 库存类型
- business_id: 关联业务 ID
- warning_type: 预警类型（low_stock/over_stock/near_expiry/expired）
- warning_level: 预警级别（low/medium/high/critical）
- warning_value: 预警值
- warning_threshold: 预警阈值
- handle_status: 处理状态（pending/processing/resolved/ignored）
- handle_measure: 处理措施
- handle_result: 处理结果
```

#### 3. inventory_ledger（库存台账表）
```sql
- id: 主键
- merchant_id: 商家 ID
- inventory_id: 库存 ID
- change_type: 变动类型（in/out/adjust/transfer/check）
- change_quantity: 变动数量
- before_balance: 变动前结存
- after_balance: 变动后结存
- source_no: 来源单号
- remark: 备注
```

#### 4. inventory_in_record（入库记录表）
```sql
- id: 主键
- in_no: 入库单号
- merchant_id: 商家 ID
- warehouse_id: 仓库 ID
- in_type: 入库类型（purchase/return/transfer/other）
- total_amount: 入库总金额
- total_quantity: 入库总数量
- status: 入库状态
```

#### 5. inventory_out_record（出库记录表）
```sql
- id: 主键
- out_no: 出库单号
- merchant_id: 商家 ID
- warehouse_id: 仓库 ID
- out_type: 出库类型（sales/return/transfer/damage/other）
- total_amount: 出库总金额
- total_quantity: 出库总数量
- status: 出库状态
```

---

## 文件清单

### 后端新增文件

```
src/main/java/com/petshop/service/erp/inventory/
├── InventoryLockService.java                    // 库存锁定服务接口
├── InventoryLockServiceImpl.java                // 库存锁定服务实现
├── InventoryWarningEnhancedService.java         // 库存预警增强服务接口
├── InventoryWarningEnhancedServiceImpl.java     // 库存预警增强服务实现
├── InventoryStatsService.java                   // 库存统计服务接口
└── InventoryStatsServiceImpl.java               // 库存统计服务实现
```

### 前端新增/修改文件

```
petshop-vue/src/views/merchant/erp/inventory/
└── report.vue                                   // 库存报表页面（新增）
```

### 后端修改文件

```
src/main/java/com/petshop/controller/erp/
└── InventoryController.java                     // 新增 API 接口
```

---

## 使用示例

### 1. 创建订单时锁定库存

```java
// 用户下单时
ApiResponse<Map<String, Object>> response = inventoryLockService.lockStock(
    merchantId,    // 商家 ID
    productId,     // 商品 ID
    quantity,      // 购买数量
    orderNo,       // 订单号
    "ORDER"        // 锁定类型：订单锁定
);

if (response.getSuccess()) {
    // 锁定成功，继续创建订单
} else {
    // 锁定失败，库存不足
    throw new BusinessException("库存不足");
}
```

### 2. 用户支付后扣减库存

```java
// 支付成功后
ApiResponse<Map<String, Object>> response = inventoryLockService.deductStock(
    merchantId,    // 商家 ID
    productId,     // 商品 ID
    quantity,      // 支付数量
    orderNo,       // 订单号
    "PAYMENT"      // 锁定类型：支付锁定
);
```

### 3. 订单取消释放库存

```java
// 订单取消时
ApiResponse<Map<String, Object>> response = inventoryLockService.releaseLockedStock(
    merchantId,    // 商家 ID
    productId,     // 商品 ID
    quantity,      // 释放数量
    orderNo,       // 订单号
    "订单取消"     // 释放原因
);
```

### 4. 查询库存预警

```java
// 获取所有未处理的预警
ApiResponse<List<InventoryWarning>> response = inventoryWarningEnhancedService.getWarningList(
    merchantId,    // 商家 ID
    null,          // 类型（不过滤）
    "pending",     // 状态：未处理
    null           // 级别（不过滤）
);
```

### 5. 查询库存周转率

```java
// 获取本月库存周转率
LocalDateTime startDate = LocalDate.now().minusMonths(1).atStartOfDay();
LocalDateTime endDate = LocalDateTime.now();

ApiResponse<Map<String, Object>> response = inventoryStatsService.getTurnoverRate(
    merchantId,    // 商家 ID
    startDate,     // 开始日期
    endDate        // 结束日期
);

Map<String, Object> data = response.getData();
BigDecimal turnoverRate = (BigDecimal) data.get("avgTurnoverRate");
BigDecimal turnoverDays = (BigDecimal) data.get("turnoverDays");
```

---

## 技术亮点

1. **完整的库存状态管理**
   - 引入"可用库存"和"锁定库存"概念
   - 精确控制库存流转，防止超卖

2. **多级预警机制**
   - 支持 4 种预警类型（低库存/超储/近效期/已过期）
   - 4 级预警级别（low/medium/high/critical）
   - 自动分级，智能预警

3. **定时任务自动检查**
   - 每天 8 点自动检查库存状态
   - 及时生成预警，提前预防风险

4. **完整的库存台账**
   - 记录每次库存变动
   - 支持追溯和审计

5. **多维度统计分析**
   - 周转率、滞销品、库龄、ABC 分析
   - 图表可视化展示
   - 辅助决策支持

6. **事务保证**
   - 所有库存操作使用事务
   - 保证数据一致性

---

## 后续优化建议

1. **库存预测**
   - 基于历史销售数据预测未来库存需求
   - 智能补货建议

2. **安全库存优化**
   - 根据销售波动自动调整安全库存水平
   - 动态预警阈值

3. **库存调拨优化**
   - 多仓库库存平衡算法
   - 智能调拨建议

4. **批次管理增强**
   - 完整的批次追溯
   - 先进先出（FIFO）策略

5. **库存成本核算**
   - 移动加权平均法
   - 个别计价法

6. **报表导出**
   - Excel 导出功能
   - 定时报表邮件推送

---

## 总结

本次实现的商品库存管控系统功能完整、技术先进，涵盖了库存管理的核心需求：

✅ **库存预警系统** - 自动预警，预防风险  
✅ **库存操作记录** - 完整台账，可追溯  
✅ **库存锁定机制** - 防止超卖，保证履约  
✅ **库存统计报表** - 数据分析，辅助决策  

系统采用模块化设计，易于扩展和维护，为商家提供了全面的库存管理能力。
