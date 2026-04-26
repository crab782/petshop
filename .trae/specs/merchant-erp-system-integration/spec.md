# 商家 ERP 系统集成与测试规格说明书

## Why

商家 ERP 系统的 35 个前端页面已全部创建完成，但还需要完成 API 集成、路由注册验证、权限配置、菜单配置和联调测试等工作，才能使整个系统真正可用。需要确保前端页面能够正确调用后端 API、路由正常访问、权限控制生效、菜单正确显示，并通过全面的测试验证系统功能完整性。

## What Changes

### 新增内容

1. **API 集成**
   - 在 `petshop-vue/src/api/merchant.ts` 中添加所有 ERP 模块的 API 调用函数
   - 定义完整的 TypeScript 接口（请求参数、响应数据）
   - 实现错误处理机制
   - 遵循项目现有 API 封装规范

2. **路由注册验证**
   - 验证 ERP 路由已正确注册到主路由
   - 检查路由路径、组件映射、路由守卫配置
   - 确保路由访问正常

3. **权限配置**
   - 为商家角色配置 ERP 模块访问权限
   - 配置菜单访问权限、功能操作权限、数据查看权限
   - 确保权限配置生效

4. **菜单配置**
   - 在商家端左侧导航添加 ERP 模块入口
   - 配置菜单名称、图标、排序位置
   - 实现菜单与权限联动

5. **联调测试**
   - 与后端 API 进行全面联调测试
   - 编写测试用例覆盖正常流程和边界场景
   - 验证数据传输和异常处理

### 影响范围

- **影响文件**:
  - `petshop-vue/src/api/merchant.ts` - 新增 ERP API 函数
  - `petshop-vue/src/router/index.ts` - 路由验证
  - `petshop-vue/src/router/modules/erp.ts` - 路由配置验证
  - `petshop-vue/src/views/merchant/MerchantLayout.vue` - 菜单配置
  - `petshop-vue/src/permission.ts` - 路由守卫验证
  - 后端权限配置相关代码

- **影响模块**:
  - 库存管理（9 个页面）
  - 采购管理（6 个页面）
  - 销售管理（7 个页面）
  - 仓储管理（6 个页面）
  - 财务管理（7 个页面）

## ADDED Requirements

### Requirement: API 集成

系统 SHALL 提供完整的 ERP 模块 API 调用函数，包括：

#### 场景：调用库存管理 API
- **WHEN** 前端页面需要获取库存数据时
- **THEN** 调用 `getInventoryList(params)` 函数
- **AND** 返回标准化的响应数据
- **AND** 处理可能的错误情况（网络错误、权限错误、数据错误）

#### 场景：调用采购管理 API
- **WHEN** 前端页面需要获取采购订单时
- **THEN** 调用 `getPurchaseOrderList(params)` 函数
- **AND** 返回订单列表和总数
- **AND** 支持分页和筛选参数

#### 场景：调用销售管理 API
- **WHEN** 前端页面需要获取销售统计时
- **THEN** 调用 `getSalesStatistics(params)` 函数
- **AND** 返回统计数据
- **AND** 支持时间范围参数

#### 场景：调用仓储管理 API
- **WHEN** 前端页面需要获取仓库列表时
- **THEN** 调用 `getWarehouseList(params)` 函数
- **AND** 返回仓库信息列表
- **AND** 支持分页查询

#### 场景：调用财务管理 API
- **WHEN** 前端页面需要获取财务报表时
- **THEN** 调用 `getFinanceReports(params)` 函数
- **AND** 返回三大财务报表数据
- **AND** 支持期间参数

### Requirement: 路由注册验证

系统 SHALL 确保所有 ERP 路由正确注册并可访问：

#### 场景：访问库存管理页面
- **WHEN** 用户访问 `/merchant/erp/inventory` 路由时
- **THEN** 正确加载库存管理主页组件
- **AND** 路由守卫验证用户权限
- **AND** 页面正常渲染

#### 场景：访问采购管理页面
- **WHEN** 用户访问 `/merchant/erp/purchase/supplier-list` 路由时
- **THEN** 正确加载供应商管理页面
- **AND** 路由元信息正确（title, icon）
- **AND** 面包屑导航正确显示

### Requirement: 权限配置

系统 SHALL 为商家角色正确配置 ERP 模块权限：

#### 场景：商家用户访问 ERP 模块
- **WHEN** 商家用户登录系统时
- **THEN** 系统检查用户是否具有 ERP 模块访问权限
- **AND** 有权限则显示菜单和页面
- **AND** 无权限则隐藏菜单或显示 403 页面

#### 场景：功能操作权限验证
- **WHEN** 用户执行库存盘点操作时
- **THEN** 系统验证用户是否具有盘点权限
- **AND** 有权限则允许操作
- **AND** 无权限则提示权限不足

### Requirement: 菜单配置

系统 SHALL 在商家端正确配置 ERP 模块菜单：

#### 场景：显示 ERP 菜单
- **WHEN** 商家用户登录且有 ERP 权限时
- **THEN** 左侧导航显示"ERP 系统"一级菜单
- **AND** 显示 5 个子菜单（库存、采购、销售、仓储、财务）
- **AND** 菜单图标和名称正确
- **AND** 菜单项可点击跳转到对应页面

