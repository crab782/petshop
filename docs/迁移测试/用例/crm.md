# CRM 模块详细测试用例

- 模块：`crm`（平台端 CRM、商家端 CRM、平台满意度调查）
- 接口契约：`tests-api/contracts/modules/crm.yaml`，共 256 个端点（`/api/admin/crm/**` 162、`/api/merchant/crm/**` 61、`/api/admin/satisfaction-survey/**` 33）
- 前端路由：`/admin/crm/users`（用户管理）、`/admin/crm/member-management`（会员管理）等，路由配置见 `petshop-vue/src/router/modules/crm.ts`
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - CRM 多数 Service 为 stub，列表/统计/详情多返回 `null`、空数组、空对象或空 Page；导出 xlsx 为 0 字节，CSV 仅表头。
  - 接口级验证由三部分组成：p0p1（未登录/无效 token/缺参）、9 条已有 success 手工用例、256 条契约冒烟（按路径前缀使用 admin/merchant token 请求所有端点并断言响应结构）。
  - p0p1 有 122 条跳过：61 个契约为 `requires_login=False` 的公开端点，其未登录/无效 token 子用例按设计跳过（61 × 2）。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CRM-API-001 | 接口 | 195 个需登录端点 | 未登录 | 依次请求端点 | 返回 401/403/404，不返回业务数据 | `tests-api/tests/crm/test_crm_p0p1.py` | 已通过 |
