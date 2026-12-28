# finance（金融）HTTP 接口业务调用链分析

> 生成日期：2026-12-26。依据：`docs/迁移分析/接口清单/finance-接口清单.md` 及全仓 Java 源码静态调用链分析；未启动应用、未修改代码、未编写测试。

## 1. 范围与口径

- 本模块接口数：**119**（来自接口清单；相同 URL 不同 Method 分行；多路径映射分行）。
- 追踪范围：Controller 方法 → 注入的 Service/Component（接口按全部实现展开）→ Mapper/Repository 数据访问；同步追踪辅助方法、跨模块 Service、事务注解、缓存注解/直接缓存调用、事件/消息、WebSocket 推送、第三方 HTTP/SDK 调用、数据修改与返回组装。
- 静态分析边界：未运行应用，不执行反射/动态代理；接口多实现按全部展开并在“尚未确认的问题”中注明运行时选择；`@Async`、事件监听器、`@TransactionalEventListener` 的后续执行不继续展开；XML 动态 SQL 静态展开摘要。
- 全局约定：
  - 事务：以 `@Transactional` 注解为准；项目未发现 `TransactionTemplate`；自调用/同类调用绕过 Spring 代理时不生效，文档按注解位置标注并提示。
  - 缓存：`CacheConfig` 的 Caffeine `CacheManager` 为 `@Primary`，`RedisConfig` 另有 Redis `CacheManager`；`@Cacheable/@CacheEvict/@CachePut` 默认落 Caffeine 本地缓存（待运行确认）。业务代码未发现直接 `RedisTemplate` 读写；`DataCacheManager` 为进程内 `ConcurrentHashMap` 缓存（未发现调用方）。
  - 消息/事件：未发现 Kafka/RabbitMQ/RocketMQ 等消息队列调用；事件发布仅见 `ApplicationEventPublisher`（`WebhookEventPublisher`）；站内推送见 `BiMessageBroker`/WebSocket `session.sendMessage`。
  - 第三方调用：HTTP 主要使用 `RestTemplate`（地图/物流/支付/Webhook/数据适配器）；支付宝使用阿里 SDK `AlipayClient`；未发现 `WebClient`、Feign、OkHttp、`HttpUtil`。
  - 逻辑删除与乐观锁：实体字段 `@TableLogic` 由 MyBatis-Plus 生效（BaseMapper delete/deleteById 变为逻辑删除）；`@Version` 字段存在（如 BiMerchantWeight、BiAlertAction），但 `MybatisPlusConfig` 仅注册分页插件、未注册 `OptimisticLockerInnerInterceptor`，乐观锁是否生效标为待确认。
  - 唯一约束：合并解析仓库根目录/`migrations/`/`数据库备份/` 的 SQL 建表与 ALTER 唯一约束，仅作静态参考，实际数据库约束需以运行库为准。

## 2. 模块统计

| 指标 | 数值 |
|---|---:|
| Controller 数 | 10 |
| 接口数 | 119 |
| 有数据库读取的接口 | 96 |
| 有数据库写入（INSERT/UPDATE/DELETE）的接口 | 39 |
| 调用链带 @Transactional 的接口 | 38 |
| 调用链带缓存注解/缓存访问的接口 | 0 |
| 有第三方 HTTP/SDK 调用的接口 | 0 |
| 有事件发布/消息/WebSocket 推送的接口 | 0 |
| 调用链分析失败的接口 | 0 |

## 3. 接口调用链索引

| # | 接口 | Controller.方法 | 调用链摘要 | 数据表 | 事务 | 副作用 | 待确认项数 |
|---:|---|---|---|---|---|---|---:|
| 1 | `GET /api/finance/collection/records` | `CollectionRecordController.getRecords` | CollectionRecordController.getRecords → CollectionRecordServiceImpl.findByStatus → CollectionRecordServiceImpl.findByMethod → 等 6 个方法 → CollectionRecordMapper.selectByStatus[READ] | collection_record | — | DB读 | 1 |
| 2 | `POST /api/finance/collection/record` | `CollectionRecordController.createRecord` | CollectionRecordController.createRecord → CollectionRecordServiceImpl.create → CollectionRecordMapper.insert[INSERT] | collection_record | 有 | DB写 | 1 |
| 3 | `PUT /api/finance/collection/record/{id}` | `CollectionRecordController.updateRecord` | CollectionRecordController.updateRecord → CollectionRecordServiceImpl.update → CollectionRecordMapper.updateById[UPDATE] | collection_record | 有 | DB写 | 1 |
| 4 | `GET /api/finance/collection/record/{id}` | `CollectionRecordController.getRecordById` | CollectionRecordController.getRecordById → CollectionRecordServiceImpl.findById → CollectionRecordMapper.selectById[READ] | collection_record | — | DB读 | 1 |
| 5 | `PUT /api/finance/collection/record/{id}/status` | `CollectionRecordController.updateStatus` | CollectionRecordController.updateStatus → CollectionRecordServiceImpl.updateStatus → CollectionRecordMapper.selectById[READ] | collection_record | 有 | DB写、DB读 | 1 |
| 6 | `PUT /api/finance/collection/record/{id}/promised-date` | `CollectionRecordController.setPromisedPaymentDate` | CollectionRecordController.setPromisedPaymentDate → CollectionRecordServiceImpl.setPromisedPaymentDate → CollectionRecordMapper.selectById[READ] | collection_record | 有 | DB写、DB读 | 1 |
| 7 | `PUT /api/finance/collection/record/{id}/assign` | `CollectionRecordController.assignCollector` | CollectionRecordController.assignCollector → CollectionRecordServiceImpl.assignCollector → CollectionRecordMapper.selectById[READ] | collection_record | 有 | DB写、DB读 | 1 |
| 8 | `GET /api/finance/collection/user/{userId}` | `CollectionRecordController.getUserRecords` | CollectionRecordController.getUserRecords → CollectionRecordServiceImpl.findByUserId → CollectionRecordMapper.selectByUserId[READ] | collection_record | — | DB读 | 1 |
| 9 | `GET /api/finance/collection/merchant/{merchantId}` | `CollectionRecordController.getMerchantRecords` | CollectionRecordController.getMerchantRecords → CollectionRecordServiceImpl.findByMerchantId → CollectionRecordMapper.selectByMerchantId[READ] | collection_record | — | DB读 | 1 |
| 10 | `GET /api/finance/collection/status/{status}` | `CollectionRecordController.getByStatus` | CollectionRecordController.getByStatus → CollectionRecordServiceImpl.findByStatus → CollectionRecordMapper.selectByStatus[READ] | collection_record | — | DB读 | 1 |
| 11 | `GET /api/finance/collection/method/{method}` | `CollectionRecordController.getByMethod` | CollectionRecordController.getByMethod → CollectionRecordServiceImpl.findByMethod → CollectionRecordMapper.selectByMethod[READ] | collection_record | — | DB读 | 1 |
| 12 | `GET /api/finance/collection/loan` | `CollectionRecordController.getByLoan` | CollectionRecordController.getByLoan → CollectionRecordServiceImpl.findByLoan → CollectionRecordMapper.selectByLoan[READ] | collection_record | — | DB读 | 1 |
| 13 | `GET /api/finance/collection/collector/{collectorId}` | `CollectionRecordController.getByCollector` | CollectionRecordController.getByCollector → CollectionRecordServiceImpl.findByCollectorId → CollectionRecordMapper.selectByCollectorId[READ] | collection_record | — | DB读 | 1 |
| 14 | `GET /api/finance/collection/overdue-days/{days}` | `CollectionRecordController.getByOverdueDays` | CollectionRecordController.getByOverdueDays → CollectionRecordServiceImpl.findByOverdueDaysAbove → CollectionRecordMapper.selectByOverdueDaysAbove[READ] | collection_record | — | DB读 | 1 |
| 15 | `GET /api/finance/collection/overdue-amount/{amount}` | `CollectionRecordController.getByOverdueAmount` | CollectionRecordController.getByOverdueAmount → CollectionRecordServiceImpl.findByOverdueAmountAbove → CollectionRecordMapper.selectByOverdueAmountAbove[READ] | collection_record | — | DB读 | 1 |
| 16 | `GET /api/finance/collection/reminders` | `CollectionRecordController.getReminders` | CollectionRecordController.getReminders → CollectionRecordServiceImpl.findUpcomingReminders → CollectionRecordMapper.selectUpcomingPromisedPayments[READ] | collection_record | — | DB读 | 1 |
| 17 | `POST /api/finance/collection/record/{id}/send-reminder` | `CollectionRecordController.sendReminder` | CollectionRecordController.sendReminder → CollectionRecordServiceImpl.findById → CollectionRecordServiceImpl.sendCollectionReminder → CollectionRecordMapper.selectById[READ] | collection_record | — | DB读 | 1 |
| 18 | `GET /api/finance/collection/statistics` | `CollectionRecordController.getStatistics` | CollectionRecordController.getStatistics → CollectionRecordServiceImpl.getCollectionStatistics → CollectionRecordMapper.countByStatus[READ] | collection_record | — | DB读 | 1 |
| 19 | `GET /api/finance/collection/user/{userId}/overdue-amount` | `CollectionRecordController.getUserOverdueAmount` | CollectionRecordController.getUserOverdueAmount → CollectionRecordServiceImpl.sumOverdueAmountByUserId → CollectionRecordMapper.sumOverdueAmountByUserId[READ] | collection_record | — | DB读 | 1 |
| 20 | `GET /api/finance/collection/merchant/{merchantId}/overdue-amount` | `CollectionRecordController.getMerchantOverdueAmount` | CollectionRecordController.getMerchantOverdueAmount → CollectionRecordServiceImpl.sumOverdueAmountByMerchantId → CollectionRecordMapper.sumOverdueAmountByMerchantId[READ] | collection_record | — | DB读 | 1 |
| 21 | `DELETE /api/finance/collection/record/{id}` | `CollectionRecordController.deleteRecord` | CollectionRecordController.deleteRecord → CollectionRecordServiceImpl.delete → CollectionRecordMapper.deleteById[DELETE] | collection_record | 有 | DB写 | 1 |
| 22 | `DELETE /api/finance/collection/records` | `CollectionRecordController.batchDeleteRecords` | CollectionRecordController.batchDeleteRecords → CollectionRecordServiceImpl.batchDelete → CollectionRecordMapper.deleteBatchIds[DELETE] | collection_record | 有 | DB写 | 1 |
| 23 | `GET /api/finance/credit/my-score` | `CreditAssessmentController.getMyCreditScore` | CreditAssessmentController.getMyCreditScore → CreditAssessmentController.getCurrentUserId → CreditAssessmentServiceImpl.findLatestByUserId → 等 11 个方法 → UserMapper.selectByEmail[READ] | user、credit_assessment、appointment、product_order、review | 有 | DB写、DB读 | 1 |
| 24 | `POST /api/finance/credit/assess` | `CreditAssessmentController.assessCredit` | CreditAssessmentController.assessCredit → CreditAssessmentServiceImpl.assessUserCredit → CreditAssessmentServiceImpl.calculateCreditScore → 等 9 个方法 → UserMapper.selectById[READ] | user、appointment、product_order、review、credit_assessment、merchant | 有 | DB写、DB读 | 1 |
| 25 | `GET /api/finance/credit/{id}` | `CreditAssessmentController.getAssessmentById` | CreditAssessmentController.getAssessmentById → CreditAssessmentServiceImpl.findById → CreditAssessmentMapper.selectById[READ] | credit_assessment | — | DB读 | 1 |
| 26 | `GET /api/finance/credit/user/{userId}` | `CreditAssessmentController.getUserAssessments` | CreditAssessmentController.getUserAssessments → CreditAssessmentServiceImpl.findAllByUserId → CreditAssessmentMapper.selectAllByUserId[READ] | credit_assessment | — | DB读 | 1 |
| 27 | `GET /api/finance/credit/merchant/{merchantId}` | `CreditAssessmentController.getMerchantAssessments` | CreditAssessmentController.getMerchantAssessments → CreditAssessmentServiceImpl.findAllByMerchantId → CreditAssessmentMapper.selectAllByMerchantId[READ] | credit_assessment | — | DB读 | 1 |
| 28 | `GET /api/finance/credit/level/{creditLevel}` | `CreditAssessmentController.getByCreditLevel` | CreditAssessmentController.getByCreditLevel → CreditAssessmentServiceImpl.findByCreditLevel → CreditAssessmentMapper.selectByCreditLevel[READ] | credit_assessment | — | DB读 | 1 |
| 29 | `GET /api/finance/credit/risk/{riskLevel}` | `CreditAssessmentController.getByRiskLevel` | CreditAssessmentController.getByRiskLevel → CreditAssessmentServiceImpl.findByRiskLevel → CreditAssessmentMapper.selectByRiskLevel[READ] | credit_assessment | — | DB读 | 1 |
| 30 | `GET /api/finance/credit/time-range` | `CreditAssessmentController.getByTimeRange` | CreditAssessmentController.getByTimeRange → CreditAssessmentServiceImpl.findByTimeRange → CreditAssessmentMapper.selectByTimeRange[READ] | credit_assessment | — | DB读 | 1 |
| 31 | `GET /api/finance/credit/score-below/{score}` | `CreditAssessmentController.getByScoreBelow` | CreditAssessmentController.getByScoreBelow → CreditAssessmentServiceImpl.findByScoreBelow → CreditAssessmentMapper.selectByScoreBelow[READ] | credit_assessment | — | DB读 | 1 |
| 32 | `GET /api/finance/credit/score-range` | `CreditAssessmentController.getByScoreRange` | CreditAssessmentController.getByScoreRange → CreditAssessmentServiceImpl.findByScoreRange → CreditAssessmentMapper.selectByScoreRange[READ] | credit_assessment | — | DB读 | 1 |
| 33 | `GET /api/finance/credit/statistics` | `CreditAssessmentController.getStatistics` | CreditAssessmentController.getStatistics → CreditAssessmentServiceImpl.getCreditStatistics → CreditAssessmentMapper.countByCreditLevel[READ] | credit_assessment | — | DB读 | 1 |
| 34 | `GET /api/finance/credit/calculate-score` | `CreditAssessmentController.calculateScore` | CreditAssessmentController.calculateScore → CreditAssessmentServiceImpl.calculateCreditScore → CreditAssessmentServiceImpl.calculateUserCreditFactors → 等 4 个方法 → AppointmentMapper.selectCount[READ] | appointment、product_order、review | — | DB读 | 1 |
| 35 | `GET /api/finance/credit/level-info` | `CreditAssessmentController.getLevelInfo` | CreditAssessmentController.getLevelInfo → CreditAssessmentServiceImpl.determineCreditLevel → CreditAssessmentServiceImpl.determineRiskLevel | — | — | — | 1 |
| 36 | `DELETE /api/finance/credit/{id}` | `CreditAssessmentController.deleteAssessment` | CreditAssessmentController.deleteAssessment → CreditAssessmentServiceImpl.delete → CreditAssessmentMapper.deleteById[DELETE] | credit_assessment | — | DB写 | 1 |
| 37 | `POST /api/finance/installment/callback/payment` | `InstallmentCallbackController.paymentCallback` | InstallmentCallbackController.paymentCallback → InstallmentCallbackController.verifySign | — | — | — | 1 |
| 38 | `POST /api/finance/installment/callback/status` | `InstallmentCallbackController.statusCallback` | InstallmentCallbackController.statusCallback → InstallmentCallbackController.verifySign | — | — | — | 1 |
| 39 | `POST /api/finance/installment/order` | `InstallmentOrderController.createOrder` | InstallmentOrderController.createOrder → InstallmentOrderController.getCurrentUserId → JwtTokenProvider.validateToken → 等 16 个方法 → InstallmentPlanMapper.selectById[READ] | installment_plan、installment_order、installment_repayment | 有 | DB写、DB读 | 2 |
| 40 | `GET /api/finance/installment/order/{id}` | `InstallmentOrderController.getOrderDetail` | InstallmentOrderController.getOrderDetail → InstallmentOrderServiceImpl.getOrderDetail → InstallmentOrderServiceImpl.findById → 等 5 个方法 → InstallmentOrderMapper.selectById[READ] | installment_order、installment_repayment | — | DB读 | 1 |
| 41 | `GET /api/finance/installment/order/my` | `InstallmentOrderController.getMyOrders` | InstallmentOrderController.getMyOrders → InstallmentOrderController.getCurrentUserId → JwtTokenProvider.validateToken → 等 11 个方法 → InstallmentOrderMapper.selectByUserIdAndStatus[READ] | installment_order | — | DB读 | 1 |
| 42 | `GET /api/finance/installment/order/{id}/repayments` | `InstallmentOrderController.getRepaymentPlan` | InstallmentOrderController.getRepaymentPlan → InstallmentOrderServiceImpl.getRepaymentPlan → InstallmentRepaymentServiceImpl.findByOrderId → InstallmentRepaymentMapper.selectByOrderId[READ] | installment_repayment | — | DB读 | 1 |
| 43 | `POST /api/finance/installment/order/{id}/repay` | `InstallmentOrderController.repay` | InstallmentOrderController.repay → InstallmentOrderServiceImpl.repay → InstallmentOrderServiceImpl.findById → 等 7 个方法 → InstallmentOrderMapper.selectById[READ] | installment_order、installment_repayment | 有 | DB写、DB读 | 1 |
| 44 | `POST /api/finance/installment/order/{id}/cancel` | `InstallmentOrderController.cancelOrder` | InstallmentOrderController.cancelOrder → InstallmentOrderServiceImpl.cancelOrder → InstallmentOrderServiceImpl.findById → InstallmentOrderMapper.selectById[READ] | installment_order | 有 | DB写、DB读 | 1 |
| 45 | `GET /api/finance/installment/plans` | `InstallmentOrderController.getAvailablePlans` | InstallmentOrderController.getAvailablePlans → InstallmentPlanServiceImpl.findAvailableByAmount → InstallmentPlanMapper.selectAvailableByAmount[READ] | installment_plan | — | DB读 | 1 |
| 46 | `GET /api/finance/installment/plans/all` | `InstallmentOrderController.getAllPlans` | InstallmentOrderController.getAllPlans → InstallmentPlanServiceImpl.findAll → InstallmentPlanMapper.selectList[READ] | installment_plan | — | DB读 | 1 |
| 47 | `GET /api/finance/installment/plans/{id}` | `InstallmentOrderController.getPlanById` | InstallmentOrderController.getPlanById → InstallmentPlanServiceImpl.findById → InstallmentPlanMapper.selectById[READ] | installment_plan | — | DB读 | 1 |
| 48 | `GET /api/finance/installment/calculate` | `InstallmentOrderController.calculate` | InstallmentOrderController.calculate → InstallmentPlanServiceImpl.calculate → InstallmentPlanServiceImpl.findById → 等 4 个方法 → InstallmentPlanMapper.selectById[READ] | installment_plan | — | DB读 | 1 |
| 49 | `GET /api/finance/installment/repayments/pending` | `InstallmentOrderController.getPendingRepayments` | InstallmentOrderController.getPendingRepayments → InstallmentOrderController.getCurrentUserId → JwtTokenProvider.validateToken → 等 10 个方法 → InstallmentRepaymentMapper.selectPendingRepaymentsByUserId[READ] | installment_repayment、installment_order | — | DB读 | 1 |
| 50 | `POST /api/finance/insurance/callback/policy` | `InsuranceCallbackController.policyCallback` | InsuranceCallbackController.policyCallback → InsuranceCallbackController.verifySign | — | — | — | 1 |
| 51 | `POST /api/finance/insurance/callback/claim` | `InsuranceCallbackController.claimCallback` | InsuranceCallbackController.claimCallback → InsuranceCallbackController.verifySign | — | — | — | 1 |
| 52 | `POST /api/finance/insurance/claim` | `InsuranceClaimController.submitClaim` | InsuranceClaimController.submitClaim → InsuranceClaimServiceImpl.submitClaim → InsuranceClaimServiceImpl.generateClaimNumber → 等 4 个方法 → InsurancePolicyMapper.selectById[READ] | insurance_policy、insurance_claim | 有 | DB写、DB读 | 2 |
| 53 | `GET /api/finance/insurance/claim/{id}` | `InsuranceClaimController.getClaimById` | InsuranceClaimController.getClaimById → InsuranceClaimServiceImpl.findById → InsuranceClaimServiceImpl.convertToDTO → InsuranceClaimMapper.selectById[READ] | insurance_claim、insurance_policy | — | DB读 | 1 |
| 54 | `GET /api/finance/insurance/claim/my` | `InsuranceClaimController.getMyClaims` | InsuranceClaimController.getMyClaims → InsuranceClaimServiceImpl.findByUserIdAndStatus → InsuranceClaimServiceImpl.convertToDTO → 等 4 个方法 → InsuranceClaimMapper.selectPage[READ] | insurance_claim、insurance_policy | — | DB读 | 1 |
| 55 | `GET /api/finance/insurance/claim` | `InsuranceClaimController.getAllClaims` | InsuranceClaimController.getAllClaims → InsuranceClaimServiceImpl.findAll → InsuranceClaimServiceImpl.convertToDTO → InsuranceClaimMapper.selectPage[READ] | insurance_claim、insurance_policy | — | DB读 | 1 |
| 56 | `PUT /api/finance/insurance/claim/{id}/audit` | `InsuranceClaimController.auditClaim` | InsuranceClaimController.auditClaim → InsuranceClaimServiceImpl.auditClaim → InsuranceClaimServiceImpl.convertToDTO → InsuranceClaimMapper.selectById[READ] | insurance_claim、insurance_policy | 有 | DB写、DB读 | 2 |
| 57 | `PUT /api/finance/insurance/claim/{id}/approve` | `InsuranceClaimController.approveClaim` | InsuranceClaimController.approveClaim → InsuranceClaimServiceImpl.approveClaim → InsuranceClaimServiceImpl.convertToDTO → InsuranceClaimMapper.selectById[READ] | insurance_claim、insurance_policy | 有 | DB写、DB读 | 2 |
| 58 | `PUT /api/finance/insurance/claim/{id}/reject` | `InsuranceClaimController.rejectClaim` | InsuranceClaimController.rejectClaim → InsuranceClaimServiceImpl.rejectClaim → InsuranceClaimServiceImpl.convertToDTO → InsuranceClaimMapper.selectById[READ] | insurance_claim、insurance_policy | 有 | DB写、DB读 | 2 |
| 59 | `PUT /api/finance/insurance/claim/{id}/paid` | `InsuranceClaimController.markAsPaid` | InsuranceClaimController.markAsPaid → InsuranceClaimServiceImpl.markAsPaid → InsuranceClaimServiceImpl.convertToDTO → InsuranceClaimMapper.selectById[READ] | insurance_claim、insurance_policy | 有 | DB写、DB读 | 2 |
| 60 | `GET /api/finance/insurance/claim/policy/{policyId}` | `InsuranceClaimController.getClaimsByPolicyId` | InsuranceClaimController.getClaimsByPolicyId → InsuranceClaimServiceImpl.findByPolicyId → InsuranceClaimServiceImpl.convertToDTO → InsuranceClaimMapper.selectByPolicyId[READ] | insurance_claim、insurance_policy | — | DB读 | 1 |
| 61 | `POST /api/finance/insurance/policy` | `InsurancePolicyController.purchaseInsurance` | InsurancePolicyController.purchaseInsurance → InsurancePolicyServiceImpl.purchaseInsurance | — | — | — | 1 |
| 62 | `GET /api/finance/insurance/policy/{id}` | `InsurancePolicyController.getPolicyById` | InsurancePolicyController.getPolicyById → InsurancePolicyServiceImpl.findById | — | — | — | 1 |
| 63 | `GET /api/finance/insurance/policy/my` | `InsurancePolicyController.getMyPolicies` | InsurancePolicyController.getMyPolicies → InsurancePolicyServiceImpl.findByUserIdAndStatus → InsurancePolicyServiceImpl.findByUserId | — | — | — | 1 |
| 64 | `GET /api/finance/insurance/policy` | `InsurancePolicyController.getAllPolicies` | InsurancePolicyController.getAllPolicies → InsurancePolicyServiceImpl.findAll | — | — | — | 1 |
| 65 | `PUT /api/finance/insurance/policy/{id}/cancel` | `InsurancePolicyController.cancelPolicy` | InsurancePolicyController.cancelPolicy → InsurancePolicyServiceImpl.cancelPolicy | — | — | — | 1 |
| 66 | `PUT /api/finance/insurance/policy/{id}/status` | `InsurancePolicyController.updateStatus` | InsurancePolicyController.updateStatus → InsurancePolicyServiceImpl.updateStatus | — | — | — | 1 |
| 67 | `GET /api/finance/insurance/policy/expiring` | `InsurancePolicyController.getExpiringPolicies` | InsurancePolicyController.getExpiringPolicies → InsurancePolicyServiceImpl.findExpiringSoon | — | — | — | 1 |
| 68 | `POST /api/finance/insurance/policy/{id}/sync` | `InsurancePolicyController.syncWithInsuranceCompany` | InsurancePolicyController.syncWithInsuranceCompany → InsurancePolicyServiceImpl.syncWithInsuranceCompany | — | — | — | 1 |
| 69 | `GET /api/finance/insurance/products` | `InsuranceProductController.getProducts` | InsuranceProductController.getProducts → InsuranceProductServiceImpl.searchProducts → InsuranceProductMapper.selectPage[READ] | insurance_product | — | DB读 | 1 |
| 70 | `GET /api/finance/insurance/products/{id}` | `InsuranceProductController.getProductById` | InsuranceProductController.getProductById → InsuranceProductServiceImpl.findById → InsuranceProductMapper.selectById[READ] | insurance_product | — | DB读 | 1 |
| 71 | `POST /api/finance/insurance/products` | `InsuranceProductController.createProduct` | InsuranceProductController.createProduct → InsuranceProductServiceImpl.create → InsuranceProductMapper.insert[INSERT] | insurance_product | 有 | DB写 | 1 |
| 72 | `PUT /api/finance/insurance/products/{id}` | `InsuranceProductController.updateProduct` | InsuranceProductController.updateProduct → InsuranceProductServiceImpl.update → InsuranceProductMapper.selectById[READ] | insurance_product | 有 | DB写、DB读 | 2 |
| 73 | `DELETE /api/finance/insurance/products/{id}` | `InsuranceProductController.deleteProduct` | InsuranceProductController.deleteProduct → InsuranceProductServiceImpl.delete → InsuranceProductMapper.selectById[READ] | insurance_product | 有 | DB写、DB读 | 2 |
| 74 | `PUT /api/finance/insurance/products/{id}/enable` | `InsuranceProductController.enableProduct` | InsuranceProductController.enableProduct → InsuranceProductServiceImpl.enableProduct → InsuranceProductMapper.selectById[READ] | insurance_product | 有 | DB写、DB读 | 2 |
| 75 | `PUT /api/finance/insurance/products/{id}/disable` | `InsuranceProductController.disableProduct` | InsuranceProductController.disableProduct → InsuranceProductServiceImpl.disableProduct → InsuranceProductMapper.selectById[READ] | insurance_product | 有 | DB写、DB读 | 2 |
| 76 | `GET /api/finance/insurance/products/type/{type}` | `InsuranceProductController.getProductsByType` | InsuranceProductController.getProductsByType → InsuranceProductServiceImpl.findByType → InsuranceProductMapper.selectByType[READ] | insurance_product | — | DB读 | 1 |
| 77 | `GET /api/finance/insurance/products/status/{status}` | `InsuranceProductController.getProductsByStatus` | InsuranceProductController.getProductsByStatus → InsuranceProductServiceImpl.findByStatus → InsuranceProductMapper.selectByStatus[READ] | insurance_product | — | DB读 | 1 |
| 78 | `GET /api/finance/insurance/products/company/{insuranceCompany}` | `InsuranceProductController.getProductsByCompany` | InsuranceProductController.getProductsByCompany → InsuranceProductServiceImpl.findByInsuranceCompany → InsuranceProductMapper.selectByInsuranceCompany[READ] | insurance_product | — | DB读 | 1 |
| 79 | `GET /api/finance/merchant-loan/products` | `MerchantLoanController.getProducts` | MerchantLoanController.getProducts → MerchantLoanProductServiceImpl.getActiveProducts → MerchantLoanProductMapper.selectList[READ] | merchant_loan_product | — | DB读 | 1 |
| 80 | `GET /api/finance/merchant-loan/products/{id}` | `MerchantLoanController.getProductDetail` | MerchantLoanController.getProductDetail → MerchantLoanProductServiceImpl.findById → MerchantLoanProductMapper.selectById[READ] | merchant_loan_product | — | DB读 | 1 |
| 81 | `GET /api/finance/merchant-loan/products/available` | `MerchantLoanController.getAvailableProducts` | MerchantLoanController.getAvailableProducts → MerchantLoanProductServiceImpl.findByAmountAndPeriod → MerchantLoanProductMapper.selectByAmountAndPeriod[READ] | merchant_loan_product | — | DB读 | 3 |
| 82 | `POST /api/finance/merchant-loan/apply` | `MerchantLoanController.apply` | MerchantLoanController.apply → MerchantLoanApplicationServiceImpl.submit → MerchantLoanApplicationServiceImpl.hasPendingApplication → 等 4 个方法 → MerchantLoanApplicationMapper.hasPendingApplication[READ] | merchant_loan_application、merchant_loan_product | 有 | DB写、DB读 | 4 |
| 83 | `GET /api/finance/merchant-loan/applications` | `MerchantLoanController.getMyApplications` | MerchantLoanController.getMyApplications → MerchantLoanApplicationServiceImpl.findByMerchantId → MerchantLoanApplicationMapper.selectByMerchantId[READ] | merchant_loan_application | — | DB读 | 3 |
| 84 | `GET /api/finance/merchant-loan/applications/{id}` | `MerchantLoanController.getApplicationDetail` | MerchantLoanController.getApplicationDetail → MerchantLoanApplicationServiceImpl.findById → MerchantLoanApplicationMapper.selectById[READ] | merchant_loan_application | — | DB读 | 1 |
| 85 | `POST /api/finance/merchant-loan/applications/{id}/cancel` | `MerchantLoanController.cancelApplication` | MerchantLoanController.cancelApplication → MerchantLoanApplicationServiceImpl.findById → MerchantLoanApplicationServiceImpl.cancel → MerchantLoanApplicationMapper.selectById[READ] | merchant_loan_application | 有 | DB写、DB读 | 1 |
| 86 | `GET /api/finance/merchant-loan/applications/stats` | `MerchantLoanController.getApplicationStats` | MerchantLoanController.getApplicationStats → MerchantLoanApplicationServiceImpl.getMerchantApplicationStats → MerchantLoanApplicationMapper.countByMerchantIdAndStatus[READ] | merchant_loan_application | — | DB读 | 3 |
| 87 | `GET /api/finance/merchant-loan/my-loans` | `MerchantLoanController.getMyLoans` | MerchantLoanController.getMyLoans → MerchantLoanServiceImpl.findByMerchantId → MerchantLoanMapper.selectByMerchantId[READ] | merchant_loan | — | DB读 | 3 |
| 88 | `GET /api/finance/merchant-loan/loans/{id}` | `MerchantLoanController.getLoanDetail` | MerchantLoanController.getLoanDetail → MerchantLoanServiceImpl.findById → MerchantLoanServiceImpl.getLoanDetail → 等 4 个方法 → MerchantLoanMapper.selectById[READ] | merchant_loan、merchant_loan_repayment | — | DB读 | 3 |
| 89 | `GET /api/finance/merchant-loan/loans/{id}/repayment-plan` | `MerchantLoanController.getRepaymentPlan` | MerchantLoanController.getRepaymentPlan → MerchantLoanServiceImpl.findById → MerchantLoanServiceImpl.getRepaymentPlan → MerchantLoanMapper.selectById[READ] | merchant_loan、merchant_loan_repayment | — | DB读 | 1 |
| 90 | `POST /api/finance/merchant-loan/loans/{id}/repay` | `MerchantLoanController.repay` | MerchantLoanController.repay → MerchantLoanServiceImpl.findById → MerchantLoanServiceImpl.repay → 等 6 个方法 → MerchantLoanMapper.selectById[READ] | merchant_loan、merchant_loan_repayment | 有 | DB写、DB读 | 6 |
| 91 | `GET /api/finance/merchant-loan/loans/{id}/prepayment-calc` | `MerchantLoanController.calculatePrepayment` | MerchantLoanController.calculatePrepayment → MerchantLoanServiceImpl.findById → MerchantLoanServiceImpl.calculatePrepaymentAmount → MerchantLoanMapper.selectById[READ] | merchant_loan、merchant_loan_repayment | — | DB读 | 1 |
| 92 | `GET /api/finance/merchant-loan/loans/stats` | `MerchantLoanController.getLoanStats` | MerchantLoanController.getLoanStats → MerchantLoanServiceImpl.getMerchantLoanStats → MerchantLoanMapper.countByMerchantIdAndStatus[READ] | merchant_loan | — | DB读 | 6 |
| 93 | `GET /api/finance/merchant-loan/repayments` | `MerchantLoanController.getRepayments` | MerchantLoanController.getRepayments → MerchantLoanRepaymentServiceImpl.getMerchantRepayments → MerchantLoanMapper.selectList[READ] | merchant_loan、merchant_loan_repayment | — | DB读 | 1 |
| 94 | `GET /api/finance/merchant-loan/repayments/stats` | `MerchantLoanController.getRepaymentStats` | MerchantLoanController.getRepaymentStats → MerchantLoanRepaymentServiceImpl.getMerchantRepaymentStats → MerchantLoanMapper.selectList[READ] | merchant_loan、merchant_loan_repayment | — | DB读 | 1 |
| 95 | `GET /api/finance/merchant-loan/loans/{id}/next-repayment` | `MerchantLoanController.getNextRepayment` | MerchantLoanController.getNextRepayment → MerchantLoanServiceImpl.findById → MerchantLoanRepaymentServiceImpl.getNextPendingRepayment → MerchantLoanMapper.selectById[READ] | merchant_loan、merchant_loan_repayment | — | DB读 | 3 |
| 96 | `GET /api/admin/finance/overview` | `PlatformFinanceController.getFinanceOverview` | PlatformFinanceController.getFinanceOverview → InsurancePolicyServiceImpl.countByStatus → InsuranceClaimServiceImpl.countByStatus → 等 10 个方法 → InsuranceClaimMapper.selectCount[READ] | insurance_claim、installment_order、merchant_loan_application、collection_record、credit_assessment | — | DB读 | 1 |
| 97 | `GET /api/admin/finance/insurance/stats` | `PlatformFinanceController.getInsuranceStats` | PlatformFinanceController.getInsuranceStats → InsuranceProductServiceImpl.findByType → InsurancePolicyServiceImpl.countByStatus → 等 4 个方法 → InsuranceProductMapper.selectByType[READ] | insurance_product | — | DB读 | 1 |
| 98 | `GET /api/admin/finance/installment/stats` | `PlatformFinanceController.getInstallmentStats` | PlatformFinanceController.getInstallmentStats → InstallmentPlanServiceImpl.findByProvider → InstallmentOrderServiceImpl.countByUserIdAndStatus → 等 4 个方法 → InstallmentPlanMapper.selectByProvider[READ] | installment_plan、installment_order | — | DB读 | 1 |
| 99 | `GET /api/admin/finance/merchant-loan/stats` | `PlatformFinanceController.getMerchantLoanStats` | PlatformFinanceController.getMerchantLoanStats → MerchantLoanProductServiceImpl.findAll → MerchantLoanApplicationServiceImpl.countByStatus → 等 4 个方法 → MerchantLoanProductMapper.selectList[READ] | merchant_loan_product、merchant_loan_application | — | DB读 | 1 |
| 100 | `GET /api/admin/finance/risk/stats` | `PlatformFinanceController.getRiskStats` | PlatformFinanceController.getRiskStats → CreditAssessmentServiceImpl.countByCreditLevel → CreditAssessmentServiceImpl.countByRiskLevel → 等 4 个方法 → CreditAssessmentMapper.countByCreditLevel[READ] | credit_assessment、collection_record | — | DB读 | 1 |
| 101 | `PUT /api/admin/finance/insurance/product/{id}/status` | `PlatformFinanceController.updateInsuranceProductStatus` | PlatformFinanceController.updateInsuranceProductStatus → InsuranceProductServiceImpl.enableProduct → InsuranceProductServiceImpl.disableProduct → InsuranceProductMapper.selectById[READ] | insurance_product | 有 | DB写、DB读 | 2 |
| 102 | `PUT /api/admin/finance/installment/plan/{id}/status` | `PlatformFinanceController.updateInstallmentPlanStatus` | PlatformFinanceController.updateInstallmentPlanStatus → InstallmentPlanServiceImpl.enable → InstallmentPlanServiceImpl.findById → 等 4 个方法 → InstallmentPlanMapper.selectById[READ] | installment_plan | 有 | DB写、DB读 | 1 |
| 103 | `PUT /api/admin/finance/merchant-loan/product/{id}/status` | `PlatformFinanceController.updateMerchantLoanProductStatus` | PlatformFinanceController.updateMerchantLoanProductStatus → MerchantLoanProductServiceImpl.enableProduct → MerchantLoanProductServiceImpl.disableProduct → MerchantLoanProductMapper.selectById[READ] | merchant_loan_product | 有 | DB写、DB读 | 1 |
| 104 | `GET /api/admin/finance/insurance/products` | `PlatformFinanceController.getInsuranceProducts` | PlatformFinanceController.getInsuranceProducts → InsuranceProductServiceImpl.searchProducts → InsuranceProductMapper.selectPage[READ] | insurance_product | — | DB读 | 1 |
| 105 | `POST /api/admin/finance/insurance/products` | `PlatformFinanceController.createInsuranceProduct` | PlatformFinanceController.createInsuranceProduct → InsuranceProductServiceImpl.create → InsuranceProductMapper.insert[INSERT] | insurance_product | 有 | DB写 | 1 |
| 106 | `PUT /api/admin/finance/insurance/products/{id}` | `PlatformFinanceController.updateInsuranceProduct` | PlatformFinanceController.updateInsuranceProduct → InsuranceProductServiceImpl.update → InsuranceProductMapper.selectById[READ] | insurance_product | 有 | DB写、DB读 | 1 |
| 107 | `GET /api/admin/finance/installment/plans` | `PlatformFinanceController.getInstallmentPlans` | PlatformFinanceController.getInstallmentPlans → InstallmentPlanServiceImpl.findAll → InstallmentPlanMapper.selectList[READ] | installment_plan | — | DB读 | 1 |
| 108 | `POST /api/admin/finance/installment/plans` | `PlatformFinanceController.createInstallmentPlan` | PlatformFinanceController.createInstallmentPlan → InstallmentPlanServiceImpl.create → InstallmentPlanMapper.insert[INSERT] | installment_plan | 有 | DB写 | 1 |
| 109 | `PUT /api/admin/finance/installment/plans/{id}` | `PlatformFinanceController.updateInstallmentPlan` | PlatformFinanceController.updateInstallmentPlan → InstallmentPlanServiceImpl.update → InstallmentPlanMapper.updateById[UPDATE] | installment_plan | 有 | DB写 | 1 |
| 110 | `GET /api/admin/finance/merchant-loan/products` | `PlatformFinanceController.getMerchantLoanProducts` | PlatformFinanceController.getMerchantLoanProducts → MerchantLoanProductServiceImpl.findAll → MerchantLoanProductMapper.selectList[READ] | merchant_loan_product | — | DB读 | 1 |
| 111 | `POST /api/admin/finance/merchant-loan/products` | `PlatformFinanceController.createMerchantLoanProduct` | PlatformFinanceController.createMerchantLoanProduct → MerchantLoanProductServiceImpl.create → MerchantLoanProductMapper.insert[INSERT] | merchant_loan_product | 有 | DB写 | 1 |
| 112 | `PUT /api/admin/finance/merchant-loan/products/{id}` | `PlatformFinanceController.updateMerchantLoanProduct` | PlatformFinanceController.updateMerchantLoanProduct → MerchantLoanProductServiceImpl.update → MerchantLoanProductMapper.selectById[READ] | merchant_loan_product | 有 | DB写、DB读 | 1 |
| 113 | `GET /api/admin/finance/loan-applications` | `PlatformFinanceController.getLoanApplications` | PlatformFinanceController.getLoanApplications → MerchantLoanApplicationServiceImpl.searchApplications → MerchantLoanApplicationMapper.selectPage[READ] | merchant_loan_application | — | DB读 | 1 |
| 114 | `PUT /api/admin/finance/loan-applications/{id}/approve` | `PlatformFinanceController.approveLoanApplication` | PlatformFinanceController.approveLoanApplication → MerchantLoanApplicationServiceImpl.approve → MerchantLoanApplicationMapper.selectById[READ] | merchant_loan_application | 有 | DB写、DB读 | 1 |
| 115 | `PUT /api/admin/finance/loan-applications/{id}/reject` | `PlatformFinanceController.rejectLoanApplication` | PlatformFinanceController.rejectLoanApplication → MerchantLoanApplicationServiceImpl.reject → MerchantLoanApplicationMapper.selectById[READ] | merchant_loan_application | 有 | DB写、DB读 | 1 |
| 116 | `GET /api/admin/finance/claims` | `PlatformFinanceController.getClaims` | PlatformFinanceController.getClaims → InsuranceClaimServiceImpl.findAll → InsuranceClaimServiceImpl.convertToDTO → InsuranceClaimMapper.selectPage[READ] | insurance_claim、insurance_policy | — | DB读 | 1 |
| 117 | `PUT /api/admin/finance/claims/{id}/approve` | `PlatformFinanceController.approveClaim` | PlatformFinanceController.approveClaim → InsuranceClaimServiceImpl.approveClaim → InsuranceClaimServiceImpl.convertToDTO → InsuranceClaimMapper.selectById[READ] | insurance_claim、insurance_policy | 有 | DB写、DB读 | 1 |
| 118 | `PUT /api/admin/finance/claims/{id}/reject` | `PlatformFinanceController.rejectClaim` | PlatformFinanceController.rejectClaim → InsuranceClaimServiceImpl.rejectClaim → InsuranceClaimServiceImpl.convertToDTO → InsuranceClaimMapper.selectById[READ] | insurance_claim、insurance_policy | 有 | DB写、DB读 | 1 |
| 119 | `GET /api/admin/finance/high-risk-users` | `PlatformFinanceController.getHighRiskUsers` | PlatformFinanceController.getHighRiskUsers → CreditAssessmentServiceImpl.findByRiskLevel → CreditAssessmentMapper.selectByRiskLevel[READ] | credit_assessment | — | DB读 | 1 |

## 4. 逐接口调用链明细

### 1. `GET /api/finance/collection/records` — 催收记录列表：获取催收记录列表（管理员）

- **接口标识**：`GET /api/finance/collection/records`（Controller：`CollectionRecordController.getRecords`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:31`；方法头行 `34`）
- **模块/用途**：`finance`；催收记录列表：获取催收记录列表（管理员）
- **返回类型**：`ResponseEntity<ApiResponse<List<CollectionRecord>>>`

**主要调用链**

- `CollectionRecordController.getRecords`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:34`）
  - `CollectionRecordServiceImpl.findByStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:57`）
    - `CollectionRecordMapper.selectByStatus` **[READ]** 表 `collection_record`；条件：`WHERE collection_status = #{status} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:35`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:35 (@Select)
  - `CollectionRecordServiceImpl.findByMethod`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:62`）
    - `CollectionRecordMapper.selectByMethod` **[READ]** 表 `collection_record`；条件：`WHERE collection_method = #{method} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:41`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:41 (@Select)
  - `CollectionRecordServiceImpl.findByUserId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:47`）
    - `CollectionRecordMapper.selectByUserId` **[READ]** 表 `collection_record`；条件：`WHERE user_id = #{userId} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23 (@Select)
  - `CollectionRecordServiceImpl.findByMerchantId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:52`）
    - `CollectionRecordMapper.selectByMerchantId` **[READ]** 表 `collection_record`；条件：`WHERE merchant_id = #{merchantId} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:29`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:29 (@Select)
  - `CollectionRecordServiceImpl.getCollectionStatistics`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:140`）
    - `CollectionRecordMapper.countByStatus` **[READ]** 表 `collection_record`；条件：`WHERE collection_status = #{status}`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:77`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:77 (@Select)
    - `CollectionRecordMapper.selectByMethod` **[READ]** 表 `collection_record`；条件：`WHERE collection_method = #{method} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:41`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:41 (@Select)
    - `CollectionRecordMapper.selectList` **[READ]** 表 `collection_record`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `CollectionRecordMapper.selectByStatus` **[READ]** 表 `collection_record`；条件：`WHERE collection_status = #{status} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:35`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:35 (@Select)
    - `CollectionRecordMapper.selectByStatus` **[READ]** 表 `collection_record`；条件：`WHERE collection_status = #{status} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:35`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:35 (@Select)
  - `CollectionRecordServiceImpl.getCollectionStatistics`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:140`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CollectionRecordMapper.selectByStatus` 查 `collection_record`：WHERE collection_status = #{status} ORDER BY created_at DESC；`CollectionRecordMapper.selectByMethod` 查 `collection_record`：WHERE collection_method = #{method} ORDER BY created_at DESC；`CollectionRecordMapper.selectByUserId` 查 `collection_record`：WHERE user_id = #{userId} ORDER BY created_at DESC；`CollectionRecordMapper.selectByMerchantId` 查 `collection_record`：WHERE merchant_id = #{merchantId} ORDER BY created_at DESC；`CollectionRecordMapper.countByStatus` 查 `collection_record`：WHERE collection_status = #{status}；`CollectionRecordMapper.selectList` 查 `collection_record`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
- **关键分支条件**：
  - [分支] `CollectionRecordController.getRecords:42` `status != null` → `records = collectionRecordService.findByStatus(status)`
  - [分支] `CollectionRecordController.getRecords:44` `method != null` → `records = collectionRecordService.findByMethod(method)`
  - [分支] `CollectionRecordController.getRecords:46` `userId != null` → `records = collectionRecordService.findByUserId(userId)`
  - [分支] `CollectionRecordController.getRecords:48` `merchantId != null` → `records = collectionRecordService.findByMerchantId(merchantId)`
  - [分支] `CollectionRecordController.getRecords:50` `else（前面条件均不满足）` → `records = collectionRecordService.getCollectionStatistics().containsKey("allRecords"); ? (List<CollectionRecord>) collectionRecordService.getCollectionStatistics().get("allRecords…`
  - [分支] `CollectionRecordServiceImpl.getCollectionStatistics:159` `!allRecords.isEmpty()` → `BigDecimal totalOverdueAmount = allRecords.stream(); .map(CollectionRecord::getOverdueAmount)`
  - [分支] `CollectionRecordServiceImpl.getCollectionStatistics:179` `!pendingRecords.isEmpty()` → `BigDecimal pendingAmount = pendingRecords.stream(); .map(CollectionRecord::getOverdueAmount)`
  - [分支] `CollectionRecordServiceImpl.getCollectionStatistics:191` `!completedRecords.isEmpty()` → `BigDecimal completedAmount = completedRecords.stream(); .map(CollectionRecord::getOverdueAmount)`
  - [分支] `CollectionRecordServiceImpl.getCollectionStatistics:172` `else（前面条件均不满足）` → `statistics.put("totalOverdueAmount", BigDecimal.ZERO); statistics.put("averageOverdueDays", 0.0)`
  - [分支] `CollectionRecordServiceImpl.getCollectionStatistics:185` `else（前面条件均不满足）` → `statistics.put("pendingAmount", BigDecimal.ZERO); statistics.put("pendingCount", 0)`
  - [分支] `CollectionRecordServiceImpl.getCollectionStatistics:197` `else（前面条件均不满足）` → `statistics.put("completedAmount", BigDecimal.ZERO); statistics.put("completedCount", 0)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 56 行）：`return ResponseEntity.ok(ApiResponse.success(records));`
  - 组装/转换：`CollectionRecordServiceImpl.getCollectionStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        List<CollectionRecord> records;

        if (status != null) {
            records = collectionRecordService.findByStatus(status);
        } else if (method != null) {
            records = collectionRecordService.findByMethod(method);
        } else if (userId != null) {
            records = collectionRecordService.findByUserId(userId);
        } else if (merchantId != null) {
            records = collectionRecordService.findByMerchantId(merchantId);
        } else {
            records = collectionRecordService.getCollectionStatistics().containsKey("allRecords")
                    ? (List<CollectionRecord>) collectionRecordService.getCollectionStatistics().get("allRecords")
                    : List.of();
        }

        return ResponseEntity.ok(ApiResponse.success(records));
```

`CollectionRecordServiceImpl.findByStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:57`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectByStatus(status);
```

`CollectionRecordServiceImpl.findByMethod`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:62`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectByMethod(method);
```

`CollectionRecordServiceImpl.findByUserId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:47`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectByUserId(userId);
```

`CollectionRecordServiceImpl.findByMerchantId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:52`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectByMerchantId(merchantId);
```

`CollectionRecordServiceImpl.getCollectionStatistics`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:140`；方法体共 62 行）：

```java
        Map<String, Object> statistics = new HashMap<>();

        String[] statuses = {"pending", "in_progress", "completed", "failed"};
        Map<String, Integer> statusCounts = new HashMap<>();
        for (String status : statuses) {
            statusCounts.put(status, collectionRecordMapper.countByStatus(status));
        }
        statistics.put("statusCounts", statusCounts);

        String[] methods = {"phone", "sms", "visit", "legal"};
        Map<String, Integer> methodCounts = new HashMap<>();
        for (String method : methods) {
            List<CollectionRecord> records = collectionRecordMapper.selectByMethod(method);
            methodCounts.put(method, records.size());
        }
        statistics.put("methodCounts", methodCounts);
    // …（已截断，共 62 行，其余见源码）
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 2. `POST /api/finance/collection/record` — 创建催收记录：创建新的催收记录

- **接口标识**：`POST /api/finance/collection/record`（Controller：`CollectionRecordController.createRecord`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:59`；方法头行 `62`）
- **模块/用途**：`finance`；创建催收记录：创建新的催收记录
- **返回类型**：`ResponseEntity<ApiResponse<CollectionRecord>>`

**主要调用链**

- `CollectionRecordController.createRecord`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:62`）
  - `CollectionRecordServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:29`）
    - `CollectionRecordMapper.insert` **[INSERT]** 表 `collection_record`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `collection_record`（`CollectionRecordMapper.insert`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`collection_record`
- **事务边界**：
  - `CollectionRecordServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:29`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：新增 `collection_record`：写入字段 [未在本调用链发现显式字段赋值（由入参对象/默认值承载）]（入参对象）；使用 `CollectionRecordMapper.insert`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `CollectionRecordServiceImpl.create:30` → `CollectionRecordMapper.insert` **INSERT** `collection_record`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 65 行）：`return ResponseEntity.ok(ApiResponse.success("创建成功", created));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CollectionRecord created = collectionRecordService.create(record);
        return ResponseEntity.ok(ApiResponse.success("创建成功", created));
```

`CollectionRecordServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:29`；方法体共 2 行）：

```java
        collectionRecordMapper.insert(record);
        return record;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 3. `PUT /api/finance/collection/record/{id}` — 更新催收记录：更新指定的催收记录

- **接口标识**：`PUT /api/finance/collection/record/{id}`（Controller：`CollectionRecordController.updateRecord`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:68`；方法头行 `71`）
- **模块/用途**：`finance`；更新催收记录：更新指定的催收记录
- **返回类型**：`ResponseEntity<ApiResponse<CollectionRecord>>`

**主要调用链**

- `CollectionRecordController.updateRecord`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:71`）
  - `CollectionRecordServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:36`）
    - `CollectionRecordMapper.updateById` **[UPDATE]** 表 `collection_record`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `collection_record`（`CollectionRecordMapper.updateById`，字段：id）
- **关联数据表**：`collection_record`
- **事务边界**：
  - `CollectionRecordServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:36`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `collection_record`：可写字段/赋值 [id]（调用链内变量 `record` 的 setter）；`CollectionRecordMapper.updateById`，条件 `主键 id = 入参`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `CollectionRecordServiceImpl.update:37` → `CollectionRecordMapper.updateById` **UPDATE** `collection_record`；字段：id（调用链内变量 `record` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 76 行）：`return ResponseEntity.ok(ApiResponse.success("更新成功", updated));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        record.setId(id);
        CollectionRecord updated = collectionRecordService.update(record);
        return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
```

`CollectionRecordServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:36`；方法体共 2 行）：

```java
        collectionRecordMapper.updateById(record);
        return record;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 4. `GET /api/finance/collection/record/{id}` — 查询催收记录详情：根据ID查询催收记录详情

- **接口标识**：`GET /api/finance/collection/record/{id}`（Controller：`CollectionRecordController.getRecordById`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:79`；方法头行 `81`）
- **模块/用途**：`finance`；查询催收记录详情：根据ID查询催收记录详情
- **返回类型**：`ResponseEntity<ApiResponse<CollectionRecord>>`

**主要调用链**

- `CollectionRecordController.getRecordById`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:81`）
  - `CollectionRecordServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:42`）
    - `CollectionRecordMapper.selectById` **[READ]** 表 `collection_record`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`CollectionRecordMapper.selectById` 查 `collection_record`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `record == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "催收记录不存在"))`（CollectionRecordController.getRecordById:84）。
- **关键分支条件**：
  - [拒绝/异常] `CollectionRecordController.getRecordById:84` `record == null` → `return ResponseEntity.ok(ApiResponse.error(404, "催收记录不存在"))`
- **异常触发条件**：
  - `CollectionRecordController.getRecordById:85` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "催收记录不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 85 行）：`return ResponseEntity.ok(ApiResponse.error(404, "催收记录不存在"));`
  - Controller 返回（第 87 行）：`return ResponseEntity.ok(ApiResponse.success(record));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CollectionRecord record = collectionRecordService.findById(id);
        if (record == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "催收记录不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(record));
```

`CollectionRecordServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:42`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 5. `PUT /api/finance/collection/record/{id}/status` — 更新催收状态：更新催收记录的状态

- **接口标识**：`PUT /api/finance/collection/record/{id}/status`（Controller：`CollectionRecordController.updateStatus`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:90`；方法头行 `93`）
- **模块/用途**：`finance`；更新催收状态：更新催收记录的状态
- **返回类型**：`ResponseEntity<ApiResponse<CollectionRecord>>`

**主要调用链**

- `CollectionRecordController.updateStatus`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:93`）
  - `CollectionRecordServiceImpl.updateStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:95`）
    - `CollectionRecordMapper.selectById` **[READ]** 表 `collection_record`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `CollectionRecordMapper.updateById` **[UPDATE]** 表 `collection_record`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `collection_record`（`CollectionRecordMapper.updateById`，字段：collectionStatus、collectionNote）
- **关联数据表**：`collection_record`
- **事务边界**：
  - `CollectionRecordServiceImpl.updateStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:95`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `collection_record`：可写字段/赋值 [collectionStatus、collectionNote]（CollectionRecordServiceImpl.updateStatus 内变量 `record` 的 setter）；`CollectionRecordMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `record == null` 时 → `throw new RuntimeException("催收记录不存在")`（CollectionRecordServiceImpl.updateStatus:97）。
  - 处理分支规则：当 `note != null && !note.isEmpty()` 时 → `record.setCollectionNote(newNote)`（CollectionRecordServiceImpl.updateStatus:101）。
- **关键分支条件**：
  - [拒绝/异常] `CollectionRecordServiceImpl.updateStatus:97` `record == null` → `throw new RuntimeException("催收记录不存在")`
  - [分支] `CollectionRecordServiceImpl.updateStatus:101` `note != null && !note.isEmpty()` → `record.setCollectionNote(newNote)`
- **异常触发条件**：
  - `CollectionRecordServiceImpl.updateStatus:98` 抛出 `RuntimeException`：`throw new RuntimeException("催收记录不存在")`
- **数据修改及副作用明细**：
  - `CollectionRecordServiceImpl.updateStatus:108` → `CollectionRecordMapper.updateById` **UPDATE** `collection_record`；字段：collectionStatus、collectionNote（CollectionRecordServiceImpl.updateStatus 内变量 `record` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`CollectionRecordMapper.selectById`→`collection_record`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`collection_record` 先读后写（`CollectionRecordMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 98 行）：`return ResponseEntity.ok(ApiResponse.success("状态更新成功", record));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CollectionRecord record = collectionRecordService.updateStatus(id, status, note);
        return ResponseEntity.ok(ApiResponse.success("状态更新成功", record));
```

`CollectionRecordServiceImpl.updateStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:95`；方法体共 14 行）：

```java
        CollectionRecord record = collectionRecordMapper.selectById(id);
        if (record == null) {
            throw new RuntimeException("催收记录不存在");
        }
        record.setCollectionStatus(status);
        if (note != null && !note.isEmpty()) {
            String existingNote = record.getCollectionNote();
            String newNote = existingNote == null || existingNote.isEmpty()
                    ? note
                    : existingNote + "\n" + note;
            record.setCollectionNote(newNote);
        }
        collectionRecordMapper.updateById(record);
        return record;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 6. `PUT /api/finance/collection/record/{id}/promised-date` — 设置承诺还款日期：设置承诺还款日期

- **接口标识**：`PUT /api/finance/collection/record/{id}/promised-date`（Controller：`CollectionRecordController.setPromisedPaymentDate`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:101`；方法头行 `104`）
- **模块/用途**：`finance`；设置承诺还款日期：设置承诺还款日期
- **返回类型**：`ResponseEntity<ApiResponse<CollectionRecord>>`

**主要调用链**

- `CollectionRecordController.setPromisedPaymentDate`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:104`）
  - `CollectionRecordServiceImpl.setPromisedPaymentDate`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:114`）
    - `CollectionRecordMapper.selectById` **[READ]** 表 `collection_record`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `CollectionRecordMapper.updateById` **[UPDATE]** 表 `collection_record`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `collection_record`（`CollectionRecordMapper.updateById`，字段：promisedPaymentDate）
- **关联数据表**：`collection_record`
- **事务边界**：
  - `CollectionRecordServiceImpl.setPromisedPaymentDate`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:114`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `collection_record`：可写字段/赋值 [promisedPaymentDate]（CollectionRecordServiceImpl.setPromisedPaymentDate 内变量 `record` 的 setter）；`CollectionRecordMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `record == null` 时 → `throw new RuntimeException("催收记录不存在")`（CollectionRecordServiceImpl.setPromisedPaymentDate:116）。
- **关键分支条件**：
  - [拒绝/异常] `CollectionRecordServiceImpl.setPromisedPaymentDate:116` `record == null` → `throw new RuntimeException("催收记录不存在")`
- **异常触发条件**：
  - `CollectionRecordServiceImpl.setPromisedPaymentDate:117` 抛出 `RuntimeException`：`throw new RuntimeException("催收记录不存在")`
- **数据修改及副作用明细**：
  - `CollectionRecordServiceImpl.setPromisedPaymentDate:120` → `CollectionRecordMapper.updateById` **UPDATE** `collection_record`；字段：promisedPaymentDate（CollectionRecordServiceImpl.setPromisedPaymentDate 内变量 `record` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`CollectionRecordMapper.selectById`→`collection_record`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`collection_record` 先读后写（`CollectionRecordMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 108 行）：`return ResponseEntity.ok(ApiResponse.success("承诺还款日期设置成功", record));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CollectionRecord record = collectionRecordService.setPromisedPaymentDate(id, promisedDate);
        return ResponseEntity.ok(ApiResponse.success("承诺还款日期设置成功", record));
```

`CollectionRecordServiceImpl.setPromisedPaymentDate`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:114`；方法体共 7 行）：

```java
        CollectionRecord record = collectionRecordMapper.selectById(id);
        if (record == null) {
            throw new RuntimeException("催收记录不存在");
        }
        record.setPromisedPaymentDate(promisedDate);
        collectionRecordMapper.updateById(record);
        return record;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 7. `PUT /api/finance/collection/record/{id}/assign` — 分配催收员：为催收记录分配催收员

- **接口标识**：`PUT /api/finance/collection/record/{id}/assign`（Controller：`CollectionRecordController.assignCollector`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:111`；方法头行 `114`）
- **模块/用途**：`finance`；分配催收员：为催收记录分配催收员
- **返回类型**：`ResponseEntity<ApiResponse<CollectionRecord>>`

**主要调用链**

- `CollectionRecordController.assignCollector`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:114`）
  - `CollectionRecordServiceImpl.assignCollector`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:126`）
    - `CollectionRecordMapper.selectById` **[READ]** 表 `collection_record`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `CollectionRecordMapper.updateById` **[UPDATE]** 表 `collection_record`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `collection_record`（`CollectionRecordMapper.updateById`，字段：collectorId、collectionStatus）
- **关联数据表**：`collection_record`
- **事务边界**：
  - `CollectionRecordServiceImpl.assignCollector`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:126`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：修改 `collection_record`：可写字段/赋值 [collectorId、collectionStatus]（CollectionRecordServiceImpl.assignCollector 内变量 `record` 的 setter）；`CollectionRecordMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `record == null` 时 → `throw new RuntimeException("催收记录不存在")`（CollectionRecordServiceImpl.assignCollector:128）。
  - 处理分支规则：当 `"pending".equals(record.getCollectionStatus())` 时 → `record.setCollectionStatus("in_progress")`（CollectionRecordServiceImpl.assignCollector:132）。
- **关键分支条件**：
  - [拒绝/异常] `CollectionRecordServiceImpl.assignCollector:128` `record == null` → `throw new RuntimeException("催收记录不存在")`
  - [分支] `CollectionRecordServiceImpl.assignCollector:132` `"pending".equals(record.getCollectionStatus())` → `record.setCollectionStatus("in_progress")`
- **异常触发条件**：
  - `CollectionRecordServiceImpl.assignCollector:129` 抛出 `RuntimeException`：`throw new RuntimeException("催收记录不存在")`
- **数据修改及副作用明细**：
  - `CollectionRecordServiceImpl.assignCollector:135` → `CollectionRecordMapper.updateById` **UPDATE** `collection_record`；字段：collectorId、collectionStatus（CollectionRecordServiceImpl.assignCollector 内变量 `record` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`CollectionRecordMapper.selectById`→`collection_record`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`collection_record` 先读后写（`CollectionRecordMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 118 行）：`return ResponseEntity.ok(ApiResponse.success("催收员分配成功", record));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CollectionRecord record = collectionRecordService.assignCollector(id, collectorId);
        return ResponseEntity.ok(ApiResponse.success("催收员分配成功", record));
```

`CollectionRecordServiceImpl.assignCollector`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:126`；方法体共 10 行）：

```java
        CollectionRecord record = collectionRecordMapper.selectById(id);
        if (record == null) {
            throw new RuntimeException("催收记录不存在");
        }
        record.setCollectorId(collectorId);
        if ("pending".equals(record.getCollectionStatus())) {
            record.setCollectionStatus("in_progress");
        }
        collectionRecordMapper.updateById(record);
        return record;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 8. `GET /api/finance/collection/user/{userId}` — 查询用户催收记录：查询指定用户的催收记录

- **接口标识**：`GET /api/finance/collection/user/{userId}`（Controller：`CollectionRecordController.getUserRecords`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:121`；方法头行 `124`）
- **模块/用途**：`finance`；查询用户催收记录：查询指定用户的催收记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CollectionRecord>>>`

**主要调用链**

- `CollectionRecordController.getUserRecords`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:124`）
  - `CollectionRecordServiceImpl.findByUserId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:47`）
    - `CollectionRecordMapper.selectByUserId` **[READ]** 表 `collection_record`；条件：`WHERE user_id = #{userId} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal.id")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CollectionRecordMapper.selectByUserId` 查 `collection_record`：WHERE user_id = #{userId} ORDER BY created_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 127 行）：`return ResponseEntity.ok(ApiResponse.success(records));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CollectionRecord> records = collectionRecordService.findByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(records));
```

`CollectionRecordServiceImpl.findByUserId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:47`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectByUserId(userId);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 9. `GET /api/finance/collection/merchant/{merchantId}` — 查询商家催收记录：查询指定商家的催收记录

- **接口标识**：`GET /api/finance/collection/merchant/{merchantId}`（Controller：`CollectionRecordController.getMerchantRecords`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:130`；方法头行 `132`）
- **模块/用途**：`finance`；查询商家催收记录：查询指定商家的催收记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CollectionRecord>>>`

**主要调用链**

- `CollectionRecordController.getMerchantRecords`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:132`）
  - `CollectionRecordServiceImpl.findByMerchantId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:52`）
    - `CollectionRecordMapper.selectByMerchantId` **[READ]** 表 `collection_record`；条件：`WHERE merchant_id = #{merchantId} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:29`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:29 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`CollectionRecordMapper.selectByMerchantId` 查 `collection_record`：WHERE merchant_id = #{merchantId} ORDER BY created_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 135 行）：`return ResponseEntity.ok(ApiResponse.success(records));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CollectionRecord> records = collectionRecordService.findByMerchantId(merchantId);
        return ResponseEntity.ok(ApiResponse.success(records));
```

`CollectionRecordServiceImpl.findByMerchantId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:52`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectByMerchantId(merchantId);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 10. `GET /api/finance/collection/status/{status}` — 按状态查询催收记录：查询指定状态的催收记录

- **接口标识**：`GET /api/finance/collection/status/{status}`（Controller：`CollectionRecordController.getByStatus`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:138`；方法头行 `141`）
- **模块/用途**：`finance`；按状态查询催收记录：查询指定状态的催收记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CollectionRecord>>>`

**主要调用链**

- `CollectionRecordController.getByStatus`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:141`）
  - `CollectionRecordServiceImpl.findByStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:57`）
    - `CollectionRecordMapper.selectByStatus` **[READ]** 表 `collection_record`；条件：`WHERE collection_status = #{status} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:35`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:35 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CollectionRecordMapper.selectByStatus` 查 `collection_record`：WHERE collection_status = #{status} ORDER BY created_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 144 行）：`return ResponseEntity.ok(ApiResponse.success(records));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CollectionRecord> records = collectionRecordService.findByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(records));
```

`CollectionRecordServiceImpl.findByStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:57`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectByStatus(status);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 11. `GET /api/finance/collection/method/{method}` — 按催收方式查询：查询指定催收方式的记录

- **接口标识**：`GET /api/finance/collection/method/{method}`（Controller：`CollectionRecordController.getByMethod`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:147`；方法头行 `150`）
- **模块/用途**：`finance`；按催收方式查询：查询指定催收方式的记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CollectionRecord>>>`

**主要调用链**

- `CollectionRecordController.getByMethod`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:150`）
  - `CollectionRecordServiceImpl.findByMethod`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:62`）
    - `CollectionRecordMapper.selectByMethod` **[READ]** 表 `collection_record`；条件：`WHERE collection_method = #{method} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:41`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:41 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CollectionRecordMapper.selectByMethod` 查 `collection_record`：WHERE collection_method = #{method} ORDER BY created_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 153 行）：`return ResponseEntity.ok(ApiResponse.success(records));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CollectionRecord> records = collectionRecordService.findByMethod(method);
        return ResponseEntity.ok(ApiResponse.success(records));
```

`CollectionRecordServiceImpl.findByMethod`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:62`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectByMethod(method);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 12. `GET /api/finance/collection/loan` — 按贷款查询催收记录：查询指定贷款的催收记录

- **接口标识**：`GET /api/finance/collection/loan`（Controller：`CollectionRecordController.getByLoan`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:156`；方法头行 `159`）
- **模块/用途**：`finance`；按贷款查询催收记录：查询指定贷款的催收记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CollectionRecord>>>`

**主要调用链**

- `CollectionRecordController.getByLoan`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:159`）
  - `CollectionRecordServiceImpl.findByLoan`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:67`）
    - `CollectionRecordMapper.selectByLoan` **[READ]** 表 `collection_record`；条件：`WHERE loan_type = #{loanType} AND loan_id = #{loanId} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:47`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:47 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CollectionRecordMapper.selectByLoan` 查 `collection_record`：WHERE loan_type = #{loanType} AND loan_id = #{loanId} ORDER BY created_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 163 行）：`return ResponseEntity.ok(ApiResponse.success(records));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CollectionRecord> records = collectionRecordService.findByLoan(loanType, loanId);
        return ResponseEntity.ok(ApiResponse.success(records));
```

`CollectionRecordServiceImpl.findByLoan`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:67`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectByLoan(loanType, loanId);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 13. `GET /api/finance/collection/collector/{collectorId}` — 查询催收员的记录：查询指定催收员的催收记录

- **接口标识**：`GET /api/finance/collection/collector/{collectorId}`（Controller：`CollectionRecordController.getByCollector`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:166`；方法头行 `169`）
- **模块/用途**：`finance`；查询催收员的记录：查询指定催收员的催收记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CollectionRecord>>>`

**主要调用链**

- `CollectionRecordController.getByCollector`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:169`）
  - `CollectionRecordServiceImpl.findByCollectorId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:72`）
    - `CollectionRecordMapper.selectByCollectorId` **[READ]** 表 `collection_record`；条件：`WHERE collector_id = #{collectorId} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:53`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:53 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CollectionRecordMapper.selectByCollectorId` 查 `collection_record`：WHERE collector_id = #{collectorId} ORDER BY created_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 172 行）：`return ResponseEntity.ok(ApiResponse.success(records));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CollectionRecord> records = collectionRecordService.findByCollectorId(collectorId);
        return ResponseEntity.ok(ApiResponse.success(records));
```

`CollectionRecordServiceImpl.findByCollectorId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:72`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectByCollectorId(collectorId);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 14. `GET /api/finance/collection/overdue-days/{days}` — 查询逾期天数超过阈值的记录：查询逾期天数超过指定天数的催收记录

- **接口标识**：`GET /api/finance/collection/overdue-days/{days}`（Controller：`CollectionRecordController.getByOverdueDays`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:175`；方法头行 `178`）
- **模块/用途**：`finance`；查询逾期天数超过阈值的记录：查询逾期天数超过指定天数的催收记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CollectionRecord>>>`

**主要调用链**

- `CollectionRecordController.getByOverdueDays`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:178`）
  - `CollectionRecordServiceImpl.findByOverdueDaysAbove`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:77`）
    - `CollectionRecordMapper.selectByOverdueDaysAbove` **[READ]** 表 `collection_record`；条件：`WHERE overdue_days > #{days} ORDER BY overdue_days DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:59`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:59 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CollectionRecordMapper.selectByOverdueDaysAbove` 查 `collection_record`：WHERE overdue_days > #{days} ORDER BY overdue_days DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 181 行）：`return ResponseEntity.ok(ApiResponse.success(records));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CollectionRecord> records = collectionRecordService.findByOverdueDaysAbove(days);
        return ResponseEntity.ok(ApiResponse.success(records));
```

`CollectionRecordServiceImpl.findByOverdueDaysAbove`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:77`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectByOverdueDaysAbove(days);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 15. `GET /api/finance/collection/overdue-amount/{amount}` — 查询逾期金额超过阈值的记录：查询逾期金额超过指定金额的催收记录

- **接口标识**：`GET /api/finance/collection/overdue-amount/{amount}`（Controller：`CollectionRecordController.getByOverdueAmount`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:184`；方法头行 `187`）
- **模块/用途**：`finance`；查询逾期金额超过阈值的记录：查询逾期金额超过指定金额的催收记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CollectionRecord>>>`

**主要调用链**

- `CollectionRecordController.getByOverdueAmount`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:187`）
  - `CollectionRecordServiceImpl.findByOverdueAmountAbove`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:82`）
    - `CollectionRecordMapper.selectByOverdueAmountAbove` **[READ]** 表 `collection_record`；条件：`WHERE overdue_amount > #{amount} ORDER BY overdue_amount DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:65`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:65 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CollectionRecordMapper.selectByOverdueAmountAbove` 查 `collection_record`：WHERE overdue_amount > #{amount} ORDER BY overdue_amount DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 190 行）：`return ResponseEntity.ok(ApiResponse.success(records));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CollectionRecord> records = collectionRecordService.findByOverdueAmountAbove(amount);
        return ResponseEntity.ok(ApiResponse.success(records));
```

`CollectionRecordServiceImpl.findByOverdueAmountAbove`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:82`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectByOverdueAmountAbove(amount);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 16. `GET /api/finance/collection/reminders` — 催收提醒列表：获取需要催收提醒的记录

- **接口标识**：`GET /api/finance/collection/reminders`（Controller：`CollectionRecordController.getReminders`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:193`；方法头行 `196`）
- **模块/用途**：`finance`；催收提醒列表：获取需要催收提醒的记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CollectionRecord>>>`

**主要调用链**

- `CollectionRecordController.getReminders`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:196`）
  - `CollectionRecordServiceImpl.findUpcomingReminders`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:87`）
    - `CollectionRecordMapper.selectUpcomingPromisedPayments` **[READ]** 表 `collection_record`；条件：`WHERE promised_payment_date BETWEEN #{startDate} AND #{endDate} AND collection_status IN ('pending', 'in_progress') ORDER BY promised_payment_date ASC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:107`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:107 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CollectionRecordMapper.selectUpcomingPromisedPayments` 查 `collection_record`：WHERE promised_payment_date BETWEEN #{startDate} AND #{endDate} AND collection_status IN ('pending', 'in_progress') ORDER BY promised_payment_date ASC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 199 行）：`return ResponseEntity.ok(ApiResponse.success(records));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CollectionRecord> records = collectionRecordService.findUpcomingReminders(days);
        return ResponseEntity.ok(ApiResponse.success(records));
```

`CollectionRecordServiceImpl.findUpcomingReminders`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:87`；方法体共 3 行）：

```java
        LocalDate startDate = LocalDate.now();
        LocalDate endDate = LocalDate.now().plusDays(days);
        return collectionRecordMapper.selectUpcomingPromisedPayments(startDate, endDate);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 17. `POST /api/finance/collection/record/{id}/send-reminder` — 发送催收提醒：发送催收提醒通知

- **接口标识**：`POST /api/finance/collection/record/{id}/send-reminder`（Controller：`CollectionRecordController.sendReminder`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:202`；方法头行 `205`）
- **模块/用途**：`finance`；发送催收提醒：发送催收提醒通知
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `CollectionRecordController.sendReminder`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:205`）
  - `CollectionRecordServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:42`）
    - `CollectionRecordMapper.selectById` **[READ]** 表 `collection_record`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `CollectionRecordServiceImpl.sendCollectionReminder`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:245`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `record == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "催收记录不存在"))`（CollectionRecordController.sendReminder:208）。
- **关键分支条件**：
  - [拒绝/异常] `CollectionRecordController.sendReminder:208` `record == null` → `return ResponseEntity.ok(ApiResponse.error(404, "催收记录不存在"))`
- **异常触发条件**：
  - `CollectionRecordController.sendReminder:209` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "催收记录不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 209 行）：`return ResponseEntity.ok(ApiResponse.error(404, "催收记录不存在"));`
  - Controller 返回（第 212 行）：`return ResponseEntity.ok(ApiResponse.success(success, success ? "提醒发送成功" : "提醒发送失败"));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CollectionRecord record = collectionRecordService.findById(id);
        if (record == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "催收记录不存在"));
        }
        boolean success = collectionRecordService.sendCollectionReminder(record);
        return ResponseEntity.ok(ApiResponse.success(success, success ? "提醒发送成功" : "提醒发送失败"));
```

`CollectionRecordServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:42`；方法体共 1 行）：

```java
        return collectionRecordMapper.selectById(id);
```

`CollectionRecordServiceImpl.sendCollectionReminder`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:245`；方法体共 11 行）：

```java
        try {
            System.out.println("发送催收提醒: 记录ID=" + record.getId() +
                    ", 用户ID=" + record.getUserId() +
                    ", 逾期金额=" + record.getOverdueAmount() +
                    ", 逾期天数=" + record.getOverdueDays());

            return true;
        } catch (Exception e) {
            System.err.println("发送催收提醒失败: " + e.getMessage());
            return false;
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 18. `GET /api/finance/collection/statistics` — 催收统计数据：获取催收统计数据

- **接口标识**：`GET /api/finance/collection/statistics`（Controller：`CollectionRecordController.getStatistics`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:215`；方法头行 `218`）
- **模块/用途**：`finance`；催收统计数据：获取催收统计数据
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `CollectionRecordController.getStatistics`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:218`）
  - `CollectionRecordServiceImpl.getCollectionStatistics`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:140`）
    - `CollectionRecordMapper.countByStatus` **[READ]** 表 `collection_record`；条件：`WHERE collection_status = #{status}`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:77`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:77 (@Select)
    - `CollectionRecordMapper.selectByMethod` **[READ]** 表 `collection_record`；条件：`WHERE collection_method = #{method} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:41`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:41 (@Select)
    - `CollectionRecordMapper.selectList` **[READ]** 表 `collection_record`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `CollectionRecordMapper.selectByStatus` **[READ]** 表 `collection_record`；条件：`WHERE collection_status = #{status} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:35`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:35 (@Select)
    - `CollectionRecordMapper.selectByStatus` **[READ]** 表 `collection_record`；条件：`WHERE collection_status = #{status} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:35`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:35 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CollectionRecordMapper.countByStatus` 查 `collection_record`：WHERE collection_status = #{status}；`CollectionRecordMapper.selectByMethod` 查 `collection_record`：WHERE collection_method = #{method} ORDER BY created_at DESC；`CollectionRecordMapper.selectList` 查 `collection_record`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）；`CollectionRecordMapper.selectByStatus` 查 `collection_record`：WHERE collection_status = #{status} ORDER BY created_at DESC。
- **关键分支条件**：
  - [分支] `CollectionRecordServiceImpl.getCollectionStatistics:159` `!allRecords.isEmpty()` → `BigDecimal totalOverdueAmount = allRecords.stream(); .map(CollectionRecord::getOverdueAmount)`
  - [分支] `CollectionRecordServiceImpl.getCollectionStatistics:179` `!pendingRecords.isEmpty()` → `BigDecimal pendingAmount = pendingRecords.stream(); .map(CollectionRecord::getOverdueAmount)`
  - [分支] `CollectionRecordServiceImpl.getCollectionStatistics:191` `!completedRecords.isEmpty()` → `BigDecimal completedAmount = completedRecords.stream(); .map(CollectionRecord::getOverdueAmount)`
  - [分支] `CollectionRecordServiceImpl.getCollectionStatistics:172` `else（前面条件均不满足）` → `statistics.put("totalOverdueAmount", BigDecimal.ZERO); statistics.put("averageOverdueDays", 0.0)`
  - [分支] `CollectionRecordServiceImpl.getCollectionStatistics:185` `else（前面条件均不满足）` → `statistics.put("pendingAmount", BigDecimal.ZERO); statistics.put("pendingCount", 0)`
  - [分支] `CollectionRecordServiceImpl.getCollectionStatistics:197` `else（前面条件均不满足）` → `statistics.put("completedAmount", BigDecimal.ZERO); statistics.put("completedCount", 0)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 220 行）：`return ResponseEntity.ok(ApiResponse.success(statistics));`
  - 组装/转换：`CollectionRecordServiceImpl.getCollectionStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> statistics = collectionRecordService.getCollectionStatistics();
        return ResponseEntity.ok(ApiResponse.success(statistics));
```

`CollectionRecordServiceImpl.getCollectionStatistics`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:140`；方法体共 62 行）：

```java
        Map<String, Object> statistics = new HashMap<>();

        String[] statuses = {"pending", "in_progress", "completed", "failed"};
        Map<String, Integer> statusCounts = new HashMap<>();
        for (String status : statuses) {
            statusCounts.put(status, collectionRecordMapper.countByStatus(status));
        }
        statistics.put("statusCounts", statusCounts);

        String[] methods = {"phone", "sms", "visit", "legal"};
        Map<String, Integer> methodCounts = new HashMap<>();
        for (String method : methods) {
            List<CollectionRecord> records = collectionRecordMapper.selectByMethod(method);
            methodCounts.put(method, records.size());
        }
        statistics.put("methodCounts", methodCounts);
    // …（已截断，共 62 行，其余见源码）
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 19. `GET /api/finance/collection/user/{userId}/overdue-amount` — 用户逾期金额：计算指定用户的总逾期金额

- **接口标识**：`GET /api/finance/collection/user/{userId}/overdue-amount`（Controller：`CollectionRecordController.getUserOverdueAmount`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:223`；方法头行 `226`）
- **模块/用途**：`finance`；用户逾期金额：计算指定用户的总逾期金额
- **返回类型**：`ResponseEntity<ApiResponse<BigDecimal>>`

**主要调用链**

- `CollectionRecordController.getUserOverdueAmount`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:226`）
  - `CollectionRecordServiceImpl.sumOverdueAmountByUserId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:221`）
    - `CollectionRecordMapper.sumOverdueAmountByUserId` **[READ]** 表 `collection_record`；条件：`WHERE user_id = #{userId} AND collection_status != 'completed'`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:95`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:95 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal.id")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CollectionRecordMapper.sumOverdueAmountByUserId` 查 `collection_record`：WHERE user_id = #{userId} AND collection_status != 'completed'。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 229 行）：`return ResponseEntity.ok(ApiResponse.success(amount));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BigDecimal amount = collectionRecordService.sumOverdueAmountByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(amount));
```

`CollectionRecordServiceImpl.sumOverdueAmountByUserId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:221`；方法体共 1 行）：

```java
        return collectionRecordMapper.sumOverdueAmountByUserId(userId);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 20. `GET /api/finance/collection/merchant/{merchantId}/overdue-amount` — 商家逾期金额：计算指定商家的总逾期金额

- **接口标识**：`GET /api/finance/collection/merchant/{merchantId}/overdue-amount`（Controller：`CollectionRecordController.getMerchantOverdueAmount`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:232`；方法头行 `234`）
- **模块/用途**：`finance`；商家逾期金额：计算指定商家的总逾期金额
- **返回类型**：`ResponseEntity<ApiResponse<BigDecimal>>`

**主要调用链**

- `CollectionRecordController.getMerchantOverdueAmount`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:234`）
  - `CollectionRecordServiceImpl.sumOverdueAmountByMerchantId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:226`）
    - `CollectionRecordMapper.sumOverdueAmountByMerchantId` **[READ]** 表 `collection_record`；条件：`WHERE merchant_id = #{merchantId} AND collection_status != 'completed'`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:101`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:101 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`CollectionRecordMapper.sumOverdueAmountByMerchantId` 查 `collection_record`：WHERE merchant_id = #{merchantId} AND collection_status != 'completed'。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 237 行）：`return ResponseEntity.ok(ApiResponse.success(amount));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        BigDecimal amount = collectionRecordService.sumOverdueAmountByMerchantId(merchantId);
        return ResponseEntity.ok(ApiResponse.success(amount));
```

`CollectionRecordServiceImpl.sumOverdueAmountByMerchantId`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:226`；方法体共 1 行）：

```java
        return collectionRecordMapper.sumOverdueAmountByMerchantId(merchantId);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 21. `DELETE /api/finance/collection/record/{id}` — 删除催收记录：删除指定的催收记录

- **接口标识**：`DELETE /api/finance/collection/record/{id}`（Controller：`CollectionRecordController.deleteRecord`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:240`；方法头行 `243`）
- **模块/用途**：`finance`；删除催收记录：删除指定的催收记录
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `CollectionRecordController.deleteRecord`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:243`）
  - `CollectionRecordServiceImpl.delete`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:232`）
    - `CollectionRecordMapper.deleteById` **[DELETE]** 表 `collection_record`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `collection_record`（`CollectionRecordMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`collection_record`
- **事务边界**：
  - `CollectionRecordServiceImpl.delete`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:232`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `collection_record`：物理删除（未发现 @TableLogic）；`CollectionRecordMapper.deleteById`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `CollectionRecordServiceImpl.delete:233` → `CollectionRecordMapper.deleteById` **DELETE** `collection_record`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 246 行）：`return ResponseEntity.ok(ApiResponse.success(true, "删除成功"));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        collectionRecordService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(true, "删除成功"));
```

`CollectionRecordServiceImpl.delete`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:232`；方法体共 1 行）：

```java
        collectionRecordMapper.deleteById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 22. `DELETE /api/finance/collection/records` — 批量删除催收记录：批量删除催收记录

- **接口标识**：`DELETE /api/finance/collection/records`（Controller：`CollectionRecordController.batchDeleteRecords`，`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:249`；方法头行 `252`）
- **模块/用途**：`finance`；批量删除催收记录：批量删除催收记录
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `CollectionRecordController.batchDeleteRecords`（`src/main/java/com/petshop/finance/controller/CollectionRecordController.java:252`）
  - `CollectionRecordServiceImpl.batchDelete`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:238`）
    - `CollectionRecordMapper.deleteBatchIds` **[DELETE]** 表 `collection_record`；条件：`主键 id IN (批量入参)`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `collection_record`（`CollectionRecordMapper.deleteBatchIds`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`collection_record`
- **事务边界**：
  - `CollectionRecordServiceImpl.batchDelete`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:238`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `collection_record`：物理删除（未发现 @TableLogic）；`CollectionRecordMapper.deleteBatchIds`。
  - 处理分支规则：当 `ids != null && !ids.isEmpty()` 时 → `collectionRecordMapper.deleteBatchIds(ids)`（CollectionRecordServiceImpl.batchDelete:239）。
- **关键分支条件**：
  - [分支] `CollectionRecordServiceImpl.batchDelete:239` `ids != null && !ids.isEmpty()` → `collectionRecordMapper.deleteBatchIds(ids)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `CollectionRecordServiceImpl.batchDelete:240` → `CollectionRecordMapper.deleteBatchIds` **DELETE** `collection_record`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 255 行）：`return ResponseEntity.ok(ApiResponse.success(true, "批量删除成功"));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        collectionRecordService.batchDelete(ids);
        return ResponseEntity.ok(ApiResponse.success(true, "批量删除成功"));
```

`CollectionRecordServiceImpl.batchDelete`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:238`；方法体共 3 行）：

```java
        if (ids != null && !ids.isEmpty()) {
            collectionRecordMapper.deleteBatchIds(ids);
        }
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 23. `GET /api/finance/credit/my-score` — 我的信用评分：获取当前用户的最新信用评分

- **接口标识**：`GET /api/finance/credit/my-score`（Controller：`CreditAssessmentController.getMyCreditScore`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:42`；方法头行 `44`）
- **模块/用途**：`finance`；我的信用评分：获取当前用户的最新信用评分
- **返回类型**：`ResponseEntity<ApiResponse<CreditAssessment>>`

**主要调用链**

- `CreditAssessmentController.getMyCreditScore`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:44`）
  - `CreditAssessmentController.getCurrentUserId`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:203`）
    - `UserMapper.selectByEmail` **[READ]** 表 `user`；条件：`WHERE email = #{email}`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：src/main/java/com/petshop/mapper/UserMapper.java:13 (@Select)
  - `CreditAssessmentServiceImpl.findLatestByUserId`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:97`）
    - `CreditAssessmentMapper.selectLatestByUserId` **[READ]** 表 `credit_assessment`；条件：`WHERE user_id = #{userId} ORDER BY assessed_at DESC LIMIT 1`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:22`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:22 (@Select)
  - `CreditAssessmentServiceImpl.assessUserCredit`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:53`）
    - `CreditAssessmentServiceImpl.calculateCreditScore`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:142`）
      - `CreditAssessmentServiceImpl.calculateUserCreditFactors`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:156`）
        - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：appointmentWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：completedWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：cancelledWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `ProductOrderMapper.selectCount` **[READ]** 表 `product_order`；条件：`Wrapper/条件对象：orderWrapper`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `ReviewMapper.selectCount` **[READ]** 表 `review`；条件：`Wrapper/条件对象：reviewWrapper`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `CreditAssessmentServiceImpl.calculateMerchantCreditFactors`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:192`）
        - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：appointmentWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：completedWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：reviewWrapper`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `ProductOrderMapper.selectCount` **[READ]** 表 `product_order`；条件：`Wrapper/条件对象：orderWrapper`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `CreditAssessmentServiceImpl.determineCreditLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:229`）
    - `CreditAssessmentServiceImpl.determineRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:254`）
    - `CreditAssessmentServiceImpl.buildAssessmentData`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:324`）
      - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：appointmentWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ProductOrderMapper.selectCount` **[READ]** 表 `product_order`；条件：`Wrapper/条件对象：orderWrapper`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：appointmentWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ReviewMapper.selectCount` **[READ]** 表 `review`；条件：`Wrapper/条件对象：reviewWrapper`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `CreditAssessmentMapper.insert` **[INSERT]** 表 `credit_assessment`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:22`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `CreditAssessmentServiceImpl.isAssessmentValid`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:316`）
  - `CreditAssessmentServiceImpl.assessUserCredit`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:53`） — 已展开（见前）

- **可能产生的副作用**：`INSERT` `credit_assessment`（`CreditAssessmentMapper.insert`，字段：userId、creditScore、creditLevel、riskLevel、assessedAt、validUntil、assessmentData）；其他副作用：安全上下文/登录态操作：CreditAssessmentController.getCurrentUserId:205 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && aut…
- **关联数据表**：`user`、`credit_assessment`、`appointment`、`product_order`、`review`
- **事务边界**：
  - `CreditAssessmentServiceImpl.assessUserCredit`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:53`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`UserMapper.selectByEmail` 查 `user`：WHERE email = #{email}；`CreditAssessmentMapper.selectLatestByUserId` 查 `credit_assessment`：WHERE user_id = #{userId} ORDER BY assessed_at DESC LIMIT 1；`AppointmentMapper.selectCount` 查 `appointment`：Wrapper/条件对象：appointmentWrapper；Wrapper: appointmentWrapper..eq(Appointment::getUserId, userId)；`AppointmentMapper.selectCount` 查 `appointment`：Wrapper/条件对象：completedWrapper；Wrapper: completedWrapper..eq(Appointment::getUserId, userId)；`AppointmentMapper.selectCount` 查 `appointment`：Wrapper/条件对象：cancelledWrapper；Wrapper: cancelledWrapper..eq(Appointment::getUserId, userId)；`ProductOrderMapper.selectCount` 查 `product_order`：Wrapper/条件对象：orderWrapper；Wrapper: orderWrapper..eq(ProductOrder::getUserId, userId)；`ReviewMapper.selectCount` 查 `review`：Wrapper/条件对象：reviewWrapper；Wrapper: reviewWrapper..eq(Review::getUserId, userId)；`AppointmentMapper.selectCount` 查 `appointment`：Wrapper/条件对象：appointmentWrapper；Wrapper: appointmentWrapper..eq(Appointment::getMerchantId, merchantId)；`AppointmentMapper.selectCount` 查 `appointment`：Wrapper/条件对象：completedWrapper；Wrapper: completedWrapper..eq(Appointment::getMerchantId, merchantId)；`ReviewMapper.selectList` 查 `review`：Wrapper/条件对象：reviewWrapper；Wrapper: reviewWrapper..eq(Review::getMerchantId, merchantId)；`ProductOrderMapper.selectCount` 查 `product_order`：Wrapper/条件对象：orderWrapper；Wrapper: orderWrapper..eq(ProductOrder::getMerchantId, merchantId)；`AppointmentMapper.selectCount` 查 `appointment`：Wrapper/条件对象：appointmentWrapper；Wrapper: appointmentWrapper..eq(Appointment::getUserId, userId)；appointmentWrapper..eq(Appointment::getMerchantId, merchantId)；`ReviewMapper.selectCount` 查 `review`：Wrapper/条件对象：reviewWrapper；Wrapper: reviewWrapper..eq(Review::getMerchantId, merchantId)。
  - 拒绝/异常业务规则：当 `userId == null` 时 → `return ResponseEntity.ok(ApiResponse.error(401, "未登录"))`（CreditAssessmentController.getMyCreditScore:46）。
- **关键分支条件**：
  - [拒绝/异常] `CreditAssessmentController.getMyCreditScore:46` `userId == null` → `return ResponseEntity.ok(ApiResponse.error(401, "未登录"))`
  - [分支] `CreditAssessmentController.getMyCreditScore:51` `assessment == null` → `assessment = creditAssessmentService.assessUserCredit(userId)`
  - [分支] `CreditAssessmentController.getMyCreditScore:53` `!creditAssessmentService.isAssessmentValid(assessment)` → `assessment = creditAssessmentService.assessUserCredit(userId)`
  - [分支] `CreditAssessmentController.getCurrentUserId:206` `authentication != null && authentication.getPrincipal() instanceof User` → `return ((User) authentication.getPrincipal()).getId()`
  - [分支] `CreditAssessmentController.getCurrentUserId:209` `authentication != null && authentication.getName() != null` → `return user.getId()`
  - [分支] `CreditAssessmentController.getCurrentUserId:211` `user != null` → `return user.getId()`
  - [分支] `CreditAssessmentServiceImpl.calculateCreditScore:145` `userId != null` → `score += calculateUserCreditFactors(userId)`
  - [分支] `CreditAssessmentServiceImpl.calculateCreditScore:147` `merchantId != null` → `score += calculateMerchantCreditFactors(merchantId)`
  - [分支] `CreditAssessmentServiceImpl.calculateUserCreditFactors:168` `totalAppointments > 0` → `double completionRate = (double) completedAppointments / totalAppointments; scoreAdjustment += (int) (completionRate * 50)`
  - [分支] `CreditAssessmentServiceImpl.calculateMerchantCreditFactors:204` `totalAppointments > 0` → `double completionRate = (double) completedAppointments / totalAppointments; scoreAdjustment += (int) (completionRate * 60)`
  - [分支] `CreditAssessmentServiceImpl.calculateMerchantCreditFactors:212` `!reviews.isEmpty()` → `double avgRating = reviews.stream(); .mapToInt(Review::getRating)`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:230` `creditScore >= 850` → `return "AAA"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:232` `creditScore >= 800` → `return "AA"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:234` `creditScore >= 750` → `return "A"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:236` `creditScore >= 700` → `return "BBB"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:238` `creditScore >= 650` → `return "BB"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:240` `creditScore >= 600` → `return "B"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:242` `creditScore >= 550` → `return "CCC"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:244` `creditScore >= 500` → `return "CC"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:246` `creditScore >= 450` → `return "C"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:248` `else（前面条件均不满足）` → `return "D"`
  - [分支] `CreditAssessmentServiceImpl.determineRiskLevel:255` `creditScore >= 700` → `return "low"`
  - [分支] `CreditAssessmentServiceImpl.determineRiskLevel:257` `creditScore >= 600` → `return "medium"`
  - [分支] `CreditAssessmentServiceImpl.determineRiskLevel:259` `creditScore >= 500` → `return "high"`
  - [分支] `CreditAssessmentServiceImpl.determineRiskLevel:261` `else（前面条件均不满足）` → `return "very_high"`
  - [分支] `CreditAssessmentServiceImpl.buildAssessmentData:328` `userId != null` → `LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>(); appointmentWrapper.eq(Appointment::getUserId, userId)`
  - [分支] `CreditAssessmentServiceImpl.buildAssessmentData:340` `merchantId != null` → `LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>(); appointmentWrapper.eq(Appointment::getMerchantId, merchantId)`
  - [分支] `CreditAssessmentServiceImpl.isAssessmentValid:317` `assessment == null || assessment.getValidUntil() == null` → `return false`
- **异常触发条件**：
  - `CreditAssessmentController.getMyCreditScore:47` 错误返回：`return ResponseEntity.ok(ApiResponse.error(401, "未登录"));`
- **数据修改及副作用明细**：
  - `CreditAssessmentServiceImpl.assessUserCredit:67` → `CreditAssessmentMapper.insert` **INSERT** `credit_assessment`；字段：userId、creditScore、creditLevel、riskLevel、assessedAt、validUntil、assessmentData（CreditAssessmentServiceImpl.assessUserCredit 内变量 `assessment` 的 setter）
  - 安全上下文/登录态操作：CreditAssessmentController.getCurrentUserId:205 SecurityContextHolder.getContext().getAuthentication(); if (authentication != null && authentication.
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`CreditAssessmentMapper.selectLatestByUserId`→`credit_assessment`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 47 行）：`return ResponseEntity.ok(ApiResponse.error(401, "未登录"));`
  - Controller 返回（第 57 行）：`return ResponseEntity.ok(ApiResponse.success(assessment));`
  - 组装/转换：`CreditAssessmentServiceImpl.calculateMerchantCreditFactors` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId();
        if (userId == null) {
            return ResponseEntity.ok(ApiResponse.error(401, "未登录"));
        }

        CreditAssessment assessment = creditAssessmentService.findLatestByUserId(userId);
        if (assessment == null) {
            assessment = creditAssessmentService.assessUserCredit(userId);
        } else if (!creditAssessmentService.isAssessmentValid(assessment)) {
            assessment = creditAssessmentService.assessUserCredit(userId);
        }

        return ResponseEntity.ok(ApiResponse.success(assessment));
```

`CreditAssessmentServiceImpl.findLatestByUserId`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:97`；方法体共 1 行）：

```java
        return creditAssessmentMapper.selectLatestByUserId(userId);
```

`CreditAssessmentServiceImpl.assessUserCredit`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:53`；方法体共 15 行）：

```java
        int creditScore = calculateCreditScore(userId, null);
        String creditLevel = determineCreditLevel(creditScore);
        String riskLevel = determineRiskLevel(creditScore);

        CreditAssessment assessment = new CreditAssessment();
        assessment.setUserId(userId);
        assessment.setCreditScore(creditScore);
        assessment.setCreditLevel(creditLevel);
        assessment.setRiskLevel(riskLevel);
        assessment.setAssessedAt(LocalDateTime.now());
        assessment.setValidUntil(LocalDate.now().plusMonths(VALIDITY_MONTHS));
        assessment.setAssessmentData(buildAssessmentData(userId, null));

        creditAssessmentMapper.insert(assessment);
        return assessment;
```

`CreditAssessmentServiceImpl.isAssessmentValid`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:316`；方法体共 5 行）：

```java
        if (assessment == null || assessment.getValidUntil() == null) {
            return false;
        }
        return LocalDate.now().isBefore(assessment.getValidUntil()) ||
               LocalDate.now().isEqual(assessment.getValidUntil());
```

`CreditAssessmentServiceImpl.calculateCreditScore`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:142`；方法体共 11 行）：

```java
        int score = BASE_CREDIT_SCORE;

        if (userId != null) {
            score += calculateUserCreditFactors(userId);
        } else if (merchantId != null) {
            score += calculateMerchantCreditFactors(merchantId);
        }

        score = Math.max(MIN_CREDIT_SCORE, Math.min(MAX_CREDIT_SCORE, score));

        return score;
```

`CreditAssessmentServiceImpl.determineCreditLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:229`；方法体共 21 行）：

```java
        if (creditScore >= 850) {
            return "AAA";
        } else if (creditScore >= 800) {
            return "AA";
        } else if (creditScore >= 750) {
            return "A";
        } else if (creditScore >= 700) {
            return "BBB";
        } else if (creditScore >= 650) {
            return "BB";
        } else if (creditScore >= 600) {
            return "B";
        } else if (creditScore >= 550) {
            return "CCC";
        } else if (creditScore >= 500) {
            return "CC";
    // …（已截断，共 21 行，其余见源码）
```

`CreditAssessmentServiceImpl.determineRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:254`；方法体共 9 行）：

```java
        if (creditScore >= 700) {
            return "low";
        } else if (creditScore >= 600) {
            return "medium";
        } else if (creditScore >= 500) {
            return "high";
        } else {
            return "very_high";
        }
```

`CreditAssessmentServiceImpl.buildAssessmentData`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:324`；方法体共 29 行）：

```java
        StringBuilder data = new StringBuilder();
        data.append("{\"assessmentTime\":\"").append(LocalDateTime.now()).append("\"");

        if (userId != null) {
            LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
            appointmentWrapper.eq(Appointment::getUserId, userId);
            long totalAppointments = appointmentMapper.selectCount(appointmentWrapper);
            data.append(",\"totalAppointments\":").append(totalAppointments);

            LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
            orderWrapper.eq(ProductOrder::getUserId, userId);
            long totalOrders = productOrderMapper.selectCount(orderWrapper);
            data.append(",\"totalOrders\":").append(totalOrders);
        }

        if (merchantId != null) {
    // …（已截断，共 29 行，其余见源码）
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - CreditAssessmentController.getCurrentUserId:215 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 24. `POST /api/finance/credit/assess` — 执行信用评估：对用户或商家执行信用评估

- **接口标识**：`POST /api/finance/credit/assess`（Controller：`CreditAssessmentController.assessCredit`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:60`；方法头行 `62`）
- **模块/用途**：`finance`；执行信用评估：对用户或商家执行信用评估
- **返回类型**：`ResponseEntity<ApiResponse<CreditAssessment>>`

**主要调用链**

- `CreditAssessmentController.assessCredit`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:62`）
  - `UserMapper.selectById` **[READ]** 表 `user`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/UserMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `CreditAssessmentServiceImpl.assessUserCredit`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:53`）
    - `CreditAssessmentServiceImpl.calculateCreditScore`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:142`）
      - `CreditAssessmentServiceImpl.calculateUserCreditFactors`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:156`）
        - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：appointmentWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：completedWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：cancelledWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `ProductOrderMapper.selectCount` **[READ]** 表 `product_order`；条件：`Wrapper/条件对象：orderWrapper`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `ReviewMapper.selectCount` **[READ]** 表 `review`；条件：`Wrapper/条件对象：reviewWrapper`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `CreditAssessmentServiceImpl.calculateMerchantCreditFactors`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:192`）
        - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：appointmentWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：completedWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：reviewWrapper`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
        - `ProductOrderMapper.selectCount` **[READ]** 表 `product_order`；条件：`Wrapper/条件对象：orderWrapper`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `CreditAssessmentServiceImpl.determineCreditLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:229`）
    - `CreditAssessmentServiceImpl.determineRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:254`）
    - `CreditAssessmentServiceImpl.buildAssessmentData`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:324`）
      - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：appointmentWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ProductOrderMapper.selectCount` **[READ]** 表 `product_order`；条件：`Wrapper/条件对象：orderWrapper`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：appointmentWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ReviewMapper.selectCount` **[READ]** 表 `review`；条件：`Wrapper/条件对象：reviewWrapper`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `CreditAssessmentMapper.insert` **[INSERT]** 表 `credit_assessment`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:22`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantMapper.selectById` **[READ]** 表 `merchant`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/mapper/MerchantMapper.java:13`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `CreditAssessmentServiceImpl.assessMerchantCredit`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:73`）
    - `CreditAssessmentServiceImpl.calculateCreditScore`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:142`） — 已展开（见前）
    - `CreditAssessmentServiceImpl.determineCreditLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:229`） — 已展开（见前）
    - `CreditAssessmentServiceImpl.determineRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:254`） — 已展开（见前）
    - `CreditAssessmentServiceImpl.buildAssessmentData`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:324`） — 已展开（见前）
    - `CreditAssessmentMapper.insert` **[INSERT]** 表 `credit_assessment`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:22`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `credit_assessment`（`CreditAssessmentMapper.insert`，字段：userId、creditScore、creditLevel、riskLevel、assessedAt、validUntil、assessmentData）；`INSERT` `credit_assessment`（`CreditAssessmentMapper.insert`，字段：merchantId、creditScore、creditLevel、riskLevel、assessedAt、validUntil、assessmentData）
- **关联数据表**：`user`、`appointment`、`product_order`、`review`、`credit_assessment`、`merchant`
- **事务边界**：
  - `CreditAssessmentServiceImpl.assessUserCredit`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:53`）：@Transactional
  - `CreditAssessmentServiceImpl.assessMerchantCredit`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:73`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `credit_assessment`：写入字段 [userId、creditScore、creditLevel、riskLevel、assessedAt、validUntil、assessmentData]（CreditAssessmentServiceImpl.assessUserCredit 内变量 `assessment` 的 setter）；使用 `CreditAssessmentMapper.insert`；新增 `credit_assessment`：写入字段 [merchantId、creditScore、creditLevel、riskLevel、assessedAt、validUntil、assessmentData]（CreditAssessmentServiceImpl.assessMerchantCredit 内变量 `assessment` 的 setter）；使用 `CreditAssessmentMapper.insert`。
  - 拒绝/异常业务规则：当 `userId != null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "用户不存在"))`（CreditAssessmentController.assessCredit:67）；当 `user == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "用户不存在"))`（CreditAssessmentController.assessCredit:69）；当 `merchantId != null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "商家不存在"))`（CreditAssessmentController.assessCredit:73）；当 `merchant == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "商家不存在"))`（CreditAssessmentController.assessCredit:75）；当 `else（前面条件均不满足）` 时 → `return ResponseEntity.ok(ApiResponse.error(400, "请提供用户ID或商家ID"))`（CreditAssessmentController.assessCredit:79）。
- **关键分支条件**：
  - [拒绝/异常] `CreditAssessmentController.assessCredit:67` `userId != null` → `return ResponseEntity.ok(ApiResponse.error(404, "用户不存在"))`
  - [拒绝/异常] `CreditAssessmentController.assessCredit:69` `user == null` → `return ResponseEntity.ok(ApiResponse.error(404, "用户不存在"))`
  - [拒绝/异常] `CreditAssessmentController.assessCredit:73` `merchantId != null` → `return ResponseEntity.ok(ApiResponse.error(404, "商家不存在"))`
  - [拒绝/异常] `CreditAssessmentController.assessCredit:75` `merchant == null` → `return ResponseEntity.ok(ApiResponse.error(404, "商家不存在"))`
  - [分支] `CreditAssessmentController.assessCredit:79` `else（前面条件均不满足）` → `return ResponseEntity.ok(ApiResponse.error(400, "请提供用户ID或商家ID"))`
  - [分支] `CreditAssessmentServiceImpl.calculateCreditScore:145` `userId != null` → `score += calculateUserCreditFactors(userId)`
  - [分支] `CreditAssessmentServiceImpl.calculateCreditScore:147` `merchantId != null` → `score += calculateMerchantCreditFactors(merchantId)`
  - [分支] `CreditAssessmentServiceImpl.calculateUserCreditFactors:168` `totalAppointments > 0` → `double completionRate = (double) completedAppointments / totalAppointments; scoreAdjustment += (int) (completionRate * 50)`
  - [分支] `CreditAssessmentServiceImpl.calculateMerchantCreditFactors:204` `totalAppointments > 0` → `double completionRate = (double) completedAppointments / totalAppointments; scoreAdjustment += (int) (completionRate * 60)`
  - [分支] `CreditAssessmentServiceImpl.calculateMerchantCreditFactors:212` `!reviews.isEmpty()` → `double avgRating = reviews.stream(); .mapToInt(Review::getRating)`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:230` `creditScore >= 850` → `return "AAA"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:232` `creditScore >= 800` → `return "AA"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:234` `creditScore >= 750` → `return "A"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:236` `creditScore >= 700` → `return "BBB"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:238` `creditScore >= 650` → `return "BB"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:240` `creditScore >= 600` → `return "B"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:242` `creditScore >= 550` → `return "CCC"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:244` `creditScore >= 500` → `return "CC"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:246` `creditScore >= 450` → `return "C"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:248` `else（前面条件均不满足）` → `return "D"`
  - [分支] `CreditAssessmentServiceImpl.determineRiskLevel:255` `creditScore >= 700` → `return "low"`
  - [分支] `CreditAssessmentServiceImpl.determineRiskLevel:257` `creditScore >= 600` → `return "medium"`
  - [分支] `CreditAssessmentServiceImpl.determineRiskLevel:259` `creditScore >= 500` → `return "high"`
  - [分支] `CreditAssessmentServiceImpl.determineRiskLevel:261` `else（前面条件均不满足）` → `return "very_high"`
  - [分支] `CreditAssessmentServiceImpl.buildAssessmentData:328` `userId != null` → `LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>(); appointmentWrapper.eq(Appointment::getUserId, userId)`
  - [分支] `CreditAssessmentServiceImpl.buildAssessmentData:340` `merchantId != null` → `LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>(); appointmentWrapper.eq(Appointment::getMerchantId, merchantId)`
- **异常触发条件**：
  - `CreditAssessmentController.assessCredit:70` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "用户不存在"));`
  - `CreditAssessmentController.assessCredit:76` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "商家不存在"));`
  - `CreditAssessmentController.assessCredit:80` 错误返回：`return ResponseEntity.ok(ApiResponse.error(400, "请提供用户ID或商家ID"));`
- **数据修改及副作用明细**：
  - `CreditAssessmentServiceImpl.assessUserCredit:67` → `CreditAssessmentMapper.insert` **INSERT** `credit_assessment`；字段：userId、creditScore、creditLevel、riskLevel、assessedAt、validUntil、assessmentData（CreditAssessmentServiceImpl.assessUserCredit 内变量 `assessment` 的 setter）
  - `CreditAssessmentServiceImpl.assessMerchantCredit:87` → `CreditAssessmentMapper.insert` **INSERT** `credit_assessment`；字段：merchantId、creditScore、creditLevel、riskLevel、assessedAt、validUntil、assessmentData（CreditAssessmentServiceImpl.assessMerchantCredit 内变量 `assessment` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 70 行）：`return ResponseEntity.ok(ApiResponse.error(404, "用户不存在"));`
  - Controller 返回（第 76 行）：`return ResponseEntity.ok(ApiResponse.error(404, "商家不存在"));`
  - Controller 返回（第 80 行）：`return ResponseEntity.ok(ApiResponse.error(400, "请提供用户ID或商家ID"));`
  - Controller 返回（第 83 行）：`return ResponseEntity.ok(ApiResponse.success("信用评估完成", assessment));`
  - 组装/转换：`CreditAssessmentServiceImpl.calculateMerchantCreditFactors` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        CreditAssessment assessment;
        if (userId != null) {
            User user = userMapper.selectById(userId);
            if (user == null) {
                return ResponseEntity.ok(ApiResponse.error(404, "用户不存在"));
            }
            assessment = creditAssessmentService.assessUserCredit(userId);
        } else if (merchantId != null) {
            Merchant merchant = merchantMapper.selectById(merchantId);
            if (merchant == null) {
                return ResponseEntity.ok(ApiResponse.error(404, "商家不存在"));
            }
            assessment = creditAssessmentService.assessMerchantCredit(merchantId);
        } else {
            return ResponseEntity.ok(ApiResponse.error(400, "请提供用户ID或商家ID"));
        }

        return ResponseEntity.ok(ApiResponse.success("信用评估完成", assessment));
```

`CreditAssessmentServiceImpl.assessUserCredit`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:53`；方法体共 15 行）：

```java
        int creditScore = calculateCreditScore(userId, null);
        String creditLevel = determineCreditLevel(creditScore);
        String riskLevel = determineRiskLevel(creditScore);

        CreditAssessment assessment = new CreditAssessment();
        assessment.setUserId(userId);
        assessment.setCreditScore(creditScore);
        assessment.setCreditLevel(creditLevel);
        assessment.setRiskLevel(riskLevel);
        assessment.setAssessedAt(LocalDateTime.now());
        assessment.setValidUntil(LocalDate.now().plusMonths(VALIDITY_MONTHS));
        assessment.setAssessmentData(buildAssessmentData(userId, null));

        creditAssessmentMapper.insert(assessment);
        return assessment;
```

`CreditAssessmentServiceImpl.assessMerchantCredit`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:73`；方法体共 15 行）：

```java
        int creditScore = calculateCreditScore(null, merchantId);
        String creditLevel = determineCreditLevel(creditScore);
        String riskLevel = determineRiskLevel(creditScore);

        CreditAssessment assessment = new CreditAssessment();
        assessment.setMerchantId(merchantId);
        assessment.setCreditScore(creditScore);
        assessment.setCreditLevel(creditLevel);
        assessment.setRiskLevel(riskLevel);
        assessment.setAssessedAt(LocalDateTime.now());
        assessment.setValidUntil(LocalDate.now().plusMonths(VALIDITY_MONTHS));
        assessment.setAssessmentData(buildAssessmentData(null, merchantId));

        creditAssessmentMapper.insert(assessment);
        return assessment;
```

`CreditAssessmentServiceImpl.calculateCreditScore`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:142`；方法体共 11 行）：

```java
        int score = BASE_CREDIT_SCORE;

        if (userId != null) {
            score += calculateUserCreditFactors(userId);
        } else if (merchantId != null) {
            score += calculateMerchantCreditFactors(merchantId);
        }

        score = Math.max(MIN_CREDIT_SCORE, Math.min(MAX_CREDIT_SCORE, score));

        return score;
```

`CreditAssessmentServiceImpl.determineCreditLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:229`；方法体共 21 行）：

```java
        if (creditScore >= 850) {
            return "AAA";
        } else if (creditScore >= 800) {
            return "AA";
        } else if (creditScore >= 750) {
            return "A";
        } else if (creditScore >= 700) {
            return "BBB";
        } else if (creditScore >= 650) {
            return "BB";
        } else if (creditScore >= 600) {
            return "B";
        } else if (creditScore >= 550) {
            return "CCC";
        } else if (creditScore >= 500) {
            return "CC";
    // …（已截断，共 21 行，其余见源码）
```

`CreditAssessmentServiceImpl.determineRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:254`；方法体共 9 行）：

```java
        if (creditScore >= 700) {
            return "low";
        } else if (creditScore >= 600) {
            return "medium";
        } else if (creditScore >= 500) {
            return "high";
        } else {
            return "very_high";
        }
```

`CreditAssessmentServiceImpl.buildAssessmentData`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:324`；方法体共 29 行）：

```java
        StringBuilder data = new StringBuilder();
        data.append("{\"assessmentTime\":\"").append(LocalDateTime.now()).append("\"");

        if (userId != null) {
            LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
            appointmentWrapper.eq(Appointment::getUserId, userId);
            long totalAppointments = appointmentMapper.selectCount(appointmentWrapper);
            data.append(",\"totalAppointments\":").append(totalAppointments);

            LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
            orderWrapper.eq(ProductOrder::getUserId, userId);
            long totalOrders = productOrderMapper.selectCount(orderWrapper);
            data.append(",\"totalOrders\":").append(totalOrders);
        }

        if (merchantId != null) {
    // …（已截断，共 29 行，其余见源码）
```

`CreditAssessmentServiceImpl.calculateUserCreditFactors`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:156`；方法体共 33 行）：

```java
        int scoreAdjustment = 0;

        LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(Appointment::getUserId, userId);
        long totalAppointments = appointmentMapper.selectCount(appointmentWrapper);
        scoreAdjustment += Math.min(50, (int) (totalAppointments * 2));

        LambdaQueryWrapper<Appointment> completedWrapper = new LambdaQueryWrapper<>();
        completedWrapper.eq(Appointment::getUserId, userId)
                       .eq(Appointment::getStatus, "completed");
        long completedAppointments = appointmentMapper.selectCount(completedWrapper);
        if (totalAppointments > 0) {
            double completionRate = (double) completedAppointments / totalAppointments;
            scoreAdjustment += (int) (completionRate * 50);
        }

    // …（已截断，共 33 行，其余见源码）
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 25. `GET /api/finance/credit/{id}` — 查询信用评估详情：根据ID查询信用评估记录

- **接口标识**：`GET /api/finance/credit/{id}`（Controller：`CreditAssessmentController.getAssessmentById`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:86`；方法头行 `88`）
- **模块/用途**：`finance`；查询信用评估详情：根据ID查询信用评估记录
- **返回类型**：`ResponseEntity<ApiResponse<CreditAssessment>>`

**主要调用链**

- `CreditAssessmentController.getAssessmentById`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:88`）
  - `CreditAssessmentServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:92`）
    - `CreditAssessmentMapper.selectById` **[READ]** 表 `credit_assessment`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:22`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`credit_assessment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`CreditAssessmentMapper.selectById` 查 `credit_assessment`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `assessment == null` 时 → `return ResponseEntity.ok(ApiResponse.error(404, "评估记录不存在"))`（CreditAssessmentController.getAssessmentById:91）。
- **关键分支条件**：
  - [拒绝/异常] `CreditAssessmentController.getAssessmentById:91` `assessment == null` → `return ResponseEntity.ok(ApiResponse.error(404, "评估记录不存在"))`
- **异常触发条件**：
  - `CreditAssessmentController.getAssessmentById:92` 错误返回：`return ResponseEntity.ok(ApiResponse.error(404, "评估记录不存在"));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 92 行）：`return ResponseEntity.ok(ApiResponse.error(404, "评估记录不存在"));`
  - Controller 返回（第 94 行）：`return ResponseEntity.ok(ApiResponse.success(assessment));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        CreditAssessment assessment = creditAssessmentService.findById(id);
        if (assessment == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "评估记录不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(assessment));
```

`CreditAssessmentServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:92`；方法体共 1 行）：

```java
        return creditAssessmentMapper.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 26. `GET /api/finance/credit/user/{userId}` — 查询用户信用评估记录：查询指定用户的所有信用评估记录

- **接口标识**：`GET /api/finance/credit/user/{userId}`（Controller：`CreditAssessmentController.getUserAssessments`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:97`；方法头行 `100`）
- **模块/用途**：`finance`；查询用户信用评估记录：查询指定用户的所有信用评估记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CreditAssessment>>>`

**主要调用链**

- `CreditAssessmentController.getUserAssessments`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:100`）
  - `CreditAssessmentServiceImpl.findAllByUserId`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:107`）
    - `CreditAssessmentMapper.selectAllByUserId` **[READ]** 表 `credit_assessment`；条件：`WHERE user_id = #{userId} ORDER BY assessed_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:34`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:34 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`credit_assessment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal.id")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CreditAssessmentMapper.selectAllByUserId` 查 `credit_assessment`：WHERE user_id = #{userId} ORDER BY assessed_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 103 行）：`return ResponseEntity.ok(ApiResponse.success(assessments));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CreditAssessment> assessments = creditAssessmentService.findAllByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(assessments));
```

`CreditAssessmentServiceImpl.findAllByUserId`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:107`；方法体共 1 行）：

```java
        return creditAssessmentMapper.selectAllByUserId(userId);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 27. `GET /api/finance/credit/merchant/{merchantId}` — 查询商家信用评估记录：查询指定商家的所有信用评估记录

- **接口标识**：`GET /api/finance/credit/merchant/{merchantId}`（Controller：`CreditAssessmentController.getMerchantAssessments`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:106`；方法头行 `108`）
- **模块/用途**：`finance`；查询商家信用评估记录：查询指定商家的所有信用评估记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CreditAssessment>>>`

**主要调用链**

- `CreditAssessmentController.getMerchantAssessments`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:108`）
  - `CreditAssessmentServiceImpl.findAllByMerchantId`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:112`）
    - `CreditAssessmentMapper.selectAllByMerchantId` **[READ]** 表 `credit_assessment`；条件：`WHERE merchant_id = #{merchantId} ORDER BY assessed_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:40`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:40 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`credit_assessment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`CreditAssessmentMapper.selectAllByMerchantId` 查 `credit_assessment`：WHERE merchant_id = #{merchantId} ORDER BY assessed_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 111 行）：`return ResponseEntity.ok(ApiResponse.success(assessments));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CreditAssessment> assessments = creditAssessmentService.findAllByMerchantId(merchantId);
        return ResponseEntity.ok(ApiResponse.success(assessments));
```

`CreditAssessmentServiceImpl.findAllByMerchantId`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:112`；方法体共 1 行）：

```java
        return creditAssessmentMapper.selectAllByMerchantId(merchantId);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 28. `GET /api/finance/credit/level/{creditLevel}` — 按信用等级查询：查询指定信用等级的评估记录

- **接口标识**：`GET /api/finance/credit/level/{creditLevel}`（Controller：`CreditAssessmentController.getByCreditLevel`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:114`；方法头行 `117`）
- **模块/用途**：`finance`；按信用等级查询：查询指定信用等级的评估记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CreditAssessment>>>`

**主要调用链**

- `CreditAssessmentController.getByCreditLevel`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:117`）
  - `CreditAssessmentServiceImpl.findByCreditLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:117`）
    - `CreditAssessmentMapper.selectByCreditLevel` **[READ]** 表 `credit_assessment`；条件：`WHERE credit_level = #{creditLevel} ORDER BY assessed_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:46`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:46 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`credit_assessment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CreditAssessmentMapper.selectByCreditLevel` 查 `credit_assessment`：WHERE credit_level = #{creditLevel} ORDER BY assessed_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 120 行）：`return ResponseEntity.ok(ApiResponse.success(assessments));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CreditAssessment> assessments = creditAssessmentService.findByCreditLevel(creditLevel);
        return ResponseEntity.ok(ApiResponse.success(assessments));
```

`CreditAssessmentServiceImpl.findByCreditLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:117`；方法体共 1 行）：

```java
        return creditAssessmentMapper.selectByCreditLevel(creditLevel);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 29. `GET /api/finance/credit/risk/{riskLevel}` — 按风险等级查询：查询指定风险等级的评估记录

- **接口标识**：`GET /api/finance/credit/risk/{riskLevel}`（Controller：`CreditAssessmentController.getByRiskLevel`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:123`；方法头行 `126`）
- **模块/用途**：`finance`；按风险等级查询：查询指定风险等级的评估记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CreditAssessment>>>`

**主要调用链**

- `CreditAssessmentController.getByRiskLevel`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:126`）
  - `CreditAssessmentServiceImpl.findByRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:122`）
    - `CreditAssessmentMapper.selectByRiskLevel` **[READ]** 表 `credit_assessment`；条件：`WHERE risk_level = #{riskLevel} ORDER BY assessed_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:52`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:52 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`credit_assessment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CreditAssessmentMapper.selectByRiskLevel` 查 `credit_assessment`：WHERE risk_level = #{riskLevel} ORDER BY assessed_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 129 行）：`return ResponseEntity.ok(ApiResponse.success(assessments));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CreditAssessment> assessments = creditAssessmentService.findByRiskLevel(riskLevel);
        return ResponseEntity.ok(ApiResponse.success(assessments));
```

`CreditAssessmentServiceImpl.findByRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:122`；方法体共 1 行）：

```java
        return creditAssessmentMapper.selectByRiskLevel(riskLevel);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 30. `GET /api/finance/credit/time-range` — 按时间范围查询：查询指定时间范围内的评估记录

- **接口标识**：`GET /api/finance/credit/time-range`（Controller：`CreditAssessmentController.getByTimeRange`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:132`；方法头行 `135`）
- **模块/用途**：`finance`；按时间范围查询：查询指定时间范围内的评估记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CreditAssessment>>>`

**主要调用链**

- `CreditAssessmentController.getByTimeRange`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:135`）
  - `CreditAssessmentServiceImpl.findByTimeRange`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:127`）
    - `CreditAssessmentMapper.selectByTimeRange` **[READ]** 表 `credit_assessment`；条件：`WHERE assessed_at BETWEEN #{startTime} AND #{endTime} ORDER BY assessed_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:58`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:58 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`credit_assessment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CreditAssessmentMapper.selectByTimeRange` 查 `credit_assessment`：WHERE assessed_at BETWEEN #{startTime} AND #{endTime} ORDER BY assessed_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 139 行）：`return ResponseEntity.ok(ApiResponse.success(assessments));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CreditAssessment> assessments = creditAssessmentService.findByTimeRange(startTime, endTime);
        return ResponseEntity.ok(ApiResponse.success(assessments));
```

`CreditAssessmentServiceImpl.findByTimeRange`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:127`；方法体共 1 行）：

```java
        return creditAssessmentMapper.selectByTimeRange(startTime, endTime);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 31. `GET /api/finance/credit/score-below/{score}` — 查询低分记录：查询信用评分低于指定值的记录

- **接口标识**：`GET /api/finance/credit/score-below/{score}`（Controller：`CreditAssessmentController.getByScoreBelow`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:142`；方法头行 `145`）
- **模块/用途**：`finance`；查询低分记录：查询信用评分低于指定值的记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CreditAssessment>>>`

**主要调用链**

- `CreditAssessmentController.getByScoreBelow`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:145`）
  - `CreditAssessmentServiceImpl.findByScoreBelow`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:132`）
    - `CreditAssessmentMapper.selectByScoreBelow` **[READ]** 表 `credit_assessment`；条件：`WHERE credit_score < #{score} ORDER BY credit_score ASC`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:76`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:76 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`credit_assessment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CreditAssessmentMapper.selectByScoreBelow` 查 `credit_assessment`：WHERE credit_score < #{score} ORDER BY credit_score ASC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 148 行）：`return ResponseEntity.ok(ApiResponse.success(assessments));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CreditAssessment> assessments = creditAssessmentService.findByScoreBelow(score);
        return ResponseEntity.ok(ApiResponse.success(assessments));
```

`CreditAssessmentServiceImpl.findByScoreBelow`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:132`；方法体共 1 行）：

```java
        return creditAssessmentMapper.selectByScoreBelow(score);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 32. `GET /api/finance/credit/score-range` — 按评分范围查询：查询信用评分在指定范围内的记录

- **接口标识**：`GET /api/finance/credit/score-range`（Controller：`CreditAssessmentController.getByScoreRange`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:151`；方法头行 `154`）
- **模块/用途**：`finance`；按评分范围查询：查询信用评分在指定范围内的记录
- **返回类型**：`ResponseEntity<ApiResponse<List<CreditAssessment>>>`

**主要调用链**

- `CreditAssessmentController.getByScoreRange`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:154`）
  - `CreditAssessmentServiceImpl.findByScoreRange`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:137`）
    - `CreditAssessmentMapper.selectByScoreRange` **[READ]** 表 `credit_assessment`；条件：`WHERE credit_score BETWEEN #{minScore} AND #{maxScore} ORDER BY credit_score DESC`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:82`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:82 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`credit_assessment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CreditAssessmentMapper.selectByScoreRange` 查 `credit_assessment`：WHERE credit_score BETWEEN #{minScore} AND #{maxScore} ORDER BY credit_score DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 158 行）：`return ResponseEntity.ok(ApiResponse.success(assessments));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<CreditAssessment> assessments = creditAssessmentService.findByScoreRange(minScore, maxScore);
        return ResponseEntity.ok(ApiResponse.success(assessments));
```

`CreditAssessmentServiceImpl.findByScoreRange`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:137`；方法体共 1 行）：

```java
        return creditAssessmentMapper.selectByScoreRange(minScore, maxScore);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 33. `GET /api/finance/credit/statistics` — 信用评估统计：获取信用评估统计数据

- **接口标识**：`GET /api/finance/credit/statistics`（Controller：`CreditAssessmentController.getStatistics`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:161`；方法头行 `164`）
- **模块/用途**：`finance`；信用评估统计：获取信用评估统计数据
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `CreditAssessmentController.getStatistics`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:164`）
  - `CreditAssessmentServiceImpl.getCreditStatistics`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:267`）
    - `CreditAssessmentMapper.countByCreditLevel` **[READ]** 表 `credit_assessment`；条件：`WHERE credit_level = #{creditLevel}`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:64`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:64 (@Select)
    - `CreditAssessmentMapper.countByRiskLevel` **[READ]** 表 `credit_assessment`；条件：`WHERE risk_level = #{riskLevel}`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:70`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:70 (@Select)
    - `CreditAssessmentMapper.selectList` **[READ]** 表 `credit_assessment`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:22`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`credit_assessment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 真实查询条件：`CreditAssessmentMapper.countByCreditLevel` 查 `credit_assessment`：WHERE credit_level = #{creditLevel}；`CreditAssessmentMapper.countByRiskLevel` 查 `credit_assessment`：WHERE risk_level = #{riskLevel}；`CreditAssessmentMapper.selectList` 查 `credit_assessment`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 处理分支规则：当 `!allAssessments.isEmpty()` 时 → `statistics.put("averageScore", BigDecimal.valueOf(avgScore).setScale(2, RoundingMode.HALF_UP))`（CreditAssessmentServiceImpl.getCreditStatistics:285）。
- **关键分支条件**：
  - [分支] `CreditAssessmentServiceImpl.getCreditStatistics:285` `!allAssessments.isEmpty()` → `statistics.put("averageScore", BigDecimal.valueOf(avgScore).setScale(2, RoundingMode.HALF_UP))`
  - [分支] `CreditAssessmentServiceImpl.getCreditStatistics:292` `else（前面条件均不满足）` → `statistics.put("averageScore", BigDecimal.ZERO); statistics.put("totalAssessments", 0)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 166 行）：`return ResponseEntity.ok(ApiResponse.success(statistics));`
  - 组装/转换：`CreditAssessmentServiceImpl.getCreditStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        Map<String, Object> statistics = creditAssessmentService.getCreditStatistics();
        return ResponseEntity.ok(ApiResponse.success(statistics));
```

`CreditAssessmentServiceImpl.getCreditStatistics`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:267`；方法体共 30 行）：

```java
        Map<String, Object> statistics = new HashMap<>();

        String[] creditLevels = {"AAA", "AA", "A", "BBB", "BB", "B", "CCC", "CC", "C", "D"};
        Map<String, Integer> levelCounts = new HashMap<>();
        for (String level : creditLevels) {
            levelCounts.put(level, creditAssessmentMapper.countByCreditLevel(level));
        }
        statistics.put("levelCounts", levelCounts);

        String[] riskLevels = {"low", "medium", "high", "very_high"};
        Map<String, Integer> riskCounts = new HashMap<>();
        for (String risk : riskLevels) {
            riskCounts.put(risk, creditAssessmentMapper.countByRiskLevel(risk));
        }
        statistics.put("riskCounts", riskCounts);

    // …（已截断，共 30 行，其余见源码）
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 34. `GET /api/finance/credit/calculate-score` — 计算信用评分：计算用户或商家的信用评分（不保存记录）

- **接口标识**：`GET /api/finance/credit/calculate-score`（Controller：`CreditAssessmentController.calculateScore`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:169`；方法头行 `171`）
- **模块/用途**：`finance`；计算信用评分：计算用户或商家的信用评分（不保存记录）
- **返回类型**：`ResponseEntity<ApiResponse<Integer>>`

**主要调用链**

- `CreditAssessmentController.calculateScore`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:171`）
  - `CreditAssessmentServiceImpl.calculateCreditScore`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:142`）
    - `CreditAssessmentServiceImpl.calculateUserCreditFactors`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:156`）
      - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：appointmentWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：completedWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：cancelledWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ProductOrderMapper.selectCount` **[READ]** 表 `product_order`；条件：`Wrapper/条件对象：orderWrapper`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ReviewMapper.selectCount` **[READ]** 表 `review`；条件：`Wrapper/条件对象：reviewWrapper`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `CreditAssessmentServiceImpl.calculateMerchantCreditFactors`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:192`）
      - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：appointmentWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `AppointmentMapper.selectCount` **[READ]** 表 `appointment`；条件：`Wrapper/条件对象：completedWrapper`（来源 `src/main/java/com/petshop/mapper/AppointmentMapper.java:20`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ReviewMapper.selectList` **[READ]** 表 `review`；条件：`Wrapper/条件对象：reviewWrapper`（来源 `src/main/java/com/petshop/mapper/ReviewMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `ProductOrderMapper.selectCount` **[READ]** 表 `product_order`；条件：`Wrapper/条件对象：orderWrapper`（来源 `src/main/java/com/petshop/mapper/ProductOrderMapper.java:17`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`appointment`、`product_order`、`review`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`AppointmentMapper.selectCount` 查 `appointment`：Wrapper/条件对象：appointmentWrapper；Wrapper: appointmentWrapper..eq(Appointment::getUserId, userId)；`AppointmentMapper.selectCount` 查 `appointment`：Wrapper/条件对象：completedWrapper；Wrapper: completedWrapper..eq(Appointment::getUserId, userId)；`AppointmentMapper.selectCount` 查 `appointment`：Wrapper/条件对象：cancelledWrapper；Wrapper: cancelledWrapper..eq(Appointment::getUserId, userId)；`ProductOrderMapper.selectCount` 查 `product_order`：Wrapper/条件对象：orderWrapper；Wrapper: orderWrapper..eq(ProductOrder::getUserId, userId)；`ReviewMapper.selectCount` 查 `review`：Wrapper/条件对象：reviewWrapper；Wrapper: reviewWrapper..eq(Review::getUserId, userId)；`AppointmentMapper.selectCount` 查 `appointment`：Wrapper/条件对象：appointmentWrapper；Wrapper: appointmentWrapper..eq(Appointment::getMerchantId, merchantId)；`AppointmentMapper.selectCount` 查 `appointment`：Wrapper/条件对象：completedWrapper；Wrapper: completedWrapper..eq(Appointment::getMerchantId, merchantId)；`ReviewMapper.selectList` 查 `review`：Wrapper/条件对象：reviewWrapper；Wrapper: reviewWrapper..eq(Review::getMerchantId, merchantId)；`ProductOrderMapper.selectCount` 查 `product_order`：Wrapper/条件对象：orderWrapper；Wrapper: orderWrapper..eq(ProductOrder::getMerchantId, merchantId)。
- **关键分支条件**：
  - [分支] `CreditAssessmentServiceImpl.calculateCreditScore:145` `userId != null` → `score += calculateUserCreditFactors(userId)`
  - [分支] `CreditAssessmentServiceImpl.calculateCreditScore:147` `merchantId != null` → `score += calculateMerchantCreditFactors(merchantId)`
  - [分支] `CreditAssessmentServiceImpl.calculateUserCreditFactors:168` `totalAppointments > 0` → `double completionRate = (double) completedAppointments / totalAppointments; scoreAdjustment += (int) (completionRate * 50)`
  - [分支] `CreditAssessmentServiceImpl.calculateMerchantCreditFactors:204` `totalAppointments > 0` → `double completionRate = (double) completedAppointments / totalAppointments; scoreAdjustment += (int) (completionRate * 60)`
  - [分支] `CreditAssessmentServiceImpl.calculateMerchantCreditFactors:212` `!reviews.isEmpty()` → `double avgRating = reviews.stream(); .mapToInt(Review::getRating)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 175 行）：`return ResponseEntity.ok(ApiResponse.success(score));`
  - 组装/转换：`CreditAssessmentServiceImpl.calculateMerchantCreditFactors` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        int score = creditAssessmentService.calculateCreditScore(userId, merchantId);
        return ResponseEntity.ok(ApiResponse.success(score));
```

`CreditAssessmentServiceImpl.calculateCreditScore`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:142`；方法体共 11 行）：

```java
        int score = BASE_CREDIT_SCORE;

        if (userId != null) {
            score += calculateUserCreditFactors(userId);
        } else if (merchantId != null) {
            score += calculateMerchantCreditFactors(merchantId);
        }

        score = Math.max(MIN_CREDIT_SCORE, Math.min(MAX_CREDIT_SCORE, score));

        return score;
```

`CreditAssessmentServiceImpl.calculateUserCreditFactors`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:156`；方法体共 33 行）：

```java
        int scoreAdjustment = 0;

        LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(Appointment::getUserId, userId);
        long totalAppointments = appointmentMapper.selectCount(appointmentWrapper);
        scoreAdjustment += Math.min(50, (int) (totalAppointments * 2));

        LambdaQueryWrapper<Appointment> completedWrapper = new LambdaQueryWrapper<>();
        completedWrapper.eq(Appointment::getUserId, userId)
                       .eq(Appointment::getStatus, "completed");
        long completedAppointments = appointmentMapper.selectCount(completedWrapper);
        if (totalAppointments > 0) {
            double completionRate = (double) completedAppointments / totalAppointments;
            scoreAdjustment += (int) (completionRate * 50);
        }

    // …（已截断，共 33 行，其余见源码）
```

`CreditAssessmentServiceImpl.calculateMerchantCreditFactors`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:192`；方法体共 33 行）：

```java
        int scoreAdjustment = 0;

        LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(Appointment::getMerchantId, merchantId);
        long totalAppointments = appointmentMapper.selectCount(appointmentWrapper);
        scoreAdjustment += Math.min(50, (int) (totalAppointments * 1));

        LambdaQueryWrapper<Appointment> completedWrapper = new LambdaQueryWrapper<>();
        completedWrapper.eq(Appointment::getMerchantId, merchantId)
                       .eq(Appointment::getStatus, "completed");
        long completedAppointments = appointmentMapper.selectCount(completedWrapper);
        if (totalAppointments > 0) {
            double completionRate = (double) completedAppointments / totalAppointments;
            scoreAdjustment += (int) (completionRate * 60);
        }

    // …（已截断，共 33 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 35. `GET /api/finance/credit/level-info` — 信用等级信息：获取信用等级评定信息

- **接口标识**：`GET /api/finance/credit/level-info`（Controller：`CreditAssessmentController.getLevelInfo`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:178`；方法头行 `180`）
- **模块/用途**：`finance`；信用等级信息：获取信用等级评定信息
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `CreditAssessmentController.getLevelInfo`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:180`）
  - `CreditAssessmentServiceImpl.determineCreditLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:229`）
  - `CreditAssessmentServiceImpl.determineRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:254`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:230` `creditScore >= 850` → `return "AAA"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:232` `creditScore >= 800` → `return "AA"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:234` `creditScore >= 750` → `return "A"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:236` `creditScore >= 700` → `return "BBB"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:238` `creditScore >= 650` → `return "BB"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:240` `creditScore >= 600` → `return "B"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:242` `creditScore >= 550` → `return "CCC"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:244` `creditScore >= 500` → `return "CC"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:246` `creditScore >= 450` → `return "C"`
  - [分支] `CreditAssessmentServiceImpl.determineCreditLevel:248` `else（前面条件均不满足）` → `return "D"`
  - [分支] `CreditAssessmentServiceImpl.determineRiskLevel:255` `creditScore >= 700` → `return "low"`
  - [分支] `CreditAssessmentServiceImpl.determineRiskLevel:257` `creditScore >= 600` → `return "medium"`
  - [分支] `CreditAssessmentServiceImpl.determineRiskLevel:259` `creditScore >= 500` → `return "high"`
  - [分支] `CreditAssessmentServiceImpl.determineRiskLevel:261` `else（前面条件均不满足）` → `return "very_high"`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 191 行）：`return ResponseEntity.ok(ApiResponse.success(info));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        String creditLevel = creditAssessmentService.determineCreditLevel(score);
        String riskLevel = creditAssessmentService.determineRiskLevel(score);

        Map<String, Object> info = Map.of(
                "creditScore", score,
                "creditLevel", creditLevel,
                "riskLevel", riskLevel
        );

        return ResponseEntity.ok(ApiResponse.success(info));
```

`CreditAssessmentServiceImpl.determineCreditLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:229`；方法体共 21 行）：

```java
        if (creditScore >= 850) {
            return "AAA";
        } else if (creditScore >= 800) {
            return "AA";
        } else if (creditScore >= 750) {
            return "A";
        } else if (creditScore >= 700) {
            return "BBB";
        } else if (creditScore >= 650) {
            return "BB";
        } else if (creditScore >= 600) {
            return "B";
        } else if (creditScore >= 550) {
            return "CCC";
        } else if (creditScore >= 500) {
            return "CC";
    // …（已截断，共 21 行，其余见源码）
```

`CreditAssessmentServiceImpl.determineRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:254`；方法体共 9 行）：

```java
        if (creditScore >= 700) {
            return "low";
        } else if (creditScore >= 600) {
            return "medium";
        } else if (creditScore >= 500) {
            return "high";
        } else {
            return "very_high";
        }
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 36. `DELETE /api/finance/credit/{id}` — 删除评估记录：删除指定的信用评估记录

- **接口标识**：`DELETE /api/finance/credit/{id}`（Controller：`CreditAssessmentController.deleteAssessment`，`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:194`；方法头行 `197`）
- **模块/用途**：`finance`；删除评估记录：删除指定的信用评估记录
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `CreditAssessmentController.deleteAssessment`（`src/main/java/com/petshop/finance/controller/CreditAssessmentController.java:197`）
  - `CreditAssessmentServiceImpl.delete`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:311`）
    - `CreditAssessmentMapper.deleteById` **[DELETE]** 表 `credit_assessment`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:22`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `credit_assessment`（`CreditAssessmentMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`credit_assessment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：@PreAuthorize("hasRole('ADMIN')")；未标注 Bean Validation 校验注解。
  - 写入/修改规则：删除 `credit_assessment`：物理删除（未发现 @TableLogic）；`CreditAssessmentMapper.deleteById`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - `CreditAssessmentServiceImpl.delete:312` → `CreditAssessmentMapper.deleteById` **DELETE** `credit_assessment`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 200 行）：`return ResponseEntity.ok(ApiResponse.success(true, "删除成功"));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        creditAssessmentService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(true, "删除成功"));
```

`CreditAssessmentServiceImpl.delete`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:311`；方法体共 1 行）：

```java
        creditAssessmentMapper.deleteById(id);
```

- **尚未确认的问题**：
  - 写操作未发现 @Transactional 边界：Mapper 操作是否自动提交或由外层事务/切面包裹待确认

### 37. `POST /api/finance/installment/callback/payment` — 还款回调：接收分期平台还款状态回调

- **接口标识**：`POST /api/finance/installment/callback/payment`（Controller：`InstallmentCallbackController.paymentCallback`，`src/main/java/com/petshop/finance/controller/InstallmentCallbackController.java:17`；方法头行 `19`）
- **模块/用途**：`finance`；还款回调：接收分期平台还款状态回调
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InstallmentCallbackController.paymentCallback`（`src/main/java/com/petshop/finance/controller/InstallmentCallbackController.java:19`）
  - `InstallmentCallbackController.verifySign`（`src/main/java/com/petshop/finance/controller/InstallmentCallbackController.java:98`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!verifySign(request.getSign())` 时 → `return ApiResponse.error(401, "签名验证失败")`（InstallmentCallbackController.paymentCallback:24）。
- **关键分支条件**：
  - [拒绝/异常] `InstallmentCallbackController.paymentCallback:24` `!verifySign(request.getSign())` → `return ApiResponse.error(401, "签名验证失败")`
  - [分支] `InstallmentCallbackController.paymentCallback:29` `switch (request.getPaymentStatus())` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `InstallmentCallbackController.paymentCallback:26` 错误返回：`return ApiResponse.error(401, "签名验证失败");`
  - `InstallmentCallbackController.paymentCallback:52` 错误返回：`return ApiResponse.error(500, "处理还款回调失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 26 行）：`return ApiResponse.error(401, "签名验证失败");`
  - Controller 返回（第 47 行）：`return ApiResponse.success("还款回调处理成功");`
  - Controller 返回（第 52 行）：`return ApiResponse.error(500, "处理还款回调失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                request.getInstallmentNo(), request.getPeriod(), request.getPaymentStatus());

        try {
            if (!verifySign(request.getSign())) {
                return ApiResponse.error(401, "签名验证失败");
            }

            switch (request.getPaymentStatus()) {
                case "SUCCESS":
                            request.getInstallmentNo(), request.getPeriod(), request.getPaidAmount());
                    break;
                case "FAILED":
                            request.getInstallmentNo(), request.getPeriod());
                    break;
                case "PENDING":
                            request.getInstallmentNo(), request.getPeriod());
                    break;
                default:
                            request.getInstallmentNo(), request.getPeriod(), request.getPaymentStatus());
            }

            return ApiResponse.success("还款回调处理成功");

        } catch (Exception e) {
    // …（已截断，共 27 行，其余见源码）
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 38. `POST /api/finance/installment/callback/status` — 状态变更回调：接收分期订单状态变更回调

- **接口标识**：`POST /api/finance/installment/callback/status`（Controller：`InstallmentCallbackController.statusCallback`，`src/main/java/com/petshop/finance/controller/InstallmentCallbackController.java:56`；方法头行 `58`）
- **模块/用途**：`finance`；状态变更回调：接收分期订单状态变更回调
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InstallmentCallbackController.statusCallback`（`src/main/java/com/petshop/finance/controller/InstallmentCallbackController.java:58`）
  - `InstallmentCallbackController.verifySign`（`src/main/java/com/petshop/finance/controller/InstallmentCallbackController.java:98`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!verifySign(request.getSign())` 时 → `return ApiResponse.error(401, "签名验证失败")`（InstallmentCallbackController.statusCallback:63）。
- **关键分支条件**：
  - [拒绝/异常] `InstallmentCallbackController.statusCallback:63` `!verifySign(request.getSign())` → `return ApiResponse.error(401, "签名验证失败")`
  - [分支] `InstallmentCallbackController.statusCallback:68` `switch (request.getStatus())` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `InstallmentCallbackController.statusCallback:65` 错误返回：`return ApiResponse.error(401, "签名验证失败");`
  - `InstallmentCallbackController.statusCallback:94` 错误返回：`return ApiResponse.error(500, "处理状态回调失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 65 行）：`return ApiResponse.error(401, "签名验证失败");`
  - Controller 返回（第 89 行）：`return ApiResponse.success("状态回调处理成功");`
  - Controller 返回（第 94 行）：`return ApiResponse.error(500, "处理状态回调失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                request.getInstallmentNo(), request.getStatus());

        try {
            if (!verifySign(request.getSign())) {
                return ApiResponse.error(401, "签名验证失败");
            }

            switch (request.getStatus()) {
                case "ACTIVE":
                    break;
                case "COMPLETED":
                    break;
                case "OVERDUE":
                    break;
                case "CANCELLED":
                    break;
                case "FROZEN":
                    break;
                default:
                            request.getInstallmentNo(), request.getStatus());
            }

            return ApiResponse.success("状态回调处理成功");

    // …（已截断，共 28 行，其余见源码）
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 39. `POST /api/finance/installment/order` — 创建分期订单

- **接口标识**：`POST /api/finance/installment/order`（Controller：`InstallmentOrderController.createOrder`，`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:47`；方法头行 `48`）
- **模块/用途**：`finance`；创建分期订单
- **返回类型**：`ResponseEntity<ApiResponse<InstallmentOrder>>`

**主要调用链**

- `InstallmentOrderController.createOrder`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:48`）
  - `InstallmentOrderController.getCurrentUserId`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:242`）
    - `JwtTokenProvider.validateToken`（`src/main/java/com/petshop/security/JwtTokenProvider.java:85`）
      - `JwtTokenProvider.extractAllClaims`（`src/main/java/com/petshop/security/JwtTokenProvider.java:68`）
        - `JwtTokenProvider.getSigningKey`（`src/main/java/com/petshop/security/JwtTokenProvider.java:23`）
      - `JwtTokenProvider.isTokenExpired`（`src/main/java/com/petshop/security/JwtTokenProvider.java:76`）
        - `JwtTokenProvider.extractExpiration`（`src/main/java/com/petshop/security/JwtTokenProvider.java:59`）
          - `JwtTokenProvider.extractClaim`（`src/main/java/com/petshop/security/JwtTokenProvider.java:63`）
            - `JwtTokenProvider.extractAllClaims`（`src/main/java/com/petshop/security/JwtTokenProvider.java:68`） — 已展开（见前）
    - `JwtTokenProvider.getUserIdFromToken`（`src/main/java/com/petshop/security/JwtTokenProvider.java:94`）
      - `JwtTokenProvider.extractAllClaims`（`src/main/java/com/petshop/security/JwtTokenProvider.java:68`） — 已展开（见前）
  - `InstallmentOrderServiceImpl.createOrder`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:76`）
    - `InstallmentPlanMapper.selectById` **[READ]** 表 `installment_plan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:25`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InstallmentPlanServiceImpl.calculate`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:102`）
      - `InstallmentPlanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:28`）
        - `InstallmentPlanMapper.selectById` **[READ]** 表 `installment_plan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:25`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `InstallmentPlanServiceImpl.getInterestRateByPeriods`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:145`）
    - `InstallmentOrderServiceImpl.generateOrderNo`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:215`）
    - `InstallmentOrderMapper.insert` **[INSERT]** 表 `installment_order`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InstallmentOrderServiceImpl.generateRepaymentPlan`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:226`）
      - `InstallmentRepaymentServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:47`）
        - `InstallmentRepaymentMapper.insert` **[INSERT]** 表 `installment_repayment`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentRepaymentMapper.java:27`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `installment_order`（`InstallmentOrderMapper.insert`，字段：orderNo、userId、productOrderId、appointmentId、planId、totalAmount、downPayment、loanAmount、periods、interestRate、totalInterest、totalRepayment、monthlyPayment、firstPaymentDate、s…）；`INSERT` `installment_repayment`（`InstallmentRepaymentMapper.insert`，字段：createdAt、updatedAt）
- **关联数据表**：`installment_plan`、`installment_order`、`installment_repayment`
- **事务边界**：
  - `InstallmentOrderServiceImpl.createOrder`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:76`）：@Transactional
  - 事务回滚场景：调用链存在 3 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`InstallmentOrderController.getCurrentUserId` → `JwtTokenProvider.validateToken` [认证鉴权]（InstallmentOrderController:246）；`JwtTokenProvider.validateToken` → `JwtTokenProvider.extractAllClaims` [认证鉴权]（JwtTokenProvider:87）；`JwtTokenProvider.extractAllClaims` → `JwtTokenProvider.getSigningKey` [认证鉴权]（JwtTokenProvider:70）；`JwtTokenProvider.validateToken` → `JwtTokenProvider.isTokenExpired` [认证鉴权]（JwtTokenProvider:88）；`JwtTokenProvider.isTokenExpired` → `JwtTokenProvider.extractExpiration` [认证鉴权]（JwtTokenProvider:77）；`JwtTokenProvider.extractExpiration` → `JwtTokenProvider.extractClaim` [认证鉴权]（JwtTokenProvider:60）；`JwtTokenProvider.extractClaim` → `JwtTokenProvider.extractAllClaims` [认证鉴权]（JwtTokenProvider:64）；`InstallmentOrderController.getCurrentUserId` → `JwtTokenProvider.getUserIdFromToken` [认证鉴权]（InstallmentOrderController:247）；`JwtTokenProvider.getUserIdFromToken` → `JwtTokenProvider.extractAllClaims` [认证鉴权]（JwtTokenProvider:95）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `installment_order`：写入字段 [orderNo、userId、productOrderId、appointmentId、planId、totalAmount、downPayment、loanAmount、periods、interestRate、totalInterest、totalRepayment、monthlyPayment、firstPaymentDate、status、createdAt、updatedAt]（InstallmentOrderServiceImpl.createOrder 内变量 `order` 的 setter）；使用 `InstallmentOrderMapper.insert`；新增 `installment_repayment`：写入字段 [createdAt、updatedAt]（InstallmentRepaymentServiceImpl.create 内变量 `repayment` 的 setter）；使用 `InstallmentRepaymentMapper.insert`。
  - 拒绝/异常业务规则：当 `plan == null` 时 → `throw new RuntimeException("分期方案不存在")`（InstallmentOrderServiceImpl.createOrder:79）；当 `plan == null` 时 → `throw new RuntimeException("分期方案不存在")`（InstallmentPlanServiceImpl.calculate:104）。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `InstallmentOrderController.getCurrentUserId:244` `bearerToken != null && bearerToken.startsWith("Bearer ")` → `return userId.intValue()`
  - [分支] `InstallmentOrderController.getCurrentUserId:246` `jwtTokenProvider.validateToken(token)` → `return userId.intValue()`
  - [分支] `JwtTokenProvider.getUserIdFromToken:97` `userId instanceof Integer` → `return ((Integer) userId).longValue()`
  - [拒绝/异常] `InstallmentOrderServiceImpl.createOrder:79` `plan == null` → `throw new RuntimeException("分期方案不存在")`
  - [拒绝/异常] `InstallmentPlanServiceImpl.calculate:104` `plan == null` → `throw new RuntimeException("分期方案不存在")`
  - [分支] `InstallmentPlanServiceImpl.getInterestRateByPeriods:148` `parts.length == 2` → `return new BigDecimal(parts[1].trim())`
  - [分支] `InstallmentPlanServiceImpl.getInterestRateByPeriods:150` `period.equals(periods)` → `return new BigDecimal(parts[1].trim())`
- **异常触发条件**：
  - `InstallmentOrderController.getCurrentUserId:251` 抛出 `RuntimeException`：`throw new RuntimeException("未授权访问")`
  - `InstallmentOrderServiceImpl.createOrder:80` 抛出 `RuntimeException`：`throw new RuntimeException("分期方案不存在")`
  - `InstallmentPlanServiceImpl.calculate:105` 抛出 `RuntimeException`：`throw new RuntimeException("分期方案不存在")`
  - `InstallmentOrderController.createOrder:64` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "创建分期订单失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InstallmentOrderServiceImpl.createOrder:104` → `InstallmentOrderMapper.insert` **INSERT** `installment_order`；字段：orderNo、userId、productOrderId、appointmentId、planId、totalAmount、downPayment、loanAmount、periods、interestRate、totalInterest、totalRepayment、monthlyPayment、firstPaymentDate、s…（InstallmentOrderServiceImpl.createOrder 内变量 `order` 的 setter）
  - `InstallmentRepaymentServiceImpl.create:50` → `InstallmentRepaymentMapper.insert` **INSERT** `installment_repayment`；字段：createdAt、updatedAt（InstallmentRepaymentServiceImpl.create 内变量 `repayment` 的 setter）
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`installment_order` UNIQUE(order_no)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；数据库唯一约束：`installment_order` UNIQUE(order_no)（重复插入将触发约束异常，实际库约束待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 62 行）：`return ResponseEntity.ok(ApiResponse.success("分期订单创建成功", order));`
  - Controller 返回（第 64 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "创建分期订单失败: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Integer userId = getCurrentUserId(httpRequest);
            InstallmentOrder order = installmentOrderService.createOrder(
                    userId,
                    request.getProductOrderId(),
                    request.getAppointmentId(),
                    request.getPlanId(),
                    request.getTotalAmount(),
                    request.getDownPayment(),
                    request.getPeriods()
            );
            return ResponseEntity.ok(ApiResponse.success("分期订单创建成功", order));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建分期订单失败: " + e.getMessage()));
        }
```

`InstallmentOrderServiceImpl.createOrder`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:76`；方法体共 31 行）：

```java
        InstallmentPlan plan = installmentPlanMapper.selectById(planId);
        if (plan == null) {
            throw new RuntimeException("分期方案不存在");
        }

        InstallmentPlanService.InstallmentCalculation calculation = installmentPlanService.calculate(planId, totalAmount, periods);

        InstallmentOrder order = new InstallmentOrder();
        order.setOrderNo(generateOrderNo());
        order.setUserId(userId);
        order.setProductOrderId(productOrderId);
        order.setAppointmentId(appointmentId);
        order.setPlanId(planId);
        order.setTotalAmount(totalAmount);
        order.setDownPayment(downPayment != null ? downPayment : calculation.getDownPayment());
        order.setLoanAmount(calculation.getLoanAmount());
    // …（已截断，共 31 行，其余见源码）
```

`JwtTokenProvider.validateToken`（`src/main/java/com/petshop/security/JwtTokenProvider.java:85`；方法体共 6 行）：

```java
        try {
            extractAllClaims(token);
            return !isTokenExpired(token);
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
```

`JwtTokenProvider.getUserIdFromToken`（`src/main/java/com/petshop/security/JwtTokenProvider.java:94`；方法体共 6 行）：

```java
        Claims claims = extractAllClaims(token);
        Object userId = claims.get("userId");
        if (userId instanceof Integer) {
            return ((Integer) userId).longValue();
        }
        return (Long) userId;
```

`InstallmentPlanServiceImpl.calculate`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:102`；方法体共 33 行）：

```java
        InstallmentPlan plan = findById(planId);
        if (plan == null) {
            throw new RuntimeException("分期方案不存在");
        }

        InstallmentCalculation result = new InstallmentCalculation();
        result.setTotalAmount(amount);
        result.setPeriods(periods);

        BigDecimal downPaymentRate = new BigDecimal("0.1");
        BigDecimal downPayment = amount.multiply(downPaymentRate).setScale(2, RoundingMode.HALF_UP);
        result.setDownPayment(downPayment);

        BigDecimal loanAmount = amount.subtract(downPayment);
        result.setLoanAmount(loanAmount);

    // …（已截断，共 33 行，其余见源码）
```

`InstallmentOrderServiceImpl.generateOrderNo`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:215`；方法体共 3 行）：

```java
        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String uuid = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "INS" + dateStr + uuid;
```

`InstallmentOrderServiceImpl.generateRepaymentPlan`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:226`；方法体共 29 行）：

```java
        BigDecimal monthlyPayment = order.getMonthlyPayment();
        BigDecimal totalInterest = order.getTotalInterest();
        BigDecimal totalPrincipal = order.getLoanAmount();
        Integer periods = order.getPeriods();

        BigDecimal interestPerPeriod = totalInterest.divide(new BigDecimal(periods), 2, RoundingMode.HALF_UP);
        BigDecimal principalPerPeriod = totalPrincipal.divide(new BigDecimal(periods), 2, RoundingMode.HALF_UP);

        LocalDate dueDate = order.getFirstPaymentDate();

        for (int i = 1; i <= periods; i++) {
            InstallmentRepayment repayment = new InstallmentRepayment();
            repayment.setOrderId(order.getId());
            repayment.setRepaymentNo(i);
            repayment.setRepaymentAmount(monthlyPayment);
            repayment.setPrincipal(principalPerPeriod);
    // …（已截断，共 29 行，其余见源码）
```

`JwtTokenProvider.extractAllClaims`（`src/main/java/com/petshop/security/JwtTokenProvider.java:68`；方法体共 5 行）：

```java
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
```

> 另有 7 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - InstallmentOrderController.createOrder:63 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - JwtTokenProvider.validateToken:89 捕获 `JwtException | IllegalArgumentException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 40. `GET /api/finance/installment/order/{id}` — 查询分期订单详情

- **接口标识**：`GET /api/finance/installment/order/{id}`（Controller：`InstallmentOrderController.getOrderDetail`，`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:75`；方法头行 `76`）
- **模块/用途**：`finance`；查询分期订单详情
- **返回类型**：`ResponseEntity<ApiResponse<InstallmentOrderService.InstallmentOrderDetail>>`

**主要调用链**

- `InstallmentOrderController.getOrderDetail`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:76`）
  - `InstallmentOrderServiceImpl.getOrderDetail`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:170`）
    - `InstallmentOrderServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:45`）
      - `InstallmentOrderMapper.selectById` **[READ]** 表 `installment_order`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InstallmentOrderServiceImpl.getRepaymentPlan`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:140`）
      - `InstallmentRepaymentServiceImpl.findByOrderId`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:37`）
        - `InstallmentRepaymentMapper.selectByOrderId` **[READ]** 表 `installment_repayment`；条件：`WHERE order_id = #{orderId} ORDER BY repayment_no ASC`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentRepaymentMapper.java:27`）；SQL 来源：src/main/java/com/petshop/finance/mapper/InstallmentRepaymentMapper.java:27 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`installment_order`、`installment_repayment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InstallmentOrderMapper.selectById` 查 `installment_order`：主键 id = 入参；`InstallmentRepaymentMapper.selectByOrderId` 查 `installment_repayment`：WHERE order_id = #{orderId} ORDER BY repayment_no ASC。
- **关键分支条件**：
  - [分支] `InstallmentOrderController.getOrderDetail:79` `detail == null` → `return ResponseEntity.notFound().build()`
  - [分支] `InstallmentOrderServiceImpl.getOrderDetail:172` `order == null` → `return null`
- **异常触发条件**：
  - `InstallmentOrderController.getOrderDetail:80` 错误返回：`return ResponseEntity.notFound().build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 80 行）：`return ResponseEntity.notFound().build();`
  - Controller 返回（第 82 行）：`return ResponseEntity.ok(ApiResponse.success(detail));`
  - 组装/转换：`InstallmentOrderServiceImpl.getOrderDetail` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        InstallmentOrderService.InstallmentOrderDetail detail = installmentOrderService.getOrderDetail(id);
        if (detail == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(ApiResponse.success(detail));
```

`InstallmentOrderServiceImpl.getOrderDetail`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:170`；方法体共 27 行）：

```java
        InstallmentOrder order = findById(id);
        if (order == null) {
            return null;
        }

        InstallmentOrderDetail detail = new InstallmentOrderDetail();
        detail.setOrder(order);

        List<InstallmentRepayment> repayments = getRepaymentPlan(id);
        detail.setRepayments(repayments);

        BigDecimal paidAmount = repayments.stream()
                .filter(r -> "paid".equals(r.getStatus()))
                .map(InstallmentRepayment::getPaidAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        detail.setPaidAmount(paidAmount);
    // …（已截断，共 27 行，其余见源码）
```

`InstallmentOrderServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:45`；方法体共 1 行）：

```java
        return installmentOrderMapper.selectById(id);
```

`InstallmentOrderServiceImpl.getRepaymentPlan`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:140`；方法体共 1 行）：

```java
        return installmentRepaymentService.findByOrderId(orderId);
```

`InstallmentRepaymentServiceImpl.findByOrderId`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:37`；方法体共 1 行）：

```java
        return installmentRepaymentMapper.selectByOrderId(orderId);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 41. `GET /api/finance/installment/order/my` — 查询我的分期订单列表

- **接口标识**：`GET /api/finance/installment/order/my`（Controller：`InstallmentOrderController.getMyOrders`，`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:92`；方法头行 `93`）
- **模块/用途**：`finance`；查询我的分期订单列表
- **返回类型**：`ResponseEntity<ApiResponse<List<InstallmentOrder>>>`

**主要调用链**

- `InstallmentOrderController.getMyOrders`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:93`）
  - `InstallmentOrderController.getCurrentUserId`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:242`）
    - `JwtTokenProvider.validateToken`（`src/main/java/com/petshop/security/JwtTokenProvider.java:85`）
      - `JwtTokenProvider.extractAllClaims`（`src/main/java/com/petshop/security/JwtTokenProvider.java:68`）
        - `JwtTokenProvider.getSigningKey`（`src/main/java/com/petshop/security/JwtTokenProvider.java:23`）
      - `JwtTokenProvider.isTokenExpired`（`src/main/java/com/petshop/security/JwtTokenProvider.java:76`）
        - `JwtTokenProvider.extractExpiration`（`src/main/java/com/petshop/security/JwtTokenProvider.java:59`）
          - `JwtTokenProvider.extractClaim`（`src/main/java/com/petshop/security/JwtTokenProvider.java:63`）
            - `JwtTokenProvider.extractAllClaims`（`src/main/java/com/petshop/security/JwtTokenProvider.java:68`） — 已展开（见前）
    - `JwtTokenProvider.getUserIdFromToken`（`src/main/java/com/petshop/security/JwtTokenProvider.java:94`）
      - `JwtTokenProvider.extractAllClaims`（`src/main/java/com/petshop/security/JwtTokenProvider.java:68`） — 已展开（见前）
  - `InstallmentOrderServiceImpl.findByUserIdAndStatus`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:60`）
    - `InstallmentOrderMapper.selectByUserIdAndStatus` **[READ]** 表 `installment_order`；条件：`WHERE user_id = #{userId} AND status = #{status} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:34`）；SQL 来源：src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:34 (@Select)
  - `InstallmentOrderServiceImpl.findByUserId`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:55`）
    - `InstallmentOrderMapper.selectByUserId` **[READ]** 表 `installment_order`；条件：`WHERE user_id = #{userId} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:24`）；SQL 来源：src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:24 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`installment_order`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`InstallmentOrderController.getCurrentUserId` → `JwtTokenProvider.validateToken` [认证鉴权]（InstallmentOrderController:246）；`JwtTokenProvider.validateToken` → `JwtTokenProvider.extractAllClaims` [认证鉴权]（JwtTokenProvider:87）；`JwtTokenProvider.extractAllClaims` → `JwtTokenProvider.getSigningKey` [认证鉴权]（JwtTokenProvider:70）；`JwtTokenProvider.validateToken` → `JwtTokenProvider.isTokenExpired` [认证鉴权]（JwtTokenProvider:88）；`JwtTokenProvider.isTokenExpired` → `JwtTokenProvider.extractExpiration` [认证鉴权]（JwtTokenProvider:77）；`JwtTokenProvider.extractExpiration` → `JwtTokenProvider.extractClaim` [认证鉴权]（JwtTokenProvider:60）；`JwtTokenProvider.extractClaim` → `JwtTokenProvider.extractAllClaims` [认证鉴权]（JwtTokenProvider:64）；`InstallmentOrderController.getCurrentUserId` → `JwtTokenProvider.getUserIdFromToken` [认证鉴权]（InstallmentOrderController:247）；`JwtTokenProvider.getUserIdFromToken` → `JwtTokenProvider.extractAllClaims` [认证鉴权]（JwtTokenProvider:95）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InstallmentOrderMapper.selectByUserIdAndStatus` 查 `installment_order`：WHERE user_id = #{userId} AND status = #{status} ORDER BY created_at DESC；`InstallmentOrderMapper.selectByUserId` 查 `installment_order`：WHERE user_id = #{userId} ORDER BY created_at DESC。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `InstallmentOrderController.getMyOrders:98` `status != null && !status.isEmpty()` → `orders = installmentOrderService.findByUserIdAndStatus(userId, status)`
  - [分支] `InstallmentOrderController.getMyOrders:100` `else（前面条件均不满足）` → `orders = installmentOrderService.findByUserId(userId)`
  - [分支] `InstallmentOrderController.getCurrentUserId:244` `bearerToken != null && bearerToken.startsWith("Bearer ")` → `return userId.intValue()`
  - [分支] `InstallmentOrderController.getCurrentUserId:246` `jwtTokenProvider.validateToken(token)` → `return userId.intValue()`
  - [分支] `JwtTokenProvider.getUserIdFromToken:97` `userId instanceof Integer` → `return ((Integer) userId).longValue()`
- **异常触发条件**：
  - `InstallmentOrderController.getCurrentUserId:251` 抛出 `RuntimeException`：`throw new RuntimeException("未授权访问")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 103 行）：`return ResponseEntity.ok(ApiResponse.success(orders));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId(httpRequest);
        List<InstallmentOrder> orders;
        if (status != null && !status.isEmpty()) {
            orders = installmentOrderService.findByUserIdAndStatus(userId, status);
        } else {
            orders = installmentOrderService.findByUserId(userId);
        }
        return ResponseEntity.ok(ApiResponse.success(orders));
```

`InstallmentOrderServiceImpl.findByUserIdAndStatus`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:60`；方法体共 1 行）：

```java
        return installmentOrderMapper.selectByUserIdAndStatus(userId, status);
```

`InstallmentOrderServiceImpl.findByUserId`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:55`；方法体共 1 行）：

```java
        return installmentOrderMapper.selectByUserId(userId);
```

`JwtTokenProvider.validateToken`（`src/main/java/com/petshop/security/JwtTokenProvider.java:85`；方法体共 6 行）：

```java
        try {
            extractAllClaims(token);
            return !isTokenExpired(token);
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
```

`JwtTokenProvider.getUserIdFromToken`（`src/main/java/com/petshop/security/JwtTokenProvider.java:94`；方法体共 6 行）：

```java
        Claims claims = extractAllClaims(token);
        Object userId = claims.get("userId");
        if (userId instanceof Integer) {
            return ((Integer) userId).longValue();
        }
        return (Long) userId;
```

`JwtTokenProvider.extractAllClaims`（`src/main/java/com/petshop/security/JwtTokenProvider.java:68`；方法体共 5 行）：

```java
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
```

`JwtTokenProvider.isTokenExpired`（`src/main/java/com/petshop/security/JwtTokenProvider.java:76`；方法体共 1 行）：

```java
        return extractExpiration(token).before(new Date());
```

`JwtTokenProvider.getSigningKey`（`src/main/java/com/petshop/security/JwtTokenProvider.java:23`；方法体共 1 行）：

```java
        return Keys.hmacShaKeyFor(secret.getBytes());
```

> 另有 2 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 42. `GET /api/finance/installment/order/{id}/repayments` — 查询分期订单的还款计划

- **接口标识**：`GET /api/finance/installment/order/{id}/repayments`（Controller：`InstallmentOrderController.getRepaymentPlan`，`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:112`；方法头行 `113`）
- **模块/用途**：`finance`；查询分期订单的还款计划
- **返回类型**：`ResponseEntity<ApiResponse<List<InstallmentRepayment>>>`

**主要调用链**

- `InstallmentOrderController.getRepaymentPlan`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:113`）
  - `InstallmentOrderServiceImpl.getRepaymentPlan`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:140`）
    - `InstallmentRepaymentServiceImpl.findByOrderId`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:37`）
      - `InstallmentRepaymentMapper.selectByOrderId` **[READ]** 表 `installment_repayment`；条件：`WHERE order_id = #{orderId} ORDER BY repayment_no ASC`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentRepaymentMapper.java:27`）；SQL 来源：src/main/java/com/petshop/finance/mapper/InstallmentRepaymentMapper.java:27 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`installment_repayment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InstallmentRepaymentMapper.selectByOrderId` 查 `installment_repayment`：WHERE order_id = #{orderId} ORDER BY repayment_no ASC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 116 行）：`return ResponseEntity.ok(ApiResponse.success(repayments));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<InstallmentRepayment> repayments = installmentOrderService.getRepaymentPlan(id);
        return ResponseEntity.ok(ApiResponse.success(repayments));
```

`InstallmentOrderServiceImpl.getRepaymentPlan`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:140`；方法体共 1 行）：

```java
        return installmentRepaymentService.findByOrderId(orderId);
```

`InstallmentRepaymentServiceImpl.findByOrderId`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:37`；方法体共 1 行）：

```java
        return installmentRepaymentMapper.selectByOrderId(orderId);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 43. `POST /api/finance/installment/order/{id}/repay` — 执行还款操作

- **接口标识**：`POST /api/finance/installment/order/{id}/repay`（Controller：`InstallmentOrderController.repay`，`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:126`；方法头行 `127`）
- **模块/用途**：`finance`；执行还款操作
- **返回类型**：`ResponseEntity<ApiResponse<InstallmentRepayment>>`

**主要调用链**

- `InstallmentOrderController.repay`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:127`）
  - `InstallmentOrderServiceImpl.repay`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:146`）
    - `InstallmentOrderServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:45`）
      - `InstallmentOrderMapper.selectById` **[READ]** 表 `installment_order`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InstallmentRepaymentServiceImpl.repay`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:56`）
      - `InstallmentRepaymentServiceImpl.findByOrderIdAndRepaymentNo`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:42`）
        - `InstallmentRepaymentMapper.selectByOrderIdAndRepaymentNo` **[READ]** 表 `installment_repayment`；条件：`WHERE order_id = #{orderId} AND repayment_no = #{repaymentNo}`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentRepaymentMapper.java:37`）；SQL 来源：src/main/java/com/petshop/finance/mapper/InstallmentRepaymentMapper.java:37 (@Select)
      - `InstallmentRepaymentMapper.updateById` **[UPDATE]** 表 `installment_repayment`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentRepaymentMapper.java:27`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InstallmentOrderServiceImpl.getRepaymentPlan`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:140`）
      - `InstallmentRepaymentServiceImpl.findByOrderId`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:37`）
        - `InstallmentRepaymentMapper.selectByOrderId` **[READ]** 表 `installment_repayment`；条件：`WHERE order_id = #{orderId} ORDER BY repayment_no ASC`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentRepaymentMapper.java:27`）；SQL 来源：src/main/java/com/petshop/finance/mapper/InstallmentRepaymentMapper.java:27 (@Select)
    - `InstallmentOrderMapper.updateById` **[UPDATE]** 表 `installment_order`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `installment_repayment`（`InstallmentRepaymentMapper.updateById`，字段：status、paidAmount、paidDate、updatedAt）；`UPDATE` `installment_order`（`InstallmentOrderMapper.updateById`，字段：status、updatedAt）
- **关联数据表**：`installment_order`、`installment_repayment`
- **事务边界**：
  - `InstallmentOrderServiceImpl.repay`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:146`）：@Transactional
  - `InstallmentRepaymentServiceImpl.repay`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:56`）：@Transactional
  - 事务回滚场景：调用链存在 5 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `installment_repayment`：可写字段/赋值 [status、paidAmount、paidDate、updatedAt]（InstallmentRepaymentServiceImpl.repay 内变量 `repayment` 的 setter）；`InstallmentRepaymentMapper.updateById`，条件 `主键 id = 入参`；修改 `installment_order`：可写字段/赋值 [status、updatedAt]（InstallmentOrderServiceImpl.repay 内变量 `order` 的 setter）；`InstallmentOrderMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `order == null` 时 → `throw new RuntimeException("分期订单不存在")`（InstallmentOrderServiceImpl.repay:148）；当 `!"active".equals(order.getStatus())` 时 → `throw new RuntimeException("当前订单状态不允许还款")`（InstallmentOrderServiceImpl.repay:152）；当 `repayment == null` 时 → `throw new RuntimeException("还款记录不存在")`（InstallmentRepaymentServiceImpl.repay:58）；当 `"paid".equals(repayment.getStatus())` 时 → `throw new RuntimeException("该期已还款")`（InstallmentRepaymentServiceImpl.repay:62）；当 `amount.compareTo(requiredAmount) < 0` 时 → `throw new RuntimeException("还款金额不足，需还款: " + requiredAmount)`（InstallmentRepaymentServiceImpl.repay:71）。
  - 处理分支规则：当 `allPaid` 时 → `order.setUpdatedAt(LocalDateTime.now())`（InstallmentOrderServiceImpl.repay:160）。
- **关键分支条件**：
  - [拒绝/异常] `InstallmentOrderServiceImpl.repay:148` `order == null` → `throw new RuntimeException("分期订单不存在")`
  - [拒绝/异常] `InstallmentOrderServiceImpl.repay:152` `!"active".equals(order.getStatus())` → `throw new RuntimeException("当前订单状态不允许还款")`
  - [分支] `InstallmentOrderServiceImpl.repay:160` `allPaid` → `order.setUpdatedAt(LocalDateTime.now())`
  - [拒绝/异常] `InstallmentRepaymentServiceImpl.repay:58` `repayment == null` → `throw new RuntimeException("还款记录不存在")`
  - [拒绝/异常] `InstallmentRepaymentServiceImpl.repay:62` `"paid".equals(repayment.getStatus())` → `throw new RuntimeException("该期已还款")`
  - [分支] `InstallmentRepaymentServiceImpl.repay:67` `"overdue".equals(repayment.getStatus())` → `requiredAmount = requiredAmount.add(repayment.getOverdueFee())`
  - [拒绝/异常] `InstallmentRepaymentServiceImpl.repay:71` `amount.compareTo(requiredAmount) < 0` → `throw new RuntimeException("还款金额不足，需还款: " + requiredAmount)`
- **异常触发条件**：
  - `InstallmentOrderServiceImpl.repay:149` 抛出 `RuntimeException`：`throw new RuntimeException("分期订单不存在")`
  - `InstallmentOrderServiceImpl.repay:153` 抛出 `RuntimeException`：`throw new RuntimeException("当前订单状态不允许还款")`
  - `InstallmentRepaymentServiceImpl.repay:59` 抛出 `RuntimeException`：`throw new RuntimeException("还款记录不存在")`
  - `InstallmentRepaymentServiceImpl.repay:63` 抛出 `RuntimeException`：`throw new RuntimeException("该期已还款")`
  - `InstallmentRepaymentServiceImpl.repay:72` 抛出 `RuntimeException`：`throw new RuntimeException("还款金额不足，需还款: " + requiredAmount)`
  - `InstallmentOrderController.repay:138` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "还款失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InstallmentRepaymentServiceImpl.repay:79` → `InstallmentRepaymentMapper.updateById` **UPDATE** `installment_repayment`；字段：status、paidAmount、paidDate、updatedAt（InstallmentRepaymentServiceImpl.repay 内变量 `repayment` 的 setter）
  - `InstallmentOrderServiceImpl.repay:163` → `InstallmentOrderMapper.updateById` **UPDATE** `installment_order`；字段：status、updatedAt（InstallmentOrderServiceImpl.repay 内变量 `order` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InstallmentOrderMapper.selectById`→`installment_order`、`InstallmentRepaymentMapper.selectByOrderIdAndRepaymentNo`→`installment_repayment`、`InstallmentRepaymentMapper.selectByOrderId`→`installment_repayment`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`installment_order` UNIQUE(order_no)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`installment_repayment` 先读后写（`InstallmentRepaymentMapper.updateById`）；`installment_order` 先读后写（`InstallmentOrderMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 136 行）：`return ResponseEntity.ok(ApiResponse.success("还款成功", repayment));`
  - Controller 返回（第 138 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "还款失败: " + e.getMessage()));`
  - 组装/转换：`InstallmentOrderServiceImpl.repay` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            InstallmentRepayment repayment = installmentOrderService.repay(
                    id,
                    request.getRepaymentNo(),
                    request.getAmount()
            );
            return ResponseEntity.ok(ApiResponse.success("还款成功", repayment));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "还款失败: " + e.getMessage()));
        }
```

`InstallmentOrderServiceImpl.repay`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:146`；方法体共 20 行）：

```java
        InstallmentOrder order = findById(orderId);
        if (order == null) {
            throw new RuntimeException("分期订单不存在");
        }

        if (!"active".equals(order.getStatus())) {
            throw new RuntimeException("当前订单状态不允许还款");
        }

        InstallmentRepayment repayment = installmentRepaymentService.repay(orderId, repaymentNo, amount);

        List<InstallmentRepayment> repayments = getRepaymentPlan(orderId);
        boolean allPaid = repayments.stream().allMatch(r -> "paid".equals(r.getStatus()));
        if (allPaid) {
            order.setStatus("completed");
            order.setUpdatedAt(LocalDateTime.now());
    // …（已截断，共 20 行，其余见源码）
```

`InstallmentOrderServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:45`；方法体共 1 行）：

```java
        return installmentOrderMapper.selectById(id);
```

`InstallmentRepaymentServiceImpl.repay`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:56`；方法体共 25 行）：

```java
        InstallmentRepayment repayment = findByOrderIdAndRepaymentNo(orderId, repaymentNo);
        if (repayment == null) {
            throw new RuntimeException("还款记录不存在");
        }

        if ("paid".equals(repayment.getStatus())) {
            throw new RuntimeException("该期已还款");
        }

        BigDecimal requiredAmount = repayment.getRepaymentAmount();
        if ("overdue".equals(repayment.getStatus())) {
            requiredAmount = requiredAmount.add(repayment.getOverdueFee());
        }

        if (amount.compareTo(requiredAmount) < 0) {
            throw new RuntimeException("还款金额不足，需还款: " + requiredAmount);
    // …（已截断，共 25 行，其余见源码）
```

`InstallmentOrderServiceImpl.getRepaymentPlan`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:140`；方法体共 1 行）：

```java
        return installmentRepaymentService.findByOrderId(orderId);
```

`InstallmentRepaymentServiceImpl.findByOrderIdAndRepaymentNo`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:42`；方法体共 1 行）：

```java
        return installmentRepaymentMapper.selectByOrderIdAndRepaymentNo(orderId, repaymentNo);
```

`InstallmentRepaymentServiceImpl.findByOrderId`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:37`；方法体共 1 行）：

```java
        return installmentRepaymentMapper.selectByOrderId(orderId);
```

- **尚未确认的问题**：
  - InstallmentOrderController.repay:137 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 44. `POST /api/finance/installment/order/{id}/cancel` — 取消分期订单

- **接口标识**：`POST /api/finance/installment/order/{id}/cancel`（Controller：`InstallmentOrderController.cancelOrder`，`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:149`；方法头行 `150`）
- **模块/用途**：`finance`；取消分期订单
- **返回类型**：`ResponseEntity<ApiResponse<InstallmentOrder>>`

**主要调用链**

- `InstallmentOrderController.cancelOrder`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:150`）
  - `InstallmentOrderServiceImpl.cancelOrder`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:125`）
    - `InstallmentOrderServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:45`）
      - `InstallmentOrderMapper.selectById` **[READ]** 表 `installment_order`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InstallmentOrderMapper.updateById` **[UPDATE]** 表 `installment_order`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `installment_order`（`InstallmentOrderMapper.updateById`，字段：status、updatedAt）
- **关联数据表**：`installment_order`
- **事务边界**：
  - `InstallmentOrderServiceImpl.cancelOrder`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:125`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `installment_order`：可写字段/赋值 [status、updatedAt]（InstallmentOrderServiceImpl.cancelOrder 内变量 `order` 的 setter）；`InstallmentOrderMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `order != null` 时 → `order.setUpdatedAt(LocalDateTime.now()); throw new RuntimeException("当前订单状态不允许取消")`（InstallmentOrderServiceImpl.cancelOrder:127）；当 `else（前面条件均不满足）` 时 → `throw new RuntimeException("当前订单状态不允许取消")`（InstallmentOrderServiceImpl.cancelOrder:132）。
  - 处理分支规则：当 `"pending".equals(order.getStatus()) || "active".equals(order.getStatus())` 时 → `order.setUpdatedAt(LocalDateTime.now())`（InstallmentOrderServiceImpl.cancelOrder:128）。
- **关键分支条件**：
  - [拒绝/异常] `InstallmentOrderServiceImpl.cancelOrder:127` `order != null` → `order.setUpdatedAt(LocalDateTime.now()); throw new RuntimeException("当前订单状态不允许取消")`
  - [分支] `InstallmentOrderServiceImpl.cancelOrder:128` `"pending".equals(order.getStatus()) || "active".equals(order.getStatus())` → `order.setUpdatedAt(LocalDateTime.now())`
  - [分支] `InstallmentOrderServiceImpl.cancelOrder:132` `else（前面条件均不满足）` → `throw new RuntimeException("当前订单状态不允许取消")`
- **异常触发条件**：
  - `InstallmentOrderServiceImpl.cancelOrder:133` 抛出 `RuntimeException`：`throw new RuntimeException("当前订单状态不允许取消")`
  - `InstallmentOrderController.cancelOrder:155` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "取消订单失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InstallmentOrderServiceImpl.cancelOrder:131` → `InstallmentOrderMapper.updateById` **UPDATE** `installment_order`；字段：status、updatedAt（InstallmentOrderServiceImpl.cancelOrder 内变量 `order` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InstallmentOrderMapper.selectById`→`installment_order`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`installment_order` UNIQUE(order_no)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`installment_order` 先读后写（`InstallmentOrderMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 153 行）：`return ResponseEntity.ok(ApiResponse.success("订单已取消", order));`
  - Controller 返回（第 155 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "取消订单失败: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InstallmentOrder order = installmentOrderService.cancelOrder(id);
            return ResponseEntity.ok(ApiResponse.success("订单已取消", order));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "取消订单失败: " + e.getMessage()));
        }
```

`InstallmentOrderServiceImpl.cancelOrder`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:125`；方法体共 11 行）：

```java
        InstallmentOrder order = findById(id);
        if (order != null) {
            if ("pending".equals(order.getStatus()) || "active".equals(order.getStatus())) {
                order.setStatus("cancelled");
                order.setUpdatedAt(LocalDateTime.now());
                installmentOrderMapper.updateById(order);
            } else {
                throw new RuntimeException("当前订单状态不允许取消");
            }
        }
        return order;
```

`InstallmentOrderServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:45`；方法体共 1 行）：

```java
        return installmentOrderMapper.selectById(id);
```

- **尚未确认的问题**：
  - InstallmentOrderController.cancelOrder:154 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 45. `GET /api/finance/installment/plans` — 查询可用的分期方案

- **接口标识**：`GET /api/finance/installment/plans`（Controller：`InstallmentOrderController.getAvailablePlans`，`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:166`；方法头行 `167`）
- **模块/用途**：`finance`；查询可用的分期方案
- **返回类型**：`ResponseEntity<ApiResponse<List<InstallmentPlan>>>`

**主要调用链**

- `InstallmentOrderController.getAvailablePlans`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:167`）
  - `InstallmentPlanServiceImpl.findAvailableByAmount`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:44`）
    - `InstallmentPlanMapper.selectAvailableByAmount` **[READ]** 表 `installment_plan`；条件：`WHERE status = 'enabled' AND min_amount <= #{amount} AND max_amount >= #{amount} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:34`）；SQL 来源：src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:34 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`installment_plan`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InstallmentPlanMapper.selectAvailableByAmount` 查 `installment_plan`：WHERE status = 'enabled' AND min_amount <= #{amount} AND max_amount >= #{amount} ORDER BY created_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 170 行）：`return ResponseEntity.ok(ApiResponse.success(plans));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<InstallmentPlan> plans = installmentPlanService.findAvailableByAmount(amount);
        return ResponseEntity.ok(ApiResponse.success(plans));
```

`InstallmentPlanServiceImpl.findAvailableByAmount`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:44`；方法体共 1 行）：

```java
        return installmentPlanMapper.selectAvailableByAmount(amount);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 46. `GET /api/finance/installment/plans/all` — 查询所有分期方案

- **接口标识**：`GET /api/finance/installment/plans/all`（Controller：`InstallmentOrderController.getAllPlans`，`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:178`；方法头行 `179`）
- **模块/用途**：`finance`；查询所有分期方案
- **返回类型**：`ResponseEntity<ApiResponse<List<InstallmentPlan>>>`

**主要调用链**

- `InstallmentOrderController.getAllPlans`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:179`）
  - `InstallmentPlanServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:33`）
    - `InstallmentPlanMapper.selectList` **[READ]** 表 `installment_plan`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<InstallmentPlan>() .orderByDesc(InstallmentPlan::getCreatedAt)`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:25`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`installment_plan`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InstallmentPlanMapper.selectList` 查 `installment_plan`：Wrapper/条件对象：new LambdaQueryWrapper<InstallmentPlan>() .orderByDesc(InstallmentPlan::getCreatedAt)。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 181 行）：`return ResponseEntity.ok(ApiResponse.success(plans));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<InstallmentPlan> plans = installmentPlanService.findAll();
        return ResponseEntity.ok(ApiResponse.success(plans));
```

`InstallmentPlanServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:33`；方法体共 2 行）：

```java
        return installmentPlanMapper.selectList(new LambdaQueryWrapper<InstallmentPlan>()
                .orderByDesc(InstallmentPlan::getCreatedAt));
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 47. `GET /api/finance/installment/plans/{id}` — 查询分期方案详情

- **接口标识**：`GET /api/finance/installment/plans/{id}`（Controller：`InstallmentOrderController.getPlanById`，`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:190`；方法头行 `191`）
- **模块/用途**：`finance`；查询分期方案详情
- **返回类型**：`ResponseEntity<ApiResponse<InstallmentPlan>>`

**主要调用链**

- `InstallmentOrderController.getPlanById`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:191`）
  - `InstallmentPlanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:28`）
    - `InstallmentPlanMapper.selectById` **[READ]** 表 `installment_plan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:25`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`installment_plan`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InstallmentPlanMapper.selectById` 查 `installment_plan`：主键 id = 入参。
- **关键分支条件**：
  - [分支] `InstallmentOrderController.getPlanById:193` `plan == null` → `return ResponseEntity.notFound().build()`
- **异常触发条件**：
  - `InstallmentOrderController.getPlanById:194` 错误返回：`return ResponseEntity.notFound().build();`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 194 行）：`return ResponseEntity.notFound().build();`
  - Controller 返回（第 196 行）：`return ResponseEntity.ok(ApiResponse.success(plan));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        InstallmentPlan plan = installmentPlanService.findById(id);
        if (plan == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(ApiResponse.success(plan));
```

`InstallmentPlanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:28`；方法体共 1 行）：

```java
        return installmentPlanMapper.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 48. `GET /api/finance/installment/calculate` — 分期计算

- **接口标识**：`GET /api/finance/installment/calculate`（Controller：`InstallmentOrderController.calculate`，`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:207`；方法头行 `208`）
- **模块/用途**：`finance`；分期计算
- **返回类型**：`ResponseEntity<ApiResponse<InstallmentPlanService.InstallmentCalculation>>`

**主要调用链**

- `InstallmentOrderController.calculate`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:208`）
  - `InstallmentPlanServiceImpl.calculate`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:102`）
    - `InstallmentPlanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:28`）
      - `InstallmentPlanMapper.selectById` **[READ]** 表 `installment_plan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:25`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InstallmentPlanServiceImpl.getInterestRateByPeriods`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:145`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`installment_plan`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InstallmentPlanMapper.selectById` 查 `installment_plan`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `plan == null` 时 → `throw new RuntimeException("分期方案不存在")`（InstallmentPlanServiceImpl.calculate:104）。
- **关键分支条件**：
  - [拒绝/异常] `InstallmentPlanServiceImpl.calculate:104` `plan == null` → `throw new RuntimeException("分期方案不存在")`
  - [分支] `InstallmentPlanServiceImpl.getInterestRateByPeriods:148` `parts.length == 2` → `return new BigDecimal(parts[1].trim())`
  - [分支] `InstallmentPlanServiceImpl.getInterestRateByPeriods:150` `period.equals(periods)` → `return new BigDecimal(parts[1].trim())`
- **异常触发条件**：
  - `InstallmentPlanServiceImpl.calculate:105` 抛出 `RuntimeException`：`throw new RuntimeException("分期方案不存在")`
  - `InstallmentOrderController.calculate:217` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "计算失败: " + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 215 行）：`return ResponseEntity.ok(ApiResponse.success(result));`
  - Controller 返回（第 217 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "计算失败: " + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InstallmentPlanService.InstallmentCalculation result = installmentPlanService.calculate(
                    planId, amount, periods);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "计算失败: " + e.getMessage()));
        }
```

`InstallmentPlanServiceImpl.calculate`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:102`；方法体共 33 行）：

```java
        InstallmentPlan plan = findById(planId);
        if (plan == null) {
            throw new RuntimeException("分期方案不存在");
        }

        InstallmentCalculation result = new InstallmentCalculation();
        result.setTotalAmount(amount);
        result.setPeriods(periods);

        BigDecimal downPaymentRate = new BigDecimal("0.1");
        BigDecimal downPayment = amount.multiply(downPaymentRate).setScale(2, RoundingMode.HALF_UP);
        result.setDownPayment(downPayment);

        BigDecimal loanAmount = amount.subtract(downPayment);
        result.setLoanAmount(loanAmount);

    // …（已截断，共 33 行，其余见源码）
```

`InstallmentPlanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:28`；方法体共 1 行）：

```java
        return installmentPlanMapper.selectById(id);
```

`InstallmentPlanServiceImpl.getInterestRateByPeriods`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:145`；方法体共 10 行）：

```java
        for (String rateStr : ratesList) {
            String[] parts = rateStr.split(":");
            if (parts.length == 2) {
                Integer period = Integer.parseInt(parts[0].trim());
                if (period.equals(periods)) {
                    return new BigDecimal(parts[1].trim());
                }
            }
        }
        return new BigDecimal("0.006");
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 49. `GET /api/finance/installment/repayments/pending` — 查询我的待还款列表

- **接口标识**：`GET /api/finance/installment/repayments/pending`（Controller：`InstallmentOrderController.getPendingRepayments`，`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:228`；方法头行 `229`）
- **模块/用途**：`finance`；查询我的待还款列表
- **返回类型**：`ResponseEntity<ApiResponse<List<InstallmentRepayment>>>`

**主要调用链**

- `InstallmentOrderController.getPendingRepayments`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:229`）
  - `InstallmentOrderController.getCurrentUserId`（`src/main/java/com/petshop/finance/controller/InstallmentOrderController.java:242`）
    - `JwtTokenProvider.validateToken`（`src/main/java/com/petshop/security/JwtTokenProvider.java:85`）
      - `JwtTokenProvider.extractAllClaims`（`src/main/java/com/petshop/security/JwtTokenProvider.java:68`）
        - `JwtTokenProvider.getSigningKey`（`src/main/java/com/petshop/security/JwtTokenProvider.java:23`）
      - `JwtTokenProvider.isTokenExpired`（`src/main/java/com/petshop/security/JwtTokenProvider.java:76`）
        - `JwtTokenProvider.extractExpiration`（`src/main/java/com/petshop/security/JwtTokenProvider.java:59`）
          - `JwtTokenProvider.extractClaim`（`src/main/java/com/petshop/security/JwtTokenProvider.java:63`）
            - `JwtTokenProvider.extractAllClaims`（`src/main/java/com/petshop/security/JwtTokenProvider.java:68`） — 已展开（见前）
    - `JwtTokenProvider.getUserIdFromToken`（`src/main/java/com/petshop/security/JwtTokenProvider.java:94`）
      - `JwtTokenProvider.extractAllClaims`（`src/main/java/com/petshop/security/JwtTokenProvider.java:68`） — 已展开（见前）
  - `InstallmentRepaymentServiceImpl.findPendingRepaymentsByUserId`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:145`）
    - `InstallmentRepaymentMapper.selectPendingRepaymentsByUserId` **[READ]** 表 `installment_repayment`；条件：`WHERE o.user_id = #{userId} AND r.status IN ('pending', 'overdue') ORDER BY r.due_date ASC`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentRepaymentMapper.java:100`）；SQL 来源：src/main/java/com/petshop/finance/mapper/InstallmentRepaymentMapper.java:100 (@Select)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`installment_repayment`、`installment_order`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：`InstallmentOrderController.getCurrentUserId` → `JwtTokenProvider.validateToken` [认证鉴权]（InstallmentOrderController:246）；`JwtTokenProvider.validateToken` → `JwtTokenProvider.extractAllClaims` [认证鉴权]（JwtTokenProvider:87）；`JwtTokenProvider.extractAllClaims` → `JwtTokenProvider.getSigningKey` [认证鉴权]（JwtTokenProvider:70）；`JwtTokenProvider.validateToken` → `JwtTokenProvider.isTokenExpired` [认证鉴权]（JwtTokenProvider:88）；`JwtTokenProvider.isTokenExpired` → `JwtTokenProvider.extractExpiration` [认证鉴权]（JwtTokenProvider:77）；`JwtTokenProvider.extractExpiration` → `JwtTokenProvider.extractClaim` [认证鉴权]（JwtTokenProvider:60）；`JwtTokenProvider.extractClaim` → `JwtTokenProvider.extractAllClaims` [认证鉴权]（JwtTokenProvider:64）；`InstallmentOrderController.getCurrentUserId` → `JwtTokenProvider.getUserIdFromToken` [认证鉴权]（InstallmentOrderController:247）；`JwtTokenProvider.getUserIdFromToken` → `JwtTokenProvider.extractAllClaims` [认证鉴权]（JwtTokenProvider:95）
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InstallmentRepaymentMapper.selectPendingRepaymentsByUserId` 查 `installment_repayment`：WHERE o.user_id = #{userId} AND r.status IN ('pending', 'overdue') ORDER BY r.due_date ASC。
  - 跨模块调用：调用链进入其他模块/共享层 Service（见“跨模块调用”）；是否改变其模块状态需结合其写入操作确认。
- **关键分支条件**：
  - [分支] `InstallmentOrderController.getCurrentUserId:244` `bearerToken != null && bearerToken.startsWith("Bearer ")` → `return userId.intValue()`
  - [分支] `InstallmentOrderController.getCurrentUserId:246` `jwtTokenProvider.validateToken(token)` → `return userId.intValue()`
  - [分支] `JwtTokenProvider.getUserIdFromToken:97` `userId instanceof Integer` → `return ((Integer) userId).longValue()`
- **异常触发条件**：
  - `InstallmentOrderController.getCurrentUserId:251` 抛出 `RuntimeException`：`throw new RuntimeException("未授权访问")`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：发现幂等/重复请求相关代码或关键字（），需确认是否真正拦截重复请求
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 233 行）：`return ResponseEntity.ok(ApiResponse.success(repayments));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        Integer userId = getCurrentUserId(httpRequest);
        List<InstallmentRepayment> repayments = installmentRepaymentService.findPendingRepaymentsByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(repayments));
```

`InstallmentRepaymentServiceImpl.findPendingRepaymentsByUserId`（`src/main/java/com/petshop/finance/service/impl/InstallmentRepaymentServiceImpl.java:145`；方法体共 1 行）：

```java
        return installmentRepaymentMapper.selectPendingRepaymentsByUserId(userId);
```

`JwtTokenProvider.validateToken`（`src/main/java/com/petshop/security/JwtTokenProvider.java:85`；方法体共 6 行）：

```java
        try {
            extractAllClaims(token);
            return !isTokenExpired(token);
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
```

`JwtTokenProvider.getUserIdFromToken`（`src/main/java/com/petshop/security/JwtTokenProvider.java:94`；方法体共 6 行）：

```java
        Claims claims = extractAllClaims(token);
        Object userId = claims.get("userId");
        if (userId instanceof Integer) {
            return ((Integer) userId).longValue();
        }
        return (Long) userId;
```

`JwtTokenProvider.extractAllClaims`（`src/main/java/com/petshop/security/JwtTokenProvider.java:68`；方法体共 5 行）：

```java
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
```

`JwtTokenProvider.isTokenExpired`（`src/main/java/com/petshop/security/JwtTokenProvider.java:76`；方法体共 1 行）：

```java
        return extractExpiration(token).before(new Date());
```

`JwtTokenProvider.getSigningKey`（`src/main/java/com/petshop/security/JwtTokenProvider.java:23`；方法体共 1 行）：

```java
        return Keys.hmacShaKeyFor(secret.getBytes());
```

`JwtTokenProvider.extractExpiration`（`src/main/java/com/petshop/security/JwtTokenProvider.java:59`；方法体共 1 行）：

```java
        return extractClaim(token, Claims::getExpiration);
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 50. `POST /api/finance/insurance/callback/policy` — 保单状态回调：接收保险公司保单状态变更回调

- **接口标识**：`POST /api/finance/insurance/callback/policy`（Controller：`InsuranceCallbackController.policyCallback`，`src/main/java/com/petshop/finance/controller/InsuranceCallbackController.java:17`；方法头行 `19`）
- **模块/用途**：`finance`；保单状态回调：接收保险公司保单状态变更回调
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InsuranceCallbackController.policyCallback`（`src/main/java/com/petshop/finance/controller/InsuranceCallbackController.java:19`）
  - `InsuranceCallbackController.verifySign`（`src/main/java/com/petshop/finance/controller/InsuranceCallbackController.java:101`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!verifySign(request.getSign())` 时 → `return ApiResponse.error(401, "签名验证失败")`（InsuranceCallbackController.policyCallback:24）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceCallbackController.policyCallback:24` `!verifySign(request.getSign())` → `return ApiResponse.error(401, "签名验证失败")`
  - [分支] `InsuranceCallbackController.policyCallback:29` `switch (request.getStatus())` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `InsuranceCallbackController.policyCallback:26` 错误返回：`return ApiResponse.error(401, "签名验证失败");`
  - `InsuranceCallbackController.policyCallback:52` 错误返回：`return ApiResponse.error(500, "处理保单回调失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 26 行）：`return ApiResponse.error(401, "签名验证失败");`
  - Controller 返回（第 47 行）：`return ApiResponse.success("保单状态回调处理成功");`
  - Controller 返回（第 52 行）：`return ApiResponse.error(500, "处理保单回调失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                request.getPolicyNumber(), request.getStatus(), request.getExternalPolicyNo());

        try {
            if (!verifySign(request.getSign())) {
                return ApiResponse.error(401, "签名验证失败");
            }

            switch (request.getStatus()) {
                case "ACTIVE":
                    break;
                case "EXPIRED":
                    break;
                case "CANCELLED":
                    break;
                case "SUSPENDED":
                    break;
                default:
                            request.getPolicyNumber(), request.getStatus());
            }

            return ApiResponse.success("保单状态回调处理成功");

        } catch (Exception e) {
                    request.getPolicyNumber(), e.getMessage(), e);
    // …（已截断，共 26 行，其余见源码）
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 51. `POST /api/finance/insurance/callback/claim` — 理赔状态回调：接收保险公司理赔状态变更回调

- **接口标识**：`POST /api/finance/insurance/callback/claim`（Controller：`InsuranceCallbackController.claimCallback`，`src/main/java/com/petshop/finance/controller/InsuranceCallbackController.java:56`；方法头行 `58`）
- **模块/用途**：`finance`；理赔状态回调：接收保险公司理赔状态变更回调
- **返回类型**：`ApiResponse<String>`

**主要调用链**

- `InsuranceCallbackController.claimCallback`（`src/main/java/com/petshop/finance/controller/InsuranceCallbackController.java:58`）
  - `InsuranceCallbackController.verifySign`（`src/main/java/com/petshop/finance/controller/InsuranceCallbackController.java:101`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `!verifySign(request.getSign())` 时 → `return ApiResponse.error(401, "签名验证失败")`（InsuranceCallbackController.claimCallback:63）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceCallbackController.claimCallback:63` `!verifySign(request.getSign())` → `return ApiResponse.error(401, "签名验证失败")`
  - [分支] `InsuranceCallbackController.claimCallback:68` `switch (request.getStatus())` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `InsuranceCallbackController.claimCallback:65` 错误返回：`return ApiResponse.error(401, "签名验证失败");`
  - `InsuranceCallbackController.claimCallback:97` 错误返回：`return ApiResponse.error(500, "处理理赔回调失败: " + e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 65 行）：`return ApiResponse.error(401, "签名验证失败");`
  - Controller 返回（第 92 行）：`return ApiResponse.success("理赔状态回调处理成功");`
  - Controller 返回（第 97 行）：`return ApiResponse.error(500, "处理理赔回调失败: " + e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
                request.getClaimNumber(), request.getStatus(), request.getExternalClaimNo());

        try {
            if (!verifySign(request.getSign())) {
                return ApiResponse.error(401, "签名验证失败");
            }

            switch (request.getStatus()) {
                case "PENDING":
                    break;
                case "REVIEWING":
                    break;
                case "APPROVED":
                            request.getClaimNumber(), request.getApprovedAmount());
                    break;
                case "REJECTED":
                            request.getClaimNumber(), request.getRejectReason());
                    break;
                case "PAID":
                            request.getClaimNumber(), request.getPaidAmount());
                    break;
                default:
                            request.getClaimNumber(), request.getStatus());
            }
    // …（已截断，共 31 行，其余见源码）
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 52. `POST /api/finance/insurance/claim` — 申请理赔

- **接口标识**：`POST /api/finance/insurance/claim`（Controller：`InsuranceClaimController.submitClaim`，`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:35`；方法头行 `36`）
- **模块/用途**：`finance`；申请理赔
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceClaimDTO>>`

**主要调用链**

- `InsuranceClaimController.submitClaim`（`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:36`）
  - `InsuranceClaimServiceImpl.submitClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:43`）
    - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.generateClaimNumber`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:253`）
    - `InsuranceClaimMapper.insert` **[INSERT]** 表 `insurance_claim`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`）
      - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `insurance_claim`（`InsuranceClaimMapper.insert`，字段：claimNumber、policyId、userId、claimAmount、reason、description、evidenceImages、medicalRecords、status、submittedAt）
- **关联数据表**：`insurance_policy`、`insurance_claim`
- **事务边界**：
  - `InsuranceClaimServiceImpl.submitClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:43`）：@Transactional
  - 事务回滚场景：调用链存在 3 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 写入/修改规则：新增 `insurance_claim`：写入字段 [claimNumber、policyId、userId、claimAmount、reason、description、evidenceImages、medicalRecords、status、submittedAt]（InsuranceClaimServiceImpl.submitClaim 内变量 `claim` 的 setter）；使用 `InsuranceClaimMapper.insert`。
  - 拒绝/异常业务规则：当 `policy == null` 时 → `throw new RuntimeException("保单不存在")`（InsuranceClaimServiceImpl.submitClaim:45）；当 `!InsurancePolicyStatus.ACTIVE.getCode().equals(policy.getStatus())` 时 → `throw new RuntimeException("保单状态不允许理赔")`（InsuranceClaimServiceImpl.submitClaim:49）；当 `request.getClaimAmount().compareTo(policy.getCoverageAmount()) > 0` 时 → `throw new RuntimeException("理赔金额不能超过保额")`（InsuranceClaimServiceImpl.submitClaim:53）。
  - 处理分支规则：当 `policy != null` 时 → `dto.setPolicyNumber(policy.getPolicyNumber())`（InsuranceClaimServiceImpl.convertToDTO:266）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceClaimServiceImpl.submitClaim:45` `policy == null` → `throw new RuntimeException("保单不存在")`
  - [拒绝/异常] `InsuranceClaimServiceImpl.submitClaim:49` `!InsurancePolicyStatus.ACTIVE.getCode().equals(policy.getStatus())` → `throw new RuntimeException("保单状态不允许理赔")`
  - [拒绝/异常] `InsuranceClaimServiceImpl.submitClaim:53` `request.getClaimAmount().compareTo(policy.getCoverageAmount()) > 0` → `throw new RuntimeException("理赔金额不能超过保额")`
  - [分支] `InsuranceClaimServiceImpl.convertToDTO:266` `policy != null` → `dto.setPolicyNumber(policy.getPolicyNumber())`
- **异常触发条件**：
  - `InsuranceClaimServiceImpl.submitClaim:46` 抛出 `RuntimeException`：`throw new RuntimeException("保单不存在")`
  - `InsuranceClaimServiceImpl.submitClaim:50` 抛出 `RuntimeException`：`throw new RuntimeException("保单状态不允许理赔")`
  - `InsuranceClaimServiceImpl.submitClaim:54` 抛出 `RuntimeException`：`throw new RuntimeException("理赔金额不能超过保额")`
  - `InsuranceClaimController.submitClaim:40` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("理赔申请提交成功", claim));`
  - `InsuranceClaimController.submitClaim:43` 错误返回：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - `InsuranceClaimController.submitClaim:46` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("提交理赔申请失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceClaimServiceImpl.submitClaim:69` → `InsuranceClaimMapper.insert` **INSERT** `insurance_claim`；字段：claimNumber、policyId、userId、claimAmount、reason、description、evidenceImages、medicalRecords、status、submittedAt（InsuranceClaimServiceImpl.submitClaim 内变量 `claim` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`insurance_claim` UNIQUE(claim_number)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；数据库唯一约束：`insurance_claim` UNIQUE(claim_number)（重复插入将触发约束异常，实际库约束待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 40 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("理赔申请提交成功", claim));`
  - Controller 返回（第 43 行）：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 46 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("提交理赔申请失败：" + e.getMessage()));`
  - 组装/转换：`InsuranceClaimServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：InsuranceClaimServiceImpl.convertToDTO：`BeanUtils.copyProperties(claim, dto)`
- **Controller 实现摘录**：

```java
        try {
            InsuranceClaimDTO claim = insuranceClaimService.submitClaim(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("理赔申请提交成功", claim));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("提交理赔申请失败：" + e.getMessage()));
        }
```

`InsuranceClaimServiceImpl.submitClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:43`；方法体共 28 行）：

```java
        InsurancePolicy policy = insurancePolicyMapper.selectById(request.getPolicyId());
        if (policy == null) {
            throw new RuntimeException("保单不存在");
        }

        if (!InsurancePolicyStatus.ACTIVE.getCode().equals(policy.getStatus())) {
            throw new RuntimeException("保单状态不允许理赔");
        }

        if (request.getClaimAmount().compareTo(policy.getCoverageAmount()) > 0) {
            throw new RuntimeException("理赔金额不能超过保额");
        }

        InsuranceClaim claim = new InsuranceClaim();
        claim.setClaimNumber(generateClaimNumber());
        claim.setPolicyId(request.getPolicyId());
    // …（已截断，共 28 行，其余见源码）
```

`InsuranceClaimServiceImpl.generateClaimNumber`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:253`；方法体共 3 行）：

```java
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomStr = String.format("%06d", new Random().nextInt(1000000));
        return "CLM" + dateStr + randomStr;
```

`InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`；方法体共 11 行）：

```java
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
```

- **尚未确认的问题**：
  - InsuranceClaimController.submitClaim:42 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - InsuranceClaimController.submitClaim:45 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 53. `GET /api/finance/insurance/claim/{id}` — 查询理赔详情

- **接口标识**：`GET /api/finance/insurance/claim/{id}`（Controller：`InsuranceClaimController.getClaimById`，`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:57`；方法头行 `58`）
- **模块/用途**：`finance`；查询理赔详情
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceClaimDTO>>`

**主要调用链**

- `InsuranceClaimController.getClaimById`（`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:58`）
  - `InsuranceClaimServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:75`）
    - `InsuranceClaimMapper.selectById` **[READ]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`）
      - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`insurance_claim`、`insurance_policy`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InsuranceClaimMapper.selectById` 查 `insurance_claim`：主键 id = 入参；`InsurancePolicyMapper.selectById` 查 `insurance_policy`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `claim == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "理赔申请不存在"))`（InsuranceClaimController.getClaimById:61）。
  - 处理分支规则：当 `policy != null` 时 → `dto.setPolicyNumber(policy.getPolicyNumber())`（InsuranceClaimServiceImpl.convertToDTO:266）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceClaimController.getClaimById:61` `claim == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "理赔申请不存在"))`
  - [分支] `InsuranceClaimServiceImpl.convertToDTO:266` `policy != null` → `dto.setPolicyNumber(policy.getPolicyNumber())`
- **异常触发条件**：
  - `InsuranceClaimController.getClaimById:62` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "理赔申请不存在"));`
  - `InsuranceClaimController.getClaimById:67` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询理赔详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 62 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "理赔申请不存在"));`
  - Controller 返回（第 65 行）：`return ResponseEntity.ok(ApiResponse.success(claim));`
  - Controller 返回（第 67 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询理赔详情失败：" + e.getMessage()));`
  - 组装/转换：`InsuranceClaimServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：InsuranceClaimServiceImpl.convertToDTO：`BeanUtils.copyProperties(claim, dto)`
- **Controller 实现摘录**：

```java
        try {
            InsuranceClaimDTO claim = insuranceClaimService.findById(id);
            if (claim == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "理赔申请不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(claim));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询理赔详情失败：" + e.getMessage()));
        }
```

`InsuranceClaimServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:75`；方法体共 2 行）：

```java
        InsuranceClaim claim = insuranceClaimMapper.selectById(id);
        return claim != null ? convertToDTO(claim) : null;
```

`InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`；方法体共 11 行）：

```java
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 54. `GET /api/finance/insurance/claim/my` — 查询我的理赔列表

- **接口标识**：`GET /api/finance/insurance/claim/my`（Controller：`InsuranceClaimController.getMyClaims`，`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:81`；方法头行 `82`）
- **模块/用途**：`finance`；查询我的理赔列表
- **返回类型**：`ResponseEntity<ApiResponse<Page<InsuranceClaimDTO>>>`

**主要调用链**

- `InsuranceClaimController.getMyClaims`（`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:82`）
  - `InsuranceClaimServiceImpl.findByUserIdAndStatus`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:103`）
    - `InsuranceClaimMapper.selectPage` **[READ]** 表 `insurance_claim`；条件：`Wrapper/条件对象：page, wrapper`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`）
      - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `InsuranceClaimServiceImpl.findByUserId`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:87`）
    - `InsuranceClaimMapper.selectPage` **[READ]** 表 `insurance_claim`；条件：`Wrapper/条件对象：page, wrapper`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`insurance_claim`、`insurance_policy`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InsuranceClaimMapper.selectPage` 查 `insurance_claim`：Wrapper/条件对象：page, wrapper；Wrapper: wrapper..eq(InsuranceClaim::getUserId, userId)；`InsurancePolicyMapper.selectById` 查 `insurance_policy`：主键 id = 入参。
  - 处理分支规则：当 `policy != null` 时 → `dto.setPolicyNumber(policy.getPolicyNumber())`（InsuranceClaimServiceImpl.convertToDTO:266）。
- **关键分支条件**：
  - [分支] `InsuranceClaimController.getMyClaims:90` `status != null && !status.trim().isEmpty()` → `claims = insuranceClaimService.findByUserIdAndStatus(userId, status, pageable)`
  - [分支] `InsuranceClaimController.getMyClaims:92` `else（前面条件均不满足）` → `claims = insuranceClaimService.findByUserId(userId, pageable)`
  - [分支] `InsuranceClaimServiceImpl.convertToDTO:266` `policy != null` → `dto.setPolicyNumber(policy.getPolicyNumber())`
- **异常触发条件**：
  - `InsuranceClaimController.getMyClaims:97` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询理赔列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 95 行）：`return ResponseEntity.ok(ApiResponse.success(claims));`
  - Controller 返回（第 97 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询理赔列表失败：" + e.getMessage()));`
  - 组装/转换：`InsuranceClaimServiceImpl.findByUserIdAndStatus` 存在集合/流式/属性拷贝聚合；`InsuranceClaimServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合；`InsuranceClaimServiceImpl.findByUserId` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：InsuranceClaimServiceImpl.convertToDTO：`BeanUtils.copyProperties(claim, dto)`
- **Controller 实现摘录**：

```java
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InsuranceClaimDTO> claims;
            if (status != null && !status.trim().isEmpty()) {
                claims = insuranceClaimService.findByUserIdAndStatus(userId, status, pageable);
            } else {
                claims = insuranceClaimService.findByUserId(userId, pageable);
            }
            return ResponseEntity.ok(ApiResponse.success(claims));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询理赔列表失败：" + e.getMessage()));
        }
```

`InsuranceClaimServiceImpl.findByUserIdAndStatus`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:103`；方法体共 13 行）：

```java
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> page =
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsuranceClaim> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsuranceClaim::getUserId, userId)
                .eq(InsuranceClaim::getStatus, status)
                .orderByDesc(InsuranceClaim::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> result = insuranceClaimMapper.selectPage(page, wrapper);

        List<InsuranceClaimDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtoList, pageable, result.getTotal());
```

`InsuranceClaimServiceImpl.findByUserId`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:87`；方法体共 12 行）：

```java
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> page =
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsuranceClaim> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsuranceClaim::getUserId, userId)
                .orderByDesc(InsuranceClaim::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> result = insuranceClaimMapper.selectPage(page, wrapper);

        List<InsuranceClaimDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtoList, pageable, result.getTotal());
```

`InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`；方法体共 11 行）：

```java
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 55. `GET /api/finance/insurance/claim` — 查询所有理赔列表（管理员权限）

- **接口标识**：`GET /api/finance/insurance/claim`（Controller：`InsuranceClaimController.getAllClaims`，`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:109`；方法头行 `110`）
- **模块/用途**：`finance`；查询所有理赔列表（管理员权限）
- **返回类型**：`ResponseEntity<ApiResponse<Page<InsuranceClaimDTO>>>`

**主要调用链**

- `InsuranceClaimController.getAllClaims`（`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:110`）
  - `InsuranceClaimServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:120`）
    - `InsuranceClaimMapper.selectPage` **[READ]** 表 `insurance_claim`；条件：`Wrapper/条件对象：page, wrapper`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`）
      - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`insurance_claim`、`insurance_policy`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InsuranceClaimMapper.selectPage` 查 `insurance_claim`：Wrapper/条件对象：page, wrapper；Wrapper: wrapper..orderByDesc(InsuranceClaim::getCreatedAt)；`InsurancePolicyMapper.selectById` 查 `insurance_policy`：主键 id = 入参。
  - 处理分支规则：当 `policy != null` 时 → `dto.setPolicyNumber(policy.getPolicyNumber())`（InsuranceClaimServiceImpl.convertToDTO:266）。
- **关键分支条件**：
  - [分支] `InsuranceClaimServiceImpl.convertToDTO:266` `policy != null` → `dto.setPolicyNumber(policy.getPolicyNumber())`
- **异常触发条件**：
  - `InsuranceClaimController.getAllClaims:118` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询理赔列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 116 行）：`return ResponseEntity.ok(ApiResponse.success(claims));`
  - Controller 返回（第 118 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询理赔列表失败：" + e.getMessage()));`
  - 组装/转换：`InsuranceClaimServiceImpl.findAll` 存在集合/流式/属性拷贝聚合；`InsuranceClaimServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：InsuranceClaimServiceImpl.convertToDTO：`BeanUtils.copyProperties(claim, dto)`
- **Controller 实现摘录**：

```java
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InsuranceClaimDTO> claims = insuranceClaimService.findAll(pageable);
            return ResponseEntity.ok(ApiResponse.success(claims));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询理赔列表失败：" + e.getMessage()));
        }
```

`InsuranceClaimServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:120`；方法体共 11 行）：

```java
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> page =
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsuranceClaim> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(InsuranceClaim::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> result = insuranceClaimMapper.selectPage(page, wrapper);

        List<InsuranceClaimDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtoList, pageable, result.getTotal());
```

`InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`；方法体共 11 行）：

```java
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 56. `PUT /api/finance/insurance/claim/{id}/audit` — 审核理赔（管理员权限）

- **接口标识**：`PUT /api/finance/insurance/claim/{id}/audit`（Controller：`InsuranceClaimController.auditClaim`，`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:133`；方法头行 `134`）
- **模块/用途**：`finance`；审核理赔（管理员权限）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceClaimDTO>>`

**主要调用链**

- `InsuranceClaimController.auditClaim`（`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:134`）
  - `InsuranceClaimServiceImpl.auditClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:136`）
    - `InsuranceClaimMapper.selectById` **[READ]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimMapper.updateById` **[UPDATE]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`）
      - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `insurance_claim`（`InsuranceClaimMapper.updateById`，字段：status、reviewerId、reviewComment、reviewedAt、approvedAmount、updatedAt）
- **关联数据表**：`insurance_claim`、`insurance_policy`
- **事务边界**：
  - `InsuranceClaimServiceImpl.auditClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:136`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `insurance_claim`：可写字段/赋值 [status、reviewerId、reviewComment、reviewedAt、approvedAmount、updatedAt]（InsuranceClaimServiceImpl.auditClaim 内变量 `claim` 的 setter）；`InsuranceClaimMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（InsuranceClaimController.auditClaim:144）；当 `claim == null` 时 → `throw new RuntimeException("理赔申请不存在")`（InsuranceClaimServiceImpl.auditClaim:138）。
  - 处理分支规则：当 `approvedAmount != null` 时 → `claim.setApprovedAmount(approvedAmount)`（InsuranceClaimServiceImpl.auditClaim:146）；当 `policy != null` 时 → `dto.setPolicyNumber(policy.getPolicyNumber())`（InsuranceClaimServiceImpl.convertToDTO:266）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceClaimController.auditClaim:144` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
  - [拒绝/异常] `InsuranceClaimServiceImpl.auditClaim:138` `claim == null` → `throw new RuntimeException("理赔申请不存在")`
  - [分支] `InsuranceClaimServiceImpl.auditClaim:146` `approvedAmount != null` → `claim.setApprovedAmount(approvedAmount)`
  - [分支] `InsuranceClaimServiceImpl.convertToDTO:266` `policy != null` → `dto.setPolicyNumber(policy.getPolicyNumber())`
- **异常触发条件**：
  - `InsuranceClaimServiceImpl.auditClaim:139` 抛出 `RuntimeException`：`throw new RuntimeException("理赔申请不存在")`
  - `InsuranceClaimController.auditClaim:145` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `InsuranceClaimController.auditClaim:148` 错误返回：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - `InsuranceClaimController.auditClaim:151` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("审核理赔失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceClaimServiceImpl.auditClaim:151` → `InsuranceClaimMapper.updateById` **UPDATE** `insurance_claim`；字段：status、reviewerId、reviewComment、reviewedAt、approvedAmount、updatedAt（InsuranceClaimServiceImpl.auditClaim 内变量 `claim` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InsuranceClaimMapper.selectById`→`insurance_claim`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`insurance_claim` UNIQUE(claim_number)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`insurance_claim` 先读后写（`InsuranceClaimMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 142 行）：`return ResponseEntity.ok(ApiResponse.success("理赔审核成功", claim));`
  - Controller 返回（第 145 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 148 行）：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 151 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("审核理赔失败：" + e.getMessage()));`
  - 组装/转换：`InsuranceClaimServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：InsuranceClaimServiceImpl.convertToDTO：`BeanUtils.copyProperties(claim, dto)`
- **Controller 实现摘录**：

```java
        try {
            InsuranceClaimDTO claim = insuranceClaimService.auditClaim(id, status, reviewerId, reviewComment, approvedAmount);
            return ResponseEntity.ok(ApiResponse.success("理赔审核成功", claim));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("审核理赔失败：" + e.getMessage()));
        }
```

`InsuranceClaimServiceImpl.auditClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:136`；方法体共 17 行）：

```java
        InsuranceClaim claim = insuranceClaimMapper.selectById(id);
        if (claim == null) {
            throw new RuntimeException("理赔申请不存在");
        }

        claim.setStatus(status);
        claim.setReviewerId(reviewerId);
        claim.setReviewComment(reviewComment);
        claim.setReviewedAt(LocalDateTime.now());
        if (approvedAmount != null) {
            claim.setApprovedAmount(approvedAmount);
        }
        claim.setUpdatedAt(LocalDateTime.now());

        insuranceClaimMapper.updateById(claim);

    // …（已截断，共 17 行，其余见源码）
```

`InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`；方法体共 11 行）：

```java
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
```

- **尚未确认的问题**：
  - InsuranceClaimController.auditClaim:143 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - InsuranceClaimController.auditClaim:150 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 57. `PUT /api/finance/insurance/claim/{id}/approve` — 批准理赔（管理员权限）

- **接口标识**：`PUT /api/finance/insurance/claim/{id}/approve`（Controller：`InsuranceClaimController.approveClaim`，`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:165`；方法头行 `166`）
- **模块/用途**：`finance`；批准理赔（管理员权限）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceClaimDTO>>`

**主要调用链**

- `InsuranceClaimController.approveClaim`（`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:166`）
  - `InsuranceClaimServiceImpl.approveClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:158`）
    - `InsuranceClaimMapper.selectById` **[READ]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimMapper.updateById` **[UPDATE]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`）
      - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `insurance_claim`（`InsuranceClaimMapper.updateById`，字段：status、reviewerId、reviewComment、approvedAmount、reviewedAt、updatedAt）
- **关联数据表**：`insurance_claim`、`insurance_policy`
- **事务边界**：
  - `InsuranceClaimServiceImpl.approveClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:158`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `insurance_claim`：可写字段/赋值 [status、reviewerId、reviewComment、approvedAmount、reviewedAt、updatedAt]（InsuranceClaimServiceImpl.approveClaim 内变量 `claim` 的 setter）；`InsuranceClaimMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（InsuranceClaimController.approveClaim:175）；当 `claim == null` 时 → `throw new RuntimeException("理赔申请不存在")`（InsuranceClaimServiceImpl.approveClaim:160）；当 `!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())` 时 → `throw new RuntimeException("当前理赔状态不允许批准")`（InsuranceClaimServiceImpl.approveClaim:164）。
  - 处理分支规则：当 `policy != null` 时 → `dto.setPolicyNumber(policy.getPolicyNumber())`（InsuranceClaimServiceImpl.convertToDTO:266）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceClaimController.approveClaim:175` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
  - [拒绝/异常] `InsuranceClaimServiceImpl.approveClaim:160` `claim == null` → `throw new RuntimeException("理赔申请不存在")`
  - [拒绝/异常] `InsuranceClaimServiceImpl.approveClaim:164` `!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())` → `throw new RuntimeException("当前理赔状态不允许批准")`
  - [分支] `InsuranceClaimServiceImpl.convertToDTO:266` `policy != null` → `dto.setPolicyNumber(policy.getPolicyNumber())`
- **异常触发条件**：
  - `InsuranceClaimServiceImpl.approveClaim:161` 抛出 `RuntimeException`：`throw new RuntimeException("理赔申请不存在")`
  - `InsuranceClaimServiceImpl.approveClaim:165` 抛出 `RuntimeException`：`throw new RuntimeException("当前理赔状态不允许批准")`
  - `InsuranceClaimController.approveClaim:176` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `InsuranceClaimController.approveClaim:179` 错误返回：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - `InsuranceClaimController.approveClaim:182` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("批准理赔失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceClaimServiceImpl.approveClaim:175` → `InsuranceClaimMapper.updateById` **UPDATE** `insurance_claim`；字段：status、reviewerId、reviewComment、approvedAmount、reviewedAt、updatedAt（InsuranceClaimServiceImpl.approveClaim 内变量 `claim` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InsuranceClaimMapper.selectById`→`insurance_claim`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`insurance_claim` UNIQUE(claim_number)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`insurance_claim` 先读后写（`InsuranceClaimMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 173 行）：`return ResponseEntity.ok(ApiResponse.success("理赔已批准", claim));`
  - Controller 返回（第 176 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 179 行）：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 182 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("批准理赔失败：" + e.getMessage()));`
  - 组装/转换：`InsuranceClaimServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：InsuranceClaimServiceImpl.convertToDTO：`BeanUtils.copyProperties(claim, dto)`
- **Controller 实现摘录**：

```java
        try {
            InsuranceClaimDTO claim = insuranceClaimService.approveClaim(id, reviewerId, reviewComment, approvedAmount);
            return ResponseEntity.ok(ApiResponse.success("理赔已批准", claim));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("批准理赔失败：" + e.getMessage()));
        }
```

`InsuranceClaimServiceImpl.approveClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:158`；方法体共 19 行）：

```java
        InsuranceClaim claim = insuranceClaimMapper.selectById(id);
        if (claim == null) {
            throw new RuntimeException("理赔申请不存在");
        }

        if (!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())) {
            throw new RuntimeException("当前理赔状态不允许批准");
        }

        claim.setStatus(InsuranceClaimStatus.APPROVED.getCode());
        claim.setReviewerId(reviewerId);
        claim.setReviewComment(reviewComment);
        claim.setApprovedAmount(approvedAmount);
        claim.setReviewedAt(LocalDateTime.now());
        claim.setUpdatedAt(LocalDateTime.now());

    // …（已截断，共 19 行，其余见源码）
```

`InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`；方法体共 11 行）：

```java
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
```

- **尚未确认的问题**：
  - InsuranceClaimController.approveClaim:174 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - InsuranceClaimController.approveClaim:181 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 58. `PUT /api/finance/insurance/claim/{id}/reject` — 拒绝理赔（管理员权限）

- **接口标识**：`PUT /api/finance/insurance/claim/{id}/reject`（Controller：`InsuranceClaimController.rejectClaim`，`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:195`；方法头行 `196`）
- **模块/用途**：`finance`；拒绝理赔（管理员权限）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceClaimDTO>>`

**主要调用链**

- `InsuranceClaimController.rejectClaim`（`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:196`）
  - `InsuranceClaimServiceImpl.rejectClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:182`）
    - `InsuranceClaimMapper.selectById` **[READ]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimMapper.updateById` **[UPDATE]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`）
      - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `insurance_claim`（`InsuranceClaimMapper.updateById`，字段：status、reviewerId、reviewComment、reviewedAt、updatedAt）
- **关联数据表**：`insurance_claim`、`insurance_policy`
- **事务边界**：
  - `InsuranceClaimServiceImpl.rejectClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:182`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `insurance_claim`：可写字段/赋值 [status、reviewerId、reviewComment、reviewedAt、updatedAt]（InsuranceClaimServiceImpl.rejectClaim 内变量 `claim` 的 setter）；`InsuranceClaimMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（InsuranceClaimController.rejectClaim:204）；当 `claim == null` 时 → `throw new RuntimeException("理赔申请不存在")`（InsuranceClaimServiceImpl.rejectClaim:184）；当 `!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())` 时 → `throw new RuntimeException("当前理赔状态不允许拒绝")`（InsuranceClaimServiceImpl.rejectClaim:188）。
  - 处理分支规则：当 `policy != null` 时 → `dto.setPolicyNumber(policy.getPolicyNumber())`（InsuranceClaimServiceImpl.convertToDTO:266）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceClaimController.rejectClaim:204` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
  - [拒绝/异常] `InsuranceClaimServiceImpl.rejectClaim:184` `claim == null` → `throw new RuntimeException("理赔申请不存在")`
  - [拒绝/异常] `InsuranceClaimServiceImpl.rejectClaim:188` `!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())` → `throw new RuntimeException("当前理赔状态不允许拒绝")`
  - [分支] `InsuranceClaimServiceImpl.convertToDTO:266` `policy != null` → `dto.setPolicyNumber(policy.getPolicyNumber())`
- **异常触发条件**：
  - `InsuranceClaimServiceImpl.rejectClaim:185` 抛出 `RuntimeException`：`throw new RuntimeException("理赔申请不存在")`
  - `InsuranceClaimServiceImpl.rejectClaim:189` 抛出 `RuntimeException`：`throw new RuntimeException("当前理赔状态不允许拒绝")`
  - `InsuranceClaimController.rejectClaim:205` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `InsuranceClaimController.rejectClaim:208` 错误返回：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - `InsuranceClaimController.rejectClaim:211` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("拒绝理赔失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceClaimServiceImpl.rejectClaim:198` → `InsuranceClaimMapper.updateById` **UPDATE** `insurance_claim`；字段：status、reviewerId、reviewComment、reviewedAt、updatedAt（InsuranceClaimServiceImpl.rejectClaim 内变量 `claim` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InsuranceClaimMapper.selectById`→`insurance_claim`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`insurance_claim` UNIQUE(claim_number)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`insurance_claim` 先读后写（`InsuranceClaimMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 202 行）：`return ResponseEntity.ok(ApiResponse.success("理赔已拒绝", claim));`
  - Controller 返回（第 205 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 208 行）：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 211 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("拒绝理赔失败：" + e.getMessage()));`
  - 组装/转换：`InsuranceClaimServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：InsuranceClaimServiceImpl.convertToDTO：`BeanUtils.copyProperties(claim, dto)`
- **Controller 实现摘录**：

```java
        try {
            InsuranceClaimDTO claim = insuranceClaimService.rejectClaim(id, reviewerId, reviewComment);
            return ResponseEntity.ok(ApiResponse.success("理赔已拒绝", claim));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("拒绝理赔失败：" + e.getMessage()));
        }
```

`InsuranceClaimServiceImpl.rejectClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:182`；方法体共 18 行）：

```java
        InsuranceClaim claim = insuranceClaimMapper.selectById(id);
        if (claim == null) {
            throw new RuntimeException("理赔申请不存在");
        }

        if (!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())) {
            throw new RuntimeException("当前理赔状态不允许拒绝");
        }

        claim.setStatus(InsuranceClaimStatus.REJECTED.getCode());
        claim.setReviewerId(reviewerId);
        claim.setReviewComment(reviewComment);
        claim.setReviewedAt(LocalDateTime.now());
        claim.setUpdatedAt(LocalDateTime.now());

        insuranceClaimMapper.updateById(claim);
    // …（已截断，共 18 行，其余见源码）
```

`InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`；方法体共 11 行）：

```java
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
```

- **尚未确认的问题**：
  - InsuranceClaimController.rejectClaim:203 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - InsuranceClaimController.rejectClaim:210 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 59. `PUT /api/finance/insurance/claim/{id}/paid` — 标记为已赔付（管理员权限）

- **接口标识**：`PUT /api/finance/insurance/claim/{id}/paid`（Controller：`InsuranceClaimController.markAsPaid`，`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:222`；方法头行 `223`）
- **模块/用途**：`finance`；标记为已赔付（管理员权限）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceClaimDTO>>`

**主要调用链**

- `InsuranceClaimController.markAsPaid`（`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:223`）
  - `InsuranceClaimServiceImpl.markAsPaid`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:205`）
    - `InsuranceClaimMapper.selectById` **[READ]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimMapper.updateById` **[UPDATE]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsurancePolicyMapper.updateById` **[UPDATE]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`）
      - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `insurance_claim`（`InsuranceClaimMapper.updateById`，字段：status、paidAt、updatedAt）；`UPDATE` `insurance_policy`（`InsurancePolicyMapper.updateById`，字段：status、updatedAt）
- **关联数据表**：`insurance_claim`、`insurance_policy`
- **事务边界**：
  - `InsuranceClaimServiceImpl.markAsPaid`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:205`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `insurance_claim`：可写字段/赋值 [status、paidAt、updatedAt]（InsuranceClaimServiceImpl.markAsPaid 内变量 `claim` 的 setter）；`InsuranceClaimMapper.updateById`，条件 `主键 id = 入参`；修改 `insurance_policy`：可写字段/赋值 [status、updatedAt]（InsuranceClaimServiceImpl.markAsPaid 内变量 `policy` 的 setter）；`InsurancePolicyMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（InsuranceClaimController.markAsPaid:228）；当 `claim == null` 时 → `throw new RuntimeException("理赔申请不存在")`（InsuranceClaimServiceImpl.markAsPaid:207）；当 `!InsuranceClaimStatus.APPROVED.getCode().equals(claim.getStatus())` 时 → `throw new RuntimeException("当前理赔状态不允许标记为已赔付")`（InsuranceClaimServiceImpl.markAsPaid:211）。
  - 处理分支规则：当 `policy != null` 时 → `policy.setStatus(InsurancePolicyStatus.CLAIMED.getCode()); policy.setUpdatedAt(LocalDateTime.now())`（InsuranceClaimServiceImpl.markAsPaid:222）；当 `policy != null` 时 → `dto.setPolicyNumber(policy.getPolicyNumber())`（InsuranceClaimServiceImpl.convertToDTO:266）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceClaimController.markAsPaid:228` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
  - [拒绝/异常] `InsuranceClaimServiceImpl.markAsPaid:207` `claim == null` → `throw new RuntimeException("理赔申请不存在")`
  - [拒绝/异常] `InsuranceClaimServiceImpl.markAsPaid:211` `!InsuranceClaimStatus.APPROVED.getCode().equals(claim.getStatus())` → `throw new RuntimeException("当前理赔状态不允许标记为已赔付")`
  - [分支] `InsuranceClaimServiceImpl.markAsPaid:222` `policy != null` → `policy.setStatus(InsurancePolicyStatus.CLAIMED.getCode()); policy.setUpdatedAt(LocalDateTime.now())`
  - [分支] `InsuranceClaimServiceImpl.convertToDTO:266` `policy != null` → `dto.setPolicyNumber(policy.getPolicyNumber())`
- **异常触发条件**：
  - `InsuranceClaimServiceImpl.markAsPaid:208` 抛出 `RuntimeException`：`throw new RuntimeException("理赔申请不存在")`
  - `InsuranceClaimServiceImpl.markAsPaid:212` 抛出 `RuntimeException`：`throw new RuntimeException("当前理赔状态不允许标记为已赔付")`
  - `InsuranceClaimController.markAsPaid:229` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `InsuranceClaimController.markAsPaid:232` 错误返回：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - `InsuranceClaimController.markAsPaid:235` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("标记已赔付失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceClaimServiceImpl.markAsPaid:219` → `InsuranceClaimMapper.updateById` **UPDATE** `insurance_claim`；字段：status、paidAt、updatedAt（InsuranceClaimServiceImpl.markAsPaid 内变量 `claim` 的 setter）
  - `InsuranceClaimServiceImpl.markAsPaid:225` → `InsurancePolicyMapper.updateById` **UPDATE** `insurance_policy`；字段：status、updatedAt（InsuranceClaimServiceImpl.markAsPaid 内变量 `policy` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InsuranceClaimMapper.selectById`→`insurance_claim`、`InsurancePolicyMapper.selectById`→`insurance_policy`、`InsurancePolicyMapper.selectById`→`insurance_policy`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`insurance_claim` UNIQUE(claim_number)；`insurance_policy` UNIQUE(policy_number)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`insurance_claim` 先读后写（`InsuranceClaimMapper.updateById`）；`insurance_policy` 先读后写（`InsurancePolicyMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 226 行）：`return ResponseEntity.ok(ApiResponse.success("理赔已标记为已赔付", claim));`
  - Controller 返回（第 229 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 232 行）：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 235 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("标记已赔付失败：" + e.getMessage()));`
  - 组装/转换：`InsuranceClaimServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：InsuranceClaimServiceImpl.convertToDTO：`BeanUtils.copyProperties(claim, dto)`
- **Controller 实现摘录**：

```java
        try {
            InsuranceClaimDTO claim = insuranceClaimService.markAsPaid(id);
            return ResponseEntity.ok(ApiResponse.success("理赔已标记为已赔付", claim));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("标记已赔付失败：" + e.getMessage()));
        }
```

`InsuranceClaimServiceImpl.markAsPaid`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:205`；方法体共 23 行）：

```java
        InsuranceClaim claim = insuranceClaimMapper.selectById(id);
        if (claim == null) {
            throw new RuntimeException("理赔申请不存在");
        }

        if (!InsuranceClaimStatus.APPROVED.getCode().equals(claim.getStatus())) {
            throw new RuntimeException("当前理赔状态不允许标记为已赔付");
        }

        claim.setStatus(InsuranceClaimStatus.PAID.getCode());
        claim.setPaidAt(LocalDateTime.now());
        claim.setUpdatedAt(LocalDateTime.now());

        insuranceClaimMapper.updateById(claim);

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
    // …（已截断，共 23 行，其余见源码）
```

`InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`；方法体共 11 行）：

```java
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
```

- **尚未确认的问题**：
  - InsuranceClaimController.markAsPaid:227 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - InsuranceClaimController.markAsPaid:234 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 60. `GET /api/finance/insurance/claim/policy/{policyId}` — 根据保单 ID 查询理赔列表

- **接口标识**：`GET /api/finance/insurance/claim/policy/{policyId}`（Controller：`InsuranceClaimController.getClaimsByPolicyId`，`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:246`；方法头行 `247`）
- **模块/用途**：`finance`；根据保单 ID 查询理赔列表
- **返回类型**：`ResponseEntity<ApiResponse<java.util.List<InsuranceClaimDTO>>>`

**主要调用链**

- `InsuranceClaimController.getClaimsByPolicyId`（`src/main/java/com/petshop/finance/controller/InsuranceClaimController.java:247`）
  - `InsuranceClaimServiceImpl.findByPolicyId`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:232`）
    - `InsuranceClaimMapper.selectByPolicyId` **[READ]** 表 `insurance_claim`；条件：`WHERE policy_id = #{policyId} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:18`）；SQL 来源：src/main/resources/mapper/InsuranceClaimMapper.xml (XML)
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`）
      - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`insurance_claim`、`insurance_policy`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InsuranceClaimMapper.selectByPolicyId` 查 `insurance_claim`：WHERE policy_id = #{policyId} ORDER BY created_at DESC；`InsurancePolicyMapper.selectById` 查 `insurance_policy`：主键 id = 入参。
  - 处理分支规则：当 `policy != null` 时 → `dto.setPolicyNumber(policy.getPolicyNumber())`（InsuranceClaimServiceImpl.convertToDTO:266）。
- **关键分支条件**：
  - [分支] `InsuranceClaimServiceImpl.convertToDTO:266` `policy != null` → `dto.setPolicyNumber(policy.getPolicyNumber())`
- **异常触发条件**：
  - `InsuranceClaimController.getClaimsByPolicyId:253` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询理赔列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 251 行）：`return ResponseEntity.ok(ApiResponse.success(claims));`
  - Controller 返回（第 253 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询理赔列表失败：" + e.getMessage()));`
  - 组装/转换：`InsuranceClaimServiceImpl.findByPolicyId` 存在集合/流式/属性拷贝聚合；`InsuranceClaimServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：InsuranceClaimServiceImpl.convertToDTO：`BeanUtils.copyProperties(claim, dto)`
- **Controller 实现摘录**：

```java
        try {
            java.util.List<InsuranceClaimDTO> claims = insuranceClaimService.findByPolicyId(policyId);
            return ResponseEntity.ok(ApiResponse.success(claims));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询理赔列表失败：" + e.getMessage()));
        }
```

`InsuranceClaimServiceImpl.findByPolicyId`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:232`；方法体共 4 行）：

```java
        List<InsuranceClaim> claims = insuranceClaimMapper.selectByPolicyId(policyId);
        return claims.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
```

`InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`；方法体共 11 行）：

```java
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
```

- **尚未确认的问题**：
  - XML 动态 SQL：已静态展开为 SQL 摘要，`<if>` 等动态条件组合以运行时参数为准

### 61. `POST /api/finance/insurance/policy` — 购买保险

- **接口标识**：`POST /api/finance/insurance/policy`（Controller：`InsurancePolicyController.purchaseInsurance`，`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:34`；方法头行 `35`）
- **模块/用途**：`finance`；购买保险
- **返回类型**：`ResponseEntity<ApiResponse<InsurancePolicyDTO>>`

**主要调用链**

- `InsurancePolicyController.purchaseInsurance`（`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:35`）
  - `InsurancePolicyServiceImpl.purchaseInsurance`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:24`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InsurancePolicyServiceImpl.purchaseInsurance`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 权限/校验：未发现角色/权限注解；request: @Valid。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 源码未发现显式条件分支；业务规则主要体现在调用链实现与外部/缓存语义中（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `InsurancePolicyController.purchaseInsurance:39` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("保险购买成功", policy));`
  - `InsurancePolicyController.purchaseInsurance:42` 错误返回：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - `InsurancePolicyController.purchaseInsurance:45` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("购买保险失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 39 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("保险购买成功", policy));`
  - Controller 返回（第 42 行）：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 45 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("购买保险失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InsurancePolicyDTO policy = insurancePolicyService.purchaseInsurance(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("保险购买成功", policy));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("购买保险失败：" + e.getMessage()));
        }
```

`InsurancePolicyServiceImpl.purchaseInsurance`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:24`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InsurancePolicyServiceImpl.purchaseInsurance），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 62. `GET /api/finance/insurance/policy/{id}` — 查询保单详情

- **接口标识**：`GET /api/finance/insurance/policy/{id}`（Controller：`InsurancePolicyController.getPolicyById`，`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:56`；方法头行 `57`）
- **模块/用途**：`finance`；查询保单详情
- **返回类型**：`ResponseEntity<ApiResponse<InsurancePolicyDTO>>`

**主要调用链**

- `InsurancePolicyController.getPolicyById`（`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:57`）
  - `InsurancePolicyServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:29`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InsurancePolicyServiceImpl.findById`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
  - 拒绝/异常业务规则：当 `policy == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "保单不存在"))`（InsurancePolicyController.getPolicyById:60）。
- **关键分支条件**：
  - [拒绝/异常] `InsurancePolicyController.getPolicyById:60` `policy == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "保单不存在"))`
- **异常触发条件**：
  - `InsurancePolicyController.getPolicyById:61` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "保单不存在"));`
  - `InsurancePolicyController.getPolicyById:66` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保单详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 61 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "保单不存在"));`
  - Controller 返回（第 64 行）：`return ResponseEntity.ok(ApiResponse.success(policy));`
  - Controller 返回（第 66 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保单详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InsurancePolicyDTO policy = insurancePolicyService.findById(id);
            if (policy == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "保单不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(policy));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保单详情失败：" + e.getMessage()));
        }
```

`InsurancePolicyServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:29`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InsurancePolicyServiceImpl.findById），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 63. `GET /api/finance/insurance/policy/my` — 查询我的保单列表

- **接口标识**：`GET /api/finance/insurance/policy/my`（Controller：`InsurancePolicyController.getMyPolicies`，`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:80`；方法头行 `81`）
- **模块/用途**：`finance`；查询我的保单列表
- **返回类型**：`ResponseEntity<ApiResponse<Page<InsurancePolicyDTO>>>`

**主要调用链**

- `InsurancePolicyController.getMyPolicies`（`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:81`）
  - `InsurancePolicyServiceImpl.findByUserIdAndStatus`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:44`）
  - `InsurancePolicyServiceImpl.findByUserId`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:39`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - [分支] `InsurancePolicyController.getMyPolicies:89` `status != null && !status.trim().isEmpty()` → `policies = insurancePolicyService.findByUserIdAndStatus(userId, status, pageable.getPageNumber() + 1, pageable.getPageSize())`
  - [分支] `InsurancePolicyController.getMyPolicies:91` `else（前面条件均不满足）` → `policies = insurancePolicyService.findByUserId(userId, pageable.getPageNumber() + 1, pageable.getPageSize())`
- **异常触发条件**：
  - `InsurancePolicyController.getMyPolicies:96` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保单列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 94 行）：`return ResponseEntity.ok(ApiResponse.success(policies));`
  - Controller 返回（第 96 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保单列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InsurancePolicyDTO> policies;
            if (status != null && !status.trim().isEmpty()) {
                policies = insurancePolicyService.findByUserIdAndStatus(userId, status, pageable.getPageNumber() + 1, pageable.getPageSize());
            } else {
                policies = insurancePolicyService.findByUserId(userId, pageable.getPageNumber() + 1, pageable.getPageSize());
            }
            return ResponseEntity.ok(ApiResponse.success(policies));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保单列表失败：" + e.getMessage()));
        }
```

`InsurancePolicyServiceImpl.findByUserIdAndStatus`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:44`；方法体共 1 行）：

```java
        return new Page<>(page, size);
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 64. `GET /api/finance/insurance/policy` — 查询所有保单列表（管理员权限）

- **接口标识**：`GET /api/finance/insurance/policy`（Controller：`InsurancePolicyController.getAllPolicies`，`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:108`；方法头行 `109`）
- **模块/用途**：`finance`；查询所有保单列表（管理员权限）
- **返回类型**：`ResponseEntity<ApiResponse<Page<InsurancePolicyDTO>>>`

**主要调用链**

- `InsurancePolicyController.getAllPolicies`（`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:109`）
  - `InsurancePolicyServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:49`）

- **可能产生的副作用**：未发生数据库写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `InsurancePolicyController.getAllPolicies:117` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保单列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 115 行）：`return ResponseEntity.ok(ApiResponse.success(policies));`
  - Controller 返回（第 117 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保单列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InsurancePolicyDTO> policies = insurancePolicyService.findAll(pageable.getPageNumber() + 1, pageable.getPageSize());
            return ResponseEntity.ok(ApiResponse.success(policies));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保单列表失败：" + e.getMessage()));
        }
```

`InsurancePolicyServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:49`；方法体共 1 行）：

```java
        return new Page<>(page, size);
```

- **尚未确认的问题**：
  - 未追踪到 Mapper/Repository 调用：数据来源需确认（可能为常量、配置、缓存、内存计算或未解析调用）

### 65. `PUT /api/finance/insurance/policy/{id}/cancel` — 取消保单

- **接口标识**：`PUT /api/finance/insurance/policy/{id}/cancel`（Controller：`InsurancePolicyController.cancelPolicy`，`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:129`；方法头行 `130`）
- **模块/用途**：`finance`；取消保单
- **返回类型**：`ResponseEntity<ApiResponse<InsurancePolicyDTO>>`

**主要调用链**

- `InsurancePolicyController.cancelPolicy`（`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:130`）
  - `InsurancePolicyServiceImpl.cancelPolicy`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:54`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InsurancePolicyServiceImpl.cancelPolicy`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（InsurancePolicyController.cancelPolicy:137）。
- **关键分支条件**：
  - [拒绝/异常] `InsurancePolicyController.cancelPolicy:137` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
- **异常触发条件**：
  - `InsurancePolicyController.cancelPolicy:138` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `InsurancePolicyController.cancelPolicy:141` 错误返回：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - `InsurancePolicyController.cancelPolicy:144` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("取消保单失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 135 行）：`return ResponseEntity.ok(ApiResponse.success("保单已取消", policy));`
  - Controller 返回（第 138 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 141 行）：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 144 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("取消保单失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InsurancePolicyDTO policy = insurancePolicyService.cancelPolicy(id, reason);
            return ResponseEntity.ok(ApiResponse.success("保单已取消", policy));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("取消保单失败：" + e.getMessage()));
        }
```

`InsurancePolicyServiceImpl.cancelPolicy`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:54`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InsurancePolicyServiceImpl.cancelPolicy），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 66. `PUT /api/finance/insurance/policy/{id}/status` — 更新保单状态（管理员权限）

- **接口标识**：`PUT /api/finance/insurance/policy/{id}/status`（Controller：`InsurancePolicyController.updateStatus`，`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:156`；方法头行 `157`）
- **模块/用途**：`finance`；更新保单状态（管理员权限）
- **返回类型**：`ResponseEntity<ApiResponse<InsurancePolicyDTO>>`

**主要调用链**

- `InsurancePolicyController.updateStatus`（`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:157`）
  - `InsurancePolicyServiceImpl.updateStatus`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:59`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InsurancePolicyServiceImpl.updateStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（InsurancePolicyController.updateStatus:164）。
- **关键分支条件**：
  - [拒绝/异常] `InsurancePolicyController.updateStatus:164` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
- **异常触发条件**：
  - `InsurancePolicyController.updateStatus:165` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `InsurancePolicyController.updateStatus:168` 错误返回：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - `InsurancePolicyController.updateStatus:171` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新保单状态失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 162 行）：`return ResponseEntity.ok(ApiResponse.success("保单状态已更新", policy));`
  - Controller 返回（第 165 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 168 行）：`return ResponseEntity.status(HttpStatus.BAD_REQUEST) .body(ApiResponse.error(400, e.getMessage()));`
  - Controller 返回（第 171 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新保单状态失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InsurancePolicyDTO policy = insurancePolicyService.updateStatus(id, status);
            return ResponseEntity.ok(ApiResponse.success("保单状态已更新", policy));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新保单状态失败：" + e.getMessage()));
        }
```

`InsurancePolicyServiceImpl.updateStatus`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:59`；方法体共 1 行）：

```java
        return null;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InsurancePolicyServiceImpl.updateStatus），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 67. `GET /api/finance/insurance/policy/expiring` — 查询即将过期的保单列表

- **接口标识**：`GET /api/finance/insurance/policy/expiring`（Controller：`InsurancePolicyController.getExpiringPolicies`，`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:182`；方法头行 `183`）
- **模块/用途**：`finance`；查询即将过期的保单列表
- **返回类型**：`ResponseEntity<ApiResponse<java.util.List<InsurancePolicyDTO>>>`

**主要调用链**

- `InsurancePolicyController.getExpiringPolicies`（`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:183`）
  - `InsurancePolicyServiceImpl.findExpiringSoon`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:64`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InsurancePolicyServiceImpl.findExpiringSoon`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库查询：数据可能来自外部适配器、缓存、计算逻辑或未解析调用（待确认）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `InsurancePolicyController.getExpiringPolicies:189` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询即将过期保单失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 187 行）：`return ResponseEntity.ok(ApiResponse.success(policies));`
  - Controller 返回（第 189 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询即将过期保单失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            java.util.List<InsurancePolicyDTO> policies = insurancePolicyService.findExpiringSoon(days);
            return ResponseEntity.ok(ApiResponse.success(policies));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询即将过期保单失败：" + e.getMessage()));
        }
```

`InsurancePolicyServiceImpl.findExpiringSoon`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:64`；方法体共 1 行）：

```java
        return Collections.emptyList();
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InsurancePolicyServiceImpl.findExpiringSoon），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 68. `POST /api/finance/insurance/policy/{id}/sync` — 同步保险公司订单状态

- **接口标识**：`POST /api/finance/insurance/policy/{id}/sync`（Controller：`InsurancePolicyController.syncWithInsuranceCompany`，`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:200`；方法头行 `201`）
- **模块/用途**：`finance`；同步保险公司订单状态
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `InsurancePolicyController.syncWithInsuranceCompany`（`src/main/java/com/petshop/finance/controller/InsurancePolicyController.java:201`）
  - `InsurancePolicyServiceImpl.syncWithInsuranceCompany`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:69`）

- **可能产生的副作用**：未发生数据库写入；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：未追踪到数据库表
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InsurancePolicyServiceImpl.syncWithInsuranceCompany`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 未追踪到数据库写入；操作结果可能由外部调用/缓存/事件或未解析调用产生（待确认）。
- **关键分支条件**：
  - [分支] `InsurancePolicyController.syncWithInsuranceCompany:204` `success` → `return ResponseEntity.ok(ApiResponse.success(true, "同步成功"))`
  - [分支] `InsurancePolicyController.syncWithInsuranceCompany:206` `else（前面条件均不满足）` → `return ResponseEntity.status(HttpStatus.NOT_FOUND)`
- **异常触发条件**：
  - `InsurancePolicyController.syncWithInsuranceCompany:207` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "保单不存在"));`
  - `InsurancePolicyController.syncWithInsuranceCompany:211` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("同步失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 205 行）：`return ResponseEntity.ok(ApiResponse.success(true, "同步成功"));`
  - Controller 返回（第 207 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "保单不存在"));`
  - Controller 返回（第 211 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("同步失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            boolean success = insurancePolicyService.syncWithInsuranceCompany(id);
            if (success) {
                return ResponseEntity.ok(ApiResponse.success(true, "同步成功"));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "保单不存在"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("同步失败：" + e.getMessage()));
        }
```

`InsurancePolicyServiceImpl.syncWithInsuranceCompany`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:69`；方法体共 1 行）：

```java
        return false;
```

- **尚未确认的问题**：
  - 调用链服务方法为占位/桩实现（InsurancePolicyServiceImpl.syncWithInsuranceCompany），未追踪到真实 Mapper/Repository 调用；迁移需按目标实现确认数据来源与业务规则

### 69. `GET /api/finance/insurance/products` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/finance/insurance/products`（Controller：`InsuranceProductController.getProducts`，`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:21`；方法头行 `22`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Page<InsuranceProduct>>>`

**主要调用链**

- `InsuranceProductController.getProducts`（`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:22`）
  - `InsuranceProductServiceImpl.searchProducts`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:117`）
    - `InsuranceProductMapper.selectPage` **[READ]** 表 `insurance_product`；条件：`Wrapper/条件对象：page, wrapper`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`insurance_product`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InsuranceProductMapper.selectPage` 查 `insurance_product`：Wrapper/条件对象：page, wrapper；Wrapper: wrapper..like(InsuranceProduct::getName, name)；wrapper..eq(InsuranceProduct::getType, type)；wrapper..eq(InsuranceProduct::getStatus, …。
- **关键分支条件**：
  - [分支] `InsuranceProductServiceImpl.searchProducts:127` `name != null && !name.trim().isEmpty()` → `wrapper.like(InsuranceProduct::getName, name)`
  - [分支] `InsuranceProductServiceImpl.searchProducts:130` `type != null && !type.trim().isEmpty()` → `wrapper.eq(InsuranceProduct::getType, type)`
  - [分支] `InsuranceProductServiceImpl.searchProducts:133` `status != null && !status.trim().isEmpty()` → `wrapper.eq(InsuranceProduct::getStatus, status)`
  - [分支] `InsuranceProductServiceImpl.searchProducts:136` `insuranceCompany != null && !insuranceCompany.trim().isEmpty()` → `wrapper.eq(InsuranceProduct::getInsuranceCompany, insuranceCompany)`
- **异常触发条件**：
  - `InsuranceProductController.getProducts:34` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 32 行）：`return ResponseEntity.ok(ApiResponse.success(products));`
  - Controller 返回（第 34 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Page<InsuranceProduct> products = insuranceProductService.searchProducts(
                    name, type, status, insuranceCompany, page, size);
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.searchProducts`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:117`；方法体共 18 行）：

```java
        Page<InsuranceProduct> page = new Page<>(current, size);
        LambdaQueryWrapper<InsuranceProduct> wrapper = new LambdaQueryWrapper<>();

        if (name != null && !name.trim().isEmpty()) {
            wrapper.like(InsuranceProduct::getName, name);
        }
        if (type != null && !type.trim().isEmpty()) {
            wrapper.eq(InsuranceProduct::getType, type);
        }
        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(InsuranceProduct::getStatus, status);
        }
        if (insuranceCompany != null && !insuranceCompany.trim().isEmpty()) {
            wrapper.eq(InsuranceProduct::getInsuranceCompany, insuranceCompany);
        }

    // …（已截断，共 18 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 70. `GET /api/finance/insurance/products/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/finance/insurance/products/{id}`（Controller：`InsuranceProductController.getProductById`，`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:39`；方法头行 `40`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceProduct>>`

**主要调用链**

- `InsuranceProductController.getProductById`（`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:40`）
  - `InsuranceProductServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:26`）
    - `InsuranceProductMapper.selectById` **[READ]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`insurance_product`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InsuranceProductMapper.selectById` 查 `insurance_product`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `product == null` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "保险产品不存在"))`（InsuranceProductController.getProductById:43）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceProductController.getProductById:43` `product == null` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, "保险产品不存在"))`
- **异常触发条件**：
  - `InsuranceProductController.getProductById:44` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "保险产品不存在"));`
  - `InsuranceProductController.getProductById:49` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保险产品详情失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 44 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, "保险产品不存在"));`
  - Controller 返回（第 47 行）：`return ResponseEntity.ok(ApiResponse.success(product));`
  - Controller 返回（第 49 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保险产品详情失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InsuranceProduct product = insuranceProductService.findById(id);
            if (product == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "保险产品不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(product));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保险产品详情失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:26`；方法体共 1 行）：

```java
        return insuranceProductMapper.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 71. `POST /api/finance/insurance/products` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/finance/insurance/products`（Controller：`InsuranceProductController.createProduct`，`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:54`；方法头行 `55`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceProduct>>`

**主要调用链**

- `InsuranceProductController.createProduct`（`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:55`）
  - `InsuranceProductServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:65`）
    - `InsuranceProductMapper.insert` **[INSERT]** 表 `insurance_product`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `insurance_product`（`InsuranceProductMapper.insert`，字段：status）
- **关联数据表**：`insurance_product`
- **事务边界**：
  - `InsuranceProductServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:65`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `insurance_product`：写入字段 [status]（InsuranceProductServiceImpl.create 内变量 `product` 的 setter）；使用 `InsuranceProductMapper.insert`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `InsuranceProductController.createProduct:58` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("保险产品创建成功", createdProduct));`
  - `InsuranceProductController.createProduct:61` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("创建保险产品失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceProductServiceImpl.create:67` → `InsuranceProductMapper.insert` **INSERT** `insurance_product`；字段：status（InsuranceProductServiceImpl.create 内变量 `product` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 58 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("保险产品创建成功", createdProduct));`
  - Controller 返回（第 61 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("创建保险产品失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InsuranceProduct createdProduct = insuranceProductService.create(product);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("保险产品创建成功", createdProduct));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("创建保险产品失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:65`；方法体共 3 行）：

```java
        product.setStatus("active");
        insuranceProductMapper.insert(product);
        return product;
```

- **尚未确认的问题**：
  - InsuranceProductController.createProduct:60 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 72. `PUT /api/finance/insurance/products/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/finance/insurance/products/{id}`（Controller：`InsuranceProductController.updateProduct`，`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:66`；方法头行 `67`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceProduct>>`

**主要调用链**

- `InsuranceProductController.updateProduct`（`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:67`）
  - `InsuranceProductServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:73`）
    - `InsuranceProductMapper.selectById` **[READ]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceProductMapper.updateById` **[UPDATE]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `insurance_product`（`InsuranceProductMapper.updateById`，字段：id）
- **关联数据表**：`insurance_product`
- **事务边界**：
  - `InsuranceProductServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:73`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `insurance_product`：可写字段/赋值 [id]（调用链内变量 `product` 的 setter）；`InsuranceProductMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（InsuranceProductController.updateProduct:75）；当 `existingProduct == null` 时 → `throw new RuntimeException("保险产品不存在")`（InsuranceProductServiceImpl.update:75）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceProductController.updateProduct:75` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
  - [拒绝/异常] `InsuranceProductServiceImpl.update:75` `existingProduct == null` → `throw new RuntimeException("保险产品不存在")`
- **异常触发条件**：
  - `InsuranceProductServiceImpl.update:76` 抛出 `RuntimeException`：`throw new RuntimeException("保险产品不存在")`
  - `InsuranceProductController.updateProduct:76` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `InsuranceProductController.updateProduct:79` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新保险产品失败：" + e.getMessage()));`
  - `InsuranceProductController.updateProduct:82` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新保险产品失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceProductServiceImpl.update:78` → `InsuranceProductMapper.updateById` **UPDATE** `insurance_product`；字段：id（调用链内变量 `product` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InsuranceProductMapper.selectById`→`insurance_product`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`insurance_product` 先读后写（`InsuranceProductMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 73 行）：`return ResponseEntity.ok(ApiResponse.success("保险产品更新成功", updatedProduct));`
  - Controller 返回（第 76 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 79 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新保险产品失败：" + e.getMessage()));`
  - Controller 返回（第 82 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新保险产品失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            product.setId(id);
            InsuranceProduct updatedProduct = insuranceProductService.update(product);
            return ResponseEntity.ok(ApiResponse.success("保险产品更新成功", updatedProduct));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新保险产品失败：" + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新保险产品失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:73`；方法体共 6 行）：

```java
        InsuranceProduct existingProduct = insuranceProductMapper.selectById(product.getId());
        if (existingProduct == null) {
            throw new RuntimeException("保险产品不存在");
        }
        insuranceProductMapper.updateById(product);
        return product;
```

- **尚未确认的问题**：
  - InsuranceProductController.updateProduct:74 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - InsuranceProductController.updateProduct:81 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 73. `DELETE /api/finance/insurance/products/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`DELETE /api/finance/insurance/products/{id}`（Controller：`InsuranceProductController.deleteProduct`，`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:87`；方法头行 `88`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Boolean>>`

**主要调用链**

- `InsuranceProductController.deleteProduct`（`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:88`）
  - `InsuranceProductServiceImpl.delete`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:84`）
    - `InsuranceProductMapper.selectById` **[READ]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceProductMapper.deleteById` **[DELETE]** 表 `insurance_product`；条件：`主键 id = 入参`；物理删除（未发现 @TableLogic）（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`DELETE` `insurance_product`（`InsuranceProductMapper.deleteById`，字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载））
- **关联数据表**：`insurance_product`
- **事务边界**：
  - `InsuranceProductServiceImpl.delete`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:84`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：删除 `insurance_product`：物理删除（未发现 @TableLogic）；`InsuranceProductMapper.deleteById`。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（InsuranceProductController.deleteProduct:93）；当 `product == null` 时 → `throw new RuntimeException("保险产品不存在")`（InsuranceProductServiceImpl.delete:86）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceProductController.deleteProduct:93` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
  - [拒绝/异常] `InsuranceProductServiceImpl.delete:86` `product == null` → `throw new RuntimeException("保险产品不存在")`
- **异常触发条件**：
  - `InsuranceProductServiceImpl.delete:87` 抛出 `RuntimeException`：`throw new RuntimeException("保险产品不存在")`
  - `InsuranceProductController.deleteProduct:94` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `InsuranceProductController.deleteProduct:97` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("删除保险产品失败：" + e.getMessage()));`
  - `InsuranceProductController.deleteProduct:100` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("删除保险产品失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceProductServiceImpl.delete:89` → `InsuranceProductMapper.deleteById` **DELETE** `insurance_product`；字段：未在本调用链发现显式字段赋值（由入参对象/默认值承载）（入参对象）；物理删除（未发现 @TableLogic）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InsuranceProductMapper.selectById`→`insurance_product`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`insurance_product` 先读后写（`InsuranceProductMapper.deleteById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 91 行）：`return ResponseEntity.ok(ApiResponse.success(true, "保险产品删除成功"));`
  - Controller 返回（第 94 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 97 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("删除保险产品失败：" + e.getMessage()));`
  - Controller 返回（第 100 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("删除保险产品失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            insuranceProductService.delete(id);
            return ResponseEntity.ok(ApiResponse.success(true, "保险产品删除成功"));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("删除保险产品失败：" + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("删除保险产品失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.delete`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:84`；方法体共 5 行）：

```java
        InsuranceProduct product = insuranceProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("保险产品不存在");
        }
        insuranceProductMapper.deleteById(id);
```

- **尚未确认的问题**：
  - InsuranceProductController.deleteProduct:92 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - InsuranceProductController.deleteProduct:99 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 74. `PUT /api/finance/insurance/products/{id}/enable` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/finance/insurance/products/{id}/enable`（Controller：`InsuranceProductController.enableProduct`，`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:105`；方法头行 `106`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceProduct>>`

**主要调用链**

- `InsuranceProductController.enableProduct`（`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:106`）
  - `InsuranceProductServiceImpl.enableProduct`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:94`）
    - `InsuranceProductMapper.selectById` **[READ]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceProductMapper.updateById` **[UPDATE]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `insurance_product`（`InsuranceProductMapper.updateById`，字段：status）
- **关联数据表**：`insurance_product`
- **事务边界**：
  - `InsuranceProductServiceImpl.enableProduct`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:94`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `insurance_product`：可写字段/赋值 [status]（InsuranceProductServiceImpl.enableProduct 内变量 `product` 的 setter）；`InsuranceProductMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（InsuranceProductController.enableProduct:111）；当 `product == null` 时 → `throw new RuntimeException("保险产品不存在")`（InsuranceProductServiceImpl.enableProduct:96）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceProductController.enableProduct:111` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
  - [拒绝/异常] `InsuranceProductServiceImpl.enableProduct:96` `product == null` → `throw new RuntimeException("保险产品不存在")`
- **异常触发条件**：
  - `InsuranceProductServiceImpl.enableProduct:97` 抛出 `RuntimeException`：`throw new RuntimeException("保险产品不存在")`
  - `InsuranceProductController.enableProduct:112` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `InsuranceProductController.enableProduct:115` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("启用保险产品失败：" + e.getMessage()));`
  - `InsuranceProductController.enableProduct:118` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("启用保险产品失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceProductServiceImpl.enableProduct:100` → `InsuranceProductMapper.updateById` **UPDATE** `insurance_product`；字段：status（InsuranceProductServiceImpl.enableProduct 内变量 `product` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InsuranceProductMapper.selectById`→`insurance_product`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`insurance_product` 先读后写（`InsuranceProductMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 109 行）：`return ResponseEntity.ok(ApiResponse.success("保险产品已启用", product));`
  - Controller 返回（第 112 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 115 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("启用保险产品失败：" + e.getMessage()));`
  - Controller 返回（第 118 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("启用保险产品失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InsuranceProduct product = insuranceProductService.enableProduct(id);
            return ResponseEntity.ok(ApiResponse.success("保险产品已启用", product));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("启用保险产品失败：" + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("启用保险产品失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.enableProduct`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:94`；方法体共 7 行）：

```java
        InsuranceProduct product = insuranceProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("保险产品不存在");
        }
        product.setStatus("active");
        insuranceProductMapper.updateById(product);
        return product;
```

- **尚未确认的问题**：
  - InsuranceProductController.enableProduct:110 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - InsuranceProductController.enableProduct:117 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 75. `PUT /api/finance/insurance/products/{id}/disable` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/finance/insurance/products/{id}/disable`（Controller：`InsuranceProductController.disableProduct`，`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:123`；方法头行 `124`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceProduct>>`

**主要调用链**

- `InsuranceProductController.disableProduct`（`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:124`）
  - `InsuranceProductServiceImpl.disableProduct`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:106`）
    - `InsuranceProductMapper.selectById` **[READ]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceProductMapper.updateById` **[UPDATE]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `insurance_product`（`InsuranceProductMapper.updateById`，字段：status）
- **关联数据表**：`insurance_product`
- **事务边界**：
  - `InsuranceProductServiceImpl.disableProduct`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:106`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `insurance_product`：可写字段/赋值 [status]（InsuranceProductServiceImpl.disableProduct 内变量 `product` 的 setter）；`InsuranceProductMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（InsuranceProductController.disableProduct:129）；当 `product == null` 时 → `throw new RuntimeException("保险产品不存在")`（InsuranceProductServiceImpl.disableProduct:108）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceProductController.disableProduct:129` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
  - [拒绝/异常] `InsuranceProductServiceImpl.disableProduct:108` `product == null` → `throw new RuntimeException("保险产品不存在")`
- **异常触发条件**：
  - `InsuranceProductServiceImpl.disableProduct:109` 抛出 `RuntimeException`：`throw new RuntimeException("保险产品不存在")`
  - `InsuranceProductController.disableProduct:130` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `InsuranceProductController.disableProduct:133` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("禁用保险产品失败：" + e.getMessage()));`
  - `InsuranceProductController.disableProduct:136` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("禁用保险产品失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceProductServiceImpl.disableProduct:112` → `InsuranceProductMapper.updateById` **UPDATE** `insurance_product`；字段：status（InsuranceProductServiceImpl.disableProduct 内变量 `product` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InsuranceProductMapper.selectById`→`insurance_product`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`insurance_product` 先读后写（`InsuranceProductMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 127 行）：`return ResponseEntity.ok(ApiResponse.success("保险产品已禁用", product));`
  - Controller 返回（第 130 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 133 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("禁用保险产品失败：" + e.getMessage()));`
  - Controller 返回（第 136 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("禁用保险产品失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InsuranceProduct product = insuranceProductService.disableProduct(id);
            return ResponseEntity.ok(ApiResponse.success("保险产品已禁用", product));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("禁用保险产品失败：" + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("禁用保险产品失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.disableProduct`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:106`；方法体共 7 行）：

```java
        InsuranceProduct product = insuranceProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("保险产品不存在");
        }
        product.setStatus("inactive");
        insuranceProductMapper.updateById(product);
        return product;
```

- **尚未确认的问题**：
  - InsuranceProductController.disableProduct:128 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - InsuranceProductController.disableProduct:135 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 76. `GET /api/finance/insurance/products/type/{type}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/finance/insurance/products/type/{type}`（Controller：`InsuranceProductController.getProductsByType`，`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:141`；方法头行 `142`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<InsuranceProduct>>>`

**主要调用链**

- `InsuranceProductController.getProductsByType`（`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:142`）
  - `InsuranceProductServiceImpl.findByType`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:44`）
    - `InsuranceProductMapper.selectByType` **[READ]** 表 `insurance_product`；条件：`WHERE type = #{type} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：src/main/resources/mapper/InsuranceProductMapper.xml (XML)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`insurance_product`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InsuranceProductMapper.selectByType` 查 `insurance_product`：WHERE type = #{type} ORDER BY created_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `InsuranceProductController.getProductsByType:147` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 145 行）：`return ResponseEntity.ok(ApiResponse.success(products));`
  - Controller 返回（第 147 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<InsuranceProduct> products = insuranceProductService.findByType(type);
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.findByType`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:44`；方法体共 1 行）：

```java
        return insuranceProductMapper.selectByType(type);
```

- **尚未确认的问题**：
  - XML 动态 SQL：已静态展开为 SQL 摘要，`<if>` 等动态条件组合以运行时参数为准

### 77. `GET /api/finance/insurance/products/status/{status}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/finance/insurance/products/status/{status}`（Controller：`InsuranceProductController.getProductsByStatus`，`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:152`；方法头行 `153`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<InsuranceProduct>>>`

**主要调用链**

- `InsuranceProductController.getProductsByStatus`（`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:153`）
  - `InsuranceProductServiceImpl.findByStatus`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:49`）
    - `InsuranceProductMapper.selectByStatus` **[READ]** 表 `insurance_product`；条件：`WHERE status = #{status} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:31`）；SQL 来源：src/main/resources/mapper/InsuranceProductMapper.xml (XML)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`insurance_product`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InsuranceProductMapper.selectByStatus` 查 `insurance_product`：WHERE status = #{status} ORDER BY created_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `InsuranceProductController.getProductsByStatus:158` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 156 行）：`return ResponseEntity.ok(ApiResponse.success(products));`
  - Controller 返回（第 158 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<InsuranceProduct> products = insuranceProductService.findByStatus(status);
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.findByStatus`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:49`；方法体共 1 行）：

```java
        return insuranceProductMapper.selectByStatus(status);
```

- **尚未确认的问题**：
  - XML 动态 SQL：已静态展开为 SQL 摘要，`<if>` 等动态条件组合以运行时参数为准

### 78. `GET /api/finance/insurance/products/company/{insuranceCompany}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/finance/insurance/products/company/{insuranceCompany}`（Controller：`InsuranceProductController.getProductsByCompany`，`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:163`；方法头行 `164`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<InsuranceProduct>>>`

**主要调用链**

- `InsuranceProductController.getProductsByCompany`（`src/main/java/com/petshop/finance/controller/InsuranceProductController.java:164`）
  - `InsuranceProductServiceImpl.findByInsuranceCompany`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:54`）
    - `InsuranceProductMapper.selectByInsuranceCompany` **[READ]** 表 `insurance_product`；条件：`WHERE insurance_company = #{insuranceCompany} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:39`）；SQL 来源：src/main/resources/mapper/InsuranceProductMapper.xml (XML)

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`insurance_product`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InsuranceProductMapper.selectByInsuranceCompany` 查 `insurance_product`：WHERE insurance_company = #{insuranceCompany} ORDER BY created_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `InsuranceProductController.getProductsByCompany:170` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 168 行）：`return ResponseEntity.ok(ApiResponse.success(products));`
  - Controller 返回（第 170 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<InsuranceProduct> products = insuranceProductService.findByInsuranceCompany(insuranceCompany);
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保险产品列表失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.findByInsuranceCompany`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:54`；方法体共 1 行）：

```java
        return insuranceProductMapper.selectByInsuranceCompany(insuranceCompany);
```

- **尚未确认的问题**：
  - XML 动态 SQL：已静态展开为 SQL 摘要，`<if>` 等动态条件组合以运行时参数为准

### 79. `GET /api/finance/merchant-loan/products` — 获取贷款产品列表

- **接口标识**：`GET /api/finance/merchant-loan/products`（Controller：`MerchantLoanController.getProducts`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:41`；方法头行 `42`）
- **模块/用途**：`finance`；获取贷款产品列表
- **返回类型**：`ApiResponse<List<MerchantLoanProduct>>`

**主要调用链**

- `MerchantLoanController.getProducts`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:42`）
  - `MerchantLoanProductServiceImpl.getActiveProducts`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:137`）
    - `MerchantLoanProductMapper.selectList` **[READ]** 表 `merchant_loan_product`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan_product`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanProductMapper.selectList` 查 `merchant_loan_product`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(MerchantLoanProduct::getStatus, "active")；wrapper..orderByAsc(MerchantLoanProduct::getMinInterestRate)。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 44 行）：`return ApiResponse.success(products);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<MerchantLoanProduct> products = merchantLoanProductService.getActiveProducts();
        return ApiResponse.success(products);
```

`MerchantLoanProductServiceImpl.getActiveProducts`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:137`；方法体共 4 行）：

```java
        LambdaQueryWrapper<MerchantLoanProduct> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanProduct::getStatus, "active");
        wrapper.orderByAsc(MerchantLoanProduct::getMinInterestRate);
        return merchantLoanProductMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 80. `GET /api/finance/merchant-loan/products/{id}` — 获取贷款产品详情

- **接口标识**：`GET /api/finance/merchant-loan/products/{id}`（Controller：`MerchantLoanController.getProductDetail`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:48`；方法头行 `49`）
- **模块/用途**：`finance`；获取贷款产品详情
- **返回类型**：`ApiResponse<MerchantLoanProduct>`

**主要调用链**

- `MerchantLoanController.getProductDetail`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:49`）
  - `MerchantLoanProductServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:23`）
    - `MerchantLoanProductMapper.selectById` **[READ]** 表 `merchant_loan_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan_product`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanProductMapper.selectById` 查 `merchant_loan_product`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `product == null` 时 → `return ApiResponse.error("贷款产品不存在")`（MerchantLoanController.getProductDetail:51）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantLoanController.getProductDetail:51` `product == null` → `return ApiResponse.error("贷款产品不存在")`
- **异常触发条件**：
  - `MerchantLoanController.getProductDetail:52` 错误返回：`return ApiResponse.error("贷款产品不存在");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 52 行）：`return ApiResponse.error("贷款产品不存在");`
  - Controller 返回（第 54 行）：`return ApiResponse.success(product);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MerchantLoanProduct product = merchantLoanProductService.findById(id);
        if (product == null) {
            return ApiResponse.error("贷款产品不存在");
        }
        return ApiResponse.success(product);
```

`MerchantLoanProductServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:23`；方法体共 1 行）：

```java
        return merchantLoanProductMapper.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 81. `GET /api/finance/merchant-loan/products/available` — 根据金额和期限查询可用产品

- **接口标识**：`GET /api/finance/merchant-loan/products/available`（Controller：`MerchantLoanController.getAvailableProducts`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:58`；方法头行 `59`）
- **模块/用途**：`finance`；根据金额和期限查询可用产品
- **返回类型**：`ApiResponse<List<MerchantLoanProduct>>`

**主要调用链**

- `MerchantLoanController.getAvailableProducts`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:59`）
  - `MerchantLoanProductServiceImpl.findByAmountAndPeriod`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:56`）
    - `MerchantLoanProductMapper.selectByAmountAndPeriod` **[READ]** 表 `merchant_loan_product`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:48`）；SQL 来源：未找到

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan_product`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanProductMapper.selectByAmountAndPeriod` 查 `merchant_loan_product`：SQL 待确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 63 行）：`return ApiResponse.success(products);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        List<MerchantLoanProduct> products = merchantLoanProductService.findByAmountAndPeriod(amount, period);
        return ApiResponse.success(products);
```

`MerchantLoanProductServiceImpl.findByAmountAndPeriod`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:56`；方法体共 1 行）：

```java
        return merchantLoanProductMapper.selectByAmountAndPeriod(amount, period);
```

- **尚未确认的问题**：
  - Mapper 方法 SQL 未找到：MerchantLoanProductMapper.selectByAmountAndPeriod（src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:48）
  - 数据表/SQL 未确认：MerchantLoanProductMapper.selectByAmountAndPeriod（表=merchant_loan_product，SQL=未找到 @Select/@Insert/@Update/@Delete 或 XML SQL；待确认）
  - 部分 Mapper SQL 未能静态定位（见上方“数据表/SQL 未确认”）

### 82. `POST /api/finance/merchant-loan/apply` — 申请贷款

- **接口标识**：`POST /api/finance/merchant-loan/apply`（Controller：`MerchantLoanController.apply`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:69`；方法头行 `70`）
- **模块/用途**：`finance`；申请贷款
- **返回类型**：`ApiResponse<MerchantLoanApplication>`

**主要调用链**

- `MerchantLoanController.apply`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:70`）
  - `MerchantLoanApplicationServiceImpl.submit`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:97`）
    - `MerchantLoanApplicationServiceImpl.hasPendingApplication`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:271`）
      - `MerchantLoanApplicationMapper.hasPendingApplication` **[READ]** 表 `merchant_loan_application`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:77`）；SQL 来源：未找到
    - `MerchantLoanProductMapper.selectById` **[READ]** 表 `merchant_loan_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanApplicationServiceImpl.generateApplicationNo`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:298`）
    - `MerchantLoanApplicationMapper.insert` **[INSERT]** 表 `merchant_loan_application`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `merchant_loan_application`（`MerchantLoanApplicationMapper.insert`，字段：applicationNo、status、submittedAt）
- **关联数据表**：`merchant_loan_application`、`merchant_loan_product`
- **事务边界**：
  - `MerchantLoanApplicationServiceImpl.submit`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:97`）：@Transactional
  - 事务回滚场景：调用链存在 6 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `merchant_loan_application`：写入字段 [applicationNo、status、submittedAt]（MerchantLoanApplicationServiceImpl.submit 内变量 `application` 的 setter）；使用 `MerchantLoanApplicationMapper.insert`。
  - 拒绝/异常业务规则：当 `hasPendingApplication(application.getMerchantId())` 时 → `throw new RuntimeException("您已有正在审核中的贷款申请，请等待审核完成后再提交新申请")`（MerchantLoanApplicationServiceImpl.submit:98）；当 `product == null` 时 → `throw new RuntimeException("贷款产品不存在")`（MerchantLoanApplicationServiceImpl.submit:103）；当 `application.getApplyAmount().compareTo(product.getMinAmount()) < 0` 时 → `throw new RuntimeException("申请金额不能低于最低额度 " + product.getMinAmount())`（MerchantLoanApplicationServiceImpl.submit:107）；当 `application.getApplyAmount().compareTo(product.getMaxAmount()) > 0` 时 → `throw new RuntimeException("申请金额不能超过最高额度 " + product.getMaxAmount())`（MerchantLoanApplicationServiceImpl.submit:110）；当 `application.getApplyPeriod() < product.getMinPeriod()` 时 → `throw new RuntimeException("申请期限不能低于 " + product.getMinPeriod() + " 个月")`（MerchantLoanApplicationServiceImpl.submit:113）；当 `application.getApplyPeriod() > product.getMaxPeriod()` 时 → `throw new RuntimeException("申请期限不能超过 " + product.getMaxPeriod() + " 个月")`（MerchantLoanApplicationServiceImpl.submit:116）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantLoanApplicationServiceImpl.submit:98` `hasPendingApplication(application.getMerchantId())` → `throw new RuntimeException("您已有正在审核中的贷款申请，请等待审核完成后再提交新申请")`
  - [拒绝/异常] `MerchantLoanApplicationServiceImpl.submit:103` `product == null` → `throw new RuntimeException("贷款产品不存在")`
  - [拒绝/异常] `MerchantLoanApplicationServiceImpl.submit:107` `application.getApplyAmount().compareTo(product.getMinAmount()) < 0` → `throw new RuntimeException("申请金额不能低于最低额度 " + product.getMinAmount())`
  - [拒绝/异常] `MerchantLoanApplicationServiceImpl.submit:110` `application.getApplyAmount().compareTo(product.getMaxAmount()) > 0` → `throw new RuntimeException("申请金额不能超过最高额度 " + product.getMaxAmount())`
  - [拒绝/异常] `MerchantLoanApplicationServiceImpl.submit:113` `application.getApplyPeriod() < product.getMinPeriod()` → `throw new RuntimeException("申请期限不能低于 " + product.getMinPeriod() + " 个月")`
  - [拒绝/异常] `MerchantLoanApplicationServiceImpl.submit:116` `application.getApplyPeriod() > product.getMaxPeriod()` → `throw new RuntimeException("申请期限不能超过 " + product.getMaxPeriod() + " 个月")`
- **异常触发条件**：
  - `MerchantLoanApplicationServiceImpl.submit:99` 抛出 `RuntimeException`：`throw new RuntimeException("您已有正在审核中的贷款申请，请等待审核完成后再提交新申请")`
  - `MerchantLoanApplicationServiceImpl.submit:104` 抛出 `RuntimeException`：`throw new RuntimeException("贷款产品不存在")`
  - `MerchantLoanApplicationServiceImpl.submit:108` 抛出 `RuntimeException`：`throw new RuntimeException("申请金额不能低于最低额度 " + product.getMinAmount())`
  - `MerchantLoanApplicationServiceImpl.submit:111` 抛出 `RuntimeException`：`throw new RuntimeException("申请金额不能超过最高额度 " + product.getMaxAmount())`
  - `MerchantLoanApplicationServiceImpl.submit:114` 抛出 `RuntimeException`：`throw new RuntimeException("申请期限不能低于 " + product.getMinPeriod() + " 个月")`
  - `MerchantLoanApplicationServiceImpl.submit:117` 抛出 `RuntimeException`：`throw new RuntimeException("申请期限不能超过 " + product.getMaxPeriod() + " 个月")`
  - `MerchantLoanController.apply:81` 错误返回：`return ApiResponse.error(e.getMessage());`
- **数据修改及副作用明细**：
  - `MerchantLoanApplicationServiceImpl.submit:123` → `MerchantLoanApplicationMapper.insert` **INSERT** `merchant_loan_application`；字段：applicationNo、status、submittedAt（MerchantLoanApplicationServiceImpl.submit 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantLoanApplicationMapper.hasPendingApplication`→`merchant_loan_application`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`merchant_loan_application` UNIQUE(application_no)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；存在写前查重，但查重与插入非原子，仍可能并发重复插入；新增路径存在“查重后插入”竞争窗口，若数据库无唯一索引可能并发重复插入
- **返回数据组装逻辑**：
  - Controller 返回（第 79 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 81 行）：`return ApiResponse.error(e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            String username = userDetails.getUsername();
            Integer merchantId = Integer.parseInt(username);
            application.setMerchantId(merchantId);

            MerchantLoanApplication result = merchantLoanApplicationService.submit(application);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
```

`MerchantLoanApplicationServiceImpl.submit`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:97`；方法体共 27 行）：

```java
        if (hasPendingApplication(application.getMerchantId())) {
            throw new RuntimeException("您已有正在审核中的贷款申请，请等待审核完成后再提交新申请");
        }

        MerchantLoanProduct product = merchantLoanProductMapper.selectById(application.getProductId());
        if (product == null) {
            throw new RuntimeException("贷款产品不存在");
        }

        if (application.getApplyAmount().compareTo(product.getMinAmount()) < 0) {
            throw new RuntimeException("申请金额不能低于最低额度 " + product.getMinAmount());
        }
        if (application.getApplyAmount().compareTo(product.getMaxAmount()) > 0) {
            throw new RuntimeException("申请金额不能超过最高额度 " + product.getMaxAmount());
        }
        if (application.getApplyPeriod() < product.getMinPeriod()) {
    // …（已截断，共 27 行，其余见源码）
```

`MerchantLoanApplicationServiceImpl.hasPendingApplication`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:271`；方法体共 1 行）：

```java
        return merchantLoanApplicationMapper.hasPendingApplication(merchantId);
```

`MerchantLoanApplicationServiceImpl.generateApplicationNo`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:298`；方法体共 3 行）：

```java
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomStr = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "LA" + dateStr + randomStr;
```

- **尚未确认的问题**：
  - Mapper 方法 SQL 未找到：MerchantLoanApplicationMapper.hasPendingApplication（src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:77）
  - 数据表/SQL 未确认：MerchantLoanApplicationMapper.hasPendingApplication（表=merchant_loan_application，SQL=未找到 @Select/@Insert/@Update/@Delete 或 XML SQL；待确认）
  - MerchantLoanController.apply:80 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - 部分 Mapper SQL 未能静态定位（见上方“数据表/SQL 未确认”）

### 83. `GET /api/finance/merchant-loan/applications` — 获取我的申请列表

- **接口标识**：`GET /api/finance/merchant-loan/applications`（Controller：`MerchantLoanController.getMyApplications`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:86`；方法头行 `87`）
- **模块/用途**：`finance`；获取我的申请列表
- **返回类型**：`ApiResponse<List<MerchantLoanApplication>>`

**主要调用链**

- `MerchantLoanController.getMyApplications`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:87`）
  - `MerchantLoanApplicationServiceImpl.findByMerchantId`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:50`）
    - `MerchantLoanApplicationMapper.selectByMerchantId` **[READ]** 表 `merchant_loan_application`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:31`）；SQL 来源：未找到

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanApplicationMapper.selectByMerchantId` 查 `merchant_loan_application`：SQL 待确认。
- **关键分支条件**：
  - [分支] `MerchantLoanController.getMyApplications:94` `status != null && !status.isEmpty()` → `applications = applications.stream(); .filter(a -> status.equals(a.getStatus()))`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 99 行）：`return ApiResponse.success(applications);`
  - 组装/转换：`MerchantLoanController.getMyApplications` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        List<MerchantLoanApplication> applications = merchantLoanApplicationService.findByMerchantId(merchantId);
        if (status != null && !status.isEmpty()) {
            applications = applications.stream()
                    .filter(a -> status.equals(a.getStatus()))
                    .collect(java.util.stream.Collectors.toList());
        }
        return ApiResponse.success(applications);
```

`MerchantLoanApplicationServiceImpl.findByMerchantId`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:50`；方法体共 1 行）：

```java
        return merchantLoanApplicationMapper.selectByMerchantId(merchantId);
```

- **尚未确认的问题**：
  - Mapper 方法 SQL 未找到：MerchantLoanApplicationMapper.selectByMerchantId（src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:31）
  - 数据表/SQL 未确认：MerchantLoanApplicationMapper.selectByMerchantId（表=merchant_loan_application，SQL=未找到 @Select/@Insert/@Update/@Delete 或 XML SQL；待确认）
  - 部分 Mapper SQL 未能静态定位（见上方“数据表/SQL 未确认”）

### 84. `GET /api/finance/merchant-loan/applications/{id}` — 获取申请详情

- **接口标识**：`GET /api/finance/merchant-loan/applications/{id}`（Controller：`MerchantLoanController.getApplicationDetail`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:103`；方法头行 `104`）
- **模块/用途**：`finance`；获取申请详情
- **返回类型**：`ApiResponse<MerchantLoanApplication>`

**主要调用链**

- `MerchantLoanController.getApplicationDetail`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:104`）
  - `MerchantLoanApplicationServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:40`）
    - `MerchantLoanApplicationMapper.selectById` **[READ]** 表 `merchant_loan_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanApplicationMapper.selectById` 查 `merchant_loan_application`：主键 id = 入参。
  - 拒绝/异常业务规则：当 `application == null` 时 → `return ApiResponse.error("申请不存在")`（MerchantLoanController.getApplicationDetail:108）；当 `!application.getMerchantId().equals(merchantId)` 时 → `return ApiResponse.error("无权查看此申请")`（MerchantLoanController.getApplicationDetail:114）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantLoanController.getApplicationDetail:108` `application == null` → `return ApiResponse.error("申请不存在")`
  - [拒绝/异常] `MerchantLoanController.getApplicationDetail:114` `!application.getMerchantId().equals(merchantId)` → `return ApiResponse.error("无权查看此申请")`
- **异常触发条件**：
  - `MerchantLoanController.getApplicationDetail:109` 错误返回：`return ApiResponse.error("申请不存在");`
  - `MerchantLoanController.getApplicationDetail:115` 错误返回：`return ApiResponse.error("无权查看此申请");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 109 行）：`return ApiResponse.error("申请不存在");`
  - Controller 返回（第 115 行）：`return ApiResponse.error("无权查看此申请");`
  - Controller 返回（第 118 行）：`return ApiResponse.success(application);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MerchantLoanApplication application = merchantLoanApplicationService.findById(id);
        if (application == null) {
            return ApiResponse.error("申请不存在");
        }

        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);
        if (!application.getMerchantId().equals(merchantId)) {
            return ApiResponse.error("无权查看此申请");
        }

        return ApiResponse.success(application);
```

`MerchantLoanApplicationServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:40`；方法体共 1 行）：

```java
        return merchantLoanApplicationMapper.selectById(id);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 85. `POST /api/finance/merchant-loan/applications/{id}/cancel` — 取消申请

- **接口标识**：`POST /api/finance/merchant-loan/applications/{id}/cancel`（Controller：`MerchantLoanController.cancelApplication`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:122`；方法头行 `123`）
- **模块/用途**：`finance`；取消申请
- **返回类型**：`ApiResponse<MerchantLoanApplication>`

**主要调用链**

- `MerchantLoanController.cancelApplication`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:123`）
  - `MerchantLoanApplicationServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:40`）
    - `MerchantLoanApplicationMapper.selectById` **[READ]** 表 `merchant_loan_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantLoanApplicationServiceImpl.cancel`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:255`）
    - `MerchantLoanApplicationMapper.selectById` **[READ]** 表 `merchant_loan_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanApplicationMapper.updateById` **[UPDATE]** 表 `merchant_loan_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `merchant_loan_application`（`MerchantLoanApplicationMapper.updateById`，字段：status）
- **关联数据表**：`merchant_loan_application`
- **事务边界**：
  - `MerchantLoanApplicationServiceImpl.cancel`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:255`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `merchant_loan_application`：可写字段/赋值 [status]（MerchantLoanApplicationServiceImpl.cancel 内变量 `application` 的 setter）；`MerchantLoanApplicationMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `application == null` 时 → `return ApiResponse.error("申请不存在")`（MerchantLoanController.cancelApplication:128）；当 `!application.getMerchantId().equals(merchantId)` 时 → `return ApiResponse.error("无权操作此申请")`（MerchantLoanController.cancelApplication:134）；当 `application == null` 时 → `throw new RuntimeException("贷款申请不存在")`（MerchantLoanApplicationServiceImpl.cancel:257）；当 `!"pending".equals(application.getStatus())` 时 → `throw new RuntimeException("只有待审核状态的申请可以取消")`（MerchantLoanApplicationServiceImpl.cancel:261）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantLoanController.cancelApplication:128` `application == null` → `return ApiResponse.error("申请不存在")`
  - [拒绝/异常] `MerchantLoanController.cancelApplication:134` `!application.getMerchantId().equals(merchantId)` → `return ApiResponse.error("无权操作此申请")`
  - [拒绝/异常] `MerchantLoanApplicationServiceImpl.cancel:257` `application == null` → `throw new RuntimeException("贷款申请不存在")`
  - [拒绝/异常] `MerchantLoanApplicationServiceImpl.cancel:261` `!"pending".equals(application.getStatus())` → `throw new RuntimeException("只有待审核状态的申请可以取消")`
- **异常触发条件**：
  - `MerchantLoanApplicationServiceImpl.cancel:258` 抛出 `RuntimeException`：`throw new RuntimeException("贷款申请不存在")`
  - `MerchantLoanApplicationServiceImpl.cancel:262` 抛出 `RuntimeException`：`throw new RuntimeException("只有待审核状态的申请可以取消")`
  - `MerchantLoanController.cancelApplication:129` 错误返回：`return ApiResponse.error("申请不存在");`
  - `MerchantLoanController.cancelApplication:135` 错误返回：`return ApiResponse.error("无权操作此申请");`
  - `MerchantLoanController.cancelApplication:141` 错误返回：`return ApiResponse.error(e.getMessage());`
- **数据修改及副作用明细**：
  - `MerchantLoanApplicationServiceImpl.cancel:266` → `MerchantLoanApplicationMapper.updateById` **UPDATE** `merchant_loan_application`；字段：status（MerchantLoanApplicationServiceImpl.cancel 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantLoanApplicationMapper.selectById`→`merchant_loan_application`、`MerchantLoanApplicationMapper.selectById`→`merchant_loan_application`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`merchant_loan_application` UNIQUE(application_no)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`merchant_loan_application` 先读后写（`MerchantLoanApplicationMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 129 行）：`return ApiResponse.error("申请不存在");`
  - Controller 返回（第 135 行）：`return ApiResponse.error("无权操作此申请");`
  - Controller 返回（第 139 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 141 行）：`return ApiResponse.error(e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantLoanApplication application = merchantLoanApplicationService.findById(id);
            if (application == null) {
                return ApiResponse.error("申请不存在");
            }

            String username = userDetails.getUsername();
            Integer merchantId = Integer.parseInt(username);
            if (!application.getMerchantId().equals(merchantId)) {
                return ApiResponse.error("无权操作此申请");
            }

            MerchantLoanApplication result = merchantLoanApplicationService.cancel(id);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
```

`MerchantLoanApplicationServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:40`；方法体共 1 行）：

```java
        return merchantLoanApplicationMapper.selectById(id);
```

`MerchantLoanApplicationServiceImpl.cancel`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:255`；方法体共 12 行）：

```java
        MerchantLoanApplication application = merchantLoanApplicationMapper.selectById(id);
        if (application == null) {
            throw new RuntimeException("贷款申请不存在");
        }

        if (!"pending".equals(application.getStatus())) {
            throw new RuntimeException("只有待审核状态的申请可以取消");
        }

        application.setStatus("cancelled");
        merchantLoanApplicationMapper.updateById(application);
        return application;
```

- **尚未确认的问题**：
  - MerchantLoanController.cancelApplication:140 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 86. `GET /api/finance/merchant-loan/applications/stats` — 获取申请统计

- **接口标识**：`GET /api/finance/merchant-loan/applications/stats`（Controller：`MerchantLoanController.getApplicationStats`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:146`；方法头行 `147`）
- **模块/用途**：`finance`；获取申请统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantLoanController.getApplicationStats`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:147`）
  - `MerchantLoanApplicationServiceImpl.getMerchantApplicationStats`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:288`）
    - `MerchantLoanApplicationMapper.countByMerchantIdAndStatus` **[READ]** 表 `merchant_loan_application`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:67`）；SQL 来源：未找到
    - `MerchantLoanApplicationMapper.countByMerchantIdAndStatus` **[READ]** 表 `merchant_loan_application`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:67`）；SQL 来源：未找到
    - `MerchantLoanApplicationMapper.countByMerchantIdAndStatus` **[READ]** 表 `merchant_loan_application`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:67`）；SQL 来源：未找到
    - `MerchantLoanApplicationMapper.countByMerchantIdAndStatus` **[READ]** 表 `merchant_loan_application`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:67`）；SQL 来源：未找到
    - `MerchantLoanApplicationMapper.countByMerchantIdAndStatus` **[READ]** 表 `merchant_loan_application`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:67`）；SQL 来源：未找到

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanApplicationMapper.countByMerchantIdAndStatus` 查 `merchant_loan_application`：SQL 待确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 153 行）：`return ApiResponse.success(stats);`
  - 组装/转换：`MerchantLoanApplicationServiceImpl.getMerchantApplicationStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        Map<String, Object> stats = merchantLoanApplicationService.getMerchantApplicationStats(merchantId);
        return ApiResponse.success(stats);
```

`MerchantLoanApplicationServiceImpl.getMerchantApplicationStats`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:288`；方法体共 7 行）：

```java
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", merchantLoanApplicationMapper.countByMerchantIdAndStatus(merchantId, null));
        stats.put("pending", merchantLoanApplicationMapper.countByMerchantIdAndStatus(merchantId, "pending"));
        stats.put("approved", merchantLoanApplicationMapper.countByMerchantIdAndStatus(merchantId, "approved"));
        stats.put("rejected", merchantLoanApplicationMapper.countByMerchantIdAndStatus(merchantId, "rejected"));
        stats.put("disbursed", merchantLoanApplicationMapper.countByMerchantIdAndStatus(merchantId, "disbursed"));
        return stats;
```

- **尚未确认的问题**：
  - Mapper 方法 SQL 未找到：MerchantLoanApplicationMapper.countByMerchantIdAndStatus（src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:67）
  - 数据表/SQL 未确认：MerchantLoanApplicationMapper.countByMerchantIdAndStatus（表=merchant_loan_application，SQL=未找到 @Select/@Insert/@Update/@Delete 或 XML SQL；待确认）
  - 部分 Mapper SQL 未能静态定位（见上方“数据表/SQL 未确认”）

### 87. `GET /api/finance/merchant-loan/my-loans` — 获取我的贷款列表

- **接口标识**：`GET /api/finance/merchant-loan/my-loans`（Controller：`MerchantLoanController.getMyLoans`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:159`；方法头行 `160`）
- **模块/用途**：`finance`；获取我的贷款列表
- **返回类型**：`ApiResponse<List<MerchantLoan>>`

**主要调用链**

- `MerchantLoanController.getMyLoans`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:160`）
  - `MerchantLoanServiceImpl.findByMerchantId`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:57`）
    - `MerchantLoanMapper.selectByMerchantId` **[READ]** 表 `merchant_loan`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:32`）；SQL 来源：未找到

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanMapper.selectByMerchantId` 查 `merchant_loan`：SQL 待确认。
- **关键分支条件**：
  - [分支] `MerchantLoanController.getMyLoans:167` `status != null && !status.isEmpty()` → `loans = loans.stream(); .filter(l -> status.equals(l.getStatus()))`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 172 行）：`return ApiResponse.success(loans);`
  - 组装/转换：`MerchantLoanController.getMyLoans` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        List<MerchantLoan> loans = merchantLoanService.findByMerchantId(merchantId);
        if (status != null && !status.isEmpty()) {
            loans = loans.stream()
                    .filter(l -> status.equals(l.getStatus()))
                    .collect(java.util.stream.Collectors.toList());
        }
        return ApiResponse.success(loans);
```

`MerchantLoanServiceImpl.findByMerchantId`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:57`；方法体共 1 行）：

```java
        return merchantLoanMapper.selectByMerchantId(merchantId);
```

- **尚未确认的问题**：
  - Mapper 方法 SQL 未找到：MerchantLoanMapper.selectByMerchantId（src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:32）
  - 数据表/SQL 未确认：MerchantLoanMapper.selectByMerchantId（表=merchant_loan，SQL=未找到 @Select/@Insert/@Update/@Delete 或 XML SQL；待确认）
  - 部分 Mapper SQL 未能静态定位（见上方“数据表/SQL 未确认”）

### 88. `GET /api/finance/merchant-loan/loans/{id}` — 获取贷款详情

- **接口标识**：`GET /api/finance/merchant-loan/loans/{id}`（Controller：`MerchantLoanController.getLoanDetail`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:176`；方法头行 `177`）
- **模块/用途**：`finance`；获取贷款详情
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantLoanController.getLoanDetail`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:177`）
  - `MerchantLoanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:47`）
    - `MerchantLoanMapper.selectById` **[READ]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantLoanServiceImpl.getLoanDetail`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:192`）
    - `MerchantLoanMapper.selectById` **[READ]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanServiceImpl.getRepaymentPlan`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:220`）
      - `MerchantLoanRepaymentMapper.selectList` **[READ]** 表 `merchant_loan_repayment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanRepaymentMapper.selectByLoanIdAndStatus` **[READ]** 表 `merchant_loan_repayment`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:44`）；SQL 来源：未找到

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan`、`merchant_loan_repayment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanMapper.selectById` 查 `merchant_loan`：主键 id = 入参；`MerchantLoanRepaymentMapper.selectList` 查 `merchant_loan_repayment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(MerchantLoanRepayment::getLoanId, loanId)；wrapper..orderByAsc(MerchantLoanRepayment::getRepaymentNo)；`MerchantLoanRepaymentMapper.selectByLoanIdAndStatus` 查 `merchant_loan_repayment`：SQL 待确认。
  - 拒绝/异常业务规则：当 `loan == null` 时 → `return ApiResponse.error("贷款不存在")`（MerchantLoanController.getLoanDetail:182）；当 `!loan.getMerchantId().equals(merchantId)` 时 → `return ApiResponse.error("无权查看此贷款")`（MerchantLoanController.getLoanDetail:188）；当 `loan == null` 时 → `throw new RuntimeException("贷款不存在")`（MerchantLoanServiceImpl.getLoanDetail:194）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantLoanController.getLoanDetail:182` `loan == null` → `return ApiResponse.error("贷款不存在")`
  - [拒绝/异常] `MerchantLoanController.getLoanDetail:188` `!loan.getMerchantId().equals(merchantId)` → `return ApiResponse.error("无权查看此贷款")`
  - [拒绝/异常] `MerchantLoanServiceImpl.getLoanDetail:194` `loan == null` → `throw new RuntimeException("贷款不存在")`
- **异常触发条件**：
  - `MerchantLoanServiceImpl.getLoanDetail:195` 抛出 `RuntimeException`：`throw new RuntimeException("贷款不存在")`
  - `MerchantLoanController.getLoanDetail:183` 错误返回：`return ApiResponse.error("贷款不存在");`
  - `MerchantLoanController.getLoanDetail:189` 错误返回：`return ApiResponse.error("无权查看此贷款");`
  - `MerchantLoanController.getLoanDetail:195` 错误返回：`return ApiResponse.error(e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 183 行）：`return ApiResponse.error("贷款不存在");`
  - Controller 返回（第 189 行）：`return ApiResponse.error("无权查看此贷款");`
  - Controller 返回（第 193 行）：`return ApiResponse.success(detail);`
  - Controller 返回（第 195 行）：`return ApiResponse.error(e.getMessage());`
  - 组装/转换：`MerchantLoanServiceImpl.getLoanDetail` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantLoan loan = merchantLoanService.findById(id);
            if (loan == null) {
                return ApiResponse.error("贷款不存在");
            }

            String username = userDetails.getUsername();
            Integer merchantId = Integer.parseInt(username);
            if (!loan.getMerchantId().equals(merchantId)) {
                return ApiResponse.error("无权查看此贷款");
            }

            Map<String, Object> detail = merchantLoanService.getLoanDetail(id);
            return ApiResponse.success(detail);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
```

`MerchantLoanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:47`；方法体共 1 行）：

```java
        return merchantLoanMapper.selectById(id);
```

`MerchantLoanServiceImpl.getLoanDetail`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:192`；方法体共 24 行）：

```java
        MerchantLoan loan = merchantLoanMapper.selectById(loanId);
        if (loan == null) {
            throw new RuntimeException("贷款不存在");
        }

        Map<String, Object> detail = new HashMap<>();
        detail.put("loan", loan);
        detail.put("repaymentPlan", getRepaymentPlan(loanId));

        List<MerchantLoanRepayment> paidRepayments = merchantLoanRepaymentMapper.selectByLoanIdAndStatus(loanId, "paid");
        BigDecimal totalPaid = paidRepayments.stream()
                .map(MerchantLoanRepayment::getPaidAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        detail.put("totalPaid", totalPaid);

        BigDecimal remainingAmount = loan.getTotalRepayment().subtract(totalPaid);
    // …（已截断，共 24 行，其余见源码）
```

`MerchantLoanServiceImpl.getRepaymentPlan`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:220`；方法体共 4 行）：

```java
        LambdaQueryWrapper<MerchantLoanRepayment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanRepayment::getLoanId, loanId);
        wrapper.orderByAsc(MerchantLoanRepayment::getRepaymentNo);
        return merchantLoanRepaymentMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - Mapper 方法 SQL 未找到：MerchantLoanRepaymentMapper.selectByLoanIdAndStatus（src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:44）
  - 数据表/SQL 未确认：MerchantLoanRepaymentMapper.selectByLoanIdAndStatus（表=merchant_loan_repayment，SQL=未找到 @Select/@Insert/@Update/@Delete 或 XML SQL；待确认）
  - 部分 Mapper SQL 未能静态定位（见上方“数据表/SQL 未确认”）

### 89. `GET /api/finance/merchant-loan/loans/{id}/repayment-plan` — 获取还款计划

- **接口标识**：`GET /api/finance/merchant-loan/loans/{id}/repayment-plan`（Controller：`MerchantLoanController.getRepaymentPlan`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:200`；方法头行 `201`）
- **模块/用途**：`finance`；获取还款计划
- **返回类型**：`ApiResponse<List<MerchantLoanRepayment>>`

**主要调用链**

- `MerchantLoanController.getRepaymentPlan`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:201`）
  - `MerchantLoanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:47`）
    - `MerchantLoanMapper.selectById` **[READ]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantLoanServiceImpl.getRepaymentPlan`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:220`）
    - `MerchantLoanRepaymentMapper.selectList` **[READ]** 表 `merchant_loan_repayment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan`、`merchant_loan_repayment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanMapper.selectById` 查 `merchant_loan`：主键 id = 入参；`MerchantLoanRepaymentMapper.selectList` 查 `merchant_loan_repayment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(MerchantLoanRepayment::getLoanId, loanId)；wrapper..orderByAsc(MerchantLoanRepayment::getRepaymentNo)。
  - 拒绝/异常业务规则：当 `loan == null` 时 → `return ApiResponse.error("贷款不存在")`（MerchantLoanController.getRepaymentPlan:205）；当 `!loan.getMerchantId().equals(merchantId)` 时 → `return ApiResponse.error("无权查看此贷款")`（MerchantLoanController.getRepaymentPlan:211）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantLoanController.getRepaymentPlan:205` `loan == null` → `return ApiResponse.error("贷款不存在")`
  - [拒绝/异常] `MerchantLoanController.getRepaymentPlan:211` `!loan.getMerchantId().equals(merchantId)` → `return ApiResponse.error("无权查看此贷款")`
- **异常触发条件**：
  - `MerchantLoanController.getRepaymentPlan:206` 错误返回：`return ApiResponse.error("贷款不存在");`
  - `MerchantLoanController.getRepaymentPlan:212` 错误返回：`return ApiResponse.error("无权查看此贷款");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 206 行）：`return ApiResponse.error("贷款不存在");`
  - Controller 返回（第 212 行）：`return ApiResponse.error("无权查看此贷款");`
  - Controller 返回（第 216 行）：`return ApiResponse.success(plan);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MerchantLoan loan = merchantLoanService.findById(id);
        if (loan == null) {
            return ApiResponse.error("贷款不存在");
        }

        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);
        if (!loan.getMerchantId().equals(merchantId)) {
            return ApiResponse.error("无权查看此贷款");
        }

        List<MerchantLoanRepayment> plan = merchantLoanService.getRepaymentPlan(id);
        return ApiResponse.success(plan);
```

`MerchantLoanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:47`；方法体共 1 行）：

```java
        return merchantLoanMapper.selectById(id);
```

`MerchantLoanServiceImpl.getRepaymentPlan`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:220`；方法体共 4 行）：

```java
        LambdaQueryWrapper<MerchantLoanRepayment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanRepayment::getLoanId, loanId);
        wrapper.orderByAsc(MerchantLoanRepayment::getRepaymentNo);
        return merchantLoanRepaymentMapper.selectList(wrapper);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 90. `POST /api/finance/merchant-loan/loans/{id}/repay` — 还款操作

- **接口标识**：`POST /api/finance/merchant-loan/loans/{id}/repay`（Controller：`MerchantLoanController.repay`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:220`；方法头行 `221`）
- **模块/用途**：`finance`；还款操作
- **返回类型**：`ApiResponse<MerchantLoanRepayment>`

**主要调用链**

- `MerchantLoanController.repay`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:221`）
  - `MerchantLoanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:47`）
    - `MerchantLoanMapper.selectById` **[READ]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantLoanServiceImpl.repay`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:229`）
    - `MerchantLoanMapper.selectById` **[READ]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanRepaymentMapper.selectByLoanIdAndRepaymentNo` **[READ]** 表 `merchant_loan_repayment`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:33`）；SQL 来源：未找到
    - `MerchantLoanRepaymentMapper.updateById` **[UPDATE]** 表 `merchant_loan_repayment`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanServiceImpl.checkLoanCompletion`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:399`）
      - `MerchantLoanMapper.selectById` **[READ]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `MerchantLoanRepaymentMapper.countByLoanIdAndStatus` **[READ]** 表 `merchant_loan_repayment`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:55`）；SQL 来源：未找到
      - `MerchantLoanMapper.updateById` **[UPDATE]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantLoanServiceImpl.prepay`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:265`）
    - `MerchantLoanMapper.selectById` **[READ]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanRepaymentMapper.selectList` **[READ]** 表 `merchant_loan_repayment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanServiceImpl.calculatePrepaymentAmount`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:344`）
      - `MerchantLoanMapper.selectById` **[READ]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
      - `MerchantLoanRepaymentMapper.selectList` **[READ]** 表 `merchant_loan_repayment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanRepaymentMapper.updateById` **[UPDATE]** 表 `merchant_loan_repayment`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanMapper.updateById` **[UPDATE]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `merchant_loan_repayment`（`MerchantLoanRepaymentMapper.updateById`，字段：paidAmount、paidDate、status）；`UPDATE` `merchant_loan`（`MerchantLoanMapper.updateById`，字段：status）；`UPDATE` `merchant_loan_repayment`（`MerchantLoanRepaymentMapper.updateById`，字段：paidAmount、paidDate、status）；`UPDATE` `merchant_loan`（`MerchantLoanMapper.updateById`，字段：status）
- **关联数据表**：`merchant_loan`、`merchant_loan_repayment`
- **事务边界**：
  - `MerchantLoanServiceImpl.repay`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:229`）：@Transactional
  - `MerchantLoanServiceImpl.prepay`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:265`）：@Transactional
  - 事务回滚场景：调用链存在 10 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `merchant_loan_repayment`：可写字段/赋值 [paidAmount、paidDate、status]（MerchantLoanServiceImpl.repay 内变量 `repayment` 的 setter）；`MerchantLoanRepaymentMapper.updateById`，条件 `主键 id = 入参`；修改 `merchant_loan`：可写字段/赋值 [status]（MerchantLoanServiceImpl.checkLoanCompletion 内变量 `loan` 的 setter）；`MerchantLoanMapper.updateById`，条件 `主键 id = 入参`；修改 `merchant_loan_repayment`：可写字段/赋值 [paidAmount、paidDate、status]（MerchantLoanServiceImpl.prepay 内变量 `repayment` 的 setter）；`MerchantLoanRepaymentMapper.updateById`，条件 `主键 id = 入参`；修改 `merchant_loan`：可写字段/赋值 [status]（MerchantLoanServiceImpl.prepay 内变量 `loan` 的 setter）；`MerchantLoanMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `loan == null` 时 → `return ApiResponse.error("贷款不存在")`（MerchantLoanController.repay:227）；当 `!loan.getMerchantId().equals(merchantId)` 时 → `return ApiResponse.error("无权操作此贷款")`（MerchantLoanController.repay:233）；当 `loan == null` 时 → `throw new RuntimeException("贷款不存在")`（MerchantLoanServiceImpl.repay:231）；当 `!"active".equals(loan.getStatus())` 时 → `throw new RuntimeException("贷款状态不允许还款")`（MerchantLoanServiceImpl.repay:235）；当 `repayment == null` 时 → `throw new RuntimeException("还款计划不存在")`（MerchantLoanServiceImpl.repay:240）；当 `"paid".equals(repayment.getStatus())` 时 → `throw new RuntimeException("该期已还款")`（MerchantLoanServiceImpl.repay:244）；当 `amount.compareTo(totalDue) < 0` 时 → `throw new RuntimeException("还款金额不足，需还款 " + totalDue)`（MerchantLoanServiceImpl.repay:249）；当 `loan == null` 时 → `throw new RuntimeException("贷款不存在")`（MerchantLoanServiceImpl.prepay:267）；当 `!"active".equals(loan.getStatus())` 时 → `throw new RuntimeException("贷款状态不允许还款")`（MerchantLoanServiceImpl.prepay:271）；当 `pendingRepayments.isEmpty()` 时 → `throw new RuntimeException("没有待还款项")`（MerchantLoanServiceImpl.prepay:281）；当 `amount.compareTo(remainingAmount) < 0` 时 → `throw new RuntimeException("提前还款金额不足，需还款 " + remainingAmount)`（MerchantLoanServiceImpl.prepay:286）；当 `loan == null` 时 → `throw new RuntimeException("贷款不存在")`（MerchantLoanServiceImpl.calculatePrepaymentAmount:346）。
  - 处理分支规则：当 `paidCount == loan.getPeriod()` 时 → `loan.setStatus("completed"); merchantLoanMapper.updateById(loan)`（MerchantLoanServiceImpl.checkLoanCompletion:406）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantLoanController.repay:227` `loan == null` → `return ApiResponse.error("贷款不存在")`
  - [拒绝/异常] `MerchantLoanController.repay:233` `!loan.getMerchantId().equals(merchantId)` → `return ApiResponse.error("无权操作此贷款")`
  - [分支] `MerchantLoanController.repay:242` `repaymentNo != null` → `result = merchantLoanService.repay(id, amount, repaymentNo)`
  - [分支] `MerchantLoanController.repay:244` `else（前面条件均不满足）` → `result = merchantLoanService.prepay(id, amount)`
  - [拒绝/异常] `MerchantLoanServiceImpl.repay:231` `loan == null` → `throw new RuntimeException("贷款不存在")`
  - [拒绝/异常] `MerchantLoanServiceImpl.repay:235` `!"active".equals(loan.getStatus())` → `throw new RuntimeException("贷款状态不允许还款")`
  - [拒绝/异常] `MerchantLoanServiceImpl.repay:240` `repayment == null` → `throw new RuntimeException("还款计划不存在")`
  - [拒绝/异常] `MerchantLoanServiceImpl.repay:244` `"paid".equals(repayment.getStatus())` → `throw new RuntimeException("该期已还款")`
  - [拒绝/异常] `MerchantLoanServiceImpl.repay:249` `amount.compareTo(totalDue) < 0` → `throw new RuntimeException("还款金额不足，需还款 " + totalDue)`
  - [分支] `MerchantLoanServiceImpl.checkLoanCompletion:401` `loan == null` → `return`
  - [分支] `MerchantLoanServiceImpl.checkLoanCompletion:406` `paidCount == loan.getPeriod()` → `loan.setStatus("completed"); merchantLoanMapper.updateById(loan)`
  - [拒绝/异常] `MerchantLoanServiceImpl.prepay:267` `loan == null` → `throw new RuntimeException("贷款不存在")`
  - [拒绝/异常] `MerchantLoanServiceImpl.prepay:271` `!"active".equals(loan.getStatus())` → `throw new RuntimeException("贷款状态不允许还款")`
  - [拒绝/异常] `MerchantLoanServiceImpl.prepay:281` `pendingRepayments.isEmpty()` → `throw new RuntimeException("没有待还款项")`
  - [拒绝/异常] `MerchantLoanServiceImpl.prepay:286` `amount.compareTo(remainingAmount) < 0` → `throw new RuntimeException("提前还款金额不足，需还款 " + remainingAmount)`
  - [拒绝/异常] `MerchantLoanServiceImpl.calculatePrepaymentAmount:346` `loan == null` → `throw new RuntimeException("贷款不存在")`
- **异常触发条件**：
  - `MerchantLoanServiceImpl.repay:232` 抛出 `RuntimeException`：`throw new RuntimeException("贷款不存在")`
  - `MerchantLoanServiceImpl.repay:236` 抛出 `RuntimeException`：`throw new RuntimeException("贷款状态不允许还款")`
  - `MerchantLoanServiceImpl.repay:241` 抛出 `RuntimeException`：`throw new RuntimeException("还款计划不存在")`
  - `MerchantLoanServiceImpl.repay:245` 抛出 `RuntimeException`：`throw new RuntimeException("该期已还款")`
  - `MerchantLoanServiceImpl.repay:250` 抛出 `RuntimeException`：`throw new RuntimeException("还款金额不足，需还款 " + totalDue)`
  - `MerchantLoanServiceImpl.prepay:268` 抛出 `RuntimeException`：`throw new RuntimeException("贷款不存在")`
  - `MerchantLoanServiceImpl.prepay:272` 抛出 `RuntimeException`：`throw new RuntimeException("贷款状态不允许还款")`
  - `MerchantLoanServiceImpl.prepay:282` 抛出 `RuntimeException`：`throw new RuntimeException("没有待还款项")`
  - `MerchantLoanServiceImpl.prepay:287` 抛出 `RuntimeException`：`throw new RuntimeException("提前还款金额不足，需还款 " + remainingAmount)`
  - `MerchantLoanServiceImpl.calculatePrepaymentAmount:347` 抛出 `RuntimeException`：`throw new RuntimeException("贷款不存在")`
  - `MerchantLoanController.repay:228` 错误返回：`return ApiResponse.error("贷款不存在");`
  - `MerchantLoanController.repay:234` 错误返回：`return ApiResponse.error("无权操作此贷款");`
  - `MerchantLoanController.repay:250` 错误返回：`return ApiResponse.error(e.getMessage());`
- **数据修改及副作用明细**：
  - `MerchantLoanServiceImpl.repay:256` → `MerchantLoanRepaymentMapper.updateById` **UPDATE** `merchant_loan_repayment`；字段：paidAmount、paidDate、status（MerchantLoanServiceImpl.repay 内变量 `repayment` 的 setter）
  - `MerchantLoanServiceImpl.checkLoanCompletion:408` → `MerchantLoanMapper.updateById` **UPDATE** `merchant_loan`；字段：status（MerchantLoanServiceImpl.checkLoanCompletion 内变量 `loan` 的 setter）
  - `MerchantLoanServiceImpl.prepay:294` → `MerchantLoanRepaymentMapper.updateById` **UPDATE** `merchant_loan_repayment`；字段：paidAmount、paidDate、status（MerchantLoanServiceImpl.prepay 内变量 `repayment` 的 setter）
  - `MerchantLoanServiceImpl.prepay:298` → `MerchantLoanMapper.updateById` **UPDATE** `merchant_loan`；字段：status（MerchantLoanServiceImpl.prepay 内变量 `loan` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantLoanMapper.selectById`→`merchant_loan`、`MerchantLoanMapper.selectById`→`merchant_loan`、`MerchantLoanRepaymentMapper.selectByLoanIdAndRepaymentNo`→`merchant_loan_repayment`、`MerchantLoanMapper.selectById`→`merchant_loan`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`merchant_loan` UNIQUE(loan_no)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`merchant_loan_repayment` 先读后写（`MerchantLoanRepaymentMapper.updateById`）；`merchant_loan` 先读后写（`MerchantLoanMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 228 行）：`return ApiResponse.error("贷款不存在");`
  - Controller 返回（第 234 行）：`return ApiResponse.error("无权操作此贷款");`
  - Controller 返回（第 248 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 250 行）：`return ApiResponse.error(e.getMessage());`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantLoan loan = merchantLoanService.findById(id);
            if (loan == null) {
                return ApiResponse.error("贷款不存在");
            }

            String username = userDetails.getUsername();
            Integer merchantId = Integer.parseInt(username);
            if (!loan.getMerchantId().equals(merchantId)) {
                return ApiResponse.error("无权操作此贷款");
            }

            BigDecimal amount = new BigDecimal(request.get("amount").toString());
            Integer repaymentNo = request.get("repaymentNo") != null ?
                    Integer.parseInt(request.get("repaymentNo").toString()) : null;

            MerchantLoanRepayment result;
            if (repaymentNo != null) {
                result = merchantLoanService.repay(id, amount, repaymentNo);
            } else {
                result = merchantLoanService.prepay(id, amount);
            }

            return ApiResponse.success(result);
    // …（已截断，共 27 行，其余见源码）
```

`MerchantLoanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:47`；方法体共 1 行）：

```java
        return merchantLoanMapper.selectById(id);
```

`MerchantLoanServiceImpl.repay`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:229`；方法体共 31 行）：

```java
        MerchantLoan loan = merchantLoanMapper.selectById(loanId);
        if (loan == null) {
            throw new RuntimeException("贷款不存在");
        }

        if (!"active".equals(loan.getStatus())) {
            throw new RuntimeException("贷款状态不允许还款");
        }

        MerchantLoanRepayment repayment = merchantLoanRepaymentMapper.selectByLoanIdAndRepaymentNo(loanId, repaymentNo);
        if (repayment == null) {
            throw new RuntimeException("还款计划不存在");
        }

        if ("paid".equals(repayment.getStatus())) {
            throw new RuntimeException("该期已还款");
    // …（已截断，共 31 行，其余见源码）
```

`MerchantLoanServiceImpl.prepay`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:265`；方法体共 35 行）：

```java
        MerchantLoan loan = merchantLoanMapper.selectById(loanId);
        if (loan == null) {
            throw new RuntimeException("贷款不存在");
        }

        if (!"active".equals(loan.getStatus())) {
            throw new RuntimeException("贷款状态不允许还款");
        }

        LambdaQueryWrapper<MerchantLoanRepayment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanRepayment::getLoanId, loanId);
        wrapper.eq(MerchantLoanRepayment::getStatus, "pending");
        wrapper.orderByAsc(MerchantLoanRepayment::getRepaymentNo);
        List<MerchantLoanRepayment> pendingRepayments = merchantLoanRepaymentMapper.selectList(wrapper);

        if (pendingRepayments.isEmpty()) {
    // …（已截断，共 35 行，其余见源码）
```

`MerchantLoanServiceImpl.checkLoanCompletion`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:399`；方法体共 10 行）：

```java
        MerchantLoan loan = merchantLoanMapper.selectById(loanId);
        if (loan == null) {
            return;
        }

        long paidCount = merchantLoanRepaymentMapper.countByLoanIdAndStatus(loanId, "paid");
        if (paidCount == loan.getPeriod()) {
            loan.setStatus("completed");
            merchantLoanMapper.updateById(loan);
        }
```

`MerchantLoanServiceImpl.calculatePrepaymentAmount`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:344`；方法体共 16 行）：

```java
        MerchantLoan loan = merchantLoanMapper.selectById(loanId);
        if (loan == null) {
            throw new RuntimeException("贷款不存在");
        }

        LambdaQueryWrapper<MerchantLoanRepayment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanRepayment::getLoanId, loanId);
        wrapper.eq(MerchantLoanRepayment::getStatus, "pending");
        List<MerchantLoanRepayment> pendingRepayments = merchantLoanRepaymentMapper.selectList(wrapper);

        BigDecimal totalRemaining = BigDecimal.ZERO;
        for (MerchantLoanRepayment repayment : pendingRepayments) {
            totalRemaining = totalRemaining.add(repayment.getRepaymentAmount()).add(repayment.getOverdueFee());
        }

        return totalRemaining;
```

- **尚未确认的问题**：
  - Mapper 方法 SQL 未找到：MerchantLoanRepaymentMapper.selectByLoanIdAndRepaymentNo（src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:33）
  - Mapper 方法 SQL 未找到：MerchantLoanRepaymentMapper.countByLoanIdAndStatus（src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:55）
  - 数据表/SQL 未确认：MerchantLoanRepaymentMapper.selectByLoanIdAndRepaymentNo（表=merchant_loan_repayment，SQL=未找到 @Select/@Insert/@Update/@Delete 或 XML SQL；待确认）
  - 数据表/SQL 未确认：MerchantLoanRepaymentMapper.countByLoanIdAndStatus（表=merchant_loan_repayment，SQL=未找到 @Select/@Insert/@Update/@Delete 或 XML SQL；待确认）
  - MerchantLoanController.repay:249 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - 部分 Mapper SQL 未能静态定位（见上方“数据表/SQL 未确认”）

### 91. `GET /api/finance/merchant-loan/loans/{id}/prepayment-calc` — 提前还款计算

- **接口标识**：`GET /api/finance/merchant-loan/loans/{id}/prepayment-calc`（Controller：`MerchantLoanController.calculatePrepayment`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:255`；方法头行 `256`）
- **模块/用途**：`finance`；提前还款计算
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantLoanController.calculatePrepayment`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:256`）
  - `MerchantLoanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:47`）
    - `MerchantLoanMapper.selectById` **[READ]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantLoanServiceImpl.calculatePrepaymentAmount`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:344`）
    - `MerchantLoanMapper.selectById` **[READ]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanRepaymentMapper.selectList` **[READ]** 表 `merchant_loan_repayment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan`、`merchant_loan_repayment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanMapper.selectById` 查 `merchant_loan`：主键 id = 入参；`MerchantLoanRepaymentMapper.selectList` 查 `merchant_loan_repayment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(MerchantLoanRepayment::getLoanId, loanId)；wrapper..eq(MerchantLoanRepayment::getStatus, "pending")。
  - 拒绝/异常业务规则：当 `loan == null` 时 → `return ApiResponse.error("贷款不存在")`（MerchantLoanController.calculatePrepayment:261）；当 `!loan.getMerchantId().equals(merchantId)` 时 → `return ApiResponse.error("无权操作此贷款")`（MerchantLoanController.calculatePrepayment:267）；当 `loan == null` 时 → `throw new RuntimeException("贷款不存在")`（MerchantLoanServiceImpl.calculatePrepaymentAmount:346）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantLoanController.calculatePrepayment:261` `loan == null` → `return ApiResponse.error("贷款不存在")`
  - [拒绝/异常] `MerchantLoanController.calculatePrepayment:267` `!loan.getMerchantId().equals(merchantId)` → `return ApiResponse.error("无权操作此贷款")`
  - [拒绝/异常] `MerchantLoanServiceImpl.calculatePrepaymentAmount:346` `loan == null` → `throw new RuntimeException("贷款不存在")`
- **异常触发条件**：
  - `MerchantLoanServiceImpl.calculatePrepaymentAmount:347` 抛出 `RuntimeException`：`throw new RuntimeException("贷款不存在")`
  - `MerchantLoanController.calculatePrepayment:262` 错误返回：`return ApiResponse.error("贷款不存在");`
  - `MerchantLoanController.calculatePrepayment:268` 错误返回：`return ApiResponse.error("无权操作此贷款");`
  - `MerchantLoanController.calculatePrepayment:281` 错误返回：`return ApiResponse.error(e.getMessage());`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 262 行）：`return ApiResponse.error("贷款不存在");`
  - Controller 返回（第 268 行）：`return ApiResponse.error("无权操作此贷款");`
  - Controller 返回（第 279 行）：`return ApiResponse.success(result);`
  - Controller 返回（第 281 行）：`return ApiResponse.error(e.getMessage());`
  - 组装/转换：`MerchantLoanController.calculatePrepayment` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantLoan loan = merchantLoanService.findById(id);
            if (loan == null) {
                return ApiResponse.error("贷款不存在");
            }

            String username = userDetails.getUsername();
            Integer merchantId = Integer.parseInt(username);
            if (!loan.getMerchantId().equals(merchantId)) {
                return ApiResponse.error("无权操作此贷款");
            }

            BigDecimal prepaymentAmount = merchantLoanService.calculatePrepaymentAmount(id);

            Map<String, Object> result = new java.util.HashMap<>();
            result.put("prepaymentAmount", prepaymentAmount);
            result.put("loanAmount", loan.getLoanAmount());
            result.put("interestRate", loan.getInterestRate());
            result.put("period", loan.getPeriod());

            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
```

`MerchantLoanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:47`；方法体共 1 行）：

```java
        return merchantLoanMapper.selectById(id);
```

`MerchantLoanServiceImpl.calculatePrepaymentAmount`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:344`；方法体共 16 行）：

```java
        MerchantLoan loan = merchantLoanMapper.selectById(loanId);
        if (loan == null) {
            throw new RuntimeException("贷款不存在");
        }

        LambdaQueryWrapper<MerchantLoanRepayment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanRepayment::getLoanId, loanId);
        wrapper.eq(MerchantLoanRepayment::getStatus, "pending");
        List<MerchantLoanRepayment> pendingRepayments = merchantLoanRepaymentMapper.selectList(wrapper);

        BigDecimal totalRemaining = BigDecimal.ZERO;
        for (MerchantLoanRepayment repayment : pendingRepayments) {
            totalRemaining = totalRemaining.add(repayment.getRepaymentAmount()).add(repayment.getOverdueFee());
        }

        return totalRemaining;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 92. `GET /api/finance/merchant-loan/loans/stats` — 获取贷款统计

- **接口标识**：`GET /api/finance/merchant-loan/loans/stats`（Controller：`MerchantLoanController.getLoanStats`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:286`；方法头行 `287`）
- **模块/用途**：`finance`；获取贷款统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantLoanController.getLoanStats`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:287`）
  - `MerchantLoanServiceImpl.getMerchantLoanStats`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:317`）
    - `MerchantLoanMapper.countByMerchantIdAndStatus` **[READ]** 表 `merchant_loan`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:68`）；SQL 来源：未找到
    - `MerchantLoanMapper.countByMerchantIdAndStatus` **[READ]** 表 `merchant_loan`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:68`）；SQL 来源：未找到
    - `MerchantLoanMapper.countByMerchantIdAndStatus` **[READ]** 表 `merchant_loan`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:68`）；SQL 来源：未找到
    - `MerchantLoanMapper.countByMerchantIdAndStatus` **[READ]** 表 `merchant_loan`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:68`）；SQL 来源：未找到
    - `MerchantLoanMapper.sumLoanAmountByMerchantId` **[READ]** 表 `merchant_loan`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:78`）；SQL 来源：未找到
    - `MerchantLoanMapper.sumRemainingAmountByMerchantId` **[READ]** 表 `merchant_loan`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:86`）；SQL 来源：未找到

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanMapper.countByMerchantIdAndStatus` 查 `merchant_loan`：SQL 待确认；`MerchantLoanMapper.sumLoanAmountByMerchantId` 查 `merchant_loan`：SQL 待确认；`MerchantLoanMapper.sumRemainingAmountByMerchantId` 查 `merchant_loan`：SQL 待确认。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 293 行）：`return ApiResponse.success(stats);`
  - 组装/转换：`MerchantLoanServiceImpl.getMerchantLoanStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        Map<String, Object> stats = merchantLoanService.getMerchantLoanStats(merchantId);
        return ApiResponse.success(stats);
```

`MerchantLoanServiceImpl.getMerchantLoanStats`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:317`；方法体共 13 行）：

```java
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalLoans", merchantLoanMapper.countByMerchantIdAndStatus(merchantId, null));
        stats.put("activeLoans", merchantLoanMapper.countByMerchantIdAndStatus(merchantId, "active"));
        stats.put("completedLoans", merchantLoanMapper.countByMerchantIdAndStatus(merchantId, "completed"));
        stats.put("overdueLoans", merchantLoanMapper.countByMerchantIdAndStatus(merchantId, "overdue"));

        BigDecimal totalLoanAmount = merchantLoanMapper.sumLoanAmountByMerchantId(merchantId);
        stats.put("totalLoanAmount", totalLoanAmount != null ? totalLoanAmount : BigDecimal.ZERO);

        BigDecimal remainingAmount = merchantLoanMapper.sumRemainingAmountByMerchantId(merchantId);
        stats.put("remainingAmount", remainingAmount != null ? remainingAmount : BigDecimal.ZERO);

        return stats;
```

- **尚未确认的问题**：
  - Mapper 方法 SQL 未找到：MerchantLoanMapper.countByMerchantIdAndStatus（src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:68）
  - Mapper 方法 SQL 未找到：MerchantLoanMapper.sumLoanAmountByMerchantId（src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:78）
  - Mapper 方法 SQL 未找到：MerchantLoanMapper.sumRemainingAmountByMerchantId（src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:86）
  - 数据表/SQL 未确认：MerchantLoanMapper.countByMerchantIdAndStatus（表=merchant_loan，SQL=未找到 @Select/@Insert/@Update/@Delete 或 XML SQL；待确认）
  - 数据表/SQL 未确认：MerchantLoanMapper.sumLoanAmountByMerchantId（表=merchant_loan，SQL=未找到 @Select/@Insert/@Update/@Delete 或 XML SQL；待确认）
  - 部分 Mapper SQL 未能静态定位（见上方“数据表/SQL 未确认”）

### 93. `GET /api/finance/merchant-loan/repayments` — 获取还款记录

- **接口标识**：`GET /api/finance/merchant-loan/repayments`（Controller：`MerchantLoanController.getRepayments`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:299`；方法头行 `300`）
- **模块/用途**：`finance`；获取还款记录
- **返回类型**：`ApiResponse<List<MerchantLoanRepayment>>`

**主要调用链**

- `MerchantLoanController.getRepayments`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:300`）
  - `MerchantLoanRepaymentServiceImpl.getMerchantRepayments`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanRepaymentServiceImpl.java:207`）
    - `MerchantLoanMapper.selectList` **[READ]** 表 `merchant_loan`；条件：`Wrapper/条件对象：loanWrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanRepaymentMapper.selectPage` **[READ]** 表 `merchant_loan_repayment`；条件：`Wrapper/条件对象：mpPage, wrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan`、`merchant_loan_repayment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanMapper.selectList` 查 `merchant_loan`：Wrapper/条件对象：loanWrapper；Wrapper: loanWrapper..eq(MerchantLoan::getMerchantId, merchantId)；`MerchantLoanRepaymentMapper.selectPage` 查 `merchant_loan_repayment`：Wrapper/条件对象：mpPage, wrapper；Wrapper: wrapper..in(MerchantLoanRepayment::getLoanId, loanIds)；wrapper..orderByDesc(MerchantLoanRepayment::getCreatedAt)。
- **关键分支条件**：
  - [分支] `MerchantLoanRepaymentServiceImpl.getMerchantRepayments:214` `loans.isEmpty()` → `return new Page<>(page, size, 0)`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 306 行）：`return ApiResponse.success(repayments);`
  - 组装/转换：`MerchantLoanRepaymentServiceImpl.getMerchantRepayments` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        List<MerchantLoanRepayment> repayments = merchantLoanRepaymentService.getMerchantRepayments(merchantId, 1, 100).getRecords();
        return ApiResponse.success(repayments);
```

`MerchantLoanRepaymentServiceImpl.getMerchantRepayments`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanRepaymentServiceImpl.java:207`；方法体共 17 行）：

```java
        Page<MerchantLoanRepayment> mpPage = new Page<>(page, size);

        LambdaQueryWrapper<MerchantLoan> loanWrapper = new LambdaQueryWrapper<>();
        loanWrapper.eq(MerchantLoan::getMerchantId, merchantId);
        List<MerchantLoan> loans = merchantLoanMapper.selectList(loanWrapper);

        if (loans.isEmpty()) {
            return new Page<>(page, size, 0);
        }

        List<Integer> loanIds = loans.stream().map(MerchantLoan::getId).toList();

        LambdaQueryWrapper<MerchantLoanRepayment> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(MerchantLoanRepayment::getLoanId, loanIds);
        wrapper.orderByDesc(MerchantLoanRepayment::getCreatedAt);

    // …（已截断，共 17 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 94. `GET /api/finance/merchant-loan/repayments/stats` — 获取还款统计

- **接口标识**：`GET /api/finance/merchant-loan/repayments/stats`（Controller：`MerchantLoanController.getRepaymentStats`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:310`；方法头行 `311`）
- **模块/用途**：`finance`；获取还款统计
- **返回类型**：`ApiResponse<Map<String, Object>>`

**主要调用链**

- `MerchantLoanController.getRepaymentStats`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:311`）
  - `MerchantLoanRepaymentServiceImpl.getMerchantRepaymentStats`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanRepaymentServiceImpl.java:228`）
    - `MerchantLoanMapper.selectList` **[READ]** 表 `merchant_loan`；条件：`Wrapper/条件对象：loanWrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanRepaymentMapper.selectList` **[READ]** 表 `merchant_loan_repayment`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan`、`merchant_loan_repayment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanMapper.selectList` 查 `merchant_loan`：Wrapper/条件对象：loanWrapper；Wrapper: loanWrapper..eq(MerchantLoan::getMerchantId, merchantId)；`MerchantLoanRepaymentMapper.selectList` 查 `merchant_loan_repayment`：Wrapper/条件对象：wrapper；Wrapper: wrapper..in(MerchantLoanRepayment::getLoanId, loanIds)。
- **关键分支条件**：
  - [分支] `MerchantLoanRepaymentServiceImpl.getMerchantRepaymentStats:235` `loans.isEmpty()` → `return stats`
- **异常触发条件**：
  - 未发现显式 throw 或错误返回；仍可能因权限、参数绑定/校验、数据库约束/连接、外部依赖异常而失败（全局异常处理与运行时异常待确认）
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 317 行）：`return ApiResponse.success(stats);`
  - 组装/转换：`MerchantLoanRepaymentServiceImpl.getMerchantRepaymentStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);

        Map<String, Object> stats = merchantLoanRepaymentService.getMerchantRepaymentStats(merchantId);
        return ApiResponse.success(stats);
```

`MerchantLoanRepaymentServiceImpl.getMerchantRepaymentStats`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanRepaymentServiceImpl.java:228`；方法体共 44 行）：

```java
        Map<String, Object> stats = new HashMap<>();

        LambdaQueryWrapper<MerchantLoan> loanWrapper = new LambdaQueryWrapper<>();
        loanWrapper.eq(MerchantLoan::getMerchantId, merchantId);
        List<MerchantLoan> loans = merchantLoanMapper.selectList(loanWrapper);

        if (loans.isEmpty()) {
            stats.put("totalRepayments", 0);
            stats.put("paidRepayments", 0);
            stats.put("pendingRepayments", 0);
            stats.put("overdueRepayments", 0);
            stats.put("totalPaidAmount", BigDecimal.ZERO);
            stats.put("totalOverdueFee", BigDecimal.ZERO);
            return stats;
        }

    // …（已截断，共 44 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 95. `GET /api/finance/merchant-loan/loans/{id}/next-repayment` — 获取下一期待还款信息

- **接口标识**：`GET /api/finance/merchant-loan/loans/{id}/next-repayment`（Controller：`MerchantLoanController.getNextRepayment`，`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:321`；方法头行 `322`）
- **模块/用途**：`finance`；获取下一期待还款信息
- **返回类型**：`ApiResponse<MerchantLoanRepayment>`

**主要调用链**

- `MerchantLoanController.getNextRepayment`（`src/main/java/com/petshop/finance/controller/MerchantLoanController.java:322`）
  - `MerchantLoanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:47`）
    - `MerchantLoanMapper.selectById` **[READ]** 表 `merchant_loan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanMapper.java:24`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantLoanRepaymentServiceImpl.getNextPendingRepayment`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanRepaymentServiceImpl.java:68`）
    - `MerchantLoanRepaymentMapper.selectNextPendingRepayment` **[READ]** 表 `merchant_loan_repayment`；条件：`SQL 待确认`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:96`）；SQL 来源：未找到

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan`、`merchant_loan_repayment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanMapper.selectById` 查 `merchant_loan`：主键 id = 入参；`MerchantLoanRepaymentMapper.selectNextPendingRepayment` 查 `merchant_loan_repayment`：SQL 待确认。
  - 拒绝/异常业务规则：当 `loan == null` 时 → `return ApiResponse.error("贷款不存在")`（MerchantLoanController.getNextRepayment:326）；当 `!loan.getMerchantId().equals(merchantId)` 时 → `return ApiResponse.error("无权查看此贷款")`（MerchantLoanController.getNextRepayment:332）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantLoanController.getNextRepayment:326` `loan == null` → `return ApiResponse.error("贷款不存在")`
  - [拒绝/异常] `MerchantLoanController.getNextRepayment:332` `!loan.getMerchantId().equals(merchantId)` → `return ApiResponse.error("无权查看此贷款")`
- **异常触发条件**：
  - `MerchantLoanController.getNextRepayment:327` 错误返回：`return ApiResponse.error("贷款不存在");`
  - `MerchantLoanController.getNextRepayment:333` 错误返回：`return ApiResponse.error("无权查看此贷款");`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 327 行）：`return ApiResponse.error("贷款不存在");`
  - Controller 返回（第 333 行）：`return ApiResponse.error("无权查看此贷款");`
  - Controller 返回（第 337 行）：`return ApiResponse.success(repayment);`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        MerchantLoan loan = merchantLoanService.findById(id);
        if (loan == null) {
            return ApiResponse.error("贷款不存在");
        }

        String username = userDetails.getUsername();
        Integer merchantId = Integer.parseInt(username);
        if (!loan.getMerchantId().equals(merchantId)) {
            return ApiResponse.error("无权查看此贷款");
        }

        MerchantLoanRepayment repayment = merchantLoanRepaymentService.getNextPendingRepayment(id);
        return ApiResponse.success(repayment);
```

`MerchantLoanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanServiceImpl.java:47`；方法体共 1 行）：

```java
        return merchantLoanMapper.selectById(id);
```

`MerchantLoanRepaymentServiceImpl.getNextPendingRepayment`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanRepaymentServiceImpl.java:68`；方法体共 1 行）：

```java
        return merchantLoanRepaymentMapper.selectNextPendingRepayment(loanId);
```

- **尚未确认的问题**：
  - Mapper 方法 SQL 未找到：MerchantLoanRepaymentMapper.selectNextPendingRepayment（src/main/java/com/petshop/finance/mapper/MerchantLoanRepaymentMapper.java:96）
  - 数据表/SQL 未确认：MerchantLoanRepaymentMapper.selectNextPendingRepayment（表=merchant_loan_repayment，SQL=未找到 @Select/@Insert/@Update/@Delete 或 XML SQL；待确认）
  - 部分 Mapper SQL 未能静态定位（见上方“数据表/SQL 未确认”）

### 96. `GET /api/admin/finance/overview` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/finance/overview`（Controller：`PlatformFinanceController.getFinanceOverview`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:56`；方法头行 `57`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PlatformFinanceController.getFinanceOverview`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:57`）
  - `InsurancePolicyServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:74`）
  - `InsuranceClaimServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:240`）
    - `InsuranceClaimMapper.selectCount` **[READ]** 表 `insurance_claim`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `InstallmentOrderServiceImpl.countByUserIdAndStatus`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:206`）
    - `InstallmentOrderMapper.countByUserIdAndStatus` **[READ]** 表 `installment_order`；条件：`WHERE user_id = #{userId} AND status = #{status}`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:80`）；SQL 来源：src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:80 (@Select)
  - `PlatformFinanceController.calculateInstallmentOverdueRate`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:557`）
    - `InstallmentOrderServiceImpl.countByUserIdAndStatus`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:206`） — 已展开（见前）
    - `InstallmentOrderServiceImpl.countByUserIdAndStatus`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:206`） — 已展开（见前）
  - `MerchantLoanApplicationServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:281`）
    - `MerchantLoanApplicationMapper.selectCount` **[READ]** 表 `merchant_loan_application`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PlatformFinanceController.calculateLoanOverdueRate`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:571`）
    - `MerchantLoanApplicationServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:281`） — 已展开（见前）
    - `CollectionRecordServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:206`）
      - `CollectionRecordMapper.countByStatus` **[READ]** 表 `collection_record`；条件：`WHERE collection_status = #{status}`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:77`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:77 (@Select)
    - `CollectionRecordServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:206`） — 已展开（见前）
  - `CreditAssessmentServiceImpl.getCreditStatistics`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:267`）
    - `CreditAssessmentMapper.countByCreditLevel` **[READ]** 表 `credit_assessment`；条件：`WHERE credit_level = #{creditLevel}`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:64`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:64 (@Select)
    - `CreditAssessmentMapper.countByRiskLevel` **[READ]** 表 `credit_assessment`；条件：`WHERE risk_level = #{riskLevel}`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:70`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:70 (@Select)
    - `CreditAssessmentMapper.selectList` **[READ]** 表 `credit_assessment`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:22`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `CreditAssessmentServiceImpl.countByRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:306`）
    - `CreditAssessmentMapper.countByRiskLevel` **[READ]** 表 `credit_assessment`；条件：`WHERE risk_level = #{riskLevel}`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:70`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:70 (@Select)
  - `CreditAssessmentServiceImpl.countByRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:306`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`insurance_claim`、`installment_order`、`merchant_loan_application`、`collection_record`、`credit_assessment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InsurancePolicyServiceImpl.countByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 真实查询条件：`InsuranceClaimMapper.selectCount` 查 `insurance_claim`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(InsuranceClaim::getStatus, status)；`InstallmentOrderMapper.countByUserIdAndStatus` 查 `installment_order`：WHERE user_id = #{userId} AND status = #{status}；`MerchantLoanApplicationMapper.selectCount` 查 `merchant_loan_application`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(MerchantLoanApplication::getStatus, status)；`CollectionRecordMapper.countByStatus` 查 `collection_record`：WHERE collection_status = #{status}；`CreditAssessmentMapper.countByCreditLevel` 查 `credit_assessment`：WHERE credit_level = #{creditLevel}；`CreditAssessmentMapper.countByRiskLevel` 查 `credit_assessment`：WHERE risk_level = #{riskLevel}；`CreditAssessmentMapper.selectList` 查 `credit_assessment`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
  - 处理分支规则：当 `!allAssessments.isEmpty()` 时 → `statistics.put("averageScore", BigDecimal.valueOf(avgScore).setScale(2, RoundingMode.HALF_UP))`（CreditAssessmentServiceImpl.getCreditStatistics:285）。
- **关键分支条件**：
  - [分支] `PlatformFinanceController.calculateInstallmentOverdueRate:561` `total == 0` → `return 0.0`
  - [分支] `PlatformFinanceController.calculateLoanOverdueRate:574` `total == 0` → `return 0.0`
  - [分支] `CreditAssessmentServiceImpl.getCreditStatistics:285` `!allAssessments.isEmpty()` → `statistics.put("averageScore", BigDecimal.valueOf(avgScore).setScale(2, RoundingMode.HALF_UP))`
  - [分支] `CreditAssessmentServiceImpl.getCreditStatistics:292` `else（前面条件均不满足）` → `statistics.put("averageScore", BigDecimal.ZERO); statistics.put("totalAssessments", 0)`
- **异常触发条件**：
  - `PlatformFinanceController.getFinanceOverview:85` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取金融概览失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 83 行）：`return ResponseEntity.ok(ApiResponse.success(overview));`
  - Controller 返回（第 85 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取金融概览失败：" + e.getMessage()));`
  - 组装/转换：`PlatformFinanceController.getFinanceOverview` 存在集合/流式/属性拷贝聚合；`CreditAssessmentServiceImpl.getCreditStatistics` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> overview = new HashMap<>();

            Map<String, Object> insuranceStats = new HashMap<>();
            insuranceStats.put("totalPolicies", insurancePolicyService.countByStatus("active"));
            insuranceStats.put("pendingClaims", insuranceClaimService.countByStatus("pending"));
            overview.put("insurance", insuranceStats);

            Map<String, Object> installmentStats = new HashMap<>();
            installmentStats.put("totalOrders", installmentOrderService.countByUserIdAndStatus(null, "active"));
            installmentStats.put("overdueRate", calculateInstallmentOverdueRate());
            overview.put("installment", installmentStats);

            Map<String, Object> loanStats = new HashMap<>();
            loanStats.put("totalLoans", merchantLoanApplicationService.countByStatus("disbursed"));
            loanStats.put("overdueRate", calculateLoanOverdueRate());
            overview.put("loan", loanStats);

            Map<String, Object> riskStats = new HashMap<>();
            Map<String, Object> creditStatistics = creditAssessmentService.getCreditStatistics();
            riskStats.put("avgCreditScore", creditStatistics.getOrDefault("avgScore", 0));
            riskStats.put("highRiskCount", creditAssessmentService.countByRiskLevel("high") +
                    creditAssessmentService.countByRiskLevel("very_high"));
            overview.put("risk", riskStats);
    // …（已截断，共 30 行，其余见源码）
```

`InsurancePolicyServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:74`；方法体共 1 行）：

```java
        return 0;
```

`InsuranceClaimServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:240`；方法体共 3 行）：

```java
        LambdaQueryWrapper<InsuranceClaim> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsuranceClaim::getStatus, status);
        return insuranceClaimMapper.selectCount(wrapper);
```

`InstallmentOrderServiceImpl.countByUserIdAndStatus`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:206`；方法体共 1 行）：

```java
        return installmentOrderMapper.countByUserIdAndStatus(userId, status);
```

`MerchantLoanApplicationServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:281`；方法体共 3 行）：

```java
        LambdaQueryWrapper<MerchantLoanApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanApplication::getStatus, status);
        return merchantLoanApplicationMapper.selectCount(wrapper);
```

`CreditAssessmentServiceImpl.getCreditStatistics`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:267`；方法体共 30 行）：

```java
        Map<String, Object> statistics = new HashMap<>();

        String[] creditLevels = {"AAA", "AA", "A", "BBB", "BB", "B", "CCC", "CC", "C", "D"};
        Map<String, Integer> levelCounts = new HashMap<>();
        for (String level : creditLevels) {
            levelCounts.put(level, creditAssessmentMapper.countByCreditLevel(level));
        }
        statistics.put("levelCounts", levelCounts);

        String[] riskLevels = {"low", "medium", "high", "very_high"};
        Map<String, Integer> riskCounts = new HashMap<>();
        for (String risk : riskLevels) {
            riskCounts.put(risk, creditAssessmentMapper.countByRiskLevel(risk));
        }
        statistics.put("riskCounts", riskCounts);

    // …（已截断，共 30 行，其余见源码）
```

`CreditAssessmentServiceImpl.countByRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:306`；方法体共 1 行）：

```java
        return creditAssessmentMapper.countByRiskLevel(riskLevel);
```

`CollectionRecordServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:206`；方法体共 1 行）：

```java
        return collectionRecordMapper.countByStatus(status);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 97. `GET /api/admin/finance/insurance/stats` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/finance/insurance/stats`（Controller：`PlatformFinanceController.getInsuranceStats`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:90`；方法头行 `91`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PlatformFinanceController.getInsuranceStats`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:91`）
  - `InsuranceProductServiceImpl.findByType`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:44`）
    - `InsuranceProductMapper.selectByType` **[READ]** 表 `insurance_product`；条件：`WHERE type = #{type} ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：src/main/resources/mapper/InsuranceProductMapper.xml (XML)
  - `InsurancePolicyServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/InsurancePolicyServiceImpl.java:74`）
  - `PlatformFinanceController.generateMonthlyTrend`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:586`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）；服务方法含占位/桩实现，当前不产生真实业务写入
- **关联数据表**：`insurance_product`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 服务层占位/桩实现：`InsurancePolicyServiceImpl.countByStatus`。这些方法直接返回 null/空集合/空对象或空方法体，当前不会执行真实业务处理或持久化。
  - 真实查询条件：`InsuranceProductMapper.selectByType` 查 `insurance_product`：WHERE type = #{type} ORDER BY created_at DESC。
- **关键分支条件**：
  - [分支] `PlatformFinanceController.generateMonthlyTrend:596` `switch (type)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `PlatformFinanceController.getInsuranceStats:120` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取保险统计失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 118 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 120 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取保险统计失败：" + e.getMessage()));`
  - 组装/转换：`PlatformFinanceController.getInsuranceStats` 存在集合/流式/属性拷贝聚合；`PlatformFinanceController.generateMonthlyTrend` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = new HashMap<>();

            List<Map<String, Object>> byType = new ArrayList<>();
            String[] types = {"pet_medical", "live_quality", "third_party", "accident"};
            for (String type : types) {
                Map<String, Object> typeStat = new HashMap<>();
                typeStat.put("type", type);
                typeStat.put("count", insuranceProductService.findByType(type).size());
                byType.add(typeStat);
            }
            stats.put("byType", byType);

            List<Map<String, Object>> byStatus = new ArrayList<>();
            String[] statuses = {"active", "pending", "expired", "cancelled"};
            for (String status : statuses) {
                Map<String, Object> statusStat = new HashMap<>();
                statusStat.put("status", status);
                statusStat.put("count", insurancePolicyService.countByStatus(status));
                byStatus.add(statusStat);
            }
            stats.put("byStatus", byStatus);

            List<Map<String, Object>> monthlyTrend = generateMonthlyTrend("insurance");
    // …（已截断，共 31 行，其余见源码）
```

`InsuranceProductServiceImpl.findByType`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:44`；方法体共 1 行）：

```java
        return insuranceProductMapper.selectByType(type);
```

> 另有 1 个已追踪的服务/辅助方法未在此展开摘录，见主要调用链、分支条件和源码方法引用。

- **尚未确认的问题**：
  - XML 动态 SQL：已静态展开为 SQL 摘要，`<if>` 等动态条件组合以运行时参数为准

### 98. `GET /api/admin/finance/installment/stats` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/finance/installment/stats`（Controller：`PlatformFinanceController.getInstallmentStats`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:125`；方法头行 `126`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PlatformFinanceController.getInstallmentStats`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:126`）
  - `InstallmentPlanServiceImpl.findByProvider`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:49`）
    - `InstallmentPlanMapper.selectByProvider` **[READ]** 表 `installment_plan`；条件：`WHERE provider = #{provider} AND status = 'enabled' ORDER BY created_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:43`）；SQL 来源：src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:43 (@Select)
  - `InstallmentOrderServiceImpl.countByUserIdAndStatus`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:206`）
    - `InstallmentOrderMapper.countByUserIdAndStatus` **[READ]** 表 `installment_order`；条件：`WHERE user_id = #{userId} AND status = #{status}`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:80`）；SQL 来源：src/main/java/com/petshop/finance/mapper/InstallmentOrderMapper.java:80 (@Select)
  - `PlatformFinanceController.generateMonthlyTrend`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:586`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`installment_plan`、`installment_order`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InstallmentPlanMapper.selectByProvider` 查 `installment_plan`：WHERE provider = #{provider} AND status = 'enabled' ORDER BY created_at DESC；`InstallmentOrderMapper.countByUserIdAndStatus` 查 `installment_order`：WHERE user_id = #{userId} AND status = #{status}。
- **关键分支条件**：
  - [分支] `PlatformFinanceController.generateMonthlyTrend:596` `switch (type)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `PlatformFinanceController.getInstallmentStats:155` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取分期统计失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 153 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 155 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取分期统计失败：" + e.getMessage()));`
  - 组装/转换：`PlatformFinanceController.getInstallmentStats` 存在集合/流式/属性拷贝聚合；`PlatformFinanceController.generateMonthlyTrend` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = new HashMap<>();

            List<Map<String, Object>> byProvider = new ArrayList<>();
            String[] providers = {"内部分期", "第三方分期", "银行分期"};
            for (String provider : providers) {
                Map<String, Object> providerStat = new HashMap<>();
                providerStat.put("provider", provider);
                providerStat.put("count", installmentPlanService.findByProvider(provider).size());
                byProvider.add(providerStat);
            }
            stats.put("byProvider", byProvider);

            List<Map<String, Object>> byStatus = new ArrayList<>();
            String[] statuses = {"pending", "active", "completed", "overdue", "cancelled"};
            for (String status : statuses) {
                Map<String, Object> statusStat = new HashMap<>();
                statusStat.put("status", status);
                statusStat.put("count", installmentOrderService.countByUserIdAndStatus(null, status));
                byStatus.add(statusStat);
            }
            stats.put("byStatus", byStatus);

            List<Map<String, Object>> monthlyTrend = generateMonthlyTrend("installment");
    // …（已截断，共 31 行，其余见源码）
```

`InstallmentPlanServiceImpl.findByProvider`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:49`；方法体共 1 行）：

```java
        return installmentPlanMapper.selectByProvider(provider);
```

`InstallmentOrderServiceImpl.countByUserIdAndStatus`（`src/main/java/com/petshop/finance/service/impl/InstallmentOrderServiceImpl.java:206`；方法体共 1 行）：

```java
        return installmentOrderMapper.countByUserIdAndStatus(userId, status);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 99. `GET /api/admin/finance/merchant-loan/stats` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/finance/merchant-loan/stats`（Controller：`PlatformFinanceController.getMerchantLoanStats`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:160`；方法头行 `161`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PlatformFinanceController.getMerchantLoanStats`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:161`）
  - `MerchantLoanProductServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:28`）
    - `MerchantLoanProductMapper.selectList` **[READ]** 表 `merchant_loan_product`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantLoanApplicationServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:281`）
    - `MerchantLoanApplicationMapper.selectCount` **[READ]** 表 `merchant_loan_application`；条件：`Wrapper/条件对象：wrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `PlatformFinanceController.generateMonthlyTrend`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:586`）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan_product`、`merchant_loan_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanProductMapper.selectList` 查 `merchant_loan_product`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）；`MerchantLoanApplicationMapper.selectCount` 查 `merchant_loan_application`：Wrapper/条件对象：wrapper；Wrapper: wrapper..eq(MerchantLoanApplication::getStatus, status)。
- **关键分支条件**：
  - [分支] `PlatformFinanceController.generateMonthlyTrend:596` `switch (type)` → `按 case 分支处理（详见实现摘录）`
- **异常触发条件**：
  - `PlatformFinanceController.getMerchantLoanStats:191` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取贷款统计失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 189 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 191 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取贷款统计失败：" + e.getMessage()));`
  - 组装/转换：`PlatformFinanceController.getMerchantLoanStats` 存在集合/流式/属性拷贝聚合；`PlatformFinanceController.generateMonthlyTrend` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = new HashMap<>();

            List<Map<String, Object>> byProduct = new ArrayList<>();
            List<MerchantLoanProduct> products = merchantLoanProductService.findAll();
            for (MerchantLoanProduct product : products) {
                Map<String, Object> productStat = new HashMap<>();
                productStat.put("productId", product.getId());
                productStat.put("productName", product.getName());
                productStat.put("count", 0);
                byProduct.add(productStat);
            }
            stats.put("byProduct", byProduct);

            List<Map<String, Object>> byStatus = new ArrayList<>();
            String[] statuses = {"pending", "approved", "rejected", "disbursed", "cancelled"};
            for (String status : statuses) {
                Map<String, Object> statusStat = new HashMap<>();
                statusStat.put("status", status);
                statusStat.put("count", merchantLoanApplicationService.countByStatus(status));
                byStatus.add(statusStat);
            }
            stats.put("byStatus", byStatus);

    // …（已截断，共 32 行，其余见源码）
```

`MerchantLoanProductServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:28`；方法体共 1 行）：

```java
        return merchantLoanProductMapper.selectList(null);
```

`MerchantLoanApplicationServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:281`；方法体共 3 行）：

```java
        LambdaQueryWrapper<MerchantLoanApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanApplication::getStatus, status);
        return merchantLoanApplicationMapper.selectCount(wrapper);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 100. `GET /api/admin/finance/risk/stats` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/finance/risk/stats`（Controller：`PlatformFinanceController.getRiskStats`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:196`；方法头行 `197`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Map<String, Object>>>`

**主要调用链**

- `PlatformFinanceController.getRiskStats`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:197`）
  - `CreditAssessmentServiceImpl.countByCreditLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:301`）
    - `CreditAssessmentMapper.countByCreditLevel` **[READ]** 表 `credit_assessment`；条件：`WHERE credit_level = #{creditLevel}`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:64`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:64 (@Select)
  - `CreditAssessmentServiceImpl.countByRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:306`）
    - `CreditAssessmentMapper.countByRiskLevel` **[READ]** 表 `credit_assessment`；条件：`WHERE risk_level = #{riskLevel}`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:70`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:70 (@Select)
  - `CollectionRecordServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:206`）
    - `CollectionRecordMapper.countByStatus` **[READ]** 表 `collection_record`；条件：`WHERE collection_status = #{status}`（来源 `src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:77`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CollectionRecordMapper.java:77 (@Select)
  - `CollectionRecordServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:206`） — 已展开（见前）
  - `CollectionRecordServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:206`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`credit_assessment`、`collection_record`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`CreditAssessmentMapper.countByCreditLevel` 查 `credit_assessment`：WHERE credit_level = #{creditLevel}；`CreditAssessmentMapper.countByRiskLevel` 查 `credit_assessment`：WHERE risk_level = #{riskLevel}；`CollectionRecordMapper.countByStatus` 查 `collection_record`：WHERE collection_status = #{status}。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PlatformFinanceController.getRiskStats:229` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取风控统计失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 227 行）：`return ResponseEntity.ok(ApiResponse.success(stats));`
  - Controller 返回（第 229 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取风控统计失败：" + e.getMessage()));`
  - 组装/转换：`PlatformFinanceController.getRiskStats` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            Map<String, Object> stats = new HashMap<>();

            List<Map<String, Object>> byCreditLevel = new ArrayList<>();
            String[] creditLevels = {"AAA", "AA", "A", "BBB", "BB", "B", "CCC", "CC", "C", "D"};
            for (String level : creditLevels) {
                Map<String, Object> levelStat = new HashMap<>();
                levelStat.put("level", level);
                levelStat.put("count", creditAssessmentService.countByCreditLevel(level));
                byCreditLevel.add(levelStat);
            }
            stats.put("byCreditLevel", byCreditLevel);

            List<Map<String, Object>> byRiskLevel = new ArrayList<>();
            String[] riskLevels = {"low", "medium", "high", "very_high"};
            for (String level : riskLevels) {
                Map<String, Object> levelStat = new HashMap<>();
                levelStat.put("level", level);
                levelStat.put("count", creditAssessmentService.countByRiskLevel(level));
                byRiskLevel.add(levelStat);
            }
            stats.put("byRiskLevel", byRiskLevel);

            Map<String, Object> collectionStats = new HashMap<>();
    // …（已截断，共 34 行，其余见源码）
```

`CreditAssessmentServiceImpl.countByCreditLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:301`；方法体共 1 行）：

```java
        return creditAssessmentMapper.countByCreditLevel(creditLevel);
```

`CreditAssessmentServiceImpl.countByRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:306`；方法体共 1 行）：

```java
        return creditAssessmentMapper.countByRiskLevel(riskLevel);
```

`CollectionRecordServiceImpl.countByStatus`（`src/main/java/com/petshop/finance/service/impl/CollectionRecordServiceImpl.java:206`；方法体共 1 行）：

```java
        return collectionRecordMapper.countByStatus(status);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 101. `PUT /api/admin/finance/insurance/product/{id}/status` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/finance/insurance/product/{id}/status`（Controller：`PlatformFinanceController.updateInsuranceProductStatus`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:234`；方法头行 `235`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceProduct>>`

**主要调用链**

- `PlatformFinanceController.updateInsuranceProductStatus`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:235`）
  - `InsuranceProductServiceImpl.enableProduct`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:94`）
    - `InsuranceProductMapper.selectById` **[READ]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceProductMapper.updateById` **[UPDATE]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `InsuranceProductServiceImpl.disableProduct`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:106`）
    - `InsuranceProductMapper.selectById` **[READ]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceProductMapper.updateById` **[UPDATE]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `insurance_product`（`InsuranceProductMapper.updateById`，字段：status）；`UPDATE` `insurance_product`（`InsuranceProductMapper.updateById`，字段：status）
- **关联数据表**：`insurance_product`
- **事务边界**：
  - `InsuranceProductServiceImpl.enableProduct`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:94`）：@Transactional
  - `InsuranceProductServiceImpl.disableProduct`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:106`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `insurance_product`：可写字段/赋值 [status]（InsuranceProductServiceImpl.enableProduct 内变量 `product` 的 setter）；`InsuranceProductMapper.updateById`，条件 `主键 id = 入参`；修改 `insurance_product`：可写字段/赋值 [status]（InsuranceProductServiceImpl.disableProduct 内变量 `product` 的 setter）；`InsuranceProductMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `e.getMessage().contains("不存在")` 时 → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`（PlatformFinanceController.updateInsuranceProductStatus:250）；当 `else（前面条件均不满足）` 时 → `return ResponseEntity.badRequest()`（PlatformFinanceController.updateInsuranceProductStatus:244）；当 `product == null` 时 → `throw new RuntimeException("保险产品不存在")`（InsuranceProductServiceImpl.enableProduct:96）；当 `product == null` 时 → `throw new RuntimeException("保险产品不存在")`（InsuranceProductServiceImpl.disableProduct:108）。
- **关键分支条件**：
  - [分支] `PlatformFinanceController.updateInsuranceProductStatus:240` `"active".equals(status)` → `product = insuranceProductService.enableProduct(id)`
  - [分支] `PlatformFinanceController.updateInsuranceProductStatus:242` `"inactive".equals(status)` → `product = insuranceProductService.disableProduct(id)`
  - [拒绝/异常] `PlatformFinanceController.updateInsuranceProductStatus:250` `e.getMessage().contains("不存在")` → `return ResponseEntity.status(HttpStatus.NOT_FOUND); .body(ApiResponse.error(404, e.getMessage()))`
  - [分支] `PlatformFinanceController.updateInsuranceProductStatus:244` `else（前面条件均不满足）` → `return ResponseEntity.badRequest()`
  - [拒绝/异常] `InsuranceProductServiceImpl.enableProduct:96` `product == null` → `throw new RuntimeException("保险产品不存在")`
  - [拒绝/异常] `InsuranceProductServiceImpl.disableProduct:108` `product == null` → `throw new RuntimeException("保险产品不存在")`
- **异常触发条件**：
  - `InsuranceProductServiceImpl.enableProduct:97` 抛出 `RuntimeException`：`throw new RuntimeException("保险产品不存在")`
  - `InsuranceProductServiceImpl.disableProduct:109` 抛出 `RuntimeException`：`throw new RuntimeException("保险产品不存在")`
  - `PlatformFinanceController.updateInsuranceProductStatus:245` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "无效的状态值"));`
  - `PlatformFinanceController.updateInsuranceProductStatus:251` 错误返回：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - `PlatformFinanceController.updateInsuranceProductStatus:254` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新保险产品状态失败：" + e.getMessage()));`
  - `PlatformFinanceController.updateInsuranceProductStatus:257` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新保险产品状态失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceProductServiceImpl.enableProduct:100` → `InsuranceProductMapper.updateById` **UPDATE** `insurance_product`；字段：status（InsuranceProductServiceImpl.enableProduct 内变量 `product` 的 setter）
  - `InsuranceProductServiceImpl.disableProduct:112` → `InsuranceProductMapper.updateById` **UPDATE** `insurance_product`；字段：status（InsuranceProductServiceImpl.disableProduct 内变量 `product` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InsuranceProductMapper.selectById`→`insurance_product`、`InsuranceProductMapper.selectById`→`insurance_product`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`insurance_product` 先读后写（`InsuranceProductMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 245 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "无效的状态值"));`
  - Controller 返回（第 248 行）：`return ResponseEntity.ok(ApiResponse.success("保险产品状态更新成功", product));`
  - Controller 返回（第 251 行）：`return ResponseEntity.status(HttpStatus.NOT_FOUND) .body(ApiResponse.error(404, e.getMessage()));`
  - Controller 返回（第 254 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新保险产品状态失败：" + e.getMessage()));`
  - Controller 返回（第 257 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新保险产品状态失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InsuranceProduct product;
            if ("active".equals(status)) {
                product = insuranceProductService.enableProduct(id);
            } else if ("inactive".equals(status)) {
                product = insuranceProductService.disableProduct(id);
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的状态值"));
            }
            return ResponseEntity.ok(ApiResponse.success("保险产品状态更新成功", product));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新保险产品状态失败：" + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新保险产品状态失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.enableProduct`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:94`；方法体共 7 行）：

```java
        InsuranceProduct product = insuranceProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("保险产品不存在");
        }
        product.setStatus("active");
        insuranceProductMapper.updateById(product);
        return product;
```

`InsuranceProductServiceImpl.disableProduct`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:106`；方法体共 7 行）：

```java
        InsuranceProduct product = insuranceProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("保险产品不存在");
        }
        product.setStatus("inactive");
        insuranceProductMapper.updateById(product);
        return product;
```

- **尚未确认的问题**：
  - PlatformFinanceController.updateInsuranceProductStatus:249 捕获 `RuntimeException e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）
  - PlatformFinanceController.updateInsuranceProductStatus:256 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 102. `PUT /api/admin/finance/installment/plan/{id}/status` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/finance/installment/plan/{id}/status`（Controller：`PlatformFinanceController.updateInstallmentPlanStatus`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:262`；方法头行 `263`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InstallmentPlan>>`

**主要调用链**

- `PlatformFinanceController.updateInstallmentPlanStatus`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:263`）
  - `InstallmentPlanServiceImpl.enable`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:79`）
    - `InstallmentPlanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:28`）
      - `InstallmentPlanMapper.selectById` **[READ]** 表 `installment_plan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:25`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InstallmentPlanMapper.updateById` **[UPDATE]** 表 `installment_plan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:25`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `InstallmentPlanServiceImpl.disable`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:91`）
    - `InstallmentPlanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:28`） — 已展开（见前）
    - `InstallmentPlanMapper.updateById` **[UPDATE]** 表 `installment_plan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:25`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `installment_plan`（`InstallmentPlanMapper.updateById`，字段：status、updatedAt）；`UPDATE` `installment_plan`（`InstallmentPlanMapper.updateById`，字段：status、updatedAt）
- **关联数据表**：`installment_plan`
- **事务边界**：
  - `InstallmentPlanServiceImpl.enable`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:79`）：@Transactional
  - `InstallmentPlanServiceImpl.disable`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:91`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `installment_plan`：可写字段/赋值 [status、updatedAt]（InstallmentPlanServiceImpl.enable 内变量 `plan` 的 setter）；`InstallmentPlanMapper.updateById`，条件 `主键 id = 入参`；修改 `installment_plan`：可写字段/赋值 [status、updatedAt]（InstallmentPlanServiceImpl.disable 内变量 `plan` 的 setter）；`InstallmentPlanMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `else（前面条件均不满足）` 时 → `return ResponseEntity.badRequest()`（PlatformFinanceController.updateInstallmentPlanStatus:272）。
  - 处理分支规则：当 `plan != null` 时 → `plan.setUpdatedAt(LocalDateTime.now())`（InstallmentPlanServiceImpl.enable:81）；当 `plan != null` 时 → `plan.setUpdatedAt(LocalDateTime.now())`（InstallmentPlanServiceImpl.disable:93）。
- **关键分支条件**：
  - [分支] `PlatformFinanceController.updateInstallmentPlanStatus:268` `"active".equals(status)` → `plan = installmentPlanService.enable(id)`
  - [分支] `PlatformFinanceController.updateInstallmentPlanStatus:270` `"inactive".equals(status)` → `plan = installmentPlanService.disable(id)`
  - [分支] `PlatformFinanceController.updateInstallmentPlanStatus:272` `else（前面条件均不满足）` → `return ResponseEntity.badRequest()`
  - [分支] `InstallmentPlanServiceImpl.enable:81` `plan != null` → `plan.setUpdatedAt(LocalDateTime.now())`
  - [分支] `InstallmentPlanServiceImpl.disable:93` `plan != null` → `plan.setUpdatedAt(LocalDateTime.now())`
- **异常触发条件**：
  - `PlatformFinanceController.updateInstallmentPlanStatus:273` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "无效的状态值"));`
  - `PlatformFinanceController.updateInstallmentPlanStatus:278` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新分期方案状态失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InstallmentPlanServiceImpl.enable:84` → `InstallmentPlanMapper.updateById` **UPDATE** `installment_plan`；字段：status、updatedAt（InstallmentPlanServiceImpl.enable 内变量 `plan` 的 setter）
  - `InstallmentPlanServiceImpl.disable:96` → `InstallmentPlanMapper.updateById` **UPDATE** `installment_plan`；字段：status、updatedAt（InstallmentPlanServiceImpl.disable 内变量 `plan` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InstallmentPlanMapper.selectById`→`installment_plan`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`installment_plan` 先读后写（`InstallmentPlanMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 273 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "无效的状态值"));`
  - Controller 返回（第 276 行）：`return ResponseEntity.ok(ApiResponse.success("分期方案状态更新成功", plan));`
  - Controller 返回（第 278 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新分期方案状态失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InstallmentPlan plan;
            if ("active".equals(status)) {
                plan = installmentPlanService.enable(id);
            } else if ("inactive".equals(status)) {
                plan = installmentPlanService.disable(id);
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的状态值"));
            }
            return ResponseEntity.ok(ApiResponse.success("分期方案状态更新成功", plan));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新分期方案状态失败：" + e.getMessage()));
        }
```

`InstallmentPlanServiceImpl.enable`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:79`；方法体共 7 行）：

```java
        InstallmentPlan plan = findById(id);
        if (plan != null) {
            plan.setStatus("enabled");
            plan.setUpdatedAt(LocalDateTime.now());
            installmentPlanMapper.updateById(plan);
        }
        return plan;
```

`InstallmentPlanServiceImpl.disable`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:91`；方法体共 7 行）：

```java
        InstallmentPlan plan = findById(id);
        if (plan != null) {
            plan.setStatus("disabled");
            plan.setUpdatedAt(LocalDateTime.now());
            installmentPlanMapper.updateById(plan);
        }
        return plan;
```

`InstallmentPlanServiceImpl.findById`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:28`；方法体共 1 行）：

```java
        return installmentPlanMapper.selectById(id);
```

- **尚未确认的问题**：
  - PlatformFinanceController.updateInstallmentPlanStatus:277 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 103. `PUT /api/admin/finance/merchant-loan/product/{id}/status` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/finance/merchant-loan/product/{id}/status`（Controller：`PlatformFinanceController.updateMerchantLoanProductStatus`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:283`；方法头行 `284`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<MerchantLoanProduct>>`

**主要调用链**

- `PlatformFinanceController.updateMerchantLoanProductStatus`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:284`）
  - `MerchantLoanProductServiceImpl.enableProduct`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:91`）
    - `MerchantLoanProductMapper.selectById` **[READ]** 表 `merchant_loan_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanProductMapper.updateById` **[UPDATE]** 表 `merchant_loan_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
  - `MerchantLoanProductServiceImpl.disableProduct`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:103`）
    - `MerchantLoanProductMapper.selectById` **[READ]** 表 `merchant_loan_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanProductMapper.updateById` **[UPDATE]** 表 `merchant_loan_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `merchant_loan_product`（`MerchantLoanProductMapper.updateById`，字段：status）；`UPDATE` `merchant_loan_product`（`MerchantLoanProductMapper.updateById`，字段：status）
- **关联数据表**：`merchant_loan_product`
- **事务边界**：
  - `MerchantLoanProductServiceImpl.enableProduct`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:91`）：@Transactional
  - `MerchantLoanProductServiceImpl.disableProduct`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:103`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `merchant_loan_product`：可写字段/赋值 [status]（MerchantLoanProductServiceImpl.enableProduct 内变量 `product` 的 setter）；`MerchantLoanProductMapper.updateById`，条件 `主键 id = 入参`；修改 `merchant_loan_product`：可写字段/赋值 [status]（MerchantLoanProductServiceImpl.disableProduct 内变量 `product` 的 setter）；`MerchantLoanProductMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `else（前面条件均不满足）` 时 → `return ResponseEntity.badRequest()`（PlatformFinanceController.updateMerchantLoanProductStatus:293）；当 `product == null` 时 → `throw new RuntimeException("贷款产品不存在")`（MerchantLoanProductServiceImpl.enableProduct:93）；当 `product == null` 时 → `throw new RuntimeException("贷款产品不存在")`（MerchantLoanProductServiceImpl.disableProduct:105）。
- **关键分支条件**：
  - [分支] `PlatformFinanceController.updateMerchantLoanProductStatus:289` `"active".equals(status)` → `product = merchantLoanProductService.enableProduct(id)`
  - [分支] `PlatformFinanceController.updateMerchantLoanProductStatus:291` `"inactive".equals(status)` → `product = merchantLoanProductService.disableProduct(id)`
  - [分支] `PlatformFinanceController.updateMerchantLoanProductStatus:293` `else（前面条件均不满足）` → `return ResponseEntity.badRequest()`
  - [拒绝/异常] `MerchantLoanProductServiceImpl.enableProduct:93` `product == null` → `throw new RuntimeException("贷款产品不存在")`
  - [拒绝/异常] `MerchantLoanProductServiceImpl.disableProduct:105` `product == null` → `throw new RuntimeException("贷款产品不存在")`
- **异常触发条件**：
  - `MerchantLoanProductServiceImpl.enableProduct:94` 抛出 `RuntimeException`：`throw new RuntimeException("贷款产品不存在")`
  - `MerchantLoanProductServiceImpl.disableProduct:106` 抛出 `RuntimeException`：`throw new RuntimeException("贷款产品不存在")`
  - `PlatformFinanceController.updateMerchantLoanProductStatus:294` 错误返回：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "无效的状态值"));`
  - `PlatformFinanceController.updateMerchantLoanProductStatus:299` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新贷款产品状态失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `MerchantLoanProductServiceImpl.enableProduct:97` → `MerchantLoanProductMapper.updateById` **UPDATE** `merchant_loan_product`；字段：status（MerchantLoanProductServiceImpl.enableProduct 内变量 `product` 的 setter）
  - `MerchantLoanProductServiceImpl.disableProduct:109` → `MerchantLoanProductMapper.updateById` **UPDATE** `merchant_loan_product`；字段：status（MerchantLoanProductServiceImpl.disableProduct 内变量 `product` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantLoanProductMapper.selectById`→`merchant_loan_product`、`MerchantLoanProductMapper.selectById`→`merchant_loan_product`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`merchant_loan_product` 先读后写（`MerchantLoanProductMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 294 行）：`return ResponseEntity.badRequest() .body(ApiResponse.error(400, "无效的状态值"));`
  - Controller 返回（第 297 行）：`return ResponseEntity.ok(ApiResponse.success("贷款产品状态更新成功", product));`
  - Controller 返回（第 299 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新贷款产品状态失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantLoanProduct product;
            if ("active".equals(status)) {
                product = merchantLoanProductService.enableProduct(id);
            } else if ("inactive".equals(status)) {
                product = merchantLoanProductService.disableProduct(id);
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的状态值"));
            }
            return ResponseEntity.ok(ApiResponse.success("贷款产品状态更新成功", product));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新贷款产品状态失败：" + e.getMessage()));
        }
```

`MerchantLoanProductServiceImpl.enableProduct`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:91`；方法体共 7 行）：

```java
        MerchantLoanProduct product = merchantLoanProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("贷款产品不存在");
        }
        product.setStatus("active");
        merchantLoanProductMapper.updateById(product);
        return product;
```

`MerchantLoanProductServiceImpl.disableProduct`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:103`；方法体共 7 行）：

```java
        MerchantLoanProduct product = merchantLoanProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("贷款产品不存在");
        }
        product.setStatus("inactive");
        merchantLoanProductMapper.updateById(product);
        return product;
```

- **尚未确认的问题**：
  - PlatformFinanceController.updateMerchantLoanProductStatus:298 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 104. `GET /api/admin/finance/insurance/products` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/finance/insurance/products`（Controller：`PlatformFinanceController.getInsuranceProducts`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:304`；方法头行 `305`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceProduct>>>`

**主要调用链**

- `PlatformFinanceController.getInsuranceProducts`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:305`）
  - `InsuranceProductServiceImpl.searchProducts`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:117`）
    - `InsuranceProductMapper.selectPage` **[READ]** 表 `insurance_product`；条件：`Wrapper/条件对象：page, wrapper`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`insurance_product`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InsuranceProductMapper.selectPage` 查 `insurance_product`：Wrapper/条件对象：page, wrapper；Wrapper: wrapper..like(InsuranceProduct::getName, name)；wrapper..eq(InsuranceProduct::getType, type)；wrapper..eq(InsuranceProduct::getStatus, …。
- **关键分支条件**：
  - [分支] `InsuranceProductServiceImpl.searchProducts:127` `name != null && !name.trim().isEmpty()` → `wrapper.like(InsuranceProduct::getName, name)`
  - [分支] `InsuranceProductServiceImpl.searchProducts:130` `type != null && !type.trim().isEmpty()` → `wrapper.eq(InsuranceProduct::getType, type)`
  - [分支] `InsuranceProductServiceImpl.searchProducts:133` `status != null && !status.trim().isEmpty()` → `wrapper.eq(InsuranceProduct::getStatus, status)`
  - [分支] `InsuranceProductServiceImpl.searchProducts:136` `insuranceCompany != null && !insuranceCompany.trim().isEmpty()` → `wrapper.eq(InsuranceProduct::getInsuranceCompany, insuranceCompany)`
- **异常触发条件**：
  - `PlatformFinanceController.getInsuranceProducts:316` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取保险产品列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 314 行）：`return ResponseEntity.ok(ApiResponse.success(products));`
  - Controller 返回（第 316 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取保险产品列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceProduct> products = insuranceProductService.searchProducts(
                    name, type, status, null, page + 1, size);
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取保险产品列表失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.searchProducts`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:117`；方法体共 18 行）：

```java
        Page<InsuranceProduct> page = new Page<>(current, size);
        LambdaQueryWrapper<InsuranceProduct> wrapper = new LambdaQueryWrapper<>();

        if (name != null && !name.trim().isEmpty()) {
            wrapper.like(InsuranceProduct::getName, name);
        }
        if (type != null && !type.trim().isEmpty()) {
            wrapper.eq(InsuranceProduct::getType, type);
        }
        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(InsuranceProduct::getStatus, status);
        }
        if (insuranceCompany != null && !insuranceCompany.trim().isEmpty()) {
            wrapper.eq(InsuranceProduct::getInsuranceCompany, insuranceCompany);
        }

    // …（已截断，共 18 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 105. `POST /api/admin/finance/insurance/products` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/admin/finance/insurance/products`（Controller：`PlatformFinanceController.createInsuranceProduct`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:321`；方法头行 `322`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceProduct>>`

**主要调用链**

- `PlatformFinanceController.createInsuranceProduct`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:322`）
  - `InsuranceProductServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:65`）
    - `InsuranceProductMapper.insert` **[INSERT]** 表 `insurance_product`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `insurance_product`（`InsuranceProductMapper.insert`，字段：status）
- **关联数据表**：`insurance_product`
- **事务边界**：
  - `InsuranceProductServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:65`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `insurance_product`：写入字段 [status]（InsuranceProductServiceImpl.create 内变量 `product` 的 setter）；使用 `InsuranceProductMapper.insert`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PlatformFinanceController.createInsuranceProduct:326` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("保险产品创建成功", created));`
  - `PlatformFinanceController.createInsuranceProduct:329` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("创建保险产品失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceProductServiceImpl.create:67` → `InsuranceProductMapper.insert` **INSERT** `insurance_product`；字段：status（InsuranceProductServiceImpl.create 内变量 `product` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 326 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("保险产品创建成功", created));`
  - Controller 返回（第 329 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("创建保险产品失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InsuranceProduct created = insuranceProductService.create(product);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("保险产品创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("创建保险产品失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:65`；方法体共 3 行）：

```java
        product.setStatus("active");
        insuranceProductMapper.insert(product);
        return product;
```

- **尚未确认的问题**：
  - PlatformFinanceController.createInsuranceProduct:328 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 106. `PUT /api/admin/finance/insurance/products/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/finance/insurance/products/{id}`（Controller：`PlatformFinanceController.updateInsuranceProduct`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:334`；方法头行 `335`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceProduct>>`

**主要调用链**

- `PlatformFinanceController.updateInsuranceProduct`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:335`）
  - `InsuranceProductServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:73`）
    - `InsuranceProductMapper.selectById` **[READ]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceProductMapper.updateById` **[UPDATE]** 表 `insurance_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `insurance_product`（`InsuranceProductMapper.updateById`，字段：id）
- **关联数据表**：`insurance_product`
- **事务边界**：
  - `InsuranceProductServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:73`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `insurance_product`：可写字段/赋值 [id]（调用链内变量 `product` 的 setter）；`InsuranceProductMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `existingProduct == null` 时 → `throw new RuntimeException("保险产品不存在")`（InsuranceProductServiceImpl.update:75）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceProductServiceImpl.update:75` `existingProduct == null` → `throw new RuntimeException("保险产品不存在")`
- **异常触发条件**：
  - `InsuranceProductServiceImpl.update:76` 抛出 `RuntimeException`：`throw new RuntimeException("保险产品不存在")`
  - `PlatformFinanceController.updateInsuranceProduct:343` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新保险产品失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceProductServiceImpl.update:78` → `InsuranceProductMapper.updateById` **UPDATE** `insurance_product`；字段：id（调用链内变量 `product` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InsuranceProductMapper.selectById`→`insurance_product`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`insurance_product` 先读后写（`InsuranceProductMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 341 行）：`return ResponseEntity.ok(ApiResponse.success("保险产品更新成功", updated));`
  - Controller 返回（第 343 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新保险产品失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            product.setId(id);
            InsuranceProduct updated = insuranceProductService.update(product);
            return ResponseEntity.ok(ApiResponse.success("保险产品更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新保险产品失败：" + e.getMessage()));
        }
```

`InsuranceProductServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/InsuranceProductServiceImpl.java:73`；方法体共 6 行）：

```java
        InsuranceProduct existingProduct = insuranceProductMapper.selectById(product.getId());
        if (existingProduct == null) {
            throw new RuntimeException("保险产品不存在");
        }
        insuranceProductMapper.updateById(product);
        return product;
```

- **尚未确认的问题**：
  - PlatformFinanceController.updateInsuranceProduct:342 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 107. `GET /api/admin/finance/installment/plans` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/finance/installment/plans`（Controller：`PlatformFinanceController.getInstallmentPlans`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:348`；方法头行 `349`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<InstallmentPlan>>>`

**主要调用链**

- `PlatformFinanceController.getInstallmentPlans`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:349`）
  - `InstallmentPlanServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:33`）
    - `InstallmentPlanMapper.selectList` **[READ]** 表 `installment_plan`；条件：`Wrapper/条件对象：new LambdaQueryWrapper<InstallmentPlan>() .orderByDesc(InstallmentPlan::getCreatedAt)`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:25`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`installment_plan`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InstallmentPlanMapper.selectList` 查 `installment_plan`：Wrapper/条件对象：new LambdaQueryWrapper<InstallmentPlan>() .orderByDesc(InstallmentPlan::getCreatedAt)。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PlatformFinanceController.getInstallmentPlans:354` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取分期方案列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 352 行）：`return ResponseEntity.ok(ApiResponse.success(plans));`
  - Controller 返回（第 354 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取分期方案列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<InstallmentPlan> plans = installmentPlanService.findAll();
            return ResponseEntity.ok(ApiResponse.success(plans));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取分期方案列表失败：" + e.getMessage()));
        }
```

`InstallmentPlanServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:33`；方法体共 2 行）：

```java
        return installmentPlanMapper.selectList(new LambdaQueryWrapper<InstallmentPlan>()
                .orderByDesc(InstallmentPlan::getCreatedAt));
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 108. `POST /api/admin/finance/installment/plans` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/admin/finance/installment/plans`（Controller：`PlatformFinanceController.createInstallmentPlan`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:359`；方法头行 `360`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InstallmentPlan>>`

**主要调用链**

- `PlatformFinanceController.createInstallmentPlan`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:360`）
  - `InstallmentPlanServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:55`）
    - `InstallmentPlanMapper.insert` **[INSERT]** 表 `installment_plan`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:25`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `installment_plan`（`InstallmentPlanMapper.insert`，字段：status、createdAt、updatedAt）
- **关联数据表**：`installment_plan`
- **事务边界**：
  - `InstallmentPlanServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:55`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `installment_plan`：写入字段 [status、createdAt、updatedAt]（InstallmentPlanServiceImpl.create 内变量 `plan` 的 setter）；使用 `InstallmentPlanMapper.insert`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PlatformFinanceController.createInstallmentPlan:364` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("分期方案创建成功", created));`
  - `PlatformFinanceController.createInstallmentPlan:367` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("创建分期方案失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InstallmentPlanServiceImpl.create:59` → `InstallmentPlanMapper.insert` **INSERT** `installment_plan`；字段：status、createdAt、updatedAt（InstallmentPlanServiceImpl.create 内变量 `plan` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 364 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("分期方案创建成功", created));`
  - Controller 返回（第 367 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("创建分期方案失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            InstallmentPlan created = installmentPlanService.create(plan);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("分期方案创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("创建分期方案失败：" + e.getMessage()));
        }
```

`InstallmentPlanServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:55`；方法体共 5 行）：

```java
        plan.setStatus("enabled");
        plan.setCreatedAt(LocalDateTime.now());
        plan.setUpdatedAt(LocalDateTime.now());
        installmentPlanMapper.insert(plan);
        return plan;
```

- **尚未确认的问题**：
  - PlatformFinanceController.createInstallmentPlan:366 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 109. `PUT /api/admin/finance/installment/plans/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/finance/installment/plans/{id}`（Controller：`PlatformFinanceController.updateInstallmentPlan`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:372`；方法头行 `373`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InstallmentPlan>>`

**主要调用链**

- `PlatformFinanceController.updateInstallmentPlan`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:373`）
  - `InstallmentPlanServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:65`）
    - `InstallmentPlanMapper.updateById` **[UPDATE]** 表 `installment_plan`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InstallmentPlanMapper.java:25`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `installment_plan`（`InstallmentPlanMapper.updateById`，字段：updatedAt）
- **关联数据表**：`installment_plan`
- **事务边界**：
  - `InstallmentPlanServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:65`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `installment_plan`：可写字段/赋值 [updatedAt]（InstallmentPlanServiceImpl.update 内变量 `plan` 的 setter）；`InstallmentPlanMapper.updateById`，条件 `主键 id = 入参`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PlatformFinanceController.updateInstallmentPlan:381` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新分期方案失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InstallmentPlanServiceImpl.update:67` → `InstallmentPlanMapper.updateById` **UPDATE** `installment_plan`；字段：updatedAt（InstallmentPlanServiceImpl.update 内变量 `plan` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在并发更新风险：未见乐观锁/行锁/条件更新影响行数校验或同步锁；先读后写或状态检查与更新分离时可能后写覆盖先写（待确认数据库隔离级别与业务容忍度）
- **返回数据组装逻辑**：
  - Controller 返回（第 379 行）：`return ResponseEntity.ok(ApiResponse.success("分期方案更新成功", updated));`
  - Controller 返回（第 381 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新分期方案失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            plan.setId(id);
            InstallmentPlan updated = installmentPlanService.update(plan);
            return ResponseEntity.ok(ApiResponse.success("分期方案更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新分期方案失败：" + e.getMessage()));
        }
```

`InstallmentPlanServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/InstallmentPlanServiceImpl.java:65`；方法体共 3 行）：

```java
        plan.setUpdatedAt(LocalDateTime.now());
        installmentPlanMapper.updateById(plan);
        return plan;
```

- **尚未确认的问题**：
  - PlatformFinanceController.updateInstallmentPlan:380 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 110. `GET /api/admin/finance/merchant-loan/products` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/finance/merchant-loan/products`（Controller：`PlatformFinanceController.getMerchantLoanProducts`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:386`；方法头行 `387`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<MerchantLoanProduct>>>`

**主要调用链**

- `PlatformFinanceController.getMerchantLoanProducts`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:387`）
  - `MerchantLoanProductServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:28`）
    - `MerchantLoanProductMapper.selectList` **[READ]** 表 `merchant_loan_product`；条件：`无条件（未指定 wrapper/条件为 null，扫描/统计全表）`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan_product`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanProductMapper.selectList` 查 `merchant_loan_product`：无条件（未指定 wrapper/条件为 null，扫描/统计全表）。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PlatformFinanceController.getMerchantLoanProducts:392` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取贷款产品列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 390 行）：`return ResponseEntity.ok(ApiResponse.success(products));`
  - Controller 返回（第 392 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取贷款产品列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            List<MerchantLoanProduct> products = merchantLoanProductService.findAll();
            return ResponseEntity.ok(ApiResponse.success(products));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取贷款产品列表失败：" + e.getMessage()));
        }
```

`MerchantLoanProductServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:28`；方法体共 1 行）：

```java
        return merchantLoanProductMapper.selectList(null);
```

- **尚未确认的问题**：
  - 存在无过滤条件的全表/聚合查询：数据量与性能影响待确认

### 111. `POST /api/admin/finance/merchant-loan/products` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`POST /api/admin/finance/merchant-loan/products`（Controller：`PlatformFinanceController.createMerchantLoanProduct`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:397`；方法头行 `398`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<MerchantLoanProduct>>`

**主要调用链**

- `PlatformFinanceController.createMerchantLoanProduct`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:398`）
  - `MerchantLoanProductServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:62`）
    - `MerchantLoanProductMapper.insert` **[INSERT]** 表 `merchant_loan_product`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`INSERT` `merchant_loan_product`（`MerchantLoanProductMapper.insert`，字段：status）
- **关联数据表**：`merchant_loan_product`
- **事务边界**：
  - `MerchantLoanProductServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:62`）：@Transactional
  - 事务回滚场景：未见显式 throw；数据库约束/连接异常等运行时异常仍可能触发回滚。配置 rollbackFor 时按配置扩大；被 catch 吞掉、同类自调用、@Async 异步线程不在调用方事务内。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：新增 `merchant_loan_product`：写入字段 [status]（MerchantLoanProductServiceImpl.create 内变量 `product` 的 setter）；使用 `MerchantLoanProductMapper.insert`。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PlatformFinanceController.createMerchantLoanProduct:402` 错误返回：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("贷款产品创建成功", created));`
  - `PlatformFinanceController.createMerchantLoanProduct:405` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("创建贷款产品失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `MerchantLoanProductServiceImpl.create:64` → `MerchantLoanProductMapper.insert` **INSERT** `merchant_loan_product`；字段：status（MerchantLoanProductServiceImpl.create 内变量 `product` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：未发现显式重复提交保护
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：新增接口：未见幂等键/去重锁；重复提交或并发请求可能插入多条相同记录（数据库唯一索引与事务边界待确认）；未发现唯一索引/锁保护，重复数据风险较高
- **返回数据组装逻辑**：
  - Controller 返回（第 402 行）：`return ResponseEntity.status(HttpStatus.CREATED) .body(ApiResponse.success("贷款产品创建成功", created));`
  - Controller 返回（第 405 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("创建贷款产品失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantLoanProduct created = merchantLoanProductService.create(product);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("贷款产品创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("创建贷款产品失败：" + e.getMessage()));
        }
```

`MerchantLoanProductServiceImpl.create`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:62`；方法体共 3 行）：

```java
        product.setStatus("active");
        merchantLoanProductMapper.insert(product);
        return product;
```

- **尚未确认的问题**：
  - PlatformFinanceController.createMerchantLoanProduct:404 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 112. `PUT /api/admin/finance/merchant-loan/products/{id}` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/finance/merchant-loan/products/{id}`（Controller：`PlatformFinanceController.updateMerchantLoanProduct`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:410`；方法头行 `411`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<MerchantLoanProduct>>`

**主要调用链**

- `PlatformFinanceController.updateMerchantLoanProduct`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:411`）
  - `MerchantLoanProductServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:70`）
    - `MerchantLoanProductMapper.selectById` **[READ]** 表 `merchant_loan_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanProductMapper.updateById` **[UPDATE]** 表 `merchant_loan_product`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanProductMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `merchant_loan_product`（`MerchantLoanProductMapper.updateById`，字段：id）
- **关联数据表**：`merchant_loan_product`
- **事务边界**：
  - `MerchantLoanProductServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:70`）：@Transactional
  - 事务回滚场景：调用链存在 1 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `merchant_loan_product`：可写字段/赋值 [id]（调用链内变量 `product` 的 setter）；`MerchantLoanProductMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `existingProduct == null` 时 → `throw new RuntimeException("贷款产品不存在")`（MerchantLoanProductServiceImpl.update:72）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantLoanProductServiceImpl.update:72` `existingProduct == null` → `throw new RuntimeException("贷款产品不存在")`
- **异常触发条件**：
  - `MerchantLoanProductServiceImpl.update:73` 抛出 `RuntimeException`：`throw new RuntimeException("贷款产品不存在")`
  - `PlatformFinanceController.updateMerchantLoanProduct:419` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新贷款产品失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `MerchantLoanProductServiceImpl.update:75` → `MerchantLoanProductMapper.updateById` **UPDATE** `merchant_loan_product`；字段：id（调用链内变量 `product` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantLoanProductMapper.selectById`→`merchant_loan_product`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本（初始化/迁移）中未发现相关表的 UNIQUE 约束；代码中也未发现显式唯一性检查（实际数据库约束待确认）
- **并发更新问题**：存在读-改-写路径：`merchant_loan_product` 先读后写（`MerchantLoanProductMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 417 行）：`return ResponseEntity.ok(ApiResponse.success("贷款产品更新成功", updated));`
  - Controller 返回（第 419 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("更新贷款产品失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            product.setId(id);
            MerchantLoanProduct updated = merchantLoanProductService.update(product);
            return ResponseEntity.ok(ApiResponse.success("贷款产品更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新贷款产品失败：" + e.getMessage()));
        }
```

`MerchantLoanProductServiceImpl.update`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanProductServiceImpl.java:70`；方法体共 6 行）：

```java
        MerchantLoanProduct existingProduct = merchantLoanProductMapper.selectById(product.getId());
        if (existingProduct == null) {
            throw new RuntimeException("贷款产品不存在");
        }
        merchantLoanProductMapper.updateById(product);
        return product;
```

- **尚未确认的问题**：
  - PlatformFinanceController.updateMerchantLoanProduct:418 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 113. `GET /api/admin/finance/loan-applications` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/finance/loan-applications`（Controller：`PlatformFinanceController.getLoanApplications`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:424`；方法头行 `425`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Page<MerchantLoanApplication>>>`

**主要调用链**

- `PlatformFinanceController.getLoanApplications`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:425`）
  - `MerchantLoanApplicationServiceImpl.searchApplications`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:71`）
    - `MerchantLoanApplicationMapper.selectPage` **[READ]** 表 `merchant_loan_application`；条件：`Wrapper/条件对象：mpPage, wrapper`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`merchant_loan_application`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`MerchantLoanApplicationMapper.selectPage` 查 `merchant_loan_application`：Wrapper/条件对象：mpPage, wrapper；Wrapper: wrapper..eq(MerchantLoanApplication::getMerchantId, merchantId)；wrapper..eq(MerchantLoanApplication::getStatus, status)；wrapper..li…。
- **关键分支条件**：
  - [分支] `MerchantLoanApplicationServiceImpl.searchApplications:80` `merchantId != null` → `wrapper.eq(MerchantLoanApplication::getMerchantId, merchantId)`
  - [分支] `MerchantLoanApplicationServiceImpl.searchApplications:83` `status != null && !status.trim().isEmpty()` → `wrapper.eq(MerchantLoanApplication::getStatus, status)`
  - [分支] `MerchantLoanApplicationServiceImpl.searchApplications:86` `applicationNo != null && !applicationNo.trim().isEmpty()` → `wrapper.like(MerchantLoanApplication::getApplicationNo, applicationNo)`
- **异常触发条件**：
  - `PlatformFinanceController.getLoanApplications:435` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取贷款申请列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 433 行）：`return ResponseEntity.ok(ApiResponse.success(applications));`
  - Controller 返回（第 435 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取贷款申请列表失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<MerchantLoanApplication> applications = merchantLoanApplicationService.searchApplications(
                    null, status, null, pageable);
            return ResponseEntity.ok(ApiResponse.success(applications));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取贷款申请列表失败：" + e.getMessage()));
        }
```

`MerchantLoanApplicationServiceImpl.searchApplications`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:71`；方法体共 17 行）：

```java
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<MerchantLoanApplication> mpPage =
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<MerchantLoanApplication> wrapper = new LambdaQueryWrapper<>();

        if (merchantId != null) {
            wrapper.eq(MerchantLoanApplication::getMerchantId, merchantId);
        }
        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(MerchantLoanApplication::getStatus, status);
        }
        if (applicationNo != null && !applicationNo.trim().isEmpty()) {
            wrapper.like(MerchantLoanApplication::getApplicationNo, applicationNo);
        }

        wrapper.orderByDesc(MerchantLoanApplication::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<MerchantLoanApplication> result = merchantLoanApplicationMapper.selectPage(mpPage, wrapper);
    // …（已截断，共 17 行，其余见源码）
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 114. `PUT /api/admin/finance/loan-applications/{id}/approve` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/finance/loan-applications/{id}/approve`（Controller：`PlatformFinanceController.approveLoanApplication`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:440`；方法头行 `441`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<MerchantLoanApplication>>`

**主要调用链**

- `PlatformFinanceController.approveLoanApplication`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:441`）
  - `MerchantLoanApplicationServiceImpl.approve`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:206`）
    - `MerchantLoanApplicationMapper.selectById` **[READ]** 表 `merchant_loan_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanApplicationMapper.updateById` **[UPDATE]** 表 `merchant_loan_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `merchant_loan_application`（`MerchantLoanApplicationMapper.updateById`，字段：approvedAmount、approvedPeriod、interestRate、status、reviewerId、reviewComment、reviewedAt）
- **关联数据表**：`merchant_loan_application`
- **事务边界**：
  - `MerchantLoanApplicationServiceImpl.approve`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:206`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `merchant_loan_application`：可写字段/赋值 [approvedAmount、approvedPeriod、interestRate、status、reviewerId、reviewComment、reviewedAt]（MerchantLoanApplicationServiceImpl.approve 内变量 `application` 的 setter）；`MerchantLoanApplicationMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `application == null` 时 → `throw new RuntimeException("贷款申请不存在")`（MerchantLoanApplicationServiceImpl.approve:214）；当 `!"pending".equals(application.getStatus()) && !"reviewing".equals(application.getStatus())` 时 → `throw new RuntimeException("当前申请状态不允许审核")`（MerchantLoanApplicationServiceImpl.approve:218）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantLoanApplicationServiceImpl.approve:214` `application == null` → `throw new RuntimeException("贷款申请不存在")`
  - [拒绝/异常] `MerchantLoanApplicationServiceImpl.approve:218` `!"pending".equals(application.getStatus()) && !"reviewing".equals(application.getStatus())` → `throw new RuntimeException("当前申请状态不允许审核")`
- **异常触发条件**：
  - `MerchantLoanApplicationServiceImpl.approve:215` 抛出 `RuntimeException`：`throw new RuntimeException("贷款申请不存在")`
  - `MerchantLoanApplicationServiceImpl.approve:219` 抛出 `RuntimeException`：`throw new RuntimeException("当前申请状态不允许审核")`
  - `PlatformFinanceController.approveLoanApplication:453` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("批准贷款申请失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `MerchantLoanApplicationServiceImpl.approve:229` → `MerchantLoanApplicationMapper.updateById` **UPDATE** `merchant_loan_application`；字段：approvedAmount、approvedPeriod、interestRate、status、reviewerId、reviewComment、reviewedAt（MerchantLoanApplicationServiceImpl.approve 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantLoanApplicationMapper.selectById`→`merchant_loan_application`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`merchant_loan_application` UNIQUE(application_no)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`merchant_loan_application` 先读后写（`MerchantLoanApplicationMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 451 行）：`return ResponseEntity.ok(ApiResponse.success("贷款申请已批准", application));`
  - Controller 返回（第 453 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("批准贷款申请失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantLoanApplication application = merchantLoanApplicationService.approve(
                    id, reviewerId, approvedAmount, approvedPeriod, interestRate, reviewComment);
            return ResponseEntity.ok(ApiResponse.success("贷款申请已批准", application));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("批准贷款申请失败：" + e.getMessage()));
        }
```

`MerchantLoanApplicationServiceImpl.approve`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:206`；方法体共 18 行）：

```java
        MerchantLoanApplication application = merchantLoanApplicationMapper.selectById(id);
        if (application == null) {
            throw new RuntimeException("贷款申请不存在");
        }

        if (!"pending".equals(application.getStatus()) && !"reviewing".equals(application.getStatus())) {
            throw new RuntimeException("当前申请状态不允许审核");
        }

        application.setApprovedAmount(approvedAmount);
        application.setApprovedPeriod(approvedPeriod);
        application.setInterestRate(interestRate);
        application.setStatus("approved");
        application.setReviewerId(reviewerId);
        application.setReviewComment(reviewComment);
        application.setReviewedAt(LocalDateTime.now());
    // …（已截断，共 18 行，其余见源码）
```

- **尚未确认的问题**：
  - PlatformFinanceController.approveLoanApplication:452 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 115. `PUT /api/admin/finance/loan-applications/{id}/reject` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/finance/loan-applications/{id}/reject`（Controller：`PlatformFinanceController.rejectLoanApplication`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:458`；方法头行 `459`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<MerchantLoanApplication>>`

**主要调用链**

- `PlatformFinanceController.rejectLoanApplication`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:459`）
  - `MerchantLoanApplicationServiceImpl.reject`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:235`）
    - `MerchantLoanApplicationMapper.selectById` **[READ]** 表 `merchant_loan_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `MerchantLoanApplicationMapper.updateById` **[UPDATE]** 表 `merchant_loan_application`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/MerchantLoanApplicationMapper.java:23`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `merchant_loan_application`（`MerchantLoanApplicationMapper.updateById`，字段：status、reviewerId、reviewComment、reviewedAt）
- **关联数据表**：`merchant_loan_application`
- **事务边界**：
  - `MerchantLoanApplicationServiceImpl.reject`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:235`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `merchant_loan_application`：可写字段/赋值 [status、reviewerId、reviewComment、reviewedAt]（MerchantLoanApplicationServiceImpl.reject 内变量 `application` 的 setter）；`MerchantLoanApplicationMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `application == null` 时 → `throw new RuntimeException("贷款申请不存在")`（MerchantLoanApplicationServiceImpl.reject:237）；当 `!"pending".equals(application.getStatus()) && !"reviewing".equals(application.getStatus())` 时 → `throw new RuntimeException("当前申请状态不允许审核")`（MerchantLoanApplicationServiceImpl.reject:241）。
- **关键分支条件**：
  - [拒绝/异常] `MerchantLoanApplicationServiceImpl.reject:237` `application == null` → `throw new RuntimeException("贷款申请不存在")`
  - [拒绝/异常] `MerchantLoanApplicationServiceImpl.reject:241` `!"pending".equals(application.getStatus()) && !"reviewing".equals(application.getStatus())` → `throw new RuntimeException("当前申请状态不允许审核")`
- **异常触发条件**：
  - `MerchantLoanApplicationServiceImpl.reject:238` 抛出 `RuntimeException`：`throw new RuntimeException("贷款申请不存在")`
  - `MerchantLoanApplicationServiceImpl.reject:242` 抛出 `RuntimeException`：`throw new RuntimeException("当前申请状态不允许审核")`
  - `PlatformFinanceController.rejectLoanApplication:468` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("拒绝贷款申请失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `MerchantLoanApplicationServiceImpl.reject:249` → `MerchantLoanApplicationMapper.updateById` **UPDATE** `merchant_loan_application`；字段：status、reviewerId、reviewComment、reviewedAt（MerchantLoanApplicationServiceImpl.reject 内变量 `application` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`MerchantLoanApplicationMapper.selectById`→`merchant_loan_application`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`merchant_loan_application` UNIQUE(application_no)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`merchant_loan_application` 先读后写（`MerchantLoanApplicationMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 466 行）：`return ResponseEntity.ok(ApiResponse.success("贷款申请已拒绝", application));`
  - Controller 返回（第 468 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("拒绝贷款申请失败：" + e.getMessage()));`
  - 组装/转换：调用链以实体/列表透传和 `ApiResponse`/`ResponseEntity` 包装为主，未发现显著流式聚合
- **Controller 实现摘录**：

```java
        try {
            MerchantLoanApplication application = merchantLoanApplicationService.reject(
                    id, reviewerId, reviewComment);
            return ResponseEntity.ok(ApiResponse.success("贷款申请已拒绝", application));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("拒绝贷款申请失败：" + e.getMessage()));
        }
```

`MerchantLoanApplicationServiceImpl.reject`（`src/main/java/com/petshop/finance/service/impl/MerchantLoanApplicationServiceImpl.java:235`；方法体共 15 行）：

```java
        MerchantLoanApplication application = merchantLoanApplicationMapper.selectById(id);
        if (application == null) {
            throw new RuntimeException("贷款申请不存在");
        }

        if (!"pending".equals(application.getStatus()) && !"reviewing".equals(application.getStatus())) {
            throw new RuntimeException("当前申请状态不允许审核");
        }

        application.setStatus("rejected");
        application.setReviewerId(reviewerId);
        application.setReviewComment(reviewComment);
        application.setReviewedAt(LocalDateTime.now());
        merchantLoanApplicationMapper.updateById(application);
        return application;
```

- **尚未确认的问题**：
  - PlatformFinanceController.rejectLoanApplication:467 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 116. `GET /api/admin/finance/claims` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/finance/claims`（Controller：`PlatformFinanceController.getClaims`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:473`；方法头行 `474`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<Page<InsuranceClaimDTO>>>`

**主要调用链**

- `PlatformFinanceController.getClaims`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:474`）
  - `InsuranceClaimServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:120`）
    - `InsuranceClaimMapper.selectPage` **[READ]** 表 `insurance_claim`；条件：`Wrapper/条件对象：page, wrapper`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`）
      - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`insurance_claim`、`insurance_policy`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`InsuranceClaimMapper.selectPage` 查 `insurance_claim`：Wrapper/条件对象：page, wrapper；Wrapper: wrapper..orderByDesc(InsuranceClaim::getCreatedAt)；`InsurancePolicyMapper.selectById` 查 `insurance_policy`：主键 id = 入参。
  - 处理分支规则：当 `policy != null` 时 → `dto.setPolicyNumber(policy.getPolicyNumber())`（InsuranceClaimServiceImpl.convertToDTO:266）。
- **关键分支条件**：
  - [分支] `InsuranceClaimServiceImpl.convertToDTO:266` `policy != null` → `dto.setPolicyNumber(policy.getPolicyNumber())`
- **异常触发条件**：
  - `PlatformFinanceController.getClaims:483` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取理赔列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 481 行）：`return ResponseEntity.ok(ApiResponse.success(claims));`
  - Controller 返回（第 483 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取理赔列表失败：" + e.getMessage()));`
  - 组装/转换：`InsuranceClaimServiceImpl.findAll` 存在集合/流式/属性拷贝聚合；`InsuranceClaimServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：InsuranceClaimServiceImpl.convertToDTO：`BeanUtils.copyProperties(claim, dto)`
- **Controller 实现摘录**：

```java
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InsuranceClaimDTO> claims = insuranceClaimService.findAll(pageable);
            return ResponseEntity.ok(ApiResponse.success(claims));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("获取理赔列表失败：" + e.getMessage()));
        }
```

`InsuranceClaimServiceImpl.findAll`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:120`；方法体共 11 行）：

```java
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> page =
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsuranceClaim> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(InsuranceClaim::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceClaim> result = insuranceClaimMapper.selectPage(page, wrapper);

        List<InsuranceClaimDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtoList, pageable, result.getTotal());
```

`InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`；方法体共 11 行）：

```java
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认

### 117. `PUT /api/admin/finance/claims/{id}/approve` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/finance/claims/{id}/approve`（Controller：`PlatformFinanceController.approveClaim`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:488`；方法头行 `489`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceClaimDTO>>`

**主要调用链**

- `PlatformFinanceController.approveClaim`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:489`）
  - `InsuranceClaimServiceImpl.approveClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:158`）
    - `InsuranceClaimMapper.selectById` **[READ]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimMapper.updateById` **[UPDATE]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`）
      - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `insurance_claim`（`InsuranceClaimMapper.updateById`，字段：status、reviewerId、reviewComment、approvedAmount、reviewedAt、updatedAt）
- **关联数据表**：`insurance_claim`、`insurance_policy`
- **事务边界**：
  - `InsuranceClaimServiceImpl.approveClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:158`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `insurance_claim`：可写字段/赋值 [status、reviewerId、reviewComment、approvedAmount、reviewedAt、updatedAt]（InsuranceClaimServiceImpl.approveClaim 内变量 `claim` 的 setter）；`InsuranceClaimMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `claim == null` 时 → `throw new RuntimeException("理赔申请不存在")`（InsuranceClaimServiceImpl.approveClaim:160）；当 `!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())` 时 → `throw new RuntimeException("当前理赔状态不允许批准")`（InsuranceClaimServiceImpl.approveClaim:164）。
  - 处理分支规则：当 `policy != null` 时 → `dto.setPolicyNumber(policy.getPolicyNumber())`（InsuranceClaimServiceImpl.convertToDTO:266）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceClaimServiceImpl.approveClaim:160` `claim == null` → `throw new RuntimeException("理赔申请不存在")`
  - [拒绝/异常] `InsuranceClaimServiceImpl.approveClaim:164` `!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())` → `throw new RuntimeException("当前理赔状态不允许批准")`
  - [分支] `InsuranceClaimServiceImpl.convertToDTO:266` `policy != null` → `dto.setPolicyNumber(policy.getPolicyNumber())`
- **异常触发条件**：
  - `InsuranceClaimServiceImpl.approveClaim:161` 抛出 `RuntimeException`：`throw new RuntimeException("理赔申请不存在")`
  - `InsuranceClaimServiceImpl.approveClaim:165` 抛出 `RuntimeException`：`throw new RuntimeException("当前理赔状态不允许批准")`
  - `PlatformFinanceController.approveClaim:499` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("批准理赔申请失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceClaimServiceImpl.approveClaim:175` → `InsuranceClaimMapper.updateById` **UPDATE** `insurance_claim`；字段：status、reviewerId、reviewComment、approvedAmount、reviewedAt、updatedAt（InsuranceClaimServiceImpl.approveClaim 内变量 `claim` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InsuranceClaimMapper.selectById`→`insurance_claim`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`insurance_claim` UNIQUE(claim_number)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`insurance_claim` 先读后写（`InsuranceClaimMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 497 行）：`return ResponseEntity.ok(ApiResponse.success("理赔申请已批准", claim));`
  - Controller 返回（第 499 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("批准理赔申请失败：" + e.getMessage()));`
  - 组装/转换：`InsuranceClaimServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：InsuranceClaimServiceImpl.convertToDTO：`BeanUtils.copyProperties(claim, dto)`
- **Controller 实现摘录**：

```java
        try {
            InsuranceClaimDTO claim = insuranceClaimService.approveClaim(
                    id, reviewerId, reviewComment, approvedAmount);
            return ResponseEntity.ok(ApiResponse.success("理赔申请已批准", claim));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("批准理赔申请失败：" + e.getMessage()));
        }
```

`InsuranceClaimServiceImpl.approveClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:158`；方法体共 19 行）：

```java
        InsuranceClaim claim = insuranceClaimMapper.selectById(id);
        if (claim == null) {
            throw new RuntimeException("理赔申请不存在");
        }

        if (!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())) {
            throw new RuntimeException("当前理赔状态不允许批准");
        }

        claim.setStatus(InsuranceClaimStatus.APPROVED.getCode());
        claim.setReviewerId(reviewerId);
        claim.setReviewComment(reviewComment);
        claim.setApprovedAmount(approvedAmount);
        claim.setReviewedAt(LocalDateTime.now());
        claim.setUpdatedAt(LocalDateTime.now());

    // …（已截断，共 19 行，其余见源码）
```

`InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`；方法体共 11 行）：

```java
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
```

- **尚未确认的问题**：
  - PlatformFinanceController.approveClaim:498 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 118. `PUT /api/admin/finance/claims/{id}/reject` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`PUT /api/admin/finance/claims/{id}/reject`（Controller：`PlatformFinanceController.rejectClaim`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:504`；方法头行 `505`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<InsuranceClaimDTO>>`

**主要调用链**

- `PlatformFinanceController.rejectClaim`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:505`）
  - `InsuranceClaimServiceImpl.rejectClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:182`）
    - `InsuranceClaimMapper.selectById` **[READ]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimMapper.updateById` **[UPDATE]** 表 `insurance_claim`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsuranceClaimMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法
    - `InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`）
      - `InsurancePolicyMapper.selectById` **[READ]** 表 `insurance_policy`；条件：`主键 id = 入参`（来源 `src/main/java/com/petshop/finance/mapper/InsurancePolicyMapper.java:16`）；SQL 来源：MyBatis-Plus BaseMapper 内置方法

- **可能产生的副作用**：`UPDATE` `insurance_claim`（`InsuranceClaimMapper.updateById`，字段：status、reviewerId、reviewComment、reviewedAt、updatedAt）
- **关联数据表**：`insurance_claim`、`insurance_policy`
- **事务边界**：
  - `InsuranceClaimServiceImpl.rejectClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:182`）：@Transactional
  - 事务回滚场景：调用链存在 2 处显式 throw；若在事务方法内写库后抛出 RuntimeException/Error 会触发回滚（BusinessException/PaymentException 继承 RuntimeException），配置 rollbackFor 时按配置扩大。被 catch 吞掉、同类自调用、@Async 异步线程不随调用方事务回滚。
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 写入/修改规则：修改 `insurance_claim`：可写字段/赋值 [status、reviewerId、reviewComment、reviewedAt、updatedAt]（InsuranceClaimServiceImpl.rejectClaim 内变量 `claim` 的 setter）；`InsuranceClaimMapper.updateById`，条件 `主键 id = 入参`。
  - 拒绝/异常业务规则：当 `claim == null` 时 → `throw new RuntimeException("理赔申请不存在")`（InsuranceClaimServiceImpl.rejectClaim:184）；当 `!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())` 时 → `throw new RuntimeException("当前理赔状态不允许拒绝")`（InsuranceClaimServiceImpl.rejectClaim:188）。
  - 处理分支规则：当 `policy != null` 时 → `dto.setPolicyNumber(policy.getPolicyNumber())`（InsuranceClaimServiceImpl.convertToDTO:266）。
- **关键分支条件**：
  - [拒绝/异常] `InsuranceClaimServiceImpl.rejectClaim:184` `claim == null` → `throw new RuntimeException("理赔申请不存在")`
  - [拒绝/异常] `InsuranceClaimServiceImpl.rejectClaim:188` `!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())` → `throw new RuntimeException("当前理赔状态不允许拒绝")`
  - [分支] `InsuranceClaimServiceImpl.convertToDTO:266` `policy != null` → `dto.setPolicyNumber(policy.getPolicyNumber())`
- **异常触发条件**：
  - `InsuranceClaimServiceImpl.rejectClaim:185` 抛出 `RuntimeException`：`throw new RuntimeException("理赔申请不存在")`
  - `InsuranceClaimServiceImpl.rejectClaim:189` 抛出 `RuntimeException`：`throw new RuntimeException("当前理赔状态不允许拒绝")`
  - `PlatformFinanceController.rejectClaim:513` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("拒绝理赔申请失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - `InsuranceClaimServiceImpl.rejectClaim:198` → `InsuranceClaimMapper.updateById` **UPDATE** `insurance_claim`；字段：status、reviewerId、reviewComment、reviewedAt、updatedAt（InsuranceClaimServiceImpl.rejectClaim 内变量 `claim` 的 setter）
- **幂等处理**：未发现显式幂等处理：无幂等键、去重记录、请求 token 校验或“处理中”状态拦截
- **重复提交保护**：写前存在同表查询：`InsuranceClaimMapper.selectById`→`insurance_claim`。若为“先查后写”且无唯一索引/锁，仍存在并发重复风险（待确认）
- **业务唯一性约束**：SQL 脚本定义的唯一约束：`insurance_claim` UNIQUE(claim_number)（约束合并自初始化/迁移 SQL 脚本，实际库是否生效待确认）
- **并发更新问题**：存在读-改-写路径：`insurance_claim` 先读后写（`InsuranceClaimMapper.updateById`）；未见行锁/条件更新影响行数校验，读-改-写并发下可能覆盖或重复处理（待确认）
- **返回数据组装逻辑**：
  - Controller 返回（第 511 行）：`return ResponseEntity.ok(ApiResponse.success("理赔申请已拒绝", claim));`
  - Controller 返回（第 513 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("拒绝理赔申请失败：" + e.getMessage()));`
  - 组装/转换：`InsuranceClaimServiceImpl.convertToDTO` 存在集合/流式/属性拷贝聚合
  - 属性拷贝：InsuranceClaimServiceImpl.convertToDTO：`BeanUtils.copyProperties(claim, dto)`
- **Controller 实现摘录**：

```java
        try {
            InsuranceClaimDTO claim = insuranceClaimService.rejectClaim(id, reviewerId, reviewComment);
            return ResponseEntity.ok(ApiResponse.success("理赔申请已拒绝", claim));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("拒绝理赔申请失败：" + e.getMessage()));
        }
```

`InsuranceClaimServiceImpl.rejectClaim`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:182`；方法体共 18 行）：

```java
        InsuranceClaim claim = insuranceClaimMapper.selectById(id);
        if (claim == null) {
            throw new RuntimeException("理赔申请不存在");
        }

        if (!InsuranceClaimStatus.UNDER_REVIEW.getCode().equals(claim.getStatus())) {
            throw new RuntimeException("当前理赔状态不允许拒绝");
        }

        claim.setStatus(InsuranceClaimStatus.REJECTED.getCode());
        claim.setReviewerId(reviewerId);
        claim.setReviewComment(reviewComment);
        claim.setReviewedAt(LocalDateTime.now());
        claim.setUpdatedAt(LocalDateTime.now());

        insuranceClaimMapper.updateById(claim);
    // …（已截断，共 18 行，其余见源码）
```

`InsuranceClaimServiceImpl.convertToDTO`（`src/main/java/com/petshop/finance/service/impl/InsuranceClaimServiceImpl.java:259`；方法体共 11 行）：

```java
        InsuranceClaimDTO dto = new InsuranceClaimDTO();
        BeanUtils.copyProperties(claim, dto);

        dto.setStatusText(InsuranceClaimStatus.getDescriptionByCode(claim.getStatus()));

        InsurancePolicy policy = insurancePolicyMapper.selectById(claim.getPolicyId());
        if (policy != null) {
            dto.setPolicyNumber(policy.getPolicyNumber());
        }

        return dto;
```

- **尚未确认的问题**：
  - PlatformFinanceController.rejectClaim:512 捕获 `Exception e` 后未见重新抛出（是否吞异常/影响事务回滚待确认）

### 119. `GET /api/admin/finance/high-risk-users` — 待确认（无 @Operation/Javadoc 摘要）

- **接口标识**：`GET /api/admin/finance/high-risk-users`（Controller：`PlatformFinanceController.getHighRiskUsers`，`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:518`；方法头行 `519`）
- **模块/用途**：`finance`；待确认（无 @Operation/Javadoc 摘要）
- **返回类型**：`ResponseEntity<ApiResponse<List<Map<String, Object>>>>`

**主要调用链**

- `PlatformFinanceController.getHighRiskUsers`（`src/main/java/com/petshop/finance/controller/PlatformFinanceController.java:519`）
  - `CreditAssessmentServiceImpl.findByRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:122`）
    - `CreditAssessmentMapper.selectByRiskLevel` **[READ]** 表 `credit_assessment`；条件：`WHERE risk_level = #{riskLevel} ORDER BY assessed_at DESC`（来源 `src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:52`）；SQL 来源：src/main/java/com/petshop/finance/mapper/CreditAssessmentMapper.java:52 (@Select)
  - `CreditAssessmentServiceImpl.findByRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:122`） — 已展开（见前）

- **可能产生的副作用**：未发生数据库写入（仅查询/统计）
- **关联数据表**：`credit_assessment`
- **事务边界**：调用链方法均未标注 `@Transactional`（类/方法级均未发现）；Mapper 操作是否处于外层事务待确认（未见 TransactionTemplate）
- **缓存读写**：未发现缓存读写（无 @Cacheable/@CacheEvict/@CachePut 或直接 Cache/Redis 操作）
- **消息发送和事件发布**：未发现消息发送、事件发布或 WebSocket 推送调用
- **第三方 HTTP 或 RPC 调用**：未发现第三方 HTTP/RPC/SDK 调用（仅本地 Service/Mapper）
- **跨模块调用**：未发现跨模块 Service 调用
- **跨模块状态变化**：未发现写入其他模块/共享层表（跨模块调用若存在，其内部状态变化见其调用链）
- **关联业务规则**：
  - 真实查询条件：`CreditAssessmentMapper.selectByRiskLevel` 查 `credit_assessment`：WHERE risk_level = #{riskLevel} ORDER BY assessed_at DESC。
- **关键分支条件**：
  - 未发现显式 if/else/switch 分支（顺序执行）
- **异常触发条件**：
  - `PlatformFinanceController.getHighRiskUsers:552` 错误返回：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取高风险用户列表失败：" + e.getMessage()));`
- **数据修改及副作用明细**：
  - 无 INSERT/UPDATE/DELETE 数据库操作
- **幂等处理**：查询接口，只读、无外部写操作；按契约天然幂等（缓存/外部数据变化除外）
- **重复提交保护**：不涉及创建/提交
- **业务唯一性约束**：无数据库写入，不涉及业务唯一性约束（外部系统唯一性待确认）
- **并发更新问题**：无数据写入，不存在并发更新问题
- **返回数据组装逻辑**：
  - Controller 返回（第 550 行）：`return ResponseEntity.ok(ApiResponse.success(highRiskUsers));`
  - Controller 返回（第 552 行）：`return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR) .body(ApiResponse.error("获取高风险用户列表失败：" + e.getMessage()));`
  - 组装/转换：`PlatformFinanceController.getHighRiskUsers` 存在集合/流式/属性拷贝聚合
- **Controller 实现摘录**：

```java
        try {
            List<Map<String, Object>> highRiskUsers = new ArrayList<>();

            List<CreditAssessment> highRisk = creditAssessmentService.findByRiskLevel("high");
            List<CreditAssessment> veryHighRisk = creditAssessmentService.findByRiskLevel("very_high");

            for (CreditAssessment assessment : highRisk) {
                Map<String, Object> user = new HashMap<>();
                user.put("id", assessment.getId());
                user.put("userId", assessment.getUserId());
                user.put("merchantId", assessment.getMerchantId());
                user.put("creditScore", assessment.getCreditScore());
                user.put("creditLevel", assessment.getCreditLevel());
                user.put("riskLevel", assessment.getRiskLevel());
                user.put("assessedAt", assessment.getAssessedAt());
                highRiskUsers.add(user);
            }

            for (CreditAssessment assessment : veryHighRisk) {
                Map<String, Object> user = new HashMap<>();
                user.put("id", assessment.getId());
                user.put("userId", assessment.getUserId());
                user.put("merchantId", assessment.getMerchantId());
                user.put("creditScore", assessment.getCreditScore());
    // …（已截断，共 35 行，其余见源码）
```

`CreditAssessmentServiceImpl.findByRiskLevel`（`src/main/java/com/petshop/finance/service/impl/CreditAssessmentServiceImpl.java:122`；方法体共 1 行）：

```java
        return creditAssessmentMapper.selectByRiskLevel(riskLevel);
```

- **尚未确认的问题**：
  - 静态分析未发现无法追踪的调用；运行时 Bean 实现选择、配置开关、数据库实际 schema/索引与安全过滤器效果待确认


---

说明：本文件由源码静态分析生成；未运行应用，因此运行时事务传播、Bean 选择、动态 SQL、数据库实际索引/约束、安全过滤器与第三方沙箱响应均需联调确认。