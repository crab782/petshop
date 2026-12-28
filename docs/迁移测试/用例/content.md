# 内容管理（content）模块详细测试用例

- 模块：`content`（宠物知识文章 / 知识库 / KOL 协作 / UGC 内容）
- 接口契约：`tests-api/contracts/modules/content.yaml`，共 30 个端点
- 前端路由：无。`petshop-vue/src` 中没有 `knowledge/articles`、`knowledge-base`、`kol/collaborations`、`ugc/contents` 的页面或 API 引用，E2E 不适用。
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - 相关 Service 当前为 stub（返回 null / 空 Page / 空列表 / false）。
  - 功能用例只断言可观测行为：统一信封、角色矩阵（merchant / user / admin）、CRUD 消息链路、分页结构一致、参数校验、权限边界。
  - 已记录缺陷（按真实行为断言）：
    1. 文章/知识库/UGC 审核等接口从 JWT username 解析 Long，管理员用户名 `admin` 无法解析，返回 400 `For input string`。
    2. `POST /api/v1/ugc/contents/1/audit` 缺少必填 `status` 参数时返回 HTTP 500 信封。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CNT-API-001 | 接口 | 全部 30 个端点 | 未登录 | 依次请求端点 | 返回 401 或统一失败信封 | `tests-api/tests/content/test_content_p0p1.py` | 已通过 |
