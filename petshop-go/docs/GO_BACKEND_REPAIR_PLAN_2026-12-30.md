# Go 后端缺失能力修复计划

> 生成日期：2026-12-30
>
> 基于：Go/MySQL 联调测试报告、Java-Go 路由审计、迁移缺失清单、接口兼容性审计
>
> 测试基线：17,221 项，13,413 通过，850 失败，2,958 跳过

## 1. 修复目标

本计划的目标不是继续增加更多固定返回的路由，而是按 Java 后端契约和业务行为，分批把 Go 后端从“路由壳”和“占位实现”推进到可联调、可验收状态。

完成标准：

1. 核心接口执行真实业务逻辑并持久化到 MySQL。
2. 请求、响应、分页、错误码和鉴权规则与 Java 一致或有明确且可测试的兼容差异。
3. 所有 P0/P1 缺失具备模块测试、MySQL 集成测试和完整接口测试证据。
4. 不再通过 `map[string]any`、固定空对象或固定成功响应伪造业务成功。
5. 修复后 `tests-api` 的失败数持续下降，最终核心模块和交易主链路达到可验收状态。

## 当前执行状态（更新于 2026-12-30）

- Phase 0：已完成基线冻结和失败复现。
- Phase 2 的 Core 数据模型部分：已完成宠物、商品、订单、预约与真实 MySQL 表结构对齐。
- Phase 3 的 Core CRUD 部分：已修复创建、详情、更新、删除及必填校验。
- 已验证：Core 路由 ID 与成功测试共 13 项全部通过。
- 下一批继续：核心接口鉴权/归属校验、购物车、地址、收藏和真实状态动作。
- BI 模块：已完成数据库接入和首批接口真实化，完整 BI 套件 362 项全部通过。
- Risk 模块：已修复空分页契约、必填参数校验和业务错误码，完整 Risk 套件 744 项全部通过。
- Open API 模块：已接入应用、密钥、SDK、Webhook 和公开接口首批真实逻辑，完整套件 198 项通过、0 失败、24 跳过。
- Analytics 模块：已接入漏斗、埋点、图表、预测、报表和分群接口，完整套件 252 项全部通过。
- Category 模块：已完成分类 CRUD、树、规则、排序和权限守卫修复，完整套件 147 项通过、0 失败、12 跳过。

## 2. 当前基线

| 模块 | 失败数 |
|---|---:|
| core | 322 |
| bi | 79 |
| risk | 69 |
| open-api | 53 |
| analytics | 46 |
| category | 41 |
| oa | 32 |
| currency-i18n-region-operations | 28 |
| finance | 26 |
| merchant | 17 |
| integration | 14 |
| platform | 14 |
| crm | 11 |
| workflow | 11 |
| compliance | 9 |
| cs | 9 |
| marketing | 8 |
| monitor | 8 |
| orderhub | 8 |
| prediction | 8 |
| exception | 7 |
| his | 7 |
| erp | 6 |
| contract | 5 |
| security | 4 |
| audit | 3 |
| pms | 3 |
| content | 1 |
| promotion | 1 |

主要证据：

- [测试结果报告](/home/user/codebuddy/petshop/petshop-go/docs/GO_MYSQL_API_TEST_REPORT_2026-12-30.md)
- [迁移缺失清单](/home/user/codebuddy/petshop/petshop-go/audit/03_迁移缺失初步清单.md)
- [接口兼容性问题](/home/user/codebuddy/petshop/petshop-go/audit/06_API接口缺失及兼容性问题.md)
- [分批验证计划](/home/user/codebuddy/petshop/petshop-go/docs/migration/05-分批验证计划.md)

## 3. 修复分层

修复按以下顺序执行：

