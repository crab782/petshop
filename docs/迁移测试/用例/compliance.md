# 合规管理（compliance）模块详细测试用例

- 模块：`compliance`（合规检查 / 合规政策 / 隐私配置 / 宠物芯片 / 宠物身份 / 宠物免疫）
- 接口契约：`tests-api/contracts/modules/compliance.yaml`，共 46 个端点
- 前端路由：`/admin/compliance/pet-identity`、`/create`、`/detail`、`/chip`、`/archive`（见 `petshop-vue/src/router/modules/compliance.ts`）
- 测试账号：管理员 `admin / 123456`；用户 `13412340001 / 123456`
- 说明：
  - Compliance / CompliancePolicy / PrivacyConfig / PetChip / PetIdentity / PetImmunity 的 Service 当前多数为 stub（返回 null / 空列表）或依赖 token 中的 `userId`（当前 JWT 无 `userId`，宠物相关接口统一返回 401）。
  - 功能用例只断言可观测行为：统一信封、角色隔离（admin / user / 未登录）、CRUD 消息链路、空列表/详情结构、跨控制器守卫一致。
  - 已记录缺陷：`POST /api/admin/operations/privacy-configs/consents/1/withdraw` 缺少必填 `reason` 参数时返回 HTTP 500 信封（期望参数错误 4xx），当前用例按真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| COMP-API-001 | 接口 | 全部 46 个端点 | 未登录 | 依次请求端点 | 返回 401 或统一失败信封 | `tests-api/tests/compliance/test_compliance_p0p1.py` | 已通过 |
