# Tasks

## Task 1: 扫描医疗和 HIS 模块问题
- [ ] 子任务 1.1: 列出 `service/his/` 下所有 Service 接口
- [ ] 子任务 1.2: 列出医疗记录、处方、检查等相关 Service 接口
- [ ] 子任务 1.3: 检查每个接口是否有对应的 ServiceImpl
- [ ] 子任务 1.4: 识别实体类和 DTO 引用问题

## Task 2: 修复 HIS 模块
- [ ] 子任务 2.1: 修复 `service/his/HisDrugService` 实现
- [ ] 子任务 2.2: 修复 `service/his/HisExaminationService` 实现
- [ ] 子任务 2.3: 修复 `service/his/HisMedicalRecordService` 实现
- [ ] 子任务 2.4: 修复 `service/his/HisSurgeryService` 实现
- [ ] 子任务 2.5: 修复 `service/his/HisTreatmentService` 实现

## Task 3: 修复医疗相关服务
- [ ] 子任务 3.1: 修复医疗记录相关 ServiceImpl
- [ ] 子任务 3.2: 修复处方相关 ServiceImpl
- [ ] 子任务 3.3: 修复检查报告相关 ServiceImpl

## Task 4: 修复实体类和 DTO
- [ ] 子任务 4.1: 修复 `entity/his/` 下的实体类
- [ ] 子任务 4.2: 修复 `dto/his/` 下的 DTO

## Task 5: 编译验证
- [ ] 子任务 5.1: 运行 `mvn clean compile` 验证编译通过
- [ ] 子任务 5.2: 修复任何编译错误

## Task 6: Git 提交
- [ ] 子任务 6.1: 每修改一批文件后执行 git add 和 git commit

# Task Dependencies
- Task 2 和 Task 3 依赖 Task 1
- Task 4 依赖 Task 2 和 Task 3
- Task 5 依赖 Task 4
- Task 6 贯穿所有任务
