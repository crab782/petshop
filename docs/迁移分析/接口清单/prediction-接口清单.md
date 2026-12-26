# prediction（预测）接口清单

> 扫描方式：静态解析 Java 源码中的 Spring MVC 映射注解；未启动应用。接口归属按业务职责归类，遗留 `core` 目录中的接口按业务域归入对应模块。

## 1. 统计

| 指标 | 数值 |
|---|---:|
| Controller 类数 | 1 |
| 映射方法数（类内映射注解数） | 8 |
| 接口记录数（相同 URL 不同 Method/路径拆行） | 8 |
| 源码 public 方法数（解析口径，含内部类/辅助方法） | 8 |
| 接口 HTTP Method 分布 | GET=3，POST=4，PUT=1 |
| 需登录接口（按 SecurityConfig URL 规则） | 8 |
| 免登录/放行接口（按 SecurityConfig URL 规则） | 0 |
| 存在角色/权限注解的接口 | 0 |

## 2. Controller 方法数与接口记录数核对

| Controller | 类行号 | 类级路径 | 类级鉴权 | 映射方法数 | 接口记录数 | 源码 public 方法数 | 差异说明 |
|---|---:|---|---|---:|---:|---:|---|
| `PredictionController` | 23 | `/api/v1/predictions` | — | 8 | 8 | 8 | 一致 |

## 3. 接口明细

> 说明：参数列中的“待确认”表示源码未显式给出绑定注解或属性，不能按接口名推断。行号指向映射注解所在行；`类行` 为 Controller 类声明行，`方法头行` 为方法签名起始行。`requireLogin` 只反映 `SecurityConfig.java:80-99` 的 URL 规则；方法级 `@PreAuthorize`/`@RequirePermission` 仍可能在运行时强制认证或角色。

