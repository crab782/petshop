# 第三方集成配置说明

## 概述

本文档详细说明了宠物服务平台第三方集成模块的配置方法，包括环境变量配置、第三方服务配置和安全配置。

## 配置文件位置

- **主配置文件**: `src/main/resources/application.yml`
- **开发环境**: `src/main/resources/application-dev.yml`
- **测试环境**: `src/main/resources/application-test.yml`
- **生产环境**: `src/main/resources/application-prod.yml`

---

## 1. 环境变量配置

### 1.1 基础环境变量

```bash
# 应用环境
export SPRING_PROFILES_ACTIVE=prod

# 数据库配置
export DB_HOST=localhost
export DB_PORT=3306
export DB_NAME=cg
export DB_USER=root
export DB_PASSWORD=123456

# Redis配置
export REDIS_HOST=localhost
export REDIS_PORT=6379
export REDIS_PASSWORD=

# 服务器配置
export SERVER_PORT=8080
export SERVER_CONTEXT_PATH=/
```

### 1.2 支付环境变量

```bash
# 微信支付
export WECHAT_PAY_ENABLED=true
export WECHAT_APP_ID=wx1234567890abcdef
export WECHAT_MCH_ID=1234567890
export WECHAT_API_KEY=your_api_key_here
export WECHAT_API_V3_KEY=your_api_v3_key_here
export WECHAT_CERT_PATH=/path/to/apiclient_cert.p12
export WECHAT_NOTIFY_URL=https://api.pet-service.com/api/payment/callback/wechat

# 支付宝
export ALIPAY_ENABLED=true
export ALIPAY_APP_ID=2021001234567890
export ALIPAY_PRIVATE_KEY=your_private_key_here
export ALIPAY_PUBLIC_KEY=your_public_key_here
export ALIPAY_GATEWAY_URL=https://openapi.alipay.com/gateway.do
export ALIPAY_NOTIFY_URL=https://api.pet-service.com/api/payment/callback/alipay

# 银联支付
export UNIONPAY_ENABLED=true
export UNIONPAY_MERCHANT_ID=123456789012345
export UNIONPAY_CERT_PATH=/path/to/merchant.pfx
export UNIONPAY_CERT_PASSWORD=your_cert_password
export UNIONPAY_API_URL=https://gateway.95516.com
export UNIONPAY_NOTIFY_URL=https://api.pet-service.com/api/payment/callback/unionpay
```

### 1.3 物流环境变量

```bash
# 顺丰物流
export SF_ENABLED=true
export SF_PARTNER_ID=your_partner_id
export SF_CHECK_WORD=your_check_word
export SF_API_URL=https://bsp-oisp.sf-express.com
export SF_CALLBACK_URL=https://api.pet-service.com/api/logistics/callback/SF

# 京东物流
export JD_ENABLED=true
export JD_APP_KEY=your_app_key
export JD_APP_SECRET=your_app_secret
export JD_API_URL=https://api.jdl.com
export JD_CALLBACK_URL=https://api.pet-service.com/api/logistics/callback/JD

# 中通快递
export ZTO_ENABLED=true
export ZTO_COMPANY_ID=your_company_id
export ZTO_API_KEY=your_api_key
export ZTO_API_URL=https://japi.zto.com
export ZTO_CALLBACK_URL=https://api.pet-service.com/api/logistics/callback/ZTO
```

### 1.4 地图环境变量

```bash
# 高德地图
export AMAP_ENABLED=true
export AMAP_KEY=your_amap_key_here
export AMAP_SECRET=your_amap_secret_here
export AMAP_BASE_URL=https://restapi.amap.com/v3

# 百度地图
export BAIDU_MAP_ENABLED=true
export BAIDU_MAP_AK=your_baidu_ak_here
export BAIDU_MAP_BASE_URL=https://api.map.baidu.com
```

### 1.5 工具环境变量

```bash
# 在线编辑器
export EDITOR_ENABLED=true
export EDITOR_PROVIDER=online
export EDITOR_API_KEY=your_editor_api_key
export EDITOR_ENDPOINT=https://api.editor.com

# 文档协作
export COLLABORATION_ENABLED=true
export COLLABORATION_PROVIDER=doc
export COLLABORATION_API_KEY=your_collaboration_api_key
export COLLABORATION_ENDPOINT=https://api.collaboration.com

# 视频编辑
export VIDEO_ENABLED=true
export VIDEO_PROVIDER=editor
export VIDEO_API_KEY=your_video_api_key
export VIDEO_ENDPOINT=https://api.video.com
```

### 1.6 数据环境变量

