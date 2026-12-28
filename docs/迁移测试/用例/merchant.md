# merchant（商家生命周期）模块详细测试用例

- 模块：`merchant`（入驻申请、信用、KYC、资质、分层）
- 接口契约：`tests-api/contracts/modules/merchant.yaml`（36 个端点）
- 控制器：`MerchantApplicationController`（`/api/merchant/application`）、`MerchantCreditController`（`/api/merchant/credit`）、`MerchantKYCController`（`/api/merchant/kyc`）、`MerchantQualificationController`（`/api/merchant/qualification`）、`MerchantTierController`（`/api/merchant/tier`）
- 前端路由：`/merchant/application`、`/merchant/kyc/index|legal|operator|vet`、`/merchant/credit`、`/merchant/credit/detail/:id`（以及商家端其它生命周期相关页面）
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - 现有 p0p1（83 条）覆盖全部 36 个端点的未登录/无效 token/缺参，其中 72 条因契约标记 `requires_login=False` 而 skip；success（2 条）覆盖登录/登出。新增功能 6 条、单元 18 条、E2E 4 条。
  - Application 接口对当前测试角色统一返回 403（`用户类型不正确` / `权限不足，无法访问该资源`），已知缺陷。
  - Credit/Tier 控制器返回旧式 Map（`code/message/data`，无 `success` 字段）；空数据路径触发 NPE 或除零返回 500。
  - KYC/Qualification/Credit/Tier 无 `@PreAuthorize`，管理员/用户/商家行为一致。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MER-API-001 | 接口 | 全部 36 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 契约标记 requires_login=False 的 72 条断言跳过；其余按真实行为断言（11 passed, 72 skipped） | `tests-api/tests/merchant/test_merchant_p0p1.py` | 已通过（含 72 条契约元数据 skip） |
