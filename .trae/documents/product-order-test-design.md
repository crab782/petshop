# 商品订单流程测试用例设计文档

## 1. 文档概述

本文档详细描述商品订单完整流程的测试用例设计，涵盖从用户浏览商品到确认收货的完整业务流程，以及各类异常场景的处理验证。

### 1.1 测试范围

- 商品浏览功能
- 订单创建流程
- 订单支付流程
- 商家发货与物流
- 用户确认收货
- 订单异常场景处理

### 1.2 测试目标

- 验证商品订单完整业务流程的正确性
- 确保各状态转换符合业务规则
- 测试异常场景的错误处理机制
- 验证API接口的参数构造和响应格式

---

## 2. 测试用例汇总表

| 序号 | 测试用例ID | 测试用例名称 | 测试类型 | 优先级 |
|------|-----------|-------------|---------|--------|
| 1 | TC-PO-001 | 用户浏览商品列表 | 功能测试 | P0 |
| 2 | TC-PO-002 | 用户创建订单 | 功能测试 | P0 |
| 3 | TC-PO-003 | 用户支付订单 | 功能测试 | P0 |
| 4 | TC-PO-004 | 商家发货并填写物流信息 | 功能测试 | P0 |
| 5 | TC-PO-005 | 用户确认收货 | 功能测试 | P0 |
| 6 | TC-PO-006 | 库存不足时创建订单失败 | 异常测试 | P1 |
| 7 | TC-PO-007 | 商品已下架时创建订单失败 | 异常测试 | P1 |
| 8 | TC-PO-008 | 订单取消后恢复库存 | 异常测试 | P1 |
| 9 | TC-PO-009 | 重复支付订单被拒绝 | 异常测试 | P1 |
| 10 | TC-PO-010 | 未支付订单自动取消 | 异常测试 | P2 |

---

## 3. API调用顺序图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        商品订单完整流程 API 调用顺序                          │
└─────────────────────────────────────────────────────────────────────────────┘

  用户端                                      商家端
    │                                           │
    │  ① GET /api/merchant/products             │
    │  ─────────────────────────────────────►  │
    │                                           │
    │  ◄────────────────────────────────────── │
    │         返回商品列表 (200 OK)              │
    │                                           │
    │  ② POST /api/user/orders                  │
    │  ─────────────────────────────────────►  │
    │                                           │
    │  ◄────────────────────────────────────── │
    │         返回订单信息 (201 Created)         │
    │                                           │
    │  ③ POST /api/user/orders/{id}/pay         │
    │  ─────────────────────────────────────►  │
    │                                           │
    │  ◄────────────────────────────────────── │
    │         返回支付信息 (200 OK)              │
    │                                           │
    │                                           │  ④ PUT /api/merchant/product-orders/{id}/logistics
    │                                           │  ──────────────────────────────────────────►
    │                                           │
    │                                           │  ◄─────────────────────────────────────────
    │                                           │         返回更新结果 (200 OK)
    │                                           │
    │  ⑤ PUT /api/user/orders/{id}/confirm      │
    │  ─────────────────────────────────────►  │
    │                                           │
    │  ◄────────────────────────────────────── │
    │         返回确认结果 (200 OK)              │
    │                                           │
    │                                           │
    ▼                                           ▼

状态流转: pending → paid → shipped → completed

