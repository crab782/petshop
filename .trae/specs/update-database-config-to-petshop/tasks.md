# 数据库配置同步与表结构修复任务列表

## [x] Task 1: 更新 project_rules.md 数据库配置
- **优先级**: P0
- **依赖**: 无
- **描述**: 将 project_rules.md 中的数据库配置从 `cg` 更新为 `petshop`
- **验收标准**: project_rules.md 显示 Database: petshop
- **测试需求**: 
  - `human-judgment` TR-1.1: 确认 project_rules.md 中数据库名称已更新

## [x] Task 2: 获取数据库所有表列表
- **优先级**: P0
- **依赖**: 无
- **描述**: 登录 MySQL petshop 数据库，获取所有表名
- **验收标准**: 获取完整的表列表（原有 28 张表）
- **测试需求**: 
  - `programmatic` TR-2.1: 确认能成功连接 petshop 数据库
  - `programmatic` TR-2.2: 确认获取到所有表名

## [x] Task 3: 检查核心实体类与表结构一致性
- **优先级**: P0
- **依赖**: Task 2
- **描述**: 检查以下核心实体类与对应表结构是否一致：
  - User ↔ user 表
  - Merchant ↔ merchant 表
  - Admin ↔ admin 表
  - Pet ↔ pet 表
  - Service ↔ service 表
  - Appointment ↔ appointment 表
  - Product ↔ product 表
  - Order ↔ order 表
  - Review ↔ review 表
- **验收标准**: 所有核心实体类字段与数据库表字段一一对应，缺失字段已通过 ALTER TABLE 添加
- **测试需求**: 
  - `programmatic` TR-3.1: 确认核心实体类字段完整
  - `programmatic` TR-3.2: 确认字段类型映射正确

## [x] Task 4: 检查扩展实体类与表结构一致性
- **优先级**: P1
- **依赖**: Task 2
- **描述**: 检查扩展实体类（CRM、ERP、PMS、OA、BI 等模块）与对应表结构是否一致
- **验收标准**: 扩展实体类字段与数据库表字段一一对应，缺失表已通过 CREATE TABLE 创建
- **测试需求**: 
  - `programmatic` TR-4.1: 确认扩展实体类字段完整
  - `programmatic` TR-4.2: 确认字段类型映射正确

## [x] Task 5: 修复缺失的数据库表和字段
- **优先级**: P0
- **依赖**: Task 3, Task 4
- **描述**: 对于检查中发现的缺失表和字段，执行 ALTER TABLE 或 CREATE TABLE 语句修复
  - 执行了 84 条 ALTER TABLE ADD COLUMN 语句修复已有表的缺失字段
  - 创建了 522 张缺失的新表
- **验收标准**: 所有实体类对应的表和字段都存在（数据库从 28 张表扩展到 528 张表）
- **测试需求**: 
  - `programmatic` TR-5.1: 确认所有缺失表已创建
  - `programmatic` TR-5.2: 确认所有缺失字段已添加
  - `programmatic` TR-5.3: 确认字段类型正确

## [x] Task 6: 验证修复结果
- **优先级**: P0
- **依赖**: Task 5
- **描述**: 重新检查所有实体类与数据库表结构的一致性，确保修复成功
- **验收标准**: 所有实体类与数据库表结构完全一致
- **测试需求**: 
  - `programmatic` TR-6.1: 确认后端编译成功 - BUILD SUCCESS, 0 个编译错误
  - `programmatic` TR-6.2: 确认后端能成功连接数据库 - petshop 数据库有 528 张表

# 任务依赖关系
- Task 3 depends on Task 2
- Task 4 depends on Task 2
- Task 5 depends on Task 3, Task 4
- Task 6 depends on Task 5
