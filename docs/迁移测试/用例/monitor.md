# 监控告警（monitor）模块详细测试用例

- 模块：`monitor`（监控告警）
- 接口契约：`tests-api/contracts/modules/monitor.yaml`，共 11 个端点（`/api/v1/monitoring/**`）
- 后端控制器：`src/main/java/com/petshop/controller/MonitoringController.java`
- 服务实现：`src/main/java/com/petshop/service/impl/MonitoringServiceImpl.java`
- 前端路由：无。`petshop-vue/src` 中未发现 `/api/v1/monitoring` 引用，也没有独立 monitor 路由/页面（BI 告警页面调用 `/api/bi/alerts/**`，归属 bi 模块），E2E 不适用。
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - 11 个端点全部 `requires_login=True`；p0p1 共 27 条（11 未登录 + 11 无效 token + 5 缺参），success 3 条，functional 6 条，共 36 条。
  - `MonitoringServiceImpl` 全部方法为 stub：`createAlert` 返回 `0L`，`checkServiceHealth`/`detectAnomaly`/`getAlertStatistics` 返回空 Map，查询列表返回空列表，详情返回 null，通知/处理/忽略返回 false。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MON-API-001 | 接口 | 全部 11 个端点 | 未登录 | 依次请求全部端点 | 返回 401/403，不返回业务数据 | `tests-api/tests/monitor/test_monitor_p0p1.py` | 已通过（11 条） |
