# finance（金融管理）模块详细测试用例

- 模块：`finance`（平台金融：保险、分期、商家贷款、信用评估、催收记录）
- 接口契约：`tests-api/contracts/modules/finance.yaml`（119 个端点）
- 控制器：`PlatformFinanceController`（`/api/admin/finance`）、`CollectionRecordController`、`CreditAssessmentController`、`InstallmentOrderController`、`InstallmentCallbackController`、`InsurancePolicyController`、`InsuranceClaimController`、`InsuranceCallbackController`、`InsuranceProductController`、`MerchantLoanController`
- 前端路由：`/admin/finance/overview|insurance-products|installment-plans|merchant-loan-products|loan-audit|claim-audit|risk-dashboard|collection`（`petshop-vue/src/router/modules/finance-admin-new.ts`）
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - 现有 p0p1（258 条）覆盖全部 119 个端点的未登录/无效 token/缺参，success（5 条）按控制器分组断言响应；本轮新增功能 6 条、单元 10 条、E2E 2 条。
  - 金融多数 Service 为 stub（返回固定 0、空列表或空壳实体）；部分接口无 `@PreAuthorize`，催收与分期查询存在 NPE。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| FIN-API-001 | 接口 | 全部 119 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400（258 条） | `tests-api/tests/finance/test_finance_p0p1.py` | 已通过 |
