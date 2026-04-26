# 商户全生命周期管理系统 - 验证清单

## 阶段 1: 基础架构与数据库设计验证

### 数据库验证
- [ ] Checkpoint 1.1: merchant_application 表创建成功（申请 ID、用户 ID、商户类型、状态等字段）
- [ ] Checkpoint 1.2: merchant_qualification 表创建成功（资质 ID、商户 ID、资质类型、文件 URL、审核状态等）
- [ ] Checkpoint 1.3: merchant_kyc 表创建成功（KYC ID、商户 ID、认证类型、身份证信息、人脸照片等）
- [ ] Checkpoint 1.4: merchant_credit 表创建成功（信用 ID、商户 ID、信用分数、信用等级、履约率等指标）
- [ ] Checkpoint 1.5: merchant_tier 表创建成功（分层 ID、商户 ID、分层等级、权益配置等）
- [ ] Checkpoint 1.6: merchant_exit 表创建成功（退出 ID、商户 ID、退出类型、退出原因、状态等）
- [ ] Checkpoint 1.7: qualification_template 表创建成功（模板 ID、资质类型、要求说明等）
- [ ] Checkpoint 1.8: credit_score_rule 表创建成功（规则 ID、指标名称、权重、计算规则等）
- [ ] Checkpoint 1.9: merchant 表扩展成功（添加 credit_level、tier_level、status 等字段）
- [ ] Checkpoint 1.10: 所有表添加了适当的索引（商户 ID、申请状态、信用等级、分层等级等）
- [ ] Checkpoint 1.11: 外键约束正确（merchant_application.user_id、merchant_qualification.merchant_id 等）
- [ ] Checkpoint 1.12: 数据库迁移脚本执行成功

### 后端基础架构验证
- [ ] Checkpoint 2.1: merchant/lifecycle/目录结构完整
- [ ] Checkpoint 2.2: entity/、dto/、mapper/、service/、controller/包创建完成
- [ ] Checkpoint 2.3: enums/包包含所有枚举类（MerchantType、QualificationType、CreditLevel、TierLevel 等）
- [ ] Checkpoint 2.4: config/包包含 OCR 和人脸识别配置
- [ ] Checkpoint 2.5: pom.xml 添加了 OCR 和人脸识别 SDK 依赖

## 阶段 2: 商户入驻申请模块验证

### 实体类和 DTO 验证
- [ ] Checkpoint 3.1: MerchantApplication 实体类创建完成，@Table 注解正确
- [ ] Checkpoint 3.2: MerchantApplicationDTO 类字段完整（包含所有业务字段）
- [ ] Checkpoint 3.3: MerchantApplicationRequest 类包含表单验证注解
- [ ] Checkpoint 3.4: MerchantType 枚举定义正确（INDIVIDUAL、ENTERPRISE、CHAIN）
- [ ] Checkpoint 3.5: ApplicationStatus 枚举定义正确（PENDING、REVIEWING、APPROVED、REJECTED）
- [ ] Checkpoint 3.6: 所有类注释完整清晰

### Service 层验证
- [ ] Checkpoint 4.1: MerchantApplicationService 接口定义完整
- [ ] Checkpoint 4.2: 提交申请方法正确（验证表单、保存记录、设置状态）
- [ ] Checkpoint 4.3: 申请状态管理逻辑正确
- [ ] Checkpoint 4.4: 不同类型商户表单验证逻辑正确
- [ ] Checkpoint 4.5: 申请撤回功能正常
- [ ] Checkpoint 4.6: 事务管理注解正确（@Transactional）

### Controller 层验证
- [ ] Checkpoint 5.1: MerchantApplicationController 创建完成
- [ ] Checkpoint 5.2: POST /api/merchant/application 接口实现（提交申请）
- [ ] Checkpoint 5.3: GET /api/merchant/application/{id} 接口实现（查询详情）
- [ ] Checkpoint 5.4: PUT /api/merchant/application/{id} 接口实现（更新申请）
- [ ] Checkpoint 5.5: DELETE /api/merchant/application/{id} 接口实现（撤回申请）
- [ ] Checkpoint 5.6: GET /api/merchant/application/list 接口实现（分页列表）
- [ ] Checkpoint 5.7: 所有接口返回 ApiResponse 格式
- [ ] Checkpoint 5.8: 权限验证正确（商户只能操作自己的申请）
- [ ] Checkpoint 5.9: 错误处理完善（参数校验、业务异常）

