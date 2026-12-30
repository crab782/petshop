# 模块 16：第三方集成（支付 / 物流 / 地图 / 数据同步 / 在线工具）——逐方法源码对照审计

审计对象：Java `/home/user/codebuddy/petshop/src/main/java/com/petshop/`（`integration/**` 69 文件与相关控制器）与 Go 重写 `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`；所有端点、方法、条件、默认值与副作用均逐文件打开真实源码核对。

**核心结论先行**：Java 集成层包含支付 5 家、物流 4 家、地图 2 家、在线工具 3 类的真实 HTTP 网关适配器、签名验签、重试、缓存与定时数据同步，共 588 个显式方法声明 + 20 个指定控制器端点（另有 15 个补充对照端点）。Go 侧 `integration_handler.go` 仅 55 行：36 条路由全部指向唯一 `Handle`，其中 2 段检查缺失参数并返回 500、8 个分支返回固定空值/`true`/`nil`、其余 28 条一律返回 `data:null`，**真实实现方法数 = 0 / 608（0%）**。且支付/物流回调被强制套用 JWT 鉴权，第三方网关无法正常回调。

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 `integration/**` 全部 69 个文件的类与方法清单（逐文件解析，含构造与私有辅助）

> 共 69 个文件，588 个显式方法/构造函数/接口声明（含 private 辅助；Lombok `@Data` 生成的 getter/setter 不计）

#### `data/DataAdapter.java` — `DataAdapter`

| 行号 | 方法签名 |
|---|---|
| 8 | `DataResult<T> query(DataRequest request)` |
| 10 | `DataResult<T> queryById(String id)` |
| 12 | `DataResult<List<T>> queryList(DataRequest request)` |
| 14 | `DataResult<T> sync(DataRequest request)` |
| 16 | `DataResult<Void> syncAll()` |
| 18 | `String getAdapterType()` |
| 20 | `boolean isAvailable()` |
| 22 | `Map<String, Object> getHealthStatus()` |

#### `data/DataConfig.java` — `DataConfig`, `BreedConfig`, `MedicalConfig`, `IndustryConfig`, `CacheConfig`, `SyncConfig`

| 行号 | 方法签名 |
|---|---|

#### `data/DataRequest.java` — `DataRequest`

| 行号 | 方法签名 |
|---|---|
| 39 | `Map<String, Object> getParams()` |
| 46 | `void addParam(String key, Object value)` |
| 50 | `Object getParam(String key)` |

#### `data/DataResult.java` — `DataResult`

| 行号 | 方法签名 |
|---|---|
| 40 | `Map<String, Object> getMetadata()` |
| 47 | `DataResult<T> success(T data)` |
| 55 | `DataResult<T> success(List<T> dataList, Long total)` |
| 64 | `DataResult<T> error(String message)` |
| 72 | `DataResult<T> error(String errorCode, String message)` |

#### `data/DataService.java` — `DataService`

| 行号 | 方法签名 |
|---|---|
| 25 | `void registerAdapter(DataAdapter<?> adapter)` |
| 30 | `void unregisterAdapter(String adapterType)` |
| 36 | `DataResult<T> query(String adapterType, DataRequest request)` |
| 51 | `return queryWithCache(adapter, request)` |
| 62 | `DataResult<T> queryWithCache(DataAdapter<T> adapter, DataRequest request)` |
| 67 | `void clearCache()` |
| 71 | `DataResult<T> queryById(String adapterType, String id)` |
| 85 | `DataResult<List<T>> queryList(String adapterType, DataRequest request)` |
| 95 | `CompletableFuture<DataResult<?>> syncData(String adapterType, DataRequest request)` |
| 114 | `CompletableFuture<Void> syncAll()` |
| 127 | `Map<String, Object> getHealthStatus()` |
| 135 | `boolean isAdapterAvailable(String adapterType)` |
| 140 | `DataAdapter<?> getAdapter(String adapterType)` |

#### `data/DataSyncHandler.java` — `DataSyncHandler`

| 行号 | 方法签名 |
|---|---|
| 30 | `void scheduledSync()` |
| 47 | `void syncAllAdapters()` |
| 60 | `DataResult<?> syncAdapter(String adapterType, boolean forceSync)` |
| 77 | `void incrementalSync(String adapterType, LocalDateTime lastSyncTime)` |
| 100 | `LocalDateTime getLastSyncTime(String adapterType)` |
| 104 | `String getDataVersion(String adapterType)` |
| 108 | `void updateDataVersion(String adapterType, String version)` |
| 113 | `void updateSyncTimestamp(String adapterType)` |
| 119 | `boolean checkDataConsistency(String adapterType, Map<String, Object> expectedData)` |
| 131 | `void validateDataIntegrity(String adapterType)` |
| 151 | `Map<String, Object> getSyncStatus()` |
| 164 | `boolean isAdapterAvailable(String adapterType)` |

#### `data/adapter/IndustryDataAdapter.java` — `IndustryDataAdapter`

| 行号 | 方法签名 |
|---|---|
| 34 | `DataResult<Map<String, Object>> query(DataRequest request)` |
| 40 | `return queryMarketPrice(request)` |
| 42 | `return queryTrendAnalysis(request)` |
| 44 | `return queryDataReport(request)` |
| 61 | `DataResult<Map<String, Object>> queryById(String id)` |
| 88 | `DataResult<List<Map<String, Object>>> queryList(DataRequest request)` |
| 119 | `DataResult<Map<String, Object>> queryMarketPrice(DataRequest request)` |
| 164 | `DataResult<Map<String, Object>> queryTrendAnalysis(DataRequest request)` |
| 209 | `DataResult<Map<String, Object>> queryDataReport(DataRequest request)` |
| 255 | `DataResult<Map<String, Object>> sync(DataRequest request)` |
| 281 | `DataResult<Void> syncAll()` |
| 305 | `String getAdapterType()` |
| 310 | `boolean isAvailable()` |
| 315 | `Map<String, Object> getHealthStatus()` |
| 325 | `HttpHeaders createHeaders()` |
| 332 | `void setAvailable(boolean available)` |

#### `data/adapter/MedicalDataAdapter.java` — `MedicalDataAdapter`

| 行号 | 方法签名 |
|---|---|
| 34 | `DataResult<Map<String, Object>> query(DataRequest request)` |
| 40 | `return queryVaccines(request)` |
| 42 | `return queryDiseases(request)` |
| 44 | `return queryDrugs(request)` |
| 46 | `return getMedicalAdvice(request)` |
| 58 | `DataResult<Map<String, Object>> queryById(String id)` |
| 85 | `DataResult<List<Map<String, Object>>> queryList(DataRequest request)` |
| 117 | `DataResult<Map<String, Object>> queryVaccines(DataRequest request)` |
| 159 | `DataResult<Map<String, Object>> queryDiseases(DataRequest request)` |
| 201 | `DataResult<Map<String, Object>> queryDrugs(DataRequest request)` |
| 243 | `DataResult<Map<String, Object>> getMedicalAdvice(DataRequest request)` |
| 279 | `DataResult<Map<String, Object>> sync(DataRequest request)` |
| 305 | `DataResult<Void> syncAll()` |
| 329 | `String getAdapterType()` |
| 334 | `boolean isAvailable()` |
| 339 | `Map<String, Object> getHealthStatus()` |
| 349 | `HttpHeaders createHeaders()` |
| 356 | `void setAvailable(boolean available)` |

#### `data/adapter/PetBreedDataAdapter.java` — `PetBreedDataAdapter`

| 行号 | 方法签名 |
|---|---|
| 34 | `DataResult<Map<String, Object>> query(DataRequest request)` |
| 40 | `return searchBreeds(request)` |
| 42 | `return filterBreeds(request)` |
| 61 | `DataResult<Map<String, Object>> queryById(String id)` |
| 88 | `DataResult<List<Map<String, Object>>> queryList(DataRequest request)` |
| 119 | `DataResult<Map<String, Object>> searchBreeds(DataRequest request)` |
| 149 | `DataResult<Map<String, Object>> filterBreeds(DataRequest request)` |
| 197 | `DataResult<Map<String, Object>> sync(DataRequest request)` |
| 223 | `DataResult<Void> syncAll()` |
| 247 | `String getAdapterType()` |
| 252 | `boolean isAvailable()` |
| 257 | `Map<String, Object> getHealthStatus()` |
| 267 | `HttpHeaders createHeaders()` |
| 274 | `void setAvailable(boolean available)` |

#### `data/cache/DataCacheManager.java` — `DataCacheManager`, `CacheEntry`

| 行号 | 方法签名 |
|---|---|
| 24 | `public DataCacheManager()` |
| 28 | `void put(String key, Object value)` |
| 32 | `void put(String key, Object value, long ttl)` |
| 44 | `T get(String key)` |
| 62 | `void remove(String key)` |
| 67 | `void clear()` |
| 72 | `boolean contains(String key)` |
| 77 | `int size()` |
| 81 | `void setDefaultTtl(long ttl)` |
| 85 | `void setMaxSize(int maxSize)` |
| 89 | `void cleanup()` |
| 103 | `void evictOldest()` |
| 125 | `public CacheEntry(Object value, LocalDateTime expiresAt)` |
| 131 | `Object getValue()` |
| 135 | `LocalDateTime getCreatedAt()` |
| 139 | `boolean isExpired()` |

#### `data/config/DataSyncConfig.java` — `DataSyncConfig`

| 行号 | 方法签名 |
|---|---|
| 38 | `void init()` |
| 49 | `void syncBreedData()` |
| 72 | `void syncMedicalData()` |
| 95 | `void syncIndustryData()` |
| 118 | `void cleanupCache()` |
| 130 | `void healthCheck()` |
| 144 | `boolean checkAdapterHealth(com.petshop.integration.data.DataAdapter<?> adapter)` |

#### `data/version/DataVersionManager.java` — `DataVersionManager`, `DataVersion`

| 行号 | 方法签名 |
|---|---|
| 15 | `void updateVersion(String adapterType, String version)` |
| 22 | `String getVersion(String adapterType)` |
| 27 | `LocalDateTime getUpdateTime(String adapterType)` |
| 32 | `boolean isVersionOutdated(String adapterType, String currentVersion)` |
| 42 | `boolean needsSync(String adapterType, long syncIntervalHours)` |
| 53 | `Map<String, Object> getVersionInfo(String adapterType)` |
| 66 | `Map<String, Map<String, Object>> getAllVersions()` |
| 76 | `void removeVersion(String adapterType)` |
| 81 | `void clearVersions()` |
| 90 | `public DataVersion(String version, LocalDateTime updateTime)` |
| 95 | `String getVersion()` |
| 99 | `LocalDateTime getUpdateTime()` |

#### `logistics/LogisticsAdapter.java` — `LogisticsAdapter`

| 行号 | 方法签名 |
|---|---|
| 7 | `String getProviderCode()` |
| 9 | `String getProviderName()` |
| 11 | `LogisticsResult.CreateOrderResult createOrder(LogisticsRequest.CreateOrder request)` |
| 13 | `LogisticsResult.QueryResult queryOrder(String trackingNumber)` |
| 15 | `LogisticsResult.SubscribeResult subscribeTracking(LogisticsRequest.Subscribe request)` |
| 17 | `LogisticsResult.LabelResult generateLabel(LogisticsRequest.Label request)` |
| 19 | `LogisticsResult.CancelResult cancelOrder(String trackingNumber)` |
| 21 | `List<LogisticsResult.TrackInfo> getTrackingInfo(String trackingNumber)` |
| 23 | `boolean healthCheck()` |

