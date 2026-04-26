# 商家 ERP 系统实施任务列表

## 任务总览

为商家端创建完整的 ERP 系统，包括库存管理、采购管理、销售管理、仓储管理、财务管理五大核心模块。

---

## 第一阶段：数据库设计和基础框架

### 任务 1: 数据库表设计
**负责人**: sub-agent-1
**依赖**: 无
**优先级**: 高
**并行**: 可并行启动
**状态**: ✅ 已完成

- [x] 设计库存管理相关表（10 个表）
  - `inventory` - 库存主表
  - `inventory_product` - 商品库存
  - `inventory_medicine` - 药品库存
  - `inventory_consumable` - 耗材库存
  - `inventory_check` - 库存盘点
  - `inventory_warning` - 库存预警
  - `inventory_transfer` - 库存调拨
  - `inventory_in_record` - 入库记录
  - `inventory_out_record` - 出库记录
  - `inventory_ledger` - 库存台账

- [ ] 设计采购管理相关表（8 个表）
  - `supplier` - 供应商信息
  - `purchase_order` - 采购订单
  - `purchase_plan` - 采购计划
  - `purchase_check` - 采购验收
  - `purchase_refund` - 采购退款
  - `supplier_evaluation` - 供应商评价
  - `purchase_report` - 采购报表

- [ ] 设计销售管理相关表（7 个表）
  - `sales_statistics` - 销售统计
  - `sales_analysis` - 销售分析
  - `sales_ranking` - 销量排行
  - `sales_discount` - 销售优惠
  - `sales_ledger` - 销售台账
  - `sales_exception` - 销售异常

- [ ] 设计仓储管理相关表（8 个表）
  - `warehouse` - 仓库信息
  - `warehouse_zone` - 仓库分区
  - `warehouse_shelf` - 货架信息
  - `warehouse_location` - 库存定位
  - `warehouse_staff` - 仓储人员
  - `warehouse_equipment` - 仓储设备
  - `cold_chain_temperature` - 冷链温度

- [ ] 设计财务管理相关表（10 个表）
  - `finance_reconciliation` - 营收对账
  - `finance_cost` - 成本核算
  - `finance_profit` - 利润分析
  - `finance_expense` - 费用管理
  - `finance_balance_sheet` - 资产负债表
  - `finance_income_statement` - 利润表
  - `finance_cash_flow` - 现金流量表
  - `finance_invoice` - 发票管理
  - `finance_tax` - 税务申报

**验证**: SQL 脚本语法正确，表结构完整，索引合理

---

### 任务 2: 后端实体类创建
**负责人**: sub-agent-2
**依赖**: 任务 1 完成
**优先级**: 高
**并行**: 任务 1 完成后可并行

#### 子任务
- [ ] 创建库存管理实体类（10 个）
  - `Inventory.java`
  - `InventoryProduct.java`
  - `InventoryMedicine.java`
  - `InventoryConsumable.java`
  - `InventoryCheck.java`
  - `InventoryWarning.java`
  - `InventoryTransfer.java`
  - `InventoryInRecord.java`
  - `InventoryOutRecord.java`
  - `InventoryLedger.java`

- [ ] 创建采购管理实体类（7 个）
  - `Supplier.java`
  - `PurchaseOrder.java`
  - `PurchasePlan.java`
  - `PurchaseCheck.java`
  - `PurchaseRefund.java`
  - `SupplierEvaluation.java`

- [ ] 创建销售管理实体类（6 个）
  - `SalesStatistics.java`
  - `SalesAnalysis.java`
  - `SalesRanking.java`
  - `SalesDiscount.java`
  - `SalesLedger.java`
  - `SalesException.java`

- [ ] 创建仓储管理实体类（7 个）
  - `Warehouse.java`
  - `WarehouseZone.java`
  - `WarehouseShelf.java`
  - `WarehouseLocation.java`
  - `WarehouseStaff.java`
  - `WarehouseEquipment.java`
  - `ColdChainTemperature.java`

- [ ] 创建财务管理实体类（9 个）
  - `FinanceReconciliation.java`
  - `FinanceCost.java`
  - `FinanceProfit.java`
  - `FinanceExpense.java`
  - `FinanceBalanceSheet.java`
  - `FinanceIncomeStatement.java`
  - `FinanceCashFlow.java`
  - `FinanceInvoice.java`
  - `FinanceTax.java`