### 前端页面验证
- [ ] Checkpoint 6.1: application/index.vue 创建完成（类型选择页面）
- [ ] Checkpoint 6.2: application/individual.vue 创建完成（个体工商户表单）
- [ ] Checkpoint 6.3: application/enterprise.vue 创建完成（企业商户表单）
- [ ] Checkpoint 6.4: application/chain.vue 创建完成（连锁品牌表单）
- [ ] Checkpoint 6.5: application/status.vue 创建完成（申请进度查询）
- [ ] Checkpoint 6.6: merchant-application.js API 调用模块创建完成
- [ ] Checkpoint 6.7: 路由配置正确
- [ ] Checkpoint 6.8: 表单验证正常（必填项、格式校验）
- [ ] Checkpoint 6.9: 页面跳转流畅

## 阶段 3: 资质审核模块验证

### 实体类和 DTO 验证
- [ ] Checkpoint 7.1: MerchantQualification 实体类创建完成
- [ ] Checkpoint 7.2: QualificationTemplate 实体类创建完成
- [ ] Checkpoint 7.3: QualificationType 枚举定义正确（BUSINESS_LICENSE、ANIMAL_TREATMENT、COLD_CHAIN、LIVE_PET）
- [ ] Checkpoint 7.4: ReviewStatus 枚举定义正确（PENDING、APPROVED、REJECTED、SUPPLEMENT）
- [ ] Checkpoint 7.5: DTO 字段完整（包含文件 URL、OCR 识别结果、审核意见等）

### Service 层验证
- [ ] Checkpoint 8.1: MerchantQualificationService 接口定义完整
- [ ] Checkpoint 8.2: 文件上传功能正常（集成 OSS）
- [ ] Checkpoint 8.3: OCR 识别功能正常（调用百度/阿里云 OCR）
- [ ] Checkpoint 8.4: 资质信息自动填充逻辑正确
- [ ] Checkpoint 8.5: 人工审核流程正确（通过、驳回、补充材料）
- [ ] Checkpoint 8.6: 资质到期提醒功能正常
- [ ] Checkpoint 8.7: QualificationTemplateService 接口完整

### Controller 层验证
- [ ] Checkpoint 9.1: MerchantQualificationController 创建完成
- [ ] Checkpoint 9.2: POST /api/merchant/qualification/upload 接口实现（文件上传）
- [ ] Checkpoint 9.3: POST /api/merchant/qualification/ocr 接口实现（OCR 识别）
- [ ] Checkpoint 9.4: POST /api/merchant/qualification 接口实现（提交资质）
- [ ] Checkpoint 9.5: PUT /api/merchant/qualification/{id}/review 接口实现（审核资质）
- [ ] Checkpoint 9.6: GET /api/merchant/qualification/expiring 接口实现（即将到期）
- [ ] Checkpoint 9.7: 文件上传大小限制正确
- [ ] Checkpoint 9.8: OCR 调用参数正确

### 前端页面验证
- [ ] Checkpoint 10.1: qualification/index.vue 创建完成（资质列表）
- [ ] Checkpoint 10.2: qualification/upload.vue 创建完成（资质上传）
- [ ] Checkpoint 10.3: qualification/review.vue 创建完成（审核页面）
- [ ] Checkpoint 10.4: qualification/detail.vue 创建完成（资质详情）
- [ ] Checkpoint 10.5: merchant-qualification.js API 调用模块创建完成
- [ ] Checkpoint 10.6: 文件上传进度显示正确
- [ ] Checkpoint 10.7: OCR 识别结果显示清晰
- [ ] Checkpoint 10.8: 审核操作界面友好

## 阶段 4: KYC 实名认证模块验证

### 实体类和 DTO 验证
- [ ] Checkpoint 11.1: MerchantKYC 实体类创建完成
- [ ] Checkpoint 11.2: KYCType 枚举定义正确（LEGAL、OPERATOR、VET）
- [ ] Checkpoint 11.3: KYCStatus 枚举定义正确（PENDING、REVIEWING、APPROVED、REJECTED）
- [ ] Checkpoint 11.4: DTO 包含身份证信息、人脸照片 URL、认证结果等字段

### Service 层验证
- [ ] Checkpoint 12.1: MerchantKYCService 接口定义完整
- [ ] Checkpoint 12.2: 身份证 OCR 识别功能正常
- [ ] Checkpoint 12.3: 人脸识别比对功能正常（调用阿里云/腾讯云）
- [ ] Checkpoint 12.4: 兽医执业证 OCR 识别功能正常
- [ ] Checkpoint 12.5: 认证状态管理逻辑正确
- [ ] Checkpoint 12.6: 认证信息验证通过

