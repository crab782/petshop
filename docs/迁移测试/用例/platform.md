# platform（平台管理）模块详细测试用例

- 模块：`platform`（数据统计、运营用户/角色/考勤/薪资/绩效、平台信息/公告/规则/设置、配置中心）
- 接口契约：`tests-api/contracts/modules/platform.yaml`（93 个端点）
- 控制器：`DataStatisticsController`、`OperationController`、`PlatformInfoController`、`PlatformSettingController`、`ConfigCenterController`
- 前端路由：`/admin/data-statistics`、`/admin/platform/info`、`/admin/platform/settings` 等
- 测试账号：管理员 `admin / 123456`
- 说明：
  - p0p1（220 条）覆盖全部 93 个端点的未登录/无效 token/缺参；success（4 条）按控制器分组断言；本轮新增 functional 6 条、单元 7 条、E2E 2 条。
  - DataStatisticsServiceImpl 为 stub，概览返回 HTTP 200 但 body 为空；运营/平台部分端点使用 `@RequirePermission`，管理员 JWT principal 不是 `MerchantUserDetails`，因此返回 403 `用户类型不正确`。
  - 配置中心空 body 返回 400 `Validation failed`；不存在 key 返回 404 `配置项不存在`。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PLAT-API-001 | 接口 | 全部 93 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400（220 条） | `tests-api/tests/platform/test_platform_p0p1.py` | 已通过 |
| PLAT-API-002 | 接口 | data/operation/platform/config 代表接口 | 管理员已登录 | 分组请求代表接口 | overview 200 空 body；users/me 200 `用户不存在`；admin-only 端点 403；config 空 body 400（4 条） | `tests-api/tests/platform/test_platform_success.py` | 已通过 |
| PLAT-FUNC-001 | 功能 | 数据概览 | 管理员已登录 | GET /api/admin/data/overview | HTTP 200，响应体为空 | `tests-api/tests/platform/test_platform_functional.py::test_data_overview_returns_empty_200` | 已通过 |
| PLAT-FUNC-002 | 功能 | 运营用户当前账号 | 管理员已登录 | GET /api/admin/operation/users/me | 200 `用户不存在`，data=null | `tests-api/tests/platform/test_platform_functional.py::test_operation_users_me_returns_not_found_envelope` | 已通过 |
| PLAT-FUNC-003 | 功能 | 平台/运营权限端点 | 管理员已登录 | GET info/announcements/roles/users | 均返回 403 `用户类型不正确` | `tests-api/tests/platform/test_platform_functional.py::test_platform_permission_endpoints_return_403_for_admin` | 已通过 |
| PLAT-FUNC-004 | 功能 | 营收统计缺参 | 管理员已登录 | GET /api/admin/data/revenue | HTTP 500，消息含 `Required request parameter` | `tests-api/tests/platform/test_platform_functional.py::test_data_revenue_missing_params_returns_500` | 已通过 |
| PLAT-FUNC-005 | 功能 | 配置中心校验与不存在 | 管理员已登录 | POST 空 body；GET 不存在 key | POST 400 `Validation failed`；GET 404 `配置项不存在` | `tests-api/tests/platform/test_platform_functional.py::test_config_center_validation_and_not_found` | 已通过 |
| PLAT-FUNC-006 | 功能 | 配置查询与详情 | 管理员已登录 | POST query；GET detail/999999 | 不抛 500，状态在 200/404 范围 | `tests-api/tests/platform/test_platform_functional.py::test_config_center_query_and_detail` | 已通过 |
| PLAT-UNIT-001 | 单元 | DataStatisticsController | 无认证 | getOverview | 返回 401 | `src/test/java/com/petshop/platform/PlatformControllersTest.java` | 已通过 |
| PLAT-UNIT-002 | 单元 | OperationController | Mock OperationUserService | getUsers | 委托服务并返回 totalElements=0 | 同上 | 已通过 |
| PLAT-UNIT-003 | 单元 | PlatformInfoController | Mock PlatformInfoService | getPlatformInfo | 委托服务并返回 id=1 | 同上 | 已通过 |
| PLAT-UNIT-004 | 单元 | ConfigCenterController | Mock ConfigCenterService | getConfig missing | 返回 404 | 同上 | 已通过 |
| PLAT-UNIT-005 | 单元 | ConfigCenterController | Mock ConfigCenterService | getConfigValue missing | 返回 404 | 同上 | 已通过 |
| PLAT-UNIT-006 | 单元 | ConfigCenterController | Mock ConfigCenterService | deleteConfig false | 返回 404 | 同上 | 已通过 |
| PLAT-UNIT-007 | 单元 | ConfigCenterController | Mock ConfigCenterService | createConfig throws | 返回 500 | 同上 | 已通过 |
| PLAT-AUTO-001 | 自动化 | 全部 platform 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py platform` | 生成 `reports/modules/platform.{json,xml}`，`tests=230, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| PLAT-E2E-001 | E2E | `/admin/data-statistics` | admin 登录 | 打开数据统计页 | 显示“数据统计” | `petshop-vue/tests/e2e/specs/platform.spec.ts` | 已通过 |
| PLAT-E2E-002 | E2E | `/admin/platform/info` | admin 登录 | 打开平台信息页 | 显示“平台信息管理” | 同上 | 已通过 |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **管理员无法访问 `@RequirePermission` 端点**：该切面只接受 `MerchantUserDetails` principal，管理员 JWT principal 不是该类型，因此 `/api/admin/platform/**`、`/api/admin/operation/roles`、`/api/admin/operation/users` 等对管理员返回 403 `用户类型不正确`。
2. **DataStatisticsServiceImpl 为 stub**：概览/营收/订单/用户/店铺/商品统计与 warnings 返回 null；`/overview` HTTP 200 但 body 为空。
3. **缺必填参数返回 500**：如 `/data/revenue` 缺 startDate/endDate 返回 HTTP 500 `Required request parameter ...`，期望 400。
4. **ConfigCenterController 消息不一致**：getConfig 成功时 message 固定为“配置项不存在或已禁用”；getConfigsByModule 固定为“配置项不存在”；getConfigById 缺失返回 404 无 message。
5. **PlatformSettingController 依赖 HttpSession**：`getCurrentUserId(session)` 在 session 无 userId 时抛 `RuntimeException("未登录或登录已过期")`，单测未覆盖完整 HTTP 行为。
6. **前端平台设置页依赖后端 session**：E2E 未覆盖 `/admin/platform/settings`，因其页面加载依赖后端 session 与权限，当前管理员 JWT 流程下不稳定。

已知限制：platform 多个 Service 为 stub 或 concrete 服务行为复杂，无法验证真实统计/运营/配置数据流；E2E 仅覆盖 2 个页面渲染；单元测试不启动 Spring 容器与安全过滤链。
PY