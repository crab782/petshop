# exception 模块详细测试用例

- 模块：`exception`（异常管理：异常记录、异常规则、异常审计日志、订单异常）
- 接口契约：`tests-api/contracts/modules/exception.yaml`（32 个端点，全部 `requires_login=是`）
- 控制器：`ExceptionController`（`/api/exception`）、`ExceptionRuleController`（`/api/exception/rule`）、`ExceptionAuditLogController`（`/api/exception/audit-log`）、`OrderExceptionController`（`/api/exception/order`）
- 前端路由：`/admin/exceptions/list|:id|statistics|rules|audit`（`petshop-vue/src/router/index.ts`）
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - 现有 p0p1（73 条）覆盖全部 32 个端点的未登录/无效 token/缺参，success（5 条）按控制器分组断言响应；本轮新增功能 6 条、单元 10 条、E2E 3 条。
  - 异常相关 Service（`ExceptionRecordServiceImpl`、`ExceptionRuleServiceImpl`、`ExceptionAuditLogServiceImpl`、`ExceptionHandlerServiceImpl`）多为 stub；`GlobalExceptionHandler` 与 `ExceptionProxyHandler` 两个 `@RestControllerAdvice` 并存。
  - 前端 `exception-management.ts` 调用 `/api/admin/exceptions/**`、`/api/admin/exception-rules`、`/api/admin/exception-audit-logs`，后端实际为 `/api/exception/**`；页面可打开但数据加载失败。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| EXC-API-001 | 接口 | 全部 32 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求；9 个带 body 的写接口空 body | 未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400（73 条） | `tests-api/tests/exception/test_exception_p0p1.py` | 已通过 |
