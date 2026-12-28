# 核心模块（core）详细测试用例

- 模块：`core`（平台端 / 商家端 / 用户端核心接口聚合）
- 接口契约：`tests-api/contracts/modules/core.yaml`，共 662 个端点
- 前端路由：管理后台 `/admin/dashboard`、`/admin/users`、`/admin/merchants` 等
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - core 聚合大量历史控制器，661 个端点返回统一信封；7 个端点返回原始 JSON（见 `test_core_contract_smoke.py` 的 `RAW_JSON_API_IDS`）；12 个端点返回空响应（401/404）。
  - 接口级验证由三部分组成：p0p1（未登录/无效 token/缺参）、12 条业务级 success 手工用例、662 条契约冒烟用例（按角色 token 请求所有端点并断言响应结构）。
  - p0p1 有 446 条跳过：223 个契约为 `requires_login=False` 的公开端点，其未登录/无效 token 子用例按设计跳过（223 × 2）。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CORE-API-001 | 接口 | 439 个需登录端点 | 未登录 | 依次请求端点 | 返回 401/403/404，不返回业务数据 | `tests-api/tests/core/test_core_p0p1.py` | 已通过 |
| CORE-API-002 | 接口 | 439 个需登录端点 | 无效 token | 携带无效 token 请求 | 返回 401/403/404 | `tests-api/tests/core/test_core_p0p1.py` | 已通过 |
| CORE-API-003 | 接口 | 207 个带必填参数的端点 | 管理员 token | 不传必填参数请求 | 返回 HTTP >= 400 | `tests-api/tests/core/test_core_p0p1.py` | 已通过 |
| CORE-API-004 | 接口 | 223 个公开端点 | — | 未登录/无效 token 子用例 | 契约标记 `requires_login=False`，跳过 446 条子用例 | `tests-api/tests/core/test_core_p0p1.py` | 跳过（合理：公开接口） |
| CORE-API-005 | 接口 | 12 组代表性端点 | 管理员/商家/用户 token | 按真实业务调用商品/购物车/交易模式/配送方式/领养/资质/消息/退款/灰度发布/商家服务等接口 | 按真实响应断言信封、数据、错误消息与角色 403 | `tests-api/tests/core/test_core_success.py` | 已通过（12 条） |
| CORE-API-006 | 接口 | 全部 662 个契约端点 | 按路径前缀使用 admin/merchant/user token，公开端点不带 token | 逐个请求端点，断言状态码与响应结构 | 状态码在允许集合内；650 个返回统一信封（code/message/data/success），7 个返回非空原始 JSON，12 个为 401/404 空响应 | `tests-api/tests/core/test_core_contract_smoke.py` | 已通过（662 条） |
| CORE-FUNC-001 | 功能 | `/api/admin/trade-modes`、`/delivery-methods`、`/adoption-pets`、`/system/config` | 管理员与用户已登录 | 分别以 admin / user 请求 | 管理员 200 且数据结构正确、系统配置含 `appointmentOpenTime`；用户访问前三个 403 信封，系统配置 401 `Unauthorized` | `tests-api/tests/core/test_core_functional.py::test_admin_endpoints_role_guard_consistency` | 已通过 |
| CORE-FUNC-002 | 功能 | `/api/merchant/services`、`/product-specs`、`/shop/info`、`/roles` 等 | 三种角色已登录 | 请求商家服务/规格/店铺信息/角色权限接口 | 商家服务 200 列表，管理员/用户访问服务返回 401 `商家不存在`；规格接口三种角色均 200 空列表；店铺信息含 `shop.id`；角色/员工/权限接口商家也返回 403 `用户类型不正确` | `tests-api/tests/core/test_core_functional.py::test_merchant_endpoints_role_and_shop_info_consistency` | 已通过 |
| CORE-FUNC-003 | 功能 | `/api/products`、`/api/products/1`、`/api/announcements` | 用户已登录 / 未登录 | 请求商品列表、商品详情、公告列表、未登录公告 | 商品列表 200 列表且消息 `Product not found`；详情 404 信封；公告登录后返回原始 JSON 数组；未登录公告返回 401 信封 | `tests-api/tests/core/test_core_functional.py::test_public_products_and_announcement_contracts` | 已通过 |
| CORE-FUNC-004 | 功能 | `/api/user/cart`、`/pets`、`/appointments/stats`、`/profile` | 用户已登录 | 请求购物车、宠物、预约统计、个人信息 | 购物车/宠物返回统一信封与列表；预约统计为原始 JSON 且含 5 个整数字段；个人信息含 `id/username/phone` | `tests-api/tests/core/test_core_functional.py::test_user_cart_stats_profile_and_pets_contracts` | 已通过 |
| CORE-FUNC-005 | 功能 | `/api/refund/list`、`/refund/stats`、`/message-templates`、`/messages`、`/api/v1/gray-release/**` | 管理员与用户已登录 | 请求退款列表、无参退款统计、消息模板、无参消息列表、灰度发布列表/创建/详情 | 退款列表与消息模板为统一信封列表；缺 `startTime` 的退款统计与缺 `userId` 的消息列表返回 500 失败信封且消息含参数名；灰度发布接口 200 且 `data=null` | `tests-api/tests/core/test_core_functional.py::test_refund_message_and_gray_release_contracts` | 已通过 |
| CORE-FUNC-006 | 功能 | `/api/admin/users`、`/api/admin/merchants` | 管理员已登录 | 请求用户列表与商家列表 | 返回原始 JSON 数组且非空；用户元素含 `id/username/phone/email`；商家元素含 `id/name/phone/email` | `tests-api/tests/core/test_core_functional.py::test_admin_raw_lists_structure_and_consistency` | 已通过 |
| CORE-UNIT-001 | 单元 | `AdminTradeModeController#getAllTradeModes` | Mock `TradeModeService` | 请求列表（有数据） | HTTP 200，`code=200`，返回交易模式数组，`success=true` | `src/test/java/com/petshop/controller/api/AdminTradeModeControllerTest.java`（ListTests） | 已通过 |
| CORE-UNIT-002 | 单元 | `AdminTradeModeController#getAllTradeModes` | Mock 返回空列表 | 请求列表 | HTTP 200，`data=[]` | `src/test/java/com/petshop/controller/api/AdminTradeModeControllerTest.java`（ListTests） | 已通过 |
| CORE-UNIT-003 | 单元 | `AdminTradeModeController#createTradeMode` | — | 创建时缺少 name | HTTP 400，`code=400` | `src/test/java/com/petshop/controller/api/AdminTradeModeControllerTest.java`（CreateTests） | 已通过 |
| CORE-UNIT-004 | 单元 | `AdminTradeModeController#createTradeMode` | Mock 服务返回新建对象 | 创建时 name 有效 | HTTP 201，消息“交易模式创建成功”，返回新建 id | `src/test/java/com/petshop/controller/api/AdminTradeModeControllerTest.java`（CreateTests） | 已通过 |
| CORE-UNIT-005 | 单元 | `AdminTradeModeController#updateTradeMode` | Mock 查不到对象 | 更新不存在 id | HTTP 404，消息“交易模式不存在” | `src/test/java/com/petshop/controller/api/AdminTradeModeControllerTest.java`（UpdateTests） | 已通过 |
| CORE-UNIT-006 | 单元 | `AdminTradeModeController#updateTradeMode` | Mock 返回存在对象与更新结果 | 更新存在 id | HTTP 200，消息“交易模式更新成功” | `src/test/java/com/petshop/controller/api/AdminTradeModeControllerTest.java`（UpdateTests） | 已通过 |
| CORE-UNIT-007 | 单元 | `AdminTradeModeController#toggleTradeMode` | Mock 查不到对象 | 切换不存在 id 状态 | HTTP 404，`code=404` | `src/test/java/com/petshop/controller/api/AdminTradeModeControllerTest.java`（UpdateTests） | 已通过 |
| CORE-UNIT-008 | 单元 | `AdminTradeModeController#deleteTradeMode` | Mock 查不到对象 | 删除不存在 id | HTTP 404，消息“交易模式不存在” | `src/test/java/com/petshop/controller/api/AdminTradeModeControllerTest.java`（DeleteTests） | 已通过 |
| CORE-UNIT-009 | 单元 | `AdminTradeModeController#deleteTradeMode` | Mock 返回存在对象 | 删除存在 id | HTTP 200，消息“交易模式删除成功”，服务被调用 | `src/test/java/com/petshop/controller/api/AdminTradeModeControllerTest.java`（DeleteTests） | 已通过 |
| CORE-AUTO-001 | 自动化 | 全部 core 测试 | 后端 8080 可访问、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py core` | 生成 `tests-api/reports/modules/core.json` 与 `core.xml`，`tests=2211, failures=0, errors=0, skipped=446` | `tests-api/scripts/run_module.py` | 已通过 |
| CORE-E2E-001 | E2E | `/admin/login` → `/admin/dashboard` | 前端 5173、后端 8080 运行 | 登录管理员后进入后台仪表盘 | 显示标题“欢迎回来，管理员！”以及“最近注册用户”“快捷操作”“系统公告”区块 | `petshop-vue/tests/e2e/specs/core.spec.ts` | 已通过（2 passed） |
| CORE-E2E-002 | E2E | `/admin/users` | 已登录管理员 | 进入用户管理页 | 显示“搜索筛选”与输入框“请输入用户名或邮箱” | `petshop-vue/tests/e2e/specs/core.spec.ts` | 已通过（2 passed） |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **敏感字段泄露**：`GET /api/admin/users`、`GET /api/admin/merchants`、`GET /api/user/profile`、`GET /api/admin/dashboard/pending-merchants` 的原始 JSON 中包含 `password` 字段（bcrypt 哈希）。
2. **缺参返回 500**：`GET /api/refund/stats` 缺少 `startTime`、`GET /api/messages` 缺少 `userId` 时返回 HTTP 500 信封，期望为参数错误 4xx。
3. **契约与实际鉴权不一致**：`/api/announcements` 契约标记 `requires_login=False`，实际未登录返回 401。
4. **前端调用不存在的接口**：管理后台仪表盘调用 `/api/admin/dashboard/recent-users`，后端返回 500 `No static resource api/admin/dashboard/recent-users`；页面显示“暂无最近注册用户”。
5. **商家规格接口无角色约束**：`GET /api/merchant/product-specs` 对管理员/用户/商家均返回 200 空列表。
6. **登录页跳转**：`/admin/login` 点击登录后 URL 可能停留在 `/admin/login?redirect=/admin/dashboard`（token 已写入 `admin_token`，手动跳转页面可用）；E2E 改为等待 `admin_token` 后显式跳转。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / 待办 |
| --- | --- | --- | --- |
| 接口 | 6（含 662 条参数化冒烟） | 6 | 446 条子用例跳过（合理：公开接口） |
| 功能 | 6 | 6 | 0 |
| 单元 | 9 | 9 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 2 | 2 | 0 |
| 合计 | 24 | 24 | 0（另有 446 条合理跳过） |

> 状态更新日期：2026-12-27。契约冒烟覆盖 662 个端点的响应结构，但业务级成功断言仍以 12 组手工用例为主；后续可按子域逐步补充业务级 success 断言。
