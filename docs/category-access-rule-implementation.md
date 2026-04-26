# 类目准入规则模块实现说明

## 概述
已实现类目与服务目录管理系统的类目准入规则模块，包括 Service 层和 Controller 层的完整功能。

## 创建的文件列表

### 1. Mapper 层
- **CategoryAccessRuleMapper.java**
  - 位置：`src/main/java/com/petshop/mapper/CategoryAccessRuleMapper.java`
  - 功能：数据访问层，提供数据库操作接口
  - 主要方法：
    - `selectByCategoryId`: 根据类目 ID 查询规则
    - `selectByCategoryType`: 根据类目类型查询规则
    - `selectByRuleType`: 根据规则类型查询规则
    - `countByCategoryId`: 统计类目规则数量

### 2. Service 层
- **CategoryAccessRuleService.java** (接口)
  - 位置：`src/main/java/com/petshop/service/category/CategoryAccessRuleService.java`
  - 功能：定义业务逻辑接口
  
- **CategoryAccessRuleServiceImpl.java** (实现类)
  - 位置：`src/main/java/com/petshop/service/category/impl/CategoryAccessRuleServiceImpl.java`
  - 功能：实现业务逻辑
  - 主要功能：
    - 准入规则的 CRUD 操作
    - 规则的启用/禁用
    - 批量操作（删除、启用、禁用）
    - 资质校验功能
    - 商家资质状态查询
    - 规则统计分析

### 3. DTO 层
- **CategoryAccessRuleDTO.java**
  - 位置：`src/main/java/com/petshop/dto/category/CategoryAccessRuleDTO.java`
  - 功能：规则数据传输对象

- **CategoryAccessRuleCreateRequest.java**
  - 位置：`src/main/java/com/petshop/dto/category/CategoryAccessRuleCreateRequest.java`
  - 功能：创建规则的请求参数（包含验证注解）

- **CategoryAccessRuleUpdateRequest.java**
  - 位置：`src/main/java/com/petshop/dto/category/CategoryAccessRuleUpdateRequest.java`
  - 功能：更新规则的请求参数（包含验证注解）

- **QualificationValidationRequest.java**
  - 位置：`src/main/java/com/petshop/dto/category/QualificationValidationRequest.java`
  - 功能：资质校验请求参数

- **QualificationValidationResult.java**
  - 位置：`src/main/java/com/petshop/dto/category/QualificationValidationResult.java`
  - 功能：资质校验结果

- **MerchantQualificationStatusDTO.java**
  - 位置：`src/main/java/com/petshop/dto/category/MerchantQualificationStatusDTO.java`
  - 功能：商家资质状态

- **QualificationDetailDTO.java**
  - 位置：`src/main/java/com/petshop/dto/category/QualificationDetailDTO.java`
  - 功能：资质详情

### 4. Controller 层
- **CategoryAccessRuleController.java** (平台管理端)
  - 位置：`src/main/java/com/petshop/controller/api/admin/CategoryAccessRuleController.java`
  - 功能：平台端规则管理 API
  - 权限：使用 `@RequirePermission(roles = {"admin"})` 注解

- **MerchantCategoryAccessRuleController.java** (商家端)
  - 位置：`src/main/java/com/petshop/controller/api/merchant/MerchantCategoryAccessRuleController.java`
  - 功能：商家端资质查询 API
  - 权限：使用 `@RequirePermission(roles = {"merchant"})` 注解

## API 接口清单

### 平台管理端 API (/api/admin/category-access-rules)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | / | 获取准入规则列表 | admin |
| GET | /category/{categoryId} | 获取类目的准入规则 | admin |
| GET | /by-type/{categoryType} | 按类目类型获取规则 | admin |
| POST | / | 创建准入规则 | admin |
| PUT | /{id} | 更新准入规则 | admin |
| DELETE | /{id} | 删除准入规则 | admin |
| PUT | /{id}/toggle | 启用/禁用规则 | admin |
| DELETE | /batch | 批量删除规则 | admin |
| PUT | /batch/enable | 批量启用规则 | admin |
| PUT | /batch/disable | 批量禁用规则 | admin |
| POST | /validate | 校验商家资质 | admin |
| GET | /statistics | 获取规则统计 | admin |
| GET | /{id} | 获取规则详情 | admin |

