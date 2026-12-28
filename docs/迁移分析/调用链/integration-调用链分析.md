# integration（第三方集成）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/integration-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**36**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
- 追踪范围：Controller 方法 → 注入的 Service/Component（接口按全部实现展开）→ Mapper/Repository 数据访问；同步追踪辅助方法、跨模块 Service、事务注解、缓存注解/直接缓存调用、事件/消息、WebSocket 推送、第三方 HTTP/SDK 调用、数据修改与返回组装。
- 静态分析边界：未运行应用，不执行反射/动态代理；接口多实现按全部展开并在“尚未确认的问题”中注明运行时选择；`@Async`、事件监听器、`@TransactionalEventListener` 的后续执行不继续展开；XML 动态 SQL 静态展开摘要。
- 全局约定：
  - 事务：以 `@Transactional` 注解为准；项目未发现 `TransactionTemplate`；自调用/同类调用绕过 Spring 代理时不生效，文档按注解位置标注并提示。
  - 缓存：`CacheConfig` 的 Caffeine `CacheManager` 为 `@Primary`，`RedisConfig` 另有 Redis `CacheManager`；`@Cacheable/@CacheEvict/@CachePut` 默认落 Caffeine 本地缓存（待运行确认）。业务代码未发现直接 `RedisTemplate` 读写；`DataCacheManager` 为进程内 `ConcurrentHashMap` 缓存（未发现调用方）。
  - 消息/事件：未发现 Kafka/RabbitMQ/RocketMQ 等消息队列调用；事件发布仅见 `ApplicationEventPublisher`（`WebhookEventPublisher`）；站内推送见 `BiMessageBroker`/WebSocket `session.sendMessage`。
  - 第三方调用：HTTP 主要使用 `RestTemplate`（地图/物流/支付/Webhook/数据适配器）；支付宝使用阿里 SDK `AlipayClient`；未发现 `WebClient`、Feign、OkHttp、`HttpUtil`。
  - 逻辑删除与乐观锁：实体字段 `@TableLogic` 由 MyBatis-Plus 生效（BaseMapper delete/deleteById 变为逻辑删除）；`@Version` 字段存在（如 BiMerchantWeight、BiAlertAction），但 `MybatisPlusConfig` 仅注册分页插件、未注册 `OptimisticLockerInnerInterceptor`，乐观锁是否生效标为待确认。
  - 唯一约束：合并解析仓库根目录/`migrations/`/`数据库备份/` 的 SQL 建表与 ALTER 唯一约束，仅作静态参考，实际数据库约束需以运行库为准。

## 2. 模块统计

| 指标 | 数值 |
|---|---:|
| Controller 数 | 6 |
| 接口数 | 36 |
| 有数据库读取的接口 | 0 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 0 |
| 调用链带 @Transactional 的接口 | 0 |
| 调用链带缓存注解/缓存访问的接口 | 3 |
| 有第三方 HTTP/SDK 调用的接口 | 14 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `GET /api/map/geocoding` | `MapController.geocoding` | MapController.geocoding → MapService.geocoding → BaiduMapAdapter.geocoding → 等 8 个方法 | — | — | 外部调用、缓存 | 4 |
| 2 | `GET /api/map/reverse-geocoding` | `MapController.reverseGeocoding` | MapController.reverseGeocoding → MapService.reverseGeocoding → BaiduMapAdapter.reverseGeocoding → 等 8 个方法 | — | — | 外部调用、缓存 | 4 |
| 3 | `POST /api/map/route` | `MapController.planRoute` | MapController.planRoute → MapService.routePlanning → BaiduMapAdapter.routePlanning → 等 8 个方法 | — | — | 外部调用 | 3 |
| 4 | `GET /api/map/places` | `MapController.searchPlaces` | MapController.searchPlaces → MapService.placeSearch → BaiduMapAdapter.placeSearch → 等 8 个方法 | — | — | 外部调用 | 3 |
| 5 | `GET /api/map/navigation-url` | `MapController.getNavigationUrl` | MapController.getNavigationUrl → MapService.getNavigationUrl → BaiduMapAdapter.getNavigationUrl → 等 8 个方法 | — | — | — | 2 |
| 6 | `GET /api/map/provider-status` | `MapController.getProviderStatus` | MapController.getProviderStatus → MapService.getProviderStatus → BaiduMapAdapter.isAvailable → 等 6 个方法 | — | — | — | 2 |
| 7 | `DELETE /api/map/cache` | `MapController.clearCache` | MapController.clearCache → MapService.clearCache | — | — | 缓存 | 2 |
| 8 | `POST /api/v1/integration/logistics/order` | `ThirdPartyIntegrationController.createLogisticsOrder` | ThirdPartyIntegrationController.createLogisticsOrder → ThirdPartyIntegrationServiceImpl.createLogisticsOrder | — | — | — | 1 |
| 9 | `GET /api/v1/integration/logistics/tracking/{orderNo}` | `ThirdPartyIntegrationController.getLogisticsTracking` | ThirdPartyIntegrationController.getLogisticsTracking → ThirdPartyIntegrationServiceImpl.getLogisticsTracking | — | — | — | 1 |
| 10 | `POST /api/v1/integration/saas/sync/{integrationId}` | `ThirdPartyIntegrationController.syncSaaSData` | ThirdPartyIntegrationController.syncSaaSData → ThirdPartyIntegrationServiceImpl.syncSaaSData | — | — | — | 1 |
| 11 | `POST /api/v1/integration/device/data` | `ThirdPartyIntegrationController.receiveDeviceData` | ThirdPartyIntegrationController.receiveDeviceData → ThirdPartyIntegrationServiceImpl.receiveDeviceData | — | — | — | 1 |
| 12 | `GET /api/v1/integration/device/{deviceId}/status` | `ThirdPartyIntegrationController.getDeviceStatus` | ThirdPartyIntegrationController.getDeviceStatus → ThirdPartyIntegrationServiceImpl.getDeviceStatus | — | — | — | 1 |
| 13 | `POST /api/integration/tool/execute` | `ToolIntegrationController.executeTool` | ToolIntegrationController.executeTool → ToolIntegrationController.getCurrentUserId → ToolService.executeTool → 等 68 个方法 | — | — | 内存写 | 3 |
| 14 | `GET /api/integration/tool/available` | `ToolIntegrationController.getAvailableTools` | ToolIntegrationController.getAvailableTools → ToolService.getAvailableTools | — | — | — | 1 |
| 15 | `GET /api/integration/tool/status/{toolType}` | `ToolIntegrationController.checkToolStatus` | ToolIntegrationController.checkToolStatus → ToolService.isToolAvailable → ToolService.findAdapter → 等 6 个方法 | — | — | — | 2 |
| 16 | `POST /api/integration/tool/batch` | `ToolIntegrationController.batchExecute` | ToolIntegrationController.batchExecute → ToolIntegrationController.getCurrentUserId → ToolService.executeTool → 等 68 个方法 | — | — | 内存写 | 3 |
| 17 | `GET /api/integration/tool/config/{toolType}` | `ToolIntegrationController.getToolConfig` | ToolIntegrationController.getToolConfig → ToolService.isToolAvailable → ToolService.findAdapter → 等 6 个方法 | — | — | — | 2 |
| 18 | `GET /api/logistics/providers` | `LogisticsController.getAvailableProviders` | LogisticsController.getAvailableProviders → LogisticsService.getAvailableProviders → LogisticsService.getAdapter → 等 7 个方法 | — | — | — | 2 |
| 19 | `POST /api/logistics/{providerCode}/order` | `LogisticsController.createOrder` | LogisticsController.createOrder → LogisticsService.createOrder → LogisticsService.executeWithRetry → 等 25 个方法 | — | — | 外部调用 | 3 |
| 20 | `GET /api/logistics/{providerCode}/order/{trackingNumber}` | `LogisticsController.queryOrder` | LogisticsController.queryOrder → LogisticsService.queryOrder → LogisticsService.executeWithRetry → 等 21 个方法 | — | — | 外部调用 | 3 |
| 21 | `POST /api/logistics/{providerCode}/tracking/subscribe` | `LogisticsController.subscribeTracking` | LogisticsController.subscribeTracking → LogisticsService.subscribeTracking → LogisticsService.executeWithRetry → 等 21 个方法 | — | — | 外部调用 | 3 |
| 22 | `POST /api/logistics/{providerCode}/label` | `LogisticsController.generateLabel` | LogisticsController.generateLabel → LogisticsService.generateLabel → LogisticsService.executeWithRetry → 等 21 个方法 | — | — | 外部调用 | 3 |
| 23 | `DELETE /api/logistics/{providerCode}/order/{trackingNumber}` | `LogisticsController.cancelOrder` | LogisticsController.cancelOrder → LogisticsService.cancelOrder → LogisticsService.executeWithRetry → 等 21 个方法 | — | — | 外部调用 | 3 |
| 24 | `GET /api/logistics/{providerCode}/tracking/{trackingNumber}` | `LogisticsController.getTrackingInfo` | LogisticsController.getTrackingInfo → LogisticsService.getTrackingInfo → LogisticsService.executeWithRetry → 等 25 个方法 | — | — | 外部调用 | 3 |
| 25 | `GET /api/logistics/health` | `LogisticsController.healthCheck` | LogisticsController.healthCheck → LogisticsService.healthCheckAll | — | — | — | 1 |
| 26 | `POST /api/logistics/callback/{providerCode}` | `LogisticsController.trackingCallback` | LogisticsController.trackingCallback | — | — | — | 1 |
| 27 | `POST /api/payment/callback/wechat` | `PaymentCallbackController.wechatCallback` | PaymentCallbackController.wechatCallback → PaymentCallbackController.readRequestBody → PaymentService.handleCallback → 等 36 个方法 | — | — | 内存写 | 3 |
| 28 | `POST /api/payment/callback/alipay` | `PaymentCallbackController.alipayCallback` | PaymentCallbackController.alipayCallback → PaymentCallbackController.buildCallbackData → PaymentService.handleCallback → 等 36 个方法 | — | — | 内存写 | 3 |
| 29 | `POST /api/payment/callback/unionpay` | `PaymentCallbackController.unionpayCallback` | PaymentCallbackController.unionpayCallback → PaymentCallbackController.buildCallbackData → PaymentService.handleCallback → 等 36 个方法 | — | — | 内存写 | 3 |
| 30 | `POST /api/payment/callback/applepay` | `PaymentCallbackController.applepayCallback` | PaymentCallbackController.applepayCallback → PaymentService.handleCallback → PaymentService.getAdapter → 等 35 个方法 | — | — | 内存写 | 3 |
| 31 | `POST /api/payment/callback/googlepay` | `PaymentCallbackController.googlepayCallback` | PaymentCallbackController.googlepayCallback → PaymentService.handleCallback → PaymentService.getAdapter → 等 35 个方法 | — | — | 内存写 | 3 |
| 32 | `POST /api/payment/create` | `PaymentController.createPayment` | PaymentController.createPayment → PaymentService.createPayment → PaymentService.getAdapter → 等 49 个方法 | — | — | 外部调用 | 3 |
| 33 | `GET /api/payment/query` | `PaymentController.queryPayment` | PaymentController.queryPayment → PaymentService.queryPayment → PaymentService.getAdapter → 等 34 个方法 | — | — | 外部调用 | 3 |
| 34 | `POST /api/payment/refund` | `PaymentController.refund` | PaymentController.refund → PaymentService.refund → PaymentService.getAdapter → 等 29 个方法 | — | — | 外部调用 | 3 |
| 35 | `POST /api/payment/close` | `PaymentController.closePayment` | PaymentController.closePayment → PaymentService.closePayment → PaymentService.getAdapter → 等 28 个方法 | — | — | 外部调用 | 3 |
| 36 | `GET /api/payment/methods` | `PaymentController.getEnabledPaymentMethods` | PaymentController.getEnabledPaymentMethods → PaymentService.getEnabledPaymentMethods → ApplePayAdapter.getPaymentMethod → 等 9 个方法 | — | — | — | 2 |

## 4. 逐接口调用链明细

### 1. `GET /api/map/geocoding` — 地理编码：将地址转换为经纬度坐标

- **接口标识**：`GET /api/map/geocoding`（Controller：`MapController.geocoding`，`src/main/java/com/petshop/controller/MapController.java:23`；方法头行 `25`）
- **模块/用途**：`integration`；地理编码：将地址转换为经纬度坐标
- **返回类型**：`ApiResponse<MapResult.GeocodingResult>`

**主要调用链**

