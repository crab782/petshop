# petshop-go 全量逐目录扫描与 Java→Go 映射表

审计基准：Java 项目 `src/main/`（3294 个 Java 文件、102 个 MyBatis XML）与 Go 重写项目 `petshop-go/`（85 个 `.go` 文件，其中 14 个 `_test.go`）。
方法：逐目录读取真实源码与配置，使用 `find`/`grep`/Python 统计，未以 README 或既有审计文档为依据。检查日期：2026-12-30。

## 一、分类口径与总量

| 分类 | 说明 | Java 目录数 | Go 目录数 |
|---|---|---:|---:|
| 业务模块 | 具有独立业务域 Controller/Service/Mapper/Entity 的模块 | 12 个业务域 + 根共享分层 | 18 个 handler 域 |
| 公共模块 | 跨模块复用的 DTO/Entity/枚举/工具/异常/安全注解/事件 | 24 | 7 |
| 基础设施模块 | 启动/DI/配置/DB/缓存/MQ/WebSocket/调度/第三方集成/部署 | 14 | 9 |

Java 精确统计：`@RestController` 259、`@Controller` 4、类级 `@RequestMapping` 260、方法级端点 **2849**（GET 1461 / POST 754 / PUT 414 / DELETE 220），Service 接口 337、ServiceImpl 378、直接 `@Service` 类 64、Mapper 接口 524、Mapper XML 102、Entity 622、DTO 783、VO 3、Enum 67、service public 方法 4779、0 字节 Java 文件 50 个（其中 38 个 `*ServiceImpl.java`）、`@Scheduled` 55 个、`@Transactional` 404 处、`@PreAuthorize` 572 处、外部 MQ 0 个、Spring 事件体系 8 个事件/监听器类。

Go 精确统计（修复后）：`internal/api/router.go` 直接注册 **2826** 条 + `guarded` 循环展开 **104** 条 = 2930 条，`cmd/server/main.go` 另 2 条（`/healthz`、`/readyz`），合计 **2932** 条 HTTP 路由；Handler 31 文件 / 492 个导出方法、Service 10 文件 / 112 个导出方法、Repository 7 文件、Model 4 文件 / 11 个结构体、DTO 2 文件 / 22 个类型、中间件 6 个、公共包 3 个、迁移 SQL 2 个。

## 二、Java 逐目录扫描（业务分层）

### 2.1 Controller 目录（按端点数）

| Java 路径（`src/main/java/com/petshop/`） | Controller | 端点 | 归属业务域 |
|---|---:|---:|---|
| `controller/api` | 101 | 1323 | 核心商城 + 预约/HIS/支付/营销/风控 API |
| `controller` | 44 | 425 | 核心商城、Auth、合规、首页 |
| `controller/erp` | 19 | 300 | ERP |
| `controller/api/pms` | 22 | 119 | PMS |
| `controller/api/admin` | 9 | 117 | 平台后台 |
| `controller/api/risk` | 6 | 86 | 风控 |
| `controller/risk` | 6 | 127 | 风控 |
| `controller/bi` | 4 | 55 | BI |
| `controller/mobile` | 6 | 52 | 移动端 |
| `controller/admin` | 5 | 48 | 平台后台/OA |
| `controller/operations` | 2 | 43 | 运营管理 |
| `controller/admin/crm` | 17 | 179 | CRM |
| `controller/admin/oa` | 5 | 50 | OA |
| `controller/promotion` | 1 | 10 | 促销 |
| `controller/api/merchant` | 1 | 5 | 商家 |
| `finance/controller` | 10 | 129 | 金融/分期/保险 |
| `merchant/lifecycle/controller` | 5 | 41 | 商家生命周期 |

### 2.2 Service / Mapper / Entity / DTO 主要目录

| 业务域 | Service 接口/Impl/直接类 | public 方法 | Mapper 接口 | Entity | DTO | XML |
|---|---:|---:|---:|---:|---:|---:|
| 核心商城（root `service`,`service/impl`,`service/category`,`mapper`,`entity`,`dto`） | 120/159/40 | 2018 | 259 | 263 | 339 | 39 |
| OrderHub（`orderhub/**`） | 1/1/0 | 15 | 2 | 20 | 16 | 3 |
| Merchant（`merchant/lifecycle/**`,`dto/merchant`） | 9/9/0 | 69 | 9 | 10 | 46 | 0 |
| PMS（`service/pms/**`,`mapper/pms`,`entity/pms`,`dto/pms`） | 34/34/1 | 358 | 36 | 36 | 104+3VO | 24 |
| HIS（`service/his/**`,`mapper/his`,`entity/his`,`dto/his`） | 5/5/0 | 129 | 27 | 25 | 14 | 13 |
| CRM+CS（`service/crm/**`,`service/cs/**`,`mapper/{crm,cs}`,`entity/{crm,cs}`） | 16/16/0 | 182 | 20 | 22 | 3 | 3 |
| ERP（`service/erp/**`,`mapper/erp/**`,`entity/erp/**`,`dto/erp`） | 39/39/0 | 301 | 50 | 54 | 46 | 0 |
| Finance（`finance/**`,`service/finance/**`,`mapper/finance`,`entity/finance`） | 15/15/0 | 261 | 17 | 18 | 29 | 0 |
| 风控/审计/合规/异常（`service/risk/**`,`service/audit/**`,`service/exception/**`,`compliance/**`） | 32/33/4 | 521 | 27 | 50 | 79 | 0 |
| BI/分析/预测（`bi/**`,`service/{bi,analytics,prediction}/**`） | 28/29/0 | 289 | 35 | 39 | 27 | 5 |
| 营销/促销/运营（`service/{marketing,promotion,operations,market}/**`） | 16/16/0 | 203 | 22 | 24 | 6 | 0 |
| 平台/OA/开放平台/配置/国际化/监控/工作流 | 21/21/13 | 378 | 20 | 60 | 73 | 15 |

