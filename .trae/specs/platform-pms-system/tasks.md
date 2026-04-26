# 平台 PMS 系统任务列表

## 第一阶段：数据库和后端基础架构

- [x] **Task 1: 创建数据库迁移脚本**
  - [x] 创建 14 张新表的 SQL 迁移文件
  - [x] 添加必要的索引和约束
  - [x] 插入基础分类数据和服务标准模板
  - [x] 验证数据库表结构正确性

- [x] **Task 2: 创建后端实体类**
  - [x] 创建所有新增表对应的 Entity 类
  - [x] 添加适当的 JPA/MyBatis 注解
  - [x] 实现必要的关联关系映射
  - [x] 添加 Lombok 注解简化代码

- [x] **Task 3: 创建 Mapper 接口**
  - [x] 为每个 Entity 创建对应的 Mapper 接口
  - [x] 定义基础 CRUD 方法
  - [x] 添加复杂查询方法（统计、分析等）

- [x] **Task 4: 创建 DTO 类**
  - [x] 创建请求 DTO（创建、更新、查询参数）
  - [x] 创建响应 DTO（详情、列表、统计数据）
  - [x] 添加验证注解

- [x] **Task 5: 创建 Service 层**
  - [x] 服务项目管控 Service（审核、分类、标准、定价、监控、违规、建议）
  - [x] 预约全局管理 Service（数据汇总、异常处理、资源调度）
  - [x] 运营项目管理 Service（项目 CRUD、任务管理、统计分析）
  - [x] 服务质量管控 Service（评价汇总、评分、培训管理）

- [x] **Task 6: 创建 Controller 层**
  - [x] 服务项目管控 Controller（7 个功能模块接口）
  - [x] 预约全局管理 Controller（4 个功能模块接口）
  - [x] 运营项目管理 Controller（4 个功能模块接口）
  - [x] 服务质量管控 Controller（5 个功能模块接口）
  - [x] PMS 首页统计接口 Controller

## 第二阶段：前端基础架构

- [x] **Task 7: 创建前端 API 调用模块**
  - [x] 创建 src/api/pms/service-control.ts（服务项目管控）
  - [x] 创建 src/api/pms/appointment-control.ts（预约管理）
  - [x] 创建 src/api/pms/operation-project.ts（运营项目）
  - [x] 创建 src/api/pms/quality-control.ts（服务质量）
  - [x] 创建 src/api/pms/dashboard.ts（首页统计）

- [x] **Task 8: 添加路由配置**
  - [x] 在 router/index.ts 中添加 PMS 相关路由
  - [x] 配置路由元信息（权限、标题、图标）
  - [x] 设置路由懒加载

- [x] **Task 9: 更新菜单配置**
  - [x] 在平台端菜单中添加 PMS 一级菜单
  - [x] 添加所有子菜单项
  - [x] 配置菜单权限

## 第三阶段：前端页面实现（并行执行）

### 服务项目管控模块
- [ ] **Task 10: PMS 首页**
  - [ ] 创建 src/views/admin/pms/dashboard/index.vue
  - [ ] 实现数据概览卡片（4 个模块关键指标）
  - [ ] 实现快捷入口
  - [ ] 实现待处理事项列表

- [ ] **Task 11: 服务审核管理**
  - [ ] 创建 src/views/admin/pms/service/audit-list/index.vue
  - [ ] 实现审核列表（待审核、已审核）
  - [ ] 实现审核详情弹窗
  - [ ] 实现审核通过/拒绝操作

- [ ] **Task 12: 服务分类管理**
  - [ ] 创建 src/views/admin/pms/service/category/index.vue
  - [ ] 实现分类树形展示
  - [ ] 实现分类 CRUD 操作
  - [ ] 实现拖拽排序

- [ ] **Task 13: 服务标准管理**
  - [ ] 创建 src/views/admin/pms/service/standard/index.vue
  - [ ] 实现标准列表
  - [ ] 实现标准编辑（富文本编辑器）
  - [ ] 实现版本管理

- [ ] **Task 14: 定价指导管理**
  - [ ] 创建 src/views/admin/pms/service/price-guide/index.vue
  - [ ] 实现定价列表
  - [ ] 实现定价设置
  - [ ] 实现价格区间可视化

- [ ] **Task 15: 服务质量监控**
  - [ ] 创建 src/views/admin/pms/service/quality-monitor/index.vue
  - [ ] 实现监控仪表盘
  - [ ] 实现趋势图表
  - [ ] 实现异常预警列表

- [ ] **Task 16: 违规处理管理**
  - [ ] 创建 src/views/admin/pms/service/violation/index.vue
  - [ ] 实现违规列表
  - [ ] 实现违规详情
  - [ ] 实现处理流程

- [ ] **Task 17: 优化建议管理**
  - [ ] 创建 src/views/admin/pms/service/suggestion/index.vue
  - [ ] 实现建议列表
  - [ ] 实现建议详情
  - [ ] 实现处理反馈