| # | 模块 | Controller | 方法名 | HTTP Method | 完整 URL | 类路径 + 方法路径 | PathVariable | RequestParam | RequestBody | Header | Cookie | 文件上传参数 | 其他参数（请求对象/认证主体） | 必填性 | 参数类型 | 默认值 | 参数校验注解 | 返回类型 | 是否需要登录 | 是否存在角色或权限限制 | 条件/开关 | 接口用途 | 来源文件及行号 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | prediction | `PredictionController` | `predictInventory` | `POST` | `/api/v1/predictions/inventory` | `/api/v1/predictions` + `/inventory` | — | — | request: InventoryPredictionRequest [是] | — | — | — | — | request=是 | request: InventoryPredictionRequest | request=无 | request: @Valid；方法/类级校验：@Validated | `ApiResponse<PredictionResult>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 库存补货预测：根据历史销售数据预测商品库存补货需求 | `src/main/java/com/petshop/controller/api/PredictionController.java:28`（类行 `23`；方法头行 `30`） |
| 2 | prediction | `PredictionController` | `predictMedicalResource` | `POST` | `/api/v1/predictions/medical-resource` | `/api/v1/predictions` + `/medical-resource` | — | — | request: MedicalResourcePredictionRequest [是] | — | — | — | — | request=是 | request: MedicalResourcePredictionRequest | request=无 | request: @Valid；方法/类级校验：@Validated | `ApiResponse<PredictionResult>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 医疗资源需求预测：预测医疗资源需求，优化资源调度 | `src/main/java/com/petshop/controller/api/PredictionController.java:41`（类行 `23`；方法头行 `43`） |
| 3 | prediction | `PredictionController` | `analyzeSupplyDemand` | `POST` | `/api/v1/predictions/supply-demand` | `/api/v1/predictions` + `/supply-demand` | — | — | request: SupplyDemandAnalysisRequest [是] | — | — | — | — | request=是 | request: SupplyDemandAnalysisRequest | request=无 | request: @Valid；方法/类级校验：@Validated | `ApiResponse<PredictionResult>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 供需匹配分析：分析特定宠物品种和区域的供需匹配情况 | `src/main/java/com/petshop/controller/api/PredictionController.java:54`（类行 `23`；方法头行 `56`） |
| 4 | prediction | `PredictionController` | `getReplenishmentSuggestions` | `GET` | `/api/v1/predictions/replenishment-suggestions/{merchantId}` | `/api/v1/predictions` + `/replenishment-suggestions/{merchantId}` | merchantId: Long [是；未显式命名，使用源码参数名] | — | — | — | — | — | — | merchantId=是 | merchantId: Long | merchantId=无 | merchantId: @NotNull(message = "商家ID不能为空")；方法/类级校验：@Validated | `ApiResponse<List<ReplenishmentSuggestion>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 获取补货建议列表：获取指定商家的所有商品补货建议 | `src/main/java/com/petshop/controller/api/PredictionController.java:67`（类行 `23`；方法头行 `69`） |
| 5 | prediction | `PredictionController` | `getInventoryPredictions` | `GET` | `/api/v1/predictions/inventory-predictions/{merchantId}` | `/api/v1/predictions` + `/inventory-predictions/{merchantId}` | merchantId: Long [是；未显式命名，使用源码参数名] | days: Integer [否（默认值：7）；未显式命名，使用源码参数名] | — | — | — | — | — | merchantId=是；days=否 | merchantId: Long<br>days: Integer | merchantId=无；days=7 | merchantId: @NotNull(message = "商家ID不能为空")；方法/类级校验：@Validated | `ApiResponse<List<PredictionResult>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 获取库存预测列表：获取指定商家的库存预测数据 | `src/main/java/com/petshop/controller/api/PredictionController.java:78`（类行 `23`；方法头行 `80`） |
| 6 | prediction | `PredictionController` | `refreshPredictions` | `POST` | `/api/v1/predictions/refresh/{merchantId}` | `/api/v1/predictions` + `/refresh/{merchantId}` | merchantId: Long [是；未显式命名，使用源码参数名] | — | — | — | — | — | — | merchantId=是 | merchantId: Long | merchantId=无 | merchantId: @NotNull(message = "商家ID不能为空")；方法/类级校验：@Validated | `ApiResponse<Void>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 刷新预测数据：刷新指定商家的所有预测数据 | `src/main/java/com/petshop/controller/api/PredictionController.java:95`（类行 `23`；方法头行 `97`） |
| 7 | prediction | `PredictionController` | `getPredictionById` | `GET` | `/api/v1/predictions/prediction/{id}` | `/api/v1/predictions` + `/prediction/{id}` | id: Long [是；未显式命名，使用源码参数名] | predictionType: String [是；未显式命名，使用源码参数名] | — | — | — | — | — | id=是；predictionType=是 | id: Long<br>predictionType: String | id=无；predictionType=无 | id: @NotNull(message = "预测ID不能为空")；predictionType: @NotNull(message = "预测类型不能为空")；方法/类级校验：@Validated | `ApiResponse<PredictionResult>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 获取预测详情：根据ID获取预测详情 | `src/main/java/com/petshop/controller/api/PredictionController.java:106`（类行 `23`；方法头行 `108`） |
| 8 | prediction | `PredictionController` | `updatePredictionAccuracy` | `PUT` | `/api/v1/predictions/prediction/{id}/accuracy` | `/api/v1/predictions` + `/prediction/{id}/accuracy` | id: Long [是；未显式命名，使用源码参数名] | predictionType: String [是；未显式命名，使用源码参数名]<br>actualValue: Integer [是；未显式命名，使用源码参数名] | — | — | — | — | — | id=是；predictionType=是；actualValue=是 | id: Long<br>predictionType: String<br>actualValue: Integer | id=无；predictionType=无；actualValue=无 | id: @NotNull(message = "预测ID不能为空")；predictionType: @NotNull(message = "预测类型不能为空")；actualValue: @NotNull(message = "实际值不能为空")；方法/类级校验：@Validated | `ApiResponse<Void>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 更新预测准确率：根据实际值更新预测准确率 | `src/main/java/com/petshop/controller/api/PredictionController.java:123`（类行 `23`；方法头行 `125`） |

## 4. 未发现/待确认与差异说明

- 本模块各 Controller 的映射方法数、接口记录数与源码 public 方法数均一致。
- 未发现类/方法级 `@Profile`、`@ConditionalOnProperty`、`@ConditionalOnExpression` 或 `@ConditionalOnMissingBean`；因此没有接口因类/方法条件而从映射中排除。服务层或第三方适配器的配置开关对接口行为的影响未逐个运行验证，字段标为“运行配置开关影响待确认”。
- 未发现继承父类的 Controller 映射：所有 Controller 均未 `extends` 基类；`BaseController` 无子类且无映射。
- 未发现自定义组合映射注解：项目内 `@interface` 均未以 `@RequestMapping/@GetMapping/@PostMapping/@PutMapping/@DeleteMapping/@PatchMapping` 作元注解。

