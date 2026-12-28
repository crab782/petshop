# integration（第三方集成）模块详细测试用例

- 模块：`integration`（地图、物流、支付、第三方服务集成、工具集成）
- 接口契约：`tests-api/contracts/modules/integration.yaml`（36 个端点，全部 `requires_login=是`）
- 控制器：`MapController`（`/api/map`）、`ThirdPartyIntegrationController`（`/api/v1/integration`）、`ToolIntegrationController`（`/api/integration/tool`）、`LogisticsController`（`/api/logistics`）、`PaymentController`（`/api/payment`）、`PaymentCallbackController`（`/api/payment/callback`）
- 前端路由：无独立 integration 页面/路由；`petshop-vue/src/api/{map,logistics,payment,toolIntegration}.ts` 与 `components/integration/*` 当前未被任何 `views` 页面引用
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - 现有 p0p1（80 条）覆盖全部 36 个端点的未登录/无效 token/缺参，success（4 条）按控制器分组断言响应；本轮新增功能 6 条、单元 18 条。
  - 地图适配器密钥无效；第三方集成与市场物流服务为 stub；物流服务商与支付方式均未启用。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 类 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| INT-API-001 | 接口 | 全部 36 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400（80 条） | `tests-api/tests/integration/test_integration_p0p1.py` | 已通过 |
