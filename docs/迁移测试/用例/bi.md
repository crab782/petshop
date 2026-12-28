# BI 模块详细测试用例

- 模块：`bi`（商业智能 / 数据看板）
- 接口契约：`tests-api/contracts/modules/bi.yaml`，共 104 个端点
- 前端路由：`/admin/bi/dashboard`、`/admin/bi/collection`、`/admin/bi/analysis` 等（见 `petshop-vue/src/router/modules/bi.ts`）
- 测试账号：管理员 `admin / 123456`
- 说明：后端多数 BI Service 当前为 stub（返回空 Map / List / Page 或 null）。功能类用例只断言可观测行为（统一响应信封、字段结构、跨接口一致、缓存刷新、参数必填），不臆断未实现的业务数据。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| BI-API-001 | 接口 | 全部 104 个 BI 端点 | 未登录 | 依次请求端点 | 返回 401 或统一失败信封，不返回业务数据 | `tests-api/tests/bi/test_bi_p0p1.py` | 已通过 |
| BI-API-002 | 接口 | 全部 104 个 BI 端点 | 无效 token | 携带无效 token 请求端点 | 返回 401 或统一失败信封 | `tests-api/tests/bi/test_bi_p0p1.py` | 已通过 |
| BI-API-003 | 接口 | 需必填参数的端点 | 管理员已登录 | 不传必填参数请求 | 返回参数错误或业务失败信封，不返回 500 | `tests-api/tests/bi/test_bi_p0p1.py` | 已通过 |
| BI-API-004 | 接口 | 全部 104 个 BI 端点 | 管理员已登录 | 按契约传合法参数请求 | HTTP 200，`code=200`，`message` 为字符串，存在 `data` 字段 | `tests-api/tests/bi/test_bi_success.py` | 已通过（132 条参数化） |
| BI-FUNC-001 | 功能 | `/api/admin/bi/dashboard/overview`、`/trends`、`/rankings`、`/alerts`、`/realtime`、`/realtime/metrics` | 管理员已登录 | 依次请求概览、各子面板与实时指标 | 概览含 `totalUsers`/`totalMerchants`/`totalOrders`/`totalRevenue`；各子面板返回对象；实时指标含 `gmv`、`orderCount` | `tests-api/tests/bi/test_bi_functional.py::test_bi_dashboard_snapshot_consistency` | 已通过 |
| BI-FUNC-002 | 功能 | `/api/admin/bi/realtime/metrics`、`/api/admin/bi/realtime/cache/refresh` | 管理员已登录 | 读实时指标 → 刷新缓存 → 再读实时指标 | 刷新返回成功；两次读取字段集合一致 | `tests-api/tests/bi/test_bi_functional.py::test_bi_realtime_refresh_flow` | 已通过 |
| BI-FUNC-003 | 功能 | 告警中心相关端点（列表、规则、处理等） | 管理员已登录 | 读取告警列表/规则，执行告警处理链路 | 各接口返回成功信封，数据结构为对象或列表，跨接口字段一致 | `tests-api/tests/bi/test_bi_functional.py::test_bi_alert_center_flow` | 已通过 |
| BI-FUNC-004 | 功能 | 报表中心相关端点（列表、模板、生成等） | 管理员已登录 | 读取报表列表/模板并触发生成链路 | 各接口返回成功信封，数据结构为对象或列表 | `tests-api/tests/bi/test_bi_functional.py::test_bi_report_center_flow` | 已通过 |
| BI-FUNC-005 | 功能 | 数据采集相关端点（任务列表、触发等） | 管理员已登录 | 读取采集任务并触发采集 | 各接口返回成功信封，响应结构一致 | `tests-api/tests/bi/test_bi_functional.py::test_bi_collection_trigger_flow` | 已通过 |
| BI-FUNC-006 | 功能 | 分析类端点（必填日期） | 管理员已登录 | 缺失必要日期参数请求分析接口 | 返回参数错误/失败信封，不返回 500 | `tests-api/tests/bi/test_bi_functional.py::test_bi_analysis_required_date_guard` | 已通过 |
| BI-UNIT-001 | 单元 | `BiDashboardController` | Mock `BiDashboardService` | 调用概览接口，服务返回固定数据 | HTTP 200，统一信封，`data` 透传服务结果 | `src/test/java/com/petshop/controller/bi/BiDashboardControllerTest.java`（OverviewTests） | 已通过 |
| BI-UNIT-002 | 单元 | `BiDashboardController` | Mock `BiDashboardService` | 调用概览接口，服务抛异常 | 返回统一失败信封/错误响应，不泄露堆栈 | `src/test/java/com/petshop/controller/bi/BiDashboardControllerTest.java`（OverviewTests） | 已通过 |
| BI-UNIT-003 | 单元 | `BiDashboardController` | Mock `BiDashboardService` | 调用趋势接口（正常 / 异常） | 正常返回信封；异常返回失败响应 | `src/test/java/com/petshop/controller/bi/BiDashboardControllerTest.java`（TrendsTests） | 已通过 |
| BI-UNIT-004 | 单元 | `BiDashboardController` | Mock `BiDashboardService` | 调用排行与告警接口（正常 / 异常） | 正常返回信封；异常返回失败响应 | `src/test/java/com/petshop/controller/bi/BiDashboardControllerTest.java`（RankingAndAlertTests） | 已通过 |
| BI-UNIT-005 | 单元 | `BiDashboardController` | Mock `BiDashboardService` | 调用实时数据接口 | 返回统一信封，`data` 透传服务结果 | `src/test/java/com/petshop/controller/bi/BiDashboardControllerTest.java`（RealtimeTests） | 已通过 |
| BI-AUTO-001 | 自动化 | 全部 BI 测试 | 后端 8080 可访问、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py bi` | 生成 `tests-api/reports/modules/bi.json` 与 `bi.xml`，`tests=362, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| BI-E2E-001 | E2E | `/admin/login` → `/admin/bi/dashboard` | 前端 5173、后端 8080 运行 | 登录管理员后进入 BI 数据看板 | 显示标题“BI 数据看板”、区域“实时数据”、“总用户数”、“总订单数” | `petshop-vue/tests/e2e/specs/bi-dashboard.spec.ts` | 已通过（2 passed） |
| BI-E2E-002 | E2E | `/admin/bi/dashboard` → `/admin/bi/collection` | 已登录管理员 | 从看板进入数据采集页 | 页面包含“数据采集/采集”内容 | `petshop-vue/tests/e2e/specs/bi-dashboard.spec.ts` | 已通过（2 passed） |
| BI-E2E-003 | E2E | 旧 spec `petshop-vue/e2e/tests/bi/` | — | — | — | `petshop-vue/e2e/tests/bi/` | 遗留，不在 `testDir` 内，登录密码与选择器已过时，未执行 |

## 用例统计

| 类型 | 用例数 | 已通过 | 遗留 / 待办 |
| --- | --- | --- | --- |
| 接口 | 4 | 4 | 0 |
| 功能 | 6 | 6 | 0 |
| 单元 | 5 | 5 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 3 | 2 | 1（旧 spec 遗留） |
| 合计 | 19 | 18 | 1 |

> 状态更新日期：2026-12-27。后续如 BI Service 从 stub 改为真实实现，需补充数据持久化类功能用例。
