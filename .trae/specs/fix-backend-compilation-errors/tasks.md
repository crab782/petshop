# 后端编译错误修复任务清单

## Task 1: 错误分析与分组
- [ ] 子任务 1.1: 执行全量编译获取完整错误列表
- [ ] 子任务 1.2: 分析错误类型并分类（返回类型不匹配、参数不匹配、方法未实现）
- [ ] 子任务 1.3: 按模块分组错误文件（ERP、HIS、BI、PMS、风控等）
- [ ] 子任务 1.4: 生成错误统计报告

## Task 2: 修复 ERP 模块错误
- [ ] 子任务 2.1: 修复 WarehouseLocationServiceImpl.java
  - 统一返回类型为 `ApiResponse<List<WarehouseLocation>>`
  - 修正所有方法签名与接口匹配
- [ ] 子任务 2.2: 修复 ShopLevelServiceImpl.java
  - 统一返回类型为 `ApiResponse<T>`
  - 修正所有方法签名与接口匹配
- [ ] 子任务 2.3: 修复其他 ERP 模块 ServiceImpl 文件
- [ ] 子任务 2.4: 编译验证 ERP 模块修复结果

## Task 3: 修复 HIS 模块错误
- [ ] 子任务 3.1: 修复 HisExaminationServiceImpl.java
  - 确保所有 Mapper 依赖已正确注入
  - 统一返回类型
- [ ] 子任务 3.2: 修复其他 HIS 模块 ServiceImpl 文件
- [ ] 子任务 3.3: 编译验证 HIS 模块修复结果

## Task 4: 修复 BI 模块错误
- [ ] 子任务 4.1: 修复 BiReportServiceImpl.java
  - 移除重复类定义
  - 添加缺失的 import
  - 统一返回类型
- [ ] 子任务 4.2: 修复其他 BI 模块 ServiceImpl 文件
- [ ] 子任务 4.3: 编译验证 BI 模块修复结果

## Task 5: 修复 PMS 模块错误
- [ ] 子任务 5.1: 修复 PmsPriceGuideServiceImpl.java
  - 添加缺失的 BigDecimal import
  - 统一返回类型
- [ ] 子任务 5.2: 修复其他 PMS 模块 ServiceImpl 文件
- [ ] 子任务 5.3: 编译验证 PMS 模块修复结果

## Task 6: 修复风控模块错误
- [ ] 子任务 6.1: 修复 RiskTransactionServiceImpl.java
  - 添加缺失的 PageResult import
  - 统一返回类型
- [ ] 子任务 6.2: 修复其他风控模块 ServiceImpl 文件
- [ ] 子任务 6.3: 编译验证风控模块修复结果

## Task 7: 修复其他模块错误
- [ ] 子任务 7.1: 扫描并修复剩余 ServiceImpl 文件
- [ ] 子任务 7.2: 处理非 ServiceImpl 相关的编译错误
- [ ] 子任务 7.3: 编译验证所有修复结果

## Task 8: 全量编译验证
- [ ] 子任务 8.1: 执行 `mvn clean compile -DskipTests`
- [ ] 子任务 8.2: 验证编译成功（0 个错误）
- [ ] 子任务 8.3: 记录最终编译结果

## Task 9: 后端启动测试
- [ ] 子任务 9.1: 执行 `mvn spring-boot:run` 启动后端
- [ ] 子任务 9.2: 等待服务完全启动（60-90 秒）
- [ ] 子任务 9.3: 测试 `/api/health` 接口
- [ ] 子任务 9.4: 验证数据库和 Redis 连接

## Task 10: Git 提交与文档更新
- [ ] 子任务 10.1: 提交所有修复代码
- [ ] 子任务 10.2: 更新测试报告
- [ ] 子任务 10.3: 更新 verify-backend-api 规格文档状态

# Task Dependencies

- Task 2, 3, 4, 5, 6, 7 依赖于 Task 1（错误分析）
- Task 8 依赖于 Task 2-7（所有模块修复完成）
- Task 9 依赖于 Task 8（编译成功）
- Task 10 依赖于 Task 9（启动成功）

# 修复优先级

**P0 - 最高优先级**（阻塞编译）:
- WarehouseLocationServiceImpl
- ShopLevelServiceImpl
- HisExaminationServiceImpl
- BiReportServiceImpl

**P1 - 高优先级**:
- PmsPriceGuideServiceImpl
- RiskTransactionServiceImpl
- 其他返回类型不匹配的文件

**P2 - 中优先级**:
- 缺少 import 的文件
- 其他小问题