| INT-API-002 | 接口 | 地图/工具/物流/支付 7 个读接口、地图路线、3 个缺参路径、未登录 | 管理员/匿名 token | 分组请求代表接口 | 代表接口 200 `code=200,message=success` 且 data 类型正确；route 200 dict；缺参 500；未登录 401 | `tests-api/tests/integration/test_integration_success.py` | 已通过 |
| INT-FUNC-001 | 功能 | 7 个代表接口 | 管理员、用户、商家已登录 | 三种角色分别 GET 地图/工具/物流/支付读接口 | 三种角色全部 200 `success=true`（无 `@PreAuthorize`，缺陷） | `tests-api/tests/integration/test_integration_functional.py::test_integration_endpoints_allow_all_logged_roles` | 已通过 |
| INT-FUNC-002 | 功能 | 地图 `/api/map/*` | 管理员已登录 | 服务商状态；地理编码/逆地理编码；路线；地点；导航 URL；清缓存；缺参 | 服务商 `baidumap/amap` 均可用；编码/路线 HTTP 200 但 `data.success=false` 且带 errorMessage；地点 `[]`；导航 URL 落在 `message` 且 `data=null`（重载缺陷）；清缓存 message/data 均为 null；缺地名/地址 500 | `tests-api/tests/integration/test_integration_functional.py::test_map_fallbacks_provider_status_and_cache` | 已通过 |
| INT-FUNC-003 | 功能 | 第三方 `/api/v1/integration/*` | 管理员已登录 | 物流追踪；SaaS 同步；设备状态；合法物流下单与设备上报；空对象下单/上报 | 追踪 `data=null`；同步/设备状态/合法下单/合法上报 `data={}`；空对象均 HTTP 400 `Validation failed` | `tests-api/tests/integration/test_integration_functional.py::test_third_party_integration_stub_and_validation` | 已通过 |
| INT-FUNC-004 | 功能 | 工具 `/api/integration/tool/*` | 管理员已登录 | available；status/http；config/http；execute `{}`；execute 禁用工具；batch 空数组/禁用工具/`{}` | available 3 个工具；status false；config 含 toolType/enabled/timestamp；execute `{}` 业务码 500 含 `String.toLowerCase()` NPE；禁用工具业务码 500 `Tool type ... is not enabled`；batch 空 `[]`；单条 `TOOL_DISABLED`；含 `{}` 业务码 500 `批量执行工具操作失败` | `tests-api/tests/integration/test_integration_functional.py::test_tool_integration_disabled_and_npe` | 已通过 |
| INT-FUNC-005 | 功能 | 物流 `/api/logistics/*` | 管理员已登录 | providers；health；callback；1/SF/nope 的服务商下单/查询/轨迹/取消/订阅/面单 | providers/health 均 `[]`；callback `success=true,message=null,data=null`；其余 HTTP 500 `物流服务商未启用或不存在: <code>` | `tests-api/tests/integration/test_integration_functional.py::test_logistics_disabled_providers` | 已通过 |
| INT-FUNC-006 | 功能 | 支付 `/api/payment/*` 与回调 | 管理员已登录 | methods；query（默认/支付宝/非法 method）；create（合法/空）；refund；close（缺参/默认/非法）；5 个支付回调 | methods `[]`；query/refund/create/close 默认返回 HTTP 200 业务码 500 `支付方式未启用: ...`；非法 method HTTP 500 `Unknown payment method: bogus`；create `{}` HTTP 500 PaymentMethod NPE；close 缺 orderId 500；wechat 回调 text/plain FAIL JSON；alipay/unionpay 返回 `fail`；applepay/googlepay 业务码 500 | `tests-api/tests/integration/test_integration_functional.py::test_payment_disabled_validation_and_callbacks` | 已通过 |
| INT-UNIT-001 | 单元 | `MapController#geocoding` | Mock 返回成功结果 | 传地址北京 | 统一信封 `code=200`，data 为服务结果且服务被调用一次 | `src/test/java/com/petshop/controller/integration/IntegrationControllersTest.java`（MapAndThirdPartyTests） | 已通过 |
| INT-UNIT-002 | 单元 | `MapController#getProviderStatus` | Mock 返回服务商 Map | 调用状态接口 | data 等于 mock Map | 同上 | 已通过 |
| INT-UNIT-003 | 单元 | `MapController#getNavigationUrl` | Mock 返回 URL | 调用导航 URL | `message` 为 URL、`data=null`（`ApiResponse.success(String)` 重载） | 同上 | 已通过 |
| INT-UNIT-004 | 单元 | `ThirdPartyIntegrationController#createLogisticsOrder` | Mock 正常返回与抛异常 | 分别调用 2 次 | 成功 `code=200,data={ok:true}`；异常 `code=500,message="创建物流订单失败: boom"` | 同上 | 已通过 |
| INT-UNIT-005 | 单元 | `ThirdPartyIntegrationController` 查询类接口 | Mock 返回响应对象与 Map | 调用追踪、SaaS 同步、设备状态、设备上报 | 四者 data 均透传服务返回 | 同上 | 已通过 |
| INT-UNIT-006 | 单元 | `ToolIntegrationController#getAvailableTools`、`#checkToolStatus` | Mock 返回列表与布尔 | 调用可用列表与状态 | data 为 mock 列表与 true | 同上（ToolTests） | 已通过 |
| INT-UNIT-007 | 单元 | `ToolIntegrationController#getToolConfig` | Mock 工具不可用 | 查询 http 配置 | data 含 `toolType=http`、`enabled=false`、`timestamp` 为 Long | 同上 | 已通过 |
| INT-UNIT-008 | 单元 | `ToolIntegrationController#executeTool` | Mock 成功与失败结果 | 分别调用 | 成功 `code=200,data` 为结果；失败 `code=500,message` 为错误信息、`success=false` | 同上 | 已通过 |
| INT-UNIT-009 | 单元 | `ToolIntegrationController#batchExecute` | Mock 两条请求结果 | 空列表与 2 条请求 | 空列表 data `[]`；批量 code=200、2 条结果依次成功/失败 | 同上 | 已通过 |
| INT-UNIT-010 | 单元 | `LogisticsController#getAvailableProviders` | Mock 服务商列表与适配器名称 | 查询可用物流商 | data 1 项 `{code:"SF",name:"顺丰"}` | 同上（LogisticsTests） | 已通过 |
| INT-UNIT-011 | 单元 | `LogisticsController#createOrder`、`#trackingCallback` | Mock 下单结果 | 下单与回调 | 下单透传结果；回调 `code=200,success=true,data=null,message=null` | 同上 | 已通过 |
| INT-UNIT-012 | 单元 | `LogisticsController#healthCheck` | Mock 健康检查列表 | 调用健康检查 | data 透传列表 | 同上 | 已通过 |
| INT-UNIT-013 | 单元 | `PaymentController#getEnabledPaymentMethods` | Mock 启用微信支付 | 查询支付方式 | data 1 项 `code=wechat,name=微信支付,description=使用微信扫码或APP支付` | 同上（PaymentTests） | 已通过 |
| INT-UNIT-014 | 单元 | `PaymentController#queryPayment` | Mock 成功结果与 PaymentException | 分别查询 | 成功 data 为结果；异常 `code=500,message=支付方式未启用: 微信支付,success=false` | 同上 | 已通过 |
| INT-UNIT-015 | 单元 | `PaymentController#createPayment`、`#refund` | Mock 成功结果 | 创建支付与退款 | data 分别透传 PaymentResult 与 RefundResult | 同上 | 已通过 |
| INT-UNIT-016 | 单元 | `PaymentController#closePayment` | Mock 返回 true | 关闭订单 | `code=200,data=true` | 同上 | 已通过 |
| INT-UNIT-017 | 单元 | `PaymentCallbackController#wechatCallback` | Mock 回调成功 | 模拟带签名回调 | 返回 `{"code":"SUCCESS","message":"成功"}` 且调用回调处理器 | 同上 | 已通过 |
| INT-UNIT-018 | 单元 | `PaymentCallbackController#wechatCallback` | Mock 抛 PaymentException | 模拟回调失败 | 返回 `{"code":"FAIL","message":"支付方式未启用: 微信支付"}` 且不调用回调处理器 | 同上 | 已通过 |
| INT-AUTO-001 | 自动化 | 全部 integration 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py integration` | 生成 `reports/modules/integration.{json,xml}`，`tests=90, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| INT-E2E-001 | E2E | 前端页面 | — | — | N/A：无独立 integration 前端路由/页面（API 封装与组件未被 views 引用） | — | N/A |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **集成接口无角色限制**：36 个端点均需登录，但所有控制器无 `@PreAuthorize`，管理员/用户/商家均可访问地图、工具、物流、支付接口。
2. **地图适配器密钥无效**：`/api/map/geocoding`、`/reverse-geocoding`、`/route` 返回 HTTP 200 且统一信封成功，但 `data.success=false`，errorMessage 为 `高德地图API错误: INVALID_USER_KEY`；`/api/map/places` 恒返回 `[]`。
3. **导航 URL 放入 message**：`MapController.getNavigationUrl` 返回 `ApiResponse<String>` 时命中 `ApiResponse.success(String message)` 重载，URL 出现在 `message` 字段、`data=null`；且无论默认/`driving`/`walking` 均返回 `androidamap://...`。
4. **第三方集成 Service 为 stub**：`ThirdPartyIntegrationServiceImpl` 的物流下单/SaaS 同步/设备上报/设备状态返回 `Map.of()`，物流追踪返回 null；物流下单与设备上报的 `@Valid` 失败返回 HTTP 400 `Validation failed`。
5. **工具集成多数不可用**：仅注册 `editor:online`、`video:editor`、`collaboration:doc` 且配置均禁用；`execute` 传 `{}` 抛 `String.toLowerCase()` NPE（被 catch 为业务码 500）；`batch` 含 `{}` 因循环外 catch 整体返回 `批量执行工具操作失败`。
6. **物流服务商全部未启用**：可用服务商与健康检查为空数组；所有按服务商编码的接口抛 `LogisticsException` 并被全局包装为 HTTP 500（期望 404/400），错误消息为 `物流服务商未启用或不存在: <code>`。
7. **支付方式全部未启用**：`methods` 返回 `[]`；查询/退款/关闭/创建返回 HTTP 200 业务码 500 `支付方式未启用: ...`；`create` 空 body 触发 `PaymentMethod.getCode()` NPE（HTTP 500）；非法 `method` 抛 `Unknown payment method: bogus`（HTTP 500）。
8. **支付回调格式不统一**：微信回调返回 `text/plain` 的 JSON 字符串（失败 `{"code":"FAIL",...}`）；支付宝/银联返回纯文本 `fail`；Apple Pay/Google Pay 返回统一信封 `code=500`。
9. **缺参与枚举错误返回 HTTP 500**：地图缺 `address`/`keywords`、支付缺 `orderId`、非法 JSON 枚举均 500（期望 400）。

已知限制：第三方地图/物流/支付真实外部调用因密钥无效与支付/物流配置关闭无法验证；单元测试为 Mockito 隔离测试，不启动 Spring 容器，不验证 `@Valid`、全局异常处理器与 `@Cacheable/@CacheEvict` 代理行为。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / N/A |
| --- | --- | --- | --- |
| 接口 | 2（80 + 4 条 pytest 用例） | 2 | 0 |
| 功能 | 6 | 6 | 0 |
| 单元 | 18（JUnit tests） | 18 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 1 | 0 | N/A（无独立前端页面） |
| 合计 | 28 | 27 | 1（E2E N/A） |

> 状态更新日期：2026-12-27。`run_module integration` 为 `90 tests, 0 failed, 0 errors, 0 skipped`；单元测试 18 tests、0 失败。
