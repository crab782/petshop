# 宠物服务模块扩展 - Tasks

## Phase 1: 数据库和服务配置

### [x] Task 1: 更新服务分类数据
- **Status**: 已完成
- **Files**: 
  - `src/main/resources/db/migration/V7__add_pet_services.sql` - 创建
  - 添加 5 个父分类和 15 个子分类

### [x] Task 2: 扩展服务实体类
- **Status**: 已完成
- **Files**:
  - `entity/PetService.java` - 添加 6 个新字段
  - `dto/PetServiceDTO.java` - 新建
  - `dto/ServiceDTO.java` - 更新

## Phase 2: 后端实现

### [x] Task 3: 创建服务管理 API
- **Status**: 已完成
- **Files**:
  - `controller/api/AdminApiController.java` - 新增 2 个接口
  - `controller/api/MerchantApiController.java` - 新增 2 个接口，更新 3 个接口
  - `controller/ServiceController.java` - 新增 3 个接口，更新 2 个接口

### [x] Task 4: 扩展预约服务 API
- **Status**: 已完成
- **Files**:
  - `entity/Appointment.java` - 添加 6 个新字段
  - `service/AppointmentService.java` - 新增 6 个方法
  - `controller/api/UserApiController.java` - 更新预约接口
  - `mapper/AppointmentMapper.xml` - 更新映射
  - `migrations/add_appointment_service_fields.sql` - 数据库迁移

### [ ] Task 5: 添加商家端服务管理
- **Priority**: P0
- **Depends On**: Task 3 (已完成)
- **Description**:
  - 实现商家端服务管理页面的前端部分
  - 添加容量管理界面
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