| FIN-API-002 | 接口 | 登录、信用评分未登录、概览、管理员接口组、用户接口组 | 未登录 / 管理员 / 用户 token | 分组请求代表接口 | 登录 200；my-score 业务码 401；概览与管理员接口 200；用户接口空列表/空壳；my-score 用户 200 业务码 401（5 条） | `tests-api/tests/finance/test_finance_success.py` | 已通过 |
| FIN-FUNC-001 | 功能 | 平台金融 11 个只读接口 | 管理员、用户、商家已登录 | 三种角色分别 GET 概览/保险统计/分期统计/贷款统计/风险统计/产品列表/申请列表/理赔列表/高风险用户 | 三种角色全部 200 `success=true`（无 `@PreAuthorize`，缺陷）；overview 含 `insurance/installment/loan/risk`；risk/stats `byCreditLevel` 10 项、`byRiskLevel` 4 项、`collection{pending,inProgress,completed}` | `tests-api/tests/finance/test_finance_functional.py::test_admin_finance_reads_open_to_all_logged_roles` | 已通过 |
| FIN-FUNC-002 | 功能 | 催收记录 `/api/finance/collection/records|statistics|record/1` | 管理员、用户、商家已登录 | 分别查询列表、统计、详情 | 管理员列表/统计 HTTP 500 `An unexpected error occurred: ...`；用户/商家 403 `权限不足，无法访问该资源`；详情无角色限制三角色均为 200 空壳 `id=1, loanType=null` | `tests-api/tests/finance/test_finance_functional.py::test_collection_role_guard_npe_and_detail` | 已通过 |
| FIN-FUNC-003 | 功能 | 信用评分 `/api/finance/credit/*` | 三种角色已登录 | my-score；管理员统计/等级/风险/低分名单；用户/商家访问受限接口；calculate-score、level-info、评估详情与用户/商家评估列表 | my-score 所有角色 HTTP 200 业务码 401 `未登录`；管理员统计 `totalAssessments=0` 且含 `levelCounts`；用户/商家对 statistics/level/risk/score-below 均 403；calculate-score 200 `data=600`；level-info?score=720 得 `{creditScore:720, creditLevel:"BBB", riskLevel:"low"}`；缺 score 500；`/credit/1` 业务码 404 `评估记录不存在`；user/1、merchant/1 200 `[]` | `tests-api/tests/finance/test_finance_functional.py::test_credit_score_bug_and_role_guards` | 已通过 |
| FIN-FUNC-004 | 功能 | 分期 `/api/finance/installment/*` | 管理员、用户已登录 | 方案列表缺 amount；amount=1000；方案详情 1；calculate 缺 planId；order/my 与 repayments/pending；order/1 | 缺 amount 500；`amount=1000` 200 `[]`；详情 200 空壳 `id=1,name=null`；缺 planId 500；order/my 与 repayments/pending 500 消息含 `Date.before`；order/1 HTTP 404 空响应体 | `tests-api/tests/finance/test_finance_functional.py::test_installment_and_repayment_behaviour` | 已通过 |
| FIN-FUNC-005 | 功能 | 保险 `/api/finance/insurance/*` | 管理员、用户已登录 | 产品列表/详情；my 保单/理赔缺 userId 与带 userId；保单/理赔详情不存在；policy 列表与 expiring | 产品列表 `records` 数组、`size=10`；详情 200 空壳 `id=1,name=null`；my 缺 userId 500、带 userId 分别 `records=[]` / `content=[]`；`/policy/1` 业务码 404 `保单不存在`；`/claim/1` 业务码 404 `理赔申请不存在`；`/policy` 200 `records=[]`；`/policy/expiring` 200 `[]` | `tests-api/tests/finance/test_finance_functional.py::test_insurance_products_policy_claim_behaviour` | 已通过 |
| FIN-FUNC-006 | 功能 | 商家贷款与平台写接口 | 管理员、用户、商家已登录 | 贷款产品列表/详情；applications、repayments、loans/stats；products/available 缺 period；平台审批/驳回缺 reviewerId；三类状态更新传 status=bogus | 产品列表三角色 200 与详情 200 `id=1`；applications/repayments/stats 管理员 500 `For input string: "admin"`、商家 500 `For input string: "13912340001"`；available 缺 period 500；approve/reject 缺 reviewerId 500；状态更新非法值 HTTP 400 code=400 `无效的状态值` | `tests-api/tests/finance/test_finance_functional.py::test_merchant_loan_and_admin_write_validation` | 已通过 |
| FIN-UNIT-001 | 单元 | `PlatformFinanceController#getFinanceOverview` | Mock 统计服务计数 | 调用概览接口 | HTTP 200；`insurance.totalPolicies=2`、`pendingClaims=1`；`installment.overdueRate=25.0`；`risk.avgCreditScore=650`、`highRiskCount=1` | `src/test/java/com/petshop/finance/controller/PlatformFinanceControllerTest.java`（QueryStatsTests） | 已通过 |
| FIN-UNIT-002 | 单元 | `PlatformFinanceController#getInsuranceStats` | 无 | 调用保险统计 | `byType` 4 项、`byStatus` 4 项、`monthlyTrend` 12 项 | 同上 | 已通过 |
| FIN-UNIT-003 | 单元 | `PlatformFinanceController#getMerchantLoanStats` | Mock 贷款产品列表 | 调用贷款统计 | 按产品展开 `byProduct`，返回状态统计与趋势 | 同上 | 已通过 |
| FIN-UNIT-004 | 单元 | `PlatformFinanceController#getInstallmentStats` | Mock 分期订单服务 | 调用分期统计 | 返回固定统计维度与数值 | 同上 | 已通过 |
| FIN-UNIT-005 | 单元 | `PlatformFinanceController#getRiskStats` | Mock 信用评估/催收统计 | 调用风险统计 | 返回 `byCreditLevel`/`byRiskLevel`/`collection` 结构 | 同上 | 已通过 |
| FIN-UNIT-006 | 单元 | 其余统计查询分支 | Mock 服务 | 关键分支断言 | 查询组 6 条测试全部通过 | 同上 | 已通过 |
| FIN-UNIT-007 | 单元 | 平台审批/驳回写接口 | Mock 服务 | 调用 approve/reject | 透传参数并返回成功信封 | 同上（WriteTests） | 已通过 |
| FIN-UNIT-008 | 单元 | 平台状态更新写接口 | Mock 服务 | 调用三类状态更新 | 透传状态与参数并返回成功信封 | 同上 | 已通过 |
| FIN-UNIT-009 | 单元 | 平台产品/申请写操作 | Mock 服务 | 关键写分支断言 | 返回 `code=200` 与预期消息 | 同上 | 已通过 |
| FIN-UNIT-010 | 单元 | 控制器写操作异常/缺参分支 | Mock 服务 | 写操作 4 条测试汇总 | 写组 4 条测试全部通过（总计 10 tests） | 同上 | 已通过 |
| FIN-AUTO-001 | 自动化 | 全部 finance 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py finance` | 生成 `reports/modules/finance.{json,xml}`，`tests=269, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| FIN-E2E-001 | E2E | `/admin/login` → `/admin/finance/overview` | 前端 5173、后端 8080 运行 | 管理员登录后进入金融概览页 | 主区域显示“金融管理概览”“快捷操作”与按钮“保险产品管理” | `petshop-vue/tests/e2e/specs/finance.spec.ts` | 已通过（2 passed） |
| FIN-E2E-002 | E2E | `/admin/finance/insurance-products` | 已登录管理员 | 进入保险产品管理页 | 主区域显示“保险产品管理”、搜索框 placeholder“请输入产品名称”与“产品列表” | 同上 | 已通过（2 passed） |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **平台金融接口无角色限制**：`/api/admin/finance/**` 全部无 `@PreAuthorize`，用户与商家 token 均可访问概览、统计、产品/申请/理赔列表等只读接口并返回 200。
2. **催收列表/统计空指针**：管理员访问 `/api/finance/collection/records` 与 `/api/finance/collection/statistics` 返回 HTTP 500，消息以 `An unexpected error occurred:` 开头（逾期金额 null 触发空指针）；`/api/finance/collection/record/1` 无角色限制，任意角色返回空壳实体。
3. **信用评分 my-score 恒返回未登录**：所有已登录角色访问 `/api/finance/credit/my-score` 均返回 HTTP 200、业务码 401 `未登录`。
4. **分期订单/待还日期空指针**：`/api/finance/installment/order/my` 与 `/api/finance/installment/repayments/pending` 返回 500，消息含 `Date.before`；`/api/finance/installment/order/1` 返回 HTTP 404 空响应体。
5. **商家贷款查询用户名解析失败**：`/api/finance/merchant-loan/applications`、`repayments`、`loans/stats` 将 JWT 用户名按数字解析，管理员报 `For input string: "admin"`、商家报 `For input string: "13912340001"`，均 HTTP 500。
6. **缺必填参数返回 HTTP 500**：分期方案缺 `amount`、计算缺 `planId`、保险 my 接口缺 `userId`、贷款 available 缺 `period`、审批/驳回缺 `reviewerId` 等均返回 HTTP 500（期望 400）。
7. **保险产品列表/详情与保单/理赔 my 结构不统一**：产品列表返回 `records`/`size`，my 保单返回 `records=[]`，my 理赔返回 `content=[]`；详情返回空壳实体。
8. **Service 多为 stub**：统计与列表返回固定 0、空集合或空壳实体，无法验证真实金融业务数据流。

已知限制：金融业务主链路（授信计算、分期还款、保险理赔审核、贷款放款与催收）因 Service 为 stub 无法端到端验证；单元测试为 Mockito 隔离测试，不启动 Spring 容器，`@PreAuthorize` 与全局异常处理未在单测中验证。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / 待办 |
| --- | --- | --- | --- |
| 接口 | 2（258 + 5 条 pytest 用例） | 2 | 0 |
| 功能 | 6 | 6 | 0 |
| 单元 | 10（JUnit tests） | 10 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 2 | 2 | 0 |
| 合计 | 21 | 21 | 0 |

> 状态更新日期：2026-12-27。`run_module finance` 为 `269 tests, 0 failed, 0 errors, 0 skipped`；E2E `2 passed (2.8s)`。