| MER-API-002 | 接口 | 商家登录/登出 | 商家账号可用 | POST merchant/login、logout | 登录返回 token；登出成功（2 条） | `tests-api/tests/merchant/test_merchant_success.py` | 已通过 |
| MER-FUNC-001 | 功能 | 入驻申请接口权限 | 管理员/用户/商家/匿名 | GET 详情/编号/列表/我的/统计；POST 审核/批量审核 | 全部返回 403；列表/详情/编号/我的对所有角色为 `用户类型不正确`；统计对 admin 也为 `用户类型不正确`，对 user/merchant/匿名为 `权限不足，无法访问该资源`；审核/批量审核均 403（已知缺陷） | `tests-api/tests/merchant/test_merchant_functional.py::test_application_endpoints_forbidden_for_all_callers` | 已通过 |
| MER-FUNC-002 | 功能 | 商户信用旧式信封与校验 | 管理员/用户/商家已登录 | GET 详情/score/list/statistics/logs；PUT adjust 缺 merchantId/完整 body | 详情/score 返回 500 `An unexpected error occurred: null`；list 200 `{code:200,message:success,data:[]}`；statistics 200 `{}`；logs 200 `[]`；缺 score 参数 500；adjust 缺 merchantId 400 `Validation failed`；完整 body 仍因 stub null 触发 500 NPE | `tests-api/tests/merchant/test_merchant_functional.py::test_credit_legacy_envelopes_npe_and_adjust_validation` | 已通过 |
| MER-FUNC-003 | 功能 | KYC 查询与不存在记录 | 管理员/用户/商家已登录 | GET /999、/merchant/1、/list | 999 返回 500 `KYC 认证记录不存在`；merchant/1 返回 200 `data=[]`；list 返回分页结构（records/total/size/current/pages） | `tests-api/tests/merchant/test_merchant_functional.py::test_kyc_queries_and_not_found` | 已通过 |
| MER-FUNC-004 | 功能 | KYC mock OCR/人脸/审核 | 商家已登录 | POST idcard-ocr、face-recognition；PUT review 999 | OCR 返回 200 且 data 含 issuingAuthority/address/gender/nation；人脸比对返回 similarity=95.8、confidence=high、passed=true；审核不存在记录返回 500 `KYC 认证记录不存在`（不触发 submit 写库） | `tests-api/tests/merchant/test_merchant_functional.py::test_kyc_mock_ocr_face_recognition_and_review_not_found` | 已通过 |
| MER-FUNC-005 | 功能 | 资质上传/校验/审核 | 管理员/商家已登录 | GET 详情/list/expiring；POST upload/ocr/submit；PUT review | 查询返回 stub 空数据；upload/submit/review 正常返回 200；缺字段 submit/review 返回 400 `Validation failed`；缺 upload 参数返回 500 | `tests-api/tests/merchant/test_merchant_functional.py::test_qualification_stub_validation_and_upload` | 已通过 |
| MER-FUNC-006 | 功能 | 分层旧式信封与前端路径不一致 | 管理员/用户/商家已登录 | GET 详情/benefits/list/statistics/logs；PUT adjust；GET /api/merchant/applications/list | 详情 500 NPE；benefits 200 `[]`；list 200 `{total:0,records:[],pageSize:10,pageNum:1}`；statistics 500 `/ by zero`；logs 200 `[]`；adjust 缺 merchantId 400；完整 body 不存在记录 500 `商户分层不存在`；复数 applications 路径 500 `No static resource`（缺陷） | `tests-api/tests/merchant/test_merchant_functional.py::test_tier_legacy_result_errors_and_frontend_path_mismatch` | 已通过 |
| MER-UNIT-001 | 单元 | `MerchantApplicationController#submitApplication` | Mock Service | 提交申请 | 映射 merchantType/status 中文标签并返回 `申请提交成功` | `src/test/java/com/petshop/merchant/MerchantLifecycleControllersTest.java` | 已通过 |
| MER-UNIT-002 | 单元 | `MerchantApplicationController#getById/getByNo` | Mock Service | 不存在/存在 | 不存在返回 `申请不存在`；存在返回映射 DTO | 同上 | 已通过 |
| MER-UNIT-003 | 单元 | `MerchantApplicationController#updateApplication` | Mock Service | 非 pending/pending | 非 pending 返回 `已审核的申请不允许修改`；pending 更新成功 | 同上 | 已通过 |
| MER-UNIT-004 | 单元 | `MerchantApplicationController#withdrawApplication` | Mock Service | 成功/异常 | 成功返回 `撤回成功`；IllegalArgumentException 转业务错误 | 同上 | 已通过 |
| MER-UNIT-005 | 单元 | `MerchantApplicationController#list/my` | Mock Page | 查询列表/我的申请 | 返回 records/total/pages/current/size；我的申请注入 userId=1L | 同上 | 已通过 |
| MER-UNIT-006 | 单元 | `MerchantApplicationController#review/batch/statistics` | Mock Service | 审核/批量审核/统计 | 非法参数返回业务错误；批量审核返回成功条数；统计返回计数；review/batch/statistics 含 ADMIN 注解 | 同上 | 已通过 |
| MER-UNIT-007 | 单元 | `MerchantCreditController` 详情与 score | Mock Service | 正常/null | 正常返回旧式 Map；null 触发 NPE（按真实行为断言） | 同上 | 已通过 |
| MER-UNIT-008 | 单元 | `MerchantCreditController#adjustCredit` | Mock Service | 调整/空结果 | 路径 ID 覆盖 merchantId；空结果触发 NPE | 同上 | 已通过 |
| MER-UNIT-009 | 单元 | `MerchantCreditController` list/statistics/logs | Mock Service | 查询 | 返回旧式 Map；statistics null 触发 NPE | 同上 | 已通过 |
| MER-UNIT-010 | 单元 | `MerchantTierController` 详情与权益 | Mock Service | 正常/null | 返回旧式 Map；详情 null 触发 NPE | 同上 | 已通过 |
| MER-UNIT-011 | 单元 | `MerchantTierController#adjustTier` | Mock Service | 调整/空结果 | 路径 ID 覆盖 merchantId；空结果触发 NPE | 同上 | 已通过 |
| MER-UNIT-012 | 单元 | `MerchantTierController` list/statistics/logs | Mock Service | 查询 | 返回旧式 Map；statistics null 触发 NPE | 同上 | 已通过 |
| MER-UNIT-013 | 单元 | `MerchantKYCController` OCR/人脸 | Mock Service | 调用 mock 接口 | 透传服务结果，返回 success 信封 | 同上 | 已通过 |
| MER-UNIT-014 | 单元 | `MerchantKYCController` submit/review/query | Mock Service | 提交/审核/查询 | 返回固定消息与数据；分页透传 | 同上 | 已通过 |
| MER-UNIT-015 | 单元 | `MerchantKYCController#getKYCById` 异常 | Mock 抛异常 | 查询不存在 | 异常向上抛出（与真实 500 行为一致） | 同上 | 已通过 |
| MER-UNIT-016 | 单元 | `MerchantQualificationController` upload/ocr | Mock Service | 上传/OCR | upload 返回数据；OCR 命中 `success(String)` 重载导致 message=文本、data=null | 同上 | 已通过 |
| MER-UNIT-017 | 单元 | `MerchantQualificationController` submit/query/review/list | Mock Service | 提交/查询/审核/列表 | 透传数据；review 路径 ID 覆盖 request.id；空详情返回 `success(data=null)` | 同上 | 已通过 |
| MER-UNIT-018 | 单元 | `MerchantLifecycleControllersTest` 总计 | JUnit 5 | 运行模块单测 | 5 个 Nested 组共 18 tests 全通过 | 同上 | 已通过 |
| MER-AUTO-001 | 自动化 | 全部 merchant 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py merchant` | 生成 `reports/modules/merchant.{json,xml}`，`tests=91, failures=0, errors=0, skipped=72` | `tests-api/scripts/run_module.py` | 已通过 |
| MER-E2E-001 | E2E | `/merchant/application` | 商家登录 | 打开入驻申请页 | 显示“商家入驻申请”、三种商户类型卡片、入驻流程/常见问题、3 个“立即申请”按钮 | `petshop-vue/tests/e2e/specs/merchant.spec.ts` | 已通过 |
| MER-E2E-002 | E2E | `/merchant/kyc/index` | 商家登录 | 打开 KYC 首页 | 显示“KYC 实名认证”、法人/运营管理员/兽医认证入口、认证记录表头 | `petshop-vue/tests/e2e/specs/merchant.spec.ts` | 已通过 |
| MER-E2E-003 | E2E | `/merchant/kyc/legal` | 商家登录 | 打开法人认证页 | 显示 OCR 识别、人脸比对、法人姓名/身份证输入框、提交认证按钮 | `petshop-vue/tests/e2e/specs/merchant.spec.ts` | 已通过 |
| MER-E2E-004 | E2E | `/merchant/credit` | 商家登录 | 打开商户信用页 | 页面保持在 `/merchant/credit`，显示“商户信用查看”标题（接口数据可能为空，不作为失败条件） | `petshop-vue/tests/e2e/specs/merchant.spec.ts` | 已通过 |

## 已知缺陷与观察（未修复，测试按当前真实行为断言）

1. **入驻申请接口对所有角色返回 403**：`/api/merchant/application/**` 对管理员/用户/商家/匿名均 403（`用户类型不正确` 或 `权限不足，无法访问该资源`），当前测试环境无法完成申请主链路。
2. **前端入驻 API 路径与后端不一致**：`petshop-vue/src/api/merchant/merchant-application.ts` 使用复数 `/api/merchant/applications/**`，后端为单数 `/api/merchant/application`，复数路径返回 500 `No static resource`。
3. **Credit/Tier 返回旧式 Map 且空结果触发异常**：响应只有 `code/message/data` 无 `success`；详情/评分/统计在 stub 空数据下触发 NPE 或 `/ by zero`，返回 500。
4. **Credit/Tier adjust 校验要求 body 内 merchantId**：路径参数不会满足 `@Valid` 的 `merchantId` 校验，缺 merchantId 返回 400；补齐后进入 service，仍可能因 stub 返回 null 触发 500。
5. **KYC submit 无参数校验且会写库**：`POST /api/merchant/kyc` 空 body 也会返回 200 并插入空壳记录；功能测试未调用该写接口。
6. **Qualification 服务为 stub**：查询/上传/OCR/提交返回空数据；`ocrRecognition` 因 `ApiResponse.success(String)` 重载导致 message=文本、data=null。
7. **merchant 契约 requires_login 元数据不准确**：36 个端点全部标记 `requires_login=False`，导致 p0p1 72 条 skip；真实接口并非可匿名访问。

已知限制：Application 主链路被 403 阻断，KYC/Qualification/Credit/Tier 多为 stub 或旧式返回，无法验证真实业务数据流；单元测试不启动 Spring 容器，权限注解与参数校验由功能测试/E2E 间接覆盖。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / N/A |
| --- | --- | --- | --- |
| 接口 | 2（p0p1 83 条：11 passed/72 skipped；success 2 passed） | 2 | 72 条 p0p1 契约元数据 skip |
| 功能 | 6 | 6 | 0 |
| 单元 | 18（JUnit tests） | 18 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 4 | 4 | 0 |
| 合计 | 31 | 31 | 72 条 p0p1 契约元数据 skip |

> 状态更新日期：2026-12-27。`run_module merchant` 为 `91 tests, 0 failed, 0 errors, 72 skipped`；E2E `4 passed (4.1s)`；单元测试 `18 tests, 0 failures, 0 errors`。
