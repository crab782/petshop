# 金融与保险模块 - 检查清单

## 阶段 1: 数据库与基础架构

- [ ] Task 1: 数据库表创建成功（12 张表）
  - [ ] insurance_product 表结构正确
  - [ ] insurance_policy 表结构正确
  - [ ] insurance_claim 表结构正确
  - [ ] installment_plan 表结构正确
  - [ ] installment_order 表结构正确
  - [ ] installment_repayment 表结构正确
  - [ ] merchant_loan_product 表结构正确
  - [ ] merchant_loan_application 表结构正确
  - [ ] merchant_loan 表结构正确
  - [ ] merchant_loan_repayment 表结构正确
  - [ ] credit_assessment 表结构正确
  - [ ] collection_record 表结构正确
  - [ ] 索引创建成功
  - [ ] 外键约束正确

- [ ] Task 2: 后端目录结构搭建
  - [ ] finance/ 目录创建
  - [ ] entity/ 包创建
  - [ ] dto/ 包创建
  - [ ] mapper/ 包创建
  - [ ] service/ 包创建
  - [ ] controller/ 包创建
  - [ ] enums/ 包创建
  - [ ] utils/ 包创建

## 阶段 2: 保险产品管理

- [ ] Task 3: InsuranceProduct 实体类和 DTO
  - [ ] InsuranceProduct 实体类创建
  - [ ] @TableName 注解正确
  - [ ] @Data 注解完整
  - [ ] 字段类型正确
  - [ ] 注释完整

- [ ] Task 4: InsuranceProductMapper
  - [ ] Mapper 接口创建
  - [ ] @Mapper 注解正确
  - [ ] 继承 BaseMapper
  - [ ] 查询方法完整

- [ ] Task 5: InsuranceProductService
  - [ ] Service 接口创建
  - [ ] Service 实现类创建
  - [ ] CRUD 操作实现
  - [ ] 状态管理实现
  - [ ] 事务管理正确

- [ ] Task 6: InsuranceProductController
  - [ ] Controller 创建
  - [ ] @RestController 注解正确
  - [ ] 产品列表接口实现
  - [ ] 产品详情接口实现
  - [ ] 产品管理接口实现（管理员）
  - [ ] 权限验证正确

## 阶段 3: 保险保单与理赔

- [ ] Task 7: InsurancePolicy 实体类和 DTO
  - [ ] InsurancePolicy 实体类创建
  - [ ] 关联关系正确（user, pet, product）
  - [ ] 保单号生成逻辑正确
  - [ ] 状态枚举定义完整

- [ ] Task 8: InsurancePolicyService
  - [ ] Service 接口创建
  - [ ] Service 实现类创建
  - [ ] 保单生成逻辑实现
  - [ ] 状态管理实现
  - [ ] 保险公司 API 同步接口预留

- [ ] Task 9: InsurancePolicyController
  - [ ] Controller 创建
  - [ ] 购买保险接口实现
  - [ ] 保单详情接口实现
  - [ ] 我的保单列表接口实现
  - [ ] 取消保单接口实现

- [ ] Task 10: InsuranceClaim 实体类和 DTO
  - [ ] InsuranceClaim 实体类创建
  - [ ] 理赔号生成逻辑正确
  - [ ] 状态枚举定义完整
  - [ ] 证据图片字段正确

- [ ] Task 11: InsuranceClaimService
  - [ ] Service 接口创建
  - [ ] Service 实现类创建
  - [ ] 理赔申请逻辑实现
  - [ ] 理赔审核流程实现
  - [ ] 状态跟踪实现

- [ ] Task 12: InsuranceClaimController
  - [ ] Controller 创建
  - [ ] 理赔申请接口实现
  - [ ] 理赔详情接口实现
  - [ ] 我的理赔列表接口实现
  - [ ] 理赔审核接口实现（管理员）

- [ ] Task 13: 保险前端页面
  - [ ] products.vue - 保险产品列表页
  - [ ] purchase.vue - 购买保险页
  - [ ] my-policies.vue - 我的保单页
  - [ ] policy-detail.vue - 保单详情页
  - [ ] claim-apply.vue - 申请理赔页
  - [ ] my-claims.vue - 我的理赔页
  - [ ] claim-detail.vue - 理赔详情页
  - [ ] insurance.js API 模块创建
  - [ ] 路由配置正确

## 阶段 4: 消费分期系统

- [ ] Task 14: InstallmentPlan 实体类和 DTO
  - [ ] InstallmentPlan 实体类创建
  - [ ] 费率字段正确（JSON 格式）
  - [ ] 期数字段正确

- [ ] Task 15: InstallmentPlanService
  - [ ] Service 接口创建
  - [ ] Service 实现类创建
  - [ ] 分期计算器实现
  - [ ] 费率计算准确

