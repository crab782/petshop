# 项目文档与目录索引

更新时间：2026-12-30

本文档是仓库文档的导航和状态清单。文档只标记状态，不直接删除历史材料，以免破坏迁移审计、测试报告和既有决策记录。

## 状态说明

| 状态 | 含义 |
|---|---|
| 现行 | 当前应优先使用的入口、配置或规则 |
| 进行中 | 任务或迁移尚未完成，结论会随实现变化 |
| 专题参考 | 描述特定模块或能力，可作为参考但需核对当前代码 |
| 历史快照 | 某一时间点的报告、总结或实施记录，不代表当前状态 |
| 待核验 | 缺少证据或文档与代码不一致，使用前需复核 |
| 重复/冲突 | 与其他文档并存且口径或结论不一致，应以新审计或现行代码为准 |

## 推荐阅读顺序

1. 根目录 [README.md](./README.md)：项目运行和开发入口。
2. 根目录 [AGENTS.md](./AGENTS.md)：仓库约束和后端方向。
3. [docs/README.md](./docs/README.md)：迁移文档导航。
4. [petshop-go/docs/README.md](./petshop-go/docs/README.md)：Go 后端文档入口，但其 API 列表需与当前路由复核。
5. [petshop-go/audit/](./petshop-go/audit/)：Go 迁移差异、数据库、安全和部署审计。
6. [shop-go/迁移功能对照表.md](./shop-go/迁移功能对照表.md)：第二套迁移对照记录，状态以当前审计为准。

## 顶层目录结构

| 路径 | 用途 | 状态 |
|---|---|---|
| `src/` | Java Spring Boot 主后端源码、资源、Flyway 和 Mapper XML | 当前主要后端；新后端工作优先放这里 |
| `petshop-go/` | Go 后端迁移工程 | 进行中；路由骨架较完整，真实业务实现仍不完整 |
| `petshop-react/` | React 主前端 | 当前主前端；主体迁移已完成并通过构建与测试验证（2026-12-30）；模板 ref 修复已提交（96/100），余 4 项阻塞于 v-else 分支恢复（R2-d），E2E 待补（详见页面迁移核查报告与整改日志） |
| `petshop-vue/` | Vue 3 旧前端（迁移期间保留） | 迁移期间保留的可运行基线，仍可用于对照和回归 |
| `petshop-uniapp/` | uni-app 多端移动前端 | 专题参考；需以实际构建和测试为准 |
| `petshop-android/` | 基于 Vue/Vant/Capacitor 的 Android 包装工程 | 专题参考 |
| `petshop-mobile/` | 另一套 uni-app/mobile 工程 | 待核验，可能与 uniapp 重叠 |
| `petshop-rust/` | Rust 后端实验实现 | 待核验，不属于当前迁移主线 |
| `shop-go/` | 早期 Go 迁移审计和修复台账 | 重复/冲突；结论应与 `petshop-go/audit/` 对齐 |
| `docs/` | API、迁移、数据库、测试和专题文档 | 混合状态；入口和报告需按本文档区分 |
| `migrations/` | 模块化数据库迁移说明和初始化脚本资料 | 专题参考；活跃 Flyway 以根目录规则为准 |
| `src/main/resources/db/migration/` | 当前有效 Flyway 迁移脚本 | 现行；旧脚本在 `src/main/resources/db/migration-legacy/` |
| `tests/` | 根目录测试脚本、报告和性能测试资料 | 混合状态；以可执行脚本和测试结果为准 |
| `tests-api/` | Python API 测试与模块契约 | 专题参考；运行前需启动对应后端和测试数据库 |
| `security-tools/` | Sonar、ZAP 和安全扫描工具 | 专题参考 |
| `monitoring/` | Prometheus、Alertmanager、Grafana 配置 | 专题参考 |
| `.github/workflows/` | CI/CD 工作流 | 现行配置入口 |

## 根目录文档状态

### 现行入口与约束

| 文档 | 状态 | 说明 |
|---|---|---|
| [README.md](./README.md) | 现行 | 根项目运行说明；部分环境版本和容器目标应在代码变更后复核 |
| [AGENTS.md](./AGENTS.md) | 现行 | 仓库提交、后端迁移和 Flyway 约束 |
| [DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md) | 现行 | 本索引 |
| [测试账号.md](./测试账号.md) | 专题参考 | 测试账号和环境说明（2026-12-30 已移除旧 `d:\j\cg\cg` 路径），使用前核对是否仍随库存在 |