### 预约全局管理模块
- [ ] **Task 18: 预约数据汇总**
  - [ ] 创建 src/views/admin/pms/appointment/overview/index.vue
  - [ ] 实现数据概览
  - [ ] 实现多维度统计图表
  - [ ] 实现数据导出

- [ ] **Task 19: 预约监控**
  - [ ] 创建 src/views/admin/pms/appointment/monitor/index.vue
  - [ ] 实现实时监控大屏
  - [ ] 实现预约量趋势
  - [ ] 实现完成率/取消率分析

- [ ] **Task 20: 异常处理**
  - [ ] 创建 src/views/admin/pms/appointment/exception/index.vue
  - [ ] 实现异常列表
  - [ ] 实现异常详情
  - [ ] 实现处理操作

- [ ] **Task 21: 资源统筹**
  - [ ] 创建 src/views/admin/pms/appointment/resource/index.vue
  - [ ] 实现资源列表
  - [ ] 实现资源排班
  - [ ] 实现资源使用率分析

### 运营项目管理模块
- [ ] **Task 22: 项目列表**
  - [ ] 创建 src/views/admin/pms/project/list/index.vue
  - [ ] 实现项目列表
  - [ ] 实现项目筛选
  - [ ] 实现项目详情

- [ ] **Task 23: 项目创建/编辑**
  - [ ] 创建 src/views/admin/pms/project/edit/index.vue
  - [ ] 实现项目表单
  - [ ] 实现任务分解
  - [ ] 实现预算设置

- [ ] **Task 24: 项目监控**
  - [ ] 创建 src/views/admin/pms/project/monitor/index.vue
  - [ ] 实现进度跟踪
  - [ ] 实现数据监控
  - [ ] 实现预警提醒

- [ ] **Task 25: 效果统计**
  - [ ] 创建 src/views/admin/pms/project/statistics/index.vue
  - [ ] 实现统计报表
  - [ ] 实现效果分析
  - [ ] 实现数据可视化

### 服务质量管控模块
- [ ] **Task 26: 评价汇总**
  - [ ] 创建 src/views/admin/pms/quality/review-summary/index.vue
  - [ ] 实现评价列表
  - [ ] 实现多维度筛选
  - [ ] 实现评价分析

- [ ] **Task 27: 质量评分**
  - [ ] 创建 src/views/admin/pms/quality/score/index.vue
  - [ ] 实现评分列表
  - [ ] 实现评分趋势
  - [ ] 实现排名展示

- [ ] **Task 28: 异常处理**
  - [ ] 创建 src/views/admin/pms/quality/exception/index.vue
  - [ ] 实现异常列表
  - [ ] 实现处理流程
  - [ ] 实现统计报告

- [ ] **Task 29: 服务标准优化**
  - [ ] 创建 src/views/admin/pms/quality/standard-optimize/index.vue
  - [ ] 实现优化建议列表
  - [ ] 实现数据分析
  - [ ] 实现标准更新

- [ ] **Task 30: 培训管理**
  - [ ] 创建 src/views/admin/pms/quality/training/index.vue
  - [ ] 实现培训计划
  - [ ] 实现培训记录
  - [ ] 实现考核管理

## 第四阶段：集成测试和优化

- [ ] **Task 31: 后端单元测试**
  - [ ] 编写 Service 层单元测试
  - [ ] 编写 Controller 层单元测试
  - [ ] 确保测试覆盖率>80%

- [ ] **Task 32: 前端组件测试**
  - [ ] 编写关键组件测试
  - [ ] 测试用户交互流程
  - [ ] 测试边界情况

- [ ] **Task 33: 集成测试**
  - [ ] 测试完整业务流程
  - [ ] 测试模块间数据流转
  - [ ] 测试权限控制

- [ ] **Task 34: 性能优化**
  - [ ] 优化数据库查询
  - [ ] 添加必要的缓存
  - [ ] 优化前端加载速度

- [ ] **Task 35: 代码审查和修复**
  - [ ] 代码审查
  - [ ] 修复发现的问题
  - [ ] 优化代码质量

## 任务依赖关系

- Task 2-6 依赖于 Task 1（数据库表创建完成后才能实现后端）
- Task 7-9 依赖于 Task 6（后端接口完成后才能定义前端 API）
- Task 10-30 依赖于 Task 7-9（API 和路由完成后才能实现页面）
- Task 31-35 依赖于 Task 10-30（功能完成后才能进行测试）

## 并行执行策略

以下任务组可以并行执行：
- **组 1**: Task 2, Task 3, Task 4（实体、Mapper、DTO 可并行）
- **组 2**: Task 5（各模块 Service 可并行）
- **组 3**: Task 6（各模块 Controller 可并行）
- **组 4**: Task 7（各 API 模块可并行）
- **组 5**: Task 10-17（服务项目管控模块页面可并行）
- **组 6**: Task 18-21（预约管理模块页面可并行）
- **组 7**: Task 22-25（运营项目模块页面可并行）
- **组 8**: Task 26-30（服务质量模块页面可并行）
