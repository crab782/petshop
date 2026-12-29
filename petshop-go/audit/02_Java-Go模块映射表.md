# Phase 1 Java-Go 模块映射表

> 生成日期：2026-12-29  
> Java 模块来源：`docs/迁移分析/接口清单/*-接口清单.md`（32 个逻辑模块）+ `docs/迁移分析/02-模块业务关系.md`  
> Go 证据来源：`petshop-go/internal/`（handler/service/repository/model/router）  
> 检查状态：`未开始` / `占位` / `部分真实` / `阻断` / `非 HTTP`

## 1. 映射表（32 个 Java 逻辑模块）

| # | 模块名称 | Java 文件位置 | Go 文件位置 | 模块职责 | 依赖模块 | 检查状态 | 初步差异 |
|---:|---|---|---|---|---|---|---|
| 1 | core（遗留核心业务） | `controller/` 44、`controller/api/` 101、`service/impl/`、`mapper/`、`entity/`、`dto/` | `handler/core_handler.go`、`service/core_service.go`、`repository/core_repository.go`、`model/core.go` | 商品/订单/预约/领养/购物车/支付/退款/用户/商家/消息/上传/搜索等 | security、integration、orderhub、workflow、his、cs、platform、oa、category、open-api | 部分真实 | Go 663 路由 vs Java 662；仅 4 类实体 CRUD 真实，其余占位；无字段级校验 |
| 2 | shared（基础设施/共享模型） | `dto/` 305、`entity/` 257、`enums/` 32、`exception/` 10、`config/` | 无对应 Go 模块（Go 无共享层） | 提供 DTO/Entity/枚举/异常/响应/配置 | 无 | 非 HTTP | Go 缺少共享 DTO/Entity/枚举/异常体系，handler 多用 `map[string]interface{}` |
| 3 | finance（金融） | `finance/controller/` 10、`finance/service/`、`finance/mapper/`、`finance/entity/`、`finance/dto/` | `handler/finance_handler.go` | 分期/保险/贷款/授信/催收/平台金融统计 | security、core（User/Merchant/Appointment/ProductOrder/Review Mapper） | 占位 | Go 120 路由 vs Java 119；无 model/service/repository |
| 4 | merchant（商家生命周期） | `merchant/lifecycle/controller/` 5、`merchant/lifecycle/service/`、`merchant/lifecycle/mapper/`、`merchant/lifecycle/entity/` | `handler/merchant_handler.go` | 入驻申请/审核/撤回、KYC、资质、信用、等级、退出 | security、core（MerchantMapper） | 占位 | Go 37 路由 vs Java 36；无 model/service/repository |
| 5 | orderhub（订单中心/托管） | `orderhub/service/`、`orderhub/listener/`、`orderhub/entity/`、`orderhub/mapper/`、`orderhub/dto/` | `handler/orderhub_handler.go` | 托管账户/入账/冻结/解冻/转出/交易流水/自动确认/放款 | core（ProductOrderService）、pms（PmsAppointmentService）、event（PaymentSuccessEvent） | 阻断 | Go 7 路由 vs Java 6；固定报错/占位；无 model/service/repository |
| 6 | bi（商业智能） | `controller/bi/` 4、`bi/handler/`、`bi/service/`、`bi/config/`、`bi/schedule/`、`bi/interceptor/`、`bi/broker/` | `handler/bi_handler.go` | BI 实时指标/告警/预测/区域/推荐、推送调度、WebSocket | security、core（MerchantStatsService） | 占位 | Go 105 路由 vs Java 104；无 model/service/repository |
| 7 | compliance（合规） | `compliance/config/`、`compliance/enums/`、`compliance/controller/`、`compliance/controller/api/` | `handler/compliance_handler.go` | 合规策略与内容（Java 侧仅配置/枚举，无 Controller/Service 实现） | 无 | 占位 | Go 47 路由 vs Java 46；Java 本身为骨架模块 |
| 8 | security（认证鉴权） | `security/`、`controller/` 中 AuthController 等 | `handler/auth_handler.go`、`service/auth_service.go`、`repository/auth_repository.go`、`security/jwt.go`、`dto/auth.go`、`model/models.go` | JWT 签发/校验、用户/商家/管理员登录注册、权限切面、API Key 签名 | open-api、risk、core、category | 部分真实 | Go 28 路由 vs Java 28；认证链路真实；登出/刷新/外部依赖未完全对齐；权限模型不统一 |
| 9 | integration（第三方集成） | `integration/payment/`、`integration/map/`、`integration/logistics/`、`integration/data/`、`integration/tool/` | `handler/integration_handler.go` | 支付/地图/物流/数据同步/工具适配器 | core（MapController、ToolIntegrationController 调用） | 占位 | Go 37 路由 vs Java 36；第三方均为 stub |
| 10 | open-api（开放 API/Webhook） | `controller/api/` 中 AdminApi*/Api*/Developer*/PublicApi*/Sdk*/Webhook*、`service/api/`、`service/api/impl/` | `handler/open_api_handler.go` | API 应用/Key/权限/调用日志/限流/网关、SDK 版本、Webhook 订阅/事件/推送/重试 | core（多服务）、security、event | 占位 | Go 85 路由 vs Java 84；无 model/service/repository；与 core 存在同名 Service/Impl |
| 11 | risk（风控） | `controller/risk/` 6、`controller/api/risk/` 6、`service/risk/`、`service/risk/impl/` | `handler/risk_handler.go` | 风险规则/模型/命中日志/交易风险/刷单/敏感词/图片审核/价格监控/预警 | core（Risk*Service）、security（SecurityEventListener） | 占位 | Go 229 路由 vs Java 228；Java 大量占位实现；硬编码 spec 映射 |
| 12 | erp（ERP） | `controller/erp/` 19、`service/erp/`、`mapper/erp/`、`entity/erp/` | `handler/erp_handler.go` | 进销存/库存/盘点/调拨/预警、采购/供应商、销售/排行、商品质量/价格/审核/分类、商家/仓储/财务结算/报表 | shared（DTO/Entity/异常） | 占位 | Go 282 路由 vs Java 281；相对独立业务块；无 model/service/repository |
| 13 | pms（服务/预约管理） | `controller/api/pms/` 22、`controller/api/` 中 Pms*、`service/pms/`、`mapper/pms/`、`entity/pms/` | `handler/pms_handler.go` | 预约/排班/资源、服务项目/流程/标准/套餐、技师、质量/异常/评价/培训、经营项目/任务/统计 | security、core（PetServiceService/ServiceCategoryService）、category（ServiceTemplateService）、core（MerchantMapper） | 占位 | Go 174 路由 vs Java 173；Java 大量占位；硬编码 spec 映射 |
| 14 | crm（客户关系） | `controller/admin/crm/` 17、`controller/api/Crm*` 5、`service/crm/`、`service/impl/Crm*`、`mapper/crm/`、`entity/crm/` | `handler/crm_handler.go` | 客户/会员等级/积分/权益、营销活动/优惠券、客服工单/满意度/话术、复购/流失、声誉/评价、用户画像/行为/风险 | core（Crm*Service、MerchantService）、event（OrderCompletionListener） | 占位 | Go 257 路由 vs Java 256；双实现区域（core + service/crm） |
| 15 | oa（办公自动化） | `controller/admin/oa/` 5、`controller/admin/Oa*` 5、`dto/oa/`、`entity/oa/`、`service/impl/Oa*`、`mapper/Oa*` | `handler/oa_handler.go` | 审批流程/实例/记录、文档、物资、会议、任务、活动、公告、通知、操作日志、提醒、统计 | core（Activity/Announcement/Notification/Role/OaOperationLogService） | 占位 | Go 141 路由 vs Java 140；OA Controller 用 oa DTO，Service 实现在 core；未逐行验证 |
| 16 | his（医疗/健康） | `controller/api/His*`、`MerchantHisExaminationController`、`PrescriptionController`、`service/his/`、`mapper/his/`、`entity/his/` | `handler/his_handler.go` | 药品/类别、检验项目/申请/结果/报告、医疗记录/附件/模板、手术、治疗、处方审核 | security（MerchantUserDetails）、core（PrescriptionAuditService）、core（MerchantHisExaminationController → his） | 占位 | Go 126 路由 vs Java 125；HisExaminationService 等大量占位 |
| 17 | analytics（分析） | `controller/api/Analytics*` 4、`service/analytics/`、`mapper/analytics/`、`entity/analytics/` | `handler/analytics_handler.go` | 图表/看板配置与数据、报表配置/数据、统计分析、预测 API、事件分析、用户分群/推荐 | shared（DTO/Entity） | 占位 | Go 79 路由 vs Java 78；部分统计/预测需核验 |
| 18 | marketing（营销） | `service/marketing/`、`entity/marketing/`、`mapper/marketing/`、`controller/api/MarketingChannelController` | `handler/marketing_handler.go` | 优惠券模板/用户券、秒杀、拼团、直播、会员等级/权益/积分、用户会员 | shared（Entity）；MarketingChannelController 调用 core | 占位 | Go 31 路由 vs Java 30；HTTP 200 包业务 500；同名 CouponServiceImpl 双实现 |
| 19 | promotion（促销） | `controller/promotion/PromotionFullReductionController`、`service/promotion/`、`entity/promotion/`、`mapper/promotion/` | `handler/promotion_handler.go` | 折扣、满减、秒杀、拼团促销配置与状态管理 | shared（DTO/Entity） | 占位 | Go 37 路由 vs Java 36；实现是否落库待核验 |
| 20 | audit（审计） | `controller/api/Audit*` 7、`service/audit/`、`mapper/audit/`、`entity/audit/` | `handler/audit_handler.go`、`service/audit_service.go` | 操作/登录/API 日志、IP 黑名单、限流配置、安全告警、异常登录检测、IP 定位、内存限流 | shared（DTO/Entity）；安全模块写操作日志 | 占位 | Go 32 路由 vs Java 31；service 为空结构体 |
| 21 | platform（平台管理） | `controller/api/admin/PlatformInfo/PlatformSetting/DataStatistics/OperationUser`、`service/platform/`、`mapper/platform/`、`entity/platform/` | `handler/platform_handler.go`、`service/platform_service.go` | 平台信息/公告/规则、平台设置、价格/促销/预约/交易规则、数据统计/导出/预警、运营人员/考勤/绩效/薪资/角色 | core（admin Controller 调用平台服务） | 占位 | Go 94 路由 vs Java 93；service 为空结构体 |
| 22 | workflow（工作流） | `controller/api/WorkflowController`、`service/workflow/`、`service/workflow/impl/`、`config/ActivitiConfig`、`resources/processes/` | `handler/workflow_handler.go` | 流程定义部署/查询/挂起/激活/删除/导出、流程实例启动/查询/终止、任务处理 | core（WorkflowController） | 占位 | Go 33 路由 vs Java 32；Java WorkflowServiceImpl 大量 null/TODO；Activiti 配置存在 |
| 23 | prediction（预测） | `service/prediction/`、`controller/api/AnalyticsPredictionController`、`PredictionController` | `handler/prediction_handler.go` | 库存预测、医疗资源预测、宠物供需分析/补货建议 | core（PredictionController 注入 core.PredictionService） | 占位 | Go 9 路由 vs Java 8；两套预测服务是否重复待确认 |
| 24 | monitor（监控） | `MonitoringController`、`service/monitor/`、`mapper/monitor/`、`entity/monitor/` | `handler/monitor_handler.go`、`service/monitor_service.go`、`repository/monitor_repository.go`、`model/monitor.go` | 监控告警规则 CRUD、告警记录、服务健康检查、异常检测、业务监控 | shared（Entity） | 部分真实 | Go 12 路由 vs Java 11；repository 已接入；部分告警占位 |
| 25 | category（分类/类目） | `controller/api/admin/Category*`、`controller/api/merchant/MerchantCategoryAccessRuleController`、`service/category/`、`mapper/category/`、`entity/category/` | `handler/category_handler.go`、`service/category_service.go`、`repository/category_repository.go`、`model/category.go` | 商品类目树/属性/导入、类目访问规则、类目操作日志、服务模板 | core、pms、security（切面） | 部分 | Go 19 路由 vs Java 46；路由缺口 27；repository 已接入 |
| 26 | cs（客服） | `controller/api/ChatbotController`、`TicketController`、`controller/api/CrmCustomerService*`、`service/cs/`、`mapper/cs/`、`entity/cs/` | `handler/cs_handler.go` | 投诉升级记录、客服会话/消息/坐席、Chatbot 知识库 | core（ComplaintEscalationServiceImpl 引用 cs Mapper） | 占位 | Go 123 路由 vs Java 42；路由数异常偏多（需核对）；CustomerServiceService 为空文件 |
| 27 | content（内容/UGC/KOL） | `entity/content/`、`mapper/content/`、`controller/*`（UgcContent/Knowledge/Kol） | `handler/content_handler.go`、`service/content_service.go` | UGC 内容/评论/点赞、KOL 合作、宠物知识内容模型 | core（UgcContentService、KolCollaborationService） | 占位 | Go 31 路由 vs Java 30；Java 无独立 Controller/Service；Go service 为空结构体 |
| 28 | market（服务商/设备） | `entity/market/`、`mapper/market/`、`service/market/impl/LogisticsProviderServiceImpl` | 无 Go handler | 服务商/设备数据/硬件设备/服务商审核/SaaS 集成模型、物流服务商 | shared（Entity/Mapper） | 非 HTTP | Java 无 HTTP 接口；Go 未映射 |
| 29 | exception（异常管理） | `exception/GlobalExceptionHandler`、`ExceptionProxyHandler`、`entity/exception/`、`service/exception/`、`service/exception/handler/` | `handler/exception_handler.go`、`service/exception_service.go` | 全局异常响应、异常代理处理、异常记录/审计/处理记录/规则、按订单/商品/服务/系统分派处理器 | shared（模型） | 占位 | Go 33 路由 vs Java 32；service 为空结构体；两个 `@RestControllerAdvice` 并存 |
| 30 | currency-i18n-region-operations（币种/国际化/区域/运营） | `service/currency/`、`service/i18n/`、`service/region/`、`service/operations/`、`controller/operations/` | `handler/currency_handler.go` | 币种/汇率、国际化、区域合规、服务纠纷 | shared（Entity/DTO） | 占位 | Go 58 路由 vs Java 57；小型独立服务块 |
| 31 | event（事件/Webhook 事件） | `event/`、`listener/OrderCompletionListener`、`orderhub/listener/PaymentSuccessListener`、`security/event/` | 无 Go handler | 订单/支付/评价事件模型；Webhook 事件数据、异步发布、重试、推送、失败清理 | open-api（Webhook）、core（CRM） | 非 HTTP | Java 0 HTTP 接口；事件发布方未发现（待确认）；Go 无等价实现 |
| 32 | scheduled-tasks（定时任务） | `task/` 6 个、`schedule/BiCollectionSchedule` | 无 Go handler（仅示例 cron） | 广告/到期/提醒/BI 采集等独立调度任务 | core（AdoptionAudit/Auction/CrmMarketing/CrmMember/CrmRepurchase/ProductExpiry/BiCollection） | 非 HTTP | Java 55 个 `@Scheduled` 方法；Go 仅 1 个示例 cron |

