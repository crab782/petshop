# 02 Java-Go 功能映射

> 生成日期：2026-12-29
> 说明：本文件滚动维护。本轮（Batch 0）完成公共组件、跨模块能力与 32 个模块的**模块级/功能域级**映射；逐接口、逐方法、逐调用链的对照从 Batch 1（`core`）开始补全。
> 证据约定：Java 路径相对仓库根；Go 路径相对 `petshop-go/`。
> 状态：已完成 / 部分完成 / 未实现 / 实现不一致 / 待验证。

## 1. 公共组件与跨模块能力映射

| 能力 | Java 证据 | Go 证据 | 映射状态 | 差异说明 |
|---|---|---|---|---|
| 认证入口与登录 | `controller/Auth*`、`security/`、`SecurityConfig.java:74-108` | `internal/api/router.go:72-122`、`handler/auth_handler.go`、`service/auth_service.go`、`middleware/auth.go:59-136` | 部分完成 | 登录/注册/JWT/改密已实现；登出无服务端失效；刷新/微信/验证码等需核对；见 MIG-0019/0052 |
| 鉴权与权限 | 572 处 `@PreAuthorize`、`SecurityConfig.java:79-108` | `middleware/auth.go:151-225`：`RequireRoles` + `RoleByPath` | 实现不一致 | Go 以 URL 前缀判角色，Java 以方法级注解为主；公开路径白名单也不同；见 MIG-0016/0017 |
| 公开路径 | `SecurityConfig.java:86-94` 允许 `/api/products/**`、`/api/services/**`、`/api/merchants/**`、`/api/search/**` 等 | `middleware/auth.go:41-54` 仅 `/ping`、`/healthz`、`/readyz`、认证入口、`/uploads` 等 | 实现不一致 | Java 公开的目录/搜索/服务接口在 Go 会被 JWT 拦截；见 MIG-0017 |
| 统一响应 | Java `ApiResponse`（`{code,message,data,success}`，见 `pkg/response/response.go:12-32` 注释） | `pkg/response/response.go`、`middleware/error.go` | 部分完成 | 信封字段已对齐；部分 handler 直接 `c.JSON(200, ...)` 或返回 200+401；见 MIG-0015/0023 |
| 异常处理 | `exception/GlobalExceptionHandler`、`exception/ExceptionProxyHandler` | `pkg/apperr/errors.go`、`middleware/error.go`、Gin `Recovery`（`router.go:58-59`） | 部分完成 | 有 AppError 与中间件，但业务 handler 未统一使用；见 MIG-0015 |
| 参数校验 | `@Valid` + Bean Validation，DTO 788 个 | `internal/dto/*.go` 仅 2 个文件；`go.mod` 中 validator 为 indirect | 部分完成 | 多数 handler 用 `map[string]any` 或直接绑定 model；见 MIG-0021 |
| 分页/排序 | Spring Page、MyBatis 动态 SQL | `pkg/pagination/pagination.go` | 部分完成 | 多数模块未接入统一分页；参数名/默认值需逐接口核对；见 MIG-0023 |
| 数据访问 | 525 Mapper + 104 XML（`src/main/resources/mapper`） | 7 repository 文件 + memrepo；`internal/model` 4 文件 11 struct | 部分完成 | 仅 auth/category/core/monitor/merchant/orderhub 有 repository；见 MIG-0004 |
| 事务 | 404 处 `@Transactional` | `internal/db/db.go` `WithTransaction`；仅 `core_service.go`、`category_service.go`、`merchant_service.go`、`orderhub_service.go` 使用 | 部分完成 | 交易/订单/库存/积分等跨表流程未建立统一事务边界；见 MIG-0007 |
| 数据库迁移 | `src/main/resources/db/migration/V1~V7`（632 个 `CREATE TABLE`）；Hibernate `ddl-auto` | `db/migration/V0001__init_core_tables.sql`、`R0001`；`main.go:46-51` 仅在 `MIGRATION_DIR` 非空时 `RunSQLDir` | 部分完成 | 无版本表/自动执行/全量基线；V0001 表名与模型/Java 不一致；见 MIG-0005/0006 |
| 缓存 | `@Cacheable` 19、`@CacheEvict` 12、Redis、Caffeine | `internal/cache/redis.go`；`main.go:111-115` 仅 Ping | 部分完成 | 仅封装，无业务 key/TTL/序列化；见 MIG-0010 |
| 定时任务 | 55 个 `@Scheduled`（26 个类）、Quartz、`task/`、`schedule/BiCollectionSchedule` | `main.go:118-121` 示例 cron | 未实现 | 无任何 Java 任务迁移；见 MIG-0011 |
| 异步/事件 | 19 处 `@Async`、2 个 `@EventListener`、`event/` | `main.go:122-124` 示例订阅；`internal/event/bus.go` 内存 bus | 未实现 | 无业务事件发布/订阅/重试；见 MIG-0012 |
| WebSocket | `/ws`、`/ws/bi`（SockJS/STOMP，7 个相关文件） | `handler/ws_handler.go:32-64`；`router.go:2826` | 部分完成 | 仅内存广播，无 STOMP/房间/业务推送；见 MIG-0013 |
| 上传/静态资源 | `FileUploadController` + `/uploads/**` | `handler/upload_handler.go:19-57`；`router.go:69,2825` | 部分完成 | 已实现白名单/10MB/落盘；仍缺与 Java 路径、字段、权限、下载契约对齐；见 MIG-0024 |
| 第三方集成 | `integration/{payment,map,logistics,data,tool}` | `handler/integration_handler.go:15-53` stub | 未实现 | 支付/地图/物流/数据/工具均未接入 SDK；见 MIG-0014 |
| 健康检查/部署 | Actuator、Java Dockerfile/Compose | `handler/health_handler.go`、`main.go:106-109`、`Dockerfile`、`db.go:27-32` | 已完成（新增） | 缺 metrics/trace/日志轮转/多环境 profile/Go Compose；见 MIG-0025/0055/0056/0057 |
| 测试 | `tests-api/` 32 模块、Java 单测/集成测试 | 10 个 `*_test.go`、20 个 `Test*`；`go test ./...` 通过 | 部分完成 | 无 repository/middleware 测试，无 Python API 回归，无 race；见 MIG-0026 |
| 配置与密钥 | Spring profiles + 环境变量 | `config.yaml`、`internal/config/config.go`（JWT secret 必填校验 `:102-104`） | 部分完成 | 缺多环境 profile；硬编码配置值/默认连接串需核对；见 MIG-0025 |

