# his（HIS 医院信息系统）模块详细测试用例

- 模块：`his`（电子病历、诊疗、检查检验、手术室、药品、处方审核）
- 接口契约：`tests-api/contracts/modules/his.yaml`（125 个端点，其中 118 个标记为无需登录、7 个处方接口需登录）
- 控制器：`HisDrugController`、`HisMedicalRecordController`、`HisSurgeryController`、`HisTreatmentController`、`MerchantHisExaminationController`、`PrescriptionController`
- 前端路由：HIS 页面位于 `petshop-vue/src/views/merchant/his/**`，路由 `petshop-vue/src/router/modules/his.ts`（被 `...HISRoutes.children` 摊平注册到 `/merchant` 下）
- 测试账号：商家 `13912340001 / 123456`；管理员 `admin / 123456`；用户 `13412340001 / 123456`
- 说明：
  - 现有 p0p1（49 passed / 236 skipped）覆盖全部 125 个端点的未登录/无效 token/缺参，success（3 条）按控制器分组断言响应；本轮新增功能 6 条、单元 11 条、E2E 3 条。
  - 118 个无需登录端点跳过登录校验属于契约合理跳过，但其中药品/手术接口实际无鉴权，病历/诊疗/检查接口依赖 `MerchantUserDetails` 且该参数恒为 null。
  - 检查检验服务为 stub；前端 HIS API 路径与后端不一致，部分页面缺少 `ref`/`computed` 导入。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HIS-API-001 | 接口 | 全部 125 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 7 个需登录处方端点未登录/无效 token 返回 401/403/404；118 个无需登录端点 p0p1 跳过登录校验（236 skipped）；缺参返回 HTTP >= 400（49 passed） | `tests-api/tests/his/test_his_p0p1.py` | 已通过 |