其余逐目录明细（70 个 service 目录、28 个 mapper 目录、30 个 entity 目录、19 个 dto 目录、49 个顶层领域子目录）已按目录完成核验，数量汇总与上表一致；Java Exporter 全量清单见 `petshop-go/audit/01_项目结构清单.md` 亦可交叉核对。

### 2.3 Java 公共与基础设施逐目录

| Java 路径 | 文件数 | 主要职责 |
|---|---:|---|
| `config/` | 26 | SecurityConfig、MybatisPlusConfig、RedisConfig、CacheConfig、SwaggerConfig、WebMvcConfig、ActivitiConfig、AsyncConfig、WebhookConfig、DataInitializer、生产 WebSocket、BI 定时任务等 |
| `security/`（含 7 子目录） | 33 | 4 套 JWT 实现、JwtAuthenticationFilter、MerchantPermissionFilter、API 签名/限流、6 个权限切面、@RequirePermission、XssUtils |
| `integration/`（含 15 子目录） | 69 | 支付 5 家、物流 4 家、地图 2 家、数据同步 3 类、在线工具（编辑器/协作/视频） |
| `util/`,`utils/` | 15 | 订单号生成、分账、区域/权限/风控表达式、CSV/Excel/PDF 导出、敏感词 DFA |
| `event/`,`listener/`,`schedule/`,`task/` | 16 | 4 类 Spring 事件、Webhook 发布/重试/清理、CRM/拍卖/会员/临期等定时任务 |
| `interceptor/`,`aspect/`,`annotation/`,`exception/`,`component/`,`constants/` | 21 | API 审计、网关验签、登录审计、审计/风控切面、14 个异常处理器、限流器 |
| `src/main/resources/` | 4 yml + 102 XML + 2 BPMN | MySQL/PostgreSQL/prod 配置、MyBatis XML、Activiti 流程 |
| `src/main/resources/db/migration/` | 7 | V1–V7 活跃 Flyway 脚本（`migration-legacy/` 59 个归档，按 AGENTS.md 不执行） |
| `pom.xml`,`Dockerfile`,`docker-compose*.yml`,`.github/workflows/` | 1+1+3+8 | Spring Boot 3.2.0、MyBatis-Plus 3.5.5、Flyway、JJWT、Activiti 7.1、SpringDoc 等 |

启动入口：`PetManagementSystemApplication.java`，`@SpringBootApplication` + `@MapperScan(4 个包)` + `@EnableScheduling`；无 `@EnableFeignClients`、无 `@EnableAsync`（在 `AsyncConfig`）、无自定义多数据源。

## 三、petshop-go 逐目录扫描

| Go 路径 | 文件数 | 角色与数量 | 接入情况 |
|---|---:|---|---|
| `cmd/server/` | 1 | main=1 | DI 手动构造 30 个 handler，传 33 个参数给 `SetupRouter` |
| `internal/api/` | 8 | router=1、test=7 | 2930 条路由 + 2 条健康检查；无兜底 404（本次已补） |
| `internal/api/handler/` | 32 | Handler=31、test=1 | 492 个导出方法，10 个未接入路由；21 个 handler 无 service |
| `internal/api/middleware/` | 6 | JWTAuth、CORS、ErrorHandler、RequestLogger、Ownership、RequestID | ErrorHandler/Ownership 实际未生效/未使用 |
| `internal/service/` | 13 | Service=10、test=3 | 112 个导出方法；AuditService/ContentService 为空壳、ExceptionService 为常量桩、PlatformService 为内存 map |
| `internal/repository/` + `memrepo/` | 7 | GORM 实现 6、测试内存实现 1 | `memrepo` 仅测试使用 |
| `internal/model/` | 4 | 11 个结构体且均有 `TableName()` | 与 `V0001` 已对齐（本次修复） |
| `internal/dto/` | 2 | 22 个类型（auth/monitor） | 其余模块用 `map[string]any` |
| `internal/cache/` | 1 | `RedisClient` | 启动仅 `Ping`/`Close`，未承载缓存/会话/限流 |
| `internal/db/` | 2 | `Open`,`RunSQLDir`,`WithTransaction` + test | 单库 GORM，事务辅助方法未被业务调用 |
| `internal/config/` | 1 | YAML + 5 个 `PETSHOP_*` env 覆盖 | `jwt.secret` 必填 |
| `internal/event/` | 1 | `Bus` | 仅 `Subscribe("order.completed")`，`Publish` 从未调用 |
| `internal/scheduler/` | 2 | `Scheduler` + test | 已修复 6 字段 cron；仅注册 1 个 tick 日志任务 |
| `internal/security/` | 2 | JWT Manager + test | HS256，无 jti/黑名单/token 类型 |
| `pkg/` | 3 | `apperr`、`pagination`、`response` | `pagination` 全项目未导入 |
| `db/migration/`,`scripts/`,根目录配置 | 3+1+5 | V/R SQL、compare_routes.py、config.yaml/Dockerfile/Makefile/go.mod/go.sum | `RunSQLDir` 已改为只执行 V*.sql 并拆分多语句 |