### Controller 层验证
- [ ] Checkpoint 13.1: MerchantKYCController 创建完成
- [ ] Checkpoint 13.2: POST /api/merchant/kyc/idcard-ocr 接口实现（身份证 OCR）
- [ ] Checkpoint 13.3: POST /api/merchant/kyc/face-recognition 接口实现（人脸识别）
- [ ] Checkpoint 13.4: POST /api/merchant/kyc 接口实现（提交 KYC）
- [ ] Checkpoint 13.5: PUT /api/merchant/kyc/{id}/review 接口实现（审核认证）
- [ ] Checkpoint 13.6: 所有接口返回格式正确

### 前端页面验证
- [ ] Checkpoint 14.1: kyc/index.vue 创建完成（KYC 首页）
- [ ] Checkpoint 14.2: kyc/legal.vue 创建完成（法人认证）
- [ ] Checkpoint 14.3: kyc/operator.vue 创建完成（运营管理员认证）
- [ ] Checkpoint 14.4: kyc/vet.vue 创建完成（兽医认证）
- [ ] Checkpoint 14.5: kyc/review.vue 创建完成（审核页面）
- [ ] Checkpoint 14.6: merchant-kyc.js API 调用模块创建完成
- [ ] Checkpoint 14.7: 摄像头调用正常（WebRTC）
- [ ] Checkpoint 14.8: 人脸拍照引导清晰
- [ ] Checkpoint 14.9: 认证流程顺畅

## 阶段 5: 信用评级体系验证

### 实体类和 DTO 验证
- [ ] Checkpoint 15.1: MerchantCredit 实体类创建完成
- [ ] Checkpoint 15.2: CreditScoreRule 实体类创建完成
- [ ] Checkpoint 15.3: CreditLevel 枚举定义正确（EXCELLENT、GOOD、AVERAGE、POOR、BAD）
- [ ] Checkpoint 15.4: DTO 包含信用分数、等级、各项指标得分

### Service 层验证
- [ ] Checkpoint 16.1: MerchantCreditService 接口定义完整
- [ ] Checkpoint 16.2: 信用分数计算逻辑正确（履约率 30% + 投诉率 25% + 服务质量 25% + 合规经营 20%）
- [ ] Checkpoint 16.3: 信用等级评定正确（90-100 优秀、80-89 良好、70-79 一般、60-69 较差、0-59 差）
- [ ] Checkpoint 16.4: 定时任务每日凌晨执行
- [ ] Checkpoint 16.5: 信用记录保存完整
- [ ] Checkpoint 16.6: 信用等级变更日志记录
- [ ] Checkpoint 16.7: 手动调整功能正常（需审批）

### Controller 层验证
- [ ] Checkpoint 17.1: MerchantCreditController 创建完成
- [ ] Checkpoint 17.2: GET /api/merchant/credit/{id} 接口实现（查询信用）
- [ ] Checkpoint 17.3: GET /api/merchant/credit/score 接口实现（分数详情）
- [ ] Checkpoint 17.4: PUT /api/merchant/credit/{id}/adjust 接口实现（手动调整）
- [ ] Checkpoint 17.5: GET /api/merchant/credit/statistics 接口实现（统计）
- [ ] Checkpoint 17.6: 权限验证正确（商户只能查看自己的信用）

### 前端页面验证
- [ ] Checkpoint 18.1: credit/index.vue 创建完成（信用查看）
- [ ] Checkpoint 18.2: credit/detail.vue 创建完成（分数详情）
- [ ] Checkpoint 18.3: credit/statistics.vue 创建完成（统计页面）
- [ ] Checkpoint 18.4: credit/adjust.vue 创建完成（调整页面）
- [ ] Checkpoint 18.5: merchant-credit.js API 调用模块创建完成
- [ ] Checkpoint 18.6: 信用分数展示清晰
- [ ] Checkpoint 18.7: 图表展示正确（ECharts）

## 阶段 6: 商户分层管理验证

### 实体类和 DTO 验证
- [ ] Checkpoint 19.1: MerchantTier 实体类创建完成
- [ ] Checkpoint 19.2: TierLevel 枚举定义正确（S、A、B、C）
- [ ] Checkpoint 19.3: DTO 包含分层等级、权益配置、GMV 等信息

### Service 层验证
- [ ] Checkpoint 20.1: MerchantTierService 接口定义完整
- [ ] Checkpoint 20.2: 商户分层逻辑正确（基于信用等级和 GMV）
- [ ] Checkpoint 20.3: S 级商户：信用优秀 + 月 GMV>10 万
- [ ] Checkpoint 20.4: A 级商户：信用良好 + 月 GMV>5 万
- [ ] Checkpoint 20.5: B 级商户：信用一般
- [ ] Checkpoint 20.6: C 级商户：信用较差
- [ ] Checkpoint 20.7: 分层自动调整功能正常
- [ ] Checkpoint 20.8: 流量扶持政策配置生效
- [ ] Checkpoint 20.9: 分层权益管理正常
- [ ] Checkpoint 20.10: 分层变更日志记录