1. **公共契约层**：鉴权、响应、错误码、分页、参数校验、配置。
2. **数据库与领域模型层**：Flyway/V版本迁移、GORM model、repository、事务。
3. **核心业务层**：用户、商品、购物车、宠物、订单、预约、支付、评价、收藏。
4. **交易与垂直业务层**：finance、merchant、orderhub、pms、crm、erp 等。
5. **分析与基础设施层**：BI、analytics、risk、open-api、定时任务、事件、WebSocket。

## 4. 分步修复计划

### Phase 0：修复基线冻结与失败复现

**周期**：1 天

**任务**

1. 保存本次完整测试报告和失败模块清单，不删除或重写历史报告。
2. 固定测试数据：用户、商家、管理员账号和角色。
3. 固定测试运行命令、环境变量和数据库端口。
4. 建立失败用例分类：
   - 契约或状态码不一致
   - 数据库或数据不存在
   - 鉴权或角色错误
   - Java-Go 未实现差异
   - 测试夹具或环境问题
5. 建立每个修复批次的失败基线和退出基线。

**验收**

- 新报告可复现本次 17,221 项测试。
- 用户、商家、管理员登录稳定。
- MySQL 健康检查和 `/healthz` 稳定。

### Phase 1：公共契约与安全机制

**周期**：2-3 天

**任务**

1. 对齐 Java `R<T>`/`Result<T>`/分页返回结构与 Go `response.Response`。
2. 增加统一参数校验，禁止必填字段缺失后继续返回成功。
3. 统一 HTTP 状态码和业务错误码：
   - 未登录：401
   - 无权限：403
   - 资源不存在：404
   - 参数错误：400
   - 未实现：明确 501，不得伪造成功
4. 核对全部核心路由的 JWT、角色和资源归属校验。
5. 修复 category guarded loop 的多余方法注册和固定 403 行为。
6. 修复或明确 `/api/upload`、`/ws/bi` 的鉴权和契约。
7. 将密钥、数据库口令和 Redis 口令完全移出代码默认值。
8. 接入统一请求日志、异常处理中间件和敏感字段脱敏。

**涉及模块**

- shared/security
- exception
- audit
- platform
- category

**验收**

- 未登录、无权限、越权、参数缺失用例稳定通过。
- 业务未实现接口不再返回 HTTP 200 和伪造成功。
- category 的非法方法和错误状态码符合预期。
- Go 全量测试通过。

### Phase 2：数据库迁移与数据层

**周期**：3-5 天

**任务**

1. 审核现有 Java Flyway/654 表结构，导出 Go 需要的最小迁移集合。
2. 按 `V<version>__<description>.sql` 增加版本化 MySQL migration。
3. 为每个迁移建立对应 rollback/回滚说明，不覆盖已有数据。
4. 补齐核心模型：
   - User、Admin、Merchant、MerchantUser
   - Pet、Product、Category、ProductOrder、Appointment
   - Cart、Address、Review、Favorite、Adoption、Payment、Refund
5. 建立 repository 接口和 GORM 实现，不允许 handler 直接拼接业务 SQL。
6. 接入事务、乐观锁、幂等键和外键约束到关键交易链路。
7. 接入真实 MySQL 集成测试并清理测试数据。

**涉及模块**

- core
- auth
- category
- merchant
- orderhub

**验收**

- 并发下订单、支付、退款没有重复扣库存或重复记账。
- 迁移可在空库从零初始化。
- 迁移可重复执行且不破坏已有数据。
- 关键数据 CRUD 可在真实 MySQL 上验证。

### Phase 3：核心业务主链路

**周期**：5-7 天

**任务**

1. 拆分 `coreHandler.Handle`，按 Java Controller 建立独立 handler。
2. 真实实现：
   - 用户资料、地址和收藏
   - 商品列表、详情、分类、库存和规格
   - 购物车和订单预览
   - 用户宠物和领养记录
   - 商家商品管理和商家订单
   - 预约、支付、退款、评价
   - 公告、搜索和热门关键字
