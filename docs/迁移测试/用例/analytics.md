# analytics（数据分析埋点）模块详细测试用例

- 模块：`analytics`（漏斗、事件埋点、数据看板统计/趋势）
- 接口契约：`tests-api/contracts/modules/analytics.yaml`（96 个端点）
- 控制器：`AnalyticsStatisticsController`（`/api/analytics`）、`AnalyticsChartController`、`AnalyticsReportController`、`AnalyticsPredictionController`
- 前端路由：无独立 E2E 页面（AnalyticsDashboard.vue 未接入路由）
- 测试账号：管理员 `admin / 123456`
- 说明：
  - p0p1（246 passed）覆盖全部契约端点；本轮新增 functional 6 条、单元 2 条；E2E N/A。
  - 漏斗/事件列表在无数据时返回空列表；事件 count 返回 0；dashboard stats/trends 返回空对象。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ANA-API-001 | 接口 | 全部契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400（246 passed） | `tests-api/tests/analytics/test_analytics_p0p1.py` | 已通过 |
| ANA-FUNC-001 | 功能 | 漏斗列表 | 管理员已登录 | GET /api/tracking/funnels | 200 success，data=[] | `tests-api/tests/analytics/test_analytics_functional.py` | 已通过 |
| ANA-FUNC-002 | 功能 | 数据看板统计 | 管理员已登录 | GET /api/tracking/dashboard/stats | 200 success | 同上 | 已通过 |
| ANA-FUNC-003 | 功能 | 事件计数 | 管理员已登录 | GET /api/tracking/events/count/click | 200 success | 同上 | 已通过 |
| ANA-FUNC-004 | 功能 | 数据看板趋势 | 管理员已登录 | GET /api/tracking/dashboard/trends | 200 success | 同上 | 已通过 |
| ANA-FUNC-005 | 功能 | 事件统计 | 管理员已登录 | GET /api/tracking/events/stats | 200 success | 同上 | 已通过 |
| ANA-FUNC-006 | 功能 | 事件列表 | 管理员已登录 | GET /api/tracking/events | 200 success | 同上 | 已通过 |
| ANA-UNIT-001 | 单元 | AnalyticsStatisticsController | Mock AnalyticsStatisticsService | getDashboardStats | 委托服务并返回同一对象 | `src/test/java/com/petshop/analytics/AnalyticsControllersTest.java` | 已通过 |
| ANA-UNIT-002 | 单元 | AnalyticsStatisticsController | Mock AnalyticsStatisticsService | getRealtimeMetrics | 委托服务并返回同一对象 | 同上 | 已通过 |
| ANA-AUTO-001 | 自动化 | 全部 analytics 测试 | 后端 8080 运行 | `python3 scripts/run_module.py analytics` | `tests=252, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **AnalyticsDashboard.vue 未接入路由**：前端无独立 E2E 页面，E2E 标记 N/A。
2. **AnalyticsPredictionController 属于 prediction 模块路径**：`/api/analytics/predictions/*` 未纳入 analytics 契约，部分端点可能返回 500。

已知限制：analytics 契约 96 个端点，单元测试仅覆盖 `AnalyticsStatisticsController` 2 个方法；无 E2E。
PY