**验证**: 实体类语法正确，注解完整，关系映射正确

---

### 任务 3: 后端 Mapper 层创建
**负责人**: sub-agent-3
**依赖**: 任务 2 完成
**优先级**: 高

#### 子任务
- [ ] 创建库存管理 Mapper 接口（10 个）
- [ ] 创建采购管理 Mapper 接口（7 个）
- [ ] 创建销售管理 Mapper 接口（6 个）
- [ ] 创建仓储管理 Mapper 接口（7 个）
- [ ] 创建财务管理 Mapper 接口（9 个）
- [ ] 创建对应的 Mapper XML 文件（如需要）

**验证**: Mapper 接口语法正确，CRUD 方法完整

---

## 第二阶段：后端业务逻辑实现

### 任务 4: 库存管理 Service 层实现
**负责人**: sub-agent-4
**依赖**: 任务 3 完成
**优先级**: 高
**并行**: 可与任务 5-7 并行

#### 子任务
- [ ] 创建库存管理 Service 接口
  - `InventoryService.java`
  - `InventoryProductService.java`
  - `InventoryMedicineService.java`
  - `InventoryConsumableService.java`
  - `InventoryCheckService.java`
  - `InventoryWarningService.java`
  - `InventoryTransferService.java`

- [ ] 创建库存管理 Service 实现类
  - 实现库存查询、盘点、预警、调拨等核心功能
  - 实现入库/出库管理
  - 实现库存台账生成
  - 实现库存报表统计
  - 实现滞销品分析

- [ ] 创建库存管理 Controller
  - `InventoryController.java` - 库存管理接口
  - 提供 RESTful API 端点
  - 实现权限控制

**验证**: Service 逻辑正确，事务管理正常，API 测试通过

---

### 任务 5: 采购管理 Service 层实现
**负责人**: sub-agent-5
**依赖**: 任务 3 完成
**优先级**: 高
**并行**: 可与任务 4、6、7 并行

#### 子任务
- [ ] 创建采购管理 Service 接口
  - `SupplierService.java`
  - `PurchaseOrderService.java`
  - `PurchasePlanService.java`
  - `SupplierEvaluationService.java`

- [ ] 创建采购管理 Service 实现类
  - 实现供应商管理功能
  - 实现采购订单全流程管理
  - 实现采购计划制定
  - 实现采购验收和退款
  - 实现供应商评价和等级管理
  - 实现采购报表统计

- [ ] 创建采购管理 Controller
  - `PurchaseController.java` - 采购管理接口
  - `SupplierController.java` - 供应商管理接口

**验证**: 采购流程完整，API 测试通过

---

### 任务 6: 销售管理 Service 层实现
**负责人**: sub-agent-6
**依赖**: 任务 3 完成
**优先级**: 高
**并行**: 可与任务 4、5、7 并行

#### 子任务
- [ ] 创建销售管理 Service 接口
  - `SalesStatisticsService.java`
  - `SalesAnalysisService.java`
  - `SalesRankingService.java`

- [ ] 创建销售管理 Service 实现类
  - 实现销售统计功能
  - 实现销售多维度分析
  - 实现客单价分析
  - 实现销量排行
  - 实现销售优惠管理
  - 实现销售异常处理

- [ ] 创建销售管理 Controller
  - `SalesController.java` - 销售管理接口

**验证**: 销售分析准确，API 测试通过

---

### 任务 7: 仓储和财务管理 Service 层实现
**负责人**: sub-agent-7
**依赖**: 任务 3 完成
**优先级**: 中
**并行**: 可与任务 4-6 并行

#### 子任务
- [ ] 创建仓储管理 Service 接口
  - `WarehouseService.java`
  - `WarehouseLocationService.java`
  - `WarehouseStaffService.java`
  - `ColdChainService.java`

- [ ] 创建仓储管理 Service 实现类
  - 实现仓库分区和货架管理
  - 实现库存定位和商品摆放
  - 实现出入库流程管控
  - 实现仓储人员和设备管理
  - 实现冷链温度监控