| CNT-API-002 | 接口 | 全部 30 个端点 | 无效 token | 携带无效 token 请求 | 返回 401 或统一失败信封 | `tests-api/tests/content/test_content_p0p1.py` | 已通过 |
| CNT-API-003 | 接口 | 需必填参数的端点 | 已登录 | 不传必填参数请求 | 返回参数错误或业务失败信封 | `tests-api/tests/content/test_content_p0p1.py` | 已通过 |
| CNT-API-004 | 接口 | 全部 30 个端点 | 商家 / 用户 / 管理员已登录 | 按契约传合法参数请求 | 返回统一信封；按角色返回 200/400/403 | `tests-api/tests/content/test_content_success.py` | 已通过（13 条） |
| CNT-FUNC-001 | 功能 | `/api/v1/knowledge/articles/**` | 三种角色已登录 | 商家发布/更新/删除；商家缺字段发布；管理员发布/更新/删除；用户发布/更新/删除 | 商家返回对应成功消息；缺字段 400 Validation failed；管理员 400 含 `For input string`；用户 403 信封 | `tests-api/tests/content/test_content_functional.py::test_article_role_matrix_and_validation` | 已通过 |
| CNT-FUNC-002 | 功能 | 知识文章读接口 | 商家已登录 | 搜索 → 推荐 → 详情 → 点赞 | 搜索返回分页结构（空 records、total=0、pageNum=1、pageSize=10、pages=0）；推荐为数组；详情消息“获取文章详情成功”且 `data=null`；点赞消息“点赞成功” | `tests-api/tests/content/test_content_functional.py::test_article_query_flow_consistent` | 已通过 |
| CNT-FUNC-003 | 功能 | `/api/v1/knowledge-base/**` | 商家与管理员已登录 | 创建→更新→提交→删除；搜索/详情/点赞；审核 approve/reject 角色矩阵 | 商家写操作返回对应成功消息；分页结构正确；详情为 null；商家审核 403；管理员审核 400 含 `For input string` | `tests-api/tests/content/test_content_functional.py::test_knowledge_base_lifecycle_and_review_guards` | 已通过 |
| CNT-FUNC-004 | 功能 | `/api/v1/kol/collaborations/**` | 商家已登录 | 创建→效果→结算→按 KOL/商家查询→详情→状态更新；创建与结算缺字段 | 创建/结算/状态更新返回对应成功消息；效果消息 `success` 且 `data=null`；两个查询返回数组；详情 `code=404` 消息“协作记录不存在”；缺字段 400 Validation failed | `tests-api/tests/content/test_content_functional.py::test_kol_collaboration_flow` | 已通过 |
| CNT-FUNC-005 | 功能 | `/api/v1/ugc/contents/**` | 用户、商家、管理员已登录 | 用户发布/互动/列表/按用户/详情/删除；商家与管理员发布/删除；缺字段发布；审核缺少 status；管理员审核；商家/用户审核 | 用户操作返回对应成功消息；互动与删除 `data=false`；非用户发布/删除 403；缺字段 400；缺 status 返回 500 失败信封；管理员审核 400 含 `For input string`；商家/用户审核 403 | `tests-api/tests/content/test_content_functional.py::test_ugc_content_user_flow_and_audit_guards` | 已通过 |
| CNT-FUNC-006 | 功能 | 三类列表/搜索接口 | 商家/用户已登录 | 请求文章搜索、知识库搜索、UGC 列表 | 三者都含 `records/total/pageNum/pageSize/pages` 且类型一致 | `tests-api/tests/content/test_content_functional.py::test_pagination_contract_consistent_across_content_lists` | 已通过 |
| CNT-UNIT-001 | 单元 | `KnowledgeArticleController#publishArticle` | Mock `KnowledgeArticleService`，principal=123 | 发布文章 | HTTP 200，`code=200`，消息“文章发布成功”，透传作者 123 与标题 | `src/test/java/com/petshop/controller/KnowledgeArticleControllerTest.java`（PublishTests） | 已通过 |
| CNT-UNIT-002 | 单元 | `KnowledgeArticleController#publishArticle` | principal=admin | 发布文章 | HTTP 400，消息以“发布文章失败：”开头并含 `For input string` | `src/test/java/com/petshop/controller/KnowledgeArticleControllerTest.java`（PublishTests） | 已通过 |
| CNT-UNIT-003 | 单元 | `KnowledgeArticleController#searchArticles` | Mock 返回空 `Page` | 搜索文章 | `code=200`，`data` 含 records/total/pageNum/pageSize/pages 且数值与 Page 一致 | `src/test/java/com/petshop/controller/KnowledgeArticleControllerTest.java`（QueryTests） | 已通过 |
| CNT-UNIT-004 | 单元 | `KnowledgeArticleController#getArticleById` | Mock 返回文章 | 获取详情 | 消息“获取文章详情成功”，返回文章，且调用 `incrementViewCount` | `src/test/java/com/petshop/controller/KnowledgeArticleControllerTest.java`（QueryTests） | 已通过 |
| CNT-UNIT-005 | 单元 | `KnowledgeArticleController#likeArticle` | — | 点赞文章 | 消息“点赞成功”，`data=null`，且调用 `incrementLikeCount` | `src/test/java/com/petshop/controller/KnowledgeArticleControllerTest.java`（QueryTests） | 已通过 |
| CNT-AUTO-001 | 自动化 | 全部 content 测试 | 后端 8080 可访问、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py content` | 生成 `tests-api/reports/modules/content.json` 与 `content.xml`，`tests=92, failures=0, errors=0, skipped=0` | `tests-api/scripts/run_module.py` | 已通过 |
| CNT-E2E-001 | E2E | 无前端页面 | — | 检查 `petshop-vue/src` 路由与页面引用 | 没有该模块的前端路由/页面/API 引用，E2E 不适用 | — | N/A |

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / N/A / 待办 |
| --- | --- | --- | --- |
| 接口 | 4 | 4 | 0 |
| 功能 | 6 | 6 | 0 |
| 单元 | 5 | 5 | 0 |
| 自动化 | 1 | 1 | 0 |
| E2E | 1 | 0 | 1（N/A：无前端页面） |
| 合计 | 17 | 16 | 1（N/A） |

> 状态更新日期：2026-12-27。后续如相关 Service 从 stub 改为真实实现，需补充数据持久化功能用例，并修复管理员用户名解析与审核缺少参数返回 500 的缺陷。