### Controller 层验证
- [ ] Checkpoint 21.1: MerchantTierController 创建完成
- [ ] Checkpoint 21.2: GET /api/merchant/tier/{id} 接口实现（查询分层）
- [ ] Checkpoint 21.3: PUT /api/merchant/tier/{id}/adjust 接口实现（调整分层）
- [ ] Checkpoint 21.4: GET /api/merchant/tier/benefits 接口实现（分层权益）
- [ ] Checkpoint 21.5: GET /api/merchant/tier/statistics 接口实现（统计）
- [ ] Checkpoint 21.6: 所有接口返回正确

### 前端页面验证
- [ ] Checkpoint 22.1: tier/index.vue 创建完成（分层查看）
- [ ] Checkpoint 22.2: tier/benefits.vue 创建完成（权益页面）
- [ ] Checkpoint 22.3: tier/statistics.vue 创建完成（统计页面）
- [ ] Checkpoint 22.4: merchant-tier.js API 调用模块创建完成
- [ ] Checkpoint 22.5: 分层权益展示清晰
- [ ] Checkpoint 22.6: 升级条件提示明确

## 阶段 7: 退出与清退机制验证

### 实体类和 DTO 验证
- [ ] Checkpoint 23.1: MerchantExit 实体类创建完成
- [ ] Checkpoint 23.2: ExitType 枚举定义正确（VOLUNTARY、VIOLATION、AUTO）
- [ ] Checkpoint 23.3: ExitStatus 枚举定义正确（APPLYING、REVIEWING、APPROVED、COMPLETED、REJECTED）
- [ ] Checkpoint 23.4: DTO 包含退出原因、结算信息、注销状态等

### Service 层验证
- [ ] Checkpoint 24.1: MerchantExitService 接口定义完整
- [ ] Checkpoint 24.2: 主动退出流程完整（申请→结算→注销→关闭）
- [ ] Checkpoint 24.3: 退出检查逻辑正确（检查未完成订单、待结算金额）
- [ ] Checkpoint 24.4: 违规冻结功能正常
- [ ] Checkpoint 24.5: 自动注销逻辑正确（检测长期未经营商户，如 180 天无订单）
- [ ] Checkpoint 24.6: 退出记录保存完整

### Controller 层验证
- [ ] Checkpoint 25.1: MerchantExitController 创建完成
- [ ] Checkpoint 25.2: POST /api/merchant/exit 接口实现（申请退出）
- [ ] Checkpoint 25.3: POST /api/merchant/exit/{id}/freeze 接口实现（冻结）
- [ ] Checkpoint 25.4: POST /api/merchant/exit/{id}/unfreeze 接口实现（解冻）
- [ ] Checkpoint 25.5: PUT /api/merchant/exit/{id}/review 接口实现（审核退出）
- [ ] Checkpoint 25.6: 所有接口权限验证正确

### 前端页面验证
- [ ] Checkpoint 26.1: exit/apply.vue 创建完成（申请退出）
- [ ] Checkpoint 26.2: exit/status.vue 创建完成（退出进度）
- [ ] Checkpoint 26.3: exit/review.vue 创建完成（审核页面）
- [ ] Checkpoint 26.4: exit/list.vue 创建完成（退出管理列表）
- [ ] Checkpoint 26.5: merchant-exit.js API 调用模块创建完成
- [ ] Checkpoint 26.6: 退出流程引导清晰
- [ ] Checkpoint 26.7: 结算信息展示准确

## 阶段 8: 管理后台与集成测试验证

### 管理后台验证
- [ ] Checkpoint 27.1: admin/merchant-lifecycle/application-list.vue 创建完成（申请审核列表）
- [ ] Checkpoint 27.2: admin/merchant-lifecycle/qualification-review.vue 创建完成（资质审核管理）
- [ ] Checkpoint 27.3: admin/merchant-lifecycle/kyc-review.vue 创建完成（KYC 认证审核）
- [ ] Checkpoint 27.4: admin/merchant-lifecycle/credit-management.vue 创建完成（信用评级管理）
- [ ] Checkpoint 27.5: admin/merchant-lifecycle/tier-management.vue 创建完成（分层管理）
- [ ] Checkpoint 27.6: admin/merchant-lifecycle/exit-management.vue 创建完成（退出管理）
- [ ] Checkpoint 27.7: admin/merchant-lifecycle/dashboard.vue 创建完成（数据看板）
- [ ] Checkpoint 27.8: 管理端路由配置正确
- [ ] Checkpoint 27.9: 管理端权限验证正确
- [ ] Checkpoint 27.10: 数据看板统计准确

