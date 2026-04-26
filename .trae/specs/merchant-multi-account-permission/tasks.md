# 商家端多账号权限管理系统 - Implementation Plan

## [x] Task 1: 创建数据库表和实体类
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 创建 merchant_user 表（商家员工账号表）
    - id, merchant_id, username, phone, email, password, role, status, created_at, updated_at
  - 创建 merchant_role 表（角色表）
    - id, merchant_id, name, permissions, created_at
  - 创建 merchant_permission 表（权限表）
    - id, role_id, permission_code, permission_name
  - 创建对应的实体类：MerchantUser, MerchantRole, MerchantPermission
  - 创建 Mapper 接口和 XML 映射文件
- **Acceptance Criteria Addressed**: 商家员工账号管理、角色权限系统
- **Test Requirements**:
  - `programmatic` TR-1.1: 数据库表创建成功
  - `programmatic` TR-1.2: 实体类可正常实例化
  - `programmatic` TR-1.3: Mapper 可正常 CRUD 操作
- **Notes**: 需要先执行数据库迁移脚本

## [x] Task 2: 创建数据迁移脚本
- **Priority**: P0
- **Depends On**: Task 1
- **Description**:
  - 创建数据库迁移 SQL 脚本
  - 将现有 merchant 表账号迁移到 merchant_user 表
  - 为每个店铺创建默认的店主角色
  - 设置权限数据
- **Acceptance Criteria Addressed**: 商家员工账号管理
- **Test Requirements**:
  - `programmatic` TR-2.1: 迁移脚本执行无错误
  - `programmatic` TR-2.2: 现有商家账号成功迁移为店主账号
  - `programmatic` TR-2.3: 角色和权限数据正确插入
- **Notes**: 迁移脚本需要可回滚

## [x] Task 3: 实现商家员工账号服务层
- **Priority**: P0
- **Depends On**: Task 1, Task 2
- **Description**:
  - 创建 MerchantUserService 接口和实现
    - registerEmployee() - 注册员工账号
    - login() - 员工登录
    - findByMerchantId() - 获取店铺所有员工
    - updateRole() - 修改员工角色
    - updateStatus() - 修改员工状态（启用/禁用）
    - deleteEmployee() - 删除员工账号
  - 创建 MerchantRoleService 接口和实现
    - createRole() - 创建角色
    - getRolesByMerchantId() - 获取店铺所有角色
    - assignPermissions() - 分配权限
  - 创建 MerchantPermissionService 接口和实现
    - getAllPermissions() - 获取所有权限定义
    - getPermissionsByRole() - 获取角色权限
- **Acceptance Criteria Addressed**: 商家员工账号管理、角色权限系统
- **Test Requirements**:
  - `programmatic` TR-3.1: 员工账号 CRUD 操作正常
  - `programmatic` TR-3.2: 角色管理功能正常
  - `programmatic` TR-3.3: 权限分配功能正常
- **Notes**: 需要验证手机号和邮箱唯一性

## [x] Task 4: 修改登录认证逻辑
- **Priority**: P0
- **Depends On**: Task 2, Task 3
- **Description**:
  - 修改 AuthController 添加商家员工登录接口
    - POST /api/auth/merchant/staff/login
  - 修改 MerchantService 支持 merchant_user 表登录
  - 修改 JwtUtils 在 token 中包含角色和权限信息
  - 修改 SecurityConfig 配置商家员工账号认证
- **Acceptance Criteria Addressed**: 商家员工账号管理
- **Test Requirements**:
  - `programmatic` TR-4.1: 商家员工可正常登录
  - `programmatic` TR-4.2: Token 中包含角色和权限信息
  - `programmatic` TR-4.3: 原有商家登录仍然可用
- **Notes**: 需要向后兼容原有登录方式

## [x] Task 5: 实现权限验证拦截器
- **Priority**: P1
- **Depends On**: Task 3, Task 4
- **Description**:
  - 创建 MerchantPermissionFilter 过滤器
  - 实现权限验证逻辑
  - 添加@RequirePermission 注解
  - 创建权限验证切面
