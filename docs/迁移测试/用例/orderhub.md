# 订单中心/托管（orderhub）模块详细测试用例

- 模块：`orderhub`（订单中心/托管账户）
- 接口契约：`tests-api/contracts/modules/orderhub.yaml`，共 6 个端点（`/api/escrow/**`）
- 后端控制器：`src/main/java/com/petshop/controller/api/EscrowController.java`
- 服务实现：`src/main/java/com/petshop/orderhub/service/impl/EscrowAccountServiceImpl.java`
- Mapper/XML：`src/main/java/com/petshop/orderhub/mapper/{EscrowAccountMapper,EscrowTransactionMapper}.java`、`src/main/resources/mapper/orderhub/Escrow*Mapper.xml`
- 前端路由：无。`petshop-vue/src` 中未发现 `/api/escrow`、escrow 或托管账户相关路由/页面/API 引用（订单、财务、ERP 页面分别归属 core/erp/finance），E2E 不适用。
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - 6 个端点全部为 `requires_login=True`、无 `@PreAuthorize`，仅要求登录。
  - `EscrowController` 将 JWT `UserDetails#getUsername()` 直接 `Integer.parseInt`，管理员主体 `admin` 非数字、商家/用户 11 位手机号超出 Integer 范围，导致全部已登录请求在进入 Service 前返回 HTTP 500 `For input string: "<username>"`。
  - `test_orderhub_p0p1.py`（15 条）+ `test_orderhub_success.py`（4 条）+ `test_orderhub_functional.py`（6 条）共 25 条 pytest；Java 单测 `EscrowControllerTest`（16 条）+ `EscrowAccountServiceImplTest`（17 条）共 33 条。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OHUB-API-001 | 接口 | 全部 6 个端点 | 未登录 | 逐个请求 6 个端点 | 返回 401/403/404（实测 401 统一信封） | `tests-api/tests/orderhub/test_orderhub_p0p1.py::test_unauthenticated_access` | 已通过（6 条） |