### 迁移与前端专项

| 文档 | 状态 | 说明 |
|---|---|---|
| [MIGRATION_REPORT.md](./MIGRATION_REPORT.md) | 历史快照 | 迁移实施记录，不代表 Go 后端已可上线 |
| [petshop-react/MIGRATION_PLAN.md](./petshop-react/MIGRATION_PLAN.md) | 进行中 | React 替代 Vue 的活跃迁移计划 |
| [业务逻辑.md](./业务逻辑.md) | 专题参考 | 业务关系分析；以 Java 实现和新审计为准 |
| [订单业务逻辑重构.md](./订单业务逻辑重构.md) | 历史快照 | 某次订单重构记录 |
| [数据库表结构和字段.md](./数据库表结构和字段.md) | 待核验 | 数据表可能随 Flyway 和实体变更 |
| [database-sharding-solution.md](./database-sharding-solution.md) | 专题参考 | 分库分表方案，需核对数据库部署是否已落地 |
| [database-test-data-documentation.md](./database-test-data-documentation.md) | 专题参考 | 测试数据说明，运行前核对初始化脚本 |
| [mybatis-plus-analysis-report.md](./mybatis-plus-analysis-report.md) | 历史快照 | MyBatis-Plus 分析记录 |

### 运行、部署和测试

| 文档 | 状态 | 说明 |
|---|---|---|
| [QUICK_START_GUIDE.md](./QUICK_START_GUIDE.md) | 专题参考 | 2026-04-26 监控与索引专题；端口已核对（Prometheus 9090、Grafana 3000、Alertmanager 9093），Actuator 访问需显式开启 `MANAGEMENT_SERVER_PORT=8080` |
| [STARTUP-SCRIPT-README.md](./STARTUP-SCRIPT-README.md) | 专题参考 | 启动脚本说明，以脚本实际行为为准 |
| [INVENTORY_TESTING_GUIDE.md](./INVENTORY_TESTING_GUIDE.md) | 专题参考 | 库存测试专题 |
| [PROXY_CONFIG_REPORT.md](./PROXY_CONFIG_REPORT.md) | 历史快照 | 曾经的代理端口调整记录；开发代理以配置文件为准 |
| [compile_verification_report.md](./compile_verification_report.md) | 历史快照 | 某次编译验证，不代表当前编译状态 |
| [ERROR_FIX_REPORT.md](./ERROR_FIX_REPORT.md) | 历史快照 | 特定修复报告 |

### 功能与验收报告

以下文件是一次性实施、验收或任务总结，默认视为历史快照，不应作为当前验收标准：

- [FINAL_ACCEPTANCE_REPORT.md](./FINAL_ACCEPTANCE_REPORT.md)
- [TASK_COMPLETION_SUMMARY.md](./TASK_COMPLETION_SUMMARY.md)
- [TASK_8_PRODUCT_REVIEW_SUMMARY.md](./TASK_8_PRODUCT_REVIEW_SUMMARY.md)
- [PERFORMANCE_SECURITY_TASK_SUMMARY.md](./PERFORMANCE_SECURITY_TASK_SUMMARY.md)
- [PROMOTION_IMPLEMENTATION_REPORT.md](./PROMOTION_IMPLEMENTATION_REPORT.md)
- [INVENTORY_CONTROL_IMPLEMENTATION_SUMMARY.md](./INVENTORY_CONTROL_IMPLEMENTATION_SUMMARY.md)
- [SHOP_SERVICE_IMPLEMENTATION_REPORT.md](./SHOP_SERVICE_IMPLEMENTATION_REPORT.md)
- [platform-admin-api-integration-report.md](./platform-admin-api-integration-report.md)
- [platform-admin-test-data-check-report.md](./platform-admin-test-data-check-report.md)
- [ADMIN_API_AUDIT_REPORT.md](./ADMIN_API_AUDIT_REPORT.md)
- [用户运营模块功能检查报告.md](./用户运营模块功能检查报告.md)
- [营销运营模块功能检查报告.md](./营销运营模块功能检查报告.md)
- [预约服务和商店系统需求分析.md](./预约服务和商店系统需求分析.md)
- [周边功能需求分析.md](./周边功能需求分析.md)
- [前端页面访问教程文档.md](./前端页面访问教程文档.md)
- [商家端页面访问指南.md](./商家端页面访问指南.md)
- [平台端页面访问指南.md](./平台端页面访问指南.md)
- [tasks.md](./tasks.md)

