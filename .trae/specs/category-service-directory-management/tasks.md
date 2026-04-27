# 类目与服务目录管理系统 - 任务清单

## 后端任务

### Task 1: 数据库设计和迁移脚本
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 设计类目管理相关数据库表（约 10 张表）
  - 创建数据库迁移 SQL 脚本
  - 包含表结构、索引、外键约束
  
  **需要创建的表**:
  - 服务类目：service_category（服务类目表）
  - 商品类目：product_category（商品类目表）
  - 类目准入规则：category_access_rule（准入规则表）
  - 类目属性：category_attribute（类目属性表）
  - 服务模板：service_template（服务模板表）
  - 服务模板项：service_template_item（模板服务项表）
  - 类目操作日志：category_operation_log（操作日志表）
  
- **验收标准**: 所有数据库表设计完成，索引和外键正确
- **测试要求**:
  - `programmatic` TR-1.1: 所有表创建成功
  - `programmatic` TR-1.2: 索引和外键正确
  - `programmatic` TR-1.3: 初始化数据正确插入（一级类目数据）

### Task 2: 实体类和 Mapper 层
- **Priority**: P0
- **Depends On**: Task 1
- **Description**:
  - 创建所有类目管理相关实体类（约 7 个）
  - 创建对应的 Mapper 接口
  - 创建 Mapper XML 映射文件
  - 添加类目树查询方法（递归查询）
  
- **验收标准**: 数据访问层完成
- **测试要求**:
  - `programmatic` TR-2.1: 所有实体类编译通过
  - `programmatic` TR-2.2: Mapper 方法可正常调用
  - `programmatic` TR-2.3: 类目树查询方法正常

### Task 3: 服务类目管理 Service 和 API
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 ServiceCategoryService（服务类目管理）
  - 创建 ServiceCategoryController（RESTful API）
  - 实现类目树查询（懒加载/全量加载）
  - 实现类目 CRUD 操作
  - 实现类目排序和层级调整
  - 实现类目删除校验（检查关联服务和子类目）
  
- **API 接口列表**:
  - GET /api/admin/service-categories/tree - 获取服务类目树
  - GET /api/admin/service-categories/{id}/children - 获取子类目列表
  - POST /api/admin/service-categories - 创建服务类目
  - PUT /api/admin/service-categories/{id} - 更新服务类目
  - DELETE /api/admin/service-categories/{id} - 删除服务类目
  - PUT /api/admin/service-categories/{id}/sort - 调整类目排序
  - PUT /api/admin/service-categories/{id}/move - 调整类目层级
  - GET /api/admin/service-categories/{id}/services - 获取关联服务列表
  - POST /api/admin/service-categories/import - 批量导入服务类目
  - GET /api/admin/service-categories/export - 导出服务类目
  
- **验收标准**: 服务类目管理模块完成
- **测试要求**:
  - `programmatic` TR-3.1: 类目树查询 API 正常
  - `programmatic` TR-3.2: 类目 CRUD API 正常
  - `programmatic` TR-3.3: 导入导出 API 正常

### Task 4: 商品类目管理 Service 和 API
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 ProductCategoryService（商品类目管理）
  - 创建 ProductCategoryController（RESTful API）
  - 实现商品类目树查询
  - 实现商品类目 CRUD 操作
  - 实现类目属性配置
  - 实现类目筛选条件配置
  
- **API 接口列表**:
  - GET /api/admin/product-categories/tree - 获取商品类目树
  - GET /api/admin/product-categories/{id}/children - 获取子类目列表
  - POST /api/admin/product-categories - 创建商品类目
  - PUT /api/admin/product-categories/{id} - 更新商品类目
  - DELETE /api/admin/product-categories/{id} - 删除商品类目
  - PUT /api/admin/product-categories/{id}/sort - 调整类目排序
  - GET /api/admin/product-categories/{id}/attributes - 获取类目属性
  - PUT /api/admin/product-categories/{id}/attributes - 配置类目属性
  - POST /api/admin/product-categories/import - 批量导入商品类目
  - GET /api/admin/product-categories/export - 导出商品类目
  
- **验收标准**: 商品类目管理模块完成
- **测试要求**:
  - `programmatic` TR-4.1: 类目树查询 API 正常
  - `programmatic` TR-4.2: 类目属性配置 API 正常
  - `programmatic` TR-4.3: 导入导出 API 正常