| EXC-API-002 | 接口 | 审计日志、异常列表/详情/待处理/超时/统计/进度、规则查询、订单统计、我的异常、缺参 | 管理员/用户 token | 分组请求代表接口 | 空列表/空对象/固定消息（如详情 `异常记录不存在`、规则版本 `规则不存在`）；缺参 500（5 组） | `tests-api/tests/exception/test_exception_success.py` | 已通过 |
| EXC-FUNC-001 | 功能 | 审计日志 `/audit-log/list|{id}|sensitive|high-risk|statistics|export` | 三种角色已登录 | 管理员查询与导出；用户/商家访问 | 管理员全部 200；导出 `data=null`；用户/商家 403 `权限不足，无法访问该资源` | `tests-api/tests/exception/test_exception_functional.py` | 已通过 |
| EXC-FUNC-002 | 功能 | 异常/规则/订单异常角色矩阵 | 三种角色已登录 | 管理员、用户、商家分别访问列表/详情/统计/规则/进度/我的异常/启用规则 | 管理员 200；用户仅 progress 200（`data={}`）、my-exceptions 200；商家仅 order/statistics 200 与规则列表 403、my-exceptions 403；`rule/active` 用户/商家均 200 `[]`（缺陷） | 同上 | 已通过 |
| EXC-FUNC-003 | 功能 | `/assign`、`/close`、`/escalate`、`/resolve`、`/order/{id}/handle`、`/order/report`、`/order/{id}/compensate`、`/export` | 管理员已登录 | 带合法参数调用各写接口；关闭/升级不存在的 999；补偿不存在的 999；导出 ids | assign 业务码 500 `分配失败`；close 999 仍 `关闭成功`；escalate 999 成功 `data=null`；resolve/handle HTTP 500 空指针；report 业务码 500 `上报失败：...getSuccess()...`；compensate 999 业务码 500 `异常记录不存在`；export `data=null` | 同上 | 已通过 |
| EXC-FUNC-004 | 功能 | 规则 CRUD `/rule`、`/rule/{id}`、`/rule/{id}/versions`、`/rule/{id}/upgrade`、`/rule/list|active|ranking|statistics` | 管理员已登录 | 创建/更新/删除/详情/版本/升级/列表/统计 | 创建 `{}` 返回 200 `data=null`；更新业务码 500 `更新失败`；删除业务码 500 `删除失败`；详情 `data=null`；版本业务码 500 `规则不存在`；列表/启用/排名 `[]`、统计 `{}`；升级 `data=null` | 同上 | 已通过 |
| EXC-FUNC-005 | 功能 | `/list`、`/{id}`、`/pending`、`/overdue`、`/statistics`、`/{id}/progress`、`/audit-log/*` | 管理员已登录 | 查询列表、详情 1、待处理、超时、统计、进度、审计列表/敏感/高风险/统计/详情 | 列表 `PageResult`（list=[]、total=0、pageNum=1、pageSize=20）；详情业务码 500 `异常记录不存在`；其余空列表/空对象；审计详情 `data=null` | 同上 | 已通过 |
| EXC-FUNC-006 | 功能 | 7 个缺必填查询参数写接口、2 个导出接口、3 个前端路径 | 管理员已登录 | 缺参请求；导出传 `{}`；GET `/api/admin/exceptions`、`/api/admin/exception-rules`、`/api/admin/exception-audit-logs` | 缺参 HTTP 500 且消息含 `Required request parameter` 与参数名；导出传 `{}` 报 `JSON parse error`；前端路径 HTTP 500 `No static resource api/admin/...` | 同上 | 已通过 |
| EXC-UNIT-001 | 单元 | `ExceptionController#list` | Mock 返回 1 条记录 | 传 pageNum=2、pageSize=50 | 返回 PageResult，list 长度 1、total=1、pageNum=2、pageSize=50 | `src/test/java/com/petshop/controller/ExceptionControllerTest.java`（QueryTests） | 已通过 |
| EXC-UNIT-002 | 单元 | `ExceptionController#getDetail` | Mock 存在/不存在 | 查询 1 与 999 | 存在返回记录；不存在业务码 500 `异常记录不存在`、`data=null` | 同上 | 已通过 |
| EXC-UNIT-003 | 单元 | `ExceptionController#getStatistics` | Mock 统计 Map 与按等级/类型列表 | 传时间范围查询 | 返回 Map 含 `byLevel`、`byType` 且保留原 `total` | 同上 | 已通过 |
| EXC-UNIT-004 | 单元 | `ExceptionController#getProgress` | Mock 返回进度 Map | 查询 id=1 | 透传状态字段并调用服务 | 同上 | 已通过 |
| EXC-UNIT-005 | 单元 | `ExceptionController#export` | Mock 返回 byte[] | 导出 ids=[1,2]、format=csv | 服务收到相同参数，`data` 为字节数组 | 同上 | 已通过 |
| EXC-UNIT-006 | 单元 | `ExceptionController#assign` | Mock 返回 true/false | 连续调用 2 次 | 成功 `code=200` 消息 `分配成功`；失败 `code=500` 消息 `分配失败` | 同上（WriteTests） | 已通过 |
| EXC-UNIT-007 | 单元 | `ExceptionController#resolve` | Mock 返回成功/失败结果 | 分别调用 id=1、2 | 成功返回处理结果 `exceptionNo=EX-1`；失败 `code=500` 消息 `异常记录不存在` | 同上 | 已通过 |
| EXC-UNIT-008 | 单元 | `ExceptionController#close` | Mock 处理服务 | 关闭 id=1 | 调用 `close(1,"备注",9)`，返回 `code=200` 消息 `关闭成功`、`data=null` | 同上 | 已通过 |
| EXC-UNIT-009 | 单元 | `ExceptionController#escalate` | Mock 返回记录 | 升级 id=1 | 返回记录 `id=1`，调用 `escalate(1,"超时")` | 同上 | 已通过 |
| EXC-UNIT-010 | 单元 | 控制器写操作空结果行为 | Mock 服务 | 关键分支断言 | 10 条测试全部通过，覆盖查询 6 组 + 写操作 4 组 | 同上 | 已通过 |
| EXC-AUTO-001 | 自动化 | 全部 exception 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py exception` | 生成 `reports/modules/exception.{json,xml}`，`tests=84, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| EXC-E2E-001 | E2E | `/admin/login` → `/admin/exceptions/list` | 前端 5173、后端 8080 运行 | 登录管理员后进入异常列表页 | 主区域显示“异常搜索”、输入框“搜索标题、描述、错误码”与“异常列表” | `petshop-vue/tests/e2e/specs/exception.spec.ts` | 已通过（3 passed） |
| EXC-E2E-002 | E2E | `/admin/exceptions/rules` | 已登录管理员 | 进入异常规则页 | 主区域显示“异常规则配置”与按钮“新增规则” | 同上 | 已通过（3 passed） |
| EXC-E2E-003 | E2E | `/admin/exceptions/audit` | 已登录管理员 | 进入审计日志页 | 主区域显示“审计日志搜索”与“审计日志列表” | 同上 | 已通过（3 passed） |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **解决/处理/上报触发空指针**：`ExceptionHandlerServiceImpl.resolve` 与 `handleException` 返回 `null`，控制器直接调用 `result.getSuccess()`。`POST /api/exception/1/resolve`、`POST /api/exception/order/1/handle` 返回 HTTP 500 `Cannot invoke ... ExceptionHandleResult.getSuccess() because "result" is null`；`POST /api/exception/order/report` 返回 HTTP 200、业务码 500 `上报失败：...`。
2. **stub 写操作结果与实际不符**：`assign` 始终业务码 500 `分配失败` 但 HTTP 200；`close`/`escalate` 对不存在的 id=999 仍返回成功；规则创建 `{}` 返回成功 `data=null`；规则更新/删除失败消息却为 HTTP 200。
3. **缺参与格式错误返回 HTTP 500**：7 个写接口缺必填查询参数返回 HTTP 500（消息含 `Required request parameter '...'`，期望 400）；导出接口传 `{}` 报 `JSON parse error`，期望 400。
4. **前端 API 路径与后端不一致**：`exception-management.ts` 调用 `/api/admin/exceptions/**`、`/api/admin/exception-rules`、`/api/admin/exception-audit-logs`，后端实际映射为 `/api/exception/**`、`/api/exception/rule/**`、`/api/exception/audit-log/**`；访问前端路径返回 HTTP 500 `No static resource api/admin/...`，导致页面数据加载失败。
5. **角色限制遗漏**：`GET /api/exception/rule/active` 无 `@PreAuthorize`，用户与商家 token 均可返回 200 `[]`；`GET /api/exception/{id}/progress` 允许 USER，但控制器未校验异常归属，任意用户可查询任意异常进度。
6. **两个异常处理 Advice 并存**：`GlobalExceptionHandler` 与 `ExceptionProxyHandler` 同时处理通用异常，当前缺参/空指针响应消息来自 `GlobalExceptionHandler`（`An unexpected error occurred: ...`）；最新 `handling` 顺序未显式声明。
7. **Service 为 stub**：异常记录/规则/审计日志的列表、统计、导出、详情均返回空集合、空对象或 null；`ExceptionRecordServiceImpl` 的写方法返回 false。

已知限制：异常处理业务主链路（规则匹配、自动/人工/混合处理、补偿、通知）因 `ExceptionHandlerServiceImpl` 返回 null 无法端到端验证；单元测试为 Mockito 隔离测试，不启动 Spring 容器，因此 `@PreAuthorize` 与全局异常处理 Advice 的代理行为未在单测中验证。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / 待办 |
| --- | --- | --- | --- |
| 接口 | 2（73 + 5 条 pytest 用例） | 2 | 0 |
| 功能 | 6 | 6 | 0 |
| 单元 | 10（JUnit tests） | 10 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 3 | 3 | 0 |
| 合计 | 22 | 22 | 0 |

> 状态更新日期：2026-12-27。`run_module exception` 为 `84 tests, 0 failed, 0 errors, 0 skipped`；E2E `3 passed (3.0s)`。