```

---

## 4. 测试用例详情

### 4.1 TC-PO-001: 用户浏览商品列表

| 字段 | 内容 |
|------|------|
| **测试用例ID** | TC-PO-001 |
| **测试用例名称** | 用户浏览商品列表 |
| **测试描述** | 验证用户可以成功浏览商家的商品列表 |
| **前置条件** | 1. 商家已登录并拥有商品<br>2. 商品状态为"enabled"<br>3. 测试用户已登录 |
| **测试步骤** | 1. 用户携带有效Token访问 GET /api/merchant/products<br>2. 系统返回该商家的商品列表 |
| **请求参数** | - Headers: Authorization: Bearer {userToken}<br>- Query: page=0 (可选)<br>- Query: pageSize=10 (可选) |
| **API路径** | `GET /api/merchant/products` |
| **预期结果** | 1. HTTP状态码: 200 OK<br>2. 响应包含商品列表数组<br>3. 每个商品包含: id, name, description, price, stock, image<br>4. 响应格式符合ApiResponse<T>规范 |
| **响应验证** | ```json<br>{<br>  "code": 200,<br>  "data": [<br>    {<br>      "id": 1,<br>      "name": "宠物粮食",<br>      "price": 59.99,<br>      "stock": 100,<br>      "status": "enabled"<br>    }<br>  ]<br>}<br>``` |

---

### 4.2 TC-PO-002: 用户创建订单

| 字段 | 内容 |
|------|------|
| **测试用例ID** | TC-PO-002 |
| **测试用例名称** | 用户创建订单 |
| **测试描述** | 验证用户可以成功创建商品订单 |
| **前置条件** | 1. 测试用户已登录<br>2. 商家已添加商品且状态正常<br>3. 用户有有效的收货地址 |
| **测试步骤** | 1. 用户POST /api/user/orders 创建订单<br>2. 系统创建订单并返回订单信息 |
| **请求参数** | ```json<br>{<br>  "items": [<br>    {"productId": 1, "quantity": 2}<br>  ],<br>  "addressId": 1,<br>  "paymentMethod": "wechat",<br>  "remark": "请尽快发货"<br>}<br>``` |
| **API路径** | `POST /api/user/orders` |
| **请求头** | Authorization: Bearer {userToken}<br>Content-Type: application/json |
| **预期结果** | 1. HTTP状态码: 201 Created<br>2. 返回orderId和orderNo<br>3. 订单状态为"pending"<br>4. 商品库存已扣减 |
| **响应验证** | ```json<br>{<br>  "orderId": 123,<br>  "orderNo": "ORD20240101123456789",<br>  "totalPrice": 119.98,<br>  "status": "pending"<br>}<br>``` |
| **数据库验证** | 1. product_order表插入新记录<br>2. product_order_item表插入订单项记录<br>3. product表对应商品库存减少 |

---

### 4.3 TC-PO-003: 用户支付订单

| 字段 | 内容 |
|------|------|
| **测试用例ID** | TC-PO-003 |
| **测试用例名称** | 用户支付订单 |
| **测试描述** | 验证用户可以成功支付处于pending状态的订单 |
| **前置条件** | 1. 用户有已创建的订单<br>2. 订单状态为"pending"<br>3. 订单尚未支付 |
| **测试步骤** | 1. 用户POST /api/user/orders/{id}/pay 发起支付<br>2. 系统处理支付请求<br>3. 订单状态变更为"paid" |
| **请求参数** | ```json<br>{<br>  "payMethod": "wechat"<br>}<br>``` |
| **API路径** | `POST /api/user/orders/{id}/pay` |
| **请求头** | Authorization: Bearer {userToken}<br>Content-Type: application/json |
| **预期结果** | 1. HTTP状态码: 200 OK<br>2. 返回支付ID和过期时间<br>3. 订单状态变更为"paid"<br>4. 支付时间已记录 |
| **响应验证** | ```json<br>{<br>  "payId": 123,<br>  "payStatus": "success",<br>  "expireTime": "2024-01-02T12:00:00",<br>  "transactionId": "TXN123456"<br>}<br>``` |
| **数据库验证** | 1. product_order表status更新为"paid"<br>2. paid_at字段记录支付时间 |

---

### 4.4 TC-PO-004: 商家发货并填写物流信息

| 字段 | 内容 |
|------|------|
| **测试用例ID** | TC-PO-004 |
| **测试用例名称** | 商家发货并填写物流信息 |
| **测试描述** | 验证商家可以对已支付订单进行发货并填写物流信息 |
| **前置条件** | 1. 商家已登录<br>2. 有状态为"paid"的订单<br>3. 订单属于当前商家 |
| **测试步骤** | 1. 商家PUT /api/merchant/product-orders/{id}/logistics 更新物流<br>2. 系统更新物流信息<br>3. 订单状态变更为"shipped" |
| **请求参数** | ```json<br>{<br>  "logisticsCompany": "顺丰快递",<br>  "trackingNumber": "SF1234567890"<br>}<br>``` |
| **API路径** | `PUT /api/merchant/product-orders/{id}/logistics` |
| **请求头** | Authorization: Bearer {merchantToken}<br>Content-Type: application/json |
| **预期结果** | 1. HTTP状态码: 200 OK<br>2. 物流信息已更新<br>3. 订单状态变更为"shipped" |
| **响应验证** | ```json<br>{<br>  "code": 200,<br>  "message": "物流信息更新成功",<br>  "data": {<br>    "status": "shipped",<br>    "logisticsCompany": "顺丰快递",<br>    "logisticsNumber": "SF1234567890"<br>  }<br>}<br>``` |
| **数据库验证** | 1. product_order表logistics_company更新<br>2. product_order表logistics_number更新<br>3. product_order表status更新为"shipped" |

---

### 4.5 TC-PO-005: 用户确认收货

| 字段 | 内容 |
|------|------|
| **测试用例ID** | TC-PO-005 |
| **测试用例名称** | 用户确认收货 |
| **测试描述** | 验证用户可以成功确认收货，完成订单流程 |
| **前置条件** | 1. 用户有已发货的订单<br>2. 订单状态为"shipped"<br>3. 订单属于当前用户 |
| **测试步骤** | 1. 用户PUT /api/user/orders/{id}/confirm 确认收货<br>2. 系统更新订单状态<br>3. 订单状态变更为"completed" |
| **API路径** | `PUT /api/user/orders/{id}/confirm` |
| **请求头** | Authorization: Bearer {userToken} |
| **预期结果** | 1. HTTP状态码: 200 OK<br>2. 订单状态变更为"completed"<br>3. 完成时间已记录 |
| **响应验证** | HTTP状态码: 200 OK (无特定响应体) |
| **数据库验证** | 1. product_order表status更新为"completed"<br>2. completed_at字段记录完成时间 |

---

## 5. 异常场景测试用例

### 5.1 TC-PO-006: 库存不足时创建订单失败

| 字段 | 内容 |
|------|------|
| **测试用例ID** | TC-PO-006 |
| **测试用例名称** | 库存不足时创建订单失败 |
| **测试描述** | 验证当商品库存不足时，系统正确拒绝订单创建 |
| **前置条件** | 1. 商品库存为5<br>2. 用户尝试购买数量为10的商品 |
| **测试步骤** | 1. 用户POST /api/user/orders 尝试创建订单<br>2. 购买数量超过库存 |
| **请求参数** | ```json<br>{<br>  "items": [<br>    {"productId": 1, "quantity": 10}<br>  ],<br>  "addressId": 1,<br>  "paymentMethod": "wechat"<br>}<br>``` |
| **API路径** | `POST /api/user/orders` |
| **预期结果** | 1. HTTP状态码: 400 Bad Request<br>2. 返回错误信息"库存不足"<br>3. 订单未被创建 |
| **响应验证** | ```json<br>{<br>  "code": 400,<br>  "message": "库存不足，当前库存: 5"<br>}<br>``` |

---

### 5.2 TC-PO-007: 商品已下架时创建订单失败

| 字段 | 内容 |
|------|------|
| **测试用例ID** | TC-PO-007 |
| **测试用例名称** | 商品已下架时创建订单失败 |
| **测试描述** | 验证当商品状态为disabled时，系统正确拒绝订单创建 |
| **前置条件** | 1. 商品状态为"disabled"<br>2. 商品已从店铺下架 |
| **测试步骤** | 1. 用户POST /api/user/orders 尝试创建订单<br>2. 订单包含已下架的商品 |
| **API路径** | `POST /api/user/orders` |
| **预期结果** | 1. HTTP状态码: 400 Bad Request<br>2. 返回错误信息"商品已下架"<br>3. 订单未被创建 |
| **响应验证** | ```json<br>{<br>  "code": 400,<br>  "message": "商品已下架，无法购买"<br>}<br>``` |

---

### 5.3 TC-PO-008: 订单取消后恢复库存

| 字段 | 内容 |
|------|------|
| **测试用例ID** | TC-PO-008 |
| **测试用例名称** | 订单取消后恢复库存 |
| **测试描述** | 验证当用户取消订单时，系统正确恢复商品库存 |
| **前置条件** | 1. 用户有pending状态的订单<br>2. 订单包含的商品库存已扣减 |
| **测试步骤** | 1. 用户PUT /api/user/orders/{id}/cancel 取消订单<br>2. 系统恢复商品库存<br>3. 订单状态变更为"cancelled" |
| **API路径** | `PUT /api/user/orders/{id}/cancel` |
| **预期结果** | 1. HTTP状态码: 200 OK<br>2. 订单状态变更为"cancelled"<br>3. 商品库存已恢复 |
| **数据库验证** | 1. product_order表status更新为"cancelled"<br>2. product表对应商品库存已恢复 |

---

### 5.4 TC-PO-009: 重复支付订单被拒绝

| 字段 | 内容 |
|------|------|
| **测试用例ID** | TC-PO-009 |
| **测试用例名称** | 重复支付订单被拒绝 |
| **测试描述** | 验证当订单已支付时，系统正确拒绝再次支付 |
| **前置条件** | 1. 订单状态为"paid"<br>2. 用户尝试再次支付 |
| **测试步骤** | 1. 用户POST /api/user/orders/{id}/pay 尝试支付<br>2. 订单已是paid状态 |
| **API路径** | `POST /api/user/orders/{id}/pay` |
| **预期结果** | 1. HTTP状态码: 400 Bad Request<br>2. 返回错误信息"订单状态不允许支付"<br>3. 支付被拒绝 |
| **响应验证** | ```json<br>{<br>  "code": 400,<br>  "message": "订单状态不允许支付"<br>}<br>``` |

---

### 5.5 TC-PO-010: 未支付订单自动取消

| 字段 | 内容 |
|------|------|
| **测试用例ID** | TC-PO-010 |
| **测试用例名称** | 未支付订单自动取消 |
| **测试描述** | 验证对于超过支付时限的pending订单，系统自动取消 |
| **前置条件** | 1. 订单创建超过24小时<br>2. 订单状态仍为"pending" |
| **测试步骤** | 1. 系统定时任务扫描超时订单<br>2. 自动取消超时未支付的订单<br>3. 恢复商品库存 |
| **预期结果** | 1. 订单状态变更为"cancelled"<br>2. 取消原因为"支付超时"<br>3. 商品库存已恢复 |
| **数据库验证** | 1. product_order表status更新为"cancelled"<br>2. product_order表cancel_reason更新<br>3. product表对应商品库存已恢复 |

---

## 6. 订单状态流转图

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                              订单状态流转图                                    │
└──────────────────────────────────────────────────────────────────────────────┘

                              ┌─────────────┐
                              │   created   │
                              └──────┬──────┘
                                     │ 创建订单
                                     ▼
                              ┌─────────────┐
          ┌──────────────────►│   pending   │◄─────────────────┐
          │                   └──────┬──────┘                  │
          │                          │                         │
          │   支付成功               │ 超时取消                 │ 取消
          │                          │                         │
          │                          ▼                         │
          │                   ┌─────────────┐                  │
          │                   │    paid     │                  │
          │                   └──────┬──────┘                  │
          │                          │                         │
          │                          │ 商家发货                │
          │                          ▼                         │
          │                   ┌─────────────┐                  │
          │                   │   shipped   │                  │
          │                   └──────┬──────┘                  │
          │                          │                         │
          │                          │ 用户确认收货            │
          │                          ▼                         │
          │                   ┌─────────────┐                  │
          └───────────────────│  completed  │                  │
                              └─────────────┘
                                     ▲
                                     │ 允许取消
                              ┌──────┴──────┐
                              │ cancelled   │
                              └─────────────┘

说明:
- pending: 待支付，可取消（库存恢复）
- paid: 已支付，可取消（退款处理）
- shipped: 已发货，可取消（退款处理）
- completed: 已完成，不可取消
- cancelled: 已取消，终态
```

