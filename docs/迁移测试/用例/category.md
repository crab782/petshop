# 类目管理（category）模块详细测试用例

- 模块：`category`（类目 / 服务类目 / 准入规则 / 类目操作日志）
- 接口契约：`tests-api/contracts/modules/category.yaml`，共 46 个端点
- 前端路由：`/admin/service-categories`、`/admin/service-categories/edit`、`/admin/service-categories/import`
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`
- 说明：
  - `/api/admin/categories` 为真实数据库实现，功能用例覆盖真实 CRUD、过滤、树结构和校验。
  - 其余子模块（准入规则、操作日志、服务类目、服务模板）多数 Service 为 stub，且受 `@RequirePermission` 保护，当前管理员/商家 JWT 会被 `PermissionAspect` 拒绝；功能用例只断言可观测行为（统一信封、403 权限守卫、公开接口返回结构）。
  - 本轮修复 2 个真实缺陷：`AdminCategoryService.createCategory` 缺少 `merchant_id/sort/product_count/status` 默认值导致创建接口 500；前端 `tree.vue` 在 `expandAllNodes` 初始化前调用导致服务类目页空白。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAT-API-001 | 接口 | 40 个需登录端点 | 未登录 | 依次请求端点 | 返回 401 或统一失败信封 | `tests-api/tests/category/test_category_p0p1.py` | 已通过 |
| CAT-API-002 | 接口 | 40 个需登录端点 | 无效 token | 携带无效 token 请求 | 返回 401 或统一失败信封 | `tests-api/tests/category/test_category_p0p1.py` | 已通过 |
| CAT-API-003 | 接口 | 需必填参数的端点 | 已登录 | 不传必填参数请求 | 返回参数错误或业务失败信封 | `tests-api/tests/category/test_category_p0p1.py` | 已通过 |
| CAT-API-004 | 接口 | 6 个公开端点（API-CAT-0041~0046） | 未登录 | 不执行未登录/无效 token 子用例 | 契约标记 `requires_login=False`，跳过 12 条未登录/无效 token 用例 | `tests-api/tests/category/test_category_p0p1.py` | 跳过（合理：公开接口） |
| CAT-API-005 | 接口 | 全部 46 个端点 | 管理员 / 商家已登录 | 按契约传合法参数请求 | 返回统一信封；受保护端点返回 403 信封 | `tests-api/tests/category/test_category_success.py` | 已通过 |
| CAT-FUNC-001 | 功能 | `/api/admin/categories/**` | 管理员已登录 | 创建 → 查列表/树 → 更新 → 特殊规则 → 批量排序 → 切换状态 → 删除 | 创建 201 并持久化；列表/树可见；更新与规则生效；排序 `updatedCount=1`；切换后 `enabled=false` 过滤可见；删除后列表不可见 | `tests-api/tests/category/test_category_functional.py::test_category_crud_lifecycle_persists` | 已通过 |
| CAT-FUNC-002 | 功能 | `GET /api/admin/categories`（enabled/level/parentId 过滤） | 管理员已登录，存在父子分类 | 分别按 level=1/2、parentId、enabled=false 查询 | 返回项全部满足过滤条件；父子记录按条件正确隔离 | `tests-api/tests/category/test_category_functional.py::test_category_filters_isolate_records` | 已通过 |
| CAT-FUNC-003 | 功能 | `GET /api/admin/categories` 与 `/tree` | 管理员已登录 | 对比平铺列表与树节点 | 树中每个节点都在列表中存在且名称一致；树内 id 不重复 | `tests-api/tests/category/test_category_functional.py::test_category_tree_matches_flat_list` | 已通过 |
| CAT-FUNC-004 | 功能 | `/api/admin/categories/**` 校验 | 管理员已登录，存在含子分类的父分类 | 更新不存在 id、规则缺 specialRules、删除不存在 id、重复 code 创建、删除含子分类父级 | 分别返回 404/400/400/失败信封/400，消息与失败原因对应 | `tests-api/tests/category/test_category_functional.py::test_category_validation_guards` | 已通过 |
| CAT-FUNC-005 | 功能 | 受 `@RequirePermission` 保护的类目相关端点 | 管理员已登录 | 请求规则列表/统计、操作日志、服务类目子级、服务模板 | 统一返回 403 信封，`success=false` | `tests-api/tests/category/test_category_functional.py::test_category_permission_guard_is_consistent` | 已通过 |
| CAT-FUNC-006 | 功能 | 商家侧类目准入接口 | 未登录 / 商家已登录 | 请求 requirements（service/product）；请求 available；商家 token 请求 validate | 公开 requirements 返回 200 与数组；受保护接口返回 403 信封 | `tests-api/tests/category/test_category_functional.py::test_category_merchant_public_and_guarded_endpoints` | 已通过 |
| CAT-UNIT-001 | 单元 | `AdminCategoryController#getAllCategories` | Mock `AdminCategoryService` | 请求列表 | HTTP 200，`code=200`，返回分类数组 | `src/test/java/com/petshop/controller/api/AdminCategoryControllerTest.java`（ListAndTreeTests） | 已通过 |
| CAT-UNIT-002 | 单元 | `AdminCategoryController#getAllCategories` | Mock `AdminCategoryService` | 带 `enabled=true&level=1` 请求 | 过滤参数原样传给服务层 | `src/test/java/com/petshop/controller/api/AdminCategoryControllerTest.java`（ListAndTreeTests） | 已通过 |
| CAT-UNIT-003 | 单元 | `AdminCategoryController#createCategory` | Mock `AdminCategoryService` | 请求体传 name/code/level | HTTP 201，消息“分类创建成功”，返回新建分类 | `src/test/java/com/petshop/controller/api/AdminCategoryControllerTest.java`（CreateTests） | 已通过 |
| CAT-UNIT-004 | 单元 | `AdminCategoryController#createCategory` | Mock 服务抛重复编码异常 | 请求创建 | 异常向上传播，根因消息“分类代码已存在” | `src/test/java/com/petshop/controller/api/AdminCategoryControllerTest.java`（CreateTests） | 已通过 |
| CAT-UNIT-005 | 单元 | `AdminCategoryController#updateCategory` | Mock 服务查不到分类 | 更新不存在的 id | HTTP 404，`code=404`，消息“分类不存在” | `src/test/java/com/petshop/controller/api/AdminCategoryControllerTest.java`（UpdateAndRulesTests） | 已通过 |
| CAT-UNIT-006 | 单元 | `AdminCategoryController#updateCategory` | Mock 服务返回更新结果 | 更新已存在分类 | HTTP 200，消息“分类更新成功”，名称已更新 | `src/test/java/com/petshop/controller/api/AdminCategoryControllerTest.java`（UpdateAndRulesTests） | 已通过 |
| CAT-UNIT-007 | 单元 | `AdminCategoryController#updateSpecialRules` | — | 请求体为空对象 | HTTP 400，消息“特殊规则不能为空” | `src/test/java/com/petshop/controller/api/AdminCategoryControllerTest.java`（UpdateAndRulesTests） | 已通过 |
| CAT-UNIT-008 | 单元 | `AdminCategoryController#deleteCategory` | — | 删除存在分类 | HTTP 200，消息“分类删除成功”，服务被调用 | `src/test/java/com/petshop/controller/api/AdminCategoryControllerTest.java`（DeleteTests） | 已通过 |
| CAT-UNIT-009 | 单元 | `AdminCategoryController#deleteCategory` | Mock 服务抛含子分类异常 | 删除含子分类父级 | HTTP 400，消息“该分类下存在子分类，无法删除” | `src/test/java/com/petshop/controller/api/AdminCategoryControllerTest.java`（DeleteTests） | 已通过 |
| CAT-AUTO-001 | 自动化 | 全部 category 测试 | 后端 8080 可访问、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py category` | 生成 `tests-api/reports/modules/category.json` 与 `category.xml`，`tests=159, failures=0, errors=0, skipped=12` | `tests-api/scripts/run_module.py` | 已通过 |
| CAT-E2E-001 | E2E | `/admin/login` → `/admin/service-categories` | 前端 5173、后端 8080 运行 | 登录管理员后进入服务类目管理页 | 显示标题“服务类目管理”、按钮“添加根类目”“批量导入”、卡片“服务类目树” | `petshop-vue/tests/e2e/specs/category.spec.ts` | 已通过（2 passed） |
| CAT-E2E-002 | E2E | `/admin/service-categories/edit` | 已登录管理员 | 进入新增服务类目页 | 显示标题“新增服务类目”、输入框“请输入类目名称”和“请输入类目编码，如：PET_GROOMING” | `petshop-vue/tests/e2e/specs/category.spec.ts` | 已通过（2 passed） |

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / 待办 |
| --- | --- | --- | --- |
| 接口 | 5 | 4 | 1（12 条子用例跳过，公开接口不适用未登录检查） |
| 功能 | 6 | 6 | 0 |
| 单元 | 9 | 9 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 2 | 2 | 0 |
| 合计 | 23 | 22 | 1（合理跳过） |

> 状态更新日期：2026-12-27。后续如准入规则、操作日志、服务类目/模板的 Service 从 stub 实现为真实逻辑，需补充对应的持久化功能用例。
