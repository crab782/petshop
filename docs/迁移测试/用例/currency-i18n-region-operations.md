# 多币种/多语言/地区运营模块（currency-i18n-region-operations）详细测试用例

- 模块：`currency-i18n-region-operations`（多币种 Currency、多语言 Language、商家统计 MerchantStats、服务纠纷 ServiceDispute）
- 接口契约：`tests-api/contracts/modules/currency-i18n-region-operations.yaml`，共 57 个端点（`/api/v1/currency/**` 9、`/api/v1/i18n/**` 7、`/api/admin/operations/merchant-stats/**` 19、`/api/admin/operations/service-dispute/**` 22）
- 前端路由：管理后台 `/admin/operations/service-dispute`（`petshop-vue/src/views/admin/service-dispute/index.vue`）；无多币种/多语言页面
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - 57 个端点全部 `requires_login=True`；p0p1 有 129 条（未登录/无效 token/缺参），success 9 条，无跳过。
  - 四个 Service 多为 stub 或返回固定空值（`data=null`、`message=null`、`data={}`）。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CIR-API-001 | 接口 | 全部 57 个端点 | 未登录 | 依次请求端点 | 返回 401/403，不返回业务数据 | `tests-api/tests/currency-i18n-region-operations/test_currency_i18n_region_operations_p0p1.py` | 已通过 |