- [ ] 创建财务管理 Service 接口
  - `FinanceReconciliationService.java`
  - `FinanceCostService.java`
  - `FinanceProfitService.java`
  - `FinanceReportService.java`

- [ ] 创建财务管理 Service 实现类
  - 实现营收对账和成本核算
  - 实现利润分析
  - 实现费用管理
  - 实现财务报表生成
  - 实现发票和税务管理

- [ ] 创建对应的 Controller
  - `WarehouseController.java` - 仓储管理接口
  - `FinanceController.java` - 财务管理接口

**验证**: 仓储和财务功能完整，API 测试通过

---

## 第三阶段：前端页面开发

### 任务 8: 前端路由和导航配置
**负责人**: sub-agent-8
**依赖**: 无
**优先级**: 高
**并行**: 可与其他前端任务并行

#### 子任务
- [ ] 更新商家端路由配置
  - 在 `router/index.ts` 中添加 ERP 相关路由
  - 配置路由元信息（title, icon, requiresAuth, role）

- [ ] 更新商家端左侧导航菜单
  - 在 `MerchantLayout.vue` 中添加 ERP 系统菜单
  - 添加 5 个子菜单项（库存、采购、销售、仓储、财务）

- [ ] 创建前端 API 模块
  - 在 `src/api/merchant.ts` 中添加 ERP 相关 API 函数
  - 定义 TypeScript 接口类型

**验证**: 路由配置正确，导航菜单显示正常

---

### 任务 9: 库存管理前端页面开发
**负责人**: sub-agent-9
**依赖**: 任务 8 完成
**优先级**: 高
**并行**: 可与任务 10-12 并行

#### 子任务
- [ ] 创建库存管理主页面
  - `petshop-vue/src/views/merchant/erp/inventory/index.vue`
  - 显示库存概览（总库存、预警数量、今日出入库）
  - 快捷入口（盘点、调拨、预警处理）

- [ ] 创建商品库存管理页面
  - `petshop-vue/src/views/merchant/erp/inventory/product-list.vue`
  - 商品库存列表（支持筛选、搜索）
  - 库存编辑功能
  - 库存导入/导出

- [ ] 创建库存盘点页面
  - `petshop-vue/src/views/merchant/erp/inventory/check.vue`
  - 盘点任务列表
  - 创建盘点任务
  - 盘点执行（扫码盘点、手工盘点）
  - 盘盈盘亏处理

- [ ] 创建库存预警页面
  - `petshop-vue/src/views/merchant/erp/inventory/warning.vue`
  - 预警列表（低库存、近效期）
  - 预警处理
  - 预警规则设置

- [ ] 创建库存调拨页面
  - `petshop-vue/src/views/merchant/erp/inventory/transfer.vue`
  - 调拨单列表
  - 创建调拨申请
  - 调拨审批
  - 调拨跟踪

- [ ] 创建入库/出库管理页面
  - `petshop-vue/src/views/merchant/erp/inventory/in-record.vue` - 入库记录
  - `petshop-vue/src/views/merchant/erp/inventory/out-record.vue` - 出库记录
  - 记录查询和导出

- [ ] 创建库存台账页面
  - `petshop-vue/src/views/merchant/erp/inventory/ledger.vue`
  - 库存流水账
  - 支持筛选和导出

- [ ] 创建库存报表页面
  - `petshop-vue/src/views/merchant/erp/inventory/report.vue`
  - 库存周转率分析
  - 库存结构分析
  - 库龄分析
  - 图表可视化

- [ ] 创建滞销品分析页面
  - `petshop-vue/src/views/merchant/erp/inventory/slow-selling.vue`
  - 滞销品列表
  - 滞销原因分析
  - 处理建议

**验证**: 页面功能完整，UI 美观，交互流畅

---

### 任务 10: 采购管理前端页面开发
**负责人**: sub-agent-10
**依赖**: 任务 8 完成
**优先级**: 高
**并行**: 可与任务 9、11、12 并行

#### 子任务
- [ ] 创建采购管理主页面
  - `petshop-vue/src/views/merchant/erp/purchase/index.vue`
  - 采购概览（待处理订单、本月采购金额）
  - 快捷入口