## 2. 32 个模块功能域映射

> Java 功能域描述来自前阶段全量模块映射（`petshop-go/audit/02_Java-Go模块映射表.md`）；Go 状态与证据为本轮源码核对结果。

### 2.1 已有部分真实实现的模块

| 模块 | Java 功能域 | Java 关键实现证据 | Go 对应实现 | 状态 | 未迁移功能 |
|---|---|---|---|---|---|
| security | 用户/商家/管理员登录注册、JWT、改密、登出、移动端认证、员工登录、权限 | `controller/Auth*`、`security/`、`service/impl/Auth*` | `handler/auth_handler.go:1-498`、`service/auth_service.go`、`repository/auth_repository.go`、`security/jwt.go` | 部分完成 | 登出无令牌吊销（`auth_service.go:150-151`）；权限矩阵未建；验证码/微信/刷新语义待核对；`@PreAuthorize` 未映射 |
| core | 宠物、商品、订单、预约、购物车、领养、拍卖、配送、角色、消息、搜索、地址、收藏、上传等 | `controller/` 44、`controller/api/` 101、`service/impl/`、`mapper/` | `handler/core_handler.go:235-423`；`service/core_service.go`；`repository/core_repository.go`；`model/core.go`；`router.go:2900-3275` | 部分完成 | 仅 Pet/Product/Order/Appointment CRUD；其余 core 路由走 `Handle` 返回 `{}`（`core_handler.go:270`）；表名不一致（MIG-0005）；无字段校验/归属校验/业务规则 |
| category | 类目树/属性/导入、类目访问规则、操作日志、服务模板 | `controller/api/admin/Category*`、`MerchantCategoryAccessRuleController`、`service/category/` | `handler/category_handler.go`、`service/category_service.go`、`repository/category_repository.go`、`model/category.go` | 部分完成 | 仅 CRUD/列表/树/切换；`UpdateCategoryRules`、`BatchSortCategories` 固定返回（`:141-147`）；27 条 guarded 路径固定 403（`router.go:662-695`）；缺访问规则/日志/模板 |
| monitor | 告警规则 CRUD、告警记录、服务健康、异常检测、业务监控 | `MonitoringController`、`service/monitor/`、`mapper/monitor/` | `handler/monitor_handler.go`、`service/monitor_service.go`、`repository/monitor_repository.go`、`model/monitor.go` | 部分完成 | 告警部分落库；异常检测/通知/统计/健康检查多为固定返回（`monitor_service.go:55-143`） |
| merchant | 入驻申请/审核/撤回、KYC、资质、信用、等级、退出 | `merchant/lifecycle/controller/` 5、`service/`、`mapper/` | `handler/merchant_handler.go`、`service/merchant_service.go`、`repository/merchant_repository.go`、`model/models.go` | 部分完成 | 仅 Merchant CRUD + 事务；生命周期业务、审核状态机、KYC/资质未实现 |
| orderhub | 托管账户、入账、冻结、解冻、转出、交易流水、自动确认、放款 | `orderhub/service/`、`orderhub/listener/PaymentSuccessListener`、`orderhub/entity/` | `handler/orderhub_handler.go`、`service/orderhub_service.go`、`repository/orderhub_repository.go`、`model/models.go:157-168` | 部分完成 | 仅 GetAccount/ListTransactions/CreateAccount/UpdateAccount（`orderhub_service.go:22-46`）；支付事件监听、资金状态机、冻结/解冻/转出/放款缺失 |
| platform | 平台信息/公告/规则、平台设置、价格/促销/预约/交易规则、统计/导出/预警、运营人员 | `controller/api/admin/Platform*/DataStatistics/OperationUser`、`service/platform/` | `handler/platform_handler.go`、`service/platform_service.go` | 部分完成 | 配置/历史/预警规则仅内存 map（`platform_service.go:7-16,38-50`）；统计接口直接 `c.JSON(200, ...)`（`platform_handler.go:156-166`）；无 DB |
| audit | 操作/登录/API 日志、IP 黑名单、限流配置、安全告警、异常登录、IP 定位、内存限流 | `controller/api/Audit*` 7、`service/audit/`、`mapper/audit/` | `handler/audit_handler.go`、`service/audit_service.go` | 部分完成 | service 为空结构体（`audit_service.go:4-6`）；分页/统计固定值；无 DB/限流执行 |
| content | UGC 内容/评论/点赞、KOL 合作、宠物知识内容 | `entity/content/`、`mapper/content/`、`controller/*` 中 UgcContent/Knowledge/Kol | `handler/content_handler.go`、`service/content_service.go` | 部分完成 | service 为空结构体；无 DB；部分返回固定空列表（如 `content_handler.go:199`）；UGC/知识库/KOL 流程未持久化 |
| exception | 全局异常响应、异常代理、异常记录/审计/处理记录/规则、分派处理器 | `exception/GlobalExceptionHandler`、`ExceptionProxyHandler`、`service/exception/` | `handler/exception_handler.go`、`service/exception_service.go` | 未实现 | service 全为固定 `nil/[]/{}`（`exception_service.go:34-83`）；无持久化 |
| oa | 审批流程/实例/记录、文档、物资、会议、任务、活动、公告、通知、角色权限 | `controller/admin/oa/` 5、`controller/admin/Oa*` 5、`dto/oa/`、`service/impl/Oa*` | `handler/oa_handler.go` | 部分完成 | handler 内内存 map（`oa_handler.go:56-57`）；大量分支固定返回（`:84-132`）；无持久化/流程 |
| promotion | 折扣、满减、秒杀、拼团配置与状态管理 | `controller/promotion/PromotionFullReductionController`、`service/promotion/` | `handler/promotion_handler.go` | 部分完成 | handler 内内存 map（`promotion_handler.go:60-70`）；无 DB/库存/并发控制 |
| workflow | 流程定义部署/查询/挂起/删除/导出、流程实例启动/查询/终止、任务处理 | `controller/api/WorkflowController`、`service/workflow/`、`ActivitiConfig`、`resources/processes/` | `handler/workflow_handler.go` | 部分完成 | 无 Activiti 或等价流程引擎；无流程定义/实例/任务持久化；行为需逐接口核对 |
| prediction | 库存预测、医疗资源预测、宠物供需分析/补货建议 | `service/prediction/`、`AnalyticsPredictionController`、`PredictionController` | `handler/prediction_handler.go` | 部分完成 | 内存记录 map（`prediction_handler.go:12,29-35`）；无 DB 与真实预测模型 |