#### `logistics/LogisticsConfig.java` — `LogisticsConfig`, `ProviderConfig`, `SFConfig`, `JDConfig`, `ZTOConfig`, `YTOConfig`

| 行号 | 方法签名 |
|---|---|
| 59 | `boolean isProviderEnabled(String providerCode)` |

#### `logistics/LogisticsRequest.java` — `LogisticsRequest`, `CreateOrder`, `Subscribe`, `Label`, `Query`

| 行号 | 方法签名 |
|---|---|

#### `logistics/LogisticsResult.java` — `LogisticsResult`, `CreateOrderResult`, `QueryResult`, `SubscribeResult`, `LabelResult`, `CancelResult`, `TrackInfo`, `HealthCheckResult`

| 行号 | 方法签名 |
|---|---|

#### `logistics/LogisticsService.java` — `LogisticsService`, `LogisticsOperation`

| 行号 | 方法签名 |
|---|---|
| 21 | `void init()` |
| 31 | `LogisticsAdapter getAdapter(String providerCode)` |
| 34 | `throw new LogisticsException("物流服务商未启用或不存在: " + providerCode)` |
| 39 | `List<String> getAvailableProviders()` |
| 43 | `LogisticsResult.CreateOrderResult createOrder(String providerCode, LogisticsRequest.CreateOrder request)` |
| 47 | `LogisticsResult.QueryResult queryOrder(String providerCode, String trackingNumber)` |
| 51 | `LogisticsResult.SubscribeResult subscribeTracking(String providerCode, LogisticsRequest.Subscribe request)` |
| 55 | `LogisticsResult.LabelResult generateLabel(String providerCode, LogisticsRequest.Label request)` |
| 59 | `LogisticsResult.CancelResult cancelOrder(String providerCode, String trackingNumber)` |
| 63 | `List<LogisticsResult.TrackInfo> getTrackingInfo(String providerCode, String trackingNumber)` |
| 67 | `List<LogisticsResult.HealthCheckResult> healthCheckAll()` |
| 94 | `T execute(LogisticsAdapter adapter)` |
| 97 | `T executeWithRetry(String providerCode, LogisticsOperation<T> operation)` |
| 125 | `LogisticsConfig.ProviderConfig getProviderConfig(String providerCode)` |

#### `logistics/LogisticsTrackHandler.java` — `LogisticsTrackHandler`

| 行号 | 方法签名 |
|---|---|
| 19 | `void syncTrackingInfo()` |
| 32 | `void handleTrackingCallback(String providerCode, String trackingNumber, List<LogisticsResult.TrackInfo> trackInfoList)` |
| 40 | `void handleStatusChange(String providerCode, String trackingNumber, LogisticsResult.TrackInfo trackInfo)` |
| 64 | `void handleDelivered(String providerCode, String trackingNumber, LogisticsResult.TrackInfo trackInfo)` |
| 68 | `void handleException(String providerCode, String trackingNumber, LogisticsResult.TrackInfo trackInfo)` |
| 72 | `void handleRejected(String providerCode, String trackingNumber, LogisticsResult.TrackInfo trackInfo)` |

#### `logistics/adapter/JDLogisticsAdapter.java` — `JDLogisticsAdapter`

| 行号 | 方法签名 |
|---|---|
| 32 | `String getProviderCode()` |
| 37 | `String getProviderName()` |
| 42 | `LogisticsResult.CreateOrderResult createOrder(LogisticsRequest.CreateOrder request)` |
| 57 | `LogisticsResult.QueryResult queryOrder(String trackingNumber)` |
| 73 | `LogisticsResult.SubscribeResult subscribeTracking(LogisticsRequest.Subscribe request)` |
| 90 | `LogisticsResult.LabelResult generateLabel(LogisticsRequest.Label request)` |
| 108 | `LogisticsResult.CancelResult cancelOrder(String trackingNumber)` |
| 124 | `List<LogisticsResult.TrackInfo> getTrackingInfo(String trackingNumber)` |
| 136 | `boolean healthCheck()` |
| 148 | `Map<String, Object> buildCreateOrderRequest(LogisticsRequest.CreateOrder request, LogisticsConfig.JDConfig jdConfig)` |
| 182 | `ResponseEntity<Map> sendRequest(String url, Map<String, Object> body, LogisticsConfig.JDConfig jdConfig)` |
| 194 | `String generateSignature(Map<String, Object> body, String appSecret, String timestamp)` |
| 207 | `throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)` |
| 212 | `LogisticsResult.CreateOrderResult parseCreateOrderResponse(Map<String, Object> response)` |
| 235 | `LogisticsResult.QueryResult parseQueryResponse(Map<String, Object> response)` |
| 270 | `LogisticsResult.SubscribeResult parseSubscribeResponse(Map<String, Object> response)` |
| 280 | `LogisticsResult.LabelResult parseLabelResponse(Map<String, Object> response)` |
| 301 | `LogisticsResult.CancelResult parseCancelResponse(Map<String, Object> response)` |

#### `logistics/adapter/SFLogisticsAdapter.java` — `SFLogisticsAdapter`

| 行号 | 方法签名 |
|---|---|
| 33 | `String getProviderCode()` |
| 38 | `String getProviderName()` |
| 43 | `LogisticsResult.CreateOrderResult createOrder(LogisticsRequest.CreateOrder request)` |
| 58 | `LogisticsResult.QueryResult queryOrder(String trackingNumber)` |
| 74 | `LogisticsResult.SubscribeResult subscribeTracking(LogisticsRequest.Subscribe request)` |
| 92 | `LogisticsResult.LabelResult generateLabel(LogisticsRequest.Label request)` |
| 110 | `LogisticsResult.CancelResult cancelOrder(String trackingNumber)` |
| 126 | `List<LogisticsResult.TrackInfo> getTrackingInfo(String trackingNumber)` |
| 138 | `boolean healthCheck()` |
| 150 | `Map<String, Object> buildCreateOrderRequest(LogisticsRequest.CreateOrder request, LogisticsConfig.SFConfig sfConfig)` |
| 184 | `ResponseEntity<Map> sendRequest(String url, Map<String, Object> body, LogisticsConfig.SFConfig sfConfig)` |
| 196 | `String generateSignature(Map<String, Object> body, String checkWord, String timestamp)` |
| 207 | `throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)` |
| 212 | `LogisticsResult.CreateOrderResult parseCreateOrderResponse(Map<String, Object> response)` |
| 235 | `LogisticsResult.QueryResult parseQueryResponse(Map<String, Object> response)` |
| 270 | `LogisticsResult.SubscribeResult parseSubscribeResponse(Map<String, Object> response)` |
| 280 | `LogisticsResult.LabelResult parseLabelResponse(Map<String, Object> response)` |
| 301 | `LogisticsResult.CancelResult parseCancelResponse(Map<String, Object> response)` |

#### `logistics/adapter/YTOLogisticsAdapter.java` — `YTOLogisticsAdapter`

| 行号 | 方法签名 |
|---|---|
| 33 | `String getProviderCode()` |
| 38 | `String getProviderName()` |
| 43 | `LogisticsResult.CreateOrderResult createOrder(LogisticsRequest.CreateOrder request)` |
| 58 | `LogisticsResult.QueryResult queryOrder(String trackingNumber)` |
| 74 | `LogisticsResult.SubscribeResult subscribeTracking(LogisticsRequest.Subscribe request)` |
| 91 | `LogisticsResult.LabelResult generateLabel(LogisticsRequest.Label request)` |
| 109 | `LogisticsResult.CancelResult cancelOrder(String trackingNumber)` |
| 125 | `List<LogisticsResult.TrackInfo> getTrackingInfo(String trackingNumber)` |
| 137 | `boolean healthCheck()` |
| 149 | `Map<String, Object> buildCreateOrderRequest(LogisticsRequest.CreateOrder request, LogisticsConfig.YTOConfig ytoConfig)` |
| 182 | `ResponseEntity<Map> sendRequest(String url, Map<String, Object> body, LogisticsConfig.YTOConfig ytoConfig)` |
| 194 | `String generateSignature(Map<String, Object> body, String password, String timestamp)` |
| 205 | `throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)` |
| 210 | `LogisticsResult.CreateOrderResult parseCreateOrderResponse(Map<String, Object> response)` |
| 233 | `LogisticsResult.QueryResult parseQueryResponse(Map<String, Object> response)` |
| 268 | `LogisticsResult.SubscribeResult parseSubscribeResponse(Map<String, Object> response)` |
| 278 | `LogisticsResult.LabelResult parseLabelResponse(Map<String, Object> response)` |
| 299 | `LogisticsResult.CancelResult parseCancelResponse(Map<String, Object> response)` |

#### `logistics/adapter/ZTOLogisticsAdapter.java` — `ZTOLogisticsAdapter`

| 行号 | 方法签名 |
|---|---|
| 33 | `String getProviderCode()` |
| 38 | `String getProviderName()` |
| 43 | `LogisticsResult.CreateOrderResult createOrder(LogisticsRequest.CreateOrder request)` |
| 58 | `LogisticsResult.QueryResult queryOrder(String trackingNumber)` |
| 74 | `LogisticsResult.SubscribeResult subscribeTracking(LogisticsRequest.Subscribe request)` |
| 91 | `LogisticsResult.LabelResult generateLabel(LogisticsRequest.Label request)` |
| 109 | `LogisticsResult.CancelResult cancelOrder(String trackingNumber)` |
| 125 | `List<LogisticsResult.TrackInfo> getTrackingInfo(String trackingNumber)` |
| 137 | `boolean healthCheck()` |
| 149 | `Map<String, Object> buildCreateOrderRequest(LogisticsRequest.CreateOrder request, LogisticsConfig.ZTOConfig ztoConfig)` |
| 182 | `ResponseEntity<Map> sendRequest(String url, Map<String, Object> body, LogisticsConfig.ZTOConfig ztoConfig)` |
| 195 | `String generateSignature(Map<String, Object> body, String secret, String timestamp)` |
| 206 | `throw new LogisticsException(PROVIDER_CODE, "SIGN_ERROR", "签名生成失败", e)` |
| 211 | `LogisticsResult.CreateOrderResult parseCreateOrderResponse(Map<String, Object> response)` |
| 234 | `LogisticsResult.QueryResult parseQueryResponse(Map<String, Object> response)` |
| 269 | `LogisticsResult.SubscribeResult parseSubscribeResponse(Map<String, Object> response)` |
| 279 | `LogisticsResult.LabelResult parseLabelResponse(Map<String, Object> response)` |
| 300 | `LogisticsResult.CancelResult parseCancelResponse(Map<String, Object> response)` |

#### `logistics/exception/LogisticsException.java` — `LogisticsException`

| 行号 | 方法签名 |
|---|---|
| 8 | `public LogisticsException(String message)` |
| 12 | `public LogisticsException(String message, Throwable cause)` |
| 16 | `public LogisticsException(String providerCode, String errorCode, String message)` |
| 22 | `public LogisticsException(String providerCode, String errorCode, String message, Throwable cause)` |
| 28 | `String getProviderCode()` |
| 32 | `String getErrorCode()` |