### 3.1 Go 路由按模块段落统计（router.go，含 104 条循环展开）

| 段落 | 路由数 | 主要 handler | 实现性质 |
|---|---:|---|---|
| Auth / Legacy / MobileAuth | 28 | authHandler | 已实现（GORM + JWT） |
| Monitor | 11 | monitorHandler | GORM 实现 |
| Exception | 32 | exceptionHandler | 常量桩 |
| Audit | 31 | auditHandler | 空壳（持有未用的 AuditService） |
| Content | 30 | contentHandler | 空壳（内存桩） |
| Platform | 93 | platformHandler | 内存 map + 模拟导出 |
| CS | 42 | csHandler | 路径查表返回空/失败 |
| Marketing | 30 | marketingHandler | 内存/桩 |
| Compliance | 46 | complianceHandler | 46 条均返回 401/403 |
| OrderHub | 6 | orderHubHandler | GORM 实现 |
| Prediction | 8 | predictionHandler | 内存 + 硬编码预测值 |
| Category | 118 | categoryHandler | 14 条 GORM 实现 + 104 条 Forbidden + 5 条 403 |
| Promotion / Workflow / Finance | 36 / 32 / 119 | 各 handler | 内存/路径查表/401 桩 |
| Merchant | 36 | merchantHandler.Generic | 路径查表；5 个 CRUD 方法未接入 |
| PMS / CRM / ERP / OA / HIS | 173 / 256 / 281 / 140 / 125 | 单 `Handle` | `pmsSpecs`/`riskSpecs` 等路径表模拟 Java 契约 |
| Integration / BI / Analytics / Risk | 36 / 104 / 78 / 228 | 单 `Handle` | 路径表模拟 |
| Open API / Currency-I18n-Operations | 84 / 57 | 单 `Handle` | 路径表模拟 |
| Core（无鉴权段 / 鉴权段） | 223 / 439 | coreHandler.Handle（572 条 501）+ 专用 CRUD | GORM CRUD（Pet/Product/Order/Appointment）+ 501 兜底 |
| 上传 / WebSocket | 2 | uploadHandler / wsHandler | 基本实现 |

## 四、Java 模块 ↔ Go 模块映射表

「功能数量」口径：`Java 端点 / Go 路由` 为 HTTP 功能数；基础设施行以类/配置/任务数标注。迁移状态分：已迁移（核心闭环）、部分迁移（部分真实实现 + 大量 501/403/桩）、桩/占位（仅契约路由与固定返回）、未迁移（Go 无对应实现）。检查状态：已逐目录核验。

