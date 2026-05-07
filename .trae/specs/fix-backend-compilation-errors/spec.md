# 后端编译错误系统性修复规格

## Why
当前项目存在约 60 个编译错误，主要是 Service 接口与实现类的方法签名不匹配问题。这些错误阻止了后端服务的正常启动，需要系统性修复以确保项目能够编译成功并运行。

## What Changes
- **统一 Service 接口和实现类的返回类型**：所有方法统一使用 `ApiResponse<T>` 包装
- **修正方法签名**：确保实现类与接口定义完全匹配（参数类型、返回类型、方法名）
- **批量修复 20-30 个 ServiceImpl 文件**：逐个审查并修正方法签名
- **编译验证**：每修复一批文件后执行编译验证
- **启动测试**：修复完成后启动后端服务验证

**BREAKING**: 此修复可能涉及 Service 层 API 的变化，但仅限于内部实现，不影响 Controller 层调用

## Impact
- **Affected specs**: `verify-backend-api` 规格依赖此修复完成
- **Affected code**: 
  - `src/main/java/com/petshop/service/impl/erp/warehouse/WarehouseLocationServiceImpl.java`
  - `src/main/java/com/petshop/service/impl/erp/shop/ShopLevelServiceImpl.java`
  - 其他约 20-30 个 ServiceImpl 文件

## ADDED Requirements

### Requirement: 方法签名统一
系统 SHALL 确保所有 Service 接口和实现类的方法签名完全一致

#### Scenario: 修复 WarehouseLocationServiceImpl
- **WHEN** 检查 WarehouseLocationServiceImpl.java
- **THEN** 所有方法签名应与 WarehouseLocationService 接口定义匹配
- **AND** 返回类型应统一为 `ApiResponse<T>`

#### Scenario: 修复 ShopLevelServiceImpl
- **WHEN** 检查 ShopLevelServiceImpl.java
- **THEN** 所有方法签名应与 ShopLevelService 接口定义匹配
- **AND** 返回类型应统一为 `ApiResponse<T>`

### Requirement: 批量修复流程
系统 SHALL 采用批量修复 + 验证的方式处理所有错误

#### Scenario: 分批修复
- **WHEN** 修复 ServiceImpl 文件
- **THEN** 每修复 5-10 个文件后执行一次编译验证
- **AND** 确保错误数量持续减少

### Requirement: 编译验证
系统 SHALL 在修复完成后成功编译

#### Scenario: 全项目编译
- **WHEN** 执行 `mvn clean compile -DskipTests`
- **THEN** 编译应成功（BUILD SUCCESS）
- **AND** 无编译错误

### Requirement: 后端启动
系统 SHALL 成功启动后端服务

#### Scenario: 启动后端
- **WHEN** 执行 `mvn spring-boot:run`
- **THEN** 后端服务应在 8080 端口成功启动
- **AND** 日志显示"启动成功"
- **AND** `/api/health` 接口可访问

## MODIFIED Requirements

### Requirement: Service 实现规范
**原要求**: ServiceImpl 可实现 Service 接口中的方法

**修改后**: ServiceImpl 必须严格匹配 Service 接口的所有方法签名，包括：
- 方法名
- 参数类型和数量
- 返回类型（统一使用 `ApiResponse<T>`）
- 异常声明（如有）

**原因**: 确保编译通过，避免方法签名不匹配错误

## REMOVED Requirements

无

## 修复优先级

### 高优先级（阻塞编译）
1. ERP 模块：WarehouseLocationServiceImpl, ShopLevelServiceImpl 等
2. HIS 模块：HisExaminationServiceImpl 等
3. BI 模块：BiReportServiceImpl 等

### 中优先级
4. PMS 模块：PmsPriceGuideServiceImpl 等
5. 风控模块：RiskTransactionServiceImpl 等

### 低优先级
6. 其他模块的剩余错误

## 技术实现方案

### 1. 错误分析
- 使用 `mvn compile -DskipTests` 获取完整错误列表
- 分类错误类型（返回类型不匹配、参数不匹配、方法未实现等）

### 2. 批量修复策略
- 按模块分组修复（ERP、HIS、BI 等）
- 每组修复后执行编译验证
- 使用子代理并行处理不同模块

### 3. 验证流程
- 局部编译验证（修复一批验证一批）
- 全量编译验证（所有修复完成后）
- 启动验证（编译成功后）

## 验收标准
1. ✅ 所有编译错误已修复（0 个错误）
2. ✅ 项目可成功编译（BUILD SUCCESS）
3. ✅ 后端服务可正常启动
4. ✅ `/api/health` 接口返回 200
5. ✅ 所有 Git 提交已记录