- **Acceptance Criteria Addressed**: 权限验证
- **Test Requirements**:
  - `programmatic` TR-5.1: 无权限访问返回 403
  - `programmatic` TR-5.2: 有权限访问正常
  - `programmatic` TR-5.3: 权限注解正常工作
- **Notes**: 需要在 Controller 层添加权限验证

## [ ] Task 6: 创建商家员工管理 API
- **Priority**: P1
- **Depends On**: Task 3, Task 5
- **Description**:
  - 创建 MerchantStaffController
    - GET /api/merchant/staff - 获取员工列表
    - POST /api/merchant/staff - 创建员工账号
    - PUT /api/merchant/staff/{id} - 修改员工信息
    - DELETE /api/merchant/staff/{id} - 删除员工账号
    - PUT /api/merchant/staff/{id}/role - 修改员工角色
    - PUT /api/merchant/staff/{id}/status - 修改员工状态
  - 创建 MerchantRoleController
    - GET /api/merchant/roles - 获取角色列表
    - POST /api/merchant/roles - 创建角色
    - PUT /api/merchant/roles/{id} - 修改角色
    - DELETE /api/merchant/roles/{id} - 删除角色
    - POST /api/merchant/roles/{id}/permissions - 分配权限
- **Acceptance Criteria Addressed**: 商家员工账号管理、角色权限系统
- **Test Requirements**:
  - `programmatic` TR-6.1: 员工管理 API 正常工作
  - `programmatic` TR-6.2: 角色管理 API 正常工作
  - `programmatic` TR-6.3: 权限验证生效
- **Notes**: 只有店主可以管理员工和角色

## [ ] Task 7: 前端创建商家员工管理页面
- **Priority**: P1
- **Depends On**: Task 6
- **Description**:
  - 创建 merchant-staff/index.vue 员工列表页面
  - 创建 merchant-staff/edit.vue 员工编辑页面
  - 创建 merchant-roles/index.vue 角色管理页面
  - 修改 MerchantLayout.vue 添加权限验证
  - 创建权限指令 v-permission
- **Acceptance Criteria Addressed**: 商家员工账号管理、权限验证
- **Test Requirements**:
  - `programmatic` TR-7.1: 员工列表页面正常显示
  - `programmatic` TR-7.2: 员工 CRUD 操作正常
  - `programmatic` TR-7.3: 权限指令正常工作
- **Notes**: 需要适配 Element Plus 组件

## [ ] Task 8: 前端实现权限验证
- **Priority**: P1
- **Depends On**: Task 7
- **Description**:
  - 创建 src/utils/permission.js 权限验证工具
  - 创建 src/directives/permission.js 权限指令
  - 修改 store/merchant.ts 存储角色和权限信息
  - 添加权限验证 mixin
- **Acceptance Criteria Addressed**: 权限验证
- **Test Requirements**:
  - `programmatic` TR-8.1: 权限验证工具正常工作
  - `programmatic` TR-8.2: 权限指令正常隐藏元素
  - `programmatic` TR-8.3: Store 中正确存储权限信息
- **Notes**: 需要在路由和组件中都进行权限验证

## [ ] Task 9: 测试和验证
- **Priority**: P0
- **Depends On**: Task 6, Task 8
- **Description**:
  - 创建后端单元测试
  - 创建前端组件测试
  - 进行集成测试
  - 验证权限隔离
- **Acceptance Criteria Addressed**: 所有需求
- **Test Requirements**:
  - `programmatic` TR-9.1: 单元测试通过率 100%
  - `programmatic` TR-9.2: 集成测试通过
  - `programmatic` TR-9.3: 权限隔离验证通过
- **Notes**: 需要测试所有权限场景

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 1, Task 2
- Task 4 depends on Task 2, Task 3
- Task 5 depends on Task 3, Task 4
- Task 6 depends on Task 3, Task 5
- Task 7 depends on Task 6
- Task 8 depends on Task 7
- Task 9 depends on Task 6, Task 8
