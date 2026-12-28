# scheduled-tasks（定时任务）模块详细测试用例

- 模块：`scheduled-tasks`
- 接口契约：`tests-api/contracts/modules/scheduled-tasks.yaml`（`endpoints: []`，0 个 HTTP 接口）
- 代码范围：无对应 Controller；仓库中存在 `@Scheduled` 方法（如 `BiPushSchedule`、`DataSyncHandler`、`TierCalculationTask` 等），但未暴露 HTTP 接口
- 前端路由：无
- 测试账号：不适用
- 说明：
  - 本模块没有 HTTP 接口，接口级、功能级（跨接口）与 E2E 均不适用；`tests-api/tests/scheduled-tasks/` 保留占位测试，结果为 `1 skipped`。
  - 无独立 Java Service 可单元测试，定时任务逻辑分散在各模块。

## 用例表

| ID | 类型 | 接口 / 类 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ST-API-001 | 接口 | 全部 0 个契约端点 | — | 执行 `pytest tests/scheduled-tasks` | 占位用例跳过 1 条 | `tests-api/tests/scheduled-tasks/test_scheduled_tasks_p0p1.py` | 跳过（N/A：无 HTTP 接口） |
| ST-FUNC-001 | 功能 | — | — | — | N/A：无 HTTP 接口 | — | N/A |
| ST-UNIT-001 | 单元 | — | — | — | N/A：无独立 Service | — | N/A |
| ST-AUTO-001 | 自动化 | 全部 scheduled-tasks 测试 | 后端 8080 运行 | 执行 `python3 scripts/run_module.py scheduled-tasks` | 占位 skip | `tests-api/scripts/run_module.py` | 已通过（N/A） |
| ST-E2E-001 | E2E | 前端页面 | — | — | N/A：无前端页面 | — | N/A |

## 已知缺陷与观察

1. **模块无 HTTP 接口**：契约 `endpoints: []`，仓库无 `scheduled-tasks` 控制器。
2. **定时任务逻辑分散**：`@Scheduled` 方法分布在 bi、integration、merchant 等模块，未统一管理。

已知限制：无 HTTP 接口，无独立前端页面，无单元测试。
PY