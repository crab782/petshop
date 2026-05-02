# 后端项目完整修复规范

## Why

后端项目存在约200个编译错误，无法成功启动。之前的修复工作仅完成了55%，需要继续修复剩余的编译错误、配置问题，并验证项目能够正常启动和运行。

## What Changes

- 修复所有剩余的编译错误（约200行）
- 修复依赖配置问题
- 修复实体类、Service、Controller层的问题
- 修复配置类问题
- 验证项目能够成功编译
- 验证项目能够成功启动
- 验证核心API可用

## Impact

- Affected specs: 后端编译和启动功能
- Affected code: 多个模块（ERP、Marketing、OA、PMS等）的Entity、Service、Controller、Mapper层

## MODIFIED Requirements

### Requirement: 后端编译和启动

#### 场景: 编译成功
- **WHEN** 执行 `mvn clean compile -DskipTests`
- **THEN** 编译成功，无错误

#### 场景: 项目启动成功
- **WHEN** 执行 `mvn spring-boot:run`
- **THEN** 应用在8080端口成功启动，无异常

#### 场景: 健康检查正常
- **WHEN** 访问 `http://localhost:8080/actuator/health`
- **THEN** 返回 `{"status":"UP"}`

#### 场景: Swagger UI可访问
- **WHEN** 访问 `http://localhost:8080/swagger-ui.html`
- **THEN** Swagger UI页面正常显示