#### `map/AmapAdapter.java` — `AmapAdapter`

| 行号 | 方法签名 |
|---|---|
| 24 | `public AmapAdapter(MapConfig mapConfig)` |
| 31 | `MapResult.GeocodingResult geocoding(String address)` |
| 80 | `MapResult.ReverseGeocodingResult reverseGeocoding(double longitude, double latitude)` |
| 127 | `MapResult.RouteResult routePlanning(MapRequest.RouteRequest request)` |
| 194 | `List<MapResult.PlaceResult> placeSearch(MapRequest.PlaceSearchRequest request)` |
| 278 | `String getProviderName()` |
| 283 | `boolean isAvailable()` |

#### `map/BaiduMapAdapter.java` — `BaiduMapAdapter`

| 行号 | 方法签名 |
|---|---|
| 24 | `public BaiduMapAdapter(MapConfig mapConfig)` |
| 31 | `MapResult.GeocodingResult geocoding(String address)` |
| 79 | `MapResult.ReverseGeocodingResult reverseGeocoding(double longitude, double latitude)` |
| 126 | `MapResult.RouteResult routePlanning(MapRequest.RouteRequest request)` |
| 190 | `List<MapResult.PlaceResult> placeSearch(MapRequest.PlaceSearchRequest request)` |
| 277 | `String getProviderName()` |
| 282 | `boolean isAvailable()` |

#### `map/MapAdapter.java` — `MapAdapter`

| 行号 | 方法签名 |
|---|---|
| 7 | `MapResult.GeocodingResult geocoding(String address)` |
| 9 | `MapResult.ReverseGeocodingResult reverseGeocoding(double longitude, double latitude)` |
| 11 | `MapResult.RouteResult routePlanning(MapRequest.RouteRequest request)` |
| 13 | `List<MapResult.PlaceResult> placeSearch(MapRequest.PlaceSearchRequest request)` |
| 15 | `String getNavigationUrl(double originLng, double originLat, double destLng, double destLat, String mode)` |
| 17 | `String getProviderName()` |
| 19 | `boolean isAvailable()` |

#### `map/MapConfig.java` — `MapConfig`, `AmapConfig`, `BaiduConfig`

| 行号 | 方法签名 |
|---|---|
| 33 | `boolean isProviderEnabled(String provider)` |

#### `map/MapRequest.java` — `MapRequest`, `RouteRequest`, `PlaceSearchRequest`

| 行号 | 方法签名 |
|---|---|
| 17 | `public RouteRequest()` |
| 38 | `public PlaceSearchRequest()` |
| 40 | `public PlaceSearchRequest(String keywords)` |

#### `map/MapResult.java` — `MapResult`, `GeocodingResult`, `ReverseGeocodingResult`, `RouteResult`, `RouteStep`, `PlaceResult`

| 行号 | 方法签名 |
|---|---|
| 21 | `public GeocodingResult()` |
| 23 | `GeocodingResult success(String address, double longitude, double latitude)` |
| 32 | `GeocodingResult failure(String errorMessage)` |
| 54 | `public ReverseGeocodingResult()` |
| 56 | `ReverseGeocodingResult success(double longitude, double latitude, String formattedAddress)` |
| 65 | `ReverseGeocodingResult failure(String errorMessage)` |
| 83 | `public RouteResult()` |
| 85 | `RouteResult success(double distance, double duration, List<RouteStep> steps)` |
| 94 | `RouteResult failure(String errorMessage)` |
| 111 | `public RouteStep()` |
| 128 | `public PlaceResult()` |

#### `map/MapService.java` — `MapService`

| 行号 | 方法签名 |
|---|---|
| 21 | `public MapService(MapConfig mapConfig, List<MapAdapter> adapters)` |
| 31 | `MapAdapter getAdapter()` |
| 35 | `MapAdapter getAdapter(String provider)` |
| 38 | `throw new RuntimeException("未找到地图适配器: " + provider)` |
| 41 | `throw new RuntimeException("地图适配器不可用: " + provider)` |
| 47 | `MapResult.GeocodingResult geocoding(String address)` |
| 57 | `MapResult.ReverseGeocodingResult reverseGeocoding(double longitude, double latitude)` |
| 66 | `MapResult.RouteResult routePlanning(MapRequest.RouteRequest request)` |
| 75 | `List<MapResult.PlaceResult> placeSearch(MapRequest.PlaceSearchRequest request)` |
| 95 | `void clearCache()` |
| 99 | `Map<String, Object> getProviderStatus()` |

#### `map/MapUtils.java` — `MapUtils`

| 行号 | 方法签名 |
|---|---|
| 7 | `double calculateDistance(double lng1, double lat1, double lng2, double lat2)` |
| 21 | `String formatDistance(double distance)` |
| 29 | `String formatDuration(double duration)` |
| 44 | `double[] gcj02ToBd09(double lng, double lat)` |
| 54 | `double[] bd09ToGcj02(double lng, double lat)` |
| 64 | `double[] wgs84ToGcj02(double lng, double lat)` |
| 85 | `double transformLat(double x, double y)` |
| 94 | `double transformLng(double x, double y)` |

#### `payment/ApplePayAdapter.java` — `ApplePayAdapter`

| 行号 | 方法签名 |
|---|---|
| 19 | `public ApplePayAdapter(PaymentConfig paymentConfig)` |
| 24 | `void init()` |
| 39 | `PaymentMethod getPaymentMethod()` |
| 44 | `PaymentResult createPayment(PaymentRequest request)` |
| 81 | `PaymentResult queryPayment(String orderId, String outTradeNo)` |
| 101 | `RefundResult refund(RefundRequest request)` |
| 122 | `PaymentCallback handleCallback(String callbackData)` |
| 145 | `boolean verifyCallback(String callbackData, String signature)` |
| 149 | `return verifyApplePaySignature(callbackData, signature)` |
| 157 | `boolean closePayment(String orderId, String outTradeNo)` |
| 163 | `boolean isSupported(PaymentType type)` |
| 167 | `Map<String, Object> parsePaymentData(String callbackData)` |
| 175 | `boolean verifyApplePaySignature(String paymentData, String signature)` |
| 179 | `String toJson(Map<String, Object> map)` |

#### `payment/GooglePayAdapter.java` — `GooglePayAdapter`

| 行号 | 方法签名 |
|---|---|
| 19 | `public GooglePayAdapter(PaymentConfig paymentConfig)` |
| 24 | `void init()` |
| 39 | `PaymentMethod getPaymentMethod()` |
| 44 | `PaymentResult createPayment(PaymentRequest request)` |
| 103 | `PaymentResult queryPayment(String orderId, String outTradeNo)` |
| 123 | `RefundResult refund(RefundRequest request)` |
| 144 | `PaymentCallback handleCallback(String callbackData)` |
| 167 | `boolean verifyCallback(String callbackData, String signature)` |
| 171 | `return verifyGooglePaySignature(callbackData, signature)` |
| 179 | `boolean closePayment(String orderId, String outTradeNo)` |
| 185 | `boolean isSupported(PaymentType type)` |
| 189 | `Map<String, Object> parsePaymentData(String callbackData)` |
| 197 | `boolean verifyGooglePaySignature(String paymentData, String signature)` |
| 201 | `String toJson(Map<String, Object> map)` |

#### `payment/PaymentAdapter.java` — `PaymentAdapter`

| 行号 | 方法签名 |
|---|---|
| 5 | `PaymentMethod getPaymentMethod()` |
| 7 | `PaymentResult createPayment(PaymentRequest request)` |
| 9 | `PaymentResult queryPayment(String orderId, String outTradeNo)` |
| 11 | `RefundResult refund(RefundRequest request)` |
| 13 | `PaymentCallback handleCallback(String callbackData)` |
| 15 | `boolean verifyCallback(String callbackData, String signature)` |
| 17 | `boolean closePayment(String orderId, String outTradeNo)` |
| 19 | `boolean isSupported(PaymentType type)` |
| 23 | `String getAdapterName()` |

#### `payment/PaymentCallback.java` — `PaymentCallback`

| 行号 | 方法签名 |
|---|---|
| 44 | `boolean isPaymentSuccess()` |

#### `payment/PaymentCallbackHandler.java` — `PaymentCallbackHandler`, `PaymentCallbackRecord`

| 行号 | 方法签名 |
|---|---|
| 17 | `void handleCallback(PaymentCallback callback)` |
| 22 | `boolean processCallback(String paymentId, String callbackId, Map<String, Object> callbackData)` |
| 41 | `boolean isCallbackProcessed(String callbackId)` |
| 53 | `void markCallbackAsProcessed(String callbackId, String paymentId)` |
| 62 | `void clearExpiredCallbacks()` |
| 73 | `String getCallbackId()` |
| 77 | `void setCallbackId(String callbackId)` |
| 81 | `String getPaymentId()` |
| 85 | `void setPaymentId(String paymentId)` |
| 89 | `LocalDateTime getProcessedAt()` |
| 93 | `void setProcessedAt(LocalDateTime processedAt)` |

#### `payment/PaymentConfig.java` — `PaymentConfig`, `WechatConfig`, `AlipayConfig`, `UnionPayConfig`, `ApplePayConfig`, `GooglePayConfig`

| 行号 | 方法签名 |
|---|---|
| 84 | `boolean isPaymentEnabled(PaymentMethod method)` |

#### `payment/PaymentMethod.java` — `PaymentMethod`

| 行号 | 方法签名 |
|---|---|
| 20 | `String getCode()` |
| 24 | `String getDescription()` |
| 28 | `PaymentMethod fromCode(String code)` |
| 34 | `throw new IllegalArgumentException("Unknown payment method: " + code)` |

#### `payment/PaymentRequest.java` — `PaymentRequest`

| 行号 | 方法签名 |
|---|---|
| 52 | `String getOutTradeNo()` |

#### `payment/PaymentResult.java` — `PaymentResult`

| 行号 | 方法签名 |
|---|---|
| 54 | `PaymentResult success(String orderId, String transactionId, PaymentStatus status)` |
| 63 | `PaymentResult fail(String code, String message)` |
| 72 | `PaymentResult pending(String orderId, String prepayId, String payUrl)` |

#### `payment/PaymentService.java` — `PaymentService`

| 行号 | 方法签名 |
|---|---|
| 22 | `PaymentResult createPayment(PaymentRequest request)` |
| 35 | `PaymentResult queryPayment(String orderId, String outTradeNo, PaymentMethod method)` |
| 42 | `RefundResult refund(RefundRequest request, PaymentMethod method)` |
| 49 | `PaymentCallback handleCallback(PaymentMethod method, String callbackData, String signature)` |
| 55 | `throw new PaymentException("签名验证失败")` |
| 61 | `boolean closePayment(String orderId, String outTradeNo, PaymentMethod method)` |
| 68 | `PaymentResult createPaymentWithRetry(PaymentRequest request, int maxRetries)` |
| 74 | `return createPayment(request)` |
| 94 | `PaymentAdapter getAdapter(PaymentMethod method)` |
| 107 | `List<PaymentMethod> getEnabledPaymentMethods()` |

#### `payment/PaymentStatus.java` — `PaymentStatus`