### 2.2 仅占位/未实现模块

| 模块 | Java 功能域 | Java 关键证据 | Go 文件与占位证据 | 状态 | 说明 |
|---|---|---|---|---|---|
| finance | 分期/保险/贷款/授信/催收/平台金融统计 | `finance/controller/` 10、`service/`、`mapper/`、`entity/` | `handler/finance_handler.go:14-16`（`Generic` 返回 `{}`）；`:18-20`（200+401）；`:22-33` | 未实现 | 仅个别接口做权限/固定返回 |
| integration | 支付/地图/物流/数据同步/工具适配器 | `integration/{payment,map,logistics,data,tool}/` | `handler/integration_handler.go:15-53` 按后缀返回 `nil/[]/true/{}` | 未实现 | 无第三方 SDK/HTTP 调用 |
| open-api | API 应用/Key/权限/调用日志/限流/网关、SDK 版本、Webhook 订阅/事件/推送/重试 | `controller/api/` 中 Api*/Developer*/PublicApi*/Sdk*/Webhook*、`service/api/` | `handler/open_api_handler.go:15-21`（仅 `/sdk/latest` 返回 404） | 未实现 | 无 API Key/签名/限流/Webhook |
| risk | 风险规则/模型/命中日志/交易风险/刷单/敏感词/图片审核/价格监控/预警 | `controller/risk/` 6、`controller/api/risk/` 6、`service/risk/` | `handler/risk_handler.go:11-180`（硬编码 spec 表） | 未实现 | 无规则引擎/持久化 |
| erp | 进销存/库存/盘点/调拨/预警、采购/供应商、销售/排行、商品质量/价格/审核/分类、商家/仓储/结算/报表 | `controller/erp/` 19、`service/erp/`、`mapper/erp/`、`entity/erp/` | `handler/erp_handler.go:16-57`（前缀权限判断后 `nil/{}`） | 未实现 | 仅补充必填判断 |
| pms | 预约/排班/资源、服务项目/流程/标准/套餐、技师、质量/异常/评价/培训、经营项目/任务/统计 | `controller/api/pms/` 22、`service/pms/`、`mapper/pms/`、`entity/pms/` | `handler/pms_handler.go:201-252`（spec 表返回空数据） | 未实现 | 无 model/repository |
| crm | 客户/会员等级/积分/权益、营销活动/优惠券、客服工单/满意度/话术、复购/流失、声誉/评价、画像/行为/风险 | `controller/admin/crm/` 17、`controller/api/Crm*` 5、`service/crm/` | `handler/crm_handler.go:15-...`（固定成功/空列表） | 未实现 | 无 model/repository |
| his | 药品/类别、检验项目/申请/结果/报告、医疗记录/附件/模板、手术、治疗、处方审核 | `controller/api/His*`、`PrescriptionController`、`service/his/`、`mapper/his/` | `handler/his_handler.go:15-69`（按路径返回 `nil/[]/{}`） | 未实现 | 无 model/repository |
| analytics | 图表/看板、报表、统计分析、预测 API、事件分析、用户分群/推荐 | `controller/api/Analytics*` 4、`service/analytics/`、`mapper/analytics/` | `handler/analytics_handler.go:13-40`（body 校验后 `{}`） | 未实现 | 无采集/存储/聚合 |
| marketing | 优惠券模板/用户券、秒杀、拼团、直播、会员等级/权益/积分 | `service/marketing/`、`entity/marketing/`、`mapper/marketing/`、`MarketingChannelController` | `handler/marketing_handler.go:14-31`（固定 id=1/true/nil） | 未实现 | 无 DB；优惠券/积分未持久化 |
| bi | BI 实时指标/告警/预测/区域/推荐、推送调度、WebSocket | `controller/bi/` 4、`bi/handler/`、`bi/service/`、`bi/schedule/`、`bi/broker/` | `handler/bi_handler.go:15-36`（`{}`） | 未实现 | 无指标存储/采集/推送 |
| compliance | 合规策略与内容、政策同意、合规检查/报告 | `controller/ComplianceController.java`、`CompliancePolicyController.java`、`service/Compliance*` | `handler/compliance_handler.go:14-48`（固定 `nil/[]`） | 未实现 | 无 DB/策略引擎 |
| currency-i18n…operations | 币种/汇率、国际化、区域合规、服务纠纷 | `service/currency/`、`service/i18n/`、`service/region/`、`controller/operations/` | `handler/currency_handler.go:13-15`（`{}`） | 未实现 | 无任何实现 |
| cs | 投诉升级记录、客服会话/消息/坐席、Chatbot 知识库 | `ChatbotController`、`TicketController`、`CrmCustomerService*`、`service/cs/` | `handler/cs_handler.go:16-136`（固定 `nil/[]`；路由 120 条 vs Java 42） | 未实现 | 路由数异常需核对；无 DB/会话状态 |

