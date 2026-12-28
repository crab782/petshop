# marketing（营销中心）模块详细测试用例

- 模块：`marketing`（优惠券、会员等级/积分、推广渠道）
- 接口契约：`tests-api/contracts/modules/marketing.yaml`（30 个端点）
- 控制器：`CouponController`（`/api/v1/coupons`）、`MembershipController`（`/api/v1/membership`）、`MarketingChannelController`（`/api/admin/marketing-channels`）
- 前端路由：`/admin/operations/marketing-channel`（静态占位页“功能开发中”）；`/admin/operations/marketing-activity`（营销活动页面，调用 `@/api/platform-operations`，不属于本模块 30 个端点）
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - 现有 p0p1（64 条）覆盖全部 30 个端点的未登录/无效 token/缺参，success（3 条）按控制器分组断言响应；本轮新增功能 6 条、单元 20 条、E2E 2 条。
  - Coupon/MarketingChannel Controller 无 `@PreAuthorize`，所有已登录角色行为一致。Membership 写接口有 `@PreAuthorize`，但空 body 校验先于权限返回 400。
  - CouponService/MembershipService/MarketingChannelService 为 stub：多数返回空数据；`ApiResponse.success(null)` 命中 `success(String)` 重载导致 `message=null`。
  - 已知缺陷见文末，测试按当前真实行为断言。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MKT-API-001 | 接口 | 全部 30 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400（64 条） | `tests-api/tests/marketing/test_marketing_p0p1.py` | 已通过 |