---

## 7. 测试数据构造

### 7.1 测试用户数据

| 字段 | 值 | 说明 |
|------|-----|------|
| phone | 13900000001 | 测试用户手机号 |
| password | password123 | 测试用户密码 |
| username | testuser | 测试用户名 |
| status | active | 用户状态 |

### 7.2 测试商家数据

| 字段 | 值 | 说明 |
|------|-----|------|
| phone | 13900000002 | 商家手机号 |
| password | merchant123 | 商家密码 |
| name | 测试商家 | 商家名称 |
| status | approved | 商家审核状态 |

### 7.3 测试商品数据

| 字段 | 值 | 说明 |
|------|-----|------|
| name | 测试商品 | 商品名称 |
| price | 59.99 | 商品价格 |
| stock | 100 | 商品库存 |
| status | enabled | 商品状态 |

### 7.4 测试地址数据

| 字段 | 值 | 说明 |
|------|-----|------|
| contactName | 测试收货人 | 收货人姓名 |
| phone | 13900000003 | 收货人电话 |
| province | Beijing | 省份 |
| city | Beijing | 城市 |
| district | Chaoyang | 区 |
| detailAddress | 测试街道123号 | 详细地址 |
| isDefault | true | 默认地址 |

---

## 8. 测试执行说明

### 8.1 执行环境要求