### 2.3 非 HTTP 模块

| 模块 | Java 功能域 | Java 证据 | Go 现状 | 状态 | 说明 |
|---|---|---|---|---|---|
| event | 订单/支付/评价事件、Webhook 事件数据、异步发布/重试/推送/失败清理 | `event/`、`listener/OrderCompletionListener`、`orderhub/listener/PaymentSuccessListener` | 仅 `internal/event/bus.go` 内存示例；`main.go:122-124` 示例订阅 | 未实现 | 无业务事件/重试/持久化 |
| market | 服务商/设备数据/硬件设备/服务商审核/SaaS 集成、物流服务商 | `entity/market/`、`mapper/market/`、`service/market/impl/LogisticsProviderServiceImpl` | 无对应实现 | 未实现 | 无 HTTP 入口但模型/服务需迁移 |
| shared | DTO/Entity/枚举/异常/响应/配置共享层 | `dto/` 788、`entity/` 625、`enums/`、`exception/`、`config/` | `pkg/apperr`、`pkg/response`、`pkg/pagination`；无共享 DTO/枚举 | 未实现 | 共享模型体系缺失 |
| scheduled-tasks | 广告/到期/提醒/BI 采集等 55 个调度方法 | `task/` 6 个类、`schedule/BiCollectionSchedule` | `main.go:118-121` 示例 cron | 未实现 | 未迁移任何业务定时任务 |

## 3. 跨模块调用链（本轮已识别的关键链路，状态为“待逐链验证”）

| 调用链 | Java 证据 | Go 现状 | 状态 |
|---|---|---|---|
| 支付成功 → 订单状态/托管入账 | `orderhub/listener/PaymentSuccessListener`、`core` 订单服务、`event/PaymentSuccessEvent` | 无支付回调实现；orderhub 仅 escrow CRUD；event bus 未接入 | 未实现（MIG-0003/0012） |
| 订单完成 → CRM/评价/通知 | `listener/OrderCompletionListener`、`event/OrderCompletionEvent`、`crm` | 无事件发布/订阅；core 订单仅 CRUD | 未实现（MIG-0002/0012） |
| 认证鉴权 → open-api/risk/category | `security` 过滤器/切面调用 open-api、risk、core、category | `middleware/auth.go` 仅 RoleByPath/Role 检查；open-api/risk 为占位 | 实现不一致（MIG-0016/0020/0040/0043） |
| core → integration/orderhub/workflow/his/cs/platform/oa/category/open-api | `controller/` 44、`controller/api/` 101 中服务注入 | `core_handler.go` 仅 4 实体 CRUD；其余模块 stub | 未实现（MIG-0002） |
| scheduled-tasks → core 遗留 Service | `task/` 6 个类、`schedule/` | 仅示例 cron | 未实现（MIG-0011） |
| 第三方支付/退款回调 | `integration/payment/`、`orderhub` | 无回调入口实现 | 未实现（MIG-0014） |

> 结论：Batch 0 完成模块级功能域映射与公共能力映射；Batch 1 完成 `core` 逐接口/逐调用链对照，见第 4 节。

## 4. Batch 1：core 模块逐功能、逐调用链对照

> Java 范围：与 Go `coreHandler.Handle` 匹配的 48 个 Controller、662 条接口（覆盖 `controller/`、`controller/api/`、`controller/mobile/` 中属于 core 的部分）。
> Go 范围：`internal/api/handler/core_handler.go`、`internal/service/core_service.go`、`internal/repository/core_repository.go`、`internal/model/core.go`、`internal/api/router.go` 中 662 条 `coreHandler.Handle` 路由。

### 4.1 覆盖与路由统计

