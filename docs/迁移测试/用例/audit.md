# 安全审计（audit）模块详细测试用例

- 模块：`audit`（安全审计）
- 接口契约：`tests-api/contracts/modules/audit.yaml`，共 31 个端点
- 前端路由：`/admin/audit/dashboard`、`operation-log`、`login-log`、`api-log`、`security-alert`、`ip-blacklist`、`rate-limit`（见 `petshop-vue/src/router/modules/audit.ts`）
- 测试账号：管理员 `admin / 123456`
- 说明：Audit 多数 Service 当前为 stub（返回 null / 空列表 / 空分页）。功能类用例只断言可观测行为（统一信封、概览与明细统计一致、type 过滤隔离、分页结构、CRUD 消息链路、不存在资源的失败信封），不臆断未实现的业务数据。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AU-API-001 | 接口 | 全部 31 个审计端点 | 未登录 | 依次请求端点 | 返回 401 或统一失败信封，不返回业务数据 | `tests-api/tests/audit/test_audit_p0p1.py` | 已通过 |
| AU-API-002 | 接口 | 全部 31 个审计端点 | 无效 token | 携带无效 token 请求端点 | 返回 401 或统一失败信封 | `tests-api/tests/audit/test_audit_p0p1.py` | 已通过 |
| AU-API-003 | 接口 | 需必填参数的端点 | 管理员已登录 | 不传必填参数请求 | 返回参数错误或业务失败信封，不返回 500 | `tests-api/tests/audit/test_audit_p0p1.py` | 已通过 |
| AU-API-004 | 接口 | 全部 31 个审计端点 | 管理员已登录 | 按契约传合法参数请求 | HTTP 200，`code=200`，`message` 为字符串，存在 `data` 字段 | `tests-api/tests/audit/test_audit_success.py` | 已通过（31 条） |
| AU-FUNC-001 | 功能 | `/api/admin/audit/dashboard/overview`、`/dashboard/stats` | 管理员已登录 | 请求概览与按 type 统计（operation/login/api/alert） | 概览含四类统计 key；按 type 统计与概览对应值一致，且只含该 key；不传 type 返回四类 | `tests-api/tests/audit/test_audit_functional.py::test_audit_dashboard_overview_matches_typed_stats` | 已通过 |
| AU-FUNC-002 | 功能 | `/api/admin/audit/ip-blacklist/**` | 管理员已登录 | 新增 → 查详情（不存在）→ 检查 IP → 更新 → 切换 → 删除 | 各操作返回对应成功消息；不存在详情返回失败信封；检查 IP 返回布尔值 | `tests-api/tests/audit/test_audit_functional.py::test_audit_ip_blacklist_crud_flow` | 已通过 |
| AU-FUNC-003 | 功能 | 6 个分页端点（api-log、ip-blacklist、login-log、operation-log、rate-limit-config、security-alert） | 管理员已登录 | 各请求 `pageNum=1&pageSize=10` | 数据为 PageResult 对象，含数组 `list` 与整数 `total`，且 `total >= len(list)` | `tests-api/tests/audit/test_audit_functional.py::test_audit_page_envelopes_are_consistent` | 已通过 |
| AU-FUNC-004 | 功能 | `/api/admin/audit/security-alert/**` | 管理员已登录 | 创建 → 处理（不存在）→ 忽略 → 查详情（不存在）→ 分页 | 创建/处理/忽略返回对应成功消息；不存在详情返回失败信封；分页返回列表结构 | `tests-api/tests/audit/test_audit_functional.py::test_audit_security_alert_flow` | 已通过 |
| AU-FUNC-005 | 功能 | `/api/admin/audit/rate-limit-config/**` | 管理员已登录 | 创建 → 更新 → 切换 → 查详情（不存在）→ 查启用列表 → 删除 | 各操作返回对应成功消息；不存在详情返回失败信封；启用列表为数组 | `tests-api/tests/audit/test_audit_functional.py::test_audit_rate_limit_config_flow` | 已通过 |
| AU-FUNC-006 | 功能 | api-log / login-log / operation-log 的 `/export` 与 `/stats` | 管理员已登录 | 分别请求导出与统计 | 导出返回数组；统计返回统一信封且含 `data` | `tests-api/tests/audit/test_audit_functional.py::test_audit_logs_export_matches_stats_structure` | 已通过 |
| AU-UNIT-001 | 单元 | `AuditDashboardController#getOverview` | Mock 四个统计服务 | 调用概览接口，四个服务返回固定统计 | HTTP 200，`code=200`，四类统计值按 mock 返回 | `src/test/java/com/petshop/controller/api/AuditDashboardControllerTest.java`（OverviewTests） | 已通过 |
| AU-UNIT-002 | 单元 | `AuditDashboardController#getOverview` | Mock 四个统计服务 | 调用概览接口 | 四个统计服务各被调用一次 | `src/test/java/com/petshop/controller/api/AuditDashboardControllerTest.java`（OverviewTests） | 已通过 |
| AU-UNIT-003 | 单元 | `AuditDashboardController#getStats` | Mock 四个统计服务 | 不传 type 请求 | 返回 `operation`/`login`/`api`/`alert` 四个 key | `src/test/java/com/petshop/controller/api/AuditDashboardControllerTest.java`（StatsTests） | 已通过 |
| AU-UNIT-004 | 单元 | `AuditDashboardController#getStats` | Mock 登录统计服务 | 传 `type=login` 请求 | 只返回 `login` 统计值，其他 key 不存在 | `src/test/java/com/petshop/controller/api/AuditDashboardControllerTest.java`（StatsTests） | 已通过 |
| AU-UNIT-005 | 单元 | `AuditDashboardController#getStats` | — | 传未知 `type=unknown` 请求 | 返回统一信封，`data` 为空对象 | `src/test/java/com/petshop/controller/api/AuditDashboardControllerTest.java`（StatsTests） | 已通过 |
| AU-AUTO-001 | 自动化 | 全部 audit 测试 | 后端 8080 可访问、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py audit` | 生成 `tests-api/reports/modules/audit.json` 与 `audit.xml`，`tests=102, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| AU-E2E-001 | E2E | `/admin/login` → `/admin/audit/dashboard` | 前端 5173、后端 8080 运行 | 登录管理员后进入审计概览 | 显示标题“安全审计概览”与四类统计标签“操作日志总数”“登录日志总数”“API 调用总数”“安全告警” | `petshop-vue/tests/e2e/specs/audit.spec.ts` | 已通过（2 passed） |
| AU-E2E-002 | E2E | `/admin/audit/operation-log`、`/admin/audit/ip-blacklist` | 已登录管理员 | 进入操作日志页与 IP 黑名单页 | 操作日志页显示“操作日志”；IP 黑名单页显示“IP 黑名单管理”与空表格“暂无数据” | `petshop-vue/tests/e2e/specs/audit.spec.ts` | 已通过（2 passed） |

## 用例统计

| 类型 | 用例数 | 已通过 | 遗留 / 待办 |
| --- | --- | --- | --- |
| 接口 | 4 | 4 | 0 |
| 功能 | 6 | 6 | 0 |
| 单元 | 5 | 5 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 2 | 2 | 0 |
| 合计 | 18 | 18 | 0 |

> 状态更新日期：2026-12-27。后续如 Audit Service 从 stub 改为真实实现，需补充数据持久化类功能用例。
