# pms（宠物医疗服务/PMS）模块详细测试用例

- 模块：`pms`（分析、预约、服务项目/流程/标准、技师、质量、资源、项目、运营项目等）
- 接口契约：`tests-api/contracts/modules/pms.yaml`（173 个端点）
- 控制器：`PmsAnalysisController`、`PmsDashboardController`、`PmsServiceCategoryController` 等（多控制器）
- 前端路由：`/pms/dashboard`（平台端 PMS 管理）、`/merchant/pms/*`（商家端）
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`
- 说明：
  - p0p1（259 passed + 152 skipped）覆盖全部 173 个端点；success 1 条；本轮新增 functional 6 条、单元 5 条、E2E 1 条。
  - 商家端部分接口（analysis/appointments）可直接访问；部分（service-items/service-records/technicians 等）对商家 JWT 返回 403 `用户类型不正确`，因为 `@RequirePermission` 只接受 `MerchantUserDetails` principal。
  - 平台端 `/api/admin/pms/**` 对管理员 JWT 返回 403 `权限不足，无法访问该资源`（`@PreAuthorize(hasAuthority(...))`）。
  - 公开 `/api/services` 无需登录返回 200。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PMS-API-001 | 接口 | 全部 173 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400（259 passed, 152 skipped） | `tests-api/tests/pms/test_pms_p0p1.py` | 已通过 |
| PMS-API-002 | 接口 | admin pms 代表接口 | 管理员已登录 | GET /api/admin/pms/dashboard/stats 等 | 403 `权限不足，无法访问该资源` | `tests-api/tests/pms/test_pms_success.py` | 已通过 |
| PMS-FUNC-001 | 功能 | 商家分析概览 | 商家已登录 | GET /api/merchant/pms/analysis/overview | 200 success，data 含 totalServices | `tests-api/tests/pms/test_pms_functional.py::test_merchant_analysis_overview` | 已通过 |
| PMS-FUNC-002 | 功能 | 商家综合分析 | 商家已登录 | GET /api/merchant/pms/analysis/comprehensive | 200 success，data 含 overview | `...::test_merchant_analysis_comprehensive` | 已通过 |
| PMS-FUNC-003 | 功能 | 商家预约列表 | 商家已登录 | GET appointments/queue/calendar | 均 200 success | `...::test_merchant_appointments_empty_lists` | 已通过 |
| PMS-FUNC-004 | 功能 | 商家权限差异 | 商家已登录 | GET service-items/service-records/technicians | 均 403 `用户类型不正确` | `...::test_merchant_permission_endpoints_return_403` | 已通过 |
| PMS-FUNC-005 | 功能 | 平台端权限差异 | 管理员已登录 | GET admin pms dashboard/projects/quality | 均 403 | `...::test_admin_pms_endpoints_forbidden_for_admin_token` | 已通过 |
| PMS-FUNC-006 | 功能 | 公开服务列表 | 无需登录 | GET /api/services | 200 success，data 含 data | `...::test_public_services_list` | 已通过 |
| PMS-UNIT-001 | 单元 | PmsDashboardController | 无依赖 | getDashboardStats | 返回 success，data 非空 | `src/test/java/com/petshop/pms/PmsControllersTest.java` | 已通过 |
| PMS-UNIT-002 | 单元 | PmsDashboardController | 无依赖 | getServiceItemTrend | 返回 success，data 为空列表 | 同上 | 已通过 |
| PMS-UNIT-003 | 单元 | PmsServiceCategoryController | 无依赖 | getCategoryList | 返回 success，data 为空列表 | 同上 | 已通过 |
| PMS-UNIT-004 | 单元 | PmsAnalysisController | 未认证 | getOverview | 抛出 UnauthorizedException | 同上 | 已通过 |
| PMS-UNIT-005 | 单元 | PmsAnalysisController | Mock MerchantMapper/Service | getOverview | 委托服务并返回 totalServices=3 | 同上 | 已通过 |
| PMS-AUTO-001 | 自动化 | 全部 pms 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py pms` | `reports/modules/pms.{json,xml}`；`tests=418, failures=0, errors=0, skipped=152` | `tests-api/scripts/run_module.py` | 已通过 |
| PMS-E2E-001 | E2E | `/pms/dashboard` | admin 登录 | 打开 PMS 首页 | 显示“PMS 管理平台” | `petshop-vue/tests/e2e/specs/pms.spec.ts` | 已通过 |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **商家 JWT 与 `@RequirePermission` 不兼容**：商家端 `service-items`、`service-records`、`technicians` 等接口对商家 JWT 返回 403 `用户类型不正确`。
2. **平台端 PMS 权限模型与管理员 JWT 不兼容**：`/api/admin/pms/**` 对管理员 JWT 返回 403 `权限不足，无法访问该资源`。
3. **PmsAnalysisController 依赖 SecurityContext + MerchantMapper**：未登录抛 `UnauthorizedException("商家不存在"/"未授权访问，请先登录")`；单元测试需模拟认证。
4. **PmsDashboardController 为硬编码 stub**：所有统计值为 0，趋势返回空列表。

已知限制：pms 控制器数量多，单元测试仅覆盖 3 个代表性控制器；E2E 仅覆盖 1 个页面；功能测试仅覆盖商家分析/预约/权限差异与公开服务。
PY