#### 场景：菜单权限联动
- **WHEN** 用户权限变更时
- **THEN** 菜单自动更新显示
- **AND** 无权限的菜单项隐藏
- **AND** 菜单状态实时更新

### Requirement: 联调测试

系统 SHALL 通过全面的联调测试验证功能完整性：

#### 场景：正常流程测试
- **WHEN** 执行正常业务流程测试时
- **THEN** 所有 API 调用返回正确数据
- **AND** 页面正确渲染数据
- **AND** 用户操作响应正常
- **AND** 数据持久化正确

#### 场景：异常情况测试
- **WHEN** 执行异常情况测试时
- **THEN** 网络错误时显示友好提示
- **AND** 权限不足时跳转 403 页面
- **AND** 数据为空时显示空状态
- **AND** 表单验证错误时提示明确

## MODIFIED Requirements

### Requirement: 商家端导航菜单

**原状态**: 商家端左侧导航包含商品管理、订单管理等功能

**修改后**:
- 新增"ERP 系统"一级菜单
- 包含 5 个子菜单：库存管理、采购管理、销售管理、仓储管理、财务管理
- 菜单项配置正确的图标和路由
- 菜单根据权限动态显示

**迁移**: 无需迁移，新增功能

## 技术实现要求

### API 封装规范

1. **使用项目现有的 request 工具**
   ```typescript
   import request from '@/utils/request'
   ```

2. **统一响应格式**
   ```typescript
   interface ApiResponse<T> {
     code: number
     data: T
     message: string
   }
   ```

3. **错误处理**
   - 网络错误统一处理
   - HTTP 状态码处理
   - 业务错误码处理
   - 用户友好的错误提示

4. **TypeScript 类型定义**
   - 所有接口都有完整的类型定义
   - 使用 interface 定义数据结构
   - 使用泛型处理响应数据

### 路由配置规范

1. **路由懒加载**
   ```typescript
   component: () => import('@/views/merchant/erp/inventory/index.vue')
   ```

2. **路由元信息**
   ```typescript
   meta: {
     title: '库存概览',
     icon: 'DataBoard',
     requiresAuth: true,
     role: 'merchant'
   }
   ```

3. **路由守卫**
   - 验证登录状态
   - 验证用户权限
   - 处理路由重定向

### 权限配置规范

1. **基于角色的权限（RBAC）**
   - 商家角色（MERCHANT）
   - 权限码：`erp:inventory`, `erp:purchase`, `erp:sales`, `erp:warehouse`, `erp:finance`

2. **权限指令**
   ```vue
   <el-button v-permission="['erp:inventory:check']">盘点</el-button>
   ```

3. **权限函数**
   ```typescript
   hasPermission('erp:inventory:view')
   ```

### 测试规范

1. **测试用例编写**
   - 正常流程测试用例
   - 边界条件测试用例
   - 异常情况测试用例
   - 性能测试用例

2. **测试覆盖**
   - API 调用测试
   - 页面渲染测试
   - 用户交互测试
   - 数据验证测试

3. **测试工具**
   - Vitest（单元测试）
   - Cypress（E2E 测试）
   - Postman（API 测试）

## 验收标准

### API 集成验收
- [ ] 所有 ERP 模块都有对应的 API 函数
- [ ] 所有 API 函数都有完整的类型定义
- [ ] 错误处理机制完善
- [ ] API 调用测试通过

### 路由验收
- [ ] 所有 ERP 路由都正确注册
- [ ] 路由组件正确映射
- [ ] 路由守卫正常工作
- [ ] 路由访问测试通过

### 权限验收
- [ ] 商家角色有 ERP 模块访问权限
- [ ] 权限配置正确生效
- [ ] 无权限时正确拦截
- [ ] 权限测试通过

### 菜单验收
- [ ] ERP 菜单正确显示
- [ ] 菜单项可正常点击
- [ ] 菜单与权限联动
- [ ] 菜单样式美观

### 联调测试验收
- [ ] 所有 API 调用正常
- [ ] 数据传输准确
- [ ] 异常处理正确
- [ ] 测试用例全部通过

## 实施计划

### 第一阶段：API 集成（1-2 天）
- 编写所有 ERP 模块的 API 函数
- 定义 TypeScript 接口
- 实现错误处理
- API 单元测试

### 第二阶段：路由和权限（1 天）
- 验证路由注册
- 配置权限
- 配置菜单
- 功能测试

### 第三阶段：联调测试（2-3 天）
- 编写测试用例
- 执行联调测试
- 修复发现的问题
- 回归测试

### 第四阶段：部署上线（1 天）
- 代码审查
- 部署到测试环境
- 用户验收测试
- 部署到生产环境

## 风险评估

### 技术风险
- **风险**: 后端 API 未完全实现
- **应对**: 使用 Mock 数据先行开发，后端完成后切换

### 进度风险
- **风险**: 联调测试发现问题较多
- **应对**: 预留充足的测试和修复时间

### 质量风险
- **风险**: 权限配置复杂，容易出错
- **应对**: 详细测试各种权限场景，编写权限测试用例
