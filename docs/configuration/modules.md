# 各模块配置说明

本文档详细说明宠物服务平台各个模块的配置参数和最佳实践。

## 目录

- [数据源配置](#数据源配置)
- [连接池配置](#连接池配置)
- [JPA/Hibernate 配置](#jpahibernate-配置)
- [Flyway 数据库迁移配置](#flyway-数据库迁移配置)
- [MyBatis-Plus 配置](#mybatis-plus-配置)
- [Redis 缓存配置](#redis-缓存配置)
- [Actuator 监控配置](#actuator-监控配置)
- [JWT 安全配置](#jwt-安全配置)
- [CORS 跨域配置](#cors-跨域配置)
- [日志配置](#日志配置)
- [第三方集成配置](#第三方集成配置)

---

## 数据源配置

### 基础数据源配置

系统支持 MySQL 和 PostgreSQL 两种数据库，通过 Spring Profile 切换。

#### MySQL 数据源配置

```yaml
spring:
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://localhost:3306/petshop?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true&rewriteBatchedStatements=true
    username: root
    password: 123456
```

**MySQL 连接 URL 参数详解：**

| 参数 | 说明 | 推荐值 | 作用 |
|------|------|--------|------|
| `useUnicode` | 使用 Unicode 编码 | `true` | 支持多语言字符 |
| `characterEncoding` | 字符编码 | `utf8` | 确保字符正确存储 |
| `serverTimezone` | 服务器时区 | `Asia/Shanghai` | 避免时区问题 |
| `useSSL` | 是否使用 SSL | 开发：`false`<br>生产：`true` | 数据传输加密 |
| `allowPublicKeyRetrieval` | 允许公钥检索 | `true` | 支持 MySQL 8.0+ 认证 |
| `rewriteBatchedStatements` | 重写批量语句 | `true` | 批量操作性能优化 |

#### PostgreSQL 数据源配置

```yaml
spring:
  datasource:
    driver-class-name: org.postgresql.Driver
    url: jdbc:postgresql://localhost:5432/petshop
    username: postgres
    password: 123456
```

**PostgreSQL 连接 URL 参数详解：**

| 参数 | 说明 | 推荐值 | 作用 |
|------|------|--------|------|
| `ssl` | 是否启用 SSL | 生产：`true` | 数据传输加密 |
| `sslmode` | SSL 模式 | `require` | SSL 连接要求 |
| `connectTimeout` | 连接超时 | `10` | 连接超时时间（秒） |
| `socketTimeout` | Socket 超时 | `30` | Socket 超时时间（秒） |
| `loginTimeout` | 登录超时 | `10` | 登录超时时间（秒） |

**示例：带 SSL 的 PostgreSQL 连接**

```
jdbc:postgresql://prod-db:5432/petshop?ssl=true&sslmode=require&connectTimeout=10
```

---

## 连接池配置

系统使用 HikariCP 作为数据库连接池，这是目前性能最好的连接池实现。

### HikariCP 配置参数

```yaml
spring:
  datasource:
    hikari:
      pool-name: PetShopHikariCP
      minimum-idle: 10
      maximum-pool-size: 50
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
      validation-timeout: 5000
      login-timeout: 5
      register-mbeans: true
      connection-test-query: SELECT 1
```

### 参数详细说明

#### 核心参数

| 参数 | 说明 | 默认值 | 推荐值 | 单位 |
|------|------|--------|--------|------|
| `pool-name` | 连接池名称 | auto-generated | 自定义名称 | - |
| `minimum-idle` | 最小空闲连接数 | 10 | CPU 核心数 × 1-2 | 个 |
| `maximum-pool-size` | 最大连接数 | 10 | CPU 核心数 × 10-20 | 个 |

#### 超时参数

| 参数 | 说明 | 默认值 | 推荐值 | 单位 |
|------|------|--------|--------|------|
| `connection-timeout` | 连接超时时间 | 30000 | 30000 | 毫秒 |
| `idle-timeout` | 空闲连接超时时间 | 600000 | 600000 | 毫秒 |
| `max-lifetime` | 连接最大生命周期 | 1800000 | 1800000 | 毫秒 |
| `validation-timeout` | 连接测试超时时间 | 5000 | 5000 | 毫秒 |
| `login-timeout` | 登录超时时间 | 5 | 5 | 秒 |

#### 监控参数

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `register-mbeans` | 是否启用 JMX 监控 | false | true |
| `connection-test-query` | 连接测试查询 | null | `SELECT 1` |

### 连接池配置最佳实践

#### 1. 连接数计算公式

**最小空闲连接数：**

```
minimum-idle = CPU 核心数 × 1-2
```

**最大连接数：**

```
maximum-pool-size = CPU 核心数 × 10-20
```

**示例：**

- 4 核 CPU 服务器：
  - `minimum-idle: 8`
  - `maximum-pool-size: 40`

- 8 核 CPU 服务器：
  - `minimum-idle: 16`
  - `maximum-pool-size: 80`

- 16 核 CPU 服务器：
  - `minimum-idle: 32`
  - `maximum-pool-size: 160`

#### 2. 超时时间设置建议

| 参数 | 开发环境 | 测试环境 | 生产环境 |
|------|----------|----------|----------|
| `connection-timeout` | 30000 | 30000 | 30000 |
| `idle-timeout` | 600000 | 600000 | 600000 |
| `max-lifetime` | 1800000 | 1800000 | 1800000 |

**注意事项：**

- `max-lifetime` 应设置为数据库 `wait_timeout` 的 60-70%
- MySQL 默认 `wait_timeout` 为 28800 秒（8 小时）
- PostgreSQL 默认无超时，但建议设置 `max-lifetime`

#### 3. 连接泄漏检测

```yaml
spring:
  datasource:
    hikari:
      leak-detection-threshold: 60000
```

**说明：**

- 当连接被占用超过阈值时间未归还，记录警告日志
- 推荐值：`60000` 毫秒（1 分钟）
- 开发环境建议启用，生产环境可以禁用

### 数据源属性配置

#### MySQL 特定配置

```yaml
spring:
  datasource:
    hikari:
      data-source-properties:
        cachePrepStmts: true
        prepStmtCacheSize: 250
        prepStmtCacheSqlLimit: 2048
        useLocalCache: true
        useServerPrepStmts: true
        useLocalSessionState: true
        rewriteBatchedStatements: true
        cacheResultSetMetadata: true
        cacheServerConfiguration: true
        elideSetAutoCommits: true
        maintainTimeStats: false
        netTimeoutForStreamingResults: 0
```

**MySQL 性能优化参数：**

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `cachePrepStmts` | 缓存预编译语句 | false | true |
| `prepStmtCacheSize` | 预编译语句缓存大小 | 25 | 250 |
| `prepStmtCacheSqlLimit` | 预编译语句 SQL 长度限制 | 256 | 2048 |
| `useLocalCache` | 使用本地缓存 | false | true |
| `rewriteBatchedStatements` | 重写批量语句 | false | true |

#### PostgreSQL 特定配置

```yaml
spring:
  datasource:
    hikari:
      data-source-properties:
        reWriteBatchedInserts: true
        cachePrepStmts: true
        prepStmtCacheSize: 250
        prepStmtCacheSqlLimit: 2048
        useLocalCache: true
        stringtype: unspecified
```

**PostgreSQL 性能优化参数：**

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `reWriteBatchedInserts` | 重写批量插入 | false | true |
| `cachePrepStmts` | 缓存预编译语句 | false | true |
| `prepStmtCacheSize` | 预编译语句缓存大小 | 25 | 250 |
| `prepStmtCacheSqlLimit` | 预编译语句 SQL 长度限制 | 256 | 2048 |

**PostgreSQL 特有优化：**

`reWriteBatchedInserts: true` 是 PostgreSQL 特有的优化参数，可以将多条 INSERT 语句重写为一条多值 INSERT，大幅提升批量插入性能。

---

## JPA/Hibernate 配置

### 基础 JPA 配置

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
```

### DDL 自动生成策略

| 策略 | 说明 | 使用场景 |
|------|------|----------|
| `none` | 不执行任何操作 | 生产环境（推荐） |
| `validate` | 验证 schema 是否匹配 | 生产环境 |
| `update` | 更新 schema | 开发环境 |
| `create` | 每次启动创建 schema | 测试环境 |
| `create-drop` | 启动创建，关闭删除 | 单元测试 |

**推荐配置：**

```yaml
# 开发环境
spring:
  jpa:
    hibernate:
      ddl-auto: update

# 生产环境
spring:
  jpa:
    hibernate:
      ddl-auto: none
```

### Hibernate 方言配置

#### MySQL 方言

```yaml
spring:
  jpa:
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQLDialect
```

**可选方言：**

- `MySQLDialect`：通用 MySQL 方言
- `MySQL8Dialect`：MySQL 8.x 特有方言
- `MySQL57Dialect`：MySQL 5.7 特有方言
- `MySQL55Dialect`：MySQL 5.5 特有方言

#### PostgreSQL 方言

```yaml
spring:
  jpa:
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
```

**可选方言：**

- `PostgreSQLDialect`：通用 PostgreSQL 方言
- `PostgreSQL95Dialect`：PostgreSQL 9.5+ 方言
- `PostgreSQL10Dialect`：PostgreSQL 10+ 方言

### Hibernate 性能优化配置

```yaml
spring:
  jpa:
    properties:
      hibernate:
        jdbc:
          batch_size: 50
          fetch_size: 50
          batch_versioned_data: true
        order_inserts: true
        order_updates: true
        query:
          plan_cache_max_size: 2048
          plan_parameter_metadata:
            enabled: true
        cache:
          use_second_level_cache: false
          use_query_cache: false
```

**性能优化参数说明：**

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `jdbc.batch_size` | JDBC 批处理大小 | 15 | 50-100 |
| `jdbc.fetch_size` | JDBC 获取大小 | 15 | 50-100 |
| `order_inserts` | 排序插入语句 | false | true |
| `order_updates` | 排序更新语句 | false | true |
| `query.plan_cache_max_size` | 查询计划缓存大小 | 2048 | 2048-4096 |

**批处理优化原理：**

- `order_inserts: true`：对插入语句排序，使相同表的插入语句相邻，提高批处理效率
- `order_updates: true`：对更新语句排序，使相同表的更新语句相邻，提高批处理效率
- `batch_size: 50`：每批处理 50 条语句

### 二级缓存配置（可选）

```yaml
spring:
  jpa:
    properties:
      hibernate:
        cache:
          use_second_level_cache: true
          use_query_cache: true
          region:
            factory_class: org.hibernate.cache.ehcache.EhCacheRegionFactory
```

**注意：**

- 生产环境建议使用 Redis 作为缓存，而不是 Hibernate 二级缓存
- 如果使用二级缓存，需要添加 Ehcache 依赖

---

## Flyway 数据库迁移配置

### 基础 Flyway 配置

```yaml
spring:
  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: true
    baseline-version: 0
    validate-on-migrate: true
    out-of-order: false
    table: flyway_schema_history
    encoding: UTF-8
```

### 参数详细说明

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `enabled` | 是否启用 Flyway | true | 开发：false<br>生产：true |
| `locations` | 迁移脚本位置 | `classpath:db/migration` | `classpath:db/migration` |
| `baseline-on-migrate` | 是否在迁移时创建基线 | false | true |
| `baseline-version` | 基线版本 | 1 | 0 |
| `validate-on-migrate` | 迁移时验证 | true | true |
| `out-of-order` | 是否允许乱序执行 | false | false |
| `table` | 历史记录表名 | `flyway_schema_history` | 自定义 |
| `encoding` | 文件编码 | UTF-8 | UTF-8 |

### 迁移脚本命名规范

Flyway 迁移脚本文件名格式：

```
V{version}__{description}.sql
```

**示例：**

```
db/migration/
├── V1__Init_database.sql
├── V2__Create_user_table.sql
├── V3__Add_user_phone_column.sql
├── V4__Create_order_table.sql
└── V5__Add_order_status_index.sql
```

**命名规则：**

- `V`：版本号前缀（必须大写）
- `{version}`：版本号，使用数字和点（如 1, 1.1, 1.0.1）
- `__`：两个下划线分隔版本号和描述
- `{description}`：描述信息，使用下划线分隔单词
- `.sql`：文件扩展名

### 多环境迁移脚本

```
db/migration/
├── common/
│   ├── V1__Init_database.sql
│   └── V2__Create_user_table.sql
├── mysql/
│   └── V3__MySQL_specific_features.sql
└── postgresql/
    └── V3__PostgreSQL_specific_features.sql
```

**配置：**

```yaml
spring:
  flyway:
    locations: classpath:db/migration/common,classpath:db/migration/{database}
```

### Flyway 最佳实践

#### 1. 版本号管理

- 使用语义化版本号：`1.0.0`, `1.1.0`, `2.0.0`
- 每个迁移脚本使用递增的版本号
- 不要修改已执行的迁移脚本

#### 2. 迁移脚本编写

- 每个脚本只做一件事
- 使用事务（DDL 在某些数据库中不支持事务）
- 添加回滚脚本（Flyway 不支持自动回滚）
- 测试迁移脚本

#### 3. 生产环境注意事项

- 启用 `validate-on-migrate: true`
- 禁用 `out-of-order: false`
- 备份数据库后再执行迁移
- 在测试环境先验证迁移脚本

---

## MyBatis-Plus 配置

### 基础 MyBatis-Plus 配置

```yaml
mybatis-plus:
  configuration:
    map-underscore-to-camel-case: true
    cache-enabled: false
    call-setters-on-nulls: true
    jdbc-type-for-null: 'null'
    log-impl: org.apache.ibatis.logging.slf4j.Slf4jImpl
  
  global-config:
    db-config:
      id-type: auto
      logic-delete-field: deleted
      logic-delete-value: 1
      logic-not-delete-value: 0
      table-prefix: t_
  
  mapper-locations: classpath*:/mapper/**/*.xml
  type-aliases-package: com.petshop.entity
```

### 参数详细说明

#### 配置参数

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `map-underscore-to-camel-case` | 下划线转驼峰 | true | true |
| `cache-enabled` | 启用二级缓存 | true | false（使用 Redis） |
| `call-setters-on-nulls` | 空值调用 setter | false | true |
| `jdbc-type-for-null` | NULL 值的 JDBC 类型 | OTHER | 'null' |
| `log-impl` | 日志实现 | - | Slf4jImpl |

#### 全局配置参数

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `id-type` | 主键类型 | ID_WORKER | auto（数据库自增） |
| `logic-delete-field` | 逻辑删除字段 | - | deleted |
| `logic-delete-value` | 已删除值 | 1 | 1 |
| `logic-not-delete-value` | 未删除值 | 0 | 0 |
| `table-prefix` | 表名前缀 | - | t_ |

### 分页插件配置

```java
@Configuration
public class MyBatisPlusConfig {
    
    @Bean
    public MybatisPlusInterceptor mybatisPlusInterceptor() {
        MybatisPlusInterceptor interceptor = new MybatisPlusInterceptor();
        
        PaginationInnerInterceptor paginationInterceptor = new PaginationInnerInterceptor();
        paginationInterceptor.setDbType(DbType.POSTGRE_SQL);
        paginationInterceptor.setMaxLimit(1000L);
        paginationInterceptor.setOverflow(false);
        
        interceptor.addInnerInterceptor(paginationInterceptor);
        
        return interceptor;
    }
}
```

**分页插件参数：**

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `dbType` | 数据库类型 | - | 根据实际数据库设置 |
| `maxLimit` | 最大单页限制 | 500L | 1000L |
| `overflow` | 溢出总页数后是否进行处理 | false | false |

### MyBatis-Plus 最佳实践

#### 1. 主键策略选择

| 策略 | 说明 | 使用场景 |
|------|------|----------|
| `AUTO` | 数据库自增 | 单机应用 |
| `INPUT` | 用户输入 | 业务主键 |
| `ID_WORKER` | 雪花算法 | 分布式应用 |
| `UUID` | UUID | 无序主键 |

#### 2. 逻辑删除配置

```java
@TableLogic
private Integer deleted;
```

**注意：**

- 逻辑删除字段建议使用 `Integer` 类型
- 已删除值：`1`
- 未删除值：`0`

---

## Redis 缓存配置

### 基础 Redis 配置

```yaml
spring:
  data:
    redis:
      host: localhost
      port: 6379
      password: 
      database: 0
      timeout: 10000
      ssl:
        enabled: false
```

### Lettuce 连接池配置

```yaml
spring:
  data:
    redis:
      lettuce:
        pool:
          max-active: 50
          max-idle: 20
          min-idle: 10
          max-wait: 5000
        shutdown-timeout: 100
```

**连接池参数说明：**

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `max-active` | 最大活跃连接数 | 8 | 50 |
| `max-idle` | 最大空闲连接数 | 8 | 20 |
| `min-idle` | 最小空闲连接数 | 0 | 10 |
| `max-wait` | 最大等待时间 | -1 | 5000 |
| `shutdown-timeout` | 关闭超时时间 | 100 | 100 |

### Redis 集群配置

```yaml
spring:
  data:
    redis:
      cluster:
        nodes: node1:6379,node2:6379,node3:6379
        max-redirects: 3
```

### Redis Sentinel 配置

```yaml
spring:
  data:
    redis:
      sentinel:
        master: mymaster
        nodes: sentinel1:26379,sentinel2:26379,sentinel3:26379
        password: 
```

### Spring Cache 配置

```yaml
spring:
  cache:
    type: redis
    redis:
      time-to-live: 3600000
      cache-null-values: false
      key-prefix: petshop_
      use-key-prefix: true
```

**缓存参数说明：**

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `time-to-live` | 缓存过期时间 | 0（永不过期） | 3600000（1小时） |
| `cache-null-values` | 是否缓存空值 | true | false |
| `key-prefix` | 缓存键前缀 | - | petshop_ |
| `use-key-prefix` | 是否使用键前缀 | true | true |

---

## Actuator 监控配置

### 基础 Actuator 配置

```yaml
management:
  server:
    port: 8081
    base-path: /actuator
  
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
      base-path: /actuator
```

### 健康检查配置

```yaml
management:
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

**健康检查参数：**

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `show-details` | 显示健康详情 | never | when-authorized |
| `show-components` | 显示组件详情 | never | when-authorized |
| `probes.enabled` | 启用健康探针 | false | true |

### Prometheus 监控配置

```yaml
management:
  metrics:
    export:
      prometheus:
        enabled: true
        step: 1m
        descriptions: true
    
    tags:
      application: ${spring.application.name}
      environment: ${SPRING_PROFILES_ACTIVE:development}
    
    distribution:
      percentiles-histogram:
        http:
          server:
            requests: true
      percentiles:
        http:
          server:
            requests: 0.5, 0.95, 0.99
```

---

## JWT 安全配置

### JWT 配置

```yaml
jwt:
  secret: ${JWT_SECRET:your-secret-key}
  expiration: 86400000
  refresh-expiration: 604800000
  header: Authorization
  prefix: "Bearer "
```

**JWT 参数说明：**

| 参数 | 说明 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `secret` | JWT 密钥 | - | 至少 256 位 |
| `expiration` | Token 过期时间 | 86400000 | 86400000（1天） |
| `refresh-expiration` | 刷新 Token 过期时间 | 604800000 | 604800000（7天） |
| `header` | 请求头名称 | Authorization | Authorization |
| `prefix` | Token 前缀 | "Bearer " | "Bearer " |

### JWT 安全建议

1. **密钥长度**：至少 256 位（32 字节）
2. **密钥管理**：使用环境变量或密钥管理服务
3. **密钥轮换**：定期更换密钥（3-6 个月）
4. **Token 过期时间**：根据业务需求设置
5. **刷新 Token**：实现 Token 刷新机制

---

## CORS 跨域配置

### CORS 配置

```yaml
cors:
  allowed-origins: http://localhost:5173,http://localhost:3000
  allowed-methods: GET,POST,PUT,DELETE,OPTIONS,PATCH
  allowed-headers: Authorization,Content-Type,X-Requested-With,Accept,Origin
  allow-credentials: true
  max-age: 3600
```

**CORS 参数说明：**

| 参数 | 说明 | 默认值 |
|------|------|--------|
| `allowed-origins` | 允许的跨域来源 | - |
| `allowed-methods` | 允许的 HTTP 方法 | GET,POST,PUT,DELETE,OPTIONS |
| `allowed-headers` | 允许的请求头 | - |
| `allow-credentials` | 是否允许携带凭证 | true |
| `max-age` | 预检请求缓存时间 | 3600 秒 |

### 生产环境 CORS 配置

```yaml
cors:
  allowed-origins: https://petshop.com,https://www.petshop.com,https://admin.petshop.com
  allowed-methods: GET,POST,PUT,DELETE,OPTIONS,PATCH
  allowed-headers: Authorization,Content-Type,X-Requested-With,Accept,Origin,X-API-Key
  allow-credentials: true
  max-age: 3600
```

---

## 日志配置

### 日志级别配置

```yaml
logging:
  level:
    root: INFO
    com.petshop: DEBUG
    org.springframework: WARN
    org.hibernate: WARN
    org.mybatis: DEBUG
```

### 日志文件配置

```yaml
logging:
  file:
    name: logs/petshop.log
    max-size: 100MB
    max-history: 30
    total-size-cap: 10GB
    clean-history-on-start: true
```

### 日志格式配置

```yaml
logging:
  pattern:
    file: "%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{50} - %msg%n"
    console: "%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{50} - %msg%n"
```

---

## 第三方集成配置

### 地图服务配置

```yaml
integration:
  map:
    default-provider: amap
    cache-enabled: true
    cache-expire-seconds: 86400
    amap:
      enabled: true
      key: ${AMAP_KEY:}
      secret: ${AMAP_SECRET:}
      base-url: https://restapi.amap.com/v3
```

### 支付服务配置

```yaml
integration:
  payment:
    wechat:
      enabled: true
      app-id: ${WECHAT_APP_ID:}
      mch-id: ${WECHAT_MCH_ID:}
      api-key: ${WECHAT_API_KEY:}
      notify-url: https://api.petshop.com/api/payment/callback/wechat
```

### 物流服务配置

```yaml
integration:
  logistics:
    sf:
      enabled: true
      partner-id: ${SF_PARTNER_ID:}
      check-word: ${SF_CHECK_WORD:}
      api-url: https://sfapi.sf-express.com
```

---

## 相关文档

- [环境变量配置说明](./environment-variables.md)
- [配置文件参数说明](./config-files.md)
- [默认值和推荐配置](./defaults.md)