- JDK 17+
- MySQL 8.x
- Spring Boot 3.2.0
- Maven 3.6+

### 8.2 执行命令

```bash
# 编译项目
./mvnw compile

# 运行所有测试
./mvnw test

# 运行商品订单测试套件
./mvnw test -Dtest=ProductOrderTestSuite

# 运行特定测试类
./mvnw test -Dtest=ProductOrderFlowTest
./mvnw test -Dtest=ProductOrderExceptionTest
```

### 8.3 测试配置文件

测试使用 `src/test/resources/application-test.yml` 配置:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/cg_test
    username: root
    password: 123456
  jpa:
    hibernate:
      ddl-auto: create-drop
```

---

## 9. 响应格式规范

### 9.1 成功响应格式

```json
{
  "code": 200,
  "message": "操作成功",
  "data": { }
}
```

### 9.2 分页响应格式

```json
{
  "code": 200,
  "data": {
    "list": [ ],
    "total": 100,
    "page": 0,
    "pageSize": 10
  }
}
```

### 9.3 错误响应格式

```json
{
  "code": 400,
  "message": "错误描述",
  "data": null
}
```

---

## 10. 附录

### 10.1 相关API文档

- [用户API控制器](../src/main/java/com/petshop/controller/api/UserApiController.java)
- [商家API控制器](../src/main/java/com/petshop/controller/api/MerchantApiController.java)
- [商品订单服务](../src/main/java/com/petshop/service/ProductOrderService.java)

### 10.2 相关数据库表

- product_order: 商品订单主表
- product_order_item: 商品订单明细表
- product: 商品表
- user: 用户表
- merchant: 商家表
- address: 收货地址表

### 10.3 版本历史

| 版本 | 日期 | 修改内容 |
|------|------|----------|
| 1.0 | 2024-01-01 | 初始版本 |
| 1.1 | 2024-04-26 | 补充API路径和请求参数详情 |