# 第三方集成 Swagger API 文档

## 概述

本文档提供第三方集成模块的 Swagger/OpenAPI 规范，用于 API 文档生成和测试。

---

## Swagger 配置

### 访问地址

- **Swagger UI**: http://localhost:8080/swagger-ui.html
- **API Docs**: http://localhost:8080/v3/api-docs

### 配置文件

```java
@Configuration
@EnableOpenApi
public class SwaggerConfig {
    
    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("宠物服务平台 - 第三方集成API")
                .version("1.0.0")
                .description("支付、物流、地图、工具、数据集成接口文档")
                .contact(new Contact()
                    .name("技术支持")
                    .email("support@pet-service.com")
                    .url("https://docs.pet-service.com")))
            .addSecurityItem(new SecurityRequirement().addList("Bearer"))
            .components(new Components()
                .addSecuritySchemes("Bearer", 
                    new SecurityScheme()
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")));
    }
}
```

---

## API 分组

### 1. 支付接口

#### 1.1 获取支付方式

```yaml
openapi: 3.0.0
info:
  title: 支付接口
  version: 1.0.0
paths:
  /api/payment/methods:
    get:
      tags:
        - Payment
      summary: 获取可用支付方式
      description: 返回系统支持的所有支付方式列表
      operationId: getPaymentMethods
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                    example: 200
                  message:
                    type: string
                    example: success
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/PaymentMethod'
      security:
        - Bearer: []
```

#### 1.2 创建支付

```yaml
paths:
  /api/orders/{orderId}/pay:
    post:
      tags:
        - Payment
      summary: 创建支付订单
      description: 为指定订单创建支付请求
      operationId: createPayment
      parameters:
        - name: orderId
          in: path
          required: true
          schema:
            type: integer
            example: 12345
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/PaymentRequest'
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/PaymentResponse'
      security:
        - Bearer: []
```

### 2. 物流接口

#### 2.1 获取物流商列表

```yaml
paths:
  /api/logistics/providers:
    get:
      tags:
        - Logistics
      summary: 获取可用物流服务商
      description: 返回系统支持的所有物流服务商列表
      operationId: getLogisticsProviders
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                type: object
                properties:
                  code:
                    type: integer
                  message:
                    type: string
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/LogisticsProvider'
      security:
        - Bearer: []
```

#### 2.2 创建物流订单

```yaml
paths:
  /api/logistics/{providerCode}/order/create:
    post:
      tags:
        - Logistics
      summary: 创建物流订单
      description: 创建物流运单并返回运单号
      operationId: createLogisticsOrder
      parameters:
        - name: providerCode
          in: path
          required: true
          schema:
            type: string
            enum: [SF, JD, ZTO]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/LogisticsOrderRequest'
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/LogisticsOrderResponse'
      security:
        - Bearer: []
```

### 3. 地图接口

#### 3.1 地理编码

```yaml
paths:
  /api/map/geocoding:
    get:
      tags:
        - Map
      summary: 地理编码
      description: 将地址转换为经纬度坐标
      operationId: geocoding
      parameters:
        - name: address
          in: query
          required: true
          schema:
            type: string
          example: 北京市朝阳区望京SOHO
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/GeocodingResponse'
      security:
        - Bearer: []
```

#### 3.2 路线规划

```yaml
paths:
  /api/map/route:
    post:
      tags:
        - Map
      summary: 路线规划
      description: 规划两点之间的路线
      operationId: planRoute
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/RouteRequest'
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/RouteResponse'
      security:
        - Bearer: []
```

---

## 数据模型

### PaymentMethod

```yaml
components:
  schemas:
    PaymentMethod:
      type: object
      properties:
        code:
          type: string
          example: wechat
          description: 支付方式代码
        name:
          type: string
          example: 微信支付
          description: 支付方式名称
        description:
          type: string
          example: 使用微信扫码或APP支付
          description: 支付方式描述
        enabled:
          type: boolean
          example: true
          description: 是否启用
```