| CIR-API-002 | 接口 | 全部 57 个端点 | 无效 token | 携带无效 token 请求 | 返回 401/403 | 同上 | 已通过 |
| CIR-API-003 | 接口 | 带必填参数的端点 | 管理员 token | 不传必填参数请求 | 返回 HTTP >= 400 | 同上 | 已通过 |
| CIR-API-004 | 接口 | 4 个控制器代表接口 | 管理员/用户 token | 请求币种、语言、商家统计、服务纠纷接口 | 按真实响应断言信封、数据、错误消息与 403 | `tests-api/tests/currency-i18n-region-operations/test_currency_i18n_region_operations_success.py` | 已通过（9 条） |
| CIR-FUNC-001 | 功能 | `/api/v1/currency/rate`、`/convert`、`/list`、`/base`、`/config/{code}`、`/region/{code}`、`/history` | 管理员已登录 | 有效更新汇率、有效转换 100 USD→CNY、查询缺失数据接口、查询列表与历史 | 有效更新汇率仍返回业务码 500 `汇率更新失败`；转换返回 6 键且 `convertedAmount/exchangeRate/formattedAmount` 为 null；缺失数据分别返回固定消息 `未设置基础货币`/`未找到汇率信息: USD -> CNY`/`未找到货币配置: USD`/`未找到地区默认货币: CN`；列表与历史为数组 | `tests-api/tests/currency-i18n-region-operations/test_currency_i18n_region_operations_functional.py::test_currency_convert_and_stub_messages` | 已通过 |
| CIR-FUNC-002 | 功能 | `/api/v1/i18n/language/switch`、`/translate`、`/resources/{code}`、`/languages`、`/language/default`、`/language/check/{code}`、`/config/{code}` | 管理员已登录 | 切换 en、翻译正确字段、翻译错误字段、查询资源/语言列表/默认/检查/配置 | 切换消息 `语言切换成功` 且 `data=null`；翻译消息 `翻译成功` 且 `data={}`；错误字段 400 `Validation failed`；资源 `{}`、语言为数组、默认 null、检查 false；配置不存在返回 HTTP 200 业务码 404 `语言配置不存在` | `tests-api/tests/currency-i18n-region-operations/test_currency_i18n_region_operations_functional.py::test_i18n_switch_translate_and_fallback` | 已通过 |
| CIR-FUNC-003 | 功能 | `/api/admin/operations/merchant-stats/dashboard`、`/revenue`、`/products` | 管理员/商家/用户已登录 | 管理员带参数请求、商家与用户请求 dashboard | 管理员 200 且 `success=true`、`message=null`、`data=null`；商家与用户 403 `权限不足，无法访问该资源`、`success=false` | `tests-api/tests/currency-i18n-region-operations/test_currency_i18n_region_operations_functional.py::test_merchant_stats_data_and_admin_only_guard` | 已通过 |
| CIR-FUNC-004 | 功能 | `/api/admin/operations/merchant-stats/dashboard`、`/revenue`、`/revenue/export`、`/reviews`、`/monthly`、`/products/ranking` | 管理员已登录 | 缺少必填查询参数分别请求 | 均返回 HTTP 500、`code=500`，消息含 `Required request parameter` 与对应缺失参数名（`merchantId`/`startDate`/`month`） | `tests-api/tests/currency-i18n-region-operations/test_currency_i18n_region_operations_functional.py::test_merchant_stats_missing_query_params_return_500` | 已通过 |
| CIR-FUNC-005 | 功能 | `/api/admin/operations/service-dispute/**` 读接口与免校验写接口 | 管理员/商家/用户已登录 | 管理员查询 list/详情/流程/pending/statistics/merchant/user、无字段创建/更新/流程/删除；商家与用户请求 list | 管理员均 HTTP 200、`message=null`、`data=null`、`success=true`；商家与用户 403、`success=false` | `tests-api/tests/currency-i18n-region-operations/test_currency_i18n_region_operations_functional.py::test_service_dispute_reads_writes_and_role_guard` | 已通过 |
| CIR-FUNC-006 | 功能 | `/api/admin/operations/service-dispute/{id}/accept`、`/handle`、`/cancel`、`/close`、`/assign`、`/audit`、`/mediate`、`/arbitrate`、`/merchant-response`、`/confirm`；`/api/admin/operations/disputes` | 管理员已登录 | 带齐必填参数请求 accept/handle/cancel；缺参请求其余动作；请求前端路径 disputes | accept/handle/cancel 200 `success=true`、`data=null`；其余缺参返回 500 且消息含 `Required request parameter` 与参数名；前端路径返回 500 `No static resource` | `tests-api/tests/currency-i18n-region-operations/test_currency_i18n_region_operations_functional.py::test_service_dispute_action_params_and_frontend_path_mismatch` | 已通过 |
| CIR-UNIT-001 | 单元 | `CurrencyController#updateExchangeRate` | Mock `updateRate` 返回 true | 未传 rateSource 的有效请求 | 服务收到 `MANUAL`，返回 `code=200`、消息 `汇率更新成功`、`data=true` | `src/test/java/com/petshop/controller/CurrencyControllerTest.java`（UpdateRateTests） | 已通过 |
| CIR-UNIT-002 | 单元 | `CurrencyController#updateExchangeRate` | Mock 返回 false | 有效请求 | 返回 `code=500`、消息 `汇率更新失败`、`data=null` | 同上 | 已通过 |
| CIR-UNIT-003 | 单元 | `CurrencyController#updateExchangeRate` | Mock 抛 `RuntimeException("boom")` | 有效请求 | 返回 `code=500`，消息含 `更新汇率失败` 与 `boom` | 同上 | 已通过 |
| CIR-UNIT-004 | 单元 | `CurrencyController#getLatestRate` | Mock `getRate` 返回 null | 查询 USD→CNY | 返回 `code=500`、消息 `未找到汇率信息: USD -> CNY` | 同上（QueryTests） | 已通过 |
| CIR-UNIT-005 | 单元 | `CurrencyController#getLatestRate` | Mock 汇率 7.20 与中美元配置 | 查询 USD→CNY | `rate=7.20`，名称 `美元`/`人民币`，符号 `$`/`¥` | 同上（QueryTests） | 已通过 |
| CIR-UNIT-006 | 单元 | `CurrencyController#convertCurrency` | Mock 转换/汇率/格式化 | 转换 100 USD→CNY | 返回 6 个键，`convertedAmount=720.00`，`formattedAmount=¥720.00` | 同上（QueryTests） | 已通过 |
| CIR-UNIT-007 | 单元 | `CurrencyController#getSupportedCurrencies` | Mock 返回 1 条 CNY 配置 | 请求列表 | `code=200`，`data` 长度 1，`currencyCode=CNY` | 同上（QueryTests） | 已通过 |
| CIR-AUTO-001 | 自动化 | 全部模块测试 | 后端 8080 可访问、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py currency-i18n-region-operations` | 生成 `reports/modules/currency-i18n-region-operations.{json,xml}`，`tests=144, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| CIR-E2E-001 | E2E | `/admin/login` → `/admin/operations/service-dispute` | 前端 5173、后端 8080 运行 | 登录管理员后进入服务纠纷处理页 | 主区域显示输入框“搜索纠纷编号、用户或商家”与“搜索”按钮 | `petshop-vue/tests/e2e/specs/currency-i18n-region-operations.spec.ts` | 已通过（2 passed） |
| CIR-E2E-002 | E2E | `/admin/operations/service-dispute` | 已登录管理员 | 查看列表卡片 | 主区域显示“纠纷处理列表”与刷新按钮 | 同上 | 已通过（2 passed） |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **前端与后端路径不一致**：`petshop-vue/src/api/platform-operations.ts` 与 `views/admin/service-dispute/index.vue` 调用 `/api/admin/operations/disputes/**`，后端实际为 `/api/admin/operations/service-dispute/**`；`GET /api/admin/operations/disputes` 返回 500 `No static resource api/admin/operations/disputes`。页面可打开但列表数据加载失败。
2. **缺参返回 500**：商家统计 6 个代表接口与服务纠纷 7 个动作接口缺少必填查询参数时返回 HTTP 500（消息含 `Required request parameter ...`），期望 400。
3. **成功信封 `message=null`**：MerchantStats 与 ServiceDispute 多数接口返回 `code=200`、`success=true` 但 `message=null`。
4. **汇率更新恒失败**：`POST /api/v1/currency/rate` 有效请求返回 HTTP 200、业务码 500 `汇率更新失败`（Service stub）。
5. **语言切换 `data=null`、翻译 `data={}`**：`POST /api/v1/i18n/language/switch` 返回 `语言切换成功` 但无配置数据；`POST /api/v1/i18n/translate` 返回空对象。
6. **请求字段名严格**：翻译请求使用 `text/fromLanguage/toLanguage` 返回 400 `Validation failed`，实际 DTO 要求 `content/sourceLanguage/targetLanguage`；契约与前端未记录该差异。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / 待办 |
| --- | --- | --- | --- |
| 接口 | 4 | 4 | 0（覆盖 57 端点，含 9 条 success 分组） |
| 功能 | 6 | 6 | 0 |
| 单元 | 7 | 7 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 2 | 2 | 0 |
| 合计 | 20 | 20 | 0 |

> 状态更新日期：2026-12-27。Service 多为 stub，功能断言以固定消息、空结构和角色守卫为主；服务纠纷页面 API 路径不一致需前后端对齐后再补数据级 E2E。