| 项 | 结果 | 证据 |
|---|---:|---|
| Java core Controller | 48 | 见 4.3 表 |
| Java core 接口 | 662 | 由 `@RequestMapping` 基路径 + `@*Mapping` 解析（支持多路径数组映射） |
| Go core 路由 | 662 | `grep 'coreHandler.Handle' internal/api/router.go` |
| Method+Path 匹配 | 662/662（100%） | 解析脚本逐条匹配；`AdoptionController` 的 `@PostMapping({"/apply","/applications"})` 两条路径均匹配 |
| Go 兜底返回 `{}` | 572（86.4%） | `core_handler.go:270` |
| Go 进入 4 个 CRUD handler 的子串基本分支 | 44（6.6%） | `core_handler.go:240-257` |
| Go 进入 CRUD 但语义错配 | 46（7.0%） | 见 4.2 |

结论：core 接口路径覆盖率高，但真实业务实现率低；路径存在不代表业务已迁移。

### 4.2 Go core 分发机制与 46 条错配路由

`CoreHandler.Handle`（`internal/api/handler/core_handler.go:235-270`）逻辑：

1. `path := c.FullPath()`（`:236`）后按子串分发：含 `pets`→`handlePet`；含 `products` 且不含 `product-specs`/`product-orders`→`handleProduct`；含 `orders` 且不含 `product-orders`→`handleOrder`；含 `appointments`→`handleAppointment`；其余返回 `response.Success(c, "success", map[string]any{})`（`:270`）。
2. `parseID(path)`（`:274-282`）对 `c.FullPath()` 拆分寻找数字段；但 `FullPath()` 返回的是路由模板（如 `/api/user/pets/:id`），`:id` 不是数字，**解析结果恒为 0**。后果：GET 详情退化为列表；PUT 使用 `Save` 写入 ID=0（可能插入新记录）；DELETE 以 id=0 删除（空操作）。

错配路由分组：

| 实际业务 | 被分发到 | 数量 | 路径示例 | 后果 |
|---|---|---:|---|---|
| 领养宠物管理/公开领养宠物 | `handlePet` | 8 | `/api/admin/adoption-pets`、`/api/adoptions/pets` | 被当作个人宠物表 `pets` 的 CRUD；无领养字段与校验 |
| 商品业务规则（临期/限购/规格） | `handleProduct` | 9 | `/api/products/business/expiry/*`、`/api/products/business/limit/*`、`/api/products/business/size/*` | 被当作商品 CRUD；规则未执行 |
| 收藏商品、商品搜索、商品评价、商户统计 | `handleProduct` | 6 | `/api/user/favorites/products`、`/api/products/search`、`/api/products/:id/reviews`、`/api/merchant/statistics/products` | 返回商品列表/详情，语义错误 |
| 治疗订单、分销订单、订单统计 | `handleOrder` | 8 | `/api/merchant/treatment-orders`、`/api/admin/distribution/:id/orders`、`/api/merchant/statistics/orders` | 被当成商品订单读写 |
| 用户订单支付/取消/退款/确认/预览/批量 | `handleOrder` | 8 | `/api/user/orders/:id/pay`、`/cancel`、`/refund`、`/confirm`、`/preview`、`/batch-cancel`、`/batch-delete` | POST 动作接口会新建订单；PUT 全量更新；状态机未执行 |
| 预约支付/取消/签到/队列/统计/状态/最近 | `handleAppointment` | 7 | `/api/user/appointments/:id/pay`、`/cancel`、`/check-in`、`/queue-status`、`/stats`、`/api/merchant/appointments/:id/status`、`/recent` | POST 动作接口新建预约；状态流转未执行 |
| 合计 | | **46** | | |

### 4.3 48 个 Controller 逐调用链清单

> “Java 调用链状态”依据：Controller 字段注入 + `implements` 索引 + impl 行数/Mapper 调用/`return null`/`List.of()`/`Map.of()`/`ApiResponse.success(null)`/TODO 统计。
> 缩写：无实现=Service 无 impl 或 impl 为空文件；Stub=impl 大量返回空/null；真实=有 Mapper/文件操作/业务校验；部分=混合或 Controller 直连 Mapper。