| 模块名称 | Java 路径 | Go 路径 | 功能数量 | 迁移状态 | 缺失功能 | 检查状态 |
|---|---|---|---|---|---|---|
| 认证与会话（Auth） | `controller/AuthController.java`, `controller/api/AuthApiController.java`, `controller/mobile/MobileAuthController.java`, `service/AuthService.java`, `security/Jwt*`, `security/service/TokenService` | `internal/api/handler/auth_handler.go`, `internal/service/auth_service.go`, `internal/repository/auth_repository.go`, `internal/security/jwt.go`, `internal/api/middleware/auth.go` | Java 24 / Go 28 端点 | 已迁移（核心） | 验证码实际发送、微信 OAuth 真实换取 openid、刷新令牌类型/吊销、多套 JWT 兼容、Session 登录与重定向视图 | 已核验 |
| 核心商城（用户/宠物/商品/订单/预约/分类/购物车） | `controller/**`, `service/**`, `service/impl/**`, `mapper/**`, `entity/**`, `dto/**`, `src/main/resources/mapper/ProductMapper.xml` 等 | `internal/api/handler/core_handler.go`, `internal/service/{core,category}_service.go`, `internal/repository/{core,category}_repository.go`, `internal/model/{core,category}.go`, `internal/api/router.go` | Java 1800 / Go 662（core 段，含 572 条 501）+ 104 条 category Forbidden | 部分迁移 | 购物车、收藏、评价、搜索、地址、订单状态机/退款、支付编排、分类权限规则与模板（104 条 403）、商品库存/过期业务规则 | 已核验 |
| OrderHub 订单中心与资金托管 | `orderhub/**`, `src/main/resources/mapper/orderhub/*.xml` | `internal/api/handler/orderhub_handler.go`, `internal/service/orderhub_service.go`, `internal/repository/orderhub_repository.go`, `internal/model/models.go` | Java 15 方法+3 XML / Go 6 路由 | 部分迁移 | `PaymentSuccessListener`、托管交易明细/自动确认收货/自动放款、统一订单视图、16 个 DTO/7 个枚举 | 已核验 |
| 商家与生命周期（Merchant） | `merchant/lifecycle/**`, `controller/api/merchant/*`, `dto/merchant/*` | `internal/api/handler/merchant_handler.go`, `internal/service/merchant_service.go`, `internal/repository/merchant_repository.go` | Java 46 / Go 36 端点 | 部分迁移 | 入驻审核、KYC/人脸识别/OCR、信用评分、等级升降、3 个定时任务（`AutoCancelTask`/`CreditCalculationTask`/`TierCalculationTask`）；5 个 CRUD handler 未接入 | 已核验 |
| PMS 门店服务/预约/技师 | `controller/api/pms/**`, `service/pms/**`, `mapper/pms/**`, `entity/pms/**`, `dto/pms/**`（含 3 个 VO）, `resources/mapper/pms/*.xml` | `internal/api/handler/pms_handler.go` | Java 119+358 方法+24 XML / Go 173 路由 | 桩/占位 | 36 个 ServiceImpl、36 张表、预约队列/提醒/技师排班/提成/质检/评价全部业务逻辑 | 已核验 |
| HIS 宠物医疗诊疗 | `entity/his/**`, `mapper/his/**`, `service/his/**`, `dto/his/**`, `resources/mapper/his/*.xml` | `internal/api/handler/his_handler.go` | Java 129 方法+13 XML / Go 125 路由 | 桩/占位 | 25 个 Entity、27 个 Mapper、病历/处方/检查/治疗/收费业务 | 已核验 |
| CRM 客户会员 + 客服 | `controller/admin/crm/**`, `service/crm/**`, `service/cs/**`, `mapper/{crm,cs}/**`, `entity/{crm,cs}/**`, `task/Crm*.java` | `internal/api/handler/crm_handler.go`, `internal/api/handler/cs_handler.go` | Java 179+182 方法+3 XML / Go 256+42 路由 | 桩/占位 | 15 个 CRM ServiceImpl、会员积分/营销/复购/流失任务、客服工单/会话/质检真实逻辑；Go `AgentLogin` 假 token 已修复为空 map | 已核验 |
| ERP 进销存 | `controller/erp/**`, `service/erp/**`, `mapper/erp/**`, `entity/erp/**`, `dto/erp/**` | `internal/api/handler/erp_handler.go` | Java 300+301 方法 / Go 281 路由 | 桩/占位 | 采购/销售/库存/仓储/财务/门店 7 个子域共 39 个 ServiceImpl 与 50 个 Mapper | 已核验 |
| Finance 支付结算/分期/信贷/保险 | `finance/**`, `service/finance/**`, `mapper/finance/**`, `entity/finance/**` | `internal/api/handler/finance_handler.go`, `internal/api/handler/integration_handler.go` | Java 129+261 方法 / Go 119+36 路由 | 部分迁移 | 分期/还款/信贷/保险/代收/基金托管 15 个 ServiceImpl、5 家支付 SDK 真实调用、回调幂等 | 已核验 |
| 风控/审计/合规/异常治理 | `controller/risk/**`, `controller/api/risk/**`, `service/risk/**`, `service/audit/**`, `service/exception/**`, `compliance/**`, `entity/risk/**`, `dto/risk/**` | `internal/api/handler/{risk,audit,exception,compliance}_handler.go`, `internal/service/exception_service.go`, `internal/service/audit_service.go` | Java 213+521 方法 / Go 228+31+32+46 路由 | 部分迁移 | 24 个风控 ServiceImpl、刷单/敏感词/规则引擎、50 个 0 字节空实现、审计落库（AuditService 空壳）、合规真实校验（46 条 401）、BPMN 服务类缺失 | 已核验 |
| BI/分析/预测 | `controller/bi/**`, `bi/**`, `service/{bi,analytics,prediction}/**`, `entity/{bi,analytics,prediction}/**`, `resources/mapper/bi/*.xml` | `internal/api/handler/{bi,analytics,prediction}_handler.go` | Java 55+289 方法+5 XML / Go 104+78+8 路由 | 桩/占位 | 18 个 BI ServiceImpl、实时指标/告警/日报周报月报 10 个 `@Scheduled`、BI WebSocket 推送、推荐/预测模型；预测值硬编码 | 已核验 |
| 营销/促销/运营 | `controller/promotion/**`, `controller/operations/**`, `service/{marketing,promotion,operations,market}/**`, `mapper/{marketing,market,promotion}/**` | `internal/api/handler/{marketing,promotion,currency}_handler.go` | Java 53+203 方法 / Go 30+36+57 路由 | 部分迁移 | 秒杀/拼团/满减真实业务、渠道分析、活动自动启停任务、优惠券核销 | 已核验 |
| 平台后台/OA/工作流/开放平台/配置中心 | `controller/admin/**`, `controller/api/admin/**`, `service/{platform,oa,api,workflow,i18n,region,currency,monitor}/**`, `resources/mapper/platform/*.xml` | `internal/api/handler/{platform,oa,workflow,open_api,monitor}_handler.go`, `internal/service/platform_service.go`, `internal/service/monitor_service.go` | Java 215+378 方法+15 XML / Go 93+140+32+84+11 路由 | 部分迁移 | 15 个 platform XML 对应 SQL、OA 审批/文档/会议、Activiti 工作流引擎、开放平台 API Key 验签/SDK 版本/Webhook 投递、i18n/区域规则；PlatformService 为内存桩、导出为文本模拟 | 已核验 |
| 内容社区/知识库/KOL/UGC | `entity/content/**`, `mapper/content/**`, `service/api/**`, `controller/api/**` | `internal/api/handler/content_handler.go`, `internal/service/content_service.go` | Java 5 Mapper / Go 30 路由 | 桩/占位 | ContentService 为空壳，文章/知识库/KOL/UGC 全部业务未实现 | 已核验 |
| 数据库与迁移（基础设施） | `config/MybatisPlusConfig.java`, `src/main/resources/db/migration/V1..V7`, `resources/mapper/*.xml`, `pom.xml` | `internal/db/db.go`, `internal/config/config.go`, `db/migration/V0001_*`, `R0001_*`, `internal/model/*.go`, `internal/repository/*.go` | Java 28 核心表+7 Flyway+102 XML / Go 11 模型+11 迁移表+0 XML | 部分迁移 | 654 张 Flyway 表（Go 迁移 README 口径）、102 个 MyBatis XML、分页插件/自动填充/多方言、连接池细项；表名与列已按 Java V1 对齐并修复自毁式迁移 | 已核验 |
| Redis 与缓存（基础设施） | `config/RedisConfig.java`, `config/CacheConfig.java`, `integration/data/cache/DataCacheManager.java` | `internal/cache/redis.go` | Java 21 `@Cacheable` + 9 `@CacheEvict` / Go 仅 `Ping`/`Close` | 未迁移 | 缓存读写、TTL、缓存键、Caffeine/Redis 双缓存冲突解决、业务@Service 注入 | 已核验 |
| MQ/事件/WebSocket（基础设施） | `event/**`, `listener/**`, `config/ProductionWebSocketConfig.java`, `bi/config/WebSocketConfig.java` | `internal/event/bus.go`, `internal/api/handler/ws_handler.go` | Java 4 事件+3 监听器+2 STOMP Broker / Go 1 Bus+1 WS handler | 未迁移 | `Publish` 从未调用、Webhook 发布/重试/清理、STOMP `/ws`、`/ws/bi`、BI 实时推送；Java 本身无外部 MQ | 已核验 |
| 定时任务与后台 Worker（基础设施） | `schedule/**`, `task/**`, `config/BiScheduledTasks.java`, `config/EscrowScheduledTasks.java`, `integration/data/config/DataSyncConfig.java`, `integration/logistics/LogisticsTrackHandler.java`, `AsyncConfig.java` | `internal/scheduler/scheduler.go`, `cmd/server/main.go` | Java 55 `@Scheduled` + 5 线程池 / Go 1 个 tick 任务 | 未迁移 | 54 个业务定时任务、3 个 `CommandLineRunner`/`@PostConstruct` 初始化、异步线程池；6 字段 cron 解析已修复 | 已核验 |
| 第三方 SDK 与集成（基础设施） | `integration/{payment,logistics,map,data,tool}/**` | `internal/api/handler/integration_handler.go` | Java 69 文件 / Go 36 路由（路径表桩） | 桩/占位 | 支付宝/微信/银联/Apple/Google 支付 SDK、顺丰/京东/中通/圆通物流、高德/百度地图、3 类数据同步、在线编辑/协作/视频工具 | 已核验 |
| 安全与拦截器（公共/基础设施） | `config/SecurityConfig.java`, `security/**`, `interceptor/**`, `aspect/**`, `annotation/**`, `exception/**`, `util/Xss*` | `internal/api/middleware/{auth,cors,error,logging,ownership,requestid}.go`, `pkg/{apperr,response}.go` | Java 572 `@PreAuthorize` + 6 过滤器/拦截器 + 6 切面 / Go 6 中间件 | 部分迁移 | 细粒度 RBAC 权限码（`@RequirePermission` 17 处）、API 签名/网关验签、操作日志切面、数据权限、XSS 防护、CSRF 配置；`ErrorHandler` 与 `Ownership` 未生效 | 已核验 |
| 配置/环境变量/启动 DI（基础设施） | `application*.yml`（128 个 env 占位）, `.env*`, `Dockerfile`, `docker-compose*.yml`, `PetManagementSystemApplication.java`, `config/*.java` | `config.yaml`（5 个 env 覆盖）, `Dockerfile`, `Makefile`, `cmd/server/main.go`, `internal/config/config.go` | Java 4 yml + 26 Config + 128 env / Go 1 yaml + 1 Config + 7 env | 部分迁移 | 生产 profile 多环境、支付/物流/地图/Redis 集群/Actuator/Swagger/监控等 121 个配置项；CORS 模式已接入 `cfg.Server.Mode` | 已核验 |