## 2. Go 非模块 handler（非 Java 逻辑模块）

| Go 文件 | 职责 | Java 对应 | 状态 |
|---|---|---|---|
| `handler/upload_handler.go` | 文件上传（仅返回文件名/大小） | `FileUploadController` + `/uploads/**` 静态资源 | 占位（无保存/类型/大小限制） |
| `handler/ws_handler.go` | WebSocket echo | `/ws`、`/ws/bi`（SockJS/STOMP） | 占位（echo，无业务推送/鉴权） |

## 3. 无法对应/未映射模块单独列出

| 模块 | Java 侧 | Go 侧 | 说明 |
|---|---|---|---|
| event | 0 HTTP 接口，事件/Webhook 事件 | 无 | 设计上无 HTTP 入口；Go 无等价实现 |
| market | 0 HTTP 接口，服务商/设备 | 无 | 设计上无 HTTP 入口；Go 未映射 |
| shared | 0 HTTP 接口，共享模型 | 无 | Go 无共享层，DTO/Entity 散落在 handler |
| scheduled-tasks | 0 HTTP 接口，定时任务 | 仅示例 cron | Go 未迁移 55 个 `@Scheduled` 方法 |
| compliance | Java 侧仅配置/枚举，无 Controller/Service | 有 handler/service（占位） | Go 反而有路由壳，Java 为骨架 |