- [ ] 创建供应商管理页面
  - `petshop-vue/src/views/merchant/erp/purchase/supplier-list.vue`
  - 供应商列表
  - 供应商详情
  - 供应商添加/编辑
  - 供应商评价和等级

- [ ] 创建采购订单页面
  - `petshop-vue/src/views/merchant/erp/purchase/order-list.vue`
  - 采购订单列表
  - 创建采购订单
  - 订单跟踪
  - 订单变更/取消

- [ ] 创建采购计划页面
  - `petshop-vue/src/views/merchant/erp/purchase/plan.vue`
  - 采购计划列表
  - 制定采购计划
  - 计划执行跟踪

- [ ] 创建采购验收页面
  - `petshop-vue/src/views/merchant/erp/purchase/check.vue`
  - 待验收列表
  - 验收执行
  - 验收记录

- [ ] 创建采购报表页面
  - `petshop-vue/src/views/merchant/erp/purchase/report.vue`
  - 采购统计
  - 供应商分析
  - 价格趋势分析

**验证**: 采购流程完整，页面功能正常

---

### 任务 11: 销售管理前端页面开发
**负责人**: sub-agent-11
**依赖**: 任务 8 完成
**优先级**: 高
**并行**: 可与任务 9-10、12 并行

#### 子任务
- [ ] 创建销售管理主页面
  - `petshop-vue/src/views/merchant/erp/sales/index.vue`
  - 销售概览（今日销售额、订单数）

- [ ] 创建销售统计页面
  - `petshop-vue/src/views/merchant/erp/sales/statistics.vue`
  - 销售数据统计
  - 同比/环比分析

- [ ] 创建销售分析页面
  - `petshop-vue/src/views/merchant/erp/sales/analysis.vue`
  - 销售趋势分析
  - 品类分析
  - 渠道分析

- [ ] 创建客单价分析页面
  - `petshop-vue/src/views/merchant/erp/sales/average-order.vue`
  - 客单价统计
  - 客户价值分析

- [ ] 创建销量排行页面
  - `petshop-vue/src/views/merchant/erp/sales/ranking.vue`
  - 商品销量排行
  - 品类排行

- [ ] 创建销售优惠页面
  - `petshop-vue/src/views/merchant/erp/sales/discount.vue`
  - 优惠活动管理
  - 优惠效果统计

- [ ] 创建销售异常页面
  - `petshop-vue/src/views/merchant/erp/sales/exception.vue`
  - 退货/换货/投诉处理

**验证**: 销售分析准确，图表展示清晰

---

### 任务 12: 仓储和财务管理前端页面开发
**负责人**: sub-agent-12
**依赖**: 任务 8 完成
**优先级**: 中
**并行**: 可与任务 9-11 并行

#### 子任务 - 仓储管理
- [ ] 创建仓储管理主页面
  - `petshop-vue/src/views/merchant/erp/warehouse/index.vue`

- [ ] 创建仓库管理页面
  - `petshop-vue/src/views/merchant/erp/warehouse/warehouse-list.vue`
  - 仓库列表
  - 仓库分区管理

- [ ] 创建货架管理页面
  - `petshop-vue/src/views/merchant/erp/warehouse/shelf-list.vue`
  - 货架信息
  - 货架状态

- [ ] 创建库存定位页面
  - `petshop-vue/src/views/merchant/erp/warehouse/location.vue`
  - 商品定位查询
  - 拣货路径优化

- [ ] 创建仓储人员页面
  - `petshop-vue/src/views/merchant/erp/warehouse/staff.vue`
  - 人员管理
  - 绩效统计

- [ ] 创建冷链监控页面
  - `petshop-vue/src/views/merchant/erp/warehouse/cold-chain.vue`
  - 温度实时监控
  - 温度记录
  - 异常报警

#### 子任务 - 财务管理
- [ ] 创建财务管理主页面
  - `petshop-vue/src/views/merchant/erp/finance/index.vue`

- [ ] 创建营收对账页面
  - `petshop-vue/src/views/merchant/erp/finance/reconciliation.vue`

- [ ] 创建成本核算页面
  - `petshop-vue/src/views/merchant/erp/finance/cost.vue`