```bash
# 数据同步
export DATA_SYNC_ENABLED=true
export DATA_SYNC_CRON=0 0 2 * * ?
export DATA_SYNC_BATCH_SIZE=1000

# 宠物品种数据
export PET_BREED_API_URL=https://api.petbreeds.com
export PET_BREED_API_KEY=your_pet_breed_api_key

# 医疗数据
export MEDICAL_API_URL=https://api.medical.com
export MEDICAL_API_KEY=your_medical_api_key

# 行业数据
export INDUSTRY_API_URL=https://api.industry.com
export INDUSTRY_API_KEY=your_industry_api_key
```

---

## 2. 第三方服务配置

### 2.1 支付服务配置

#### 2.1.1 微信支付配置

```yaml
integration:
  payment:
    wechat:
      enabled: ${WECHAT_PAY_ENABLED:false}
      app-id: ${WECHAT_APP_ID:}
      mch-id: ${WECHAT_MCH_ID:}
      api-key: ${WECHAT_API_KEY:}
      api-v3-key: ${WECHAT_API_V3_KEY:}
      cert-path: ${WECHAT_CERT_PATH:}
      notify-url: ${WECHAT_NOTIFY_URL:http://localhost:8080/api/payment/callback/wechat}
      refund-notify-url: ${WECHAT_REFUND_NOTIFY_URL:http://localhost:8080/api/payment/callback/wechat/refund}
      connect-timeout: 5000
      read-timeout: 10000
```

**配置说明**:

| 配置项 | 说明 | 必填 |
|--------|------|------|
| enabled | 是否启用微信支付 | 是 |
| app-id | 微信应用ID | 是 |
| mch-id | 微信商户号 | 是 |
| api-key | API密钥(V2) | 是 |
| api-v3-key | API密钥(V3) | 是 |
| cert-path | 商户证书路径 | 是 |
| notify-url | 支付回调URL | 是 |
| refund-notify-url | 退款回调URL | 是 |
| connect-timeout | 连接超时时间(毫秒) | 否 |
| read-timeout | 读取超时时间(毫秒) | 否 |

#### 2.1.2 支付宝配置

```yaml
integration:
  payment:
    alipay:
      enabled: ${ALIPAY_ENABLED:false}
      app-id: ${ALIPAY_APP_ID:}
      private-key: ${ALIPAY_PRIVATE_KEY:}
      public-key: ${ALIPAY_PUBLIC_KEY:}
      alipay-public-key: ${ALIPAY_ALIPAY_PUBLIC_KEY:}
      gateway-url: ${ALIPAY_GATEWAY_URL:https://openapi.alipay.com/gateway.do}
      notify-url: ${ALIPAY_NOTIFY_URL:http://localhost:8080/api/payment/callback/alipay}
      return-url: ${ALIPAY_RETURN_URL:http://localhost:5173/payment/result}
      sign-type: RSA2
      charset: UTF-8
      format: json
```

**配置说明**:

| 配置项 | 说明 | 必填 |
|--------|------|------|
| enabled | 是否启用支付宝 | 是 |
| app-id | 支付宝应用ID | 是 |
| private-key | 应用私钥 | 是 |
| public-key | 应用公钥 | 是 |
| alipay-public-key | 支付宝公钥 | 是 |
| gateway-url | 支付宝网关URL | 是 |
| notify-url | 异步通知URL | 是 |
| return-url | 同步返回URL | 否 |
| sign-type | 签名类型 | 否 |
| charset | 字符集 | 否 |
| format | 返回格式 | 否 |

#### 2.1.3 银联支付配置

```yaml
integration:
  payment:
    unionpay:
      enabled: ${UNIONPAY_ENABLED:false}
      merchant-id: ${UNIONPAY_MERCHANT_ID:}
      cert-path: ${UNIONPAY_CERT_PATH:}
      cert-password: ${UNIONPAY_CERT_PASSWORD:}
      api-url: ${UNIONPAY_API_URL:https://gateway.95516.com}
      notify-url: ${UNIONPAY_NOTIFY_URL:http://localhost:8080/api/payment/callback/unionpay}
      version: 5.1.0
      encoding: UTF-8
      sign-method: 01
```

### 2.2 物流服务配置

#### 2.2.1 顺丰物流配置

```yaml
integration:
  logistics:
    sf:
      enabled: ${SF_ENABLED:false}
      partner-id: ${SF_PARTNER_ID:}
      check-word: ${SF_CHECK_WORD:}
      api-url: ${SF_API_URL:https://bsp-oisp.sf-express.com}
      callback-url: ${SF_CALLBACK_URL:http://localhost:8080/api/logistics/callback/SF}
      connect-timeout: 5000
      read-timeout: 10000
```