| MKT-API-002 | 接口 | Coupon/Membership/MarketingChannel 代表接口 | 用户已登录 | 分组请求代表接口 | Coupon 不存在 500 `优惠券不存在`，缺参 500；Membership 查询 200 空结构，空 body 400；MarketingChannel 列表/搜索 500 空指针，概览 200 `data=null`（3 条） | `tests-api/tests/marketing/test_marketing_success.py` | 已通过 |
| MKT-FUNC-001 | 功能 | Coupon 查询与缺参 | 管理员/用户/商家已登录 | available?userId=1、user/1、999/statistics；GET 999；缺 userId | 三角色查询 200 `success=true,data=null,message=null`；不存在 200 code=500 `优惠券不存在`；缺 userId 返回 HTTP 500 `Required request parameter 'userId'` | `tests-api/tests/marketing/test_marketing_functional.py::test_coupon_reads_role_matrix_and_stub` | 已通过 |
| MKT-FUNC-002 | 功能 | Coupon 写操作 | 管理员/用户已登录 | POST create/claim/use；PUT status；DELETE；缺 status | 写操作 200 `success=true,data=null,message=null`；不存在更新/删除 200 code=500 `优惠券不存在`；缺 status HTTP 500 `Required request parameter 'status'` | `tests-api/tests/marketing/test_marketing_functional.py::test_coupon_writes_are_stub_without_role_guard` | 已通过 |
| MKT-FUNC-003 | 功能 | Membership 查询 | 管理员/用户/商家已登录 | GET levels、levels/active、level/1、benefits/1 | 三角色均 200；levels 返回 `data={}`；active 返回 `[]`；详情/权益返回 stub `data=null,message=null` | `tests-api/tests/marketing/test_marketing_functional.py::test_membership_reads_available_to_all_roles` | 已通过 |
| MKT-FUNC-004 | 功能 | Membership 写权限与校验 | 管理员/用户/商家已登录 | 有效 body 创建/更新/删除/积分；角色不足；空 body | admin 创建/更新/删除/积分 200；user/merchant 对 levels 写 403 `权限不足，无法访问该资源`；merchant 可积分更新，user 403；三角色空 body 均 HTTP 400 `Validation failed`（校验先于权限） | `tests-api/tests/marketing/test_marketing_functional.py::test_membership_write_role_guards` | 已通过 |
| MKT-FUNC-005 | 功能 | 营销渠道查询 | 管理员/用户/商家已登录 | list/search/1/stats/overview/date-range/analyze；缺日期 | 三角色列表/搜索 HTTP 500 空指针（`channelPage` 为 null）；详情 404 `推广渠道不存在`；stats/overview 200 `data=null`；date-range 200 `[]`；analyze 200 `{}`；缺日期 500 | `tests-api/tests/marketing/test_marketing_functional.py::test_marketing_channel_reads_role_matrix_and_stub` | 已通过 |
| MKT-FUNC-006 | 功能 | 营销渠道写操作 | 管理员/用户已登录 | POST/PUT/activate/deactivate/delete/batch | 三种角色均可调用（无角色限制）；POST 返回 201 `创建成功`；PUT/启停/删除返回固定成功消息与 `data=null`；批量删除返回 `批量删除成功` | `tests-api/tests/marketing/test_marketing_functional.py::test_marketing_channel_writes_are_stub_without_role_guard` | 已通过 |
| MKT-UNIT-001 | 单元 | `CouponController#createCoupon/claimCoupon/useCoupon` | Mock CouponService | 调用创建/领取/使用 | 透传请求与 userId=1；返回服务响应 | `src/test/java/com/petshop/marketing/MarketingControllersTest.java` | 已通过 |
| MKT-UNIT-002 | 单元 | `CouponController` 查询方法 | Mock CouponService | available/user/statistics | 透传参数并返回服务响应 | 同上 | 已通过 |
| MKT-UNIT-003 | 单元 | `CouponController#getCouponById` | Mock CouponService | 不存在/存在 | 不存在返回 500 `优惠券不存在`；存在返回 200 与优惠券 | 同上 | 已通过 |
| MKT-UNIT-004 | 单元 | `CouponController#deleteCoupon` | Mock CouponService | 不存在/存在 | 不存在返回错误；存在时软删除 status=deleted 并 updateById | 同上 | 已通过 |
| MKT-UNIT-005 | 单元 | `CouponController#updateCouponStatus` | Mock CouponService | 不存在/存在 | 不存在返回错误；存在时更新状态并返回 `状态更新成功` | 同上 | 已通过 |
| MKT-UNIT-006 | 单元 | `MembershipController#createMembershipLevel` | Mock MembershipService | 正常/返回 null | 返回成功信封；null 数据时仍为 `code=200,message=success,data=null` | 同上 | 已通过 |
| MKT-UNIT-007 | 单元 | `MembershipController` 查询与积分方法 | Mock MembershipService | level/points/benefits | 透传服务响应 | 同上 | 已通过 |
| MKT-UNIT-008 | 单元 | `MembershipController` 列表方法 | Mock MembershipService | all/active | 包装为成功信封并返回服务数据 | 同上 | 已通过 |
| MKT-UNIT-009 | 单元 | `MembershipController#updateLevel/deleteLevel` | Mock MembershipService | 调用更新/删除 | 返回成功信封与 `删除成功` | 同上 | 已通过 |
| MKT-UNIT-010 | 单元 | `MembershipController` 权限注解 | 反射读取注解 | 检查 PreAuthorize | create/update/delete 为 ADMIN；points 为 ADMIN/MERCHANT | 同上 | 已通过 |
| MKT-UNIT-011 | 单元 | `MarketingChannelController#getChannels` | Mock Service 返回 Page | 分页查询 | 映射为 PageResponse（data/total/page/pageSize/totalPages） | 同上 | 已通过 |
| MKT-UNIT-012 | 单元 | `MarketingChannelController#getChannels` 异常 | Mock 抛异常 | 分页查询 | 返回 500 `获取推广渠道列表失败：...` | 同上 | 已通过 |
| MKT-UNIT-013 | 单元 | `MarketingChannelController#searchChannels` | Mock Service | 正常/异常 | 正常返回列表；异常返回 500 搜索失败消息 | 同上 | 已通过 |
| MKT-UNIT-014 | 单元 | `MarketingChannelController#getChannelById` | Mock Service | null/存在/异常 | 404 `推广渠道不存在` / 200 / 500 | 同上 | 已通过 |
| MKT-UNIT-015 | 单元 | `MarketingChannelController#createChannel` | Mock Service | 正常/异常 | 201 `创建成功` / 500 | 同上 | 已通过 |
| MKT-UNIT-016 | 单元 | `MarketingChannelController#updateChannel` | Mock Service | 正常/异常 | 路径 ID 覆盖 DTO id；异常返回 500 | 同上 | 已通过 |
| MKT-UNIT-017 | 单元 | `MarketingChannelController#delete/batch` | Mock Service | 删除/批量删除 | 返回 `删除成功`/`批量删除成功` | 同上 | 已通过 |
| MKT-UNIT-018 | 单元 | `MarketingChannelController#activate/deactivate` | Mock Service | 启停 | 返回 `激活成功`/`停用成功` | 同上 | 已通过 |
| MKT-UNIT-019 | 单元 | `MarketingChannelController` 统计/概览/分析 | Mock Service | stats/overview/date-range/analyze | 透传服务结果 | 同上 | 已通过 |
| MKT-UNIT-020 | 单元 | `MarketingChannelController#deleteChannel` 异常 | Mock 抛异常 | 删除 | 返回 500 `删除推广渠道失败：...` | 同上 | 已通过 |
| MKT-AUTO-001 | 自动化 | 全部 marketing 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py marketing` | 生成 `reports/modules/marketing.{json,xml}`，`tests=73, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| MKT-E2E-001 | E2E | `/admin/operations/marketing-channel` | admin 登录 | 打开营销渠道页 | 显示“营销渠道管理”“功能开发中”“营销渠道管理正在开发中...” | `petshop-vue/tests/e2e/specs/marketing.spec.ts` | 已通过 |
| MKT-E2E-002 | E2E | `/admin/operations/marketing-activity` | admin 登录 | 打开营销活动页并切换秒杀 | 显示“营销活动管理”、拼团/秒杀/创建活动按钮、活动名称输入框；切换后页面仍可见 | `petshop-vue/tests/e2e/specs/marketing.spec.ts` | 已通过 |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **Coupon 接口无角色限制**：`/api/v1/coupons/**` 无 `@PreAuthorize`，管理员/用户/商家行为一致。
2. **MarketingChannel 接口无角色限制**：`/api/admin/marketing-channels/**` 无 `@PreAuthorize`，管理员/用户/商家行为一致。
3. **Membership 校验先于权限**：`POST /levels` 与 `POST /points` 空 body 对所有角色返回 400 `Validation failed`，角色不足时返回 403。
4. **CouponService/MembershipService stub**：查询/写入返回 `data=null`；`ApiResponse.success(null)` 命中 `success(String)` 重载导致 `message=null`。
5. **MarketingChannel 列表/搜索空指针**：service 返回 `Page=null`，控制器捕获后返回 HTTP 500（`channelPage` 为 null）。
6. **日期范围统计缺参返回 500**：`/stats/date-range` 缺 `startDate`/`endDate` 返回 HTTP 500（期望 400）。
7. **营销渠道前端页面为占位**：`/admin/operations/marketing-channel` 仅静态“功能开发中”，未调用 marketing 契约接口；`/admin/operations/marketing-activity` 调用平台运营活动 API，不属于本模块 30 端点。

已知限制：营销 Service 多为 stub，无法验证优惠券发放/核销、会员等级升级、积分变动、渠道统计真实数据流；单元测试不启动 Spring 容器，`@PreAuthorize` 仅通过注解存在性断言，HTTP 权限行为由功能测试覆盖。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / N/A |
| --- | --- | --- | --- |
| 接口 | 2（64 + 3 条 pytest 用例） | 2 | 0 |
| 功能 | 6 | 6 | 0 |
| 单元 | 20（JUnit tests） | 20 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 2 | 2 | 0 |
| 合计 | 31 | 31 | 0 |

> 状态更新日期：2026-12-27。`run_module marketing` 为 `73 tests, 0 failed, 0 errors, 0 skipped`；E2E `2 passed (3.8s)`；单元测试 `20 tests, 0 failures, 0 errors`。
