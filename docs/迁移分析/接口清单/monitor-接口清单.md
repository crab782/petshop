# monitor（监控）接口清单

> 扫描方式：静态解析 Java 源码中的 Spring MVC 映射注解；未启动应用。接口归属按业务职责归类，遗留 `core` 目录中的接口按业务域归入对应模块。

## 1. 统计

| 指标 | 数值 |
|---|---:|
| Controller 类数 | 1 |
| 映射方法数（类内映射注解数） | 11 |
| 接口记录数（相同 URL 不同 Method/路径拆行） | 11 |
| 源码 public 方法数（解析口径，含内部类/辅助方法） | 11 |
| 接口 HTTP Method 分布 | GET=5，POST=6 |
| 需登录接口（按 SecurityConfig URL 规则） | 11 |
| 免登录/放行接口（按 SecurityConfig URL 规则） | 0 |
| 存在角色/权限注解的接口 | 0 |

## 2. Controller 方法数与接口记录数核对

| Controller | 类行号 | 类级路径 | 类级鉴权 | 映射方法数 | 接口记录数 | 源码 public 方法数 | 差异说明 |
|---|---:|---|---|---:|---:|---:|---|
| `MonitoringController` | 22 | `/api/v1/monitoring` | — | 11 | 11 | 11 | 一致 |

## 3. 接口明细

> 说明：参数列中的“待确认”表示源码未显式给出绑定注解或属性，不能按接口名推断。行号指向映射注解所在行；`类行` 为 Controller 类声明行，`方法头行` 为方法签名起始行。`requireLogin` 只反映 `SecurityConfig.java:80-99` 的 URL 规则；方法级 `@PreAuthorize`/`@RequirePermission` 仍可能在运行时强制认证或角色。