3. 为商品、宠物、订单、预约补 service/repository/model/DTO。
4. 接入分页、排序、软删除、状态机和字段校验。
5. 修复路径参数解析和复合路径中取错 ID 的问题。

**验收**

- core 的失败数应明显下降，目标是先回到低于 100。
- 商品、下单、预约、领养、评价主流程可端到端验证。
- 越权访问他人订单、宠物、地址和购物车均被拒绝。

### Phase 4：交易和商家模块

**周期**：5-8 天

**任务**

#### finance

1. 实现分期下单、还款计划、放款、还款、逾期和收息状态机。
2. 接入事务、金额精度、幂等和账务流水。

#### merchant

1. 实现商家入驻、审核、撤回、资质、等级和退出流程。
2. 对接商家定时任务和资质状态变更审计。

#### orderhub

1. 删除固定报错，按 Java Controller 实现订单聚合、托管、状态流转。
2. 补订单幂等、并发和资源归属校验。

#### pms

1. 实现商品、库存、规格、渠道和发布流程。
2. 补库存扣减、预扣、释放和并发控制。

**验收**

- finance、merchant、orderhub、pms 模块不再伪造成功。
- 交易接口具备事务和幂等测试。
- 模块失败数明显下降并保留可复现报告。

### Phase 5：垂直业务模块

**周期**：按模块每批 3-5 天

**批次 5A**

- crm
- cs
- his
- oa

**批次 5B**

- erp
- workflow
- compliance
- audit
- exception

**批次 5C**

- platform
- marketing
- promotion
- content
- category
- monitor

**批次 5D**

- integration
- currency-i18n-region-operations
- merchant
- pms

**每个模块任务模板**

1. 从 Java 接口清单逐条核对方法、路径、参数、响应和权限。
2. 增加 model/repository/service/DTO。
3. 替换固定成功和内存 Map 实现。
4. 接入真实状态机、分页、审计和异常码。
5. 增加模块单元测试、数据库集成测试和 Python 模块测试。
6. 更新模块进度和修复记录。

**验收**

- 每批模块的接口契约测试通过。
- 所有真实持久化业务可在 MySQL 重启后保留。
- 不再使用只在进程内存在的业务数据。

### Phase 6：数据分析、风控与开放接口

**周期**：5-7 天

**任务**

#### BI 与 analytics

1. 真实实现仪表盘、趋势、漏斗、事件统计和导出。
2. 补数据库查询、缓存和分页。
3. 对接 `/ws/bi` 业务推送，禁止未鉴权 echo。

#### risk

1. 实现登录异常、攻击事件、IP 风险、处置和黑名单持久化。
2. 补审计日志、审批和状态流转。

#### open-api

1. 实现 API Key、签名、限流、幂等、调用日志和配额。
2. 按 Java 接口契约补请求头和响应字段。

#### prediction

1. 确认 Java 是否有真实算法。
2. 若仅为占位，明确返回 501 或兼容占位契约，不伪造预测成功。

**验收**

- BI、analytics、risk、open-api、prediction 失败数大幅下降。
- open-api 调用具备可验证的签名、限流和幂等结果。
- 风控处置和审计日志可持久化。

### Phase 7：非 HTTP 能力与基础设施

**周期**：3-5 天

**任务**

1. 实现文件上传落盘或对象存储、类型限制、大小限制、回收和权限。
2. 实现 WebSocket/STOMP 鉴权、订阅范围和业务推送。
3. 将示例 scheduler 替换为业务定时任务：
   - 逾期和催收
   - 等级和信用计算
   - 活动状态变更
   - 导出和清理
   - 告警和通知
4. 接入异步事件总线和持久化事件，补支付成功、订单完成、退款完成事件。
5. 接入 Redis 缓存、限流、验证码和短期状态。

**验收**

- 上传文件可下载且具备鉴权。
- 业务定时任务有执行日志和幂等控制。
- 事件消费失败可重试或进入死信记录。
- Redis 不可用时行为明确，不影响必要的数据库接口。