| HIS-API-002 | 接口 | 药品/手术 8 个列表、详情、处方 pending/status、缺参列表 | 商家 token | 分组请求代表接口 | 药品/手术列表 200 `code=200, data=null`；处方 pending 数组、status 为 dict；7 组缺参路径均 HTTP 500（3 条） | `tests-api/tests/his/test_his_success.py` | 已通过 |
| HIS-FUNC-001 | 功能 | 药品/手术 11 个只读接口 | 匿名、管理员、商家、用户 | 分别请求药品分类/药品列表/详情、手术室/器械/记录/预约/消毒/统计 | 四种身份全部 HTTP 200，`code=200, message=null, data=null, success=true`（无鉴权，缺陷） | `tests-api/tests/his/test_his_functional.py::test_his_drug_and_surgery_reads_are_public` | 已通过 |
| HIS-FUNC-002 | 功能 | 病历 `/api/merchant/medical-records/**` 10 个代表接口 | 匿名、管理员、商家、用户 | 分别 GET 详情/编号/搜索/宠物/待归档/附件，POST 归档/完成/创建，PUT 更新 | 四种身份均 HTTP 500 `code=500, success=false`，消息含 `MerchantUserDetails` 且 `"userDetails" is null`（缺陷） | `tests-api/tests/his/test_his_functional.py::test_medical_record_principal_missing_returns_500` | 已通过 |
| HIS-FUNC-003 | 功能 | 诊疗 `/api/merchant/treatments/**` | 匿名、商家已登录 | 查询接诊/诊断/治疗方案/处方/明细/费用/治疗记录列表；查询治疗方案详情与费用汇总；查询待审处方与按类型费用统计 | 列表返回旧版信封 `{code:200,message:"查询成功",data:[]}` 且无 `success`；详情 `data=null`、汇总 `data={}`；依赖 principal 的 3 个接口均 500 且消息含 `MerchantUserDetails` 与 `getMerchantId()` | `tests-api/tests/his/test_his_functional.py::test_treatment_legacy_envelope_and_principal_npe` | 已通过 |
| HIS-FUNC-004 | 功能 | 检查检验 `/api/merchant/his/examination-*` 与 `/statistics/*` | 商家已登录 | 分页列表、按类型列表、各类详情、待检查/待审核/按宠物报告、业务异常、生成报告/录入结果/审核/取消/打印/发送、统计 | 分页 500 消息含 `Page.getRecords()" because "page" is null`；列表均 `[]`；详情 HTTP 200 空响应体；业务异常 500 且含 `申请单不存在`/`报告不存在`/`报告未生成`；generate 返回 `{success:true,reportId:0}`，submitResult 返回 `resultId:0`，review/cancel/print/send 均 `success:false` 固定失败；统计返回裸整数 0；缺 merchantId 500 | `tests-api/tests/his/test_his_functional.py::test_examination_stub_behaviors` | 已通过 |
| HIS-FUNC-005 | 功能 | 处方 `/api/prescriptions/*` | 匿名、管理员、商家、用户 | 未登录访问 GET 接口；三种角色访问 status/pending/user/1/validate；未登录与三种角色 POST submit/audit；非 multipart 上传 | 未登录 GET/POST 均 401 `Unauthorized: ...`；三种角色 status 返回 `{prescriptionId:1,status:""}`、pending/user `[]`、validate `{isValid:false,message:"处方无效或已过期"}`；submit/audit 均 HTTP 400 code=400 `error`；上传非 multipart 500 含 `not a multipart request` | `tests-api/tests/his/test_his_functional.py::test_prescription_requires_login_without_role_guard` | 已通过 |
| HIS-FUNC-006 | 功能 | 前端 HIS 路径、缺参路径与类型转换失败路径 | 商家已登录 | 请求 `/api/merchant/his/medical-record|treatment|examination|dashboard|medicine|hospitalization`；请求 `/api/merchant/medical-records/list|statistics`、`/drugs/low-stock|expiring|expired|stats`、`/fees/statistics/total` 缺 startTime | 前端路径均 HTTP 500 消息含 `No static resource`；末 6 个路径 500 消息含 `Failed to convert value`；缺 startTime 500 消息含 `startTime` | `tests-api/tests/his/test_his_functional.py::test_frontend_path_mismatch_and_missing_params` | 已通过 |
| HIS-UNIT-001 | 单元 | `HisMedicalRecordController#getMedicalRecord` | Mock 病历服务 | 传 id=1、用户详情 userId=3 | 旧版信封 `code=200, message="查询成功"`，data 为记录，不含 `success` | `src/test/java/com/petshop/controller/his/HisControllerTest.java`（QueryTests） | 已通过 |
| HIS-UNIT-002 | 单元 | `HisMedicalRecordController#searchMedicalRecords` | Mock 分页返回 1 条 | 调用搜索 | data 等于记录列表，含 `total=1`、`pageNum=1`、`pageSize=10` | 同上 | 已通过 |
| HIS-UNIT-003 | 单元 | `HisTreatmentController#getFeeSummary` | Mock 返回空 Map | 调用费用汇总 | 旧版信封 code=200、message 查询成功、data={}，不含 `success` | 同上 | 已通过 |
| HIS-UNIT-004 | 单元 | `HisTreatmentController#getConsultations` | Mock 返回空列表 | 调用接诊列表 | 旧版信封 code=200、message 查询成功、data=[] | 同上 | 已通过 |
| HIS-UNIT-005 | 单元 | `MerchantHisExaminationController#getItemsByType`、`#getItemDetail` | Mock 空列表与 null | 按类型查询、查询详情 1 | 列表 HTTP 200 空数组；详情 HTTP 200 `data=null` | 同上 | 已通过 |
| HIS-UNIT-006 | 单元 | `MerchantHisExaminationController#countCriticalValues` | Mock 返回 0 | 调用危急值统计 | HTTP 200 裸整数 0 | 同上 | 已通过 |
| HIS-UNIT-007 | 单元 | `HisMedicalRecordController#createMedicalRecord` | Mock 创建返回记录 | 传用户详情 merchantId=7、userId=3 | 服务收到 (request,7,3)，返回 `code=200, message="创建成功"` | 同上（WriteTests） | 已通过 |
| HIS-UNIT-008 | 单元 | `HisTreatmentController#createConsultation` | Mock 创建返回记录 | 传用户详情 userId=3 | 服务收到 (request,3)，返回 `message="创建成功"` | 同上 | 已通过 |
| HIS-UNIT-009 | 单元 | `MerchantHisExaminationController#cancelApplication` | Mock 返回 false/true | 分别取消 id=1、2 | 失败 `{success:false,message:"取消失败"}`；成功 `{success:true,message:"取消成功"}` | 同上 | 已通过 |
| HIS-UNIT-010 | 单元 | `PrescriptionController#auditPrescription`、`#validatePrescription` | Mock 审核失败、处方无效 | 审核传 approved=true、校验 id=1 | 审核 HTTP 400 code=400 message=error；校验 HTTP 200，data 含 `prescriptionId=1, isValid=false, message="处方无效或已过期"` | 同上 | 已通过 |
| HIS-UNIT-011 | 单元 | `PrescriptionController#auditPrescription`、`#submitForAudit` | Mock 返回 true | 审核通过、提交审核 | 两者 HTTP 200 code=200，审核 data 非空 | 同上 | 已通过 |
| HIS-AUTO-001 | 自动化 | 全部 his 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py his` | 生成 `reports/modules/his.{json,xml}`，`tests=294, failures=0, errors=0, skipped=236`（236 为契约无需登录端点合理跳过） | `tests-api/scripts/run_module.py` | 已通过 |
| HIS-E2E-001 | E2E | `/merchant/login` → `/merchant/medical-record` | 前端 5173、后端 8080 运行 | 商家登录后进入 HIS 病历列表页 | 显示 h2“病历管理”、搜索框 placeholder“宠物名称/主人姓名”与按钮“新建病历”“搜索” | `petshop-vue/tests/e2e/specs/his.spec.ts` | 已通过（3 passed） |
| HIS-E2E-002 | E2E | `/merchant/examination` | 已登录商家 | 进入 HIS 检查检验页 | 显示 h2“检查检验管理”、搜索框 placeholder“宠物名称/检查项目”与按钮“新建检查”“搜索” | 同上 | 已通过（3 passed） |
| HIS-E2E-003 | E2E | `/merchant/his`、`/merchant/medicine` | 已登录商家 | 访问 HIS 首页路径；监听页面异常后访问药品页 | `/merchant/his` 不渲染“HIS 系统首页”；`/merchant/medicine` 触发 `ReferenceError: ref is not defined` 且不渲染“药品列表”（已知缺陷） | 同上 | 已通过（3 passed） |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **药品/手术接口无鉴权**：`/api/merchant/his/drugs/**`、`/surgery-*/**` 等 118 个端点契约标记无需登录，实际匿名及任意角色 token 均可返回 200 空壳（`message=null, data=null`）。
2. **病历/诊疗/检查依赖的 principal 恒为 null**：控制器使用 `@AuthenticationPrincipal MerchantUserDetails userDetails` 并直接调用 `getMerchantId()`/`getUserId()`，但匿名、管理员、商家、用户 token 下该参数均为 null，相关接口全部 HTTP 500（`Cannot invoke ... because "userDetails" is null`）。业务上不可用。
3. **检查检验服务为 stub**：`HisExaminationServiceImpl` 全部方法返回 null/空集合/false/0；分页接口因 `Page` 为 null 触发 500；详情返回 null 导致 HTTP 200 空响应体；生成报告/录入结果返回 id=0；取消/审核/打印/发送固定 `success:false`；业务异常被包装成 HTTP 500（如 `申请单不存在`），未按 400/404 处理。
4. **处方接口无角色校验且为 stub**：`/api/prescriptions/**` 需登录但无 `@PreAuthorize`，管理员、商家、用户三种角色均可访问；`PrescriptionAuditServiceImpl` 返回空列表/false/空字符串，`status` 为 `""`，`validate` 恒为无效；`submit`/`audit` 失败返回 HTTP 400 `error`。
5. **缺少必填参数/路径类型错误返回 HTTP 500**：如 `/api/merchant/medical-records/list`、`/statistics`、`/drugs/low-stock` 等被 `/{id}` 模式吞掉并报 Long 转换失败；`/fees/statistics/total` 缺 `startTime`、检查统计缺 `merchantId` 等均返回 500（期望 400/404）。
6. **前端 API 路径与后端不一致**：`petshop-vue/src/api/his.ts` 调用 `/api/merchant/his/medical-record`、`/treatment`、`/examination`、`/dashboard`、`/medicine`、`/hospitalization` 等路径，后端实际映射为 `/api/merchant/medical-records`、`/api/merchant/treatments`、`/api/merchant/his/examination-*`；前端路径返回 500 `No static resource`。
7. **HIS 前端路由摊平且页面缺少导入**：`router/index.ts` 将 `...HISRoutes.children` 摊平到 `/merchant` 下，`HISRoutes.path`（`/merchant/his`）被丢弃，侧边栏 `/merchant/his/*` 链接无法命中路由，`/merchant/his` 渲染空白；实际页面落在 `/merchant/medical-record`、`/merchant/examination` 等路径；`medicine/index.vue`、`operating-room/index.vue`、`hospitalization/index.vue` 使用 `ref` 未导入，`treatment/index.vue` 使用 `computed` 未导入，访问时抛出 `ReferenceError` 白屏。
8. **响应信封不统一**：病历/诊疗返回 `{code,message,data}` 旧版 Map 信封（无 `success`），检查检验部分接口直接返回实体/List/裸整数，处方返回 `ApiResponse`。
9. **Service 多为 stub**：`HisDrugServiceImpl`、`HisSurgeryServiceImpl`、`HisMedicalRecordServiceImpl`、`HisTreatmentServiceImpl`、`HisExaminationServiceImpl`、`PrescriptionAuditServiceImpl` 返回 null/空集合/false，无法验证真实 HIS 业务数据流。

已知限制：HIS 业务主链路（病历创建归档、诊疗开方、检查申请与报告、药品库存、手术排期）因 Service 为 stub 与 principal 缺陷无法端到端验证；单元测试为 Mockito 隔离测试，不启动 Spring 容器，不验证 `@AuthenticationPrincipal` 解析与 `@PreAuthorize`；E2E 仅覆盖当前可渲染页面的结构与已知缺陷，不验证业务数据流。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / 待办 |
| --- | --- | --- | --- |
| 接口 | 2（49 passed + 3 passed，另 236 合理跳过） | 2 | 0（236 为契约无需登录端点合理跳过） |
| 功能 | 6 | 6 | 0 |
| 单元 | 11（JUnit tests） | 11 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 3 | 3 | 0 |
| 合计 | 23 | 23 | 0 |

> 状态更新日期：2026-12-27。`run_module his` 为 `294 tests, 0 failed, 0 errors, 236 skipped`（skip 为 118 个无需登录端点的未登录/无效 token 用例）；E2E `3 passed (3.4s)`。
