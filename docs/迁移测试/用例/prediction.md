# prediction（预测决策）模块详细测试用例

- 模块：`prediction`（库存补货预测、医疗资源需求预测、供需匹配分析、补货建议、库存预测、预测刷新/详情/准确率）
- 接口契约：`tests-api/contracts/modules/prediction.yaml`（8 个端点）
- 控制器：`PredictionController`（`/api/v1/predictions`）、`BiPredictionController`、`AnalyticsPredictionController`
- 前端路由：`/admin/bi/predictions`（预测分析）
- 测试账号：管理员 `admin / 123456`
- 说明：
  - p0p1（20 passed）覆盖全部 8 个端点；success 1 条；本轮新增 functional 6 条、单元 3 条、E2E 1 条。
  - 预测概览/建议在无数据时返回空列表；缺必填参数（如 predictionType）返回 HTTP 500（期望 400）；`GET /prediction/{id}/accuracy` 方法不匹配返回 500。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PRED-API-001 | 接口 | 全部 8 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400（20 passed） | `tests-api/tests/prediction/test_prediction_p0p1.py` | 已通过 |
| PRED-API-002 | 接口 | prediction 代表接口 | 管理员已登录 | 分组请求代表接口 | 按真实行为断言（1 passed） | `tests-api/tests/prediction/test_prediction_success.py` | 已通过 |
| PRED-FUNC-001 | 功能 | 补货建议 | 管理员已登录 | GET /api/v1/predictions/replenishment-suggestions/1 | 200 success，data=[] | `tests-api/tests/prediction/test_prediction_functional.py` | 已通过 |
| PRED-FUNC-002 | 功能 | 库存预测 | 管理员已登录 | GET /api/v1/predictions/inventory-predictions/1 | 200 success，data=[] | 同上 | 已通过 |
| PRED-FUNC-003 | 功能 | 刷新预测 | 管理员已登录 | POST /api/v1/predictions/refresh/1 | 200 `预测数据刷新成功` | 同上 | 已通过 |
| PRED-FUNC-004 | 功能 | 库存预测缺参 | 管理员已登录 | POST /api/v1/predictions/inventory {} | 400 | 同上 | 已通过 |
| PRED-FUNC-005 | 功能 | 预测详情缺 predictionType | 管理员已登录 | GET /api/v1/predictions/prediction/1 | 500，含 Required request parameter | 同上 | 已通过 |
| PRED-FUNC-006 | 功能 | 更新准确率缺参 | 管理员已登录 | PUT /api/v1/predictions/prediction/1/accuracy | 400/500 | 同上 | 已通过 |
| PRED-UNIT-001 | 单元 | PredictionController | Mock PredictionService | getReplenishmentSuggestions | 返回 success，空列表 | `src/test/java/com/petshop/prediction/PredictionControllersTest.java` | 已通过 |
| PRED-UNIT-002 | 单元 | PredictionController | Mock PredictionService | getInventoryPredictions | 返回 success，空列表 | 同上 | 已通过 |
| PRED-UNIT-003 | 单元 | PredictionController | Mock PredictionService | refreshPredictions | 返回 success `预测数据刷新成功` | 同上 | 已通过 |
| PRED-AUTO-001 | 自动化 | 全部 prediction 测试 | 后端 8080 运行 | `python3 scripts/run_module.py prediction` | `tests=27, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| PRED-E2E-001 | E2E | `/admin/bi/predictions` | admin 登录 | 打开预测分析页 | 显示“预测分析” | `petshop-vue/tests/e2e/specs/prediction.spec.ts` | 已通过 |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **缺必填参数返回 500**：`/api/v1/predictions/prediction/{id}` 缺 `predictionType` 返回 500（期望 400）。
2. **方法不匹配返回 500**：`GET /prediction/{id}/accuracy` 返回 500 `Request method 'GET' is not supported`。
3. **BiPrediction / AnalyticsPrediction 控制器存在但未纳入本模块契约**：`/api/bi/...` 路径 500 `No static resource`。
4. **PredictionService 大量空数据返回**：补货建议/库存预测返回空列表。

已知限制：prediction 仅 8 个契约端点；单元测试仅覆盖 `PredictionController`；E2E 仅覆盖 1 个页面。