- `MapController.geocoding`（`src/main/java/com/petshop/controller/MapController.java:25`）
  - `MapService.geocoding`（`src/main/java/com/petshop/integration/map/MapService.java:47`）
    - `BaiduMapAdapter.geocoding`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:31`）
    - `AmapAdapter.geocoding`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:31`）
    - `MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:31`）
      - `MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:35`）
        - `BaiduMapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:282`）
        - `AmapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:283`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：BaiduMapAdapter.geocoding:42 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapC…；AmapAdapter.geocoding:41 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfi…
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`MapService.geocoding`：读缓存 `@Cacheable(value = "mapGeocoding", key = "#address", unless = "#result == null || !#result.success")`（命中直接返回，未命中执行方法并写缓存）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：BaiduMapAdapter.geocoding:42 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/geocoding/v3/") .queryParam("ak", mapConfig.getBaidu().getAk()) .queryParam(…；AmapAdapter.geocoding:41 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/geocode/geo") .queryParam("key", mapConfig.getAmap().getKey()) .queryParam("addre…
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `status != 0` 时 → `return MapResult.GeocodingResult.failure("百度地图API错误: " + message)`（BaiduMapAdapter.geocoding:47）；当 `!"1".equals(status)` 时 → `return MapResult.GeocodingResult.failure("高德地图API错误: " + info)`（AmapAdapter.geocoding:46）；当 `adapter == null` 时 → `throw new RuntimeException("未找到地图适配器: " + provider)`（MapService.getAdapter:37）；当 `!adapter.isAvailable()` 时 → `throw new RuntimeException("地图适配器不可用: " + provider)`（MapService.getAdapter:40）。
  - 处理分支规则：当 `level != null` 时 → `geocodingResult.setProvince(result.path("province").asText()); geocodingResult.setCity(result.path("city").asText())`（BaiduMapAdapter.geocoding:63）；当 `geocodes.isArray() && geocodes.size() > 0` 时 → `result.setSuccess(true); result.setAddress(address)`（AmapAdapter.geocoding:53）。
- **关键分支条件**：
  - [拒绝/异常] `BaiduMapAdapter.geocoding:47` `status != 0` → `return MapResult.GeocodingResult.failure("百度地图API错误: " + message)`
  - [分支] `BaiduMapAdapter.geocoding:63` `level != null` → `geocodingResult.setProvince(result.path("province").asText()); geocodingResult.setCity(result.path("city").asText())`
  - [拒绝/异常] `AmapAdapter.geocoding:46` `!"1".equals(status)` → `return MapResult.GeocodingResult.failure("高德地图API错误: " + info)`
  - [分支] `AmapAdapter.geocoding:53` `geocodes.isArray() && geocodes.size() > 0` → `result.setSuccess(true); result.setAddress(address)`
  - [拒绝/异常] `MapService.getAdapter:37` `adapter == null` → `throw new RuntimeException("未找到地图适配器: " + provider)`
  - [拒绝/异常] `MapService.getAdapter:40` `!adapter.isAvailable()` → `throw new RuntimeException("地图适配器不可用: " + provider)`
- **异常触发条件**：
  - `MapService.getAdapter:38` 抛出 `RuntimeException`：`throw new RuntimeException("未找到地图适配器: " + provider)`
  - `MapService.getAdapter:41` 抛出 `RuntimeException`：`throw new RuntimeException("地图适配器不可用: " + provider)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - BaiduMapAdapter.geocoding:42 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/geocoding/v3/") .queryParam("ak", mapConfig.ge…
  - AmapAdapter.geocoding:41 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/geocode/geo") .queryParam("key", mapConfig.getAmap(…
  - 缓存副作用：`MapService.geocoding`：读缓存 `@Cacheable(value = "mapGeocoding", key = "#address", unless = "#result == null || !#result.success")`（命中直接返回，未命中执行方法并写缓存）
- **幂等处理**：查询接口，无本地写入；外部只读/HTTP GET 重试通常幂等，但外部计费、限流或非 GET 请求的幂等性待确认
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；存在外部查询/HTTP 调用，重复调用可能触发外部计费/限流，但一般不改变本地状态（外部副作用待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 27 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MapResult.GeocodingResult result = mapService.geocoding(address);
        return ApiResponse.success(result);
```

`MapService.geocoding`（`src/main/java/com/petshop/integration/map/MapService.java:47`；方法体共 5 行）：

```java
        try {
            return getAdapter().geocoding(address);
        } catch (Exception e) {
            return MapResult.GeocodingResult.failure("地理编码失败: " + e.getMessage());
        }
```

`BaiduMapAdapter.geocoding`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:31`；方法体共 41 行）：

```java
        try {
            String url = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/geocoding/v3/")
                .queryParam("ak", mapConfig.getBaidu().getAk())
                .queryParam("address", address)
                .queryParam("output", "json")
                .queryParam("ret_coordtype", "gcj02ll")
                .build()
                .toUriString();

            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
            int status = root.path("status").asInt();

            if (status != 0) {
                String message = root.path("message").asText();
    // …（已截断，共 41 行，其余见源码）
```

`AmapAdapter.geocoding`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:31`；方法体共 42 行）：

```java
        try {
            String url = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/geocode/geo")
                .queryParam("key", mapConfig.getAmap().getKey())
                .queryParam("address", address)
                .queryParam("output", "JSON")
                .build()
                .toUriString();

            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
            String status = root.path("status").asText();

            if (!"1".equals(status)) {
                String info = root.path("info").asText();
                return MapResult.GeocodingResult.failure("高德地图API错误: " + info);
    // …（已截断，共 42 行，其余见源码）
```

`MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:31`；方法体共 1 行）：

```java
        return getAdapter(mapConfig.getDefaultProvider());
```

`MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:35`；方法体共 8 行）：

```java
        MapAdapter adapter = adapterMap.get(provider.toLowerCase());
        if (adapter == null) {
            throw new RuntimeException("未找到地图适配器: " + provider);
        }
        if (!adapter.isAvailable()) {
            throw new RuntimeException("地图适配器不可用: " + provider);
        }
        return adapter;
```

`BaiduMapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:282`；方法体共 4 行）：

```java
        return mapConfig.getBaidu() != null
            && mapConfig.getBaidu().isEnabled()
            && mapConfig.getBaidu().getAk() != null
            && !mapConfig.getBaidu().getAk().isEmpty();
```

`AmapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:283`；方法体共 4 行）：

```java
        return mapConfig.getAmap() != null
            && mapConfig.getAmap().isEnabled()
            && mapConfig.getAmap().getKey() != null
            && !mapConfig.getAmap().getKey().isEmpty();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MapService.getAdapter:40 接收者 adapter 静态匹配到多个实现类：BaiduMapAdapter, AmapAdapter；已全部展开，运行时选择待确认；MapService.getAdapter:40 接收者 adapter 静态匹配到多个实现类：BaiduMapAdapter, AmapAdapter；已全部展开，运行时选择待确认
  - 调用链无本地数据库访问：数据来自第三方 HTTP/SDK 响应（外部接口可用性/返回格式待确认）
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 2. `GET /api/map/reverse-geocoding` — 逆地理编码：将经纬度坐标转换为地址

- **接口标识**：`GET /api/map/reverse-geocoding`（Controller：`MapController.reverseGeocoding`，`src/main/java/com/petshop/controller/MapController.java:30`；方法头行 `32`）
- **模块/用途**：`integration`；逆地理编码：将经纬度坐标转换为地址
- **返回类型**：`ApiResponse<MapResult.ReverseGeocodingResult>`

**主要调用链**

- `MapController.reverseGeocoding`（`src/main/java/com/petshop/controller/MapController.java:32`）
  - `MapService.reverseGeocoding`（`src/main/java/com/petshop/integration/map/MapService.java:57`）
    - `BaiduMapAdapter.reverseGeocoding`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:79`）
    - `AmapAdapter.reverseGeocoding`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:80`）
    - `MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:31`）
      - `MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:35`）
        - `BaiduMapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:282`）
        - `AmapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:283`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：BaiduMapAdapter.reverseGeocoding:92 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpU…；AmapAdapter.reverseGeocoding:93 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(m…
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`MapService.reverseGeocoding`：读缓存 `@Cacheable(value = "mapReverseGeocoding", key = "#longitude + ',' + #latitude", unless = "#result == null || !#result.success")`（命中直接返回，未命中执行方法并写缓存）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：BaiduMapAdapter.reverseGeocoding:92 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/reverse_geocoding/v3/") .queryParam("ak", mapConfig.getBaidu().getAk(…；AmapAdapter.reverseGeocoding:93 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/geocode/regeo") .queryParam("key", mapConfig.getAmap().getKey()) .queryPar…
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `status != 0` 时 → `return MapResult.ReverseGeocodingResult.failure("百度地图API错误: " + message)`（BaiduMapAdapter.reverseGeocoding:97）；当 `!"1".equals(status)` 时 → `return MapResult.ReverseGeocodingResult.failure("高德地图API错误: " + info)`（AmapAdapter.reverseGeocoding:98）；当 `adapter == null` 时 → `throw new RuntimeException("未找到地图适配器: " + provider)`（MapService.getAdapter:37）；当 `!adapter.isAvailable()` 时 → `throw new RuntimeException("地图适配器不可用: " + provider)`（MapService.getAdapter:40）。
- **关键分支条件**：
  - [拒绝/异常] `BaiduMapAdapter.reverseGeocoding:97` `status != 0` → `return MapResult.ReverseGeocodingResult.failure("百度地图API错误: " + message)`
  - [拒绝/异常] `AmapAdapter.reverseGeocoding:98` `!"1".equals(status)` → `return MapResult.ReverseGeocodingResult.failure("高德地图API错误: " + info)`
  - [拒绝/异常] `MapService.getAdapter:37` `adapter == null` → `throw new RuntimeException("未找到地图适配器: " + provider)`
  - [拒绝/异常] `MapService.getAdapter:40` `!adapter.isAvailable()` → `throw new RuntimeException("地图适配器不可用: " + provider)`
- **异常触发条件**：
  - `MapService.getAdapter:38` 抛出 `RuntimeException`：`throw new RuntimeException("未找到地图适配器: " + provider)`
  - `MapService.getAdapter:41` 抛出 `RuntimeException`：`throw new RuntimeException("地图适配器不可用: " + provider)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - BaiduMapAdapter.reverseGeocoding:92 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/reverse_geocoding/v3/") .queryParam("ak…
  - AmapAdapter.reverseGeocoding:93 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/geocode/regeo") .queryParam("key", mapConfig…
  - 缓存副作用：`MapService.reverseGeocoding`：读缓存 `@Cacheable(value = "mapReverseGeocoding", key = "#longitude + ',' + #latitude", unless = "#result == null || !#result.success")`（命中直接返回，未命中执行方法并写缓存）
- **幂等处理**：查询接口，无本地写入；外部只读/HTTP GET 重试通常幂等，但外部计费、限流或非 GET 请求的幂等性待确认
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；存在外部查询/HTTP 调用，重复调用可能触发外部计费/限流，但一般不改变本地状态（外部副作用待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 36 行）：`return ApiResponse.success(result);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MapResult.ReverseGeocodingResult result = mapService.reverseGeocoding(longitude, latitude);
        return ApiResponse.success(result);
```

`MapService.reverseGeocoding`（`src/main/java/com/petshop/integration/map/MapService.java:57`；方法体共 5 行）：

```java
        try {
            return getAdapter().reverseGeocoding(longitude, latitude);
        } catch (Exception e) {
            return MapResult.ReverseGeocodingResult.failure("逆地理编码失败: " + e.getMessage());
        }
```

`BaiduMapAdapter.reverseGeocoding`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:79`；方法体共 40 行）：

```java
        try {
            String location = latitude + "," + longitude;
            String url = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/reverse_geocoding/v3/")
                .queryParam("ak", mapConfig.getBaidu().getAk())
                .queryParam("location", location)
                .queryParam("output", "json")
                .queryParam("coordtype", "gcj02ll")
                .queryParam("extensions_poi", "1")
                .build()
                .toUriString();

            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
            int status = root.path("status").asInt();

    // …（已截断，共 40 行，其余见源码）
```

`AmapAdapter.reverseGeocoding`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:80`；方法体共 40 行）：

```java
        try {
            String location = longitude + "," + latitude;
            String url = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/geocode/regeo")
                .queryParam("key", mapConfig.getAmap().getKey())
                .queryParam("location", location)
                .queryParam("output", "JSON")
                .queryParam("radius", "1000")
                .queryParam("extensions", "all")
                .build()
                .toUriString();

            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
            String status = root.path("status").asText();

    // …（已截断，共 40 行，其余见源码）
```

`MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:31`；方法体共 1 行）：

```java
        return getAdapter(mapConfig.getDefaultProvider());
```

`MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:35`；方法体共 8 行）：

```java
        MapAdapter adapter = adapterMap.get(provider.toLowerCase());
        if (adapter == null) {
            throw new RuntimeException("未找到地图适配器: " + provider);
        }
        if (!adapter.isAvailable()) {
            throw new RuntimeException("地图适配器不可用: " + provider);
        }
        return adapter;
```

`BaiduMapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:282`；方法体共 4 行）：

```java
        return mapConfig.getBaidu() != null
            && mapConfig.getBaidu().isEnabled()
            && mapConfig.getBaidu().getAk() != null
            && !mapConfig.getBaidu().getAk().isEmpty();
```

`AmapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:283`；方法体共 4 行）：

```java
        return mapConfig.getAmap() != null
            && mapConfig.getAmap().isEnabled()
            && mapConfig.getAmap().getKey() != null
            && !mapConfig.getAmap().getKey().isEmpty();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MapService.getAdapter:40 接收者 adapter 静态匹配到多个实现类：BaiduMapAdapter, AmapAdapter；已全部展开，运行时选择待确认；MapService.getAdapter:40 接收者 adapter 静态匹配到多个实现类：BaiduMapAdapter, AmapAdapter；已全部展开，运行时选择待确认
  - 调用链无本地数据库访问：数据来自第三方 HTTP/SDK 响应（外部接口可用性/返回格式待确认）
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 3. `POST /api/map/route` — 路线规划：规划两点之间的路线

- **接口标识**：`POST /api/map/route`（Controller：`MapController.planRoute`，`src/main/java/com/petshop/controller/MapController.java:39`；方法头行 `41`）
- **模块/用途**：`integration`；路线规划：规划两点之间的路线
- **返回类型**：`ApiResponse<MapResult.RouteResult>`

**主要调用链**

- `MapController.planRoute`（`src/main/java/com/petshop/controller/MapController.java:41`）
  - `MapService.routePlanning`（`src/main/java/com/petshop/integration/map/MapService.java:66`）
    - `BaiduMapAdapter.routePlanning`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:126`）
    - `AmapAdapter.routePlanning`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:127`）
    - `MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:31`）
      - `MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:35`）
        - `BaiduMapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:282`）
        - `AmapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:283`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：BaiduMapAdapter.routePlanning:141 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl…；AmapAdapter.routePlanning:143 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(map…
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：BaiduMapAdapter.routePlanning:141 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/direction/v2/driving") .queryParam("ak", mapConfig.getBaidu().getAk()) …；AmapAdapter.routePlanning:143 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/direction/driving") .queryParam("key", mapConfig.getAmap().getKey()) .queryP…
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `status != 0` 时 → `return MapResult.RouteResult.failure("百度地图API错误: " + message)`（BaiduMapAdapter.routePlanning:146）；当 `!"1".equals(status)` 时 → `return MapResult.RouteResult.failure("高德地图API错误: " + info)`（AmapAdapter.routePlanning:148）；当 `adapter == null` 时 → `throw new RuntimeException("未找到地图适配器: " + provider)`（MapService.getAdapter:37）；当 `!adapter.isAvailable()` 时 → `throw new RuntimeException("地图适配器不可用: " + provider)`（MapService.getAdapter:40）。
  - 处理分支规则：当 `routes.isArray() && routes.size() > 0` 时 → `routeResult.setSuccess(true); routeResult.setDistance(route.path("distance").asDouble())`（BaiduMapAdapter.routePlanning:155）；当 `stepsNode.isArray()` 时 → `step.setInstruction(stepNode.path("instruction").asText()); step.setRoad(stepNode.path("road").asText())`（BaiduMapAdapter.routePlanning:166）；当 `paths.isArray() && paths.size() > 0` 时 → `result.setSuccess(true); result.setDistance(path.path("distance").asDouble())`（AmapAdapter.routePlanning:157）；当 `stepsNode.isArray()` 时 → `step.setInstruction(stepNode.path("instruction").asText()); step.setRoad(stepNode.path("road").asText())`（AmapAdapter.routePlanning:169）。
- **关键分支条件**：
  - [拒绝/异常] `BaiduMapAdapter.routePlanning:146` `status != 0` → `return MapResult.RouteResult.failure("百度地图API错误: " + message)`
  - [分支] `BaiduMapAdapter.routePlanning:155` `routes.isArray() && routes.size() > 0` → `routeResult.setSuccess(true); routeResult.setDistance(route.path("distance").asDouble())`
  - [分支] `BaiduMapAdapter.routePlanning:166` `stepsNode.isArray()` → `step.setInstruction(stepNode.path("instruction").asText()); step.setRoad(stepNode.path("road").asText())`
  - [拒绝/异常] `AmapAdapter.routePlanning:148` `!"1".equals(status)` → `return MapResult.RouteResult.failure("高德地图API错误: " + info)`
  - [分支] `AmapAdapter.routePlanning:157` `paths.isArray() && paths.size() > 0` → `result.setSuccess(true); result.setDistance(path.path("distance").asDouble())`
  - [分支] `AmapAdapter.routePlanning:169` `stepsNode.isArray()` → `step.setInstruction(stepNode.path("instruction").asText()); step.setRoad(stepNode.path("road").asText())`
  - [拒绝/异常] `MapService.getAdapter:37` `adapter == null` → `throw new RuntimeException("未找到地图适配器: " + provider)`
  - [拒绝/异常] `MapService.getAdapter:40` `!adapter.isAvailable()` → `throw new RuntimeException("地图适配器不可用: " + provider)`
- **异常触发条件**：
  - `MapService.getAdapter:38` 抛出 `RuntimeException`：`throw new RuntimeException("未找到地图适配器: " + provider)`
  - `MapService.getAdapter:41` 抛出 `RuntimeException`：`throw new RuntimeException("地图适配器不可用: " + provider)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - BaiduMapAdapter.routePlanning:141 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/direction/v2/driving") .queryParam("ak", …
  - AmapAdapter.routePlanning:143 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/direction/driving") .queryParam("key", mapConf…
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；但存在外部 HTTP/SDK 调用，若外部接口非幂等且超时重试/重复提交，可能产生重复外部操作（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 43 行）：`return ApiResponse.success(result);`
  - 组装/转换：`BaiduMapAdapter.routePlanning` 存在集合/流式/属性拷贝聚合；`AmapAdapter.routePlanning` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        MapResult.RouteResult result = mapService.routePlanning(request);
        return ApiResponse.success(result);
```

`MapService.routePlanning`（`src/main/java/com/petshop/integration/map/MapService.java:66`；方法体共 5 行）：

```java
        try {
            return getAdapter().routePlanning(request);
        } catch (Exception e) {
            return MapResult.RouteResult.failure("路线规划失败: " + e.getMessage());
        }
```

`BaiduMapAdapter.routePlanning`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:126`；方法体共 57 行）：

```java
        try {
            String origin = request.getOriginLatitude() + "," + request.getOriginLongitude();
            String destination = request.getDestinationLatitude() + "," + request.getDestinationLongitude();

            String url = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/direction/v2/driving")
                .queryParam("ak", mapConfig.getBaidu().getAk())
                .queryParam("origin", origin)
                .queryParam("destination", destination)
                .queryParam("output", "json")
                .queryParam("coord_type", "gcj02")
                .build()
                .toUriString();

            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
    // …（已截断，共 57 行，其余见源码）
```

`AmapAdapter.routePlanning`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:127`；方法体共 60 行）：

```java
        try {
            String origin = request.getOriginLongitude() + "," + request.getOriginLatitude();
            String destination = request.getDestinationLongitude() + "," + request.getDestinationLatitude();

            String url = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/direction/driving")
                .queryParam("key", mapConfig.getAmap().getKey())
                .queryParam("origin", origin)
                .queryParam("destination", destination)
                .queryParam("strategy", request.getStrategy() != null ? request.getStrategy() : "0")
                .queryParam("output", "JSON")
                .queryParam("extensions", "all")
                .build()
                .toUriString();

            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);

    // …（已截断，共 60 行，其余见源码）
```

`MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:31`；方法体共 1 行）：

```java
        return getAdapter(mapConfig.getDefaultProvider());
```

`MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:35`；方法体共 8 行）：

```java
        MapAdapter adapter = adapterMap.get(provider.toLowerCase());
        if (adapter == null) {
            throw new RuntimeException("未找到地图适配器: " + provider);
        }
        if (!adapter.isAvailable()) {
            throw new RuntimeException("地图适配器不可用: " + provider);
        }
        return adapter;
```

`BaiduMapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:282`；方法体共 4 行）：

```java
        return mapConfig.getBaidu() != null
            && mapConfig.getBaidu().isEnabled()
            && mapConfig.getBaidu().getAk() != null
            && !mapConfig.getBaidu().getAk().isEmpty();
```

`AmapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:283`；方法体共 4 行）：

```java
        return mapConfig.getAmap() != null
            && mapConfig.getAmap().isEnabled()
            && mapConfig.getAmap().getKey() != null
            && !mapConfig.getAmap().getKey().isEmpty();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MapService.getAdapter:40 接收者 adapter 静态匹配到多个实现类：BaiduMapAdapter, AmapAdapter；已全部展开，运行时选择待确认；MapService.getAdapter:40 接收者 adapter 静态匹配到多个实现类：BaiduMapAdapter, AmapAdapter；已全部展开，运行时选择待确认
  - 调用链无本地数据库访问：数据来自第三方 HTTP/SDK 响应（外部接口可用性/返回格式待确认）
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 4. `GET /api/map/places` — 地点搜索：搜索附近的地点

- **接口标识**：`GET /api/map/places`（Controller：`MapController.searchPlaces`，`src/main/java/com/petshop/controller/MapController.java:46`；方法头行 `48`）
- **模块/用途**：`integration`；地点搜索：搜索附近的地点
- **返回类型**：`ApiResponse<List<MapResult.PlaceResult>>`

**主要调用链**

- `MapController.searchPlaces`（`src/main/java/com/petshop/controller/MapController.java:48`）
  - `MapService.placeSearch`（`src/main/java/com/petshop/integration/map/MapService.java:75`）
    - `BaiduMapAdapter.placeSearch`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:190`）
    - `AmapAdapter.placeSearch`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:194`）
    - `MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:31`）
      - `MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:35`）
        - `BaiduMapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:282`）
        - `AmapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:283`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：BaiduMapAdapter.placeSearch:215 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = builder.build().toUriString()；AmapAdapter.placeSearch:219 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = builder.build().toUriString()
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：BaiduMapAdapter.placeSearch:215 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = builder.build().toUriString()；AmapAdapter.placeSearch:219 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = builder.build().toUriString()
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `adapter == null` 时 → `throw new RuntimeException("未找到地图适配器: " + provider)`（MapService.getAdapter:37）；当 `!adapter.isAvailable()` 时 → `throw new RuntimeException("地图适配器不可用: " + provider)`（MapService.getAdapter:40）。
  - 处理分支规则：当 `resultsNode.isArray()` 时 → `place.setId(poi.path("uid").asText()); place.setName(poi.path("name").asText())`（BaiduMapAdapter.placeSearch:229）；当 `!location.isMissingNode()` 时 → `place.setLongitude(location.path("lng").asDouble()); place.setLatitude(location.path("lat").asDouble())`（BaiduMapAdapter.placeSearch:238）；当 `poi.has("detail_info")` 时 → `place.setDistance(detailInfo.path("distance").asDouble()); place.setType(detailInfo.path("type").asText())`（BaiduMapAdapter.placeSearch:243）；当 `pois.isArray()` 时 → `place.setId(poi.path("id").asText()); place.setName(poi.path("name").asText())`（AmapAdapter.placeSearch:233）；当 `!location.isEmpty()` 时 → `place.setLongitude(Double.parseDouble(coords[0])); place.setLatitude(Double.parseDouble(coords[1]))`（AmapAdapter.placeSearch:246）。
- **关键分支条件**：
  - [分支] `BaiduMapAdapter.placeSearch:200` `request.getTypes() != null` → `builder.queryParam("tag", request.getTypes())`
  - [分支] `BaiduMapAdapter.placeSearch:204` `request.getLongitude() != null && request.getLatitude() != null` → `String location = request.getLatitude() + "," + request.getLongitude(); builder.queryParam("location", location)`
  - [分支] `BaiduMapAdapter.placeSearch:207` `request.getRadius() != null` → `builder.queryParam("radius", request.getRadius())`
  - [分支] `BaiduMapAdapter.placeSearch:220` `status != 0` → `return List.of()`
  - [分支] `BaiduMapAdapter.placeSearch:229` `resultsNode.isArray()` → `place.setId(poi.path("uid").asText()); place.setName(poi.path("name").asText())`
  - [分支] `BaiduMapAdapter.placeSearch:238` `!location.isMissingNode()` → `place.setLongitude(location.path("lng").asDouble()); place.setLatitude(location.path("lat").asDouble())`
  - [分支] `BaiduMapAdapter.placeSearch:243` `poi.has("detail_info")` → `place.setDistance(detailInfo.path("distance").asDouble()); place.setType(detailInfo.path("type").asText())`
  - [分支] `AmapAdapter.placeSearch:204` `request.getTypes() != null` → `builder.queryParam("types", request.getTypes())`
  - [分支] `AmapAdapter.placeSearch:208` `request.getLongitude() != null && request.getLatitude() != null` → `String location = request.getLongitude() + "," + request.getLatitude(); builder.queryParam("location", location)`
  - [分支] `AmapAdapter.placeSearch:211` `request.getRadius() != null` → `builder.queryParam("radius", request.getRadius())`
  - [分支] `AmapAdapter.placeSearch:224` `!"1".equals(status)` → `return List.of()`
  - [分支] `AmapAdapter.placeSearch:233` `pois.isArray()` → `place.setId(poi.path("id").asText()); place.setName(poi.path("name").asText())`
  - [分支] `AmapAdapter.placeSearch:246` `!location.isEmpty()` → `place.setLongitude(Double.parseDouble(coords[0])); place.setLatitude(Double.parseDouble(coords[1]))`
  - [拒绝/异常] `MapService.getAdapter:37` `adapter == null` → `throw new RuntimeException("未找到地图适配器: " + provider)`
  - [拒绝/异常] `MapService.getAdapter:40` `!adapter.isAvailable()` → `throw new RuntimeException("地图适配器不可用: " + provider)`
- **异常触发条件**：
  - `MapService.getAdapter:38` 抛出 `RuntimeException`：`throw new RuntimeException("未找到地图适配器: " + provider)`
  - `MapService.getAdapter:41` 抛出 `RuntimeException`：`throw new RuntimeException("地图适配器不可用: " + provider)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - BaiduMapAdapter.placeSearch:215 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = builder.build().toUriString()
  - AmapAdapter.placeSearch:219 外部类型 RestTemplate 调用 `restTemplate.getForEntity(url, String.class)`；URL/地址来源：url = builder.build().toUriString()
- **幂等处理**：查询接口，无本地写入；外部只读/HTTP GET 重试通常幂等，但外部计费、限流或非 GET 请求的幂等性待确认
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；存在外部查询/HTTP 调用，重复调用可能触发外部计费/限流，但一般不改变本地状态（外部副作用待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 67 行）：`return ApiResponse.success(results);`
  - 组装/转换：`BaiduMapAdapter.placeSearch` 存在集合/流式/属性拷贝聚合；`AmapAdapter.placeSearch` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        MapRequest.PlaceSearchRequest request = new MapRequest.PlaceSearchRequest();
        request.setKeywords(keywords);
        request.setTypes(types);
        request.setLongitude(longitude);
        request.setLatitude(latitude);
        request.setRadius(radius);
        request.setPageSize(pageSize);
        request.setPageNum(pageNum);

        List<MapResult.PlaceResult> results = mapService.placeSearch(request);
        return ApiResponse.success(results);
```

`MapService.placeSearch`（`src/main/java/com/petshop/integration/map/MapService.java:75`；方法体共 5 行）：

```java
        try {
            return getAdapter().placeSearch(request);
        } catch (Exception e) {
            return List.of();
        }
```

`BaiduMapAdapter.placeSearch`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:190`；方法体共 66 行）：

```java
        try {
            UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(mapConfig.getBaidu().getBaseUrl() + "/place/v2/search")
                .queryParam("ak", mapConfig.getBaidu().getAk())
                .queryParam("query", request.getKeywords())
                .queryParam("output", "json")
                .queryParam("page_size", request.getPageSize())
                .queryParam("page_num", request.getPageNum() - 1)
                .queryParam("coord_type", 2);

            if (request.getTypes() != null) {
                builder.queryParam("tag", request.getTypes());
            }

            if (request.getLongitude() != null && request.getLatitude() != null) {
                String location = request.getLatitude() + "," + request.getLongitude();
                builder.queryParam("location", location);
    // …（已截断，共 66 行，其余见源码）
```

`AmapAdapter.placeSearch`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:194`；方法体共 63 行）：

```java
        try {
            UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(mapConfig.getAmap().getBaseUrl() + "/place/text")
                .queryParam("key", mapConfig.getAmap().getKey())
                .queryParam("keywords", request.getKeywords())
                .queryParam("output", "JSON")
                .queryParam("offset", request.getPageSize())
                .queryParam("page", request.getPageNum())
                .queryParam("extensions", "all");

            if (request.getTypes() != null) {
                builder.queryParam("types", request.getTypes());
            }

            if (request.getLongitude() != null && request.getLatitude() != null) {
                String location = request.getLongitude() + "," + request.getLatitude();
                builder.queryParam("location", location);
    // …（已截断，共 63 行，其余见源码）
```

`MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:31`；方法体共 1 行）：

```java
        return getAdapter(mapConfig.getDefaultProvider());
```

`MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:35`；方法体共 8 行）：

```java
        MapAdapter adapter = adapterMap.get(provider.toLowerCase());
        if (adapter == null) {
            throw new RuntimeException("未找到地图适配器: " + provider);
        }
        if (!adapter.isAvailable()) {
            throw new RuntimeException("地图适配器不可用: " + provider);
        }
        return adapter;
```

`BaiduMapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:282`；方法体共 4 行）：

```java
        return mapConfig.getBaidu() != null
            && mapConfig.getBaidu().isEnabled()
            && mapConfig.getBaidu().getAk() != null
            && !mapConfig.getBaidu().getAk().isEmpty();
```

`AmapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:283`；方法体共 4 行）：

```java
        return mapConfig.getAmap() != null
            && mapConfig.getAmap().isEnabled()
            && mapConfig.getAmap().getKey() != null
            && !mapConfig.getAmap().getKey().isEmpty();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MapService.getAdapter:40 接收者 adapter 静态匹配到多个实现类：BaiduMapAdapter, AmapAdapter；已全部展开，运行时选择待确认；MapService.getAdapter:40 接收者 adapter 静态匹配到多个实现类：BaiduMapAdapter, AmapAdapter；已全部展开，运行时选择待确认
  - 调用链无本地数据库访问：数据来自第三方 HTTP/SDK 响应（外部接口可用性/返回格式待确认）
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 5. `GET /api/map/navigation-url` — 获取导航URL：生成导航链接

- **接口标识**：`GET /api/map/navigation-url`（Controller：`MapController.getNavigationUrl`，`src/main/java/com/petshop/controller/MapController.java:70`；方法头行 `72`）
- **模块/用途**：`integration`；获取导航URL：生成导航链接
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `MapController.getNavigationUrl`（`src/main/java/com/petshop/controller/MapController.java:72`）
  - `MapService.getNavigationUrl`（`src/main/java/com/petshop/integration/map/MapService.java:84`）
    - `BaiduMapAdapter.getNavigationUrl`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:263`）
    - `AmapAdapter.getNavigationUrl`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:264`）
    - `MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:31`）
      - `MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:35`）
        - `BaiduMapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:282`）
        - `AmapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:283`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `adapter == null` 时 → `throw new RuntimeException("未找到地图适配器: " + provider)`（MapService.getAdapter:37）；当 `!adapter.isAvailable()` 时 → `throw new RuntimeException("地图适配器不可用: " + provider)`（MapService.getAdapter:40）。
- **关键分支条件**：
  - [分支] `BaiduMapAdapter.getNavigationUrl:266` `"walking".equalsIgnoreCase(mode)` → `navigationMode = "walking"`
  - [分支] `BaiduMapAdapter.getNavigationUrl:268` `"transit".equalsIgnoreCase(mode)` → `navigationMode = "transit"`
  - [分支] `AmapAdapter.getNavigationUrl:267` `"walking".equalsIgnoreCase(mode)` → `navigationMode = "1"`
  - [分支] `AmapAdapter.getNavigationUrl:269` `"transit".equalsIgnoreCase(mode)` → `navigationMode = "2"`
  - [拒绝/异常] `MapService.getAdapter:37` `adapter == null` → `throw new RuntimeException("未找到地图适配器: " + provider)`
  - [拒绝/异常] `MapService.getAdapter:40` `!adapter.isAvailable()` → `throw new RuntimeException("地图适配器不可用: " + provider)`
- **异常触发条件**：
  - `MapService.getAdapter:38` 抛出 `RuntimeException`：`throw new RuntimeException("未找到地图适配器: " + provider)`
  - `MapService.getAdapter:41` 抛出 `RuntimeException`：`throw new RuntimeException("地图适配器不可用: " + provider)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 80 行）：`return ApiResponse.success(url);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String url = mapService.getNavigationUrl(originLng, originLat, destLng, destLat, mode);
        return ApiResponse.success(url);
```

`MapService.getNavigationUrl`（`src/main/java/com/petshop/integration/map/MapService.java:84`；方法体共 5 行）：

```java
        try {
            return getAdapter().getNavigationUrl(originLng, originLat, destLng, destLat, mode);
        } catch (Exception e) {
            return "";
        }
```

`BaiduMapAdapter.getNavigationUrl`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:263`；方法体共 9 行）：

```java
        String navigationMode = "driving";
        if ("walking".equalsIgnoreCase(mode)) {
            navigationMode = "walking";
        } else if ("transit".equalsIgnoreCase(mode)) {
            navigationMode = "transit";
        }

        return String.format("baidumap://map/direction?origin=%f,%f&destination=%f,%f&mode=%s&coord_type=gcj02&src=petshop",
            originLat, originLng, destLat, destLng, navigationMode);
```

`AmapAdapter.getNavigationUrl`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:264`；方法体共 9 行）：

```java
        String navigationMode = "0";
        if ("walking".equalsIgnoreCase(mode)) {
            navigationMode = "1";
        } else if ("transit".equalsIgnoreCase(mode)) {
            navigationMode = "2";
        }

        return String.format("androidamap://route?sourceApplication=petshop&slat=%f&slon=%f&sname=起点&dlat=%f&dlon=%f&dname=终点&dev=0&t=%s",
            originLat, originLng, destLat, destLng, navigationMode);
```

`MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:31`；方法体共 1 行）：

```java
        return getAdapter(mapConfig.getDefaultProvider());
```

`MapService.getAdapter`（`src/main/java/com/petshop/integration/map/MapService.java:35`；方法体共 8 行）：

```java
        MapAdapter adapter = adapterMap.get(provider.toLowerCase());
        if (adapter == null) {
            throw new RuntimeException("未找到地图适配器: " + provider);
        }
        if (!adapter.isAvailable()) {
            throw new RuntimeException("地图适配器不可用: " + provider);
        }
        return adapter;
```

`BaiduMapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:282`；方法体共 4 行）：

```java
        return mapConfig.getBaidu() != null
            && mapConfig.getBaidu().isEnabled()
            && mapConfig.getBaidu().getAk() != null
            && !mapConfig.getBaidu().getAk().isEmpty();
```

`AmapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:283`；方法体共 4 行）：

```java
        return mapConfig.getAmap() != null
            && mapConfig.getAmap().isEnabled()
            && mapConfig.getAmap().getKey() != null
            && !mapConfig.getAmap().getKey().isEmpty();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 2 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MapService.getAdapter:40 接收者 adapter 静态匹配到多个实现类：BaiduMapAdapter, AmapAdapter；已全部展开，运行时选择待确认；MapService.getAdapter:40 接收者 adapter 静态匹配到多个实现类：BaiduMapAdapter, AmapAdapter；已全部展开，运行时选择待确认
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 6. `GET /api/map/provider-status` — 获取地图服务商状态：查看各地图服务商的可用状态

- **接口标识**：`GET /api/map/provider-status`（Controller：`MapController.getProviderStatus`，`src/main/java/com/petshop/controller/MapController.java:83`；方法头行 `85`）
- **模块/用途**：`integration`；获取地图服务商状态：查看各地图服务商的可用状态
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MapController.getProviderStatus`（`src/main/java/com/petshop/controller/MapController.java:85`）
  - `MapService.getProviderStatus`（`src/main/java/com/petshop/integration/map/MapService.java:99`）
    - `BaiduMapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:282`）
    - `AmapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:283`）
    - `BaiduMapAdapter.getProviderName`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:277`）
    - `AmapAdapter.getProviderName`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:278`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 87 行）：`return ApiResponse.success(status);`
  - 组装/转换：`MapService.getProviderStatus` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> status = mapService.getProviderStatus();
        return ApiResponse.success(status);
```

`MapService.getProviderStatus`（`src/main/java/com/petshop/integration/map/MapService.java:99`；方法体共 8 行）：

```java
        Map<String, Object> status = new HashMap<>();
        adapterMap.forEach((name, adapter) -> {
            Map<String, Object> providerStatus = new HashMap<>();
            providerStatus.put("available", adapter.isAvailable());
            providerStatus.put("name", adapter.getProviderName());
            status.put(name, providerStatus);
        });
        return status;
```

`BaiduMapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/BaiduMapAdapter.java:282`；方法体共 4 行）：

```java
        return mapConfig.getBaidu() != null
            && mapConfig.getBaidu().isEnabled()
            && mapConfig.getBaidu().getAk() != null
            && !mapConfig.getBaidu().getAk().isEmpty();
```

`AmapAdapter.isAvailable`（`src/main/java/com/petshop/integration/map/AmapAdapter.java:283`；方法体共 4 行）：

```java
        return mapConfig.getAmap() != null
            && mapConfig.getAmap().isEnabled()
            && mapConfig.getAmap().getKey() != null
            && !mapConfig.getAmap().getKey().isEmpty();
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 4 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：MapService.getProviderStatus:103 接收者 adapter 静态匹配到多个实现类：BaiduMapAdapter, AmapAdapter；已全部展开，运行时选择待确认；MapService.getProviderStatus:103 接收者 adapter 静态匹配到多个实现类：BaiduMapAdapter, AmapAdapter；已全部展开，运行时选择待确认；MapService.getProviderStatus:104 接收者 adapter 静态匹配到多个实现类：BaiduMap…
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 7. `DELETE /api/map/cache` — 清除地图缓存：清除地图相关的缓存数据

- **接口标识**：`DELETE /api/map/cache`（Controller：`MapController.clearCache`，`src/main/java/com/petshop/controller/MapController.java:90`；方法头行 `92`）
- **模块/用途**：`integration`；清除地图缓存：清除地图相关的缓存数据
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `MapController.clearCache`（`src/main/java/com/petshop/controller/MapController.java:92`）
  - `MapService.clearCache`（`src/main/java/com/petshop/integration/map/MapService.java:95`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：`MapService.clearCache`：清除缓存 `@CacheEvict(value = {"mapGeocoding", "mapReverseGeocoding"}, allEntries = true)`
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`MapService.clearCache`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 缓存副作用：`MapService.clearCache`：清除缓存 `@CacheEvict(value = {"mapGeocoding", "mapReverseGeocoding"}, allEntries = true)`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        mapService.clearCache();
        return ApiResponse.success(null);
```

`MapService.clearCache`（`src/main/java/com/petshop/integration/map/MapService.java:95`；方法体共 0 行）：

```java

```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（MapService.clearCache），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则
  - 缓存实现：项目同时存在 Caffeine CacheManager(@Primary) 与 Redis CacheManager；@Cache* 默认落到 @Primary Caffeine 本地缓存（需运行确认），多实例部署时本地缓存一致性待确认

### 8. `POST /api/v1/integration/logistics/order` — 创建物流订单：向第三方物流服务商创建物流订单

- **接口标识**：`POST /api/v1/integration/logistics/order`（Controller：`ThirdPartyIntegrationController.createLogisticsOrder`，`src/main/java/com/petshop/controller/ThirdPartyIntegrationController.java:27`；方法头行 `29`）
- **模块/用途**：`integration`；创建物流订单：向第三方物流服务商创建物流订单
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ThirdPartyIntegrationController.createLogisticsOrder`（`src/main/java/com/petshop/controller/ThirdPartyIntegrationController.java:29`）
  - `ThirdPartyIntegrationServiceImpl.createLogisticsOrder`（`src/main/java/com/petshop/service/impl/ThirdPartyIntegrationServiceImpl.java:20`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ThirdPartyIntegrationController.createLogisticsOrder` → `ThirdPartyIntegrationServiceImpl.createLogisticsOrder` [遗留核心业务]（ThirdPartyIntegrationController:32）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ThirdPartyIntegrationServiceImpl.createLogisticsOrder`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ThirdPartyIntegrationController.createLogisticsOrder:36` 错误返回：`return ApiResponse.error(500, "创建物流订单失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 33 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 36 行）：`return ApiResponse.error(500, "创建物流订单失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> result = thirdPartyIntegrationService.createLogisticsOrder(request);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "创建物流订单失败: " + e.getMessage());
        }
```

`ThirdPartyIntegrationServiceImpl.createLogisticsOrder`（`src/main/java/com/petshop/service/impl/ThirdPartyIntegrationServiceImpl.java:20`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ThirdPartyIntegrationServiceImpl.createLogisticsOrder），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 9. `GET /api/v1/integration/logistics/tracking/{orderNo}` — 获取物流追踪：根据订单号获取物流追踪信息

- **接口标识**：`GET /api/v1/integration/logistics/tracking/{orderNo}`（Controller：`ThirdPartyIntegrationController.getLogisticsTracking`，`src/main/java/com/petshop/controller/ThirdPartyIntegrationController.java:40`；方法头行 `42`）
- **模块/用途**：`integration`；获取物流追踪：根据订单号获取物流追踪信息
- **返回类型**：`ApiResponse<LogisticsTrackingResponse>`

**主要调用链**

- `ThirdPartyIntegrationController.getLogisticsTracking`（`src/main/java/com/petshop/controller/ThirdPartyIntegrationController.java:42`）
  - `ThirdPartyIntegrationServiceImpl.getLogisticsTracking`（`src/main/java/com/petshop/service/impl/ThirdPartyIntegrationServiceImpl.java:25`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ThirdPartyIntegrationController.getLogisticsTracking` → `ThirdPartyIntegrationServiceImpl.getLogisticsTracking` [遗留核心业务]（ThirdPartyIntegrationController:45）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ThirdPartyIntegrationServiceImpl.getLogisticsTracking`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ThirdPartyIntegrationController.getLogisticsTracking:49` 错误返回：`return ApiResponse.error(500, "获取物流追踪失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 46 行）：`return ApiResponse.success(response);`
  - Controller 返回（第 49 行）：`return ApiResponse.error(500, "获取物流追踪失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            LogisticsTrackingResponse response = thirdPartyIntegrationService.getLogisticsTracking(orderNo);
            return ApiResponse.success(response);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取物流追踪失败: " + e.getMessage());
        }
```

`ThirdPartyIntegrationServiceImpl.getLogisticsTracking`（`src/main/java/com/petshop/service/impl/ThirdPartyIntegrationServiceImpl.java:25`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ThirdPartyIntegrationServiceImpl.getLogisticsTracking），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 10. `POST /api/v1/integration/saas/sync/{integrationId}` — 同步SaaS数据：触发SaaS服务数据同步

- **接口标识**：`POST /api/v1/integration/saas/sync/{integrationId}`（Controller：`ThirdPartyIntegrationController.syncSaaSData`，`src/main/java/com/petshop/controller/ThirdPartyIntegrationController.java:53`；方法头行 `55`）
- **模块/用途**：`integration`；同步SaaS数据：触发SaaS服务数据同步
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ThirdPartyIntegrationController.syncSaaSData`（`src/main/java/com/petshop/controller/ThirdPartyIntegrationController.java:55`）
  - `ThirdPartyIntegrationServiceImpl.syncSaaSData`（`src/main/java/com/petshop/service/impl/ThirdPartyIntegrationServiceImpl.java:30`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ThirdPartyIntegrationController.syncSaaSData` → `ThirdPartyIntegrationServiceImpl.syncSaaSData` [遗留核心业务]（ThirdPartyIntegrationController:58）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ThirdPartyIntegrationServiceImpl.syncSaaSData`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ThirdPartyIntegrationController.syncSaaSData:62` 错误返回：`return ApiResponse.error(500, "同步SaaS数据失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 59 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 62 行）：`return ApiResponse.error(500, "同步SaaS数据失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> result = thirdPartyIntegrationService.syncSaaSData(integrationId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "同步SaaS数据失败: " + e.getMessage());
        }
```

`ThirdPartyIntegrationServiceImpl.syncSaaSData`（`src/main/java/com/petshop/service/impl/ThirdPartyIntegrationServiceImpl.java:30`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ThirdPartyIntegrationServiceImpl.syncSaaSData），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 11. `POST /api/v1/integration/device/data` — 接收设备数据：接收硬件设备上报的数据

- **接口标识**：`POST /api/v1/integration/device/data`（Controller：`ThirdPartyIntegrationController.receiveDeviceData`，`src/main/java/com/petshop/controller/ThirdPartyIntegrationController.java:66`；方法头行 `68`）
- **模块/用途**：`integration`；接收设备数据：接收硬件设备上报的数据
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ThirdPartyIntegrationController.receiveDeviceData`（`src/main/java/com/petshop/controller/ThirdPartyIntegrationController.java:68`）
  - `ThirdPartyIntegrationServiceImpl.receiveDeviceData`（`src/main/java/com/petshop/service/impl/ThirdPartyIntegrationServiceImpl.java:35`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ThirdPartyIntegrationController.receiveDeviceData` → `ThirdPartyIntegrationServiceImpl.receiveDeviceData` [遗留核心业务]（ThirdPartyIntegrationController:71）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ThirdPartyIntegrationServiceImpl.receiveDeviceData`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ThirdPartyIntegrationController.receiveDeviceData:75` 错误返回：`return ApiResponse.error(500, "接收设备数据失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 72 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 75 行）：`return ApiResponse.error(500, "接收设备数据失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> result = thirdPartyIntegrationService.receiveDeviceData(request);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "接收设备数据失败: " + e.getMessage());
        }
```

`ThirdPartyIntegrationServiceImpl.receiveDeviceData`（`src/main/java/com/petshop/service/impl/ThirdPartyIntegrationServiceImpl.java:35`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ThirdPartyIntegrationServiceImpl.receiveDeviceData），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 12. `GET /api/v1/integration/device/{deviceId}/status` — 获取设备状态：获取硬件设备的当前状态

- **接口标识**：`GET /api/v1/integration/device/{deviceId}/status`（Controller：`ThirdPartyIntegrationController.getDeviceStatus`，`src/main/java/com/petshop/controller/ThirdPartyIntegrationController.java:79`；方法头行 `81`）
- **模块/用途**：`integration`；获取设备状态：获取硬件设备的当前状态
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `ThirdPartyIntegrationController.getDeviceStatus`（`src/main/java/com/petshop/controller/ThirdPartyIntegrationController.java:81`）
  - `ThirdPartyIntegrationServiceImpl.getDeviceStatus`（`src/main/java/com/petshop/service/impl/ThirdPartyIntegrationServiceImpl.java:40`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ThirdPartyIntegrationController.getDeviceStatus` → `ThirdPartyIntegrationServiceImpl.getDeviceStatus` [遗留核心业务]（ThirdPartyIntegrationController:84）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ThirdPartyIntegrationServiceImpl.getDeviceStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ThirdPartyIntegrationController.getDeviceStatus:88` 错误返回：`return ApiResponse.error(500, "获取设备状态失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 85 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 88 行）：`return ApiResponse.error(500, "获取设备状态失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> result = thirdPartyIntegrationService.getDeviceStatus(deviceId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取设备状态失败: " + e.getMessage());
        }
```

`ThirdPartyIntegrationServiceImpl.getDeviceStatus`（`src/main/java/com/petshop/service/impl/ThirdPartyIntegrationServiceImpl.java:40`；方法体共 1 行）：

```java
        return Map.of();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（ThirdPartyIntegrationServiceImpl.getDeviceStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 13. `POST /api/integration/tool/execute` — 执行工具操作：执行指定工具的操作

- **接口标识**：`POST /api/integration/tool/execute`（Controller：`ToolIntegrationController.executeTool`，`src/main/java/com/petshop/controller/ToolIntegrationController.java:28`；方法头行 `30`）
- **模块/用途**：`integration`；执行工具操作：执行指定工具的操作
- **返回类型**：`ResponseEntity<ApiResponse<ToolResult>>`

**主要调用链**

- `ToolIntegrationController.executeTool`（`src/main/java/com/petshop/controller/ToolIntegrationController.java:30`）
  - `ToolIntegrationController.getCurrentUserId`（`src/main/java/com/petshop/controller/ToolIntegrationController.java:132`）
  - `ToolService.executeTool`（`src/main/java/com/petshop/integration/tool/ToolService.java:33`）
    - `ToolConfig.isToolEnabled`（`src/main/java/com/petshop/integration/tool/ToolConfig.java:59`）
    - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`）
      - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:44`）
    - `ToolService.findAdapter`（`src/main/java/com/petshop/integration/tool/ToolService.java:92`）
    - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
    - `DocCollaborationAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:31`）
    - `VideoEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:33`）
    - `OnlineEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:31`）
    - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
    - `DocCollaborationAdapter.validate`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:70`）
      - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.validateCreateSessionRequest`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:552`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`）
      - `DocCollaborationAdapter.validateJoinLeaveRequest`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:561`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `DocCollaborationAdapter.validateContentRequest`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:570`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `DocCollaborationAdapter.validatePermissionRequest`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:579`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `DocCollaborationAdapter.validateSessionRequest`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:588`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
    - `VideoEditorAdapter.validate`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:78`）
      - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `VideoEditorAdapter.validateUploadRequest`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:718`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `VideoEditorAdapter.validateCreateProjectRequest`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:727`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `VideoEditorAdapter.validateEditRequest`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:736`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `VideoEditorAdapter.validateExportRequest`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:745`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `VideoEditorAdapter.validateProjectRequest`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:754`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `VideoEditorAdapter.validateShareRequest`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:763`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
    - `OnlineEditorAdapter.validate`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:66`）
      - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `OnlineEditorAdapter.validateCreateRequest`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:415`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `OnlineEditorAdapter.validateEditRequest`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:424`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `OnlineEditorAdapter.validateHistoryRequest`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:433`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `OnlineEditorAdapter.validateSaveRequest`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:442`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `OnlineEditorAdapter.validateCloseRequest`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:451`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
    - `DocCollaborationAdapter.execute`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:36`）
      - `DocCollaborationAdapter.createSession`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:115`）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`）
          - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.joinSession`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:166`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.leaveSession`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:218`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.updateContent`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:259`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.getContent`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:315`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.setPermission`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:341`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.getPermissions`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:395`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.syncState`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:419`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.getParticipants`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:452`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
- …（调用树节点超过 110 个，已截断；完整方法清单见接口明细中的“已追踪方法”）

- **可能产生的副作用**：未发生数据库写入；修改进程内内存集合：DocCollaborationAdapter.sessions（Map<String, CollaborationSession>）、VideoEditorAdapter.projects（Map<String, VideoProject>）、VideoEditorAdapter.tasks（Map<String, VideoTask>）、VideoEditorAdapter.historyMap（Map<String, List<VideoEditHistory>>）
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ToolIntegrationController.executeTool` → `ToolIntegrationController.getCurrentUserId` [遗留核心业务]（ToolIntegrationController:36）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 数据存储为进程内内存集合：`DocCollaborationAdapter.sessions（Map<String, CollaborationSession>）`、`VideoEditorAdapter.projects（Map<String, VideoProject>）`、`VideoEditorAdapter.tasks（Map<String, VideoTask>）`、`VideoEditorAdapter.historyMap（Map<String, List<VideoEditHistory>>）`、`OnlineEditorAdapter.sessions（Map<String, EditSession>）`。数据不落数据库，应用重启丢失、多实例数据不一致；并发写取决于容器与业务同步。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `else（前面条件均不满足）` 时 → `return ResponseEntity.ok(ApiResponse.error(`（ToolIntegrationController.executeTool:44）；当 `!toolConfig.isToolEnabled(toolType)` 时 → `return ToolResult.failure(request.getRequestId(),`（ToolService.executeTool:36）；当 `adapter == null` 时 → `return ToolResult.failure(request.getRequestId(),`（ToolService.executeTool:43）；当 `!adapter.isAvailable()` 时 → `return ToolResult.failure(request.getRequestId(),`（ToolService.executeTool:49）；当 `operation == null || operation.trim().isEmpty()` 时 → `return ToolResult.failure(request.getRequestId(),`（DocCollaborationAdapter.validate:73）；当 `request.getParam("documentTitle") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（DocCollaborationAdapter.validateCreateSessionRequest:553）；当 `request.getParam("sessionId") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（DocCollaborationAdapter.validateJoinLeaveRequest:562）；当 `request.getParam("sessionId") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（DocCollaborationAdapter.validateContentRequest:571）；当 `request.getParam("sessionId") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（DocCollaborationAdapter.validatePermissionRequest:580）；当 `request.getParam("sessionId") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（DocCollaborationAdapter.validateSessionRequest:589）；当 `operation == null || operation.trim().isEmpty()` 时 → `return ToolResult.failure(request.getRequestId(),`（VideoEditorAdapter.validate:81）；当 `request.getParam("fileName") == null || request.getParam("fileUrl") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（VideoEditorAdapter.validateUploadRequest:719）；当 `request.getParam("projectName") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（VideoEditorAdapter.validateCreateProjectRequest:728）；当 `request.getParam("projectId") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（VideoEditorAdapter.validateEditRequest:737）；…（其余见关键分支条件）。
  - 处理分支规则：当 `authentication != null && authentication.isAuthenticated()` 时 → `request.setUserId(getCurrentUserId(authentication)); request.setUserName(authentication.getName())`（ToolIntegrationController.executeTool:35）；当 `participant != null` 时 → `participant.setLastActive(LocalDateTime.now()); participant.setOnline(true)`（DocCollaborationAdapter.syncState:431）；当 `videoIds != null` 时 → `clip.setClipId(videoId); clip.setOrder(project.getClips().size())`（VideoEditorAdapter.createProject:188）；当 `clip != null` 时 → `clip.setOrder(reorderedClips.size())`（VideoEditorAdapter.mergeVideos:319）；当 `"processing".equals(task.getStatus()) && Math.random() > 0.7` 时 → `task.setProgress(Math.min(100, task.getProgress() + 10)); task.setCompletedAt(LocalDateTime.now())`（VideoEditorAdapter.getTaskStatus:602）；当 `task.getProgress() >= 100` 时 → `task.setCompletedAt(LocalDateTime.now())`（VideoEditorAdapter.getTaskStatus:604）；当 `edits != null` 时 → `if (edits.containsKey("width")) {; session.setWidth((Integer) edits.get("width"))`（OnlineEditorAdapter.editImage:237）；当 `edits.containsKey("width")` 时 → `session.setWidth((Integer) edits.get("width"))`（OnlineEditorAdapter.editImage:238）；当 `edits.containsKey("height")` 时 → `session.setHeight((Integer) edits.get("height"))`（OnlineEditorAdapter.editImage:241）；当 `edits.containsKey("filters")` 时 → `session.setFilters((Map<String, Object>) edits.get("filters"))`（OnlineEditorAdapter.editImage:244）；…（其余见关键分支条件）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ToolIntegrationController.executeTool:35` `authentication != null && authentication.isAuthenticated()` → `request.setUserId(getCurrentUserId(authentication)); request.setUserName(authentication.getName())`
  - [分支] `ToolIntegrationController.executeTool:42` `result.getSuccess()` → `return ResponseEntity.ok(ApiResponse.success(result))`
  - [分支] `ToolIntegrationController.executeTool:44` `else（前面条件均不满足）` → `return ResponseEntity.ok(ApiResponse.error(`
  - [分支] `ToolIntegrationController.getCurrentUserId:135` `principal instanceof org.springframework.security.core.userdetails.User` → `return 1L`
  - [拒绝/异常] `ToolService.executeTool:36` `!toolConfig.isToolEnabled(toolType)` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `ToolService.executeTool:43` `adapter == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `ToolService.executeTool:49` `!adapter.isAvailable()` → `return ToolResult.failure(request.getRequestId(),`
  - [分支] `ToolService.executeTool:56` `!validationResult.getSuccess()` → `return validationResult`
  - [分支] `ToolConfig.isToolEnabled:60` `switch (toolType.toLowerCase())` → `按 case 分支处理（详见实现摘录）`
  - [拒绝/异常] `DocCollaborationAdapter.validate:73` `operation == null || operation.trim().isEmpty()` → `return ToolResult.failure(request.getRequestId(),`
  - [分支] `DocCollaborationAdapter.validate:79` `switch (operation.toLowerCase())` → `按 case 分支处理（详见实现摘录）`
  - [拒绝/异常] `DocCollaborationAdapter.validateCreateSessionRequest:553` `request.getParam("documentTitle") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.validateJoinLeaveRequest:562` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.validateContentRequest:571` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.validatePermissionRequest:580` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.validateSessionRequest:589` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `VideoEditorAdapter.validate:81` `operation == null || operation.trim().isEmpty()` → `return ToolResult.failure(request.getRequestId(),`
  - [分支] `VideoEditorAdapter.validate:87` `switch (operation.toLowerCase())` → `按 case 分支处理（详见实现摘录）`
  - [拒绝/异常] `VideoEditorAdapter.validateUploadRequest:719` `request.getParam("fileName") == null || request.getParam("fileUrl") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `VideoEditorAdapter.validateCreateProjectRequest:728` `request.getParam("projectName") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `VideoEditorAdapter.validateEditRequest:737` `request.getParam("projectId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `VideoEditorAdapter.validateExportRequest:746` `request.getParam("projectId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `VideoEditorAdapter.validateProjectRequest:755` `request.getParam("projectId") == null && request.getParam("taskId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `VideoEditorAdapter.validateShareRequest:764` `request.getParam("projectId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `OnlineEditorAdapter.validate:69` `operation == null || operation.trim().isEmpty()` → `return ToolResult.failure(request.getRequestId(),`
  - [分支] `OnlineEditorAdapter.validate:75` `switch (operation.toLowerCase())` → `按 case 分支处理（详见实现摘录）`
  - [拒绝/异常] `OnlineEditorAdapter.validateCreateRequest:416` `request.getParam("documentType") == null && request.getParam("imageUrl") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `OnlineEditorAdapter.validateEditRequest:425` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `OnlineEditorAdapter.validateHistoryRequest:434` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `OnlineEditorAdapter.validateSaveRequest:443` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `OnlineEditorAdapter.validateCloseRequest:452` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [分支] `DocCollaborationAdapter.execute:39` `switch (operation.toLowerCase())` → `按 case 分支处理（详见实现摘录）`
  - [拒绝/异常] `DocCollaborationAdapter.joinSession:171` `session == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.joinSession:177` `session.getParticipants().size() >= config.getMaxParticipants()` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.leaveSession:223` `session == null` → `return ToolResult.failure(request.getRequestId(),`
  - …（其余 50 条分支见源码/实现摘录）
- **异常触发条件**：
  - `ToolIntegrationController.executeTool:45` 错误返回：`return ResponseEntity.ok(ApiResponse.error( result.getErrorMessage() != null ? result.getErrorMessage() : "工具执行失败" ));`
  - `ToolIntegrationController.executeTool:51` 错误返回：`return ResponseEntity.ok(ApiResponse.error("执行工具操作失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 进程内内存集合读写：`DocCollaborationAdapter.sessions（Map<String, CollaborationSession>）`、`VideoEditorAdapter.projects（Map<String, VideoProject>）`、`VideoEditorAdapter.tasks（Map<String, VideoTask>）`、`VideoEditorAdapter.historyMap（Map<String, List<VideoEditHistory>>）`、`OnlineEditorAdapter.sessions（Map<String, EditSession>）`
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据库写入；但修改进程内内存集合（DocCollaborationAdapter.sessions（Map<String, CollaborationSession>）、VideoEditorAdapter.projects（Map<String, VideoProject>）、VideoEditorAdapter.tasks（Map<String, VideoTask>）、VideoEditorAdapter.historyMap（Map<String, List<VideoEditHistory>>））。单操作原子性取决于容器，读-改-写/检查后写入仍可能并发竞态；多实例数据不一致（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 43 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - Controller 返回（第 45 行）：`return ResponseEntity.ok(ApiResponse.error( result.getErrorMessage() != null ? result.getErrorMessage() : "工具执行失败" ));`
  - Controller 返回（第 51 行）：`return ResponseEntity.ok(ApiResponse.error("执行工具操作失败: " + e.getMessage()));`
  - 组装/转换：`ToolService.findAdapter` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.createSession` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.joinSession` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.leaveSession` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.updateContent` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.getContent` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.setPermission` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.getPermissions` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            if (authentication != null && authentication.isAuthenticated()) {
                request.setUserId(getCurrentUserId(authentication));
                request.setUserName(authentication.getName());
            }

            ToolResult result = toolService.executeTool(request);

            if (result.getSuccess()) {
                return ResponseEntity.ok(ApiResponse.success(result));
            } else {
                return ResponseEntity.ok(ApiResponse.error(
                    result.getErrorMessage() != null ? result.getErrorMessage() : "工具执行失败"
                ));
            }
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("执行工具操作失败: " + e.getMessage()));
        }
```

`ToolService.executeTool`（`src/main/java/com/petshop/integration/tool/ToolService.java:33`；方法体共 38 行）：

```java
        String toolType = request.getToolType();

        if (!toolConfig.isToolEnabled(toolType)) {
            return ToolResult.failure(request.getRequestId(),
                "TOOL_DISABLED",
                "Tool type " + toolType + " is not enabled");
        }

        ToolAdapter adapter = findAdapter(toolType);
        if (adapter == null) {
            return ToolResult.failure(request.getRequestId(),
                "ADAPTER_NOT_FOUND",
                "No adapter found for tool type: " + toolType);
        }

        if (!adapter.isAvailable()) {
    // …（已截断，共 38 行，其余见源码）
```

`ToolConfig.isToolEnabled`（`src/main/java/com/petshop/integration/tool/ToolConfig.java:59`；方法体共 10 行）：

```java
        switch (toolType.toLowerCase()) {
            case "editor":
                return editor.getEnabled();
            case "collaboration":
                return collaboration.getEnabled();
            case "video":
                return video.getEnabled();
            default:
                return false;
        }
```

`ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`；方法体共 3 行）：

```java
        ToolResult result = failure(errorCode, errorMessage);
        result.setRequestId(requestId);
        return result;
```

`ToolService.findAdapter`（`src/main/java/com/petshop/integration/tool/ToolService.java:92`；方法体共 5 行）：

```java
        return adapterMap.entrySet().stream()
            .filter(entry -> entry.getKey().startsWith(toolType + ":"))
            .map(Map.Entry::getValue)
            .findFirst()
            .orElse(null);
```

`DocCollaborationAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:31`；方法体共 1 行）：

```java
        return config != null && config.getEnabled();
```

`VideoEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:33`；方法体共 1 行）：

```java
        return config != null && config.getEnabled();
```

`OnlineEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:31`；方法体共 1 行）：

```java
        return config != null && config.getEnabled();
```

> 另有 59 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 9 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ToolService.executeTool:49 接收者 adapter 静态匹配到多个实现类：DocCollaborationAdapter, VideoEditorAdapter, OnlineEditorAdapter；已全部展开，运行时选择待确认；ToolService.executeTool:49 接收者 adapter 静态匹配到多个实现类：DocCollaborationAdapter, VideoEditorAdapter, OnlineEditorAdapter；已全部展开，运行时选择待确认；Tool…
  - 存在进程内内存集合存储：DocCollaborationAdapter.sessions（Map<String, CollaborationSession>）、VideoEditorAdapter.projects（Map<String, VideoProject>）、VideoEditorAdapter.tasks（Map<String, VideoTask>）、VideoEditorAdapter.historyMap（Map<String, List<VideoEditHistory>>）、OnlineEditorAdapter.sessions（Map<String, EditSession>）。持久化/多实例一致性/并发…
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 14. `GET /api/integration/tool/available` — 获取可用工具列表：获取所有可用工具的列表

- **接口标识**：`GET /api/integration/tool/available`（Controller：`ToolIntegrationController.getAvailableTools`，`src/main/java/com/petshop/controller/ToolIntegrationController.java:55`；方法头行 `57`）
- **模块/用途**：`integration`；获取可用工具列表：获取所有可用工具的列表
- **返回类型**：`ResponseEntity<ApiResponse<List<String>>>`

**主要调用链**

- `ToolIntegrationController.getAvailableTools`（`src/main/java/com/petshop/controller/ToolIntegrationController.java:57`）
  - `ToolService.getAvailableTools`（`src/main/java/com/petshop/integration/tool/ToolService.java:80`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ToolIntegrationController.getAvailableTools:63` 错误返回：`return ResponseEntity.ok(ApiResponse.error("获取可用工具列表失败"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 60 行）：`return ResponseEntity.ok(ApiResponse.success(tools));`
  - Controller 返回（第 63 行）：`return ResponseEntity.ok(ApiResponse.error("获取可用工具列表失败"));`
  - 组装/转换：`ToolService.getAvailableTools` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<String> tools = toolService.getAvailableTools();
            return ResponseEntity.ok(ApiResponse.success(tools));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("获取可用工具列表失败"));
        }
```

`ToolService.getAvailableTools`（`src/main/java/com/petshop/integration/tool/ToolService.java:80`；方法体共 4 行）：

```java
        return adapterMap.entrySet().stream()
            .filter(entry -> entry.getValue().isAvailable())
            .map(Map.Entry::getKey)
            .collect(java.util.stream.Collectors.toList());
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 15. `GET /api/integration/tool/status/{toolType}` — 检查工具状态：检查指定工具是否可用

- **接口标识**：`GET /api/integration/tool/status/{toolType}`（Controller：`ToolIntegrationController.checkToolStatus`，`src/main/java/com/petshop/controller/ToolIntegrationController.java:67`；方法头行 `69`）
- **模块/用途**：`integration`；检查工具状态：检查指定工具是否可用
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `ToolIntegrationController.checkToolStatus`（`src/main/java/com/petshop/controller/ToolIntegrationController.java:69`）
  - `ToolService.isToolAvailable`（`src/main/java/com/petshop/integration/tool/ToolService.java:87`）
    - `ToolService.findAdapter`（`src/main/java/com/petshop/integration/tool/ToolService.java:92`）
    - `DocCollaborationAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:31`）
    - `VideoEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:33`）
    - `OnlineEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ToolIntegrationController.checkToolStatus:76` 错误返回：`return ResponseEntity.ok(ApiResponse.error("检查工具状态失败"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 73 行）：`return ResponseEntity.ok(ApiResponse.success(available));`
  - Controller 返回（第 76 行）：`return ResponseEntity.ok(ApiResponse.error("检查工具状态失败"));`
  - 组装/转换：`ToolService.findAdapter` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            boolean available = toolService.isToolAvailable(toolType);
            return ResponseEntity.ok(ApiResponse.success(available));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("检查工具状态失败"));
        }
```

`ToolService.isToolAvailable`（`src/main/java/com/petshop/integration/tool/ToolService.java:87`；方法体共 2 行）：

```java
        ToolAdapter adapter = findAdapter(toolType);
        return adapter != null && adapter.isAvailable();
```

`ToolService.findAdapter`（`src/main/java/com/petshop/integration/tool/ToolService.java:92`；方法体共 5 行）：

```java
        return adapterMap.entrySet().stream()
            .filter(entry -> entry.getKey().startsWith(toolType + ":"))
            .map(Map.Entry::getValue)
            .findFirst()
            .orElse(null);
```

`DocCollaborationAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:31`；方法体共 1 行）：

```java
        return config != null && config.getEnabled();
```

`VideoEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:33`；方法体共 1 行）：

```java
        return config != null && config.getEnabled();
```

`OnlineEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:31`；方法体共 1 行）：

```java
        return config != null && config.getEnabled();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 3 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ToolService.isToolAvailable:89 接收者 adapter 静态匹配到多个实现类：DocCollaborationAdapter, VideoEditorAdapter, OnlineEditorAdapter；已全部展开，运行时选择待确认；ToolService.isToolAvailable:89 接收者 adapter 静态匹配到多个实现类：DocCollaborationAdapter, VideoEditorAdapter, OnlineEditorAdapter；已全部展开，运行时选择…
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 16. `POST /api/integration/tool/batch` — 批量执行工具操作：批量执行多个工具操作

- **接口标识**：`POST /api/integration/tool/batch`（Controller：`ToolIntegrationController.batchExecute`，`src/main/java/com/petshop/controller/ToolIntegrationController.java:80`；方法头行 `82`）
- **模块/用途**：`integration`；批量执行工具操作：批量执行多个工具操作
- **返回类型**：`ResponseEntity<ApiResponse<List<ToolResult>>>`

**主要调用链**

- `ToolIntegrationController.batchExecute`（`src/main/java/com/petshop/controller/ToolIntegrationController.java:82`）
  - `ToolIntegrationController.getCurrentUserId`（`src/main/java/com/petshop/controller/ToolIntegrationController.java:132`）
  - `ToolService.executeTool`（`src/main/java/com/petshop/integration/tool/ToolService.java:33`）
    - `ToolConfig.isToolEnabled`（`src/main/java/com/petshop/integration/tool/ToolConfig.java:59`）
    - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`）
      - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:44`）
    - `ToolService.findAdapter`（`src/main/java/com/petshop/integration/tool/ToolService.java:92`）
    - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
    - `DocCollaborationAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:31`）
    - `VideoEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:33`）
    - `OnlineEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:31`）
    - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
    - `DocCollaborationAdapter.validate`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:70`）
      - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.validateCreateSessionRequest`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:552`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`）
      - `DocCollaborationAdapter.validateJoinLeaveRequest`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:561`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `DocCollaborationAdapter.validateContentRequest`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:570`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `DocCollaborationAdapter.validatePermissionRequest`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:579`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `DocCollaborationAdapter.validateSessionRequest`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:588`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
    - `VideoEditorAdapter.validate`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:78`）
      - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `VideoEditorAdapter.validateUploadRequest`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:718`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `VideoEditorAdapter.validateCreateProjectRequest`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:727`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `VideoEditorAdapter.validateEditRequest`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:736`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `VideoEditorAdapter.validateExportRequest`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:745`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `VideoEditorAdapter.validateProjectRequest`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:754`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `VideoEditorAdapter.validateShareRequest`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:763`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
    - `OnlineEditorAdapter.validate`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:66`）
      - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `OnlineEditorAdapter.validateCreateRequest`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:415`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `OnlineEditorAdapter.validateEditRequest`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:424`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `OnlineEditorAdapter.validateHistoryRequest`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:433`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `OnlineEditorAdapter.validateSaveRequest`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:442`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `OnlineEditorAdapter.validateCloseRequest`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:451`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
      - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
    - `DocCollaborationAdapter.execute`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:36`）
      - `DocCollaborationAdapter.createSession`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:115`）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`）
          - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:31`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.joinSession`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:166`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.leaveSession`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:218`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.updateContent`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:259`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.getContent`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:315`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.setPermission`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:341`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.getPermissions`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:395`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.syncState`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:419`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
        - `ToolResult.success`（`src/main/java/com/petshop/integration/tool/ToolResult.java:38`） — 已展开（见前）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
      - `DocCollaborationAdapter.getParticipants`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:452`）
        - `ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`） — 已展开（见前）
- …（调用树节点超过 110 个，已截断；完整方法清单见接口明细中的“已追踪方法”）

- **可能产生的副作用**：未发生数据库写入；修改进程内内存集合：DocCollaborationAdapter.sessions（Map<String, CollaborationSession>）、VideoEditorAdapter.projects（Map<String, VideoProject>）、VideoEditorAdapter.tasks（Map<String, VideoTask>）、VideoEditorAdapter.historyMap（Map<String, List<VideoEditHistory>>）
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`ToolIntegrationController.batchExecute` → `ToolIntegrationController.getCurrentUserId` [遗留核心业务]（ToolIntegrationController:91）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 数据存储为进程内内存集合：`DocCollaborationAdapter.sessions（Map<String, CollaborationSession>）`、`VideoEditorAdapter.projects（Map<String, VideoProject>）`、`VideoEditorAdapter.tasks（Map<String, VideoTask>）`、`VideoEditorAdapter.historyMap（Map<String, List<VideoEditHistory>>）`、`OnlineEditorAdapter.sessions（Map<String, EditSession>）`。数据不落数据库，应用重启丢失、多实例数据不一致；并发写取决于容器与业务同步。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!toolConfig.isToolEnabled(toolType)` 时 → `return ToolResult.failure(request.getRequestId(),`（ToolService.executeTool:36）；当 `adapter == null` 时 → `return ToolResult.failure(request.getRequestId(),`（ToolService.executeTool:43）；当 `!adapter.isAvailable()` 时 → `return ToolResult.failure(request.getRequestId(),`（ToolService.executeTool:49）；当 `operation == null || operation.trim().isEmpty()` 时 → `return ToolResult.failure(request.getRequestId(),`（DocCollaborationAdapter.validate:73）；当 `request.getParam("documentTitle") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（DocCollaborationAdapter.validateCreateSessionRequest:553）；当 `request.getParam("sessionId") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（DocCollaborationAdapter.validateJoinLeaveRequest:562）；当 `request.getParam("sessionId") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（DocCollaborationAdapter.validateContentRequest:571）；当 `request.getParam("sessionId") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（DocCollaborationAdapter.validatePermissionRequest:580）；当 `request.getParam("sessionId") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（DocCollaborationAdapter.validateSessionRequest:589）；当 `operation == null || operation.trim().isEmpty()` 时 → `return ToolResult.failure(request.getRequestId(),`（VideoEditorAdapter.validate:81）；当 `request.getParam("fileName") == null || request.getParam("fileUrl") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（VideoEditorAdapter.validateUploadRequest:719）；当 `request.getParam("projectName") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（VideoEditorAdapter.validateCreateProjectRequest:728）；当 `request.getParam("projectId") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（VideoEditorAdapter.validateEditRequest:737）；当 `request.getParam("projectId") == null` 时 → `return ToolResult.failure(request.getRequestId(),`（VideoEditorAdapter.validateExportRequest:746）；…（其余见关键分支条件）。
  - 处理分支规则：当 `userId != null` 时 → `request.setUserId(userId); request.setUserName(userName)`（ToolIntegrationController.batchExecute:98）；当 `participant != null` 时 → `participant.setLastActive(LocalDateTime.now()); participant.setOnline(true)`（DocCollaborationAdapter.syncState:431）；当 `videoIds != null` 时 → `clip.setClipId(videoId); clip.setOrder(project.getClips().size())`（VideoEditorAdapter.createProject:188）；当 `clip != null` 时 → `clip.setOrder(reorderedClips.size())`（VideoEditorAdapter.mergeVideos:319）；当 `"processing".equals(task.getStatus()) && Math.random() > 0.7` 时 → `task.setProgress(Math.min(100, task.getProgress() + 10)); task.setCompletedAt(LocalDateTime.now())`（VideoEditorAdapter.getTaskStatus:602）；当 `task.getProgress() >= 100` 时 → `task.setCompletedAt(LocalDateTime.now())`（VideoEditorAdapter.getTaskStatus:604）；当 `edits != null` 时 → `if (edits.containsKey("width")) {; session.setWidth((Integer) edits.get("width"))`（OnlineEditorAdapter.editImage:237）；当 `edits.containsKey("width")` 时 → `session.setWidth((Integer) edits.get("width"))`（OnlineEditorAdapter.editImage:238）；当 `edits.containsKey("height")` 时 → `session.setHeight((Integer) edits.get("height"))`（OnlineEditorAdapter.editImage:241）；当 `edits.containsKey("filters")` 时 → `session.setFilters((Map<String, Object>) edits.get("filters"))`（OnlineEditorAdapter.editImage:244）；…（其余见关键分支条件）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `ToolIntegrationController.batchExecute:90` `authentication != null && authentication.isAuthenticated()` → `userId = getCurrentUserId(authentication); userName = authentication.getName()`
  - [分支] `ToolIntegrationController.batchExecute:98` `userId != null` → `request.setUserId(userId); request.setUserName(userName)`
  - [分支] `ToolIntegrationController.getCurrentUserId:135` `principal instanceof org.springframework.security.core.userdetails.User` → `return 1L`
  - [拒绝/异常] `ToolService.executeTool:36` `!toolConfig.isToolEnabled(toolType)` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `ToolService.executeTool:43` `adapter == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `ToolService.executeTool:49` `!adapter.isAvailable()` → `return ToolResult.failure(request.getRequestId(),`
  - [分支] `ToolService.executeTool:56` `!validationResult.getSuccess()` → `return validationResult`
  - [分支] `ToolConfig.isToolEnabled:60` `switch (toolType.toLowerCase())` → `按 case 分支处理（详见实现摘录）`
  - [拒绝/异常] `DocCollaborationAdapter.validate:73` `operation == null || operation.trim().isEmpty()` → `return ToolResult.failure(request.getRequestId(),`
  - [分支] `DocCollaborationAdapter.validate:79` `switch (operation.toLowerCase())` → `按 case 分支处理（详见实现摘录）`
  - [拒绝/异常] `DocCollaborationAdapter.validateCreateSessionRequest:553` `request.getParam("documentTitle") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.validateJoinLeaveRequest:562` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.validateContentRequest:571` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.validatePermissionRequest:580` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.validateSessionRequest:589` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `VideoEditorAdapter.validate:81` `operation == null || operation.trim().isEmpty()` → `return ToolResult.failure(request.getRequestId(),`
  - [分支] `VideoEditorAdapter.validate:87` `switch (operation.toLowerCase())` → `按 case 分支处理（详见实现摘录）`
  - [拒绝/异常] `VideoEditorAdapter.validateUploadRequest:719` `request.getParam("fileName") == null || request.getParam("fileUrl") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `VideoEditorAdapter.validateCreateProjectRequest:728` `request.getParam("projectName") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `VideoEditorAdapter.validateEditRequest:737` `request.getParam("projectId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `VideoEditorAdapter.validateExportRequest:746` `request.getParam("projectId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `VideoEditorAdapter.validateProjectRequest:755` `request.getParam("projectId") == null && request.getParam("taskId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `VideoEditorAdapter.validateShareRequest:764` `request.getParam("projectId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `OnlineEditorAdapter.validate:69` `operation == null || operation.trim().isEmpty()` → `return ToolResult.failure(request.getRequestId(),`
  - [分支] `OnlineEditorAdapter.validate:75` `switch (operation.toLowerCase())` → `按 case 分支处理（详见实现摘录）`
  - [拒绝/异常] `OnlineEditorAdapter.validateCreateRequest:416` `request.getParam("documentType") == null && request.getParam("imageUrl") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `OnlineEditorAdapter.validateEditRequest:425` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `OnlineEditorAdapter.validateHistoryRequest:434` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `OnlineEditorAdapter.validateSaveRequest:443` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `OnlineEditorAdapter.validateCloseRequest:452` `request.getParam("sessionId") == null` → `return ToolResult.failure(request.getRequestId(),`
  - [分支] `DocCollaborationAdapter.execute:39` `switch (operation.toLowerCase())` → `按 case 分支处理（详见实现摘录）`
  - [拒绝/异常] `DocCollaborationAdapter.joinSession:171` `session == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.joinSession:177` `session.getParticipants().size() >= config.getMaxParticipants()` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.leaveSession:223` `session == null` → `return ToolResult.failure(request.getRequestId(),`
  - [拒绝/异常] `DocCollaborationAdapter.leaveSession:230` `participant == null` → `return ToolResult.failure(request.getRequestId(),`
  - …（其余 49 条分支见源码/实现摘录）
- **异常触发条件**：
  - `ToolIntegrationController.batchExecute:110` 错误返回：`return ResponseEntity.ok(ApiResponse.error("批量执行工具操作失败"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 进程内内存集合读写：`DocCollaborationAdapter.sessions（Map<String, CollaborationSession>）`、`VideoEditorAdapter.projects（Map<String, VideoProject>）`、`VideoEditorAdapter.tasks（Map<String, VideoTask>）`、`VideoEditorAdapter.historyMap（Map<String, List<VideoEditHistory>>）`、`OnlineEditorAdapter.sessions（Map<String, EditSession>）`
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据库写入；但修改进程内内存集合（DocCollaborationAdapter.sessions（Map<String, CollaborationSession>）、VideoEditorAdapter.projects（Map<String, VideoProject>）、VideoEditorAdapter.tasks（Map<String, VideoTask>）、VideoEditorAdapter.historyMap（Map<String, List<VideoEditHistory>>））。单操作原子性取决于容器，读-改-写/检查后写入仍可能并发竞态；多实例数据不一致（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 107 行）：`return ResponseEntity.ok(ApiResponse.success(results));`
  - Controller 返回（第 110 行）：`return ResponseEntity.ok(ApiResponse.error("批量执行工具操作失败"));`
  - 组装/转换：`ToolService.findAdapter` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.createSession` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.joinSession` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.leaveSession` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.updateContent` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.getContent` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.setPermission` 存在集合/流式/属性拷贝聚合；`DocCollaborationAdapter.getPermissions` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Long userId = null;
            String userName = null;

            if (authentication != null && authentication.isAuthenticated()) {
                userId = getCurrentUserId(authentication);
                userName = authentication.getName();
            }

            List<ToolResult> results = new java.util.ArrayList<>();

            for (ToolRequest request : requests) {
                if (userId != null) {
                    request.setUserId(userId);
                    request.setUserName(userName);
                }

                ToolResult result = toolService.executeTool(request);
                results.add(result);
            }

            return ResponseEntity.ok(ApiResponse.success(results));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("批量执行工具操作失败"));
    // …（已截断，共 25 行，其余见源码）
```

`ToolService.executeTool`（`src/main/java/com/petshop/integration/tool/ToolService.java:33`；方法体共 38 行）：

```java
        String toolType = request.getToolType();

        if (!toolConfig.isToolEnabled(toolType)) {
            return ToolResult.failure(request.getRequestId(),
                "TOOL_DISABLED",
                "Tool type " + toolType + " is not enabled");
        }

        ToolAdapter adapter = findAdapter(toolType);
        if (adapter == null) {
            return ToolResult.failure(request.getRequestId(),
                "ADAPTER_NOT_FOUND",
                "No adapter found for tool type: " + toolType);
        }

        if (!adapter.isAvailable()) {
    // …（已截断，共 38 行，其余见源码）
```

`ToolConfig.isToolEnabled`（`src/main/java/com/petshop/integration/tool/ToolConfig.java:59`；方法体共 10 行）：

```java
        switch (toolType.toLowerCase()) {
            case "editor":
                return editor.getEnabled();
            case "collaboration":
                return collaboration.getEnabled();
            case "video":
                return video.getEnabled();
            default:
                return false;
        }
```

`ToolResult.failure`（`src/main/java/com/petshop/integration/tool/ToolResult.java:52`；方法体共 3 行）：

```java
        ToolResult result = failure(errorCode, errorMessage);
        result.setRequestId(requestId);
        return result;
```

`ToolService.findAdapter`（`src/main/java/com/petshop/integration/tool/ToolService.java:92`；方法体共 5 行）：

```java
        return adapterMap.entrySet().stream()
            .filter(entry -> entry.getKey().startsWith(toolType + ":"))
            .map(Map.Entry::getValue)
            .findFirst()
            .orElse(null);
```

`DocCollaborationAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:31`；方法体共 1 行）：

```java
        return config != null && config.getEnabled();
```

`VideoEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:33`；方法体共 1 行）：

```java
        return config != null && config.getEnabled();
```

`OnlineEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:31`；方法体共 1 行）：

```java
        return config != null && config.getEnabled();
```

> 另有 59 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 9 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ToolService.executeTool:49 接收者 adapter 静态匹配到多个实现类：DocCollaborationAdapter, VideoEditorAdapter, OnlineEditorAdapter；已全部展开，运行时选择待确认；ToolService.executeTool:49 接收者 adapter 静态匹配到多个实现类：DocCollaborationAdapter, VideoEditorAdapter, OnlineEditorAdapter；已全部展开，运行时选择待确认；Tool…
  - 存在进程内内存集合存储：DocCollaborationAdapter.sessions（Map<String, CollaborationSession>）、VideoEditorAdapter.projects（Map<String, VideoProject>）、VideoEditorAdapter.tasks（Map<String, VideoTask>）、VideoEditorAdapter.historyMap（Map<String, List<VideoEditHistory>>）、OnlineEditorAdapter.sessions（Map<String, EditSession>）。持久化/多实例一致性/并发…
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 17. `GET /api/integration/tool/config/{toolType}` — 获取工具配置：获取指定工具的配置信息

- **接口标识**：`GET /api/integration/tool/config/{toolType}`（Controller：`ToolIntegrationController.getToolConfig`，`src/main/java/com/petshop/controller/ToolIntegrationController.java:114`；方法头行 `116`）
- **模块/用途**：`integration`；获取工具配置：获取指定工具的配置信息
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `ToolIntegrationController.getToolConfig`（`src/main/java/com/petshop/controller/ToolIntegrationController.java:116`）
  - `ToolService.isToolAvailable`（`src/main/java/com/petshop/integration/tool/ToolService.java:87`）
    - `ToolService.findAdapter`（`src/main/java/com/petshop/integration/tool/ToolService.java:92`）
    - `DocCollaborationAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:31`）
    - `VideoEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:33`）
    - `OnlineEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:31`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `ToolIntegrationController.getToolConfig:128` 错误返回：`return ResponseEntity.ok(ApiResponse.error("获取工具配置失败"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 125 行）：`return ResponseEntity.ok(ApiResponse.success(config));`
  - Controller 返回（第 128 行）：`return ResponseEntity.ok(ApiResponse.error("获取工具配置失败"));`
  - 组装/转换：`ToolService.findAdapter` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> config = Map.of(
                "toolType", toolType,
                "enabled", toolService.isToolAvailable(toolType),
                "timestamp", System.currentTimeMillis()
            );

            return ResponseEntity.ok(ApiResponse.success(config));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("获取工具配置失败"));
        }
```

`ToolService.isToolAvailable`（`src/main/java/com/petshop/integration/tool/ToolService.java:87`；方法体共 2 行）：

```java
        ToolAdapter adapter = findAdapter(toolType);
        return adapter != null && adapter.isAvailable();
```

`ToolService.findAdapter`（`src/main/java/com/petshop/integration/tool/ToolService.java:92`；方法体共 5 行）：

```java
        return adapterMap.entrySet().stream()
            .filter(entry -> entry.getKey().startsWith(toolType + ":"))
            .map(Map.Entry::getValue)
            .findFirst()
            .orElse(null);
```

`DocCollaborationAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/collaboration/DocCollaborationAdapter.java:31`；方法体共 1 行）：

```java
        return config != null && config.getEnabled();
```

`VideoEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/video/VideoEditorAdapter.java:33`；方法体共 1 行）：

```java
        return config != null && config.getEnabled();
```

`OnlineEditorAdapter.isAvailable`（`src/main/java/com/petshop/integration/tool/editor/OnlineEditorAdapter.java:31`；方法体共 1 行）：

```java
        return config != null && config.getEnabled();
```

- **尚未确认的问题**：
  - 接口/多实现展开：共有 3 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：ToolService.isToolAvailable:89 接收者 adapter 静态匹配到多个实现类：DocCollaborationAdapter, VideoEditorAdapter, OnlineEditorAdapter；已全部展开，运行时选择待确认；ToolService.isToolAvailable:89 接收者 adapter 静态匹配到多个实现类：DocCollaborationAdapter, VideoEditorAdapter, OnlineEditorAdapter；已全部展开，运行时选择…
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 18. `GET /api/logistics/providers` — 获取可用物流服务商列表

- **接口标识**：`GET /api/logistics/providers`（Controller：`LogisticsController.getAvailableProviders`，`src/main/java/com/petshop/controller/api/LogisticsController.java:22`；方法头行 `24`）
- **模块/用途**：`integration`；获取可用物流服务商列表
- **返回类型**：`ApiResponse<List<Map<String, Object>>>`

**主要调用链**

- `LogisticsController.getAvailableProviders`（`src/main/java/com/petshop/controller/api/LogisticsController.java:24`）
  - `LogisticsService.getAvailableProviders`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:39`）
  - `LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`）
  - `ZTOLogisticsAdapter.getProviderName`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:38`）
  - `YTOLogisticsAdapter.getProviderName`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:38`）
  - `SFLogisticsAdapter.getProviderName`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:38`）
  - `JDLogisticsAdapter.getProviderName`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:37`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `adapter == null` 时 → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`（LogisticsService.getAdapter:33）。
- **关键分支条件**：
  - [拒绝/异常] `LogisticsService.getAdapter:33` `adapter == null` → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
- **异常触发条件**：
  - `LogisticsService.getAdapter:34` 抛出 `LogisticsException`：`throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 29 行）：`return Map.<String, Object>of( "code", code, "name", adapter.getProviderName() );`
  - Controller 返回（第 35 行）：`return ApiResponse.success(result);`
  - 组装/转换：`LogisticsController.getAvailableProviders` 存在集合/流式/属性拷贝聚合；`LogisticsService.getAvailableProviders` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<String> providers = logisticsService.getAvailableProviders();
        List<Map<String, Object>> result = providers.stream()
                .map(code -> {
                    LogisticsAdapter adapter = logisticsService.getAdapter(code);
                    return Map.<String, Object>of(
                            "code", code,
                            "name", adapter.getProviderName()
                    );
                })
                .collect(Collectors.toList());
        return ApiResponse.success(result);
```

`LogisticsService.getAvailableProviders`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:39`；方法体共 1 行）：

```java
        return new ArrayList<>(adapterMap.keySet());
```

`LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`；方法体共 5 行）：

```java
        LogisticsAdapter adapter = adapterMap.get(providerCode.toUpperCase());
        if (adapter == null) {
            throw new LogisticsException("物流服务商未启用或不存在: " + providerCode);
        }
        return adapter;
```

> 另有 4 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 4 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：LogisticsController.getAvailableProviders:31 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLogisticsAdapter, JDLogisticsAdapter；已全部展开，运行时选择待确认；LogisticsController.getAvailableProviders:31 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogistic…
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 19. `POST /api/logistics/{providerCode}/order` — 创建物流订单

- **接口标识**：`POST /api/logistics/{providerCode}/order`（Controller：`LogisticsController.createOrder`，`src/main/java/com/petshop/controller/api/LogisticsController.java:38`；方法头行 `40`）
- **模块/用途**：`integration`；创建物流订单
- **返回类型**：`ApiResponse<LogisticsResult.CreateOrderResult>`

**主要调用链**

- `LogisticsController.createOrder`（`src/main/java/com/petshop/controller/api/LogisticsController.java:40`）
  - `LogisticsService.createOrder`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:43`）
    - `LogisticsService.executeWithRetry`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:97`）
      - `LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`）
      - `LogisticsService.getProviderConfig`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:125`）
    - `ZTOLogisticsAdapter.createOrder`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:43`）
      - `ZTOLogisticsAdapter.buildCreateOrderRequest`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:149`）
      - `ZTOLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:182`）
        - `ZTOLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:195`）
      - `ZTOLogisticsAdapter.parseCreateOrderResponse`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:211`）
    - `YTOLogisticsAdapter.createOrder`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:43`）
      - `YTOLogisticsAdapter.buildCreateOrderRequest`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:149`）
      - `YTOLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:182`）
        - `YTOLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:194`）
      - `YTOLogisticsAdapter.parseCreateOrderResponse`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:210`）
    - `SFLogisticsAdapter.createOrder`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:43`）
      - `SFLogisticsAdapter.buildCreateOrderRequest`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:150`）
      - `SFLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:184`）
        - `SFLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:196`）
      - `SFLogisticsAdapter.parseCreateOrderResponse`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:212`）
    - `JDLogisticsAdapter.createOrder`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:42`）
      - `JDLogisticsAdapter.buildCreateOrderRequest`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:148`）
      - `JDLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:182`）
        - `JDLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:194`）
      - `JDLogisticsAdapter.parseCreateOrderResponse`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:212`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `adapter == null` 时 → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`（LogisticsService.getAdapter:33）。
- **关键分支条件**：
  - [分支] `LogisticsService.executeWithRetry:110` `retryCount <= maxRetries` → `try {; Thread.sleep(1000L * retryCount)`
  - [拒绝/异常] `LogisticsService.getAdapter:33` `adapter == null` → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
  - [分支] `LogisticsService.getProviderConfig:126` `switch (providerCode.toUpperCase())` → `按 case 分支处理（详见实现摘录）`
  - [分支] `ZTOLogisticsAdapter.parseCreateOrderResponse:214` `success != null && success` → `return LogisticsResult.CreateOrderResult.builder()`
  - [分支] `ZTOLogisticsAdapter.parseCreateOrderResponse:225` `else（前面条件均不满足）` → `return LogisticsResult.CreateOrderResult.builder()`
  - [分支] `YTOLogisticsAdapter.parseCreateOrderResponse:213` `success != null && success` → `return LogisticsResult.CreateOrderResult.builder()`
  - [分支] `YTOLogisticsAdapter.parseCreateOrderResponse:224` `else（前面条件均不满足）` → `return LogisticsResult.CreateOrderResult.builder()`
  - [分支] `SFLogisticsAdapter.parseCreateOrderResponse:215` `success != null && success` → `return LogisticsResult.CreateOrderResult.builder()`
  - [分支] `SFLogisticsAdapter.parseCreateOrderResponse:226` `else（前面条件均不满足）` → `return LogisticsResult.CreateOrderResult.builder()`
  - [分支] `JDLogisticsAdapter.parseCreateOrderResponse:215` `success != null && success` → `return LogisticsResult.CreateOrderResult.builder()`
  - [分支] `JDLogisticsAdapter.parseCreateOrderResponse:226` `else（前面条件均不满足）` → `return LogisticsResult.CreateOrderResult.builder()`
- **异常触发条件**：
  - `LogisticsService.executeWithRetry:122` 抛出 `LogisticsException`：`throw new LogisticsException("物流操作失败，已重试" + maxRetries + "次: " + lastException.getMessage(), lastException)`
  - `LogisticsService.getAdapter:34` 抛出 `LogisticsException`：`throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
  - `ZTOLogisticsAdapter.createOrder:53` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "CREATE_ORDER_FAILED", "中通快递下单失败: " + e.getMessage(), e)`
  - `ZTOLogisticsAdapter.generateSignature:206` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `YTOLogisticsAdapter.createOrder:53` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "CREATE_ORDER_FAILED", "圆通速递下单失败: " + e.getMessage(), e)`
  - `YTOLogisticsAdapter.generateSignature:205` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `SFLogisticsAdapter.createOrder:53` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "CREATE_ORDER_FAILED", "顺丰下单失败: " + e.getMessage(), e)`
  - `SFLogisticsAdapter.generateSignature:207` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `JDLogisticsAdapter.createOrder:52` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "CREATE_ORDER_FAILED", "京东物流下单失败: " + e.getMessage(), e)`
  - `JDLogisticsAdapter.generateSignature:207` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；但存在外部 HTTP/SDK 调用，若外部接口非幂等且超时重试/重复提交，可能产生重复外部操作（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 44 行）：`return ApiResponse.success(result);`
  - 组装/转换：`ZTOLogisticsAdapter.buildCreateOrderRequest` 存在集合/流式/属性拷贝聚合；`YTOLogisticsAdapter.buildCreateOrderRequest` 存在集合/流式/属性拷贝聚合；`SFLogisticsAdapter.buildCreateOrderRequest` 存在集合/流式/属性拷贝聚合；`JDLogisticsAdapter.buildCreateOrderRequest` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        LogisticsResult.CreateOrderResult result = logisticsService.createOrder(providerCode, request);
        return ApiResponse.success(result);
```

`LogisticsService.createOrder`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:43`；方法体共 1 行）：

```java
        return executeWithRetry(providerCode, adapter -> adapter.createOrder(request));
```

`LogisticsService.executeWithRetry`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:97`；方法体共 24 行）：

```java
        LogisticsAdapter adapter = getAdapter(providerCode);
        LogisticsConfig.ProviderConfig providerConfig = getProviderConfig(providerCode);
        int maxRetries = providerConfig.getRetryTimes() != null ? providerConfig.getRetryTimes() : 3;
        int retryCount = 0;
        Exception lastException = null;

        while (retryCount <= maxRetries) {
            try {
                return operation.execute(adapter);
            } catch (Exception e) {
                lastException = e;
                retryCount++;
                if (retryCount <= maxRetries) {
                    try {
                        Thread.sleep(1000L * retryCount);
                    } catch (InterruptedException ie) {
    // …（已截断，共 24 行，其余见源码）
```

`ZTOLogisticsAdapter.createOrder`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:43`；方法体共 9 行）：

```java
        try {
            LogisticsConfig.ZTOConfig ztoConfig = config.getZto();
            Map<String, Object> requestBody = buildCreateOrderRequest(request, ztoConfig);
            String url = ztoConfig.getApiUrl() + "/zto/api_utf8/orderAction!createOrder.action";
            ResponseEntity<Map> response = sendRequest(url, requestBody, ztoConfig);
            return parseCreateOrderResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "CREATE_ORDER_FAILED", "中通快递下单失败: " + e.getMessage(), e);
        }
```

`YTOLogisticsAdapter.createOrder`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:43`；方法体共 9 行）：

```java
        try {
            LogisticsConfig.YTOConfig ytoConfig = config.getYto();
            Map<String, Object> requestBody = buildCreateOrderRequest(request, ytoConfig);
            String url = ytoConfig.getApiUrl() + "/order/create";
            ResponseEntity<Map> response = sendRequest(url, requestBody, ytoConfig);
            return parseCreateOrderResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "CREATE_ORDER_FAILED", "圆通速递下单失败: " + e.getMessage(), e);
        }
```

`SFLogisticsAdapter.createOrder`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:43`；方法体共 9 行）：

```java
        try {
            LogisticsConfig.SFConfig sfConfig = config.getSf();
            Map<String, Object> requestBody = buildCreateOrderRequest(request, sfConfig);
            String url = sfConfig.getApiUrl() + "/order/v1/create";
            ResponseEntity<Map> response = sendRequest(url, requestBody, sfConfig);
            return parseCreateOrderResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "CREATE_ORDER_FAILED", "顺丰下单失败: " + e.getMessage(), e);
        }
```

`JDLogisticsAdapter.createOrder`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:42`；方法体共 9 行）：

```java
        try {
            LogisticsConfig.JDConfig jdConfig = config.getJd();
            Map<String, Object> requestBody = buildCreateOrderRequest(request, jdConfig);
            String url = jdConfig.getApiUrl() + "/api/waybill/create";
            ResponseEntity<Map> response = sendRequest(url, requestBody, jdConfig);
            return parseCreateOrderResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "CREATE_ORDER_FAILED", "京东物流下单失败: " + e.getMessage(), e);
        }
```

`LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`；方法体共 5 行）：

```java
        LogisticsAdapter adapter = adapterMap.get(providerCode.toUpperCase());
        if (adapter == null) {
            throw new LogisticsException("物流服务商未启用或不存在: " + providerCode);
        }
        return adapter;
```

> 另有 17 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 4 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：LogisticsService.createOrder:44 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLogisticsAdapter, JDLogisticsAdapter；已全部展开，运行时选择待确认；LogisticsService.createOrder:44 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLogisticsAdapt…
  - 调用链无本地数据库访问：数据来自第三方 HTTP/SDK 响应（外部接口可用性/返回格式待确认）
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 20. `GET /api/logistics/{providerCode}/order/{trackingNumber}` — 查询物流订单

- **接口标识**：`GET /api/logistics/{providerCode}/order/{trackingNumber}`（Controller：`LogisticsController.queryOrder`，`src/main/java/com/petshop/controller/api/LogisticsController.java:47`；方法头行 `49`）
- **模块/用途**：`integration`；查询物流订单
- **返回类型**：`ApiResponse<LogisticsResult.QueryResult>`

**主要调用链**

- `LogisticsController.queryOrder`（`src/main/java/com/petshop/controller/api/LogisticsController.java:49`）
  - `LogisticsService.queryOrder`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:47`）
    - `LogisticsService.executeWithRetry`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:97`）
      - `LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`）
      - `LogisticsService.getProviderConfig`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:125`）
    - `ZTOLogisticsAdapter.queryOrder`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:58`）
      - `ZTOLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:182`）
        - `ZTOLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:195`）
      - `ZTOLogisticsAdapter.parseQueryResponse`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:234`）
    - `YTOLogisticsAdapter.queryOrder`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:58`）
      - `YTOLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:182`）
        - `YTOLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:194`）
      - `YTOLogisticsAdapter.parseQueryResponse`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:233`）
    - `SFLogisticsAdapter.queryOrder`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:58`）
      - `SFLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:184`）
        - `SFLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:196`）
      - `SFLogisticsAdapter.parseQueryResponse`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:235`）
    - `JDLogisticsAdapter.queryOrder`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:57`）
      - `JDLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:182`）
        - `JDLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:194`）
      - `JDLogisticsAdapter.parseQueryResponse`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:235`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `adapter == null` 时 → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`（LogisticsService.getAdapter:33）。
- **关键分支条件**：
  - [分支] `LogisticsService.executeWithRetry:110` `retryCount <= maxRetries` → `try {; Thread.sleep(1000L * retryCount)`
  - [拒绝/异常] `LogisticsService.getAdapter:33` `adapter == null` → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
  - [分支] `LogisticsService.getProviderConfig:126` `switch (providerCode.toUpperCase())` → `按 case 分支处理（详见实现摘录）`
  - [分支] `ZTOLogisticsAdapter.parseQueryResponse:237` `success != null && success` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `ZTOLogisticsAdapter.parseQueryResponse:241` `tracks != null` → `for (Map<String, Object> track : tracks) {; trackInfoList.add(LogisticsResult.TrackInfo.builder()`
  - [分支] `ZTOLogisticsAdapter.parseQueryResponse:260` `else（前面条件均不满足）` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `YTOLogisticsAdapter.parseQueryResponse:236` `success != null && success` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `YTOLogisticsAdapter.parseQueryResponse:240` `tracks != null` → `for (Map<String, Object> track : tracks) {; trackInfoList.add(LogisticsResult.TrackInfo.builder()`
  - [分支] `YTOLogisticsAdapter.parseQueryResponse:259` `else（前面条件均不满足）` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `SFLogisticsAdapter.parseQueryResponse:238` `success != null && success` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `SFLogisticsAdapter.parseQueryResponse:242` `tracks != null` → `for (Map<String, Object> track : tracks) {; trackInfoList.add(LogisticsResult.TrackInfo.builder()`
  - [分支] `SFLogisticsAdapter.parseQueryResponse:261` `else（前面条件均不满足）` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `JDLogisticsAdapter.parseQueryResponse:238` `success != null && success` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `JDLogisticsAdapter.parseQueryResponse:242` `tracks != null` → `for (Map<String, Object> track : tracks) {; trackInfoList.add(LogisticsResult.TrackInfo.builder()`
  - [分支] `JDLogisticsAdapter.parseQueryResponse:261` `else（前面条件均不满足）` → `return LogisticsResult.QueryResult.builder()`
- **异常触发条件**：
  - `LogisticsService.executeWithRetry:122` 抛出 `LogisticsException`：`throw new LogisticsException("物流操作失败，已重试" + maxRetries + "次: " + lastException.getMessage(), lastException)`
  - `LogisticsService.getAdapter:34` 抛出 `LogisticsException`：`throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
  - `ZTOLogisticsAdapter.queryOrder:69` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "中通快递查询运单失败: " + e.getMessage(), e)`
  - `ZTOLogisticsAdapter.generateSignature:206` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `YTOLogisticsAdapter.queryOrder:69` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "圆通速递查询运单失败: " + e.getMessage(), e)`
  - `YTOLogisticsAdapter.generateSignature:205` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `SFLogisticsAdapter.queryOrder:69` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "顺丰查询运单失败: " + e.getMessage(), e)`
  - `SFLogisticsAdapter.generateSignature:207` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `JDLogisticsAdapter.queryOrder:68` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "京东物流查询运单失败: " + e.getMessage(), e)`
  - `JDLogisticsAdapter.generateSignature:207` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **幂等处理**：查询接口，无本地写入；外部只读/HTTP GET 重试通常幂等，但外部计费、限流或非 GET 请求的幂等性待确认
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；存在外部查询/HTTP 调用，重复调用可能触发外部计费/限流，但一般不改变本地状态（外部副作用待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 53 行）：`return ApiResponse.success(result);`
  - 组装/转换：`ZTOLogisticsAdapter.queryOrder` 存在集合/流式/属性拷贝聚合；`ZTOLogisticsAdapter.parseQueryResponse` 存在集合/流式/属性拷贝聚合；`YTOLogisticsAdapter.queryOrder` 存在集合/流式/属性拷贝聚合；`YTOLogisticsAdapter.parseQueryResponse` 存在集合/流式/属性拷贝聚合；`SFLogisticsAdapter.queryOrder` 存在集合/流式/属性拷贝聚合；`SFLogisticsAdapter.parseQueryResponse` 存在集合/流式/属性拷贝聚合；`JDLogisticsAdapter.queryOrder` 存在集合/流式/属性拷贝聚合；`JDLogisticsAdapter.parseQueryResponse` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        LogisticsResult.QueryResult result = logisticsService.queryOrder(providerCode, trackingNumber);
        return ApiResponse.success(result);
```

`LogisticsService.queryOrder`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:47`；方法体共 1 行）：

```java
        return executeWithRetry(providerCode, adapter -> adapter.queryOrder(trackingNumber));
```

`LogisticsService.executeWithRetry`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:97`；方法体共 24 行）：

```java
        LogisticsAdapter adapter = getAdapter(providerCode);
        LogisticsConfig.ProviderConfig providerConfig = getProviderConfig(providerCode);
        int maxRetries = providerConfig.getRetryTimes() != null ? providerConfig.getRetryTimes() : 3;
        int retryCount = 0;
        Exception lastException = null;

        while (retryCount <= maxRetries) {
            try {
                return operation.execute(adapter);
            } catch (Exception e) {
                lastException = e;
                retryCount++;
                if (retryCount <= maxRetries) {
                    try {
                        Thread.sleep(1000L * retryCount);
                    } catch (InterruptedException ie) {
    // …（已截断，共 24 行，其余见源码）
```

`ZTOLogisticsAdapter.queryOrder`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:58`；方法体共 10 行）：

```java
        try {
            LogisticsConfig.ZTOConfig ztoConfig = config.getZto();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("billCode", trackingNumber);
            String url = ztoConfig.getApiUrl() + "/zto/api_utf8/traceInterface!queryTrace.action";
            ResponseEntity<Map> response = sendRequest(url, requestBody, ztoConfig);
            return parseQueryResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "中通快递查询运单失败: " + e.getMessage(), e);
        }
```

`YTOLogisticsAdapter.queryOrder`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:58`；方法体共 10 行）：

```java
        try {
            LogisticsConfig.YTOConfig ytoConfig = config.getYto();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("logisticCode", trackingNumber);
            String url = ytoConfig.getApiUrl() + "/track/query";
            ResponseEntity<Map> response = sendRequest(url, requestBody, ytoConfig);
            return parseQueryResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "圆通速递查询运单失败: " + e.getMessage(), e);
        }
```

`SFLogisticsAdapter.queryOrder`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:58`；方法体共 10 行）：

```java
        try {
            LogisticsConfig.SFConfig sfConfig = config.getSf();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("trackingNumber", trackingNumber);
            String url = sfConfig.getApiUrl() + "/order/v1/query";
            ResponseEntity<Map> response = sendRequest(url, requestBody, sfConfig);
            return parseQueryResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "顺丰查询运单失败: " + e.getMessage(), e);
        }
```

`JDLogisticsAdapter.queryOrder`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:57`；方法体共 10 行）：

```java
        try {
            LogisticsConfig.JDConfig jdConfig = config.getJd();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("waybillCode", trackingNumber);
            String url = jdConfig.getApiUrl() + "/api/waybill/query";
            ResponseEntity<Map> response = sendRequest(url, requestBody, jdConfig);
            return parseQueryResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "京东物流查询运单失败: " + e.getMessage(), e);
        }
```

`LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`；方法体共 5 行）：

```java
        LogisticsAdapter adapter = adapterMap.get(providerCode.toUpperCase());
        if (adapter == null) {
            throw new LogisticsException("物流服务商未启用或不存在: " + providerCode);
        }
        return adapter;
```

> 另有 13 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 4 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：LogisticsService.queryOrder:48 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLogisticsAdapter, JDLogisticsAdapter；已全部展开，运行时选择待确认；LogisticsService.queryOrder:48 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLogisticsAdapter…
  - 调用链无本地数据库访问：数据来自第三方 HTTP/SDK 响应（外部接口可用性/返回格式待确认）
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 21. `POST /api/logistics/{providerCode}/tracking/subscribe` — 订阅物流跟踪

- **接口标识**：`POST /api/logistics/{providerCode}/tracking/subscribe`（Controller：`LogisticsController.subscribeTracking`，`src/main/java/com/petshop/controller/api/LogisticsController.java:56`；方法头行 `58`）
- **模块/用途**：`integration`；订阅物流跟踪
- **返回类型**：`ApiResponse<LogisticsResult.SubscribeResult>`

**主要调用链**

- `LogisticsController.subscribeTracking`（`src/main/java/com/petshop/controller/api/LogisticsController.java:58`）
  - `LogisticsService.subscribeTracking`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:51`）
    - `LogisticsService.executeWithRetry`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:97`）
      - `LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`）
      - `LogisticsService.getProviderConfig`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:125`）
    - `ZTOLogisticsAdapter.subscribeTracking`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:74`）
      - `ZTOLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:182`）
        - `ZTOLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:195`）
      - `ZTOLogisticsAdapter.parseSubscribeResponse`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:269`）
    - `YTOLogisticsAdapter.subscribeTracking`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:74`）
      - `YTOLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:182`）
        - `YTOLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:194`）
      - `YTOLogisticsAdapter.parseSubscribeResponse`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:268`）
    - `SFLogisticsAdapter.subscribeTracking`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:74`）
      - `SFLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:184`）
        - `SFLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:196`）
      - `SFLogisticsAdapter.parseSubscribeResponse`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:270`）
    - `JDLogisticsAdapter.subscribeTracking`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:73`）
      - `JDLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:182`）
        - `JDLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:194`）
      - `JDLogisticsAdapter.parseSubscribeResponse`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:270`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `adapter == null` 时 → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`（LogisticsService.getAdapter:33）。
- **关键分支条件**：
  - [分支] `LogisticsService.executeWithRetry:110` `retryCount <= maxRetries` → `try {; Thread.sleep(1000L * retryCount)`
  - [拒绝/异常] `LogisticsService.getAdapter:33` `adapter == null` → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
  - [分支] `LogisticsService.getProviderConfig:126` `switch (providerCode.toUpperCase())` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `LogisticsService.executeWithRetry:122` 抛出 `LogisticsException`：`throw new LogisticsException("物流操作失败，已重试" + maxRetries + "次: " + lastException.getMessage(), lastException)`
  - `LogisticsService.getAdapter:34` 抛出 `LogisticsException`：`throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
  - `ZTOLogisticsAdapter.subscribeTracking:86` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SUBSCRIBE_FAILED", "中通快递订阅跟踪失败: " + e.getMessage(), e)`
  - `ZTOLogisticsAdapter.generateSignature:206` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `YTOLogisticsAdapter.subscribeTracking:86` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SUBSCRIBE_FAILED", "圆通速递订阅跟踪失败: " + e.getMessage(), e)`
  - `YTOLogisticsAdapter.generateSignature:205` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `SFLogisticsAdapter.subscribeTracking:87` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SUBSCRIBE_FAILED", "顺丰订阅物流跟踪失败: " + e.getMessage(), e)`
  - `SFLogisticsAdapter.generateSignature:207` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `JDLogisticsAdapter.subscribeTracking:85` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SUBSCRIBE_FAILED", "京东物流订阅跟踪失败: " + e.getMessage(), e)`
  - `JDLogisticsAdapter.generateSignature:207` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；但存在外部 HTTP/SDK 调用，若外部接口非幂等且超时重试/重复提交，可能产生重复外部操作（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 62 行）：`return ApiResponse.success(result);`
  - 组装/转换：`ZTOLogisticsAdapter.subscribeTracking` 存在集合/流式/属性拷贝聚合；`YTOLogisticsAdapter.subscribeTracking` 存在集合/流式/属性拷贝聚合；`SFLogisticsAdapter.subscribeTracking` 存在集合/流式/属性拷贝聚合；`JDLogisticsAdapter.subscribeTracking` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        LogisticsResult.SubscribeResult result = logisticsService.subscribeTracking(providerCode, request);
        return ApiResponse.success(result);
```

`LogisticsService.subscribeTracking`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:51`；方法体共 1 行）：

```java
        return executeWithRetry(providerCode, adapter -> adapter.subscribeTracking(request));
```

`LogisticsService.executeWithRetry`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:97`；方法体共 24 行）：

```java
        LogisticsAdapter adapter = getAdapter(providerCode);
        LogisticsConfig.ProviderConfig providerConfig = getProviderConfig(providerCode);
        int maxRetries = providerConfig.getRetryTimes() != null ? providerConfig.getRetryTimes() : 3;
        int retryCount = 0;
        Exception lastException = null;

        while (retryCount <= maxRetries) {
            try {
                return operation.execute(adapter);
            } catch (Exception e) {
                lastException = e;
                retryCount++;
                if (retryCount <= maxRetries) {
                    try {
                        Thread.sleep(1000L * retryCount);
                    } catch (InterruptedException ie) {
    // …（已截断，共 24 行，其余见源码）
```

`ZTOLogisticsAdapter.subscribeTracking`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:74`；方法体共 11 行）：

```java
        try {
            LogisticsConfig.ZTOConfig ztoConfig = config.getZto();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("billCode", request.getTrackingNumber());
            requestBody.put("callbackUrl", request.getCallbackUrl());
            String url = ztoConfig.getApiUrl() + "/zto/api_utf8/traceInterface!subscribeTrace.action";
            ResponseEntity<Map> response = sendRequest(url, requestBody, ztoConfig);
            return parseSubscribeResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "SUBSCRIBE_FAILED", "中通快递订阅跟踪失败: " + e.getMessage(), e);
        }
```

`YTOLogisticsAdapter.subscribeTracking`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:74`；方法体共 11 行）：

```java
        try {
            LogisticsConfig.YTOConfig ytoConfig = config.getYto();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("logisticCode", request.getTrackingNumber());
            requestBody.put("callbackUrl", request.getCallbackUrl());
            String url = ytoConfig.getApiUrl() + "/track/subscribe";
            ResponseEntity<Map> response = sendRequest(url, requestBody, ytoConfig);
            return parseSubscribeResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "SUBSCRIBE_FAILED", "圆通速递订阅跟踪失败: " + e.getMessage(), e);
        }
```

`SFLogisticsAdapter.subscribeTracking`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:74`；方法体共 12 行）：

```java
        try {
            LogisticsConfig.SFConfig sfConfig = config.getSf();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("trackingNumber", request.getTrackingNumber());
            requestBody.put("callbackUrl", request.getCallbackUrl());
            requestBody.put("phone", request.getPhone());
            String url = sfConfig.getApiUrl() + "/tracking/v1/subscribe";
            ResponseEntity<Map> response = sendRequest(url, requestBody, sfConfig);
            return parseSubscribeResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "SUBSCRIBE_FAILED", "顺丰订阅物流跟踪失败: " + e.getMessage(), e);
        }
```

`JDLogisticsAdapter.subscribeTracking`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:73`；方法体共 11 行）：

```java
        try {
            LogisticsConfig.JDConfig jdConfig = config.getJd();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("waybillCode", request.getTrackingNumber());
            requestBody.put("callbackUrl", request.getCallbackUrl());
            String url = jdConfig.getApiUrl() + "/api/track/subscribe";
            ResponseEntity<Map> response = sendRequest(url, requestBody, jdConfig);
            return parseSubscribeResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "SUBSCRIBE_FAILED", "京东物流订阅跟踪失败: " + e.getMessage(), e);
        }
```

`LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`；方法体共 5 行）：

```java
        LogisticsAdapter adapter = adapterMap.get(providerCode.toUpperCase());
        if (adapter == null) {
            throw new LogisticsException("物流服务商未启用或不存在: " + providerCode);
        }
        return adapter;
```

> 另有 13 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 4 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：LogisticsService.subscribeTracking:52 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLogisticsAdapter, JDLogisticsAdapter；已全部展开，运行时选择待确认；LogisticsService.subscribeTracking:52 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLo…
  - 调用链无本地数据库访问：数据来自第三方 HTTP/SDK 响应（外部接口可用性/返回格式待确认）
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 22. `POST /api/logistics/{providerCode}/label` — 生成电子面单

- **接口标识**：`POST /api/logistics/{providerCode}/label`（Controller：`LogisticsController.generateLabel`，`src/main/java/com/petshop/controller/api/LogisticsController.java:65`；方法头行 `67`）
- **模块/用途**：`integration`；生成电子面单
- **返回类型**：`ApiResponse<LogisticsResult.LabelResult>`

**主要调用链**

- `LogisticsController.generateLabel`（`src/main/java/com/petshop/controller/api/LogisticsController.java:67`）
  - `LogisticsService.generateLabel`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:55`）
    - `LogisticsService.executeWithRetry`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:97`）
      - `LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`）
      - `LogisticsService.getProviderConfig`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:125`）
    - `ZTOLogisticsAdapter.generateLabel`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:91`）
      - `ZTOLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:182`）
        - `ZTOLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:195`）
      - `ZTOLogisticsAdapter.parseLabelResponse`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:279`）
    - `YTOLogisticsAdapter.generateLabel`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:91`）
      - `YTOLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:182`）
        - `YTOLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:194`）
      - `YTOLogisticsAdapter.parseLabelResponse`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:278`）
    - `SFLogisticsAdapter.generateLabel`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:92`）
      - `SFLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:184`）
        - `SFLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:196`）
      - `SFLogisticsAdapter.parseLabelResponse`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:280`）
    - `JDLogisticsAdapter.generateLabel`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:90`）
      - `JDLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:182`）
        - `JDLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:194`）
      - `JDLogisticsAdapter.parseLabelResponse`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:280`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `adapter == null` 时 → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`（LogisticsService.getAdapter:33）。
- **关键分支条件**：
  - [分支] `LogisticsService.executeWithRetry:110` `retryCount <= maxRetries` → `try {; Thread.sleep(1000L * retryCount)`
  - [拒绝/异常] `LogisticsService.getAdapter:33` `adapter == null` → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
  - [分支] `LogisticsService.getProviderConfig:126` `switch (providerCode.toUpperCase())` → `按 case 分支处理（详见实现摘录）`
  - [分支] `ZTOLogisticsAdapter.parseLabelResponse:282` `success != null && success` → `return LogisticsResult.LabelResult.builder()`
  - [分支] `ZTOLogisticsAdapter.parseLabelResponse:291` `else（前面条件均不满足）` → `return LogisticsResult.LabelResult.builder()`
  - [分支] `YTOLogisticsAdapter.parseLabelResponse:281` `success != null && success` → `return LogisticsResult.LabelResult.builder()`
  - [分支] `YTOLogisticsAdapter.parseLabelResponse:290` `else（前面条件均不满足）` → `return LogisticsResult.LabelResult.builder()`
  - [分支] `SFLogisticsAdapter.parseLabelResponse:283` `success != null && success` → `return LogisticsResult.LabelResult.builder()`
  - [分支] `SFLogisticsAdapter.parseLabelResponse:292` `else（前面条件均不满足）` → `return LogisticsResult.LabelResult.builder()`
  - [分支] `JDLogisticsAdapter.parseLabelResponse:283` `success != null && success` → `return LogisticsResult.LabelResult.builder()`
  - [分支] `JDLogisticsAdapter.parseLabelResponse:292` `else（前面条件均不满足）` → `return LogisticsResult.LabelResult.builder()`
- **异常触发条件**：
  - `LogisticsService.executeWithRetry:122` 抛出 `LogisticsException`：`throw new LogisticsException("物流操作失败，已重试" + maxRetries + "次: " + lastException.getMessage(), lastException)`
  - `LogisticsService.getAdapter:34` 抛出 `LogisticsException`：`throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
  - `ZTOLogisticsAdapter.generateLabel:104` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "GENERATE_LABEL_FAILED", "中通快递生成电子面单失败: " + e.getMessage(), e)`
  - `ZTOLogisticsAdapter.generateSignature:206` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `YTOLogisticsAdapter.generateLabel:104` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "GENERATE_LABEL_FAILED", "圆通速递生成电子面单失败: " + e.getMessage(), e)`
  - `YTOLogisticsAdapter.generateSignature:205` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `SFLogisticsAdapter.generateLabel:105` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "GENERATE_LABEL_FAILED", "顺丰生成电子面单失败: " + e.getMessage(), e)`
  - `SFLogisticsAdapter.generateSignature:207` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `JDLogisticsAdapter.generateLabel:103` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "GENERATE_LABEL_FAILED", "京东物流生成电子面单失败: " + e.getMessage(), e)`
  - `JDLogisticsAdapter.generateSignature:207` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；但存在外部 HTTP/SDK 调用，若外部接口非幂等且超时重试/重复提交，可能产生重复外部操作（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 71 行）：`return ApiResponse.success(result);`
  - 组装/转换：`ZTOLogisticsAdapter.generateLabel` 存在集合/流式/属性拷贝聚合；`YTOLogisticsAdapter.generateLabel` 存在集合/流式/属性拷贝聚合；`SFLogisticsAdapter.generateLabel` 存在集合/流式/属性拷贝聚合；`JDLogisticsAdapter.generateLabel` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        LogisticsResult.LabelResult result = logisticsService.generateLabel(providerCode, request);
        return ApiResponse.success(result);
```

`LogisticsService.generateLabel`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:55`；方法体共 1 行）：

```java
        return executeWithRetry(providerCode, adapter -> adapter.generateLabel(request));
```

`LogisticsService.executeWithRetry`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:97`；方法体共 24 行）：

```java
        LogisticsAdapter adapter = getAdapter(providerCode);
        LogisticsConfig.ProviderConfig providerConfig = getProviderConfig(providerCode);
        int maxRetries = providerConfig.getRetryTimes() != null ? providerConfig.getRetryTimes() : 3;
        int retryCount = 0;
        Exception lastException = null;

        while (retryCount <= maxRetries) {
            try {
                return operation.execute(adapter);
            } catch (Exception e) {
                lastException = e;
                retryCount++;
                if (retryCount <= maxRetries) {
                    try {
                        Thread.sleep(1000L * retryCount);
                    } catch (InterruptedException ie) {
    // …（已截断，共 24 行，其余见源码）
```

`ZTOLogisticsAdapter.generateLabel`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:91`；方法体共 12 行）：

```java
        try {
            LogisticsConfig.ZTOConfig ztoConfig = config.getZto();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("billCode", request.getTrackingNumber());
            requestBody.put("format", request.getFormat() != null ? request.getFormat() : "PDF");
            requestBody.put("size", request.getSize() != null ? request.getSize() : "100x150");
            String url = ztoConfig.getApiUrl() + "/zto/api_utf8/elecLabel!printElecLabel.action";
            ResponseEntity<Map> response = sendRequest(url, requestBody, ztoConfig);
            return parseLabelResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "GENERATE_LABEL_FAILED", "中通快递生成电子面单失败: " + e.getMessage(), e);
        }
```

`YTOLogisticsAdapter.generateLabel`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:91`；方法体共 12 行）：

```java
        try {
            LogisticsConfig.YTOConfig ytoConfig = config.getYto();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("logisticCode", request.getTrackingNumber());
            requestBody.put("format", request.getFormat() != null ? request.getFormat() : "PDF");
            requestBody.put("size", request.getSize() != null ? request.getSize() : "100x150");
            String url = ytoConfig.getApiUrl() + "/label/generate";
            ResponseEntity<Map> response = sendRequest(url, requestBody, ytoConfig);
            return parseLabelResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "GENERATE_LABEL_FAILED", "圆通速递生成电子面单失败: " + e.getMessage(), e);
        }
```

`SFLogisticsAdapter.generateLabel`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:92`；方法体共 12 行）：

```java
        try {
            LogisticsConfig.SFConfig sfConfig = config.getSf();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("trackingNumber", request.getTrackingNumber());
            requestBody.put("format", request.getFormat() != null ? request.getFormat() : "PDF");
            requestBody.put("size", request.getSize() != null ? request.getSize() : "100x150");
            String url = sfConfig.getApiUrl() + "/label/v1/generate";
            ResponseEntity<Map> response = sendRequest(url, requestBody, sfConfig);
            return parseLabelResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "GENERATE_LABEL_FAILED", "顺丰生成电子面单失败: " + e.getMessage(), e);
        }
```

`JDLogisticsAdapter.generateLabel`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:90`；方法体共 12 行）：

```java
        try {
            LogisticsConfig.JDConfig jdConfig = config.getJd();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("waybillCode", request.getTrackingNumber());
            requestBody.put("format", request.getFormat() != null ? request.getFormat() : "PDF");
            requestBody.put("size", request.getSize() != null ? request.getSize() : "100x150");
            String url = jdConfig.getApiUrl() + "/api/label/generate";
            ResponseEntity<Map> response = sendRequest(url, requestBody, jdConfig);
            return parseLabelResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "GENERATE_LABEL_FAILED", "京东物流生成电子面单失败: " + e.getMessage(), e);
        }
```

`LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`；方法体共 5 行）：

```java
        LogisticsAdapter adapter = adapterMap.get(providerCode.toUpperCase());
        if (adapter == null) {
            throw new LogisticsException("物流服务商未启用或不存在: " + providerCode);
        }
        return adapter;
```

> 另有 13 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 4 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：LogisticsService.generateLabel:56 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLogisticsAdapter, JDLogisticsAdapter；已全部展开，运行时选择待确认；LogisticsService.generateLabel:56 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLogisticsA…
  - 调用链无本地数据库访问：数据来自第三方 HTTP/SDK 响应（外部接口可用性/返回格式待确认）
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 23. `DELETE /api/logistics/{providerCode}/order/{trackingNumber}` — 取消物流订单

- **接口标识**：`DELETE /api/logistics/{providerCode}/order/{trackingNumber}`（Controller：`LogisticsController.cancelOrder`，`src/main/java/com/petshop/controller/api/LogisticsController.java:74`；方法头行 `76`）
- **模块/用途**：`integration`；取消物流订单
- **返回类型**：`ApiResponse<LogisticsResult.CancelResult>`

**主要调用链**

- `LogisticsController.cancelOrder`（`src/main/java/com/petshop/controller/api/LogisticsController.java:76`）
  - `LogisticsService.cancelOrder`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:59`）
    - `LogisticsService.executeWithRetry`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:97`）
      - `LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`）
      - `LogisticsService.getProviderConfig`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:125`）
    - `ZTOLogisticsAdapter.cancelOrder`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:109`）
      - `ZTOLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:182`）
        - `ZTOLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:195`）
      - `ZTOLogisticsAdapter.parseCancelResponse`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:300`）
    - `YTOLogisticsAdapter.cancelOrder`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:109`）
      - `YTOLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:182`）
        - `YTOLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:194`）
      - `YTOLogisticsAdapter.parseCancelResponse`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:299`）
    - `SFLogisticsAdapter.cancelOrder`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:110`）
      - `SFLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:184`）
        - `SFLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:196`）
      - `SFLogisticsAdapter.parseCancelResponse`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:301`）
    - `JDLogisticsAdapter.cancelOrder`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:108`）
      - `JDLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:182`）
        - `JDLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:194`）
      - `JDLogisticsAdapter.parseCancelResponse`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:301`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `adapter == null` 时 → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`（LogisticsService.getAdapter:33）。
- **关键分支条件**：
  - [分支] `LogisticsService.executeWithRetry:110` `retryCount <= maxRetries` → `try {; Thread.sleep(1000L * retryCount)`
  - [拒绝/异常] `LogisticsService.getAdapter:33` `adapter == null` → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
  - [分支] `LogisticsService.getProviderConfig:126` `switch (providerCode.toUpperCase())` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `LogisticsService.executeWithRetry:122` 抛出 `LogisticsException`：`throw new LogisticsException("物流操作失败，已重试" + maxRetries + "次: " + lastException.getMessage(), lastException)`
  - `LogisticsService.getAdapter:34` 抛出 `LogisticsException`：`throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
  - `ZTOLogisticsAdapter.cancelOrder:120` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "CANCEL_ORDER_FAILED", "中通快递取消订单失败: " + e.getMessage(), e)`
  - `ZTOLogisticsAdapter.generateSignature:206` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `YTOLogisticsAdapter.cancelOrder:120` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "CANCEL_ORDER_FAILED", "圆通速递取消订单失败: " + e.getMessage(), e)`
  - `YTOLogisticsAdapter.generateSignature:205` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `SFLogisticsAdapter.cancelOrder:121` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "CANCEL_ORDER_FAILED", "顺丰取消订单失败: " + e.getMessage(), e)`
  - `SFLogisticsAdapter.generateSignature:207` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `JDLogisticsAdapter.cancelOrder:119` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "CANCEL_ORDER_FAILED", "京东物流取消订单失败: " + e.getMessage(), e)`
  - `JDLogisticsAdapter.generateSignature:207` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；但存在外部 HTTP/SDK 调用，若外部接口非幂等且超时重试/重复提交，可能产生重复外部操作（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 80 行）：`return ApiResponse.success(result);`
  - 组装/转换：`ZTOLogisticsAdapter.cancelOrder` 存在集合/流式/属性拷贝聚合；`YTOLogisticsAdapter.cancelOrder` 存在集合/流式/属性拷贝聚合；`SFLogisticsAdapter.cancelOrder` 存在集合/流式/属性拷贝聚合；`JDLogisticsAdapter.cancelOrder` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        LogisticsResult.CancelResult result = logisticsService.cancelOrder(providerCode, trackingNumber);
        return ApiResponse.success(result);
```

`LogisticsService.cancelOrder`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:59`；方法体共 1 行）：

```java
        return executeWithRetry(providerCode, adapter -> adapter.cancelOrder(trackingNumber));
```

`LogisticsService.executeWithRetry`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:97`；方法体共 24 行）：

```java
        LogisticsAdapter adapter = getAdapter(providerCode);
        LogisticsConfig.ProviderConfig providerConfig = getProviderConfig(providerCode);
        int maxRetries = providerConfig.getRetryTimes() != null ? providerConfig.getRetryTimes() : 3;
        int retryCount = 0;
        Exception lastException = null;

        while (retryCount <= maxRetries) {
            try {
                return operation.execute(adapter);
            } catch (Exception e) {
                lastException = e;
                retryCount++;
                if (retryCount <= maxRetries) {
                    try {
                        Thread.sleep(1000L * retryCount);
                    } catch (InterruptedException ie) {
    // …（已截断，共 24 行，其余见源码）
```

`ZTOLogisticsAdapter.cancelOrder`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:109`；方法体共 10 行）：

```java
        try {
            LogisticsConfig.ZTOConfig ztoConfig = config.getZto();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("billCode", trackingNumber);
            String url = ztoConfig.getApiUrl() + "/zto/api_utf8/orderAction!cancelOrder.action";
            ResponseEntity<Map> response = sendRequest(url, requestBody, ztoConfig);
            return parseCancelResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "CANCEL_ORDER_FAILED", "中通快递取消订单失败: " + e.getMessage(), e);
        }
```

`YTOLogisticsAdapter.cancelOrder`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:109`；方法体共 10 行）：

```java
        try {
            LogisticsConfig.YTOConfig ytoConfig = config.getYto();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("logisticCode", trackingNumber);
            String url = ytoConfig.getApiUrl() + "/order/cancel";
            ResponseEntity<Map> response = sendRequest(url, requestBody, ytoConfig);
            return parseCancelResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "CANCEL_ORDER_FAILED", "圆通速递取消订单失败: " + e.getMessage(), e);
        }
```

`SFLogisticsAdapter.cancelOrder`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:110`；方法体共 10 行）：

```java
        try {
            LogisticsConfig.SFConfig sfConfig = config.getSf();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("trackingNumber", trackingNumber);
            String url = sfConfig.getApiUrl() + "/order/v1/cancel";
            ResponseEntity<Map> response = sendRequest(url, requestBody, sfConfig);
            return parseCancelResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "CANCEL_ORDER_FAILED", "顺丰取消订单失败: " + e.getMessage(), e);
        }
```

`JDLogisticsAdapter.cancelOrder`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:108`；方法体共 10 行）：

```java
        try {
            LogisticsConfig.JDConfig jdConfig = config.getJd();
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("waybillCode", trackingNumber);
            String url = jdConfig.getApiUrl() + "/api/waybill/cancel";
            ResponseEntity<Map> response = sendRequest(url, requestBody, jdConfig);
            return parseCancelResponse(response.getBody());
        } catch (Exception e) {
            throw new LogisticsException(PROVIDER_CODE, "CANCEL_ORDER_FAILED", "京东物流取消订单失败: " + e.getMessage(), e);
        }
```

`LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`；方法体共 5 行）：

```java
        LogisticsAdapter adapter = adapterMap.get(providerCode.toUpperCase());
        if (adapter == null) {
            throw new LogisticsException("物流服务商未启用或不存在: " + providerCode);
        }
        return adapter;
```

> 另有 13 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 4 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：LogisticsService.cancelOrder:60 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLogisticsAdapter, JDLogisticsAdapter；已全部展开，运行时选择待确认；LogisticsService.cancelOrder:60 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLogisticsAdapt…
  - 调用链无本地数据库访问：数据来自第三方 HTTP/SDK 响应（外部接口可用性/返回格式待确认）
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 24. `GET /api/logistics/{providerCode}/tracking/{trackingNumber}` — 获取物流轨迹

- **接口标识**：`GET /api/logistics/{providerCode}/tracking/{trackingNumber}`（Controller：`LogisticsController.getTrackingInfo`，`src/main/java/com/petshop/controller/api/LogisticsController.java:83`；方法头行 `85`）
- **模块/用途**：`integration`；获取物流轨迹
- **返回类型**：`ApiResponse<List<LogisticsResult.TrackInfo>>`

**主要调用链**

- `LogisticsController.getTrackingInfo`（`src/main/java/com/petshop/controller/api/LogisticsController.java:85`）
  - `LogisticsService.getTrackingInfo`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:63`）
    - `LogisticsService.executeWithRetry`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:97`）
      - `LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`）
      - `LogisticsService.getProviderConfig`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:125`）
    - `ZTOLogisticsAdapter.getTrackingInfo`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:125`）
      - `ZTOLogisticsAdapter.queryOrder`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:58`）
        - `ZTOLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:182`）
          - `ZTOLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:195`）
        - `ZTOLogisticsAdapter.parseQueryResponse`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:234`）
    - `YTOLogisticsAdapter.getTrackingInfo`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:125`）
      - `YTOLogisticsAdapter.queryOrder`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:58`）
        - `YTOLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:182`）
          - `YTOLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:194`）
        - `YTOLogisticsAdapter.parseQueryResponse`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:233`）
    - `SFLogisticsAdapter.getTrackingInfo`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:126`）
      - `SFLogisticsAdapter.queryOrder`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:58`）
        - `SFLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:184`）
          - `SFLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:196`）
        - `SFLogisticsAdapter.parseQueryResponse`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:235`）
    - `JDLogisticsAdapter.getTrackingInfo`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:124`）
      - `JDLogisticsAdapter.queryOrder`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:57`）
        - `JDLogisticsAdapter.sendRequest`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:182`）
          - `JDLogisticsAdapter.generateSignature`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:194`）
        - `JDLogisticsAdapter.parseQueryResponse`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:235`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`；JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `adapter == null` 时 → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`（LogisticsService.getAdapter:33）。
- **关键分支条件**：
  - [分支] `LogisticsService.executeWithRetry:110` `retryCount <= maxRetries` → `try {; Thread.sleep(1000L * retryCount)`
  - [拒绝/异常] `LogisticsService.getAdapter:33` `adapter == null` → `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
  - [分支] `LogisticsService.getProviderConfig:126` `switch (providerCode.toUpperCase())` → `按 case 分支处理（详见实现摘录）`
  - [分支] `ZTOLogisticsAdapter.parseQueryResponse:237` `success != null && success` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `ZTOLogisticsAdapter.parseQueryResponse:241` `tracks != null` → `for (Map<String, Object> track : tracks) {; trackInfoList.add(LogisticsResult.TrackInfo.builder()`
  - [分支] `ZTOLogisticsAdapter.parseQueryResponse:260` `else（前面条件均不满足）` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `YTOLogisticsAdapter.parseQueryResponse:236` `success != null && success` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `YTOLogisticsAdapter.parseQueryResponse:240` `tracks != null` → `for (Map<String, Object> track : tracks) {; trackInfoList.add(LogisticsResult.TrackInfo.builder()`
  - [分支] `YTOLogisticsAdapter.parseQueryResponse:259` `else（前面条件均不满足）` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `SFLogisticsAdapter.parseQueryResponse:238` `success != null && success` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `SFLogisticsAdapter.parseQueryResponse:242` `tracks != null` → `for (Map<String, Object> track : tracks) {; trackInfoList.add(LogisticsResult.TrackInfo.builder()`
  - [分支] `SFLogisticsAdapter.parseQueryResponse:261` `else（前面条件均不满足）` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `JDLogisticsAdapter.parseQueryResponse:238` `success != null && success` → `return LogisticsResult.QueryResult.builder()`
  - [分支] `JDLogisticsAdapter.parseQueryResponse:242` `tracks != null` → `for (Map<String, Object> track : tracks) {; trackInfoList.add(LogisticsResult.TrackInfo.builder()`
  - [分支] `JDLogisticsAdapter.parseQueryResponse:261` `else（前面条件均不满足）` → `return LogisticsResult.QueryResult.builder()`
- **异常触发条件**：
  - `LogisticsService.executeWithRetry:122` 抛出 `LogisticsException`：`throw new LogisticsException("物流操作失败，已重试" + maxRetries + "次: " + lastException.getMessage(), lastException)`
  - `LogisticsService.getAdapter:34` 抛出 `LogisticsException`：`throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)`
  - `ZTOLogisticsAdapter.queryOrder:69` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "中通快递查询运单失败: " + e.getMessage(), e)`
  - `ZTOLogisticsAdapter.generateSignature:206` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `YTOLogisticsAdapter.queryOrder:69` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "圆通速递查询运单失败: " + e.getMessage(), e)`
  - `YTOLogisticsAdapter.generateSignature:205` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `SFLogisticsAdapter.queryOrder:69` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "顺丰查询运单失败: " + e.getMessage(), e)`
  - `SFLogisticsAdapter.generateSignature:207` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
  - `JDLogisticsAdapter.queryOrder:68` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "QUERY_ORDER_FAILED", "京东物流查询运单失败: " + e.getMessage(), e)`
  - `JDLogisticsAdapter.generateSignature:207` 抛出 `LogisticsException`：`throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - ZTOLogisticsAdapter.sendRequest:192 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - YTOLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - SFLogisticsAdapter.sendRequest:193 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
  - JDLogisticsAdapter.sendRequest:191 外部类型 RestTemplate 调用 `restTemplate.exchange(url, HttpMethod.POST, entity, Map.class)`
- **幂等处理**：查询接口，无本地写入；外部只读/HTTP GET 重试通常幂等，但外部计费、限流或非 GET 请求的幂等性待确认
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；存在外部查询/HTTP 调用，重复调用可能触发外部计费/限流，但一般不改变本地状态（外部副作用待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 89 行）：`return ApiResponse.success(result);`
  - 组装/转换：`ZTOLogisticsAdapter.getTrackingInfo` 存在集合/流式/属性拷贝聚合；`ZTOLogisticsAdapter.queryOrder` 存在集合/流式/属性拷贝聚合；`ZTOLogisticsAdapter.parseQueryResponse` 存在集合/流式/属性拷贝聚合；`YTOLogisticsAdapter.getTrackingInfo` 存在集合/流式/属性拷贝聚合；`YTOLogisticsAdapter.queryOrder` 存在集合/流式/属性拷贝聚合；`YTOLogisticsAdapter.parseQueryResponse` 存在集合/流式/属性拷贝聚合；`SFLogisticsAdapter.getTrackingInfo` 存在集合/流式/属性拷贝聚合；`SFLogisticsAdapter.queryOrder` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<LogisticsResult.TrackInfo> result = logisticsService.getTrackingInfo(providerCode, trackingNumber);
        return ApiResponse.success(result);
```

`LogisticsService.getTrackingInfo`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:63`；方法体共 1 行）：

```java
        return executeWithRetry(providerCode, adapter -> adapter.getTrackingInfo(trackingNumber));
```

`LogisticsService.executeWithRetry`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:97`；方法体共 24 行）：

```java
        LogisticsAdapter adapter = getAdapter(providerCode);
        LogisticsConfig.ProviderConfig providerConfig = getProviderConfig(providerCode);
        int maxRetries = providerConfig.getRetryTimes() != null ? providerConfig.getRetryTimes() : 3;
        int retryCount = 0;
        Exception lastException = null;

        while (retryCount <= maxRetries) {
            try {
                return operation.execute(adapter);
            } catch (Exception e) {
                lastException = e;
                retryCount++;
                if (retryCount <= maxRetries) {
                    try {
                        Thread.sleep(1000L * retryCount);
                    } catch (InterruptedException ie) {
    // …（已截断，共 24 行，其余见源码）
```

`ZTOLogisticsAdapter.getTrackingInfo`（`src/main/java/com/petshop/integration/logistics/adapter/ZTOLogisticsAdapter.java:125`；方法体共 6 行）：

```java
        try {
            LogisticsResult.QueryResult queryResult = queryOrder(trackingNumber);
            return queryResult.getTrackInfoList() != null ? queryResult.getTrackInfoList() : new ArrayList<>();
        } catch (Exception e) {
            return new ArrayList<>();
        }
```

`YTOLogisticsAdapter.getTrackingInfo`（`src/main/java/com/petshop/integration/logistics/adapter/YTOLogisticsAdapter.java:125`；方法体共 6 行）：

```java
        try {
            LogisticsResult.QueryResult queryResult = queryOrder(trackingNumber);
            return queryResult.getTrackInfoList() != null ? queryResult.getTrackInfoList() : new ArrayList<>();
        } catch (Exception e) {
            return new ArrayList<>();
        }
```

`SFLogisticsAdapter.getTrackingInfo`（`src/main/java/com/petshop/integration/logistics/adapter/SFLogisticsAdapter.java:126`；方法体共 6 行）：

```java
        try {
            LogisticsResult.QueryResult queryResult = queryOrder(trackingNumber);
            return queryResult.getTrackInfoList() != null ? queryResult.getTrackInfoList() : new ArrayList<>();
        } catch (Exception e) {
            return new ArrayList<>();
        }
```

`JDLogisticsAdapter.getTrackingInfo`（`src/main/java/com/petshop/integration/logistics/adapter/JDLogisticsAdapter.java:124`；方法体共 6 行）：

```java
        try {
            LogisticsResult.QueryResult queryResult = queryOrder(trackingNumber);
            return queryResult.getTrackInfoList() != null ? queryResult.getTrackInfoList() : new ArrayList<>();
        } catch (Exception e) {
            return new ArrayList<>();
        }
```

`LogisticsService.getAdapter`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:31`；方法体共 5 行）：

```java
        LogisticsAdapter adapter = adapterMap.get(providerCode.toUpperCase());
        if (adapter == null) {
            throw new LogisticsException("物流服务商未启用或不存在: " + providerCode);
        }
        return adapter;
```

> 另有 17 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 4 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：LogisticsService.getTrackingInfo:64 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLogisticsAdapter, JDLogisticsAdapter；已全部展开，运行时选择待确认；LogisticsService.getTrackingInfo:64 接收者 adapter 静态匹配到多个实现类：ZTOLogisticsAdapter, YTOLogisticsAdapter, SFLogist…
  - 调用链无本地数据库访问：数据来自第三方 HTTP/SDK 响应（外部接口可用性/返回格式待确认）
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 25. `GET /api/logistics/health` — 物流服务健康检查

- **接口标识**：`GET /api/logistics/health`（Controller：`LogisticsController.healthCheck`，`src/main/java/com/petshop/controller/api/LogisticsController.java:92`；方法头行 `94`）
- **模块/用途**：`integration`；物流服务健康检查
- **返回类型**：`ApiResponse<List<LogisticsResult.HealthCheckResult>>`

**主要调用链**

- `LogisticsController.healthCheck`（`src/main/java/com/petshop/controller/api/LogisticsController.java:94`）
  - `LogisticsService.healthCheckAll`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:67`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 96 行）：`return ApiResponse.success(results);`
  - 组装/转换：`LogisticsService.healthCheckAll` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<LogisticsResult.HealthCheckResult> results = logisticsService.healthCheckAll();
        return ApiResponse.success(results);
```

`LogisticsService.healthCheckAll`（`src/main/java/com/petshop/integration/logistics/LogisticsService.java:67`；方法体共 22 行）：

```java
        List<LogisticsResult.HealthCheckResult> results = new ArrayList<>();
        for (Map.Entry<String, LogisticsAdapter> entry : adapterMap.entrySet()) {
            try {
                boolean healthy = entry.getValue().healthCheck();
                results.add(LogisticsResult.HealthCheckResult.builder()
                        .providerCode(entry.getKey())
                        .providerName(entry.getValue().getProviderName())
                        .healthy(healthy)
                        .checkTime(java.time.LocalDateTime.now())
                        .message(healthy ? "正常" : "异常")
                        .build());
            } catch (Exception e) {
                results.add(LogisticsResult.HealthCheckResult.builder()
                        .providerCode(entry.getKey())
                        .providerName(entry.getValue().getProviderName())
                        .healthy(false)
    // …（已截断，共 22 行，其余见源码）
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 26. `POST /api/logistics/callback/{providerCode}` — 物流跟踪回调接口

- **接口标识**：`POST /api/logistics/callback/{providerCode}`（Controller：`LogisticsController.trackingCallback`，`src/main/java/com/petshop/controller/api/LogisticsController.java:99`；方法头行 `101`）
- **模块/用途**：`integration`；物流跟踪回调接口
- **返回类型**：`ApiResponse<Void>`

**主要调用链**

- `LogisticsController.trackingCallback`（`src/main/java/com/petshop/controller/api/LogisticsController.java:101`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 104 行）：`return ApiResponse.success(null);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        return ApiResponse.success(null);
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 27. `POST /api/payment/callback/wechat` — 微信支付回调：处理微信支付异步通知

- **接口标识**：`POST /api/payment/callback/wechat`（Controller：`PaymentCallbackController.wechatCallback`，`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:27`；方法头行 `29`）
- **模块/用途**：`integration`；微信支付回调：处理微信支付异步通知
- **返回类型**：`ResponseEntity<String>`

**主要调用链**

- `PaymentCallbackController.wechatCallback`（`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:29`）
  - `PaymentCallbackController.readRequestBody`（`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:139`）
  - `PaymentService.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentService.java:49`）
    - `PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`）
      - `PaymentConfig.isPaymentEnabled`（`src/main/java/com/petshop/integration/payment/PaymentConfig.java:84`）
      - `ApplePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:39`）
      - `GooglePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:39`）
      - `UnionPayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:38`）
      - `AlipayPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:59`）
      - `WechatPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:41`）
    - `ApplePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:145`）
      - `ApplePayAdapter.verifyApplePaySignature`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:175`）
    - `GooglePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:167`）
      - `GooglePayAdapter.verifyGooglePaySignature`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:197`）
    - `UnionPayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:251`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`）
      - `UnionPayAdapter.verifySign`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:317`）
        - `UnionPayAdapter.buildSignData`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:332`）
        - `UnionPayAdapter.loadCertificate`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:346`）
    - `AlipayPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:301`）
      - `AlipayPaymentAdapter.parseCallbackParams`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:385`）
    - `WechatPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:173`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`）
      - `WechatPaymentAdapter.generateSign`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:310`）
        - `WechatPaymentAdapter.bytesToHex`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:329`）
    - `ApplePayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:122`）
      - `ApplePayAdapter.parsePaymentData`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:167`）
    - `GooglePayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:144`）
      - `GooglePayAdapter.parsePaymentData`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:189`）
    - `UnionPayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:224`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`） — 已展开（见前）
      - `UnionPayAdapter.parseUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:360`）
    - `AlipayPaymentAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:271`）
      - `AlipayPaymentAdapter.parseCallbackParams`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:385`） — 已展开（见前）
      - `AlipayPaymentAdapter.parseAlipayTime`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:371`）
    - `WechatPaymentAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:143`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`） — 已展开（见前）
      - `WechatPaymentAdapter.parseWechatTime`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:345`）
  - `PaymentCallbackHandler.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentCallbackHandler.java:17`）

- **可能产生的副作用**：未发生数据库写入；修改进程内内存集合：PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PaymentCallbackController.wechatCallback` → `PaymentCallbackController.readRequestBody` [遗留核心业务]（PaymentCallbackController:33）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApplePayAdapter.verifyApplePaySignature`、`GooglePayAdapter.verifyGooglePaySignature`、`UnionPayAdapter.loadCertificate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 数据存储为进程内内存集合：`PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）`。数据不落数据库，应用重启丢失、多实例数据不一致；并发写取决于容器与业务同步。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!adapter.verifyCallback(callbackData, signature)` 时 → `throw new PaymentException("签名验证失败")`（PaymentService.handleCallback:54）；当 `!paymentConfig.isPaymentEnabled(method)` 时 → `throw new PaymentException("支付方式未启用: " + method.getDescription())`（PaymentService.getAdapter:96）；当 `!"SUCCESS".equals(response.get("return_code"))` 时 → `throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`（WechatPaymentAdapter.handleCallback:149）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [拒绝/异常] `PaymentService.handleCallback:54` `!adapter.verifyCallback(callbackData, signature)` → `throw new PaymentException("签名验证失败")`
  - [拒绝/异常] `PaymentService.getAdapter:96` `!paymentConfig.isPaymentEnabled(method)` → `throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - [分支] `PaymentConfig.isPaymentEnabled:85` `switch (method)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `UnionPayAdapter.parseResponse:405` `response == null || response.isEmpty()` → `return result`
  - [分支] `UnionPayAdapter.parseResponse:412` `keyValue.length == 2` → `result.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], StandardCharsets.UTF_8))`
  - [分支] `AlipayPaymentAdapter.parseCallbackParams:390` `keyValue.length == 2` → `params.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], java.nio.charset.StandardCharsets.UTF_8))`
  - [分支] `UnionPayAdapter.parseUnionPayTime:361` `time == null || time.isEmpty()` → `return null`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:372` `time == null` → `return null`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:375` `time instanceof java.util.Date` → `return ((java.util.Date) time).toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDateTime()`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:379` `timeStr.isEmpty()` → `return null`
  - [拒绝/异常] `WechatPaymentAdapter.handleCallback:149` `!"SUCCESS".equals(response.get("return_code"))` → `throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`
  - [分支] `WechatPaymentAdapter.parseWechatTime:346` `time == null || time.isEmpty()` → `return null`
- **异常触发条件**：
  - `PaymentService.handleCallback:55` 抛出 `PaymentException`：`throw new PaymentException("签名验证失败")`
  - `PaymentService.getAdapter:97` 抛出 `PaymentException`：`throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - `WechatPaymentAdapter.parseXmlResponse:399` 抛出 `PaymentException`：`throw new PaymentException("解析微信支付响应失败", e)`
  - `WechatPaymentAdapter.generateSign:325` 抛出 `PaymentException`：`throw new PaymentException("生成签名失败", e)`
  - `ApplePayAdapter.handleCallback:140` 抛出 `PaymentException`：`throw new PaymentException("Apple Pay回调处理失败: " + e.getMessage())`
  - `GooglePayAdapter.handleCallback:162` 抛出 `PaymentException`：`throw new PaymentException("Google Pay回调处理失败: " + e.getMessage())`
  - `UnionPayAdapter.handleCallback:246` 抛出 `PaymentException`：`throw new PaymentException("处理银联回调失败: " + e.getMessage(), e)`
  - `AlipayPaymentAdapter.handleCallback:296` 抛出 `PaymentException`：`throw new PaymentException("处理支付宝回调失败: " + e.getMessage(), e)`
  - `WechatPaymentAdapter.handleCallback:150` 抛出 `PaymentException`：`throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`
  - `WechatPaymentAdapter.handleCallback:168` 抛出 `PaymentException`：`throw new PaymentException("处理微信支付回调失败: " + e.getMessage(), e)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 进程内内存集合读写：`PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据库写入；但修改进程内内存集合（PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>））。单操作原子性取决于容器，读-改-写/检查后写入仍可能并发竞态；多实例数据不一致（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 41 行）：`return ResponseEntity.ok("{\"code\":\"SUCCESS\",\"message\":\"成功\"}");`
  - Controller 返回（第 44 行）：`return ResponseEntity.ok("{\"code\":\"FAIL\",\"message\":\"" + e.getMessage() + "\"}");`
  - Controller 返回（第 47 行）：`return ResponseEntity.ok("{\"code\":\"FAIL\",\"message\":\"系统异常\"}");`
  - 组装/转换：`PaymentService.getAdapter` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.parseResponse` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildSignData` 存在集合/流式/属性拷贝聚合；`AlipayPaymentAdapter.parseCallbackParams` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.parseXmlResponse` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.generateSign` 存在集合/流式/属性拷贝聚合；`ApplePayAdapter.parsePaymentData` 存在集合/流式/属性拷贝聚合；`GooglePayAdapter.parsePaymentData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            String callbackData = readRequestBody(request);
            String signature = request.getHeader("Wechatpay-Signature");

            PaymentCallback callback = paymentService.handleCallback(
                    PaymentMethod.WECHAT, callbackData, signature);

            callbackHandler.handleCallback(callback);

            return ResponseEntity.ok("{\"code\":\"SUCCESS\",\"message\":\"成功\"}");
        } catch (PaymentException e) {
            return ResponseEntity.ok("{\"code\":\"FAIL\",\"message\":\"" + e.getMessage() + "\"}");
        } catch (Exception e) {
            return ResponseEntity.ok("{\"code\":\"FAIL\",\"message\":\"系统异常\"}");
        }
```

`PaymentService.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentService.java:49`；方法体共 7 行）：

```java
        PaymentAdapter adapter = getAdapter(method);

        if (!adapter.verifyCallback(callbackData, signature)) {
            throw new PaymentException("签名验证失败");
        }

        return adapter.handleCallback(callbackData);
```

`PaymentCallbackHandler.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentCallbackHandler.java:17`；方法体共 1 行）：

```java
        processedCallbacks.put(callback.getOrderId(), new PaymentCallbackRecord());
```

`PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`；方法体共 10 行）：

```java
        return adapterMap.computeIfAbsent(method.getCode(), k -> {
            if (!paymentConfig.isPaymentEnabled(method)) {
                throw new PaymentException("支付方式未启用: " + method.getDescription());
            }

            return paymentAdapters.stream()
                    .filter(adapter -> adapter.getPaymentMethod() == method)
                    .findFirst()
                    .orElseThrow(() -> new PaymentException("未找到支付适配器: " + method.getDescription()));
        });
```

`ApplePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:145`；方法体共 5 行）：

```java
        try {
            return verifyApplePaySignature(callbackData, signature);
        } catch (Exception e) {
            return false;
        }
```

`GooglePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:167`；方法体共 5 行）：

```java
        try {
            return verifyGooglePaySignature(callbackData, signature);
        } catch (Exception e) {
            return false;
        }
```

`UnionPayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:251`；方法体共 6 行）：

```java
        try {
            Map<String, String> params = parseResponse(callbackData);
            return verifySign(params);
        } catch (Exception e) {
            return false;
        }
```

`AlipayPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:301`；方法体共 11 行）：

```java
        try {
            Map<String, String> params = parseCallbackParams(callbackData);
            return AlipaySignature.rsaCheckV1(
                    params,
                    paymentConfig.getAlipay().getAlipayPublicKey(),
                    paymentConfig.getAlipay().getCharset(),
                    paymentConfig.getAlipay().getSignType()
            );
        } catch (AlipayApiException e) {
            return false;
        }
```

> 另有 27 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 15 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdapter, AlipayPaymentAdapter, WechatPaymentAdapter；已全部展开，运行时选择待确认；PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdap…
  - 存在进程内内存集合存储：PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）。持久化/多实例一致性/并发安全需确认（迁移通常需改为数据库或共享缓存）
  - 调用链服务方法为占位/桩实现（ApplePayAdapter.verifyApplePaySignature、GooglePayAdapter.verifyGooglePaySignature、UnionPayAdapter.loadCertificate），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 28. `POST /api/payment/callback/alipay` — 支付宝回调：处理支付宝异步通知

- **接口标识**：`POST /api/payment/callback/alipay`（Controller：`PaymentCallbackController.alipayCallback`，`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:51`；方法头行 `53`）
- **模块/用途**：`integration`；支付宝回调：处理支付宝异步通知
- **返回类型**：`ResponseEntity<String>`

**主要调用链**

- `PaymentCallbackController.alipayCallback`（`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:53`）
  - `PaymentCallbackController.buildCallbackData`（`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:154`）
  - `PaymentService.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentService.java:49`）
    - `PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`）
      - `PaymentConfig.isPaymentEnabled`（`src/main/java/com/petshop/integration/payment/PaymentConfig.java:84`）
      - `ApplePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:39`）
      - `GooglePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:39`）
      - `UnionPayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:38`）
      - `AlipayPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:59`）
      - `WechatPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:41`）
    - `ApplePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:145`）
      - `ApplePayAdapter.verifyApplePaySignature`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:175`）
    - `GooglePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:167`）
      - `GooglePayAdapter.verifyGooglePaySignature`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:197`）
    - `UnionPayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:251`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`）
      - `UnionPayAdapter.verifySign`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:317`）
        - `UnionPayAdapter.buildSignData`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:332`）
        - `UnionPayAdapter.loadCertificate`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:346`）
    - `AlipayPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:301`）
      - `AlipayPaymentAdapter.parseCallbackParams`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:385`）
    - `WechatPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:173`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`）
      - `WechatPaymentAdapter.generateSign`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:310`）
        - `WechatPaymentAdapter.bytesToHex`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:329`）
    - `ApplePayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:122`）
      - `ApplePayAdapter.parsePaymentData`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:167`）
    - `GooglePayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:144`）
      - `GooglePayAdapter.parsePaymentData`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:189`）
    - `UnionPayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:224`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`） — 已展开（见前）
      - `UnionPayAdapter.parseUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:360`）
    - `AlipayPaymentAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:271`）
      - `AlipayPaymentAdapter.parseCallbackParams`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:385`） — 已展开（见前）
      - `AlipayPaymentAdapter.parseAlipayTime`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:371`）
    - `WechatPaymentAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:143`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`） — 已展开（见前）
      - `WechatPaymentAdapter.parseWechatTime`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:345`）
  - `PaymentCallbackHandler.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentCallbackHandler.java:17`）

- **可能产生的副作用**：未发生数据库写入；修改进程内内存集合：PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PaymentCallbackController.alipayCallback` → `PaymentCallbackController.buildCallbackData` [遗留核心业务]（PaymentCallbackController:57）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApplePayAdapter.verifyApplePaySignature`、`GooglePayAdapter.verifyGooglePaySignature`、`UnionPayAdapter.loadCertificate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 数据存储为进程内内存集合：`PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）`。数据不落数据库，应用重启丢失、多实例数据不一致；并发写取决于容器与业务同步。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!adapter.verifyCallback(callbackData, signature)` 时 → `throw new PaymentException("签名验证失败")`（PaymentService.handleCallback:54）；当 `!paymentConfig.isPaymentEnabled(method)` 时 → `throw new PaymentException("支付方式未启用: " + method.getDescription())`（PaymentService.getAdapter:96）；当 `!"SUCCESS".equals(response.get("return_code"))` 时 → `throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`（WechatPaymentAdapter.handleCallback:149）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PaymentCallbackController.buildCallbackData:163` `!first` → `sb.append("&")`
  - [拒绝/异常] `PaymentService.handleCallback:54` `!adapter.verifyCallback(callbackData, signature)` → `throw new PaymentException("签名验证失败")`
  - [拒绝/异常] `PaymentService.getAdapter:96` `!paymentConfig.isPaymentEnabled(method)` → `throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - [分支] `PaymentConfig.isPaymentEnabled:85` `switch (method)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `UnionPayAdapter.parseResponse:405` `response == null || response.isEmpty()` → `return result`
  - [分支] `UnionPayAdapter.parseResponse:412` `keyValue.length == 2` → `result.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], StandardCharsets.UTF_8))`
  - [分支] `AlipayPaymentAdapter.parseCallbackParams:390` `keyValue.length == 2` → `params.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], java.nio.charset.StandardCharsets.UTF_8))`
  - [分支] `UnionPayAdapter.parseUnionPayTime:361` `time == null || time.isEmpty()` → `return null`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:372` `time == null` → `return null`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:375` `time instanceof java.util.Date` → `return ((java.util.Date) time).toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDateTime()`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:379` `timeStr.isEmpty()` → `return null`
  - [拒绝/异常] `WechatPaymentAdapter.handleCallback:149` `!"SUCCESS".equals(response.get("return_code"))` → `throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`
  - [分支] `WechatPaymentAdapter.parseWechatTime:346` `time == null || time.isEmpty()` → `return null`
- **异常触发条件**：
  - `PaymentService.handleCallback:55` 抛出 `PaymentException`：`throw new PaymentException("签名验证失败")`
  - `PaymentService.getAdapter:97` 抛出 `PaymentException`：`throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - `WechatPaymentAdapter.parseXmlResponse:399` 抛出 `PaymentException`：`throw new PaymentException("解析微信支付响应失败", e)`
  - `WechatPaymentAdapter.generateSign:325` 抛出 `PaymentException`：`throw new PaymentException("生成签名失败", e)`
  - `ApplePayAdapter.handleCallback:140` 抛出 `PaymentException`：`throw new PaymentException("Apple Pay回调处理失败: " + e.getMessage())`
  - `GooglePayAdapter.handleCallback:162` 抛出 `PaymentException`：`throw new PaymentException("Google Pay回调处理失败: " + e.getMessage())`
  - `UnionPayAdapter.handleCallback:246` 抛出 `PaymentException`：`throw new PaymentException("处理银联回调失败: " + e.getMessage(), e)`
  - `AlipayPaymentAdapter.handleCallback:296` 抛出 `PaymentException`：`throw new PaymentException("处理支付宝回调失败: " + e.getMessage(), e)`
  - `WechatPaymentAdapter.handleCallback:150` 抛出 `PaymentException`：`throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`
  - `WechatPaymentAdapter.handleCallback:168` 抛出 `PaymentException`：`throw new PaymentException("处理微信支付回调失败: " + e.getMessage(), e)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 进程内内存集合读写：`PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据库写入；但修改进程内内存集合（PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>））。单操作原子性取决于容器，读-改-写/检查后写入仍可能并发竞态；多实例数据不一致（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 65 行）：`return ResponseEntity.ok("success");`
  - Controller 返回（第 68 行）：`return ResponseEntity.ok("fail");`
  - Controller 返回（第 71 行）：`return ResponseEntity.ok("fail");`
  - 组装/转换：`PaymentService.getAdapter` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.parseResponse` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildSignData` 存在集合/流式/属性拷贝聚合；`AlipayPaymentAdapter.parseCallbackParams` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.parseXmlResponse` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.generateSign` 存在集合/流式/属性拷贝聚合；`ApplePayAdapter.parsePaymentData` 存在集合/流式/属性拷贝聚合；`GooglePayAdapter.parsePaymentData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            String callbackData = buildCallbackData(request);
            String signature = request.getParameter("sign");

            PaymentCallback callback = paymentService.handleCallback(
                    PaymentMethod.ALIPAY, callbackData, signature);

            callbackHandler.handleCallback(callback);

            return ResponseEntity.ok("success");
        } catch (PaymentException e) {
            return ResponseEntity.ok("fail");
        } catch (Exception e) {
            return ResponseEntity.ok("fail");
        }
```

`PaymentService.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentService.java:49`；方法体共 7 行）：

```java
        PaymentAdapter adapter = getAdapter(method);

        if (!adapter.verifyCallback(callbackData, signature)) {
            throw new PaymentException("签名验证失败");
        }

        return adapter.handleCallback(callbackData);
```

`PaymentCallbackHandler.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentCallbackHandler.java:17`；方法体共 1 行）：

```java
        processedCallbacks.put(callback.getOrderId(), new PaymentCallbackRecord());
```

`PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`；方法体共 10 行）：

```java
        return adapterMap.computeIfAbsent(method.getCode(), k -> {
            if (!paymentConfig.isPaymentEnabled(method)) {
                throw new PaymentException("支付方式未启用: " + method.getDescription());
            }

            return paymentAdapters.stream()
                    .filter(adapter -> adapter.getPaymentMethod() == method)
                    .findFirst()
                    .orElseThrow(() -> new PaymentException("未找到支付适配器: " + method.getDescription()));
        });
```

`ApplePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:145`；方法体共 5 行）：

```java
        try {
            return verifyApplePaySignature(callbackData, signature);
        } catch (Exception e) {
            return false;
        }
```

`GooglePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:167`；方法体共 5 行）：

```java
        try {
            return verifyGooglePaySignature(callbackData, signature);
        } catch (Exception e) {
            return false;
        }
```

`UnionPayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:251`；方法体共 6 行）：

```java
        try {
            Map<String, String> params = parseResponse(callbackData);
            return verifySign(params);
        } catch (Exception e) {
            return false;
        }
```

`AlipayPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:301`；方法体共 11 行）：

```java
        try {
            Map<String, String> params = parseCallbackParams(callbackData);
            return AlipaySignature.rsaCheckV1(
                    params,
                    paymentConfig.getAlipay().getAlipayPublicKey(),
                    paymentConfig.getAlipay().getCharset(),
                    paymentConfig.getAlipay().getSignType()
            );
        } catch (AlipayApiException e) {
            return false;
        }
```

> 另有 27 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 15 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdapter, AlipayPaymentAdapter, WechatPaymentAdapter；已全部展开，运行时选择待确认；PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdap…
  - 存在进程内内存集合存储：PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）。持久化/多实例一致性/并发安全需确认（迁移通常需改为数据库或共享缓存）
  - 调用链服务方法为占位/桩实现（ApplePayAdapter.verifyApplePaySignature、GooglePayAdapter.verifyGooglePaySignature、UnionPayAdapter.loadCertificate），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 29. `POST /api/payment/callback/unionpay` — 银联支付回调：处理银联支付异步通知

- **接口标识**：`POST /api/payment/callback/unionpay`（Controller：`PaymentCallbackController.unionpayCallback`，`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:75`；方法头行 `77`）
- **模块/用途**：`integration`；银联支付回调：处理银联支付异步通知
- **返回类型**：`ResponseEntity<String>`

**主要调用链**

- `PaymentCallbackController.unionpayCallback`（`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:77`）
  - `PaymentCallbackController.buildCallbackData`（`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:154`）
  - `PaymentService.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentService.java:49`）
    - `PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`）
      - `PaymentConfig.isPaymentEnabled`（`src/main/java/com/petshop/integration/payment/PaymentConfig.java:84`）
      - `ApplePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:39`）
      - `GooglePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:39`）
      - `UnionPayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:38`）
      - `AlipayPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:59`）
      - `WechatPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:41`）
    - `ApplePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:145`）
      - `ApplePayAdapter.verifyApplePaySignature`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:175`）
    - `GooglePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:167`）
      - `GooglePayAdapter.verifyGooglePaySignature`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:197`）
    - `UnionPayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:251`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`）
      - `UnionPayAdapter.verifySign`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:317`）
        - `UnionPayAdapter.buildSignData`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:332`）
        - `UnionPayAdapter.loadCertificate`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:346`）
    - `AlipayPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:301`）
      - `AlipayPaymentAdapter.parseCallbackParams`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:385`）
    - `WechatPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:173`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`）
      - `WechatPaymentAdapter.generateSign`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:310`）
        - `WechatPaymentAdapter.bytesToHex`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:329`）
    - `ApplePayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:122`）
      - `ApplePayAdapter.parsePaymentData`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:167`）
    - `GooglePayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:144`）
      - `GooglePayAdapter.parsePaymentData`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:189`）
    - `UnionPayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:224`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`） — 已展开（见前）
      - `UnionPayAdapter.parseUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:360`）
    - `AlipayPaymentAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:271`）
      - `AlipayPaymentAdapter.parseCallbackParams`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:385`） — 已展开（见前）
      - `AlipayPaymentAdapter.parseAlipayTime`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:371`）
    - `WechatPaymentAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:143`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`） — 已展开（见前）
      - `WechatPaymentAdapter.parseWechatTime`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:345`）
  - `PaymentCallbackHandler.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentCallbackHandler.java:17`）

- **可能产生的副作用**：未发生数据库写入；修改进程内内存集合：PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PaymentCallbackController.unionpayCallback` → `PaymentCallbackController.buildCallbackData` [遗留核心业务]（PaymentCallbackController:81）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApplePayAdapter.verifyApplePaySignature`、`GooglePayAdapter.verifyGooglePaySignature`、`UnionPayAdapter.loadCertificate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 数据存储为进程内内存集合：`PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）`。数据不落数据库，应用重启丢失、多实例数据不一致；并发写取决于容器与业务同步。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!adapter.verifyCallback(callbackData, signature)` 时 → `throw new PaymentException("签名验证失败")`（PaymentService.handleCallback:54）；当 `!paymentConfig.isPaymentEnabled(method)` 时 → `throw new PaymentException("支付方式未启用: " + method.getDescription())`（PaymentService.getAdapter:96）；当 `!"SUCCESS".equals(response.get("return_code"))` 时 → `throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`（WechatPaymentAdapter.handleCallback:149）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PaymentCallbackController.buildCallbackData:163` `!first` → `sb.append("&")`
  - [拒绝/异常] `PaymentService.handleCallback:54` `!adapter.verifyCallback(callbackData, signature)` → `throw new PaymentException("签名验证失败")`
  - [拒绝/异常] `PaymentService.getAdapter:96` `!paymentConfig.isPaymentEnabled(method)` → `throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - [分支] `PaymentConfig.isPaymentEnabled:85` `switch (method)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `UnionPayAdapter.parseResponse:405` `response == null || response.isEmpty()` → `return result`
  - [分支] `UnionPayAdapter.parseResponse:412` `keyValue.length == 2` → `result.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], StandardCharsets.UTF_8))`
  - [分支] `AlipayPaymentAdapter.parseCallbackParams:390` `keyValue.length == 2` → `params.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], java.nio.charset.StandardCharsets.UTF_8))`
  - [分支] `UnionPayAdapter.parseUnionPayTime:361` `time == null || time.isEmpty()` → `return null`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:372` `time == null` → `return null`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:375` `time instanceof java.util.Date` → `return ((java.util.Date) time).toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDateTime()`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:379` `timeStr.isEmpty()` → `return null`
  - [拒绝/异常] `WechatPaymentAdapter.handleCallback:149` `!"SUCCESS".equals(response.get("return_code"))` → `throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`
  - [分支] `WechatPaymentAdapter.parseWechatTime:346` `time == null || time.isEmpty()` → `return null`
- **异常触发条件**：
  - `PaymentService.handleCallback:55` 抛出 `PaymentException`：`throw new PaymentException("签名验证失败")`
  - `PaymentService.getAdapter:97` 抛出 `PaymentException`：`throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - `WechatPaymentAdapter.parseXmlResponse:399` 抛出 `PaymentException`：`throw new PaymentException("解析微信支付响应失败", e)`
  - `WechatPaymentAdapter.generateSign:325` 抛出 `PaymentException`：`throw new PaymentException("生成签名失败", e)`
  - `ApplePayAdapter.handleCallback:140` 抛出 `PaymentException`：`throw new PaymentException("Apple Pay回调处理失败: " + e.getMessage())`
  - `GooglePayAdapter.handleCallback:162` 抛出 `PaymentException`：`throw new PaymentException("Google Pay回调处理失败: " + e.getMessage())`
  - `UnionPayAdapter.handleCallback:246` 抛出 `PaymentException`：`throw new PaymentException("处理银联回调失败: " + e.getMessage(), e)`
  - `AlipayPaymentAdapter.handleCallback:296` 抛出 `PaymentException`：`throw new PaymentException("处理支付宝回调失败: " + e.getMessage(), e)`
  - `WechatPaymentAdapter.handleCallback:150` 抛出 `PaymentException`：`throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`
  - `WechatPaymentAdapter.handleCallback:168` 抛出 `PaymentException`：`throw new PaymentException("处理微信支付回调失败: " + e.getMessage(), e)`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 进程内内存集合读写：`PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据库写入；但修改进程内内存集合（PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>））。单操作原子性取决于容器，读-改-写/检查后写入仍可能并发竞态；多实例数据不一致（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 89 行）：`return ResponseEntity.ok("success");`
  - Controller 返回（第 92 行）：`return ResponseEntity.ok("fail");`
  - Controller 返回（第 95 行）：`return ResponseEntity.ok("fail");`
  - 组装/转换：`PaymentService.getAdapter` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.parseResponse` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildSignData` 存在集合/流式/属性拷贝聚合；`AlipayPaymentAdapter.parseCallbackParams` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.parseXmlResponse` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.generateSign` 存在集合/流式/属性拷贝聚合；`ApplePayAdapter.parsePaymentData` 存在集合/流式/属性拷贝聚合；`GooglePayAdapter.parsePaymentData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            String callbackData = buildCallbackData(request);
            String signature = request.getParameter("signature");

            PaymentCallback callback = paymentService.handleCallback(
                    PaymentMethod.UNIONPAY, callbackData, signature);

            callbackHandler.handleCallback(callback);

            return ResponseEntity.ok("success");
        } catch (PaymentException e) {
            return ResponseEntity.ok("fail");
        } catch (Exception e) {
            return ResponseEntity.ok("fail");
        }
```

`PaymentService.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentService.java:49`；方法体共 7 行）：

```java
        PaymentAdapter adapter = getAdapter(method);

        if (!adapter.verifyCallback(callbackData, signature)) {
            throw new PaymentException("签名验证失败");
        }

        return adapter.handleCallback(callbackData);
```

`PaymentCallbackHandler.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentCallbackHandler.java:17`；方法体共 1 行）：

```java
        processedCallbacks.put(callback.getOrderId(), new PaymentCallbackRecord());
```

`PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`；方法体共 10 行）：

```java
        return adapterMap.computeIfAbsent(method.getCode(), k -> {
            if (!paymentConfig.isPaymentEnabled(method)) {
                throw new PaymentException("支付方式未启用: " + method.getDescription());
            }

            return paymentAdapters.stream()
                    .filter(adapter -> adapter.getPaymentMethod() == method)
                    .findFirst()
                    .orElseThrow(() -> new PaymentException("未找到支付适配器: " + method.getDescription()));
        });
```

`ApplePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:145`；方法体共 5 行）：

```java
        try {
            return verifyApplePaySignature(callbackData, signature);
        } catch (Exception e) {
            return false;
        }
```

`GooglePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:167`；方法体共 5 行）：

```java
        try {
            return verifyGooglePaySignature(callbackData, signature);
        } catch (Exception e) {
            return false;
        }
```

`UnionPayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:251`；方法体共 6 行）：

```java
        try {
            Map<String, String> params = parseResponse(callbackData);
            return verifySign(params);
        } catch (Exception e) {
            return false;
        }
```

`AlipayPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:301`；方法体共 11 行）：

```java
        try {
            Map<String, String> params = parseCallbackParams(callbackData);
            return AlipaySignature.rsaCheckV1(
                    params,
                    paymentConfig.getAlipay().getAlipayPublicKey(),
                    paymentConfig.getAlipay().getCharset(),
                    paymentConfig.getAlipay().getSignType()
            );
        } catch (AlipayApiException e) {
            return false;
        }
```

> 另有 27 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 15 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdapter, AlipayPaymentAdapter, WechatPaymentAdapter；已全部展开，运行时选择待确认；PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdap…
  - 存在进程内内存集合存储：PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）。持久化/多实例一致性/并发安全需确认（迁移通常需改为数据库或共享缓存）
  - 调用链服务方法为占位/桩实现（ApplePayAdapter.verifyApplePaySignature、GooglePayAdapter.verifyGooglePaySignature、UnionPayAdapter.loadCertificate），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 30. `POST /api/payment/callback/applepay` — Apple Pay回调：处理Apple Pay支付通知

- **接口标识**：`POST /api/payment/callback/applepay`（Controller：`PaymentCallbackController.applepayCallback`，`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:99`；方法头行 `101`）
- **模块/用途**：`integration`；Apple Pay回调：处理Apple Pay支付通知
- **返回类型**：`ResponseEntity<ApiResponse<PaymentCallback>>`

**主要调用链**

- `PaymentCallbackController.applepayCallback`（`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:101`）
  - `PaymentService.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentService.java:49`）
    - `PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`）
      - `PaymentConfig.isPaymentEnabled`（`src/main/java/com/petshop/integration/payment/PaymentConfig.java:84`）
      - `ApplePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:39`）
      - `GooglePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:39`）
      - `UnionPayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:38`）
      - `AlipayPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:59`）
      - `WechatPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:41`）
    - `ApplePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:145`）
      - `ApplePayAdapter.verifyApplePaySignature`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:175`）
    - `GooglePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:167`）
      - `GooglePayAdapter.verifyGooglePaySignature`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:197`）
    - `UnionPayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:251`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`）
      - `UnionPayAdapter.verifySign`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:317`）
        - `UnionPayAdapter.buildSignData`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:332`）
        - `UnionPayAdapter.loadCertificate`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:346`）
    - `AlipayPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:301`）
      - `AlipayPaymentAdapter.parseCallbackParams`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:385`）
    - `WechatPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:173`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`）
      - `WechatPaymentAdapter.generateSign`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:310`）
        - `WechatPaymentAdapter.bytesToHex`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:329`）
    - `ApplePayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:122`）
      - `ApplePayAdapter.parsePaymentData`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:167`）
    - `GooglePayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:144`）
      - `GooglePayAdapter.parsePaymentData`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:189`）
    - `UnionPayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:224`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`） — 已展开（见前）
      - `UnionPayAdapter.parseUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:360`）
    - `AlipayPaymentAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:271`）
      - `AlipayPaymentAdapter.parseCallbackParams`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:385`） — 已展开（见前）
      - `AlipayPaymentAdapter.parseAlipayTime`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:371`）
    - `WechatPaymentAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:143`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`） — 已展开（见前）
      - `WechatPaymentAdapter.parseWechatTime`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:345`）
  - `PaymentCallbackHandler.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentCallbackHandler.java:17`）

- **可能产生的副作用**：未发生数据库写入；修改进程内内存集合：PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApplePayAdapter.verifyApplePaySignature`、`GooglePayAdapter.verifyGooglePaySignature`、`UnionPayAdapter.loadCertificate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 数据存储为进程内内存集合：`PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）`。数据不落数据库，应用重启丢失、多实例数据不一致；并发写取决于容器与业务同步。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!adapter.verifyCallback(callbackData, signature)` 时 → `throw new PaymentException("签名验证失败")`（PaymentService.handleCallback:54）；当 `!paymentConfig.isPaymentEnabled(method)` 时 → `throw new PaymentException("支付方式未启用: " + method.getDescription())`（PaymentService.getAdapter:96）；当 `!"SUCCESS".equals(response.get("return_code"))` 时 → `throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`（WechatPaymentAdapter.handleCallback:149）。
- **关键分支条件**：
  - [拒绝/异常] `PaymentService.handleCallback:54` `!adapter.verifyCallback(callbackData, signature)` → `throw new PaymentException("签名验证失败")`
  - [拒绝/异常] `PaymentService.getAdapter:96` `!paymentConfig.isPaymentEnabled(method)` → `throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - [分支] `PaymentConfig.isPaymentEnabled:85` `switch (method)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `UnionPayAdapter.parseResponse:405` `response == null || response.isEmpty()` → `return result`
  - [分支] `UnionPayAdapter.parseResponse:412` `keyValue.length == 2` → `result.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], StandardCharsets.UTF_8))`
  - [分支] `AlipayPaymentAdapter.parseCallbackParams:390` `keyValue.length == 2` → `params.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], java.nio.charset.StandardCharsets.UTF_8))`
  - [分支] `UnionPayAdapter.parseUnionPayTime:361` `time == null || time.isEmpty()` → `return null`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:372` `time == null` → `return null`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:375` `time instanceof java.util.Date` → `return ((java.util.Date) time).toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDateTime()`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:379` `timeStr.isEmpty()` → `return null`
  - [拒绝/异常] `WechatPaymentAdapter.handleCallback:149` `!"SUCCESS".equals(response.get("return_code"))` → `throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`
  - [分支] `WechatPaymentAdapter.parseWechatTime:346` `time == null || time.isEmpty()` → `return null`
- **异常触发条件**：
  - `PaymentService.handleCallback:55` 抛出 `PaymentException`：`throw new PaymentException("签名验证失败")`
  - `PaymentService.getAdapter:97` 抛出 `PaymentException`：`throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - `WechatPaymentAdapter.parseXmlResponse:399` 抛出 `PaymentException`：`throw new PaymentException("解析微信支付响应失败", e)`
  - `WechatPaymentAdapter.generateSign:325` 抛出 `PaymentException`：`throw new PaymentException("生成签名失败", e)`
  - `ApplePayAdapter.handleCallback:140` 抛出 `PaymentException`：`throw new PaymentException("Apple Pay回调处理失败: " + e.getMessage())`
  - `GooglePayAdapter.handleCallback:162` 抛出 `PaymentException`：`throw new PaymentException("Google Pay回调处理失败: " + e.getMessage())`
  - `UnionPayAdapter.handleCallback:246` 抛出 `PaymentException`：`throw new PaymentException("处理银联回调失败: " + e.getMessage(), e)`
  - `AlipayPaymentAdapter.handleCallback:296` 抛出 `PaymentException`：`throw new PaymentException("处理支付宝回调失败: " + e.getMessage(), e)`
  - `WechatPaymentAdapter.handleCallback:150` 抛出 `PaymentException`：`throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`
  - `WechatPaymentAdapter.handleCallback:168` 抛出 `PaymentException`：`throw new PaymentException("处理微信支付回调失败: " + e.getMessage(), e)`
  - `PaymentCallbackController.applepayCallback:115` 错误返回：`return ResponseEntity.ok(ApiResponse.error(e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 进程内内存集合读写：`PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据库写入；但修改进程内内存集合（PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>））。单操作原子性取决于容器，读-改-写/检查后写入仍可能并发竞态；多实例数据不一致（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 112 行）：`return ResponseEntity.ok(ApiResponse.success(callback));`
  - Controller 返回（第 115 行）：`return ResponseEntity.ok(ApiResponse.error(e.getMessage()));`
  - 组装/转换：`PaymentService.getAdapter` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.parseResponse` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildSignData` 存在集合/流式/属性拷贝聚合；`AlipayPaymentAdapter.parseCallbackParams` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.parseXmlResponse` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.generateSign` 存在集合/流式/属性拷贝聚合；`ApplePayAdapter.parsePaymentData` 存在集合/流式/属性拷贝聚合；`GooglePayAdapter.parsePaymentData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            PaymentCallback callback = paymentService.handleCallback(
                    PaymentMethod.APPLEPAY, callbackData, signature);

            callbackHandler.handleCallback(callback);

            return ResponseEntity.ok(ApiResponse.success(callback));
        } catch (PaymentException e) {
            return ResponseEntity.ok(ApiResponse.error(e.getMessage()));
        }
```

`PaymentService.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentService.java:49`；方法体共 7 行）：

```java
        PaymentAdapter adapter = getAdapter(method);

        if (!adapter.verifyCallback(callbackData, signature)) {
            throw new PaymentException("签名验证失败");
        }

        return adapter.handleCallback(callbackData);
```

`PaymentCallbackHandler.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentCallbackHandler.java:17`；方法体共 1 行）：

```java
        processedCallbacks.put(callback.getOrderId(), new PaymentCallbackRecord());
```

`PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`；方法体共 10 行）：

```java
        return adapterMap.computeIfAbsent(method.getCode(), k -> {
            if (!paymentConfig.isPaymentEnabled(method)) {
                throw new PaymentException("支付方式未启用: " + method.getDescription());
            }

            return paymentAdapters.stream()
                    .filter(adapter -> adapter.getPaymentMethod() == method)
                    .findFirst()
                    .orElseThrow(() -> new PaymentException("未找到支付适配器: " + method.getDescription()));
        });
```

`ApplePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:145`；方法体共 5 行）：

```java
        try {
            return verifyApplePaySignature(callbackData, signature);
        } catch (Exception e) {
            return false;
        }
```

`GooglePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:167`；方法体共 5 行）：

```java
        try {
            return verifyGooglePaySignature(callbackData, signature);
        } catch (Exception e) {
            return false;
        }
```

`UnionPayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:251`；方法体共 6 行）：

```java
        try {
            Map<String, String> params = parseResponse(callbackData);
            return verifySign(params);
        } catch (Exception e) {
            return false;
        }
```

`AlipayPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:301`；方法体共 11 行）：

```java
        try {
            Map<String, String> params = parseCallbackParams(callbackData);
            return AlipaySignature.rsaCheckV1(
                    params,
                    paymentConfig.getAlipay().getAlipayPublicKey(),
                    paymentConfig.getAlipay().getCharset(),
                    paymentConfig.getAlipay().getSignType()
            );
        } catch (AlipayApiException e) {
            return false;
        }
```

> 另有 27 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 15 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdapter, AlipayPaymentAdapter, WechatPaymentAdapter；已全部展开，运行时选择待确认；PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdap…
  - 存在进程内内存集合存储：PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）。持久化/多实例一致性/并发安全需确认（迁移通常需改为数据库或共享缓存）
  - 调用链服务方法为占位/桩实现（ApplePayAdapter.verifyApplePaySignature、GooglePayAdapter.verifyGooglePaySignature、UnionPayAdapter.loadCertificate），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 31. `POST /api/payment/callback/googlepay` — Google Pay回调：处理Google Pay支付通知

- **接口标识**：`POST /api/payment/callback/googlepay`（Controller：`PaymentCallbackController.googlepayCallback`，`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:119`；方法头行 `121`）
- **模块/用途**：`integration`；Google Pay回调：处理Google Pay支付通知
- **返回类型**：`ResponseEntity<ApiResponse<PaymentCallback>>`

**主要调用链**

- `PaymentCallbackController.googlepayCallback`（`src/main/java/com/petshop/controller/api/PaymentCallbackController.java:121`）
  - `PaymentService.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentService.java:49`）
    - `PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`）
      - `PaymentConfig.isPaymentEnabled`（`src/main/java/com/petshop/integration/payment/PaymentConfig.java:84`）
      - `ApplePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:39`）
      - `GooglePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:39`）
      - `UnionPayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:38`）
      - `AlipayPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:59`）
      - `WechatPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:41`）
    - `ApplePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:145`）
      - `ApplePayAdapter.verifyApplePaySignature`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:175`）
    - `GooglePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:167`）
      - `GooglePayAdapter.verifyGooglePaySignature`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:197`）
    - `UnionPayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:251`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`）
      - `UnionPayAdapter.verifySign`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:317`）
        - `UnionPayAdapter.buildSignData`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:332`）
        - `UnionPayAdapter.loadCertificate`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:346`）
    - `AlipayPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:301`）
      - `AlipayPaymentAdapter.parseCallbackParams`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:385`）
    - `WechatPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:173`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`）
      - `WechatPaymentAdapter.generateSign`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:310`）
        - `WechatPaymentAdapter.bytesToHex`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:329`）
    - `ApplePayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:122`）
      - `ApplePayAdapter.parsePaymentData`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:167`）
    - `GooglePayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:144`）
      - `GooglePayAdapter.parsePaymentData`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:189`）
    - `UnionPayAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:224`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`） — 已展开（见前）
      - `UnionPayAdapter.parseUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:360`）
    - `AlipayPaymentAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:271`）
      - `AlipayPaymentAdapter.parseCallbackParams`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:385`） — 已展开（见前）
      - `AlipayPaymentAdapter.parseAlipayTime`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:371`）
    - `WechatPaymentAdapter.handleCallback`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:143`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`） — 已展开（见前）
      - `WechatPaymentAdapter.parseWechatTime`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:345`）
  - `PaymentCallbackHandler.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentCallbackHandler.java:17`）

- **可能产生的副作用**：未发生数据库写入；修改进程内内存集合：PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApplePayAdapter.verifyApplePaySignature`、`GooglePayAdapter.verifyGooglePaySignature`、`UnionPayAdapter.loadCertificate`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 数据存储为进程内内存集合：`PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）`。数据不落数据库，应用重启丢失、多实例数据不一致；并发写取决于容器与业务同步。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!adapter.verifyCallback(callbackData, signature)` 时 → `throw new PaymentException("签名验证失败")`（PaymentService.handleCallback:54）；当 `!paymentConfig.isPaymentEnabled(method)` 时 → `throw new PaymentException("支付方式未启用: " + method.getDescription())`（PaymentService.getAdapter:96）；当 `!"SUCCESS".equals(response.get("return_code"))` 时 → `throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`（WechatPaymentAdapter.handleCallback:149）。
- **关键分支条件**：
  - [拒绝/异常] `PaymentService.handleCallback:54` `!adapter.verifyCallback(callbackData, signature)` → `throw new PaymentException("签名验证失败")`
  - [拒绝/异常] `PaymentService.getAdapter:96` `!paymentConfig.isPaymentEnabled(method)` → `throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - [分支] `PaymentConfig.isPaymentEnabled:85` `switch (method)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `UnionPayAdapter.parseResponse:405` `response == null || response.isEmpty()` → `return result`
  - [分支] `UnionPayAdapter.parseResponse:412` `keyValue.length == 2` → `result.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], StandardCharsets.UTF_8))`
  - [分支] `AlipayPaymentAdapter.parseCallbackParams:390` `keyValue.length == 2` → `params.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], java.nio.charset.StandardCharsets.UTF_8))`
  - [分支] `UnionPayAdapter.parseUnionPayTime:361` `time == null || time.isEmpty()` → `return null`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:372` `time == null` → `return null`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:375` `time instanceof java.util.Date` → `return ((java.util.Date) time).toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDateTime()`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:379` `timeStr.isEmpty()` → `return null`
  - [拒绝/异常] `WechatPaymentAdapter.handleCallback:149` `!"SUCCESS".equals(response.get("return_code"))` → `throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`
  - [分支] `WechatPaymentAdapter.parseWechatTime:346` `time == null || time.isEmpty()` → `return null`
- **异常触发条件**：
  - `PaymentService.handleCallback:55` 抛出 `PaymentException`：`throw new PaymentException("签名验证失败")`
  - `PaymentService.getAdapter:97` 抛出 `PaymentException`：`throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - `WechatPaymentAdapter.parseXmlResponse:399` 抛出 `PaymentException`：`throw new PaymentException("解析微信支付响应失败", e)`
  - `WechatPaymentAdapter.generateSign:325` 抛出 `PaymentException`：`throw new PaymentException("生成签名失败", e)`
  - `ApplePayAdapter.handleCallback:140` 抛出 `PaymentException`：`throw new PaymentException("Apple Pay回调处理失败: " + e.getMessage())`
  - `GooglePayAdapter.handleCallback:162` 抛出 `PaymentException`：`throw new PaymentException("Google Pay回调处理失败: " + e.getMessage())`
  - `UnionPayAdapter.handleCallback:246` 抛出 `PaymentException`：`throw new PaymentException("处理银联回调失败: " + e.getMessage(), e)`
  - `AlipayPaymentAdapter.handleCallback:296` 抛出 `PaymentException`：`throw new PaymentException("处理支付宝回调失败: " + e.getMessage(), e)`
  - `WechatPaymentAdapter.handleCallback:150` 抛出 `PaymentException`：`throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")`
  - `WechatPaymentAdapter.handleCallback:168` 抛出 `PaymentException`：`throw new PaymentException("处理微信支付回调失败: " + e.getMessage(), e)`
  - `PaymentCallbackController.googlepayCallback:135` 错误返回：`return ResponseEntity.ok(ApiResponse.error(e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - 进程内内存集合读写：`PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据库写入；但修改进程内内存集合（PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>））。单操作原子性取决于容器，读-改-写/检查后写入仍可能并发竞态；多实例数据不一致（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 132 行）：`return ResponseEntity.ok(ApiResponse.success(callback));`
  - Controller 返回（第 135 行）：`return ResponseEntity.ok(ApiResponse.error(e.getMessage()));`
  - 组装/转换：`PaymentService.getAdapter` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.parseResponse` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildSignData` 存在集合/流式/属性拷贝聚合；`AlipayPaymentAdapter.parseCallbackParams` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.parseXmlResponse` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.generateSign` 存在集合/流式/属性拷贝聚合；`ApplePayAdapter.parsePaymentData` 存在集合/流式/属性拷贝聚合；`GooglePayAdapter.parsePaymentData` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            PaymentCallback callback = paymentService.handleCallback(
                    PaymentMethod.GOOGLEPAY, callbackData, signature);

            callbackHandler.handleCallback(callback);

            return ResponseEntity.ok(ApiResponse.success(callback));
        } catch (PaymentException e) {
            return ResponseEntity.ok(ApiResponse.error(e.getMessage()));
        }
```

`PaymentService.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentService.java:49`；方法体共 7 行）：

```java
        PaymentAdapter adapter = getAdapter(method);

        if (!adapter.verifyCallback(callbackData, signature)) {
            throw new PaymentException("签名验证失败");
        }

        return adapter.handleCallback(callbackData);
```

`PaymentCallbackHandler.handleCallback`（`src/main/java/com/petshop/integration/payment/PaymentCallbackHandler.java:17`；方法体共 1 行）：

```java
        processedCallbacks.put(callback.getOrderId(), new PaymentCallbackRecord());
```

`PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`；方法体共 10 行）：

```java
        return adapterMap.computeIfAbsent(method.getCode(), k -> {
            if (!paymentConfig.isPaymentEnabled(method)) {
                throw new PaymentException("支付方式未启用: " + method.getDescription());
            }

            return paymentAdapters.stream()
                    .filter(adapter -> adapter.getPaymentMethod() == method)
                    .findFirst()
                    .orElseThrow(() -> new PaymentException("未找到支付适配器: " + method.getDescription()));
        });
```

`ApplePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:145`；方法体共 5 行）：

```java
        try {
            return verifyApplePaySignature(callbackData, signature);
        } catch (Exception e) {
            return false;
        }
```

`GooglePayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:167`；方法体共 5 行）：

```java
        try {
            return verifyGooglePaySignature(callbackData, signature);
        } catch (Exception e) {
            return false;
        }
```

`UnionPayAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:251`；方法体共 6 行）：

```java
        try {
            Map<String, String> params = parseResponse(callbackData);
            return verifySign(params);
        } catch (Exception e) {
            return false;
        }
```

`AlipayPaymentAdapter.verifyCallback`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:301`；方法体共 11 行）：

```java
        try {
            Map<String, String> params = parseCallbackParams(callbackData);
            return AlipaySignature.rsaCheckV1(
                    params,
                    paymentConfig.getAlipay().getAlipayPublicKey(),
                    paymentConfig.getAlipay().getCharset(),
                    paymentConfig.getAlipay().getSignType()
            );
        } catch (AlipayApiException e) {
            return false;
        }
```

> 另有 27 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 15 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdapter, AlipayPaymentAdapter, WechatPaymentAdapter；已全部展开，运行时选择待确认；PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdap…
  - 存在进程内内存集合存储：PaymentCallbackHandler.processedCallbacks（Map<String, PaymentCallbackRecord>）。持久化/多实例一致性/并发安全需确认（迁移通常需改为数据库或共享缓存）
  - 调用链服务方法为占位/桩实现（ApplePayAdapter.verifyApplePaySignature、GooglePayAdapter.verifyGooglePaySignature、UnionPayAdapter.loadCertificate），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 32. `POST /api/payment/create` — 创建支付订单：创建支付订单并返回支付信息

- **接口标识**：`POST /api/payment/create`（Controller：`PaymentController.createPayment`，`src/main/java/com/petshop/controller/api/PaymentController.java:24`；方法头行 `26`）
- **模块/用途**：`integration`；创建支付订单：创建支付订单并返回支付信息
- **返回类型**：`ApiResponse<PaymentResult>`

**主要调用链**

- `PaymentController.createPayment`（`src/main/java/com/petshop/controller/api/PaymentController.java:26`）
  - `PaymentService.createPayment`（`src/main/java/com/petshop/integration/payment/PaymentService.java:22`）
    - `PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`）
      - `PaymentConfig.isPaymentEnabled`（`src/main/java/com/petshop/integration/payment/PaymentConfig.java:84`）
      - `ApplePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:39`）
      - `GooglePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:39`）
      - `UnionPayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:38`）
      - `AlipayPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:59`）
      - `WechatPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:41`）
    - `ApplePayAdapter.isSupported`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:163`）
    - `GooglePayAdapter.isSupported`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:185`）
    - `UnionPayAdapter.isSupported`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:286`）
    - `AlipayPaymentAdapter.isSupported`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:337`）
    - `WechatPaymentAdapter.isSupported`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:210`）
    - `ApplePayAdapter.createPayment`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:44`）
      - `ApplePayAdapter.toJson`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:179`）
        - `ApplePayAdapter.toJson`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:179`） — 递归/循环调用（不再展开）
    - `GooglePayAdapter.createPayment`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:44`）
      - `GooglePayAdapter.toJson`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:201`）
        - `GooglePayAdapter.toJson`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:201`） — 递归/循环调用（不再展开）
        - `GooglePayAdapter.toJson`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:201`） — 递归/循环调用（不再展开）
    - `UnionPayAdapter.createPayment`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:43`）
      - `UnionPayAdapter.createQrCodePayment`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:59`）
        - `UnionPayAdapter.buildBaseParams`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:292`）
          - `UnionPayAdapter.formatUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:356`）
        - `UnionPayAdapter.formatUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:356`） — 已展开（见前）
        - `UnionPayAdapter.sign`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:302`）
          - `UnionPayAdapter.buildSignData`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:332`）
          - `UnionPayAdapter.loadPrivateKey`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:341`）
          - `UnionPayAdapter.getCertId`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:351`）
        - `UnionPayAdapter.sendRequest`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:367`）
        - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`）
      - `UnionPayAdapter.createGatewayPayment`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:93`）
        - `UnionPayAdapter.buildBaseParams`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:292`） — 已展开（见前）
        - `UnionPayAdapter.formatUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:356`） — 已展开（见前）
        - `UnionPayAdapter.sign`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:302`） — 已展开（见前）
        - `UnionPayAdapter.buildHtmlForm`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:386`）
      - `UnionPayAdapter.createAppPayment`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:123`）
        - `UnionPayAdapter.buildBaseParams`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:292`） — 已展开（见前）
        - `UnionPayAdapter.formatUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:356`） — 已展开（见前）
        - `UnionPayAdapter.sign`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:302`） — 已展开（见前）
        - `UnionPayAdapter.sendRequest`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:367`） — 已展开（见前）
        - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`） — 已展开（见前）
    - `AlipayPaymentAdapter.createPayment`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:64`）
      - `AlipayPaymentAdapter.createNativePayment`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:81`）
        - `AlipayPaymentAdapter.calculateTimeout`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:366`）
      - `AlipayPaymentAdapter.createH5Payment`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:112`）
        - `AlipayPaymentAdapter.calculateTimeout`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:366`） — 已展开（见前）
      - `AlipayPaymentAdapter.createJsapiPayment`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:145`）
        - `AlipayPaymentAdapter.calculateTimeout`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:366`） — 已展开（见前）
      - `AlipayPaymentAdapter.createAppPayment`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:182`）
        - `AlipayPaymentAdapter.calculateTimeout`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:366`） — 已展开（见前）
    - `WechatPaymentAdapter.createPayment`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:46`）
      - `WechatPaymentAdapter.buildUnifiedOrderParams`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:217`）
        - `WechatPaymentAdapter.generateNonceStr`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:337`）
        - `WechatPaymentAdapter.getTradeType`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:244`）
        - `WechatPaymentAdapter.formatWechatTime`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:341`）
      - `WechatPaymentAdapter.generateSign`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:310`）
        - `WechatPaymentAdapter.bytesToHex`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:329`）
      - `WechatPaymentAdapter.sendRequest`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:352`）
        - `WechatPaymentAdapter.mapToXml`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:368`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`）
      - `WechatPaymentAdapter.buildPaymentResult`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:254`）
        - `WechatPaymentAdapter.buildJsapiParams`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:274`）
          - `WechatPaymentAdapter.generateNonceStr`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:337`） — 已展开（见前）
          - `WechatPaymentAdapter.generateSign`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:310`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；其他副作用：UnionPayAdapter.sendRequest:378 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`；AlipayPaymentAdapter.createNativePayment:97 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`；AlipayPaymentAdapter.createH5Payment:130 外部类型 AlipayClient 调用 `alipayClient.pageExecute(alipayRequest)`；AlipayPaymentAdapter.createJsapiPayment:163 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`；AlipayPaymentAdapter.createAppPayment:199 外部类型 AlipayClient 调用 `alipayClient.sdkExecute(alipayRequest)`；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：UnionPayAdapter.sendRequest:378 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`；AlipayPaymentAdapter.createNativePayment:97 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`；AlipayPaymentAdapter.createH5Payment:130 外部类型 AlipayClient 调用 `alipayClient.pageExecute(alipayRequest)`；AlipayPaymentAdapter.createJsapiPayment:163 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`；AlipayPaymentAdapter.createAppPayment:199 外部类型 AlipayClient 调用 `alipayClient.sdkExecute(alipayRequest)`；WechatPaymentAdapter.sendRequest:360 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UnionPayAdapter.loadPrivateKey`、`UnionPayAdapter.getCertId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!adapter.isSupported(request.getPaymentType())` 时 → `throw new PaymentException("不支持的支付类型: " + request.getPaymentType())`（PaymentService.createPayment:28）；当 `!paymentConfig.isPaymentEnabled(method)` 时 → `throw new PaymentException("支付方式未启用: " + method.getDescription())`（PaymentService.getAdapter:96）；当 `!"00".equals(result.get("respCode"))` 时 → `throw new PaymentException(result.get("respCode"), result.get("respMsg"))`（UnionPayAdapter.createQrCodePayment:80）；当 `!"00".equals(result.get("respCode"))` 时 → `throw new PaymentException(result.get("respCode"), result.get("respMsg"))`（UnionPayAdapter.createAppPayment:144）；当 `!response.isSuccess()` 时 → `throw new PaymentException(response.getCode(), response.getMsg())`（AlipayPaymentAdapter.createNativePayment:99）；当 `!response.isSuccess()` 时 → `throw new PaymentException(response.getCode(), response.getMsg())`（AlipayPaymentAdapter.createH5Payment:132）；当 `!response.isSuccess()` 时 → `throw new PaymentException(response.getCode(), response.getMsg())`（AlipayPaymentAdapter.createJsapiPayment:165）；当 `!response.isSuccess()` 时 → `throw new PaymentException(response.getCode(), response.getMsg())`（AlipayPaymentAdapter.createAppPayment:201）；当 `!"SUCCESS".equals(response.get("return_code"))` 时 → `throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"))`（WechatPaymentAdapter.createPayment:57）；当 `!"SUCCESS".equals(response.get("result_code"))` 时 → `throw new PaymentException(response.get("err_code"), response.get("err_code_des"))`（WechatPaymentAdapter.createPayment:61）。
  - 处理分支规则：当 `request.getExpireTime() != null` 时 → `model.setTimeoutExpress(calculateTimeout(request.getExpireTime()))`（AlipayPaymentAdapter.createNativePayment:91）；当 `request.getExpireTime() != null` 时 → `model.setTimeoutExpress(calculateTimeout(request.getExpireTime()))`（AlipayPaymentAdapter.createH5Payment:124）；当 `request.getExpireTime() != null` 时 → `model.setTimeoutExpress(calculateTimeout(request.getExpireTime()))`（AlipayPaymentAdapter.createJsapiPayment:157）；当 `request.getExpireTime() != null` 时 → `model.setTimeoutExpress(calculateTimeout(request.getExpireTime()))`（AlipayPaymentAdapter.createAppPayment:193）。
- **关键分支条件**：
  - [拒绝/异常] `PaymentService.createPayment:28` `!adapter.isSupported(request.getPaymentType())` → `throw new PaymentException("不支持的支付类型: " + request.getPaymentType())`
  - [拒绝/异常] `PaymentService.getAdapter:96` `!paymentConfig.isPaymentEnabled(method)` → `throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - [分支] `PaymentConfig.isPaymentEnabled:85` `switch (method)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `ApplePayAdapter.toJson:183` `!first` → `json.append(",")`
  - [分支] `ApplePayAdapter.toJson:187` `entry.getValue() instanceof String` → `json.append("\"").append(entry.getValue()).append("\"")`
  - [分支] `ApplePayAdapter.toJson:189` `entry.getValue() instanceof Map` → `json.append(toJson((Map<String, Object>) entry.getValue()))`
  - [分支] `ApplePayAdapter.toJson:191` `entry.getValue() instanceof String[]` → `json.append("["); String[] arr = (String[]) entry.getValue()`
  - [分支] `ApplePayAdapter.toJson:195` `i > 0` → `json.append(",")`
  - [分支] `ApplePayAdapter.toJson:199` `else（前面条件均不满足）` → `json.append(entry.getValue())`
  - [分支] `GooglePayAdapter.toJson:205` `!first` → `json.append(",")`
  - [分支] `GooglePayAdapter.toJson:209` `entry.getValue() instanceof String` → `json.append("\"").append(entry.getValue()).append("\"")`
  - [分支] `GooglePayAdapter.toJson:211` `entry.getValue() instanceof Map` → `json.append(toJson((Map<String, Object>) entry.getValue()))`
  - [分支] `GooglePayAdapter.toJson:213` `entry.getValue() instanceof Object[]` → `json.append("["); Object[] arr = (Object[]) entry.getValue()`
  - [分支] `GooglePayAdapter.toJson:217` `i > 0` → `json.append(",")`
  - [分支] `GooglePayAdapter.toJson:218` `arr[i] instanceof Map` → `json.append(toJson((Map<String, Object>) arr[i]))`
  - [分支] `GooglePayAdapter.toJson:220` `else（前面条件均不满足）` → `json.append("\"").append(arr[i]).append("\"")`
  - [分支] `GooglePayAdapter.toJson:225` `else（前面条件均不满足）` → `json.append(entry.getValue())`
  - [分支] `UnionPayAdapter.createPayment:47` `switch (request.getPaymentType())` → `按 case 分支处理（详见实现摘录）`
  - [分支] `UnionPayAdapter.createQrCodePayment:71` `request.getExpireTime() != null` → `params.put("payTimeout", formatUnionPayTime(request.getExpireTime()))`
  - [拒绝/异常] `UnionPayAdapter.createQrCodePayment:80` `!"00".equals(result.get("respCode"))` → `throw new PaymentException(result.get("respCode"), result.get("respMsg"))`
  - [分支] `UnionPayAdapter.parseResponse:405` `response == null || response.isEmpty()` → `return result`
  - [分支] `UnionPayAdapter.parseResponse:412` `keyValue.length == 2` → `result.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], StandardCharsets.UTF_8))`
  - [分支] `UnionPayAdapter.createGatewayPayment:106` `request.getExpireTime() != null` → `params.put("payTimeout", formatUnionPayTime(request.getExpireTime()))`
  - [分支] `UnionPayAdapter.createAppPayment:135` `request.getExpireTime() != null` → `params.put("payTimeout", formatUnionPayTime(request.getExpireTime()))`
  - [拒绝/异常] `UnionPayAdapter.createAppPayment:144` `!"00".equals(result.get("respCode"))` → `throw new PaymentException(result.get("respCode"), result.get("respMsg"))`
  - [分支] `AlipayPaymentAdapter.createPayment:68` `switch (request.getPaymentType())` → `按 case 分支处理（详见实现摘录）`
  - [分支] `AlipayPaymentAdapter.createNativePayment:91` `request.getExpireTime() != null` → `model.setTimeoutExpress(calculateTimeout(request.getExpireTime()))`
  - [拒绝/异常] `AlipayPaymentAdapter.createNativePayment:99` `!response.isSuccess()` → `throw new PaymentException(response.getCode(), response.getMsg())`
  - [分支] `AlipayPaymentAdapter.createH5Payment:124` `request.getExpireTime() != null` → `model.setTimeoutExpress(calculateTimeout(request.getExpireTime()))`
  - [拒绝/异常] `AlipayPaymentAdapter.createH5Payment:132` `!response.isSuccess()` → `throw new PaymentException(response.getCode(), response.getMsg())`
  - [分支] `AlipayPaymentAdapter.createJsapiPayment:157` `request.getExpireTime() != null` → `model.setTimeoutExpress(calculateTimeout(request.getExpireTime()))`
  - [拒绝/异常] `AlipayPaymentAdapter.createJsapiPayment:165` `!response.isSuccess()` → `throw new PaymentException(response.getCode(), response.getMsg())`
  - [分支] `AlipayPaymentAdapter.createAppPayment:193` `request.getExpireTime() != null` → `model.setTimeoutExpress(calculateTimeout(request.getExpireTime()))`
  - [拒绝/异常] `AlipayPaymentAdapter.createAppPayment:201` `!response.isSuccess()` → `throw new PaymentException(response.getCode(), response.getMsg())`
  - [拒绝/异常] `WechatPaymentAdapter.createPayment:57` `!"SUCCESS".equals(response.get("return_code"))` → `throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"))`
  - …（其余 8 条分支见源码/实现摘录）
- **异常触发条件**：
  - `PaymentService.createPayment:29` 抛出 `PaymentException`：`throw new PaymentException("不支持的支付类型: " + request.getPaymentType())`
  - `PaymentService.getAdapter:97` 抛出 `PaymentException`：`throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - `ApplePayAdapter.createPayment:76` 抛出 `PaymentException`：`throw new PaymentException("Apple Pay创建订单失败: " + e.getMessage())`
  - `GooglePayAdapter.createPayment:98` 抛出 `PaymentException`：`throw new PaymentException("Google Pay创建订单失败: " + e.getMessage())`
  - `UnionPayAdapter.createPayment:51` 抛出 `PaymentException`：`throw new PaymentException("不支持的银联支付类型: " + request.getPaymentType())`
  - `UnionPayAdapter.createPayment:55` 抛出 `PaymentException`：`throw new PaymentException("银联支付创建订单失败: " + e.getMessage(), e)`
  - `UnionPayAdapter.createQrCodePayment:81` 抛出 `PaymentException`：`throw new PaymentException(result.get("respCode"), result.get("respMsg"))`
  - `UnionPayAdapter.sign:313` 抛出 `PaymentException`：`throw new PaymentException("银联签名失败", e)`
  - `UnionPayAdapter.sendRequest:382` 抛出 `PaymentException`：`throw new PaymentException("发送银联请求失败", e)`
  - `UnionPayAdapter.createAppPayment:145` 抛出 `PaymentException`：`throw new PaymentException(result.get("respCode"), result.get("respMsg"))`
  - `AlipayPaymentAdapter.createPayment:73` 抛出 `PaymentException`：`throw new PaymentException("不支持的支付宝支付类型: " + request.getPaymentType())`
  - `AlipayPaymentAdapter.createPayment:77` 抛出 `PaymentException`：`throw new PaymentException(e.getErrCode(), e.getErrMsg(), e)`
  - `AlipayPaymentAdapter.createNativePayment:100` 抛出 `PaymentException`：`throw new PaymentException(response.getCode(), response.getMsg())`
  - `AlipayPaymentAdapter.createH5Payment:133` 抛出 `PaymentException`：`throw new PaymentException(response.getCode(), response.getMsg())`
  - `AlipayPaymentAdapter.createJsapiPayment:166` 抛出 `PaymentException`：`throw new PaymentException(response.getCode(), response.getMsg())`
  - `AlipayPaymentAdapter.createAppPayment:202` 抛出 `PaymentException`：`throw new PaymentException(response.getCode(), response.getMsg())`
  - `WechatPaymentAdapter.createPayment:58` 抛出 `PaymentException`：`throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"))`
  - `WechatPaymentAdapter.createPayment:62` 抛出 `PaymentException`：`throw new PaymentException(response.get("err_code"), response.get("err_code_des"))`
  - `WechatPaymentAdapter.createPayment:68` 抛出 `PaymentException`：`throw new PaymentException("微信支付创建订单失败: " + e.getMessage(), e)`
  - `WechatPaymentAdapter.getTradeType:250` 抛出 `PaymentException`：`throw new PaymentException("不支持的微信支付类型: " + type)`
  - `WechatPaymentAdapter.generateSign:325` 抛出 `PaymentException`：`throw new PaymentException("生成签名失败", e)`
  - `WechatPaymentAdapter.sendRequest:364` 抛出 `PaymentException`：`throw new PaymentException("发送微信支付请求失败", e)`
  - `WechatPaymentAdapter.parseXmlResponse:399` 抛出 `PaymentException`：`throw new PaymentException("解析微信支付响应失败", e)`
  - `PaymentController.createPayment:35` 错误返回：`return ApiResponse.error(e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - UnionPayAdapter.sendRequest:378 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`
  - AlipayPaymentAdapter.createNativePayment:97 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`
  - AlipayPaymentAdapter.createH5Payment:130 外部类型 AlipayClient 调用 `alipayClient.pageExecute(alipayRequest)`
  - AlipayPaymentAdapter.createJsapiPayment:163 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`
  - AlipayPaymentAdapter.createAppPayment:199 外部类型 AlipayClient 调用 `alipayClient.sdkExecute(alipayRequest)`
  - WechatPaymentAdapter.sendRequest:360 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；但存在外部 HTTP/SDK 调用，若外部接口非幂等且超时重试/重复提交，可能产生重复外部操作（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 32 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 35 行）：`return ApiResponse.error(e.getMessage());`
  - 组装/转换：`PaymentService.getAdapter` 存在集合/流式/属性拷贝聚合；`ApplePayAdapter.createPayment` 存在集合/流式/属性拷贝聚合；`GooglePayAdapter.createPayment` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.createQrCodePayment` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildBaseParams` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.sign` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildSignData` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.sendRequest` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
                request.getOrderId(), request.getPaymentMethod(), request.getPaymentType());

        try {
            PaymentResult result = paymentService.createPayment(request);
            return ApiResponse.success(result);
        } catch (PaymentException e) {
            return ApiResponse.error(e.getMessage());
        }
```

`PaymentService.createPayment`（`src/main/java/com/petshop/integration/payment/PaymentService.java:22`；方法体共 9 行）：

```java
                request.getOrderId(), request.getPaymentMethod(), request.getPaymentType());

        PaymentAdapter adapter = getAdapter(request.getPaymentMethod());

        if (!adapter.isSupported(request.getPaymentType())) {
            throw new PaymentException("不支持的支付类型: " + request.getPaymentType());
        }

        return adapter.createPayment(request);
```

`PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`；方法体共 10 行）：

```java
        return adapterMap.computeIfAbsent(method.getCode(), k -> {
            if (!paymentConfig.isPaymentEnabled(method)) {
                throw new PaymentException("支付方式未启用: " + method.getDescription());
            }

            return paymentAdapters.stream()
                    .filter(adapter -> adapter.getPaymentMethod() == method)
                    .findFirst()
                    .orElseThrow(() -> new PaymentException("未找到支付适配器: " + method.getDescription()));
        });
```

`UnionPayAdapter.isSupported`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:286`；方法体共 3 行）：

```java
        return type == PaymentType.NATIVE ||
               type == PaymentType.GATEWAY ||
               type == PaymentType.APP;
```

`AlipayPaymentAdapter.isSupported`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:337`；方法体共 4 行）：

```java
        return type == PaymentType.NATIVE ||
               type == PaymentType.H5 ||
               type == PaymentType.JSAPI ||
               type == PaymentType.APP;
```

`WechatPaymentAdapter.isSupported`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:210`；方法体共 4 行）：

```java
        return type == PaymentType.NATIVE ||
               type == PaymentType.H5 ||
               type == PaymentType.JSAPI ||
               type == PaymentType.APP;
```

`ApplePayAdapter.createPayment`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:44`；方法体共 30 行）：

```java
        try {
            PaymentConfig.ApplePayConfig applePayConfig = paymentConfig.getApplepay();

            Map<String, Object> paymentRequest = new HashMap<>();
            paymentRequest.put("merchantIdentifier", applePayConfig.getMerchantId());
            paymentRequest.put("supportedNetworks", new String[]{"visa", "masterCard", "amex"});
            paymentRequest.put("merchantCapabilities", new String[]{"supports3DS"});
            paymentRequest.put("countryCode", "CN");
            paymentRequest.put("currencyCode", request.getCurrency() != null ? request.getCurrency() : "CNY");

            Map<String, Object> total = new HashMap<>();
            total.put("label", request.getSubject());
            total.put("amount", request.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
            paymentRequest.put("total", total);

            Map<String, String> extraData = new HashMap<>();
    // …（已截断，共 30 行，其余见源码）
```

`GooglePayAdapter.createPayment`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:44`；方法体共 52 行）：

```java
        try {
            PaymentConfig.GooglePayConfig googlePayConfig = paymentConfig.getGooglepay();

            Map<String, Object> paymentRequest = new HashMap<>();
            paymentRequest.put("apiVersion", 2);
            paymentRequest.put("apiVersionMinor", 0);

            Map<String, Object> merchantInfo = new HashMap<>();
            merchantInfo.put("merchantId", googlePayConfig.getMerchantId());
            merchantInfo.put("merchantName", googlePayConfig.getMerchantName());
            paymentRequest.put("merchantInfo", merchantInfo);

            Map<String, Object> allowedPaymentMethods = new HashMap<>();
            allowedPaymentMethods.put("type", "CARD");

            Map<String, Object> parameters = new HashMap<>();
    // …（已截断，共 52 行，其余见源码）
```

> 另有 41 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 15 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdapter, AlipayPaymentAdapter, WechatPaymentAdapter；已全部展开，运行时选择待确认；PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdap…
  - 调用链服务方法为占位/桩实现（UnionPayAdapter.loadPrivateKey、UnionPayAdapter.getCertId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 33. `GET /api/payment/query` — 查询支付订单：查询支付订单状态

- **接口标识**：`GET /api/payment/query`（Controller：`PaymentController.queryPayment`，`src/main/java/com/petshop/controller/api/PaymentController.java:39`；方法头行 `41`）
- **模块/用途**：`integration`；查询支付订单：查询支付订单状态
- **返回类型**：`ApiResponse<PaymentResult>`

**主要调用链**

- `PaymentController.queryPayment`（`src/main/java/com/petshop/controller/api/PaymentController.java:41`）
  - `PaymentService.queryPayment`（`src/main/java/com/petshop/integration/payment/PaymentService.java:35`）
    - `PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`）
      - `PaymentConfig.isPaymentEnabled`（`src/main/java/com/petshop/integration/payment/PaymentConfig.java:84`）
      - `ApplePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:39`）
      - `GooglePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:39`）
      - `UnionPayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:38`）
      - `AlipayPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:59`）
      - `WechatPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:41`）
    - `ApplePayAdapter.queryPayment`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:81`）
    - `GooglePayAdapter.queryPayment`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:103`）
    - `UnionPayAdapter.queryPayment`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:162`）
      - `UnionPayAdapter.buildBaseParams`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:292`）
        - `UnionPayAdapter.formatUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:356`）
      - `UnionPayAdapter.sign`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:302`）
        - `UnionPayAdapter.buildSignData`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:332`）
        - `UnionPayAdapter.loadPrivateKey`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:341`）
        - `UnionPayAdapter.getCertId`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:351`）
      - `UnionPayAdapter.sendRequest`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:367`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`）
      - `UnionPayAdapter.buildQueryResult`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:420`）
        - `UnionPayAdapter.parseUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:360`）
    - `AlipayPaymentAdapter.queryPayment`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:215`）
      - `AlipayPaymentAdapter.buildQueryResult`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:344`）
        - `AlipayPaymentAdapter.parseAlipayTime`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:371`）
    - `WechatPaymentAdapter.queryPayment`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:73`）
      - `WechatPaymentAdapter.generateNonceStr`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:337`）
      - `WechatPaymentAdapter.generateSign`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:310`）
        - `WechatPaymentAdapter.bytesToHex`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:329`）
      - `WechatPaymentAdapter.sendRequest`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:352`）
        - `WechatPaymentAdapter.mapToXml`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:368`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`）
      - `WechatPaymentAdapter.buildQueryResult`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:285`）
        - `WechatPaymentAdapter.parseWechatTime`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:345`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：UnionPayAdapter.sendRequest:378 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`；AlipayPaymentAdapter.queryPayment:225 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`；WechatPaymentAdapter.sendRequest:360 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：UnionPayAdapter.sendRequest:378 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`；AlipayPaymentAdapter.queryPayment:225 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`；WechatPaymentAdapter.sendRequest:360 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UnionPayAdapter.loadPrivateKey`、`UnionPayAdapter.getCertId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `!paymentConfig.isPaymentEnabled(method)` 时 → `throw new PaymentException("支付方式未启用: " + method.getDescription())`（PaymentService.getAdapter:96）；当 `!"00".equals(result.get("respCode"))` 时 → `throw new PaymentException(result.get("respCode"), result.get("respMsg"))`（UnionPayAdapter.queryPayment:177）；当 `!response.isSuccess()` 时 → `throw new PaymentException(response.getCode(), response.getMsg())`（AlipayPaymentAdapter.queryPayment:227）；当 `!"SUCCESS".equals(response.get("return_code"))` 时 → `throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"))`（WechatPaymentAdapter.queryPayment:89）。
- **关键分支条件**：
  - [拒绝/异常] `PaymentService.getAdapter:96` `!paymentConfig.isPaymentEnabled(method)` → `throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - [分支] `PaymentConfig.isPaymentEnabled:85` `switch (method)` → `按 case 分支处理（详见实现摘录）`
  - [拒绝/异常] `UnionPayAdapter.queryPayment:177` `!"00".equals(result.get("respCode"))` → `throw new PaymentException(result.get("respCode"), result.get("respMsg"))`
  - [分支] `UnionPayAdapter.parseResponse:405` `response == null || response.isEmpty()` → `return result`
  - [分支] `UnionPayAdapter.parseResponse:412` `keyValue.length == 2` → `result.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], StandardCharsets.UTF_8))`
  - [分支] `UnionPayAdapter.buildQueryResult:421` `switch (result.get("origRespCode"))` → `按 case 分支处理（详见实现摘录）`
  - [分支] `UnionPayAdapter.parseUnionPayTime:361` `time == null || time.isEmpty()` → `return null`
  - [拒绝/异常] `AlipayPaymentAdapter.queryPayment:227` `!response.isSuccess()` → `throw new PaymentException(response.getCode(), response.getMsg())`
  - [分支] `AlipayPaymentAdapter.buildQueryResult:345` `switch (response.getTradeStatus())` → `按 case 分支处理（详见实现摘录）`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:372` `time == null` → `return null`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:375` `time instanceof java.util.Date` → `return ((java.util.Date) time).toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDateTime()`
  - [分支] `AlipayPaymentAdapter.parseAlipayTime:379` `timeStr.isEmpty()` → `return null`
  - [拒绝/异常] `WechatPaymentAdapter.queryPayment:89` `!"SUCCESS".equals(response.get("return_code"))` → `throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"))`
  - [分支] `WechatPaymentAdapter.buildQueryResult:286` `switch (response.get("trade_state"))` → `按 case 分支处理（详见实现摘录）`
  - [分支] `WechatPaymentAdapter.parseWechatTime:346` `time == null || time.isEmpty()` → `return null`
- **异常触发条件**：
  - `PaymentService.getAdapter:97` 抛出 `PaymentException`：`throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - `ApplePayAdapter.queryPayment:96` 抛出 `PaymentException`：`throw new PaymentException("Apple Pay查询订单失败: " + e.getMessage())`
  - `GooglePayAdapter.queryPayment:118` 抛出 `PaymentException`：`throw new PaymentException("Google Pay查询订单失败: " + e.getMessage())`
  - `UnionPayAdapter.queryPayment:178` 抛出 `PaymentException`：`throw new PaymentException(result.get("respCode"), result.get("respMsg"))`
  - `UnionPayAdapter.queryPayment:184` 抛出 `PaymentException`：`throw new PaymentException("银联查询订单失败: " + e.getMessage(), e)`
  - `UnionPayAdapter.sign:313` 抛出 `PaymentException`：`throw new PaymentException("银联签名失败", e)`
  - `UnionPayAdapter.sendRequest:382` 抛出 `PaymentException`：`throw new PaymentException("发送银联请求失败", e)`
  - `AlipayPaymentAdapter.queryPayment:228` 抛出 `PaymentException`：`throw new PaymentException(response.getCode(), response.getMsg())`
  - `AlipayPaymentAdapter.queryPayment:234` 抛出 `PaymentException`：`throw new PaymentException(e.getErrCode(), e.getErrMsg(), e)`
  - `WechatPaymentAdapter.queryPayment:90` 抛出 `PaymentException`：`throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"))`
  - `WechatPaymentAdapter.queryPayment:96` 抛出 `PaymentException`：`throw new PaymentException("微信支付查询订单失败: " + e.getMessage(), e)`
  - `WechatPaymentAdapter.generateSign:325` 抛出 `PaymentException`：`throw new PaymentException("生成签名失败", e)`
  - `WechatPaymentAdapter.sendRequest:364` 抛出 `PaymentException`：`throw new PaymentException("发送微信支付请求失败", e)`
  - `WechatPaymentAdapter.parseXmlResponse:399` 抛出 `PaymentException`：`throw new PaymentException("解析微信支付响应失败", e)`
  - `PaymentController.queryPayment:56` 错误返回：`return ApiResponse.error(e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - UnionPayAdapter.sendRequest:378 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`
  - AlipayPaymentAdapter.queryPayment:225 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`
  - WechatPaymentAdapter.sendRequest:360 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`
- **幂等处理**：查询接口，无本地写入；外部只读/HTTP GET 重试通常幂等，但外部计费、限流或非 GET 请求的幂等性待确认
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；存在外部查询/HTTP 调用，重复调用可能触发外部计费/限流，但一般不改变本地状态（外部副作用待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 53 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 56 行）：`return ApiResponse.error(e.getMessage());`
  - 组装/转换：`PaymentService.getAdapter` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.queryPayment` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildBaseParams` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.sign` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildSignData` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.sendRequest` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.parseResponse` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.queryPayment` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            PaymentMethod paymentMethod = method != null
                    ? PaymentMethod.fromCode(method)
                    : PaymentMethod.WECHAT;

            PaymentResult result = paymentService.queryPayment(orderId, outTradeNo, paymentMethod);
            return ApiResponse.success(result);
        } catch (PaymentException e) {
            return ApiResponse.error(e.getMessage());
        }
```

`PaymentService.queryPayment`（`src/main/java/com/petshop/integration/payment/PaymentService.java:35`；方法体共 2 行）：

```java
        PaymentAdapter adapter = getAdapter(method);
        return adapter.queryPayment(orderId, outTradeNo);
```

`PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`；方法体共 10 行）：

```java
        return adapterMap.computeIfAbsent(method.getCode(), k -> {
            if (!paymentConfig.isPaymentEnabled(method)) {
                throw new PaymentException("支付方式未启用: " + method.getDescription());
            }

            return paymentAdapters.stream()
                    .filter(adapter -> adapter.getPaymentMethod() == method)
                    .findFirst()
                    .orElseThrow(() -> new PaymentException("未找到支付适配器: " + method.getDescription()));
        });
```

`ApplePayAdapter.queryPayment`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:81`；方法体共 13 行）：

```java
        try {
            return PaymentResult.builder()
                    .success(true)
                    .orderId(orderId)
                    .outTradeNo(outTradeNo)
                    .transactionId("APPLE_PAY_" + System.currentTimeMillis())
                    .status(PaymentStatus.SUCCESS)
                    .paymentMethod(PaymentMethod.APPLEPAY)
                    .payTime(LocalDateTime.now())
                    .build();
        } catch (Exception e) {
            throw new PaymentException("Apple Pay查询订单失败: " + e.getMessage());
        }
```

`GooglePayAdapter.queryPayment`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:103`；方法体共 13 行）：

```java
        try {
            return PaymentResult.builder()
                    .success(true)
                    .orderId(orderId)
                    .outTradeNo(outTradeNo)
                    .transactionId("GOOGLE_PAY_" + System.currentTimeMillis())
                    .status(PaymentStatus.SUCCESS)
                    .paymentMethod(PaymentMethod.GOOGLEPAY)
                    .payTime(LocalDateTime.now())
                    .build();
        } catch (Exception e) {
            throw new PaymentException("Google Pay查询订单失败: " + e.getMessage());
        }
```

`UnionPayAdapter.queryPayment`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:162`；方法体共 20 行）：

```java
        try {
            Map<String, String> params = buildBaseParams();
            params.put("txnType", "00");
            params.put("txnSubType", "00");
            params.put("bizType", "000000");
            params.put("orderId", outTradeNo != null ? outTradeNo : orderId);

            sign(params);

            String response = sendRequest(paymentConfig.getUnionpay().getGatewayUrl() + "/gateway/api/queryTransReq.do", params);
            Map<String, String> result = parseResponse(response);

            if (!"00".equals(result.get("respCode"))) {
                throw new PaymentException(result.get("respCode"), result.get("respMsg"));
            }

    // …（已截断，共 20 行，其余见源码）
```

`AlipayPaymentAdapter.queryPayment`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:215`；方法体共 17 行）：

```java
        try {
            AlipayTradeQueryRequest alipayRequest = new AlipayTradeQueryRequest();

            AlipayTradeQueryModel model = new AlipayTradeQueryModel();
            model.setOutTradeNo(outTradeNo != null ? outTradeNo : orderId);
            alipayRequest.setBizModel(model);

            AlipayTradeQueryResponse response = alipayClient.execute(alipayRequest);

            if (!response.isSuccess()) {
                throw new PaymentException(response.getCode(), response.getMsg());
            }

            return buildQueryResult(response);
        } catch (AlipayApiException e) {
            throw new PaymentException(e.getErrCode(), e.getErrMsg(), e);
    // …（已截断，共 17 行，其余见源码）
```

`WechatPaymentAdapter.queryPayment`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:73`；方法体共 21 行）：

```java
        try {
            Map<String, String> params = new TreeMap<>();
            params.put("appid", paymentConfig.getWechat().getAppId());
            params.put("mch_id", paymentConfig.getWechat().getMchId());
            params.put("out_trade_no", outTradeNo != null ? outTradeNo : orderId);
            params.put("nonce_str", generateNonceStr());

            String sign = generateSign(params);
            params.put("sign", sign);

            String xmlResponse = sendRequest(ORDER_QUERY_URL, params);
            Map<String, String> response = parseXmlResponse(xmlResponse);

            if (!"SUCCESS".equals(response.get("return_code"))) {
                throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"));
            }
    // …（已截断，共 21 行，其余见源码）
```

> 另有 26 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 10 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdapter, AlipayPaymentAdapter, WechatPaymentAdapter；已全部展开，运行时选择待确认；PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdap…
  - 调用链服务方法为占位/桩实现（UnionPayAdapter.loadPrivateKey、UnionPayAdapter.getCertId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 34. `POST /api/payment/refund` — 申请退款：申请订单退款

- **接口标识**：`POST /api/payment/refund`（Controller：`PaymentController.refund`，`src/main/java/com/petshop/controller/api/PaymentController.java:60`；方法头行 `62`）
- **模块/用途**：`integration`；申请退款：申请订单退款
- **返回类型**：`ApiResponse<RefundResult>`

**主要调用链**

- `PaymentController.refund`（`src/main/java/com/petshop/controller/api/PaymentController.java:62`）
  - `PaymentService.refund`（`src/main/java/com/petshop/integration/payment/PaymentService.java:42`）
    - `PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`）
      - `PaymentConfig.isPaymentEnabled`（`src/main/java/com/petshop/integration/payment/PaymentConfig.java:84`）
      - `ApplePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:39`）
      - `GooglePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:39`）
      - `UnionPayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:38`）
      - `AlipayPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:59`）
      - `WechatPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:41`）
    - `ApplePayAdapter.refund`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:101`）
    - `GooglePayAdapter.refund`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:123`）
    - `UnionPayAdapter.refund`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:189`）
      - `UnionPayAdapter.buildBaseParams`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:292`）
        - `UnionPayAdapter.formatUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:356`）
      - `UnionPayAdapter.sign`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:302`）
        - `UnionPayAdapter.buildSignData`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:332`）
        - `UnionPayAdapter.loadPrivateKey`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:341`）
        - `UnionPayAdapter.getCertId`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:351`）
      - `UnionPayAdapter.sendRequest`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:367`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`）
      - `RefundResult.success`（`src/main/java/com/petshop/integration/payment/RefundResult.java:40`）
    - `AlipayPaymentAdapter.refund`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:239`）
      - `RefundResult.success`（`src/main/java/com/petshop/integration/payment/RefundResult.java:40`） — 已展开（见前）
    - `WechatPaymentAdapter.refund`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:101`）
      - `WechatPaymentAdapter.generateNonceStr`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:337`）
      - `WechatPaymentAdapter.generateSign`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:310`）
        - `WechatPaymentAdapter.bytesToHex`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:329`）
      - `WechatPaymentAdapter.sendRequest`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:352`）
        - `WechatPaymentAdapter.mapToXml`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:368`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`）
      - `RefundResult.success`（`src/main/java/com/petshop/integration/payment/RefundResult.java:40`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入；其他副作用：UnionPayAdapter.sendRequest:378 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`；AlipayPaymentAdapter.refund:253 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`；WechatPaymentAdapter.sendRequest:360 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：UnionPayAdapter.sendRequest:378 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`；AlipayPaymentAdapter.refund:253 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`；WechatPaymentAdapter.sendRequest:360 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`UnionPayAdapter.loadPrivateKey`、`UnionPayAdapter.getCertId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!paymentConfig.isPaymentEnabled(method)` 时 → `throw new PaymentException("支付方式未启用: " + method.getDescription())`（PaymentService.getAdapter:96）；当 `!"00".equals(result.get("respCode"))` 时 → `throw new PaymentException(result.get("respCode"), result.get("respMsg"))`（UnionPayAdapter.refund:208）；当 `!response.isSuccess()` 时 → `throw new PaymentException(response.getCode(), response.getMsg())`（AlipayPaymentAdapter.refund:255）；当 `!"SUCCESS".equals(response.get("return_code"))` 时 → `throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"))`（WechatPaymentAdapter.refund:123）；当 `!"SUCCESS".equals(response.get("result_code"))` 时 → `throw new PaymentException(response.get("err_code"), response.get("err_code_des"))`（WechatPaymentAdapter.refund:127）。
- **关键分支条件**：
  - [拒绝/异常] `PaymentService.getAdapter:96` `!paymentConfig.isPaymentEnabled(method)` → `throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - [分支] `PaymentConfig.isPaymentEnabled:85` `switch (method)` → `按 case 分支处理（详见实现摘录）`
  - [拒绝/异常] `UnionPayAdapter.refund:208` `!"00".equals(result.get("respCode"))` → `throw new PaymentException(result.get("respCode"), result.get("respMsg"))`
  - [分支] `UnionPayAdapter.parseResponse:405` `response == null || response.isEmpty()` → `return result`
  - [分支] `UnionPayAdapter.parseResponse:412` `keyValue.length == 2` → `result.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], StandardCharsets.UTF_8))`
  - [拒绝/异常] `AlipayPaymentAdapter.refund:255` `!response.isSuccess()` → `throw new PaymentException(response.getCode(), response.getMsg())`
  - [拒绝/异常] `WechatPaymentAdapter.refund:123` `!"SUCCESS".equals(response.get("return_code"))` → `throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"))`
  - [拒绝/异常] `WechatPaymentAdapter.refund:127` `!"SUCCESS".equals(response.get("result_code"))` → `throw new PaymentException(response.get("err_code"), response.get("err_code_des"))`
- **异常触发条件**：
  - `PaymentService.getAdapter:97` 抛出 `PaymentException`：`throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - `ApplePayAdapter.refund:117` 抛出 `PaymentException`：`throw new PaymentException("Apple Pay退款失败: " + e.getMessage())`
  - `GooglePayAdapter.refund:139` 抛出 `PaymentException`：`throw new PaymentException("Google Pay退款失败: " + e.getMessage())`
  - `UnionPayAdapter.refund:209` 抛出 `PaymentException`：`throw new PaymentException(result.get("respCode"), result.get("respMsg"))`
  - `UnionPayAdapter.refund:219` 抛出 `PaymentException`：`throw new PaymentException("银联退款失败: " + e.getMessage(), e)`
  - `UnionPayAdapter.sign:313` 抛出 `PaymentException`：`throw new PaymentException("银联签名失败", e)`
  - `UnionPayAdapter.sendRequest:382` 抛出 `PaymentException`：`throw new PaymentException("发送银联请求失败", e)`
  - `AlipayPaymentAdapter.refund:256` 抛出 `PaymentException`：`throw new PaymentException(response.getCode(), response.getMsg())`
  - `AlipayPaymentAdapter.refund:266` 抛出 `PaymentException`：`throw new PaymentException(e.getErrCode(), e.getErrMsg(), e)`
  - `WechatPaymentAdapter.refund:124` 抛出 `PaymentException`：`throw new PaymentException("WECHAT_COMM_ERROR", response.get("return_msg"))`
  - `WechatPaymentAdapter.refund:128` 抛出 `PaymentException`：`throw new PaymentException(response.get("err_code"), response.get("err_code_des"))`
  - `WechatPaymentAdapter.refund:138` 抛出 `PaymentException`：`throw new PaymentException("微信支付退款失败: " + e.getMessage(), e)`
  - `WechatPaymentAdapter.generateSign:325` 抛出 `PaymentException`：`throw new PaymentException("生成签名失败", e)`
  - `WechatPaymentAdapter.sendRequest:364` 抛出 `PaymentException`：`throw new PaymentException("发送微信支付请求失败", e)`
  - `WechatPaymentAdapter.parseXmlResponse:399` 抛出 `PaymentException`：`throw new PaymentException("解析微信支付响应失败", e)`
  - `PaymentController.refund:76` 错误返回：`return ApiResponse.error(e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - UnionPayAdapter.sendRequest:378 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`
  - AlipayPaymentAdapter.refund:253 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`
  - WechatPaymentAdapter.sendRequest:360 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；但存在外部 HTTP/SDK 调用，若外部接口非幂等且超时重试/重复提交，可能产生重复外部操作（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 73 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 76 行）：`return ApiResponse.error(e.getMessage());`
  - 组装/转换：`PaymentService.getAdapter` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.refund` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildBaseParams` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.sign` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildSignData` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.sendRequest` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.parseResponse` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.refund` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            PaymentMethod paymentMethod = method != null
                    ? PaymentMethod.fromCode(method)
                    : PaymentMethod.WECHAT;

            RefundResult result = paymentService.refund(request, paymentMethod);
            return ApiResponse.success(result);
        } catch (PaymentException e) {
            return ApiResponse.error(e.getMessage());
        }
```

`PaymentService.refund`（`src/main/java/com/petshop/integration/payment/PaymentService.java:42`；方法体共 2 行）：

```java
        PaymentAdapter adapter = getAdapter(method);
        return adapter.refund(request);
```

`PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`；方法体共 10 行）：

```java
        return adapterMap.computeIfAbsent(method.getCode(), k -> {
            if (!paymentConfig.isPaymentEnabled(method)) {
                throw new PaymentException("支付方式未启用: " + method.getDescription());
            }

            return paymentAdapters.stream()
                    .filter(adapter -> adapter.getPaymentMethod() == method)
                    .findFirst()
                    .orElseThrow(() -> new PaymentException("未找到支付适配器: " + method.getDescription()));
        });
```

`ApplePayAdapter.refund`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:101`；方法体共 14 行）：

```java
        try {
            return RefundResult.builder()
                    .success(true)
                    .refundId("APPLE_REFUND_" + System.currentTimeMillis())
                    .outRefundNo(request.getOutRefundNo())
                    .transactionId(request.getTransactionId())
                    .refundAmount(request.getRefundAmount())
                    .totalAmount(request.getTotalAmount())
                    .refundStatus("SUCCESS")
                    .refundTime(LocalDateTime.now())
                    .build();
        } catch (Exception e) {
            throw new PaymentException("Apple Pay退款失败: " + e.getMessage());
        }
```

`GooglePayAdapter.refund`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:123`；方法体共 14 行）：

```java
        try {
            return RefundResult.builder()
                    .success(true)
                    .refundId("GOOGLE_REFUND_" + System.currentTimeMillis())
                    .outRefundNo(request.getOutRefundNo())
                    .transactionId(request.getTransactionId())
                    .refundAmount(request.getRefundAmount())
                    .totalAmount(request.getTotalAmount())
                    .refundStatus("SUCCESS")
                    .refundTime(LocalDateTime.now())
                    .build();
        } catch (Exception e) {
            throw new PaymentException("Google Pay退款失败: " + e.getMessage());
        }
```

`UnionPayAdapter.refund`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:189`；方法体共 28 行）：

```java
        try {
            Map<String, String> params = buildBaseParams();
            params.put("txnType", "04");
            params.put("txnSubType", "00");
            params.put("bizType", "000201");
            params.put("channelType", "07");
            params.put("orderId", request.getOutRefundNo());
            params.put("origQryId", request.getTransactionId());
            params.put("txnAmt", String.valueOf(request.getRefundAmount().multiply(new BigDecimal("100")).intValue()));
            params.put("backUrl", paymentConfig.getUnionpay().getNotifyUrl());

            sign(params);

            String response = sendRequest(paymentConfig.getUnionpay().getGatewayUrl() + "/gateway/api/backTransReq.do", params);
            Map<String, String> result = parseResponse(response);

    // …（已截断，共 28 行，其余见源码）
```

`AlipayPaymentAdapter.refund`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:239`；方法体共 25 行）：

```java
        try {
            AlipayTradeRefundRequest alipayRequest = new AlipayTradeRefundRequest();

            AlipayTradeRefundModel model = new AlipayTradeRefundModel();
            model.setOutTradeNo(request.getOutTradeNo());
            model.setTradeNo(request.getTransactionId());
            model.setRefundAmount(request.getRefundAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
            model.setRefundReason(request.getReason());
            model.setOutRequestNo(request.getOutRefundNo());
            alipayRequest.setBizModel(model);

            AlipayTradeRefundResponse response = alipayClient.execute(alipayRequest);

            if (!response.isSuccess()) {
                throw new PaymentException(response.getCode(), response.getMsg());
            }
    // …（已截断，共 25 行，其余见源码）
```

`WechatPaymentAdapter.refund`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:101`；方法体共 35 行）：

```java
        try {
            Map<String, String> params = new TreeMap<>();
            params.put("appid", paymentConfig.getWechat().getAppId());
            params.put("mch_id", paymentConfig.getWechat().getMchId());
            params.put("nonce_str", generateNonceStr());
            params.put("transaction_id", request.getTransactionId());
            params.put("out_trade_no", request.getOutTradeNo());
            params.put("out_refund_no", request.getOutRefundNo());
            params.put("total_fee", String.valueOf(request.getTotalAmount().multiply(new BigDecimal("100")).intValue()));
            params.put("refund_fee", String.valueOf(request.getRefundAmount().multiply(new BigDecimal("100")).intValue()));
            params.put("refund_desc", request.getReason());
            params.put("notify_url", paymentConfig.getWechat().getRefundNotifyUrl());

            String sign = generateSign(params);
            params.put("sign", sign);

    // …（已截断，共 35 行，其余见源码）
```

> 另有 21 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 10 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdapter, AlipayPaymentAdapter, WechatPaymentAdapter；已全部展开，运行时选择待确认；PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdap…
  - 调用链服务方法为占位/桩实现（UnionPayAdapter.loadPrivateKey、UnionPayAdapter.getCertId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 35. `POST /api/payment/close` — 关闭支付订单：关闭未支付的订单

- **接口标识**：`POST /api/payment/close`（Controller：`PaymentController.closePayment`，`src/main/java/com/petshop/controller/api/PaymentController.java:80`；方法头行 `82`）
- **模块/用途**：`integration`；关闭支付订单：关闭未支付的订单
- **返回类型**：`ApiResponse<Boolean>`

**主要调用链**

- `PaymentController.closePayment`（`src/main/java/com/petshop/controller/api/PaymentController.java:82`）
  - `PaymentService.closePayment`（`src/main/java/com/petshop/integration/payment/PaymentService.java:61`）
    - `PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`）
      - `PaymentConfig.isPaymentEnabled`（`src/main/java/com/petshop/integration/payment/PaymentConfig.java:84`）
      - `ApplePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:39`）
      - `GooglePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:39`）
      - `UnionPayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:38`）
      - `AlipayPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:59`）
      - `WechatPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:41`）
    - `ApplePayAdapter.closePayment`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:157`）
    - `GooglePayAdapter.closePayment`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:179`）
    - `UnionPayAdapter.closePayment`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:262`）
      - `UnionPayAdapter.buildBaseParams`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:292`）
        - `UnionPayAdapter.formatUnionPayTime`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:356`）
      - `UnionPayAdapter.sign`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:302`）
        - `UnionPayAdapter.buildSignData`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:332`）
        - `UnionPayAdapter.loadPrivateKey`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:341`）
        - `UnionPayAdapter.getCertId`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:351`）
      - `UnionPayAdapter.sendRequest`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:367`）
      - `UnionPayAdapter.parseResponse`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:403`）
    - `AlipayPaymentAdapter.closePayment`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:317`）
    - `WechatPaymentAdapter.closePayment`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:185`）
      - `WechatPaymentAdapter.generateNonceStr`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:337`）
      - `WechatPaymentAdapter.generateSign`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:310`）
        - `WechatPaymentAdapter.bytesToHex`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:329`）
      - `WechatPaymentAdapter.sendRequest`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:352`）
        - `WechatPaymentAdapter.mapToXml`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:368`）
      - `WechatPaymentAdapter.parseXmlResponse`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:379`）

- **可能产生的副作用**：未发生数据库写入；其他副作用：UnionPayAdapter.sendRequest:378 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`；AlipayPaymentAdapter.closePayment:327 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`；WechatPaymentAdapter.sendRequest:360 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：UnionPayAdapter.sendRequest:378 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`；AlipayPaymentAdapter.closePayment:327 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`；WechatPaymentAdapter.sendRequest:360 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`ApplePayAdapter.closePayment`、`GooglePayAdapter.closePayment`、`UnionPayAdapter.loadPrivateKey`、`UnionPayAdapter.getCertId`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!paymentConfig.isPaymentEnabled(method)` 时 → `throw new PaymentException("支付方式未启用: " + method.getDescription())`（PaymentService.getAdapter:96）。
- **关键分支条件**：
  - [拒绝/异常] `PaymentService.getAdapter:96` `!paymentConfig.isPaymentEnabled(method)` → `throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - [分支] `PaymentConfig.isPaymentEnabled:85` `switch (method)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `UnionPayAdapter.parseResponse:405` `response == null || response.isEmpty()` → `return result`
  - [分支] `UnionPayAdapter.parseResponse:412` `keyValue.length == 2` → `result.put(keyValue[0], java.net.URLDecoder.decode(keyValue[1], StandardCharsets.UTF_8))`
- **异常触发条件**：
  - `PaymentService.getAdapter:97` 抛出 `PaymentException`：`throw new PaymentException("支付方式未启用: " + method.getDescription())`
  - `UnionPayAdapter.sign:313` 抛出 `PaymentException`：`throw new PaymentException("银联签名失败", e)`
  - `UnionPayAdapter.sendRequest:382` 抛出 `PaymentException`：`throw new PaymentException("发送银联请求失败", e)`
  - `WechatPaymentAdapter.generateSign:325` 抛出 `PaymentException`：`throw new PaymentException("生成签名失败", e)`
  - `WechatPaymentAdapter.sendRequest:364` 抛出 `PaymentException`：`throw new PaymentException("发送微信支付请求失败", e)`
  - `WechatPaymentAdapter.parseXmlResponse:399` 抛出 `PaymentException`：`throw new PaymentException("解析微信支付响应失败", e)`
  - `PaymentController.closePayment:97` 错误返回：`return ApiResponse.error(e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
  - UnionPayAdapter.sendRequest:378 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`
  - AlipayPaymentAdapter.closePayment:327 外部类型 AlipayClient 调用 `alipayClient.execute(alipayRequest)`
  - WechatPaymentAdapter.sendRequest:360 外部类型 RestTemplate 调用 `restTemplate.postForEntity(url, request, String.class)`
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无本地数据库写入；但存在外部 HTTP/SDK 调用，若外部接口非幂等且超时重试/重复提交，可能产生重复外部操作（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 97 行）：`return ApiResponse.error(e.getMessage());`
  - 组装/转换：`PaymentService.getAdapter` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.closePayment` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildBaseParams` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.sign` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.buildSignData` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.sendRequest` 存在集合/流式/属性拷贝聚合；`UnionPayAdapter.parseResponse` 存在集合/流式/属性拷贝聚合；`WechatPaymentAdapter.closePayment` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            PaymentMethod paymentMethod = method != null
                    ? PaymentMethod.fromCode(method)
                    : PaymentMethod.WECHAT;

            boolean result = paymentService.closePayment(orderId, outTradeNo, paymentMethod);
            return ApiResponse.success(result);
        } catch (PaymentException e) {
            return ApiResponse.error(e.getMessage());
        }
```

`PaymentService.closePayment`（`src/main/java/com/petshop/integration/payment/PaymentService.java:61`；方法体共 2 行）：

```java
        PaymentAdapter adapter = getAdapter(method);
        return adapter.closePayment(orderId, outTradeNo);
```

`PaymentService.getAdapter`（`src/main/java/com/petshop/integration/payment/PaymentService.java:94`；方法体共 10 行）：

```java
        return adapterMap.computeIfAbsent(method.getCode(), k -> {
            if (!paymentConfig.isPaymentEnabled(method)) {
                throw new PaymentException("支付方式未启用: " + method.getDescription());
            }

            return paymentAdapters.stream()
                    .filter(adapter -> adapter.getPaymentMethod() == method)
                    .findFirst()
                    .orElseThrow(() -> new PaymentException("未找到支付适配器: " + method.getDescription()));
        });
```

`ApplePayAdapter.closePayment`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:157`；方法体共 1 行）：

```java
        return true;
```

`GooglePayAdapter.closePayment`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:179`；方法体共 1 行）：

```java
        return true;
```

`UnionPayAdapter.closePayment`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:262`；方法体共 17 行）：

```java
        try {
            Map<String, String> params = buildBaseParams();
            params.put("txnType", "31");
            params.put("txnSubType", "00");
            params.put("bizType", "000201");
            params.put("channelType", "07");
            params.put("orderId", outTradeNo != null ? outTradeNo : orderId);

            sign(params);

            String response = sendRequest(paymentConfig.getUnionpay().getGatewayUrl() + "/gateway/api/backTransReq.do", params);
            Map<String, String> result = parseResponse(response);

            return "00".equals(result.get("respCode"));
        } catch (Exception e) {
            return false;
    // …（已截断，共 17 行，其余见源码）
```

`AlipayPaymentAdapter.closePayment`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:317`；方法体共 13 行）：

```java
        try {
            AlipayTradeCloseRequest alipayRequest = new AlipayTradeCloseRequest();

            AlipayTradeCloseModel model = new AlipayTradeCloseModel();
            model.setOutTradeNo(outTradeNo != null ? outTradeNo : orderId);
            alipayRequest.setBizModel(model);

            AlipayTradeCloseResponse response = alipayClient.execute(alipayRequest);

            return response.isSuccess();
        } catch (AlipayApiException e) {
            return false;
        }
```

`WechatPaymentAdapter.closePayment`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:185`；方法体共 18 行）：

```java
        try {
            Map<String, String> params = new TreeMap<>();
            params.put("appid", paymentConfig.getWechat().getAppId());
            params.put("mch_id", paymentConfig.getWechat().getMchId());
            params.put("out_trade_no", outTradeNo != null ? outTradeNo : orderId);
            params.put("nonce_str", generateNonceStr());

            String sign = generateSign(params);
            params.put("sign", sign);

            String xmlResponse = sendRequest(CLOSE_ORDER_URL, params);
            Map<String, String> response = parseXmlResponse(xmlResponse);

            return "SUCCESS".equals(response.get("return_code")) &&
                   "SUCCESS".equals(response.get("result_code"));
        } catch (Exception e) {
    // …（已截断，共 18 行，其余见源码）
```

> 另有 20 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 10 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdapter, AlipayPaymentAdapter, WechatPaymentAdapter；已全部展开，运行时选择待确认；PaymentService.getAdapter:101 接收者 adapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdap…
  - 调用链服务方法为占位/桩实现（ApplePayAdapter.closePayment、GooglePayAdapter.closePayment、UnionPayAdapter.loadPrivateKey、UnionPayAdapter.getCertId），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则
  - 第三方调用：实际 URL、凭证、超时/重试配置来自运行配置；外部接口幂等性、失败补偿与网络异常处理待确认

### 36. `GET /api/payment/methods` — 获取启用的支付方式：获取系统启用的所有支付方式

- **接口标识**：`GET /api/payment/methods`（Controller：`PaymentController.getEnabledPaymentMethods`，`src/main/java/com/petshop/controller/api/PaymentController.java:101`；方法头行 `103`）
- **模块/用途**：`integration`；获取启用的支付方式：获取系统启用的所有支付方式
- **返回类型**：`ApiResponse<List<PaymentMethodInfo>>`

**主要调用链**

- `PaymentController.getEnabledPaymentMethods`（`src/main/java/com/petshop/controller/api/PaymentController.java:103`）
  - `PaymentService.getEnabledPaymentMethods`（`src/main/java/com/petshop/integration/payment/PaymentService.java:107`）
    - `ApplePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/ApplePayAdapter.java:39`）
    - `GooglePayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/GooglePayAdapter.java:39`）
    - `UnionPayAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/unionpay/UnionPayAdapter.java:38`）
    - `AlipayPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/alipay/AlipayPaymentAdapter.java:59`）
    - `WechatPaymentAdapter.getPaymentMethod`（`src/main/java/com/petshop/integration/payment/wechat/WechatPaymentAdapter.java:41`）
    - `PaymentConfig.isPaymentEnabled`（`src/main/java/com/petshop/integration/payment/PaymentConfig.java:84`）
  - `PaymentController.getPaymentMethodDescription`（`src/main/java/com/petshop/controller/api/PaymentController.java:118`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`PaymentController.getEnabledPaymentMethods` → `PaymentController.getPaymentMethodDescription` [遗留核心业务]（PaymentController:111）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `PaymentConfig.isPaymentEnabled:85` `switch (method)` → `按 case 分支处理（详见实现摘录）`
  - [分支] `PaymentController.getPaymentMethodDescription:119` `switch (method)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 115 行）：`return ApiResponse.success(methodInfos);`
  - 组装/转换：`PaymentController.getEnabledPaymentMethods` 存在集合/流式/属性拷贝聚合；`PaymentService.getEnabledPaymentMethods` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<PaymentMethod> methods = paymentService.getEnabledPaymentMethods();
        List<PaymentMethodInfo> methodInfos = methods.stream()
                .map(method -> new PaymentMethodInfo(
                        method.getCode(),
                        method.getDescription(),
                        getPaymentMethodDescription(method)
                ))
                .collect(Collectors.toList());

        return ApiResponse.success(methodInfos);
```

`PaymentService.getEnabledPaymentMethods`（`src/main/java/com/petshop/integration/payment/PaymentService.java:107`；方法体共 4 行）：

```java
        return paymentAdapters.stream()
                .map(PaymentAdapter::getPaymentMethod)
                .filter(paymentConfig::isPaymentEnabled)
                .toList();
```

`PaymentConfig.isPaymentEnabled`（`src/main/java/com/petshop/integration/payment/PaymentConfig.java:84`；方法体共 7 行）：

```java
        return switch (method) {
            case WECHAT -> wechat.isEnabled();
            case ALIPAY -> alipay.isEnabled();
            case UNIONPAY -> unionpay.isEnabled();
            case APPLEPAY -> applepay.isEnabled();
            case GOOGLEPAY -> googlepay.isEnabled();
        };
```

> 另有 5 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 接口/多实现展开：共有 5 处接收者匹配到多个实现，已静态展开全部实现，运行时由配置/参数决定实际分支。示例：PaymentService.getEnabledPaymentMethods:109 接收者 PaymentAdapter 静态匹配到多个实现类：ApplePayAdapter, GooglePayAdapter, UnionPayAdapter, AlipayPaymentAdapter, WechatPaymentAdapter；已全部展开，运行时选择待确认；PaymentService.getEnabledPaymentMethods:109 接收者 PaymentAdapter 静态匹配到多个实现类：AppleP…
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。