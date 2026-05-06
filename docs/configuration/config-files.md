# 配置文件参数说明

本文档详细说明宠物服务平台各个配置文件的参数及其作用。

## 目录

- [配置文件概览](#配置文件概览)
- [application.yml 主配置文件](#applicationyml-主配置文件)
- [application-mysql.yml MySQL 配置](#application-mysqlyml-mysql-配置)
- [application-postgresql.yml PostgreSQL 配置](#application-postgresqlyml-postgresql-配置)
- [application-prod.yml 生产环境配置](#application-prodyml-生产环境配置)
- [前端配置文件](#前端配置文件)
- [配置文件加载顺序](#配置文件加载顺序)

---

## 配置文件概览

### 后端配置文件

| 文件名 | 说明 | 使用场景 |
|--------|------|----------|
| `application.yml` | 主配置文件 | 所有环境的基础配置 |
| `application-mysql.yml` | MySQL 数据库配置 | 使用 MySQL 数据库时激活 |
| `application-postgresql.yml` | PostgreSQL 数据库配置 | 使用 PostgreSQL 数据库时激活 |
| `application-prod.yml` | 生产环境配置 | 生产环境部署时激活 |

**配置文件位置：** `src/main/resources/`

### 前端配置文件

| 文件名 | 说明 | 使用场景 |
|--------|------|----------|
| `.env.development` | 开发环境配置 | 本地开发 |
| `.env.production` | 生产环境配置 | 生产部署 |
| `.env.test` | 测试环境配置 | 自动化测试 |

**配置文件位置：** `petshop-vue/`

---

## application.yml 主配置文件

主配置文件包含所有环境的基础配置，默认使用 PostgreSQL 数据库。

### 数据源配置

```yaml
spring:
  datasource:
    url: ${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/petshop}
    username: ${SPRING_DATASOURCE_USERNAME:postgres}
    password: ${SPRING_DATASOURCE_PASSWORD:123456}
    driver-class-name: org.postgresql.Driver
```

**参数说明：**

| 参数 | 说明 | 默认值 |
|------|------|--------|
| `spring.datasource.url` | 数据库连接 URL | `jdbc:postgresql://localhost:5432/petshop` |
| `spring.datasource.username` | 数据库用户名 | `postgres` |
| `spring.datasource.password` | 数据库密码 | `123456` |
| `spring.datasource.driver-class-name` | 数据库驱动类 | `org.postgresql.Driver` |

### HikariCP 连接池配置

```yaml
spring:
  datasource:
    hikari:
      pool-name: PetShopHikariCP
      minimum-idle: ${SPRING_DATASOURCE_MIN_IDLE:10}
      maximum-pool-size: ${SPRING_DATASOURCE_MAX_POOL_SIZE:50}
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
      validation-timeout: 5000
      login-timeout: 5
      register-mbeans: true
      connection-test-query: SELECT 1
```

**参数说明：**

| 参数 | 说明 | 默认值 | 单位 |
|------|------|--------|------|
| `pool-name` | 连接池名称 | `PetShopHikariCP` | - |
| `minimum-idle` | 最小空闲连接数 | `10` | 个 |
| `maximum-pool-size` | 最大连接数 | `50` | 个 |
| `connection-timeout` | 连接超时时间 | `30000` | 毫秒 |
| `idle-timeout` | 空闲连接超时时间 | `600000` | 毫秒 |
| `max-lifetime` | 连接最大生命周期 | `1800000` | 毫秒 |
| `validation-timeout` | 连接测试超时时间 | `5000` | 毫秒 |
| `login-timeout` | 登录超时时间 | `5` | 秒 |
| `register-mbeans` | 是否启用 JMX 监控 | `true` | - |
| `connection-test-query` | 连接测试查询 | `SELECT 1` | - |

### JPA/Hibernate 配置

```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: false
    properties:
      hibernate:
        format_sql: false
        dialect: org.hibernate.dialect.PostgreSQLDialect
        jdbc:
          batch_size: 50
          fetch_size: 50
        order_inserts: true
        order_updates: true
        query:
          plan_cache_max_size: 2048
          plan_parameter_metadata:
            enabled: true
```

**参数说明：**

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `hibernate.ddl-auto` | DDL 自动生成策略 | `update` | 开发：`update`<br>生产：`none` |
| `show-sql` | 是否显示 SQL | `false` | 开发：`true`<br>生产：`false` |
| `format_sql` | 是否格式化 SQL | `false` | 开发：`true`<br>生产：`false` |
| `dialect` | 数据库方言 | `PostgreSQLDialect` | 根据数据库类型选择 |
| `jdbc.batch_size` | JDBC 批处理大小 | `50` | `50-100` |
| `jdbc.fetch_size` | JDBC 获取大小 | `50` | `50-100` |
| `order_inserts` | 是否排序插入 | `true` | `true` |
| `order_updates` | 是否排序更新 | `true` | `true` |

### Flyway 配置

```yaml
spring:
  flyway:
    enabled: false
```

**参数说明：**

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `enabled` | 是否启用 Flyway | `false` | 开发：`false`<br>生产：`true` |

### 服务器配置

```yaml
server:
  port: 8080
  servlet:
    context-path: /
```

**参数说明：**

| 参数 | 说明 | 默认值 |
|------|------|--------|
| `server.port` | 应用端口 | `8080` |
| `server.servlet.context-path` | 应用上下文路径 | `/` |

### JWT 配置

```yaml
jwt:
  secret: ${JWT_SECRET:petshop-default-secret-key-for-jwt-token-generation-and-validation-must-be-at-least-256-bits}
```

**参数说明：**

| 参数 | 说明 | 默认值 | 安全建议 |
|------|------|--------|----------|
| `jwt.secret` | JWT 密钥 | 开发环境默认值 | **生产环境必须修改** |

### CORS 配置

```yaml
cors:
  allowed-origins: http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,http://127.0.0.1:3000
  allowed-methods: GET,POST,PUT,DELETE,OPTIONS,PATCH
  allowed-headers: Authorization,Content-Type,X-Requested-With,Accept,Origin
  allow-credentials: true
  max-age: 3600
```

**参数说明：**

| 参数 | 说明 | 默认值 |
|------|------|--------|
| `allowed-origins` | 允许的跨域来源 | 开发环境本地地址 |
| `allowed-methods` | 允许的 HTTP 方法 | `GET,POST,PUT,DELETE,OPTIONS,PATCH` |
| `allowed-headers` | 允许的请求头 | `Authorization,Content-Type,...` |
| `allow-credentials` | 是否允许携带凭证 | `true` |
| `max-age` | 预检请求缓存时间 | `3600` 秒 |

### Actuator 监控配置

```yaml
management:
  server:
    port: -1
    base-path: /actuator
  
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus,caches,env,beans,threaddump,heapdump,logfile,loggers,httpexchanges,scheduledtasks,startup,mappings,configprops
  
  endpoint:
    health:
      show-details: always
      show-components: always
      probes:
        enabled: true
```

**参数说明：**

| 参数 | 说明 | 默认值 |
|------|------|--------|
| `management.server.port` | 监控端口 | `-1`（使用主端口） |
| `management.server.base-path` | 监控基础路径 | `/actuator` |
| `endpoints.web.exposure.include` | 暴露的端点 | 所有端点 |
| `endpoint.health.show-details` | 显示健康详情 | `always` |
| `endpoint.health.probes.enabled` | 启用健康探针 | `true` |

---

## application-mysql.yml MySQL 配置

当使用 MySQL 数据库时，通过 `spring.profiles.active=mysql` 激活此配置。

### MySQL 数据源配置

```yaml
spring:
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://localhost:3306/petshop?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true&rewriteBatchedStatements=true
    username: root
    password: 123456
```

**MySQL 连接 URL 参数说明：**

| 参数 | 说明 | 推荐值 |
|------|------|--------|
| `useUnicode` | 使用 Unicode 编码 | `true` |
| `characterEncoding` | 字符编码 | `utf8` |
| `serverTimezone` | 服务器时区 | `Asia/Shanghai` |
| `useSSL` | 是否使用 SSL | 开发：`false`<br>生产：`true` |
| `allowPublicKeyRetrieval` | 允许公钥检索 | `true` |
| `rewriteBatchedStatements` | 重写批量语句 | `true`（性能优化） |

### MySQL HikariCP 配置

```yaml
spring:
  datasource:
    hikari:
      pool-name: PetShopMySQLHikariCP
      minimum-idle: 10
      maximum-pool-size: 50
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
      validation-timeout: 5000
      login-timeout: 5
      register-mbeans: true
      connection-test-query: SELECT 1
      data-source-properties:
        cachePrepStmts: true
        prepStmtCacheSize: 250
        prepStmtCacheSqlLimit: 2048
        useLocalCache: true
```

**MySQL 特定优化参数：**

| 参数 | 说明 | 默认值 | 作用 |
|------|------|--------|------|
| `cachePrepStmts` | 缓存预编译语句 | `true` | 提升性能 |
| `prepStmtCacheSize` | 预编译语句缓存大小 | `250` | 控制缓存数量 |
| `prepStmtCacheSqlLimit` | 预编译语句 SQL 长度限制 | `2048` | 控制缓存 SQL 长度 |
| `useLocalCache` | 使用本地缓存 | `true` | 提升查询性能 |

### MySQL Hibernate 方言

```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQLDialect
```

**MySQL 方言说明：**

- `MySQLDialect`：通用 MySQL 方言
- `MySQL8Dialect`：MySQL 8.x 特有方言
- `MySQL57Dialect`：MySQL 5.7 特有方言

---

## application-postgresql.yml PostgreSQL 配置

当使用 PostgreSQL 数据库时，通过 `spring.profiles.active=postgresql` 激活此配置。

### PostgreSQL 数据源配置

```yaml
spring:
  datasource:
    driver-class-name: org.postgresql.Driver
    url: jdbc:postgresql://localhost:5432/petshop
    username: postgres
    password: 123456
```

**PostgreSQL 连接 URL 参数说明：**

| 参数 | 说明 | 示例 |
|------|------|------|
| `host` | 数据库主机 | `localhost` |
| `port` | 数据库端口 | `5432` |
| `database` | 数据库名称 | `petshop` |

**可选 URL 参数：**

```
jdbc:postgresql://localhost:5432/petshop?ssl=true&sslmode=require&connectTimeout=10
```

| 参数 | 说明 | 推荐值 |
|------|------|--------|
| `ssl` | 是否启用 SSL | 生产：`true` |
| `sslmode` | SSL 模式 | `require` |
| `connectTimeout` | 连接超时 | `10` 秒 |
| `loginTimeout` | 登录超时 | `10` 秒 |
| `socketTimeout` | Socket 超时 | `30` 秒 |

### PostgreSQL HikariCP 配置

```yaml
spring:
  datasource:
    hikari:
      pool-name: PetShopPostgreSQLHikariCP
      minimum-idle: 10
      maximum-pool-size: 50
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
      validation-timeout: 5000
      login-timeout: 5
      register-mbeans: true
      data-source-properties:
        reWriteBatchedInserts: true
        cachePrepStmts: true
        prepStmtCacheSize: 250
        prepStmtCacheSqlLimit: 2048
        useLocalCache: true
```

**PostgreSQL 特定优化参数：**

| 参数 | 说明 | 默认值 | 作用 |
|------|------|--------|------|
| `reWriteBatchedInserts` | 重写批量插入 | `true` | PostgreSQL 特有优化，将批量插入重写为多值 INSERT |
| `cachePrepStmts` | 缓存预编译语句 | `true` | 提升性能 |
| `prepStmtCacheSize` | 预编译语句缓存大小 | `250` | 控制缓存数量 |
| `prepStmtCacheSqlLimit` | 预编译语句 SQL 长度限制 | `2048` | 控制缓存 SQL 长度 |

### PostgreSQL Hibernate 方言

```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
```

**PostgreSQL 方言说明：**

- `PostgreSQLDialect`：通用 PostgreSQL 方言
- `PostgreSQL95Dialect`：PostgreSQL 9.5+ 方言
- `PostgreSQL10Dialect`：PostgreSQL 10+ 方言

---

## application-prod.yml 生产环境配置

生产环境配置文件包含所有生产环境特定的配置，通过 `spring.profiles.active=prod` 激活。

### 应用配置

```yaml
spring:
  application:
    name: pet-management-system
  
  profiles:
    active: prod
```

### 生产环境数据源配置

```yaml
spring:
  datasource:
    url: ${SPRING_DATASOURCE_URL:jdbc:postgresql://prod-db-server:5432/petshop_prod}
    username: ${SPRING_DATASOURCE_USERNAME:petshop_prod}
    password: ${SPRING_DATASOURCE_PASSWORD:CHANGE_ME_IN_PRODUCTION}
    driver-class-name: org.postgresql.Driver
    
    hikari:
      pool-name: PetShopProdHikariCP
      minimum-idle: ${SPRING_DATASOURCE_MIN_IDLE:20}
      maximum-pool-size: ${SPRING_DATASOURCE_MAX_POOL_SIZE:100}
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
      validation-timeout: 5000
      login-timeout: 5
      register-mbeans: true
      connection-test-query: SELECT 1
      data-source-properties:
        serverTimezone: Asia/Shanghai
        useUnicode: true
        characterEncoding: utf8
        ssl: true
        reWriteBatchedInserts: true
        cachePrepStmts: true
        prepStmtCacheSize: 250
        prepStmtCacheSqlLimit: 2048
        useLocalCache: true
```

**生产环境数据源配置要点：**

1. **使用环境变量**：所有敏感信息通过环境变量配置
2. **启用 SSL**：`ssl: true`
3. **增大连接池**：`maximum-pool-size: 100`
4. **增大最小空闲连接**：`minimum-idle: 20`

### 生产环境 JPA 配置

```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: none
    show-sql: false
    properties:
      hibernate:
        format_sql: false
        dialect: org.hibernate.dialect.PostgreSQLDialect
        jdbc:
          batch_size: 100
          fetch_size: 100
        order_inserts: true
        order_updates: true
        query:
          plan_cache_max_size: 4096
          plan_parameter_metadata:
            enabled: true
```

**生产环境 JPA 配置要点：**

1. **禁用 DDL 自动生成**：`ddl-auto: none`（使用 Flyway 管理数据库版本）
2. **关闭 SQL 日志**：`show-sql: false`
3. **增大批处理大小**：`batch_size: 100`
4. **增大查询计划缓存**：`plan_cache_max_size: 4096`

### Redis 配置

```yaml
spring:
  data:
    redis:
      host: ${REDIS_HOST:prod-redis-server}
      port: ${REDIS_PORT:6379}
      password: ${REDIS_PASSWORD:CHANGE_ME_IN_PRODUCTION}
      database: ${REDIS_DATABASE:0}
      timeout: 10000
      ssl:
        enabled: true
      
      lettuce:
        pool:
          max-active: ${REDIS_MAX_ACTIVE:50}
          max-idle: ${REDIS_MAX_IDLE:20}
          min-idle: ${REDIS_MIN_IDLE:10}
          max-wait: 5000
        shutdown-timeout: 100
```

**生产环境 Redis 配置要点：**

1. **启用 SSL**：`ssl.enabled: true`
2. **设置密码**：必须设置强密码
3. **配置连接池**：合理配置连接池参数

### SSL/TLS 配置

```yaml
server:
  ssl:
    enabled: ${SSL_ENABLED:true}
    key-store: ${SSL_KEY_STORE:classpath:keystore.p12}
    key-store-password: ${SSL_KEY_STORE_PASSWORD:CHANGE_ME_IN_PRODUCTION}
    key-store-type: PKCS12
    key-alias: petshop
    protocol: TLS
    enabled-protocols: TLSv1.2,TLSv1.3
    ciphers: TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384,TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256,TLS_DHE_RSA_WITH_AES_256_GCM_SHA384,TLS_DHE_RSA_WITH_AES_128_GCM_SHA256
```

**SSL 配置要点：**

1. **启用 HTTPS**：`enabled: true`
2. **使用强密码套件**：仅使用安全的加密套件
3. **使用 TLS 1.2+**：禁用旧版本 TLS
4. **使用 PKCS12 格式**：推荐使用 PKCS12 格式的密钥库

### Tomcat 配置

```yaml
server:
  tomcat:
    max-threads: ${TOMCAT_MAX_THREADS:200}
    min-spare-threads: ${TOMCAT_MIN_THREADS:20}
    max-connections: ${TOMCAT_MAX_CONNECTIONS:10000}
    accept-count: ${TOMCAT_ACCEPT_COUNT:100}
    connection-timeout: 20000
    keep-alive-timeout: 60000
    max-keep-alive-requests: 100
    accesslog:
      enabled: true
      directory: logs
      prefix: access_log
      suffix: .log
      pattern: "%h %l %u %t \"%r\" %s %b %D \"%{Referer}i\" \"%{User-Agent}i\""
      rotate: true
      rename-on-rotate: true
```

**Tomcat 配置要点：**

1. **线程池配置**：根据服务器 CPU 核心数调整
2. **连接数配置**：根据并发量调整
3. **启用访问日志**：记录所有请求
4. **启用日志轮转**：避免日志文件过大

### 监控配置

```yaml
management:
  server:
    port: ${MANAGEMENT_PORT:8081}
    base-path: /actuator
  
  endpoint:
    health:
      show-details: when-authorized
      show-components: when-authorized
      probes:
        enabled: true
      group:
        liveness:
          include: livenessState
        readiness:
          include: readinessState,db,redis
```

**生产环境监控配置要点：**

1. **独立监控端口**：`port: 8081`（与主应用端口分离）
2. **限制健康检查详情**：`show-details: when-authorized`
3. **启用健康探针**：支持 Kubernetes 健康检查
4. **包含 Redis 健康检查**：`readiness` 包含 `db,redis`

### JWT 配置

```yaml
jwt:
  secret: ${JWT_SECRET:CHANGE_ME_IN_PRODUCTION_MUST_BE_AT_LEAST_256_BITS_LONG_FOR_SECURITY}
  expiration: ${JWT_EXPIRATION:86400000}
  refresh-expiration: ${JWT_REFRESH_EXPIRATION:604800000}
```

**生产环境 JWT 配置要点：**

1. **必须修改密钥**：使用至少 256 位的强密钥
2. **设置合理的过期时间**：Token 1 天，刷新 Token 7 天
3. **使用环境变量**：不要在配置文件中硬编码密钥

### 日志配置

```yaml
logging:
  level:
    root: INFO
    com.petshop: INFO
    org.springframework: WARN
    org.hibernate: WARN
    org.activiti: WARN
    io.lettuce: WARN
    org.apache: WARN
  
  file:
    name: logs/petshop.log
    max-size: 100MB
    max-history: 30
    total-size-cap: 10GB
    clean-history-on-start: true
  
  pattern:
    file: "%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{50} - %msg%n"
    console: "%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{50} - %msg%n"
```

**日志配置要点：**

1. **设置合理的日志级别**：生产环境使用 `INFO` 或 `WARN`
2. **日志文件轮转**：`max-size: 100MB`，`max-history: 30`
3. **总日志大小限制**：`total-size-cap: 10GB`
4. **启动时清理历史日志**：`clean-history-on-start: true`

### 安全头配置

```yaml
security:
  headers:
    content-security-policy: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; img-src 'self' data: https:; font-src 'self' https://cdn.jsdelivr.net; connect-src 'self' wss: https:; frame-ancestors 'self';"
    x-frame-options: DENY
    x-content-type-options: nosniff
    x-xss-protection: "1; mode=block"
    strict-transport-security: "max-age=31536000; includeSubDomains; preload"
    referrer-policy: strict-origin-when-cross-origin
  
  https:
    enabled: true
    port: 443
    redirect-http: true
  
  session:
    timeout: 1800
    cookie:
      secure: true
      http-only: true
      same-site: strict
```

**安全配置要点：**

1. **Content Security Policy**：限制资源加载来源
2. **X-Frame-Options**：防止点击劫持
3. **HSTS**：强制使用 HTTPS
4. **安全 Cookie**：`secure: true`, `http-only: true`, `same-site: strict`

---

## 前端配置文件

### .env.development 开发环境

```bash
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8081
VITE_APP_TITLE=宠物服务平台
```

**参数说明：**

| 参数 | 说明 | 默认值 |
|------|------|--------|
| `VITE_USE_MOCK` | 是否使用 Mock 数据 | `false` |
| `VITE_API_BASE_URL` | API 基础 URL | `http://localhost:8081` |
| `VITE_APP_TITLE` | 应用标题 | `宠物服务平台` |

### .env.production 生产环境

```bash
VITE_USE_MOCK=false
VITE_API_BASE_URL=https://api.pet-service.com
VITE_APP_TITLE=宠物服务平台
```

### .env.test 测试环境

```bash
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8080
VITE_APP_TITLE=宠物服务平台

VITE_TEST_SERVICE_ID=4007
VITE_TEST_PET_ID=4003
VITE_TEST_MERCHANT_ID=4007
VITE_TEST_USER_ID=4004

VITE_TEST_MERCHANT_PHONE=13900139000
VITE_TEST_MERCHANT_PASSWORD=merchant123
VITE_TEST_USER_PHONE=13800138000
VITE_TEST_USER_PASSWORD=testpass123
```

**测试环境额外参数：**

| 参数 | 说明 |
|------|------|
| `VITE_TEST_SERVICE_ID` | 测试服务 ID |
| `VITE_TEST_PET_ID` | 测试宠物 ID |
| `VITE_TEST_MERCHANT_ID` | 测试商家 ID |
| `VITE_TEST_USER_ID` | 测试用户 ID |
| `VITE_TEST_MERCHANT_PHONE` | 测试商家手机号 |
| `VITE_TEST_MERCHANT_PASSWORD` | 测试商家密码 |
| `VITE_TEST_USER_PHONE` | 测试用户手机号 |
| `VITE_TEST_USER_PASSWORD` | 测试用户密码 |

---

## 配置文件加载顺序

Spring Boot 配置文件加载顺序（优先级从高到低）：

1. **命令行参数**
   ```bash
   java -jar app.jar --server.port=8081
   ```

2. **环境变量**
   ```bash
   export SERVER_PORT=8081
   ```

3. **application-{profile}.yml**（外部）
   ```
   ./config/application-prod.yml
   ```

4. **application.yml**（外部）
   ```
   ./config/application.yml
   ```

5. **application-{profile}.yml**（内部）
   ```
   classpath:application-prod.yml
   ```

6. **application.yml**（内部）
   ```
   classpath:application.yml
   ```

### Profile 激活方式

**方式 1：环境变量**

```bash
export SPRING_PROFILES_ACTIVE=mysql
```

**方式 2：命令行参数**

```bash
java -jar app.jar --spring.profiles.active=mysql
```

**方式 3：application.yml 配置**

```yaml
spring:
  profiles:
    active: mysql
```

**方式 4：IDE 配置**

在 IntelliJ IDEA 中：
- Run -> Edit Configurations
- Active profiles: `mysql`

### 配置覆盖规则

相同配置项的优先级（从高到低）：

1. 命令行参数
2. 环境变量
3. 外部配置文件
4. 内部配置文件
5. 默认值

**示例：**

```yaml
# application.yml
server:
  port: 8080

# application-prod.yml
server:
  port: 9090

# 环境变量
export SERVER_PORT=8081

# 最终端口：8081（环境变量优先级最高）
```

---

## 相关文档

- [环境变量配置说明](./environment-variables.md)
- [各模块配置说明](./modules.md)
- [默认值和推荐配置](./defaults.md)
