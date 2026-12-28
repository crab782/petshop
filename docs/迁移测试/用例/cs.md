# 客服模块（cs）详细测试用例

- 模块：`cs`（智能客服 Chatbot、投诉升级 ComplaintEscalation、客服工作台 CustomerServiceWorkbench、工单 Ticket）
- 接口契约：`tests-api/contracts/modules/cs.yaml`，共 42 个端点（`/api/v1/tickets/**` 11、`/api/v1/complaints/**` 9、`/api/v1/workbench/**` 15、`/api/v1/chatbot/**` 7）
- 前端路由：无直接对应路由；`petshop-vue/src/api` 与 `src/views` 中未发现调用上述 `/api/v1/**` 接口（管理后台 `/admin/crm/service/tickets` 属于 CRM 模块，调用 CRM 接口）
- 测试账号：用户 `13412340001 / 123456`
- 说明：
  - 四个控制器的 Service 层大多为 stub（返回 `null`、空列表、`false`、`0` 或固定消息）；`ChatbotController` / `TicketController` 的当前用户 ID 硬编码为 `1L`。
  - 接口级验证由 p0p1（未登录/无效 token/缺参）与 7 条 success 手工用例组成，覆盖全部 42 个端点，无跳过。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CS-API-001 | 接口 | 全部 42 个端点 | 未登录 | 依次请求端点 | 返回 401/403，不返回业务数据 | `tests-api/tests/cs/test_cs_p0p1.py` | 已通过 |