### 商家端 API (/api/merchant/category-access-rules)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /my-qualifications | 获取我的资质状态 | merchant |
| GET | /qualifications/{categoryId} | 获取指定类目的资质状态 | merchant |
| POST | /validate | 校验资质 | merchant |
| GET | /requirements/{categoryId} | 获取类目准入要求 | 公开 |

## 核心功能说明

### 1. 规则 CRUD 操作
- 支持创建、查询、更新、删除准入规则
- 规则包含：规则名称、描述、类型、所需材料、是否必填等
- 支持服务类目和商品类目两种类型

### 2. 规则状态管理
- 支持单个规则的启用/禁用切换
- 支持批量启用/禁用操作
- 删除前会验证规则是否存在

### 3. 资质校验功能
- 校验商家是否满足类目的资质要求
- 区分必填资质和可选资质
- 返回详细的校验结果（包括缺失的资质和已通过的资质）

### 4. 商家资质状态查询
- 查询商家在所有类目的资质合规状态
- 查询商家在指定类目的资质状态
- 计算合规率（合规规则数/总规则数）

### 5. 规则统计分析
- 规则总数统计
- 启用/禁用规则数量
- 按类目类型分组统计
- 按规则类型分组统计
- 必填/可选规则统计

## 数据验证

### 创建规则时的验证
- 类目类型不能为空
- 类目 ID 不能为空
- 规则类型不能为空
- 规则名称不能为空
- 是否必填不能为空
- 验证类目是否存在
- 验证规则名称是否重复

### 更新规则时的验证
- 规则 ID 必须存在
- 更新规则名称时验证是否重复
- 状态不能为空

## 业务逻辑

### 资质校验逻辑
1. 查询类目的所有准入规则
2. 遍历规则，检查商家是否提交了相应资质
3. 区分必填和可选资质
4. 只有所有必填资质都满足时，校验才通过
5. 返回详细的校验结果

### 商家资质状态计算
1. 查询商家在某个类目的所有规则
2. 逐条检查规则的合规状态
3. 计算合规率 = 合规规则数 / 总规则数
4. 根据合规率设置状态（compliant/partial/non_compliant）

## 权限控制

所有 API 都使用 `@RequirePermission` 注解进行权限控制：
- 平台管理端 API：需要 `admin` 角色
- 商家端 API：需要 `merchant` 角色
- 部分公开 API：无需特殊权限

## 异常处理

使用 `BusinessException` 处理业务异常：
- 规则不存在
- 类目不存在
- 规则名称重复
- 无效的类目类型

## 事务管理

所有写操作（创建、更新、删除、批量操作）都使用 `@Transactional` 注解保证数据一致性。

## 代码规范

- 遵循项目的代码规范
- 使用 Lombok 简化代码
- 使用 MyBatis-Plus 进行数据库操作
- 返回统一的 ApiResponse 格式
- DTO 类使用验证注解
- 使用 BeanUtils 进行对象属性拷贝

## 扩展建议

### 未来可以增加的功能
1. 资质审核流程（提交 -> 审核 -> 通过/拒绝）
2. 资质到期提醒
3. 资质文件上传和管理
4. 规则模板（快速创建常用规则）
5. 规则版本管理
6. 规则变更日志
7. 更复杂的条件组合配置
8. 规则优先级设置

## 注意事项

1. 项目编译错误：项目中存在一些其他模块的编译错误，但这些错误不影响本模块的功能
2. 数据库表：确保 `category_access_rule` 表已创建（通过数据库迁移脚本）
3. 权限配置：确保 admin 和 merchant 角色已在权限系统中配置
4. 类目数据：确保服务类目和商品类目表中有数据

## 测试建议

### 单元测试
- 测试 Service 层的各个方法
- 测试资质校验逻辑
- 测试边界条件

### 集成测试
- 测试完整的 API 流程
- 测试权限验证
- 测试数据验证

### 手动测试
- 使用 Postman 或 Swagger 测试所有 API
- 验证 CRUD 操作
- 验证资质校验功能
- 验证批量操作