## 五、Java 有而 Go 无的模块/文件/功能清单

1. **完整业务实现层**：Java 337 个 Service 接口 + 378 个 ServiceImpl + 64 个直接 `@Service` 类（4779 个 public 方法），Go 仅 10 个 Service（112 个方法），其中 4 个为空壳/常量/内存桩；真实业务仅覆盖 Auth、Monitor、Core CRUD（Pet/Product/Order/Appointment）、Category CRUD、OrderHub 账户、Merchant/OrderHub 部分仓储。
2. **持久层**：Java 524 个 Mapper 接口 + 102 个 MyBatis XML，Go 仅 7 个 GORM Repository、0 个 XML、11 个 Model。Java 活跃 Flyway 7 个脚本（28 张核心表，全库 654 表），Go 仅 `V0001` 建 11 张表。
3. **未迁移/空壳业务域**：PMS（36 ServiceImpl/36 Entity/24 XML）、HIS（5 ServiceImpl/27 Mapper/13 XML）、ERP（39 ServiceImpl/50 Mapper）、CRM+CS（16 ServiceImpl）、风险（24 ServiceImpl/431 方法）、BI/分析/预测（29 ServiceImpl）、金融（15 ServiceImpl）、内容社区（5 Mapper）、开放平台/工作流/OA/i18n/区域/货币。
4. **基础设施**：Redis 缓存未使用；Spring 事件/Webhook 无 `Publish`；2 套 STOMP Broker 与 BI WebSocket 推送无实现；55 个 `@Scheduled` 中 54 个缺失；Activiti 工作流引擎及 `AutoApprovalService`/`AutoRefundService`/`ProcessRefundService`（Java BPMN 引用但 Java 本身也缺失）无实现；5 家支付、4 家物流、2 家地图、3 类数据同步、在线工具 SDK 全缺失。
5. **权限与审计**：572 处 `@PreAuthorize` 细粒度权限码、17 处 `@RequirePermission`、`ApiGatewayInterceptor` 验签与限流、`ApiAuditInterceptor`、`LoginAuditInterceptor`、操作日志切面、XSS 过滤无对应 Go 实现。
6. **配置与可观测性**：Actuator 16 个端点、SpringDoc OpenAPI、Prometheus/Grafana 部署接线、3 个 Maven profile、多数据源/方言切换、128 个环境变量中的 121 个未在 Go 中体现。