| 行号 | 方法签名 |
|---|---|
| 20 | `String getCode()` |
| 24 | `String getDescription()` |
| 28 | `PaymentStatus fromCode(String code)` |
| 34 | `throw new IllegalArgumentException("Unknown payment status: " + code)` |

#### `payment/PaymentType.java` — `PaymentType`

| 行号 | 方法签名 |
|---|---|
| 18 | `String getCode()` |
| 22 | `String getDescription()` |
| 26 | `PaymentType fromCode(String code)` |
| 32 | `throw new IllegalArgumentException("Unknown payment type: " + code)` |

#### `payment/RefundRequest.java` — `RefundRequest`

| 行号 | 方法签名 |
|---|---|

#### `payment/RefundResult.java` — `RefundResult`

| 行号 | 方法签名 |
|---|---|
| 40 | `RefundResult success(String refundId, String outRefundNo, BigDecimal refundAmount)` |
| 50 | `RefundResult fail(String code, String message)` |

#### `payment/alipay/AlipayPaymentAdapter.java` — `AlipayPaymentAdapter`

| 行号 | 方法签名 |
|---|---|
| 40 | `public AlipayPaymentAdapter(PaymentConfig paymentConfig)` |
| 45 | `void init()` |
| 59 | `PaymentMethod getPaymentMethod()` |
| 64 | `PaymentResult createPayment(PaymentRequest request)` |
| 81 | `PaymentResult createNativePayment(PaymentRequest request)` |
| 112 | `PaymentResult createH5Payment(PaymentRequest request)` |
| 145 | `PaymentResult createJsapiPayment(PaymentRequest request)` |
| 182 | `PaymentResult createAppPayment(PaymentRequest request)` |
| 215 | `PaymentResult queryPayment(String orderId, String outTradeNo)` |
| 231 | `return buildQueryResult(response)` |
| 239 | `RefundResult refund(RefundRequest request)` |
| 271 | `PaymentCallback handleCallback(String callbackData)` |
| 301 | `boolean verifyCallback(String callbackData, String signature)` |
| 317 | `boolean closePayment(String orderId, String outTradeNo)` |
| 337 | `boolean isSupported(PaymentType type)` |
| 344 | `PaymentResult buildQueryResult(AlipayTradeQueryResponse response)` |
| 366 | `String calculateTimeout(LocalDateTime expireTime)` |
| 371 | `LocalDateTime parseAlipayTime(Object time)` |
| 385 | `Map<String, String> parseCallbackParams(String callbackData)` |

#### `payment/unionpay/UnionPayAdapter.java` — `UnionPayAdapter`

| 行号 | 方法签名 |
|---|---|
| 38 | `PaymentMethod getPaymentMethod()` |
| 43 | `PaymentResult createPayment(PaymentRequest request)` |
| 59 | `PaymentResult createQrCodePayment(PaymentRequest request)` |
| 93 | `PaymentResult createGatewayPayment(PaymentRequest request)` |
| 123 | `PaymentResult createAppPayment(PaymentRequest request)` |
| 162 | `PaymentResult queryPayment(String orderId, String outTradeNo)` |
| 181 | `return buildQueryResult(result)` |
| 189 | `RefundResult refund(RefundRequest request)` |
| 224 | `PaymentCallback handleCallback(String callbackData)` |
| 251 | `boolean verifyCallback(String callbackData, String signature)` |
| 254 | `return verifySign(params)` |
| 262 | `boolean closePayment(String orderId, String outTradeNo)` |
| 286 | `boolean isSupported(PaymentType type)` |
| 292 | `Map<String, String> buildBaseParams()` |
| 302 | `void sign(Map<String, String> params)` |
| 313 | `throw new PaymentException("银联签名失败", e)` |
| 317 | `boolean verifySign(Map<String, String> params)` |
| 332 | `String buildSignData(Map<String, String> params)` |
| 341 | `PrivateKey loadPrivateKey()` |
| 346 | `Certificate loadCertificate()` |
| 351 | `String getCertId()` |
| 356 | `String formatUnionPayTime(LocalDateTime time)` |
| 360 | `LocalDateTime parseUnionPayTime(String time)` |
| 367 | `String sendRequest(String url, Map<String, String> params)` |
| 382 | `throw new PaymentException("发送银联请求失败", e)` |
| 386 | `String buildHtmlForm(String url, Map<String, String> params)` |
| 403 | `Map<String, String> parseResponse(String response)` |
| 420 | `PaymentResult buildQueryResult(Map<String, String> result)` |

#### `payment/wechat/WechatPaymentAdapter.java` — `WechatPaymentAdapter`

| 行号 | 方法签名 |
|---|---|
| 41 | `PaymentMethod getPaymentMethod()` |
| 46 | `PaymentResult createPayment(PaymentRequest request)` |
| 65 | `return buildPaymentResult(request, response)` |
| 73 | `PaymentResult queryPayment(String orderId, String outTradeNo)` |
| 93 | `return buildQueryResult(response)` |
| 101 | `RefundResult refund(RefundRequest request)` |
| 143 | `PaymentCallback handleCallback(String callbackData)` |
| 150 | `throw new PaymentException("WECHAT_CALLBACK_ERROR", "回调状态异常")` |
| 173 | `boolean verifyCallback(String callbackData, String signature)` |
| 185 | `boolean closePayment(String orderId, String outTradeNo)` |
| 210 | `boolean isSupported(PaymentType type)` |
| 217 | `Map<String, String> buildUnifiedOrderParams(PaymentRequest request)` |
| 244 | `String getTradeType(PaymentType type)` |
| 254 | `PaymentResult buildPaymentResult(PaymentRequest request, Map<String, String> response)` |
| 274 | `Map<String, String> buildJsapiParams(String prepayId)` |
| 285 | `PaymentResult buildQueryResult(Map<String, String> response)` |
| 310 | `String generateSign(Map<String, String> params)` |
| 325 | `throw new PaymentException("生成签名失败", e)` |
| 329 | `String bytesToHex(byte[] bytes)` |
| 337 | `String generateNonceStr()` |
| 341 | `String formatWechatTime(LocalDateTime time)` |
| 345 | `LocalDateTime parseWechatTime(String time)` |
| 352 | `String sendRequest(String url, Map<String, String> params)` |
| 364 | `throw new PaymentException("发送微信支付请求失败", e)` |
| 368 | `String mapToXml(Map<String, String> params)` |
| 379 | `Map<String, String> parseXmlResponse(String xml)` |
| 399 | `throw new PaymentException("解析微信支付响应失败", e)` |

#### `tool/ToolAdapter.java` — `ToolAdapter`

| 行号 | 方法签名 |
|---|---|
| 5 | `String getToolType()` |
| 7 | `String getProvider()` |
| 9 | `boolean isAvailable()` |
| 11 | `ToolResult execute(ToolRequest request)` |
| 13 | `ToolResult validate(ToolRequest request)` |
| 15 | `void initialize(ToolConfig config)` |
| 17 | `void shutdown()` |

#### `tool/ToolConfig.java` — `ToolConfig`, `EditorConfig`, `CollaborationConfig`, `VideoConfig`

| 行号 | 方法签名 |
|---|---|
| 59 | `boolean isToolEnabled(String toolType)` |
| 72 | `String getApiKey(String toolType)` |

#### `tool/ToolRequest.java` — `ToolRequest`

| 行号 | 方法签名 |
|---|---|
| 30 | `public ToolRequest()` |
| 36 | `Object getParam(String key)` |
| 40 | `void setParam(String key, Object value)` |
| 47 | `Object getMetadata(String key)` |
| 51 | `void setMetadata(String key, Object value)` |

#### `tool/ToolResult.java` — `ToolResult`

| 行号 | 方法签名 |
|---|---|
| 26 | `public ToolResult()` |
| 31 | `ToolResult success(Object data)` |
| 38 | `ToolResult success(String requestId, Object data)` |
| 44 | `ToolResult failure(String errorCode, String errorMessage)` |
| 52 | `ToolResult failure(String requestId, String errorCode, String errorMessage)` |
| 58 | `Object getMetadata(String key)` |
| 62 | `void setMetadata(String key, Object value)` |

#### `tool/ToolService.java` — `ToolService`

| 行号 | 方法签名 |
|---|---|
| 24 | `void init()` |
| 33 | `ToolResult executeTool(ToolRequest request)` |
| 75 | `Optional<ToolAdapter> getAdapter(String toolType, String provider)` |
| 80 | `List<String> getAvailableTools()` |
| 87 | `boolean isToolAvailable(String toolType)` |
| 92 | `ToolAdapter findAdapter(String toolType)` |
| 100 | `void shutdown()` |

#### `tool/collaboration/CollaborationHistory.java` — `CollaborationHistory`

| 行号 | 方法签名 |
|---|---|

#### `tool/collaboration/CollaborationParticipant.java` — `CollaborationParticipant`

| 行号 | 方法签名 |
|---|---|

#### `tool/collaboration/CollaborationSession.java` — `CollaborationSession`

| 行号 | 方法签名 |
|---|---|

#### `tool/collaboration/DocCollaborationAdapter.java` — `DocCollaborationAdapter`

| 行号 | 方法签名 |
|---|---|
| 21 | `String getToolType()` |
| 26 | `String getProvider()` |
| 31 | `boolean isAvailable()` |
| 36 | `ToolResult execute(ToolRequest request)` |
| 41 | `return createSession(request)` |
| 43 | `return joinSession(request)` |
| 45 | `return leaveSession(request)` |
| 47 | `return updateContent(request)` |
| 49 | `return getContent(request)` |
| 51 | `return setPermission(request)` |
| 53 | `return getPermissions(request)` |
| 55 | `return syncState(request)` |
| 57 | `return getParticipants(request)` |
| 59 | `return getHistory(request)` |
| 61 | `return closeSession(request)` |
| 70 | `ToolResult validate(ToolRequest request)` |
| 81 | `return validateCreateSessionRequest(request)` |
| 84 | `return validateJoinLeaveRequest(request)` |
| 87 | `return validateContentRequest(request)` |
| 90 | `return validatePermissionRequest(request)` |
| 95 | `return validateSessionRequest(request)` |
| 102 | `void initialize(ToolConfig config)` |
| 109 | `void shutdown()` |
| 115 | `ToolResult createSession(ToolRequest request)` |
| 166 | `ToolResult joinSession(ToolRequest request)` |
| 218 | `ToolResult leaveSession(ToolRequest request)` |
| 259 | `ToolResult updateContent(ToolRequest request)` |
| 315 | `ToolResult getContent(ToolRequest request)` |
| 341 | `ToolResult setPermission(ToolRequest request)` |
| 395 | `ToolResult getPermissions(ToolRequest request)` |
| 419 | `ToolResult syncState(ToolRequest request)` |
| 452 | `ToolResult getParticipants(ToolRequest request)` |
| 477 | `ToolResult getHistory(ToolRequest request)` |
| 508 | `ToolResult closeSession(ToolRequest request)` |
| 552 | `ToolResult validateCreateSessionRequest(ToolRequest request)` |
| 561 | `ToolResult validateJoinLeaveRequest(ToolRequest request)` |
| 570 | `ToolResult validateContentRequest(ToolRequest request)` |
| 579 | `ToolResult validatePermissionRequest(ToolRequest request)` |
| 588 | `ToolResult validateSessionRequest(ToolRequest request)` |