| CS-API-002 | 接口 | 全部 42 个端点 | 无效 token | 携带无效 token 请求 | 返回 401/403 | `tests-api/tests/cs/test_cs_p0p1.py` | 已通过 |
| CS-API-003 | 接口 | 带必填参数的端点 | 用户 token | 不传必填参数请求 | 返回 HTTP >= 400 | `tests-api/tests/cs/test_cs_p0p1.py` | 已通过 |
| CS-API-004 | 接口 | 4 个控制器代表接口 | 用户 token | 请求对话、投诉、工作台、工单接口 | 按真实响应断言信封、数据、错误消息与业务码 | `tests-api/tests/cs/test_cs_success.py` | 已通过（7 条） |
| CS-FUNC-001 | 功能 | `/api/v1/chatbot/chat`、`/detect-intent`、`/history`、`/suggestions`、`/stats` | 用户已登录 | 空问题对话、有效问题对话、空问题检测意图、有效问题检测意图、查询历史/建议/统计 | 空问题对话 HTTP 400 `Validation failed`；有效对话 200 `data=null`；空问题检测意图 HTTP 200 业务码 400 `问题不能为空`；有效检测返回 `question` 与 `intent` 字段；历史/建议为数组、统计为对象 | `tests-api/tests/cs/test_cs_functional.py::test_chatbot_validation_chat_and_intent` | 已通过 |
| CS-FUNC-002 | 功能 | `/api/v1/chatbot/feedback`、`/escalate` | 用户已登录 | 提交完整反馈、提交空反馈、空 body 转人工 | 完整反馈消息 `感谢您的反馈` 且 `data=true`；空反馈 HTTP 500 失败信封；转人工消息 `已为您转接人工客服` 且 `data=null` | `tests-api/tests/cs/test_cs_functional.py::test_chatbot_feedback_and_escalate_messages` | 已通过 |
| CS-FUNC-003 | 功能 | `/api/v1/tickets/**` | 用户已登录 | 查询列表/详情/统计、空标题创建、标题创建、无 assignee 分配、空 status 更新状态、正常更新状态、更新、删除 | 列表为数组、详情 null、统计含 5 个整数字段；空标题创建 400；有效创建消息 `创建工单成功` 且 `data=0`；无 assignee 分配 400；空 status 返回 HTTP 200 业务码 400 `状态不能为空`；其余写操作返回固定成功消息与 `data=false` | `tests-api/tests/cs/test_cs_functional.py::test_tickets_queries_validation_and_stub_mutations` | 已通过 |
| CS-FUNC-004 | 功能 | `/api/v1/complaints/**` | 用户已登录 | 空/缺字段/完整升级请求、检查投诉 999、查询列表/详情、审批、通知、超时检查、查询升级次数、请求契约路径 `escalation-count/1` | 校验失败 HTTP 400 `Validation failed`；完整升级消息 `投诉升级成功`；检查消息 `投诉暂不满足升级条件`；列表为数组；详情 HTTP 200 业务码 404 `升级记录不存在`；审批消息 `升级已批准` 且 `data=false`；通知 `通知发送成功`；超时 `超时检查完成`；`/1/escalation-count` 返回 0；契约路径 `escalation-count/1` 返回 HTTP 500 `No static resource` | `tests-api/tests/cs/test_cs_functional.py::test_complaint_escalation_flow_and_path_mismatch` | 已通过 |
| CS-FUNC-005 | 功能 | `/api/v1/workbench/**` 查询接口 | 用户已登录 | 查询待处理/等待中/按客服/用户/商家会话、会话详情、活跃数、统计 | 会话列表均为数组；详情 `data=null`；活跃数 0；统计为对象 | `tests-api/tests/cs/test_cs_functional.py::test_workbench_sessions_queries` | 已通过 |
| CS-FUNC-006 | 功能 | `/api/v1/workbench/**` 写接口 | 用户已登录 | 空/缺密码登录、正常登录、分配/接手/记录通话/质检/关闭/转接、各接口缺必填查询参数 | 登录校验失败 400；正常登录消息 `登录成功` 且 `data={}`；分配/接手/记录/质检/关闭/转接均 HTTP 200 `success=true`、消息为 `分配失败`/`接手失败`/`记录失败`/`质检失败`/`关闭失败`/`转接失败` 且 `data=false`；缺必填查询参数返回 HTTP 500 `Required request parameter ...` | `tests-api/tests/cs/test_cs_functional.py::test_workbench_writes_and_missing_query_params` | 已通过 |
| CS-UNIT-001 | 单元 | `ChatbotController#chat` | Mock `ChatbotService.chat` | 请求缺少 `userId` | 服务收到的请求 `userId` 被补为 `1L`，问题保持不变；返回 HTTP 200 与服务响应 | `src/test/java/com/petshop/controller/api/ChatbotControllerTest.java`（ChatTests） | 已通过 |
| CS-UNIT-002 | 单元 | `ChatbotController#escalateToHuman` | Mock 服务返回响应 | 空 body 转人工 | 服务收到的 sessionId 非空（自动生成），消息 `已为您转接人工客服` | 同上（ChatTests） | 已通过 |
| CS-UNIT-003 | 单元 | `ChatbotController#detectIntent` | — | 问题为空白字符串 | HTTP 200，`code=400`，消息 `问题不能为空` | 同上（IntentAndFeedbackTests） | 已通过 |
| CS-UNIT-004 | 单元 | `ChatbotController#detectIntent` | Mock `detectIntent` 返回 `REFUND` | 问题 `怎么退款` | `code=200`，`data.intent=REFUND`，`data.question=怎么退款` | 同上（IntentAndFeedbackTests） | 已通过 |
| CS-UNIT-005 | 单元 | `ChatbotController#submitFeedback` | Mock 服务 | 提交 logId=3、feedback=ok、rating=5 | 调用 `saveFeedback(3L,"ok",5)`，消息 `感谢您的反馈`，`data=true` | 同上（IntentAndFeedbackTests） | 已通过 |
| CS-UNIT-006 | 单元 | `ChatbotController#getChatStats` | Mock 返回 3 条日志（2 条 REFUND、1 条 TICKET，评分 5/3/null，1 条转人工） | 请求统计 | `totalConversations=3`，`escalatedCount=1`，意图分布 `REFUND=2`，`averageRating=4.0` | 同上（StatsTests） | 已通过 |
| CS-UNIT-007 | 单元 | `ChatbotController#getChatStats` | Mock 返回空日志 | 请求统计 | `totalConversations=0`，`averageRating=0.0` | 同上（StatsTests） | 已通过 |
| CS-UNIT-008 | 单元 | `ChatbotController#getSuggestions` | Mock 返回 `["如何退款"]` | 请求建议 | 返回该列表，服务被调用 | 同上（StatsTests） | 已通过 |
| CS-AUTO-001 | 自动化 | 全部 cs 测试 | 后端 8080 可访问、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py cs` | 生成 `tests-api/reports/modules/cs.json` 与 `cs.xml`，`tests=110, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| CS-E2E-001 | E2E | — | — | 查找前端调用 `/api/v1/chatbot`、`/api/v1/tickets`、`/api/v1/workbench`、`/api/v1/complaints` 的页面 | 前端无对应路由/API 调用，E2E 不适用 | — | N/A |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **契约路径与实现不一致**：契约 `GET /api/v1/complaints/escalation-count/1` 返回 HTTP 500 `No static resource`；实际实现路径为 `GET /api/v1/complaints/1/escalation-count`（返回 0）。
2. **缺参返回 500**：`POST /api/v1/chatbot/feedback` 缺少 `logId` 时空指针异常返回 HTTP 500；工作台 `assign` / `take-over` / `record-call` / `close` / `transfer` 缺少必填查询参数返回 HTTP 500，期望为 400。
3. **失败写操作仍为成功信封**：工作台分配/接手/记录/质检/关闭/转接对不存在会话返回 HTTP 200、`code=200`、`success=true`，仅消息为 `分配失败` 等且 `data=false`。
4. **业务码与 HTTP 不一致**：`PUT /api/v1/tickets/{id}/status` 空 status、`POST /api/v1/chatbot/detect-intent` 空问题均返回 HTTP 200、业务码 400。
5. **Service 为 stub**：对话回复、意图检测（返回字段存在但值为 `null`）、工单创建（返回 0）、工单详情（null）均为占位实现；控制器当前用户/商家 ID 硬编码为 `1L`，未从登录态读取。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / 待办 |
| --- | --- | --- | --- |
| 接口 | 4 | 4 | 0（覆盖 42 端点，含 7 条 success 分组） |
| 功能 | 6 | 6 | 0 |
| 单元 | 8 | 8 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 1 | 0 | 1（N/A：前端无对应页面） |
| 合计 | 20 | 19 | 1（E2E N/A） |

> 状态更新日期：2026-12-27。CS 接口均已有 p0p1 + success 覆盖，功能/单元已补齐；Service 为 stub，业务级行为有限。