### 集成测试验证
- [ ] Checkpoint 28.1: 商户入驻完整流程测试通过（申请→资质→KYC→审核通过）
- [ ] Checkpoint 28.2: 资质审核流程测试通过（上传→OCR→人工审核）
- [ ] Checkpoint 28.3: KYC 认证流程测试通过（身份证 OCR→人脸识别→审核）
- [ ] Checkpoint 28.4: 信用评级计算测试通过（各项指标计算正确）
- [ ] Checkpoint 28.5: 商户分层调整测试通过（自动调整、手动调整）
- [ ] Checkpoint 28.6: 退出流程测试通过（申请→审核→结算→注销）
- [ ] Checkpoint 28.7: API 响应时间<500ms
- [ ] Checkpoint 28.8: 支持 1000+ 并发用户
- [ ] Checkpoint 28.9: XSS 攻击测试通过
- [ ] Checkpoint 28.10: SQL 注入测试通过
- [ ] Checkpoint 28.11: 权限绕过测试通过
- [ ] Checkpoint 28.12: 渗透测试通过
- [ ] Checkpoint 28.13: 数据泄露测试通过

### 文档验证
- [ ] Checkpoint 29.1: Swagger API 文档完整（所有接口有注释）
- [ ] Checkpoint 29.2: 数据库设计文档完整（表结构、字段说明、索引说明）
- [ ] Checkpoint 29.3: 商户入驻操作手册完整（图文教程）
- [ ] Checkpoint 29.4: 管理后台操作手册完整（审核流程、管理操作）
- [ ] Checkpoint 29.5: 部署文档完整（环境要求、部署步骤、配置说明）
- [ ] Checkpoint 29.6: 开发文档完整（架构设计、接口说明、扩展指南）

## 性能和安全验证

### 性能测试
- [ ] Checkpoint P-1: 单个 API 接口响应时间<500ms（P95）
- [ ] Checkpoint P-2: 并发 1000 用户，系统稳定运行
- [ ] Checkpoint P-3: 数据库查询使用索引，慢查询<1%
- [ ] Checkpoint P-4: 文件上传速度>1MB/s
- [ ] Checkpoint P-5: OCR 识别响应时间<3 秒
- [ ] Checkpoint P-6: 人脸识别响应时间<2 秒
- [ ] Checkpoint P-7: 定时任务执行时间<10 分钟（全量计算）
- [ ] Checkpoint P-8: 页面加载时间<2 秒

### 安全测试
- [ ] Checkpoint S-1: 所有敏感信息加密存储（身份证、营业执照等）
- [ ] Checkpoint S-2: 操作日志完整记录，支持审计
- [ ] Checkpoint S-3: 权限分级管理正确（不同角色访问不同数据）
- [ ] Checkpoint S-4: 数据脱敏展示正确（前端展示脱敏）
- [ ] Checkpoint S-5: 文件上传类型限制正确（仅允许图片、PDF）
- [ ] Checkpoint S-6: 文件上传大小限制正确（单文件<10MB）
- [ ] Checkpoint S-7: CSRF 防护开启
- [ ] Checkpoint S-8: JWT token 验证正确
- [ ] Checkpoint S-9: 接口限流配置正确
- [ ] Checkpoint S-10: SQL 预编译，防止注入

## 用户体验验证

### 商户端体验
- [ ] Checkpoint UX-1: 入驻申请流程顺畅，指引清晰
- [ ] Checkpoint UX-2: 表单验证友好，错误提示明确
- [ ] Checkpoint UX-3: 资质上传简单，支持拖拽
- [ ] Checkpoint UX-4: KYC 认证引导清晰，拍照提示明确
- [ ] Checkpoint UX-5: 信用分数展示直观，提升建议明确
- [ ] Checkpoint UX-6: 分层权益展示清晰，升级条件明确
- [ ] Checkpoint UX-7: 退出流程简单，结算信息透明

### 管理端体验
- [ ] Checkpoint UX-8: 审核列表信息完整，筛选方便
- [ ] Checkpoint UX-9: 审核操作简单，快捷键支持
- [ ] Checkpoint UX-10: 数据看板直观，关键指标突出
- [ ] Checkpoint UX-11: 批量操作支持（批量审核、批量冻结）
- [ ] Checkpoint UX-12: 操作日志查询方便，支持导出
