# 开放 API 平台使用指南

## 目录

1. [快速开始](#快速开始)
2. [认证与鉴权](#认证与鉴权)
3. [API 调用示例](#api 调用示例)
4. [Webhook 事件订阅](#webhook 事件订阅)
5. [SDK 使用指南](#sdk 使用指南)
6. [错误码说明](#错误码说明)
7. [限流说明](#限流说明)

---

## 快速开始

### 1. 注册应用

访问开发者中心，创建新的应用：

1. 填写应用名称、描述
2. 选择应用类型（user/merchant/platform）
3. 填写联系人信息
4. 设置回调地址和官网地址
5. 配置 IP 白名单（可选）

### 2. 获取 API 密钥

应用审核通过后，在应用详情页创建 API 密钥：

1. 点击"创建密钥"
2. 选择密钥类型（production/sandbox）
3. 选择权限范围
4. 设置过期时间（可选）
5. **重要**：创建成功后会显示 Secret Key，请妥善保管，关闭后不再显示

### 3. 发起 API 调用

使用 Access Key 和 Secret Key 生成签名，调用 API：

```bash
# 示例：获取宠物列表
curl -X GET "http://localhost:8080/api/v1/pets" \
  -H "X-API-Key: your_access_key" \
  -H "X-Timestamp: 1234567890" \
  -H "X-Nonce: random_string" \
  -H "X-Signature: generated_signature"
```

---

## 认证与鉴权

### 认证流程

1. **生成签名**

使用 HMAC-SHA256 算法生成签名：

```
signature = HMAC-SHA256(secret_key, access_key + timestamp + nonce + body_hash)
```

其中：
- `timestamp`: 当前时间戳（秒）
- `nonce`: 随机字符串（防止重放攻击）
- `body_hash`: 请求体的 SHA256 哈希值（GET 请求可为空）

2. **添加请求头**

```
X-API-Key: your_access_key
X-Timestamp: 1234567890
X-Nonce: random_string
X-Signature: generated_signature
```

3. **服务器验证**

服务器会验证：
- Access Key 是否存在且有效
- 签名是否正确
- Timestamp 是否在 5 分钟内（防重放）
- Nonce 是否已使用过（防重放）
- IP 是否在白名单内

### 代码示例

#### Java

```java
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.security.MessageDigest;

public class ApiSignatureGenerator {
    
    public static String generateSignature(String secretKey, String accessKey, 
                                          long timestamp, String nonce, String body) 
                                          throws Exception {
        String bodyHash = body != null ? sha256(body) : "";
        String content = accessKey + timestamp + nonce + bodyHash;
        return hmacSha256(secretKey, content);
    }
    
    private static String sha256(String input) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        byte[] hash = digest.digest(input.getBytes("UTF-8"));
        return bytesToHex(hash);
    }
    
    private static String hmacSha256(String secretKey, String content) throws Exception {
        Mac sha256_HMAC = Mac.getInstance("HmacSHA256");
        SecretKeySpec secret_key = new SecretKeySpec(secretKey.getBytes("UTF-8"), "HmacSHA256");
        sha256_HMAC.init(secret_key);
        return bytesToHex(sha256_HMAC.doFinal(content.getBytes("UTF-8")));
    }
    
    private static String bytesToHex(byte[] bytes) {
        StringBuilder result = new StringBuilder();
        for (byte b : bytes) {
            result.append(String.format("%02x", b));
        }
        return result.toString();
    }
}
```

#### Python

```python
import hmac
import hashlib
import time
import json

def generate_signature(secret_key, access_key, timestamp, nonce, body=None):
    body_hash = hashlib.sha256(json.dumps(body).encode() if body else b'').hexdigest()
    content = f"{access_key}{timestamp}{nonce}{body_hash}"
    signature = hmac.new(
        secret_key.encode(),
        content.encode(),
        hashlib.sha256
    ).hexdigest()
    return signature

# 使用示例
timestamp = str(int(time.time()))
nonce = "random_string_123"
signature = generate_signature("your_secret_key", "your_access_key", timestamp, nonce)

headers = {
    "X-API-Key": "your_access_key",
    "X-Timestamp": timestamp,
    "X-Nonce": nonce,
    "X-Signature": signature
}
```

#### JavaScript

```javascript
const crypto = require('crypto');

function generateSignature(secretKey, accessKey, timestamp, nonce, body = null) {
    const bodyHash = body 
        ? crypto.createHash('sha256').update(JSON.stringify(body)).digest('hex')
        : '';
    const content = `${accessKey}${timestamp}${nonce}${bodyHash}`;
    const signature = crypto
        .createHmac('sha256', secretKey)
        .update(content)
        .digest('hex');
    return signature;
}

// 使用示例
const timestamp = Math.floor(Date.now() / 1000).toString();
const nonce = Math.random().toString(36).substring(2);
const signature = generateSignature('your_secret_key', 'your_access_key', timestamp, nonce);

const headers = {
    'X-API-Key': 'your_access_key',
    'X-Timestamp': timestamp,
    'X-Nonce': nonce,
    'X-Signature': signature
};
```

---

## API 调用示例

### 1. 获取宠物列表

```bash
GET /api/v1/pets?page=1&size=10
```

**请求头**：
```
X-API-Key: your_access_key
X-Timestamp: 1234567890
X-Nonce: random_string
X-Signature: generated_signature
```

**响应**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "records": [
      {
        "id": 1,
        "name": "旺财",
        "type": "dog",
        "breed": "金毛",
        "age": 3
      }
    ],
    "total": 100,
    "size": 10,
    "current": 1
  }
}
```

### 2. 创建预约

```bash
POST /api/v1/appointments
Content-Type: application/json

{
  "serviceId": 1,
  "petId": 1,
  "appointmentTime": "2026-04-28 10:00:00",
  "notes": "请提前电话通知"
}
```

**响应**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 123,
    "appointmentNo": "APT202604280001",
    "status": "pending"
  }
}
```

### 3. 获取订单详情

```bash
GET /api/v1/orders/123
```

**响应**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 123,
    "orderNo": "ORD202604280001",
    "totalPrice": 299.00,
    "status": "paid",
    "items": [...]
  }
}
```

---

## Webhook 事件订阅

### 可订阅的事件类型

| 事件类型 | 说明 | 触发时机 |
|---------|------|---------|
| `order.created` | 订单创建 | 用户下单成功 |
| `order.paid` | 订单支付 | 订单支付成功 |
| `order.shipped` | 订单发货 | 商家发货 |
| `order.completed` | 订单完成 | 用户确认收货 |
| `order.cancelled` | 订单取消 | 订单被取消 |
| `appointment.created` | 预约创建 | 用户创建预约 |
| `appointment.confirmed` | 预约确认 | 商家确认预约 |
| `appointment.completed` | 预约完成 | 服务完成 |
| `appointment.cancelled` | 预约取消 | 预约被取消 |
| `review.created` | 评价创建 | 用户发布评价 |

### 创建订阅

```bash
POST /api/open-api/v1/webhook/subscriptions
Content-Type: application/json

{
  "appId": 1,
  "eventTypes": ["order.created", "order.paid"],
  "callbackUrl": "https://your-domain.com/webhook",
  "secretKey": "your_webhook_secret"
}
```

**响应**：
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "subscriptionId": "sub_xxx",
    "status": "active"
  }
}
```

### 接收 Webhook 推送

当订阅的事件触发时，系统会向回调 URL 发送 POST 请求：

```json
POST https://your-domain.com/webhook
Content-Type: application/json
X-Webhook-Signature: generated_signature
X-Webhook-Event: order.created
X-Webhook-ID: event_xxx

{
  "eventId": "event_xxx",
  "eventType": "order.created",
  "eventTime": "2026-04-28T10:00:00Z",
  "data": {
    "orderId": 123,
    "orderNo": "ORD202604280001",
    "userId": 1,
    "totalPrice": 299.00
  }
}
```

### 验证 Webhook 签名

```python
import hmac
import hashlib

def verify_webhook_signature(payload, signature, secret_key):
    expected_signature = hmac.new(
        secret_key.encode(),
        payload.encode(),
        hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected_signature, signature)

# 使用示例
payload = request.body
signature = request.headers.get('X-Webhook-Signature')
is_valid = verify_webhook_signature(payload, signature, 'your_webhook_secret')
```

### 重试机制

- 默认重试 3 次
- 重试间隔：1, 2, 4, 8, 16 分钟（指数退避）
- 超过最大重试次数后标记为失败

---

## SDK 使用指南

### Java SDK

```xml
<dependency>
    <groupId>com.petshop</groupId>
    <artifactId>petshop-sdk-java</artifactId>
    <version>1.0.0</version>
</dependency>
```

```java
import com.petshop.sdk.PetShopClient;
import com.petshop.sdk.model.Pet;

public class Example {
    public static void main(String[] args) {
        PetShopClient client = new PetShopClient("access_key", "secret_key");
        
        // 获取宠物列表
        List<Pet> pets = client.pet().list();
        
        // 创建预约
        Appointment appointment = client.appointment().create(appointmentRequest);
    }
}
```

### Python SDK

```bash
pip install petshop-sdk
```

```python
from petshop_sdk import PetShopClient

client = PetShopClient('access_key', 'secret_key')

# 获取宠物列表
pets = client.pet.list()

# 创建预约
appointment = client.appointment.create(appointment_request)
```

### JavaScript SDK

```bash
npm install petshop-sdk
```

```javascript
import { PetShopClient } from 'petshop-sdk';

const client = new PetShopClient('access_key', 'secret_key');

// 获取宠物列表
const pets = await client.pet.list();

// 创建预约
const appointment = await client.appointment.create(appointmentRequest);
```

---

## 错误码说明

| 错误码 | 说明 |
|-------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 认证失败（签名错误、密钥无效） |
| 403 | 无权限访问 |
| 404 | 资源不存在 |
| 429 | 请求频率超限 |
| 500 | 服务器内部错误 |

### 错误响应格式

```json
{
  "code": 401,
  "message": "Invalid signature",
  "details": "签名验证失败，请检查签名生成逻辑"
}
```

---

## 限流说明

### 限流级别

1. **应用级别**：默认 1000 次/分钟，100000 次/日
2. **密钥级别**：可单独配置，覆盖应用级别
3. **权限级别**：不同权限有不同的限流

### 限流响应

当请求超限时，返回 429 状态码：

```json
{
  "code": 429,
  "message": "Too many requests",
  "details": "已达到每分钟 1000 次的调用限制",
  "retryAfter": 60
}
```

### 提升限流

如需提升限流额度，请：
1. 在开发者中心提交申请
2. 说明使用场景和预期调用量
3. 平台审核后调整限流配置

---

## 最佳实践

1. **密钥安全**
   - 不要在代码中硬编码 Secret Key
   - 使用环境变量或密钥管理服务
   - 定期轮换密钥

2. **错误处理**
   - 实现重试逻辑（特别是网络错误）
   - 记录错误日志
   - 监控错误率

3. **性能优化**
   - 使用批量接口减少请求次数
   - 合理使用缓存
   - 避免频繁轮询，使用 Webhook

4. **监控告警**
   - 监控 API 调用成功率
   - 设置错误率告警
   - 监控限流使用情况

---

## 技术支持

- **文档**：https://docs.petshop.com/open-api
- **SDK 下载**：https://petshop.com/developer/sdks
- **工单支持**：https://petshop.com/support
- **邮箱**：api-support@petshop.com