#### `tool/editor/EditHistory.java` — `EditHistory`

| 行号 | 方法签名 |
|---|---|

#### `tool/editor/EditSession.java` — `EditSession`

| 行号 | 方法签名 |
|---|---|

#### `tool/editor/OnlineEditorAdapter.java` — `OnlineEditorAdapter`

| 行号 | 方法签名 |
|---|---|
| 21 | `String getToolType()` |
| 26 | `String getProvider()` |
| 31 | `boolean isAvailable()` |
| 36 | `ToolResult execute(ToolRequest request)` |
| 41 | `return createDocument(request)` |
| 43 | `return editDocument(request)` |
| 45 | `return createImage(request)` |
| 47 | `return editImage(request)` |
| 49 | `return getHistory(request)` |
| 51 | `return restoreVersion(request)` |
| 53 | `return saveDocument(request)` |
| 55 | `return exportDocument(request)` |
| 57 | `return closeSession(request)` |
| 66 | `ToolResult validate(ToolRequest request)` |
| 78 | `return validateCreateRequest(request)` |
| 81 | `return validateEditRequest(request)` |
| 84 | `return validateHistoryRequest(request)` |
| 87 | `return validateSaveRequest(request)` |
| 89 | `return validateCloseRequest(request)` |
| 96 | `void initialize(ToolConfig config)` |
| 103 | `void shutdown()` |
| 109 | `ToolResult createDocument(ToolRequest request)` |
| 151 | `ToolResult editDocument(ToolRequest request)` |
| 191 | `ToolResult createImage(ToolRequest request)` |
| 225 | `ToolResult editImage(ToolRequest request)` |
| 265 | `ToolResult getHistory(ToolRequest request)` |
| 290 | `ToolResult restoreVersion(ToolRequest request)` |
| 333 | `ToolResult saveDocument(ToolRequest request)` |
| 361 | `ToolResult exportDocument(ToolRequest request)` |
| 390 | `ToolResult closeSession(ToolRequest request)` |
| 415 | `ToolResult validateCreateRequest(ToolRequest request)` |
| 424 | `ToolResult validateEditRequest(ToolRequest request)` |
| 433 | `ToolResult validateHistoryRequest(ToolRequest request)` |
| 442 | `ToolResult validateSaveRequest(ToolRequest request)` |
| 451 | `ToolResult validateCloseRequest(ToolRequest request)` |

#### `tool/video/VideoAudioTrack.java` — `VideoAudioTrack`

| 行号 | 方法签名 |
|---|---|

#### `tool/video/VideoClip.java` — `VideoClip`

| 行号 | 方法签名 |
|---|---|

#### `tool/video/VideoEditHistory.java` — `VideoEditHistory`

| 行号 | 方法签名 |
|---|---|

#### `tool/video/VideoEditorAdapter.java` — `VideoEditorAdapter`

| 行号 | 方法签名 |
|---|---|
| 23 | `String getToolType()` |
| 28 | `String getProvider()` |
| 33 | `boolean isAvailable()` |
| 38 | `ToolResult execute(ToolRequest request)` |
| 43 | `return uploadVideo(request)` |
| 45 | `return createProject(request)` |
| 47 | `return getProject(request)` |
| 49 | `return trimVideo(request)` |
| 51 | `return mergeVideos(request)` |
| 53 | `return addEffect(request)` |
| 55 | `return addFilter(request)` |
| 57 | `return addText(request)` |
| 59 | `return addAudio(request)` |
| 61 | `return exportVideo(request)` |
| 63 | `return getTaskStatus(request)` |
| 65 | `return shareVideo(request)` |
| 67 | `return deleteProject(request)` |
| 69 | `return getHistory(request)` |
| 78 | `ToolResult validate(ToolRequest request)` |
| 89 | `return validateUploadRequest(request)` |
| 91 | `return validateCreateProjectRequest(request)` |
| 98 | `return validateEditRequest(request)` |
| 100 | `return validateExportRequest(request)` |
| 105 | `return validateProjectRequest(request)` |
| 107 | `return validateShareRequest(request)` |
| 114 | `void initialize(ToolConfig config)` |
| 121 | `void shutdown()` |
| 128 | `ToolResult uploadVideo(ToolRequest request)` |
| 174 | `ToolResult createProject(ToolRequest request)` |
| 223 | `ToolResult getProject(ToolRequest request)` |
| 247 | `ToolResult trimVideo(ToolRequest request)` |
| 301 | `ToolResult mergeVideos(ToolRequest request)` |
| 351 | `ToolResult addEffect(ToolRequest request)` |
| 400 | `ToolResult addFilter(ToolRequest request)` |
| 445 | `ToolResult addText(ToolRequest request)` |
| 494 | `ToolResult addAudio(ToolRequest request)` |
| 540 | `ToolResult exportVideo(ToolRequest request)` |
| 591 | `ToolResult getTaskStatus(ToolRequest request)` |
| 626 | `ToolResult shareVideo(ToolRequest request)` |
| 666 | `ToolResult deleteProject(ToolRequest request)` |
| 693 | `ToolResult getHistory(ToolRequest request)` |
| 718 | `ToolResult validateUploadRequest(ToolRequest request)` |
| 727 | `ToolResult validateCreateProjectRequest(ToolRequest request)` |
| 736 | `ToolResult validateEditRequest(ToolRequest request)` |
| 745 | `ToolResult validateExportRequest(ToolRequest request)` |
| 754 | `ToolResult validateProjectRequest(ToolRequest request)` |
| 763 | `ToolResult validateShareRequest(ToolRequest request)` |

#### `tool/video/VideoEffect.java` — `VideoEffect`

| 行号 | 方法签名 |
|---|---|

#### `tool/video/VideoFilter.java` — `VideoFilter`

| 行号 | 方法签名 |
|---|---|

#### `tool/video/VideoProject.java` — `VideoProject`

| 行号 | 方法签名 |
|---|---|

#### `tool/video/VideoTask.java` — `VideoTask`

| 行号 | 方法签名 |
|---|---|

#### `tool/video/VideoTextOverlay.java` — `VideoTextOverlay`

| 行号 | 方法签名 |
|---|---|

### 1.2 指定控制器端点清单

#### `controller/api/LogisticsController.java`（基路径 `/api/logistics`，9 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| GET | `/api/logistics/providers` | `getAvailableProviders` |  | `ApiResponse<List<Map<String, Object>>>` |
| POST | `/api/logistics/{providerCode}/order` | `createOrder` | @PathVariable String providerCode, @RequestBody LogisticsRequest.CreateOrder request | `ApiResponse<LogisticsResult.CreateOrderResult>` |
| GET | `/api/logistics/{providerCode}/order/{trackingNumber}` | `queryOrder` | @PathVariable String providerCode, @PathVariable String trackingNumber | `ApiResponse<LogisticsResult.QueryResult>` |
| POST | `/api/logistics/{providerCode}/tracking/subscribe` | `subscribeTracking` | @PathVariable String providerCode, @RequestBody LogisticsRequest.Subscribe request | `ApiResponse<LogisticsResult.SubscribeResult>` |
| POST | `/api/logistics/{providerCode}/label` | `generateLabel` | @PathVariable String providerCode, @RequestBody LogisticsRequest.Label request | `ApiResponse<LogisticsResult.LabelResult>` |
| DELETE | `/api/logistics/{providerCode}/order/{trackingNumber}` | `cancelOrder` | @PathVariable String providerCode, @PathVariable String trackingNumber | `ApiResponse<LogisticsResult.CancelResult>` |
| GET | `/api/logistics/{providerCode}/tracking/{trackingNumber}` | `getTrackingInfo` | @PathVariable String providerCode, @PathVariable String trackingNumber | `ApiResponse<List<LogisticsResult.TrackInfo>>` |
| GET | `/api/logistics/health` | `healthCheck` |  | `ApiResponse<List<LogisticsResult.HealthCheckResult>>` |
| POST | `/api/logistics/callback/{providerCode}` | `trackingCallback` | @PathVariable String providerCode, @RequestBody Map<String, Object> callbackData | `ApiResponse<Void>` |