**配置说明**:

| 配置项 | 说明 | 必填 |
|--------|------|------|
| enabled | 是否启用顺丰物流 | 是 |
| partner-id | 合作伙伴ID | 是 |
| check-word | 校验码 | 是 |
| api-url | API地址 | 是 |
| callback-url | 回调URL | 是 |
| connect-timeout | 连接超时时间(毫秒) | 否 |
| read-timeout | 读取超时时间(毫秒) | 否 |

#### 2.2.2 京东物流配置

```yaml
integration:
  logistics:
    jd:
      enabled: ${JD_ENABLED:false}
      app-key: ${JD_APP_KEY:}
      app-secret: ${JD_APP_SECRET:}
      api-url: ${JD_API_URL:https://api.jdl.com}
      callback-url: ${JD_CALLBACK_URL:http://localhost:8080/api/logistics/callback/JD}
```

#### 2.2.3 中通快递配置

```yaml
integration:
  logistics:
    zto:
      enabled: ${ZTO_ENABLED:false}
      company-id: ${ZTO_COMPANY_ID:}
      api-key: ${ZTO_API_KEY:}
      api-url: ${ZTO_API_URL:https://japi.zto.com}
      callback-url: ${ZTO_CALLBACK_URL:http://localhost:8080/api/logistics/callback/ZTO}
```

### 2.3 地图服务配置

#### 2.3.1 高德地图配置

```yaml
integration:
  map:
    amap:
      enabled: ${AMAP_ENABLED:true}
      key: ${AMAP_KEY:}
      secret: ${AMAP_SECRET:}
      base-url: ${AMAP_BASE_URL:https://restapi.amap.com/v3}
      connect-timeout: 3000
      read-timeout: 5000
```

**配置说明**:

| 配置项 | 说明 | 必填 |
|--------|------|------|
| enabled | 是否启用高德地图 | 是 |
| key | 高德地图Key | 是 |
| secret | 高德地图密钥 | 否 |
| base-url | API基础URL | 是 |
| connect-timeout | 连接超时时间(毫秒) | 否 |
| read-timeout | 读取超时时间(毫秒) | 否 |

#### 2.3.2 百度地图配置

```yaml
integration:
  map:
    baidu:
      enabled: ${BAIDU_MAP_ENABLED:true}
      ak: ${BAIDU_MAP_AK:}
      base-url: ${BAIDU_MAP_BASE_URL:https://api.map.baidu.com}
      connect-timeout: 3000
      read-timeout: 5000
```

### 2.4 工具服务配置

#### 2.4.1 在线编辑器配置

```yaml
integration:
  tool:
    editor:
      enabled: ${EDITOR_ENABLED:true}
      provider: ${EDITOR_PROVIDER:online}
      api-key: ${EDITOR_API_KEY:}
      api-secret: ${EDITOR_API_SECRET:}
      endpoint: ${EDITOR_ENDPOINT:https://api.editor.com}
      timeout: 30000
      max-file-size: 52428800
```

#### 2.4.2 文档协作配置

```yaml
integration:
  tool:
    collaboration:
      enabled: ${COLLABORATION_ENABLED:true}
      provider: ${COLLABORATION_PROVIDER:doc}
      api-key: ${COLLABORATION_API_KEY:}
      api-secret: ${COLLABORATION_API_SECRET:}
      endpoint: ${COLLABORATION_ENDPOINT:https://api.collaboration.com}
      timeout: 30000
      max-participants: 50
      session-timeout: 3600
```

#### 2.4.3 视频编辑配置

```yaml
integration:
  tool:
    video:
      enabled: ${VIDEO_ENABLED:true}
      provider: ${VIDEO_PROVIDER:editor}
      api-key: ${VIDEO_API_KEY:}
      api-secret: ${VIDEO_API_SECRET:}
      endpoint: ${VIDEO_ENDPOINT:https://api.video.com}
      timeout: 60000
      max-file-size: 524288000
      allowed-formats: mp4,avi,mov,mkv
      max-duration: 3600
```

### 2.5 数据服务配置

#### 2.5.1 数据同步配置

```yaml
integration:
  data:
    sync:
      enabled: ${DATA_SYNC_ENABLED:true}
      cron: ${DATA_SYNC_CRON:0 0 2 * * ?}
      batch-size: ${DATA_SYNC_BATCH_SIZE:1000}
      retry-times: 3
      retry-interval: 5000
```

#### 2.5.2 数据缓存配置

```yaml
integration:
  data:
    cache:
      enabled: true
      type: redis
      ttl: 3600
      max-size: 10000
```

---

## 3. 安全配置