## `docs/` 文档状态

| 区域 | 状态 | 使用建议 |
|---|---|---|
| [docs/README.md](./docs/README.md) | 待核验 | 技术迁移导航入口，但部分 API 数量、端点和类型映射可能不是最新状态 |
| `docs/api-contracts/` | 专题参考 | API 契约文件；与实际后端和 `tests-api/contracts/` 逐项核对 |
| `docs/api/`、`docs/dto/`、`docs/database/` | 专题参考 | 模块、DTO 和数据库说明，优先核对生成时对应的 Java 或 Flyway 源码 |
| `docs/migration/` | 进行中 | 迁移执行与修复记录，以 Go 审计和当前代码为准 |
| `docs/迁移分析/接口清单/` | 历史快照 | Java 接口基线及某次清点结果 |
| `docs/迁移分析/调用链/` | 历史快照 | 模块调用链分析，不代表全部调用链仍未变化 |
| `docs/迁移测试/` | 进行中 | 迁移测试计划、用例和修复台账 |
| `docs/*报告*.md`、`docs/*SUMMARY*.md`、`docs/*report*.md` | 历史快照 | 特定版本或特定模块的验收材料 |
| `docs/配置/`、`docs/deployment/`、`docs/flyway/` | 专题参考 | 配置、部署和 Flyway 操作说明；运行命令需与脚本和 Compose 配置复核 |

## 子项目文档状态

| 区域 | 状态 | 当前结论 |
|---|---|---|
| [petshop-go/docs/README.md](./petshop-go/docs/README.md) | 重复/冲突 | 技术栈和结构说明较旧；迁移结论以 `petshop-go/audit/` 和最新代码为准 |
| [petshop-go/audit/审计进度.md](./petshop-go/audit/审计进度.md) | 进行中 | 审计交付物和未完成项清单 |
| [petshop-go/检查文档.md](./petshop-go/检查文档.md) | 待核验 | 对 Go 当前实现的检查说明，含可运行接口骨架与占位实现结论 |
| [petshop-go/迁移遗漏检查与解决文档.md](./petshop-go/迁移遗漏检查与解决文档.md) | 进行中 | 迁移遗漏、风险和修复计划 |
| [shop-go/迁移最终验收报告.md](./shop-go/迁移最终验收报告.md) | 历史快照 | 明确结论为“不通过”，不代表后续修复已完成 |
| [shop-go/迁移功能对照表.md](./shop-go/迁移功能对照表.md) | 待核验 | 与 `petshop-go/audit/` 的口径可能重复或冲突 |
| [petshop-vue/README.md](./petshop-vue/README.md) | 专题参考 | 测试数量和覆盖率是快照，不能替代当前测试运行结果 |
| [petshop-react/MIGRATION_PLAN.md](./petshop-react/MIGRATION_PLAN.md) | 历史计划 | 原分步迁移计划已被全量生成路线取代，进度以完成报告和实际构建为准 |
| [petshop-react/docs/REACT_MIGRATION_COMPLETION_REPORT.md](./petshop-react/docs/REACT_MIGRATION_COMPLETION_REPORT.md) | 专题参考 | 全量迁移完成结论：719 个生成 TSX、路由 302/302；类型债范围见"已知遗留" |
| [petshop-react/docs/PAGE_MIGRATION_AUDIT_2026-12-30.md](./petshop-react/docs/PAGE_MIGRATION_AUDIT_2026-12-30.md) | 一次性报告 | 2026-12-30：独立核查页面迁移覆盖率。数量覆盖 100%（586/586 页面、491/491 路由引用）已验证，但发现 76 个页面模板 ref 丢失（图表/表单校验/文件上传失效）、586 文件全部 `@ts-nocheck`、44 个 E2E 用例 0 迁移 |
| [petshop-react/docs/PMS_MODULE_AUDIT_2026-12-30.md](./petshop-react/docs/PMS_MODULE_AUDIT_2026-12-30.md) | 一次性报告 | 2026-12-30：商家端 M12 PMS 模块对照审计；修复 API 端点、响应解包、质量检查弹窗字段并删除 PMS 孤儿目录，记录旧项目继承缺口 |
| [petshop-react/docs/MERCHANT_M4_M10_AUDIT_2026-12-30.md](./petshop-react/docs/MERCHANT_M4_M10_AUDIT_2026-12-30.md) | 一次性报告 | 2026-12-30：商家端 M4–M10 模块对照审计；修复迁移生成器 v-model/兼容 hooks 映射、KYC 响应解包、订单 API 命名和病历模板导入，记录拍卖后端缺口 |
| [petshop-react/docs/BUILD_FIX_REPORT_2026-12-30.md](./petshop-react/docs/BUILD_FIX_REPORT_2026-12-30.md) | 一次性报告 | 2026-12-30：修复根 .gitignore `reports/` 规则吞掉 BI 报表源码导致新克隆构建失败等问题；含当天 build/test 验证结果 |
| [petshop-android/README.md](./petshop-android/README.md) | 专题参考 | Android 工程说明 |
| [petshop-android/docs/APK构建指南.md](./petshop-android/docs/APK构建指南.md) | 专题参考 | APK 命令行构建链路、工具链安装与 2026-12-30 修复记录（含存量类型错误等已知问题） |
| [petshop-uniapp/docs/BUILD_EVAL_REPORT_2026-12-30.md](./petshop-uniapp/docs/BUILD_EVAL_REPORT_2026-12-30.md) | 一次性报告 | 2026-12-30：移动端三候选盘点与 uni-app H5 构建修复；含 Vant 多端限制与 UI 选型建议 |
| [docs/FRONTEND_GUIDE.md](./docs/FRONTEND_GUIDE.md) | 长期指南 | 前端与移动端工程分工、选型结论、Web 资产复用路径与 uni-app 小程序开发要点 |
| [petshop-uniapp/docs/](./petshop-uniapp/docs/) | 专题参考 | uni-app 部署、测试和安全文档 |
| [petshop-rust/tests/README.md](./petshop-rust/tests/README.md) | 待核验 | Rust 测试说明需结合当前构建和依赖验证 |
| [tests/performance/README.md](./tests/performance/README.md) | 专题参考 | 性能测试入口；根测试入口还包括 unit、fixtures、testdata 和 report |