- [ ] 创建利润分析页面
  - `petshop-vue/src/views/merchant/erp/finance/profit.vue`

- [ ] 创建费用管理页面
  - `petshop-vue/src/views/merchant/erp/finance/expense.vue`

- [ ] 创建财务报表页面
  - `petshop-vue/src/views/merchant/erp/finance/reports.vue`
  - 资产负债表
  - 利润表
  - 现金流量表

- [ ] 创建发票管理页面
  - `petshop-vue/src/views/merchant/erp/finance/invoice.vue`

**验证**: 仓储和财务功能完整，数据准确

---

## 第四阶段：测试和部署

### 任务 13: 后端单元测试
**负责人**: sub-agent-13
**依赖**: 任务 4-7 完成
**优先级**: 高

#### 子任务
- [ ] 编写库存管理 Service 测试类
- [ ] 编写采购管理 Service 测试类
- [ ] 编写销售管理 Service 测试类
- [ ] 编写仓储管理 Service 测试类
- [ ] 编写财务管理 Service 测试类
- [ ] 确保测试覆盖率 > 80%

**验证**: 所有测试通过，测试覆盖率达标

---

### 任务 14: 集成测试
**负责人**: sub-agent-14
**依赖**: 任务 9-12 完成
**优先级**: 高

#### 子任务
- [ ] 库存管理模块集成测试
- [ ] 采购管理模块集成测试
- [ ] 销售管理模块集成测试
- [ ] 仓储管理模块集成测试
- [ ] 财务管理模块集成测试
- [ ] 模块间数据流测试

**验证**: 所有集成测试通过，数据流转正确

---

### 任务 15: 性能测试
**负责人**: sub-agent-15
**依赖**: 任务 14 完成
**优先级**: 中

#### 子任务
- [ ] API 响应时间测试
- [ ] 并发测试（100 并发用户）
- [ ] 大数据量测试（百万级数据）
- [ ] 数据库查询优化
- [ ] 缓存性能测试

**验证**: 性能指标达标（API < 500ms）

---

### 任务 16: 部署和数据迁移
**负责人**: sub-agent-16
**依赖**: 任务 15 完成
**优先级**: 高

#### 子任务
- [ ] 执行数据库迁移脚本
- [ ] 部署后端应用
- [ ] 部署前端应用
- [ ] 配置权限和角色
- [ ] 用户培训文档编写

**验证**: 系统正常运行，用户可以访问

---

## 任务依赖关系

```
任务 1 (数据库设计)
  ↓
任务 2 (实体类)
  ↓
任务 3 (Mapper)
  ↓
任务 4-7 (Service 层，可并行)
  ↓
任务 8 (路由和导航)
  ↓
任务 9-12 (前端页面，可并行)
  ↓
任务 13 (单元测试)
  ↓
任务 14 (集成测试)
  ↓
任务 15 (性能测试)
  ↓
任务 16 (部署)
```

## 并行执行策略

### 第一阶段（串行）
- 任务 1 → 任务 2 → 任务 3

### 第二阶段（高度并行）
- 任务 4（库存 Service）
- 任务 5（采购 Service）
- 任务 6（销售 Service）
- 任务 7（仓储和财务 Service）

### 第三阶段（高度并行）
- 任务 8（路由配置）
- 任务 9（库存前端）
- 任务 10（采购前端）
- 任务 11（销售前端）
- 任务 12（仓储和财务前端）

### 第四阶段（串行）
- 任务 13 → 任务 14 → 任务 15 → 任务 16

## 预计工期

- **第一阶段**: 2 天
- **第二阶段**: 5 天
- **第三阶段**: 7 天
- **第四阶段**: 4 天

**总计**: 约 18 个工作日

## 实施注意事项

1. **数据库设计**: 确保表结构合理，索引完善
2. **代码规范**: 遵循项目现有代码规范
3. **权限控制**: 所有 API 接口需要权限验证
4. **数据隔离**: 商家只能访问自己的数据
5. **性能优化**: 大数据量查询使用分页和缓存
6. **错误处理**: 完善的异常处理和错误提示
7. **日志记录**: 关键操作记录日志
8. **文档编写**: 及时更新 API 文档和用户手册
