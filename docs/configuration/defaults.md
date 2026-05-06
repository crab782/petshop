# 默认值和推荐配置

本文档汇总了宠物服务平台各配置项的默认值，以及不同环境下的推荐配置。

## 目录

- [数据库配置](#数据库配置)
- [连接池配置](#连接池配置)
- [JPA/Hibernate 配置](#jpahibernate-配置)
- [Redis 配置](#redis-配置)
- [服务器配置](#服务器配置)
- [JWT 配置](#jwt-配置)
- [监控配置](#监控配置)
- [日志配置](#日志配置)
- [安全配置](#安全配置)
- [前端配置](#前端配置)
- [完整配置示例](#完整配置示例)

---

## 数据库配置

### 数据源配置默认值和推荐值

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| **数据库类型** | PostgreSQL | PostgreSQL/MySQL | PostgreSQL | PostgreSQL |
| **主机** | localhost | localhost | test-db-server | prod-db-server |
| **端口** | 5432 (PostgreSQL)<br>3306 (MySQL) | 5432/3306 | 5432 | 5432 |
| **数据库名** | petshop | petshop | petshop_test | petshop_prod |
| **用户名** | postgres (PostgreSQL)<br>root (MySQL) | postgres/root | petshop_test | petshop_prod |
| **密码** | 123456 | 123456 | test_password | **强密码** |
| **SSL** | false | false | false | **true** |

### MySQL 连接 URL 参数

| 参数 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|------|--------|----------|----------|----------|
| `useUnicode` | true | true | true | true |
| `characterEncoding` | utf8 | utf8 | utf8 | utf8 |
| `serverTimezone` | Asia/Shanghai | Asia/Shanghai | Asia/Shanghai | Asia/Shanghai |
| `useSSL` | false | false | false | **true** |
| `allowPublicKeyRetrieval` | true | true | true | true |
| `rewriteBatchedStatements` | true | true | true | true |

### PostgreSQL 连接 URL 参数

| 参数 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|------|--------|----------|----------|----------|
| `ssl` | false | false | false | **true** |
| `sslmode` | - | - | - | require |
| `connectTimeout` | - | 10 | 10 | 10 |
| `socketTimeout` | - | 30 | 30 | 30 |

---

## 连接池配置

### HikariCP 连接池配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `pool-name` | PetShopHikariCP | PetShopDevHikariCP | PetShopTestHikariCP | PetShopProdHikariCP |
| `minimum-idle` | 10 | 5 | 10 | **20** |
| `maximum-pool-size` | 50 | 20 | 50 | **100** |
| `connection-timeout` | 30000 | 30000 | 30000 | 30000 |
| `idle-timeout` | 600000 | 600000 | 600000 | 600000 |
| `max-lifetime` | 1800000 | 1800000 | 1800000 | 1800000 |
| `validation-timeout` | 5000 | 5000 | 5000 | 5000 |
| `login-timeout` | 5 | 5 | 5 | 5 |
| `leak-detection-threshold` | 0 | 60000 | 60000 | 0 |

### 连接池配置计算公式

**根据 CPU 核心数计算：**

| CPU 核心数 | minimum-idle | maximum-pool-size |
|-----------|--------------|-------------------|
| 2 核 | 4 | 20 |
| 4 核 | 8 | 40 |
| 8 核 | 16 | 80 |
| 16 核 | 32 | 160 |
| 32 核 | 64 | 320 |

**计算公式：**

```
minimum-idle = CPU 核心数 × 2
maximum-pool-size = CPU 核心数 × 10
```

### 数据源属性配置

#### MySQL 数据源属性

| 属性 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|------|--------|----------|----------|----------|
| `cachePrepStmts` | true | true | true | true |
| `prepStmtCacheSize` | 250 | 250 | 250 | 250 |
| `prepStmtCacheSqlLimit` | 2048 | 2048 | 2048 | 2048 |
| `useLocalCache` | true | true | true | true |
| `rewriteBatchedStatements` | true | true | true | true |

#### PostgreSQL 数据源属性

| 属性 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|------|--------|----------|----------|----------|
| `reWriteBatchedInserts` | true | true | true | true |
| `cachePrepStmts` | true | true | true | true |
| `prepStmtCacheSize` | 250 | 250 | 250 | 250 |
| `prepStmtCacheSqlLimit` | 2048 | 2048 | 2048 | 2048 |

---

## JPA/Hibernate 配置

### JPA 基础配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `hibernate.ddl-auto` | update | update | create-drop | **none** |
| `show-sql` | false | true | false | **false** |
| `format_sql` | false | true | false | **false** |
| `dialect` | PostgreSQLDialect | 根据数据库 | 根据数据库 | 根据数据库 |

### Hibernate 性能配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `jdbc.batch_size` | 50 | 50 | 50 | **100** |
| `jdbc.fetch_size` | 50 | 50 | 50 | **100** |
| `order_inserts` | true | true | true | true |
| `order_updates` | true | true | true | true |
| `query.plan_cache_max_size` | 2048 | 2048 | 2048 | **4096** |

### DDL 策略说明

| 策略 | 说明 | 适用环境 |
|------|------|----------|
| `none` | 不执行任何操作 | 生产环境 |
| `validate` | 验证 schema 是否匹配 | 生产环境 |
| `update` | 更新 schema | 开发环境 |
| `create` | 每次启动创建 schema | 测试环境 |
| `create-drop` | 启动创建，关闭删除 | 单元测试 |

---

## Redis 配置

### Redis 基础配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `host` | localhost | localhost | test-redis | prod-redis |
| `port` | 6379 | 6379 | 6379 | 6379 |
| `password` | - | - | test_password | **强密码** |
| `database` | 0 | 0 | 0 | 0 |
| `timeout` | 10000 | 10000 | 10000 | 10000 |
| `ssl.enabled` | false | false | false | **true** |

### Lettuce 连接池配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `max-active` | 8 | 20 | 50 | **50** |
| `max-idle` | 8 | 10 | 20 | **20** |
| `min-idle` | 0 | 5 | 10 | **10** |
| `max-wait` | -1 | 5000 | 5000 | 5000 |
| `shutdown-timeout` | 100 | 100 | 100 | 100 |

### Spring Cache 配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `type` | redis | redis | redis | redis |
| `time-to-live` | 0 | 3600000 | 3600000 | **3600000** |
| `cache-null-values` | true | false | false | **false** |
| `key-prefix` | - | dev_ | test_ | **prod_** |
| `use-key-prefix` | true | true | true | true |

---

## 服务器配置

### 基础服务器配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `server.port` | 8080 | 8080 | 8080 | 8080 |
| `management.port` | -1 | 8081 | 8081 | **8081** |
| `context-path` | / | / | / | / |

### Tomcat 配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `max-threads` | 200 | 100 | 200 | **200** |
| `min-spare-threads` | 10 | 10 | 20 | **20** |
| `max-connections` | 8192 | 5000 | 10000 | **10000** |
| `accept-count` | 100 | 50 | 100 | **100** |
| `connection-timeout` | 20000 | 20000 | 20000 | 20000 |
| `keep-alive-timeout` | - | 60000 | 60000 | **60000** |

### SSL/TLS 配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `ssl.enabled` | false | false | false | **true** |
| `ssl.protocol` | TLS | - | - | TLS |
| `enabled-protocols` | - | - | - | TLSv1.2,TLSv1.3 |

---

## JWT 配置

### JWT 基础配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `secret` | 默认密钥 | 默认密钥 | 测试密钥 | **强密钥** |
| `expiration` | 86400000 | 86400000 | 86400000 | 86400000 |
| `refresh-expiration` | 604800000 | 604800000 | 604800000 | 604800000 |

**JWT 密钥要求：**

- **长度**：至少 256 位（32 字节）
- **复杂度**：使用随机生成的强密钥
- **存储**：使用环境变量或密钥管理服务
- **轮换**：每 3-6 个月轮换一次

**生成强密钥：**

```bash
# OpenSSL
openssl rand -base64 32

# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Java
import java.util.Base64;
import java.security.SecureRandom;

byte[] key = new byte[32];
new SecureRandom().nextBytes(key);
String secret = Base64.getEncoder().encodeToString(key);
```

---

## 监控配置

### Actuator 配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `management.port` | -1 | 8081 | 8081 | **8081** |
| `show-details` | never | always | always | **when-authorized** |
| `show-components` | never | always | always | **when-authorized** |
| `probes.enabled` | false | true | true | **true** |

### 暴露端点配置

| 环境 | 暴露端点 |
|------|----------|
| 开发环境 | health,info,metrics,prometheus,caches,env,beans,threaddump,heapdump,logfile,loggers |
| 测试环境 | health,info,metrics,prometheus |
| 生产环境 | health,info,metrics,prometheus |

### Prometheus 配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `enabled` | true | true | true | true |
| `step` | 1m | 1m | 1m | 1m |
| `descriptions` | true | true | true | true |

---

## 日志配置

### 日志级别配置

| Logger | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `root` | INFO | INFO | INFO | **INFO** |
| `com.petshop` | INFO | DEBUG | INFO | **INFO** |
| `org.springframework` | INFO | DEBUG | INFO | **WARN** |
| `org.hibernate` | INFO | DEBUG | INFO | **WARN** |
| `org.mybatis` | INFO | DEBUG | INFO | **WARN** |

### 日志文件配置

| 配置项 | 默认值 | 开发环境 | 测试环境 | 生产环境 |
|--------|--------|----------|----------|----------|
| `name` | logs/petshop.log | logs/dev.log | logs/test.log | logs/prod.log |
| `max-size` | 10MB | 50MB | 100MB | **100MB** |
| `max-history` | 7 | 7 | 30 | **30** |
| `total-size-cap` | 1GB | 5GB | 10GB | **10GB** |

---

## 安全配置

### CORS 配置

| 配置项 | 开发环境 | 测试环境 | 生产环境 |
|--------|----------|----------|----------|
| `allowed-origins` | http://localhost:5173,<br>http://localhost:3000 | https://test.petshop.com | **https://petshop.com,<br>https://www.petshop.com** |
| `allowed-methods` | GET,POST,PUT,DELETE,<br>OPTIONS,PATCH | GET,POST,PUT,DELETE,<br>OPTIONS,PATCH | GET,POST,PUT,DELETE,<br>OPTIONS,PATCH |
| `allow-credentials` | true | true | true |
| `max-age` | 3600 | 3600 | 3600 |

### 安全头配置

| 配置项 | 开发环境 | 测试环境 | 生产环境 |
|--------|----------|----------|----------|
| `X-Frame-Options` | SAMEORIGIN | SAMEORIGIN | **DENY** |
| `X-Content-Type-Options` | nosniff | nosniff | **nosniff** |
| `X-XSS-Protection` | 1; mode=block | 1; mode=block | **1; mode=block** |
| `Strict-Transport-Security` | - | - | **max-age=31536000; includeSubDomains; preload** |
| `Content-Security-Policy` | - | - | **配置 CSP 策略** |

### Session 配置

| 配置项 | 开发环境 | 测试环境 | 生产环境 |
|--------|----------|----------|----------|
| `timeout` | 1800 | 1800 | **1800** |
| `cookie.secure` | false | false | **true** |
| `cookie.http-only` | true | true | **true** |
| `cookie.same-site` | lax | lax | **strict** |

---

## 前端配置

### Vue 前端配置

| 配置项 | 开发环境 | 测试环境 | 生产环境 |
|--------|----------|----------|----------|
| `VITE_USE_MOCK` | false | false | false |
| `VITE_API_BASE_URL` | http://localhost:8081 | http://test-api.petshop.com | **https://api.petshop.com** |
| `VITE_APP_TITLE` | 宠物服务平台 | 宠物服务平台（测试） | 宠物服务平台 |

---

## 完整配置示例

### 开发环境配置示例

```yaml
# application-dev.yml

spring:
  profiles:
    active: dev
  
  datasource:
    url: jdbc:postgresql://localhost:5432/petshop
    username: postgres
    password: 123456
    driver-class-name: org.postgresql.Driver
    
    hikari:
      pool-name: PetShopDevHikariCP
      minimum-idle: 5
      maximum-pool-size: 20
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
      leak-detection-threshold: 60000
  
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
    properties:
      hibernate:
        format_sql: true
        dialect: org.hibernate.dialect.PostgreSQLDialect
  
  flyway:
    enabled: false

server:
  port: 8080

management:
  server:
    port: 8081
  endpoint:
    health:
      show-details: always

jwt:
  secret: dev-secret-key-for-development-only-must-be-at-least-256-bits-long

logging:
  level:
    root: INFO
    com.petshop: DEBUG
    org.springframework: DEBUG
    org.hibernate: DEBUG
```

### 测试环境配置示例

```yaml
# application-test.yml

spring:
  profiles:
    active: test
  
  datasource:
    url: jdbc:postgresql://test-db-server:5432/petshop_test
    username: petshop_test
    password: test_password
    driver-class-name: org.postgresql.Driver
    
    hikari:
      pool-name: PetShopTestHikariCP
      minimum-idle: 10
      maximum-pool-size: 50
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
  
  jpa:
    hibernate:
      ddl-auto: create-drop
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
  
  flyway:
    enabled: false

server:
  port: 8080

management:
  server:
    port: 8081
  endpoint:
    health:
      show-details: always

jwt:
  secret: test-secret-key-for-testing-only-must-be-at-least-256-bits-long

logging:
  level:
    root: INFO
    com.petshop: INFO
    org.springframework: INFO
```

### 生产环境配置示例

```yaml
# application-prod.yml

spring:
  profiles:
    active: prod
  
  datasource:
    url: ${SPRING_DATASOURCE_URL:jdbc:postgresql://prod-db-server:5432/petshop_prod}
    username: ${SPRING_DATASOURCE_USERNAME:petshop_prod}
    password: ${SPRING_DATASOURCE_PASSWORD}
    driver-class-name: org.postgresql.Driver
    
    hikari:
      pool-name: PetShopProdHikariCP
      minimum-idle: ${SPRING_DATASOURCE_MIN_IDLE:20}
      maximum-pool-size: ${SPRING_DATASOURCE_MAX_POOL_SIZE:100}
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
      validation-timeout: 5000
      register-mbeans: true
      connection-test-query: SELECT 1
      data-source-properties:
        ssl: true
        reWriteBatchedInserts: true
        cachePrepStmts: true
        prepStmtCacheSize: 250
        prepStmtCacheSqlLimit: 2048
  
  jpa:
    hibernate:
      ddl-auto: none
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        jdbc:
          batch_size: 100
          fetch_size: 100
        order_inserts: true
        order_updates: true
        query:
          plan_cache_max_size: 4096
  
  flyway:
    enabled: true
    baseline-on-migrate: true
    validate-on-migrate: true
  
  data:
    redis:
      host: ${REDIS_HOST:prod-redis-server}
      port: ${REDIS_PORT:6379}
      password: ${REDIS_PASSWORD}
      database: 0
      timeout: 10000
      ssl:
        enabled: true
      lettuce:
        pool:
          max-active: 50
          max-idle: 20
          min-idle: 10
          max-wait: 5000

server:
  port: ${SERVER_PORT:8080}
  
  ssl:
    enabled: ${SSL_ENABLED:true}
    key-store: ${SSL_KEY_STORE:classpath:keystore.p12}
    key-store-password: ${SSL_KEY_STORE_PASSWORD}
    key-store-type: PKCS12
    key-alias: petshop
    protocol: TLS
    enabled-protocols: TLSv1.2,TLSv1.3
  
  tomcat:
    max-threads: ${TOMCAT_MAX_THREADS:200}
    min-spare-threads: ${TOMCAT_MIN_THREADS:20}
    max-connections: ${TOMCAT_MAX_CONNECTIONS:10000}
    accept-count: ${TOMCAT_ACCEPT_COUNT:100}
    connection-timeout: 20000
    keep-alive-timeout: 60000
    accesslog:
      enabled: true
      directory: logs
      prefix: access_log
      suffix: .log
      pattern: "%h %l %u %t \"%r\" %s %b %D \"%{Referer}i\" \"%{User-Agent}i\""
      rotate: true

management:
  server:
    port: ${MANAGEMENT_PORT:8081}
  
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

jwt:
  secret: ${JWT_SECRET}
  expiration: 86400000
  refresh-expiration: 604800000

cors:
  allowed-origins: ${CORS_ALLOWED_ORIGINS:https://petshop.com,https://www.petshop.com}
  allowed-methods: GET,POST,PUT,DELETE,OPTIONS,PATCH
  allowed-headers: Authorization,Content-Type,X-Requested-With,Accept,Origin,X-API-Key
  allow-credentials: true
  max-age: 3600

logging:
  level:
    root: INFO
    com.petshop: INFO
    org.springframework: WARN
    org.hibernate: WARN
  
  file:
    name: logs/petshop.log
    max-size: 100MB
    max-history: 30
    total-size-cap: 10GB
  
  pattern:
    file: "%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{50} - %msg%n"

security:
  headers:
    x-frame-options: DENY
    x-content-type-options: nosniff
    x-xss-protection: "1; mode=block"
    strict-transport-security: "max-age=31536000; includeSubDomains; preload"
    content-security-policy: "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; img-src 'self' data: https:; font-src 'self' https://cdn.jsdelivr.net; connect-src 'self' wss: https:; frame-ancestors 'self';"
  
  session:
    timeout: 1800
    cookie:
      secure: true
      http-only: true
      same-site: strict
```

---

## 生产环境配置检查清单

### 数据库配置

- [ ] 使用环境变量配置数据库连接信息
- [ ] 启用 SSL 连接
- [ ] 设置强密码
- [ ] 配置合适的连接池大小
- [ ] 启用连接池监控

### 安全配置

- [ ] 修改 JWT 密钥（至少 256 位）
- [ ] 启用 HTTPS
- [ ] 配置安全响应头
- [ ] 设置安全的 CORS 策略
- [ ] 启用 Session 安全配置

### 监控配置

- [ ] 配置独立的监控端口
- [ ] 启用健康检查探针
- [ ] 配置 Prometheus 监控
- [ ] 设置日志级别和日志轮转

### 性能配置

- [ ] 优化连接池大小
- [ ] 启用 Hibernate 批处理
- [ ] 配置 Redis 连接池
- [ ] 启用 Tomcat 访问日志

### 备份和恢复

- [ ] 配置数据库备份策略
- [ ] 配置 Redis 持久化
- [ ] 准备灾难恢复方案

---

## 相关文档

- [环境变量配置说明](./environment-variables.md)
- [配置文件参数说明](./config-files.md)
- [各模块配置说明](./modules.md)
