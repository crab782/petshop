# ERP 模块详细测试用例

- 模块：`erp`（平台端 ERP `/api/admin/erp/**` 140 个端点、商家端 ERP `/api/merchant/erp/**` 141 个端点，共 281）
- 接口契约：`tests-api/contracts/modules/erp.yaml`
- 前端路由：管理后台 `/admin/erp/**`（店铺审核 `/admin/erp/shop/audit`、店铺等级 `/admin/erp/shop/level` 等，路由见 `petshop-vue/src/router/modules/admin-erp.ts`）
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - 19 个 ERP 控制器（佣金结算、保证金、财务对账、财务报表、库存、平台营收、商品审核/分类/价格监控/质量、采购、退款、销售、店铺审核/关闭/等级/资质/违规、仓库）Service 多为 stub，成功响应多为 `message=null`、`data=null`。
  - 商家端 141 个契约端点标记 `requires_login=False`，p0p1 跳过其未登录/无效 token 子用例共 282 条；实际需商家 token，管理员/用户返回 403。
  - 接口级验证由 p0p1、3 条 success 用例、281 条契约冒烟（按路径前缀用 admin/merchant token 请求所有端点并断言统一信封）组成。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ERP-API-001 | 接口 | 140 个管理员端点 | 未登录/无效 token | 依次请求端点 | 返回 401/403，不返回业务数据 | `tests-api/tests/erp/test_erp_p0p1.py` | 已通过 |
