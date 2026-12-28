# workflow（工作流）模块详细测试用例

- 模块：`workflow`（流程定义、实例、任务、审批）
- 接口契约：`tests-api/contracts/modules/workflow.yaml`（32 个端点）
- 控制器：`WorkflowController`（`/api/workflow`）、`ApprovalWorkflowController`（`/api/v1/approvals`）
- 前端路由：`/admin/workflow/definitions`（流程定义管理）
- 测试账号：管理员 `admin / 123456`
- 说明：
  - p0p1（76 passed）覆盖全部契约端点；本轮新增 functional 6 条、单元 2 条、E2E 1 条。
  - 流程定义/实例/任务在无数据时返回空列表；审批 pending/pending-count 返回空/0；审批详情不存在返回 200/404。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| WF-API-001 | 接口 | 全部 32 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400（76 passed） | `tests-api/tests/workflow/test_workflow_p0p1.py` | 已通过 |
| WF-FUNC-001 | 功能 | 流程定义列表 | 管理员已登录 | GET /api/workflow/definitions | 200 success，data=[] | `tests-api/tests/workflow/test_workflow_functional.py` | 已通过 |
| WF-FUNC-002 | 功能 | 流程实例列表 | 管理员已登录 | GET /api/workflow/instances | 200 success | 同上 | 已通过 |
| WF-FUNC-003 | 功能 | 我的任务 | 管理员已登录 | GET /api/workflow/tasks/my | 200 success | 同上 | 已通过 |
| WF-FUNC-004 | 功能 | 待审批列表 | 管理员已登录 | GET /api/v1/approvals/pending/1 | 200 success，data=[] | 同上 | 已通过 |
| WF-FUNC-005 | 功能 | 待审批数量 | 管理员已登录 | GET /api/v1/approvals/pending-count/1 | 200 success | 同上 | 已通过 |
| WF-FUNC-006 | 功能 | 审批详情不存在 | 管理员已登录 | GET /api/v1/approvals/999 | 200/404 | 同上 | 已通过 |
| WF-UNIT-001 | 单元 | WorkflowController | Mock WorkflowService | listProcessDefinitions | 委托服务并返回空列表 | `src/test/java/com/petshop/workflow/WorkflowControllersTest.java` | 已通过 |
| WF-UNIT-002 | 单元 | WorkflowController | Mock WorkflowService | suspendProcessDefinition | 返回 success | 同上 | 已通过 |
| WF-AUTO-001 | 自动化 | 全部 workflow 测试 | 后端 8080 运行 | `python3 scripts/run_module.py workflow` | `tests=82, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| WF-E2E-001 | E2E | `/admin/workflow/definitions` | admin 登录 | 打开流程定义管理页 | 显示“流程定义管理” | `petshop-vue/tests/e2e/specs/workflow.spec.ts` | 已通过 |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **审批详情不存在时 HTTP 状态不稳定**：返回 200 业务码失败或 404。
2. **WorkflowController 使用 @RequiredArgsConstructor**：单元测试通过构造器注入 mock，但真实环境依赖 Spring Security `@AuthenticationPrincipal`。
3. **BPMN 导出/部署未在功能测试中验证**：仅列表/实例/任务冒烟。

已知限制：workflow 控制器数量多，单元测试仅覆盖 `WorkflowController` 2 个方法；E2E 仅覆盖 1 个页面。
PY