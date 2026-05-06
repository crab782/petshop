# Tasks

## Task 1: 扫描 ERP 模块问题
- [ ] 子任务 1.1: 列出 `service/erp/` 下所有子模块和 Service 接口
- [ ] 子任务 1.2: 检查每个接口是否有对应的 ServiceImpl
- [ ] 子任务 1.3: 识别有语法错误的 ServiceImpl 文件
- [ ] 子任务 1.4: 识别实体类引用问题

## Task 2: 修复库存管理模块
- [ ] 子任务 2.1: 修复 `service/erp/inventory/` 下的 ServiceImpl
- [ ] 子任务 2.2: 修复库存相关实体类引用

## Task 3: 修复采购和销售模块
- [ ] 子任务 3.1: 修复 `service/erp/purchase/` 下的 ServiceImpl
- [ ] 子任务 3.2: 修复 `service/erp/sales/` 下的 ServiceImpl

## Task 4: 修复财务模块
- [ ] 子任务 4.1: 修复 `service/erp/finance/` 下的 ServiceImpl
- [ ] 子任务 4.2: 修复财务相关实体类引用

## Task 5: 修复仓库和店铺模块
- [ ] 子任务 5.1: 修复 `service/erp/warehouse/` 下的 ServiceImpl
- [ ] 子任务 5.2: 修复 `service/erp/shop/` 下的 ServiceImpl

## Task 6: 修复产品管理模块
- [ ] 子任务 6.1: 修复 `service/erp/product/` 下的 ServiceImpl
- [ ] 子任务 6.2: 修复产品相关实体类引用

## Task 7: 编译验证
- [ ] 子任务 7.1: 运行 `mvn clean compile` 验证编译通过
- [ ] 子任务 7.2: 修复任何编译错误

## Task 8: Git 提交
- [ ] 子任务 8.1: 每修改一批文件后执行 git add 和 git commit

# Task Dependencies
- Task 2-6 依赖 Task 1
- Task 7 依赖 Task 2-6
- Task 8 贯穿所有任务
