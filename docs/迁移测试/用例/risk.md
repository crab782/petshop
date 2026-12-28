# risk（风控）模块详细测试用例

- 模块：`risk`（风控审计日志、风险规则、风控首页、预警/资质/交易/安全/运营）
- 接口契约：`tests-api/contracts/modules/risk.yaml`（228 个端点）
- 控制器：`RiskAuditLogController`、`RiskRuleController`、`RiskDashboardController` 等
- 前端路由：`/admin/risk/dashboard`（风控首页）
- 测试账号：管理员 `admin / 123456`
- 说明：
  - p0p1（517 passed）覆盖全部契约端点；本轮新增 functional 6 条、单元 2 条、E2E 1 条。
  - 审计日志/风险规则在无数据时返回 total=0；enabled 规则返回空列表；dashboard 返回空对象。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RISK-API-001 | 接口 | 全部契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400（517 passed） | `tests-api/tests/risk/test_risk_p0p1.py` | 已通过 |
| RISK-FUNC-001 | 功能 | 审计日志列表 | 管理员已登录 | GET /api/risk/audit-logs | 200 success，total=0 | `tests-api/tests/risk/test_risk_functional.py` | 已通过 |
| RISK-FUNC-002 | 功能 | 审计日志看板 | 管理员已登录 | GET /api/risk/audit-logs/dashboard | 200 success | 同上 | 已通过 |
| RISK-FUNC-003 | 功能 | 风险规则列表 | 管理员已登录 | GET /api/risk/rules | 200 success，total=0 | 同上 | 已通过 |
| RISK-FUNC-004 | 功能 | 启用风险规则 | 管理员已登录 | GET /api/risk/rules/enabled | 200 success，data=[] | 同上 | 已通过 |
| RISK-FUNC-005 | 功能 | 风险规则详情不存在 | 管理员已登录 | GET /api/risk/rules/999 | 200/404 | 同上 | 已通过 |
| RISK-FUNC-006 | 功能 | 审计日志详情不存在 | 管理员已登录 | GET /api/risk/audit-logs/999 | 200/404 | 同上 | 已通过 |
| RISK-UNIT-001 | 单元 | RiskDashboardController | Mock RiskDashboardService | getOverview | 委托服务并返回同一对象 | `src/test/java/com/petshop/risk/RiskControllersTest.java` | 已通过 |
| RISK-UNIT-002 | 单元 | RiskDashboardController | Mock RiskDashboardService | getRiskTrend | 委托服务并返回同一对象 | 同上 | 已通过 |
| RISK-AUTO-001 | 自动化 | 全部 risk 测试 | 后端 8080 运行 | `python3 scripts/run_module.py risk` | `tests=517, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| RISK-E2E-001 | E2E | `/admin/risk/dashboard` | admin 登录 | 打开风控首页 | 显示“风控系统首页” | `petshop-vue/tests/e2e/specs/risk.spec.ts` | 已通过 |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **风险规则/审计日志详情不存在时 HTTP 状态不稳定**：部分端点返回 200 业务码失败，部分 404。
2. **RiskDashboardController 依赖 @PreAuthorize(hasRole('ADMIN'))**：管理员 JWT 可访问，但部分 risk 子控制器可能返回权限错误。
3. **前端 risk 页面依赖后端 session/权限**：E2E 仅覆盖首页渲染。

已知限制：risk 控制器数量多，单元测试仅覆盖 `RiskDashboardController` 2 个方法；E2E 仅覆盖 1 个页面。
PY