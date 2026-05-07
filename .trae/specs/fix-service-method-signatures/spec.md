# Service接口与实现类方法签名统一修复规范

## Why

项目中存在两个不同的`ApiResponse`类（`com.petshop.dto.ApiResponse` 和 `com.petshop.dto.response.ApiResponse`），导致约100个Service接口文件和100个ServiceImpl实现类文件使用了不同的返回类型，引发大量方法签名不匹配的编译错误。需要统一所有Service方法的返回类型标准，确保接口与实现完全一致。

## What Changes

- **BREAKING**: 删除重复的`com.petshop.dto.response.ApiResponse`类，统一使用`com.petshop.dto.ApiResponse`
- 修复所有ServiceImpl实现类的导入语句，将`com.petshop.dto.response.ApiResponse`替换为`com.petshop.dto.ApiResponse`
- 修复Service接口与实现类的方法签名不一致问题
- 统一所有Service方法的返回类型为`ApiResponse<T>`泛型类
- 修复`javax.validation.constraints`包不存在的问题（Spring Boot 3.x应使用`jakarta.validation.constraints`）

## Impact

- **Affected specs**: 
  - `fix-backend-compilation-errors` - 部分重叠，但本规范更系统化
  - `create-missing-service-impls-and-start-backend` - 相关但不冲突
- **Affected code**: 
  - 约100个Service接口文件（`src/main/java/com/petshop/service/**/*Service.java`）
  - 约100个ServiceImpl实现类文件（`src/main/java/com/petshop/service/impl/**/*ServiceImpl.java`）
  - 部分Controller文件
  - `com.petshop.dto.response.ApiResponse`类（将被删除）
  - 部分DTO文件（validation注解问题）

## ADDED Requirements

### Requirement: 统一ApiResponse类定义

系统应只保留一个`ApiResponse`类定义，位于`com.petshop.dto`包中，所有代码统一使用该类。

#### Scenario: ApiResponse类统一
- **WHEN** 项目编译时
- **THEN** 所有Service接口和实现类使用相同的`com.petshop.dto.ApiResponse`类
- **AND** 不存在`com.petshop.dto.response.ApiResponse`类
- **AND** 所有导入语句统一指向`com.petshop.dto.ApiResponse`

### Requirement: Service接口与实现类方法签名一致

所有ServiceImpl实现类的方法签名（返回类型、参数列表、异常声明）必须与对应的Service接口完全一致。

#### Scenario: 方法签名匹配
- **WHEN** ServiceImpl实现类实现Service接口方法时
- **THEN** 方法返回类型与接口定义完全一致
- **AND** 方法参数列表（类型、数量、顺序）与接口定义完全一致
- **AND** 异常抛出声明与接口定义匹配
- **AND** 编译器不报告方法签名不匹配错误

### Requirement: 使用Jakarta Validation注解

所有验证注解应使用`jakarta.validation.constraints`包，而非`javax.validation.constraints`。

#### Scenario: Validation注解正确
- **WHEN** DTO类使用验证注解时
- **THEN** 导入`jakarta.validation.constraints.*`
- **AND** 不导入`javax.validation.constraints.*`
- **AND** 编译器不报告包不存在错误

### Requirement: 系统性修复流程

采用子代理执行机制，按模块系统性修复所有ServiceImpl文件，每个文件修复后立即验证。

#### Scenario: 修复流程执行
- **WHEN** 修复ServiceImpl文件时
- **THEN** 使用子代理逐个处理文件
- **AND** 每个文件修复后立即执行局部编译验证
- **AND** 确认该文件编译成功后再处理下一个文件
- **AND** 记录所有修改内容

### Requirement: 编译验证通过

所有修复完成后，项目必须能够成功编译并启动。

#### Scenario: 编译成功
- **WHEN** 执行`mvn clean compile -DskipTests`时
- **THEN** 编译成功（BUILD SUCCESS）
- **AND** 编译错误数为0
- **AND** 无方法签名不匹配错误

#### Scenario: 后端启动成功
- **WHEN** 执行`mvn spring-boot:run`时
- **THEN** 应用成功启动
- **AND** 监听8080端口
- **AND** 无启动异常或错误
- **AND** `/api/health`接口可访问

## MODIFIED Requirements

### Requirement: ServiceImpl实现类正确实现接口

所有ServiceImpl实现类必须正确实现对应的Service接口，包括方法签名、返回类型等。

**修改内容**:
- 明确要求使用统一的`com.petshop.dto.ApiResponse`类
- 强调方法签名必须完全一致
- 增加编译验证要求

## REMOVED Requirements

### Requirement: 使用多个ApiResponse类定义

**Reason**: 导致类型不匹配和编译错误
**Migration**: 删除`com.petshop.dto.response.ApiResponse`类，所有引用统一改为`com.petshop.dto.ApiResponse`