### 3.1 JWT配置

```yaml
jwt:
  secret: ${JWT_SECRET:your_jwt_secret_key_here}
  expiration: ${JWT_EXPIRATION:86400000}
  header: Authorization
  prefix: "Bearer "
```

**配置说明**:

| 配置项 | 说明 | 必填 |
|--------|------|------|
| secret | JWT密钥 | 是 |
| expiration | 过期时间(毫秒) | 是 |
| header | 请求头名称 | 否 |
| prefix | Token前缀 | 否 |

### 3.2 HTTPS配置

```yaml
server:
  ssl:
    enabled: true
    key-store: classpath:keystore.p12
    key-store-password: ${SSL_KEYSTORE_PASSWORD:}
    key-store-type: PKCS12
    key-alias: tomcat
  port: 8443
```

### 3.3 CORS配置

```yaml
spring:
  mvc:
    cors:
      allowed-origins: ${CORS_ALLOWED_ORIGINS:http://localhost:5173,http://localhost:3000}
      allowed-methods: GET,POST,PUT,DELETE,OPTIONS
      allowed-headers: "*"
      allow-credentials: true
      max-age: 3600
```

### 3.4 限流配置

```yaml
rate-limit:
  enabled: true
  default-limit: 100
  default-period: 60
  payment-limit: 10
  logistics-limit: 20
  map-limit: 100
  tool-limit: 30
  data-limit: 50
```

### 3.5 日志配置

```yaml
logging:
  level:
    root: INFO
    com.petshop: DEBUG
    com.petshop.integration: DEBUG
  file:
    name: logs/petshop.log
    max-size: 10MB
    max-history: 30
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
    file: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
```

---

## 4. 生产环境配置清单

### 4.1 必需配置项

- [ ] 数据库连接配置
- [ ] Redis连接配置
- [ ] JWT密钥配置
- [ ] 支付服务配置(至少一种)
- [ ] 物流服务配置(至少一种)
- [ ] 地图服务配置(至少一种)
- [ ] HTTPS证书配置
- [ ] 回调URL配置

### 4.2 推荐配置项

- [ ] 日志配置
- [ ] 限流配置
- [ ] CORS配置
- [ ] 缓存配置
- [ ] 监控配置

### 4.3 安全检查清单

- [ ] 所有密钥使用环境变量
- [ ] 生产环境禁用调试模式
- [ ] 启用HTTPS
- [ ] 配置CORS白名单
- [ ] 启用限流
- [ ] 配置日志脱敏
- [ ] 定期更换密钥

---

## 5. 配置示例

### 5.1 开发环境配置示例

```yaml
spring:
  profiles:
    active: dev

integration:
  payment:
    wechat:
      enabled: false
    alipay:
      enabled: false
    unionpay:
      enabled: false

  logistics:
    sf:
      enabled: false
    jd:
      enabled: false
    zto:
      enabled: false

  map:
    amap:
      enabled: true
      key: your_dev_amap_key
    baidu:
      enabled: true
      ak: your_dev_baidu_ak

jwt:
  secret: dev_jwt_secret_key_for_testing_only
  expiration: 86400000

logging:
  level:
    com.petshop: DEBUG
```

### 5.2 生产环境配置示例

```yaml
spring:
  profiles:
    active: prod

integration:
  payment:
    wechat:
      enabled: true
      app-id: ${WECHAT_APP_ID}
      mch-id: ${WECHAT_MCH_ID}
      api-key: ${WECHAT_API_KEY}
      api-v3-key: ${WECHAT_API_V3_KEY}
      cert-path: ${WECHAT_CERT_PATH}
      notify-url: ${WECHAT_NOTIFY_URL}

  logistics:
    sf:
      enabled: true
      partner-id: ${SF_PARTNER_ID}
      check-word: ${SF_CHECK_WORD}

  map:
    amap:
      enabled: true
      key: ${AMAP_KEY}

jwt:
  secret: ${JWT_SECRET}
  expiration: ${JWT_EXPIRATION}

logging:
  level:
    com.petshop: INFO
```

---

## 附录

### 环境变量优先级

配置优先级从高到低：
1. 命令行参数
2. 系统环境变量
3. application-{profile}.yml
4. application.yml

### 配置验证

启动应用时，系统会自动验证必需的配置项，如果缺失会抛出异常并提示。

### 配置加密

对于敏感配置，建议使用Jasypt等工具进行加密：

```yaml
jasypt:
  encryptor:
    password: ${JASYPT_PASSWORD}
    algorithm: PBEWithMD5AndDES

integration:
  payment:
    wechat:
      api-key: ENC(encrypted_api_key_here)
```