### Task 5: 类目准入规则 Service 和 API
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 CategoryAccessRuleService（准入规则管理）
  - 创建 CategoryAccessRuleController（RESTful API）
  - 实现准入规则 CRUD 操作
  - 实现规则条件组合配置
  - 实现规则自动校验功能
  - 实现商家资质校验接口
  
- **API 接口列表**:
  - GET /api/admin/category-access-rules - 获取准入规则列表
  - GET /api/admin/category-access-rules/category/{categoryId} - 获取类目的准入规则
  - POST /api/admin/category-access-rules - 创建准入规则
  - PUT /api/admin/category-access-rules/{id} - 更新准入规则
  - DELETE /api/admin/category-access-rules/{id} - 删除准入规则
  - PUT /api/admin/category-access-rules/{id}/toggle - 启用/禁用规则
  - POST /api/admin/category-access-rules/validate - 校验商家资质
  - GET /api/merchant/category-access-rules/my-qualifications - 获取我的资质状态
  
- **验收标准**: 类目准入规则模块完成
- **测试要求**:
  - `programmatic` TR-5.1: 准入规则 CRUD API 正常
  - `programmatic` TR-5.2: 规则校验 API 正常
  - `programmatic` TR-5.3: 商家资质校验正常

### Task 6: 服务模板库 Service 和 API
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 ServiceTemplateService（服务模板管理）
  - 创建 ServiceTemplateController（RESTful API）
  - 实现模板 CRUD 操作
  - 实现模板复制功能
  - 实现模板使用统计
  - 实现模板快速引用
  
- **API 接口列表**:
  - GET /api/admin/service-templates - 获取服务模板列表
  - GET /api/admin/service-templates/{id} - 获取模板详情
  - POST /api/admin/service-templates - 创建服务模板
  - PUT /api/admin/service-templates/{id} - 更新服务模板
  - DELETE /api/admin/service-templates/{id} - 删除服务模板
  - POST /api/admin/service-templates/{id}/copy - 复制模板
  - PUT /api/admin/service-templates/{id}/toggle - 启用/禁用模板
  - GET /api/admin/service-templates/{id}/usage-stats - 获取模板使用统计
  - GET /api/merchant/service-templates/available - 获取可用模板列表
  - POST /api/merchant/service-templates/{id}/apply - 应用模板创建服务
  
- **验收标准**: 服务模板库模块完成
- **测试要求**:
  - `programmatic` TR-6.1: 模板 CRUD API 正常
  - `programmatic` TR-6.2: 模板复制 API 正常
  - `programmatic` TR-6.3: 模板引用 API 正常

### Task 7: 操作日志 Service
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 CategoryOperationLogService（操作日志管理）
  - 实现日志自动记录（使用 AOP 切面）
  - 实现日志查询功能
  - 实现日志导出功能
  
- **API 接口列表**:
  - GET /api/admin/category-logs - 获取操作日志列表
  - GET /api/admin/category-logs/{id} - 获取日志详情
  - GET /api/admin/category-logs/export - 导出操作日志
  
- **验收标准**: 操作日志模块完成
- **测试要求**:
  - `programmatic` TR-7.1: 日志查询 API 正常
  - `programmatic` TR-7.2: 日志自动记录正常
  - `programmatic` TR-7.3: 日志导出正常

## 前端任务

### Task 8: 前端 - 服务类目管理页面 [x]
- **Priority**: P1
- **Depends On**: Task 3
- **Description**:
  - 创建 service-categories/index.vue（服务类目列表）
  - 创建 service-categories/tree.vue（类目树组件）
  - 创建 service-categories/edit.vue（类目编辑）
  - 创建 service-categories/import.vue（批量导入）
  - 创建 API 调用模块 serviceCategory.js
  
- **验收标准**: 服务类目管理前端完成
- **测试要求**:
  - `programmatic` TR-8.1: 页面可正常访问
  - `programmatic` TR-8.2: 树形展示正常
  - `programmatic` TR-8.3: CRUD 操作正常

### Task 9: 前端 - 商品类目管理页面 [x]
- **Priority**: P1
- **Depends On**: Task 4
- **Description**:
  - 创建 product-categories/index.vue（商品类目列表）
  - 创建 product-categories/tree.vue（类目树组件）
  - 创建 product-categories/edit.vue（类目编辑）
  - 创建 product-categories/attributes.vue（属性配置）
  - 创建 product-categories/import.vue（批量导入）
  - 创建 API 调用模块 productCategory.js
  