| ERP-API-002 | 接口 | 281 个带必填参数的端点 | 管理员/商家 token | 不传必填参数请求 | 返回 HTTP >= 400 | 同上 | 已通过 |
| ERP-API-003 | 接口 | 141 个商家端点（契约 `requires_login=False`） | — | 未登录/无效 token 子用例 | 跳过 282 条子用例（141 × 2） | 同上 | 跳过（合理：公开标记） |
| ERP-API-004 | 接口 | 管理员 14 个列表接口、商家 4 个列表接口及缺参场景 | 管理员/商家 token | 调用代表接口 | 管理员列表 200 `data=null`、商家 403；商家带 `merchantId=1` 200 `data=null`、管理员 403；缺 `merchantId` 返回 500（3 条） | `tests-api/tests/erp/test_erp_success.py` | 已通过（3 条） |
| ERP-API-005 | 接口 | 全部 281 个契约端点 | admin（`/api/admin/**`）、merchant（`/api/merchant/**`）token | 逐个请求端点，断言状态码与响应结构 | 状态码在允许集合内；全部返回 JSON 统一信封（code/message/data/success） | `tests-api/tests/erp/test_erp_contract_smoke.py` | 已通过（281 条） |
| ERP-FUNC-001 | 功能 | 14 个 `/api/admin/erp/*/list` | 三种角色已登录 | 管理员/商家/用户分别请求 | 管理员 200、`message=null`、`data=null`、`success=true`；商家与用户 403 `权限不足，无法访问该资源` | `tests-api/tests/erp/test_erp_functional.py::test_admin_list_endpoints_require_admin_role` | 已通过 |
| ERP-FUNC-002 | 功能 | 平台 ERP 详情与受限写接口（店铺审核/等级/资质/违规/商品分类/佣金/退款/关闭） | 管理员已登录 | 查询 8 个详情、调用更新/删除/创建/审批/确认写接口 | 均 HTTP 200、`message=null`、`data=null`、`success=true` | `tests-api/tests/erp/test_erp_functional.py::test_admin_detail_and_stub_writes` | 已通过 |
| ERP-FUNC-003 | 功能 | 平台 ERP 写接口缺参（reject/audit-refund/deduct/generate/sort/adjust/appeal、batch-audit、upload） | 管理员已登录 | 缺必填查询参数或请求体调用 | 返回 HTTP 500、`code=500`；查询参数类消息含 `Required request parameter` 与参数名；batch-audit 含 `JSON parse error`；upload 含 `multipart` | `tests-api/tests/erp/test_erp_functional.py::test_admin_write_validation_returns_500_with_param_names` | 已通过 |
| ERP-FUNC-004 | 功能 | 商家 ERP 读接口（财务/库存/采购/销售/仓库/库位/员工） | 三种角色已登录 | 商家带 `merchantId=1` 请求；不带参数请求；管理员/用户带参请求 | 商家均 200、`message=null`、`data=null`；缺 `merchantId` 返回 500 消息含 `Required request parameter 'merchantId'`；管理员/用户 403 | `tests-api/tests/erp/test_erp_functional.py::test_merchant_read_endpoints_require_merchant_id` | 已通过 |
| ERP-FUNC-005 | 功能 | 商家 ERP 写接口与仓库子资源（对账/成本/供应商/仓库/库位/员工/冷链） | 商家已登录 | 带 `merchantId=1` 调用 11 个写接口；请求库位/员工/冷链列表缺 `warehouseId`；生成报表缺 `type` | 写接口均 200、`message=null`、`data=null`；缺 `warehouseId`/`type` 返回 500 且消息含对应参数名 | `tests-api/tests/erp/test_erp_functional.py::test_merchant_write_stubs_and_location_validation` | 已通过 |
| ERP-FUNC-006 | 功能 | `/api/admin/erp/refund-management/update`、`/{id}`、`/{id}/approve`、`/{id}/reject` | 管理员已登录 | 更新退款、删除退款 1、缺 `opinion` 审批、缺 `reason` 拒绝 | 更新消息 `success`；删除返回 HTTP 200、`code=200`、`success=true` 但消息 `删除失败`；缺参均 500 且消息含参数名 | `tests-api/tests/erp/test_erp_functional.py::test_refund_management_message_inconsistency` | 已通过 |
| ERP-UNIT-001 | 单元 | `ShopAuditController#getList` | Mock 返回 `total=0` | 传 keyword/type/status/分页参数 | 服务收到相同参数，返回同一响应对象，`code=200` | `src/test/java/com/petshop/controller/erp/ShopAuditControllerTest.java`（QueryTests） | 已通过 |
| ERP-UNIT-002 | 单元 | `ShopAuditController#getDetail` | Mock 返回 id=1 审核 | 查询 id=1 | 服务被调用，`data.id=1` | 同上 | 已通过 |
| ERP-UNIT-003 | 单元 | `ShopAuditController#getPendingAudits` | Mock 返回 1 条待审核 | 请求待审核列表 | `data` 长度 1，服务被调用 | 同上 | 已通过 |
| ERP-UNIT-004 | 单元 | `ShopAuditController#getHistory` | Mock 返回 1 条历史 | 查询 shopId=2 历史 | 服务被调用，返回 1 条 | 同上 | 已通过 |
| ERP-UNIT-005 | 单元 | `ShopAuditController#create` | Mock 返回创建结果 | 创建审核记录 | 服务收到同一实体，返回同一响应 | 同上（WriteTests） | 已通过 |
| ERP-UNIT-006 | 单元 | `ShopAuditController#approve` | Mock `auditShop(1,true,"ok")` | 审核通过 | 服务被调用，`data=approved` | 同上 | 已通过 |
| ERP-UNIT-007 | 单元 | `ShopAuditController#reject` | Mock `auditShop(1,false,"资料不全")` | 审核拒绝 | 服务被调用，`data=rejected` | 同上 | 已通过 |
| ERP-AUTO-001 | 自动化 | 全部 erp 测试 | 后端 8080 可访问、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py erp` | 生成 `reports/modules/erp.{json,xml}`，`tests=938, failures=0, errors=0, skipped=282` | `tests-api/scripts/run_module.py` | 已通过 |
| ERP-E2E-001 | E2E | `/admin/login` → `/admin/erp/shop/audit` | 前端 5173、后端 8080 运行 | 登录管理员后进入店铺审核页 | 主区域显示输入框“搜索店铺名称”与“店铺审核列表” | `petshop-vue/tests/e2e/specs/erp.spec.ts` | 已通过（2 passed） |
| ERP-E2E-002 | E2E | `/admin/erp/shop/level` | 已登录管理员 | 进入店铺等级页 | 主区域显示输入框“搜索等级名称”与“店铺等级列表” | 同上 | 已通过（2 passed） |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **成功信封 `message=null`**：ERP 多数接口（平台与商家端）成功时返回 `code=200`、`success=true`，但 `message=null`、`data=null`（stub）。
2. **缺参返回 500**：平台与商家 ERP 多个接口缺少必填查询参数或请求体时返回 HTTP 500（消息含 `Required request parameter ...`、`JSON parse error`、`multipart` 等），期望 400；商家端多数接口要求显式传 `merchantId`。
3. **失败消息仍为成功信封**：`DELETE /api/admin/erp/refund-management/1` 返回消息 `删除失败`，但 HTTP 200、`code=200`、`success=true`。
4. **成功消息不一致**：`PUT /api/admin/erp/refund-management/update` 消息为 `success`，其他 ERP 接口多为 `message=null`；`PUT /api/admin/erp/shop-closure/update` 返回空实体对象而非 `null`。
5. **契约鉴权标记不一致**：141 个 `/api/merchant/erp/**` 契约标记 `requires_login=False`，实际需商家 token；管理员与用户返回 403。
6. **请求方法/格式限制导致 500**：`POST /api/admin/erp/product-audit/batch-audit` 空 body 返回 500 `JSON parse error`；`POST /api/admin/erp/shop-qualification/upload` 非 multipart 返回 500。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / 待办 |
| --- | --- | --- | --- |
| 接口 | 5（含 281 条参数化冒烟） | 5 | 282 条子用例跳过（合理：契约公开标记） |
| 功能 | 6 | 6 | 0 |
| 单元 | 7 | 7 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 2 | 2 | 0 |
| 合计 | 21 | 21 | 0（另有 282 条合理跳过） |

> 状态更新日期：2026-12-27。契约冒烟覆盖 281 个端点的响应结构；Service 多为 stub，功能断言以空数据成功信封、角色 403 与缺参 500 为主。商家 ERP 141 个端点因契约标记为公开而产生 282 条跳过，后续需修正契约。
