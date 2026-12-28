# OA 办公（oa）模块详细测试用例

- 模块：`oa`（OA 办公）
- 接口契约：`tests-api/contracts/modules/oa.yaml`，共 140 个端点
  - 平台端 `/api/admin/oa/**`：88 个（类级 `@PreAuthorize("hasRole('ADMIN')")`）
  - 商家端 `/api/merchant/oa/**`：52 个（当前无鉴权注解，`SecurityConfig` 放行 `/api/merchant/**`）
- 后端控制器：`src/main/java/com/petshop/controller/admin/{OaApprovalController,OaDocumentController,OaMaterialController,OaMeetingController,OaTaskController}.java`、`src/main/java/com/petshop/controller/admin/oa/{ActivityController,AnnouncementController,LogController,NotificationController,RoleController}.java`、`src/main/java/com/petshop/controller/api/MerchantOaController.java`
- 服务层：`Oa*ServiceImpl` 多数为 stub；`ActivityService`、`AnnouncementService`、`NotificationService`、`RoleService` 为真实数据库逻辑
- 前端路由：平台端 `/admin/oa/*`（`petshop-vue/src/router/modules/admin-oa.ts`）；商家端 `/merchant/oa/*`（`petshop-vue/src/router/modules/oa.ts`）
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`；用户 `13412340001 / 123456`
- 说明：
  - p0p1 覆盖全部 140 个端点；因契约中 52 个商家端端点 `requires_login=False`，其未登录/无效 token 用例共 104 条按设计 skip。
  - success 按控制器分组覆盖平台端 88 个端点与商家端 52 个端点的真实响应；functional 覆盖角色矩阵、校验、缺参 500、非法请求体、空导出、提醒测试等行为。
  - 已发现缺陷只记录、不修复，所有断言按当前真实行为编写。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OA-API-001 | 接口 | 全部 140 个端点 | 未登录 | 依次请求全部端点 | 88 个平台端端点返回 401；52 个商家端端点契约 `requires_login=False` 按设计 skip（实际公开可访问） | `tests-api/tests/oa/test_oa_p0p1.py::test_unauthenticated_access` | 已通过（88 passed, 52 skipped） |
| OA-API-002 | 接口 | 全部 140 个端点 | 无效 token | 携带 `invalid.token.value` 请求 | 88 个平台端端点返回 401；52 个商家端端点按设计 skip | `tests-api/tests/oa/test_oa_p0p1.py::test_invalid_token` | 已通过（88 passed, 52 skipped） |
| OA-API-003 | 接口 | 契约标记 `has_required` 的 137 个端点 | 管理员 token | 以 `{}` 请求 / 不传必填查询参数 | 返回 HTTP >= 400（当前多为 500 或 400） | `tests-api/tests/oa/test_oa_p0p1.py::test_missing_required_params` | 已通过（137 passed） |
| OA-API-004 | 接口 | 平台端 88 个端点 | 管理员 token | 按真实契约传合法参数/请求体，覆盖 42 个 GET、9 个 `@Valid` 写接口、stub 写接口、活动/公告/通知/角色/权限真实 CRUD | 返回 HTTP 200 统一信封；查询为 `[]`/`{}`/`null` 或固定统计；写操作返回固定消息及 `data=false/0/null` 或真实主键；下载/导出/统计结构符合当前实现 | `tests-api/tests/oa/test_oa_success.py::test_oa_admin_read_endpoints`、`test_oa_admin_stub_writes_and_validated_outputs`、`test_oa_admin_db_backed_lifecycles` | 已通过（3 条覆盖 88 端点） |
| OA-API-005 | 接口 | 商家端 52 个端点 | 商家 token | 请求统计/导出/审批/公文/会议/任务/资料/提醒全部端点 | 返回 HTTP 200；统计空 Map、列表 `[]`、详情 `null`、动作固定消息且 `data=false/0/null`；4 个导出返回 `application/octet-stream` 空体；上传返回资料 ID 0 | `tests-api/tests/oa/test_oa_success.py::test_oa_merchant_endpoints` | 已通过（1 条覆盖 52 端点） |
| OA-FUNC-001 | 功能 | 平台端 88 个端点角色矩阵 | 匿名、商家、用户、管理员 token | 匿名请求；商家/用户携带满足参数绑定与 `@Valid` 的合法参数请求全部 88 个端点 | 匿名 401；商家/用户均 403 `权限不足，无法访问该资源`、`success=false`、`data=null` | `tests-api/tests/oa/test_oa_functional.py::test_admin_oa_endpoints_require_admin_role` | 已通过 |
| OA-FUNC-002 | 功能 | 商家端 52 个端点鉴权与导出 | 匿名、管理员、商家、用户 token | 匿名请求全部端点；抽取 6 个代表 GET 用四种身份对比 | 全部端点无 401/403（已知安全缺陷）；导出 200 空体；非 multipart 上传 500；代表 GET 四种身份均 200 成功信封 | `tests-api/tests/oa/test_oa_functional.py::test_merchant_oa_endpoints_are_public` | 已通过 |
| OA-FUNC-003 | 功能 | 9 个带 `@Valid` 的平台端写接口（审批流程/实例/动作、资料分类、会议室、签到、任务进度） | 管理员 token | 分别提交 `{}`；再提交合法请求体 | 空体 400、`message=Validation failed`、`success=false`、`data=null`；合法体 200、`success=true`，`data` 依次为 `0/False`（stub） | `tests-api/tests/oa/test_oa_functional.py::test_oa_validation_errors_and_valid_payloads` | 已通过 |
| OA-FUNC-004 | 功能 | 缺必填参数/类型错误/空统计等端点 | 管理员 token | 缺 `startDate/userId` 请求；`startDate=bad`、路径 `abc`；请求 `/approval/stats`、`/announcement/list`、`/announcement/stats` | 缺参/类型错误均 HTTP 500（消息含 `Required request parameter` 或 `Failed to convert value`）；`/approval/stats` 500 `Cannot load from int array because "stats" is null`；两个公告接口恒 500 `An unexpected error occurred: null` | `tests-api/tests/oa/test_oa_functional.py::test_oa_missing_params_and_broken_stats` | 已通过 |
| OA-FUNC-005 | 功能 | 空体真实落库创建、批量接口、不存在资源处理 | 管理员 token | 向活动/公告/通知/角色提交 `{}`；批量接口提交 `{}`/缺 body；请求不存在 id 的更新/删除/启用/发布 | 空体 500 `Field 'name'/'title'/'code' doesn't have a default value`；批量接口 500 JSON 解析/缺 body；活动不存在 400 `Activity not found with id`；公告更新/删除 500；公告发布/下架 200 `公告不存在`/`data=false`；角色不存在 200 `角色不存在`/`data=null`；权限不存在 200 `权限不存在`/`data=false` | `tests-api/tests/oa/test_oa_functional.py::test_oa_invalid_bodies_and_not_found_inconsistency` | 已通过 |
| OA-FUNC-006 | 功能 | 商家端上传/导出/动作/提醒 | 商家 token | 非 multipart 上传；4 个导出带日期与 `type=csv`；审批/任务动作；无 `assigneeId` 更新任务；生成测试提醒后查询列表与未读 | 上传 500 缺 multipart；导出 200 `octet-stream`、空体且无 `Content-Disposition`；动作 200 固定消息且 `data=false`；无 `assigneeId` 更新任务返回 `data=true` 且不调用服务；提醒测试 200 `测试提醒生成成功` 但列表仍 `[]`、未读 `{total:0}` | `tests-api/tests/oa/test_oa_functional.py::test_merchant_oa_stub_and_export_behavior` | 已通过 |
| OA-UNIT-001 | 单元 | `OaApprovalController#createProcess` | Mock 服务返回 7 | POST 合法流程 JSON | 200，`code=200`，`data=7`，服务被调用 | `src/test/java/com/petshop/controller/OaAdminControllersTest.java`（ApprovalTests） | 已通过 |
| OA-UNIT-002 | 单元 | `OaApprovalController#createProcess` | 无服务调用 | POST 缺少 `name` | 400，且未调用服务 | 同上（ApprovalTests） | 已通过 |
| OA-UNIT-003 | 单元 | `OaApprovalController#getProcessList` | Mock 启用流程列表 | GET `?type=leave&active=true` | 200，列表数组，调用 `getAllActiveProcesses` | 同上（ApprovalTests） | 已通过 |
| OA-UNIT-004 | 单元 | `OaApprovalController#getApprovalStats` | Mock 返回 `{3,4,5}` | GET `/stats` | 200，`pendingCount=3`、`approvedCount=4`、`createdCount=5` | 同上（ApprovalTests） | 已通过 |
| OA-UNIT-005 | 单元 | `OaApprovalController#approve` | Mock `approve(10,0,"同意")=false` | POST 合法审批动作 | 200，`data=false`，服务收到 approvalId 与意见 | 同上（ApprovalTests） | 已通过 |
| OA-UNIT-006 | 单元 | `OaDocumentController#createDocument` | Mock 返回 99L | POST 公文 JSON | 200，`message=公文创建成功`，`data=99` | 同上（DocumentTests） | 已通过 |
| OA-UNIT-007 | 单元 | `OaDocumentController#getDocumentStats` | Mock 计数 10/6/4 | GET `/document/5/stats` | 200，`readCount=10`、`confirmCount=6`、`unconfirmedCount=4` | 同上（DocumentTests） | 已通过 |
| OA-UNIT-008 | 单元 | `OaDocumentController#getTrendStats` | 无服务调用 | GET 缺少日期参数 | 400 | 同上（DocumentTests） | 已通过 |
| OA-UNIT-009 | 单元 | `OaDocumentController#getOverviewStats` | Mock 返回 DTO | GET `/stats/overview` | 200 统一信封 | 同上（DocumentTests） | 已通过 |
| OA-UNIT-010 | 单元 | `OaMaterialController#createMaterialCategory` | Mock 返回 5L | POST 合法分类 JSON | 200，`message=资料分类创建成功`，`data=5` | 同上（MaterialTests） | 已通过 |
| OA-UNIT-011 | 单元 | `OaMaterialController#downloadMaterial` | Mock 下载返回 false | GET `/material/1/download` | 200，`downloadUrl=/api/admin/oa/material/1/file`，`message=下载失败` | 同上（MaterialTests） | 已通过 |
| OA-UNIT-012 | 单元 | `OaMaterialController#uploadMaterial` | Mock 返回 8L | multipart 上传文件与标题/描述/公开参数 | 200，`message=资料上传成功`，`data=8`，服务收到 `public` 与文件 | 同上（MaterialTests） | 已通过 |
| OA-UNIT-013 | 单元 | `OaMaterialController#getMaterialCategoryTree` | Mock 返回分类实体 | GET 分类树 | 200，映射出 `categoryName=制度` | 同上（MaterialTests） | 已通过 |
| OA-UNIT-014 | 单元 | `OaMeetingController#createMeetingRoom` | Mock 返回 6 | POST 合法会议室 JSON | 200，`message=会议室创建成功`，`data=6` | 同上（MeetingTests） | 已通过 |
| OA-UNIT-015 | 单元 | `OaMeetingController#getMeetingRoomList` | Mock 返回空列表 | GET `?available=true` | 200 空数组，调用 `getAvailableMeetingRooms` | 同上（MeetingTests） | 已通过 |
| OA-UNIT-016 | 单元 | `OaMeetingController#checkIn` | Mock 返回 false | POST `/meeting/3/checkin` | 200，`message=签到成功`，`data=false`，透传 id=3 | 同上（MeetingTests） | 已通过 |
| OA-UNIT-017 | 单元 | `OaMeetingController#getMeetingStats` | 无服务调用 | GET 缺日期参数 | 400 | 同上（MeetingTests） | 已通过 |
| OA-UNIT-018 | 单元 | `OaMeetingController#getMeetingList` | Mock 区间查询返回空列表 | GET 带 `startDate/endDate` | 200，服务收到当日 00:00:00 至结束日 23:59:59 | 同上（MeetingTests） | 已通过 |
| OA-UNIT-019 | 单元 | `OaTaskController#createTask` | Mock 返回 11L | POST `{}` | 200，`message=任务创建成功`，`data=11` | 同上（TaskTests） | 已通过 |
| OA-UNIT-020 | 单元 | `OaTaskController#updateProgress` | Mock 返回 true | POST 进度 50/说明 | 200，`message=进度更新成功`，`data=true`，服务收到全部参数 | 同上（TaskTests） | 已通过 |
| OA-UNIT-021 | 单元 | `OaTaskController#updateProgress` | 无服务调用 | POST 缺 `progressDescription` | 400 | 同上（TaskTests） | 已通过 |
| OA-UNIT-022 | 单元 | `OaTaskController#getTaskStats` | Mock 返回总数 9 | GET `/task/stats` | 200，`total=9`，`completed/inProgress/overdue` 均为 0 | 同上（TaskTests） | 已通过 |
| OA-UNIT-023 | 单元 | `ActivityController#createActivity` | Mock 创建返回 id=12 | POST 活动 JSON | 200，`message=活动创建成功`，`data=12` | 同上（ActivityTests） | 已通过 |
| OA-UNIT-024 | 单元 | `ActivityController#getActivityList` | Mock 分页返回 1 条 | GET `/activity/list` | 200，分页 Map 含 `content[0].name`、`totalElements=1`、`number=0` | 同上（ActivityTests） | 已通过 |
| OA-UNIT-025 | 单元 | `ActivityController#batchEnableActivities` | Mock 返回 2 | POST `[1,2]` | 200，`message=批量启用成功`，`data=2` | 同上（ActivityTests） | 已通过 |
| OA-UNIT-026 | 单元 | `ActivityController#getActivityStats` | Mock 返回一启用一禁用同类型活动 | GET 带日期统计 | 200，`totalCount=2`、`enabledCount=1`、`disabledCount=1`、`typeStats.training=2` | 同上（ActivityTests） | 已通过 |
| OA-UNIT-027 | 单元 | `AnnouncementController#createAnnouncement` | Mock 创建返回 id=13 | POST 公告 JSON | 200，`message=公告创建成功`，`data=13` | 同上（AnnouncementTests） | 已通过 |
| OA-UNIT-028 | 单元 | `AnnouncementController#publishAnnouncement` | Mock `findEntityById(999)=null` | POST `/announcement/999/publish` | 200，`message=公告不存在`，`data=false`，未调用 publish | 同上（AnnouncementTests） | 已通过 |
| OA-UNIT-029 | 单元 | `AnnouncementController#updateAnnouncement` | Mock 默认 void | PUT 公告 JSON | 200，`message=公告更新成功`，`data=true`，调用 update(1, any) | 同上（AnnouncementTests） | 已通过 |
| OA-UNIT-030 | 单元 | `NotificationController#createNotification` | Mock `save` 回填 id=21 | POST 通知 JSON | 200，`message=通知创建成功`，`data=21` | 同上（NotificationTests） | 已通过 |
| OA-UNIT-031 | 单元 | `NotificationController#markAllAsRead` | Mock void | POST `read-all?userId=3` | 200，`message=全部标记已读成功`，调用 `markAllAsRead(3)` | 同上（NotificationTests） | 已通过 |
| OA-UNIT-032 | 单元 | `NotificationController#getUnreadCount` | Mock 返回 `{count:5}` | GET `unread-count?userId=3` | 200，`data.count=5` | 同上（NotificationTests） | 已通过 |
| OA-UNIT-033 | 单元 | `NotificationController#getNotificationList` | Mock 返回空列表 | GET `/notification/list` 不传 userId | 200 空数组，调用 `findByUserId(0,null,null)` | 同上（NotificationTests） | 已通过 |
| OA-UNIT-034 | 单元 | `RoleController#createRole` | Mock 返回 id=20 | POST 角色 JSON 含 `permissionIds=[1]` | 200，`message=角色创建成功`，`data=20`，服务收到名称/描述/权限列表 | 同上（RoleTests） | 已通过 |
| OA-UNIT-035 | 单元 | `RoleController#updateRole` | Mock `updateRole` 返回 null | PUT 角色 JSON | 200，`message=角色不存在`，`data=null` | 同上（RoleTests） | 已通过 |
| OA-UNIT-036 | 单元 | `RoleController#getAllPermissions` | Mock 返回 1 条权限 | GET `/role/permissions` | 200，`data[0].name=查看` | 同上（RoleTests） | 已通过 |
| OA-UNIT-037 | 单元 | `RoleController#createPermission` | Mock `insert` 回填 id=30 | POST 权限 JSON | 200，`message=权限创建成功`，`data=30`，调用 Mapper insert | 同上（RoleTests） | 已通过 |
| OA-UNIT-038 | 单元 | `RoleController#deletePermission` | Mock `deleteById(30)=1` | DELETE 权限 30 | 200，`message=权限删除成功`，`data=true` | 同上（RoleTests） | 已通过 |
| OA-UNIT-039 | 单元 | `LogController#getLogList` | Mock 返回空列表 | GET `?operatorId=5` | 200 空数组，调用 `findByOperatorId(5)` | 同上（LogTests） | 已通过 |
| OA-UNIT-040 | 单元 | `LogController#getLogStats` | Mock 返回 CREATE+DELETE 两条日志 | GET 带日期统计 | 200，`totalCount=2`、`createCount=1`、`deleteCount=1`、`updateCount=0` | 同上（LogTests） | 已通过 |
| OA-UNIT-041 | 单元 | `LogController#exportLogs` | 无服务调用 | GET `/log/export` 带日期 | 200，`downloadUrl` 拼接日期参数，`message=导出准备中，请稍后下载` | 同上（LogTests） | 已通过 |
| OA-UNIT-042 | 单元 | `MerchantOaController#getDashboardStats` | Mock 返回 `{pendingApprovals:2}` | GET `/api/merchant/oa/stats/overview` | 200，透传统计 Map，服务收到 merchantId=1/userId=1 | `src/test/java/com/petshop/controller/MerchantOaControllerTest.java` | 已通过 |
| OA-UNIT-043 | 单元 | `MerchantOaController#getDashboard` | Mock 四服务返回 4/5/6/7 | GET `/stats/dashboard` | 200，四项指标分别为 4/5/6/7 | 同上 | 已通过 |
| OA-UNIT-044 | 单元 | `MerchantOaController#exportApprovalReport` | Mock 导出返回 null | GET 导出审批报表 `type=csv` | 200，`Content-Type=application/octet-stream`，响应体 0 字节 | 同上 | 已通过 |
| OA-UNIT-045 | 单元 | `MerchantOaController#createApproval` | Mock 返回 33 | POST 审批 JSON | 200，`message=创建审批成功`，`data=33`，服务收到硬编码商家/用户 1 | 同上 | 已通过 |
| OA-UNIT-046 | 单元 | `MerchantOaController#approve` | Mock 返回 false | POST `/approvals/33/approve` 带 comment | 200，`code=200`、`success=true`、`message=审批通过`、`data=false` | 同上 | 已通过 |
| OA-UNIT-047 | 单元 | `MerchantOaController#updateTask` | 无服务调用 | PUT `/tasks/1` 空对象 | 200，`message=更新任务成功`，`data=true`，未调用 taskService | 同上 | 已通过 |
| OA-UNIT-048 | 单元 | `MerchantOaController#updateTask` | Mock `assignTask` 返回 false | PUT `/tasks/1` 带 `assigneeId=9` | 200，`data=false`，调用 `assignTask(1,9,1)` | 同上 | 已通过 |
| OA-UNIT-049 | 单元 | `MerchantOaController#getUnreadCount` | Mock 未读返回 5 | GET `/reminders/unread-count` | 200，`data.total=5` | 同上 | 已通过 |
| OA-UNIT-050 | 单元 | `MerchantOaController#generateTestReminders` | Mock 工具类 void | POST `/reminders/test` | 200，`message=测试提醒生成成功`，调用 `generateTestReminders(1)` | 同上 | 已通过 |
| OA-UNIT-051 | 单元 | `MerchantOaController#uploadMaterial` | Mock 返回 44L | multipart 文件+标题 | 200，`message=上传资料成功`，`data=44`，服务收到文件/标题/空描述与权限 | 同上 | 已通过 |
| OA-UNIT-052 | 单元 | `MerchantOaController#getReminders` | Mock 返回 1 条提醒 | GET `/reminders?type=approval&isRead=false&limit=20` | 200，数组信封，服务收到全部筛选参数 | 同上 | 已通过 |
| OA-AUTO-001 | 自动化 | 全部 oa pytest 测试 | 后端 8080、MySQL/Redis 运行 | 执行 `python3 scripts/run_module.py oa`（cwd `tests-api`） | 生成 `reports/modules/oa.json` 与 `oa.xml`，`313 tests, 0 failed, 0 errors, 104 skipped`（104 skip 均为商家端公开端点 p0p1 设计跳过） | `tests-api/scripts/run_module.py` | 已通过 |
| OA-E2E-001 | E2E | `/admin/oa/approval-process` | 管理员已登录 | 打开页面 | 显示“审批流程列表”“新增流程”与流程名称搜索框 | `petshop-vue/tests/e2e/specs/oa.spec.ts` | 已通过 |
| OA-E2E-002 | E2E | `/admin/oa/approval-todo`、`/admin/oa/approval-done` | 管理员已登录 | 依次打开两个页面 | 分别显示“我的待办审批”“已办审批记录”与筛选输入 | 同上 | 已通过 |
| OA-E2E-003 | E2E | `/admin/oa/document` | 管理员已登录 | 打开页面 | 显示“公文列表”“新建公文”“公文管理” | 同上 | 已通过 |
| OA-E2E-004 | E2E | `/admin/oa/meeting-room`、`/admin/oa/meeting` | 管理员已登录 | 依次打开 | 分别显示“会议室列表”“添加会议室”与“会议列表”“创建会议” | 同上 | 已通过 |
| OA-E2E-005 | E2E | `/admin/oa/task` | 管理员已登录 | 打开页面 | 显示“任务统计”“任务列表”与创建任务按钮 | 同上 | 已通过 |
| OA-E2E-006 | E2E | `/admin/oa/material` | 管理员已登录 | 打开页面 | 显示“素材分类”与“请输入素材名称”搜索框 | 同上 | 已通过 |
| OA-E2E-007 | E2E | `/merchant/oa/approvals`、`/merchant/oa/tasks` | 商家已登录 | 依次打开子路由 | URL 保持对应子路径，页面渲染父级“OA 办公系统”概览与“快捷操作”（当前父组件无 `router-view`，按真实行为断言） | 同上 | 已通过 |
| OA-E2E-008 | E2E | `/merchant/oa/documents`、`/meetings`、`/materials`、`/statistics` | 商家已登录 | 依次打开子路由 | URL 保持对应子路径，均渲染父级“OA 办公系统”概览（已知前端缺陷） | 同上 | 已通过 |
| OA-E2E-009 | E2E | `/merchant/oa` | 商家已登录 | 打开 OA 父级概览 | 显示“OA 办公系统”“待审批”“待办任务”“快捷操作” | 同上 | 已通过 |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **Service 大量为 stub**：审批流程/实例/动作、公文、资料、会议/会议室、任务、日志、统计等服务返回固定空值（`[]`、`{}`、`null`、`false`、`0`），未访问数据库；仅活动、公告、通知、角色/权限连接真实数据库。`/merchant/oa/reminders/test` 会真实写入提醒记录，但 `reminders` 列表与 `unread-count` 仍走 stub 返回 `[]`/`0`。
2. **商家端 52 个 OA 端点无鉴权**：`MerchantOaController` 无 `@PreAuthorize`，`SecurityConfig` 放行 `/api/merchant/**`，匿名、管理员、商家、用户均可访问及执行写操作；控制器硬编码 `merchantId=1`、`userId=1`。
3. **参数绑定错误先于方法级鉴权**：平台端类级 `@PreAuthorize("hasRole('ADMIN')")` 仅覆盖进入控制器方法后的调用；缺请求体/必填查询参数、类型转换失败、非 multipart 上传、`@Valid` 校验会在鉴权前返回 500/400（对商家/用户亦如此），属于安全与错误处理顺序问题。
4. **缺参/类型错误返回 500**：`/document/stats/trend`、`/meeting/stats`、`/activity/stats`、`/log/stats*`、`/log/export`、`/notification/read-all`、`/notification/unread-count` 缺必填参数返回 500 `Required request parameter ...`；日期/ID 类型错误返回 500 `Failed to convert value ...`；`/approval/stats` 在服务返回 null 时 500 `Cannot load from int array because "stats" is null`；`/announcement/list` 与 `/announcement/stats` 恒 500 `An unexpected error occurred: null`。
5. **空体落库 500 与不存在资源语义不一致**：活动/公告/通知/角色创建空体触发 MySQL 字段无默认值 500（`Field 'name'/'title'/'code' doesn't have a default value`）；活动不存在返回 400，公告更新/删除不存在被包装为 500，公告发布/下架不存在却返回 200 `data=false`，角色更新不存在返回 200 `角色不存在`，权限更新不存在返回 200 `权限不存在`；权限删除按影响行数返回布尔值。
6. **批量接口与上传错误体返回 500**：`activity/batch-enable|batch-disable`、`notification/batch-read` 空 `{}` 报 JSON 反序列化 500；`activity/batch-delete`、`role/batch-delete` 缺 body 报 `Required request body is missing` 500；非 multipart 上传返回 500 `Current request is not a multipart request`。
7. **下载与导出缺陷**：平台端 `/material/{id}/download` 返回 `downloadUrl` 与固定 `message=下载失败`；商家端 4 个统计导出端点在服务返回 null 时仍 200、`application/octet-stream`，但响应体为 0 字节且实际响应缺少 `Content-Disposition` 头；商家统计 overview/approvals/tasks/meetings 均返回空 Map `{}`。
8. **失败仍为成功信封**：多个写/动作接口（如商家审批通过/拒绝、任务更新/取消/完成、提醒标记/清除）返回 HTTP 200、`code=200`、`success=true`，即使 `data=false` 或业务未成功；`/merchant/oa/tasks/{id}` 更新时无 `assigneeId` 直接返回 true 且不调用服务。
9. **前端路由与 API 路径缺陷**：`/merchant/oa` 父级 `src/views/merchant/oa/index.vue` 未包含 `<router-view />`，所有商家 OA 子路由实际渲染父级概览页；前端多处 API 路径与后端不一致（如 `/api/merchant/oa/approval/processes`、`/api/admin/oa/materials/*`、`/documents` vs 后端 `/document`、`/tasks` vs `/task`、`/meetings` vs `/meeting` 等），导致页面数据加载失败或显示占位/硬编码数据。

## 用例统计

| 类型 | 用例数 | 已通过 | 跳过 / 待办 |
| --- | --- | --- | --- |
| 接口 | 5 | 5 | 0（p0p1 303 条含 104 条设计 skip + success 4 条） |
| 功能 | 6 | 6 | 0 |
| 单元 | 52 | 52 | 0（OaAdminControllersTest 41 + MerchantOaControllerTest 11） |
| 自动化 | 1 | 1 | 0（runner：313 tests，0 failed，0 errors，104 skipped） |
| E2E | 9 | 9 | 0（平台端 6 + 商家端 3） |
| 合计 | 73 | 73 | 0 |

> 状态更新日期：2026-12-27。当前多数 Service 为 stub，功能/单元断言以固定消息、空结构、校验错误、角色矩阵和不可用路径行为为主；后续 Service 实现真实持久化后需增强数据链路与越权用例。
