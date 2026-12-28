# erp（ERP）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/erp-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**281**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
- 追踪范围：Controller 方法 → 注入的 Service/Component（接口按全部实现展开）→ Mapper/Repository 数据访问；同步追踪辅助方法、跨模块 Service、事务注解、缓存注解/直接缓存调用、事件/消息、WebSocket 推送、第三方 HTTP/SDK 调用、数据修改与返回组装。
- 静态分析边界：未运行应用，不执行反射/动态代理；接口多实现按全部展开并在“尚未确认的问题”中注明运行时选择；`@Async`、事件监听器、`@TransactionalEventListener` 的后续执行不继续展开；XML 动态 SQL 静态展开摘要。
- 全局约定：
  - 事务：以 `@Transactional` 注解为准；项目未发现 `TransactionTemplate`；自调用/同类调用绕过 Spring 代理时不生效，文档按注解位置标注并提示。
  - 缓存：`CacheConfig` 的 Caffeine `CacheManager` 为 `@Primary`，`RedisConfig` 另有 Redis `CacheManager`；`@Cacheable/@CacheEvict/@CachePut` 默认落 Caffeine 本地缓存（待运行确认）。业务代码未发现直接 `RedisTemplate` 读写；`DataCacheManager` 为进程内 `ConcurrentHashMap` 缓存（未发现调用方）。
  - 消息/事件：未发现 Kafka/RabbitMQ/RocketMQ 等消息队列调用；事件发布仅见 `ApplicationEventPublisher`（`WebhookEventPublisher`）；站内推送见 `BiMessageBroker`/WebSocket `session.sendMessage`。
  - 第三方调用：HTTP 主要使用 `RestTemplate`（地图/物流/支付/Webhook/数据适配器）；支付宝使用阿里 SDK `AlipayClient`；未发现 `WebClient`、Feign、OkHttp、`HttpUtil`。
  - 逻辑删除与乐观锁：实体字段 `@TableLogic` 由 MyBatis-Plus 生效（BaseMapper delete/deleteById 变为逻辑删除）；`@Version` 字段存在（如 BiMerchantWeight、BiAlertAction），但 `MybatisPlusConfig` 仅注册分页插件、未注册 `OptimisticLockerInnerInterceptor`，乐观锁是否生效标为待确认。
  - 唯一约束：合并解析仓库根目录/`migrations/`/`数据库备份/` 的 SQL 建表与 ALTER 唯一约束，仅作静态参考，实际数据库约束需以运行库为准。

## 2. 模块统计

| 指标 | 数值 |
|---|---:|
| Controller 数 | 19 |
| 接口数 | 281 |
| 有数据库读取的接口 | 0 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 4 |
| 调用链带 @Transactional 的接口 | 0 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `GET /api/admin/erp/commission-settlement/list` | `CommissionSettlementController.getList` | CommissionSettlementController.getList → CommissionSettlementServiceImpl.getCommissionSettlementPage | — | — | — | 1 |
| 2 | `GET /api/admin/erp/commission-settlement/{id}` | `CommissionSettlementController.getDetail` | CommissionSettlementController.getDetail → CommissionSettlementServiceImpl.getCommissionSettlementDetail | — | — | — | 1 |
| 3 | `POST /api/admin/erp/commission-settlement/create` | `CommissionSettlementController.create` | CommissionSettlementController.create → CommissionSettlementServiceImpl.createCommissionSettlement | — | — | — | 1 |
| 4 | `PUT /api/admin/erp/commission-settlement/update` | `CommissionSettlementController.update` | CommissionSettlementController.update → CommissionSettlementServiceImpl.updateCommissionSettlement | — | — | — | 1 |
| 5 | `DELETE /api/admin/erp/commission-settlement/{id}` | `CommissionSettlementController.delete` | CommissionSettlementController.delete → CommissionSettlementServiceImpl.deleteCommissionSettlement | — | — | — | 1 |
| 6 | `PUT /api/admin/erp/commission-settlement/{id}/approve` | `CommissionSettlementController.approve` | CommissionSettlementController.approve → CommissionSettlementServiceImpl.auditSettlement | — | — | — | 1 |
| 7 | `PUT /api/admin/erp/commission-settlement/{id}/reject` | `CommissionSettlementController.reject` | CommissionSettlementController.reject → CommissionSettlementServiceImpl.auditSettlement | — | — | — | 1 |
| 8 | `PUT /api/admin/erp/commission-settlement/{id}/execute` | `CommissionSettlementController.executeSettlement` | CommissionSettlementController.executeSettlement → CommissionSettlementServiceImpl.executeSettlement | — | — | — | 1 |
| 9 | `GET /api/admin/erp/commission-settlement/pending` | `CommissionSettlementController.getPendingSettlements` | CommissionSettlementController.getPendingSettlements → CommissionSettlementServiceImpl.getPendingSettlements | — | — | — | 1 |
| 10 | `GET /api/admin/erp/commission-settlement/statistics` | `CommissionSettlementController.getStatistics` | CommissionSettlementController.getStatistics → CommissionSettlementServiceImpl.getSettlementStatistics | — | — | — | 1 |
| 11 | `GET /api/admin/erp/deposit-management/list` | `DepositManagementController.getList` | DepositManagementController.getList → DepositManagementServiceImpl.getDepositManagementPage | — | — | — | 1 |
| 12 | `GET /api/admin/erp/deposit-management/{id}` | `DepositManagementController.getDetail` | DepositManagementController.getDetail → DepositManagementServiceImpl.getDepositManagementDetail | — | — | — | 1 |
| 13 | `POST /api/admin/erp/deposit-management/create` | `DepositManagementController.create` | DepositManagementController.create → DepositManagementServiceImpl.createDepositManagement | — | — | — | 1 |
| 14 | `PUT /api/admin/erp/deposit-management/update` | `DepositManagementController.update` | DepositManagementController.update → DepositManagementServiceImpl.updateDepositManagement | — | — | — | 1 |
| 15 | `DELETE /api/admin/erp/deposit-management/{id}` | `DepositManagementController.delete` | DepositManagementController.delete → DepositManagementServiceImpl.deleteDepositManagement | — | — | — | 1 |
| 16 | `PUT /api/admin/erp/deposit-management/{id}/confirm-payment` | `DepositManagementController.confirmPayment` | DepositManagementController.confirmPayment → DepositManagementServiceImpl.confirmPayment | — | — | — | 1 |
| 17 | `PUT /api/admin/erp/deposit-management/{id}/audit-refund` | `DepositManagementController.auditRefund` | DepositManagementController.auditRefund → DepositManagementServiceImpl.auditRefund | — | — | — | 1 |
| 18 | `PUT /api/admin/erp/deposit-management/{id}/deduct` | `DepositManagementController.deductDeposit` | DepositManagementController.deductDeposit → DepositManagementServiceImpl.deductDeposit | — | — | — | 1 |
| 19 | `GET /api/admin/erp/deposit-management/insufficient` | `DepositManagementController.getInsufficientDeposits` | DepositManagementController.getInsufficientDeposits → DepositManagementServiceImpl.getInsufficientDeposits | — | — | — | 1 |
| 20 | `GET /api/admin/erp/deposit-management/statistics` | `DepositManagementController.getStatistics` | DepositManagementController.getStatistics → DepositManagementServiceImpl.getDepositStatistics | — | — | — | 1 |
| 21 | `POST /api/merchant/erp/finance/reconciliation/create` | `FinanceController.createReconciliation` | FinanceController.createReconciliation → FinanceReconciliationServiceImpl.createReconciliation | — | — | — | 1 |
| 22 | `GET /api/merchant/erp/finance/reconciliation/list` | `FinanceController.getReconciliationList` | FinanceController.getReconciliationList → FinanceReconciliationServiceImpl.getReconciliationList | — | — | — | 1 |
| 23 | `POST /api/merchant/erp/finance/reconciliation/{id}/process-difference` | `FinanceController.processDifference` | FinanceController.processDifference → FinanceReconciliationServiceImpl.processDifference | — | — | — | 1 |
| 24 | `POST /api/merchant/erp/finance/cost/record` | `FinanceController.recordCost` | FinanceController.recordCost → FinanceCostServiceImpl.recordCost | — | — | — | 1 |
| 25 | `GET /api/merchant/erp/finance/cost/list` | `FinanceController.getCostList` | FinanceController.getCostList → FinanceCostServiceImpl.getCostList | — | — | — | 1 |
| 26 | `GET /api/merchant/erp/finance/cost/analyze` | `FinanceController.analyzeCost` | FinanceController.analyzeCost → FinanceCostServiceImpl.analyzeCost | — | — | — | 1 |
| 27 | `GET /api/merchant/erp/finance/profit/data` | `FinanceController.getProfitData` | FinanceController.getProfitData → FinanceProfitServiceImpl.getProfitData | — | — | — | 1 |
| 28 | `GET /api/merchant/erp/finance/profit/margin` | `FinanceController.analyzeProfitMargin` | FinanceController.analyzeProfitMargin → FinanceProfitServiceImpl.analyzeProfitMargin | — | — | — | 1 |
| 29 | `POST /api/merchant/erp/finance/report/generate` | `FinanceController.generateReport` | FinanceController.generateReport → FinanceReportServiceImpl.generateReport | — | — | — | 1 |
| 30 | `GET /api/merchant/erp/finance/report/list` | `FinanceController.getReportList` | FinanceController.getReportList → FinanceReportServiceImpl.getReportList | — | — | — | 1 |
| 31 | `GET /api/admin/erp/financial-statement/list` | `FinancialStatementController.getList` | FinancialStatementController.getList → FinancialStatementServiceImpl.getFinancialStatementPage | — | — | — | 1 |
| 32 | `GET /api/admin/erp/financial-statement/{id}` | `FinancialStatementController.getDetail` | FinancialStatementController.getDetail → FinancialStatementServiceImpl.getFinancialStatementDetail | — | — | — | 1 |
| 33 | `POST /api/admin/erp/financial-statement/create` | `FinancialStatementController.create` | FinancialStatementController.create → FinancialStatementServiceImpl.createFinancialStatement | — | — | — | 1 |
| 34 | `PUT /api/admin/erp/financial-statement/update` | `FinancialStatementController.update` | FinancialStatementController.update → FinancialStatementServiceImpl.updateFinancialStatement | — | — | — | 1 |
| 35 | `DELETE /api/admin/erp/financial-statement/{id}` | `FinancialStatementController.delete` | FinancialStatementController.delete → FinancialStatementServiceImpl.deleteFinancialStatement | — | — | — | 1 |
| 36 | `POST /api/admin/erp/financial-statement/{type}/generate` | `FinancialStatementController.generate` | FinancialStatementController.generate → FinancialStatementServiceImpl.generateFinancialStatement | — | — | — | 1 |
| 37 | `PUT /api/admin/erp/financial-statement/{id}/approve` | `FinancialStatementController.approve` | FinancialStatementController.approve → FinancialStatementServiceImpl.auditStatement | — | — | — | 1 |
| 38 | `PUT /api/admin/erp/financial-statement/{id}/reject` | `FinancialStatementController.reject` | FinancialStatementController.reject → FinancialStatementServiceImpl.auditStatement | — | — | — | 1 |
| 39 | `PUT /api/admin/erp/financial-statement/{id}/publish` | `FinancialStatementController.publish` | FinancialStatementController.publish → FinancialStatementServiceImpl.publishStatement | — | — | — | 1 |
| 40 | `GET /api/admin/erp/financial-statement/{id}/download` | `FinancialStatementController.download` | FinancialStatementController.download → FinancialStatementServiceImpl.downloadStatement | — | — | — | 1 |
| 41 | `GET /api/admin/erp/financial-statement/overview` | `FinancialStatementController.getOverview` | FinancialStatementController.getOverview → FinancialStatementServiceImpl.getFinancialOverview | — | — | — | 1 |
| 42 | `GET /api/merchant/erp/inventory/page` | `InventoryController.getInventoryPage` | InventoryController.getInventoryPage → InventoryServiceImpl.getInventoryPage | — | — | — | 1 |
| 43 | `GET /api/merchant/erp/inventory/{id}` | `InventoryController.getInventoryDetail` | InventoryController.getInventoryDetail → InventoryServiceImpl.getInventoryDetail | — | — | — | 1 |
| 44 | `POST /api/merchant/erp/inventory/{id}/quantity` | `InventoryController.updateQuantity` | InventoryController.updateQuantity → InventoryServiceImpl.updateQuantity | — | — | — | 1 |
| 45 | `POST /api/merchant/erp/inventory/batch-update` | `InventoryController.batchUpdate` | InventoryController.batchUpdate → InventoryServiceImpl.batchUpdate | — | — | — | 1 |
| 46 | `GET /api/merchant/erp/inventory/low-stock` | `InventoryController.getLowStockInventory` | InventoryController.getLowStockInventory → InventoryServiceImpl.getLowStockInventory | — | — | — | 1 |
| 47 | `GET /api/merchant/erp/inventory/near-expiry` | `InventoryController.getNearExpiryInventory` | InventoryController.getNearExpiryInventory → InventoryServiceImpl.getNearExpiryInventory | — | — | — | 1 |
| 48 | `GET /api/merchant/erp/inventory/expired` | `InventoryController.getExpiredInventory` | InventoryController.getExpiredInventory → InventoryServiceImpl.getExpiredInventory | — | — | — | 1 |
| 49 | `GET /api/merchant/erp/inventory/slow-moving` | `InventoryController.getSlowMovingInventory` | InventoryController.getSlowMovingInventory → InventoryServiceImpl.getSlowMovingInventory | — | — | — | 1 |
| 50 | `GET /api/merchant/erp/inventory/ledger` | `InventoryController.getInventoryLedger` | InventoryController.getInventoryLedger → InventoryServiceImpl.getInventoryLedger | — | — | — | 1 |
| 51 | `POST /api/merchant/erp/inventory/report/generate` | `InventoryController.generateInventoryReport` | InventoryController.generateInventoryReport → InventoryServiceImpl.generateInventoryReport | — | — | — | 1 |
| 52 | `GET /api/merchant/erp/inventory/report/turnover-rate` | `InventoryController.getInventoryTurnoverRate` | InventoryController.getInventoryTurnoverRate → InventoryServiceImpl.getInventoryTurnoverRate | — | — | — | 1 |
| 53 | `GET /api/merchant/erp/inventory/report/structure-analysis` | `InventoryController.getInventoryStructureAnalysis` | InventoryController.getInventoryStructureAnalysis → InventoryServiceImpl.getInventoryStructureAnalysis | — | — | — | 1 |
| 54 | `GET /api/merchant/erp/inventory/report/age-analysis` | `InventoryController.getInventoryAgeAnalysis` | InventoryController.getInventoryAgeAnalysis → InventoryServiceImpl.getInventoryAgeAnalysis | — | — | — | 1 |
| 55 | `POST /api/merchant/erp/inventory/export` | `InventoryController.exportInventory` | InventoryController.exportInventory → InventoryServiceImpl.exportInventory | — | — | — | 1 |
| 56 | `GET /api/merchant/erp/inventory/product/list` | `InventoryController.getProductInventoryList` | InventoryController.getProductInventoryList → InventoryProductServiceImpl.getProductInventoryList | — | — | — | 1 |
| 57 | `GET /api/merchant/erp/inventory/product/{id}` | `InventoryController.getProductInventoryDetail` | InventoryController.getProductInventoryDetail → InventoryProductServiceImpl.getProductInventoryDetail | — | — | — | 1 |
| 58 | `POST /api/merchant/erp/inventory/product/create` | `InventoryController.createProductInventory` | InventoryController.createProductInventory → InventoryProductServiceImpl.createProductInventory | — | — | — | 1 |
| 59 | `PUT /api/merchant/erp/inventory/product/update` | `InventoryController.updateProductInventory` | InventoryController.updateProductInventory → InventoryProductServiceImpl.updateProductInventory | — | — | — | 1 |
| 60 | `POST /api/merchant/erp/inventory/product/batch-create` | `InventoryController.batchCreateProductInventory` | InventoryController.batchCreateProductInventory → InventoryProductServiceImpl.batchCreateProductInventory | — | — | — | 1 |
| 61 | `GET /api/merchant/erp/inventory/medicine/list` | `InventoryController.getMedicineInventoryList` | InventoryController.getMedicineInventoryList → InventoryMedicineServiceImpl.getMedicineInventoryList | — | — | — | 1 |
| 62 | `GET /api/merchant/erp/inventory/medicine/{id}` | `InventoryController.getMedicineInventoryDetail` | InventoryController.getMedicineInventoryDetail → InventoryMedicineServiceImpl.getMedicineInventoryDetail | — | — | — | 1 |
| 63 | `POST /api/merchant/erp/inventory/medicine/create` | `InventoryController.createMedicineInventory` | InventoryController.createMedicineInventory → InventoryMedicineServiceImpl.createMedicineInventory | — | — | — | 1 |
| 64 | `PUT /api/merchant/erp/inventory/medicine/update` | `InventoryController.updateMedicineInventory` | InventoryController.updateMedicineInventory → InventoryMedicineServiceImpl.updateMedicineInventory | — | — | — | 1 |
| 65 | `POST /api/merchant/erp/inventory/medicine/batch-create` | `InventoryController.batchCreateMedicineInventory` | InventoryController.batchCreateMedicineInventory → InventoryMedicineServiceImpl.batchCreateMedicineInventory | — | — | — | 1 |
| 66 | `GET /api/merchant/erp/inventory/consumable/list` | `InventoryController.getConsumableInventoryList` | InventoryController.getConsumableInventoryList → InventoryConsumableServiceImpl.getConsumableInventoryList | — | — | — | 1 |
| 67 | `GET /api/merchant/erp/inventory/consumable/{id}` | `InventoryController.getConsumableInventoryDetail` | InventoryController.getConsumableInventoryDetail → InventoryConsumableServiceImpl.getConsumableInventoryDetail | — | — | — | 1 |
| 68 | `POST /api/merchant/erp/inventory/consumable/create` | `InventoryController.createConsumableInventory` | InventoryController.createConsumableInventory → InventoryConsumableServiceImpl.createConsumableInventory | — | — | — | 1 |
| 69 | `PUT /api/merchant/erp/inventory/consumable/update` | `InventoryController.updateConsumableInventory` | InventoryController.updateConsumableInventory → InventoryConsumableServiceImpl.updateConsumableInventory | — | — | — | 1 |
| 70 | `POST /api/merchant/erp/inventory/consumable/batch-create` | `InventoryController.batchCreateConsumableInventory` | InventoryController.batchCreateConsumableInventory → InventoryConsumableServiceImpl.batchCreateConsumableInventory | — | — | — | 1 |
| 71 | `POST /api/merchant/erp/inventory/check/create` | `InventoryController.createCheckTask` | InventoryController.createCheckTask → InventoryCheckServiceImpl.createCheckTask | — | — | — | 1 |
| 72 | `POST /api/merchant/erp/inventory/check/{id}/execute` | `InventoryController.executeCheck` | InventoryController.executeCheck → InventoryCheckServiceImpl.executeCheck | — | — | — | 1 |
| 73 | `POST /api/merchant/erp/inventory/check/{id}/complete` | `InventoryController.completeCheck` | InventoryController.completeCheck → InventoryCheckServiceImpl.completeCheck | — | — | — | 1 |
| 74 | `POST /api/merchant/erp/inventory/check/{id}/cancel` | `InventoryController.cancelCheck` | InventoryController.cancelCheck → InventoryCheckServiceImpl.cancelCheck | — | — | — | 1 |
| 75 | `GET /api/merchant/erp/inventory/check/page` | `InventoryController.getCheckPage` | InventoryController.getCheckPage → InventoryCheckServiceImpl.getCheckPage | — | — | — | 1 |
| 76 | `GET /api/merchant/erp/inventory/check/{id}` | `InventoryController.getCheckDetail` | InventoryController.getCheckDetail → InventoryCheckServiceImpl.getCheckDetail | — | — | — | 1 |
| 77 | `POST /api/merchant/erp/inventory/check/{id}/process-difference` | `InventoryController.processInventoryDifference` | InventoryController.processInventoryDifference → InventoryCheckServiceImpl.processInventoryDifference | — | — | — | 1 |
| 78 | `GET /api/merchant/erp/inventory/warning/list` | `InventoryController.getWarningList` | InventoryController.getWarningList → InventoryWarningServiceImpl.getWarningList | — | — | — | 1 |
| 79 | `GET /api/merchant/erp/inventory/warning/{id}` | `InventoryController.getWarningDetail` | InventoryController.getWarningDetail → InventoryWarningServiceImpl.getWarningDetail | — | — | — | 1 |
| 80 | `POST /api/merchant/erp/inventory/warning/{id}/process` | `InventoryController.processWarning` | InventoryController.processWarning → InventoryWarningServiceImpl.processWarning | — | — | — | 1 |
| 81 | `POST /api/merchant/erp/inventory/warning/batch-process` | `InventoryController.batchProcessWarning` | InventoryController.batchProcessWarning → InventoryWarningServiceImpl.batchProcessWarning | — | — | — | 1 |
| 82 | `POST /api/merchant/erp/inventory/warning/set-threshold` | `InventoryController.setWarningThreshold` | InventoryController.setWarningThreshold → InventoryWarningServiceImpl.setWarningThreshold | — | — | — | 1 |
| 83 | `GET /api/merchant/erp/inventory/warning/statistics` | `InventoryController.getWarningStatistics` | InventoryController.getWarningStatistics → InventoryWarningServiceImpl.getWarningStatistics | — | — | — | 1 |
| 84 | `POST /api/merchant/erp/inventory/transfer/create` | `InventoryController.createTransfer` | InventoryController.createTransfer → InventoryTransferServiceImpl.createTransfer | — | — | — | 1 |
| 85 | `POST /api/merchant/erp/inventory/transfer/{id}/approve` | `InventoryController.approveTransfer` | InventoryController.approveTransfer → InventoryTransferServiceImpl.approveTransfer | — | — | — | 1 |
| 86 | `POST /api/merchant/erp/inventory/transfer/{id}/execute` | `InventoryController.executeTransfer` | InventoryController.executeTransfer → InventoryTransferServiceImpl.executeTransfer | — | — | — | 1 |
| 87 | `POST /api/merchant/erp/inventory/transfer/{id}/cancel` | `InventoryController.cancelTransfer` | InventoryController.cancelTransfer → InventoryTransferServiceImpl.cancelTransfer | — | — | — | 1 |
| 88 | `GET /api/merchant/erp/inventory/transfer/page` | `InventoryController.getTransferPage` | InventoryController.getTransferPage → InventoryTransferServiceImpl.getTransferPage | — | — | — | 1 |
| 89 | `GET /api/merchant/erp/inventory/transfer/{id}` | `InventoryController.getTransferDetail` | InventoryController.getTransferDetail → InventoryTransferServiceImpl.getTransferDetail | — | — | — | 1 |
| 90 | `GET /api/merchant/erp/inventory/transfer/records` | `InventoryController.getTransferRecords` | InventoryController.getTransferRecords → InventoryTransferServiceImpl.getTransferRecords | — | — | — | 1 |
| 91 | `POST /api/merchant/erp/inventory/lock/stock` | `InventoryController.lockStock` | InventoryController.lockStock → InventoryLockServiceImpl.lockStock | — | — | — | 1 |
| 92 | `POST /api/merchant/erp/inventory/deduct/stock` | `InventoryController.deductStock` | InventoryController.deductStock → InventoryLockServiceImpl.deductStock | — | — | — | 1 |
| 93 | `POST /api/merchant/erp/inventory/release/locked-stock` | `InventoryController.releaseLockedStock` | InventoryController.releaseLockedStock → InventoryLockServiceImpl.releaseLockedStock | — | — | — | 1 |
| 94 | `GET /api/merchant/erp/inventory/stock-status` | `InventoryController.getStockStatus` | InventoryController.getStockStatus → InventoryLockServiceImpl.getStockStatus | — | — | — | 1 |
| 95 | `POST /api/merchant/erp/inventory/lock/batch` | `InventoryController.batchLockStock` | InventoryController.batchLockStock → InventoryLockServiceImpl.batchLockStock | — | — | — | 1 |
| 96 | `POST /api/merchant/erp/inventory/warning/check-and-generate` | `InventoryController.checkAndGenerateWarnings` | InventoryController.checkAndGenerateWarnings → InventoryWarningEnhancedServiceImpl.checkAndGenerateWarnings | — | — | — | 1 |
| 97 | `GET /api/merchant/erp/inventory/warning/list-enhanced` | `InventoryController.getWarningListEnhanced` | InventoryController.getWarningListEnhanced → InventoryWarningEnhancedServiceImpl.getWarningList | — | — | — | 1 |
| 98 | `GET /api/merchant/erp/inventory/warning/statistics-enhanced` | `InventoryController.getWarningStatisticsEnhanced` | InventoryController.getWarningStatisticsEnhanced → InventoryWarningEnhancedServiceImpl.getWarningStatistics | — | — | — | 1 |
| 99 | `POST /api/merchant/erp/inventory/warning/process` | `InventoryController.processWarning` | InventoryController.processWarning → InventoryWarningEnhancedServiceImpl.processWarning | — | — | — | 1 |
| 100 | `POST /api/merchant/erp/inventory/warning/batch-process-enhanced` | `InventoryController.batchProcessWarnings` | InventoryController.batchProcessWarnings → InventoryWarningEnhancedServiceImpl.batchProcessWarnings | — | — | — | 1 |
| 101 | `POST /api/merchant/erp/inventory/warning/set-threshold-enhanced` | `InventoryController.setWarningThresholdEnhanced` | InventoryController.setWarningThresholdEnhanced → InventoryWarningEnhancedServiceImpl.setWarningThreshold | — | — | — | 1 |
| 102 | `GET /api/merchant/erp/inventory/stats/turnover-rate` | `InventoryController.getTurnoverRate` | InventoryController.getTurnoverRate → InventoryStatsServiceImpl.getTurnoverRate | — | — | — | 1 |
| 103 | `GET /api/merchant/erp/inventory/stats/slow-moving` | `InventoryController.getSlowMovingAnalysis` | InventoryController.getSlowMovingAnalysis → InventoryStatsServiceImpl.getSlowMovingAnalysis | — | — | — | 1 |
| 104 | `GET /api/merchant/erp/inventory/stats/structure-analysis` | `InventoryController.getStructureAnalysis` | InventoryController.getStructureAnalysis → InventoryStatsServiceImpl.getStructureAnalysis | — | — | — | 1 |
| 105 | `GET /api/merchant/erp/inventory/stats/age-analysis` | `InventoryController.getAgeAnalysis` | InventoryController.getAgeAnalysis → InventoryStatsServiceImpl.getAgeAnalysis | — | — | — | 1 |
| 106 | `GET /api/merchant/erp/inventory/stats/abc-analysis` | `InventoryController.getAbcAnalysis` | InventoryController.getAbcAnalysis → InventoryStatsServiceImpl.getAbcAnalysis | — | — | — | 1 |
| 107 | `GET /api/merchant/erp/inventory/stats/summary-report` | `InventoryController.getSummaryReport` | InventoryController.getSummaryReport → InventoryStatsServiceImpl.getSummaryReport | — | — | — | 1 |
| 108 | `GET /api/admin/erp/platform-revenue/list` | `PlatformRevenueController.getList` | PlatformRevenueController.getList → PlatformRevenueServiceImpl.getPlatformRevenuePage | — | — | — | 2 |
| 109 | `GET /api/admin/erp/platform-revenue/{id}` | `PlatformRevenueController.getDetail` | PlatformRevenueController.getDetail → PlatformRevenueServiceImpl.getPlatformRevenueDetail | — | — | — | 2 |
| 110 | `POST /api/admin/erp/platform-revenue/create` | `PlatformRevenueController.create` | PlatformRevenueController.create → PlatformRevenueServiceImpl.createPlatformRevenue | — | — | — | 2 |
| 111 | `GET /api/admin/erp/platform-revenue/statistics/total` | `PlatformRevenueController.getTotalRevenue` | PlatformRevenueController.getTotalRevenue → PlatformRevenueServiceImpl.getTotalRevenue | — | — | — | 2 |
| 112 | `GET /api/admin/erp/platform-revenue/statistics/by-type` | `PlatformRevenueController.getRevenueByType` | PlatformRevenueController.getRevenueByType → PlatformRevenueServiceImpl.getRevenueByType → PlatformRevenueServiceImpl.getRevenueByType | — | — | — | 2 |
| 113 | `GET /api/admin/erp/platform-revenue/statistics/daily` | `PlatformRevenueController.getDailyRevenue` | PlatformRevenueController.getDailyRevenue → PlatformRevenueServiceImpl.getDailyRevenue | — | — | — | 2 |
| 114 | `GET /api/admin/erp/platform-revenue/statistics/monthly` | `PlatformRevenueController.getMonthlyRevenue` | PlatformRevenueController.getMonthlyRevenue → PlatformRevenueServiceImpl.getMonthlyRevenue | — | — | — | 2 |
| 115 | `GET /api/admin/erp/platform-revenue/statistics/trend` | `PlatformRevenueController.getRevenueTrend` | PlatformRevenueController.getRevenueTrend → PlatformRevenueServiceImpl.getRevenueTrend | — | — | — | 2 |
| 116 | `GET /api/admin/erp/platform-revenue/statistics/commission` | `PlatformRevenueController.getCommissionRevenue` | PlatformRevenueController.getCommissionRevenue → PlatformRevenueServiceImpl.getCommissionRevenue | — | — | — | 2 |
| 117 | `GET /api/admin/erp/product-audit/list` | `ProductAuditController.getList` | ProductAuditController.getList → ProductAuditServiceImpl.getProductAuditPage | — | — | — | 1 |
| 118 | `GET /api/admin/erp/product-audit/{id}` | `ProductAuditController.getDetail` | ProductAuditController.getDetail → ProductAuditServiceImpl.getProductAuditDetail | — | — | — | 1 |
| 119 | `POST /api/admin/erp/product-audit/create` | `ProductAuditController.create` | ProductAuditController.create → ProductAuditServiceImpl.createProductAudit | — | — | — | 1 |
| 120 | `PUT /api/admin/erp/product-audit/{id}/approve` | `ProductAuditController.approve` | ProductAuditController.approve → ProductAuditServiceImpl.auditProduct | — | — | — | 1 |
| 121 | `PUT /api/admin/erp/product-audit/{id}/reject` | `ProductAuditController.reject` | ProductAuditController.reject → ProductAuditServiceImpl.auditProduct | — | — | — | 1 |
| 122 | `GET /api/admin/erp/product-audit/pending` | `ProductAuditController.getPendingAudits` | ProductAuditController.getPendingAudits → ProductAuditServiceImpl.getPendingProductAudits | — | — | — | 1 |
| 123 | `GET /api/admin/erp/product-audit/product/{productId}/history` | `ProductAuditController.getHistory` | ProductAuditController.getHistory → ProductAuditServiceImpl.getProductAuditHistory | — | — | — | 1 |
| 124 | `POST /api/admin/erp/product-audit/batch-audit` | `ProductAuditController.batchAudit` | ProductAuditController.batchAudit → ProductAuditServiceImpl.batchAuditProduct | — | — | — | 1 |
| 125 | `GET /api/admin/erp/product-category/list` | `ProductCategoryController.getList` | ProductCategoryController.getList → ProductCategoryServiceImpl.getProductCategoryPage | — | — | — | 2 |
| 126 | `GET /api/admin/erp/product-category/{id}` | `ProductCategoryController.getDetail` | ProductCategoryController.getDetail → ProductCategoryServiceImpl.getProductCategoryDetail | — | — | — | 2 |
| 127 | `POST /api/admin/erp/product-category/create` | `ProductCategoryController.create` | ProductCategoryController.create → ProductCategoryServiceImpl.createProductCategory | — | — | — | 2 |
| 128 | `PUT /api/admin/erp/product-category/update` | `ProductCategoryController.update` | ProductCategoryController.update → ProductCategoryServiceImpl.updateProductCategory | — | — | — | 2 |
| 129 | `DELETE /api/admin/erp/product-category/{id}` | `ProductCategoryController.delete` | ProductCategoryController.delete → ProductCategoryServiceImpl.deleteProductCategory | — | — | — | 2 |
| 130 | `GET /api/admin/erp/product-category/tree` | `ProductCategoryController.getCategoryTree` | ProductCategoryController.getCategoryTree → ProductCategoryServiceImpl.getCategoryTree | — | — | — | 2 |
| 131 | `PUT /api/admin/erp/product-category/{id}/sort` | `ProductCategoryController.adjustSort` | ProductCategoryController.adjustSort → ProductCategoryServiceImpl.updateCategorySort | — | — | — | 2 |
| 132 | `DELETE /api/admin/erp/product-category/batch` | `ProductCategoryController.batchDelete` | ProductCategoryController.batchDelete → ProductCategoryServiceImpl.batchDeleteCategories | — | — | — | 2 |
| 133 | `GET /api/admin/erp/product-category/active` | `ProductCategoryController.getActiveCategories` | ProductCategoryController.getActiveCategories → ProductCategoryServiceImpl.getEnabledCategories | — | — | — | 2 |
| 134 | `GET /api/admin/erp/product-price-monitor/list` | `ProductPriceMonitorController.getList` | ProductPriceMonitorController.getList → ProductPriceMonitorServiceImpl.getProductPriceMonitorPage | — | — | — | 1 |
| 135 | `GET /api/admin/erp/product-price-monitor/{id}` | `ProductPriceMonitorController.getDetail` | ProductPriceMonitorController.getDetail → ProductPriceMonitorServiceImpl.getProductPriceMonitorDetail | — | — | — | 1 |
| 136 | `POST /api/admin/erp/product-price-monitor/create` | `ProductPriceMonitorController.create` | ProductPriceMonitorController.create → ProductPriceMonitorServiceImpl.createProductPriceMonitor | — | — | — | 1 |
| 137 | `POST /api/admin/erp/product-price-monitor/{id}/record-change` | `ProductPriceMonitorController.recordPriceChange` | ProductPriceMonitorController.recordPriceChange → ProductPriceMonitorServiceImpl.recordPriceChange | — | — | — | 1 |
| 138 | `GET /api/admin/erp/product-price-monitor/abnormal` | `ProductPriceMonitorController.getAbnormalProducts` | ProductPriceMonitorController.getAbnormalProducts → ProductPriceMonitorServiceImpl.getPriceAbnormalProducts | — | — | — | 1 |
| 139 | `GET /api/admin/erp/product-price-monitor/product/{productId}/history` | `ProductPriceMonitorController.getPriceHistory` | ProductPriceMonitorController.getPriceHistory → ProductPriceMonitorServiceImpl.getPriceTrend | — | — | — | 1 |
| 140 | `GET /api/admin/erp/product-price-monitor/product/{productId}/current-price` | `ProductPriceMonitorController.getCurrentPrice` | ProductPriceMonitorController.getCurrentPrice → ProductPriceMonitorServiceImpl.getCurrentPrice | — | — | — | 1 |
| 141 | `POST /api/admin/erp/product-price-monitor/batch-record` | `ProductPriceMonitorController.batchRecord` | ProductPriceMonitorController.batchRecord → ProductPriceMonitorServiceImpl.batchRecordPrices | — | — | — | 1 |
| 142 | `GET /api/admin/erp/product-quality/list` | `ProductQualityController.getList` | ProductQualityController.getList → ProductQualityServiceImpl.getProductQualityPage | — | — | — | 1 |
| 143 | `GET /api/admin/erp/product-quality/{id}` | `ProductQualityController.getDetail` | ProductQualityController.getDetail → ProductQualityServiceImpl.getProductQualityDetail | — | — | — | 1 |
| 144 | `POST /api/admin/erp/product-quality/create` | `ProductQualityController.create` | ProductQualityController.create → ProductQualityServiceImpl.createProductQuality | — | — | — | 1 |
| 145 | `PUT /api/admin/erp/product-quality/update` | `ProductQualityController.update` | ProductQualityController.update → ProductQualityServiceImpl.updateProductQuality | — | — | — | 1 |
| 146 | `DELETE /api/admin/erp/product-quality/{id}` | `ProductQualityController.delete` | ProductQualityController.delete → ProductQualityServiceImpl.deleteProductQuality | — | — | — | 1 |
| 147 | `PUT /api/admin/erp/product-quality/{id}/submit-result` | `ProductQualityController.submitResult` | ProductQualityController.submitResult → ProductQualityServiceImpl.submitQualityResult | — | — | — | 1 |
| 148 | `GET /api/admin/erp/product-quality/product/{productId}/history` | `ProductQualityController.getProductHistory` | ProductQualityController.getProductHistory → ProductQualityServiceImpl.getProductQualityHistory | — | — | — | 1 |
| 149 | `GET /api/admin/erp/product-quality/statistics` | `ProductQualityController.getStatistics` | ProductQualityController.getStatistics → ProductQualityServiceImpl.getQualityStatistics | — | — | — | 1 |
| 150 | `GET /api/admin/erp/product-quality/unqualified` | `ProductQualityController.getUnqualifiedProducts` | ProductQualityController.getUnqualifiedProducts → ProductQualityServiceImpl.getUnqualifiedProducts | — | — | — | 1 |
| 151 | `GET /api/merchant/erp/purchase/supplier/page` | `PurchaseController.getSupplierPage` | PurchaseController.getSupplierPage → SupplierServiceImpl.getSupplierPage | — | — | — | 1 |
| 152 | `GET /api/merchant/erp/purchase/supplier/{id}` | `PurchaseController.getSupplierDetail` | PurchaseController.getSupplierDetail → SupplierServiceImpl.getSupplierDetail | — | — | — | 1 |
| 153 | `POST /api/merchant/erp/purchase/supplier/create` | `PurchaseController.createSupplier` | PurchaseController.createSupplier → SupplierServiceImpl.createSupplier | — | — | — | 1 |
| 154 | `PUT /api/merchant/erp/purchase/supplier/update` | `PurchaseController.updateSupplier` | PurchaseController.updateSupplier → SupplierServiceImpl.updateSupplier | — | — | — | 1 |
| 155 | `DELETE /api/merchant/erp/purchase/supplier/{id}` | `PurchaseController.deleteSupplier` | PurchaseController.deleteSupplier → SupplierServiceImpl.deleteSupplier | — | — | — | 1 |
| 156 | `POST /api/merchant/erp/purchase/supplier/{id}/audit` | `PurchaseController.auditSupplier` | PurchaseController.auditSupplier → SupplierServiceImpl.auditSupplier | — | — | — | 1 |
| 157 | `GET /api/merchant/erp/purchase/supplier/pending` | `PurchaseController.getPendingSuppliers` | PurchaseController.getPendingSuppliers → SupplierServiceImpl.getPendingSuppliers | — | — | — | 1 |
| 158 | `GET /api/merchant/erp/purchase/supplier/priority` | `PurchaseController.getPrioritySuppliers` | PurchaseController.getPrioritySuppliers → SupplierServiceImpl.getPrioritySuppliers | — | — | — | 1 |
| 159 | `GET /api/merchant/erp/purchase/supplier/search` | `PurchaseController.searchSuppliers` | PurchaseController.searchSuppliers → SupplierServiceImpl.searchSuppliers | — | — | — | 1 |
| 160 | `GET /api/merchant/erp/purchase/order/page` | `PurchaseController.getPurchaseOrderPage` | PurchaseController.getPurchaseOrderPage → PurchaseOrderServiceImpl.getPurchaseOrderPage | — | — | — | 1 |
| 161 | `GET /api/merchant/erp/purchase/order/{id}` | `PurchaseController.getPurchaseOrderDetail` | PurchaseController.getPurchaseOrderDetail → PurchaseOrderServiceImpl.getPurchaseOrderDetail | — | — | — | 1 |
| 162 | `POST /api/merchant/erp/purchase/order/create` | `PurchaseController.createPurchaseOrder` | PurchaseController.createPurchaseOrder → PurchaseOrderServiceImpl.createPurchaseOrder | — | — | — | 1 |
| 163 | `PUT /api/merchant/erp/purchase/order/update` | `PurchaseController.updatePurchaseOrder` | PurchaseController.updatePurchaseOrder → PurchaseOrderServiceImpl.updatePurchaseOrder | — | — | — | 1 |
| 164 | `POST /api/merchant/erp/purchase/order/{id}/cancel` | `PurchaseController.cancelPurchaseOrder` | PurchaseController.cancelPurchaseOrder → PurchaseOrderServiceImpl.cancelPurchaseOrder | — | — | — | 1 |
| 165 | `POST /api/merchant/erp/purchase/order/{id}/audit` | `PurchaseController.auditPurchaseOrder` | PurchaseController.auditPurchaseOrder → PurchaseOrderServiceImpl.auditPurchaseOrder | — | — | — | 1 |
| 166 | `POST /api/merchant/erp/purchase/order/{id}/confirm-receipt` | `PurchaseController.confirmReceipt` | PurchaseController.confirmReceipt → PurchaseOrderServiceImpl.confirmReceipt | — | — | — | 1 |
| 167 | `POST /api/merchant/erp/purchase/order/{id}/apply-refund` | `PurchaseController.applyRefund` | PurchaseController.applyRefund → PurchaseOrderServiceImpl.applyRefund | — | — | — | 1 |
| 168 | `GET /api/merchant/erp/purchase/order/pending` | `PurchaseController.getPendingPurchaseOrders` | PurchaseController.getPendingPurchaseOrders → PurchaseOrderServiceImpl.getPendingPurchaseOrders | — | — | — | 1 |
| 169 | `GET /api/merchant/erp/purchase/order/statistics` | `PurchaseController.getPurchaseOrderStatistics` | PurchaseController.getPurchaseOrderStatistics → PurchaseOrderServiceImpl.getPurchaseOrderStatistics | — | — | — | 1 |
| 170 | `POST /api/merchant/erp/purchase/plan/create` | `PurchaseController.createPurchasePlan` | PurchaseController.createPurchasePlan → PurchasePlanServiceImpl.createPurchasePlan | — | — | — | 1 |
| 171 | `PUT /api/merchant/erp/purchase/plan/update` | `PurchaseController.updatePurchasePlan` | PurchaseController.updatePurchasePlan → PurchasePlanServiceImpl.updatePurchasePlan | — | — | — | 1 |
| 172 | `DELETE /api/merchant/erp/purchase/plan/{id}` | `PurchaseController.deletePurchasePlan` | PurchaseController.deletePurchasePlan → PurchasePlanServiceImpl.deletePurchasePlan | — | — | — | 1 |
| 173 | `GET /api/merchant/erp/purchase/plan/list` | `PurchaseController.getPurchasePlanList` | PurchaseController.getPurchasePlanList → PurchasePlanServiceImpl.getPurchasePlanList | — | — | — | 1 |
| 174 | `GET /api/merchant/erp/purchase/plan/{id}` | `PurchaseController.getPurchasePlanDetail` | PurchaseController.getPurchasePlanDetail → PurchasePlanServiceImpl.getPurchasePlanDetail | — | — | — | 1 |
| 175 | `GET /api/merchant/erp/purchase/plan/suggestions` | `PurchaseController.generatePurchaseSuggestions` | PurchaseController.generatePurchaseSuggestions → PurchasePlanServiceImpl.generatePurchaseSuggestions | — | — | — | 1 |
| 176 | `POST /api/merchant/erp/purchase/plan/{id}/audit` | `PurchaseController.auditPurchasePlan` | PurchaseController.auditPurchasePlan → PurchasePlanServiceImpl.auditPurchasePlan | — | — | — | 1 |
| 177 | `POST /api/merchant/erp/purchase/plan/{id}/execute` | `PurchaseController.executePurchasePlan` | PurchaseController.executePurchasePlan → PurchasePlanServiceImpl.executePurchasePlan | — | — | — | 1 |
| 178 | `POST /api/merchant/erp/purchase/plan/{id}/cancel` | `PurchaseController.cancelPurchasePlan` | PurchaseController.cancelPurchasePlan → PurchasePlanServiceImpl.cancelPurchasePlan | — | — | — | 1 |
| 179 | `POST /api/merchant/erp/purchase/evaluation/create` | `PurchaseController.createEvaluation` | PurchaseController.createEvaluation → SupplierEvaluationServiceImpl.createEvaluation | — | — | — | 1 |
| 180 | `PUT /api/merchant/erp/purchase/evaluation/update` | `PurchaseController.updateEvaluation` | PurchaseController.updateEvaluation → SupplierEvaluationServiceImpl.updateEvaluation | — | — | — | 1 |
| 181 | `GET /api/merchant/erp/purchase/evaluation/list` | `PurchaseController.getEvaluationList` | PurchaseController.getEvaluationList → SupplierEvaluationServiceImpl.getEvaluationList | — | — | — | 1 |
| 182 | `GET /api/merchant/erp/purchase/evaluation/{id}` | `PurchaseController.getEvaluationDetail` | PurchaseController.getEvaluationDetail → SupplierEvaluationServiceImpl.getEvaluationDetail | — | — | — | 1 |
| 183 | `GET /api/merchant/erp/purchase/evaluation/supplier-score` | `PurchaseController.getSupplierTotalScore` | PurchaseController.getSupplierTotalScore → SupplierEvaluationServiceImpl.getSupplierTotalScore | — | — | — | 1 |
| 184 | `GET /api/merchant/erp/purchase/evaluation/supplier-level` | `PurchaseController.calculateSupplierLevel` | PurchaseController.calculateSupplierLevel → SupplierEvaluationServiceImpl.calculateSupplierLevel | — | — | — | 1 |
| 185 | `GET /api/merchant/erp/purchase/evaluation/statistics` | `PurchaseController.getEvaluationStatistics` | PurchaseController.getEvaluationStatistics → SupplierEvaluationServiceImpl.getEvaluationStatistics | — | — | — | 1 |
| 186 | `POST /api/merchant/erp/purchase/evaluation/batch` | `PurchaseController.batchEvaluate` | PurchaseController.batchEvaluate → SupplierEvaluationServiceImpl.batchEvaluate | — | — | — | 1 |
| 187 | `GET /api/admin/erp/refund-management/list` | `RefundManagementController.getList` | RefundManagementController.getList → RefundManagementServiceImpl.getRefundPage | — | — | — | 1 |
| 188 | `GET /api/admin/erp/refund-management/{id}` | `RefundManagementController.getDetail` | RefundManagementController.getDetail → RefundManagementServiceImpl.getRefundDetail | — | — | — | 1 |
| 189 | `POST /api/admin/erp/refund-management/create` | `RefundManagementController.create` | RefundManagementController.create → RefundManagementServiceImpl.createRefund | — | — | — | 1 |
| 190 | `PUT /api/admin/erp/refund-management/update` | `RefundManagementController.update` | RefundManagementController.update → BaseMapper.updateById[UPDATE] | erp_refund_management | — | DB写 | 1 |
| 191 | `DELETE /api/admin/erp/refund-management/{id}` | `RefundManagementController.delete` | RefundManagementController.delete → BaseMapper.deleteById[DELETE] | erp_refund_management | — | DB写 | 1 |
| 192 | `PUT /api/admin/erp/refund-management/{id}/approve` | `RefundManagementController.approve` | RefundManagementController.approve → RefundManagementServiceImpl.auditRefund | — | — | — | 1 |
| 193 | `PUT /api/admin/erp/refund-management/{id}/reject` | `RefundManagementController.reject` | RefundManagementController.reject → RefundManagementServiceImpl.rejectRefund | — | — | — | 1 |
| 194 | `PUT /api/admin/erp/refund-management/{id}/confirm` | `RefundManagementController.confirmRefund` | RefundManagementController.confirmRefund → RefundManagementServiceImpl.confirmRefund | — | — | — | 1 |
| 195 | `GET /api/admin/erp/refund-management/pending` | `RefundManagementController.getPendingRefunds` | RefundManagementController.getPendingRefunds → RefundManagementServiceImpl.getPendingRefunds | — | — | — | 1 |
| 196 | `GET /api/merchant/erp/sales/statistics` | `SalesController.getSalesStatistics` | SalesController.getSalesStatistics → SalesStatisticsServiceImpl.getSalesStatistics | — | — | — | 1 |
| 197 | `GET /api/merchant/erp/sales/statistics/daily` | `SalesController.getDailySales` | SalesController.getDailySales → SalesStatisticsServiceImpl.getDailySales | — | — | — | 1 |
| 198 | `GET /api/merchant/erp/sales/statistics/monthly` | `SalesController.getMonthlySales` | SalesController.getMonthlySales → SalesStatisticsServiceImpl.getMonthlySales | — | — | — | 1 |
| 199 | `GET /api/merchant/erp/sales/statistics/yearly` | `SalesController.getYearlySales` | SalesController.getYearlySales → SalesStatisticsServiceImpl.getYearlySales | — | — | — | 1 |
| 200 | `GET /api/merchant/erp/sales/comparison` | `SalesController.getSalesComparison` | SalesController.getSalesComparison → SalesStatisticsServiceImpl.getSalesComparison | — | — | — | 1 |
| 201 | `GET /api/merchant/erp/sales/average-order-value` | `SalesController.getAverageOrderValue` | SalesController.getAverageOrderValue → SalesStatisticsServiceImpl.getAverageOrderValue | — | — | — | 1 |
| 202 | `GET /api/merchant/erp/sales/customer-segmentation` | `SalesController.getCustomerValueSegmentation` | SalesController.getCustomerValueSegmentation → SalesStatisticsServiceImpl.getCustomerValueSegmentation | — | — | — | 1 |
| 203 | `GET /api/merchant/erp/sales/analysis/trend` | `SalesController.getSalesTrendAnalysis` | SalesController.getSalesTrendAnalysis → SalesAnalysisServiceImpl.getSalesTrendAnalysis | — | — | — | 1 |
| 204 | `GET /api/merchant/erp/sales/analysis/category` | `SalesController.getCategorySalesAnalysis` | SalesController.getCategorySalesAnalysis → SalesAnalysisServiceImpl.getCategorySalesAnalysis | — | — | — | 1 |
| 205 | `GET /api/merchant/erp/sales/analysis/channel` | `SalesController.getChannelSalesAnalysis` | SalesController.getChannelSalesAnalysis → SalesAnalysisServiceImpl.getChannelSalesAnalysis | — | — | — | 1 |
| 206 | `GET /api/merchant/erp/sales/ranking/product` | `SalesController.getProductSalesRanking` | SalesController.getProductSalesRanking → SalesRankingServiceImpl.getProductSalesRanking | — | — | — | 1 |
| 207 | `GET /api/merchant/erp/sales/ranking/category` | `SalesController.getCategorySalesRanking` | SalesController.getCategorySalesRanking → SalesRankingServiceImpl.getCategorySalesRanking | — | — | — | 1 |
| 208 | `GET /api/merchant/erp/sales/ranking/revenue` | `SalesController.getRevenueRanking` | SalesController.getRevenueRanking → SalesRankingServiceImpl.getRevenueRanking | — | — | — | 1 |
| 209 | `GET /api/admin/erp/shop-audit/list` | `ShopAuditController.getList` | ShopAuditController.getList → ShopAuditServiceImpl.getShopAuditPage | — | — | — | 1 |
| 210 | `GET /api/admin/erp/shop-audit/{id}` | `ShopAuditController.getDetail` | ShopAuditController.getDetail → ShopAuditServiceImpl.getShopAuditDetail | — | — | — | 1 |
| 211 | `POST /api/admin/erp/shop-audit/create` | `ShopAuditController.create` | ShopAuditController.create → ShopAuditServiceImpl.createShopAudit | — | — | — | 1 |
| 212 | `PUT /api/admin/erp/shop-audit/{id}/approve` | `ShopAuditController.approve` | ShopAuditController.approve → ShopAuditServiceImpl.auditShop | — | — | — | 1 |
| 213 | `PUT /api/admin/erp/shop-audit/{id}/reject` | `ShopAuditController.reject` | ShopAuditController.reject → ShopAuditServiceImpl.auditShop | — | — | — | 1 |
| 214 | `GET /api/admin/erp/shop-audit/pending` | `ShopAuditController.getPendingAudits` | ShopAuditController.getPendingAudits → ShopAuditServiceImpl.getPendingShopAudits | — | — | — | 1 |
| 215 | `GET /api/admin/erp/shop-audit/shop/{shopId}/history` | `ShopAuditController.getHistory` | ShopAuditController.getHistory → ShopAuditServiceImpl.getShopAuditHistory | — | — | — | 1 |
| 216 | `GET /api/admin/erp/shop-closure/list` | `ShopClosureController.getList` | ShopClosureController.getList → ShopClosureServiceImpl.getShopClosurePage | — | — | — | 1 |
| 217 | `GET /api/admin/erp/shop-closure/{id}` | `ShopClosureController.getDetail` | ShopClosureController.getDetail → ShopClosureServiceImpl.getShopClosureDetail | — | — | — | 1 |
| 218 | `POST /api/admin/erp/shop-closure/create` | `ShopClosureController.create` | ShopClosureController.create → ShopClosureServiceImpl.createShopClosure | — | — | — | 1 |
| 219 | `PUT /api/admin/erp/shop-closure/update` | `ShopClosureController.update` | ShopClosureController.update → BaseMapper.updateById[UPDATE] | shop_closure | — | DB写 | 1 |
| 220 | `DELETE /api/admin/erp/shop-closure/{id}` | `ShopClosureController.delete` | ShopClosureController.delete → BaseMapper.deleteById[DELETE] | shop_closure | — | DB写 | 1 |
| 221 | `PUT /api/admin/erp/shop-closure/{id}/approve` | `ShopClosureController.approve` | ShopClosureController.approve → ShopClosureServiceImpl.approveClosure | — | — | — | 1 |
| 222 | `PUT /api/admin/erp/shop-closure/{id}/reject` | `ShopClosureController.reject` | ShopClosureController.reject → ShopClosureServiceImpl.approveClosure | — | — | — | 1 |
| 223 | `PUT /api/admin/erp/shop-closure/{id}/execute` | `ShopClosureController.executeClosure` | ShopClosureController.executeClosure → ShopClosureServiceImpl.approveClosure | — | — | — | 1 |
| 224 | `GET /api/admin/erp/shop-closure/pending` | `ShopClosureController.getPendingClosures` | ShopClosureController.getPendingClosures → ShopClosureServiceImpl.getClosingShops | — | — | — | 1 |
| 225 | `GET /api/admin/erp/shop-closure/statistics` | `ShopClosureController.getStatistics` | ShopClosureController.getStatistics | — | — | — | 1 |
| 226 | `GET /api/admin/erp/shop-closure/shop/{shopId}/history` | `ShopClosureController.getShopClosureHistory` | ShopClosureController.getShopClosureHistory → ShopClosureServiceImpl.getShopClosureHistory | — | — | — | 1 |
| 227 | `GET /api/admin/erp/shop-closure/closing` | `ShopClosureController.getClosingShops` | ShopClosureController.getClosingShops → ShopClosureServiceImpl.getClosingShops | — | — | — | 1 |
| 228 | `POST /api/admin/erp/shop-closure/apply` | `ShopClosureController.applyClosure` | ShopClosureController.applyClosure → ShopClosureServiceImpl.applyClosure | — | — | — | 1 |
| 229 | `PUT /api/admin/erp/shop-closure/{id}/audit` | `ShopClosureController.approveClosure` | ShopClosureController.approveClosure → ShopClosureServiceImpl.approveClosure | — | — | — | 1 |
| 230 | `PUT /api/admin/erp/shop-closure/shop/{shopId}/reopen` | `ShopClosureController.reopenShop` | ShopClosureController.reopenShop → ShopClosureServiceImpl.reopenShop | — | — | — | 1 |
| 231 | `POST /api/admin/erp/shop-closure/force-close` | `ShopClosureController.forceCloseShop` | ShopClosureController.forceCloseShop → ShopClosureServiceImpl.applyClosure | — | — | — | 1 |
| 232 | `PUT /api/admin/erp/shop-closure/{id}/cancel` | `ShopClosureController.cancelClosure` | ShopClosureController.cancelClosure → ShopClosureServiceImpl.reopenShop | — | — | — | 1 |
| 233 | `GET /api/admin/erp/shop-closure/export` | `ShopClosureController.exportClosureRecords` | ShopClosureController.exportClosureRecords | — | — | — | 1 |
| 234 | `GET /api/admin/erp/shop-level/list` | `ShopLevelController.getList` | ShopLevelController.getList → ShopLevelServiceImpl.getShopLevelPage | — | — | — | 1 |
| 235 | `GET /api/admin/erp/shop-level/{id}` | `ShopLevelController.getDetail` | ShopLevelController.getDetail → ShopLevelServiceImpl.getShopLevelDetail | — | — | — | 1 |
| 236 | `POST /api/admin/erp/shop-level/create` | `ShopLevelController.create` | ShopLevelController.create → ShopLevelServiceImpl.createShopLevel | — | — | — | 1 |
| 237 | `PUT /api/admin/erp/shop-level/update` | `ShopLevelController.update` | ShopLevelController.update → ShopLevelServiceImpl.updateShopLevel | — | — | — | 1 |
| 238 | `DELETE /api/admin/erp/shop-level/{id}` | `ShopLevelController.delete` | ShopLevelController.delete → ShopLevelServiceImpl.deleteShopLevel | — | — | — | 1 |
| 239 | `PUT /api/admin/erp/shop-level/{id}/adjust` | `ShopLevelController.adjustLevel` | ShopLevelController.adjustLevel → ShopLevelServiceImpl.adjustShopLevel | — | — | — | 1 |
| 240 | `POST /api/admin/erp/shop-level/batch-evaluate` | `ShopLevelController.batchEvaluate` | ShopLevelController.batchEvaluate → ShopLevelServiceImpl.batchEvaluateShopLevels | — | — | — | 1 |
| 241 | `GET /api/admin/erp/shop-level/configs` | `ShopLevelController.getLevelConfigs` | ShopLevelController.getLevelConfigs → ShopLevelServiceImpl.getAllLevelConfigs | — | — | — | 1 |
| 242 | `GET /api/admin/erp/shop-qualification/list` | `ShopQualificationController.getList` | ShopQualificationController.getList → ShopQualificationServiceImpl.getShopQualificationPage | — | — | — | 2 |
| 243 | `GET /api/admin/erp/shop-qualification/{id}` | `ShopQualificationController.getDetail` | ShopQualificationController.getDetail → ShopQualificationServiceImpl.getShopQualificationDetail | — | — | — | 2 |
| 244 | `POST /api/admin/erp/shop-qualification/create` | `ShopQualificationController.create` | ShopQualificationController.create → ShopQualificationServiceImpl.createShopQualification | — | — | — | 2 |
| 245 | `PUT /api/admin/erp/shop-qualification/update` | `ShopQualificationController.update` | ShopQualificationController.update → ShopQualificationServiceImpl.updateShopQualification | — | — | — | 2 |
| 246 | `DELETE /api/admin/erp/shop-qualification/{id}` | `ShopQualificationController.delete` | ShopQualificationController.delete → ShopQualificationServiceImpl.deleteShopQualification | — | — | — | 2 |
| 247 | `PUT /api/admin/erp/shop-qualification/{id}/approve` | `ShopQualificationController.approve` | ShopQualificationController.approve → ShopQualificationServiceImpl.auditQualification | — | — | — | 2 |
| 248 | `PUT /api/admin/erp/shop-qualification/{id}/reject` | `ShopQualificationController.reject` | ShopQualificationController.reject → ShopQualificationServiceImpl.auditQualification | — | — | — | 2 |
| 249 | `GET /api/admin/erp/shop-qualification/expiring` | `ShopQualificationController.getExpiringQualifications` | ShopQualificationController.getExpiringQualifications → ShopQualificationServiceImpl.getExpiringQualifications | — | — | — | 2 |
| 250 | `GET /api/admin/erp/shop-qualification/shop/{shopId}` | `ShopQualificationController.getShopQualifications` | ShopQualificationController.getShopQualifications → ShopQualificationServiceImpl.getShopQualifications | — | — | — | 2 |
| 251 | `POST /api/admin/erp/shop-qualification/upload` | `ShopQualificationController.uploadImage` | ShopQualificationController.uploadImage → ShopQualificationServiceImpl.uploadQualificationImage | — | — | — | 2 |
| 252 | `DELETE /api/admin/erp/shop-qualification/batch` | `ShopQualificationController.batchDelete` | ShopQualificationController.batchDelete → ShopQualificationServiceImpl.batchDelete | — | — | — | 2 |
| 253 | `GET /api/admin/erp/shop-qualification/statistics` | `ShopQualificationController.getStatistics` | ShopQualificationController.getStatistics → ShopQualificationServiceImpl.getStatistics | — | — | — | 2 |
| 254 | `GET /api/admin/erp/shop-qualification/expired` | `ShopQualificationController.getExpiredQualifications` | ShopQualificationController.getExpiredQualifications → ShopQualificationServiceImpl.getExpiredQualifications | — | — | — | 2 |
| 255 | `PUT /api/admin/erp/shop-qualification/{id}/status` | `ShopQualificationController.updateStatus` | ShopQualificationController.updateStatus → ShopQualificationServiceImpl.updateStatus | — | — | — | 2 |
| 256 | `GET /api/admin/erp/shop-qualification/pending` | `ShopQualificationController.getPendingQualifications` | ShopQualificationController.getPendingQualifications → ShopQualificationServiceImpl.getPendingQualifications | — | — | — | 2 |
| 257 | `GET /api/admin/erp/shop-violation/list` | `ShopViolationController.getList` | ShopViolationController.getList → ShopViolationServiceImpl.getShopViolationPage | — | — | — | 1 |
| 258 | `GET /api/admin/erp/shop-violation/{id}` | `ShopViolationController.getDetail` | ShopViolationController.getDetail → ShopViolationServiceImpl.getShopViolationDetail | — | — | — | 1 |
| 259 | `POST /api/admin/erp/shop-violation/create` | `ShopViolationController.create` | ShopViolationController.create → ShopViolationServiceImpl.createShopViolation | — | — | — | 1 |
| 260 | `PUT /api/admin/erp/shop-violation/update` | `ShopViolationController.update` | ShopViolationController.update → ShopViolationServiceImpl.updateShopViolation | — | — | — | 1 |
| 261 | `DELETE /api/admin/erp/shop-violation/{id}` | `ShopViolationController.delete` | ShopViolationController.delete → ShopViolationServiceImpl.deleteShopViolation | — | — | — | 1 |
| 262 | `PUT /api/admin/erp/shop-violation/{id}/process` | `ShopViolationController.processViolation` | ShopViolationController.processViolation → ShopViolationServiceImpl.processViolation | — | — | — | 1 |
| 263 | `PUT /api/admin/erp/shop-violation/{id}/appeal` | `ShopViolationController.processAppeal` | ShopViolationController.processAppeal → ShopViolationServiceImpl.processAppeal | — | — | — | 1 |
| 264 | `GET /api/admin/erp/shop-violation/shop/{shopId}/history` | `ShopViolationController.getShopHistory` | ShopViolationController.getShopHistory → ShopViolationServiceImpl.getShopViolationHistory | — | — | — | 1 |
| 265 | `GET /api/admin/erp/shop-violation/statistics` | `ShopViolationController.getStatistics` | ShopViolationController.getStatistics → ShopViolationServiceImpl.getViolationStatistics | — | — | — | 1 |
| 266 | `GET /api/merchant/erp/warehouse/list` | `WarehouseController.getWarehouseList` | WarehouseController.getWarehouseList → WarehouseServiceImpl.getWarehouseList | — | — | — | 1 |
| 267 | `GET /api/merchant/erp/warehouse/{id}` | `WarehouseController.getWarehouseDetail` | WarehouseController.getWarehouseDetail → WarehouseServiceImpl.getWarehouseDetail | — | — | — | 1 |
| 268 | `POST /api/merchant/erp/warehouse/create` | `WarehouseController.createWarehouse` | WarehouseController.createWarehouse → WarehouseServiceImpl.createWarehouse | — | — | — | 1 |
| 269 | `PUT /api/merchant/erp/warehouse/update` | `WarehouseController.updateWarehouse` | WarehouseController.updateWarehouse → WarehouseServiceImpl.updateWarehouse | — | — | — | 1 |
| 270 | `DELETE /api/merchant/erp/warehouse/{id}` | `WarehouseController.deleteWarehouse` | WarehouseController.deleteWarehouse → WarehouseServiceImpl.deleteWarehouse | — | — | — | 1 |
| 271 | `GET /api/merchant/erp/warehouse/location/list` | `WarehouseController.getLocationList` | WarehouseController.getLocationList → WarehouseLocationServiceImpl.getLocationList | — | — | — | 1 |
| 272 | `GET /api/merchant/erp/warehouse/location/{id}` | `WarehouseController.getLocationDetail` | WarehouseController.getLocationDetail → WarehouseLocationServiceImpl.getLocationDetail | — | — | — | 1 |
| 273 | `POST /api/merchant/erp/warehouse/location/create` | `WarehouseController.createLocation` | WarehouseController.createLocation → WarehouseLocationServiceImpl.createLocation | — | — | — | 1 |
| 274 | `PUT /api/merchant/erp/warehouse/location/update` | `WarehouseController.updateLocation` | WarehouseController.updateLocation → WarehouseLocationServiceImpl.updateLocation | — | — | — | 1 |
| 275 | `GET /api/merchant/erp/warehouse/staff/list` | `WarehouseController.getStaffList` | WarehouseController.getStaffList → WarehouseStaffServiceImpl.getStaffList | — | — | — | 1 |
| 276 | `GET /api/merchant/erp/warehouse/staff/{id}` | `WarehouseController.getStaffDetail` | WarehouseController.getStaffDetail → WarehouseStaffServiceImpl.getStaffDetail | — | — | — | 1 |
| 277 | `POST /api/merchant/erp/warehouse/staff/create` | `WarehouseController.createStaff` | WarehouseController.createStaff → WarehouseStaffServiceImpl.createStaff | — | — | — | 1 |
| 278 | `PUT /api/merchant/erp/warehouse/staff/update` | `WarehouseController.updateStaff` | WarehouseController.updateStaff → WarehouseStaffServiceImpl.updateStaff | — | — | — | 1 |
| 279 | `POST /api/merchant/erp/warehouse/cold-chain/record` | `WarehouseController.recordTemperature` | WarehouseController.recordTemperature → ColdChainServiceImpl.recordTemperature | — | — | — | 1 |
| 280 | `GET /api/merchant/erp/warehouse/cold-chain/records` | `WarehouseController.getTemperatureRecords` | WarehouseController.getTemperatureRecords → ColdChainServiceImpl.getTemperatureRecords | — | — | — | 1 |
| 281 | `GET /api/merchant/erp/warehouse/cold-chain/alerts` | `WarehouseController.getTemperatureAlerts` | WarehouseController.getTemperatureAlerts → ColdChainServiceImpl.getTemperatureAlerts | — | — | — | 1 |

## 4. 逐接口调用链明细

### 1. `GET /api/admin/erp/commission-settlement/list` — 分页查询佣金结算列表：支持按商家 ID、结算周期、结算状态筛选

- **接口标识**：`GET /api/admin/erp/commission-settlement/list`（Controller：`CommissionSettlementController.getList`，`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:32`；方法头行 `34`）
- **模块/用途**：`erp`；分页查询佣金结算列表：支持按商家 ID、结算周期、结算状态筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `CommissionSettlementController.getList`（`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:34`）
  - `CommissionSettlementServiceImpl.getCommissionSettlementPage`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CommissionSettlementController.getList` → `CommissionSettlementServiceImpl.getCommissionSettlementPage` [金融]（CommissionSettlementController:42）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CommissionSettlementServiceImpl.getCommissionSettlementPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 42 行）：`return commissionSettlementService.getCommissionSettlementPage(merchantId, cycleType, settlementStatus, startDate, endDate, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return commissionSettlementService.getCommissionSettlementPage(merchantId, cycleType, settlementStatus, startDate, endDate, pageNum, pageSize);
```

`CommissionSettlementServiceImpl.getCommissionSettlementPage`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CommissionSettlementServiceImpl.getCommissionSettlementPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 2. `GET /api/admin/erp/commission-settlement/{id}` — 查询佣金结算详情：根据结算 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/commission-settlement/{id}`（Controller：`CommissionSettlementController.getDetail`，`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:48`；方法头行 `50`）
- **模块/用途**：`erp`；查询佣金结算详情：根据结算 ID 查询详细信息
- **返回类型**：`ApiResponse<CommissionSettlement>`

**主要调用链**

- `CommissionSettlementController.getDetail`（`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:50`）
  - `CommissionSettlementServiceImpl.getCommissionSettlementDetail`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CommissionSettlementController.getDetail` → `CommissionSettlementServiceImpl.getCommissionSettlementDetail` [金融]（CommissionSettlementController:52）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CommissionSettlementServiceImpl.getCommissionSettlementDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 52 行）：`return commissionSettlementService.getCommissionSettlementDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return commissionSettlementService.getCommissionSettlementDetail(id);
```

`CommissionSettlementServiceImpl.getCommissionSettlementDetail`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CommissionSettlementServiceImpl.getCommissionSettlementDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 3. `POST /api/admin/erp/commission-settlement/create` — 创建佣金结算记录：新增佣金结算单

- **接口标识**：`POST /api/admin/erp/commission-settlement/create`（Controller：`CommissionSettlementController.create`，`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:58`；方法头行 `60`）
- **模块/用途**：`erp`；创建佣金结算记录：新增佣金结算单
- **返回类型**：`ApiResponse<CommissionSettlement>`

**主要调用链**

- `CommissionSettlementController.create`（`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:60`）
  - `CommissionSettlementServiceImpl.createCommissionSettlement`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CommissionSettlementController.create` → `CommissionSettlementServiceImpl.createCommissionSettlement` [金融]（CommissionSettlementController:62）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CommissionSettlementServiceImpl.createCommissionSettlement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 62 行）：`return commissionSettlementService.createCommissionSettlement(commissionSettlement);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return commissionSettlementService.createCommissionSettlement(commissionSettlement);
```

`CommissionSettlementServiceImpl.createCommissionSettlement`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CommissionSettlementServiceImpl.createCommissionSettlement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 4. `PUT /api/admin/erp/commission-settlement/update` — 更新佣金结算：修改佣金结算信息

- **接口标识**：`PUT /api/admin/erp/commission-settlement/update`（Controller：`CommissionSettlementController.update`，`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:68`；方法头行 `70`）
- **模块/用途**：`erp`；更新佣金结算：修改佣金结算信息
- **返回类型**：`ApiResponse<CommissionSettlement>`

**主要调用链**

- `CommissionSettlementController.update`（`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:70`）
  - `CommissionSettlementServiceImpl.updateCommissionSettlement`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CommissionSettlementController.update` → `CommissionSettlementServiceImpl.updateCommissionSettlement` [金融]（CommissionSettlementController:72）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CommissionSettlementServiceImpl.updateCommissionSettlement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 72 行）：`return commissionSettlementService.updateCommissionSettlement(commissionSettlement);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return commissionSettlementService.updateCommissionSettlement(commissionSettlement);
```

`CommissionSettlementServiceImpl.updateCommissionSettlement`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CommissionSettlementServiceImpl.updateCommissionSettlement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 5. `DELETE /api/admin/erp/commission-settlement/{id}` — 删除佣金结算：删除指定的佣金结算记录

- **接口标识**：`DELETE /api/admin/erp/commission-settlement/{id}`（Controller：`CommissionSettlementController.delete`，`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:78`；方法头行 `80`）
- **模块/用途**：`erp`；删除佣金结算：删除指定的佣金结算记录
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `CommissionSettlementController.delete`（`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:80`）
  - `CommissionSettlementServiceImpl.deleteCommissionSettlement`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CommissionSettlementController.delete` → `CommissionSettlementServiceImpl.deleteCommissionSettlement` [金融]（CommissionSettlementController:82）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CommissionSettlementServiceImpl.deleteCommissionSettlement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 82 行）：`return commissionSettlementService.deleteCommissionSettlement(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return commissionSettlementService.deleteCommissionSettlement(id);
```

`CommissionSettlementServiceImpl.deleteCommissionSettlement`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CommissionSettlementServiceImpl.deleteCommissionSettlement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 6. `PUT /api/admin/erp/commission-settlement/{id}/approve` — 审核通过：审核通过佣金结算

- **接口标识**：`PUT /api/admin/erp/commission-settlement/{id}/approve`（Controller：`CommissionSettlementController.approve`，`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:88`；方法头行 `90`）
- **模块/用途**：`erp`；审核通过：审核通过佣金结算
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `CommissionSettlementController.approve`（`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:90`）
  - `CommissionSettlementServiceImpl.auditSettlement`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CommissionSettlementController.approve` → `CommissionSettlementServiceImpl.auditSettlement` [金融]（CommissionSettlementController:93）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CommissionSettlementServiceImpl.auditSettlement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return commissionSettlementService.auditSettlement(id, true, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return commissionSettlementService.auditSettlement(id, true, opinion);
```

`CommissionSettlementServiceImpl.auditSettlement`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CommissionSettlementServiceImpl.auditSettlement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 7. `PUT /api/admin/erp/commission-settlement/{id}/reject` — 审核拒绝：审核驳回佣金结算

- **接口标识**：`PUT /api/admin/erp/commission-settlement/{id}/reject`（Controller：`CommissionSettlementController.reject`，`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:99`；方法头行 `101`）
- **模块/用途**：`erp`；审核拒绝：审核驳回佣金结算
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `CommissionSettlementController.reject`（`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:101`）
  - `CommissionSettlementServiceImpl.auditSettlement`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CommissionSettlementController.reject` → `CommissionSettlementServiceImpl.auditSettlement` [金融]（CommissionSettlementController:104）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CommissionSettlementServiceImpl.auditSettlement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 104 行）：`return commissionSettlementService.auditSettlement(id, false, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return commissionSettlementService.auditSettlement(id, false, reason);
```

`CommissionSettlementServiceImpl.auditSettlement`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CommissionSettlementServiceImpl.auditSettlement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 8. `PUT /api/admin/erp/commission-settlement/{id}/execute` — 执行结算：执行佣金结算打款

- **接口标识**：`PUT /api/admin/erp/commission-settlement/{id}/execute`（Controller：`CommissionSettlementController.executeSettlement`，`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:110`；方法头行 `112`）
- **模块/用途**：`erp`；执行结算：执行佣金结算打款
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `CommissionSettlementController.executeSettlement`（`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:112`）
  - `CommissionSettlementServiceImpl.executeSettlement`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CommissionSettlementController.executeSettlement` → `CommissionSettlementServiceImpl.executeSettlement` [金融]（CommissionSettlementController:115）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CommissionSettlementServiceImpl.executeSettlement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 115 行）：`return commissionSettlementService.executeSettlement(id, transferVoucher);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return commissionSettlementService.executeSettlement(id, transferVoucher);
```

`CommissionSettlementServiceImpl.executeSettlement`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:56`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CommissionSettlementServiceImpl.executeSettlement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `GET /api/admin/erp/commission-settlement/pending` — 查询待结算列表：获取所有待结算的佣金记录

- **接口标识**：`GET /api/admin/erp/commission-settlement/pending`（Controller：`CommissionSettlementController.getPendingSettlements`，`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:121`；方法头行 `123`）
- **模块/用途**：`erp`；查询待结算列表：获取所有待结算的佣金记录
- **返回类型**：`ApiResponse<List<CommissionSettlement>>`

**主要调用链**

- `CommissionSettlementController.getPendingSettlements`（`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:123`）
  - `CommissionSettlementServiceImpl.getPendingSettlements`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:61`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CommissionSettlementController.getPendingSettlements` → `CommissionSettlementServiceImpl.getPendingSettlements` [金融]（CommissionSettlementController:124）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CommissionSettlementServiceImpl.getPendingSettlements`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 124 行）：`return commissionSettlementService.getPendingSettlements();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return commissionSettlementService.getPendingSettlements();
```

`CommissionSettlementServiceImpl.getPendingSettlements`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:61`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CommissionSettlementServiceImpl.getPendingSettlements），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `GET /api/admin/erp/commission-settlement/statistics` — 统计结算数据：统计佣金结算数据

- **接口标识**：`GET /api/admin/erp/commission-settlement/statistics`（Controller：`CommissionSettlementController.getStatistics`，`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:130`；方法头行 `132`）
- **模块/用途**：`erp`；统计结算数据：统计佣金结算数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `CommissionSettlementController.getStatistics`（`src/main/java/com/petshop/controller/erp/CommissionSettlementController.java:132`）
  - `CommissionSettlementServiceImpl.getSettlementStatistics`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:76`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`CommissionSettlementController.getStatistics` → `CommissionSettlementServiceImpl.getSettlementStatistics` [金融]（CommissionSettlementController:136）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`CommissionSettlementServiceImpl.getSettlementStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 136 行）：`return commissionSettlementService.getSettlementStatistics(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return commissionSettlementService.getSettlementStatistics(merchantId, startDate, endDate);
```

`CommissionSettlementServiceImpl.getSettlementStatistics`（`src/main/java/com/petshop/service/erp/finance/impl/CommissionSettlementServiceImpl.java:76`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（CommissionSettlementServiceImpl.getSettlementStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `GET /api/admin/erp/deposit-management/list` — 分页查询保证金列表：支持按商家 ID、保证金类型、缴纳状态筛选

- **接口标识**：`GET /api/admin/erp/deposit-management/list`（Controller：`DepositManagementController.getList`，`src/main/java/com/petshop/controller/erp/DepositManagementController.java:31`；方法头行 `33`）
- **模块/用途**：`erp`；分页查询保证金列表：支持按商家 ID、保证金类型、缴纳状态筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `DepositManagementController.getList`（`src/main/java/com/petshop/controller/erp/DepositManagementController.java:33`）
  - `DepositManagementServiceImpl.getDepositManagementPage`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:66`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DepositManagementController.getList` → `DepositManagementServiceImpl.getDepositManagementPage` [金融]（DepositManagementController:39）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DepositManagementServiceImpl.getDepositManagementPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 39 行）：`return depositManagementService.getDepositManagementPage(merchantId, depositType, paymentStatus, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return depositManagementService.getDepositManagementPage(merchantId, depositType, paymentStatus, pageNum, pageSize);
```

`DepositManagementServiceImpl.getDepositManagementPage`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:66`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DepositManagementServiceImpl.getDepositManagementPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `GET /api/admin/erp/deposit-management/{id}` — 查询保证金详情：根据保证金 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/deposit-management/{id}`（Controller：`DepositManagementController.getDetail`，`src/main/java/com/petshop/controller/erp/DepositManagementController.java:45`；方法头行 `47`）
- **模块/用途**：`erp`；查询保证金详情：根据保证金 ID 查询详细信息
- **返回类型**：`ApiResponse<DepositManagement>`

**主要调用链**

- `DepositManagementController.getDetail`（`src/main/java/com/petshop/controller/erp/DepositManagementController.java:47`）
  - `DepositManagementServiceImpl.getDepositManagementDetail`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:71`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DepositManagementController.getDetail` → `DepositManagementServiceImpl.getDepositManagementDetail` [金融]（DepositManagementController:49）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DepositManagementServiceImpl.getDepositManagementDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 49 行）：`return depositManagementService.getDepositManagementDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return depositManagementService.getDepositManagementDetail(id);
```

`DepositManagementServiceImpl.getDepositManagementDetail`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:71`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DepositManagementServiceImpl.getDepositManagementDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `POST /api/admin/erp/deposit-management/create` — 创建保证金记录：新增保证金缴纳记录

- **接口标识**：`POST /api/admin/erp/deposit-management/create`（Controller：`DepositManagementController.create`，`src/main/java/com/petshop/controller/erp/DepositManagementController.java:55`；方法头行 `57`）
- **模块/用途**：`erp`；创建保证金记录：新增保证金缴纳记录
- **返回类型**：`ApiResponse<DepositManagement>`

**主要调用链**

- `DepositManagementController.create`（`src/main/java/com/petshop/controller/erp/DepositManagementController.java:57`）
  - `DepositManagementServiceImpl.createDepositManagement`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:76`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DepositManagementController.create` → `DepositManagementServiceImpl.createDepositManagement` [金融]（DepositManagementController:59）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DepositManagementServiceImpl.createDepositManagement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return depositManagementService.createDepositManagement(depositManagement);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return depositManagementService.createDepositManagement(depositManagement);
```

`DepositManagementServiceImpl.createDepositManagement`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:76`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DepositManagementServiceImpl.createDepositManagement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 14. `PUT /api/admin/erp/deposit-management/update` — 更新保证金记录：修改保证金管理信息

- **接口标识**：`PUT /api/admin/erp/deposit-management/update`（Controller：`DepositManagementController.update`，`src/main/java/com/petshop/controller/erp/DepositManagementController.java:65`；方法头行 `67`）
- **模块/用途**：`erp`；更新保证金记录：修改保证金管理信息
- **返回类型**：`ApiResponse<DepositManagement>`

**主要调用链**

- `DepositManagementController.update`（`src/main/java/com/petshop/controller/erp/DepositManagementController.java:67`）
  - `DepositManagementServiceImpl.updateDepositManagement`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:81`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DepositManagementController.update` → `DepositManagementServiceImpl.updateDepositManagement` [金融]（DepositManagementController:69）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DepositManagementServiceImpl.updateDepositManagement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 69 行）：`return depositManagementService.updateDepositManagement(depositManagement);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return depositManagementService.updateDepositManagement(depositManagement);
```

`DepositManagementServiceImpl.updateDepositManagement`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:81`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DepositManagementServiceImpl.updateDepositManagement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 15. `DELETE /api/admin/erp/deposit-management/{id}` — 删除保证金记录：删除指定的保证金记录

- **接口标识**：`DELETE /api/admin/erp/deposit-management/{id}`（Controller：`DepositManagementController.delete`，`src/main/java/com/petshop/controller/erp/DepositManagementController.java:75`；方法头行 `77`）
- **模块/用途**：`erp`；删除保证金记录：删除指定的保证金记录
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `DepositManagementController.delete`（`src/main/java/com/petshop/controller/erp/DepositManagementController.java:77`）
  - `DepositManagementServiceImpl.deleteDepositManagement`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:86`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DepositManagementController.delete` → `DepositManagementServiceImpl.deleteDepositManagement` [金融]（DepositManagementController:79）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DepositManagementServiceImpl.deleteDepositManagement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return depositManagementService.deleteDepositManagement(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return depositManagementService.deleteDepositManagement(id);
```

`DepositManagementServiceImpl.deleteDepositManagement`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:86`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DepositManagementServiceImpl.deleteDepositManagement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 16. `PUT /api/admin/erp/deposit-management/{id}/confirm-payment` — 确认缴纳：确认保证金缴纳

- **接口标识**：`PUT /api/admin/erp/deposit-management/{id}/confirm-payment`（Controller：`DepositManagementController.confirmPayment`，`src/main/java/com/petshop/controller/erp/DepositManagementController.java:85`；方法头行 `87`）
- **模块/用途**：`erp`；确认缴纳：确认保证金缴纳
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `DepositManagementController.confirmPayment`（`src/main/java/com/petshop/controller/erp/DepositManagementController.java:87`）
  - `DepositManagementServiceImpl.confirmPayment`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:91`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DepositManagementController.confirmPayment` → `DepositManagementServiceImpl.confirmPayment` [金融]（DepositManagementController:90）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DepositManagementServiceImpl.confirmPayment`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 90 行）：`return depositManagementService.confirmPayment(id, paymentVoucher);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return depositManagementService.confirmPayment(id, paymentVoucher);
```

`DepositManagementServiceImpl.confirmPayment`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:91`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DepositManagementServiceImpl.confirmPayment），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 17. `PUT /api/admin/erp/deposit-management/{id}/audit-refund` — 审核退还申请：审核保证金退还申请

- **接口标识**：`PUT /api/admin/erp/deposit-management/{id}/audit-refund`（Controller：`DepositManagementController.auditRefund`，`src/main/java/com/petshop/controller/erp/DepositManagementController.java:96`；方法头行 `98`）
- **模块/用途**：`erp`；审核退还申请：审核保证金退还申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `DepositManagementController.auditRefund`（`src/main/java/com/petshop/controller/erp/DepositManagementController.java:98`）
  - `DepositManagementServiceImpl.auditRefund`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:96`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DepositManagementController.auditRefund` → `DepositManagementServiceImpl.auditRefund` [金融]（DepositManagementController:102）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DepositManagementServiceImpl.auditRefund`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 102 行）：`return depositManagementService.auditRefund(id, approved, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return depositManagementService.auditRefund(id, approved, opinion);
```

`DepositManagementServiceImpl.auditRefund`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:96`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DepositManagementServiceImpl.auditRefund），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 18. `PUT /api/admin/erp/deposit-management/{id}/deduct` — 扣除保证金：扣除违规商家的保证金

- **接口标识**：`PUT /api/admin/erp/deposit-management/{id}/deduct`（Controller：`DepositManagementController.deductDeposit`，`src/main/java/com/petshop/controller/erp/DepositManagementController.java:108`；方法头行 `110`）
- **模块/用途**：`erp`；扣除保证金：扣除违规商家的保证金
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `DepositManagementController.deductDeposit`（`src/main/java/com/petshop/controller/erp/DepositManagementController.java:110`）
  - `DepositManagementServiceImpl.deductDeposit`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:101`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DepositManagementController.deductDeposit` → `DepositManagementServiceImpl.deductDeposit` [金融]（DepositManagementController:114）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DepositManagementServiceImpl.deductDeposit`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 114 行）：`return depositManagementService.deductDeposit(id, amount, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return depositManagementService.deductDeposit(id, amount, reason);
```

`DepositManagementServiceImpl.deductDeposit`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:101`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DepositManagementServiceImpl.deductDeposit），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 19. `GET /api/admin/erp/deposit-management/insufficient` — 查询保证金不足商家：获取保证金不足的商家列表

- **接口标识**：`GET /api/admin/erp/deposit-management/insufficient`（Controller：`DepositManagementController.getInsufficientDeposits`，`src/main/java/com/petshop/controller/erp/DepositManagementController.java:120`；方法头行 `122`）
- **模块/用途**：`erp`；查询保证金不足商家：获取保证金不足的商家列表
- **返回类型**：`ApiResponse<List<DepositManagement>>`

**主要调用链**

- `DepositManagementController.getInsufficientDeposits`（`src/main/java/com/petshop/controller/erp/DepositManagementController.java:122`）
  - `DepositManagementServiceImpl.getInsufficientDeposits`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:106`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DepositManagementController.getInsufficientDeposits` → `DepositManagementServiceImpl.getInsufficientDeposits` [金融]（DepositManagementController:123）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DepositManagementServiceImpl.getInsufficientDeposits`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 123 行）：`return depositManagementService.getInsufficientDeposits();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return depositManagementService.getInsufficientDeposits();
```

`DepositManagementServiceImpl.getInsufficientDeposits`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:106`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DepositManagementServiceImpl.getInsufficientDeposits），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 20. `GET /api/admin/erp/deposit-management/statistics` — 统计保证金数据：统计保证金缴纳、退还、扣除数据

- **接口标识**：`GET /api/admin/erp/deposit-management/statistics`（Controller：`DepositManagementController.getStatistics`，`src/main/java/com/petshop/controller/erp/DepositManagementController.java:129`；方法头行 `131`）
- **模块/用途**：`erp`；统计保证金数据：统计保证金缴纳、退还、扣除数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `DepositManagementController.getStatistics`（`src/main/java/com/petshop/controller/erp/DepositManagementController.java:131`）
  - `DepositManagementServiceImpl.getDepositStatistics`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:111`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`DepositManagementController.getStatistics` → `DepositManagementServiceImpl.getDepositStatistics` [金融]（DepositManagementController:132）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`DepositManagementServiceImpl.getDepositStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 132 行）：`return depositManagementService.getDepositStatistics();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return depositManagementService.getDepositStatistics();
```

`DepositManagementServiceImpl.getDepositStatistics`（`src/main/java/com/petshop/service/erp/finance/impl/DepositManagementServiceImpl.java:111`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（DepositManagementServiceImpl.getDepositStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 21. `POST /api/merchant/erp/finance/reconciliation/create` — 创建对账记录

- **接口标识**：`POST /api/merchant/erp/finance/reconciliation/create`（Controller：`FinanceController.createReconciliation`，`src/main/java/com/petshop/controller/erp/FinanceController.java:39`；方法头行 `40`）
- **模块/用途**：`erp`；创建对账记录
- **返回类型**：`ApiResponse<FinanceReconciliation>`

**主要调用链**

- `FinanceController.createReconciliation`（`src/main/java/com/petshop/controller/erp/FinanceController.java:40`）
  - `FinanceReconciliationServiceImpl.createReconciliation`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceReconciliationServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinanceController.createReconciliation` → `FinanceReconciliationServiceImpl.createReconciliation` [金融]（FinanceController:41）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinanceReconciliationServiceImpl.createReconciliation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 41 行）：`return financeReconciliationService.createReconciliation(reconciliation);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financeReconciliationService.createReconciliation(reconciliation);
```

`FinanceReconciliationServiceImpl.createReconciliation`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceReconciliationServiceImpl.java:20`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinanceReconciliationServiceImpl.createReconciliation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 22. `GET /api/merchant/erp/finance/reconciliation/list` — 查询对账列表

- **接口标识**：`GET /api/merchant/erp/finance/reconciliation/list`（Controller：`FinanceController.getReconciliationList`，`src/main/java/com/petshop/controller/erp/FinanceController.java:47`；方法头行 `48`）
- **模块/用途**：`erp`；查询对账列表
- **返回类型**：`ApiResponse<List<FinanceReconciliation>>`

**主要调用链**

- `FinanceController.getReconciliationList`（`src/main/java/com/petshop/controller/erp/FinanceController.java:48`）
  - `FinanceReconciliationServiceImpl.getReconciliationList`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceReconciliationServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinanceController.getReconciliationList` → `FinanceReconciliationServiceImpl.getReconciliationList` [金融]（FinanceController:52）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinanceReconciliationServiceImpl.getReconciliationList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 52 行）：`return financeReconciliationService.getReconciliationList(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financeReconciliationService.getReconciliationList(merchantId, startDate, endDate);
```

`FinanceReconciliationServiceImpl.getReconciliationList`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceReconciliationServiceImpl.java:25`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinanceReconciliationServiceImpl.getReconciliationList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 23. `POST /api/merchant/erp/finance/reconciliation/{id}/process-difference` — 处理对账差异

- **接口标识**：`POST /api/merchant/erp/finance/reconciliation/{id}/process-difference`（Controller：`FinanceController.processDifference`，`src/main/java/com/petshop/controller/erp/FinanceController.java:58`；方法头行 `59`）
- **模块/用途**：`erp`；处理对账差异
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `FinanceController.processDifference`（`src/main/java/com/petshop/controller/erp/FinanceController.java:59`）
  - `FinanceReconciliationServiceImpl.processDifference`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceReconciliationServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinanceController.processDifference` → `FinanceReconciliationServiceImpl.processDifference` [金融]（FinanceController:62）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinanceReconciliationServiceImpl.processDifference`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 62 行）：`return financeReconciliationService.processDifference(id, remark);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financeReconciliationService.processDifference(id, remark);
```

`FinanceReconciliationServiceImpl.processDifference`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceReconciliationServiceImpl.java:32`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinanceReconciliationServiceImpl.processDifference），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 24. `POST /api/merchant/erp/finance/cost/record` — 记录成本

- **接口标识**：`POST /api/merchant/erp/finance/cost/record`（Controller：`FinanceController.recordCost`，`src/main/java/com/petshop/controller/erp/FinanceController.java:70`；方法头行 `71`）
- **模块/用途**：`erp`；记录成本
- **返回类型**：`ApiResponse<FinanceCost>`

**主要调用链**

- `FinanceController.recordCost`（`src/main/java/com/petshop/controller/erp/FinanceController.java:71`）
  - `FinanceCostServiceImpl.recordCost`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceCostServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinanceController.recordCost` → `FinanceCostServiceImpl.recordCost` [金融]（FinanceController:72）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinanceCostServiceImpl.recordCost`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 72 行）：`return financeCostService.recordCost(cost);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financeCostService.recordCost(cost);
```

`FinanceCostServiceImpl.recordCost`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceCostServiceImpl.java:20`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinanceCostServiceImpl.recordCost），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 25. `GET /api/merchant/erp/finance/cost/list` — 查询成本列表

- **接口标识**：`GET /api/merchant/erp/finance/cost/list`（Controller：`FinanceController.getCostList`，`src/main/java/com/petshop/controller/erp/FinanceController.java:78`；方法头行 `79`）
- **模块/用途**：`erp`；查询成本列表
- **返回类型**：`ApiResponse<List<FinanceCost>>`

**主要调用链**

- `FinanceController.getCostList`（`src/main/java/com/petshop/controller/erp/FinanceController.java:79`）
  - `FinanceCostServiceImpl.getCostList`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceCostServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinanceController.getCostList` → `FinanceCostServiceImpl.getCostList` [金融]（FinanceController:83）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinanceCostServiceImpl.getCostList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 83 行）：`return financeCostService.getCostList(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financeCostService.getCostList(merchantId, startDate, endDate);
```

`FinanceCostServiceImpl.getCostList`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceCostServiceImpl.java:25`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinanceCostServiceImpl.getCostList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 26. `GET /api/merchant/erp/finance/cost/analyze` — 成本分析

- **接口标识**：`GET /api/merchant/erp/finance/cost/analyze`（Controller：`FinanceController.analyzeCost`，`src/main/java/com/petshop/controller/erp/FinanceController.java:89`；方法头行 `90`）
- **模块/用途**：`erp`；成本分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `FinanceController.analyzeCost`（`src/main/java/com/petshop/controller/erp/FinanceController.java:90`）
  - `FinanceCostServiceImpl.analyzeCost`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceCostServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinanceController.analyzeCost` → `FinanceCostServiceImpl.analyzeCost` [金融]（FinanceController:94）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinanceCostServiceImpl.analyzeCost`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return financeCostService.analyzeCost(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financeCostService.analyzeCost(merchantId, startDate, endDate);
```

`FinanceCostServiceImpl.analyzeCost`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceCostServiceImpl.java:32`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinanceCostServiceImpl.analyzeCost），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 27. `GET /api/merchant/erp/finance/profit/data` — 查询利润数据

- **接口标识**：`GET /api/merchant/erp/finance/profit/data`（Controller：`FinanceController.getProfitData`，`src/main/java/com/petshop/controller/erp/FinanceController.java:102`；方法头行 `103`）
- **模块/用途**：`erp`；查询利润数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `FinanceController.getProfitData`（`src/main/java/com/petshop/controller/erp/FinanceController.java:103`）
  - `FinanceProfitServiceImpl.getProfitData`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceProfitServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinanceController.getProfitData` → `FinanceProfitServiceImpl.getProfitData` [金融]（FinanceController:107）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinanceProfitServiceImpl.getProfitData`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 107 行）：`return financeProfitService.getProfitData(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financeProfitService.getProfitData(merchantId, startDate, endDate);
```

`FinanceProfitServiceImpl.getProfitData`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceProfitServiceImpl.java:20`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinanceProfitServiceImpl.getProfitData），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `GET /api/merchant/erp/finance/profit/margin` — 利润率分析

- **接口标识**：`GET /api/merchant/erp/finance/profit/margin`（Controller：`FinanceController.analyzeProfitMargin`，`src/main/java/com/petshop/controller/erp/FinanceController.java:113`；方法头行 `114`）
- **模块/用途**：`erp`；利润率分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `FinanceController.analyzeProfitMargin`（`src/main/java/com/petshop/controller/erp/FinanceController.java:114`）
  - `FinanceProfitServiceImpl.analyzeProfitMargin`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceProfitServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinanceController.analyzeProfitMargin` → `FinanceProfitServiceImpl.analyzeProfitMargin` [金融]（FinanceController:118）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinanceProfitServiceImpl.analyzeProfitMargin`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 118 行）：`return financeProfitService.analyzeProfitMargin(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financeProfitService.analyzeProfitMargin(merchantId, startDate, endDate);
```

`FinanceProfitServiceImpl.analyzeProfitMargin`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceProfitServiceImpl.java:27`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinanceProfitServiceImpl.analyzeProfitMargin），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `POST /api/merchant/erp/finance/report/generate` — 生成财务报表

- **接口标识**：`POST /api/merchant/erp/finance/report/generate`（Controller：`FinanceController.generateReport`，`src/main/java/com/petshop/controller/erp/FinanceController.java:126`；方法头行 `127`）
- **模块/用途**：`erp`；生成财务报表
- **返回类型**：`ApiResponse<FinanceReport>`

**主要调用链**

- `FinanceController.generateReport`（`src/main/java/com/petshop/controller/erp/FinanceController.java:127`）
  - `FinanceReportServiceImpl.generateReport`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceReportServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinanceController.generateReport` → `FinanceReportServiceImpl.generateReport` [金融]（FinanceController:132）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinanceReportServiceImpl.generateReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 132 行）：`return financeReportService.generateReport(merchantId, type, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financeReportService.generateReport(merchantId, type, startDate, endDate);
```

`FinanceReportServiceImpl.generateReport`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceReportServiceImpl.java:19`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinanceReportServiceImpl.generateReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `GET /api/merchant/erp/finance/report/list` — 查询财务报表列表

- **接口标识**：`GET /api/merchant/erp/finance/report/list`（Controller：`FinanceController.getReportList`，`src/main/java/com/petshop/controller/erp/FinanceController.java:138`；方法头行 `139`）
- **模块/用途**：`erp`；查询财务报表列表
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `FinanceController.getReportList`（`src/main/java/com/petshop/controller/erp/FinanceController.java:139`）
  - `FinanceReportServiceImpl.getReportList`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceReportServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinanceController.getReportList` → `FinanceReportServiceImpl.getReportList` [金融]（FinanceController:142）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinanceReportServiceImpl.getReportList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 142 行）：`return financeReportService.getReportList(merchantId, type);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financeReportService.getReportList(merchantId, type);
```

`FinanceReportServiceImpl.getReportList`（`src/main/java/com/petshop/service/erp/finance/impl/FinanceReportServiceImpl.java:25`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinanceReportServiceImpl.getReportList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `GET /api/admin/erp/financial-statement/list` — 分页查询财务报表列表：支持按报表类型、报表状态、日期范围筛选

- **接口标识**：`GET /api/admin/erp/financial-statement/list`（Controller：`FinancialStatementController.getList`，`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:32`；方法头行 `34`）
- **模块/用途**：`erp`；分页查询财务报表列表：支持按报表类型、报表状态、日期范围筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `FinancialStatementController.getList`（`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:34`）
  - `FinancialStatementServiceImpl.getFinancialStatementPage`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinancialStatementController.getList` → `FinancialStatementServiceImpl.getFinancialStatementPage` [金融]（FinancialStatementController:41）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinancialStatementServiceImpl.getFinancialStatementPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 41 行）：`return financialStatementService.getFinancialStatementPage(statementType, statementStatus, startDate, endDate, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financialStatementService.getFinancialStatementPage(statementType, statementStatus, startDate, endDate, pageNum, pageSize);
```

`FinancialStatementServiceImpl.getFinancialStatementPage`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinancialStatementServiceImpl.getFinancialStatementPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `GET /api/admin/erp/financial-statement/{id}` — 查询财务报表详情：根据报表 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/financial-statement/{id}`（Controller：`FinancialStatementController.getDetail`，`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:47`；方法头行 `49`）
- **模块/用途**：`erp`；查询财务报表详情：根据报表 ID 查询详细信息
- **返回类型**：`ApiResponse<FinancialStatement>`

**主要调用链**

- `FinancialStatementController.getDetail`（`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:49`）
  - `FinancialStatementServiceImpl.getFinancialStatementDetail`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinancialStatementController.getDetail` → `FinancialStatementServiceImpl.getFinancialStatementDetail` [金融]（FinancialStatementController:51）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinancialStatementServiceImpl.getFinancialStatementDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 51 行）：`return financialStatementService.getFinancialStatementDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financialStatementService.getFinancialStatementDetail(id);
```

`FinancialStatementServiceImpl.getFinancialStatementDetail`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinancialStatementServiceImpl.getFinancialStatementDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 33. `POST /api/admin/erp/financial-statement/create` — 创建财务报表：手动创建财务报表

- **接口标识**：`POST /api/admin/erp/financial-statement/create`（Controller：`FinancialStatementController.create`，`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:57`；方法头行 `59`）
- **模块/用途**：`erp`；创建财务报表：手动创建财务报表
- **返回类型**：`ApiResponse<FinancialStatement>`

**主要调用链**

- `FinancialStatementController.create`（`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:59`）
  - `FinancialStatementServiceImpl.createFinancialStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinancialStatementController.create` → `FinancialStatementServiceImpl.createFinancialStatement` [金融]（FinancialStatementController:61）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinancialStatementServiceImpl.createFinancialStatement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 61 行）：`return financialStatementService.createFinancialStatement(financialStatement);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financialStatementService.createFinancialStatement(financialStatement);
```

`FinancialStatementServiceImpl.createFinancialStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinancialStatementServiceImpl.createFinancialStatement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 34. `PUT /api/admin/erp/financial-statement/update` — 更新财务报表：修改财务报表信息

- **接口标识**：`PUT /api/admin/erp/financial-statement/update`（Controller：`FinancialStatementController.update`，`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:67`；方法头行 `69`）
- **模块/用途**：`erp`；更新财务报表：修改财务报表信息
- **返回类型**：`ApiResponse<FinancialStatement>`

**主要调用链**

- `FinancialStatementController.update`（`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:69`）
  - `FinancialStatementServiceImpl.updateFinancialStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinancialStatementController.update` → `FinancialStatementServiceImpl.updateFinancialStatement` [金融]（FinancialStatementController:71）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinancialStatementServiceImpl.updateFinancialStatement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 71 行）：`return financialStatementService.updateFinancialStatement(financialStatement);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financialStatementService.updateFinancialStatement(financialStatement);
```

`FinancialStatementServiceImpl.updateFinancialStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinancialStatementServiceImpl.updateFinancialStatement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 35. `DELETE /api/admin/erp/financial-statement/{id}` — 删除财务报表：删除指定的财务报表

- **接口标识**：`DELETE /api/admin/erp/financial-statement/{id}`（Controller：`FinancialStatementController.delete`，`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:77`；方法头行 `79`）
- **模块/用途**：`erp`；删除财务报表：删除指定的财务报表
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `FinancialStatementController.delete`（`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:79`）
  - `FinancialStatementServiceImpl.deleteFinancialStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinancialStatementController.delete` → `FinancialStatementServiceImpl.deleteFinancialStatement` [金融]（FinancialStatementController:81）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinancialStatementServiceImpl.deleteFinancialStatement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 81 行）：`return financialStatementService.deleteFinancialStatement(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financialStatementService.deleteFinancialStatement(id);
```

`FinancialStatementServiceImpl.deleteFinancialStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinancialStatementServiceImpl.deleteFinancialStatement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 36. `POST /api/admin/erp/financial-statement/{type}/generate` — 生成财务报表：根据报表类型自动生成财务报表

- **接口标识**：`POST /api/admin/erp/financial-statement/{type}/generate`（Controller：`FinancialStatementController.generate`，`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:87`；方法头行 `89`）
- **模块/用途**：`erp`；生成财务报表：根据报表类型自动生成财务报表
- **返回类型**：`ApiResponse<FinancialStatement>`

**主要调用链**

- `FinancialStatementController.generate`（`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:89`）
  - `FinancialStatementServiceImpl.generateFinancialStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinancialStatementController.generate` → `FinancialStatementServiceImpl.generateFinancialStatement` [金融]（FinancialStatementController:93）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinancialStatementServiceImpl.generateFinancialStatement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return financialStatementService.generateFinancialStatement(type, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financialStatementService.generateFinancialStatement(type, startDate, endDate);
```

`FinancialStatementServiceImpl.generateFinancialStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinancialStatementServiceImpl.generateFinancialStatement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 37. `PUT /api/admin/erp/financial-statement/{id}/approve` — 审核通过：审核通过财务报表

- **接口标识**：`PUT /api/admin/erp/financial-statement/{id}/approve`（Controller：`FinancialStatementController.approve`，`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:99`；方法头行 `101`）
- **模块/用途**：`erp`；审核通过：审核通过财务报表
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `FinancialStatementController.approve`（`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:101`）
  - `FinancialStatementServiceImpl.auditStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinancialStatementController.approve` → `FinancialStatementServiceImpl.auditStatement` [金融]（FinancialStatementController:104）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinancialStatementServiceImpl.auditStatement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 104 行）：`return financialStatementService.auditStatement(id, true, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financialStatementService.auditStatement(id, true, opinion);
```

`FinancialStatementServiceImpl.auditStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinancialStatementServiceImpl.auditStatement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 38. `PUT /api/admin/erp/financial-statement/{id}/reject` — 审核拒绝：审核驳回财务报表

- **接口标识**：`PUT /api/admin/erp/financial-statement/{id}/reject`（Controller：`FinancialStatementController.reject`，`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:110`；方法头行 `112`）
- **模块/用途**：`erp`；审核拒绝：审核驳回财务报表
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `FinancialStatementController.reject`（`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:112`）
  - `FinancialStatementServiceImpl.auditStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinancialStatementController.reject` → `FinancialStatementServiceImpl.auditStatement` [金融]（FinancialStatementController:115）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinancialStatementServiceImpl.auditStatement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 115 行）：`return financialStatementService.auditStatement(id, false, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financialStatementService.auditStatement(id, false, reason);
```

`FinancialStatementServiceImpl.auditStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinancialStatementServiceImpl.auditStatement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 39. `PUT /api/admin/erp/financial-statement/{id}/publish` — 发布报表：发布已审核的财务报表

- **接口标识**：`PUT /api/admin/erp/financial-statement/{id}/publish`（Controller：`FinancialStatementController.publish`，`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:121`；方法头行 `123`）
- **模块/用途**：`erp`；发布报表：发布已审核的财务报表
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `FinancialStatementController.publish`（`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:123`）
  - `FinancialStatementServiceImpl.publishStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinancialStatementController.publish` → `FinancialStatementServiceImpl.publishStatement` [金融]（FinancialStatementController:125）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinancialStatementServiceImpl.publishStatement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 125 行）：`return financialStatementService.publishStatement(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financialStatementService.publishStatement(id);
```

`FinancialStatementServiceImpl.publishStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:56`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinancialStatementServiceImpl.publishStatement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 40. `GET /api/admin/erp/financial-statement/{id}/download` — 下载报表文件：下载财务报表文件

- **接口标识**：`GET /api/admin/erp/financial-statement/{id}/download`（Controller：`FinancialStatementController.download`，`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:131`；方法头行 `133`）
- **模块/用途**：`erp`；下载报表文件：下载财务报表文件
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `FinancialStatementController.download`（`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:133`）
  - `FinancialStatementServiceImpl.downloadStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:61`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinancialStatementController.download` → `FinancialStatementServiceImpl.downloadStatement` [金融]（FinancialStatementController:135）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinancialStatementServiceImpl.downloadStatement`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 135 行）：`return financialStatementService.downloadStatement(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financialStatementService.downloadStatement(id);
```

`FinancialStatementServiceImpl.downloadStatement`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:61`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinancialStatementServiceImpl.downloadStatement），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 41. `GET /api/admin/erp/financial-statement/overview` — 统计财务数据概览：获取财务数据概览统计

- **接口标识**：`GET /api/admin/erp/financial-statement/overview`（Controller：`FinancialStatementController.getOverview`，`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:141`；方法头行 `143`）
- **模块/用途**：`erp`；统计财务数据概览：获取财务数据概览统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `FinancialStatementController.getOverview`（`src/main/java/com/petshop/controller/erp/FinancialStatementController.java:143`）
  - `FinancialStatementServiceImpl.getFinancialOverview`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:66`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`FinancialStatementController.getOverview` → `FinancialStatementServiceImpl.getFinancialOverview` [金融]（FinancialStatementController:146）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`FinancialStatementServiceImpl.getFinancialOverview`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 146 行）：`return financialStatementService.getFinancialOverview(startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return financialStatementService.getFinancialOverview(startDate, endDate);
```

`FinancialStatementServiceImpl.getFinancialOverview`（`src/main/java/com/petshop/service/erp/finance/impl/FinancialStatementServiceImpl.java:66`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（FinancialStatementServiceImpl.getFinancialOverview），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 42. `GET /api/merchant/erp/inventory/page` — 分页查询库存列表

- **接口标识**：`GET /api/merchant/erp/inventory/page`（Controller：`InventoryController.getInventoryPage`，`src/main/java/com/petshop/controller/erp/InventoryController.java:57`；方法头行 `58`）
- **模块/用途**：`erp`；分页查询库存列表
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getInventoryPage`（`src/main/java/com/petshop/controller/erp/InventoryController.java:58`）
  - `InventoryServiceImpl.getInventoryPage`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.getInventoryPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 65 行）：`return inventoryService.getInventoryPage(merchantId, inventoryType, keyword, status, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.getInventoryPage(merchantId, inventoryType, keyword, status, pageNum, pageSize);
```

`InventoryServiceImpl.getInventoryPage`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.getInventoryPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 43. `GET /api/merchant/erp/inventory/{id}` — 查询库存详情

- **接口标识**：`GET /api/merchant/erp/inventory/{id}`（Controller：`InventoryController.getInventoryDetail`，`src/main/java/com/petshop/controller/erp/InventoryController.java:71`；方法头行 `72`）
- **模块/用途**：`erp`；查询库存详情
- **返回类型**：`ApiResponse<Inventory>`

**主要调用链**

- `InventoryController.getInventoryDetail`（`src/main/java/com/petshop/controller/erp/InventoryController.java:72`）
  - `InventoryServiceImpl.getInventoryDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.getInventoryDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 73 行）：`return inventoryService.getInventoryDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.getInventoryDetail(id);
```

`InventoryServiceImpl.getInventoryDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:28`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.getInventoryDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 44. `POST /api/merchant/erp/inventory/{id}/quantity` — 更新库存数量

- **接口标识**：`POST /api/merchant/erp/inventory/{id}/quantity`（Controller：`InventoryController.updateQuantity`，`src/main/java/com/petshop/controller/erp/InventoryController.java:79`；方法头行 `80`）
- **模块/用途**：`erp`；更新库存数量
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.updateQuantity`（`src/main/java/com/petshop/controller/erp/InventoryController.java:80`）
  - `InventoryServiceImpl.updateQuantity`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.updateQuantity`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 84 行）：`return inventoryService.updateQuantity(id, quantity, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.updateQuantity(id, quantity, reason);
```

`InventoryServiceImpl.updateQuantity`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:33`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.updateQuantity），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 45. `POST /api/merchant/erp/inventory/batch-update` — 批量更新库存

- **接口标识**：`POST /api/merchant/erp/inventory/batch-update`（Controller：`InventoryController.batchUpdate`，`src/main/java/com/petshop/controller/erp/InventoryController.java:90`；方法头行 `91`）
- **模块/用途**：`erp`；批量更新库存
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.batchUpdate`（`src/main/java/com/petshop/controller/erp/InventoryController.java:91`）
  - `InventoryServiceImpl.batchUpdate`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.batchUpdate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return inventoryService.batchUpdate(merchantId, inventories);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.batchUpdate(merchantId, inventories);
```

`InventoryServiceImpl.batchUpdate`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:38`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.batchUpdate），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 46. `GET /api/merchant/erp/inventory/low-stock` — 查询低库存商品

- **接口标识**：`GET /api/merchant/erp/inventory/low-stock`（Controller：`InventoryController.getLowStockInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:102`；方法头行 `103`）
- **模块/用途**：`erp`；查询低库存商品
- **返回类型**：`ApiResponse<List<Inventory>>`

**主要调用链**

- `InventoryController.getLowStockInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:103`）
  - `InventoryServiceImpl.getLowStockInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.getLowStockInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 106 行）：`return inventoryService.getLowStockInventory(merchantId, threshold);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.getLowStockInventory(merchantId, threshold);
```

`InventoryServiceImpl.getLowStockInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:43`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.getLowStockInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 47. `GET /api/merchant/erp/inventory/near-expiry` — 查询近效期库存

- **接口标识**：`GET /api/merchant/erp/inventory/near-expiry`（Controller：`InventoryController.getNearExpiryInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:112`；方法头行 `113`）
- **模块/用途**：`erp`；查询近效期库存
- **返回类型**：`ApiResponse<List<Inventory>>`

**主要调用链**

- `InventoryController.getNearExpiryInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:113`）
  - `InventoryServiceImpl.getNearExpiryInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:48`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.getNearExpiryInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 116 行）：`return inventoryService.getNearExpiryInventory(merchantId, days);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.getNearExpiryInventory(merchantId, days);
```

`InventoryServiceImpl.getNearExpiryInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:48`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.getNearExpiryInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 48. `GET /api/merchant/erp/inventory/expired` — 查询过期库存

- **接口标识**：`GET /api/merchant/erp/inventory/expired`（Controller：`InventoryController.getExpiredInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:122`；方法头行 `123`）
- **模块/用途**：`erp`；查询过期库存
- **返回类型**：`ApiResponse<List<Inventory>>`

**主要调用链**

- `InventoryController.getExpiredInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:123`）
  - `InventoryServiceImpl.getExpiredInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:53`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.getExpiredInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 124 行）：`return inventoryService.getExpiredInventory(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.getExpiredInventory(merchantId);
```

`InventoryServiceImpl.getExpiredInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:53`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.getExpiredInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 49. `GET /api/merchant/erp/inventory/slow-moving` — 查询滞销品

- **接口标识**：`GET /api/merchant/erp/inventory/slow-moving`（Controller：`InventoryController.getSlowMovingInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:130`；方法头行 `131`）
- **模块/用途**：`erp`；查询滞销品
- **返回类型**：`ApiResponse<List<Inventory>>`

**主要调用链**

- `InventoryController.getSlowMovingInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:131`）
  - `InventoryServiceImpl.getSlowMovingInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:89`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.getSlowMovingInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 134 行）：`return inventoryService.getSlowMovingInventory(merchantId, days);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.getSlowMovingInventory(merchantId, days);
```

`InventoryServiceImpl.getSlowMovingInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:89`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.getSlowMovingInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 50. `GET /api/merchant/erp/inventory/ledger` — 查询库存台账

- **接口标识**：`GET /api/merchant/erp/inventory/ledger`（Controller：`InventoryController.getInventoryLedger`，`src/main/java/com/petshop/controller/erp/InventoryController.java:142`；方法头行 `143`）
- **模块/用途**：`erp`；查询库存台账
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getInventoryLedger`（`src/main/java/com/petshop/controller/erp/InventoryController.java:143`）
  - `InventoryServiceImpl.getInventoryLedger`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.getInventoryLedger`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 150 行）：`return inventoryService.getInventoryLedger(merchantId, startDate, endDate, type, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.getInventoryLedger(merchantId, startDate, endDate, type, pageNum, pageSize);
```

`InventoryServiceImpl.getInventoryLedger`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:58`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.getInventoryLedger），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 51. `POST /api/merchant/erp/inventory/report/generate` — 生成库存报表

- **接口标识**：`POST /api/merchant/erp/inventory/report/generate`（Controller：`InventoryController.generateInventoryReport`，`src/main/java/com/petshop/controller/erp/InventoryController.java:156`；方法头行 `157`）
- **模块/用途**：`erp`；生成库存报表
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.generateInventoryReport`（`src/main/java/com/petshop/controller/erp/InventoryController.java:157`）
  - `InventoryServiceImpl.generateInventoryReport`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:65`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.generateInventoryReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 161 行）：`return inventoryService.generateInventoryReport(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.generateInventoryReport(merchantId, startDate, endDate);
```

`InventoryServiceImpl.generateInventoryReport`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:65`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.generateInventoryReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 52. `GET /api/merchant/erp/inventory/report/turnover-rate` — 查询库存周转率

- **接口标识**：`GET /api/merchant/erp/inventory/report/turnover-rate`（Controller：`InventoryController.getInventoryTurnoverRate`，`src/main/java/com/petshop/controller/erp/InventoryController.java:167`；方法头行 `168`）
- **模块/用途**：`erp`；查询库存周转率
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getInventoryTurnoverRate`（`src/main/java/com/petshop/controller/erp/InventoryController.java:168`）
  - `InventoryServiceImpl.getInventoryTurnoverRate`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:72`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.getInventoryTurnoverRate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 172 行）：`return inventoryService.getInventoryTurnoverRate(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.getInventoryTurnoverRate(merchantId, startDate, endDate);
```

`InventoryServiceImpl.getInventoryTurnoverRate`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:72`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.getInventoryTurnoverRate），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 53. `GET /api/merchant/erp/inventory/report/structure-analysis` — 查询库存结构分析

- **接口标识**：`GET /api/merchant/erp/inventory/report/structure-analysis`（Controller：`InventoryController.getInventoryStructureAnalysis`，`src/main/java/com/petshop/controller/erp/InventoryController.java:178`；方法头行 `179`）
- **模块/用途**：`erp`；查询库存结构分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getInventoryStructureAnalysis`（`src/main/java/com/petshop/controller/erp/InventoryController.java:179`）
  - `InventoryServiceImpl.getInventoryStructureAnalysis`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:79`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.getInventoryStructureAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 180 行）：`return inventoryService.getInventoryStructureAnalysis(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.getInventoryStructureAnalysis(merchantId);
```

`InventoryServiceImpl.getInventoryStructureAnalysis`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:79`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.getInventoryStructureAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 54. `GET /api/merchant/erp/inventory/report/age-analysis` — 查询库龄分析

- **接口标识**：`GET /api/merchant/erp/inventory/report/age-analysis`（Controller：`InventoryController.getInventoryAgeAnalysis`，`src/main/java/com/petshop/controller/erp/InventoryController.java:186`；方法头行 `187`）
- **模块/用途**：`erp`；查询库龄分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getInventoryAgeAnalysis`（`src/main/java/com/petshop/controller/erp/InventoryController.java:187`）
  - `InventoryServiceImpl.getInventoryAgeAnalysis`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:84`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.getInventoryAgeAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 188 行）：`return inventoryService.getInventoryAgeAnalysis(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.getInventoryAgeAnalysis(merchantId);
```

`InventoryServiceImpl.getInventoryAgeAnalysis`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:84`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.getInventoryAgeAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 55. `POST /api/merchant/erp/inventory/export` — 导出库存数据

- **接口标识**：`POST /api/merchant/erp/inventory/export`（Controller：`InventoryController.exportInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:194`；方法头行 `195`）
- **模块/用途**：`erp`；导出库存数据
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.exportInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:195`）
  - `InventoryServiceImpl.exportInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:94`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryServiceImpl.exportInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 198 行）：`return inventoryService.exportInventory(merchantId, inventoryType);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryService.exportInventory(merchantId, inventoryType);
```

`InventoryServiceImpl.exportInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryServiceImpl.java:94`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryServiceImpl.exportInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 56. `GET /api/merchant/erp/inventory/product/list` — 查询商品库存列表

- **接口标识**：`GET /api/merchant/erp/inventory/product/list`（Controller：`InventoryController.getProductInventoryList`，`src/main/java/com/petshop/controller/erp/InventoryController.java:206`；方法头行 `207`）
- **模块/用途**：`erp`；查询商品库存列表
- **返回类型**：`ApiResponse<List<InventoryProduct>>`

**主要调用链**

- `InventoryController.getProductInventoryList`（`src/main/java/com/petshop/controller/erp/InventoryController.java:207`）
  - `InventoryProductServiceImpl.getProductInventoryList`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryProductServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryProductServiceImpl.getProductInventoryList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 210 行）：`return inventoryProductService.getProductInventoryList(merchantId, keyword);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryProductService.getProductInventoryList(merchantId, keyword);
```

`InventoryProductServiceImpl.getProductInventoryList`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryProductServiceImpl.java:18`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryProductServiceImpl.getProductInventoryList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 57. `GET /api/merchant/erp/inventory/product/{id}` — 查询商品库存详情

- **接口标识**：`GET /api/merchant/erp/inventory/product/{id}`（Controller：`InventoryController.getProductInventoryDetail`，`src/main/java/com/petshop/controller/erp/InventoryController.java:216`；方法头行 `217`）
- **模块/用途**：`erp`；查询商品库存详情
- **返回类型**：`ApiResponse<InventoryProduct>`

**主要调用链**

- `InventoryController.getProductInventoryDetail`（`src/main/java/com/petshop/controller/erp/InventoryController.java:217`）
  - `InventoryProductServiceImpl.getProductInventoryDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryProductServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryProductServiceImpl.getProductInventoryDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 218 行）：`return inventoryProductService.getProductInventoryDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryProductService.getProductInventoryDetail(id);
```

`InventoryProductServiceImpl.getProductInventoryDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryProductServiceImpl.java:23`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryProductServiceImpl.getProductInventoryDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 58. `POST /api/merchant/erp/inventory/product/create` — 创建商品库存

- **接口标识**：`POST /api/merchant/erp/inventory/product/create`（Controller：`InventoryController.createProductInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:224`；方法头行 `225`）
- **模块/用途**：`erp`；创建商品库存
- **返回类型**：`ApiResponse<InventoryProduct>`

**主要调用链**

- `InventoryController.createProductInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:225`）
  - `InventoryProductServiceImpl.createProductInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryProductServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryProductServiceImpl.createProductInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 226 行）：`return inventoryProductService.createProductInventory(inventoryProduct);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryProductService.createProductInventory(inventoryProduct);
```

`InventoryProductServiceImpl.createProductInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryProductServiceImpl.java:28`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryProductServiceImpl.createProductInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 59. `PUT /api/merchant/erp/inventory/product/update` — 更新商品库存

- **接口标识**：`PUT /api/merchant/erp/inventory/product/update`（Controller：`InventoryController.updateProductInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:232`；方法头行 `233`）
- **模块/用途**：`erp`；更新商品库存
- **返回类型**：`ApiResponse<InventoryProduct>`

**主要调用链**

- `InventoryController.updateProductInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:233`）
  - `InventoryProductServiceImpl.updateProductInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryProductServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryProductServiceImpl.updateProductInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 234 行）：`return inventoryProductService.updateProductInventory(inventoryProduct);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryProductService.updateProductInventory(inventoryProduct);
```

`InventoryProductServiceImpl.updateProductInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryProductServiceImpl.java:33`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryProductServiceImpl.updateProductInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 60. `POST /api/merchant/erp/inventory/product/batch-create` — 批量创建商品库存

- **接口标识**：`POST /api/merchant/erp/inventory/product/batch-create`（Controller：`InventoryController.batchCreateProductInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:240`；方法头行 `241`）
- **模块/用途**：`erp`；批量创建商品库存
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.batchCreateProductInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:241`）
  - `InventoryProductServiceImpl.batchCreateProductInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryProductServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryProductServiceImpl.batchCreateProductInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 244 行）：`return inventoryProductService.batchCreateProductInventory(merchantId, products);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryProductService.batchCreateProductInventory(merchantId, products);
```

`InventoryProductServiceImpl.batchCreateProductInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryProductServiceImpl.java:38`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryProductServiceImpl.batchCreateProductInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 61. `GET /api/merchant/erp/inventory/medicine/list` — 查询药品库存列表

- **接口标识**：`GET /api/merchant/erp/inventory/medicine/list`（Controller：`InventoryController.getMedicineInventoryList`，`src/main/java/com/petshop/controller/erp/InventoryController.java:252`；方法头行 `253`）
- **模块/用途**：`erp`；查询药品库存列表
- **返回类型**：`ApiResponse<List<InventoryMedicine>>`

**主要调用链**

- `InventoryController.getMedicineInventoryList`（`src/main/java/com/petshop/controller/erp/InventoryController.java:253`）
  - `InventoryMedicineServiceImpl.getMedicineInventoryList`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryMedicineServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryMedicineServiceImpl.getMedicineInventoryList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 256 行）：`return inventoryMedicineService.getMedicineInventoryList(merchantId, keyword);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryMedicineService.getMedicineInventoryList(merchantId, keyword);
```

`InventoryMedicineServiceImpl.getMedicineInventoryList`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryMedicineServiceImpl.java:18`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryMedicineServiceImpl.getMedicineInventoryList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 62. `GET /api/merchant/erp/inventory/medicine/{id}` — 查询药品库存详情

- **接口标识**：`GET /api/merchant/erp/inventory/medicine/{id}`（Controller：`InventoryController.getMedicineInventoryDetail`，`src/main/java/com/petshop/controller/erp/InventoryController.java:262`；方法头行 `263`）
- **模块/用途**：`erp`；查询药品库存详情
- **返回类型**：`ApiResponse<InventoryMedicine>`

**主要调用链**

- `InventoryController.getMedicineInventoryDetail`（`src/main/java/com/petshop/controller/erp/InventoryController.java:263`）
  - `InventoryMedicineServiceImpl.getMedicineInventoryDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryMedicineServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryMedicineServiceImpl.getMedicineInventoryDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 264 行）：`return inventoryMedicineService.getMedicineInventoryDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryMedicineService.getMedicineInventoryDetail(id);
```

`InventoryMedicineServiceImpl.getMedicineInventoryDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryMedicineServiceImpl.java:23`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryMedicineServiceImpl.getMedicineInventoryDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 63. `POST /api/merchant/erp/inventory/medicine/create` — 创建药品库存

- **接口标识**：`POST /api/merchant/erp/inventory/medicine/create`（Controller：`InventoryController.createMedicineInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:270`；方法头行 `271`）
- **模块/用途**：`erp`；创建药品库存
- **返回类型**：`ApiResponse<InventoryMedicine>`

**主要调用链**

- `InventoryController.createMedicineInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:271`）
  - `InventoryMedicineServiceImpl.createMedicineInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryMedicineServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryMedicineServiceImpl.createMedicineInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 272 行）：`return inventoryMedicineService.createMedicineInventory(inventoryMedicine);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryMedicineService.createMedicineInventory(inventoryMedicine);
```

`InventoryMedicineServiceImpl.createMedicineInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryMedicineServiceImpl.java:28`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryMedicineServiceImpl.createMedicineInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 64. `PUT /api/merchant/erp/inventory/medicine/update` — 更新药品库存

- **接口标识**：`PUT /api/merchant/erp/inventory/medicine/update`（Controller：`InventoryController.updateMedicineInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:278`；方法头行 `279`）
- **模块/用途**：`erp`；更新药品库存
- **返回类型**：`ApiResponse<InventoryMedicine>`

**主要调用链**

- `InventoryController.updateMedicineInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:279`）
  - `InventoryMedicineServiceImpl.updateMedicineInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryMedicineServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryMedicineServiceImpl.updateMedicineInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 280 行）：`return inventoryMedicineService.updateMedicineInventory(inventoryMedicine);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryMedicineService.updateMedicineInventory(inventoryMedicine);
```

`InventoryMedicineServiceImpl.updateMedicineInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryMedicineServiceImpl.java:33`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryMedicineServiceImpl.updateMedicineInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 65. `POST /api/merchant/erp/inventory/medicine/batch-create` — 批量创建药品库存

- **接口标识**：`POST /api/merchant/erp/inventory/medicine/batch-create`（Controller：`InventoryController.batchCreateMedicineInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:286`；方法头行 `287`）
- **模块/用途**：`erp`；批量创建药品库存
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.batchCreateMedicineInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:287`）
  - `InventoryMedicineServiceImpl.batchCreateMedicineInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryMedicineServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryMedicineServiceImpl.batchCreateMedicineInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 290 行）：`return inventoryMedicineService.batchCreateMedicineInventory(merchantId, medicines);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryMedicineService.batchCreateMedicineInventory(merchantId, medicines);
```

`InventoryMedicineServiceImpl.batchCreateMedicineInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryMedicineServiceImpl.java:38`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryMedicineServiceImpl.batchCreateMedicineInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 66. `GET /api/merchant/erp/inventory/consumable/list` — 查询耗材库存列表

- **接口标识**：`GET /api/merchant/erp/inventory/consumable/list`（Controller：`InventoryController.getConsumableInventoryList`，`src/main/java/com/petshop/controller/erp/InventoryController.java:298`；方法头行 `299`）
- **模块/用途**：`erp`；查询耗材库存列表
- **返回类型**：`ApiResponse<List<InventoryConsumable>>`

**主要调用链**

- `InventoryController.getConsumableInventoryList`（`src/main/java/com/petshop/controller/erp/InventoryController.java:299`）
  - `InventoryConsumableServiceImpl.getConsumableInventoryList`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryConsumableServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryConsumableServiceImpl.getConsumableInventoryList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 302 行）：`return inventoryConsumableService.getConsumableInventoryList(merchantId, keyword);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryConsumableService.getConsumableInventoryList(merchantId, keyword);
```

`InventoryConsumableServiceImpl.getConsumableInventoryList`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryConsumableServiceImpl.java:18`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryConsumableServiceImpl.getConsumableInventoryList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 67. `GET /api/merchant/erp/inventory/consumable/{id}` — 查询耗材库存详情

- **接口标识**：`GET /api/merchant/erp/inventory/consumable/{id}`（Controller：`InventoryController.getConsumableInventoryDetail`，`src/main/java/com/petshop/controller/erp/InventoryController.java:308`；方法头行 `309`）
- **模块/用途**：`erp`；查询耗材库存详情
- **返回类型**：`ApiResponse<InventoryConsumable>`

**主要调用链**

- `InventoryController.getConsumableInventoryDetail`（`src/main/java/com/petshop/controller/erp/InventoryController.java:309`）
  - `InventoryConsumableServiceImpl.getConsumableInventoryDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryConsumableServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryConsumableServiceImpl.getConsumableInventoryDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 310 行）：`return inventoryConsumableService.getConsumableInventoryDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryConsumableService.getConsumableInventoryDetail(id);
```

`InventoryConsumableServiceImpl.getConsumableInventoryDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryConsumableServiceImpl.java:23`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryConsumableServiceImpl.getConsumableInventoryDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 68. `POST /api/merchant/erp/inventory/consumable/create` — 创建耗材库存

- **接口标识**：`POST /api/merchant/erp/inventory/consumable/create`（Controller：`InventoryController.createConsumableInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:316`；方法头行 `317`）
- **模块/用途**：`erp`；创建耗材库存
- **返回类型**：`ApiResponse<InventoryConsumable>`

**主要调用链**

- `InventoryController.createConsumableInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:317`）
  - `InventoryConsumableServiceImpl.createConsumableInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryConsumableServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryConsumableServiceImpl.createConsumableInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 318 行）：`return inventoryConsumableService.createConsumableInventory(inventoryConsumable);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryConsumableService.createConsumableInventory(inventoryConsumable);
```

`InventoryConsumableServiceImpl.createConsumableInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryConsumableServiceImpl.java:28`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryConsumableServiceImpl.createConsumableInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 69. `PUT /api/merchant/erp/inventory/consumable/update` — 更新耗材库存

- **接口标识**：`PUT /api/merchant/erp/inventory/consumable/update`（Controller：`InventoryController.updateConsumableInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:324`；方法头行 `325`）
- **模块/用途**：`erp`；更新耗材库存
- **返回类型**：`ApiResponse<InventoryConsumable>`

**主要调用链**

- `InventoryController.updateConsumableInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:325`）
  - `InventoryConsumableServiceImpl.updateConsumableInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryConsumableServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryConsumableServiceImpl.updateConsumableInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 326 行）：`return inventoryConsumableService.updateConsumableInventory(inventoryConsumable);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryConsumableService.updateConsumableInventory(inventoryConsumable);
```

`InventoryConsumableServiceImpl.updateConsumableInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryConsumableServiceImpl.java:33`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryConsumableServiceImpl.updateConsumableInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 70. `POST /api/merchant/erp/inventory/consumable/batch-create` — 批量创建耗材库存

- **接口标识**：`POST /api/merchant/erp/inventory/consumable/batch-create`（Controller：`InventoryController.batchCreateConsumableInventory`，`src/main/java/com/petshop/controller/erp/InventoryController.java:332`；方法头行 `333`）
- **模块/用途**：`erp`；批量创建耗材库存
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.batchCreateConsumableInventory`（`src/main/java/com/petshop/controller/erp/InventoryController.java:333`）
  - `InventoryConsumableServiceImpl.batchCreateConsumableInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryConsumableServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryConsumableServiceImpl.batchCreateConsumableInventory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 336 行）：`return inventoryConsumableService.batchCreateConsumableInventory(merchantId, consumables);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryConsumableService.batchCreateConsumableInventory(merchantId, consumables);
```

`InventoryConsumableServiceImpl.batchCreateConsumableInventory`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryConsumableServiceImpl.java:38`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryConsumableServiceImpl.batchCreateConsumableInventory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 71. `POST /api/merchant/erp/inventory/check/create` — 创建盘点任务

- **接口标识**：`POST /api/merchant/erp/inventory/check/create`（Controller：`InventoryController.createCheckTask`，`src/main/java/com/petshop/controller/erp/InventoryController.java:344`；方法头行 `345`）
- **模块/用途**：`erp`；创建盘点任务
- **返回类型**：`ApiResponse<Integer>`

**主要调用链**

- `InventoryController.createCheckTask`（`src/main/java/com/petshop/controller/erp/InventoryController.java:345`）
  - `InventoryCheckServiceImpl.createCheckTask`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryCheckServiceImpl.createCheckTask`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 350 行）：`return inventoryCheckService.createCheckTask(merchantId, checkType, scope, remark);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryCheckService.createCheckTask(merchantId, checkType, scope, remark);
```

`InventoryCheckServiceImpl.createCheckTask`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryCheckServiceImpl.createCheckTask），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 72. `POST /api/merchant/erp/inventory/check/{id}/execute` — 执行盘点

- **接口标识**：`POST /api/merchant/erp/inventory/check/{id}/execute`（Controller：`InventoryController.executeCheck`，`src/main/java/com/petshop/controller/erp/InventoryController.java:356`；方法头行 `357`）
- **模块/用途**：`erp`；执行盘点
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.executeCheck`（`src/main/java/com/petshop/controller/erp/InventoryController.java:357`）
  - `InventoryCheckServiceImpl.executeCheck`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryCheckServiceImpl.executeCheck`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 361 行）：`return inventoryCheckService.executeCheck(id, actualCount, remark);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryCheckService.executeCheck(id, actualCount, remark);
```

`InventoryCheckServiceImpl.executeCheck`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:27`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryCheckServiceImpl.executeCheck），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 73. `POST /api/merchant/erp/inventory/check/{id}/complete` — 完成盘点

- **接口标识**：`POST /api/merchant/erp/inventory/check/{id}/complete`（Controller：`InventoryController.completeCheck`，`src/main/java/com/petshop/controller/erp/InventoryController.java:367`；方法头行 `368`）
- **模块/用途**：`erp`；完成盘点
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.completeCheck`（`src/main/java/com/petshop/controller/erp/InventoryController.java:368`）
  - `InventoryCheckServiceImpl.completeCheck`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryCheckServiceImpl.completeCheck`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 369 行）：`return inventoryCheckService.completeCheck(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryCheckService.completeCheck(id);
```

`InventoryCheckServiceImpl.completeCheck`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:32`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryCheckServiceImpl.completeCheck），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 74. `POST /api/merchant/erp/inventory/check/{id}/cancel` — 取消盘点

- **接口标识**：`POST /api/merchant/erp/inventory/check/{id}/cancel`（Controller：`InventoryController.cancelCheck`，`src/main/java/com/petshop/controller/erp/InventoryController.java:375`；方法头行 `376`）
- **模块/用途**：`erp`；取消盘点
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.cancelCheck`（`src/main/java/com/petshop/controller/erp/InventoryController.java:376`）
  - `InventoryCheckServiceImpl.cancelCheck`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryCheckServiceImpl.cancelCheck`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 379 行）：`return inventoryCheckService.cancelCheck(id, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryCheckService.cancelCheck(id, reason);
```

`InventoryCheckServiceImpl.cancelCheck`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:37`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryCheckServiceImpl.cancelCheck），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 75. `GET /api/merchant/erp/inventory/check/page` — 查询盘点列表

- **接口标识**：`GET /api/merchant/erp/inventory/check/page`（Controller：`InventoryController.getCheckPage`，`src/main/java/com/petshop/controller/erp/InventoryController.java:385`；方法头行 `386`）
- **模块/用途**：`erp`；查询盘点列表
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getCheckPage`（`src/main/java/com/petshop/controller/erp/InventoryController.java:386`）
  - `InventoryCheckServiceImpl.getCheckPage`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryCheckServiceImpl.getCheckPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 393 行）：`return inventoryCheckService.getCheckPage(merchantId, status, startDate, endDate, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryCheckService.getCheckPage(merchantId, status, startDate, endDate, pageNum, pageSize);
```

`InventoryCheckServiceImpl.getCheckPage`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:42`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryCheckServiceImpl.getCheckPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 76. `GET /api/merchant/erp/inventory/check/{id}` — 查询盘点详情

- **接口标识**：`GET /api/merchant/erp/inventory/check/{id}`（Controller：`InventoryController.getCheckDetail`，`src/main/java/com/petshop/controller/erp/InventoryController.java:399`；方法头行 `400`）
- **模块/用途**：`erp`；查询盘点详情
- **返回类型**：`ApiResponse<InventoryCheck>`

**主要调用链**

- `InventoryController.getCheckDetail`（`src/main/java/com/petshop/controller/erp/InventoryController.java:400`）
  - `InventoryCheckServiceImpl.getCheckDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryCheckServiceImpl.getCheckDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 401 行）：`return inventoryCheckService.getCheckDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryCheckService.getCheckDetail(id);
```

`InventoryCheckServiceImpl.getCheckDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:49`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryCheckServiceImpl.getCheckDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 77. `POST /api/merchant/erp/inventory/check/{id}/process-difference` — 处理盘盈盘亏

- **接口标识**：`POST /api/merchant/erp/inventory/check/{id}/process-difference`（Controller：`InventoryController.processInventoryDifference`，`src/main/java/com/petshop/controller/erp/InventoryController.java:407`；方法头行 `408`）
- **模块/用途**：`erp`；处理盘盈盘亏
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.processInventoryDifference`（`src/main/java/com/petshop/controller/erp/InventoryController.java:408`）
  - `InventoryCheckServiceImpl.processInventoryDifference`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryCheckServiceImpl.processInventoryDifference`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 409 行）：`return inventoryCheckService.processInventoryDifference(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryCheckService.processInventoryDifference(id);
```

`InventoryCheckServiceImpl.processInventoryDifference`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryCheckServiceImpl.java:54`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryCheckServiceImpl.processInventoryDifference），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 78. `GET /api/merchant/erp/inventory/warning/list` — 查询预警列表

- **接口标识**：`GET /api/merchant/erp/inventory/warning/list`（Controller：`InventoryController.getWarningList`，`src/main/java/com/petshop/controller/erp/InventoryController.java:417`；方法头行 `418`）
- **模块/用途**：`erp`；查询预警列表
- **返回类型**：`ApiResponse<List<InventoryWarning>>`

**主要调用链**

- `InventoryController.getWarningList`（`src/main/java/com/petshop/controller/erp/InventoryController.java:418`）
  - `InventoryWarningServiceImpl.getWarningList`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryWarningServiceImpl.getWarningList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 422 行）：`return inventoryWarningService.getWarningList(merchantId, type, status);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryWarningService.getWarningList(merchantId, type, status);
```

`InventoryWarningServiceImpl.getWarningList`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningServiceImpl.java:19`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryWarningServiceImpl.getWarningList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 79. `GET /api/merchant/erp/inventory/warning/{id}` — 查询预警详情

- **接口标识**：`GET /api/merchant/erp/inventory/warning/{id}`（Controller：`InventoryController.getWarningDetail`，`src/main/java/com/petshop/controller/erp/InventoryController.java:428`；方法头行 `429`）
- **模块/用途**：`erp`；查询预警详情
- **返回类型**：`ApiResponse<InventoryWarning>`

**主要调用链**

- `InventoryController.getWarningDetail`（`src/main/java/com/petshop/controller/erp/InventoryController.java:429`）
  - `InventoryWarningServiceImpl.getWarningDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryWarningServiceImpl.getWarningDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 430 行）：`return inventoryWarningService.getWarningDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryWarningService.getWarningDetail(id);
```

`InventoryWarningServiceImpl.getWarningDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningServiceImpl.java:24`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryWarningServiceImpl.getWarningDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 80. `POST /api/merchant/erp/inventory/warning/{id}/process` — 处理预警

- **接口标识**：`POST /api/merchant/erp/inventory/warning/{id}/process`（Controller：`InventoryController.processWarning`，`src/main/java/com/petshop/controller/erp/InventoryController.java:436`；方法头行 `437`）
- **模块/用途**：`erp`；处理预警
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.processWarning`（`src/main/java/com/petshop/controller/erp/InventoryController.java:437`）
  - `InventoryWarningServiceImpl.processWarning`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryWarningServiceImpl.processWarning`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 441 行）：`return inventoryWarningService.processWarning(id, status, remark);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryWarningService.processWarning(id, status, remark);
```

`InventoryWarningServiceImpl.processWarning`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningServiceImpl.java:29`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryWarningServiceImpl.processWarning），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 81. `POST /api/merchant/erp/inventory/warning/batch-process` — 批量处理预警

- **接口标识**：`POST /api/merchant/erp/inventory/warning/batch-process`（Controller：`InventoryController.batchProcessWarning`，`src/main/java/com/petshop/controller/erp/InventoryController.java:447`；方法头行 `448`）
- **模块/用途**：`erp`；批量处理预警
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.batchProcessWarning`（`src/main/java/com/petshop/controller/erp/InventoryController.java:448`）
  - `InventoryWarningServiceImpl.batchProcessWarning`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryWarningServiceImpl.batchProcessWarning`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 451 行）：`return inventoryWarningService.batchProcessWarning(ids, status);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryWarningService.batchProcessWarning(ids, status);
```

`InventoryWarningServiceImpl.batchProcessWarning`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningServiceImpl.java:34`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryWarningServiceImpl.batchProcessWarning），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 82. `POST /api/merchant/erp/inventory/warning/set-threshold` — 设置预警阈值

- **接口标识**：`POST /api/merchant/erp/inventory/warning/set-threshold`（Controller：`InventoryController.setWarningThreshold`，`src/main/java/com/petshop/controller/erp/InventoryController.java:457`；方法头行 `458`）
- **模块/用途**：`erp`；设置预警阈值
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.setWarningThreshold`（`src/main/java/com/petshop/controller/erp/InventoryController.java:458`）
  - `InventoryWarningServiceImpl.setWarningThreshold`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryWarningServiceImpl.setWarningThreshold`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 463 行）：`return inventoryWarningService.setWarningThreshold(merchantId, itemId, minStock, maxStock);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryWarningService.setWarningThreshold(merchantId, itemId, minStock, maxStock);
```

`InventoryWarningServiceImpl.setWarningThreshold`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningServiceImpl.java:39`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryWarningServiceImpl.setWarningThreshold），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 83. `GET /api/merchant/erp/inventory/warning/statistics` — 查询预警统计

- **接口标识**：`GET /api/merchant/erp/inventory/warning/statistics`（Controller：`InventoryController.getWarningStatistics`，`src/main/java/com/petshop/controller/erp/InventoryController.java:469`；方法头行 `470`）
- **模块/用途**：`erp`；查询预警统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getWarningStatistics`（`src/main/java/com/petshop/controller/erp/InventoryController.java:470`）
  - `InventoryWarningServiceImpl.getWarningStatistics`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryWarningServiceImpl.getWarningStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 471 行）：`return inventoryWarningService.getWarningStatistics(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryWarningService.getWarningStatistics(merchantId);
```

`InventoryWarningServiceImpl.getWarningStatistics`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningServiceImpl.java:45`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryWarningServiceImpl.getWarningStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 84. `POST /api/merchant/erp/inventory/transfer/create` — 创建调拨申请

- **接口标识**：`POST /api/merchant/erp/inventory/transfer/create`（Controller：`InventoryController.createTransfer`，`src/main/java/com/petshop/controller/erp/InventoryController.java:479`；方法头行 `480`）
- **模块/用途**：`erp`；创建调拨申请
- **返回类型**：`ApiResponse<Integer>`

**主要调用链**

- `InventoryController.createTransfer`（`src/main/java/com/petshop/controller/erp/InventoryController.java:480`）
  - `InventoryTransferServiceImpl.createTransfer`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryTransferServiceImpl.createTransfer`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 481 行）：`return inventoryTransferService.createTransfer(transfer);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryTransferService.createTransfer(transfer);
```

`InventoryTransferServiceImpl.createTransfer`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:22`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryTransferServiceImpl.createTransfer），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 85. `POST /api/merchant/erp/inventory/transfer/{id}/approve` — 审批调拨申请

- **接口标识**：`POST /api/merchant/erp/inventory/transfer/{id}/approve`（Controller：`InventoryController.approveTransfer`，`src/main/java/com/petshop/controller/erp/InventoryController.java:487`；方法头行 `488`）
- **模块/用途**：`erp`；审批调拨申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.approveTransfer`（`src/main/java/com/petshop/controller/erp/InventoryController.java:488`）
  - `InventoryTransferServiceImpl.approveTransfer`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryTransferServiceImpl.approveTransfer`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 492 行）：`return inventoryTransferService.approveTransfer(id, approved, remark);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryTransferService.approveTransfer(id, approved, remark);
```

`InventoryTransferServiceImpl.approveTransfer`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:27`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryTransferServiceImpl.approveTransfer），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 86. `POST /api/merchant/erp/inventory/transfer/{id}/execute` — 执行调拨

- **接口标识**：`POST /api/merchant/erp/inventory/transfer/{id}/execute`（Controller：`InventoryController.executeTransfer`，`src/main/java/com/petshop/controller/erp/InventoryController.java:498`；方法头行 `499`）
- **模块/用途**：`erp`；执行调拨
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.executeTransfer`（`src/main/java/com/petshop/controller/erp/InventoryController.java:499`）
  - `InventoryTransferServiceImpl.executeTransfer`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryTransferServiceImpl.executeTransfer`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 500 行）：`return inventoryTransferService.executeTransfer(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryTransferService.executeTransfer(id);
```

`InventoryTransferServiceImpl.executeTransfer`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:32`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryTransferServiceImpl.executeTransfer），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 87. `POST /api/merchant/erp/inventory/transfer/{id}/cancel` — 取消调拨

- **接口标识**：`POST /api/merchant/erp/inventory/transfer/{id}/cancel`（Controller：`InventoryController.cancelTransfer`，`src/main/java/com/petshop/controller/erp/InventoryController.java:506`；方法头行 `507`）
- **模块/用途**：`erp`；取消调拨
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.cancelTransfer`（`src/main/java/com/petshop/controller/erp/InventoryController.java:507`）
  - `InventoryTransferServiceImpl.cancelTransfer`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryTransferServiceImpl.cancelTransfer`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 510 行）：`return inventoryTransferService.cancelTransfer(id, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryTransferService.cancelTransfer(id, reason);
```

`InventoryTransferServiceImpl.cancelTransfer`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:37`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryTransferServiceImpl.cancelTransfer），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 88. `GET /api/merchant/erp/inventory/transfer/page` — 查询调拨列表

- **接口标识**：`GET /api/merchant/erp/inventory/transfer/page`（Controller：`InventoryController.getTransferPage`，`src/main/java/com/petshop/controller/erp/InventoryController.java:516`；方法头行 `517`）
- **模块/用途**：`erp`；查询调拨列表
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getTransferPage`（`src/main/java/com/petshop/controller/erp/InventoryController.java:517`）
  - `InventoryTransferServiceImpl.getTransferPage`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryTransferServiceImpl.getTransferPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 524 行）：`return inventoryTransferService.getTransferPage(merchantId, status, startDate, endDate, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryTransferService.getTransferPage(merchantId, status, startDate, endDate, pageNum, pageSize);
```

`InventoryTransferServiceImpl.getTransferPage`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:42`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryTransferServiceImpl.getTransferPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 89. `GET /api/merchant/erp/inventory/transfer/{id}` — 查询调拨详情

- **接口标识**：`GET /api/merchant/erp/inventory/transfer/{id}`（Controller：`InventoryController.getTransferDetail`，`src/main/java/com/petshop/controller/erp/InventoryController.java:530`；方法头行 `531`）
- **模块/用途**：`erp`；查询调拨详情
- **返回类型**：`ApiResponse<InventoryTransfer>`

**主要调用链**

- `InventoryController.getTransferDetail`（`src/main/java/com/petshop/controller/erp/InventoryController.java:531`）
  - `InventoryTransferServiceImpl.getTransferDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryTransferServiceImpl.getTransferDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 532 行）：`return inventoryTransferService.getTransferDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryTransferService.getTransferDetail(id);
```

`InventoryTransferServiceImpl.getTransferDetail`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:49`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryTransferServiceImpl.getTransferDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 90. `GET /api/merchant/erp/inventory/transfer/records` — 查询调拨记录

- **接口标识**：`GET /api/merchant/erp/inventory/transfer/records`（Controller：`InventoryController.getTransferRecords`，`src/main/java/com/petshop/controller/erp/InventoryController.java:538`；方法头行 `539`）
- **模块/用途**：`erp`；查询调拨记录
- **返回类型**：`ApiResponse<List<InventoryTransfer>>`

**主要调用链**

- `InventoryController.getTransferRecords`（`src/main/java/com/petshop/controller/erp/InventoryController.java:539`）
  - `InventoryTransferServiceImpl.getTransferRecords`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryTransferServiceImpl.getTransferRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 540 行）：`return inventoryTransferService.getTransferRecords(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryTransferService.getTransferRecords(merchantId);
```

`InventoryTransferServiceImpl.getTransferRecords`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryTransferServiceImpl.java:54`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryTransferServiceImpl.getTransferRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 91. `POST /api/merchant/erp/inventory/lock/stock` — 锁定库存（下单时）

- **接口标识**：`POST /api/merchant/erp/inventory/lock/stock`（Controller：`InventoryController.lockStock`，`src/main/java/com/petshop/controller/erp/InventoryController.java:548`；方法头行 `549`）
- **模块/用途**：`erp`；锁定库存（下单时）
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.lockStock`（`src/main/java/com/petshop/controller/erp/InventoryController.java:549`）
  - `InventoryLockServiceImpl.lockStock`（`src/main/java/com/petshop/service/impl/erp/inventory/InventoryLockServiceImpl.java:16`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：锁操作：InventoryController.lockStock:555 inventoryLockService.lockStock(merchantId, productId, quantity, orderNo, lockType);；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryLockServiceImpl.lockStock`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 锁操作：InventoryController.lockStock:555 inventoryLockService.lockStock(merchantId, productId, quantity, orderNo, lockType);
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 555 行）：`return inventoryLockService.lockStock(merchantId, productId, quantity, orderNo, lockType);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryLockService.lockStock(merchantId, productId, quantity, orderNo, lockType);
```

`InventoryLockServiceImpl.lockStock`（`src/main/java/com/petshop/service/impl/erp/inventory/InventoryLockServiceImpl.java:16`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryLockServiceImpl.lockStock），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 92. `POST /api/merchant/erp/inventory/deduct/stock` — 扣减库存（支付后）

- **接口标识**：`POST /api/merchant/erp/inventory/deduct/stock`（Controller：`InventoryController.deductStock`，`src/main/java/com/petshop/controller/erp/InventoryController.java:561`；方法头行 `562`）
- **模块/用途**：`erp`；扣减库存（支付后）
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.deductStock`（`src/main/java/com/petshop/controller/erp/InventoryController.java:562`）
  - `InventoryLockServiceImpl.deductStock`（`src/main/java/com/petshop/service/impl/erp/inventory/InventoryLockServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：锁操作：InventoryController.deductStock:568 inventoryLockService.deductStock(merchantId, productId, quantity, orderNo, lockType);；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryLockServiceImpl.deductStock`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 锁操作：InventoryController.deductStock:568 inventoryLockService.deductStock(merchantId, productId, quantity, orderNo, lockType);
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 568 行）：`return inventoryLockService.deductStock(merchantId, productId, quantity, orderNo, lockType);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryLockService.deductStock(merchantId, productId, quantity, orderNo, lockType);
```

`InventoryLockServiceImpl.deductStock`（`src/main/java/com/petshop/service/impl/erp/inventory/InventoryLockServiceImpl.java:21`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryLockServiceImpl.deductStock），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 93. `POST /api/merchant/erp/inventory/release/locked-stock` — 释放锁定库存（订单取消时）

- **接口标识**：`POST /api/merchant/erp/inventory/release/locked-stock`（Controller：`InventoryController.releaseLockedStock`，`src/main/java/com/petshop/controller/erp/InventoryController.java:574`；方法头行 `575`）
- **模块/用途**：`erp`；释放锁定库存（订单取消时）
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.releaseLockedStock`（`src/main/java/com/petshop/controller/erp/InventoryController.java:575`）
  - `InventoryLockServiceImpl.releaseLockedStock`（`src/main/java/com/petshop/service/impl/erp/inventory/InventoryLockServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：锁操作：InventoryController.releaseLockedStock:581 inventoryLockService.releaseLockedStock(merchantId, productId, quantity, orderNo, reason);；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryLockServiceImpl.releaseLockedStock`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 锁操作：InventoryController.releaseLockedStock:581 inventoryLockService.releaseLockedStock(merchantId, productId, quantity, orderNo, reason);
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 581 行）：`return inventoryLockService.releaseLockedStock(merchantId, productId, quantity, orderNo, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryLockService.releaseLockedStock(merchantId, productId, quantity, orderNo, reason);
```

`InventoryLockServiceImpl.releaseLockedStock`（`src/main/java/com/petshop/service/impl/erp/inventory/InventoryLockServiceImpl.java:26`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryLockServiceImpl.releaseLockedStock），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 94. `GET /api/merchant/erp/inventory/stock-status` — 获取库存状态

- **接口标识**：`GET /api/merchant/erp/inventory/stock-status`（Controller：`InventoryController.getStockStatus`，`src/main/java/com/petshop/controller/erp/InventoryController.java:587`；方法头行 `588`）
- **模块/用途**：`erp`；获取库存状态
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getStockStatus`（`src/main/java/com/petshop/controller/erp/InventoryController.java:588`）
  - `InventoryLockServiceImpl.getStockStatus`（`src/main/java/com/petshop/service/impl/erp/inventory/InventoryLockServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：锁操作：InventoryController.getStockStatus:591 inventoryLockService.getStockStatus(merchantId, productId);；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryLockServiceImpl.getStockStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 锁操作：InventoryController.getStockStatus:591 inventoryLockService.getStockStatus(merchantId, productId);
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 591 行）：`return inventoryLockService.getStockStatus(merchantId, productId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryLockService.getStockStatus(merchantId, productId);
```

`InventoryLockServiceImpl.getStockStatus`（`src/main/java/com/petshop/service/impl/erp/inventory/InventoryLockServiceImpl.java:31`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryLockServiceImpl.getStockStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 95. `POST /api/merchant/erp/inventory/lock/batch` — 批量锁定库存

- **接口标识**：`POST /api/merchant/erp/inventory/lock/batch`（Controller：`InventoryController.batchLockStock`，`src/main/java/com/petshop/controller/erp/InventoryController.java:597`；方法头行 `598`）
- **模块/用途**：`erp`；批量锁定库存
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.batchLockStock`（`src/main/java/com/petshop/controller/erp/InventoryController.java:598`）
  - `InventoryLockServiceImpl.batchLockStock`（`src/main/java/com/petshop/service/impl/erp/inventory/InventoryLockServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：锁操作：InventoryController.batchLockStock:603 inventoryLockService.batchLockStock(merchantId, items, orderNo, lockType);；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryLockServiceImpl.batchLockStock`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 锁操作：InventoryController.batchLockStock:603 inventoryLockService.batchLockStock(merchantId, items, orderNo, lockType);
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 603 行）：`return inventoryLockService.batchLockStock(merchantId, items, orderNo, lockType);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryLockService.batchLockStock(merchantId, items, orderNo, lockType);
```

`InventoryLockServiceImpl.batchLockStock`（`src/main/java/com/petshop/service/impl/erp/inventory/InventoryLockServiceImpl.java:36`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryLockServiceImpl.batchLockStock），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 96. `POST /api/merchant/erp/inventory/warning/check-and-generate` — 检查并生成预警

- **接口标识**：`POST /api/merchant/erp/inventory/warning/check-and-generate`（Controller：`InventoryController.checkAndGenerateWarnings`，`src/main/java/com/petshop/controller/erp/InventoryController.java:611`；方法头行 `612`）
- **模块/用途**：`erp`；检查并生成预警
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.checkAndGenerateWarnings`（`src/main/java/com/petshop/controller/erp/InventoryController.java:612`）
  - `InventoryWarningEnhancedServiceImpl.checkAndGenerateWarnings`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningEnhancedServiceImpl.java:15`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryWarningEnhancedServiceImpl.checkAndGenerateWarnings`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 613 行）：`return inventoryWarningEnhancedService.checkAndGenerateWarnings(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryWarningEnhancedService.checkAndGenerateWarnings(merchantId);
```

`InventoryWarningEnhancedServiceImpl.checkAndGenerateWarnings`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningEnhancedServiceImpl.java:15`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryWarningEnhancedServiceImpl.checkAndGenerateWarnings），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 97. `GET /api/merchant/erp/inventory/warning/list-enhanced` — 获取预警列表（增强版）

- **接口标识**：`GET /api/merchant/erp/inventory/warning/list-enhanced`（Controller：`InventoryController.getWarningListEnhanced`，`src/main/java/com/petshop/controller/erp/InventoryController.java:619`；方法头行 `620`）
- **模块/用途**：`erp`；获取预警列表（增强版）
- **返回类型**：`ApiResponse<List<InventoryWarning>>`

**主要调用链**

- `InventoryController.getWarningListEnhanced`（`src/main/java/com/petshop/controller/erp/InventoryController.java:620`）
  - `InventoryWarningEnhancedServiceImpl.getWarningList`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningEnhancedServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryWarningEnhancedServiceImpl.getWarningList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 625 行）：`return inventoryWarningEnhancedService.getWarningList(merchantId, type, status, level);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryWarningEnhancedService.getWarningList(merchantId, type, status, level);
```

`InventoryWarningEnhancedServiceImpl.getWarningList`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningEnhancedServiceImpl.java:20`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryWarningEnhancedServiceImpl.getWarningList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 98. `GET /api/merchant/erp/inventory/warning/statistics-enhanced` — 获取预警统计（增强版）

- **接口标识**：`GET /api/merchant/erp/inventory/warning/statistics-enhanced`（Controller：`InventoryController.getWarningStatisticsEnhanced`，`src/main/java/com/petshop/controller/erp/InventoryController.java:631`；方法头行 `632`）
- **模块/用途**：`erp`；获取预警统计（增强版）
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getWarningStatisticsEnhanced`（`src/main/java/com/petshop/controller/erp/InventoryController.java:632`）
  - `InventoryWarningEnhancedServiceImpl.getWarningStatistics`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningEnhancedServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryWarningEnhancedServiceImpl.getWarningStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 633 行）：`return inventoryWarningEnhancedService.getWarningStatistics(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryWarningEnhancedService.getWarningStatistics(merchantId);
```

`InventoryWarningEnhancedServiceImpl.getWarningStatistics`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningEnhancedServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryWarningEnhancedServiceImpl.getWarningStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 99. `POST /api/merchant/erp/inventory/warning/process` — 处理预警（增强版）

- **接口标识**：`POST /api/merchant/erp/inventory/warning/process`（Controller：`InventoryController.processWarning`，`src/main/java/com/petshop/controller/erp/InventoryController.java:639`；方法头行 `640`）
- **模块/用途**：`erp`；处理预警（增强版）
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.processWarning`（`src/main/java/com/petshop/controller/erp/InventoryController.java:640`）
  - `InventoryWarningEnhancedServiceImpl.processWarning`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningEnhancedServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryWarningEnhancedServiceImpl.processWarning`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 645 行）：`return inventoryWarningEnhancedService.processWarning(id, handlerId, handleMeasure, handleResult);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryWarningEnhancedService.processWarning(id, handlerId, handleMeasure, handleResult);
```

`InventoryWarningEnhancedServiceImpl.processWarning`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningEnhancedServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryWarningEnhancedServiceImpl.processWarning），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 100. `POST /api/merchant/erp/inventory/warning/batch-process-enhanced` — 批量处理预警

- **接口标识**：`POST /api/merchant/erp/inventory/warning/batch-process-enhanced`（Controller：`InventoryController.batchProcessWarnings`，`src/main/java/com/petshop/controller/erp/InventoryController.java:651`；方法头行 `652`）
- **模块/用途**：`erp`；批量处理预警
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.batchProcessWarnings`（`src/main/java/com/petshop/controller/erp/InventoryController.java:652`）
  - `InventoryWarningEnhancedServiceImpl.batchProcessWarnings`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningEnhancedServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryWarningEnhancedServiceImpl.batchProcessWarnings`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 656 行）：`return inventoryWarningEnhancedService.batchProcessWarnings(ids, handlerId, handleStatus);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryWarningEnhancedService.batchProcessWarnings(ids, handlerId, handleStatus);
```

`InventoryWarningEnhancedServiceImpl.batchProcessWarnings`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningEnhancedServiceImpl.java:37`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryWarningEnhancedServiceImpl.batchProcessWarnings），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 101. `POST /api/merchant/erp/inventory/warning/set-threshold-enhanced` — 设置预警阈值（增强版）

- **接口标识**：`POST /api/merchant/erp/inventory/warning/set-threshold-enhanced`（Controller：`InventoryController.setWarningThresholdEnhanced`，`src/main/java/com/petshop/controller/erp/InventoryController.java:662`；方法头行 `663`）
- **模块/用途**：`erp`；设置预警阈值（增强版）
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InventoryController.setWarningThresholdEnhanced`（`src/main/java/com/petshop/controller/erp/InventoryController.java:663`）
  - `InventoryWarningEnhancedServiceImpl.setWarningThreshold`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningEnhancedServiceImpl.java:43`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryWarningEnhancedServiceImpl.setWarningThreshold`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 668 行）：`return inventoryWarningEnhancedService.setWarningThreshold(merchantId, productId, minStock, maxStock);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryWarningEnhancedService.setWarningThreshold(merchantId, productId, minStock, maxStock);
```

`InventoryWarningEnhancedServiceImpl.setWarningThreshold`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryWarningEnhancedServiceImpl.java:43`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryWarningEnhancedServiceImpl.setWarningThreshold），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 102. `GET /api/merchant/erp/inventory/stats/turnover-rate` — 获取库存周转率

- **接口标识**：`GET /api/merchant/erp/inventory/stats/turnover-rate`（Controller：`InventoryController.getTurnoverRate`，`src/main/java/com/petshop/controller/erp/InventoryController.java:676`；方法头行 `677`）
- **模块/用途**：`erp`；获取库存周转率
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getTurnoverRate`（`src/main/java/com/petshop/controller/erp/InventoryController.java:677`）
  - `InventoryStatsServiceImpl.getTurnoverRate`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryStatsServiceImpl.java:14`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryStatsServiceImpl.getTurnoverRate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 681 行）：`return inventoryStatsService.getTurnoverRate(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryStatsService.getTurnoverRate(merchantId, startDate, endDate);
```

`InventoryStatsServiceImpl.getTurnoverRate`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryStatsServiceImpl.java:14`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryStatsServiceImpl.getTurnoverRate），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 103. `GET /api/merchant/erp/inventory/stats/slow-moving` — 获取滞销品分析

- **接口标识**：`GET /api/merchant/erp/inventory/stats/slow-moving`（Controller：`InventoryController.getSlowMovingAnalysis`，`src/main/java/com/petshop/controller/erp/InventoryController.java:687`；方法头行 `688`）
- **模块/用途**：`erp`；获取滞销品分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getSlowMovingAnalysis`（`src/main/java/com/petshop/controller/erp/InventoryController.java:688`）
  - `InventoryStatsServiceImpl.getSlowMovingAnalysis`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryStatsServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryStatsServiceImpl.getSlowMovingAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 691 行）：`return inventoryStatsService.getSlowMovingAnalysis(merchantId, days);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryStatsService.getSlowMovingAnalysis(merchantId, days);
```

`InventoryStatsServiceImpl.getSlowMovingAnalysis`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryStatsServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryStatsServiceImpl.getSlowMovingAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 104. `GET /api/merchant/erp/inventory/stats/structure-analysis` — 获取库存结构分析

- **接口标识**：`GET /api/merchant/erp/inventory/stats/structure-analysis`（Controller：`InventoryController.getStructureAnalysis`，`src/main/java/com/petshop/controller/erp/InventoryController.java:697`；方法头行 `698`）
- **模块/用途**：`erp`；获取库存结构分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getStructureAnalysis`（`src/main/java/com/petshop/controller/erp/InventoryController.java:698`）
  - `InventoryStatsServiceImpl.getStructureAnalysis`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryStatsServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryStatsServiceImpl.getStructureAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 699 行）：`return inventoryStatsService.getStructureAnalysis(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryStatsService.getStructureAnalysis(merchantId);
```

`InventoryStatsServiceImpl.getStructureAnalysis`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryStatsServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryStatsServiceImpl.getStructureAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 105. `GET /api/merchant/erp/inventory/stats/age-analysis` — 获取库龄分析

- **接口标识**：`GET /api/merchant/erp/inventory/stats/age-analysis`（Controller：`InventoryController.getAgeAnalysis`，`src/main/java/com/petshop/controller/erp/InventoryController.java:705`；方法头行 `706`）
- **模块/用途**：`erp`；获取库龄分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getAgeAnalysis`（`src/main/java/com/petshop/controller/erp/InventoryController.java:706`）
  - `InventoryStatsServiceImpl.getAgeAnalysis`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryStatsServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryStatsServiceImpl.getAgeAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 707 行）：`return inventoryStatsService.getAgeAnalysis(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryStatsService.getAgeAnalysis(merchantId);
```

`InventoryStatsServiceImpl.getAgeAnalysis`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryStatsServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryStatsServiceImpl.getAgeAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 106. `GET /api/merchant/erp/inventory/stats/abc-analysis` — 获取库存 ABC 分析

- **接口标识**：`GET /api/merchant/erp/inventory/stats/abc-analysis`（Controller：`InventoryController.getAbcAnalysis`，`src/main/java/com/petshop/controller/erp/InventoryController.java:713`；方法头行 `714`）
- **模块/用途**：`erp`；获取库存 ABC 分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getAbcAnalysis`（`src/main/java/com/petshop/controller/erp/InventoryController.java:714`）
  - `InventoryStatsServiceImpl.getAbcAnalysis`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryStatsServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryStatsServiceImpl.getAbcAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 715 行）：`return inventoryStatsService.getAbcAnalysis(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryStatsService.getAbcAnalysis(merchantId);
```

`InventoryStatsServiceImpl.getAbcAnalysis`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryStatsServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryStatsServiceImpl.getAbcAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 107. `GET /api/merchant/erp/inventory/stats/summary-report` — 获取库存汇总报表

- **接口标识**：`GET /api/merchant/erp/inventory/stats/summary-report`（Controller：`InventoryController.getSummaryReport`，`src/main/java/com/petshop/controller/erp/InventoryController.java:721`；方法头行 `722`）
- **模块/用途**：`erp`；获取库存汇总报表
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `InventoryController.getSummaryReport`（`src/main/java/com/petshop/controller/erp/InventoryController.java:722`）
  - `InventoryStatsServiceImpl.getSummaryReport`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryStatsServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InventoryStatsServiceImpl.getSummaryReport`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 726 行）：`return inventoryStatsService.getSummaryReport(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return inventoryStatsService.getSummaryReport(merchantId, startDate, endDate);
```

`InventoryStatsServiceImpl.getSummaryReport`（`src/main/java/com/petshop/service/erp/inventory/impl/InventoryStatsServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InventoryStatsServiceImpl.getSummaryReport），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 108. `GET /api/admin/erp/platform-revenue/list` — 分页查询平台营收列表：支持按日期范围、营收类型筛选

- **接口标识**：`GET /api/admin/erp/platform-revenue/list`（Controller：`PlatformRevenueController.getList`，`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:32`；方法头行 `34`）
- **模块/用途**：`erp`；分页查询平台营收列表：支持按日期范围、营收类型筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `PlatformRevenueController.getList`（`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:34`）
  - `PlatformRevenueServiceImpl.getPlatformRevenuePage`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformRevenueController.getList` → `PlatformRevenueServiceImpl.getPlatformRevenuePage` [金融]（PlatformRevenueController:40）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PlatformRevenueServiceImpl.getPlatformRevenuePage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 40 行）：`return platformRevenueService.getPlatformRevenuePage(startDate, endDate, revenueType, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return platformRevenueService.getPlatformRevenuePage(startDate, endDate, revenueType, pageNum, pageSize);
```

`PlatformRevenueServiceImpl.getPlatformRevenuePage`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PlatformRevenueController.getList:40 接收者 platformRevenueService 静态匹配到多个实现类：PlatformRevenueServiceImpl, PlatformRevenueServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（PlatformRevenueServiceImpl.getPlatformRevenuePage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 109. `GET /api/admin/erp/platform-revenue/{id}` — 查询平台营收详情：根据营收记录 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/platform-revenue/{id}`（Controller：`PlatformRevenueController.getDetail`，`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:46`；方法头行 `48`）
- **模块/用途**：`erp`；查询平台营收详情：根据营收记录 ID 查询详细信息
- **返回类型**：`ApiResponse<PlatformRevenue>`

**主要调用链**

- `PlatformRevenueController.getDetail`（`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:48`）
  - `PlatformRevenueServiceImpl.getPlatformRevenueDetail`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformRevenueController.getDetail` → `PlatformRevenueServiceImpl.getPlatformRevenueDetail` [金融]（PlatformRevenueController:50）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PlatformRevenueServiceImpl.getPlatformRevenueDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 50 行）：`return platformRevenueService.getPlatformRevenueDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return platformRevenueService.getPlatformRevenueDetail(id);
```

`PlatformRevenueServiceImpl.getPlatformRevenueDetail`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PlatformRevenueController.getDetail:50 接收者 platformRevenueService 静态匹配到多个实现类：PlatformRevenueServiceImpl, PlatformRevenueServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（PlatformRevenueServiceImpl.getPlatformRevenueDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 110. `POST /api/admin/erp/platform-revenue/create` — 创建平台营收记录：新增平台营收记录

- **接口标识**：`POST /api/admin/erp/platform-revenue/create`（Controller：`PlatformRevenueController.create`，`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:56`；方法头行 `58`）
- **模块/用途**：`erp`；创建平台营收记录：新增平台营收记录
- **返回类型**：`ApiResponse<PlatformRevenue>`

**主要调用链**

- `PlatformRevenueController.create`（`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:58`）
  - `PlatformRevenueServiceImpl.createPlatformRevenue`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformRevenueController.create` → `PlatformRevenueServiceImpl.createPlatformRevenue` [金融]（PlatformRevenueController:60）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PlatformRevenueServiceImpl.createPlatformRevenue`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 60 行）：`return platformRevenueService.createPlatformRevenue(platformRevenue);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return platformRevenueService.createPlatformRevenue(platformRevenue);
```

`PlatformRevenueServiceImpl.createPlatformRevenue`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PlatformRevenueController.create:60 接收者 platformRevenueService 静态匹配到多个实现类：PlatformRevenueServiceImpl, PlatformRevenueServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（PlatformRevenueServiceImpl.createPlatformRevenue），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 111. `GET /api/admin/erp/platform-revenue/statistics/total` — 统计总收入：统计指定日期范围内的总收入

- **接口标识**：`GET /api/admin/erp/platform-revenue/statistics/total`（Controller：`PlatformRevenueController.getTotalRevenue`，`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:66`；方法头行 `68`）
- **模块/用途**：`erp`；统计总收入：统计指定日期范围内的总收入
- **返回类型**：`ApiResponse<Double>`

**主要调用链**

- `PlatformRevenueController.getTotalRevenue`（`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:68`）
  - `PlatformRevenueServiceImpl.getTotalRevenue`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformRevenueController.getTotalRevenue` → `PlatformRevenueServiceImpl.getTotalRevenue` [金融]（PlatformRevenueController:71）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PlatformRevenueServiceImpl.getTotalRevenue`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 71 行）：`return platformRevenueService.getTotalRevenue(startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return platformRevenueService.getTotalRevenue(startDate, endDate);
```

`PlatformRevenueServiceImpl.getTotalRevenue`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PlatformRevenueController.getTotalRevenue:71 接收者 platformRevenueService 静态匹配到多个实现类：PlatformRevenueServiceImpl, PlatformRevenueServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（PlatformRevenueServiceImpl.getTotalRevenue），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 112. `GET /api/admin/erp/platform-revenue/statistics/by-type` — 统计各类型收入：统计指定日期范围内各类型的收入

- **接口标识**：`GET /api/admin/erp/platform-revenue/statistics/by-type`（Controller：`PlatformRevenueController.getRevenueByType`，`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:77`；方法头行 `79`）
- **模块/用途**：`erp`；统计各类型收入：统计指定日期范围内各类型的收入
- **返回类型**：`ApiResponse<Map<String, Double>>`

**主要调用链**

- `PlatformRevenueController.getRevenueByType`（`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:79`）
  - `PlatformRevenueServiceImpl.getRevenueByType`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:41`）
  - `PlatformRevenueServiceImpl.getRevenueByType`（`src/main/java/com/petshop/service/impl/PlatformRevenueServiceImpl.java:38`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformRevenueController.getRevenueByType` → `PlatformRevenueServiceImpl.getRevenueByType` [金融]（PlatformRevenueController:82）；`PlatformRevenueController.getRevenueByType` → `PlatformRevenueServiceImpl.getRevenueByType` [遗留核心业务]（PlatformRevenueController:82）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PlatformRevenueServiceImpl.getRevenueByType`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 82 行）：`return platformRevenueService.getRevenueByType(startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return platformRevenueService.getRevenueByType(startDate, endDate);
```

`PlatformRevenueServiceImpl.getRevenueByType`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PlatformRevenueController.getRevenueByType:82 接收者 platformRevenueService 静态匹配到多个实现类：PlatformRevenueServiceImpl, PlatformRevenueServiceImpl；已全部展开，运行时选择待确认；PlatformRevenueController.getRevenueByType:82 接收者 platformRevenueService 静态匹配到多个实现类：PlatformRevenueServiceImpl…
  - 调用链服务方法为占位/桩实现（PlatformRevenueServiceImpl.getRevenueByType），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 113. `GET /api/admin/erp/platform-revenue/statistics/daily` — 统计每日收入：统计指定日期范围内的每日收入

- **接口标识**：`GET /api/admin/erp/platform-revenue/statistics/daily`（Controller：`PlatformRevenueController.getDailyRevenue`，`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:88`；方法头行 `90`）
- **模块/用途**：`erp`；统计每日收入：统计指定日期范围内的每日收入
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `PlatformRevenueController.getDailyRevenue`（`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:90`）
  - `PlatformRevenueServiceImpl.getDailyRevenue`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformRevenueController.getDailyRevenue` → `PlatformRevenueServiceImpl.getDailyRevenue` [金融]（PlatformRevenueController:93）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PlatformRevenueServiceImpl.getDailyRevenue`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return platformRevenueService.getDailyRevenue(startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return platformRevenueService.getDailyRevenue(startDate, endDate);
```

`PlatformRevenueServiceImpl.getDailyRevenue`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PlatformRevenueController.getDailyRevenue:93 接收者 platformRevenueService 静态匹配到多个实现类：PlatformRevenueServiceImpl, PlatformRevenueServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（PlatformRevenueServiceImpl.getDailyRevenue），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 114. `GET /api/admin/erp/platform-revenue/statistics/monthly` — 统计每月收入：统计指定年份的每月收入

- **接口标识**：`GET /api/admin/erp/platform-revenue/statistics/monthly`（Controller：`PlatformRevenueController.getMonthlyRevenue`，`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:99`；方法头行 `101`）
- **模块/用途**：`erp`；统计每月收入：统计指定年份的每月收入
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `PlatformRevenueController.getMonthlyRevenue`（`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:101`）
  - `PlatformRevenueServiceImpl.getMonthlyRevenue`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformRevenueController.getMonthlyRevenue` → `PlatformRevenueServiceImpl.getMonthlyRevenue` [金融]（PlatformRevenueController:103）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PlatformRevenueServiceImpl.getMonthlyRevenue`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 103 行）：`return platformRevenueService.getMonthlyRevenue(year);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return platformRevenueService.getMonthlyRevenue(year);
```

`PlatformRevenueServiceImpl.getMonthlyRevenue`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PlatformRevenueController.getMonthlyRevenue:103 接收者 platformRevenueService 静态匹配到多个实现类：PlatformRevenueServiceImpl, PlatformRevenueServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（PlatformRevenueServiceImpl.getMonthlyRevenue），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 115. `GET /api/admin/erp/platform-revenue/statistics/trend` — 查询营收趋势：查询最近 N 天的营收趋势

- **接口标识**：`GET /api/admin/erp/platform-revenue/statistics/trend`（Controller：`PlatformRevenueController.getRevenueTrend`，`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:109`；方法头行 `111`）
- **模块/用途**：`erp`；查询营收趋势：查询最近 N 天的营收趋势
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `PlatformRevenueController.getRevenueTrend`（`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:111`）
  - `PlatformRevenueServiceImpl.getRevenueTrend`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:56`）
  - `PlatformRevenueServiceImpl.getRevenueTrend`（`src/main/java/com/petshop/service/impl/PlatformRevenueServiceImpl.java:64`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformRevenueController.getRevenueTrend` → `PlatformRevenueServiceImpl.getRevenueTrend` [金融]（PlatformRevenueController:113）；`PlatformRevenueController.getRevenueTrend` → `PlatformRevenueServiceImpl.getRevenueTrend` [遗留核心业务]（PlatformRevenueController:113）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PlatformRevenueServiceImpl.getRevenueTrend`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 113 行）：`return platformRevenueService.getRevenueTrend(days);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return platformRevenueService.getRevenueTrend(days);
```

`PlatformRevenueServiceImpl.getRevenueTrend`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:56`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PlatformRevenueController.getRevenueTrend:113 接收者 platformRevenueService 静态匹配到多个实现类：PlatformRevenueServiceImpl, PlatformRevenueServiceImpl；已全部展开，运行时选择待确认；PlatformRevenueController.getRevenueTrend:113 接收者 platformRevenueService 静态匹配到多个实现类：PlatformRevenueServiceImpl…
  - 调用链服务方法为占位/桩实现（PlatformRevenueServiceImpl.getRevenueTrend），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 116. `GET /api/admin/erp/platform-revenue/statistics/commission` — 统计平台抽成收入：统计指定日期范围内的平台抽成收入

- **接口标识**：`GET /api/admin/erp/platform-revenue/statistics/commission`（Controller：`PlatformRevenueController.getCommissionRevenue`，`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:119`；方法头行 `121`）
- **模块/用途**：`erp`；统计平台抽成收入：统计指定日期范围内的平台抽成收入
- **返回类型**：`ApiResponse<Double>`

**主要调用链**

- `PlatformRevenueController.getCommissionRevenue`（`src/main/java/com/petshop/controller/erp/PlatformRevenueController.java:121`）
  - `PlatformRevenueServiceImpl.getCommissionRevenue`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:61`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PlatformRevenueController.getCommissionRevenue` → `PlatformRevenueServiceImpl.getCommissionRevenue` [金融]（PlatformRevenueController:124）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PlatformRevenueServiceImpl.getCommissionRevenue`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 124 行）：`return platformRevenueService.getCommissionRevenue(startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return platformRevenueService.getCommissionRevenue(startDate, endDate);
```

`PlatformRevenueServiceImpl.getCommissionRevenue`（`src/main/java/com/petshop/service/erp/finance/impl/PlatformRevenueServiceImpl.java:61`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PlatformRevenueController.getCommissionRevenue:124 接收者 platformRevenueService 静态匹配到多个实现类：PlatformRevenueServiceImpl, PlatformRevenueServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（PlatformRevenueServiceImpl.getCommissionRevenue），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 117. `GET /api/admin/erp/product-audit/list` — 分页查询商品审核列表：支持按关键字、审核状态、商家 ID 筛选

- **接口标识**：`GET /api/admin/erp/product-audit/list`（Controller：`ProductAuditController.getList`，`src/main/java/com/petshop/controller/erp/ProductAuditController.java:31`；方法头行 `33`）
- **模块/用途**：`erp`；分页查询商品审核列表：支持按关键字、审核状态、商家 ID 筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ProductAuditController.getList`（`src/main/java/com/petshop/controller/erp/ProductAuditController.java:33`）
  - `ProductAuditServiceImpl.getProductAuditPage`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductAuditServiceImpl.getProductAuditPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 39 行）：`return productAuditService.getProductAuditPage(keyword, auditStatus, merchantId, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productAuditService.getProductAuditPage(keyword, auditStatus, merchantId, pageNum, pageSize);
```

`ProductAuditServiceImpl.getProductAuditPage`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductAuditServiceImpl.getProductAuditPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 118. `GET /api/admin/erp/product-audit/{id}` — 查询商品审核详情：根据审核 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/product-audit/{id}`（Controller：`ProductAuditController.getDetail`，`src/main/java/com/petshop/controller/erp/ProductAuditController.java:45`；方法头行 `47`）
- **模块/用途**：`erp`；查询商品审核详情：根据审核 ID 查询详细信息
- **返回类型**：`ApiResponse<ProductAudit>`

**主要调用链**

- `ProductAuditController.getDetail`（`src/main/java/com/petshop/controller/erp/ProductAuditController.java:47`）
  - `ProductAuditServiceImpl.getProductAuditDetail`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductAuditServiceImpl.getProductAuditDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 49 行）：`return productAuditService.getProductAuditDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productAuditService.getProductAuditDetail(id);
```

`ProductAuditServiceImpl.getProductAuditDetail`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductAuditServiceImpl.getProductAuditDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 119. `POST /api/admin/erp/product-audit/create` — 创建商品审核记录：新增商品审核申请

- **接口标识**：`POST /api/admin/erp/product-audit/create`（Controller：`ProductAuditController.create`，`src/main/java/com/petshop/controller/erp/ProductAuditController.java:55`；方法头行 `57`）
- **模块/用途**：`erp`；创建商品审核记录：新增商品审核申请
- **返回类型**：`ApiResponse<ProductAudit>`

**主要调用链**

- `ProductAuditController.create`（`src/main/java/com/petshop/controller/erp/ProductAuditController.java:57`）
  - `ProductAuditServiceImpl.createProductAudit`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductAuditServiceImpl.createProductAudit`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return productAuditService.createProductAudit(productAudit);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productAuditService.createProductAudit(productAudit);
```

`ProductAuditServiceImpl.createProductAudit`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductAuditServiceImpl.createProductAudit），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 120. `PUT /api/admin/erp/product-audit/{id}/approve` — 审核通过：审核通过商品申请

- **接口标识**：`PUT /api/admin/erp/product-audit/{id}/approve`（Controller：`ProductAuditController.approve`，`src/main/java/com/petshop/controller/erp/ProductAuditController.java:65`；方法头行 `67`）
- **模块/用途**：`erp`；审核通过：审核通过商品申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ProductAuditController.approve`（`src/main/java/com/petshop/controller/erp/ProductAuditController.java:67`）
  - `ProductAuditServiceImpl.auditProduct`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductAuditServiceImpl.auditProduct`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 70 行）：`return productAuditService.auditProduct(id, true, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productAuditService.auditProduct(id, true, opinion);
```

`ProductAuditServiceImpl.auditProduct`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductAuditServiceImpl.auditProduct），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 121. `PUT /api/admin/erp/product-audit/{id}/reject` — 审核拒绝：审核驳回商品申请

- **接口标识**：`PUT /api/admin/erp/product-audit/{id}/reject`（Controller：`ProductAuditController.reject`，`src/main/java/com/petshop/controller/erp/ProductAuditController.java:76`；方法头行 `78`）
- **模块/用途**：`erp`；审核拒绝：审核驳回商品申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ProductAuditController.reject`（`src/main/java/com/petshop/controller/erp/ProductAuditController.java:78`）
  - `ProductAuditServiceImpl.auditProduct`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductAuditServiceImpl.auditProduct`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 81 行）：`return productAuditService.auditProduct(id, false, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productAuditService.auditProduct(id, false, reason);
```

`ProductAuditServiceImpl.auditProduct`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductAuditServiceImpl.auditProduct），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 122. `GET /api/admin/erp/product-audit/pending` — 查询待审核商品列表：获取所有待审核的商品申请

- **接口标识**：`GET /api/admin/erp/product-audit/pending`（Controller：`ProductAuditController.getPendingAudits`，`src/main/java/com/petshop/controller/erp/ProductAuditController.java:87`；方法头行 `89`）
- **模块/用途**：`erp`；查询待审核商品列表：获取所有待审核的商品申请
- **返回类型**：`ApiResponse<List<ProductAudit>>`

**主要调用链**

- `ProductAuditController.getPendingAudits`（`src/main/java/com/petshop/controller/erp/ProductAuditController.java:89`）
  - `ProductAuditServiceImpl.getPendingProductAudits`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductAuditServiceImpl.getPendingProductAudits`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 90 行）：`return productAuditService.getPendingProductAudits();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productAuditService.getPendingProductAudits();
```

`ProductAuditServiceImpl.getPendingProductAudits`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductAuditServiceImpl.getPendingProductAudits），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 123. `GET /api/admin/erp/product-audit/product/{productId}/history` — 查询商品历史审核记录：获取商品的所有历史审核记录

- **接口标识**：`GET /api/admin/erp/product-audit/product/{productId}/history`（Controller：`ProductAuditController.getHistory`，`src/main/java/com/petshop/controller/erp/ProductAuditController.java:96`；方法头行 `98`）
- **模块/用途**：`erp`；查询商品历史审核记录：获取商品的所有历史审核记录
- **返回类型**：`ApiResponse<List<ProductAudit>>`

**主要调用链**

- `ProductAuditController.getHistory`（`src/main/java/com/petshop/controller/erp/ProductAuditController.java:98`）
  - `ProductAuditServiceImpl.getProductAuditHistory`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductAuditServiceImpl.getProductAuditHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 100 行）：`return productAuditService.getProductAuditHistory(productId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productAuditService.getProductAuditHistory(productId);
```

`ProductAuditServiceImpl.getProductAuditHistory`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductAuditServiceImpl.getProductAuditHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 124. `POST /api/admin/erp/product-audit/batch-audit` — 批量审核商品：批量审核通过或驳回商品申请

- **接口标识**：`POST /api/admin/erp/product-audit/batch-audit`（Controller：`ProductAuditController.batchAudit`，`src/main/java/com/petshop/controller/erp/ProductAuditController.java:106`；方法头行 `108`）
- **模块/用途**：`erp`；批量审核商品：批量审核通过或驳回商品申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ProductAuditController.batchAudit`（`src/main/java/com/petshop/controller/erp/ProductAuditController.java:108`）
  - `ProductAuditServiceImpl.batchAuditProduct`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductAuditServiceImpl.batchAuditProduct`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 112 行）：`return productAuditService.batchAuditProduct(ids, approved, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productAuditService.batchAuditProduct(ids, approved, opinion);
```

`ProductAuditServiceImpl.batchAuditProduct`（`src/main/java/com/petshop/service/erp/product/impl/ProductAuditServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductAuditServiceImpl.batchAuditProduct），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 125. `GET /api/admin/erp/product-category/list` — 分页查询商品分类列表：支持按分类名称、上级分类 ID 筛选

- **接口标识**：`GET /api/admin/erp/product-category/list`（Controller：`ProductCategoryController.getList`，`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:31`；方法头行 `33`）
- **模块/用途**：`erp`；分页查询商品分类列表：支持按分类名称、上级分类 ID 筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ProductCategoryController.getList`（`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:33`）
  - `ProductCategoryServiceImpl.getProductCategoryPage`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductCategoryServiceImpl.getProductCategoryPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 39 行）：`return productCategoryService.getProductCategoryPage(keyword, parentId, status, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productCategoryService.getProductCategoryPage(keyword, parentId, status, pageNum, pageSize);
```

`ProductCategoryServiceImpl.getProductCategoryPage`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:20`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ProductCategoryController.getList:39 接收者 productCategoryService 静态匹配到多个实现类：ProductCategoryServiceImpl, ProductCategoryServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ProductCategoryServiceImpl.getProductCategoryPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 126. `GET /api/admin/erp/product-category/{id}` — 查询商品分类详情：根据分类 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/product-category/{id}`（Controller：`ProductCategoryController.getDetail`，`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:45`；方法头行 `47`）
- **模块/用途**：`erp`；查询商品分类详情：根据分类 ID 查询详细信息
- **返回类型**：`ApiResponse<ProductCategory>`

**主要调用链**

- `ProductCategoryController.getDetail`（`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:47`）
  - `ProductCategoryServiceImpl.getProductCategoryDetail`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductCategoryServiceImpl.getProductCategoryDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 49 行）：`return productCategoryService.getProductCategoryDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productCategoryService.getProductCategoryDetail(id);
```

`ProductCategoryServiceImpl.getProductCategoryDetail`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:25`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ProductCategoryController.getDetail:49 接收者 productCategoryService 静态匹配到多个实现类：ProductCategoryServiceImpl, ProductCategoryServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ProductCategoryServiceImpl.getProductCategoryDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 127. `POST /api/admin/erp/product-category/create` — 创建商品分类：新增商品分类

- **接口标识**：`POST /api/admin/erp/product-category/create`（Controller：`ProductCategoryController.create`，`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:55`；方法头行 `57`）
- **模块/用途**：`erp`；创建商品分类：新增商品分类
- **返回类型**：`ApiResponse<ProductCategory>`

**主要调用链**

- `ProductCategoryController.create`（`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:57`）
  - `ProductCategoryServiceImpl.createProductCategory`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductCategoryServiceImpl.createProductCategory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return productCategoryService.createProductCategory(productCategory);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productCategoryService.createProductCategory(productCategory);
```

`ProductCategoryServiceImpl.createProductCategory`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:30`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ProductCategoryController.create:59 接收者 productCategoryService 静态匹配到多个实现类：ProductCategoryServiceImpl, ProductCategoryServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ProductCategoryServiceImpl.createProductCategory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 128. `PUT /api/admin/erp/product-category/update` — 更新商品分类：修改商品分类信息

- **接口标识**：`PUT /api/admin/erp/product-category/update`（Controller：`ProductCategoryController.update`，`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:65`；方法头行 `67`）
- **模块/用途**：`erp`；更新商品分类：修改商品分类信息
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ProductCategoryController.update`（`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:67`）
  - `ProductCategoryServiceImpl.updateProductCategory`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductCategoryServiceImpl.updateProductCategory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 69 行）：`return productCategoryService.updateProductCategory(productCategory);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productCategoryService.updateProductCategory(productCategory);
```

`ProductCategoryServiceImpl.updateProductCategory`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:35`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ProductCategoryController.update:69 接收者 productCategoryService 静态匹配到多个实现类：ProductCategoryServiceImpl, ProductCategoryServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ProductCategoryServiceImpl.updateProductCategory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 129. `DELETE /api/admin/erp/product-category/{id}` — 删除商品分类：删除指定的商品分类

- **接口标识**：`DELETE /api/admin/erp/product-category/{id}`（Controller：`ProductCategoryController.delete`，`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:75`；方法头行 `77`）
- **模块/用途**：`erp`；删除商品分类：删除指定的商品分类
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ProductCategoryController.delete`（`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:77`）
  - `ProductCategoryServiceImpl.deleteProductCategory`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductCategoryServiceImpl.deleteProductCategory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return productCategoryService.deleteProductCategory(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productCategoryService.deleteProductCategory(id);
```

`ProductCategoryServiceImpl.deleteProductCategory`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:40`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ProductCategoryController.delete:79 接收者 productCategoryService 静态匹配到多个实现类：ProductCategoryServiceImpl, ProductCategoryServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ProductCategoryServiceImpl.deleteProductCategory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 130. `GET /api/admin/erp/product-category/tree` — 查询分类树形结构：获取商品分类的树形层级结构

- **接口标识**：`GET /api/admin/erp/product-category/tree`（Controller：`ProductCategoryController.getCategoryTree`，`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:85`；方法头行 `87`）
- **模块/用途**：`erp`；查询分类树形结构：获取商品分类的树形层级结构
- **返回类型**：`ApiResponse<List<ProductCategory>>`

**主要调用链**

- `ProductCategoryController.getCategoryTree`（`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:87`）
  - `ProductCategoryServiceImpl.getCategoryTree`（`src/main/java/com/petshop/service/category/impl/ProductCategoryServiceImpl.java:21`）
  - `ProductCategoryServiceImpl.getCategoryTree`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:50`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ProductCategoryController.getCategoryTree` → `ProductCategoryServiceImpl.getCategoryTree` [类目]（ProductCategoryController:88）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductCategoryServiceImpl.getCategoryTree`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 88 行）：`return productCategoryService.getCategoryTree();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productCategoryService.getCategoryTree();
```

`ProductCategoryServiceImpl.getCategoryTree`（`src/main/java/com/petshop/service/category/impl/ProductCategoryServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ProductCategoryController.getCategoryTree:88 接收者 productCategoryService 静态匹配到多个实现类：ProductCategoryServiceImpl, ProductCategoryServiceImpl；已全部展开，运行时选择待确认；ProductCategoryController.getCategoryTree:88 接收者 productCategoryService 静态匹配到多个实现类：ProductCategoryServiceImpl, …
  - 调用链服务方法为占位/桩实现（ProductCategoryServiceImpl.getCategoryTree），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 131. `PUT /api/admin/erp/product-category/{id}/sort` — 调整分类排序：调整商品分类的显示顺序

- **接口标识**：`PUT /api/admin/erp/product-category/{id}/sort`（Controller：`ProductCategoryController.adjustSort`，`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:94`；方法头行 `96`）
- **模块/用途**：`erp`；调整分类排序：调整商品分类的显示顺序
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ProductCategoryController.adjustSort`（`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:96`）
  - `ProductCategoryServiceImpl.updateCategorySort`（`src/main/java/com/petshop/service/category/impl/ProductCategoryServiceImpl.java:46`）
  - `ProductCategoryServiceImpl.updateCategorySort`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:60`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ProductCategoryController.adjustSort` → `ProductCategoryServiceImpl.updateCategorySort` [类目]（ProductCategoryController:99）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductCategoryServiceImpl.updateCategorySort`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 99 行）：`return productCategoryService.updateCategorySort(id, sort);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productCategoryService.updateCategorySort(id, sort);
```

`ProductCategoryServiceImpl.updateCategorySort`（`src/main/java/com/petshop/service/category/impl/ProductCategoryServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ProductCategoryController.adjustSort:99 接收者 productCategoryService 静态匹配到多个实现类：ProductCategoryServiceImpl, ProductCategoryServiceImpl；已全部展开，运行时选择待确认；ProductCategoryController.adjustSort:99 接收者 productCategoryService 静态匹配到多个实现类：ProductCategoryServiceImpl, ProductCat…
  - 调用链服务方法为占位/桩实现（ProductCategoryServiceImpl.updateCategorySort），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 132. `DELETE /api/admin/erp/product-category/batch` — 批量删除分类：批量删除商品分类

- **接口标识**：`DELETE /api/admin/erp/product-category/batch`（Controller：`ProductCategoryController.batchDelete`，`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:105`；方法头行 `107`）
- **模块/用途**：`erp`；批量删除分类：批量删除商品分类
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ProductCategoryController.batchDelete`（`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:107`）
  - `ProductCategoryServiceImpl.batchDeleteCategories`（`src/main/java/com/petshop/service/category/impl/ProductCategoryServiceImpl.java:81`）
  - `ProductCategoryServiceImpl.batchDeleteCategories`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:65`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ProductCategoryController.batchDelete` → `ProductCategoryServiceImpl.batchDeleteCategories` [类目]（ProductCategoryController:109）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductCategoryServiceImpl.batchDeleteCategories`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 109 行）：`return productCategoryService.batchDeleteCategories(ids);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productCategoryService.batchDeleteCategories(ids);
```

`ProductCategoryServiceImpl.batchDeleteCategories`（`src/main/java/com/petshop/service/category/impl/ProductCategoryServiceImpl.java:81`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ProductCategoryController.batchDelete:109 接收者 productCategoryService 静态匹配到多个实现类：ProductCategoryServiceImpl, ProductCategoryServiceImpl；已全部展开，运行时选择待确认；ProductCategoryController.batchDelete:109 接收者 productCategoryService 静态匹配到多个实现类：ProductCategoryServiceImpl, Produc…
  - 调用链服务方法为占位/桩实现（ProductCategoryServiceImpl.batchDeleteCategories），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 133. `GET /api/admin/erp/product-category/active` — 查询所有启用状态的分类：获取所有启用状态的商品分类

- **接口标识**：`GET /api/admin/erp/product-category/active`（Controller：`ProductCategoryController.getActiveCategories`，`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:115`；方法头行 `117`）
- **模块/用途**：`erp`；查询所有启用状态的分类：获取所有启用状态的商品分类
- **返回类型**：`ApiResponse<List<ProductCategory>>`

**主要调用链**

- `ProductCategoryController.getActiveCategories`（`src/main/java/com/petshop/controller/erp/ProductCategoryController.java:117`）
  - `ProductCategoryServiceImpl.getEnabledCategories`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductCategoryServiceImpl.getEnabledCategories`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 118 行）：`return productCategoryService.getEnabledCategories();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productCategoryService.getEnabledCategories();
```

`ProductCategoryServiceImpl.getEnabledCategories`（`src/main/java/com/petshop/service/erp/product/impl/ProductCategoryServiceImpl.java:45`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ProductCategoryController.getActiveCategories:118 接收者 productCategoryService 静态匹配到多个实现类：ProductCategoryServiceImpl, ProductCategoryServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ProductCategoryServiceImpl.getEnabledCategories），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 134. `GET /api/admin/erp/product-price-monitor/list` — 分页查询价格监控列表：支持按商品 ID、监控状态筛选

- **接口标识**：`GET /api/admin/erp/product-price-monitor/list`（Controller：`ProductPriceMonitorController.getList`，`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:31`；方法头行 `33`）
- **模块/用途**：`erp`；分页查询价格监控列表：支持按商品 ID、监控状态筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ProductPriceMonitorController.getList`（`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:33`）
  - `ProductPriceMonitorServiceImpl.getProductPriceMonitorPage`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductPriceMonitorServiceImpl.getProductPriceMonitorPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 37 行）：`return productPriceMonitorService.getProductPriceMonitorPage(productId, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productPriceMonitorService.getProductPriceMonitorPage(productId, pageNum, pageSize);
```

`ProductPriceMonitorServiceImpl.getProductPriceMonitorPage`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:20`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductPriceMonitorServiceImpl.getProductPriceMonitorPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 135. `GET /api/admin/erp/product-price-monitor/{id}` — 查询价格监控详情：根据监控 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/product-price-monitor/{id}`（Controller：`ProductPriceMonitorController.getDetail`，`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:43`；方法头行 `45`）
- **模块/用途**：`erp`；查询价格监控详情：根据监控 ID 查询详细信息
- **返回类型**：`ApiResponse<ProductPriceMonitor>`

**主要调用链**

- `ProductPriceMonitorController.getDetail`（`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:45`）
  - `ProductPriceMonitorServiceImpl.getProductPriceMonitorDetail`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductPriceMonitorServiceImpl.getProductPriceMonitorDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 47 行）：`return productPriceMonitorService.getProductPriceMonitorDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productPriceMonitorService.getProductPriceMonitorDetail(id);
```

`ProductPriceMonitorServiceImpl.getProductPriceMonitorDetail`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:25`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductPriceMonitorServiceImpl.getProductPriceMonitorDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 136. `POST /api/admin/erp/product-price-monitor/create` — 创建价格监控记录：新增商品价格监控

- **接口标识**：`POST /api/admin/erp/product-price-monitor/create`（Controller：`ProductPriceMonitorController.create`，`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:53`；方法头行 `55`）
- **模块/用途**：`erp`；创建价格监控记录：新增商品价格监控
- **返回类型**：`ApiResponse<ProductPriceMonitor>`

**主要调用链**

- `ProductPriceMonitorController.create`（`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:55`）
  - `ProductPriceMonitorServiceImpl.createProductPriceMonitor`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductPriceMonitorServiceImpl.createProductPriceMonitor`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 57 行）：`return productPriceMonitorService.createProductPriceMonitor(productPriceMonitor);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productPriceMonitorService.createProductPriceMonitor(productPriceMonitor);
```

`ProductPriceMonitorServiceImpl.createProductPriceMonitor`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:30`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductPriceMonitorServiceImpl.createProductPriceMonitor），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 137. `POST /api/admin/erp/product-price-monitor/{id}/record-change` — 记录价格变动：记录商品价格变动信息

- **接口标识**：`POST /api/admin/erp/product-price-monitor/{id}/record-change`（Controller：`ProductPriceMonitorController.recordPriceChange`，`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:63`；方法头行 `65`）
- **模块/用途**：`erp`；记录价格变动：记录商品价格变动信息
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ProductPriceMonitorController.recordPriceChange`（`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:65`）
  - `ProductPriceMonitorServiceImpl.recordPriceChange`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductPriceMonitorServiceImpl.recordPriceChange`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 70 行）：`return productPriceMonitorService.recordPriceChange(productId, oldPrice, newPrice, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productPriceMonitorService.recordPriceChange(productId, oldPrice, newPrice, reason);
```

`ProductPriceMonitorServiceImpl.recordPriceChange`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:35`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductPriceMonitorServiceImpl.recordPriceChange），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 138. `GET /api/admin/erp/product-price-monitor/abnormal` — 查询价格异常商品：获取所有价格异常的商品

- **接口标识**：`GET /api/admin/erp/product-price-monitor/abnormal`（Controller：`ProductPriceMonitorController.getAbnormalProducts`，`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:76`；方法头行 `78`）
- **模块/用途**：`erp`；查询价格异常商品：获取所有价格异常的商品
- **返回类型**：`ApiResponse<List<ProductPriceMonitor>>`

**主要调用链**

- `ProductPriceMonitorController.getAbnormalProducts`（`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:78`）
  - `ProductPriceMonitorServiceImpl.getPriceAbnormalProducts`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductPriceMonitorServiceImpl.getPriceAbnormalProducts`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 80 行）：`return productPriceMonitorService.getPriceAbnormalProducts(threshold);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productPriceMonitorService.getPriceAbnormalProducts(threshold);
```

`ProductPriceMonitorServiceImpl.getPriceAbnormalProducts`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:45`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductPriceMonitorServiceImpl.getPriceAbnormalProducts），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 139. `GET /api/admin/erp/product-price-monitor/product/{productId}/history` — 查询商品价格历史：获取商品的历史价格记录

- **接口标识**：`GET /api/admin/erp/product-price-monitor/product/{productId}/history`（Controller：`ProductPriceMonitorController.getPriceHistory`，`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:86`；方法头行 `88`）
- **模块/用途**：`erp`；查询商品价格历史：获取商品的历史价格记录
- **返回类型**：`ApiResponse<List<ProductPriceMonitor>>`

**主要调用链**

- `ProductPriceMonitorController.getPriceHistory`（`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:88`）
  - `ProductPriceMonitorServiceImpl.getPriceTrend`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductPriceMonitorServiceImpl.getPriceTrend`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 91 行）：`return productPriceMonitorService.getPriceTrend(productId, days);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productPriceMonitorService.getPriceTrend(productId, days);
```

`ProductPriceMonitorServiceImpl.getPriceTrend`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:40`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductPriceMonitorServiceImpl.getPriceTrend），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 140. `GET /api/admin/erp/product-price-monitor/product/{productId}/current-price` — 查询最新价格：获取商品的最新价格

- **接口标识**：`GET /api/admin/erp/product-price-monitor/product/{productId}/current-price`（Controller：`ProductPriceMonitorController.getCurrentPrice`，`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:97`；方法头行 `99`）
- **模块/用途**：`erp`；查询最新价格：获取商品的最新价格
- **返回类型**：`ApiResponse<Double>`

**主要调用链**

- `ProductPriceMonitorController.getCurrentPrice`（`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:99`）
  - `ProductPriceMonitorServiceImpl.getCurrentPrice`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:55`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductPriceMonitorServiceImpl.getCurrentPrice`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 101 行）：`return productPriceMonitorService.getCurrentPrice(productId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productPriceMonitorService.getCurrentPrice(productId);
```

`ProductPriceMonitorServiceImpl.getCurrentPrice`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:55`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductPriceMonitorServiceImpl.getCurrentPrice），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 141. `POST /api/admin/erp/product-price-monitor/batch-record` — 批量记录价格：批量记录商品价格

- **接口标识**：`POST /api/admin/erp/product-price-monitor/batch-record`（Controller：`ProductPriceMonitorController.batchRecord`，`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:107`；方法头行 `109`）
- **模块/用途**：`erp`；批量记录价格：批量记录商品价格
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ProductPriceMonitorController.batchRecord`（`src/main/java/com/petshop/controller/erp/ProductPriceMonitorController.java:109`）
  - `ProductPriceMonitorServiceImpl.batchRecordPrices`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:60`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductPriceMonitorServiceImpl.batchRecordPrices`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 111 行）：`return productPriceMonitorService.batchRecordPrices(priceRecords);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productPriceMonitorService.batchRecordPrices(priceRecords);
```

`ProductPriceMonitorServiceImpl.batchRecordPrices`（`src/main/java/com/petshop/service/erp/product/impl/ProductPriceMonitorServiceImpl.java:60`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductPriceMonitorServiceImpl.batchRecordPrices），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 142. `GET /api/admin/erp/product-quality/list` — 分页查询商品质检列表：支持按商品 ID、质检状态、质检类型筛选

- **接口标识**：`GET /api/admin/erp/product-quality/list`（Controller：`ProductQualityController.getList`，`src/main/java/com/petshop/controller/erp/ProductQualityController.java:31`；方法头行 `33`）
- **模块/用途**：`erp`；分页查询商品质检列表：支持按商品 ID、质检状态、质检类型筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ProductQualityController.getList`（`src/main/java/com/petshop/controller/erp/ProductQualityController.java:33`）
  - `ProductQualityServiceImpl.getProductQualityPage`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductQualityServiceImpl.getProductQualityPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 39 行）：`return productQualityService.getProductQualityPage(productId, qualityType, status, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productQualityService.getProductQualityPage(productId, qualityType, status, pageNum, pageSize);
```

`ProductQualityServiceImpl.getProductQualityPage`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:20`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductQualityServiceImpl.getProductQualityPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 143. `GET /api/admin/erp/product-quality/{id}` — 查询商品质检详情：根据质检 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/product-quality/{id}`（Controller：`ProductQualityController.getDetail`，`src/main/java/com/petshop/controller/erp/ProductQualityController.java:45`；方法头行 `47`）
- **模块/用途**：`erp`；查询商品质检详情：根据质检 ID 查询详细信息
- **返回类型**：`ApiResponse<ProductQuality>`

**主要调用链**

- `ProductQualityController.getDetail`（`src/main/java/com/petshop/controller/erp/ProductQualityController.java:47`）
  - `ProductQualityServiceImpl.getProductQualityDetail`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductQualityServiceImpl.getProductQualityDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 49 行）：`return productQualityService.getProductQualityDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productQualityService.getProductQualityDetail(id);
```

`ProductQualityServiceImpl.getProductQualityDetail`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:25`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductQualityServiceImpl.getProductQualityDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 144. `POST /api/admin/erp/product-quality/create` — 创建商品质检记录：新增商品质检任务

- **接口标识**：`POST /api/admin/erp/product-quality/create`（Controller：`ProductQualityController.create`，`src/main/java/com/petshop/controller/erp/ProductQualityController.java:55`；方法头行 `57`）
- **模块/用途**：`erp`；创建商品质检记录：新增商品质检任务
- **返回类型**：`ApiResponse<ProductQuality>`

**主要调用链**

- `ProductQualityController.create`（`src/main/java/com/petshop/controller/erp/ProductQualityController.java:57`）
  - `ProductQualityServiceImpl.createProductQuality`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductQualityServiceImpl.createProductQuality`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return productQualityService.createProductQuality(productQuality);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productQualityService.createProductQuality(productQuality);
```

`ProductQualityServiceImpl.createProductQuality`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:30`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductQualityServiceImpl.createProductQuality），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 145. `PUT /api/admin/erp/product-quality/update` — 更新商品质检：修改商品质检信息

- **接口标识**：`PUT /api/admin/erp/product-quality/update`（Controller：`ProductQualityController.update`，`src/main/java/com/petshop/controller/erp/ProductQualityController.java:65`；方法头行 `67`）
- **模块/用途**：`erp`；更新商品质检：修改商品质检信息
- **返回类型**：`ApiResponse<ProductQuality>`

**主要调用链**

- `ProductQualityController.update`（`src/main/java/com/petshop/controller/erp/ProductQualityController.java:67`）
  - `ProductQualityServiceImpl.updateProductQuality`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:60`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductQualityServiceImpl.updateProductQuality`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 69 行）：`return productQualityService.updateProductQuality(productQuality);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productQualityService.updateProductQuality(productQuality);
```

`ProductQualityServiceImpl.updateProductQuality`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:60`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductQualityServiceImpl.updateProductQuality），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 146. `DELETE /api/admin/erp/product-quality/{id}` — 删除商品质检：删除指定的商品质检记录

- **接口标识**：`DELETE /api/admin/erp/product-quality/{id}`（Controller：`ProductQualityController.delete`，`src/main/java/com/petshop/controller/erp/ProductQualityController.java:75`；方法头行 `77`）
- **模块/用途**：`erp`；删除商品质检：删除指定的商品质检记录
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ProductQualityController.delete`（`src/main/java/com/petshop/controller/erp/ProductQualityController.java:77`）
  - `ProductQualityServiceImpl.deleteProductQuality`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:65`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductQualityServiceImpl.deleteProductQuality`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return productQualityService.deleteProductQuality(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productQualityService.deleteProductQuality(id);
```

`ProductQualityServiceImpl.deleteProductQuality`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:65`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductQualityServiceImpl.deleteProductQuality），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 147. `PUT /api/admin/erp/product-quality/{id}/submit-result` — 提交质检结果：提交商品质检结果

- **接口标识**：`PUT /api/admin/erp/product-quality/{id}/submit-result`（Controller：`ProductQualityController.submitResult`，`src/main/java/com/petshop/controller/erp/ProductQualityController.java:85`；方法头行 `87`）
- **模块/用途**：`erp`；提交质检结果：提交商品质检结果
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ProductQualityController.submitResult`（`src/main/java/com/petshop/controller/erp/ProductQualityController.java:87`）
  - `ProductQualityServiceImpl.submitQualityResult`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:70`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductQualityServiceImpl.submitQualityResult`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return productQualityService.submitQualityResult(id, passed, score, description, reportUrl);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productQualityService.submitQualityResult(id, passed, score, description, reportUrl);
```

`ProductQualityServiceImpl.submitQualityResult`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:70`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductQualityServiceImpl.submitQualityResult），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 148. `GET /api/admin/erp/product-quality/product/{productId}/history` — 查询商品质检历史：获取商品的所有历史质检记录

- **接口标识**：`GET /api/admin/erp/product-quality/product/{productId}/history`（Controller：`ProductQualityController.getProductHistory`，`src/main/java/com/petshop/controller/erp/ProductQualityController.java:99`；方法头行 `101`）
- **模块/用途**：`erp`；查询商品质检历史：获取商品的所有历史质检记录
- **返回类型**：`ApiResponse<List<ProductQuality>>`

**主要调用链**

- `ProductQualityController.getProductHistory`（`src/main/java/com/petshop/controller/erp/ProductQualityController.java:101`）
  - `ProductQualityServiceImpl.getProductQualityHistory`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductQualityServiceImpl.getProductQualityHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 103 行）：`return productQualityService.getProductQualityHistory(productId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productQualityService.getProductQualityHistory(productId);
```

`ProductQualityServiceImpl.getProductQualityHistory`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:40`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductQualityServiceImpl.getProductQualityHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 149. `GET /api/admin/erp/product-quality/statistics` — 统计质检数据：统计商品质检数据

- **接口标识**：`GET /api/admin/erp/product-quality/statistics`（Controller：`ProductQualityController.getStatistics`，`src/main/java/com/petshop/controller/erp/ProductQualityController.java:109`；方法头行 `111`）
- **模块/用途**：`erp`；统计质检数据：统计商品质检数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ProductQualityController.getStatistics`（`src/main/java/com/petshop/controller/erp/ProductQualityController.java:111`）
  - `ProductQualityServiceImpl.getQualityStatistics`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:75`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductQualityServiceImpl.getQualityStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 113 行）：`return productQualityService.getQualityStatistics(productId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productQualityService.getQualityStatistics(productId);
```

`ProductQualityServiceImpl.getQualityStatistics`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:75`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductQualityServiceImpl.getQualityStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 150. `GET /api/admin/erp/product-quality/unqualified` — 查询不合格商品列表：获取所有质检不合格的商品

- **接口标识**：`GET /api/admin/erp/product-quality/unqualified`（Controller：`ProductQualityController.getUnqualifiedProducts`，`src/main/java/com/petshop/controller/erp/ProductQualityController.java:119`；方法头行 `121`）
- **模块/用途**：`erp`；查询不合格商品列表：获取所有质检不合格的商品
- **返回类型**：`ApiResponse<List<ProductQuality>>`

**主要调用链**

- `ProductQualityController.getUnqualifiedProducts`（`src/main/java/com/petshop/controller/erp/ProductQualityController.java:121`）
  - `ProductQualityServiceImpl.getUnqualifiedProducts`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:80`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ProductQualityServiceImpl.getUnqualifiedProducts`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 122 行）：`return productQualityService.getUnqualifiedProducts();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return productQualityService.getUnqualifiedProducts();
```

`ProductQualityServiceImpl.getUnqualifiedProducts`（`src/main/java/com/petshop/service/erp/product/impl/ProductQualityServiceImpl.java:80`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ProductQualityServiceImpl.getUnqualifiedProducts），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 151. `GET /api/merchant/erp/purchase/supplier/page` — 分页查询供应商列表

- **接口标识**：`GET /api/merchant/erp/purchase/supplier/page`（Controller：`PurchaseController.getSupplierPage`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:39`；方法头行 `40`）
- **模块/用途**：`erp`；分页查询供应商列表
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `PurchaseController.getSupplierPage`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:40`）
  - `SupplierServiceImpl.getSupplierPage`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierServiceImpl.getSupplierPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 47 行）：`return supplierService.getSupplierPage(merchantId, keyword, type, status, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierService.getSupplierPage(merchantId, keyword, type, status, pageNum, pageSize);
```

`SupplierServiceImpl.getSupplierPage`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:20`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierServiceImpl.getSupplierPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 152. `GET /api/merchant/erp/purchase/supplier/{id}` — 查询供应商详情

- **接口标识**：`GET /api/merchant/erp/purchase/supplier/{id}`（Controller：`PurchaseController.getSupplierDetail`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:53`；方法头行 `54`）
- **模块/用途**：`erp`；查询供应商详情
- **返回类型**：`ApiResponse<Supplier>`

**主要调用链**

- `PurchaseController.getSupplierDetail`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:54`）
  - `SupplierServiceImpl.getSupplierDetail`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:27`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierServiceImpl.getSupplierDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 55 行）：`return supplierService.getSupplierDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierService.getSupplierDetail(id);
```

`SupplierServiceImpl.getSupplierDetail`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:27`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierServiceImpl.getSupplierDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 153. `POST /api/merchant/erp/purchase/supplier/create` — 创建供应商

- **接口标识**：`POST /api/merchant/erp/purchase/supplier/create`（Controller：`PurchaseController.createSupplier`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:61`；方法头行 `62`）
- **模块/用途**：`erp`；创建供应商
- **返回类型**：`ApiResponse<Supplier>`

**主要调用链**

- `PurchaseController.createSupplier`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:62`）
  - `SupplierServiceImpl.createSupplier`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:32`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierServiceImpl.createSupplier`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 63 行）：`return supplierService.createSupplier(supplier);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierService.createSupplier(supplier);
```

`SupplierServiceImpl.createSupplier`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:32`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierServiceImpl.createSupplier），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 154. `PUT /api/merchant/erp/purchase/supplier/update` — 更新供应商

- **接口标识**：`PUT /api/merchant/erp/purchase/supplier/update`（Controller：`PurchaseController.updateSupplier`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:69`；方法头行 `70`）
- **模块/用途**：`erp`；更新供应商
- **返回类型**：`ApiResponse<Supplier>`

**主要调用链**

- `PurchaseController.updateSupplier`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:70`）
  - `SupplierServiceImpl.updateSupplier`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierServiceImpl.updateSupplier`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 71 行）：`return supplierService.updateSupplier(supplier);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierService.updateSupplier(supplier);
```

`SupplierServiceImpl.updateSupplier`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:37`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierServiceImpl.updateSupplier），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 155. `DELETE /api/merchant/erp/purchase/supplier/{id}` — 删除供应商

- **接口标识**：`DELETE /api/merchant/erp/purchase/supplier/{id}`（Controller：`PurchaseController.deleteSupplier`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:77`；方法头行 `78`）
- **模块/用途**：`erp`；删除供应商
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PurchaseController.deleteSupplier`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:78`）
  - `SupplierServiceImpl.deleteSupplier`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierServiceImpl.deleteSupplier`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return supplierService.deleteSupplier(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierService.deleteSupplier(id);
```

`SupplierServiceImpl.deleteSupplier`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:42`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierServiceImpl.deleteSupplier），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 156. `POST /api/merchant/erp/purchase/supplier/{id}/audit` — 审核供应商

- **接口标识**：`POST /api/merchant/erp/purchase/supplier/{id}/audit`（Controller：`PurchaseController.auditSupplier`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:85`；方法头行 `86`）
- **模块/用途**：`erp`；审核供应商
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PurchaseController.auditSupplier`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:86`）
  - `SupplierServiceImpl.auditSupplier`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierServiceImpl.auditSupplier`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 90 行）：`return supplierService.auditSupplier(id, approved, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierService.auditSupplier(id, approved, opinion);
```

`SupplierServiceImpl.auditSupplier`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:47`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierServiceImpl.auditSupplier），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 157. `GET /api/merchant/erp/purchase/supplier/pending` — 查询待审核供应商

- **接口标识**：`GET /api/merchant/erp/purchase/supplier/pending`（Controller：`PurchaseController.getPendingSuppliers`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:96`；方法头行 `97`）
- **模块/用途**：`erp`；查询待审核供应商
- **返回类型**：`ApiResponse<List<Supplier>>`

**主要调用链**

- `PurchaseController.getPendingSuppliers`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:97`）
  - `SupplierServiceImpl.getPendingSuppliers`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:52`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierServiceImpl.getPendingSuppliers`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 98 行）：`return supplierService.getPendingSuppliers(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierService.getPendingSuppliers(merchantId);
```

`SupplierServiceImpl.getPendingSuppliers`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:52`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierServiceImpl.getPendingSuppliers），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 158. `GET /api/merchant/erp/purchase/supplier/priority` — 查询优先供应商

- **接口标识**：`GET /api/merchant/erp/purchase/supplier/priority`（Controller：`PurchaseController.getPrioritySuppliers`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:104`；方法头行 `105`）
- **模块/用途**：`erp`；查询优先供应商
- **返回类型**：`ApiResponse<List<Supplier>>`

**主要调用链**

- `PurchaseController.getPrioritySuppliers`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:105`）
  - `SupplierServiceImpl.getPrioritySuppliers`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:57`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierServiceImpl.getPrioritySuppliers`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 106 行）：`return supplierService.getPrioritySuppliers(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierService.getPrioritySuppliers(merchantId);
```

`SupplierServiceImpl.getPrioritySuppliers`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:57`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierServiceImpl.getPrioritySuppliers），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 159. `GET /api/merchant/erp/purchase/supplier/search` — 搜索供应商

- **接口标识**：`GET /api/merchant/erp/purchase/supplier/search`（Controller：`PurchaseController.searchSuppliers`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:112`；方法头行 `113`）
- **模块/用途**：`erp`；搜索供应商
- **返回类型**：`ApiResponse<List<Supplier>>`

**主要调用链**

- `PurchaseController.searchSuppliers`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:113`）
  - `SupplierServiceImpl.searchSuppliers`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:62`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierServiceImpl.searchSuppliers`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 116 行）：`return supplierService.searchSuppliers(merchantId, keyword);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierService.searchSuppliers(merchantId, keyword);
```

`SupplierServiceImpl.searchSuppliers`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierServiceImpl.java:62`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierServiceImpl.searchSuppliers），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 160. `GET /api/merchant/erp/purchase/order/page` — 分页查询采购订单列表

- **接口标识**：`GET /api/merchant/erp/purchase/order/page`（Controller：`PurchaseController.getPurchaseOrderPage`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:124`；方法头行 `125`）
- **模块/用途**：`erp`；分页查询采购订单列表
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `PurchaseController.getPurchaseOrderPage`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:125`）
  - `PurchaseOrderServiceImpl.getPurchaseOrderPage`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:22`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchaseOrderServiceImpl.getPurchaseOrderPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 134 行）：`return purchaseOrderService.getPurchaseOrderPage(merchantId, orderNo, supplierId, status, startDate, endDate, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchaseOrderService.getPurchaseOrderPage(merchantId, orderNo, supplierId, status,
                startDate, endDate, pageNum, pageSize);
```

`PurchaseOrderServiceImpl.getPurchaseOrderPage`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:22`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchaseOrderServiceImpl.getPurchaseOrderPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 161. `GET /api/merchant/erp/purchase/order/{id}` — 查询采购订单详情

- **接口标识**：`GET /api/merchant/erp/purchase/order/{id}`（Controller：`PurchaseController.getPurchaseOrderDetail`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:141`；方法头行 `142`）
- **模块/用途**：`erp`；查询采购订单详情
- **返回类型**：`ApiResponse<PurchaseOrder>`

**主要调用链**

- `PurchaseController.getPurchaseOrderDetail`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:142`）
  - `PurchaseOrderServiceImpl.getPurchaseOrderDetail`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchaseOrderServiceImpl.getPurchaseOrderDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 143 行）：`return purchaseOrderService.getPurchaseOrderDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchaseOrderService.getPurchaseOrderDetail(id);
```

`PurchaseOrderServiceImpl.getPurchaseOrderDetail`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:30`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchaseOrderServiceImpl.getPurchaseOrderDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 162. `POST /api/merchant/erp/purchase/order/create` — 创建采购订单

- **接口标识**：`POST /api/merchant/erp/purchase/order/create`（Controller：`PurchaseController.createPurchaseOrder`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:149`；方法头行 `150`）
- **模块/用途**：`erp`；创建采购订单
- **返回类型**：`ApiResponse<PurchaseOrder>`

**主要调用链**

- `PurchaseController.createPurchaseOrder`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:150`）
  - `PurchaseOrderServiceImpl.createPurchaseOrder`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchaseOrderServiceImpl.createPurchaseOrder`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 151 行）：`return purchaseOrderService.createPurchaseOrder(purchaseOrder);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchaseOrderService.createPurchaseOrder(purchaseOrder);
```

`PurchaseOrderServiceImpl.createPurchaseOrder`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:35`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchaseOrderServiceImpl.createPurchaseOrder），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 163. `PUT /api/merchant/erp/purchase/order/update` — 更新采购订单

- **接口标识**：`PUT /api/merchant/erp/purchase/order/update`（Controller：`PurchaseController.updatePurchaseOrder`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:157`；方法头行 `158`）
- **模块/用途**：`erp`；更新采购订单
- **返回类型**：`ApiResponse<PurchaseOrder>`

**主要调用链**

- `PurchaseController.updatePurchaseOrder`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:158`）
  - `PurchaseOrderServiceImpl.updatePurchaseOrder`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchaseOrderServiceImpl.updatePurchaseOrder`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 159 行）：`return purchaseOrderService.updatePurchaseOrder(purchaseOrder);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchaseOrderService.updatePurchaseOrder(purchaseOrder);
```

`PurchaseOrderServiceImpl.updatePurchaseOrder`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:40`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchaseOrderServiceImpl.updatePurchaseOrder），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 164. `POST /api/merchant/erp/purchase/order/{id}/cancel` — 取消采购订单

- **接口标识**：`POST /api/merchant/erp/purchase/order/{id}/cancel`（Controller：`PurchaseController.cancelPurchaseOrder`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:165`；方法头行 `166`）
- **模块/用途**：`erp`；取消采购订单
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PurchaseController.cancelPurchaseOrder`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:166`）
  - `PurchaseOrderServiceImpl.cancelPurchaseOrder`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:45`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchaseOrderServiceImpl.cancelPurchaseOrder`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 169 行）：`return purchaseOrderService.cancelPurchaseOrder(id, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchaseOrderService.cancelPurchaseOrder(id, reason);
```

`PurchaseOrderServiceImpl.cancelPurchaseOrder`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:45`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchaseOrderServiceImpl.cancelPurchaseOrder），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 165. `POST /api/merchant/erp/purchase/order/{id}/audit` — 审核采购订单

- **接口标识**：`POST /api/merchant/erp/purchase/order/{id}/audit`（Controller：`PurchaseController.auditPurchaseOrder`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:175`；方法头行 `176`）
- **模块/用途**：`erp`；审核采购订单
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PurchaseController.auditPurchaseOrder`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:176`）
  - `PurchaseOrderServiceImpl.auditPurchaseOrder`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:50`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchaseOrderServiceImpl.auditPurchaseOrder`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 180 行）：`return purchaseOrderService.auditPurchaseOrder(id, approved, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchaseOrderService.auditPurchaseOrder(id, approved, opinion);
```

`PurchaseOrderServiceImpl.auditPurchaseOrder`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:50`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchaseOrderServiceImpl.auditPurchaseOrder），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 166. `POST /api/merchant/erp/purchase/order/{id}/confirm-receipt` — 确认收货

- **接口标识**：`POST /api/merchant/erp/purchase/order/{id}/confirm-receipt`（Controller：`PurchaseController.confirmReceipt`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:186`；方法头行 `187`）
- **模块/用途**：`erp`；确认收货
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PurchaseController.confirmReceipt`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:187`）
  - `PurchaseOrderServiceImpl.confirmReceipt`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:55`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchaseOrderServiceImpl.confirmReceipt`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 191 行）：`return purchaseOrderService.confirmReceipt(id, quantity, quality);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchaseOrderService.confirmReceipt(id, quantity, quality);
```

`PurchaseOrderServiceImpl.confirmReceipt`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:55`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchaseOrderServiceImpl.confirmReceipt），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 167. `POST /api/merchant/erp/purchase/order/{id}/apply-refund` — 申请退款

- **接口标识**：`POST /api/merchant/erp/purchase/order/{id}/apply-refund`（Controller：`PurchaseController.applyRefund`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:197`；方法头行 `198`）
- **模块/用途**：`erp`；申请退款
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PurchaseController.applyRefund`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:198`）
  - `PurchaseOrderServiceImpl.applyRefund`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:60`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchaseOrderServiceImpl.applyRefund`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 202 行）：`return purchaseOrderService.applyRefund(id, reason, amount);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchaseOrderService.applyRefund(id, reason, amount);
```

`PurchaseOrderServiceImpl.applyRefund`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:60`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchaseOrderServiceImpl.applyRefund），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 168. `GET /api/merchant/erp/purchase/order/pending` — 查询待审核采购订单

- **接口标识**：`GET /api/merchant/erp/purchase/order/pending`（Controller：`PurchaseController.getPendingPurchaseOrders`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:208`；方法头行 `209`）
- **模块/用途**：`erp`；查询待审核采购订单
- **返回类型**：`ApiResponse<List<PurchaseOrder>>`

**主要调用链**

- `PurchaseController.getPendingPurchaseOrders`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:209`）
  - `PurchaseOrderServiceImpl.getPendingPurchaseOrders`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:65`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchaseOrderServiceImpl.getPendingPurchaseOrders`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 210 行）：`return purchaseOrderService.getPendingPurchaseOrders(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchaseOrderService.getPendingPurchaseOrders(merchantId);
```

`PurchaseOrderServiceImpl.getPendingPurchaseOrders`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:65`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchaseOrderServiceImpl.getPendingPurchaseOrders），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 169. `GET /api/merchant/erp/purchase/order/statistics` — 查询采购订单统计

- **接口标识**：`GET /api/merchant/erp/purchase/order/statistics`（Controller：`PurchaseController.getPurchaseOrderStatistics`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:216`；方法头行 `217`）
- **模块/用途**：`erp`；查询采购订单统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `PurchaseController.getPurchaseOrderStatistics`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:217`）
  - `PurchaseOrderServiceImpl.getPurchaseOrderStatistics`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:70`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchaseOrderServiceImpl.getPurchaseOrderStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 221 行）：`return purchaseOrderService.getPurchaseOrderStatistics(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchaseOrderService.getPurchaseOrderStatistics(merchantId, startDate, endDate);
```

`PurchaseOrderServiceImpl.getPurchaseOrderStatistics`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchaseOrderServiceImpl.java:70`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchaseOrderServiceImpl.getPurchaseOrderStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 170. `POST /api/merchant/erp/purchase/plan/create` — 创建采购计划

- **接口标识**：`POST /api/merchant/erp/purchase/plan/create`（Controller：`PurchaseController.createPurchasePlan`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:229`；方法头行 `230`）
- **模块/用途**：`erp`；创建采购计划
- **返回类型**：`ApiResponse<PurchasePlan>`

**主要调用链**

- `PurchaseController.createPurchasePlan`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:230`）
  - `PurchasePlanServiceImpl.createPurchasePlan`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchasePlanServiceImpl.createPurchasePlan`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 231 行）：`return purchasePlanService.createPurchasePlan(purchasePlan);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchasePlanService.createPurchasePlan(purchasePlan);
```

`PurchasePlanServiceImpl.createPurchasePlan`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchasePlanServiceImpl.createPurchasePlan），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 171. `PUT /api/merchant/erp/purchase/plan/update` — 更新采购计划

- **接口标识**：`PUT /api/merchant/erp/purchase/plan/update`（Controller：`PurchaseController.updatePurchasePlan`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:237`；方法头行 `238`）
- **模块/用途**：`erp`；更新采购计划
- **返回类型**：`ApiResponse<PurchasePlan>`

**主要调用链**

- `PurchaseController.updatePurchasePlan`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:238`）
  - `PurchasePlanServiceImpl.updatePurchasePlan`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchasePlanServiceImpl.updatePurchasePlan`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 239 行）：`return purchasePlanService.updatePurchasePlan(purchasePlan);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchasePlanService.updatePurchasePlan(purchasePlan);
```

`PurchasePlanServiceImpl.updatePurchasePlan`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchasePlanServiceImpl.updatePurchasePlan），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 172. `DELETE /api/merchant/erp/purchase/plan/{id}` — 删除采购计划

- **接口标识**：`DELETE /api/merchant/erp/purchase/plan/{id}`（Controller：`PurchaseController.deletePurchasePlan`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:245`；方法头行 `246`）
- **模块/用途**：`erp`；删除采购计划
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PurchaseController.deletePurchasePlan`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:246`）
  - `PurchasePlanServiceImpl.deletePurchasePlan`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchasePlanServiceImpl.deletePurchasePlan`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 247 行）：`return purchasePlanService.deletePurchasePlan(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchasePlanService.deletePurchasePlan(id);
```

`PurchasePlanServiceImpl.deletePurchasePlan`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchasePlanServiceImpl.deletePurchasePlan），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 173. `GET /api/merchant/erp/purchase/plan/list` — 查询采购计划列表

- **接口标识**：`GET /api/merchant/erp/purchase/plan/list`（Controller：`PurchaseController.getPurchasePlanList`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:253`；方法头行 `254`）
- **模块/用途**：`erp`；查询采购计划列表
- **返回类型**：`ApiResponse<List<PurchasePlan>>`

**主要调用链**

- `PurchaseController.getPurchasePlanList`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:254`）
  - `PurchasePlanServiceImpl.getPurchasePlanList`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchasePlanServiceImpl.getPurchasePlanList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 259 行）：`return purchasePlanService.getPurchasePlanList(merchantId, status, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchasePlanService.getPurchasePlanList(merchantId, status, startDate, endDate);
```

`PurchasePlanServiceImpl.getPurchasePlanList`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchasePlanServiceImpl.getPurchasePlanList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 174. `GET /api/merchant/erp/purchase/plan/{id}` — 查询采购计划详情

- **接口标识**：`GET /api/merchant/erp/purchase/plan/{id}`（Controller：`PurchaseController.getPurchasePlanDetail`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:265`；方法头行 `266`）
- **模块/用途**：`erp`；查询采购计划详情
- **返回类型**：`ApiResponse<PurchasePlan>`

**主要调用链**

- `PurchaseController.getPurchasePlanDetail`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:266`）
  - `PurchasePlanServiceImpl.getPurchasePlanDetail`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchasePlanServiceImpl.getPurchasePlanDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 267 行）：`return purchasePlanService.getPurchasePlanDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchasePlanService.getPurchasePlanDetail(id);
```

`PurchasePlanServiceImpl.getPurchasePlanDetail`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:42`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchasePlanServiceImpl.getPurchasePlanDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 175. `GET /api/merchant/erp/purchase/plan/suggestions` — 生成采购建议

- **接口标识**：`GET /api/merchant/erp/purchase/plan/suggestions`（Controller：`PurchaseController.generatePurchaseSuggestions`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:273`；方法头行 `274`）
- **模块/用途**：`erp`；生成采购建议
- **返回类型**：`ApiResponse<List<PurchasePlan>>`

**主要调用链**

- `PurchaseController.generatePurchaseSuggestions`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:274`）
  - `PurchasePlanServiceImpl.generatePurchaseSuggestions`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchasePlanServiceImpl.generatePurchaseSuggestions`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 275 行）：`return purchasePlanService.generatePurchaseSuggestions(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchasePlanService.generatePurchaseSuggestions(merchantId);
```

`PurchasePlanServiceImpl.generatePurchaseSuggestions`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:47`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchasePlanServiceImpl.generatePurchaseSuggestions），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 176. `POST /api/merchant/erp/purchase/plan/{id}/audit` — 审核采购计划

- **接口标识**：`POST /api/merchant/erp/purchase/plan/{id}/audit`（Controller：`PurchaseController.auditPurchasePlan`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:281`；方法头行 `282`）
- **模块/用途**：`erp`；审核采购计划
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PurchaseController.auditPurchasePlan`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:282`）
  - `PurchasePlanServiceImpl.auditPurchasePlan`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:52`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchasePlanServiceImpl.auditPurchasePlan`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 286 行）：`return purchasePlanService.auditPurchasePlan(id, approved, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchasePlanService.auditPurchasePlan(id, approved, opinion);
```

`PurchasePlanServiceImpl.auditPurchasePlan`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:52`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchasePlanServiceImpl.auditPurchasePlan），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 177. `POST /api/merchant/erp/purchase/plan/{id}/execute` — 执行采购计划

- **接口标识**：`POST /api/merchant/erp/purchase/plan/{id}/execute`（Controller：`PurchaseController.executePurchasePlan`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:292`；方法头行 `293`）
- **模块/用途**：`erp`；执行采购计划
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PurchaseController.executePurchasePlan`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:293`）
  - `PurchasePlanServiceImpl.executePurchasePlan`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:57`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchasePlanServiceImpl.executePurchasePlan`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 294 行）：`return purchasePlanService.executePurchasePlan(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchasePlanService.executePurchasePlan(id);
```

`PurchasePlanServiceImpl.executePurchasePlan`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:57`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchasePlanServiceImpl.executePurchasePlan），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 178. `POST /api/merchant/erp/purchase/plan/{id}/cancel` — 取消采购计划

- **接口标识**：`POST /api/merchant/erp/purchase/plan/{id}/cancel`（Controller：`PurchaseController.cancelPurchasePlan`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:300`；方法头行 `301`）
- **模块/用途**：`erp`；取消采购计划
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PurchaseController.cancelPurchasePlan`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:301`）
  - `PurchasePlanServiceImpl.cancelPurchasePlan`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:62`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`PurchasePlanServiceImpl.cancelPurchasePlan`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 304 行）：`return purchasePlanService.cancelPurchasePlan(id, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return purchasePlanService.cancelPurchasePlan(id, reason);
```

`PurchasePlanServiceImpl.cancelPurchasePlan`（`src/main/java/com/petshop/service/erp/purchase/impl/PurchasePlanServiceImpl.java:62`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（PurchasePlanServiceImpl.cancelPurchasePlan），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 179. `POST /api/merchant/erp/purchase/evaluation/create` — 创建供应商评价

- **接口标识**：`POST /api/merchant/erp/purchase/evaluation/create`（Controller：`PurchaseController.createEvaluation`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:312`；方法头行 `313`）
- **模块/用途**：`erp`；创建供应商评价
- **返回类型**：`ApiResponse<SupplierEvaluation>`

**主要调用链**

- `PurchaseController.createEvaluation`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:313`）
  - `SupplierEvaluationServiceImpl.createEvaluation`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierEvaluationServiceImpl.createEvaluation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 314 行）：`return supplierEvaluationService.createEvaluation(evaluation);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierEvaluationService.createEvaluation(evaluation);
```

`SupplierEvaluationServiceImpl.createEvaluation`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierEvaluationServiceImpl.createEvaluation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 180. `PUT /api/merchant/erp/purchase/evaluation/update` — 更新供应商评价

- **接口标识**：`PUT /api/merchant/erp/purchase/evaluation/update`（Controller：`PurchaseController.updateEvaluation`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:320`；方法头行 `321`）
- **模块/用途**：`erp`；更新供应商评价
- **返回类型**：`ApiResponse<SupplierEvaluation>`

**主要调用链**

- `PurchaseController.updateEvaluation`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:321`）
  - `SupplierEvaluationServiceImpl.updateEvaluation`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierEvaluationServiceImpl.updateEvaluation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 322 行）：`return supplierEvaluationService.updateEvaluation(evaluation);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierEvaluationService.updateEvaluation(evaluation);
```

`SupplierEvaluationServiceImpl.updateEvaluation`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierEvaluationServiceImpl.updateEvaluation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 181. `GET /api/merchant/erp/purchase/evaluation/list` — 查询供应商评价列表

- **接口标识**：`GET /api/merchant/erp/purchase/evaluation/list`（Controller：`PurchaseController.getEvaluationList`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:328`；方法头行 `329`）
- **模块/用途**：`erp`；查询供应商评价列表
- **返回类型**：`ApiResponse<List<SupplierEvaluation>>`

**主要调用链**

- `PurchaseController.getEvaluationList`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:329`）
  - `SupplierEvaluationServiceImpl.getEvaluationList`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierEvaluationServiceImpl.getEvaluationList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 334 行）：`return supplierEvaluationService.getEvaluationList(merchantId, supplierId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierEvaluationService.getEvaluationList(merchantId, supplierId, startDate, endDate);
```

`SupplierEvaluationServiceImpl.getEvaluationList`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierEvaluationServiceImpl.getEvaluationList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 182. `GET /api/merchant/erp/purchase/evaluation/{id}` — 查询供应商评价详情

- **接口标识**：`GET /api/merchant/erp/purchase/evaluation/{id}`（Controller：`PurchaseController.getEvaluationDetail`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:340`；方法头行 `341`）
- **模块/用途**：`erp`；查询供应商评价详情
- **返回类型**：`ApiResponse<SupplierEvaluation>`

**主要调用链**

- `PurchaseController.getEvaluationDetail`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:341`）
  - `SupplierEvaluationServiceImpl.getEvaluationDetail`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:37`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierEvaluationServiceImpl.getEvaluationDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 342 行）：`return supplierEvaluationService.getEvaluationDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierEvaluationService.getEvaluationDetail(id);
```

`SupplierEvaluationServiceImpl.getEvaluationDetail`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:37`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierEvaluationServiceImpl.getEvaluationDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 183. `GET /api/merchant/erp/purchase/evaluation/supplier-score` — 查询供应商综合评分

- **接口标识**：`GET /api/merchant/erp/purchase/evaluation/supplier-score`（Controller：`PurchaseController.getSupplierTotalScore`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:348`；方法头行 `349`）
- **模块/用途**：`erp`；查询供应商综合评分
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `PurchaseController.getSupplierTotalScore`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:349`）
  - `SupplierEvaluationServiceImpl.getSupplierTotalScore`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:42`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierEvaluationServiceImpl.getSupplierTotalScore`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 352 行）：`return supplierEvaluationService.getSupplierTotalScore(merchantId, supplierId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierEvaluationService.getSupplierTotalScore(merchantId, supplierId);
```

`SupplierEvaluationServiceImpl.getSupplierTotalScore`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:42`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierEvaluationServiceImpl.getSupplierTotalScore），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 184. `GET /api/merchant/erp/purchase/evaluation/supplier-level` — 计算供应商评级

- **接口标识**：`GET /api/merchant/erp/purchase/evaluation/supplier-level`（Controller：`PurchaseController.calculateSupplierLevel`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:358`；方法头行 `359`）
- **模块/用途**：`erp`；计算供应商评级
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `PurchaseController.calculateSupplierLevel`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:359`）
  - `SupplierEvaluationServiceImpl.calculateSupplierLevel`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:47`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierEvaluationServiceImpl.calculateSupplierLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 362 行）：`return supplierEvaluationService.calculateSupplierLevel(merchantId, supplierId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierEvaluationService.calculateSupplierLevel(merchantId, supplierId);
```

`SupplierEvaluationServiceImpl.calculateSupplierLevel`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:47`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierEvaluationServiceImpl.calculateSupplierLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 185. `GET /api/merchant/erp/purchase/evaluation/statistics` — 查询供应商评价统计

- **接口标识**：`GET /api/merchant/erp/purchase/evaluation/statistics`（Controller：`PurchaseController.getEvaluationStatistics`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:368`；方法头行 `369`）
- **模块/用途**：`erp`；查询供应商评价统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `PurchaseController.getEvaluationStatistics`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:369`）
  - `SupplierEvaluationServiceImpl.getEvaluationStatistics`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:52`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierEvaluationServiceImpl.getEvaluationStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 370 行）：`return supplierEvaluationService.getEvaluationStatistics(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierEvaluationService.getEvaluationStatistics(merchantId);
```

`SupplierEvaluationServiceImpl.getEvaluationStatistics`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:52`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierEvaluationServiceImpl.getEvaluationStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 186. `POST /api/merchant/erp/purchase/evaluation/batch` — 批量评价供应商

- **接口标识**：`POST /api/merchant/erp/purchase/evaluation/batch`（Controller：`PurchaseController.batchEvaluate`，`src/main/java/com/petshop/controller/erp/PurchaseController.java:376`；方法头行 `377`）
- **模块/用途**：`erp`；批量评价供应商
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `PurchaseController.batchEvaluate`（`src/main/java/com/petshop/controller/erp/PurchaseController.java:377`）
  - `SupplierEvaluationServiceImpl.batchEvaluate`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:57`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SupplierEvaluationServiceImpl.batchEvaluate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 378 行）：`return supplierEvaluationService.batchEvaluate(evaluations);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return supplierEvaluationService.batchEvaluate(evaluations);
```

`SupplierEvaluationServiceImpl.batchEvaluate`（`src/main/java/com/petshop/service/erp/purchase/impl/SupplierEvaluationServiceImpl.java:57`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SupplierEvaluationServiceImpl.batchEvaluate），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 187. `GET /api/admin/erp/refund-management/list` — 分页查询退款列表：支持按订单 ID、退款状态、退款类型筛选

- **接口标识**：`GET /api/admin/erp/refund-management/list`（Controller：`RefundManagementController.getList`，`src/main/java/com/petshop/controller/erp/RefundManagementController.java:25`；方法头行 `27`）
- **模块/用途**：`erp`；分页查询退款列表：支持按订单 ID、退款状态、退款类型筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `RefundManagementController.getList`（`src/main/java/com/petshop/controller/erp/RefundManagementController.java:27`）
  - `RefundManagementServiceImpl.getRefundPage`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RefundManagementController.getList` → `RefundManagementServiceImpl.getRefundPage` [金融]（RefundManagementController:33）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RefundManagementServiceImpl.getRefundPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 33 行）：`return refundManagementService.getRefundPage(orderId, refundStatus, refundType, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return refundManagementService.getRefundPage(orderId, refundStatus, refundType, pageNum, pageSize);
```

`RefundManagementServiceImpl.getRefundPage`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RefundManagementServiceImpl.getRefundPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 188. `GET /api/admin/erp/refund-management/{id}` — 查询退款详情：根据退款 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/refund-management/{id}`（Controller：`RefundManagementController.getDetail`，`src/main/java/com/petshop/controller/erp/RefundManagementController.java:36`；方法头行 `38`）
- **模块/用途**：`erp`；查询退款详情：根据退款 ID 查询详细信息
- **返回类型**：`ApiResponse<RefundManagement>`

**主要调用链**

- `RefundManagementController.getDetail`（`src/main/java/com/petshop/controller/erp/RefundManagementController.java:38`）
  - `RefundManagementServiceImpl.getRefundDetail`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RefundManagementController.getDetail` → `RefundManagementServiceImpl.getRefundDetail` [金融]（RefundManagementController:40）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RefundManagementServiceImpl.getRefundDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 40 行）：`return refundManagementService.getRefundDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return refundManagementService.getRefundDetail(id);
```

`RefundManagementServiceImpl.getRefundDetail`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RefundManagementServiceImpl.getRefundDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 189. `POST /api/admin/erp/refund-management/create` — 创建退款记录：新增退款申请

- **接口标识**：`POST /api/admin/erp/refund-management/create`（Controller：`RefundManagementController.create`，`src/main/java/com/petshop/controller/erp/RefundManagementController.java:43`；方法头行 `45`）
- **模块/用途**：`erp`；创建退款记录：新增退款申请
- **返回类型**：`ApiResponse<RefundManagement>`

**主要调用链**

- `RefundManagementController.create`（`src/main/java/com/petshop/controller/erp/RefundManagementController.java:45`）
  - `RefundManagementServiceImpl.createRefund`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RefundManagementController.create` → `RefundManagementServiceImpl.createRefund` [金融]（RefundManagementController:47）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RefundManagementServiceImpl.createRefund`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 47 行）：`return refundManagementService.createRefund(refundManagement);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return refundManagementService.createRefund(refundManagement);
```

`RefundManagementServiceImpl.createRefund`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RefundManagementServiceImpl.createRefund），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 190. `PUT /api/admin/erp/refund-management/update` — 更新退款记录：修改退款管理信息

- **接口标识**：`PUT /api/admin/erp/refund-management/update`（Controller：`RefundManagementController.update`，`src/main/java/com/petshop/controller/erp/RefundManagementController.java:50`；方法头行 `52`）
- **模块/用途**：`erp`；更新退款记录：修改退款管理信息
- **返回类型**：`ApiResponse<RefundManagement>`

**主要调用链**

- `RefundManagementController.update`（`src/main/java/com/petshop/controller/erp/RefundManagementController.java:52`）
  - `BaseMapper.updateById` **[UPDATE]** 表 `erp_refund_management`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/controller/erp/RefundManagementController.java:52（BaseMapper 内置方法）`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `erp_refund_management`（`BaseMapper.updateById`，字段：未在本调用链发现目标对象字段级白名单；按入参实体非空字段更新）
- **关联数据表**：`erp_refund_management`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：有，写入其他模块/共享层表：`erp_refund_management`（金融）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `erp_refund_management`：可写字段/赋值 [未在本调用链发现目标对象字段级白名单；按入参实体非空字段更新]（入参实体直接提交）；`BaseMapper.updateById`，条件 `主键 id = 入参`。
  - 跨模块状态变化：写入其他模块/共享层的表：`erp_refund_management`（金融）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `RefundManagementController.update:54` → `BaseMapper.updateById` **UPDATE** `erp_refund_management`；字段：未在本调用链发现目标对象字段级白名单；按入参实体非空字段更新（入参实体直接提交）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 55 行）：`return ApiResponse.success(updated);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        RefundManagement updated = refundManagementService.updateById(refundManagement) ? refundManagement : null;
        return ApiResponse.success(updated);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 191. `DELETE /api/admin/erp/refund-management/{id}` — 删除退款记录：删除指定的退款记录

- **接口标识**：`DELETE /api/admin/erp/refund-management/{id}`（Controller：`RefundManagementController.delete`，`src/main/java/com/petshop/controller/erp/RefundManagementController.java:58`；方法头行 `60`）
- **模块/用途**：`erp`；删除退款记录：删除指定的退款记录
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `RefundManagementController.delete`（`src/main/java/com/petshop/controller/erp/RefundManagementController.java:60`）
  - `BaseMapper.deleteById` **[DELETE]** 表 `erp_refund_management`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/erp/RefundManagementController.java:60）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：`DELETE` `erp_refund_management`（`BaseMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`erp_refund_management`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：有，写入其他模块/共享层表：`erp_refund_management`（金融）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `erp_refund_management`：物理删除（未发现 @TableLogic）；`BaseMapper.deleteById`。
  - 跨模块状态变化：写入其他模块/共享层的表：`erp_refund_management`（金融）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `RefundManagementController.delete:62` → `BaseMapper.deleteById` **DELETE** `erp_refund_management`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 63 行）：`return ApiResponse.success(removed ? "删除成功" : "删除失败");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        boolean removed = refundManagementService.removeById(id);
        return ApiResponse.success(removed ? "删除成功" : "删除失败");
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 192. `PUT /api/admin/erp/refund-management/{id}/approve` — 审核通过退款：审核通过退款申请

- **接口标识**：`PUT /api/admin/erp/refund-management/{id}/approve`（Controller：`RefundManagementController.approve`，`src/main/java/com/petshop/controller/erp/RefundManagementController.java:66`；方法头行 `68`）
- **模块/用途**：`erp`；审核通过退款：审核通过退款申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `RefundManagementController.approve`（`src/main/java/com/petshop/controller/erp/RefundManagementController.java:68`）
  - `RefundManagementServiceImpl.auditRefund`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RefundManagementController.approve` → `RefundManagementServiceImpl.auditRefund` [金融]（RefundManagementController:71）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RefundManagementServiceImpl.auditRefund`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 71 行）：`return refundManagementService.auditRefund(id, true, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return refundManagementService.auditRefund(id, true, opinion);
```

`RefundManagementServiceImpl.auditRefund`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RefundManagementServiceImpl.auditRefund），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 193. `PUT /api/admin/erp/refund-management/{id}/reject` — 审核拒绝退款：审核驳回退款申请

- **接口标识**：`PUT /api/admin/erp/refund-management/{id}/reject`（Controller：`RefundManagementController.reject`，`src/main/java/com/petshop/controller/erp/RefundManagementController.java:74`；方法头行 `76`）
- **模块/用途**：`erp`；审核拒绝退款：审核驳回退款申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `RefundManagementController.reject`（`src/main/java/com/petshop/controller/erp/RefundManagementController.java:76`）
  - `RefundManagementServiceImpl.rejectRefund`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RefundManagementController.reject` → `RefundManagementServiceImpl.rejectRefund` [金融]（RefundManagementController:79）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RefundManagementServiceImpl.rejectRefund`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return refundManagementService.rejectRefund(id, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return refundManagementService.rejectRefund(id, reason);
```

`RefundManagementServiceImpl.rejectRefund`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RefundManagementServiceImpl.rejectRefund），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 194. `PUT /api/admin/erp/refund-management/{id}/confirm` — 确认退款：确认退款操作

- **接口标识**：`PUT /api/admin/erp/refund-management/{id}/confirm`（Controller：`RefundManagementController.confirmRefund`，`src/main/java/com/petshop/controller/erp/RefundManagementController.java:82`；方法头行 `84`）
- **模块/用途**：`erp`；确认退款：确认退款操作
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `RefundManagementController.confirmRefund`（`src/main/java/com/petshop/controller/erp/RefundManagementController.java:84`）
  - `RefundManagementServiceImpl.confirmRefund`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RefundManagementController.confirmRefund` → `RefundManagementServiceImpl.confirmRefund` [金融]（RefundManagementController:87）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RefundManagementServiceImpl.confirmRefund`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 87 行）：`return refundManagementService.confirmRefund(id, transactionNo);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return refundManagementService.confirmRefund(id, transactionNo);
```

`RefundManagementServiceImpl.confirmRefund`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RefundManagementServiceImpl.confirmRefund），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 195. `GET /api/admin/erp/refund-management/pending` — 查询待处理退款列表：获取所有待平台处理的退款申请

- **接口标识**：`GET /api/admin/erp/refund-management/pending`（Controller：`RefundManagementController.getPendingRefunds`，`src/main/java/com/petshop/controller/erp/RefundManagementController.java:90`；方法头行 `92`）
- **模块/用途**：`erp`；查询待处理退款列表：获取所有待平台处理的退款申请
- **返回类型**：`ApiResponse<List<RefundManagement>>`

**主要调用链**

- `RefundManagementController.getPendingRefunds`（`src/main/java/com/petshop/controller/erp/RefundManagementController.java:92`）
  - `RefundManagementServiceImpl.getPendingRefunds`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`RefundManagementController.getPendingRefunds` → `RefundManagementServiceImpl.getPendingRefunds` [金融]（RefundManagementController:93）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`RefundManagementServiceImpl.getPendingRefunds`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return refundManagementService.getPendingRefunds();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return refundManagementService.getPendingRefunds();
```

`RefundManagementServiceImpl.getPendingRefunds`（`src/main/java/com/petshop/service/erp/finance/impl/RefundManagementServiceImpl.java:56`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（RefundManagementServiceImpl.getPendingRefunds），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 196. `GET /api/merchant/erp/sales/statistics` — 查询销售统计数据

- **接口标识**：`GET /api/merchant/erp/sales/statistics`（Controller：`SalesController.getSalesStatistics`，`src/main/java/com/petshop/controller/erp/SalesController.java:36`；方法头行 `37`）
- **模块/用途**：`erp`；查询销售统计数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `SalesController.getSalesStatistics`（`src/main/java/com/petshop/controller/erp/SalesController.java:37`）
  - `SalesStatisticsServiceImpl.getSalesStatistics`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesStatisticsServiceImpl.getSalesStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 42 行）：`return salesStatisticsService.getSalesStatistics(merchantId, startDate, endDate, type);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return salesStatisticsService.getSalesStatistics(merchantId, startDate, endDate, type);
```

`SalesStatisticsServiceImpl.getSalesStatistics`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesStatisticsServiceImpl.getSalesStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 197. `GET /api/merchant/erp/sales/statistics/daily` — 查询日销售统计

- **接口标识**：`GET /api/merchant/erp/sales/statistics/daily`（Controller：`SalesController.getDailySales`，`src/main/java/com/petshop/controller/erp/SalesController.java:48`；方法头行 `49`）
- **模块/用途**：`erp`；查询日销售统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `SalesController.getDailySales`（`src/main/java/com/petshop/controller/erp/SalesController.java:49`）
  - `SalesStatisticsServiceImpl.getDailySales`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesStatisticsServiceImpl.getDailySales`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `SalesController.getDailySales:52` `date == null` → `date = LocalDateTime.now()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 55 行）：`return salesStatisticsService.getDailySales(merchantId, date);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (date == null) {
            date = LocalDateTime.now();
        }
        return salesStatisticsService.getDailySales(merchantId, date);
```

`SalesStatisticsServiceImpl.getDailySales`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:29`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesStatisticsServiceImpl.getDailySales），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 198. `GET /api/merchant/erp/sales/statistics/monthly` — 查询月销售统计

- **接口标识**：`GET /api/merchant/erp/sales/statistics/monthly`（Controller：`SalesController.getMonthlySales`，`src/main/java/com/petshop/controller/erp/SalesController.java:61`；方法头行 `62`）
- **模块/用途**：`erp`；查询月销售统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `SalesController.getMonthlySales`（`src/main/java/com/petshop/controller/erp/SalesController.java:62`）
  - `SalesStatisticsServiceImpl.getMonthlySales`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesStatisticsServiceImpl.getMonthlySales`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `SalesController.getMonthlySales:65` `month == null` → `month = LocalDateTime.now().getYear() + "-" +; String.format("%02d", LocalDateTime.now().getMonthValue())`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 69 行）：`return salesStatisticsService.getMonthlySales(merchantId, month);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (month == null) {
            month = LocalDateTime.now().getYear() + "-" +
                    String.format("%02d", LocalDateTime.now().getMonthValue());
        }
        return salesStatisticsService.getMonthlySales(merchantId, month);
```

`SalesStatisticsServiceImpl.getMonthlySales`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:34`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesStatisticsServiceImpl.getMonthlySales），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 199. `GET /api/merchant/erp/sales/statistics/yearly` — 查询年销售统计

- **接口标识**：`GET /api/merchant/erp/sales/statistics/yearly`（Controller：`SalesController.getYearlySales`，`src/main/java/com/petshop/controller/erp/SalesController.java:75`；方法头行 `76`）
- **模块/用途**：`erp`；查询年销售统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `SalesController.getYearlySales`（`src/main/java/com/petshop/controller/erp/SalesController.java:76`）
  - `SalesStatisticsServiceImpl.getYearlySales`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesStatisticsServiceImpl.getYearlySales`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `SalesController.getYearlySales:79` `year == null` → `year = LocalDateTime.now().getYear()`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 82 行）：`return salesStatisticsService.getYearlySales(merchantId, year);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        if (year == null) {
            year = LocalDateTime.now().getYear();
        }
        return salesStatisticsService.getYearlySales(merchantId, year);
```

`SalesStatisticsServiceImpl.getYearlySales`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:39`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesStatisticsServiceImpl.getYearlySales），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 200. `GET /api/merchant/erp/sales/comparison` — 同比环比分析

- **接口标识**：`GET /api/merchant/erp/sales/comparison`（Controller：`SalesController.getSalesComparison`，`src/main/java/com/petshop/controller/erp/SalesController.java:88`；方法头行 `89`）
- **模块/用途**：`erp`；同比环比分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `SalesController.getSalesComparison`（`src/main/java/com/petshop/controller/erp/SalesController.java:89`）
  - `SalesStatisticsServiceImpl.getSalesComparison`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesStatisticsServiceImpl.getSalesComparison`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 93 行）：`return salesStatisticsService.getSalesComparison(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return salesStatisticsService.getSalesComparison(merchantId, startDate, endDate);
```

`SalesStatisticsServiceImpl.getSalesComparison`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:44`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesStatisticsServiceImpl.getSalesComparison），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 201. `GET /api/merchant/erp/sales/average-order-value` — 客单价分析

- **接口标识**：`GET /api/merchant/erp/sales/average-order-value`（Controller：`SalesController.getAverageOrderValue`，`src/main/java/com/petshop/controller/erp/SalesController.java:99`；方法头行 `100`）
- **模块/用途**：`erp`；客单价分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `SalesController.getAverageOrderValue`（`src/main/java/com/petshop/controller/erp/SalesController.java:100`）
  - `SalesStatisticsServiceImpl.getAverageOrderValue`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesStatisticsServiceImpl.getAverageOrderValue`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 104 行）：`return salesStatisticsService.getAverageOrderValue(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return salesStatisticsService.getAverageOrderValue(merchantId, startDate, endDate);
```

`SalesStatisticsServiceImpl.getAverageOrderValue`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesStatisticsServiceImpl.getAverageOrderValue），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 202. `GET /api/merchant/erp/sales/customer-segmentation` — 客户价值分层

- **接口标识**：`GET /api/merchant/erp/sales/customer-segmentation`（Controller：`SalesController.getCustomerValueSegmentation`，`src/main/java/com/petshop/controller/erp/SalesController.java:110`；方法头行 `111`）
- **模块/用途**：`erp`；客户价值分层
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `SalesController.getCustomerValueSegmentation`（`src/main/java/com/petshop/controller/erp/SalesController.java:111`）
  - `SalesStatisticsServiceImpl.getCustomerValueSegmentation`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:58`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesStatisticsServiceImpl.getCustomerValueSegmentation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 113 行）：`return salesStatisticsService.getCustomerValueSegmentation(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return salesStatisticsService.getCustomerValueSegmentation(merchantId);
```

`SalesStatisticsServiceImpl.getCustomerValueSegmentation`（`src/main/java/com/petshop/service/erp/sales/impl/SalesStatisticsServiceImpl.java:58`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesStatisticsServiceImpl.getCustomerValueSegmentation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 203. `GET /api/merchant/erp/sales/analysis/trend` — 销售趋势分析

- **接口标识**：`GET /api/merchant/erp/sales/analysis/trend`（Controller：`SalesController.getSalesTrendAnalysis`，`src/main/java/com/petshop/controller/erp/SalesController.java:121`；方法头行 `122`）
- **模块/用途**：`erp`；销售趋势分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `SalesController.getSalesTrendAnalysis`（`src/main/java/com/petshop/controller/erp/SalesController.java:122`）
  - `SalesAnalysisServiceImpl.getSalesTrendAnalysis`（`src/main/java/com/petshop/service/erp/sales/impl/SalesAnalysisServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesAnalysisServiceImpl.getSalesTrendAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 127 行）：`return salesAnalysisService.getSalesTrendAnalysis(merchantId, startDate, endDate, dimension);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return salesAnalysisService.getSalesTrendAnalysis(merchantId, startDate, endDate, dimension);
```

`SalesAnalysisServiceImpl.getSalesTrendAnalysis`（`src/main/java/com/petshop/service/erp/sales/impl/SalesAnalysisServiceImpl.java:20`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesAnalysisServiceImpl.getSalesTrendAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 204. `GET /api/merchant/erp/sales/analysis/category` — 品类销售分析

- **接口标识**：`GET /api/merchant/erp/sales/analysis/category`（Controller：`SalesController.getCategorySalesAnalysis`，`src/main/java/com/petshop/controller/erp/SalesController.java:133`；方法头行 `134`）
- **模块/用途**：`erp`；品类销售分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `SalesController.getCategorySalesAnalysis`（`src/main/java/com/petshop/controller/erp/SalesController.java:134`）
  - `SalesAnalysisServiceImpl.getCategorySalesAnalysis`（`src/main/java/com/petshop/service/erp/sales/impl/SalesAnalysisServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesAnalysisServiceImpl.getCategorySalesAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 138 行）：`return salesAnalysisService.getCategorySalesAnalysis(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return salesAnalysisService.getCategorySalesAnalysis(merchantId, startDate, endDate);
```

`SalesAnalysisServiceImpl.getCategorySalesAnalysis`（`src/main/java/com/petshop/service/erp/sales/impl/SalesAnalysisServiceImpl.java:28`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesAnalysisServiceImpl.getCategorySalesAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 205. `GET /api/merchant/erp/sales/analysis/channel` — 渠道销售分析

- **接口标识**：`GET /api/merchant/erp/sales/analysis/channel`（Controller：`SalesController.getChannelSalesAnalysis`，`src/main/java/com/petshop/controller/erp/SalesController.java:144`；方法头行 `145`）
- **模块/用途**：`erp`；渠道销售分析
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `SalesController.getChannelSalesAnalysis`（`src/main/java/com/petshop/controller/erp/SalesController.java:145`）
  - `SalesAnalysisServiceImpl.getChannelSalesAnalysis`（`src/main/java/com/petshop/service/erp/sales/impl/SalesAnalysisServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesAnalysisServiceImpl.getChannelSalesAnalysis`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 149 行）：`return salesAnalysisService.getChannelSalesAnalysis(merchantId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return salesAnalysisService.getChannelSalesAnalysis(merchantId, startDate, endDate);
```

`SalesAnalysisServiceImpl.getChannelSalesAnalysis`（`src/main/java/com/petshop/service/erp/sales/impl/SalesAnalysisServiceImpl.java:35`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesAnalysisServiceImpl.getChannelSalesAnalysis），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 206. `GET /api/merchant/erp/sales/ranking/product` — 商品销量排行

- **接口标识**：`GET /api/merchant/erp/sales/ranking/product`（Controller：`SalesController.getProductSalesRanking`，`src/main/java/com/petshop/controller/erp/SalesController.java:157`；方法头行 `158`）
- **模块/用途**：`erp`；商品销量排行
- **返回类型**：`ApiResponse<List<SalesRanking>>`

**主要调用链**

- `SalesController.getProductSalesRanking`（`src/main/java/com/petshop/controller/erp/SalesController.java:158`）
  - `SalesRankingServiceImpl.getProductSalesRanking`（`src/main/java/com/petshop/service/erp/sales/impl/SalesRankingServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesRankingServiceImpl.getProductSalesRanking`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 163 行）：`return salesRankingService.getProductSalesRanking(merchantId, startDate, endDate, limit);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return salesRankingService.getProductSalesRanking(merchantId, startDate, endDate, limit);
```

`SalesRankingServiceImpl.getProductSalesRanking`（`src/main/java/com/petshop/service/erp/sales/impl/SalesRankingServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesRankingServiceImpl.getProductSalesRanking），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 207. `GET /api/merchant/erp/sales/ranking/category` — 品类销量排行

- **接口标识**：`GET /api/merchant/erp/sales/ranking/category`（Controller：`SalesController.getCategorySalesRanking`，`src/main/java/com/petshop/controller/erp/SalesController.java:169`；方法头行 `170`）
- **模块/用途**：`erp`；品类销量排行
- **返回类型**：`ApiResponse<List<SalesRanking>>`

**主要调用链**

- `SalesController.getCategorySalesRanking`（`src/main/java/com/petshop/controller/erp/SalesController.java:170`）
  - `SalesRankingServiceImpl.getCategorySalesRanking`（`src/main/java/com/petshop/service/erp/sales/impl/SalesRankingServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesRankingServiceImpl.getCategorySalesRanking`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 175 行）：`return salesRankingService.getCategorySalesRanking(merchantId, startDate, endDate, limit);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return salesRankingService.getCategorySalesRanking(merchantId, startDate, endDate, limit);
```

`SalesRankingServiceImpl.getCategorySalesRanking`（`src/main/java/com/petshop/service/erp/sales/impl/SalesRankingServiceImpl.java:29`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesRankingServiceImpl.getCategorySalesRanking），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 208. `GET /api/merchant/erp/sales/ranking/revenue` — 销售金额排行

- **接口标识**：`GET /api/merchant/erp/sales/ranking/revenue`（Controller：`SalesController.getRevenueRanking`，`src/main/java/com/petshop/controller/erp/SalesController.java:181`；方法头行 `182`）
- **模块/用途**：`erp`；销售金额排行
- **返回类型**：`ApiResponse<List<SalesRanking>>`

**主要调用链**

- `SalesController.getRevenueRanking`（`src/main/java/com/petshop/controller/erp/SalesController.java:182`）
  - `SalesRankingServiceImpl.getRevenueRanking`（`src/main/java/com/petshop/service/erp/sales/impl/SalesRankingServiceImpl.java:44`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`SalesRankingServiceImpl.getRevenueRanking`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 187 行）：`return salesRankingService.getRevenueRanking(merchantId, startDate, endDate, limit);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return salesRankingService.getRevenueRanking(merchantId, startDate, endDate, limit);
```

`SalesRankingServiceImpl.getRevenueRanking`（`src/main/java/com/petshop/service/erp/sales/impl/SalesRankingServiceImpl.java:44`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（SalesRankingServiceImpl.getRevenueRanking），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 209. `GET /api/admin/erp/shop-audit/list` — 分页查询店铺审核列表：支持按关键字、审核类型、审核状态筛选

- **接口标识**：`GET /api/admin/erp/shop-audit/list`（Controller：`ShopAuditController.getList`，`src/main/java/com/petshop/controller/erp/ShopAuditController.java:31`；方法头行 `33`）
- **模块/用途**：`erp`；分页查询店铺审核列表：支持按关键字、审核类型、审核状态筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ShopAuditController.getList`（`src/main/java/com/petshop/controller/erp/ShopAuditController.java:33`）
  - `ShopAuditServiceImpl.getShopAuditPage`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopAuditServiceImpl.getShopAuditPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 39 行）：`return shopAuditService.getShopAuditPage(keyword, auditType, auditStatus, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopAuditService.getShopAuditPage(keyword, auditType, auditStatus, pageNum, pageSize);
```

`ShopAuditServiceImpl.getShopAuditPage`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:20`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopAuditServiceImpl.getShopAuditPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 210. `GET /api/admin/erp/shop-audit/{id}` — 查询店铺审核详情：根据审核 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/shop-audit/{id}`（Controller：`ShopAuditController.getDetail`，`src/main/java/com/petshop/controller/erp/ShopAuditController.java:45`；方法头行 `47`）
- **模块/用途**：`erp`；查询店铺审核详情：根据审核 ID 查询详细信息
- **返回类型**：`ApiResponse<ShopAudit>`

**主要调用链**

- `ShopAuditController.getDetail`（`src/main/java/com/petshop/controller/erp/ShopAuditController.java:47`）
  - `ShopAuditServiceImpl.getShopAuditDetail`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopAuditServiceImpl.getShopAuditDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 49 行）：`return shopAuditService.getShopAuditDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopAuditService.getShopAuditDetail(id);
```

`ShopAuditServiceImpl.getShopAuditDetail`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopAuditServiceImpl.getShopAuditDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 211. `POST /api/admin/erp/shop-audit/create` — 创建店铺审核记录：新增店铺审核申请

- **接口标识**：`POST /api/admin/erp/shop-audit/create`（Controller：`ShopAuditController.create`，`src/main/java/com/petshop/controller/erp/ShopAuditController.java:55`；方法头行 `57`）
- **模块/用途**：`erp`；创建店铺审核记录：新增店铺审核申请
- **返回类型**：`ApiResponse<ShopAudit>`

**主要调用链**

- `ShopAuditController.create`（`src/main/java/com/petshop/controller/erp/ShopAuditController.java:57`）
  - `ShopAuditServiceImpl.createShopAudit`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopAuditServiceImpl.createShopAudit`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return shopAuditService.createShopAudit(shopAudit);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopAuditService.createShopAudit(shopAudit);
```

`ShopAuditServiceImpl.createShopAudit`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopAuditServiceImpl.createShopAudit），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 212. `PUT /api/admin/erp/shop-audit/{id}/approve` — 审核通过：审核通过店铺申请

- **接口标识**：`PUT /api/admin/erp/shop-audit/{id}/approve`（Controller：`ShopAuditController.approve`，`src/main/java/com/petshop/controller/erp/ShopAuditController.java:65`；方法头行 `67`）
- **模块/用途**：`erp`；审核通过：审核通过店铺申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopAuditController.approve`（`src/main/java/com/petshop/controller/erp/ShopAuditController.java:67`）
  - `ShopAuditServiceImpl.auditShop`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopAuditServiceImpl.auditShop`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 70 行）：`return shopAuditService.auditShop(id, true, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopAuditService.auditShop(id, true, opinion);
```

`ShopAuditServiceImpl.auditShop`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopAuditServiceImpl.auditShop），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 213. `PUT /api/admin/erp/shop-audit/{id}/reject` — 审核拒绝：审核驳回店铺申请

- **接口标识**：`PUT /api/admin/erp/shop-audit/{id}/reject`（Controller：`ShopAuditController.reject`，`src/main/java/com/petshop/controller/erp/ShopAuditController.java:76`；方法头行 `78`）
- **模块/用途**：`erp`；审核拒绝：审核驳回店铺申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopAuditController.reject`（`src/main/java/com/petshop/controller/erp/ShopAuditController.java:78`）
  - `ShopAuditServiceImpl.auditShop`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopAuditServiceImpl.auditShop`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 81 行）：`return shopAuditService.auditShop(id, false, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopAuditService.auditShop(id, false, reason);
```

`ShopAuditServiceImpl.auditShop`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopAuditServiceImpl.auditShop），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 214. `GET /api/admin/erp/shop-audit/pending` — 查询待审核店铺列表：获取所有待审核的店铺申请

- **接口标识**：`GET /api/admin/erp/shop-audit/pending`（Controller：`ShopAuditController.getPendingAudits`，`src/main/java/com/petshop/controller/erp/ShopAuditController.java:87`；方法头行 `89`）
- **模块/用途**：`erp`；查询待审核店铺列表：获取所有待审核的店铺申请
- **返回类型**：`ApiResponse<List<ShopAudit>>`

**主要调用链**

- `ShopAuditController.getPendingAudits`（`src/main/java/com/petshop/controller/erp/ShopAuditController.java:89`）
  - `ShopAuditServiceImpl.getPendingShopAudits`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopAuditServiceImpl.getPendingShopAudits`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 90 行）：`return shopAuditService.getPendingShopAudits();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopAuditService.getPendingShopAudits();
```

`ShopAuditServiceImpl.getPendingShopAudits`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopAuditServiceImpl.getPendingShopAudits），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 215. `GET /api/admin/erp/shop-audit/shop/{shopId}/history` — 查询店铺历史审核记录：获取店铺的所有历史审核记录

- **接口标识**：`GET /api/admin/erp/shop-audit/shop/{shopId}/history`（Controller：`ShopAuditController.getHistory`，`src/main/java/com/petshop/controller/erp/ShopAuditController.java:96`；方法头行 `98`）
- **模块/用途**：`erp`；查询店铺历史审核记录：获取店铺的所有历史审核记录
- **返回类型**：`ApiResponse<List<ShopAudit>>`

**主要调用链**

- `ShopAuditController.getHistory`（`src/main/java/com/petshop/controller/erp/ShopAuditController.java:98`）
  - `ShopAuditServiceImpl.getShopAuditHistory`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopAuditServiceImpl.getShopAuditHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 100 行）：`return shopAuditService.getShopAuditHistory(shopId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopAuditService.getShopAuditHistory(shopId);
```

`ShopAuditServiceImpl.getShopAuditHistory`（`src/main/java/com/petshop/service/erp/shop/impl/ShopAuditServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopAuditServiceImpl.getShopAuditHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 216. `GET /api/admin/erp/shop-closure/list` — 分页查询店铺关闭列表：支持按店铺 ID、关闭类型、处理状态筛选

- **接口标识**：`GET /api/admin/erp/shop-closure/list`（Controller：`ShopClosureController.getList`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:33`；方法头行 `35`）
- **模块/用途**：`erp`；分页查询店铺关闭列表：支持按店铺 ID、关闭类型、处理状态筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ShopClosureController.getList`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:35`）
  - `ShopClosureServiceImpl.getShopClosurePage`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.getShopClosurePage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 41 行）：`return shopClosureService.getShopClosurePage(shopId, status, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.getShopClosurePage(shopId, status, pageNum, pageSize);
```

`ShopClosureServiceImpl.getShopClosurePage`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.getShopClosurePage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 217. `GET /api/admin/erp/shop-closure/{id}` — 查询店铺关闭详情：根据关闭申请 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/shop-closure/{id}`（Controller：`ShopClosureController.getDetail`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:47`；方法头行 `49`）
- **模块/用途**：`erp`；查询店铺关闭详情：根据关闭申请 ID 查询详细信息
- **返回类型**：`ApiResponse<ShopClosure>`

**主要调用链**

- `ShopClosureController.getDetail`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:49`）
  - `ShopClosureServiceImpl.getShopClosureDetail`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.getShopClosureDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 51 行）：`return shopClosureService.getShopClosureDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.getShopClosureDetail(id);
```

`ShopClosureServiceImpl.getShopClosureDetail`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.getShopClosureDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 218. `POST /api/admin/erp/shop-closure/create` — 创建店铺关闭申请：新增店铺关闭申请

- **接口标识**：`POST /api/admin/erp/shop-closure/create`（Controller：`ShopClosureController.create`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:57`；方法头行 `59`）
- **模块/用途**：`erp`；创建店铺关闭申请：新增店铺关闭申请
- **返回类型**：`ApiResponse<ShopClosure>`

**主要调用链**

- `ShopClosureController.create`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:59`）
  - `ShopClosureServiceImpl.createShopClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.createShopClosure`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 61 行）：`return shopClosureService.createShopClosure(shopClosure);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.createShopClosure(shopClosure);
```

`ShopClosureServiceImpl.createShopClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.createShopClosure），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 219. `PUT /api/admin/erp/shop-closure/update` — 更新店铺关闭申请：修改店铺关闭申请信息

- **接口标识**：`PUT /api/admin/erp/shop-closure/update`（Controller：`ShopClosureController.update`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:67`；方法头行 `69`）
- **模块/用途**：`erp`；更新店铺关闭申请：修改店铺关闭申请信息
- **返回类型**：`ApiResponse<ShopClosure>`

**主要调用链**

- `ShopClosureController.update`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:69`）
  - `BaseMapper.updateById` **[UPDATE]** 表 `shop_closure`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/controller/erp/ShopClosureController.java:69（BaseMapper 内置方法）`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `shop_closure`（`BaseMapper.updateById`，字段：未在本调用链发现目标对象字段级白名单；按入参实体非空字段更新）
- **关联数据表**：`shop_closure`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `shop_closure`：可写字段/赋值 [未在本调用链发现目标对象字段级白名单；按入参实体非空字段更新]（入参实体直接提交）；`BaseMapper.updateById`，条件 `主键 id = 入参`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `ShopClosureController.update:71` → `BaseMapper.updateById` **UPDATE** `shop_closure`；字段：未在本调用链发现目标对象字段级白名单；按入参实体非空字段更新（入参实体直接提交）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 72 行）：`return ApiResponse.success(shopClosure);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        shopClosureService.updateById(shopClosure);
        return ApiResponse.success(shopClosure);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 220. `DELETE /api/admin/erp/shop-closure/{id}` — 删除店铺关闭申请：删除指定的店铺关闭申请

- **接口标识**：`DELETE /api/admin/erp/shop-closure/{id}`（Controller：`ShopClosureController.delete`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:78`；方法头行 `80`）
- **模块/用途**：`erp`；删除店铺关闭申请：删除指定的店铺关闭申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopClosureController.delete`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:80`）
  - `BaseMapper.deleteById` **[DELETE]** 表 `shop_closure`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java（ServiceImpl 内置方法；调用点 src/main/java/com/petshop/controller/erp/ShopClosureController.java:80）`）；SQL 来源：MyBatis-Plus ServiceImpl/IService 内置方法

- **可能产生的副作用**：`DELETE` `shop_closure`（`BaseMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`shop_closure`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `shop_closure`：物理删除（未发现 @TableLogic）；`BaseMapper.deleteById`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `ShopClosureController.delete:82` → `BaseMapper.deleteById` **DELETE** `shop_closure`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 83 行）：`return ApiResponse.success("删除成功");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        shopClosureService.removeById(id);
        return ApiResponse.success("删除成功");
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 221. `PUT /api/admin/erp/shop-closure/{id}/approve` — 审核通过：审核通过店铺关闭申请

- **接口标识**：`PUT /api/admin/erp/shop-closure/{id}/approve`（Controller：`ShopClosureController.approve`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:89`；方法头行 `91`）
- **模块/用途**：`erp`；审核通过：审核通过店铺关闭申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopClosureController.approve`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:91`）
  - `ShopClosureServiceImpl.approveClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.approveClosure`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return shopClosureService.approveClosure(id, true, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.approveClosure(id, true, opinion);
```

`ShopClosureServiceImpl.approveClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.approveClosure），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 222. `PUT /api/admin/erp/shop-closure/{id}/reject` — 审核拒绝：审核驳回店铺关闭申请

- **接口标识**：`PUT /api/admin/erp/shop-closure/{id}/reject`（Controller：`ShopClosureController.reject`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:100`；方法头行 `102`）
- **模块/用途**：`erp`；审核拒绝：审核驳回店铺关闭申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopClosureController.reject`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:102`）
  - `ShopClosureServiceImpl.approveClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.approveClosure`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 105 行）：`return shopClosureService.approveClosure(id, false, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.approveClosure(id, false, reason);
```

`ShopClosureServiceImpl.approveClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.approveClosure），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 223. `PUT /api/admin/erp/shop-closure/{id}/execute` — 执行关店：执行店铺关闭操作

- **接口标识**：`PUT /api/admin/erp/shop-closure/{id}/execute`（Controller：`ShopClosureController.executeClosure`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:111`；方法头行 `113`）
- **模块/用途**：`erp`；执行关店：执行店铺关闭操作
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopClosureController.executeClosure`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:113`）
  - `ShopClosureServiceImpl.approveClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.approveClosure`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 116 行）：`return shopClosureService.approveClosure(id, true, handoverNote);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.approveClosure(id, true, handoverNote);
```

`ShopClosureServiceImpl.approveClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.approveClosure），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 224. `GET /api/admin/erp/shop-closure/pending` — 查询待处理关闭申请：获取所有待处理的店铺关闭申请

- **接口标识**：`GET /api/admin/erp/shop-closure/pending`（Controller：`ShopClosureController.getPendingClosures`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:122`；方法头行 `124`）
- **模块/用途**：`erp`；查询待处理关闭申请：获取所有待处理的店铺关闭申请
- **返回类型**：`ApiResponse<List<ShopClosure>>`

**主要调用链**

- `ShopClosureController.getPendingClosures`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:124`）
  - `ShopClosureServiceImpl.getClosingShops`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.getClosingShops`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 125 行）：`return shopClosureService.getClosingShops();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.getClosingShops();
```

`ShopClosureServiceImpl.getClosingShops`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:56`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.getClosingShops），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 225. `GET /api/admin/erp/shop-closure/statistics` — 统计关闭数据：统计店铺关闭数据

- **接口标识**：`GET /api/admin/erp/shop-closure/statistics`（Controller：`ShopClosureController.getStatistics`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:131`；方法头行 `133`）
- **模块/用途**：`erp`；统计关闭数据：统计店铺关闭数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ShopClosureController.getStatistics`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:133`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 134 行）：`return ApiResponse.success(new HashMap<>());`
  - 组装/转换：`ShopClosureController.getStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(new HashMap<>());
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 226. `GET /api/admin/erp/shop-closure/shop/{shopId}/history` — 查询店铺关闭历史：获取指定店铺的所有关闭记录

- **接口标识**：`GET /api/admin/erp/shop-closure/shop/{shopId}/history`（Controller：`ShopClosureController.getShopClosureHistory`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:140`；方法头行 `142`）
- **模块/用途**：`erp`；查询店铺关闭历史：获取指定店铺的所有关闭记录
- **返回类型**：`ApiResponse<List<ShopClosure>>`

**主要调用链**

- `ShopClosureController.getShopClosureHistory`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:142`）
  - `ShopClosureServiceImpl.getShopClosureHistory`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.getShopClosureHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 144 行）：`return shopClosureService.getShopClosureHistory(shopId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.getShopClosureHistory(shopId);
```

`ShopClosureServiceImpl.getShopClosureHistory`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.getShopClosureHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 227. `GET /api/admin/erp/shop-closure/closing` — 查询正在关闭中的店铺：获取所有正在关闭流程中的店铺

- **接口标识**：`GET /api/admin/erp/shop-closure/closing`（Controller：`ShopClosureController.getClosingShops`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:150`；方法头行 `152`）
- **模块/用途**：`erp`；查询正在关闭中的店铺：获取所有正在关闭流程中的店铺
- **返回类型**：`ApiResponse<List<ShopClosure>>`

**主要调用链**

- `ShopClosureController.getClosingShops`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:152`）
  - `ShopClosureServiceImpl.getClosingShops`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.getClosingShops`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 153 行）：`return shopClosureService.getClosingShops();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.getClosingShops();
```

`ShopClosureServiceImpl.getClosingShops`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:56`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.getClosingShops），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 228. `POST /api/admin/erp/shop-closure/apply` — 申请关店：商家主动申请关店

- **接口标识**：`POST /api/admin/erp/shop-closure/apply`（Controller：`ShopClosureController.applyClosure`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:159`；方法头行 `161`）
- **模块/用途**：`erp`；申请关店：商家主动申请关店
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopClosureController.applyClosure`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:161`）
  - `ShopClosureServiceImpl.applyClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.applyClosure`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 166 行）：`return shopClosureService.applyClosure(shopId, reason, type, days);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.applyClosure(shopId, reason, type, days);
```

`ShopClosureServiceImpl.applyClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.applyClosure），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 229. `PUT /api/admin/erp/shop-closure/{id}/audit` — 审批关店申请：平台管理员审批关店申请

- **接口标识**：`PUT /api/admin/erp/shop-closure/{id}/audit`（Controller：`ShopClosureController.approveClosure`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:172`；方法头行 `174`）
- **模块/用途**：`erp`；审批关店申请：平台管理员审批关店申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopClosureController.approveClosure`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:174`）
  - `ShopClosureServiceImpl.approveClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.approveClosure`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 178 行）：`return shopClosureService.approveClosure(id, approved, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.approveClosure(id, approved, opinion);
```

`ShopClosureServiceImpl.approveClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.approveClosure），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 230. `PUT /api/admin/erp/shop-closure/shop/{shopId}/reopen` — 重新开店：允许已关闭的店铺重新营业

- **接口标识**：`PUT /api/admin/erp/shop-closure/shop/{shopId}/reopen`（Controller：`ShopClosureController.reopenShop`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:184`；方法头行 `186`）
- **模块/用途**：`erp`；重新开店：允许已关闭的店铺重新营业
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopClosureController.reopenShop`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:186`）
  - `ShopClosureServiceImpl.reopenShop`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.reopenShop`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 189 行）：`return shopClosureService.reopenShop(shopId, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.reopenShop(shopId, reason);
```

`ShopClosureServiceImpl.reopenShop`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.reopenShop），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 231. `POST /api/admin/erp/shop-closure/force-close` — 强制关店：平台强制关闭违规店铺

- **接口标识**：`POST /api/admin/erp/shop-closure/force-close`（Controller：`ShopClosureController.forceCloseShop`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:195`；方法头行 `197`）
- **模块/用途**：`erp`；强制关店：平台强制关闭违规店铺
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopClosureController.forceCloseShop`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:197`）
  - `ShopClosureServiceImpl.applyClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.applyClosure`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 201 行）：`return shopClosureService.applyClosure(shopId, reason, 2, banDays);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.applyClosure(shopId, reason, 2, banDays);
```

`ShopClosureServiceImpl.applyClosure`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.applyClosure），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 232. `PUT /api/admin/erp/shop-closure/{id}/cancel` — 取消关店申请：商家取消关店申请

- **接口标识**：`PUT /api/admin/erp/shop-closure/{id}/cancel`（Controller：`ShopClosureController.cancelClosure`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:207`；方法头行 `209`）
- **模块/用途**：`erp`；取消关店申请：商家取消关店申请
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopClosureController.cancelClosure`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:209`）
  - `ShopClosureServiceImpl.reopenShop`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopClosureServiceImpl.reopenShop`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 211 行）：`return shopClosureService.reopenShop(id, "取消关店申请");`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopClosureService.reopenShop(id, "取消关店申请");
```

`ShopClosureServiceImpl.reopenShop`（`src/main/java/com/petshop/service/erp/shop/impl/ShopClosureServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopClosureServiceImpl.reopenShop），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 233. `GET /api/admin/erp/shop-closure/export` — 导出关闭记录：导出店铺关闭记录为 Excel

- **接口标识**：`GET /api/admin/erp/shop-closure/export`（Controller：`ShopClosureController.exportClosureRecords`，`src/main/java/com/petshop/controller/erp/ShopClosureController.java:217`；方法头行 `219`）
- **模块/用途**：`erp`；导出关闭记录：导出店铺关闭记录为 Excel
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `ShopClosureController.exportClosureRecords`（`src/main/java/com/petshop/controller/erp/ShopClosureController.java:219`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 222 行）：`return ApiResponse.success(new java.util.ArrayList<>());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(new java.util.ArrayList<>());
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 234. `GET /api/admin/erp/shop-level/list` — 分页查询店铺等级列表：支持按等级名称、店铺 ID 筛选

- **接口标识**：`GET /api/admin/erp/shop-level/list`（Controller：`ShopLevelController.getList`，`src/main/java/com/petshop/controller/erp/ShopLevelController.java:31`；方法头行 `33`）
- **模块/用途**：`erp`；分页查询店铺等级列表：支持按等级名称、店铺 ID 筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ShopLevelController.getList`（`src/main/java/com/petshop/controller/erp/ShopLevelController.java:33`）
  - `ShopLevelServiceImpl.getShopLevelPage`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopLevelServiceImpl.getShopLevelPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 38 行）：`return shopLevelService.getShopLevelPage(shopId, level, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopLevelService.getShopLevelPage(shopId, level, pageNum, pageSize);
```

`ShopLevelServiceImpl.getShopLevelPage`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:20`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopLevelServiceImpl.getShopLevelPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 235. `GET /api/admin/erp/shop-level/{id}` — 查询店铺等级详情：根据等级 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/shop-level/{id}`（Controller：`ShopLevelController.getDetail`，`src/main/java/com/petshop/controller/erp/ShopLevelController.java:44`；方法头行 `46`）
- **模块/用途**：`erp`；查询店铺等级详情：根据等级 ID 查询详细信息
- **返回类型**：`ApiResponse<ShopLevel>`

**主要调用链**

- `ShopLevelController.getDetail`（`src/main/java/com/petshop/controller/erp/ShopLevelController.java:46`）
  - `ShopLevelServiceImpl.getShopLevelDetail`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopLevelServiceImpl.getShopLevelDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 48 行）：`return shopLevelService.getShopLevelDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopLevelService.getShopLevelDetail(id);
```

`ShopLevelServiceImpl.getShopLevelDetail`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:25`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopLevelServiceImpl.getShopLevelDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 236. `POST /api/admin/erp/shop-level/create` — 创建店铺等级记录：新增店铺等级评定

- **接口标识**：`POST /api/admin/erp/shop-level/create`（Controller：`ShopLevelController.create`，`src/main/java/com/petshop/controller/erp/ShopLevelController.java:54`；方法头行 `56`）
- **模块/用途**：`erp`；创建店铺等级记录：新增店铺等级评定
- **返回类型**：`ApiResponse<ShopLevel>`

**主要调用链**

- `ShopLevelController.create`（`src/main/java/com/petshop/controller/erp/ShopLevelController.java:56`）
  - `ShopLevelServiceImpl.createShopLevel`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopLevelServiceImpl.createShopLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 58 行）：`return shopLevelService.createShopLevel(shopLevel);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopLevelService.createShopLevel(shopLevel);
```

`ShopLevelServiceImpl.createShopLevel`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:30`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopLevelServiceImpl.createShopLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 237. `PUT /api/admin/erp/shop-level/update` — 更新店铺等级：修改店铺等级信息

- **接口标识**：`PUT /api/admin/erp/shop-level/update`（Controller：`ShopLevelController.update`，`src/main/java/com/petshop/controller/erp/ShopLevelController.java:64`；方法头行 `66`）
- **模块/用途**：`erp`；更新店铺等级：修改店铺等级信息
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopLevelController.update`（`src/main/java/com/petshop/controller/erp/ShopLevelController.java:66`）
  - `ShopLevelServiceImpl.updateShopLevel`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopLevelServiceImpl.updateShopLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 68 行）：`return shopLevelService.updateShopLevel(shopLevel);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopLevelService.updateShopLevel(shopLevel);
```

`ShopLevelServiceImpl.updateShopLevel`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:35`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopLevelServiceImpl.updateShopLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 238. `DELETE /api/admin/erp/shop-level/{id}` — 删除店铺等级：删除指定的店铺等级记录

- **接口标识**：`DELETE /api/admin/erp/shop-level/{id}`（Controller：`ShopLevelController.delete`，`src/main/java/com/petshop/controller/erp/ShopLevelController.java:74`；方法头行 `76`）
- **模块/用途**：`erp`；删除店铺等级：删除指定的店铺等级记录
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopLevelController.delete`（`src/main/java/com/petshop/controller/erp/ShopLevelController.java:76`）
  - `ShopLevelServiceImpl.deleteShopLevel`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopLevelServiceImpl.deleteShopLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 78 行）：`return shopLevelService.deleteShopLevel(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopLevelService.deleteShopLevel(id);
```

`ShopLevelServiceImpl.deleteShopLevel`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:40`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopLevelServiceImpl.deleteShopLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 239. `PUT /api/admin/erp/shop-level/{id}/adjust` — 调整店铺等级：手动调整店铺等级（升级或降级）

- **接口标识**：`PUT /api/admin/erp/shop-level/{id}/adjust`（Controller：`ShopLevelController.adjustLevel`，`src/main/java/com/petshop/controller/erp/ShopLevelController.java:84`；方法头行 `86`）
- **模块/用途**：`erp`；调整店铺等级：手动调整店铺等级（升级或降级）
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopLevelController.adjustLevel`（`src/main/java/com/petshop/controller/erp/ShopLevelController.java:86`）
  - `ShopLevelServiceImpl.adjustShopLevel`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:65`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopLevelServiceImpl.adjustShopLevel`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 90 行）：`return shopLevelService.adjustShopLevel(id, adjustType, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopLevelService.adjustShopLevel(id, adjustType, reason);
```

`ShopLevelServiceImpl.adjustShopLevel`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:65`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopLevelServiceImpl.adjustShopLevel），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 240. `POST /api/admin/erp/shop-level/batch-evaluate` — 批量评定店铺等级：系统自动批量评定店铺等级

- **接口标识**：`POST /api/admin/erp/shop-level/batch-evaluate`（Controller：`ShopLevelController.batchEvaluate`，`src/main/java/com/petshop/controller/erp/ShopLevelController.java:96`；方法头行 `98`）
- **模块/用途**：`erp`；批量评定店铺等级：系统自动批量评定店铺等级
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopLevelController.batchEvaluate`（`src/main/java/com/petshop/controller/erp/ShopLevelController.java:98`）
  - `ShopLevelServiceImpl.batchEvaluateShopLevels`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:70`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopLevelServiceImpl.batchEvaluateShopLevels`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 99 行）：`return shopLevelService.batchEvaluateShopLevels();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopLevelService.batchEvaluateShopLevels();
```

`ShopLevelServiceImpl.batchEvaluateShopLevels`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:70`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopLevelServiceImpl.batchEvaluateShopLevels），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 241. `GET /api/admin/erp/shop-level/configs` — 查询所有等级配置：获取所有店铺等级配置信息

- **接口标识**：`GET /api/admin/erp/shop-level/configs`（Controller：`ShopLevelController.getLevelConfigs`，`src/main/java/com/petshop/controller/erp/ShopLevelController.java:105`；方法头行 `107`）
- **模块/用途**：`erp`；查询所有等级配置：获取所有店铺等级配置信息
- **返回类型**：`ApiResponse<List<ShopLevel>>`

**主要调用链**

- `ShopLevelController.getLevelConfigs`（`src/main/java/com/petshop/controller/erp/ShopLevelController.java:107`）
  - `ShopLevelServiceImpl.getAllLevelConfigs`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:75`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopLevelServiceImpl.getAllLevelConfigs`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 108 行）：`return shopLevelService.getAllLevelConfigs();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopLevelService.getAllLevelConfigs();
```

`ShopLevelServiceImpl.getAllLevelConfigs`（`src/main/java/com/petshop/service/erp/shop/impl/ShopLevelServiceImpl.java:75`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopLevelServiceImpl.getAllLevelConfigs），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 242. `GET /api/admin/erp/shop-qualification/list` — 分页查询店铺资质列表：支持按店铺名称、资质类型筛选

- **接口标识**：`GET /api/admin/erp/shop-qualification/list`（Controller：`ShopQualificationController.getList`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:33`；方法头行 `35`）
- **模块/用途**：`erp`；分页查询店铺资质列表：支持按店铺名称、资质类型筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ShopQualificationController.getList`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:35`）
  - `ShopQualificationServiceImpl.getShopQualificationPage`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.getShopQualificationPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 41 行）：`return shopQualificationService.getShopQualificationPage(shopId, qualificationType, status, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.getShopQualificationPage(shopId, qualificationType, status, pageNum, pageSize);
```

`ShopQualificationServiceImpl.getShopQualificationPage`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.getList:41 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.getShopQualificationPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 243. `GET /api/admin/erp/shop-qualification/{id}` — 查询店铺资质详情：根据资质 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/shop-qualification/{id}`（Controller：`ShopQualificationController.getDetail`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:47`；方法头行 `49`）
- **模块/用途**：`erp`；查询店铺资质详情：根据资质 ID 查询详细信息
- **返回类型**：`ApiResponse<ShopQualification>`

**主要调用链**

- `ShopQualificationController.getDetail`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:49`）
  - `ShopQualificationServiceImpl.getShopQualificationDetail`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.getShopQualificationDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 51 行）：`return shopQualificationService.getShopQualificationDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.getShopQualificationDetail(id);
```

`ShopQualificationServiceImpl.getShopQualificationDetail`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.getDetail:51 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.getShopQualificationDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 244. `POST /api/admin/erp/shop-qualification/create` — 创建店铺资质记录：新增店铺资质认证

- **接口标识**：`POST /api/admin/erp/shop-qualification/create`（Controller：`ShopQualificationController.create`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:57`；方法头行 `59`）
- **模块/用途**：`erp`；创建店铺资质记录：新增店铺资质认证
- **返回类型**：`ApiResponse<ShopQualification>`

**主要调用链**

- `ShopQualificationController.create`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:59`）
  - `ShopQualificationServiceImpl.createShopQualification`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.createShopQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 61 行）：`return shopQualificationService.createShopQualification(shopQualification);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.createShopQualification(shopQualification);
```

`ShopQualificationServiceImpl.createShopQualification`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.create:61 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.createShopQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 245. `PUT /api/admin/erp/shop-qualification/update` — 更新店铺资质：修改店铺资质信息

- **接口标识**：`PUT /api/admin/erp/shop-qualification/update`（Controller：`ShopQualificationController.update`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:67`；方法头行 `69`）
- **模块/用途**：`erp`；更新店铺资质：修改店铺资质信息
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopQualificationController.update`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:69`）
  - `ShopQualificationServiceImpl.updateShopQualification`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.updateShopQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 71 行）：`return shopQualificationService.updateShopQualification(shopQualification);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.updateShopQualification(shopQualification);
```

`ShopQualificationServiceImpl.updateShopQualification`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.update:71 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.updateShopQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 246. `DELETE /api/admin/erp/shop-qualification/{id}` — 删除店铺资质：删除指定的店铺资质记录

- **接口标识**：`DELETE /api/admin/erp/shop-qualification/{id}`（Controller：`ShopQualificationController.delete`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:77`；方法头行 `79`）
- **模块/用途**：`erp`；删除店铺资质：删除指定的店铺资质记录
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopQualificationController.delete`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:79`）
  - `ShopQualificationServiceImpl.deleteShopQualification`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.deleteShopQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 81 行）：`return shopQualificationService.deleteShopQualification(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.deleteShopQualification(id);
```

`ShopQualificationServiceImpl.deleteShopQualification`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.delete:81 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.deleteShopQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 247. `PUT /api/admin/erp/shop-qualification/{id}/approve` — 审核通过：审核通过店铺资质

- **接口标识**：`PUT /api/admin/erp/shop-qualification/{id}/approve`（Controller：`ShopQualificationController.approve`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:87`；方法头行 `89`）
- **模块/用途**：`erp`；审核通过：审核通过店铺资质
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopQualificationController.approve`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:89`）
  - `ShopQualificationServiceImpl.auditQualification`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.auditQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return shopQualificationService.auditQualification(id, true, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.auditQualification(id, true, opinion);
```

`ShopQualificationServiceImpl.auditQualification`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.approve:92 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.auditQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 248. `PUT /api/admin/erp/shop-qualification/{id}/reject` — 审核拒绝：审核驳回店铺资质

- **接口标识**：`PUT /api/admin/erp/shop-qualification/{id}/reject`（Controller：`ShopQualificationController.reject`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:98`；方法头行 `100`）
- **模块/用途**：`erp`；审核拒绝：审核驳回店铺资质
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopQualificationController.reject`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:100`）
  - `ShopQualificationServiceImpl.auditQualification`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.auditQualification`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 103 行）：`return shopQualificationService.auditQualification(id, false, reason);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.auditQualification(id, false, reason);
```

`ShopQualificationServiceImpl.auditQualification`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.reject:103 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.auditQualification），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 249. `GET /api/admin/erp/shop-qualification/expiring` — 查询即将过期的资质：获取指定天数内即将过期的店铺资质

- **接口标识**：`GET /api/admin/erp/shop-qualification/expiring`（Controller：`ShopQualificationController.getExpiringQualifications`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:109`；方法头行 `111`）
- **模块/用途**：`erp`；查询即将过期的资质：获取指定天数内即将过期的店铺资质
- **返回类型**：`ApiResponse<List<ShopQualification>>`

**主要调用链**

- `ShopQualificationController.getExpiringQualifications`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:111`）
  - `ShopQualificationServiceImpl.getExpiringQualifications`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.getExpiringQualifications`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 113 行）：`return shopQualificationService.getExpiringQualifications(days);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.getExpiringQualifications(days);
```

`ShopQualificationServiceImpl.getExpiringQualifications`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:56`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.getExpiringQualifications:113 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.getExpiringQualifications），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 250. `GET /api/admin/erp/shop-qualification/shop/{shopId}` — 查询店铺的资质列表：获取指定店铺的所有资质

- **接口标识**：`GET /api/admin/erp/shop-qualification/shop/{shopId}`（Controller：`ShopQualificationController.getShopQualifications`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:119`；方法头行 `121`）
- **模块/用途**：`erp`；查询店铺的资质列表：获取指定店铺的所有资质
- **返回类型**：`ApiResponse<List<ShopQualification>>`

**主要调用链**

- `ShopQualificationController.getShopQualifications`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:121`）
  - `ShopQualificationServiceImpl.getShopQualifications`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.getShopQualifications`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 123 行）：`return shopQualificationService.getShopQualifications(shopId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.getShopQualifications(shopId);
```

`ShopQualificationServiceImpl.getShopQualifications`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.getShopQualifications:123 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.getShopQualifications），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 251. `POST /api/admin/erp/shop-qualification/upload` — 上传资质图片：上传资质证书图片

- **接口标识**：`POST /api/admin/erp/shop-qualification/upload`（Controller：`ShopQualificationController.uploadImage`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:129`；方法头行 `131`）
- **模块/用途**：`erp`；上传资质图片：上传资质证书图片
- **返回类型**：`ApiResponse<Map<String, String>>`

**主要调用链**

- `ShopQualificationController.uploadImage`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:131`）
  - `ShopQualificationServiceImpl.uploadQualificationImage`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:61`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.uploadQualificationImage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 133 行）：`return shopQualificationService.uploadQualificationImage(file);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.uploadQualificationImage(file);
```

`ShopQualificationServiceImpl.uploadQualificationImage`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:61`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.uploadImage:133 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.uploadQualificationImage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 252. `DELETE /api/admin/erp/shop-qualification/batch` — 批量删除资质：批量删除指定的店铺资质

- **接口标识**：`DELETE /api/admin/erp/shop-qualification/batch`（Controller：`ShopQualificationController.batchDelete`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:139`；方法头行 `141`）
- **模块/用途**：`erp`；批量删除资质：批量删除指定的店铺资质
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopQualificationController.batchDelete`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:141`）
  - `ShopQualificationServiceImpl.batchDelete`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:66`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.batchDelete`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 143 行）：`return shopQualificationService.batchDelete(ids);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.batchDelete(ids);
```

`ShopQualificationServiceImpl.batchDelete`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:66`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.batchDelete:143 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.batchDelete），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 253. `GET /api/admin/erp/shop-qualification/statistics` — 统计资质数据：统计店铺资质的数量、状态分布等

- **接口标识**：`GET /api/admin/erp/shop-qualification/statistics`（Controller：`ShopQualificationController.getStatistics`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:149`；方法头行 `151`）
- **模块/用途**：`erp`；统计资质数据：统计店铺资质的数量、状态分布等
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ShopQualificationController.getStatistics`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:151`）
  - `ShopQualificationServiceImpl.getStatistics`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:71`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.getStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 153 行）：`return shopQualificationService.getStatistics(shopId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.getStatistics(shopId);
```

`ShopQualificationServiceImpl.getStatistics`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:71`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.getStatistics:153 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.getStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 254. `GET /api/admin/erp/shop-qualification/expired` — 查询已过期的资质：获取所有已过期的店铺资质

- **接口标识**：`GET /api/admin/erp/shop-qualification/expired`（Controller：`ShopQualificationController.getExpiredQualifications`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:159`；方法头行 `161`）
- **模块/用途**：`erp`；查询已过期的资质：获取所有已过期的店铺资质
- **返回类型**：`ApiResponse<List<ShopQualification>>`

**主要调用链**

- `ShopQualificationController.getExpiredQualifications`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:161`）
  - `ShopQualificationServiceImpl.getExpiredQualifications`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:76`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.getExpiredQualifications`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 162 行）：`return shopQualificationService.getExpiredQualifications();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.getExpiredQualifications();
```

`ShopQualificationServiceImpl.getExpiredQualifications`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:76`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.getExpiredQualifications:162 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.getExpiredQualifications），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 255. `PUT /api/admin/erp/shop-qualification/{id}/status` — 更新资质状态：手动更新资质状态

- **接口标识**：`PUT /api/admin/erp/shop-qualification/{id}/status`（Controller：`ShopQualificationController.updateStatus`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:168`；方法头行 `170`）
- **模块/用途**：`erp`；更新资质状态：手动更新资质状态
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopQualificationController.updateStatus`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:170`）
  - `ShopQualificationServiceImpl.updateStatus`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:81`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.updateStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 173 行）：`return shopQualificationService.updateStatus(id, status);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.updateStatus(id, status);
```

`ShopQualificationServiceImpl.updateStatus`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:81`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.updateStatus:173 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.updateStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 256. `GET /api/admin/erp/shop-qualification/pending` — 查询待审核的资质：获取所有待审核的店铺资质

- **接口标识**：`GET /api/admin/erp/shop-qualification/pending`（Controller：`ShopQualificationController.getPendingQualifications`，`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:179`；方法头行 `181`）
- **模块/用途**：`erp`；查询待审核的资质：获取所有待审核的店铺资质
- **返回类型**：`ApiResponse<List<ShopQualification>>`

**主要调用链**

- `ShopQualificationController.getPendingQualifications`（`src/main/java/com/petshop/controller/erp/ShopQualificationController.java:181`）
  - `ShopQualificationServiceImpl.getPendingQualifications`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:86`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopQualificationServiceImpl.getPendingQualifications`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 182 行）：`return shopQualificationService.getPendingQualifications();`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopQualificationService.getPendingQualifications();
```

`ShopQualificationServiceImpl.getPendingQualifications`（`src/main/java/com/petshop/service/erp/shop/impl/ShopQualificationServiceImpl.java:86`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 1 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ShopQualificationController.getPendingQualifications:182 接收者 shopQualificationService 静态匹配到多个实现类：ShopQualificationServiceImpl, ShopQualificationServiceImpl；已全部展开，运行时选择待确认
  - 调用链服务方法为占位/桩实现（ShopQualificationServiceImpl.getPendingQualifications），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 257. `GET /api/admin/erp/shop-violation/list` — 分页查询店铺违规列表：支持按店铺 ID、违规类型、处理状态筛选

- **接口标识**：`GET /api/admin/erp/shop-violation/list`（Controller：`ShopViolationController.getList`，`src/main/java/com/petshop/controller/erp/ShopViolationController.java:31`；方法头行 `33`）
- **模块/用途**：`erp`；分页查询店铺违规列表：支持按店铺 ID、违规类型、处理状态筛选
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ShopViolationController.getList`（`src/main/java/com/petshop/controller/erp/ShopViolationController.java:33`）
  - `ShopViolationServiceImpl.getShopViolationPage`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:21`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopViolationServiceImpl.getShopViolationPage`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 39 行）：`return shopViolationService.getShopViolationPage(shopId, violationType, status, pageNum, pageSize);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopViolationService.getShopViolationPage(shopId, violationType, status, pageNum, pageSize);
```

`ShopViolationServiceImpl.getShopViolationPage`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:21`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopViolationServiceImpl.getShopViolationPage），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 258. `GET /api/admin/erp/shop-violation/{id}` — 查询店铺违规详情：根据违规 ID 查询详细信息

- **接口标识**：`GET /api/admin/erp/shop-violation/{id}`（Controller：`ShopViolationController.getDetail`，`src/main/java/com/petshop/controller/erp/ShopViolationController.java:45`；方法头行 `47`）
- **模块/用途**：`erp`；查询店铺违规详情：根据违规 ID 查询详细信息
- **返回类型**：`ApiResponse<ShopViolation>`

**主要调用链**

- `ShopViolationController.getDetail`（`src/main/java/com/petshop/controller/erp/ShopViolationController.java:47`）
  - `ShopViolationServiceImpl.getShopViolationDetail`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:26`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopViolationServiceImpl.getShopViolationDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 49 行）：`return shopViolationService.getShopViolationDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopViolationService.getShopViolationDetail(id);
```

`ShopViolationServiceImpl.getShopViolationDetail`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:26`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopViolationServiceImpl.getShopViolationDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 259. `POST /api/admin/erp/shop-violation/create` — 创建店铺违规记录：新增店铺违规记录

- **接口标识**：`POST /api/admin/erp/shop-violation/create`（Controller：`ShopViolationController.create`，`src/main/java/com/petshop/controller/erp/ShopViolationController.java:55`；方法头行 `57`）
- **模块/用途**：`erp`；创建店铺违规记录：新增店铺违规记录
- **返回类型**：`ApiResponse<ShopViolation>`

**主要调用链**

- `ShopViolationController.create`（`src/main/java/com/petshop/controller/erp/ShopViolationController.java:57`）
  - `ShopViolationServiceImpl.createShopViolation`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopViolationServiceImpl.createShopViolation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return shopViolationService.createShopViolation(shopViolation);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopViolationService.createShopViolation(shopViolation);
```

`ShopViolationServiceImpl.createShopViolation`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopViolationServiceImpl.createShopViolation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 260. `PUT /api/admin/erp/shop-violation/update` — 更新店铺违规：修改店铺违规信息

- **接口标识**：`PUT /api/admin/erp/shop-violation/update`（Controller：`ShopViolationController.update`，`src/main/java/com/petshop/controller/erp/ShopViolationController.java:65`；方法头行 `67`）
- **模块/用途**：`erp`；更新店铺违规：修改店铺违规信息
- **返回类型**：`ApiResponse<ShopViolation>`

**主要调用链**

- `ShopViolationController.update`（`src/main/java/com/petshop/controller/erp/ShopViolationController.java:67`）
  - `ShopViolationServiceImpl.updateShopViolation`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:36`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopViolationServiceImpl.updateShopViolation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 69 行）：`return shopViolationService.updateShopViolation(shopViolation);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopViolationService.updateShopViolation(shopViolation);
```

`ShopViolationServiceImpl.updateShopViolation`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:36`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopViolationServiceImpl.updateShopViolation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 261. `DELETE /api/admin/erp/shop-violation/{id}` — 删除店铺违规：删除指定的店铺违规记录

- **接口标识**：`DELETE /api/admin/erp/shop-violation/{id}`（Controller：`ShopViolationController.delete`，`src/main/java/com/petshop/controller/erp/ShopViolationController.java:75`；方法头行 `77`）
- **模块/用途**：`erp`；删除店铺违规：删除指定的店铺违规记录
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopViolationController.delete`（`src/main/java/com/petshop/controller/erp/ShopViolationController.java:77`）
  - `ShopViolationServiceImpl.deleteShopViolation`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:41`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopViolationServiceImpl.deleteShopViolation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return shopViolationService.deleteShopViolation(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopViolationService.deleteShopViolation(id);
```

`ShopViolationServiceImpl.deleteShopViolation`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:41`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopViolationServiceImpl.deleteShopViolation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 262. `PUT /api/admin/erp/shop-violation/{id}/process` — 处理违规：处理店铺违规并施加处罚

- **接口标识**：`PUT /api/admin/erp/shop-violation/{id}/process`（Controller：`ShopViolationController.processViolation`，`src/main/java/com/petshop/controller/erp/ShopViolationController.java:85`；方法头行 `87`）
- **模块/用途**：`erp`；处理违规：处理店铺违规并施加处罚
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopViolationController.processViolation`（`src/main/java/com/petshop/controller/erp/ShopViolationController.java:87`）
  - `ShopViolationServiceImpl.processViolation`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:46`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopViolationServiceImpl.processViolation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return shopViolationService.processViolation(id, penaltyType, penaltyAmount, description);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopViolationService.processViolation(id, penaltyType, penaltyAmount, description);
```

`ShopViolationServiceImpl.processViolation`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:46`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopViolationServiceImpl.processViolation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 263. `PUT /api/admin/erp/shop-violation/{id}/appeal` — 处理申诉：处理店铺违规申诉

- **接口标识**：`PUT /api/admin/erp/shop-violation/{id}/appeal`（Controller：`ShopViolationController.processAppeal`，`src/main/java/com/petshop/controller/erp/ShopViolationController.java:98`；方法头行 `100`）
- **模块/用途**：`erp`；处理申诉：处理店铺违规申诉
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `ShopViolationController.processAppeal`（`src/main/java/com/petshop/controller/erp/ShopViolationController.java:100`）
  - `ShopViolationServiceImpl.processAppeal`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:51`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopViolationServiceImpl.processAppeal`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 104 行）：`return shopViolationService.processAppeal(id, approved, opinion);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopViolationService.processAppeal(id, approved, opinion);
```

`ShopViolationServiceImpl.processAppeal`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:51`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopViolationServiceImpl.processAppeal），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 264. `GET /api/admin/erp/shop-violation/shop/{shopId}/history` — 查询店铺违规历史：获取店铺的所有违规历史记录

- **接口标识**：`GET /api/admin/erp/shop-violation/shop/{shopId}/history`（Controller：`ShopViolationController.getShopHistory`，`src/main/java/com/petshop/controller/erp/ShopViolationController.java:110`；方法头行 `112`）
- **模块/用途**：`erp`；查询店铺违规历史：获取店铺的所有违规历史记录
- **返回类型**：`ApiResponse<List<ShopViolation>>`

**主要调用链**

- `ShopViolationController.getShopHistory`（`src/main/java/com/petshop/controller/erp/ShopViolationController.java:112`）
  - `ShopViolationServiceImpl.getShopViolationHistory`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:56`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopViolationServiceImpl.getShopViolationHistory`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 114 行）：`return shopViolationService.getShopViolationHistory(shopId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopViolationService.getShopViolationHistory(shopId);
```

`ShopViolationServiceImpl.getShopViolationHistory`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:56`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopViolationServiceImpl.getShopViolationHistory），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 265. `GET /api/admin/erp/shop-violation/statistics` — 统计违规数据：统计店铺违规数据

- **接口标识**：`GET /api/admin/erp/shop-violation/statistics`（Controller：`ShopViolationController.getStatistics`，`src/main/java/com/petshop/controller/erp/ShopViolationController.java:120`；方法头行 `122`）
- **模块/用途**：`erp`；统计违规数据：统计店铺违规数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ShopViolationController.getStatistics`（`src/main/java/com/petshop/controller/erp/ShopViolationController.java:122`）
  - `ShopViolationServiceImpl.getViolationStatistics`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:61`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ShopViolationServiceImpl.getViolationStatistics`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 124 行）：`return shopViolationService.getViolationStatistics(shopId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return shopViolationService.getViolationStatistics(shopId);
```

`ShopViolationServiceImpl.getViolationStatistics`（`src/main/java/com/petshop/service/erp/shop/impl/ShopViolationServiceImpl.java:61`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ShopViolationServiceImpl.getViolationStatistics），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 266. `GET /api/merchant/erp/warehouse/list` — 查询仓库列表

- **接口标识**：`GET /api/merchant/erp/warehouse/list`（Controller：`WarehouseController.getWarehouseList`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:38`；方法头行 `39`）
- **模块/用途**：`erp`；查询仓库列表
- **返回类型**：`ApiResponse<List<Warehouse>>`

**主要调用链**

- `WarehouseController.getWarehouseList`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:39`）
  - `WarehouseServiceImpl.getWarehouseList`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseServiceImpl.getWarehouseList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 40 行）：`return warehouseService.getWarehouseList(merchantId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseService.getWarehouseList(merchantId);
```

`WarehouseServiceImpl.getWarehouseList`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseServiceImpl.java:19`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseServiceImpl.getWarehouseList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 267. `GET /api/merchant/erp/warehouse/{id}` — 查询仓库详情

- **接口标识**：`GET /api/merchant/erp/warehouse/{id}`（Controller：`WarehouseController.getWarehouseDetail`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:46`；方法头行 `47`）
- **模块/用途**：`erp`；查询仓库详情
- **返回类型**：`ApiResponse<Warehouse>`

**主要调用链**

- `WarehouseController.getWarehouseDetail`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:47`）
  - `WarehouseServiceImpl.getWarehouseDetail`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseServiceImpl.getWarehouseDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 48 行）：`return warehouseService.getWarehouseDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseService.getWarehouseDetail(id);
```

`WarehouseServiceImpl.getWarehouseDetail`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseServiceImpl.java:24`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseServiceImpl.getWarehouseDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 268. `POST /api/merchant/erp/warehouse/create` — 创建仓库

- **接口标识**：`POST /api/merchant/erp/warehouse/create`（Controller：`WarehouseController.createWarehouse`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:54`；方法头行 `55`）
- **模块/用途**：`erp`；创建仓库
- **返回类型**：`ApiResponse<Warehouse>`

**主要调用链**

- `WarehouseController.createWarehouse`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:55`）
  - `WarehouseServiceImpl.createWarehouse`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseServiceImpl.createWarehouse`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 56 行）：`return warehouseService.createWarehouse(warehouse);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseService.createWarehouse(warehouse);
```

`WarehouseServiceImpl.createWarehouse`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseServiceImpl.java:29`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseServiceImpl.createWarehouse），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 269. `PUT /api/merchant/erp/warehouse/update` — 更新仓库

- **接口标识**：`PUT /api/merchant/erp/warehouse/update`（Controller：`WarehouseController.updateWarehouse`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:62`；方法头行 `63`）
- **模块/用途**：`erp`；更新仓库
- **返回类型**：`ApiResponse<Warehouse>`

**主要调用链**

- `WarehouseController.updateWarehouse`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:63`）
  - `WarehouseServiceImpl.updateWarehouse`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseServiceImpl.updateWarehouse`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 64 行）：`return warehouseService.updateWarehouse(warehouse);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseService.updateWarehouse(warehouse);
```

`WarehouseServiceImpl.updateWarehouse`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseServiceImpl.java:34`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseServiceImpl.updateWarehouse），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 270. `DELETE /api/merchant/erp/warehouse/{id}` — 删除仓库

- **接口标识**：`DELETE /api/merchant/erp/warehouse/{id}`（Controller：`WarehouseController.deleteWarehouse`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:70`；方法头行 `71`）
- **模块/用途**：`erp`；删除仓库
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `WarehouseController.deleteWarehouse`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:71`）
  - `WarehouseServiceImpl.deleteWarehouse`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseServiceImpl.deleteWarehouse`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 72 行）：`return warehouseService.deleteWarehouse(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseService.deleteWarehouse(id);
```

`WarehouseServiceImpl.deleteWarehouse`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseServiceImpl.java:39`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseServiceImpl.deleteWarehouse），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 271. `GET /api/merchant/erp/warehouse/location/list` — 查询库位列表

- **接口标识**：`GET /api/merchant/erp/warehouse/location/list`（Controller：`WarehouseController.getLocationList`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:80`；方法头行 `81`）
- **模块/用途**：`erp`；查询库位列表
- **返回类型**：`ApiResponse<List<WarehouseLocation>>`

**主要调用链**

- `WarehouseController.getLocationList`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:81`）
  - `WarehouseLocationServiceImpl.getLocationList`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseLocationServiceImpl.java:18`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseLocationServiceImpl.getLocationList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 82 行）：`return warehouseLocationService.getLocationList(warehouseId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseLocationService.getLocationList(warehouseId);
```

`WarehouseLocationServiceImpl.getLocationList`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseLocationServiceImpl.java:18`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseLocationServiceImpl.getLocationList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 272. `GET /api/merchant/erp/warehouse/location/{id}` — 查询库位详情

- **接口标识**：`GET /api/merchant/erp/warehouse/location/{id}`（Controller：`WarehouseController.getLocationDetail`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:88`；方法头行 `89`）
- **模块/用途**：`erp`；查询库位详情
- **返回类型**：`ApiResponse<WarehouseLocation>`

**主要调用链**

- `WarehouseController.getLocationDetail`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:89`）
  - `WarehouseLocationServiceImpl.getLocationDetail`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseLocationServiceImpl.java:23`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseLocationServiceImpl.getLocationDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 90 行）：`return warehouseLocationService.getLocationDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseLocationService.getLocationDetail(id);
```

`WarehouseLocationServiceImpl.getLocationDetail`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseLocationServiceImpl.java:23`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseLocationServiceImpl.getLocationDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 273. `POST /api/merchant/erp/warehouse/location/create` — 创建库位

- **接口标识**：`POST /api/merchant/erp/warehouse/location/create`（Controller：`WarehouseController.createLocation`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:96`；方法头行 `97`）
- **模块/用途**：`erp`；创建库位
- **返回类型**：`ApiResponse<WarehouseLocation>`

**主要调用链**

- `WarehouseController.createLocation`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:97`）
  - `WarehouseLocationServiceImpl.createLocation`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseLocationServiceImpl.java:28`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseLocationServiceImpl.createLocation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 98 行）：`return warehouseLocationService.createLocation(location);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseLocationService.createLocation(location);
```

`WarehouseLocationServiceImpl.createLocation`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseLocationServiceImpl.java:28`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseLocationServiceImpl.createLocation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 274. `PUT /api/merchant/erp/warehouse/location/update` — 更新库位

- **接口标识**：`PUT /api/merchant/erp/warehouse/location/update`（Controller：`WarehouseController.updateLocation`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:104`；方法头行 `105`）
- **模块/用途**：`erp`；更新库位
- **返回类型**：`ApiResponse<WarehouseLocation>`

**主要调用链**

- `WarehouseController.updateLocation`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:105`）
  - `WarehouseLocationServiceImpl.updateLocation`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseLocationServiceImpl.java:33`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseLocationServiceImpl.updateLocation`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 106 行）：`return warehouseLocationService.updateLocation(location);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseLocationService.updateLocation(location);
```

`WarehouseLocationServiceImpl.updateLocation`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseLocationServiceImpl.java:33`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseLocationServiceImpl.updateLocation），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 275. `GET /api/merchant/erp/warehouse/staff/list` — 查询人员列表

- **接口标识**：`GET /api/merchant/erp/warehouse/staff/list`（Controller：`WarehouseController.getStaffList`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:114`；方法头行 `115`）
- **模块/用途**：`erp`；查询人员列表
- **返回类型**：`ApiResponse<List<WarehouseStaff>>`

**主要调用链**

- `WarehouseController.getStaffList`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:115`）
  - `WarehouseStaffServiceImpl.getStaffList`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseStaffServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseStaffServiceImpl.getStaffList`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 116 行）：`return warehouseStaffService.getStaffList(warehouseId);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseStaffService.getStaffList(warehouseId);
```

`WarehouseStaffServiceImpl.getStaffList`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseStaffServiceImpl.java:19`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseStaffServiceImpl.getStaffList），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 276. `GET /api/merchant/erp/warehouse/staff/{id}` — 查询人员详情

- **接口标识**：`GET /api/merchant/erp/warehouse/staff/{id}`（Controller：`WarehouseController.getStaffDetail`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:122`；方法头行 `123`）
- **模块/用途**：`erp`；查询人员详情
- **返回类型**：`ApiResponse<WarehouseStaff>`

**主要调用链**

- `WarehouseController.getStaffDetail`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:123`）
  - `WarehouseStaffServiceImpl.getStaffDetail`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseStaffServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseStaffServiceImpl.getStaffDetail`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 124 行）：`return warehouseStaffService.getStaffDetail(id);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseStaffService.getStaffDetail(id);
```

`WarehouseStaffServiceImpl.getStaffDetail`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseStaffServiceImpl.java:24`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseStaffServiceImpl.getStaffDetail），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 277. `POST /api/merchant/erp/warehouse/staff/create` — 创建人员

- **接口标识**：`POST /api/merchant/erp/warehouse/staff/create`（Controller：`WarehouseController.createStaff`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:130`；方法头行 `131`）
- **模块/用途**：`erp`；创建人员
- **返回类型**：`ApiResponse<WarehouseStaff>`

**主要调用链**

- `WarehouseController.createStaff`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:131`）
  - `WarehouseStaffServiceImpl.createStaff`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseStaffServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseStaffServiceImpl.createStaff`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 132 行）：`return warehouseStaffService.createStaff(staff);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseStaffService.createStaff(staff);
```

`WarehouseStaffServiceImpl.createStaff`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseStaffServiceImpl.java:29`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseStaffServiceImpl.createStaff），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 278. `PUT /api/merchant/erp/warehouse/staff/update` — 更新人员

- **接口标识**：`PUT /api/merchant/erp/warehouse/staff/update`（Controller：`WarehouseController.updateStaff`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:138`；方法头行 `139`）
- **模块/用途**：`erp`；更新人员
- **返回类型**：`ApiResponse<WarehouseStaff>`

**主要调用链**

- `WarehouseController.updateStaff`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:139`）
  - `WarehouseStaffServiceImpl.updateStaff`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseStaffServiceImpl.java:34`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`WarehouseStaffServiceImpl.updateStaff`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 140 行）：`return warehouseStaffService.updateStaff(staff);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return warehouseStaffService.updateStaff(staff);
```

`WarehouseStaffServiceImpl.updateStaff`（`src/main/java/com/petshop/service/erp/warehouse/impl/WarehouseStaffServiceImpl.java:34`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（WarehouseStaffServiceImpl.updateStaff），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 279. `POST /api/merchant/erp/warehouse/cold-chain/record` — 记录温度

- **接口标识**：`POST /api/merchant/erp/warehouse/cold-chain/record`（Controller：`WarehouseController.recordTemperature`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:148`；方法头行 `149`）
- **模块/用途**：`erp`；记录温度
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `WarehouseController.recordTemperature`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:149`）
  - `ColdChainServiceImpl.recordTemperature`（`src/main/java/com/petshop/service/erp/warehouse/impl/ColdChainServiceImpl.java:19`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ColdChainServiceImpl.recordTemperature`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 150 行）：`return coldChainService.recordTemperature(record);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return coldChainService.recordTemperature(record);
```

`ColdChainServiceImpl.recordTemperature`（`src/main/java/com/petshop/service/erp/warehouse/impl/ColdChainServiceImpl.java:19`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ColdChainServiceImpl.recordTemperature），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 280. `GET /api/merchant/erp/warehouse/cold-chain/records` — 查询温度记录

- **接口标识**：`GET /api/merchant/erp/warehouse/cold-chain/records`（Controller：`WarehouseController.getTemperatureRecords`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:156`；方法头行 `157`）
- **模块/用途**：`erp`；查询温度记录
- **返回类型**：`ApiResponse<List<ColdChainRecord>>`

**主要调用链**

- `WarehouseController.getTemperatureRecords`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:157`）
  - `ColdChainServiceImpl.getTemperatureRecords`（`src/main/java/com/petshop/service/erp/warehouse/impl/ColdChainServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ColdChainServiceImpl.getTemperatureRecords`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 161 行）：`return coldChainService.getTemperatureRecords(warehouseId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return coldChainService.getTemperatureRecords(warehouseId, startDate, endDate);
```

`ColdChainServiceImpl.getTemperatureRecords`（`src/main/java/com/petshop/service/erp/warehouse/impl/ColdChainServiceImpl.java:24`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ColdChainServiceImpl.getTemperatureRecords），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 281. `GET /api/merchant/erp/warehouse/cold-chain/alerts` — 查询温度异常记录

- **接口标识**：`GET /api/merchant/erp/warehouse/cold-chain/alerts`（Controller：`WarehouseController.getTemperatureAlerts`，`src/main/java/com/petshop/controller/erp/WarehouseController.java:167`；方法头行 `168`）
- **模块/用途**：`erp`；查询温度异常记录
- **返回类型**：`ApiResponse<List<ColdChainRecord>>`

**主要调用链**

- `WarehouseController.getTemperatureAlerts`（`src/main/java/com/petshop/controller/erp/WarehouseController.java:168`）
  - `ColdChainServiceImpl.getTemperatureAlerts`（`src/main/java/com/petshop/service/erp/warehouse/impl/ColdChainServiceImpl.java:31`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ColdChainServiceImpl.getTemperatureAlerts`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：@PreAuthorize("hasRole('MERCHANT')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 172 行）：`return coldChainService.getTemperatureAlerts(warehouseId, startDate, endDate);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return coldChainService.getTemperatureAlerts(warehouseId, startDate, endDate);
```

`ColdChainServiceImpl.getTemperatureAlerts`（`src/main/java/com/petshop/service/erp/warehouse/impl/ColdChainServiceImpl.java:31`；方法体共 1 行）：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ColdChainServiceImpl.getTemperatureAlerts），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。