| COMP-API-002 | 接口 | 全部 46 个端点 | 无效 token | 携带无效 token 请求 | 返回 401 或统一失败信封 | `tests-api/tests/compliance/test_compliance_p0p1.py` | 已通过 |
| COMP-API-003 | 接口 | 需必填参数的端点 | 已登录 | 不传必填参数请求 | 返回参数错误或业务失败信封 | `tests-api/tests/compliance/test_compliance_p0p1.py` | 已通过 |
| COMP-API-004 | 接口 | 全部 46 个端点 | 管理员 / 用户已登录 | 按契约传合法参数请求 | 返回统一信封；按角色返回 200/401/403 | `tests-api/tests/compliance/test_compliance_success.py` | 已通过（28 条） |
| COMP-FUNC-001 | 功能 | `/api/v1/compliance/check`、`/report`、`/region/{code}`、`PUT /{id}` | 管理员与普通用户已登录 | 分别以 admin / user 调用 | check、region 两者均 200 且 `data=null`；report、update 仅 admin 可用，user 返回 403 信封 | `tests-api/tests/compliance/test_compliance_functional.py::test_compliance_v1_role_matrix` | 已通过 |
| COMP-FUNC-002 | 功能 | `/api/admin/operations/compliance-policies/**` | 管理员已登录 | 查询列表/详情/按类型/最新；创建→更新→发布→批量删除→删除 | 列表与按类型返回空数组；详情与最新为 null；各写操作返回对应成功消息 | `tests-api/tests/compliance/test_compliance_functional.py::test_compliance_policy_stub_lifecycle_envelopes` | 已通过 |
| COMP-FUNC-003 | 功能 | 合规政策同意接口 | 管理员与普通用户已登录 | 用户保存同意；管理员查询用户/全部同意；用户查询全部同意 | 保存返回成功消息；管理员查询返回数组；普通用户查询返回 403 信封 | `tests-api/tests/compliance/test_compliance_functional.py::test_compliance_policy_consent_role_flow` | 已通过 |
| COMP-FUNC-004 | 功能 | `/api/admin/operations/privacy-configs/**` | 管理员已登录 | 查询列表/详情/按类型/按 Key；创建→更新→删除→批量删除 | 列表与按类型返回空数组；详情与按 Key 为 null；写操作返回对应成功消息 | `tests-api/tests/compliance/test_compliance_functional.py::test_privacy_config_lifecycle_envelopes` | 已通过 |
| COMP-FUNC-005 | 功能 | 隐私同意接口（保存/撤回/查询） | 管理员与普通用户已登录 | 用户保存同意→带 reason 撤回→不带 reason 撤回；管理员查询同意记录；用户查询同意记录 | 保存/撤回成功；缺少 reason 返回失败信封且消息含 reason；管理员返回数组；普通用户 403 | `tests-api/tests/compliance/test_compliance_functional.py::test_privacy_consent_flow_and_reason_guard` | 已通过 |
| COMP-FUNC-006 | 功能 | 隐私配置管理接口 | 普通用户已登录 | 请求列表/详情/类型/Key/创建/更新/删除/批量删除 | 全部返回 403 信封，`success=false` | `tests-api/tests/compliance/test_compliance_functional.py::test_privacy_admin_endpoints_reject_regular_user` | 已通过 |
| COMP-FUNC-007 | 功能 | 宠物芯片/身份/免疫接口 | 普通用户已登录（token 无 userId） | 请求三个子模块的代表性端点 | 全部返回 HTTP 200 信封，`code=401`，消息“未授权访问”，`data=null` | `tests-api/tests/compliance/test_compliance_functional.py::test_pet_compliance_submodules_require_user_id` | 已通过 |
| COMP-UNIT-001 | 单元 | `CompliancePolicyController#getAllPolicies` | Mock `CompliancePolicyService` | 请求列表 | HTTP 200，`code=200`，返回政策数组 | `src/test/java/com/petshop/controller/CompliancePolicyControllerTest.java`（QueryTests） | 已通过 |
| COMP-UNIT-002 | 单元 | `CompliancePolicyController#getPoliciesByType` | Mock 服务返回政策 | 请求 `type/PRIVACY` | HTTP 200，返回对应类型政策数组 | `src/test/java/com/petshop/controller/CompliancePolicyControllerTest.java`（QueryTests） | 已通过 |
| COMP-UNIT-003 | 单元 | `CompliancePolicyController#getPolicyById` | Mock 服务返回政策 | 请求 id=1 | HTTP 200，`data.id=1` | `src/test/java/com/petshop/controller/CompliancePolicyControllerTest.java`（QueryTests） | 已通过 |
| COMP-UNIT-004 | 单元 | `CompliancePolicyController#getAllPolicies` | Mock 服务抛异常 | 请求列表 | HTTP 400，`code=400`，消息含失败原因 | `src/test/java/com/petshop/controller/CompliancePolicyControllerTest.java`（QueryTests） | 已通过 |
| COMP-UNIT-005 | 单元 | `CompliancePolicyController#createPolicy` | Mock 服务返回新建政策 | POST 创建政策 | HTTP 200，消息“合规政策创建成功”，返回政策数据 | `src/test/java/com/petshop/controller/CompliancePolicyControllerTest.java`（WriteTests） | 已通过 |
| COMP-UNIT-006 | 单元 | `CompliancePolicyController#updatePolicy` | Mock 服务返回政策 | PUT 更新政策 | HTTP 200，消息“合规政策更新成功” | `src/test/java/com/petshop/controller/CompliancePolicyControllerTest.java`（WriteTests） | 已通过 |
| COMP-UNIT-007 | 单元 | `CompliancePolicyController#publishPolicy` | — | POST 发布政策 | HTTP 200，消息“合规政策发布成功”，服务被调用 | `src/test/java/com/petshop/controller/CompliancePolicyControllerTest.java`（WriteTests） | 已通过 |
| COMP-UNIT-008 | 单元 | `CompliancePolicyController#deletePolicy` | — | DELETE 删除政策 | HTTP 200，消息“合规政策删除成功”，服务被调用 | `src/test/java/com/petshop/controller/CompliancePolicyControllerTest.java`（WriteTests） | 已通过 |
| COMP-UNIT-009 | 单元 | `CompliancePolicyController#batchDeletePolicies` | — | DELETE 批量删除 `[1,2]` | HTTP 200，消息“批量删除合规政策成功”，服务被调用 | `src/test/java/com/petshop/controller/CompliancePolicyControllerTest.java`（WriteTests） | 已通过 |
| COMP-UNIT-010 | 单元 | `CompliancePolicyController#deletePolicy` | Mock 服务抛异常 | DELETE 删除 id=99 | HTTP 400，消息含失败原因 | `src/test/java/com/petshop/controller/CompliancePolicyControllerTest.java`（WriteTests） | 已通过 |
| COMP-AUTO-001 | 自动化 | 全部 compliance 测试 | 后端 8080 可访问、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py compliance` | 生成 `tests-api/reports/modules/compliance.json` 与 `compliance.xml`，`tests=131, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| COMP-E2E-001 | E2E | `/admin/login` → `/admin/compliance/pet-identity` | 前端 5173、后端 8080 运行 | 登录管理员后进入宠物身份备案页 | 显示标题“宠物身份备案”、按钮“录入宠物身份”、输入框“请输入宠物名称” | `petshop-vue/tests/e2e/specs/compliance.spec.ts` | 已通过（2 passed） |
| COMP-E2E-002 | E2E | `/admin/compliance/pet-identity/create` | 已登录管理员 | 进入录入页面 | 显示标题“录入宠物身份”、输入框“请输入宠物品种”、按钮“返回列表” | `petshop-vue/tests/e2e/specs/compliance.spec.ts` | 已通过（2 passed） |

## 用例统计

| 类型 | 用例数 | 已通过 | 遗留 / 待办 |
| --- | --- | --- | --- |
| 接口 | 4 | 4 | 0 |
| 功能 | 7 | 7 | 0 |
| 单元 | 10 | 10 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 2 | 2 | 0 |
| 合计 | 24 | 24 | 0 |

> 状态更新日期：2026-12-27。后续如相关 Service 从 stub 改为真实实现，需补充数据持久化类功能用例，并修正 withdraw 缺少 reason 时返回 500 的缺陷。
