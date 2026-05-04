# Create Missing Service Implementations and Start Backend Spec

## Why

后端项目有 200+ 个 Service 接口缺少对应的 @Service 实现类，导致 Spring Boot 启动时抛出 NoSuchBeanDefinitionException 异常。需要系统性地识别所有缺失的 Service 实现并创建它们，使后端能够成功启动并通过健康检查。

## What Changes

- 扫描所有 Service 接口，识别缺失的 ServiceImpl 实现类
- 按照项目规范创建所有缺失的 ServiceImpl 类
- 确保每个 ServiceImpl 正确继承 ServiceImpl<Mapper, Entity> 并添加 @Service 注解
- 修复因生成过程产生的编译错误（重复类、BOM字符、方法缺失等）
- 验证后端服务成功启动
- 验证健康检查接口返回 200 OK

## Impact

- Affected specs: 后端编译和启动、CRM 模块功能
- Affected code: 
  - `src/main/java/com/petshop/service/` 目录下所有 Service 接口
  - `src/main/java/com/petshop/service/impl/` 目录下所有新创建的 ServiceImpl 实现类
  - `src/main/java/com/petshop/config/MybatisPlusConfig.java` 数据库配置

## ADDED Requirements

### Requirement: ServiceImpl 批量生成
The system shall create ServiceImpl classes for all Service interfaces that lack implementations.

#### Scenario: 成功生成 ServiceImpl
- **WHEN** 执行 ServiceImpl 生成脚本
- **THEN** 所有缺失的 Service 接口都有对应的 ServiceImpl 类
- **AND** 每个 ServiceImpl 都包含正确的包声明、导入语句和 @Service 注解
- **AND** ServiceImpl 文件无 BOM 字符

#### Scenario: ServiceImpl 符合项目规范
- **WHEN** 查看生成的 ServiceImpl 文件
- **THEN** 实现类继承 `ServiceImpl<Mapper, Entity>`
- **AND** 使用 `@Service` 和 `@RequiredArgsConstructor` 注解
- **AND** 遵循 Lombok 代码风格

### Requirement: 编译错误修复
The system shall resolve all compilation errors introduced during ServiceImpl generation.

#### Scenario: 无重复类错误
- **WHEN** 执行 Maven 编译
- **THEN** 无 "类重复" 编译错误
- **AND** 每个接口只有一个实现类

#### Scenario: 方法签名匹配
- **WHEN** 查看 ServiceImpl 实现
- **THEN** 所有接口方法都有对应的实现
- **AND** 方法签名与接口定义一致

### Requirement: 后端启动验证
The system shall successfully start the Spring Boot application.

#### Scenario: 应用启动成功
- **WHEN** 执行 `mvn spring-boot:run`
- **THEN** 应用在 8080 端口成功启动
- **AND** 控制台无 NoSuchBeanDefinitionException 异常
- **AND** Spring Security 和 JWT 配置正常加载

### Requirement: 健康检查接口验证
The system shall respond successfully to health check requests.

#### Scenario: 健康检查成功
- **WHEN** 访问 `http://localhost:8080/api/health`
- **THEN** 返回 HTTP 200 状态码
- **AND** 响应体包含健康状态信息

## MODIFIED Requirements

### Requirement: ServiceImpl 生成模式
ServiceImpl 实现类应当遵循统一的生成模板：

```java
package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.{EntityName};
import com.petshop.mapper.{EntityName}Mapper;
import com.petshop.service.{EntityName}Service;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class {EntityName}ServiceImpl extends ServiceImpl<{EntityName}Mapper, {EntityName}> implements {EntityName}Service {
}
```

### Requirement: 数据库配置
MyBatisPlusConfig 应当正确识别数据库类型（MySQL/PostgreSQL/H2）。

#### Scenario: MySQL 数据库配置
- **WHEN** application.yml 配置 MySQL 数据源
- **THEN** MyBatis-Plus 使用 DbType.MYSQL
- **AND** 枚举类型处理正常

## REMOVED Requirements

None - this is a new feature addition.