| OHUB-API-002 | 接口 | 全部 6 个端点 | 无效 token | 携带 `invalid.token.value` 逐个请求 | 返回 401/403/404（实测 401 统一信封） | `tests-api/tests/orderhub/test_orderhub_p0p1.py::test_invalid_token` | 已通过（6 条） |
| OHUB-API-003 | 接口 | 3 个 POST 动作端点（契约 `has_required=True`） | 管理员 token | 以 `{}` 请求 `/orders/1/confirm-receipt|confirm-completion|confirm-delivery` | 返回 HTTP >= 400（当前 500 用户名解析错误） | `tests-api/tests/orderhub/test_orderhub_p0p1.py::test_missing_required_params` | 已通过（3 条） |
| OHUB-FUNC-001 | 功能 | 全部 6 个端点 | 匿名与无效 token | 分别以无 token、`Bearer invalid.token.value` 请求全部端点 | 全部 HTTP 401、`code=401`、`success=false`、`data=null` | `tests-api/tests/orderhub/test_orderhub_functional.py::test_escrow_endpoints_require_authentication` | 已通过 |
| OHUB-FUNC-002 | 功能 | 全部 6 个端点 | 管理员、商家、用户 token | 三种角色分别请求账户/交易/余额统计/三个确认动作 | 18 次请求均 HTTP 500、`message=An unexpected error occurred: For input string: "<用户名>"`，未返回业务数据 | `tests-api/tests/orderhub/test_orderhub_functional.py::test_all_authenticated_roles_fail_username_integer_parse` | 已通过 |
| OHUB-FUNC-003 | 功能 | `GET /api/escrow/transactions` | 匿名与管理员 token | 匿名带 `startDate=bad`；管理员带缺时间/非法日期/`page=abc`/`size=xyz`；带完整合法参数；`page=-1`、`size=0` | 匿名先被安全过滤为 401；已认证坏参数返回 500 `Failed to convert value`（含 LocalDateTime/int）；合法参数及 `page=-1`、`size=0` 绑定通过后均返回 500 `For input string: "admin"` | `tests-api/tests/orderhub/test_orderhub_functional.py::test_transaction_query_binding_errors_precede_identity_parse` | 已通过 |
| OHUB-FUNC-004 | 功能 | 3 个 `POST /api/escrow/orders/{orderId}/confirm-*` | 管理员 token | `orderId=abc` 请求三个动作；`orderId=1` 请求三个动作 | `abc` 返回 500 `Failed to convert value ... Integer; For input string: "abc"`；`1` 返回 500 `For input string: "admin"` | `tests-api/tests/orderhub/test_orderhub_functional.py::test_order_action_path_type_errors_precede_identity_parse` | 已通过 |
| OHUB-FUNC-005 | 功能 | 错误方法/不存在路径/尾斜杠 | 管理员 token | GET 访问 POST 动作；POST 访问 `/account`；GET `/api/escrow/unknown`；GET `/api/escrow/account/` | 均返回 HTTP 500 统一错误信封，消息分别含 `Request method 'GET' is not supported`、`Request method 'POST' is not supported`、`No static resource api/escrow/unknown.`、`No static resource api/escrow/account.`（期望 405/404） | `tests-api/tests/orderhub/test_orderhub_functional.py::test_wrong_method_and_unknown_path_return_500_envelope` | 已通过 |
| OHUB-FUNC-006 | 功能 | 全部 6 个端点 | 管理员 token | 回归请求全部 6 个端点 | 全部 HTTP 500、`success=false`、`data=null`，消息含 `For input string`，当前无任何端点可达业务成功 | `tests-api/tests/orderhub/test_orderhub_functional.py::test_authenticated_escrow_requests_never_reach_business_success` | 已通过 |
| OHUB-UNIT-001 | 单元 | `EscrowController#getAccount` | Mock `getUserAccount(1)` 返回账户 | 以数字用户名 `1` 调用 | `code=200`，返回账户 id=10 与余额，不调用 `createAccount` | `src/test/java/com/petshop/controller/EscrowControllerTest.java`（AccountTests） | 已通过 |
| OHUB-UNIT-002 | 单元 | `EscrowController#getAccount` | Mock 查询返回 null，`createAccount(1,null,"USER")` 返回 id=11 | 以数字用户名 `1` 调用 | `code=200`，返回自动创建账户 id=11，调用 `createAccount` | 同上（AccountTests） | 已通过 |
| OHUB-UNIT-003 | 单元 | `EscrowController#getAccount` | 无服务交互 | 以用户名 `admin` 调用 | 抛出 `NumberFormatException` 且不访问服务 | 同上（AccountTests） | 已通过 |
| OHUB-UNIT-004 | 单元 | `EscrowController#getTransactionHistory` | Mock 账户不存在 | 以数字用户名 `1`、page=2、size=5 调用 | `code=200`，空 Page、total=0、页码 2/大小 5 | 同上（TransactionTests） | 已通过 |
| OHUB-UNIT-005 | 单元 | `EscrowController#getTransactionHistory` | Mock 账户存在，服务返回 1 条交易 | 传入起止时间、`TRANSFER_IN`、page=0/size=20 | `code=200`，返回交易 id=7；调用服务时携带账户 id/筛选参数与 `createdAt DESC` 排序 | 同上（TransactionTests） | 已通过 |
| OHUB-UNIT-006 | 单元 | `EscrowController#getTransactionHistory` | 无服务交互 | 以用户名 `13912340001` 调用 | 抛出 `NumberFormatException` 且不访问服务 | 同上（TransactionTests） | 已通过 |
| OHUB-UNIT-007 | 单元 | `EscrowController#confirmReceipt` | Mock `confirmReceipt(33,1)=true` | 直接调用 | `code=200`，`data.success=true`、`data.message=确认收货成功` | 同上（ActionTests） | 已通过 |
| OHUB-UNIT-008 | 单元 | `EscrowController#confirmReceipt` | Mock `confirmReceipt(33,1)=false` | 直接调用 | `code=500`，`message=确认收货失败`，`data=null`、`success=false` | 同上（ActionTests） | 已通过 |
| OHUB-UNIT-009 | 单元 | `EscrowController#confirmServiceCompletion` | Mock 返回 true | 调用确认服务完成 | `code=200`，`data.success=true`、`data.message=确认服务完成成功` | 同上（ActionTests） | 已通过 |
| OHUB-UNIT-010 | 单元 | `EscrowController#confirmServiceCompletion` | Mock 返回 false | 调用确认服务完成 | `code=500`，`message=确认服务完成失败`，`data=null` | 同上（ActionTests） | 已通过 |
| OHUB-UNIT-011 | 单元 | `EscrowController#confirmDelivery` | Mock `confirmDelivery(55,9)=true` | 以数字用户名 `9` 调用 | `code=200`，`data.success=true`、`data.message=确认发货成功` | 同上（ActionTests） | 已通过 |
| OHUB-UNIT-012 | 单元 | `EscrowController#confirmDelivery` | Mock 返回 false | 调用确认发货 | `code=500`，`message=确认发货失败`，`data=null` | 同上（ActionTests） | 已通过 |
| OHUB-UNIT-013 | 单元 | 三个订单确认动作 | 用户名 `admin` | 分别调用三个动作 | 均抛出 `NumberFormatException` 且不访问服务 | 同上（ActionTests） | 已通过 |
| OHUB-UNIT-014 | 单元 | `EscrowController#getAccountStats` | Mock 账户不存在 | 以数字用户名 `1` 调用 | `code=200`，balance/frozenBalance/availableBalance 均为 0 | 同上（StatsTests） | 已通过 |
| OHUB-UNIT-015 | 单元 | `EscrowController#getAccountStats` | Mock 余额 100、冻结 30 | 以数字用户名 `1` 调用 | `code=200`，balance=100、frozenBalance=30、availableBalance=70 | 同上（StatsTests） | 已通过 |
| OHUB-UNIT-016 | 单元 | `EscrowController#getAccountStats` | 无服务交互 | 以用户名 `admin` 调用 | 抛出 `NumberFormatException` 且不访问服务 | 同上（StatsTests） | 已通过 |
| OHUB-UNIT-017 | 单元 | `EscrowAccountServiceImpl#createAccount` | Mock 已存在用户账户 | 调用创建账户 | 返回原账户，不执行 `insert` | `src/test/java/com/petshop/orderhub/service/EscrowAccountServiceImplTest.java`（AccountTests） | 已通过 |
| OHUB-UNIT-018 | 单元 | `EscrowAccountServiceImpl#createAccount` | Mock 无账户，insert 回填 id=99 | 调用创建账户 | 插入对象 userId=1、merchantId=null、accountType=USER、balance/frozenBalance=0、status=ACTIVE，返回 id=99 | 同上（AccountTests） | 已通过 |
| OHUB-UNIT-019 | 单元 | `EscrowAccountServiceImpl#getAccount` | Mock 用户/商家账户查询 | 分别以 userId、仅 merchantId、均空调用 | 优先 userId 查用户账户，其次 merchantId 查商家账户，均空返回 null | 同上（AccountTests） | 已通过 |
| OHUB-UNIT-020 | 单元 | `EscrowAccountServiceImpl#getUserAccount/getMerchantAccount` | Mock Mapper 返回账户 | 分别调用用户/商家账户查询 | 返回对应账户并调用对应 Mapper | 同上（AccountTests） | 已通过 |
| OHUB-UNIT-021 | 单元 | `EscrowAccountServiceImpl#freezeAmount` | 金额为 0 | 调用冻结 | 抛 `BusinessException("冻结金额必须大于 0")`，无 DB 交互 | 同上（FreezeTests） | 已通过 |
| OHUB-UNIT-022 | 单元 | `EscrowAccountServiceImpl#freezeAmount` | 账户不存在 | 调用冻结 | 抛 `BusinessException("托管账户不存在")` | 同上（FreezeTests） | 已通过 |
| OHUB-UNIT-023 | 单元 | `EscrowAccountServiceImpl#freezeAmount` | 余额 100、冻结 20，冻结 90 | 调用冻结 | 抛 `BusinessException("可用余额不足")`，不更新冻结余额 | 同上（FreezeTests） | 已通过 |
| OHUB-UNIT-024 | 单元 | `EscrowAccountServiceImpl#freezeAmount` | 账户余额 100、冻结 20，更新成功 | 冻结 30（订单 77） | 写 FREEZE 流水：amount=30、balanceBefore=100、balanceAfter=100、relatedOrderId=77、description=订单冻结 | 同上（FreezeTests） | 已通过 |
| OHUB-UNIT-025 | 单元 | `EscrowAccountServiceImpl#unfreezeAmount` | 冻结余额 10，解冻 20 | 调用解冻 | 抛 `BusinessException("冻结余额不足")` | 同上（FreezeTests） | 已通过 |
| OHUB-UNIT-026 | 单元 | `EscrowAccountServiceImpl#unfreezeAmount` | 冻结余额 30，解冻 20 更新成功 | 解冻 20（订单 88） | 写 UNFREEZE 流水：balanceBefore=30、balanceAfter=10、relatedOrderId=88 | 同上（FreezeTests） | 已通过 |
| OHUB-UNIT-027 | 单元 | `EscrowAccountServiceImpl#transferIn` | 余额 100，转入 50 更新成功 | 转入 50（订单 66） | 写 TRANSFER_IN 流水：balanceBefore=100、balanceAfter=150 | 同上（TransferTests） | 已通过 |
| OHUB-UNIT-028 | 单元 | `EscrowAccountServiceImpl#transferIn` | 金额 -1 | 调用转入 | 抛 `BusinessException("转入金额必须大于 0")`，无 DB 交互 | 同上（TransferTests） | 已通过 |
| OHUB-UNIT-029 | 单元 | `EscrowAccountServiceImpl#transferOut` | 余额 150，转出 100 更新成功 | 转出 100（订单 55） | 写 TRANSFER_OUT 流水：balanceBefore=150、balanceAfter=50 | 同上（TransferTests） | 已通过 |
| OHUB-UNIT-030 | 单元 | `EscrowAccountServiceImpl#transferOut` | 更新影响行数为 0 | 转出 100 | 抛 `BusinessException("转出资金失败")`，不写流水 | 同上（TransferTests） | 已通过 |
| OHUB-UNIT-031 | 单元 | `EscrowAccountServiceImpl#getTransactionHistory` | Mock 返回 3 条流水 | 以 page=0/size=2 查询 | 返回前 2 条、total=3，透传账户/时间/类型筛选参数 | 同上（HistoryTests） | 已通过 |
| OHUB-UNIT-032 | 单元 | `EscrowAccountServiceImpl#getTransactionHistory` | Mock 返回 2 条流水 | 以 page=5/size=2 查询 | 当前实现 content 仍含全部 2 条，且 `PageImpl` 将 total 调整为偏移+内容数=12（已知缺陷，期望空 content、total=2） | 同上（HistoryTests） | 已通过 |
| OHUB-UNIT-033 | 单元 | `EscrowAccountServiceImpl#confirmReceipt/confirmServiceCompletion/confirmDelivery` | 注入 mock 商品/预约服务 | 分别以整数 orderId 调用三个确认动作 | 均返回 false（Integer `toString()` 永不以 `AP`/`PR` 开头，未访问任何服务或 Mapper） | 同上（ActionTests） | 已通过 |
| OHUB-AUTO-001 | 自动化 | 全部 orderhub pytest 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py orderhub`（cwd `tests-api`） | 生成 `reports/modules/orderhub.json` 与 `orderhub.xml`，`25 tests, 0 failed, 0 errors, 0 skipped` | `tests-api/scripts/run_module.py` | 已通过 |
| OHUB-E2E-001 | E2E | 无独立页面 | 检查 `petshop-vue/src/api`、`views`、`router` | 检索 `/api/escrow`、`escrow`、`托管账户` 引用 | 无前端 API 调用、无独立路由/页面，E2E 不适用 | 无（N/A） | N/A |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **全部 6 个接口对真实 JWT 不可用**：`EscrowController` 每个方法都执行 `Integer.parseInt(userDetails.getUsername())`，但系统 JWT 主体是登录名/手机号：管理员为 `admin`（非数字），商家/用户为 11 位手机号（超出 `Integer` 上限）。因此未登录返回 401，任何合法已登录请求均在进入 Service 前返回 HTTP 500 `An unexpected error occurred: For input string: "<username>"`。控制器单测只能用数字用户名（`1`/`2`/`9`）隔离验证成功分支。
2. **无角色权限区分**：6 个端点仅有 `anyRequest().authenticated()`，无 `@PreAuthorize`；`confirm-delivery` 注释为“商家确认发货”、`confirm-receipt`/`confirm-completion` 为“用户确认”，但代码未区分 USER/MERCHANT 角色，修复用户名解析后任意登录角色都可调用。
3. **参数绑定与语义错误统一返回 500**：`startDate`/`endDate` 非 ISO 日期时间、`page`/`size` 非整数、路径 `orderId` 非整数均返回 HTTP 500 统一信封（期望 400）；错误 HTTP 方法、未知路径、尾斜杠也返回 500（期望 405/404）。
4. **分页参数缺少范围校验**：`PageRequest.of(page, size)` 在 `page<0` 或 `size<=0` 时抛 `IllegalArgumentException`；当前被前置用户名解析 500 掩盖，HTTP 功能测试中 `page=-1`、`size=0` 也表现为 `For input string: "admin"`。
5. **`EscrowAccountServiceImpl` 订单关联判断恒失败**：`getOrderUnified(Integer orderId)` 用 `orderId.toString().startsWith("AP")` / `"PR"` 判断预约单/商品单，但 `Integer` 字符串永不以字母开头，恒返回 `null`；`confirmReceipt`、`confirmServiceCompletion`、`confirmDelivery`、`releaseFundsAndDistribute` 及自动任务因此在正常 ID 下恒失败/处理 0 条。
6. **释放资金逻辑存在缺陷**：`releaseFundsAndDistribute` 在商家账户上依次调用 `unfreezeAmount` 与 `transferIn`；若新建商家账户其冻结余额为 0，解冻订单总额会触发“冻结余额不足”，且代码未真正执行分账计算。
7. **交易历史分页越界返回错误内容**：`getTransactionHistory` 在 `offset >= total` 时返回 `new PageImpl<>(transactions, pageable, transactions.size())`，content 仍为全部记录而非空列表；且 `PageImpl` 构造函数会因 `offset + pageSize > total` 将 `totalElements` 调整为 `offset + content.size()`（示例 2 条记录、page=5/size=2 返回 total=12，已由 OHUB-UNIT-032 记录）。
8. **实体类重复定义**：`com.petshop.entity.orderhub.*` 与 `com.petshop.orderhub.entity.*` 存在同名 `EscrowAccount`/`EscrowTransaction` 两套实体，Controller/Service/Mapper 使用后者，前者可能为历史遗留并易造成字段/表映射混淆。
9. **无前端入口**：`petshop-vue` 未接入 `/api/escrow/**`，托管账户、交易历史与确认动作没有对应 UI 页面。

已知限制：由于控制器用户名解析缺陷，pytest 只能验证认证守卫、参数绑定错误与 500 错误信封，无法通过 HTTP 验证账户创建、冻结/解冻、转账、交易历史及订单确认的真实端到端链路；上述 Service 逻辑通过 Mockito 单元测试和代码审查覆盖。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / 待办 |
| --- | --- | --- | --- |
| 接口 | 3 | 3 | 0（p0p1 15 条 + success 4 条，共 19 条 pytest） |
| 功能 | 6 | 6 | 0 |
| 单元 | 33 | 33 | 0（Controller 16 + Service 17） |
| 自动化 | 1 | 1 | 0（runner：25 tests，0 failed，0 errors，0 skipped） |
| E2E | 1 | 0 | 1（N/A，无前端路由/页面） |
| 合计 | 44 | 43 | 1 |

> 状态更新日期：2026-12-27。当前 6 个接口对真实 JWT 全部返回 500，修复用户名/用户 ID 解析后才能验证真实托管业务链路。
