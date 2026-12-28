# open-api（开放 API / 开发者中心）模块详细测试用例

- 模块：`open-api`（API 应用、API 密钥、API 权限、SDK 版本、Webhook 事件/订阅、公共 API、开发者统计）
- 接口契约：`tests-api/contracts/modules/open-api.yaml`（84 个端点）
- 控制器：`AdminApiApplicationController`、`ApiApplicationController`、`DeveloperApplicationController`、`ApiKeyController`、`DeveloperApiKeyController`、`AdminApiPermissionController`、`AdminSdkVersionController`、`SdkVersionController`、`DeveloperSdkController`、`AdminWebhookEventController`、`WebhookController`、`DeveloperWebhookSubscriptionController`、`PublicApiController`、`DeveloperApiStatsController`
- 前端路由：`/admin/api-management/*`（应用管理、权限配置、Webhook 事件监控、SDK 版本管理）、`/developer/*`（我的应用、密钥管理、Webhook 订阅、调用统计、SDK 下载）
- 测试账号：管理员 `admin / 123456`；用户 `13412340001 / 123456`
- 说明：
  - p0p1（204 条）覆盖全部 84 个端点的未登录/无效 token/缺参；success（2 条）按控制器分组断言代表接口；本轮新增 functional 6 条、单元 31 条、E2E 4 条。
  - 24 条 skip 来自 `requires_login=False` 的公共端点（`/api/public/**`）未登录/无效 token 参数化用例，属契约与当前公开行为一致导致的合理跳过。
  - `ApiGatewayServiceImpl`、`ApiKeyServiceImpl`、`WebhookEventServiceImpl`、`WebhookSubscriptionServiceImpl`、`SdkVersionServiceImpl`（api）等多为 stub，功能测试只断言可观测行为。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OAPI-API-001 | 接口 | 全部 84 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 登录端点未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400；公共端点 skip（204 条） | `tests-api/tests/open-api/test_open_api_p0p1.py` | 已通过 |
