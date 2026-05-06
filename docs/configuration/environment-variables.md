# 环境变量配置说明

本文档详细说明宠物服务平台支持的环境变量配置，包括数据库、服务器、安全、缓存等各个方面的环境变量。

## 目录

- [数据库环境变量](#数据库环境变量)
- [服务器环境变量](#服务器环境变量)
- [安全环境变量](#安全环境变量)
- [缓存环境变量](#缓存环境变量)
- [前端环境变量](#前端环境变量)
- [第三方集成环境变量](#第三方集成环境变量)
- [使用示例](#使用示例)

---

## 数据库环境变量

### 数据库类型选择

系统支持 MySQL 和 PostgreSQL 两种数据库，通过 Spring Profile 激活：

| 环境变量 | 说明 | 可选值 | 默认值 |
|---------|------|--------|--------|
| `SPRING_PROFILES_ACTIVE` | 激活的配置文件 | `mysql`, `postgresql`, `prod` | `postgresql` |

**使用方式：**

```bash
# 使用 MySQL
export SPRING_PROFILES_ACTIVE=mysql

# 使用 PostgreSQL
export SPRING_PROFILES_ACTIVE=postgresql

# 生产环境（默认 PostgreSQL）
export SPRING_PROFILES_ACTIVE=prod
```

### 数据库连接配置

| 环境变量 | 说明 | 默认值 | 示例 |
|---------|------|--------|------|
| `SPRING_DATASOURCE_URL` | 数据库连接 URL | `jdbc:postgresql://localhost:5432/petshop` | `jdbc:mysql://localhost:3306/petshop` |
| `SPRING_DATASOURCE_USERNAME` | 数据库用户名 | `postgres` (PostgreSQL)<br>`root` (MySQL) | `petshop_user` |
| `SPRING_DATASOURCE_PASSWORD` | 数据库密码 | `123456` | `your_secure_password` |

**MySQL 连接 URL 格式：**

```
jdbc:mysql://localhost:3306/petshop?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true&rewriteBatchedStatements=true
```

**PostgreSQL 连接 URL 格式：**

```
jdbc:postgresql://localhost:5432/petshop
```

### 数据库连接池配置

| 环境变量 | 说明 | 默认值 | 推荐值（生产环境） |
|---------|------|--------|-------------------|
| `SPRING_DATASOURCE_MIN_IDLE` | 最小空闲连接数 | `10` | `20` |
| `SPRING_DATASOURCE_MAX_POOL_SIZE` | 最大连接数 | `50` | `100` |

**配置建议：**

- **最小空闲连接数**：建议设置为 CPU 核心数的 1-2 倍
- **最大连接数**：建议设置为 CPU 核心数的 10-20 倍
- **生产环境**：根据实际并发量调整，通常设置为 100-200

### Flyway 数据库迁移配置

| 环境变量 | 说明 | 默认值 | 推荐值 |
|---------|------|--------|--------|
| `SPRING_FLYWAY_ENABLED` | 是否启用 Flyway | `false` | `true`（生产环境） |
| `SPRING_FLYWAY_BASELINE_ON_MIGRATE` | 是否在迁移时创建基线 | - | `true` |

**使用示例：**

```bash
# 启用 Flyway
export SPRING_FLYWAY_ENABLED=true
export SPRING_FLYWAY_BASELINE_ON_MIGRATE=true
```

---

## 服务器环境变量

### 基础服务器配置

| 环境变量 | 说明 | 默认值 | 示例 |
|---------|------|--------|------|
| `SERVER_PORT` | 应用服务端口 | `8080` | `8081` |
| `MANAGEMENT_PORT` | 监控管理端口 | `8081`（生产环境） | `8082` |

### Tomcat 配置（生产环境）

| 环境变量 | 说明 | 默认值 | 推荐值 |
|---------|------|--------|--------|
| `TOMCAT_MAX_THREADS` | 最大线程数 | `200` | `200-500` |
| `TOMCAT_MIN_THREADS` | 最小线程数 | `20` | `20-50` |
| `TOMCAT_MAX_CONNECTIONS` | 最大连接数 | `10000` | `10000` |
| `TOMCAT_ACCEPT_COUNT` | 等待队列长度 | `100` | `100-200` |

---

## 安全环境变量

### JWT 配置

| 环境变量 | 说明 | 默认值 | 推荐值 |
|---------|------|--------|--------|
| `JWT_SECRET` | JWT 密钥 | 开发环境默认值 | **必须修改**（至少 256 位） |
| `JWT_EXPIRATION` | Token 过期时间（毫秒） | `86400000`（1天） | `86400000` |
| `JWT_REFRESH_EXPIRATION` | 刷新 Token 过期时间（毫秒） | `604800000`（7天） | `604800000` |

**安全建议：**

⚠️ **生产环境必须修改 JWT_SECRET**

```bash
# 生成安全的 JWT 密钥（至少 256 位）
export JWT_SECRET=$(openssl rand -base64 32)
```

### SSL/TLS 配置（生产环境）

| 环境变量 | 说明 | 默认值 | 示例 |
|---------|------|--------|------|
| `SSL_ENABLED` | 是否启用 SSL | `true` | `true` |
| `SSL_KEY_STORE` | 密钥库路径 | `classpath:keystore.p12` | `/path/to/keystore.p12` |
| `SSL_KEY_STORE_PASSWORD` | 密钥库密码 | - | `your_keystore_password` |

### CORS 配置

| 环境变量 | 说明 | 默认值 | 示例 |
|---------|------|--------|------|
| `CORS_ALLOWED_ORIGINS` | 允许的跨域来源 | 开发环境默认值 | `https://petshop.com,https://www.petshop.com` |

---

## 缓存环境变量

### Redis 配置

| 环境变量 | 说明 | 默认值 | 示例 |
|---------|------|--------|------|
| `REDIS_HOST` | Redis 服务器地址 | `localhost`（开发）<br>`prod-redis-server`（生产） | `redis.petshop.com` |
| `REDIS_PORT` | Redis 端口 | `6379` | `6380` |
| `REDIS_PASSWORD` | Redis 密码 | - | `your_redis_password` |
| `REDIS_DATABASE` | Redis 数据库索引 | `0` | `1` |

### Redis 连接池配置

| 环境变量 | 说明 | 默认值 | 推荐值 |
|---------|------|--------|--------|
| `REDIS_MAX_ACTIVE` | 最大活跃连接数 | `50` | `50-100` |
| `REDIS_MAX_IDLE` | 最大空闲连接数 | `20` | `20-50` |
| `REDIS_MIN_IDLE` | 最小空闲连接数 | `10` | `10-20` |

### Redis 集群配置（可选）

| 环境变量 | 说明 | 示例 |
|---------|------|------|
| `REDIS_CLUSTER_ENABLED` | 是否启用集群 | `true` |
| `REDIS_CLUSTER_NODES` | 集群节点列表 | `node1:6379,node2:6379,node3:6379` |

### Redis Sentinel 配置（可选）

| 环境变量 | 说明 | 示例 |
|---------|------|------|
| `REDIS_SENTINEL_ENABLED` | 是否启用 Sentinel | `true` |
| `REDIS_SENTINEL_MASTER` | 主节点名称 | `mymaster` |
| `REDIS_SENTINEL_NODES` | Sentinel 节点列表 | `sentinel1:26379,sentinel2:26379` |
| `REDIS_SENTINEL_PASSWORD` | Sentinel 密码 | `your_sentinel_password` |

---

## 前端环境变量

### Vue 前端配置

| 环境变量 | 说明 | 开发环境 | 生产环境 |
|---------|------|----------|----------|
| `VITE_USE_MOCK` | 是否使用 Mock 数据 | `false` | `false` |
| `VITE_API_BASE_URL` | API 基础 URL | `http://localhost:8081` | `https://api.pet-service.com` |
| `VITE_APP_TITLE` | 应用标题 | `宠物服务平台` | `宠物服务平台` |

**配置文件位置：**

- 开发环境：`petshop-vue/.env.development`
- 生产环境：`petshop-vue/.env.production`
- 测试环境：`petshop-vue/.env.test`

**测试环境额外配置：**

```bash
VITE_TEST_SERVICE_ID=4007
VITE_TEST_PET_ID=4003
VITE_TEST_MERCHANT_ID=4007
VITE_TEST_USER_ID=4004
VITE_TEST_MERCHANT_PHONE=13900139000
VITE_TEST_MERCHANT_PASSWORD=merchant123
VITE_TEST_USER_PHONE=13800138000
VITE_TEST_USER_PASSWORD=testpass123
```

---

## 第三方集成环境变量

### 地图服务配置

| 环境变量 | 说明 | 示例 |
|---------|------|------|
| `AMAP_KEY` | 高德地图 API Key | `your_amap_key` |
| `AMAP_SECRET` | 高德地图 Secret | `your_amap_secret` |
| `BAIDU_AK` | 百度地图 AK | `your_baidu_ak` |

### 支付服务配置

#### 微信支付

| 环境变量 | 说明 | 示例 |
|---------|------|------|
| `WECHAT_PAY_ENABLED` | 是否启用微信支付 | `true` |
| `WECHAT_APP_ID` | 微信应用 ID | `wx1234567890` |
| `WECHAT_MCH_ID` | 微信商户号 | `1234567890` |
| `WECHAT_API_KEY` | API 密钥 | `your_api_key` |
| `WECHAT_API_V3_KEY` | API V3 密钥 | `your_api_v3_key` |
| `WECHAT_CERT_PATH` | 证书路径 | `/path/to/cert.p12` |
| `WECHAT_NOTIFY_URL` | 支付回调 URL | `https://api.petshop.com/api/payment/callback/wechat` |

#### 支付宝

| 环境变量 | 说明 | 示例 |
|---------|------|------|
| `ALIPAY_ENABLED` | 是否启用支付宝 | `true` |
| `ALIPAY_APP_ID` | 支付宝应用 ID | `2021001234567890` |
| `ALIPAY_PRIVATE_KEY` | 应用私钥 | `your_private_key` |
| `ALIPAY_PUBLIC_KEY` | 应用公钥 | `your_public_key` |
| `ALIPAY_ALIPAY_PUBLIC_KEY` | 支付宝公钥 | `alipay_public_key` |
| `ALIPAY_GATEWAY_URL` | 支付宝网关 | `https://openapi.alipay.com/gateway.do` |
| `ALIPAY_NOTIFY_URL` | 支付回调 URL | `https://api.petshop.com/api/payment/callback/alipay` |
| `ALIPAY_RETURN_URL` | 支付返回 URL | `https://www.petshop.com/payment/result` |

### 物流服务配置

#### 顺丰速运

| 环境变量 | 说明 | 示例 |
|---------|------|------|
| `SF_ENABLED` | 是否启用顺丰 | `true` |
| `SF_PARTNER_ID` | 合作伙伴 ID | `your_partner_id` |
| `SF_CHECK_WORD` | 校验码 | `your_check_word` |
| `SF_CUST_ID` | 客户 ID | `your_cust_id` |
| `SF_MONTHLY_CARD` | 月结卡号 | `your_monthly_card` |

#### 京东物流

| 环境变量 | 说明 | 示例 |
|---------|------|------|
| `JD_ENABLED` | 是否启用京东物流 | `true` |
| `JD_APP_KEY` | 应用 Key | `your_app_key` |
| `JD_APP_SECRET` | 应用 Secret | `your_app_secret` |
| `JD_CUSTOMER_ID` | 客户 ID | `your_customer_id` |
| `JD_SITE_CODE` | 站点代码 | `your_site_code` |

#### 中通快递

| 环境变量 | 说明 | 示例 |
|---------|------|------|
| `ZTO_ENABLED` | 是否启用中通 | `true` |
| `ZTO_COMPANY_ID` | 公司 ID | `your_company_id` |
| `ZTO_API_KEY` | API Key | `your_api_key` |
| `ZTO_SECRET` | Secret | `your_secret` |

#### 圆通速递

| 环境变量 | 说明 | 示例 |
|---------|------|------|
| `YTO_ENABLED` | 是否启用圆通 | `true` |
| `YTO_USER_ID` | 用户 ID | `your_user_id` |
| `YTO_PASSWORD` | 密码 | `your_password` |
| `YTO_CLIENT_CODE` | 客户端代码 | `your_client_code` |

### 数据集成配置

| 环境变量 | 说明 | 示例 |
|---------|------|------|
| `BREED_ENABLED` | 是否启用品种数据集成 | `true` |
| `BREED_API_URL` | 品种数据 API URL | `https://api.petbreeds.com` |
| `BREED_API_KEY` | 品种数据 API Key | `your_breed_api_key` |
| `MEDICAL_ENABLED` | 是否启用医疗数据集成 | `true` |
| `MEDICAL_API_URL` | 医疗数据 API URL | `https://api.petmedical.com` |
| `MEDICAL_API_KEY` | 医疗数据 API Key | `your_medical_api_key` |
| `INDUSTRY_ENABLED` | 是否启用行业数据集成 | `true` |
| `INDUSTRY_API_URL` | 行业数据 API URL | `https://api.petindustry.com` |
| `INDUSTRY_API_KEY` | 行业数据 API Key | `your_industry_api_key` |

---

## 使用示例

### 开发环境配置示例

创建 `.env` 文件（不提交到 Git）：

```bash
# 数据库配置
SPRING_PROFILES_ACTIVE=postgresql
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/petshop
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=123456

# 服务器配置
SERVER_PORT=8080

# JWT 配置（开发环境可以使用默认值）
JWT_SECRET=petshop-default-secret-key-for-jwt-token-generation-and-validation-must-be-at-least-256-bits

# Redis 配置
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# 第三方服务（开发环境可以留空）
AMAP_KEY=
WECHAT_PAY_ENABLED=false
ALIPAY_ENABLED=false
```

### 生产环境配置示例

创建生产环境配置文件：

```bash
# 数据库配置
SPRING_PROFILES_ACTIVE=prod
SPRING_DATASOURCE_URL=jdbc:postgresql://prod-db-server:5432/petshop_prod
SPRING_DATASOURCE_USERNAME=petshop_prod
SPRING_DATASOURCE_PASSWORD=your_secure_db_password
SPRING_DATASOURCE_MIN_IDLE=20
SPRING_DATASOURCE_MAX_POOL_SIZE=100

# 服务器配置
SERVER_PORT=8080
MANAGEMENT_PORT=8081

# JWT 配置（必须修改）
JWT_SECRET=your_very_secure_jwt_secret_key_at_least_256_bits_long
JWT_EXPIRATION=86400000
JWT_REFRESH_EXPIRATION=604800000

# SSL 配置
SSL_ENABLED=true
SSL_KEY_STORE=/path/to/keystore.p12
SSL_KEY_STORE_PASSWORD=your_keystore_password

# Redis 配置
REDIS_HOST=prod-redis-server
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password
REDIS_DATABASE=0
REDIS_MAX_ACTIVE=50
REDIS_MAX_IDLE=20
REDIS_MIN_IDLE=10

# CORS 配置
CORS_ALLOWED_ORIGINS=https://petshop.com,https://www.petshop.com

# Tomcat 配置
TOMCAT_MAX_THREADS=200
TOMCAT_MIN_THREADS=20
TOMCAT_MAX_CONNECTIONS=10000
TOMCAT_ACCEPT_COUNT=100

# 第三方服务
AMAP_KEY=your_production_amap_key
WECHAT_PAY_ENABLED=true
WECHAT_APP_ID=wx1234567890
WECHAT_MCH_ID=1234567890
WECHAT_API_KEY=your_wechat_api_key
WECHAT_API_V3_KEY=your_wechat_api_v3_key
WECHAT_CERT_PATH=/path/to/wechat_cert.p12
WECHAT_NOTIFY_URL=https://api.petshop.com/api/payment/callback/wechat

ALIPAY_ENABLED=true
ALIPAY_APP_ID=2021001234567890
ALIPAY_PRIVATE_KEY=your_alipay_private_key
ALIPAY_PUBLIC_KEY=your_alipay_public_key
ALIPAY_ALIPAY_PUBLIC_KEY=alipay_public_key
ALIPAY_NOTIFY_URL=https://api.petshop.com/api/payment/callback/alipay
ALIPAY_RETURN_URL=https://www.petshop.com/payment/result
```

### Docker 环境变量配置

在 `docker-compose.yml` 中配置：

```yaml
version: '3.8'

services:
  app:
    image: petshop:latest
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/petshop_prod
      - SPRING_DATASOURCE_USERNAME=petshop_prod
      - SPRING_DATASOURCE_PASSWORD=${DB_PASSWORD}
      - JWT_SECRET=${JWT_SECRET}
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - REDIS_PASSWORD=${REDIS_PASSWORD}
    depends_on:
      - db
      - redis

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=petshop_prod
      - POSTGRES_USER=petshop_prod
      - POSTGRES_PASSWORD=${DB_PASSWORD}

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
```

### Kubernetes ConfigMap 和 Secret

**ConfigMap (非敏感配置)：**

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: petshop-config
data:
  SPRING_PROFILES_ACTIVE: "prod"
  SPRING_DATASOURCE_URL: "jdbc:postgresql://postgres-service:5432/petshop_prod"
  SPRING_DATASOURCE_USERNAME: "petshop_prod"
  SERVER_PORT: "8080"
  REDIS_HOST: "redis-service"
  REDIS_PORT: "6379"
```

**Secret (敏感配置)：**

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: petshop-secrets
type: Opaque
stringData:
  SPRING_DATASOURCE_PASSWORD: "your_secure_db_password"
  JWT_SECRET: "your_very_secure_jwt_secret_key"
  REDIS_PASSWORD: "your_redis_password"
```

---

## 安全建议

### 生产环境必须修改的环境变量

⚠️ **以下环境变量在生产环境中必须修改，不能使用默认值：**

1. **JWT_SECRET** - JWT 密钥，至少 256 位
2. **SPRING_DATASOURCE_PASSWORD** - 数据库密码
3. **REDIS_PASSWORD** - Redis 密码
4. **SSL_KEY_STORE_PASSWORD** - SSL 密钥库密码
5. **API_KEY_SECRET** - API 密钥

### 环境变量管理最佳实践

1. **不要将敏感信息提交到 Git**
   - 使用 `.env` 文件并添加到 `.gitignore`
   - 使用密钥管理服务（如 HashiCorp Vault、AWS Secrets Manager）

2. **使用不同的配置文件**
   - 开发环境：`.env.development`
   - 测试环境：`.env.test`
   - 生产环境：`.env.production`

3. **定期轮换密钥**
   - JWT 密钥：每 3-6 个月轮换
   - 数据库密码：每 3 个月轮换
   - API 密钥：每 6 个月轮换

4. **限制访问权限**
   - 只有授权人员才能访问生产环境配置
   - 使用 IAM 角色和策略控制访问

5. **审计和监控**
   - 记录环境变量的访问和修改
   - 监控异常的配置变更

---

## 常见问题

### 1. 如何切换数据库类型？

通过设置 `SPRING_PROFILES_ACTIVE` 环境变量：

```bash
# 使用 MySQL
export SPRING_PROFILES_ACTIVE=mysql

# 使用 PostgreSQL
export SPRING_PROFILES_ACTIVE=postgresql
```

### 2. 如何生成安全的 JWT 密钥？

```bash
# 使用 OpenSSL 生成 256 位密钥
openssl rand -base64 32

# 或使用 Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 3. 如何配置 Redis 集群？

```bash
export REDIS_CLUSTER_ENABLED=true
export REDIS_CLUSTER_NODES=node1:6379,node2:6379,node3:6379
```

### 4. 如何启用 HTTPS？

```bash
export SSL_ENABLED=true
export SSL_KEY_STORE=/path/to/keystore.p12
export SSL_KEY_STORE_PASSWORD=your_keystore_password
```

### 5. 如何配置多个 CORS 来源？

```bash
export CORS_ALLOWED_ORIGINS=https://petshop.com,https://www.petshop.com,https://admin.petshop.com
```

---

## 相关文档

- [配置文件参数说明](./config-files.md)
- [各模块配置说明](./modules.md)
- [默认值和推荐配置](./defaults.md)
