# promotion（促销营销）模块详细测试用例

- 模块：`promotion`（秒杀活动、满减活动）
- 接口契约：`tests-api/contracts/modules/promotion.yaml`（36 个端点）
- 控制器：`FlashSaleController`（`/api/admin/flash-sales`）、`PromotionFullReductionController`（`/api/promotion/full-reduction`）
- 前端路由：`/admin/platform/promotion-rules`（优惠规则管理）
- 测试账号：管理员 `admin / 123456`
- 说明：
  - p0p1（76 passed）覆盖全部 36 个端点；success 1 条；本轮新增 functional 6 条、单元 4 条、E2E 1 条。
  - 秒杀列表/active 无数据返回 200；详情不存在返回 404 `秒杀活动不存在`。
  - 满减详情不存在返回 HTTP 200 但业务码 500 `活动不存在`；缺参/`check` 缺 promotionId 返回 500。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PROMO-API-001 | 接口 | 全部 36 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400（76 passed） | `tests-api/tests/promotion/test_promotion_p0p1.py` | 已通过 |
| PROMO-API-002 | 接口 | promotion 代表接口 | 管理员已登录 | 分组请求代表接口 | 按真实行为断言（1 passed） | `tests-api/tests/promotion/test_promotion_success.py` | 已通过 |
| PROMO-FUNC-001 | 功能 | 秒杀列表 | 管理员已登录 | GET /api/admin/flash-sales | 200 success，total=0 | `tests-api/tests/promotion/test_promotion_functional.py` | 已通过 |
| PROMO-FUNC-002 | 功能 | 进行中秒杀 | 管理员已登录 | GET /api/admin/flash-sales/active | 200 success，data=[] | 同上 | 已通过 |
| PROMO-FUNC-003 | 功能 | 秒杀详情不存在 | 管理员已登录 | GET /api/admin/flash-sales/999 | 404 `秒杀活动不存在` | 同上 | 已通过 |
| PROMO-FUNC-004 | 功能 | 满减列表 | 管理员已登录 | GET /api/promotion/full-reduction | 200 success | 同上 | 已通过 |
| PROMO-FUNC-005 | 功能 | 满减详情不存在 | 管理员已登录 | GET /api/promotion/full-reduction/1 | HTTP 200，业务码 500 `活动不存在` | 同上 | 已通过 |
| PROMO-FUNC-006 | 功能 | 满减校验缺参 | 管理员已登录 | POST /api/promotion/full-reduction/check | 500，含 Required request parameter | 同上 | 已通过 |
| PROMO-UNIT-001 | 单元 | FlashSaleController | Mock FlashSaleService | getFlashSales | 返回 success，total=0 | `src/test/java/com/petshop/promotion/PromotionControllersTest.java` | 已通过 |
| PROMO-UNIT-002 | 单元 | FlashSaleController | Mock FlashSaleService | getFlashSaleById 不存在 | 返回 404 | 同上 | 已通过 |
| PROMO-UNIT-003 | 单元 | PromotionFullReductionController | Mock PromotionFullReductionService | getList | 返回 success，totalElements=0 | 同上 | 已通过 |
| PROMO-UNIT-004 | 单元 | PromotionFullReductionController | Mock PromotionFullReductionService | getById 不存在 | 返回 success=false `活动不存在` | 同上 | 已通过 |
| PROMO-AUTO-001 | 自动化 | 全部 promotion 测试 | 后端 8080 运行 | `python3 scripts/run_module.py promotion` | `tests=83, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| PROMO-E2E-001 | E2E | `/admin/platform/promotion-rules` | admin 登录 | 打开优惠规则管理页 | 显示“优惠规则管理” | `petshop-vue/tests/e2e/specs/promotion.spec.ts` | 已通过 |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **满减详情不存在返回 HTTP 200 + 业务码 500**（`活动不存在`），HTTP 状态与业务码不一致。
2. **缺必填参数返回 500**：`/api/promotion/full-reduction/check` 缺 `promotionId` 返回 500（期望 400）。
3. **满减列表无数据时 data 为 null**：前端需兼容 null。
4. **前端 `promotion-rules` 页面调用 platform-operations API 而非本模块契约端点**。

已知限制：promotion 仅 2 个控制器；单元测试仅覆盖 2 个控制器代表方法；E2E 仅覆盖 1 个静态/配置页面。
