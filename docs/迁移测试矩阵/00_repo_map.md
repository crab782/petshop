# 仓库结构与入口索引（00_repo_map）

- 扫描范围：仓库根目录 `/home/user/petshop`，以后端 Java/Spring Boot 为主，仅做目录与入口级索引。
- 扫描方式：只读目录遍历、文件检索与配置读取。
- 说明：本文件不包含接口矩阵，不展开具体接口路径、参数或业务字段。

| 类别 | 路径 | 说明 | 证据 |
| --- | --- | --- | --- |
| Maven/Gradle 模块 | `pom.xml` | 根 Maven 工程，artifactId 为 `pet-management-system`，父工程为 Spring Boot 3.2.0，Java 17；未配置 `<modules>` 聚合子模块，实际为单 Maven 构建单元。 | `pom.xml:5-17`；`grep '<module>' pom.xml` 无结果 |
| Maven/Gradle 模块 | `pom-crm.xml` | 附带 CRM 模块构建描述，artifactId 为 `petshop-crm`，可独立打包 CRM 相关实体/ mapper/ service/ controller；未纳入根 `pom.xml` 的 `<modules>`。 | `pom-crm.xml:20-77` |
| Maven/Gradle 模块 | 未发现 Gradle 构建文件 | 全仓库未发现 `build.gradle`、`build.gradle.kts`、`settings.gradle`、`settings.gradle.kts`。 | `find . -name 'build.gradle*' -o -name 'settings.gradle*'` 无结果 |
| Spring MVC Controller | `src/main/java/com/petshop/controller` | 根 Controller 目录，直接放置 44 个 `*Controller.java`。 | `find src/main/java/com/petshop/controller -maxdepth 1 -name '*Controller.java'` 计数为 44 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/admin` | 后台管理 Controller 子目录，5 个 Controller。 | 目录存在；同级 `*Controller.java` 计数为 5 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/admin/crm` | CRM 后台 Controller 子目录，17 个 Controller。 | 目录存在；`find ... -maxdepth 1 -name '*Controller.java'` 计数为 17 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/admin/oa` | OA 后台 Controller 子目录，5 个 Controller。 | 目录存在；计数为 5 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/api` | API Controller 主目录，101 个 Controller。 | 目录存在；计数为 101 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/api/admin` | 平台管理 API Controller 子目录，9 个 Controller。 | 目录存在；计数为 9 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/api/merchant` | 商家 API Controller 子目录，1 个 Controller。 | 目录存在；计数为 1 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/api/pms` | PMS API Controller 子目录，22 个 Controller。 | 目录存在；计数为 22 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/api/risk` | 风控 API Controller 子目录，6 个 Controller。 | 目录存在；计数为 6 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/bi` | BI Controller 子目录，4 个 Controller。 | 目录存在；计数为 4 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/erp` | ERP Controller 子目录，19 个 Controller。 | 目录存在；计数为 19 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/mobile` | 移动端 Controller 子目录，6 个 Controller。 | 目录存在；计数为 6 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/operations` | 运营 Controller 子目录，2 个 Controller。 | 目录存在；计数为 2 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/promotion` | 促销 Controller 子目录，1 个 Controller。 | 目录存在；计数为 1 |
| Spring MVC Controller | `src/main/java/com/petshop/controller/risk` | 风控 Controller 子目录，6 个 Controller。 | 目录存在；计数为 6 |
| Spring MVC Controller | `src/main/java/com/petshop/compliance/controller` | 合规模块 Controller 占位目录，目前只有 `package-info.java`，未发现实际 Controller 类。 | `find ... compliance/controller -type f` 仅见 `package-info.java` |
| Spring MVC Controller | `src/main/java/com/petshop/finance/controller` | 金融模块 Controller 子目录，10 个 Controller。 | 目录存在；`find ... -maxdepth 1 -type f -name '*Controller.java'` 计数为 10 |
| Spring MVC Controller | `src/main/java/com/petshop/merchant/lifecycle/controller` | 商家生命周期 Controller 子目录，5 个 Controller。 | 目录存在；计数为 5 |
| 网关路由配置 | 未发现独立网关路由配置目录 | 未发现 Spring Cloud Gateway 依赖、`RouteLocator` 或 `routes:` 路由定义；未发现独立的 gateway 路由 YAML/Java 配置目录。当前仅有 WebMvc 拦截器式 API 网关入口。 | `grep -R 'spring.cloud.gateway\|RouteLocator\|routes:' pom.xml src/main/java src/main/resources` 无匹配；`pom.xml` 无 gateway starter |
| 网关/API 入口配置（近邻） | `src/main/java/com/petshop/config/ApiGatewayConfig.java` | 通过 `WebMvcConfigurer` 注册 `ApiGatewayInterceptor`，拦截 `/api/gateway/**`，默认排除 `/api/gateway/public/**` 和 `/api/gateway/health`。 | `ApiGatewayConfig.java:11-32` |
| 网关/API 入口拦截器（近邻） | `src/main/java/com/petshop/interceptor/ApiGatewayInterceptor.java` | 实现 `HandlerInterceptor` 的 API 网关拦截器。 | `ApiGatewayInterceptor.java:20` |
| 鉴权配置 - SecurityFilterChain | `src/main/java/com/petshop/config/SecurityConfig.java` | 唯一统一 Spring Security 过滤链配置；启用 `@EnableMethodSecurity`，定义 `SecurityFilterChain`，配置 URL 放行/认证规则、无状态会话、异常入口及 JWT/商家权限过滤器。 | `SecurityConfig.java:32`、`:71-108`；`@Bean SecurityFilterChain` 在 `:71` |
| 鉴权配置 - SecurityFilterChain | `src/main/java/com/petshop/config/CsrfSecurityConfig.java` | 提供 CSRF/CORS 相关 Bean；注释明确安全过滤链统一由 `SecurityConfig` 提供，未定义第二个 `SecurityFilterChain`。 | `CsrfSecurityConfig.java:18-25` |
| 鉴权配置 - Filter | `src/main/java/com/petshop/security` | 鉴权过滤器与安全组件根目录，包含 `JwtAuthenticationFilter`、`MerchantPermissionFilter`、`CustomAuthenticationEntryPoint`、`JwtService`、`UserDetailsServiceImpl` 等。 | `JwtAuthenticationFilter.java:15-19`；`MerchantPermissionFilter.java:16-30`；`CustomAuthenticationEntryPoint.java` |
| 鉴权配置 - Filter | `src/main/java/com/petshop/security/api` | 开放 API 鉴权过滤器与限流拦截器目录，包含 `ApiAuthenticationFilter`、`ApiRateLimitInterceptor`、`ApiPermissionValidator` 等。 | `ApiAuthenticationFilter.java:15-28`；`ApiRateLimitInterceptor.java:11-16` |
| 鉴权配置 - Interceptor | `src/main/java/com/petshop/interceptor` | Web 拦截器目录，包含 `ApiAuditInterceptor`、`ApiGatewayInterceptor`、`LoginAuditInterceptor`，均在 `WebMvcConfig`/`ApiGatewayConfig` 中注册。 | `interceptor/` 下 3 个 `*.java`；`WebMvcConfig.java:42-57`；`ApiGatewayConfig.java:26-32` |
| 鉴权配置 - Interceptor | `src/main/java/com/petshop/security/interceptor` | 数据权限拦截器目录，包含 `DataPermissionInterceptor`。 | `security/interceptor/DataPermissionInterceptor.java` |
| 鉴权配置 - Interceptor | `src/main/java/com/petshop/bi/interceptor` | BI 鉴权拦截器目录，包含 `BiAuthInterceptor`。 | `bi/interceptor/BiAuthInterceptor.java` |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/controller` | 16 个文件使用 `@PreAuthorize`。 | `grep -R -l '@PreAuthorize' src/main/java` 按目录统计 |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/controller/admin` | 5 个文件使用 `@PreAuthorize`。 | 同上 |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/controller/admin/oa` | 5 个文件使用 `@PreAuthorize`。 | 同上 |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/controller/api` | 19 个文件使用 `@PreAuthorize`。 | 同上 |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/controller/api/admin` | 5 个文件使用 `@PreAuthorize`。 | 同上 |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/controller/api/pms` | 22 个文件使用 `@PreAuthorize`。 | 同上 |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/controller/api/risk` | 6 个文件使用 `@PreAuthorize`。 | 同上 |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/controller/bi` | 3 个文件使用 `@PreAuthorize`。 | 同上 |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/controller/erp` | 19 个文件使用 `@PreAuthorize`。 | 同上 |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/controller/operations` | 2 个文件使用 `@PreAuthorize`。 | 同上 |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/controller/risk` | 6 个文件使用 `@PreAuthorize`。 | 同上 |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/finance/controller` | 2 个文件使用 `@PreAuthorize`。 | 同上 |
| 鉴权配置 - @PreAuthorize 所在目录 | `src/main/java/com/petshop/merchant/lifecycle/controller` | 1 个文件使用 `@PreAuthorize`。 | 同上；合计 111 个文件 |
| 统一异常处理 | `src/main/java/com/petshop/exception` | 统一异常处理目录，包含 `@RestControllerAdvice` 的 `GlobalExceptionHandler` 与 `ExceptionProxyHandler`，以及业务异常基类 `BusinessException` 等。 | `GlobalExceptionHandler.java:17-20`；`ExceptionProxyHandler.java:30-39` |
| 统一异常处理 | `src/main/java/com/petshop/service/exception/handler` | 按业务域拆分的异常处理器目录，包含 `BaseExceptionHandler`、`OrderExceptionHandler`、`ProductExceptionHandler`、`ServiceExceptionHandler`、`SystemExceptionHandler`。 | `find src/main/java/com/petshop/service/exception/handler -type f` |
| 统一异常处理 | `src/main/java/com/petshop/integration/logistics/exception` | 物流集成异常目录，包含 `LogisticsException`。 | `integration/logistics/exception/LogisticsException.java` |
| 错误码枚举 | 未发现独立错误码枚举 | 未发现 `*ErrorCode.java`、`*ResponseCode.java`、`*ResultCode.java` 或 `enum *Error/Code/Result` 枚举定义；错误码目前主要用整型常量/字段承载。 | `find src/main/java -iname '*ErrorCode*.java' -o -iname '*ResponseCode*.java' -o -iname '*ResultCode*.java'` 无结果；`grep -R -nE 'enum [A-Za-z0-9_]*(Error|Code|Result)' src/main/java` 无结果 |
| 错误码相关承载 | `src/main/java/com/petshop/constants/ExceptionConstants.java` | 异常处理相关常量类，包含异常状态、来源、影响范围、补偿类型、业务类型、操作类型等常量；不是错误码枚举。 | `ExceptionConstants.java:1-120` |
| 错误码相关承载 | `src/main/java/com/petshop/exception/BusinessException.java` | 业务异常持有整型 `code` 字段，默认 400，可传入自定义 code。 | `BusinessException.java:3-24` |
| 错误码相关承载 | `src/main/java/com/petshop/dto/ApiResponse.java` | 统一响应中携带 `code`/`message`/`data`，并提供 200/400/401/403/404/500 等静态构造方法。 | `ApiResponse.java:12-80` |
| 错误码相关承载 | `src/main/java/com/petshop/dto/api/ApiErrorDTO.java` | Open API 错误响应 DTO，包含 `code`、`message`、`detail`、`requestId`、`timestamp`。 | `ApiErrorDTO.java:15-29` |
| 分页/排序封装 | `src/main/java/com/petshop/dto/PageResponse.java` | 通用分页响应封装，字段为 `data`、`total`、`page`、`pageSize`、`totalPages`。 | `PageResponse.java:5-20` |
| 分页/排序封装 | `src/main/java/com/petshop/dto/response/PageResult.java` | 另一套通用分页结果 DTO，字段为 `list`、`total`、`pageNum`、`pageSize`、`pages`、`current`、`size`。 | `PageResult.java:14-37` |
| 分页/排序封装 | `src/main/java/com/petshop/dto/request/PageRequestDTO.java` | 通用分页请求 DTO，包含 `pageNum`、`pageSize`、`sortBy`、`sortOrder`、`keyword` 和 `getOffset()`。 | `PageRequestDTO.java:10-36` |
| 分页/排序封装 | `src/main/java/com/petshop/config/MybatisPlusConfig.java` | MyBatis-Plus 分页插件配置，注册 `MybatisPlusInterceptor` 与 `PaginationInnerInterceptor`，按当前数据库类型自适应。 | `MybatisPlusConfig.java:33-36` |
| 分页/排序封装 | `src/main/java/com/petshop/controller`、`src/main/java/com/petshop/controller/api` 等 | 部分 Controller 直接使用 Spring Data `Pageable`、`PageRequest`、`Sort.by(...)` 构造分页/排序参数，未发现统一 Controller 分页 Helper 类。 | `controller/admin/crm/CrmMarketingCampaignController.java:78-79`；`controller/api/PmsServiceProcessController.java:84-85` |
| 统一响应包装 | `src/main/java/com/petshop/dto/ApiResponse.java` | 全局统一响应包装类，包含 `code`、`message`、`data`，提供 `success(...)`、`error(...)`、`badRequest(...)` 等工厂方法；大量 Controller 使用 `ApiResponse<...>`。 | `ApiResponse.java:12-80`；`grep -R -l 'ApiResponse<' src/main/java` 覆盖多个 Controller 目录 |
| 统一响应包装 | `src/main/java/com/petshop/dto/PageResponse.java`、`src/main/java/com/petshop/dto/response/PageResult.java` | 分页场景使用的列表响应包装，作为 `ApiResponse` 的数据载荷或独立返回。 | 两个类均定义于 `dto`/`dto/response` 目录 |
| 统一响应包装 | `src/main/java/com/petshop/dto/api/ApiErrorDTO.java` | API 错误响应 DTO，用于统一错误信息结构的一部分。 | `ApiErrorDTO.java:15-29` |
| 数据库迁移 - Flyway | `src/main/resources/db/migration` | 当前 Flyway 激活迁移目录，共 7 个脚本：`V1__init_core_schema.sql` 至 `V7__create_adoption_pet.sql`。 | `application.yml:94-103` 指定 `locations: classpath:db/migration`；目录文件计数 7 |
| 数据库迁移 - Flyway | `src/main/resources/application.yml`、`src/main/resources/application-mysql.yml` | Flyway 配置入口；默认启用，`locations: classpath:db/migration`，`baseline-on-migrate: true`，`table: flyway_schema_history`。 | `application.yml:94-103`；`application-mysql.yml:43-52` |
| 数据库迁移 - Flyway | `src/main/resources/application-postgresql.yml` | PostgreSQL profile 中明确关闭 Flyway 自动迁移，注释说明当前迁移脚本为 MySQL 语法。 | `application-postgresql.yml:43-45` |
| 数据库迁移 - 历史脚本归档 | `src/main/resources/db/migration-legacy` | 历史迁移脚本归档目录，共 59 个 SQL，未配置为当前 Flyway location。 | `find src/main/resources/db/migration-legacy -type f` 计数 59；`application.yml` 仅加载 `db/migration` |
| 数据库迁移 - 手工 SQL 目录 | `migrations` | 手工/模块化 SQL 脚本目录，共 139 个文件，含 CRM、ERP、OA、PMS、HIS、BI、支付、合规等模块脚本；子目录包括 `pms`、`open-api-platform`、`order-payment-hub`、`category-service`、`financial-insurance-module`、`finance-settlement-module`、`config-center`、`platform-advanced`、`content-community-module`。 | `find migrations -type f` 计数 139；`find migrations -mindepth 1 -maxdepth 1 -type d` |
| 数据库迁移 - 根目录 SQL | 仓库根目录 `*.sql` | 根目录存在 11 个 SQL 文件，包括备份、建表补充、测试数据和 schema 修复脚本，不属于 Flyway 自动加载路径。 | `find . -maxdepth 1 -name '*.sql'`：`business_databases_backup.sql`、`cg.sql`、`create-missing-tables.sql` 等 |
| 数据库迁移 - 备份 SQL | `数据库备份` | 数据库备份 SQL 目录，包含 `cg_04201327.sql`、`cg_04201344.sql`。 | `find 数据库备份 -type f` |
| 数据库迁移 - Liquibase | 未发现 Liquibase 配置 | `pom.xml` 与 `src/main/resources` 未发现 Liquibase 依赖或 changelog 配置。 | `grep -R -i 'liquibase' pom.xml src/main/resources` 无结果 |
| 数据库迁移 - 文档 | `docs/flyway`、`docs/migration` | 迁移相关说明文档目录，分别包含 Flyway 使用说明与 Java 到 Go/迁移规范文档，不是运行时 SQL 加载目录。 | `find docs/flyway docs/migration -type f` 各 5 个文件 |
| 测试目录 - Java 单元/接口测试 | `src/test/java/com/petshop/controller/api` | 后端 Controller 测试目录，包含 `AdminAdoptionPetControllerTest`、`AdoptionControllerTest`。 | `find src/test/java/com/petshop/controller/api -type f` |
| 测试目录 - Java 单元测试 | `src/test/java/com/petshop/service/impl` | 后端 Service 测试目录，包含领养宠物、领养审核、文件上传相关测试。 | `find src/test/java/com/petshop/service/impl -type f` |
| 测试目录 - Java 测试基础设施 | `src/test/java/com/petshop/config`、`src/test/java/com/petshop/test` | Testcontainers 配置与数据库测试基类目录；包含 `MySQLTestContainerConfig`、`PostgreSQLTestContainerConfig`、`AbstractDatabaseTest`。 | `find src/test/java/com/petshop/config src/test/java/com/petshop/test -type f` |
| 测试目录 - Java 测试资源 | `src/test/resources/application-test.yml` | Java 测试 profile 配置文件。 | `find src/test/resources -type f` |
| 测试目录 - Maven 测试插件 | `pom.xml` | Surefire 匹配 `**/*Test.java`、`**/*Tests.java`，排除 `*IntegrationTest`、`*ApiTest`、`*PerformanceTest`；Failsafe 匹配集成/API 测试。 | `pom.xml:449-480` |
| 测试目录 - 仓库其他测试 | `tests` | 根部 Python 测试/集成/性能/安全/测试数据目录，不属于 Maven Java 测试源。 | `find tests -maxdepth 2 -type f` |
| 测试目录 - 仓库其他测试 | `petshop-vue/tests`、`petshop-uniapp/tests`、`petshop-rust/tests` | 全仓库其他前端/客户端/语言测试目录，不属于 Java 后端测试源。 | 各目录存在，含 Playwright/前端/ Rust 测试相关文件 |