| MON-API-002 | 接口 | 全部 11 个端点 | 无效 token | 携带 `invalid.token.value` 请求全部端点 | 返回 401/403 | `tests-api/tests/monitor/test_monitor_p0p1.py` | 已通过（11 条） |
| MON-API-003 | 接口 | 带必填参数的 5 个端点（创建告警、健康检查、异常检测、处理告警、忽略告警） | 管理员 token | 不传必填参数/请求体为空 | 返回 HTTP >= 400 | `tests-api/tests/monitor/test_monitor_p0p1.py` | 已通过（5 条） |
| MON-API-004 | 接口 | 全部 11 个端点 | 管理员 token | 按契约传合法参数请求，覆盖 GET 查询、POST 校验与动作接口 | 返回统一信封 `code/message/data/success`，各端点消息与数据类型符合当前实现 | `tests-api/tests/monitor/test_monitor_success.py` | 已通过（3 条，覆盖 11 端点） |
| MON-FUNC-001 | 功能 | `POST /api/v1/monitoring/alerts` | 管理员已登录 | 提交完整告警字段；再分别提交空对象、缺 title、空 alertType、空 alertLevel、超长 title（201 字符） | 完整请求 200、`message=告警创建成功`、`data=0`；5 类非法请求均 400、`message=Validation failed`、`success=false`、`data=null` | `tests-api/tests/monitor/test_monitor_functional.py::test_alert_create_validation_and_success_envelope` | 已通过 |
| MON-FUNC-002 | 功能 | `POST /api/v1/monitoring/health` | 管理员已登录 | 提交完整健康检查字段；再提交 `{}`、空字符串、纯空格 `serviceName` | 完整请求 200、`message=success`、`data={}`；3 类非法请求均 400、`Validation failed` | `tests-api/tests/monitor/test_monitor_functional.py::test_health_check_validation_and_success` | 已通过 |
| MON-FUNC-003 | 功能 | `POST /api/v1/monitoring/anomaly` | 管理员已登录 | 传 `metricType+threshold` 有效请求；分别缺 metricType、缺 threshold、threshold=abc | 有效请求 200、`data={}`；缺参/类型错误当前均 500，消息含 `Required request parameter` 或 `Failed to convert value`（已知缺陷，期望 400） | `tests-api/tests/monitor/test_monitor_functional.py::test_anomaly_detection_params_and_error_envelope` | 已通过 |
| MON-FUNC-004 | 功能 | 5 个查询端点：`/alerts/status/{status}`、`/alerts/{id}`、`/alerts/statistics`、`/alerts/service/{name}`、`/alerts/level/{level}`，以及 `/alerts/not-a-number` | 管理员已登录 | 逐个查询并校验结构；请求非法 Long 路径参数 | 状态/服务/级别列表 `data=[]`，详情 `data=null`，统计 `data={}`；非法 ID 返回 500 且消息含 `Failed to convert value`/`Long` | `tests-api/tests/monitor/test_monitor_functional.py::test_alert_query_stub_shapes_are_consistent` | 已通过 |
| MON-FUNC-005 | 功能 | `POST /api/v1/monitoring/alerts/{id}/notify`、`handle`、`ignore` | 管理员已登录 | 请求通知；带 handlerId 及可选参数请求处理/忽略；分别缺少 handlerId 请求处理/忽略 | notify 返回 200 `通知发送失败`/`data=false`；handle 返回 `处理失败`/`data=false`；ignore 返回 `忽略失败`/`data=false`；缺 handlerId 返回 500 且消息含参数名 | `tests-api/tests/monitor/test_monitor_functional.py::test_alert_action_messages_and_required_handler_id` | 已通过 |
| MON-FUNC-006 | 功能 | `/api/v1/monitoring/alerts/statistics`、`/api/v1/monitoring/alerts`、`/api/monitoring/alerts` | 管理员、商家、用户均已登录 | 三角色分别查询统计与创建告警；管理员以 GET 访问 `/alerts`；请求不存在前缀 `/api/monitoring/alerts` | 三角色均可 200 访问（无 `@PreAuthorize`）；错误方法返回 500 且消息含 `Request method 'GET' is not supported`；不存在路径返回 500 且消息含 `No static resource` | `tests-api/tests/monitor/test_monitor_functional.py::test_all_roles_access_monitoring_and_unknown_path_behavior` | 已通过 |
| MON-UNIT-001 | 单元 | `MonitoringController#createAlert` | Mock `createAlert` 返回 123L | POST 合法告警 JSON | HTTP 200，`code=200`，`message=告警创建成功`，`data=123`，`success=true`；服务被调用 | `src/test/java/com/petshop/controller/MonitoringControllerTest.java`（WriteTests） | 已通过 |
| MON-UNIT-002 | 单元 | `MonitoringController#createAlert` | 无服务调用 | POST `{}` | HTTP 400，且未调用服务 | 同上（WriteTests） | 已通过 |
| MON-UNIT-003 | 单元 | `MonitoringController#createAlert` | 无服务调用 | POST title 为 201 字符 | HTTP 400，且未调用服务 | 同上（WriteTests） | 已通过 |
| MON-UNIT-004 | 单元 | `MonitoringController#checkServiceHealth` | Mock 返回 `{status:healthy, score:100}` | POST 合法健康检查 JSON | HTTP 200，`code=200`，`message=success`，透传 Map 字段 | 同上（WriteTests） | 已通过 |
| MON-UNIT-005 | 单元 | `MonitoringController#checkServiceHealth` | 无服务调用 | POST `{}` | HTTP 400，且未调用服务 | 同上（WriteTests） | 已通过 |
| MON-UNIT-006 | 单元 | `MonitoringController#detectAnomaly` | Mock `detectAnomaly("cpu_usage", 90.0)` 返回异常 Map | POST `metricType=cpu_usage&threshold=90` | HTTP 200，`message=success`，按参数值调用服务 | 同上（WriteTests） | 已通过 |
| MON-UNIT-007 | 单元 | `MonitoringController#getAlertsByStatus` | Mock 返回 1 条告警 | GET `/alerts/status/pending` | HTTP 200，返回告警列表及 id/title，服务收到 `pending` | 同上（QueryTests） | 已通过 |
| MON-UNIT-008 | 单元 | `MonitoringController#getAlertById` | Mock 返回告警实体 | GET `/alerts/1` | HTTP 200，返回告警详情字段 | 同上（QueryTests） | 已通过 |
| MON-UNIT-009 | 单元 | `MonitoringController#getAlertStatistics` | Mock 返回 `{total:5, pending:2}` | GET `/alerts/statistics` | HTTP 200，返回统计 Map 字段 | 同上（QueryTests） | 已通过 |
| MON-UNIT-010 | 单元 | `MonitoringController#getAlertsByServiceName` | Mock 返回 1 条告警 | GET `/alerts/service/order-service` | HTTP 200，透传 serviceName 并返回列表 | 同上（QueryTests） | 已通过 |
| MON-UNIT-011 | 单元 | `MonitoringController#getAlertsByAlertLevel` | Mock 返回 1 条告警 | GET `/alerts/level/critical` | HTTP 200，透传 alertLevel 并返回列表 | 同上（QueryTests） | 已通过 |
| MON-UNIT-012 | 单元 | `MonitoringController#sendAlertNotification` | Mock 返回 true | POST `/alerts/1/notify` | HTTP 200，`message=通知发送成功`，`data=true` | 同上（ActionTests） | 已通过 |
| MON-UNIT-013 | 单元 | `MonitoringController#sendAlertNotification` | Mock 返回 false | POST `/alerts/1/notify` | HTTP 200，`message=通知发送失败`，`data=false` | 同上（ActionTests） | 已通过 |
| MON-UNIT-014 | 单元 | `MonitoringController#handleAlert` | Mock 返回 true | POST `/alerts/1/handle` 传 handlerId/handlerName/handleRemark/solution | HTTP 200，`message=处理成功`，`data=true`；服务收到全部参数 | 同上（ActionTests） | 已通过 |
| MON-UNIT-015 | 单元 | `MonitoringController#handleAlert` | Mock 返回 false | POST `/alerts/1/handle` 仅传 handlerId | HTTP 200，`message=处理失败`，`data=false` | 同上（ActionTests） | 已通过 |
| MON-UNIT-016 | 单元 | `MonitoringController#ignoreAlert` | Mock 返回 true | POST `/alerts/1/ignore` 传 handlerId/handlerName/handleRemark | HTTP 200，`message=忽略成功`，`data=true`；服务收到全部参数 | 同上（ActionTests） | 已通过 |
| MON-UNIT-017 | 单元 | `MonitoringController#ignoreAlert` | Mock 返回 false | POST `/alerts/1/ignore` 仅传 handlerId | HTTP 200，`message=忽略失败`，`data=false` | 同上（ActionTests） | 已通过 |
| MON-AUTO-001 | 自动化 | 全部 monitor 测试 | 后端 8080 可访问、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py monitor` | 生成 `tests-api/reports/modules/monitor.json` 与 `monitor.xml`，`36 tests, 0 failed, 0 errors, 0 skipped` | `tests-api/scripts/run_module.py` | 已通过 |
| MON-E2E-001 | E2E | 无独立页面 | 检查 `petshop-vue/src/api`、`views`、`router` | 检索 `/api/v1/monitoring`、`monitoring/alerts` 等引用 | 无前端路由/页面/API 引用，E2E 不适用（BI 告警页归 bi 模块） | 无（N/A） | N/A |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **Service 全部为 stub**：`MonitoringServiceImpl` 11 个方法返回固定空值（`0L`、`Map.of()`、`List.of()`、`null`、`false`），未访问 `MonitoringAlertMapper` 或数据库，未实现告警持久化、通知发送、处理/忽略状态流转与统计聚合。
2. **缺参/类型转换返回 500**：`/api/v1/monitoring/anomaly` 缺 `metricType`/`threshold` 或 `threshold` 非数字、`handle`/`ignore` 缺 `handlerId`、路径 `alertId` 非数字时返回 HTTP 500 统一错误信封（含 `Required request parameter` 或 `Failed to convert value`），期望 400。
3. **无角色权限限制**：11 个端点仅要求登录，未加 `@PreAuthorize`，管理员/商家/用户三种角色均可访问甚至创建告警（已由功能测试 MON-FUNC-006 记录）。
4. **错误方法与不存在路径返回 500**：`GET /api/v1/monitoring/alerts` 返回 500 `Request method 'GET' is not supported`（期望 405）；`GET /api/monitoring/alerts` 返回 500 `No static resource`（期望 404）。
5. **成功信封 message 语义**：除创建告警与动作接口外，查询/健康检查/异常检测均返回 `message=success`；动作失败（`notify/handle/ignore`）仍返回 HTTP 200、`code=200`、`success=true`，仅 `data=false` 与失败消息。
6. **无前端页面**：本模块未接入前端，现有 BI 告警页（`/admin/bi/alerts*`）调用的是 `/api/bi/alerts/**`，非本模块接口。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / 待办 |
| --- | --- | --- | --- |
| 接口 | 4 | 4 | 0（p0p1 27 条 + success 3 条，共 36 条 pytest） |
| 功能 | 6 | 6 | 0 |
| 单元 | 17 | 17 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 1 | 0 | 1（N/A，无前端页面） |
| 合计 | 29 | 28 | 1 |

> 状态更新日期：2026-12-27。Service 当前全部为 stub，功能断言以固定返回值、校验错误、缺参与角色矩阵为主；后续 Service 实现真实持久化后需增强数据链路用例。
