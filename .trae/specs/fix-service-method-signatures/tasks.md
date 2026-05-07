# Service接口与实现类方法签名统一修复任务清单

## Task 1: 准备工作
- [x] SubTask 1.1: 执行全量编译，记录当前编译错误数量和类型
- [x] SubTask 1.2: 扫描所有使用`com.petshop.dto.response.ApiResponse`的文件
- [x] SubTask 1.3: 扫描所有使用`javax.validation.constraints`的文件
- [x] SubTask 1.4: 生成需要修复的文件清单（按模块分组）

## Task 2: 统一ApiResponse类定义
- [x] SubTask 2.1: 确认`com.petshop.dto.ApiResponse`类的完整性
- [x] SubTask 2.2: 删除`com.petshop.dto.response.ApiResponse`类文件
- [x] SubTask 2.3: 验证删除后不影响其他代码（编译检查）

## Task 3: 修复validation注解导入问题
- [x] SubTask 3.1: 修复`MerchantQualificationRequest.java`的validation注解导入
- [x] SubTask 3.2: 修复`QualificationReviewRequest.java`的validation注解导入
- [x] SubTask 3.3: 执行局部编译验证，确认validation错误已解决

## Task 4: 修复ERP模块ServiceImpl文件
- [x] SubTask 4.1: 修复`WarehouseLocationServiceImpl.java`
  - 替换导入语句：`com.petshop.dto.response.ApiResponse` → `com.petshop.dto.ApiResponse`
  - 验证方法签名与接口一致
  - 执行局部编译验证
- [x] SubTask 4.2: 修复`WarehouseServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.3: 修复`WarehouseStaffServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.4: 修复`ColdChainServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.5: 修复`ShopLevelServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.6: 修复`ShopViolationServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.7: 修复`ShopQualificationServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.8: 修复`ShopClosureServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.9: 修复`ShopAuditServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.10: 修复`SalesStatisticsServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.11: 修复`SalesRankingServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.12: 修复`SalesAnalysisServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.13: 修复`SupplierServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.14: 修复`SupplierEvaluationServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.15: 修复`PurchasePlanServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.16: 修复`PurchaseOrderServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.17: 修复`InventoryWarningServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.18: 修复`InventoryWarningEnhancedServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.19: 修复`InventoryTransferServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.20: 修复`InventoryStatsServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.21: 修复`InventoryServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.22: 修复`InventoryProductServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.23: 修复`InventoryMedicineServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.24: 修复`InventoryLockServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.25: 修复`InventoryConsumableServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.26: 修复`InventoryCheckServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.27: 修复`ProductQualityServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.28: 修复`ProductPriceMonitorServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.29: 修复`ProductCategoryServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.30: 修复`ProductAuditServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.31: 修复`RefundManagementServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.32: 修复`FinancialStatementServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.33: 修复`FinanceReportServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.34: 修复`FinanceReconciliationServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.35: 修复`FinanceProfitServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.36: 修复`FinanceCostServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.37: 修复`DepositManagementServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.38: 修复`CommissionSettlementServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.39: 修复`PlatformRevenueServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 4.40: 执行ERP模块整体编译验证

## Task 5: 修复其他模块ServiceImpl文件
- [x] SubTask 5.1: 修复`MerchantStatsServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.2: 修复`MembershipServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.3: 修复`GrayReleaseServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.4: 修复`CouponServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.5: 修复`ComplianceServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.6: 修复`OperationsServiceImpl.java`（如存在）
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.7: 修复`ServiceDisputeServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.8: 修复`WorkOrderServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.9: 修复`HisSurgeryServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.10: 修复`HisDrugServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.11: 修复`LogisticsProviderServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.12: 修复`InventoryPredictionServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.13: 修复`MedicalResourceServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.14: 修复`PetSupplyDemandServiceImpl.java`
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.15: 修复`ProductCategoryServiceImpl.java`（category包）
  - 替换导入语句
  - 验证方法签名
  - 执行局部编译验证
- [x] SubTask 5.16: 执行其他模块整体编译验证

## Task 6: 修复Controller文件中的ApiResponse导入
- [x] SubTask 6.1: 扫描所有Controller文件中使用`com.petshop.dto.response.ApiResponse`的文件
- [x] SubTask 6.2: 批量替换Controller文件中的导入语句
- [x] SubTask 6.3: 执行Controller层编译验证

## Task 7: 全量编译验证
- [x] SubTask 7.1: 执行`mvn clean compile -DskipTests`
- [x] SubTask 7.2: 检查编译输出，确认0个编译错误
- [x] SubTask 7.3: 记录编译警告（如有）
- [x] SubTask 7.4: 生成编译成功报告

## Task 8: 后端启动验证
- [ ] SubTask 8.1: 执行`mvn spring-boot:run`
- [ ] SubTask 8.2: 监控启动日志，确认无异常
- [ ] SubTask 8.3: 验证应用成功监听8080端口
- [ ] SubTask 8.4: 测试`/api/health`接口，确认返回200状态码
- [ ] SubTask 8.5: 验证数据库连接正常
- [ ] SubTask 8.6: 验证核心业务功能正常

## Task 9: Git提交
- [ ] SubTask 9.1: 按文件逐个执行`git add`
- [ ] SubTask 9.2: 按文件逐个执行`git commit`（符合AGENTS.md规范）
- [ ] SubTask 9.3: 提交信息格式：`fix(api): 统一ApiResponse类导入，修复Service方法签名不匹配问题`
- [ ] SubTask 9.4: 推送到远程仓库

## Task 10: 文档更新
- [ ] SubTask 10.1: 更新修复报告，记录所有修改的文件
- [ ] SubTask 10.2: 更新checklist.md，标记所有检查项为完成
- [ ] SubTask 10.3: 生成最终验证报告

# Task Dependencies

- Task 2 依赖于 Task 1（准备工作完成）
- Task 3 依赖于 Task 2（ApiResponse类统一后）
- Task 4 依赖于 Task 3（validation问题解决后）
- Task 5 可与 Task 4 并行执行（不同模块）
- Task 6 依赖于 Task 4 和 Task 5（ServiceImpl修复完成）
- Task 7 依赖于 Task 6（所有修复完成）
- Task 8 依赖于 Task 7（编译成功）
- Task 9 依赖于 Task 8（启动验证成功）
- Task 10 依赖于 Task 9（Git提交完成）

# 并行执行策略

以下任务组可以并行执行：
- **组 1**: Task 4 和 Task 5（不同模块的ServiceImpl修复可并行）
- **组 2**: SubTask 4.1-4.39（ERP模块内的不同ServiceImpl文件可并行修复）
- **组 3**: SubTask 5.1-5.15（其他模块的不同ServiceImpl文件可并行修复）

# 修复优先级

**P0 - 最高优先级**（阻塞编译）:
- Task 2: 统一ApiResponse类定义
- Task 3: 修复validation注解导入问题

**P1 - 高优先级**:
- Task 4: 修复ERP模块ServiceImpl文件
- Task 5: 修复其他模块ServiceImpl文件

**P2 - 中优先级**:
- Task 6: 修复Controller文件

**P3 - 验证阶段**:
- Task 7: 全量编译验证
- Task 8: 后端启动验证
- Task 9: Git提交
- Task 10: 文档更新