| # | Controller | 路由 | Java 调用链（Controller→Service→Impl 状态） | Go 行为（fallback/basic/wrong） | 结论 |
|---:|---|---:|---|---|---|
| 1 | `controller/AdminController.java` | 6 | UserService/MerchantService → 无实现 | 6/0/0 | Java/Go 均无真实实现 |
| 2 | `DocumentPreviewController` | 14 | DocumentPreviewService → Stub（100 行，15 处空返回） | 14/0/0 | 占位 |
| 3 | `GrayReleaseController` | 15 | GrayReleaseService → Stub（15 个方法均 `ApiResponse.success(null)`） | 15/0/0 | 占位 |
| 4 | `HomeController` | 4 | 无 Service；Java 为页面/重定向 | 4/0/0 | Go 返回 JSON `{}`，页面行为不同 |
| 5 | `MessageController` | 12 | MessageService → Stub（80 行，13 处空返回） | 12/0/0 | 占位 |
| 6 | `MessagePreferenceController` | 7 | MessagePreferenceService → Stub（52 行，8 处空返回） | 7/0/0 | 占位 |
| 7 | `MessageTemplateController` | 11 | MessageTemplateService → Stub（75 行，10 处空返回） | 11/0/0 | 占位 |
| 8 | `ProductSpecController` | 12 | ProductSpecService → 无实现 | 12/0/0 | 占位 |
| 9 | `QualificationAuditController` | 11 | QualificationAuditService → Stub（73 行，11 处空返回，1 处 Mapper 调用） | 11/0/0 | 占位 |
| 10 | `RecommendationController` | 7 | RecommendationService → 2 个同名 Impl，均以空返回为主 | 7/0/0 | 占位；需确认实际注入实现 |
| 11 | `SessionMonitorController` | 6 | SessionMonitorService → Stub（42 行，4 处空返回） | 6/0/0 | 占位 |
| 12 | `UserController` | 9 | UserService/PetService/AppointmentService/PetServiceService → 无实现；Controller 直接返回重定向/HTML | 3/6/0 | Go 的 6 条宠物/预约路由走通用 CRUD，丢失 session/页面语义 |
| 13 | `api/AdminAdoptionPetController` | 6 | AdoptionPetService → **真实**（`AdoptionPetServiceImpl` 169 行、13 处 Mapper 调用、类型/性别/状态校验） | 0/0/6 | 被错配到 `handlePet`，领养逻辑未迁移 |
| 14 | `api/AdminApiController` | 83 | 12 个 Service（多数无实现/Stub）+ **Controller 直连 Mapper 15 处**（用户详情统计、仪表盘计数、系统配置、封禁详情等） | 76/7/0 | 真实管理逻辑未迁移；7 条商品/宠物相关走通用 CRUD |
| 15 | `api/AdminDeliveryMethodController` | 5 | DeliveryMethodService → 无实现 | 5/0/0 | 占位 |
| 16 | `api/AdminMedicalApiController` | 38 | Department/PetType/MedicalRecordTemplate/ServiceCategory 等 → Stub/部分 | 38/0/0 | 占位 |
| 17 | `api/AdminTradeModeController` | 5 | TradeModeService → 无实现 | 5/0/0 | 占位 |
| 18 | `api/AdoptionController` | 13 | AdoptionAuditService/AdoptionPetService → **真实**（Mapper 13/14 处，含申请、审核、回访、取消校验） | 11/0/2 | 仅 2 条宠物查询被错配；申请/审核/回访全部占位 |
| 19 | `api/AnnouncementApiController` | 2 | AnnouncementService → 无实现 | 2/0/0 | 占位 |
| 20 | `api/AuctionController` | 10 | AuctionService → Stub（10 处空返回） | 10/0/0 | 占位 |
| 21 | `api/CartController` | 5 | CartService/ProductService → Stub；仅用户Mapper查手机号 | 5/0/0 | 占位 |
| 22 | `api/DistributionController` | 20 | DistributionService → Stub（21 处空返回） | 18/0/2 | 2 条分销订单被错配到 `handleOrder` |
| 23 | `api/FileUploadController` | 1 | FileUploadService → **真实**（`FileUploadServiceImpl` 102 行，扩展名/路径校验、保存/删除） | 1/0/0 | Go 的 `POST /api/files/upload` 走兜底 `{}`；另有 Go 专属 `/api/upload` 使用 uploadHandler |
| 24 | `api/MerchantApiController` | 69 | 12 个 Service（多数无实现/Stub）+ MerchantMapper 1 处 | 55/12/2 | 占位为主；12 条商品/订单/宠物走通用 CRUD；2 条错配 |
| 25 | `api/MerchantController` | 7 | MerchantService/PetServiceService/ReviewService 无实现；ProductService Stub | 6/1/0 | 占位 |
| 26 | `api/MerchantMedicalApiController` | 42 | Examination/Hospitalization/MedicalRecord/Prescription/TreatmentOrder 等 → Stub/部分 | 37/0/5 | 5 条治疗订单被错配到 `handleOrder` |
| 27 | `api/MerchantPermissionController` | 3 | MerchantPermissionService → Stub | 3/0/0 | 占位 |
| 28 | `api/MerchantRoleController` | 7 | MerchantRoleService/MerchantPermissionService → Stub | 7/0/0 | 占位 |
| 29 | `api/MerchantServiceController` | 6 | PetServiceService → 无实现 | 6/0/0 | 占位 |
| 30 | `api/MerchantSettlementController` | 8 | MerchantSettlementService → Stub（23 处空返回） | 8/0/0 | 占位 |
| 31 | `api/MerchantShopController` | 8 | MerchantService 无实现；**Controller 直连 Mapper**（`shopQualificationMapper`、`merchantMapper`） | 8/0/0 | 店铺资质/设置真实 Java 逻辑未迁移 |
| 32 | `api/MerchantStaffController` | 8 | MerchantUserService → Stub | 8/0/0 | 占位 |
| 33 | `api/ProductBusinessController` | 9 | ProductExpiry/ProductSize/PurchaseLimit Service → Stub | 0/0/9 | 9 条全部被错配到 `handleProduct` |
| 34 | `api/ProductController` | 4 | ProductService → Stub；ReviewService → 无实现 | 0/2/2 | 2 条基本 CRUD；搜索/评价被错配 |
| 35 | `api/ProductRecommendationController` | 8 | ProductRecommendationService → Stub | 8/0/0 | 占位 |
| 36 | `api/RefundController` | 16 | RefundApplicationService → Stub（15 处空返回，1 处 Mapper 调用） | 16/0/0 | 占位 |
| 37 | `api/SearchApiController` | 5 | SearchService → 无实现 | 5/0/0 | 占位 |
| 38 | `api/ShopEmployeeController` | 10 | MerchantUserService → Stub；**Controller 直连 Mapper**（员工/权限查询与删除） | 10/0/0 | 员工/权限真实逻辑未迁移 |
| 39 | `api/ShopSettingController` | 9 | MerchantSettingsService → 无实现；**Controller 直连 Mapper**（设置/商品查询） | 9/0/0 | 店铺设置真实逻辑未迁移 |
| 40 | `api/ShopStatisticsController` | 8 | MerchantStatsService → Stub（16 处 `ApiResponse.success(null)`）；Appointment/ProductOrder/ReviewService 无实现 | 6/0/2 | 2 条统计路由被错配 |
| 41 | `api/UserApiController` | 58 | 13 个 Service（多数无实现/Stub）+ UserMapper/AppointmentMapper 2 处直连 | 30/12/16 | 占位为主；16 条订单/预约动作被错配 |
| 42 | `api/UserBehaviorController` | 4 | UserBehaviorService → Stub | 4/0/0 | 占位 |
| 43 | `api/UserMedicalApiController` | 33 | MedicalRecord/Examination/Membership/Prescription 等 → Stub/部分；部分无实现 | 33/0/0 | 占位 |
| 44 | `mobile/MobileAppointmentController` | 5 | AppointmentService → 无实现 | 5/0/0 | 占位 |
| 45 | `mobile/MobileMessageController` | 6 | MessageService → Stub | 6/0/0 | 占位 |
| 46 | `mobile/MobileOrderController` | 8 | OrderService → Stub（15 处空返回） | 8/0/0 | 占位（路径为 `/order/` 单数，未进入 `handleOrder`） |
| 47 | `mobile/MobileServiceController` | 4 | ServiceService → Stub | 4/0/0 | 占位 |
| 48 | `mobile/MobileUserController` | 15 | UserService → 无实现 | 11/4/0 | 4 条宠物 CRUD 走通用分支，其余占位 |