- **验收标准**: 商品类目管理前端完成
- **测试要求**:
  - `programmatic` TR-9.1: 页面可正常访问
  - `programmatic` TR-9.2: 树形展示正常
  - `programmatic` TR-9.3: 属性配置正常

### Task 10: 前端 - 类目准入规则页面 [x]
- **Priority**: P1
- **Depends On**: Task 5
- **Description**:
  - 创建 category-access-rules/index.vue（准入规则列表）
  - 创建 category-access-rules/edit.vue（规则配置）
  - 创建 category-access-rules/validate.vue（资质校验）
  - 创建 API 调用模块 categoryAccessRule.js
  
- **验收标准**: 类目准入规则前端完成
- **测试要求**:
  - `programmatic` TR-10.1: 页面可正常访问
  - `programmatic` TR-10.2: 规则配置正常
  - `programmatic` TR-10.3: 资质校验正常

### Task 11: 前端 - 服务模板库页面 [x]
- **Priority**: P1
- **Depends On**: Task 6
- **Description**:
  - 创建 service-templates/index.vue（模板列表）
  - 创建 service-templates/edit.vue（模板编辑）
  - 创建 service-templates/detail.vue（模板详情）
  - 创建 service-templates/preview.vue（模板预览）
  - 创建 API 调用模块 serviceTemplate.js
  
- **验收标准**: 服务模板库前端完成
- **测试要求**:
  - `programmatic` TR-11.1: 页面可正常访问
  - `programmatic` TR-11.2: 模板 CRUD 正常
  - `programmatic` TR-11.3: 模板引用正常

### Task 12: 前端 - 操作日志页面 [x]
- **Priority**: P1
- **Depends On**: Task 7
- **Description**:
  - 创建 category-logs/index.vue（操作日志列表）
  - 创建 category-logs/detail.vue（日志详情）
  - 创建 API 调用模块 categoryLog.js
  
- **验收标准**: 操作日志前端完成
- **测试要求**:
  - `programmatic` TR-12.1: 页面可正常访问
  - `programmatic` TR-12.2: 日志查询正常
  - `programmatic` TR-12.3: 日志导出正常

### Task 13: 前端 - 路由和导航配置 [x]
- **Priority**: P0
- **Depends On**: Task 8, Task 9, Task 10, Task 11, Task 12
- **Description**:
  - 修改 router/index.ts 添加类目管理相关路由
  - 修改 AdminLayout.vue 添加导航菜单
  - 配置路由权限
  
- **验收标准**: 导航集成完成
- **测试要求**:
  - `programmatic` TR-13.1: 路由可正常访问
  - `programmatic` TR-13.2: 导航菜单显示正常

### Task 14: 集成测试
- **Priority**: P0
- **Depends On**: Task 3, Task 4, Task 5, Task 6, Task 7
- **Description**:
  - 创建后端集成测试类
  - 测试服务类目管理流程
  - 测试商品类目管理流程
  - 测试准入规则校验流程
  - 测试服务模板引用流程
  - 测试操作日志记录
  
- **验收标准**: 所有模块集成测试完成
- **测试要求**:
  - `programmatic` TR-14.1: 集成测试通过率 100%
  - `programmatic` TR-14.2: 业务流程测试通过

### Task 15: 前端集成测试
- **Priority**: P1
- **Depends On**: Task 8, Task 9, Task 10, Task 11, Task 12
- **Description**:
  - 创建前端测试文件
  - 测试页面组件渲染
  - 测试用户交互
  - 测试 API 调用
  
- **验收标准**: 前端集成测试完成
- **测试要求**:
  - `programmatic` TR-15.1: 组件测试通过
  - `programmatic` TR-15.2: 交互测试通过

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 2
- Task 4 depends on Task 2
- Task 5 depends on Task 2
- Task 6 depends on Task 2
- Task 7 depends on Task 2
- Task 8 depends on Task 3
- Task 9 depends on Task 4
- Task 10 depends on Task 5
- Task 11 depends on Task 6
- Task 12 depends on Task 7
- Task 13 depends on Task 8, Task 9, Task 10, Task 11, Task 12
- Task 14 depends on Task 3, Task 4, Task 5, Task 6, Task 7
- Task 15 depends on Task 8, Task 9, Task 10, Task 11, Task 12