| # | 模块 | Controller | 方法名 | HTTP Method | 完整 URL | 类路径 + 方法路径 | PathVariable | RequestParam | RequestBody | Header | Cookie | 文件上传参数 | 其他参数（请求对象/认证主体） | 必填性 | 参数类型 | 默认值 | 参数校验注解 | 返回类型 | 是否需要登录 | 是否存在角色或权限限制 | 条件/开关 | 接口用途 | 来源文件及行号 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | monitor | `MonitoringController` | `createAlert` | `POST` | `/api/v1/monitoring/alerts` | `/api/v1/monitoring` + `/alerts` | — | — | request: AlertCreateRequest [是] | — | — | — | — | request=是 | request: AlertCreateRequest | request=无 | request: @Valid | `ResponseEntity<ApiResponse<Long>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 创建告警：创建新的监控告警 | `src/main/java/com/petshop/controller/MonitoringController.java:28`（类行 `22`；方法头行 `29`） |
| 2 | monitor | `MonitoringController` | `checkServiceHealth` | `POST` | `/api/v1/monitoring/health` | `/api/v1/monitoring` + `/health` | — | — | request: HealthCheckRequest [是] | — | — | — | — | request=是 | request: HealthCheckRequest | request=无 | request: @Valid | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 检查服务健康：检查指定服务的健康状态 | `src/main/java/com/petshop/controller/MonitoringController.java:36`（类行 `22`；方法头行 `37`） |
| 3 | monitor | `MonitoringController` | `detectAnomaly` | `POST` | `/api/v1/monitoring/anomaly` | `/api/v1/monitoring` + `/anomaly` | — | metricType: String [是；未显式命名，使用源码参数名]<br>threshold: Double [是；未显式命名，使用源码参数名] | — | — | — | — | — | metricType=是；threshold=是 | metricType: String<br>threshold: Double | metricType=无；threshold=无 | 无 | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 检测异常：检测业务指标是否异常 | `src/main/java/com/petshop/controller/MonitoringController.java:44`（类行 `22`；方法头行 `45`） |
| 4 | monitor | `MonitoringController` | `getAlertsByStatus` | `GET` | `/api/v1/monitoring/alerts/status/{status}` | `/api/v1/monitoring` + `/alerts/status/{status}` | status: String [是；未显式命名，使用源码参数名] | — | — | — | — | — | — | status=是 | status: String | status=无 | 无 | `ResponseEntity<ApiResponse<List<MonitoringAlert>>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 按状态查询告警：根据状态查询告警列表 | `src/main/java/com/petshop/controller/MonitoringController.java:53`（类行 `22`；方法头行 `54`） |
| 5 | monitor | `MonitoringController` | `getAlertById` | `GET` | `/api/v1/monitoring/alerts/{alertId}` | `/api/v1/monitoring` + `/alerts/{alertId}` | alertId: Long [是；未显式命名，使用源码参数名] | — | — | — | — | — | — | alertId=是 | alertId: Long | alertId=无 | 无 | `ResponseEntity<ApiResponse<MonitoringAlert>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 获取告警详情：根据ID获取告警详情 | `src/main/java/com/petshop/controller/MonitoringController.java:61`（类行 `22`；方法头行 `62`） |
| 6 | monitor | `MonitoringController` | `sendAlertNotification` | `POST` | `/api/v1/monitoring/alerts/{alertId}/notify` | `/api/v1/monitoring` + `/alerts/{alertId}/notify` | alertId: Long [是；未显式命名，使用源码参数名] | — | — | — | — | — | — | alertId=是 | alertId: Long | alertId=无 | 无 | `ResponseEntity<ApiResponse<Boolean>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 发送告警通知：发送告警通知 | `src/main/java/com/petshop/controller/MonitoringController.java:69`（类行 `22`；方法头行 `70`） |
| 7 | monitor | `MonitoringController` | `handleAlert` | `POST` | `/api/v1/monitoring/alerts/{alertId}/handle` | `/api/v1/monitoring` + `/alerts/{alertId}/handle` | alertId: Long [是；未显式命名，使用源码参数名] | handlerId: Long [是；未显式命名，使用源码参数名]<br>handlerName: String [否；未显式命名，使用源码参数名]<br>handleRemark: String [否；未显式命名，使用源码参数名]<br>solution: String [否；未显式命名，使用源码参数名] | — | — | — | — | — | alertId=是；handlerId=是；handlerName=否；handleRemark=否；solution=否 | alertId: Long<br>handlerId: Long<br>handlerName: String<br>handleRemark: String<br>solution: String | alertId=无；handlerId=无；handlerName=无；handleRemark=无；solution=无 | 无 | `ResponseEntity<ApiResponse<Boolean>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 处理告警：处理告警并标记为已解决 | `src/main/java/com/petshop/controller/MonitoringController.java:77`（类行 `22`；方法头行 `78`） |
| 8 | monitor | `MonitoringController` | `ignoreAlert` | `POST` | `/api/v1/monitoring/alerts/{alertId}/ignore` | `/api/v1/monitoring` + `/alerts/{alertId}/ignore` | alertId: Long [是；未显式命名，使用源码参数名] | handlerId: Long [是；未显式命名，使用源码参数名]<br>handlerName: String [否；未显式命名，使用源码参数名]<br>handleRemark: String [否；未显式命名，使用源码参数名] | — | — | — | — | — | alertId=是；handlerId=是；handlerName=否；handleRemark=否 | alertId: Long<br>handlerId: Long<br>handlerName: String<br>handleRemark: String | alertId=无；handlerId=无；handlerName=无；handleRemark=无 | 无 | `ResponseEntity<ApiResponse<Boolean>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 忽略告警：忽略告警 | `src/main/java/com/petshop/controller/MonitoringController.java:89`（类行 `22`；方法头行 `90`） |
| 9 | monitor | `MonitoringController` | `getAlertStatistics` | `GET` | `/api/v1/monitoring/alerts/statistics` | `/api/v1/monitoring` + `/alerts/statistics` | — | — | — | — | — | — | — | 无参数 | — | — | 无 | `ResponseEntity<ApiResponse<Map<String, Object>>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 获取告警统计：获取告警统计数据 | `src/main/java/com/petshop/controller/MonitoringController.java:100`（类行 `22`；方法头行 `101`） |
| 10 | monitor | `MonitoringController` | `getAlertsByServiceName` | `GET` | `/api/v1/monitoring/alerts/service/{serviceName}` | `/api/v1/monitoring` + `/alerts/service/{serviceName}` | serviceName: String [是；未显式命名，使用源码参数名] | — | — | — | — | — | — | serviceName=是 | serviceName: String | serviceName=无 | 无 | `ResponseEntity<ApiResponse<List<MonitoringAlert>>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 按服务名称查询告警：根据服务名称查询告警列表 | `src/main/java/com/petshop/controller/MonitoringController.java:107`（类行 `22`；方法头行 `108`） |
| 11 | monitor | `MonitoringController` | `getAlertsByAlertLevel` | `GET` | `/api/v1/monitoring/alerts/level/{alertLevel}` | `/api/v1/monitoring` + `/alerts/level/{alertLevel}` | alertLevel: String [是；未显式命名，使用源码参数名] | — | — | — | — | — | — | alertLevel=是 | alertLevel: String | alertLevel=无 | 无 | `ResponseEntity<ApiResponse<List<MonitoringAlert>>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 按告警级别查询告警：根据告警级别查询告警列表 | `src/main/java/com/petshop/controller/MonitoringController.java:115`（类行 `22`；方法头行 `116`） |

## 4. 未发现/待确认与差异说明

- 本模块各 Controller 的映射方法数、接口记录数与源码 public 方法数均一致。
- 未发现类/方法级 `@Profile`、`@ConditionalOnProperty`、`@ConditionalOnExpression` 或 `@ConditionalOnMissingBean`；因此没有接口因类/方法条件而从映射中排除。服务层或第三方适配器的配置开关对接口行为的影响未逐个运行验证，字段标为“运行配置开关影响待确认”。
- 未发现继承父类的 Controller 映射：所有 Controller 均未 `extends` 基类；`BaseController` 无子类且无映射。
- 未发现自定义组合映射注解：项目内 `@interface` 均未以 `@RequestMapping/@GetMapping/@PostMapping/@PutMapping/@DeleteMapping/@PatchMapping` 作元注解。

