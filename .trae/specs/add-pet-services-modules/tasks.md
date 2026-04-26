# 宠物服务模块扩展 - Tasks

## Phase 1: 数据库和服务配置

### [ ] Task 1: 更新服务分类数据
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 创建 SQL 脚本初始化新增服务分类
  - 插入寄养服务分类 (boarding services)
  - 插入训练服务分类 (training services)
  - 插入出行服务分类 (transportation services)
  - 插入殡葬服务分类 (funeral services)
  - 插入其他服务分类 (other services)
  - 为每个大类添加子服务项
- **Acceptance Criteria**: 数据库中有完整的服务分类数据

### [ ] Task 2: 扩展服务实体类
- **Priority**: P0
- **Depends On**: Task 1
- **Description**:
  - 在 PetService 实体中添加服务类型字段 (serviceType)
  - 添加扩展属性字段 (如 boardingDays, trainingType, distance 等)
  - 更新相关 DTO 类
- **Acceptance Criteria**: 实体类支持新服务的所有属性

## Phase 2: 后端实现

### [ ] Task 3: 创建服务管理 API
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 扩展 AdminApiController 支持新服务管理
  - 添加服务分类的 CRUD 接口
  - 添加按类型筛选服务的接口
  - 添加服务搜索和过滤接口
- **Acceptance Criteria**: API 接口完整，支持所有新服务的管理

### [ ] Task 4: 扩展预约服务 API
- **Priority**: P0
- **Depends On**: Task 3
- **Description**:
  - 扩展 AppointmentService 支持新服务类型
  - 添加预约验证逻辑
  - 添加服务特有参数处理
  - 更新预约状态管理
- **Acceptance Criteria**: 预约 API 支持所有新服务

### [ ] Task 5: 添加商家端服务管理
- **Priority**: P0
- **Depends On**: Task 3
- **Description**:
  - 扩展 MerchantApiController 的服务管理接口
  - 添加商家创建/编辑新服务的接口
  - 添加服务库存管理（如床位数量）
  - 添加服务排期管理
- **Acceptance Criteria**: 商家可以完整管理新服务

## Phase 3: 前端实现 - 平台端

### [ ] Task 6: 平台端服务分类管理页面
- **Priority**: P0
- **Depends On**: Task 3
- **Description**:
  - 更新 service-category/index.vue
  - 添加新服务分类的展示和管理
  - 支持服务分类的增删改查
  - 支持批量操作
- **Acceptance Criteria**: 平台管理员可以管理所有服务分类

## Phase 4: 前端实现 - 商家端

### [ ] Task 7: 商家端服务管理页面
- **Priority**: P0
- **Depends On**: Task 5
- **Description**:
  - 更新 merchant/services/index.vue
  - 添加创建新服务的表单
  - 添加服务列表和筛选
  - 添加服务编辑和删除功能
  - 添加服务库存管理界面
- **Acceptance Criteria**: 商家可以创建和管理所有类型服务

### [ ] Task 8: 商家端服务排期管理
- **Priority**: P1
- **Depends On**: Task 7
- **Description**:
  - 扩展 schedule/index.vue
  - 支持新服务的排期
  - 添加床位/资源管理视图
  - 添加冲突检测
- **Acceptance Criteria**: 商家可以为新服务安排时间

## Phase 5: 前端实现 - 用户端

### [ ] Task 9: 用户端服务列表页面
- **Priority**: P0
- **Depends On**: Task 3
- **Description**:
  - 更新 service-list/index.vue
  - 添加服务分类筛选
  - 添加新服务的展示
  - 添加服务搜索功能
  - 优化服务卡片设计
- **Acceptance Criteria**: 用户可以浏览和搜索所有服务

### [ ] Task 10: 用户端服务详情页面
- **Priority**: P0
- **Depends On**: Task 9
- **Description**:
  - 更新 service-detail/index.vue
  - 展示服务详细信息
  - 显示服务评价
  - 添加服务预约入口
  - 展示服务提供者信息
- **Acceptance Criteria**: 用户可以查看服务详情并预约

### [ ] Task 11: 用户端预约确认页面
- **Priority**: P0
- **Depends On**: Task 4
- **Description**:
  - 更新 appointment-confirm/index.vue
  - 支持新服务的特有参数输入
  - 添加服务类型特定的表单字段
  - 优化预约流程
- **Acceptance Criteria**: 用户可以完成所有服务的预约

## Phase 6: 测试和文档

### [ ] Task 12: 编写单元测试
- **Priority**: P1
- **Depends On**: Task 3, Task 4
- **Description**:
  - 为新服务管理编写测试
  - 为预约流程编写测试
  - 验证服务分类逻辑
- **Acceptance Criteria**: 核心功能有测试覆盖

### [ ] Task 13: 集成测试
- **Priority**: P1
- **Depends On**: Task 12
- **Description**:
  - 测试完整的服务管理流程
  - 测试完整的预约流程
  - 测试服务搜索和筛选
- **Acceptance Criteria**: 端到端流程正常工作

### [ ] Task 14: 更新文档
- **Priority**: P2
- **Depends On**: All tasks
- **Description**:
  - 更新 API 文档
  - 更新用户手册
  - 添加新服务说明
- **Acceptance Criteria**: 文档完整准确

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 2
- Task 4 depends on Task 3
- Task 5 depends on Task 3
- Task 6 depends on Task 3
- Task 7 depends on Task 5
- Task 8 depends on Task 7
- Task 9 depends on Task 3
- Task 10 depends on Task 9
- Task 11 depends on Task 4
- Task 12 depends on Task 3, Task 4
- Task 13 depends on Task 12
- Task 14 depends on All tasks
