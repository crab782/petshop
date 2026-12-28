# market 模块详细测试用例

- 模块：`market`（服务市场/物流服务商）
- 接口契约：`tests-api/contracts/modules/market.yaml`（`endpoints: []`，0 个 HTTP 接口）
- 代码范围：`src/main/java/com/petshop/service/market/LogisticsProviderService.java` 与 `impl/LogisticsProviderServiceImpl.java`（15 个方法，均为 stub）；`entity/market/*`、`mapper/market/*` 为实体与 Mapper，无对应 Controller
- 前端路由：无独立 market 前端路由/页面（`/admin/marketing-*`、`/merchant/crm/marketing` 属 marketing 模块）
- 测试账号：不适用（无 HTTP 接口）
- 说明：
  - 本模块没有 HTTP 接口，接口级、功能级（跨接口）与 E2E 均不适用；`tests-api/tests/market/` 保留占位测试，结果为 `2 skipped`。
  - 本模块唯一可测逻辑为 `LogisticsProviderServiceImpl` 的 15 个 stub 方法，本轮新增 15 条 Java 单元测试验证其统一返回空成功响应。
  - 相关 HTTP 能力归属 `integration` 模块（如 `/api/logistics/providers`、`/api/v1/integration/**`）。

## 用例表

| ID | 类型 | 接口 / 类 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MKT-API-001 | 接口 | 全部 0 个契约端点 | — | 执行 `pytest tests/market` | 占位用例跳过 2 条（p0p1、success 各 1） | `tests-api/tests/market/test_market_p0p1.py`、`test_market_success.py` | 跳过（N/A：无 HTTP 接口） |
| MKT-FUNC-001 | 功能 | 物流服务商服务 | — | — | N/A：无 HTTP 接口，方法行为由下列单元测试覆盖 | — | N/A |
| MKT-UNIT-001 | 单元 | `LogisticsProviderServiceImpl#getProviderPage` | 直接实例化 Service | 传关键词/类型/状态/分页参数 | `code=200`、`success=true`、`data=null`、`message=null` | `src/test/java/com/petshop/market/LogisticsProviderServiceImplTest.java` | 已通过 |
| MKT-UNIT-002 | 单元 | `LogisticsProviderServiceImpl#getProviderDetail` | 同上 | 传 id=1 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-003 | 单元 | `LogisticsProviderServiceImpl#submitApplication` | 同上 | 传空实体 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-004 | 单元 | `LogisticsProviderServiceImpl#auditProvider` | 同上 | 传 id=1、状态 1、备注 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-005 | 单元 | `LogisticsProviderServiceImpl#updateProviderStatus` | 同上 | 传 id=1、状态 2 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-006 | 单元 | `LogisticsProviderServiceImpl#deleteProvider` | 同上 | 传 id=1 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-007 | 单元 | `LogisticsProviderServiceImpl#getAvailableProviders` | 同上 | 传类型 1、区域北京 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-008 | 单元 | `LogisticsProviderServiceImpl#autoAssignProvider` | 同上 | 传订单 1、地址、类型 1 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-009 | 单元 | `LogisticsProviderServiceImpl#calculateShippingFee` | 同上 | 传服务商 1、重量 1、目的地北京 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-010 | 单元 | `LogisticsProviderServiceImpl#getProviderStatistics` | 同上 | 传 id=1 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-011 | 单元 | `LogisticsProviderServiceImpl#getProviderRanking` | 同上 | 传排序 rating、limit=10 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-012 | 单元 | `LogisticsProviderServiceImpl#updateProviderRating` | 同上 | 传 id=1、评分 4.5 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-013 | 单元 | `LogisticsProviderServiceImpl#getColdChainProviders` | 同上 | 无参调用 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-014 | 单元 | `LogisticsProviderServiceImpl#getCodProviders` | 同上 | 无参调用 | 空成功响应 | 同上 | 已通过 |
| MKT-UNIT-015 | 单元 | `LogisticsProviderServiceImpl#compareProviders` | 同上 | 传 [1,2] | 空成功响应 | 同上 | 已通过 |
| MKT-AUTO-001 | 自动化 | 全部 market 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py market` | 生成 `reports/modules/market.{json,xml}`，`tests=2, failures=0, errors=0, skipped=2`（占位） | `tests-api/scripts/run_module.py` | 已通过 |
| MKT-E2E-001 | E2E | 前端页面 | — | — | N/A：无独立 market 前端路由/页面 | — | N/A |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **模块无 HTTP 接口**：`market` 契约 `endpoints: []`，仓库无 `market` 控制器；`entity/market/*` 与 `mapper/market/*` 未被 Controller 暴露。
2. **服务为 stub**：`LogisticsProviderServiceImpl` 15 个方法均直接 `return ApiResponse.success(null)`，且因命中 `ApiResponse.success(String message)` 重载，返回 `code=200, success=true, data=null, message=null`，未访问数据库、未实现任何物流商业务。
3. **相关能力位于 integration**：`/api/logistics/providers`、`/api/logistics/health` 等由 `LogisticsController` 提供，当前返回空列表（见 integration 模块用例）。

已知限制：本模块无 HTTP 接口，无法通过 pytest 做接口/功能级验证；单元测试只验证 stub 返回空成功响应，不验证数据库与业务逻辑（尚无实现）。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / N/A |
| --- | --- | --- | --- |
| 接口 | 1（占位，2 个 pytest 用例跳过） | 0 | 1 |
| 功能 | 1 | 0 | N/A（无 HTTP 接口） |
| 单元 | 15（JUnit tests） | 15 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 1 | 0 | N/A（无前端页面） |
| 合计 | 19 | 16 | 3（接口占位跳过、功能 N/A、E2E N/A） |

> 状态更新日期：2026-12-27。单元测试 15 tests、0 失败；`run_module market` 为 `2 tests, 0 failed, 0 errors, 2 skipped`。
