# orderhub（订单中心/托管）接口清单

> 扫描方式：静态解析 Java 源码中的 Spring MVC 映射注解；未启动应用。接口归属按业务职责归类，遗留 `core` 目录中的接口按业务域归入对应模块。

## 1. 统计

| 指标 | 数值 |
|---|---:|
| Controller 类数 | 1 |
| 映射方法数（类内映射注解数） | 6 |
| 接口记录数（相同 URL 不同 Method/路径拆行） | 6 |
| 源码 public 方法数（解析口径，含内部类/辅助方法） | 6 |
| 接口 HTTP Method 分布 | GET=3，POST=3 |
| 需登录接口（按 SecurityConfig URL 规则） | 6 |
| 免登录/放行接口（按 SecurityConfig URL 规则） | 0 |
| 存在角色/权限注解的接口 | 0 |

## 2. Controller 方法数与接口记录数核对

| Controller | 类行号 | 类级路径 | 类级鉴权 | 映射方法数 | 接口记录数 | 源码 public 方法数 | 差异说明 |
|---|---:|---|---|---:|---:|---:|---|
| `EscrowController` | 31 | `/api/escrow` | — | 6 | 6 | 6 | 一致 |

## 3. 接口明细

> 说明：参数列中的“待确认”表示源码未显式给出绑定注解或属性，不能按接口名推断。行号指向映射注解所在行；`类行` 为 Controller 类声明行，`方法头行` 为方法签名起始行。`requireLogin` 只反映 `SecurityConfig.java:80-99` 的 URL 规则；方法级 `@PreAuthorize`/`@RequirePermission` 仍可能在运行时强制认证或角色。

| # | 模块 | Controller | 方法名 | HTTP Method | 完整 URL | 类路径 + 方法路径 | PathVariable | RequestParam | RequestBody | Header | Cookie | 文件上传参数 | 其他参数（请求对象/认证主体） | 必填性 | 参数类型 | 默认值 | 参数校验注解 | 返回类型 | 是否需要登录 | 是否存在角色或权限限制 | 条件/开关 | 接口用途 | 来源文件及行号 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | orderhub | `EscrowController` | `getAccount` | `GET` | `/api/escrow/account` | `/api/escrow` + `/account` | — | — | — | — | — | — | userDetails: UserDetails [是；未显式命名，使用源码参数名]（认证主体） | — | — | — | 无 | `ApiResponse<EscrowAccount>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 获取托管账户信息 | `src/main/java/com/petshop/controller/api/EscrowController.java:36`（类行 `31`；方法头行 `37`） |
| 2 | orderhub | `EscrowController` | `getTransactionHistory` | `GET` | `/api/escrow/transactions` | `/api/escrow` + `/transactions` | — | startDate: LocalDateTime [否；未显式命名，使用源码参数名]<br>endDate: LocalDateTime [否；未显式命名，使用源码参数名]<br>transactionType: String [否；未显式命名，使用源码参数名]<br>page: int [否（默认值：0）；未显式命名，使用源码参数名]<br>size: int [否（默认值：20）；未显式命名，使用源码参数名] | — | — | — | — | userDetails: UserDetails [是；未显式命名，使用源码参数名]（认证主体） | startDate=否；endDate=否；transactionType=否；page=否；size=否 | startDate: LocalDateTime<br>endDate: LocalDateTime<br>transactionType: String<br>page: int<br>size: int | startDate=无；endDate=无；transactionType=无；page=0；size=20 | 无 | `ApiResponse<Page<EscrowTransaction>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 获取交易历史 | `src/main/java/com/petshop/controller/api/EscrowController.java:50`（类行 `31`；方法头行 `51`） |
| 3 | orderhub | `EscrowController` | `confirmReceipt` | `POST` | `/api/escrow/orders/{orderId}/confirm-receipt` | `/api/escrow` + `/orders/{orderId}/confirm-receipt` | orderId: Integer [是；未显式命名，使用源码参数名] | — | — | — | — | — | userDetails: UserDetails [是；未显式命名，使用源码参数名]（认证主体） | orderId=是 | orderId: Integer | orderId=无 | 无 | `ApiResponse<Map<String, Object>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 确认收货（商品订单） | `src/main/java/com/petshop/controller/api/EscrowController.java:78`（类行 `31`；方法头行 `79`） |
| 4 | orderhub | `EscrowController` | `confirmServiceCompletion` | `POST` | `/api/escrow/orders/{orderId}/confirm-completion` | `/api/escrow` + `/orders/{orderId}/confirm-completion` | orderId: Integer [是；未显式命名，使用源码参数名] | — | — | — | — | — | userDetails: UserDetails [是；未显式命名，使用源码参数名]（认证主体） | orderId=是 | orderId: Integer | orderId=无 | 无 | `ApiResponse<Map<String, Object>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 确认服务完成（服务订单） | `src/main/java/com/petshop/controller/api/EscrowController.java:96`（类行 `31`；方法头行 `97`） |
| 5 | orderhub | `EscrowController` | `confirmDelivery` | `POST` | `/api/escrow/orders/{orderId}/confirm-delivery` | `/api/escrow` + `/orders/{orderId}/confirm-delivery` | orderId: Integer [是；未显式命名，使用源码参数名] | — | — | — | — | — | userDetails: UserDetails [是；未显式命名，使用源码参数名]（认证主体） | orderId=是 | orderId: Integer | orderId=无 | 无 | `ApiResponse<Map<String, Object>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 商家确认发货 | `src/main/java/com/petshop/controller/api/EscrowController.java:114`（类行 `31`；方法头行 `115`） |
| 6 | orderhub | `EscrowController` | `getAccountStats` | `GET` | `/api/escrow/account/stats` | `/api/escrow` + `/account/stats` | — | — | — | — | — | — | userDetails: UserDetails [是；未显式命名，使用源码参数名]（认证主体） | — | — | — | 无 | `ApiResponse<Map<String, Object>>` | 是（anyRequest().authenticated()） | 否（未发现 @PreAuthorize/@RequirePermission/@Secured/@RolesAllowed；过滤器/切面运行时规则待确认） | 无（类/方法级 @Profile/@ConditionalOnProperty）；运行配置开关影响待确认 | 获取账户余额统计 | `src/main/java/com/petshop/controller/api/EscrowController.java:132`（类行 `31`；方法头行 `133`） |

## 4. 未发现/待确认与差异说明

- 本模块各 Controller 的映射方法数、接口记录数与源码 public 方法数均一致。
- 未发现类/方法级 `@Profile`、`@ConditionalOnProperty`、`@ConditionalOnExpression` 或 `@ConditionalOnMissingBean`；因此没有接口因类/方法条件而从映射中排除。服务层或第三方适配器的配置开关对接口行为的影响未逐个运行验证，字段标为“运行配置开关影响待确认”。
- 未发现继承父类的 Controller 映射：所有 Controller 均未 `extends` 基类；`BaseController` 无子类且无映射。
- 未发现自定义组合映射注解：项目内 `@interface` 均未以 `@RequestMapping/@GetMapping/@PostMapping/@PutMapping/@DeleteMapping/@PatchMapping` 作元注解。