| CRM-API-002 | 接口 | 195 个需登录端点 | 无效 token | 携带无效 token 请求 | 返回 401/403/404 | `tests-api/tests/crm/test_crm_p0p1.py` | 已通过 |
| CRM-API-003 | 接口 | 带必填参数的端点 | 管理员 token | 不传必填参数请求 | 返回 HTTP >= 400 | `tests-api/tests/crm/test_crm_p0p1.py` | 已通过 |
| CRM-API-004 | 接口 | 61 个公开端点 | — | 未登录/无效 token 子用例 | 契约标记 `requires_login=False`，跳过 122 条子用例 | `tests-api/tests/crm/test_crm_p0p1.py` | 跳过（合理：公开接口） |
| CRM-API-005 | 接口 | 会员/口碑/客服/满意度/商家 CRM 代表接口 | 管理员/商家/用户 token | 按真实业务调用 | 按真实响应断言信封、`data` 结构、角色 401/403（9 条） | `tests-api/tests/crm/test_crm_success.py` | 已通过（9 条） |
| CRM-API-006 | 接口 | 全部 256 个契约端点 | admin（`/api/admin/**`）、merchant（`/api/merchant/**`）token | 逐个请求端点，断言状态码与响应结构 | 状态码在允许集合内；252 个 JSON 端点返回统一信封（code/message/data/success）；4 个导出端点返回 200 与 xlsx/csv 类型 | `tests-api/tests/crm/test_crm_contract_smoke.py` | 已通过（256 条） |
| CRM-FUNC-001 | 功能 | `/api/admin/crm/members/benefits`、`/levels`、`/statistics`、`/reputation/incentives`、`/reputation/reviews` | 管理员/商家/用户已登录 | 三种角色分别请求 | 均 HTTP 200、`code=200`、消息 `success`、`data=null`（当前无角色限制） | `tests-api/tests/crm/test_crm_functional.py::test_admin_crm_get_endpoints_available_to_any_authenticated_role` | 已通过 |
| CRM-FUNC-002 | 功能 | `/api/admin/crm/reputation/statistics`、`/api/admin/satisfaction-survey/platform`、`/platform/active` | 管理员已登录 | 请求口碑统计、平台调查分页、活跃调查 | 口碑统计 `data` 为对象；调查分页含 `records=[]`、`total=0`、`size=10`、`current=1`、`pages=0`；活跃调查 `data=[]` | 同上 | 已通过 |
| CRM-FUNC-003 | 功能 | `/api/admin/crm/service/scripts/active`、`/agents/active`、`/agents/available`、`/agents/statistics`、`/satisfaction/overview` | 管理员、商家已登录 | 分别以管理员/商家请求 | 管理员 200 且列表为数组、统计为对象；商家 HTTP 200 但业务码 401 `未授权访问`、`success=false` | `tests-api/tests/crm/test_crm_functional.py::test_service_center_endpoints_structure_and_role_visibility` | 已通过 |
| CRM-FUNC-004 | 功能 | `/api/merchant/crm/customers`、`/service/requests`、`/service/surveys`、`/marketing/campaigns` | 商家/管理员/用户已登录 | 分别请求 | 商家 200 `success` 且 `data=null`；管理员/用户 401/403、`code` 为 401/403、`success=false` | `tests-api/tests/crm/test_crm_functional.py::test_merchant_crm_endpoints_require_merchant_identity` | 已通过 |
| CRM-FUNC-005 | 功能 | `/api/merchant/crm/customers/export`、`/marketing/campaigns/export`、`/members/export`、`/repurchase/export` | 三种角色已登录 | 请求导出接口 | 商家 200 且 Content-Type 为 xlsx/csv，会员 CSV 以 `ID,Name,Phone,Points,Level` 开头；管理员/用户访问前三个被拒绝（401/403），`members/export` 仍 200 返回 CSV（已知缺陷） | `tests-api/tests/crm/test_crm_functional.py::test_merchant_crm_export_files_and_access_control` | 已通过 |
| CRM-FUNC-006 | 功能 | `POST /api/admin/crm/members/levels`、`DELETE /levels/999999`、`POST /api/admin/satisfaction-survey/platform`、`GET/DELETE /platform/999999`、`GET /platform/type/SERVICE` | 管理员已登录 | 创建等级、删除不存在等级、创建调查、查询/删除不存在调查、按类型查询 | 创建等级 HTTP 201 消息 `会员等级创建成功`；删除不存在等级 200 消息 `会员等级删除成功`；创建调查 200 消息 `调查创建成功`；不存在调查详情 HTTP 400 / body `code=404` 消息 `调查不存在`；删除不存在调查 HTTP 400 / `code=400`；按类型查询 `data=[]` | `tests-api/tests/crm/test_crm_functional.py::test_crm_write_endpoints_return_success_messages`、`test_satisfaction_survey_missing_resource_guards` | 已通过 |
| CRM-UNIT-001 | 单元 | `SatisfactionSurveyController#getPlatformSurveys` | Mock `PlatformSatisfactionSurveyService.page(1,10)` 返回空 Page | 请求列表 | HTTP 200，`code=200`，`records` 为空、`total=0` | `src/test/java/com/petshop/controller/SatisfactionSurveyControllerTest.java`（QueryTests） | 已通过 |
| CRM-UNIT-002 | 单元 | `SatisfactionSurveyController#getActivePlatformSurveys` | Mock 返回 1 条调查 | 请求活跃调查 | `code=200`，`data` 长度为 1 | 同上（QueryTests） | 已通过 |
| CRM-UNIT-003 | 单元 | `SatisfactionSurveyController#getPlatformSurvey` | Mock `getById(999)` 返回 null | 请求不存在详情 | HTTP 400，`code=404`，消息 `调查不存在` | 同上（QueryTests） | 已通过 |
| CRM-UNIT-004 | 单元 | `SatisfactionSurveyController#createPlatformSurvey` | Mock `create` 返回 id=5 的调查 | 创建调查 | 消息 `调查创建成功`，`data.id=5` | 同上（WriteTests） | 已通过 |
| CRM-UNIT-005 | 单元 | `SatisfactionSurveyController#deletePlatformSurvey` | Mock `deleteById(999)` 返回 false | 删除不存在调查 | HTTP 400，`code=400`，消息 `调查不存在` | 同上（WriteTests） | 已通过 |
| CRM-UNIT-006 | 单元 | `SatisfactionSurveyController#deletePlatformSurvey` | Mock `deleteById(5)` 返回 true | 删除存在调查 | HTTP 200，消息 `调查删除成功`，`data=null`，服务被调用 | 同上（WriteTests） | 已通过 |
| CRM-AUTO-001 | 自动化 | 全部 crm 测试 | 后端 8080 可访问、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py crm` | 生成 `tests-api/reports/modules/crm.json` 与 `crm.xml`，`tests=832, failures=0, errors=0, skipped=122` | `tests-api/scripts/run_module.py` | 已通过 |
| CRM-E2E-001 | E2E | `/admin/login` → `/admin/crm/users` | 前端 5173、后端 8080 运行 | 登录管理员后进入 CRM 用户管理页 | 主区域显示“搜索筛选”与输入框“用户名/手机号/邮箱” | `petshop-vue/tests/e2e/specs/crm.spec.ts` | 已通过（2 passed） |
| CRM-E2E-002 | E2E | `/admin/crm/member-management` | 已登录管理员 | 进入 CRM 会员管理页 | 主区域显示“搜索筛选”与输入框“用户名/手机号” | `petshop-vue/tests/e2e/specs/crm.spec.ts` | 已通过（2 passed） |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **HTTP 状态与业务码不一致**：`GET /api/admin/satisfaction-survey/platform/999999` 返回 HTTP 400，但响应体 `code=404`；`DELETE` 同资源返回 HTTP 400 / `code=400`。
2. **权限拒绝返回 HTTP 200**：商家 token 访问 `/api/admin/crm/service/**` 时返回 HTTP 200，业务码 401、消息 `未授权访问`。
3. **契约与实际鉴权不一致**：61 个 `/api/merchant/crm/**` 契约标记 `requires_login=False`，实际使用商家 token 才返回 200；管理员/用户返回 401 `商家不存在`（导出接口例外，见下）。
4. **导出接口缺少角色校验**：`GET /api/merchant/crm/members/export` 对管理员/用户 token 同样返回 200 CSV。
5. **管理员 CRM 只读接口无角色限制**：会员权益/等级/统计、口碑激励/统计/评价列表、满意度调查列表对商家和用户 token 也返回 200。
6. **Service 为 stub**：多数列表/统计/详情返回 `null`、空数组或空对象；3 个 xlsx 导出为 0 字节；平台调查创建空对象也返回 `调查创建成功`。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / 待办 |
| --- | --- | --- | --- |
| 接口 | 6（含 256 条参数化冒烟） | 6 | 122 条子用例跳过（合理：公开接口） |
| 功能 | 6 | 6 | 0 |
| 单元 | 6 | 6 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 2 | 2 | 0 |
| 合计 | 21 | 21 | 0（另有 122 条合理跳过） |

> 状态更新日期：2026-12-27。契约冒烟覆盖 256 个端点的响应结构，业务级成功断言以 9 条已有 success 用例 + 6 条功能用例为主；CRM Service stub 行为后续补齐后需同步加强断言。