- [ ] Task 16: InstallmentOrder 实体类和 DTO
  - [ ] InstallmentOrder 实体类创建
  - [ ] 订单号生成逻辑正确
  - [ ] 关联订单字段正确
  - [ ] 状态枚举定义完整

- [ ] Task 17: InstallmentOrderService
  - [ ] Service 接口创建
  - [ ] Service 实现类创建
  - [ ] 分期订单创建逻辑实现
  - [ ] 还款计划生成实现

- [ ] Task 18: InstallmentRepayment 实体类和 DTO
  - [ ] InstallmentRepayment 实体类创建
  - [ ] 还款记录字段正确
  - [ ] 逾期字段正确

- [ ] Task 19: InstallmentRepaymentService
  - [ ] Service 接口创建
  - [ ] Service 实现类创建
  - [ ] 还款记录管理实现
  - [ ] 逾期管理实现
  - [ ] 罚息计算实现

- [ ] Task 20: InstallmentOrderController
  - [ ] Controller 创建
  - [ ] 创建分期订单接口实现
  - [ ] 分期订单详情接口实现
  - [ ] 我的分期订单接口实现
  - [ ] 还款计划接口实现
  - [ ] 还款操作接口实现

- [ ] Task 21: 分期前端页面
  - [ ] plans.vue - 分期方案列表页
  - [ ] calculator.vue - 分期计算器页
  - [ ] create-order.vue - 创建分期订单页
  - [ ] my-orders.vue - 我的分期订单页
  - [ ] order-detail.vue - 分期订单详情页
  - [ ] repayment.vue - 还款页
  - [ ] installment.js API 模块创建
  - [ ] 路由配置正确
  - [ ] 集成到订单支付流程

## 阶段 5: 商户贷款系统

- [ ] Task 22: MerchantLoanProduct 实体类和 DTO
  - [ ] MerchantLoanProduct 实体类创建
  - [ ] 额度范围字段正确
  - [ ] 利率范围字段正确

- [ ] Task 23: MerchantLoanProductService
  - [ ] Service 接口创建
  - [ ] Service 实现类创建
  - [ ] 产品管理实现

- [ ] Task 24: MerchantLoanApplication 实体类和 DTO
  - [ ] MerchantLoanApplication 实体类创建
  - [ ] 申请号生成逻辑正确
  - [ ] 流水数据字段正确

- [ ] Task 25: MerchantLoanApplicationService
  - [ ] Service 接口创建
  - [ ] Service 实现类创建
  - [ ] 贷款申请逻辑实现
  - [ ] 额度评估逻辑实现
  - [ ] 利率定价逻辑实现
  - [ ] 审核流程实现

- [ ] Task 26: MerchantLoan 实体类和 DTO
  - [ ] MerchantLoan 实体类创建
  - [ ] 贷款号生成逻辑正确
  - [ ] 贷款字段正确

- [ ] Task 27: MerchantLoanService
  - [ ] Service 接口创建
  - [ ] Service 实现类创建
  - [ ] 贷款发放逻辑实现
  - [ ] 还款计划生成实现
  - [ ] 贷后管理实现

- [ ] Task 28: MerchantLoanRepayment 实体类和 DTO
  - [ ] MerchantLoanRepayment 实体类创建
  - [ ] 还款记录字段正确

- [ ] Task 29: MerchantLoanRepaymentService
  - [ ] Service 接口创建
  - [ ] Service 实现类创建
  - [ ] 还款记录管理实现
  - [ ] 逾期管理实现
  - [ ] 罚息计算实现

- [ ] Task 30: MerchantLoanController
  - [ ] Controller 创建
  - [ ] 贷款产品列表接口实现
  - [ ] 申请贷款接口实现
  - [ ] 申请记录接口实现
  - [ ] 贷款详情接口实现
  - [ ] 还款操作接口实现

- [ ] Task 31: 商户贷款前端页面
  - [ ] products.vue - 贷款产品列表页
  - [ ] apply.vue - 申请贷款页
  - [ ] applications.vue - 申请记录页
  - [ ] application-detail.vue - 申请详情页
  - [ ] my-loans.vue - 我的贷款页
  - [ ] loan-detail.vue - 贷款详情页
  - [ ] repayment.vue - 还款页
  - [ ] merchant-loan.js API 模块创建
  - [ ] 路由配置正确

## 阶段 6: 信用评估与风控

- [ ] Task 32: CreditAssessment 实体类和 DTO
  - [ ] CreditAssessment 实体类创建
  - [ ] 信用评分字段正确（300-900）
  - [ ] 信用等级枚举完整（AAA-D）