## 已确认的过时或需降级的文档

以下结论来自仓库提交和实际代码、配置的交叉检查：

1. [petshop-go/docs/README.md](./petshop-go/docs/README.md) 已更新为迁移状态入口，不再维护固定 API 清单。
2. [petshop-go/检查文档.md](./petshop-go/检查文档.md) 的结论是内部检查草稿，不是上线验收；其中“已验证”的构建和启动结论需在变更后重新运行。
3. [petshop-vue/README.md](./petshop-vue/README.md) 已移除固定测试数量和覆盖率快照，实际指标应在测试后重新获取。
4. 根目录和 `docs/` 中大量 `*_REPORT.md`、`*SUMMARY.md`、任务完成文档和验收文档是历史交付物，不再代表当前完成度。
5. [PROXY_CONFIG_REPORT.md](./PROXY_CONFIG_REPORT.md) 已标记为历史快照；实际代理目标应以 Compose、Vite 和环境变量为准。
6. [MIGRATION_REPORT.md](./MIGRATION_REPORT.md)、[FINAL_ACCEPTANCE_REPORT.md](./FINAL_ACCEPTANCE_REPORT.md) 与当前 React/Go 迁移状态不能直接等同，必要时应标记为历史归档。

## 建议清理候选（不直接删除）

以下文档主要保留历史过程，不应再作为当前开发、上线或验收入口。删除前需逐个确认是否被脚本、引用或外部流程使用。

### A. 建议直接删除的纯历史文档

根目录一次性报告：