#### `controller/MapController.java`（基路径 `/api/map`，6 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| GET | `/api/map/geocoding` | `geocoding` | @RequestParam String address | `ApiResponse<MapResult.GeocodingResult>` |
| GET | `/api/map/reverse-geocoding` | `reverseGeocoding` | @RequestParam Double longitude, @RequestParam Double latitude | `ApiResponse<MapResult.ReverseGeocodingResult>` |
| POST | `/api/map/route` | `planRoute` | @RequestBody MapRequest.RouteRequest request | `ApiResponse<MapResult.RouteResult>` |
| GET | `/api/map/places` | `searchPlaces` | @RequestParam String keywords, @RequestParam(required = false | `ApiResponse<List<MapResult.PlaceResult>>` |
| GET | `/api/map/provider-status` | `getProviderStatus` |  | `ApiResponse<Map<String, Object>>` |
| DELETE | `/api/map/cache` | `clearCache` |  | `ApiResponse<Void>` |

#### `controller/ToolIntegrationController.java`（基路径 `/api/integration/tool`，5 端点）

| HTTP | 完整路径 | 方法名 | 参数 | 返回 |
|---|---|---|---|---|
| POST | `/api/integration/tool/execute` | `executeTool` | @RequestBody ToolRequest request, Authentication authentication | `ResponseEntity<ApiResponse<ToolResult>>` |
| GET | `/api/integration/tool/available` | `getAvailableTools` |  | `ResponseEntity<ApiResponse<List<String>>>` |
| GET | `/api/integration/tool/status/{toolType}` | `checkToolStatus` | @Parameter(description = "工具类型" | `ResponseEntity<ApiResponse<Boolean>>` |
| POST | `/api/integration/tool/batch` | `batchExecute` | @RequestBody List<ToolRequest> requests, Authentication authentication | `ResponseEntity<ApiResponse<List<ToolResult>>>` |
| GET | `/api/integration/tool/config/{toolType}` | `getToolConfig` | @Parameter(description = "工具类型" | `ResponseEntity<ApiResponse<Map<String, Object>>>` |

#### `controller/api/IntegrationController.java`：**文件不存在**（全树检索无匹配）

- `config/Integration*.java`：**文件不存在**（3 类集成配置实际位于 `integration/{data,map,logistics,payment,tool}/*Config.java`）。

### 1.3 补充对照控制器（对应 Go `/api/payment/*`、`/api/v1/integration/*` 路由，不在指定路径清单内）

#### `controller/api/PaymentController.java`（基路径 `/api/payment`）

| 行号 | HTTP | 路径 | 方法名 | 参数 |
|---|---|---|---|---|
| 26 | POST | `/api/payment/create` | `createPayment` | @RequestBody PaymentRequest request |
| 103 | GET | `/api/payment/methods` | `getEnabledPaymentMethods` |  |

#### `controller/api/PaymentCallbackController.java`（基路径 `/api/payment/callback`）

| 行号 | HTTP | 路径 | 方法名 | 参数 |
|---|---|---|---|---|
| 29 | POST | `/api/payment/callback/wechat` | `wechatCallback` | HttpServletRequest request |
| 53 | POST | `/api/payment/callback/alipay` | `alipayCallback` | HttpServletRequest request |
| 77 | POST | `/api/payment/callback/unionpay` | `unionpayCallback` | HttpServletRequest request |

#### `controller/ThirdPartyIntegrationController.java`（基路径 `/api/v1/integration`）

| 行号 | HTTP | 路径 | 方法名 | 参数 |
|---|---|---|---|---|

---

## 2. 对应 Go 实现

| Go 文件 | 实际实现 | 说明 |
|---|---|---|
| `internal/api/handler/integration_handler.go`（55 行） | `IntegrationHandler` 空结构体；`NewIntegrationHandler()`（13 行）；唯一业务入口 `Handle(c)`（15-55 行）：2 个「缺失必填参数→500」分支（20-32 行）+ 8 个固定成功返回分支（35-51 行）+ 默认 `nil`（52-53 行） | `router.go:1980-2019` 共 36 条路由全部指向 `Handle`，且整组套用 `middleware.JWTAuth` + `middleware.RoleByPath`（1982-1983 行） |
| `cmd/server/main.go` | `integrationHandler := handler.NewIntegrationHandler()`（92 行），传入 `api.SetupRouter`（103 行） | 无 `RestTemplate`/HTTP 客户端、无 `integration.*` 配置加载、无适配器注册、无定时任务、无缓存、无签名校验 |

**Go 侧真实实现方法数 = 0 / 608（严格清单口径）**；`Handle` 中仅存在 2 段参数存在性校验，无任何第三方 API 调用、适配器调度、签名/验签、缓存或数据同步逻辑。

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

判定口径：**一致**=输入/输出/条件/副作用等价；**偏差**=有真实逻辑但条件/字段/状态码不等价；**仅签名**=仅有路由或入口但返回固定值；**缺失**=Go 侧不存在。

### 3.1 Go `integration_handler.go` 各分支 ↔ Java 指定控制器

| Java 方法与源码 | Go 分支与源码 | 输入/输出/执行逻辑/副作用对照 | 判定 |
|---|---|---|---|
| `MapController.geocoding` (MapController.java:23-28) → `MapService.geocoding` (MapService.java:46-54) → `AmapAdapter.geocoding` (AmapAdapter.java:27-75) / `BaiduMapAdapter.geocoding` | `integration_handler.go:20-25` 参数校验 + `52-53` 默认 `nil` | Java `@RequestParam String address` 必填，缺失由 Spring 返 400；`MapService` 缓存 `mapGeocoding`（`unless=!result.success`），调用高德 `/geocode/geo` 或百度接口，解析 `status=="1"`、`geocodes[0].location` 拆分为经纬度与省市区街门牌，异常返 `GeocodingResult.failure("地理编码失败: "+msg)`；Go 仅检查 `query`/`address` 二者皆空才返 `500 {"code":500,"message":"Required request parameter","data":null,"success":false}`，有参时一律 200 `data:null`，无 HTTP 调用、无坐标结果 | 仅签名 |
| `MapController.reverseGeocoding` (30-37) → `MapService.reverseGeocoding` (56-64) | `handle` 默认分支（`integration_handler.go:52-53`） | Java `longitude/latitude` 必填，缓存 `mapReverseGeocoding` key=`lng+','+lat`，异常返 `"逆地理编码失败: "+msg`；Go 返 `nil` | 缺失 |
| `MapController.planRoute` (39-44) → `MapService.routePlanning` (66-73) | `integration_handler.go:50-51` | Java `RouteRequest` 规划路线并返回 `RouteResult`（失败 `"路线规划失败: "+msg`）；Go 固定 `200 {"code":200,"message":"success","data":{},"success":true}` | 仅签名 |
| `MapController.searchPlaces` (46-68) → `MapService.placeSearch` (75-82) | `integration_handler.go:20-25` 参数校验 + `52-53` 默认 `nil` | Java 必填 `keywords`，可选 `types/longitude/latitude/radius`，`pageSize=20`、`pageNum=1`，异常返 `List.of()`；Go 检查的是 `query`/`address` 而非 `keywords`（传入 `keywords` 却无 `query` 时反被 500 拒绝），通过时返 `nil` | 偏差 |
| `MapController.getNavigationUrl` (70-81) → `MapService.getNavigationUrl` (84-92) | `handle` 默认分支（52-53） | Java `mode` 默认 `"driving"`，异常返 `""`；Go 返 `nil` | 缺失 |
| `MapController.getProviderStatus` (83-88) → `MapService.getProviderStatus` (99-108) | `integration_handler.go:36-37` | Java 遍历 `adapterMap` 返回每个 provider 的 `{available, name}`；Go 固定 `nil`（默认配置下 Java 仍返回 `amap`/`baidu` 两个 key，Go 连结构都不一致） | 仅签名 |
| `MapController.clearCache` (90-95) → `MapService.clearCache` (94-97) | `handle` 默认分支（52-53） | Java `@CacheEvict({"mapGeocoding","mapReverseGeocoding"}, allEntries=true)`；Go 无缓存、无副作用 | 缺失 |
| `LogisticsController.getAvailableProviders` (22-36) | `integration_handler.go:44-45` | Java 遍历 `logisticsService.getAvailableProviders()` 为每个 code 调 `getAdapter(code)` 生成 `[{code,name}]`；Go 固定 `[]any{}`（默认 `LogisticsConfig` 4 家全部 `enabled=false` 时结果巧合为空，但无配置驱动） | 仅签名 |
| `LogisticsController.createOrder` (38-45) → `LogisticsService.createOrder` (43-45) → `executeWithRetry` (97-123) | `handle` 默认分支（52-53） | Java `providerCode`+`CreateOrder`，按 provider 配置 `retryTimes`（默认 3）重试，间隔 `1000*retryCount` ms，失败抛 `"物流操作失败，已重试N次: ..."`；Go 返 `nil` | 缺失 |
| `LogisticsController.queryOrder` (47-54)、`subscribeTracking` (56-63)、`generateLabel` (65-72)、`cancelOrder` (74-81)、`getTrackingInfo` (83-90) | `handle` 默认分支（52-53） | Java 均经 `executeWithRetry` 调用具体适配器（顺丰/京东/中通/圆通签名 HTTP 请求）；Go 全返 `nil` | 缺失 |
| `LogisticsController.healthCheck` (92-97) → `LogisticsService.healthCheckAll` (67-90) | `integration_handler.go:46-47` | Java 逐个 `healthCheck()` 生成 `{providerCode,providerName,healthy,checkTime,message("正常"/"异常")}`；Go 固定 `[]any{}` | 仅签名 |
| `LogisticsController.trackingCallback` (99-105) | `handle` 默认分支（52-53） | Java 本身仅 `ApiResponse.success(null)` 空实现；Go 返 `nil`，空对空但 Go 多一层 JWT 鉴权 | 仅签名 |
| `ToolIntegrationController.executeTool` (28-53) → `ToolService.executeTool` (33-73) | `handle` 默认分支（52-53） | Java 注入 `Authentication` 写 `userId/userName`，按 `toolConfig.isToolEnabled`→`findAdapter`→`isAvailable`→`validate`→`execute` 顺序返回 `ToolResult` 或 `TOOL_DISABLED`/`ADAPTER_NOT_FOUND`/`TOOL_UNAVAILABLE`/`EXECUTION_ERROR` 并计 `executionTime`，失败返 `ApiResponse.error(result.getErrorMessage() != null ? ... : "工具执行失败")`；Go 返 `nil` | 缺失 |
| `ToolIntegrationController.getAvailableTools` (55-65) → `ToolService.getAvailableTools` (80-85) | `integration_handler.go:38-39` | Java 返回 `adapter.isAvailable()` 为 true 的 `toolType:provider` 键列表；Go 固定 `[]any{}` | 仅签名 |
| `ToolIntegrationController.checkToolStatus` (67-78) → `ToolService.isToolAvailable` (87-90) | `integration_handler.go:40-41` | Java 对 `toolType="http"` 返回 `false`（`findAdapter("http")` 为 null，且 `ToolConfig.isToolEnabled("http")`→false）；Go 在 `path=="/api/integration/tool/status/http"` 时返回 **`true`**（语义相反），其余 `:id` 返 `nil` | 偏差 |
| `ToolIntegrationController.batchExecute` (80-112) | `handle` 默认分支（52-53） | Java 逐个注入身份并调 `executeTool`，返回 `List<ToolResult>` 或 `"批量执行工具操作失败"`；Go 返 `nil` | 缺失 |
| `ToolIntegrationController.getToolConfig` (114-130) | `integration_handler.go:42-43` | Java 返回 `{toolType, enabled:isToolAvailable(toolType), timestamp:System.currentTimeMillis()}`；Go 固定 `{}` | 仅签名 |

### 3.2 Java 支付 / 第三方集成控制器 ↔ Go 对应分支

| Java 方法与源码 | Go 对应 | 对照 | 判定 |
|---|---|---|---|
| `PaymentController.createPayment` (24-37) → `PaymentService.createPayment` (22-33) | `handle` 默认分支（52-53） | Java 校验 `isSupported(paymentType)` 否则 `"不支持的支付类型: ..."`，5 家适配器分别发真实支付网关请求，异常 `ApiResponse.error(e.getMessage())`；Go 返 `nil` | 缺失 |
| `PaymentController.queryPayment` (39-58)、`refund` (60-78)、`closePayment` (80-99) | `integration_handler.go:26-32` 参数校验 + `52-53` 默认 | Java 三个接口 `method` 可空默认 `PaymentMethod.WECHAT`，`closePayment` 必填 query 参数 `orderId`；Go 对 POST `/payment/close` 校验的是 **JSON body 非空**（`ShouldBindJSON`），缺失/空体返 `500 "Required request parameter"`（29 行），从不校验 `orderId`；有 body 时返 `nil` | 偏差 |
| `PaymentController.getEnabledPaymentMethods` (101-116) | `integration_handler.go:48-49` | Java 返回 `[{code,name,description}]`（5 种描述文案 118-126 行）；Go 固定 `[]any{}` | 仅签名 |
| `PaymentCallbackController.wechatCallback` (27-49) | `handle` 默认分支（52-53） | Java 读原始 body + `Wechatpay-Signature` 头，`verifyCallback` 验签后 `callbackHandler.handleCallback` 记录 24h 去重，成功返 `{"code":"SUCCESS","message":"成功"}`，`PaymentException` 返 `{"code":"FAIL","message":e.getMessage()}`，其他异常返 `{"code":"FAIL","message":"系统异常"}`；Go 返 200 `data:null` 且需 JWT | 缺失 |
| `PaymentCallbackController.alipayCallback` (51-73)、`unionpayCallback` (75-97) | 同上 | Java 由 `request.getParameter` 拼串 + `sign`/`signature` 参数验签，成功返纯文本 `"success"`、失败 `"fail"`；Go 返 `data:null` | 缺失 |
| `PaymentCallbackController.applepayCallback` (99-117)、`googlepayCallback` (119-137) | 同上 | Java `@RequestHeader(value="Signature", required=false)` 验签 + `PaymentCallback` 返回；Go 返 `data:null` | 缺失 |
| `ThirdPartyIntegrationController` 5 端点（27-85 行） | `handle` 默认分支（52-53） | Java `/api/v1/integration/logistics/order`、`/logistics/tracking/{orderNo}`、`/saas/sync/{integrationId}`、`/device/data`、`/device/{deviceId}/status`；Go 同名 5 条路由（router.go:1991-1995）全返 `nil` | 缺失 |
| `PaymentService.createPaymentWithRetry` (68-92) | 无 | Java 最多 `maxRetries` 次，捕获 `PaymentException`，退避 `1+retryCount` 秒，最终抛 `"支付创建失败"`；Go 无 | 缺失 |
| `LogisticsService.init` / `executeWithRetry` / `getProviderConfig` / `healthCheckAll` | 无 | Java `@PostConstruct` 按 `isProviderEnabled` 注册 SF/JD/ZTO/YTO 适配器、retryTimes 默认 3、超时默认 30000ms；Go 无 | 缺失 |
| `MapService` 10 方法、`MapUtils` 8 方法 | 无 | Java Haversine 距离（地球半径 6371000m）、`<1000` 格式化 `"%.0f米"` 否则 `"%.1f公里"`、GCJ02↔BD09↔WGS84 坐标转换；Go 无 | 缺失 |
| `DataService` 12 方法、`DataSyncHandler` 12 方法、`DataCacheManager` 16 方法、`DataVersionManager` 12 方法、`DataSyncConfig` 7 方法 | 无 | Java 适配器注册/缓存/异步全量同步/增量同步/版本管理/定时 `0 0 2 * * ?`、缓存 TTL 3600s、maxSize 1000、batchSize 100；Go 无 | 缺失 |
| `ToolService` 7 方法 + 3 个 `ToolAdapter` 实现（103 个方法） | 无 | Java 在线文档协作/在线编辑器/视频编辑器三类适配器含会话、历史、权限、视频剪辑/音轨/滤镜/特效/字幕等真实业务模型；Go 无 | 缺失 |
| 5 个 `*Config` 类、`PaymentCallbackHandler` 11 方法、`LogisticsTrackHandler` 6 方法 | 无 | Java `@ConfigurationProperties` 前缀 `integration.data/map/logistics/payment/tool`、回调 24h 幂等去重、物流状态回调处理；Go 无 | 缺失 |

---

## 4. Java 有、Go 无的功能

1. **支付网关真实对接（5 家）**：`WechatPaymentAdapter`（XML 统一下单/查询/退款/关单 + MD5/HMAC-SHA256 签名）、`AlipayPaymentAdapter`（RSA2 扫码/H5/Jsapi/App）、`UnionPayAdapter`（二维码/网关/App）、`ApplePayAdapter`、`GooglePayAdapter`；含 `PaymentService.createPaymentWithRetry` 线性退避重试与 `PaymentCallbackHandler` 24 小时回调去重。
2. **物流真实对接（4 家）**：`SFLogisticsAdapter`、`JDLogisticsAdapter`、`ZTOLogisticsAdapter`、`YTOLogisticsAdapter`（下单/查询/订阅/电子面单/取消/轨迹/健康检查，HMAC/MD5 签名），`LogisticsService.executeWithRetry`（默认 3 次、间隔 1s×n）、`LogisticsTrackHandler` 状态回调与异常/拒收处理。
3. **地图真实对接（2 家）**：`AmapAdapter`、`BaiduMapAdapter` 调用 `https://restapi.amap.com/v3`、`https://api.map.baidu.com`，支持地理编码/逆地理编码/路线规划/地点搜索/导航 URL；`MapUtils` 8 个 Haversine 与 GCJ02/BD09/WGS84 坐标转换工具。
4. **数据同步子系统**：3 个 `DataAdapter`（品种/医疗/行业）、`DataService` 异步同步、`DataSyncHandler` 定时增量/全量同步与数据一致性校验、`DataCacheManager` TTL/LRU 缓存、`DataVersionManager`、`DataSyncConfig`。
5. **在线工具子系统**：`OnlineEditorAdapter`、`DocCollaborationAdapter`、`VideoEditorAdapter` 与 15 个工具模型类（会话/参与者/编辑历史/视频片段/音轨/滤镜/特效/字幕/任务等）。
6. **全部集成配置**：5 个 `@ConfigurationProperties` 配置类及其 20+ 内部类、开关与超时/重试/文件大小/格式白名单默认值。
7. **回调安全**：`PaymentCallbackController` 5 个验签回调 + `PaymentCallbackHandler` 幂等记录；Go 侧 5 条回调路由仅靠 JWT，无验签。

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况

Go 侧 36 条路由（`router.go:1984-2019`）全部指向 `integration_handler.go:15-55` 的 `Handle`，无任何第三方 HTTP 调用：

| Go 分支（文件:行号） | 返回内容 |
|---|---|
| `integration_handler.go:20-25` | 仅当 GET `/api/map/places` 或 `/api/map/geocoding` 且 `query=="" && address==""` 时 `500 {"code":500,"message":"Required request parameter","data":nil,"success":false}` |
| `integration_handler.go:26-32` | 仅当 POST `/api/payment/close` 的 JSON body 绑定失败或为空时 `500 {"code":500,"message":"Required request parameter","data":nil,"success":false}` |
| `integration_handler.go:36-37` | `/api/map/provider-status` → `200 {"code":200,"message":"success","data":null,"success":true}` |
| `integration_handler.go:38-39` | `/api/integration/tool/available` → `200 ... "data":[]` |
| `integration_handler.go:40-41` | `/api/integration/tool/status/http` → `200 ... "data":true` |
| `integration_handler.go:42-43` | `/api/integration/tool/config/http` → `200 ... "data":{}` |
| `integration_handler.go:44-45` | `/api/logistics/providers` → `200 ... "data":[]` |
| `integration_handler.go:46-47` | `/api/logistics/health` → `200 ... "data":[]` |
| `integration_handler.go:48-49` | `/api/payment/methods` → `200 ... "data":[]` |
| `integration_handler.go:50-51` | `/api/map/route` → `200 ... "data":{}` |
| `integration_handler.go:52-53` | 其余 28 条路由（含全部支付下单/查询/退款/5 个回调、物流下单/轨迹/面单/回调、工具执行/批量、地图逆编码/地点/导航/清缓存、`/api/v1/integration/*` 5 条）→ `200 ... "data":null` |

Java 侧同样存在少量空实现：`LogisticsController.trackingCallback`（99-105 行仅 `ApiResponse.success(null)`）；`PaymentCallbackHandler.handleCallback`（16-19 行仅按 `orderId` 覆盖写入 `processedCallbacks`，不使用 `callbackId` 去重）；`DataService.clearCache`（66-69 行仅打日志，依赖 `@CacheEvict` 注解）。

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支

**Go 侧**
- `integration_handler.go:22,29` 错误文案硬编码 `"Required request parameter"` 且使用 HTTP 500（Java Spring 参数缺失为 400，`PaymentController` 业务异常为 HTTP 200 + `ApiResponse.error(msg)`）。
- `integration_handler.go:40-43` 路径硬编码字面量 `"/api/integration/tool/status/http"` 与 `"/api/integration/tool/config/http"`，其余 `:id` 全部落空（router.go:1998,2000 为参数化路由）。
- `integration_handler.go:36-51` 8 个分支全部为固定 `nil`/`[]any{}`/`map[string]any{}`/`true` 返回，无任何配置或外部状态读取。
- `integration_handler.go:52-53` 默认兜底 `response.Success(c, "success", nil)` 吞掉 28 条路由。

**Java 侧**
- `LogisticsController.java:99-105` `trackingCallback` 空实现（仅 `ApiResponse.success(null)`）。
- `PaymentCallbackHandler.java:16-19` `handleCallback` 仅 `processedCallbacks.put(callback.getOrderId(), new PaymentCallbackRecord())`，未设置 `callbackId`/`paymentId`/`processedAt`，导致 `isCallbackProcessed` 的 24h 幂等判断对该路径失效。
- `DataService.java:66-69` `clearCache` 仅打日志；`MapService.java:94-97` `clearCache` 仅打日志（均依赖 Spring Cache 注解生效）。
- `DataSyncHandler.java:40-48` `syncAllAdapters` 构造了 `DataRequest request` 却从未传入 `dataService.syncAll()`；`syncAdapter`（60-75 行）构造的 `request` 同样未被使用（只传 `adapterType`）。
- `PaymentConfig`/`MapConfig`/`LogisticsConfig` 5 家支付、2 家地图、4 家物流 `enabled` 默认全为 `false`；`ToolConfig` 3 类工具 `enabled` 默认 `true` 但 `endpoint/apiKey` 全为 null。
- `WechatPaymentAdapter`/`AlipayPaymentAdapter`/`UnionPayAdapter` 中的请求 URL 为常量硬编码（如 `WechatPaymentAdapter.java:31-34`）。

---

## 7. Java 特殊业务判断、默认值、边界条件是否完整迁移（逐条）

| # | Java 条件 / 默认值 / 边界（文件:行号） | Go 现状 | 结论 |
|---|---|---|---|
| 1 | `PaymentController.java:48-50,68-70,89-91` `method` 可空默认 `PaymentMethod.WECHAT`；`PaymentMethod.fromCode` 非法码抛 `PaymentException` | 无 method 解析、无默认值 | 未迁移 |
| 2 | `PaymentService.java:28-30` `!adapter.isSupported(paymentType)` → `"不支持的支付类型: ..."`；`:96-103` 未启用 `"支付方式未启用: ..."` / `"未找到支付适配器: ..."`；`:54-56` 验签失败 `"签名验证失败"` | 无适配器、无验签 | 未迁移 |
| 3 | `PaymentService.java:68-92` `createPaymentWithRetry` 重试 `maxRetries` 次，退避 `1+retryCount` 秒，中断线程复位 | 无 | 未迁移 |
| 4 | `PaymentCallbackController.java:34,41-47` 微信头 `Wechatpay-Signature`、成功 `{"code":"SUCCESS","message":"成功"}`、失败 `FAIL`；`:58,65-71` 支付宝 `sign` 参数、`"success"`/`"fail"`；`:82,89-95` 银联 `signature`；`:103,123` Apple/Google `Signature` 头可空 | 5 条回调路由（`router.go:2010-2014`）全返 `data:null`，且强制 JWT 鉴权 | 未迁移 |
| 5 | `PaymentCallbackHandler.java:13,35-43,54-59` `CALLBACK_EXPIRE_HOURS=24`，`isCallbackProcessed` 超期移除，`clearExpiredCallbacks` 清理 | 无 | 未迁移 |
| 6 | `LogisticsService.java:97-123` `retryTimes` 默认 3，重试 `retryCount <= maxRetries`（即最多 4 次执行），间隔 `1000L*retryCount` ms，耗尽抛 `"物流操作失败，已重试N次: ..."` | 无 | 未迁移 |
| 7 | `LogisticsConfig.java:23-26,59-72` `enabled=false`、`retryTimes=3`、`timeout=30000`，仅 SF/JD/ZTO/YTO 有效，大小写无关 | 无配置类 | 未迁移 |
| 8 | `MapConfig.java:14-16,33-40` `defaultProvider="amap"`、`cacheEnabled=true`、`cacheExpireSeconds=86400`，amap/baidu `enabled=false` 且要求 key/ak 非空 | 无配置类；`/api/map/provider-status` 恒返 `nil` | 未迁移 |
| 9 | `MapController.java:54-55,77` `searchPlaces` `pageSize=20,pageNum=1`；`getNavigationUrl` `mode="driving"`；`MapService.java:46,56` 缓存 `unless="!result.success"`、失败分别返 `"地理编码失败: ..."`/`"逆地理编码失败: ..."`、`placeSearch` 异常返 `List.of()`、`getNavigationUrl` 异常返 `""` | Go 仅对 `/places` 与 `/geocoding` 检查 `query`/`address`（错误参数名），错误状态码 500 与文案 `"Required request parameter"`；其余无 | 未迁移且参数名错误 |
| 10 | `ToolConfig.java:23-70` editor/collaboration/video 默认 enabled=true、timeout=30000/30000/60000、maxFileSize=10485760/524288000、maxParticipants=50、sessionTimeout=3600、allowedFormats 白名单；`isToolEnabled` 非三类返回 false | Go `/status/http` 返回 `true`（Java 为 false），`/config/http` 返回 `{}`（Java 含 3 键） | 未迁移且语义相反 |
| 11 | `ToolIntegrationController.java:35-38,90-93,132-142` 从 `Authentication` 注入 `userId/userName`（`getCurrentUserId` 固定返 1L）；`:42-52` 按 `result.getSuccess()` 选 `success` 或 `error(...)`；`:46` 错误文案兜底 `"工具执行失败"` | 无认证注入、无 ToolResult 判定 | 未迁移 |
| 12 | `ToolService.java:36-72` 四级校验 `TOOL_DISABLED`/`ADAPTER_NOT_FOUND`/`TOOL_UNAVAILABLE`/`EXECUTION_ERROR` + `executionTime` 计时 | 无 | 未迁移 |
| 13 | `DataConfig.java:26-64` breed/medical/industry enabled=true、timeout=5000、retryCount=3，cache enabled=true/ttl=3600/maxSize=1000，sync enabled=true/cron=`0 0 2 * * ?`/batchSize=100/incremental=true | 无配置、无调度 | 未迁移 |
| 14 | `DataService.java:38-44,61,77-89,97-101` 错误码 `ADAPTER_NOT_FOUND`/`ADAPTER_UNAVAILABLE`/`QUERY_FAILED`/`SYNC_FAILED`，`@Cacheable` key=`adapterType+'_'+requestId`，`queryById` 生成 UUID requestId | 无 | 未迁移 |
| 15 | `MapUtils.java:5,21-42` 地球半径 6371000m、`<1000` 用米否则公里、`formatDuration` 60 分钟进小时 | 无 | 未迁移 |

---

## 8. 原有业务功能是否被合并、拆分或改变

- **36 条 Go 路由被压扁为单一 `Handle`**：原 Java 中分属 `MapController`、`LogisticsController`、`ToolIntegrationController`、`PaymentController`、`PaymentCallbackController`、`ThirdPartyIntegrationController` 与 `LogisticsTrackHandler`/`PaymentCallbackHandler`/`DataSyncHandler` 的 35+ 个端点与内部业务，在 Go 中合并为 55 行路径字符串分发器，适配器模式、配置驱动、签名验签、重试机制与异步同步全部消失。
- **回调接口鉴权边界被改变**：Java 支付回调（`/api/payment/callback/*`）与物流回调（`/api/logistics/callback/{providerCode}`）面向第三方网关，依赖签名验证而非用户 JWT；Go `router.go:1982-1983` 对整组加 `JWTAuth`+`RoleByPath`，外部支付网关无法合法回调。
- **错误响应契约被改变**：Java 控制器异常多为 HTTP 200 + `ApiResponse.error(msg)`（如 `PaymentController.java:35,56,76,97`），Spring 参数缺失为 400，回调返回纯文本 `"success"`/`"fail"` 或 `{"code":"SUCCESS"}`；Go 统一 HTTP 200 + `{"code":200,"message":"success","data":...,"success":true}`，仅两段参数校验返回 500 `"Required request parameter"`。
- **参数载体被改变**：`POST /api/payment/close` 从 Java 的 `@RequestParam orderId` 变为 Go 的 JSON body 非空检查；`GET /api/map/places` 从 Java 的 `keywords` 变为 Go 的 `query`/`address`。

---

## 9. Go 中是否存在功能重复或调用链断裂

1. **全量调用链断裂**：`integrationHandler.Handle` 不调用任何 service/repository/client，`main.go:92` 创建的 `integrationHandler` 没有任何依赖注入；Java 中 `Controller → Service → Adapter → 外部 HTTP API → CallbackHandler/TrackHandler` 的完整链条在 Go 中只有路由外壳。
2. **工具状态分支与路由参数断裂**：`router.go:1998,2000` 注册 `/api/integration/tool/status/:id` 与 `/config/:id`，但 `integration_handler.go:40,42` 硬编码比对完整路径 `"/api/integration/tool/status/http"`、`"/api/integration/tool/config/http"`，导致除 `id=http` 外所有工具类型无法命中。
3. **支付关闭参数校验与 Java 契约断裂**：Go 读 JSON body，Java 读 query `orderId`（§8）；`router.go:2018` 的 POST `/payment/close` 无法验证真实关闭对象。
4. **路由重复/重叠**：`/api/v1/integration/logistics/order` 与 `/api/logistics/:providerId/order` 同时指向 `Handle`，均无逻辑；`/api/logistics/providers`、`/api/logistics/health` 与 `/api/logistics/:providerId/...` 在同一组内， Gin 依靠静态优先匹配但业务上无区分意义。
5. **Java 侧重复**：`PaymentController`/`PaymentCallbackController` 与 `ThirdPartyIntegrationController` 均涉及物流/支付，但分属不同路径前缀；`integration/**` 下 `DataCacheManager` 与 Spring `@Cacheable`/`@CacheEvict` 两套缓存并存（前者未被 `DataService` 注入使用）。

---

## 10. 待验证映射（标记「待验证」并说明原因）

| 项 | 标记 | 原因 |
|---|---|---|
| `controller/api/IntegrationController.java`、`config/Integration*.java` | 待验证 | 在全树按文件名及 `@RestController` 检索均无匹配；Go 的 `/api/v1/integration/*` 实际对应 `controller/ThirdPartyIntegrationController.java`，集成配置实际位于 `integration/**/*Config.java`，需确认是否有历史版本遗留路径 |
| `integration/**` 588 个方法计数口径 | 待验证 | 含接口声明（`DataAdapter`/`LogisticsAdapter`/`MapAdapter`/`ToolAdapter`）、构造函数、private 辅助与 Lombok `@Data` 生成前的显式 getter/setter；Lombok 编译期生成方法未计入，若按字节码方法数统计会更高 |
| Java 外部网关连通性与密钥配置 | 待验证 | `application*.yml` 中 `integration.payment/map/logistics/tool` 实际启用项与密钥未在本次逐文件源码审计中展开；默认配置下支付/地图/物流均 `enabled=false`，因此 Go 返回空数组在默认环境下与 Java 输出形状「巧合一致」，但开启配置后必然偏差 |
| `PaymentCallbackHandler.handleCallback` 的 `orderId` 键设计 | 待验证 | 该方法以 `orderId` 为 key 写入 `processedCallbacks`，而 `isCallbackProcessed` 以 `callbackId` 查询，疑似 Java 侧自身缺陷；需运行时确认是否影响回调幂等 |
| `integration/map/MapService` 的 `@Cacheable` 与 `CacheConfig` | 待验证 | 注解依赖 Spring Cache 与 Redis/Caffeine 配置是否生效，需结合模块 17 的 `CacheConfig`/`RedisConfig` 运行时验证 |

---

## 模块结论

- **Java 方法总数（严格清单口径）= 608**：`integration/**` 69 个文件共 588 个显式方法/构造/接口声明 + 3 个指定控制器 20 个端点（`MapController` 6、`LogisticsController` 9、`ToolIntegrationController` 5）；另补充对照 `PaymentController` 5 + `PaymentCallbackController` 5 + `ThirdPartyIntegrationController` 5 = 15 个端点（合计 623）。
- **Go 真实实现方法数 = 0 / 608（0%）**：`integration_handler.go` 仅 1 个 `Handle` 空壳，含 2 段参数存在性判断与 8 个固定返回；36 条路由中 28 条固定返回 `data:null`，8 条返回固定空数组/空对象/`true`/`nil`。
- **迁移状态：完全未迁移（P0）**。Java 中真实对接外部支付（微信/支付宝/银联/Apple/Google）、物流（顺丰/京东/中通/圆通）、地图（高德/百度）的 HTTP 客户端、签名验签、重试、缓存与数据同步、在线工具三类适配器以及全部 `@ConfigurationProperties` 配置在 Go 中均不存在；Go 仅保留路由与「缺参→500」的表象。

**P0 缺陷清单**
1. `integration_handler.go:15-55` 36 条集成路由无任何真实业务逻辑，5 家支付网关、4 家物流、2 家地图、3 类在线工具、数据同步共 588 个 Java 方法全部缺失。
2. `router.go:1982-1983` 对 5 个第三方支付回调、物流回调及 `/api/payment/*` 统一加 `JWTAuth`+`RoleByPath`，外部网关无法回调；Java 的 `Wechatpay-Signature`/`sign`/`signature`/`Signature` 验签（`PaymentCallbackController.java:34,58,82,103,123`）与 `PaymentCallbackHandler` 24h 幂等全部缺失。
3. `integration_handler.go:20-25` `/api/map/places` 检查 `query`/`address` 而非 Java 必填的 `keywords`（MapController.java:49），传入合法 `keywords` 的请求反被 500 `"Required request parameter"` 拒绝。
4. `integration_handler.go:26-32` `/api/payment/close` 校验 JSON body，而 Java `PaymentController.java:83` 必填 `@RequestParam String orderId`，参数载体与错误语义（500 vs 400/`ApiResponse.error`）均不兼容。
5. `integration_handler.go:40-41` `/api/integration/tool/status/http` 返回 `true`，与 Java `ToolConfig.isToolEnabled("http")==false` / `ToolService.isToolAvailable("http")==false` 语义相反；`:42-43` `/config/http` 返回 `{}`，丢失 `toolType/enabled/timestamp` 三字段。

**P1 缺陷清单**
1. `integration_handler.go:36-37` `/api/map/provider-status` 返回 `nil` 而非 Java `MapService.getProviderStatus()` 的 `{provider:{available,name}}` 映射；`:50-51` `/api/map/route` 返回空 map 而非 `RouteResult` 结构。
2. `integration_handler.go:38-39,44-49` 工具/物流/支付列表固定 `[]`，无配置驱动；默认关闭状态下与 Java 输出形状巧合一致，开启任一 `integration.*.enabled=true` 后立即偏差。
3. Java 自身待修：`LogisticsController.java:99-105` 物流回调空实现、`PaymentCallbackHandler.java:16-19` 用 `orderId` 写 key 与 `isCallbackProcessed(callbackId)` 不一致、`DataSyncHandler.java:40-48,60-75` 构造的 `DataRequest` 未传入下层服务。
4. `MapUtils` 全部 8 个几何/坐标转换方法（Haversine 6371000m、GCJ02/BD09/WGS84）与 `integration/data/**` 缓存/版本/增量同步子系统无 Go 对应。