### 4.4 Java core 中确认的真实逻辑点（必须迁移）

| 链路 | Java 证据 | 具体逻辑 | Go 现状 |
|---|---|---|---|
| 领养宠物管理 | `service/impl/AdoptionPetServiceImpl.java:19-21,81-165`；`AdoptionPetMapper` | 类型/性别/状态白名单校验；默认 `type=other`、`status=available`、`age=0`、`sterilized=false`；Mapper 分页、CRUD、状态更新 | 无 `AdoptionPet` model/repo；`/api/admin/adoption-pets` 被错配到 `handlePet` |
| 领养申请/审核/回访 | `service/impl/AdoptionAuditServiceImpl.java:23-151`；`AdoptionApplicationMapper` | 申请默认 pending 及 7d/30d 回访状态；审核写 approved/rejected、审核人、时间；取消仅限 pending 且校验归属；回访提醒批处理 | 全部走 `coreHandler.Handle` 兜底 `{}`；无 `adoption_application` model/repo |
| 文件上传 | `service/impl/FileUploadServiceImpl.java:20-97`；`controller/api/FileUploadController.java:21-50` | 扩展名白名单、上传根目录、路径清理、保存/删除；`POST /api/files/upload` 返回 url/fileName/originalName/size | `POST /api/files/upload` 为 `coreHandler.Handle`（`:3103`）→ 兜底 `{}`；Go 另有 `POST /api/upload`（`:2825`）走 uploadHandler，契约与路径不同 |
| 管理端用户/商家运营 | `controller/api/AdminApiController.java:140-626,1805-1810,2748`；`userMapper/merchantMapper/petMapper/appointmentMapper/reviewMapper/productOrderMapper/serviceMapper/systemConfigMapper` | 用户/商家列表、删除、状态、批量、审核、待审核；用户详情统计计数；仪表盘计数；系统配置读写；封禁列表详情 | 83 条路由中 76 条兜底 `{}`、7 条走通用商品/宠物 CRUD；无对应 model/repo/service |
| 店铺资质/员工/设置 | `MerchantShopController.java:97-314`、`ShopEmployeeController.java:115-318`、`ShopSettingController.java:96-294` | 资质查询/新增/修改/删除；员工与权限查询/删除；店铺设置查询/新增/更新 | 全部兜底 `{}`；无店铺资质/员工/设置 model/repo |

### 4.5 Java core 基线中的无实现 / Stub 领域

- 48 个 Controller 共引用 70 个 Service；其中 27 个 Service **无实现**：`ActivityService`、`AddressService`、`AnnouncementService`、`AppointmentService`、`CategoryService`、`DeliveryMethodService`、`FavoriteService`、`HealthPackageService`、`InsuranceService`、`MerchantService`、`MerchantSettingsService`、`NotificationService`、`OperationLogService`、`PetService`、`PetServiceService`、`ProductOrderService`、`ProductSpecService`、`QueueService`、`ReminderService`、`ReviewService`、`RoleService`、`ScheduleService`、`SearchService`、`SystemSettingsService`、`TradeModeService`、`UserHomeService`、`UserService`。
- 其余多数实现为 Stub 示例：`ProductServiceImpl` 37 个方法中 34 处空返回；`OrderServiceImpl` 15 处 TODO/null；`CartServiceImpl` 8 处；`AuctionServiceImpl` 10 处；`DistributionServiceImpl` 21 处；`MessageServiceImpl` 13 处；`GrayReleaseServiceImpl` 15 个方法全部 `ApiResponse.success(null)`；`MerchantStatsServiceImpl` 16 处 `ApiResponse.success(null)`；`ShopQualificationServiceImpl` 14 处 `ApiResponse.success(null)`。
- 影响：这些领域 Java 侧不能作为“业务行为基线”；Go 不能以“与 Java 一致”验收，需要先由业务确认期望（MIG-0066 / FIX-0066），再选择实现或明确返回 501。