### PaymentRequest

```yaml
components:
  schemas:
    PaymentRequest:
      type: object
      required:
        - pay_method
      properties:
        pay_method:
          type: string
          enum: [wechat, alipay, unionpay]
          description: 支付方式
        pay_type:
          type: string
          enum: [native, h5, jsapi, app]
          description: 支付类型
        return_url:
          type: string
          format: uri
          description: 支付完成跳转URL
        notify_url:
          type: string
          format: uri
          description: 支付回调URL
```

### PaymentResponse

```yaml
components:
  schemas:
    PaymentResponse:
      type: object
      properties:
        order_id:
          type: integer
          example: 12345
        out_trade_no:
          type: string
          example: PAY20260427100000
        pay_method:
          type: string
          example: wechat
        code_url:
          type: string
          example: weixin://wxpay/bizpayurl?pr=abc123
        prepay_id:
          type: string
          example: wx123456789
        expire_time:
          type: string
          format: date-time
        amount:
          type: number
          format: double
          example: 100.00
```

### LogisticsProvider

```yaml
components:
  schemas:
    LogisticsProvider:
      type: object
      properties:
        code:
          type: string
          example: SF
        name:
          type: string
          example: 顺丰速运
```

### LogisticsOrderRequest

```yaml
components:
  schemas:
    LogisticsOrderRequest:
      type: object
      required:
        - sender
        - receiver
        - weight
      properties:
        order_id:
          type: string
        service_type:
          type: string
        sender:
          $ref: '#/components/schemas/ContactInfo'
        receiver:
          $ref: '#/components/schemas/ContactInfo'
        weight:
          type: number
          format: double
        volume:
          type: number
          format: double
        remark:
          type: string
        need_electronic_label:
          type: boolean
```

### ContactInfo

```yaml
components:
  schemas:
    ContactInfo:
      type: object
      required:
        - name
        - phone
        - address
      properties:
        name:
          type: string
        phone:
          type: string
        address:
          type: string
```

### GeocodingResponse

```yaml
components:
  schemas:
    GeocodingResponse:
      type: object
      properties:
        success:
          type: boolean
        address:
          type: string
        longitude:
          type: number
          format: double
        latitude:
          type: number
          format: double
        province:
          type: string
        city:
          type: string
        district:
          type: string
```

### RouteRequest

```yaml
components:
  schemas:
    RouteRequest:
      type: object
      required:
        - origin_longitude
        - origin_latitude
        - destination_longitude
        - destination_latitude
      properties:
        origin_longitude:
          type: number
          format: double
        origin_latitude:
          type: number
          format: double
        destination_longitude:
          type: number
          format: double
        destination_latitude:
          type: number
          format: double
        strategy:
          type: string
        mode:
          type: string
          enum: [driving, walking, transit]
```

---

## 示例请求

### cURL 示例

#### 获取支付方式

```bash
curl -X GET "http://localhost:8080/api/payment/methods" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

#### 创建支付

```bash
curl -X POST "http://localhost:8080/api/orders/12345/pay" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "pay_method": "wechat",
    "pay_type": "native"
  }'
```

#### 地理编码

```bash
curl -X GET "http://localhost:8080/api/map/geocoding?address=北京市朝阳区望京SOHO" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Postman 集合

可以导入以下 Postman 集合进行测试：

```json
{
  "info": {
    "name": "宠物服务平台 - 第三方集成API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "支付接口",
      "item": [
        {
          "name": "获取支付方式",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{base_url}}/api/payment/methods",
              "host": ["{{base_url}}"],
              "path": ["api", "payment", "methods"]
            }
          }
        }
      ]
    }
  ]
}
```

---

## 在线测试

访问 Swagger UI 进行在线测试：http://localhost:8080/swagger-ui.html

步骤：
1. 点击 "Authorize" 按钮
2. 输入 Bearer Token
3. 选择要测试的接口
4. 点击 "Try it out"
5. 填写参数
6. 点击 "Execute" 执行请求