## 4. 模块依赖关系摘要（来自 Java 静态分析）

- 所有模块为单 Maven artifact，无 Maven 模块依赖；依赖为 Spring Bean 直接调用与同库 Mapper 访问。
- `core` 是中心：被 crm、oa、risk、pms、bi、open-api、scheduled-tasks 等调用；同时调用 integration、orderhub、workflow、his、cs、platform、oa、category、open-api。
- `orderhub` 监听支付事件并冻结托管资金，回调 core 商品订单与 pms 预约服务。
- `security` 过滤器/切面调用 open-api、risk、core、category。
- `open-api` Controller 调用 core 多个服务；安全签名/限流/审计调用 open-api 服务。
- `event` 的 Webhook 事件发布/推送/重试调用 open-api Webhook 服务；订单事件监听调用 core CRM 服务。
- `scheduled-tasks` 调度任务调用 core 遗留 Service。

## 5. 检查状态定义

| 状态 | 含义 |
|---|---|
| 未开始 | Go 无任何实现 |
| 占位 | 仅有路由/固定返回，无真实业务 |
| 部分真实 | 有部分数据层/业务逻辑 |
| 阻断 | 固定报错或不可用 |
| 非 HTTP | 设计上无 HTTP 入口 |

## 6. 结论

- 32 个 Java 逻辑模块中，Go 已建立 28 个 HTTP 模块的路由壳，4 个非 HTTP 模块（event/market/shared/scheduled-tasks）未映射。
- 真实实现仅 security/core/monitor/category 有部分数据层；其余均为占位。
- 所有模块均未达到 `00-迁移执行计划.md` 第 4 节的完成标准。