## 六、Go 中存在但无法确认来源/用途的模块

| Go 位置 | 现象 | 判断 |
|---|---|---|
| `internal/api/handler/core_handler.go:Handle`（572 条） | 自称 "explicit fallback ... MIG-0060"，恒返回 `501` | 迁移期兜底路由，非业务实现；Java 无 501 语义 |
| `internal/api/handler/risk_handler.go:riskSpecs`、`pms_handler.go:pmsSpecs` | 含 Java MyBatis-Plus 报错原文与 403 标注的路径查表，无业务注释 | 为匹配 `tests-api` 契约而生成的模拟表，来源非 Java 业务代码 |
| `internal/api/handler/auth_handler.go:482-498` `Legacy*` ×4 | 恒返回 HTTP 500 `Internal Server Error` | Java `AuthController` 对应方法是表单登录/重定向，500 为 Go 单方行为，用途不明 |
| `internal/api/handler/compliance_handler.go:89` | 注释 "returns 401 because token has no userId" | 18 条恒 401，Java 对应 Controller 需鉴权但非无条件 401 |
| `internal/api/handler/prediction_handler.go:65` | 硬编码 `"测试商品"`、`10`、`0.85` | Java `service/prediction/impl` 无此字面量，Go 自造测试数据 |
| `internal/api/handler/platform_handler.go:22-48` | `c.String(200, "模拟 Excel...")` 导出 | Java 使用 POI/iText 真实导出，Go 为文本占位 |
| `internal/api/handler/cs_handler.go:129` `AgentLogin` | 曾返回硬编码 `"token": "stub"` | 与 Java `Map.of()` 及 `tests-api` 不符，**本次已修复为空 map** |
| `internal/service/{audit,content}_service.go` | 仅有构造函数，无任何方法 | 仅供 handler 持有，无实际用途 |
| `internal/api/middleware/ownership.go`、`pkg/pagination/` | `IsOwnerOrAdmin` 与整个 pagination 包零引用 | 预留/遗留代码，来源不明 |
| `internal/api/middleware/error.go` | 依赖 `c.Errors`，全项目 0 处 `c.Error()` | 中间件实际永不触发 |
| `scripts/compare_routes.py` | 用 Markdown 路由表比对 Go 路由的离线脚本 | 辅助工具，不参与运行 |

