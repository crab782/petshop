# 后端编译启动修复 Spec

## Why
后端项目存在大量编译错误，无法正常启动。主要原因是 Spring Boot 3.x 迁移不完整（javax 到 jakarta 命名空间）以及部分类缺失或定义不完整。

## What Changes
- 修复 `javax.annotation` 到 `jakarta.annotation` 的导入
- 修复 `javax.validation.constraints` 到 `jakarta.validation.constraints` 的导入
- 修复 `com.petshop.vo` 包缺失问题
- 修复 `ApiResponse` 类缺失问题
- 修复 `CurrencyConfig` 和 `CurrencyRate` 实体类字段缺失问题
- 确保后端能够跳过测试正常编译启动

## Impact
- Affected specs: 后端编译系统
- Affected code:
  - `src/main/java/com/petshop/controller/bi/BiCollectionController.java`
  - `src/main/java/com/petshop/controller/risk/ImageBlacklistController.java`
  - `src/main/java/com/petshop/service/impl/cs/ChatbotServiceImpl.java`
  - `src/main/java/com/petshop/service/region/impl/RegionComplianceServiceImpl.java`
  - `src/main/java/com/petshop/service/finance/impl/TaxReportServiceImpl.java`
  - `src/main/java/com/petshop/service/currency/impl/CurrencyServiceImpl.java`
  - `src/main/java/com/petshop/dto/merchant/ShopAppointmentRuleDTO.java`
  - `src/main/java/com/petshop/dto/merchant/MerchantShopUpdateDTO.java`
  - `src/main/java/com/petshop/integration/logistics/LogisticsService.java`
  - `src/main/java/com/petshop/entity/CurrencyConfig.java`
  - `src/main/java/com/petshop/entity/CurrencyRate.java`

## ADDED Requirements

### Requirement: Jakarta EE 迁移
系统 SHALL 使用 Jakarta EE 命名空间替代旧的 javax 命名空间，以兼容 Spring Boot 3.x。

#### Scenario: 注解导入正确
- **WHEN** 编译项目时
- **THEN** 所有 `javax.annotation` 和 `javax.validation` 导入应改为 `jakarta.annotation` 和 `jakarta.validation`

### Requirement: 实体类完整性
系统 SHALL 确保所有实体类具有 Service 层所需的字段和方法。

#### Scenario: CurrencyConfig 实体完整
- **WHEN** 编译 CurrencyServiceImpl 时
- **THEN** CurrencyConfig 应包含 isActive, sortOrder, isBase, decimalPlaces, currencySymbol, symbolPosition 字段

#### Scenario: CurrencyRate 实体完整
- **WHEN** 编译 CurrencyServiceImpl 时
- **THEN** CurrencyRate 应包含 fromCurrency, toCurrency, isActive, rateDate, rate, inverseRate, isLive 字段

### Requirement: 后端启动成功
系统 SHALL 能够跳过测试成功编译并启动。

#### Scenario: 编译成功
- **WHEN** 执行 `mvn compile -DskipTests`
- **THEN** 编译应成功完成，无错误

#### Scenario: 启动成功
- **WHEN** 执行 `mvn spring-boot:run -DskipTests`
- **THEN** 应用应成功启动