### 4.6 Go core 模型/数据层具体差异

| 实体 | Java 表/字段（证据） | Go 表/字段（证据） | 差异 |
|---|---|---|---|
| Pet | `pet`；`entity/Pet.java:14-62`：id,userId,name,type,breed,age,gender,avatar,description,weight(BigDecimal),healthCondition,petType,categoryId,createdAt,updatedAt（15 字段） | `pets`；`model/core.go:5-19`：ID,UserID,Name,Type,Breed,Gender,Age,Weight(float64),Remark,CreatedAt,UpdatedAt（11 字段） | 表名错；缺 avatar/description/healthCondition/petType/categoryId；多出非 Java 的 Remark |
| Product | `product`；`entity/Product.java:22-166`：约 49 字段（含 image,lowStockThreshold,sku,categoryId,petType,tradeMode,expiryDate,purchaseLimit,sizeOptions 等） | `products`；`model/core.go:21-34`：10 字段 | 表名错；缺约 39 个字段；价格用 float64（Java BigDecimal） |
| ProductOrder | `product_order`；`entity/ProductOrder.java:15-114`：约 32 字段（freight,payMethod,shippingAddress,logistics*,paidAt/shippedAt/completedAt/cancelledAt,tradeMode,escrowStatus 等） | `orders`；`model/core.go:36-50`：11 字段（含 Java 实体无的 ProductID/Quantity） | 表名错；缺约 25 字段；订单明细表 `product_order_item` 完全未映射；金额 float64 |
| Appointment | `appointment`；`entity/Appointment.java:21-102`：约 28 字段（serviceId,scheduleId,timeSlotId,queueNumber,totalPrice,notes,address,paidAt/checkedInAt/completedAt/cancelledAt,refundAmount,escrowStatus 等） | `appointments`；`model/core.go:52-65`：10 字段 | 表名错；缺 serviceId/scheduleId/timeSlotId/queueNumber/totalPrice/notes/时间戳/退款/托管字段；状态默认值 Java `pending_payment`，Go 空字符串 |
| 其他 core 实体 | `adoption_pet`、`adoption_application`、`cart`、`auction_bid`、`address`、`favorite`、`distribution_*`、`message*`、`refund_application`、`document_preview`、`gray_release`、`product_spec` 等 | Go 无对应 model/repository | 约 30+ 个 core 域实体/表未映射 |

SQL/Mapper 证据：`ProductMapper.xml`（1 个 select）、`ProductOrderMapper.xml`（1 个 select）、`AppointmentMapper.xml`（3 个 select）、`RefundApplicationMapper.xml`（9 个 select）、`ProductOrderItemMapper.xml`（1 个 select）等；Go repository 仅有单表 GORM 基础 CRUD（`core_repository.go:45-151`）。

### 4.7 Go core handler/service/repository 缺陷明细

| 缺陷 | 证据 | 影响 |
|---|---|---|
| `parseID(c.FullPath())` 恒为 0 | `core_handler.go:236,274-282` | 详情/更新/删除/状态接口全部失效或指向 ID=0 |
| GET 详情不解析 ID（Pet） | `core_handler.go:284-315` | `GET /api/user/pets/:id` 永远返回列表 |
| `Save` 全量覆盖 | `core_repository.go:65-67,92-94,122-124,149-151` | 未传字段被零值覆盖；无乐观锁/并发控制 |
| 硬删除 | `core_repository.go:68-70,95-97` 等 | 无软删除/审计 |
| 列表无分页、无过滤时全表返回 | `core_repository.go:48-56,75-83,102-113,129-140` | 大表风险；数据越权暴露 |
| 未找到返回 `nil,nil` 且 handler 返回成功 `null` | `core_repository.go:57-64` 等；`core_handler.go:292-298` 等 | 应为 404，现为 200+null |
| 订单/预约动作语义错 | `core_handler.go:352-423` | `/pay`、`/cancel`、`/confirm` 等新增/覆盖数据，业务状态机未执行 |
| 无库存扣减/金额计算/订单明细 | `core_service.go:62-70`；`model/core.go:36-50` | 下单不校验库存、不写明细、不生成金额 |
| 事务仅单表 CRUD 包装 | `core_service.go:26-83` | 无法保证订单+明细+库存等一致性 |
| 表名/字段不匹配 | 见 4.6 | 真实库查询失败或字段丢失 |

### 4.8 core 结论

- 接口覆盖：662/662 路由与 Java 接口匹配，无明显路径缺口。
- 业务实现：572 条（86.4%）固定返回 `{}`；44 条基本 CRUD 存在 ID/表名/字段/归属缺陷；46 条语义错配。
- Java 基线：core 大部分 Service 无实现或为 Stub；真实逻辑集中在领养、文件上传与管理端/店铺 Controller 直连 Mapper 的部分逻辑，Go 均未迁移或仅占位。
- 因此 core 不能按“接口已存在”或“Java 有接口”直接实现；需先按 MIG-0065/0066 确认真实业务基线，再执行 FIX-0058 ~ FIX-0067。