## 七、循环依赖、重复实现、无效代码与未使用模块

### 7.1 循环依赖

生产代码 import 图无环：`cmd/server` → `api/handler, cache, config, db, event, repository, scheduler, security, service`；`api` → `handler, middleware, config, repository, security, service`；`handler` → `middleware, dto, model, repository, service, response`；`service` → `db, dto, model, repository, memrepo, security, apperr`。唯一自环是 `internal/api/auth_handler_test.go` 的外部测试包 `api_test` 导入 `internal/api`，不属于生产环。

### 7.2 重复实现

- `core_handler.go:377-704` 的 `handlePet`/`handleProduct`/`handleOrder`/`handleAppointment` 四段近 90 行 CRUD 模板高度重复；`handleProduct:468` 以 `!strings.HasSuffix(path,"s")` 猜单条/列表，存在误判。
- `repository/*.go` 中 `err == gorm.ErrRecordNotFound` 重复 12+ 处，未复用 `auth_repository.go:44` 的泛型 `first[T]`。
- `service/*.go` 中 `if s.db == nil { return s.repo.X(...) }; return db.WithTransaction(...)` 重复约 24 处。
- `JWTAuth`/`RoleByPath` 全局挂载后又 38 次 `Use` + 14 次路由参数重复挂载；`RequireRoles("admin")` 曾重复 3 组（本次已去除 1 处重复）。
- 10+ handler 用路径字符串/查表模拟 Java 响应（BI/Analytics/CRM/ERP/HIS/Integration/Risk/PMS/OA/Finance/Platform）。

### 7.3 无效代码、死代码与未使用模块

- 未接入路由的导出 handler 方法 10 个：`category_handler.go:77 GetCategory`、`core_handler.go:339 UpdateAppointment`、`merchant_handler.go:29,42,60,77,96` 的 5 个 CRUD、`orderhub_handler.go:66 CreateAccount` 与 `:83 UpdateAccount`；连带 `MerchantService` 的 5 个方法仅被这些未接入方法调用（等价死代码）。
- 未使用包/符号：`pkg/pagination`（整包）、`pkg/apperr.Forbidden`、`middleware.IsOwnerOrAdmin`、`middleware.ErrorHandler`（无 `c.Error`）、`event.Bus.Publish`、`cache.RedisClient.Get/Set/Del/Raw`、`core_handler.go:16,242 hasRequiredGet`（0 条调用，GET 分支恒不成立）、`bi_handler.go:22` 空 `if`、`audit_handler.go:39-42` 空 `if`、`audit_handler.go:83-93` 冗余双 `if`。
- `main.go` 原有 `_ = merchantService`、`_ = orderHubService`、`_ = bus` 及 `orderHubHandler` 二次构造（本次已清理）。

### 7.4 本次清理/修复后的残余问题（与 Java 契约一致，未改）

- `/api/auth/admin/register` 公开可注册管理员：Java `AuthApiController.java:283` 同样未鉴权，`tests-api` 与 Go 单测均要求 201；属 Java 继承的安全缺陷，需上游契约变更后再改。
- `RefreshTokenString` 接受任意有效 access token 作为 refresh token：Java `AuthService.java:846` 直接复用 `jwtUtils.refreshJwtToken`，属同源设计。
- 572 条 501、104 条 Forbidden、46 条 401、18 条恒 500、多处 HTTP 200 + body `success:false`：`tests-api` 中已固化为契约，需随实现迁移逐项替换。

## 八、基础设施对照与配置/初始化核查

| 维度 | Java | Go | 结论 |
|---|---|---|---|
| 数据库 | MySQL(默认 3307/cg) + PostgreSQL profile，MyBatis-Plus + Flyway V1–V7，Hikari 10/50 | GORM MySQL/Postgres，Hikari 等价池 25/5/5min，`V0001` 11 表，`RunSQLDir` | Go 已修复表名/列与模型对齐、跳过 R*、拆分多语句；表覆盖 11/654 |
| Redis | RedisConfig（standalone/cluster/sentinel/SSL）+ CacheConfig(@Primary Caffeine) + 21 `@Cacheable` | `cache.NewRedisClient` 仅 Ping/Close | 未迁移；Java 自身 `@Primary` Caffeine 覆盖 Redis 属配置冲突 |
| MQ | 外部 MQ 0；Spring ApplicationEvent 4 事件 + Webhook + STOMP 双 Broker | `event.Bus`（无 Publish）+ `/ws/bi` | 未迁移；Go 无外部 MQ 与 Java 一致 |
| 第三方 SDK | 支付 5、物流 4、地图 2、数据 3、工具 3 类；pom 实际仅用 alipay-sdk | 36 条路径表桩 | 未迁移 |
| 定时任务/Worker | 55 `@Scheduled`、5 线程池、Activiti asyncExecutor | `robfig/cron/v3` + 1 个 tick 任务 | cron 6 字段解析已修复；业务任务未迁移 |
| 配置与 env | 4 yml、128 env、prod SSL/HTTPS/Actuator/安全头 | 1 yaml、7 env（`CONFIG_PATH`/`MIGRATION_DIR`/`PETSHOP_JWT_SECRET`/`PETSHOP_DB_PASSWORD`/`PETSHOP_REDIS_PASSWORD`/`PETSHOP_SERVER_MODE`/`PETSHOP_DB_DSN` + `CORS_ALLOWED_ORIGINS`/`GIN_MODE`） | CORS 已接入 `cfg.Server.Mode` |
| 启动与 DI | `@MapperScan`+Spring 自动装配，启动类 16 行 | `cmd/server/main.go` 手动构造 30 handler + 33 参数 | 无循环依赖；`sqlDB.Close()`、HTTP Server 超时、scheduler 错误检查已补齐 |