- [ADMIN_API_AUDIT_REPORT.md](./ADMIN_API_AUDIT_REPORT.md)
- [compile_verification_report.md](./compile_verification_report.md)
- [ERROR_FIX_REPORT.md](./ERROR_FIX_REPORT.md)
- [FINAL_ACCEPTANCE_REPORT.md](./FINAL_ACCEPTANCE_REPORT.md)
- [INVENTORY_CONTROL_IMPLEMENTATION_SUMMARY.md](./INVENTORY_CONTROL_IMPLEMENTATION_SUMMARY.md)
- [MIGRATION_REPORT.md](./MIGRATION_REPORT.md)
- [PERFORMANCE_SECURITY_TASK_SUMMARY.md](./PERFORMANCE_SECURITY_TASK_SUMMARY.md)
- [PROMOTION_IMPLEMENTATION_REPORT.md](./PROMOTION_IMPLEMENTATION_REPORT.md)
- [PROXY_CONFIG_REPORT.md](./PROXY_CONFIG_REPORT.md)
- [SHOP_SERVICE_IMPLEMENTATION_REPORT.md](./SHOP_SERVICE_IMPLEMENTATION_REPORT.md)
- [TASK_8_PRODUCT_REVIEW_SUMMARY.md](./TASK_8_PRODUCT_REVIEW_SUMMARY.md)
- [TASK_COMPLETION_SUMMARY.md](./TASK_COMPLETION_SUMMARY.md)
- [platform-admin-api-integration-report.md](./platform-admin-api-integration-report.md)
- [platform-admin-test-data-check-report.md](./platform-admin-test-data-check-report.md)

测试、前端和安全报告：

- [petshop-vue/ERP_TEST_REPORT.md](./petshop-vue/ERP_TEST_REPORT.md)
- [petshop-vue/RISK_MODULE_COMPLETION.md](./petshop-vue/RISK_MODULE_COMPLETION.md)
- [petshop-vue/TEST_REPORT.md](./petshop-vue/TEST_REPORT.md)
- [petshop-vue/TEST_EXECUTION_SUMMARY.md](./petshop-vue/TEST_EXECUTION_SUMMARY.md)
- [petshop-vue/docs/PMS_TESTING_SUMMARY.md](./petshop-vue/docs/PMS_TESTING_SUMMARY.md)
- [petshop-vue/docs/testing-coverage-report.md](./petshop-vue/docs/testing-coverage-report.md)
- [petshop-react/docs/REACT_MIGRATION_COMPLETION_REPORT.md](./petshop-react/docs/REACT_MIGRATION_COMPLETION_REPORT.md)
- [petshop-uniapp/IMPLEMENTATION_SUMMARY.md](./petshop-uniapp/IMPLEMENTATION_SUMMARY.md)
- [petshop-uniapp/docs/TEST_SUMMARY_REPORT.md](./petshop-uniapp/docs/TEST_SUMMARY_REPORT.md)
- [petshop-uniapp/tests/E2E_TEST_EXECUTION_REPORT.md](./petshop-uniapp/tests/E2E_TEST_EXECUTION_REPORT.md)
- [security-tools/IMPLEMENTATION_REPORT.md](./security-tools/IMPLEMENTATION_REPORT.md)
- [tests/AUTO_FIX_SUMMARY.md](./tests/AUTO_FIX_SUMMARY.md)
- [tests/PHASE5_REGRESSION_TEST_REPORT.md](./tests/PHASE5_REGRESSION_TEST_REPORT.md)
- [tests/fixtures/TASK12_COMPLETION_REPORT.md](./tests/fixtures/TASK12_COMPLETION_REPORT.md)
- [tests/performance/PERFORMANCE_TEST_REPORT.md](./tests/performance/PERFORMANCE_TEST_REPORT.md)
- [tests/performance/TASK_14.2_COMPLETION_REPORT.md](./tests/performance/TASK_14.2_COMPLETION_REPORT.md)
- [tests/report/IMPLEMENTATION_SUMMARY.md](./tests/report/IMPLEMENTATION_SUMMARY.md)

专项历史报告：