### Phase 8：全量验证与切换准备

**周期**：2-3 天

**任务**

1. 每批运行最小模块测试，再运行全量 Go 测试。
2. 每批运行对应 Python 模块测试。
3. 最后运行完整 `python3 -m pytest`。
4. 建立失败清单并按剩余失败分类处理。
5. 对 Java/Go 同请求进行接口对照。
6. 更新模块进度文档和修复记录，不再标记占位模块为已完成。

**验收**

- `go build ./...`、`go vet ./...`、`go test ./...` 全通过。
- `tests-api` 无核心 P0/P1 失败。
- 测试通过率较基线持续提升。
- 生成最终修复报告和切换回滚方案。

## 5. 按优先级排列的修复顺序

| 优先级 | 修复内容 | 目标模块 |
|---|---|---|
| P0 | 公共契约、权限、核心交易、固定报错 | shared、auth、core、category、orderhub |
| P1 | 金融、商家、库存、订单、支付、退款、审计 | finance、merchant、pms、monitor、audit |
| P1 | 固定成功、状态机、数据持久化 | workflow、crm、cs、oa、erp、his |
| P2 | 平台、营销、分析、风控、开放接口 | platform、marketing、promotion、analytics、bi、risk、open-api |
| P2 | 第三方适配与异构系统 | integration、currency-i18n-region-operations |
| P3 | 非 HTTP 能力、性能和部署增强 | upload、WebSocket、scheduler、event |

## 6. 推荐执行批次

| 批次 | 模块 | 建议结果 |
|---|---|---|
| Batch 1 | shared/security/exception/audit | 公共契约和错误处理稳定 |
| Batch 2 | core/category | 核心业务真实化并修复路由冲突 |
| Batch 3 | orderhub/finance/merchant | 交易主链路可用 |
| Batch 4 | pms/crm/cs/oa/his | 垂直业务持久化 |
| Batch 5 | erp/workflow/compliance/monitor/platform | 内部流程和管理能力可用 |
| Batch 6 | marketing/promotion/content | 活动和内容能力可用 |
| Batch 7 | bi/analytics/risk/open-api/prediction | 数据分析和风控能力可用 |
| Batch 8 | integration/currency | 第三方和国际化能力可用 |
| Batch 9 | upload/WS/scheduler/event | 非 HTTP 能力可用 |

## 7. 每批必需交付物

1. 代码：model、repository、service、handler、DTO 和路由。
2. 测试：单元测试、MySQL 集成测试、Python 模块测试。
3. 数据：版本化迁移及回滚说明。
4. 文档：接口差异、修复记录、剩余风险和验收结果。
5. 报告：修复前后失败数、通过率和跳过项变化。

## 8. 风险与控制

| 风险 | 控制措施 |
|---|---|
| Java 与 Go 数据模型字段不一致 | 每批先冻结接口和表字段，再编码 |
| 修复过程中破坏已有接口 | 小批次修改并保留契约测试 |
| 金额、库存、并发处理错误 | 增加事务、幂等、锁和余额一致性测试 |
| 测试夹具掩盖真实失败 | 区分环境问题、数据问题和代码缺陷 |
| 占位模块大面积伪成功 | 未实现接口明确 501，不允许固定成功 |
| 数据迁移破坏 Java 数据 | 首先只读核对，执行前备份，使用增量迁移 |

## 9. 建议验收阈值

初始阈值建议：

| 阶段 | 目标 |
|---|---|
| Phase 1 | 公共安全与契约阻断项全部清零 |
| Phase 3 | core 失败数低于 100 |
| Phase 4 | finance、merchant、orderhub、pms 无 P0/P1 失败 |
| Phase 6 | risk、open-api、BI、analytics 无伪成功和固定空对象 |
| Phase 8 | 全量测试通过率较基线提升，核心模块失败数为零 |