## 九、本次修复清单与验证

| # | 级别 | 问题 | 修复位置 |
|---|---|---|---|
| 1 | P0 | 6 字段 cron `"0 0 2 * * *"` 被 5 字段解析器拒绝且错误被忽略，定时任务永不执行 | `internal/scheduler/scheduler.go`（`cron.WithSeconds()`）、`cmd/server/main.go`（检查 Add 错误） |
| 2 | P0 | `RunSQLDir` 按字典序执行 `R0001` 把 `V0001` 建的表全部 DROP，且多语句执行失败 | `internal/db/db.go`（仅执行 `V*.sql`，拆分注释/字符串安全的多语句） |
| 3 | P0 | `V0001` 表名 `users/merchants/admins` 与 Go 模型及 Java `user/merchant/admin` 不符，8 张模型表缺失、列缺失 | `db/migration/V0001__init_core_tables.sql`、`R0001__init_core_tables.sql`、`internal/model/core.go`（对齐 Java `pet`/`product`/`product_order`/`appointment`） |
| 4 | P1 | 邮箱/手机验证码明文写入 Info 日志且使用可预测 `math/rand` | `internal/service/auth_service.go`（改 `crypto/rand`，日志移除验证码） |
| 5 | P1 | 微信登录按 `"wx"+code` 查号但新建用户 Phone 用时间戳，同一 code 重复建号 | `internal/service/auth_service.go` + `internal/repository/auth_repository.go` + `internal/repository/memrepo/repo.go`（新增 `FindUserByWechatOpenID`） |
| 6 | P1 | claims 型商家 JWT 不校验 `merchant.status`，禁用/未审批商家仍可访问 | `internal/api/middleware/auth.go`（按 `merchantId` 查库校验 `approved`） |
| 7 | P1 | CORS 只认环境变量、忽略 `config.yaml` 的 `release` 模式，默认放开全部源 | `internal/api/middleware/cors.go`、`internal/api/router.go` |
| 8 | P1 | 配置中心 `/api/v1/configs/:key/history` 直接 `ParseInt(key)`，非数字配置 key 恒空 | `internal/api/handler/platform_handler.go`（数字按 ID、非数字按 key 查配置 ID） |
| 9 | P1 | 17 条路由出现重复 `:id` 参数名，Gin 只能取到后者 | `internal/api/router.go`（按前缀统一规范化参数名，消除全部重复） |
| 10 | P1 | `cs_handler.AgentLogin` 返回假 token `"stub"`，与 Java `Map.of()` 及 `tests-api` 期望 `{}` 不符 | `internal/api/handler/cs_handler.go` |
| 11 | P2 | 未知路径返回 Gin 纯文本 404，破坏 JSON 响应契约 | `internal/api/router.go`（新增 `NoRoute` JSON 信封） |
| 12 | P2 | 重复 `RequireRoles("admin")`、重复初始化 orderHubHandler、`_ =` 抑制未使用变量、缺 DB Close 与 HTTP Server 超时 | `internal/api/router.go`、`cmd/server/main.go` |
| 13 | P2 | 4 个直接使用的依赖被标 `// indirect`，`go mod tidy` 不一致 | `go.mod`, `go.sum` |
| 14 | 测试 | 补充 cron、SQL 拆分/跳过回滚、404 信封回归测试 | `internal/scheduler/scheduler_test.go`、`internal/db/db_test.go`、`internal/api/core_routing_test.go` |

验证结果：`go build ./...` 通过；`go test ./...` 全部 6 个有测试包通过；`go vet ./...` 无告警；路由重复参数检查 0 条。

## 十、结论

`petshop-go` 已完成 2932 条路由的**契约骨架迁移**（路由路径与主要响应形态基本对齐 Java 与 `tests-api`），但真实业务实现集中在 Auth、Monitor、Core CRUD、Category、OrderHub 账户等少数模块；12 个业务域中 7 个仍为路径表/内存桩，55 个定时任务仅 1 个占位，654 张表仅 11 张模型表，Redis/MQ/SDK/工作流/权限切面均未落地。本次已修复 13 类可确认的 Go 侧实现缺陷（含 3 个 P0、5 个 P1），并使构建、测试、静态检查全绿。后续迁移应以本表「缺失功能」列为任务清单，按 domain 逐项替换 501/403/401 与路径表桩。