| OAPI-API-002 | 接口 | admin api-applications / sdk-versions 等代表接口 | 管理员已登录 | 分组请求代表接口 | admin 应用列表/待审核 200 `data=[]`；admin SDK `language/java` 200 `data=[]`；`latest?language=java` 返回 404 `未找到该语言的 SDK 版本`（2 条） | `tests-api/tests/open-api/test_open_api_success.py` | 已通过 |
| OAPI-FUNC-001 | 功能 | 公共端点 | 无登录 | GET categories/services/pet-types | categories/pet-types 返回 ApiResponse 信封，services 返回裸 List | `tests-api/tests/open-api/test_open_api_functional.py::test_public_endpoints_return_expected_shapes` | 已通过 |
| OAPI-FUNC-002 | 功能 | 管理员应用列表/待审核/按状态查询 | 管理员已登录 | GET admin api-applications/pending/status/pending | 三个接口均 200，`data` 为 list | `tests-api/tests/open-api/test_open_api_functional.py::test_admin_application_list_and_pending_return_envelope` | 已通过 |
| OAPI-FUNC-003 | 功能 | API 应用创建/查询/重复 | 用户已登录 | POST 创建，GET 详情，重复 POST | 创建 200 `API应用申请创建成功`，status=pending；详情 200；重复名称 400 `应用名称已存在` | `tests-api/tests/open-api/test_open_api_functional.py::test_create_application_then_get_and_duplicate_rejected` | 已通过 |
| OAPI-FUNC-004 | 功能 | API 密钥校验与权限检查 | 管理员已登录 | POST validate bad；GET permissions check/app | validate 返回 401 `密钥验证失败`；权限检查返回 `data=false`；应用权限列表返回 list | `tests-api/tests/open-api/test_open_api_functional.py::test_api_key_validate_and_admin_permission_check` | 已通过 |
| OAPI-FUNC-005 | 功能 | Webhook 事件与 SDK 版本 | 管理员已登录 | GET webhook-events/failed/sdk language/latest | 事件列表返回 list；SDK language java 返回 list；latest 无数据时返回 404 业务码 | `tests-api/tests/open-api/test_open_api_functional.py::test_webhook_and_sdk_admin_queries_return_lists` | 已通过 |
| OAPI-FUNC-006 | 功能 | 开发者日统计 | 管理员已登录 | GET developer api-stats daily | 返回固定 0 值结构，appId/totalCalls 等符合预期 | `tests-api/tests/open-api/test_open_api_functional.py::test_developer_stats_daily_returns_stub_structure` | 已通过 |
| OAPI-UNIT-001 | 单元 | AdminApiApplicationController | Mock ApiApplicationService | list/get/pending/audit/updateStatus | 查询与写操作委托服务；详情返回 DTO | `src/test/java/com/petshop/openapi/OpenApiControllersTest.java` | 已通过 |
| OAPI-UNIT-002 | 单元 | ApiApplicationController | Mock ApiApplicationService | create/getById/getAll | 创建成功 200；不存在 404；全量返回空 list | 同上 | 已通过 |
| OAPI-UNIT-003 | 单元 | AdminApiPermissionController | Mock ApiPermissionService | get/grant/check/revoke | 查询/授权/检查/撤销委托服务 | 同上 | 已通过 |
| OAPI-UNIT-004 | 单元 | AdminSdkVersionController | Mock api SdkVersionService | publish/get by id/language | 版本不存在 404；发布与语言查询委托服务 | 同上 | 已通过 |
| OAPI-UNIT-005 | 单元 | AdminWebhookEventController | Mock WebhookEventService | get/failed/retry | 不存在 404；失败列表与重试委托服务 | 同上 | 已通过 |
| OAPI-UNIT-006 | 单元 | ApiKeyController | Mock ApiKeyService | getById/validate | 不存在 404；校验失败 401 | 同上 | 已通过 |
| OAPI-UNIT-007 | 单元 | DeveloperApplicationController | Mock ApiApplicationService | create/list/delete | 创建/列表委托服务；删除返回 true | 同上 | 已通过 |
| OAPI-UNIT-008 | 单元 | DeveloperApiKeyController | Mock ApiKeyService | getById/byApp | 不存在 404；按应用查询返回空 list | 同上 | 已通过 |
| OAPI-UNIT-009 | 单元 | DeveloperApiStatsController | Mock ApiGatewayService | stats/daily | Map 填充统计字段；日统计返回固定 0 值 | 同上 | 已通过 |
| OAPI-UNIT-010 | 单元 | DeveloperSdkController | Mock api SdkVersionService | latest/versions/getById | 不存在 404；版本列表委托服务 | 同上 | 已通过 |
| OAPI-UNIT-011 | 单元 | DeveloperWebhookSubscriptionController | Mock WebhookSubscriptionService | get/enable/disable | 不存在 404；启用/禁用委托服务 | 同上 | 已通过 |
| OAPI-UNIT-012 | 单元 | SdkVersionController | Mock com.petshop.service.SdkVersionService | getById/language/publish/download | 不存在 404；缺少 SDK 名称 400；按语言查询委托服务 | 同上 | 已通过 |
| OAPI-UNIT-013 | 单元 | WebhookController | Mock WebhookSubscriptionService/WebhookEventService | subscription/event/events | 不存在 404；事件列表委托分页服务 | 同上 | 已通过 |
| OAPI-UNIT-014 | 单元 | PublicApiController | Mock AdminCategoryService | categories | 分类树委托服务并返回 list | 同上 | 已通过 |
| OAPI-AUTO-001 | 自动化 | 全部 open-api 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py open-api` | 生成 `reports/modules/open-api.{json,xml}`，`tests=212, failures=0, errors=0, skipped=24` | `tests-api/scripts/run_module.py` | 已通过 |
| OAPI-E2E-001 | E2E | `/admin/api-management/applications` | admin 登录 | 打开应用管理页 | 显示“应用管理”与“刷新”按钮 | `petshop-vue/tests/e2e/specs/open-api.spec.ts` | 已通过 |
| OAPI-E2E-002 | E2E | `/admin/api-management/permissions` | admin 登录 | 打开权限配置页 | 显示“权限配置” | 同上 | 已通过 |
| OAPI-E2E-003 | E2E | `/admin/api-management/webhook-events` | admin 登录 | 打开事件监控页 | 显示“Webhook 事件监控” | 同上 | 已通过 |
| OAPI-E2E-004 | E2E | `/admin/api-management/sdk-versions` | admin 登录 | 打开 SDK 管理页 | 显示“SDK 版本管理” | 同上 | 已通过 |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **审核通过 NPE**：`ApiGatewayServiceImpl.createApiKey()` 返回 null，导致 `/api/v1/admin/api-applications/{id}/audit` 与 `/api/v1/api-applications/{id}/audit` 在 status=approved 时抛 NPE，HTTP 500 `An unexpected error occurred: Cannot invoke ... ApiKey.getAccessKey() ...`；因此状态无法更新为 approved。
2. **SDK 消息固定**：`SdkVersionController` getVersionById/getLatestVersion 成功时 message 固定为“语言参数不能为空”；admin/developer SDK 缺失时返回 404 业务码但 HTTP 200。
3. **ApiKey/DeveloperApiKey stub**：`ApiKeyServiceImpl` 所有方法返回 null/空/false，GET 不存在返回 404 或 200 空数据；rotate/revoke 等写接口仍返回 200 `success=true`。
4. **ApiGateway stub**：validateApiKey 恒 false，validatePermission 恒 false，createApiKey 恒 null，getApiAccessStats 恒 null；DeveloperApiStatsController 在 stats 为 null 时仅返回 0 值结构。
5. **WebhookEvent/WebhookSubscription stub**：查询多为空列表/null，AdminWebhookEventController retry 在事件存在时仍调用 updateEventStatus；WebhookController 事件详情成功路径 message 为“Webhook事件不存在”但 HTTP 200。
6. **PublicApiController 风格不一致**：`/services`、`/merchants`、`/products` 等返回裸 List，而 `/categories`、`/pet-types` 等返回 ApiResponse 信封；商家/商品详情缺失返回 404 无 body。
7. **权限/角色**：admin api-permissions 无 `@PreAuthorize`，所有登录角色均可调用；Developer* 端点仅要求登录，无所有者校验。
8. **前端 API 路径差异**：管理端前端调用 `/admin/api-management/*` 对应后端 `/api/v1/admin/*`，部分前端服务封装与后端路由可能不一致；E2E 仅验证页面渲染，未覆盖真实 CRUD。

已知限制：Open-API 多个 Service 仍为 stub，无法验证 API 密钥签发/轮换、Webhook 投递、SDK 下载计数、开发者统计真实数据流；E2E 仅覆盖管理端 4 个页面渲染，开发者端页面未登录流程未纳入；单元测试不启动 Spring 容器与安全过滤链。
PY