- [ ] Task 33: CreditAssessmentService
  - [ ] Service 接口创建
  - [ ] Service 实现类创建
  - [ ] 信用评分模型实现
  - [ ] 信用等级评定实现
  - [ ] 风险评估实现

- [ ] Task 34: CollectionRecord 实体类和 DTO
  - [ ] CollectionRecord 实体类创建
  - [ ] 催收方式枚举完整
  - [ ] 催收状态枚举完整

- [ ] Task 35: CollectionRecordService
  - [ ] Service 接口创建
  - [ ] Service 实现类创建
  - [ ] 催收记录管理实现
  - [ ] 催收流程实现
  - [ ] 催收提醒实现

- [ ] Task 36: 信用评估与催收 Controller
  - [ ] CreditAssessmentController 创建
  - [ ] CollectionRecordController 创建
  - [ ] 信用评分查询接口实现
  - [ ] 信用评估接口实现
  - [ ] 催收管理接口实现（管理员）

- [ ] Task 37: 信用评估与催收前端页面
  - [ ] my-score.vue - 我的信用页
  - [ ] assessment-detail.vue - 信用评估详情页
  - [ ] records.vue - 催收记录列表页（管理员）
  - [ ] record-detail.vue - 催收详情页（管理员）
  - [ ] credit.js API 模块创建
  - [ ] collection.js API 模块创建
  - [ ] 路由配置正确

## 阶段 7: 第三方集成

- [ ] Task 38: 保险公司 API 集成
  - [ ] API 客户端实现
  - [ ] 保单同步接口实现
  - [ ] 理赔同步接口实现
  - [ ] 回调接口实现
  - [ ] API 调用测试通过

- [ ] Task 39: 支付分期 API 集成
  - [ ] 花呗分期 API 客户端实现
  - [ ] 信用卡分期 API 客户端实现
  - [ ] 分期支付接口实现
  - [ ] 自动扣款接口实现
  - [ ] API 调用测试通过

- [ ] Task 40: 征信系统 API 集成（可选）
  - [ ] API 客户端实现
  - [ ] 信用报告查询实现
  - [ ] 黑名单查询实现
  - [ ] API 调用测试通过

## 阶段 8: 平台管理端

- [ ] Task 41: PlatformFinanceController
  - [ ] Controller 创建
  - [ ] 金融概览接口实现
  - [ ] 保险统计接口实现
  - [ ] 分期统计接口实现
  - [ ] 商户贷款统计接口实现
  - [ ] 风控统计接口实现
  - [ ] 产品上下架接口实现

- [ ] Task 42: 平台金融管理前端页面
  - [ ] overview.vue - 金融概览页
  - [ ] insurance-products.vue - 保险产品管理页
  - [ ] installment-plans.vue - 分期方案管理页
  - [ ] merchant-loan-products.vue - 贷款产品管理页
  - [ ] loan-audit.vue - 贷款审核页
  - [ ] claim-audit.vue - 理赔审核页
  - [ ] risk-dashboard.vue - 风控看板页
  - [ ] finance.js API 模块创建
  - [ ] 路由配置正确

## 阶段 9: 测试与文档

- [ ] Task 43: 单元测试
  - [ ] InsuranceProductService 测试
  - [ ] InsurancePolicyService 测试
  - [ ] InsuranceClaimService 测试
  - [ ] InstallmentOrderService 测试
  - [ ] InstallmentRepaymentService 测试
  - [ ] MerchantLoanApplicationService 测试
  - [ ] MerchantLoanService 测试
  - [ ] MerchantLoanRepaymentService 测试
  - [ ] CreditAssessmentService 测试
  - [ ] CollectionRecordService 测试
  - [ ] 测试覆盖率>80%

- [ ] Task 44: 集成测试
  - [ ] 保险购买流程测试
  - [ ] 保险理赔流程测试
  - [ ] 分期支付流程测试
  - [ ] 分期还款流程测试
  - [ ] 商户贷款申请流程测试
  - [ ] 商户贷款审批流程测试
  - [ ] 商户贷款还款流程测试
  - [ ] 信用评估流程测试
  - [ ] 催收流程测试

- [ ] Task 45: 文档编写
  - [ ] API 接口文档（Swagger）完整
  - [ ] 数据库设计文档完整
  - [ ] 用户使用手册完整
  - [ ] 部署文档完整
  - [ ] 开发文档完整

## 安全与合规检查

- [ ] 金融数据加密存储
- [ ] 敏感信息脱敏展示
- [ ] 操作日志完整记录
- [ ] 权限验证正确
- [ ] 防 SQL 注入测试通过
- [ ] 防 XSS 攻击测试通过
- [ ] 符合金融监管要求

## 性能检查

- [ ] API 响应时间<500ms
- [ ] 数据库查询优化
- [ ] 页面加载时间<2 秒
- [ ] 支持并发用户 1000+