- [docs/backend-test-report.md](./docs/backend-test-report.md)
- [docs/bi/BI_PERFORMANCE_TEST_REPORT.md](./docs/bi/BI_PERFORMANCE_TEST_REPORT.md)
- [docs/cicd-configuration-report.md](./docs/cicd-configuration-report.md)
- [docs/ERP_API_TEST_REPORT.md](./docs/ERP_API_TEST_REPORT.md)
- [docs/erp-permission-configuration-report.md](./docs/erp-permission-configuration-report.md)
- [docs/exception-management-test-report.md](./docs/exception-management-test-report.md)
- [docs/his-frontend-test-report.md](./docs/his-frontend-test-report.md)
- [docs/IMPLEMENTATION_SUMMARY.md](./docs/IMPLEMENTATION_SUMMARY.md)
- [docs/integration/test_report.md](./docs/integration/test_report.md)
- [docs/MerchantApiControllerTest-Report.md](./docs/MerchantApiControllerTest-Report.md)
- [docs/OA_SECURITY_REPORT.md](./docs/OA_SECURITY_REPORT.md)
- [docs/OA_TEST_REPORT.md](./docs/OA_TEST_REPORT.md)
- [docs/oa-performance-security-report.md](./docs/oa-performance-security-report.md)
- [docs/oa-system-integration-test-report.md](./docs/oa-system-integration-test-report.md)
- [docs/open-api-acceptance-report.md](./docs/open-api-acceptance-report.md)
- [docs/open-api-implementation-report.md](./docs/open-api-implementation-report.md)
- [docs/PERFORMANCE_BENCHMARK_REPORT.md](./docs/PERFORMANCE_BENCHMARK_REPORT.md)
- [docs/PHASE_14_15_COMPLETION_REPORT.md](./docs/PHASE_14_15_COMPLETION_REPORT.md)
- [docs/PMS_EXECUTION_REPORT.md](./docs/PMS_EXECUTION_REPORT.md)
- [docs/PMS_SERVICE_COMPLETION_SUMMARY.md](./docs/PMS_SERVICE_COMPLETION_SUMMARY.md)
- [docs/redis-cache-performance-report.md](./docs/redis-cache-performance-report.md)
- [docs/risk-system-test-report.md](./docs/risk-system-test-report.md)
- [docs/SECURITY_AUDIT_REPORT.md](./docs/SECURITY_AUDIT_REPORT.md)
- [docs/task1-service-pricing-summary.md](./docs/task1-service-pricing-summary.md)
- [docs/test-report/user-api-test-report.md](./docs/test-report/user-api-test-report.md)
- [docs/PMS 测试报告.md](<./docs/PMS 测试报告.md>)
- [docs/PMS 测试和优化任务执行总结.md](<./docs/PMS 测试和优化任务执行总结.md>)
- [docs/PMS 测试和优化完整报告.md](<./docs/PMS 测试和优化完整报告.md>)
- [docs/风险系统测试优化报告.md](./docs/风险系统测试优化报告.md)
- [docs/测试报告 - 商品分类系统增强.md](<./docs/测试报告 - 商品分类系统增强.md>)
- [docs/领养宠物风险修复记录.md](./docs/领养宠物风险修复记录.md)
- [docs/领养宠物质量收尾记录.md](./docs/领养宠物质量收尾记录.md)

历史迁移重复目录：

- [shop-go/](./shop-go/) 整体建议删除或归档；主要结论应以 [petshop-go/audit/](./petshop-go/audit/) 为准。

### B. 建议归档而不是直接删除

- 根目录旧页面访问指南、需求分析和模块功能检查报告。
- [docs/迁移分析/接口清单/](./docs/迁移分析/接口清单/)：Java 接口基线快照。
- [docs/迁移分析/调用链/](./docs/迁移分析/调用链/)：模块调用链快照。
- [docs/迁移测试/](./docs/迁移测试/)：迁移测试计划与修复台账。
- [petshop-go/audit/](./petshop-go/audit/)：当前 Go 迁移审计证据，不属于可删除清单。
- [petshop-go/检查文档.md](./petshop-go/检查文档.md) 和 [petshop-go/迁移遗漏检查与解决文档.md](./petshop-go/迁移遗漏检查与解决文档.md)：迁移进行中的审计，不是纯报告。

删除前可由用户在仓库根目录执行自检并输出候选引用：

```powershell
git grep -l "文档文件名" -- "*.md" "*.ps1" "*.yml" "*.yaml" "*.json"
```

## 维护规则

- 新的长期开发入口放在根目录或相应子项目 `README.md` 中。
- 一次性报告使用文件名中的 `REPORT`、`SUMMARY` 或日期明确标识，生成后补充“报告日期”和“是否仍有效”。
- 迁移文档必须区分：路由覆盖、接口契约、真实业务实现、持久化、测试和上线验收。
- 文档涉及完成度时，应同时记录命令证据，例如 `go build ./...`、`go test ./...`、前端构建和接口测试。
- 文档修改后更新本文档的更新时间和状态，不再维护重复文档时在本文件标记其状态。
