# 订单与支付中枢系统 - 开发任务清单

## 阶段 1: 数据库设计与基础架构（1.5 周）

### [x] Task 1: 数据库表结构设计
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 设计统一订单表 (order_unified): id, order_no, order_type, user_id, merchant_id, total_amount, status, payment_method, escrow_status, distribution_status, created_at, updated_at
  - 设计订单明细表 (order_item): id, order_id, item_type (service/product), item_id, quantity, price, subtotal
  - 设计托管账户表 (escrow_account): id, user_id/merchant_id, account_type, balance, frozen_balance, status
  - 设计托管流水表 (escrow_transaction): id, account_id, transaction_type, amount, balance_before, balance_after, related_order_id, description
  - 设计分账规则表 (distribution_rule): id, rule_name, rule_type, platform_rate, merchant_rate, other_rules, status
  - 设计分账记录表 (distribution_record): id, order_id, rule_id, platform_amount, merchant_amount, other_amounts, status, distributed_at
  - 设计退款申请表 (refund_application): id, order_id, user_id, refund_type (full/partial), refund_amount, reason, evidence, status, review_result
  - 设计退款流水表 (refund_transaction): id, refund_id, transaction_id, amount, status, refunded_at
  - 设计发票申请表 (invoice_application): id, order_id, user_id, invoice_type, title, tax_number, amount, status
  - 设计发票表 (invoice): id, application_id, invoice_code, invoice_number, pdf_url, issued_at, sent_at
  - 添加必要的索引和外键约束
- **Acceptance Criteria**: 所有表结构正确，索引合理，外键关系正确
- **Test Requirements**:
  - `programmatic` TR-1.1: 所有表结构创建成功
  - `programmatic` TR-1.2: 索引优化查询性能
  - `programmatic` TR-1.3: 外键约束有效

### [x] Task 2: 数据库迁移脚本
- **Priority**: P0
- **Depends On**: Task 1
- **Description**:
  - 创建 migrations/order-payment-hub/ 目录
  - 编写 V2026.05.01.001__create_order_hub_tables.sql
  - 包含所有新表的 CREATE 语句
  - 包含索引创建语句
  - 包含外键约束语句
  - 包含初始化数据 (如默认分账规则)
- **Acceptance Criteria**: 迁移脚本可成功执行
- **Test Requirements**:
  - `programmatic` TR-2.1: 迁移脚本无语法错误
  - `programmatic` TR-2.2: 执行后表结构正确

### [x] Task 3: 后端基础架构搭建
- **Priority**: P0
- **Depends On**: Task 2
- **Description**:
  - 创建 orderhub/ 目录结构
  - 创建 entity/ 实体类包
  - 创建 dto/ 数据传输对象包
  - 创建 mapper/ 数据访问层包
  - 创建 service/ 业务逻辑层包
  - 创建 controller/ API 控制器包
  - 创建 enums/ 枚举类包 (订单类型、订单状态、托管状态、分账状态、退款状态、发票类型等)
  - 创建 utils/ 工具类包 (订单号生成器、分账计算器等)
  - 创建 config/ 配置类包
- **Acceptance Criteria**: 目录结构完整，包划分清晰
- **Test Requirements**:
  - `programmatic` TR-3.1: 目录结构符合规范
  - `programmatic` TR-3.2: 包命名正确

### Task 4: 实体类开发
- **Priority**: P0
- **Depends On**: Task 3
- **Description**:
  - 创建 OrderUnified (统一订单) 实体类
  - 创建 OrderItem (订单明细) 实体类
  - 创建 EscrowAccount (托管账户) 实体类
  - 创建 EscrowTransaction (托管流水) 实体类
  - 创建 DistributionRule (分账规则) 实体类
  - 创建 DistributionRecord (分账记录) 实体类
  - 创建 RefundApplication (退款申请) 实体类
  - 创建 RefundTransaction (退款流水) 实体类
  - 创建 InvoiceApplication (发票申请) 实体类
  - 创建 Invoice (发票) 实体类
  - 所有实体类使用 @Data, @TableName, @TableId 注解
- **Acceptance Criteria**: 所有实体类创建完成，注解正确
- **Test Requirements**:
  - `programmatic` TR-4.1: @Table 注解正确
  - `programmatic` TR-4.2: @Data 注解完整
  - `programmatic` TR-4.3: 字段类型正确

### Task 5: DTO 类开发
- **Priority**: P0
- **Depends On**: Task 4
- **Description**:
  - 创建订单相关 DTO: OrderUnifiedDTO, OrderItemDTO, CreateOrderRequest, OrderPreviewDTO
  - 创建托管相关 DTO: EscrowAccountDTO, EscrowTransactionDTO
  - 创建分账相关 DTO: DistributionRuleDTO, DistributionRecordDTO, DistributionCalculationDTO
  - 创建退款相关 DTO: RefundApplicationRequest, RefundApplicationDTO, RefundReviewRequest
  - 创建发票相关 DTO: InvoiceApplicationRequest, InvoiceApplicationDTO, InvoiceDTO
  - 使用 @Data, @Builder 注解
- **Acceptance Criteria**: 所有 DTO 类创建完成
- **Test Requirements**:
  - `programmatic` TR-5.1: DTO 字段完整
  - `programmatic` TR-5.2: 注解正确

## 阶段 2: 数据访问层与业务逻辑层（2 周）

### Task 6: Mapper 层开发
- **Priority**: P0
- **Depends On**: Task 4
- **Description**:
  - 创建 OrderUnifiedMapper 接口
  - 创建 OrderItemMapper 接口
  - 创建 EscrowAccountMapper 接口
  - 创建 EscrowTransactionMapper 接口
  - 创建 DistributionRuleMapper 接口
  - 创建 DistributionRecordMapper 接口
  - 创建 RefundApplicationMapper 接口
  - 创建 RefundTransactionMapper 接口
  - 创建 InvoiceApplicationMapper 接口
  - 创建 InvoiceMapper 接口
  - 继承 BaseMapper，添加复杂查询方法
  - 创建对应的 XML 映射文件
- **Acceptance Criteria**: 所有 Mapper 接口创建完成
- **Test Requirements**:
  - `programmatic` TR-6.1: @Mapper 注解正确
  - `programmatic` TR-6.2: 查询方法完整

### Task 7: 枚举类和常量定义
- **Priority**: P0
- **Depends On**: Task 3
- **Description**:
  - 创建 OrderType 枚举 (APPOINTMENT, PRODUCT, MIXED)
  - 创建 OrderStatus 枚举 (PENDING_PAYMENT, PAID, IN_ESCROW, COMPLETED, DISTRIBUTED, CANCELLED, REFUNDED)
  - 创建 EscrowStatus 枚举 (NONE, FROZEN, RELEASED)
  - 创建 DistributionStatus 枚举 (PENDING, CALCULATED, DISTRIBUTED, FAILED)
  - 创建 RefundStatus 枚举 (PENDING, AUTO_APPROVED, MANUAL_REVIEW, APPROVED, REJECTED, REFUNDED)
  - 创建 InvoiceType 枚举 (ELECTRONIC_NORMAL, ELECTRONIC_SPECIAL, PAPER)
  - 创建 InvoiceStatus 枚举 (PENDING, APPROVED, ISSUED, SENT, COMPLETED)
  - 创建订单中枢相关常量类
- **Acceptance Criteria**: 所有枚举和常量定义完整
- **Test Requirements**:
  - `programmatic` TR-7.1: 枚举值完整
  - `programmatic` TR-7.2: 常量命名规范

### Task 8: 订单号生成器工具类
- **Priority**: P0
- **Depends On**: Task 7
- **Description**:
  - 创建 OrderNoGenerator 工具类
  - 实现订单号生成规则：类型标识 (2 位) + 日期 (8 位) + 时间戳 (10 位) + 随机数 (4 位)
  - 示例：AP2026050112345678901234 (预约单), PR2026050112345678905678 (商品单)
  - 保证全局唯一性
  - 支持并发场景
- **Acceptance Criteria**: 订单号生成正确，无重复
- **Test Requirements**:
  - `programmatic` TR-8.1: 订单号格式正确
  - `programmatic` TR-8.2: 并发测试无重复

### Task 9: 统一订单服务 - 创建订单
- **Priority**: P0
- **Depends On**: Task 6, Task 8
- **Description**:
  - 创建 OrderUnifiedService 接口和实现类
  - 实现 createAppointmentOrder: 创建预约订单
  - 实现 createProductOrder: 创建商品订单
  - 实现 createMixedOrder: 创建混合订单
  - 订单号生成
  - 订单明细保存
  - 库存锁定 (商品)
  - 时间段锁定 (预约)
  - 订单创建事件发布
- **Acceptance Criteria**: 订单创建功能完整
- **Test Requirements**:
  - `programmatic` TR-9.1: 订单创建成功
  - `programmatic` TR-9.2: 订单号唯一
  - `programmatic` TR-9.3: 订单明细正确

### Task 10: 统一订单服务 - 查询订单
- **Priority**: P0
- **Depends On**: Task 9
- **Description**:
  - 实现 getOrderById: 根据 ID 查询订单
  - 实现 getOrdersByUserId: 用户订单列表
  - 实现 getOrdersByMerchantId: 商家订单列表
  - 实现 getOrdersWithFilters: 多条件筛选订单
  - 实现 getOrderDetail: 订单详情 (包含明细、状态流转等)
  - 支持分页、排序
- **Acceptance Criteria**: 订单查询功能完整
- **Test Requirements**:
  - `programmatic` TR-10.1: 查询结果正确
  - `programmatic` TR-10.2: 性能达标

### Task 11: 统一订单服务 - 订单状态机
- **Priority**: P0
- **Depends On**: Task 9
- **Description**:
  - 实现订单状态流转逻辑
  - PENDING_PAYMENT → PAID (支付成功)
  - PENDING_PAYMENT → CANCELLED (取消订单)
  - PAID → IN_ESCROW (服务开始/商品发货)
  - IN_ESCROW → COMPLETED (服务完成/商品签收)
  - COMPLETED → DISTRIBUTED (分账完成)
  - 任意状态 → REFUNDED (退款成功)
  - 状态流转验证
  - 状态变更事件发布
- **Acceptance Criteria**: 状态流转正确
- **Test Requirements**:
  - `programmatic` TR-11.1: 状态流转符合规则
  - `programmatic` TR-11.2: 非法流转抛出异常

### Task 12: 统一订单服务 - 订单修改与取消
- **Priority**: P0
- **Depends On**: Task 11
- **Description**:
  - 实现 updateOrder: 修改订单信息
  - 实现 cancelOrder: 取消订单
  - 取消前的状态验证
  - 库存释放
  - 时间段释放
  - 退款计算 (如已支付)
- **Acceptance Criteria**: 订单修改和取消功能完整
- **Test Requirements**:
  - `programmatic` TR-12.1: 修改成功
  - `programmatic` TR-12.2: 取消后状态正确

## 阶段 3: 担保交易模块（1.5 周）

### Task 13: 托管账户服务
- **Priority**: P0
- **Depends On**: Task 6
- **Description**:
  - 创建 EscrowAccountService 接口和实现类
  - 实现 createAccount: 为用户/商家创建托管账户
  - 实现 getAccount: 查询托管账户
  - 实现 freezeAmount: 冻结资金
  - 实现 unfreezeAmount: 解冻资金
  - 实现 transferIn: 资金转入
  - 实现 transferOut: 资金转出
  - 实现 getTransactionHistory: 查询流水
- **Acceptance Criteria**: 托管账户功能完整
- **Test Requirements**:
  - `programmatic` TR-13.1: 账户余额正确
  - `programmatic` TR-13.2: 流水记录完整

### Task 14: 支付与托管集成
- **Priority**: P0
- **Depends On**: Task 13, PaymentService
- **Description**:
  - 扩展 PaymentService 与托管账户集成
  - 支付成功后资金进入托管账户 (冻结)
  - 更新订单托管状态
  - 创建托管流水记录
  - 支付回调统一处理
- **Acceptance Criteria**: 支付与托管集成正确
- **Test Requirements**:
  - `programmatic` TR-14.1: 支付后资金冻结
  - `programmatic` TR-14.2: 托管状态更新

### Task 15: 担保周期管理
- **Priority**: P1
- **Depends On**: Task 14
- **Description**:
  - 实现担保周期配置
  - 商品订单：发货后 N 天自动确认收货
  - 服务订单：服务完成后 N 天自动解冻
  - 定时任务扫描到期订单
  - 自动确认收货/完成
  - 自动解冻资金
- **Acceptance Criteria**: 担保周期管理正确
- **Test Requirements**:
  - `programmatic` TR-15.1: 定时任务执行
  - `programmatic` TR-15.2: 自动解冻成功

### Task 16: 交易确认服务
- **Priority**: P0
- **Depends On**: Task 13
- **Description**:
  - 实现 confirmDelivery: 确认发货 (商家)
  - 实现 confirmReceipt: 确认收货 (用户)
  - 实现 confirmServiceCompletion: 确认服务完成
  - 资金解冻触发
  - 订单状态更新
  - 分账触发
- **Acceptance Criteria**: 交易确认功能完整
- **Test Requirements**:
  - `programmatic` TR-16.1: 确认后资金解冻
  - `programmatic` TR-16.2: 订单状态更新

## 阶段 4: 分账引擎模块（1.5 周）

### Task 17: 分账规则服务
- **Priority**: P0
- **Depends On**: Task 6
- **Description**:
  - 创建 DistributionRuleService 接口和实现类
  - 实现 createRule: 创建分账规则
  - 实现 updateRule: 更新分账规则
  - 实现 getRule: 查询分账规则
  - 实现 getRuleByMerchant: 获取商家适用规则
  - 实现 getRuleByCategory: 获取品类适用规则
  - 规则优先级管理
- **Acceptance Criteria**: 分账规则管理功能完整
- **Test Requirements**:
  - `programmatic` TR-17.1: 规则 CRUD 正确
  - `programmatic` TR-17.2: 规则匹配正确

### Task 18: 分账计算器
- **Priority**: P0
- **Depends On**: Task 17
- **Description**:
  - 创建 DistributionCalculator 工具类
  - 实现 calculateDistribution: 计算分账金额
  - 平台抽佣计算
  - 商家结算计算
  - 其他参与方计算
  - 手续费计算
  - 精度处理 (四舍五入)
- **Acceptance Criteria**: 分账计算准确
- **Test Requirements**:
  - `programmatic` TR-18.1: 计算结果正确
  - `programmatic` TR-18.2: 精度处理正确

### Task 19: 分账执行服务
- **Priority**: P0
- **Depends On**: Task 18
- **Description**:
  - 创建 DistributionExecutionService 接口和实现类
  - 实现 executeDistribution: 执行分账
  - 分账记录创建
  - 平台账户入账
  - 商家账户入账
  - 其他方入账
  - 分账失败处理
- **Acceptance Criteria**: 分账执行正确
- **Test Requirements**:
  - `programmatic` TR-19.1: 分账成功
  - `programmatic` TR-19.2: 各方账户余额正确

### Task 20: 分账查询服务
- **Priority**: P1
- **Depends On**: Task 19
- **Description**:
  - 实现 getDistributionRecord: 查询分账记录
  - 实现 getDistributionByOrder: 按订单查询分账
  - 实现 getDistributionByMerchant: 按商家查询分账
  - 实现 getDistributionStats: 分账统计
  - 支持分页、筛选
- **Acceptance Criteria**: 分账查询功能完整
- **Test Requirements**:
  - `programmatic` TR-20.1: 查询结果正确
  - `programmatic` TR-20.2: 统计数据准确

## 阶段 5: 退款仲裁中心（1.5 周）

### Task 21: 退款申请服务
- **Priority**: P0
- **Depends On**: Task 6
- **Description**:
  - 创建 RefundApplicationService 接口和实现类
  - 实现 createRefundApplication: 创建退款申请
  - 实现 getRefundApplication: 查询退款申请
  - 实现 getRefundApplications: 退款申请列表
  - 退款类型验证 (全额/部分)
  - 退款金额计算
  - 证据上传支持
- **Acceptance Criteria**: 退款申请功能完整
- **Test Requirements**:
  - `programmatic` TR-21.1: 申请创建成功
  - `programmatic` TR-21.2: 退款金额正确

### Task 22: 自动退款审核
- **Priority**: P0
- **Depends On**: Task 21
- **Description**:
  - 实现 autoReviewRefund: 自动审核退款
  - 配置自动审核规则
    - 未发货订单自动通过
    - 7 天无理由订单自动通过
    - 信用良好用户自动通过
  - 规则匹配引擎
  - 自动审核执行
  - 审核结果通知
- **Acceptance Criteria**: 自动审核功能正确
- **Test Requirements**:
  - `programmatic` TR-22.1: 符合规则自动通过
  - `programmatic` TR-22.2: 不符合规则转人工

### Task 23: 人工仲裁服务
- **Priority**: P0
- **Depends On**: Task 22
- **Description**:
  - 实现 manualReviewRefund: 人工审核退款
  - 实现 assignArbitrator: 分配仲裁员
  - 实现 submitEvidence: 提交证据
  - 实现 submitDecision: 提交仲裁决定
  - 仲裁流程管理
  - 仲裁结果通知双方
- **Acceptance Criteria**: 人工仲裁功能完整
- **Test Requirements**:
  - `programmatic` TR-23.1: 仲裁流程正确
  - `programmatic` TR-23.2: 结果通知成功

### Task 24: 退款执行服务
- **Priority**: P0
- **Depends On**: Task 23
- **Description**:
  - 实现 executeRefund: 执行退款
  - 原路退回支付金额
  - 托管资金处理
  - 退款流水记录
  - 订单状态更新
  - 退款成功通知
- **Acceptance Criteria**: 退款执行正确
- **Test Requirements**:
  - `programmatic` TR-24.1: 退款成功
  - `programmatic` TR-24.2: 资金流向正确

### Task 25: 退款查询与统计
- **Priority**: P1
- **Depends On**: Task 24
- **Description**:
  - 实现 getRefundStats: 退款统计
  - 实现 getRefundTrend: 退款趋势
  - 实现 getRefundReasons: 退款原因分析
  - 支持按时间、商家、原因等维度统计
- **Acceptance Criteria**: 退款统计功能完整
- **Test Requirements**:
  - `programmatic` TR-25.1: 统计数据准确
  - `programmatic` TR-25.2: 图表数据正确

## 阶段 6: 发票管理模块（1 周）

### Task 26: 发票申请服务
- **Priority**: P0
- **Depends On**: Task 6
- **Description**:
  - 创建 InvoiceApplicationService 接口和实现类
  - 实现 createInvoiceApplication: 创建发票申请
  - 实现 getInvoiceApplication: 查询发票申请
  - 实现 getInvoiceApplications: 发票申请列表
  - 发票抬头验证
  - 税号验证
  - 发票类型管理
- **Acceptance Criteria**: 发票申请功能完整
- **Test Requirements**:
  - `programmatic` TR-26.1: 申请创建成功
  - `programmatic` TR-26.2: 信息验证正确

### Task 27: 发票审核服务
- **Priority**: P0
- **Depends On**: Task 26
- **Description**:
  - 实现 reviewInvoiceApplication: 审核发票申请
  - 实现 approveInvoice: 批准发票申请
  - 实现 rejectInvoice: 拒绝发票申请
  - 审核流程管理
  - 审核结果通知
- **Acceptance Criteria**: 发票审核功能完整
- **Test Requirements**:
  - `programmatic` TR-27.1: 审核流程正确
  - `programmatic` TR-27.2: 结果通知成功

### Task 28: 发票开具服务
- **Priority**: P0
- **Depends On**: Task 27
- **Description**:
  - 创建 InvoiceIssuingService 接口和实现类
  - 实现 issueInvoice: 开具发票
  - 对接税务系统 (模拟或真实)
  - 生成发票代码和号码
  - 生成发票 PDF
  - 发票数据保存
- **Acceptance Criteria**: 发票开具功能完整
- **Test Requirements**:
  - `programmatic` TR-28.1: 发票开具成功
  - `programmatic` TR-28.2: PDF 生成正确

### Task 29: 发票发送与下载
- **Priority**: P1
- **Depends On**: Task 28
- **Description**:
  - 实现 sendInvoice: 发送发票
  - 邮件发送发票
  - 短信发送下载链接
  - 实现 downloadInvoice: 下载发票
  - PDF 文件下载
  - 下载记录
- **Acceptance Criteria**: 发票发送和下载功能完整
- **Test Requirements**:
  - `programmatic` TR-29.1: 发送成功
  - `programmatic` TR-29.2: 下载成功

### Task 30: 发票查询与统计
- **Priority**: P1
- **Depends On**: Task 29
- **Description**:
  - 实现 getInvoice: 查询发票
  - 实现 getInvoices: 发票列表
  - 实现 getInvoiceStats: 发票统计
  - 支持按时间、类型、金额统计
- **Acceptance Criteria**: 发票查询统计功能完整
- **Test Requirements**:
  - `programmatic` TR-30.1: 查询结果正确
  - `programmatic` TR-30.2: 统计数据准确

## 阶段 7: API 控制器层（1 周）

### Task 31: 订单 API 控制器
- **Priority**: P0
- **Depends On**: Task 9-12
- **Description**:
  - 创建 OrderUnifiedController
  - 实现 API 接口:
    - POST /api/order-hub/orders - 创建订单
    - GET /api/order-hub/orders/{id} - 查询订单详情
    - GET /api/order-hub/orders - 订单列表
    - PUT /api/order-hub/orders/{id} - 修改订单
    - DELETE /api/order-hub/orders/{id} - 取消订单
    - POST /api/order-hub/orders/{id}/pay - 支付订单
    - POST /api/order-hub/orders/{id}/confirm - 确认收货/完成
- **Acceptance Criteria**: 所有 API 接口实现完成
- **Test Requirements**:
  - `programmatic` TR-31.1: API 返回 ApiResponse 格式
  - `programmatic` TR-31.2: 权限验证正确

### Task 32: 托管 API 控制器
- **Priority**: P0
- **Depends On**: Task 13-16
- **Description**:
  - 创建 EscrowAccountController
  - 实现 API 接口:
    - GET /api/order-hub/escrow/account - 查询托管账户
    - GET /api/order-hub/escrow/transactions - 查询流水
    - POST /api/order-hub/escrow/freeze - 冻结资金
    - POST /api/order-hub/escrow/unfreeze - 解冻资金
- **Acceptance Criteria**: 所有 API 接口实现完成
- **Test Requirements**:
  - `programmatic` TR-32.1: API 接口完整
  - `programmatic` TR-32.2: 权限验证正确

### Task 33: 分账 API 控制器
- **Priority**: P0
- **Depends On**: Task 17-20
- **Description**:
  - 创建 DistributionController
  - 实现 API 接口:
    - GET /api/order-hub/distribution/rules - 分账规则列表
    - POST /api/order-hub/distribution/rules - 创建分账规则
    - GET /api/order-hub/distribution/records - 分账记录
    - GET /api/order-hub/distribution/stats - 分账统计
- **Acceptance Criteria**: 所有 API 接口实现完成
- **Test Requirements**:
  - `programmatic` TR-33.1: API 接口完整
  - `programmatic` TR-33.2: 权限验证正确

### Task 34: 退款 API 控制器
- **Priority**: P0
- **Depends On**: Task 21-25
- **Description**:
  - 创建 RefundController
  - 实现 API 接口:
    - POST /api/order-hub/refunds - 申请退款
    - GET /api/order-hub/refunds/{id} - 查询退款详情
    - GET /api/order-hub/refunds - 退款列表
    - POST /api/order-hub/refunds/{id}/review - 审核退款
    - POST /api/order-hub/refunds/{id}/execute - 执行退款
    - GET /api/order-hub/refunds/stats - 退款统计
- **Acceptance Criteria**: 所有 API 接口实现完成
- **Test Requirements**:
  - `programmatic` TR-34.1: API 接口完整
  - `programmatic` TR-34.2: 权限验证正确

### Task 35: 发票 API 控制器
- **Priority**: P0
- **Depends On**: Task 26-30
- **Description**:
  - 创建 InvoiceController
  - 实现 API 接口:
    - POST /api/order-hub/invoices/applications - 申请发票
    - GET /api/order-hub/invoices/applications - 发票申请列表
    - POST /api/order-hub/invoices/applications/{id}/review - 审核发票申请
    - POST /api/order-hub/invoices/{id}/issue - 开具发票
    - GET /api/order-hub/invoices/{id}/download - 下载发票
    - GET /api/order-hub/invoices - 发票列表
    - GET /api/order-hub/invoices/stats - 发票统计
- **Acceptance Criteria**: 所有 API 接口实现完成
- **Test Requirements**:
  - `programmatic` TR-35.1: API 接口完整
  - `programmatic` TR-35.2: 权限验证正确

## 阶段 8: 前端开发（2 周）

### Task 36: 订单管理前端 - 用户端
- **Priority**: P0
- **Depends On**: Task 31
- **Description**:
  - 创建 petshop-vue/src/views/user/orders/ 目录
  - 创建页面组件:
    - index.vue - 订单列表页
    - detail.vue - 订单详情页
    - create.vue - 创建订单页
    - preview.vue - 订单预览页
  - 创建 API 调用模块 order.js
  - 添加路由配置
- **Acceptance Criteria**: 所有页面功能完整
- **Test Requirements**:
  - `programmatic` TR-36.1: 页面功能正常
  - `programmatic` TR-36.2: API 调用正确

### Task 37: 订单管理前端 - 商家端
- **Priority**: P0
- **Depends On**: Task 31
- **Description**:
  - 创建 petshop-vue/src/views/merchant/orders/ 目录
  - 创建页面组件:
    - index.vue - 订单列表页
    - detail.vue - 订单详情页
    - confirm.vue - 确认发货/服务完成页
  - 创建 API 调用模块 order.js
  - 添加路由配置
- **Acceptance Criteria**: 所有页面功能完整
- **Test Requirements**:
  - `programmatic` TR-37.1: 页面功能正常
  - `programmatic` TR-37.2: 商家操作正确

### Task 38: 退款管理前端 - 用户端
- **Priority**: P0
- **Depends On**: Task 34
- **Description**:
  - 创建 petshop-vue/src/views/user/refunds/ 目录
  - 创建页面组件:
    - apply.vue - 申请退款页
    - list.vue - 退款列表页
    - detail.vue - 退款详情页
  - 创建 API 调用模块 refund.js
  - 添加路由配置
- **Acceptance Criteria**: 所有页面功能完整
- **Test Requirements**:
  - `programmatic` TR-38.1: 页面功能正常
  - `programmatic` TR-38.2: 退款流程正确

### Task 39: 退款管理前端 - 商家/平台端
- **Priority**: P0
- **Depends On**: Task 34
- **Description**:
  - 创建 petshop-vue/src/views/merchant/refunds/ 目录
  - 创建页面组件:
    - list.vue - 退款列表页
    - review.vue - 审核退款页
    - detail.vue - 退款详情页
  - 创建 API 调用模块 refund.js
  - 添加路由配置
- **Acceptance Criteria**: 所有页面功能完整
- **Test Requirements**:
  - `programmatic` TR-39.1: 页面功能正常
  - `programmatic` TR-39.2: 审核流程正确

### Task 40: 发票管理前端 - 用户端
- **Priority**: P0
- **Depends On**: Task 35
- **Description**:
  - 创建 petshop-vue/src/views/user/invoices/ 目录
  - 创建页面组件:
    - apply.vue - 申请发票页
    - list.vue - 发票列表页
    - detail.vue - 发票详情页
    - download.vue - 下载发票页
  - 创建 API 调用模块 invoice.js
  - 添加路由配置
- **Acceptance Criteria**: 所有页面功能完整
- **Test Requirements**:
  - `programmatic` TR-40.1: 页面功能正常
  - `programmatic` TR-40.2: 发票流程正确

### Task 41: 发票管理前端 - 平台端
- **Priority**: P0
- **Depends On**: Task 35
- **Description**:
  - 创建 petshop-vue/src/views/admin/invoices/ 目录
  - 创建页面组件:
    - applications.vue - 发票申请审核页
    - list.vue - 发票列表页
    - issue.vue - 开具发票页
    - stats.vue - 发票统计页
  - 创建 API 调用模块 invoice.js
  - 添加路由配置
- **Acceptance Criteria**: 所有页面功能完整
- **Test Requirements**:
  - `programmatic` TR-41.1: 页面功能正常
  - `programmatic` TR-41.2: 审核流程正确

### Task 42: 分账管理前端 - 平台端
- **Priority**: P1
- **Depends On**: Task 33
- **Description**:
  - 创建 petshop-vue/src/views/admin/distribution/ 目录
  - 创建页面组件:
    - rules.vue - 分账规则管理页
    - records.vue - 分账记录页
    - stats.vue - 分账统计页
  - 创建 API 调用模块 distribution.js
  - 添加路由配置
- **Acceptance Criteria**: 所有页面功能完整
- **Test Requirements**:
  - `programmatic` TR-42.1: 页面功能正常
  - `programmatic` TR-42.2: 规则配置正确

## 阶段 9: 集成测试与文档（1 周）

### Task 43: 单元测试
- **Priority**: P0
- **Depends On**: Task 9-35
- **Description**:
  - 编写 OrderUnifiedService 单元测试
  - 编写 EscrowAccountService 单元测试
  - 编写 DistributionService 单元测试
  - 编写 RefundApplicationService 单元测试
  - 编写 InvoiceApplicationService 单元测试
  - 测试覆盖率>80%
- **Acceptance Criteria**: 所有测试通过
- **Test Requirements**:
  - `programmatic` TR-43.1: 测试覆盖率>80%
  - `programmatic` TR-43.2: 测试用例完整

### Task 44: 集成测试
- **Priority**: P0
- **Depends On**: Task 43
- **Description**:
  - 订单创建→支付→完成→分账全流程测试
  - 退款申请→审核→执行全流程测试
  - 发票申请→审核→开具→发送全流程测试
  - 与现有系统 (PaymentService, AppointmentService, ProductOrderService) 集成测试
- **Acceptance Criteria**: 所有集成测试通过
- **Test Requirements**:
  - `programmatic` TR-44.1: 端到端测试通过
  - `programmatic` TR-44.2: 集成无问题

### Task 45: API 文档编写
- **Priority**: P1
- **Depends On**: Task 31-35
- **Description**:
  - 使用 Swagger 注解完善 API 文档
  - 编写 API 使用说明
  - 提供请求示例和响应示例
  - 生成完整的 Swagger UI
- **Acceptance Criteria**: API 文档完整
- **Test Requirements**:
  - `programmatic` TR-45.1: Swagger UI 可访问
  - `programmatic` TR-45.2: 文档完整清晰

### Task 46: 用户使用手册
- **Priority**: P1
- **Depends On**: Task 36-42
- **Description**:
  - 编写用户订单操作手册
  - 编写商家订单操作手册
  - 编写退款操作手册
  - 编写发票操作手册
  - 编写平台管理手册
- **Acceptance Criteria**: 使用手册完整
- **Test Requirements**:
  - `programmatic` TR-46.1: 手册完整清晰
  - `programmatic` TR-46.2: 步骤可执行

### Task 47: 部署文档编写
- **Priority**: P1
- **Depends On**: All Tasks
- **Description**:
  - 编写数据库迁移步骤
  - 编写后端部署步骤
  - 编写前端部署步骤
  - 编写配置说明
  - 编写常见问题 FAQ
- **Acceptance Criteria**: 部署文档完整
- **Test Requirements**:
  - `programmatic` TR-47.1: 部署步骤可执行
  - `programmatic` TR-47.2: 配置说明清晰

## 阶段 10: 系统测试与验收（0.5 周）

### Task 48: 性能测试
- **Priority**: P0
- **Depends On**: Task 44
- **Description**:
  - 订单创建性能测试
  - 支付并发测试
  - 分账批量处理测试
  - 数据库查询性能测试
  - API 响应时间测试
- **Acceptance Criteria**: 性能达标
- **Test Requirements**:
  - `programmatic` TR-48.1: API 响应<500ms
  - `programmatic` TR-48.2: 支持并发 1000+

### Task 49: 安全测试
- **Priority**: P0
- **Depends On**: Task 44
- **Description**:
  - SQL 注入测试
  - XSS 攻击测试
  - 权限绕过测试
  - 支付安全测试
  - 数据泄露测试
- **Acceptance Criteria**: 所有安全测试通过
- **Test Requirements**:
  - `programmatic` TR-49.1: 无安全漏洞
  - `programmatic` TR-49.2: 支付安全

### Task 50: 用户验收测试
- **Priority**: P0
- **Depends On**: Task 48, Task 49
- **Description**:
  - 用户体验测试
  - 功能完整性测试
  - 业务流程测试
  - 边界条件测试
  - 异常场景测试
- **Acceptance Criteria**: 所有验收测试通过
- **Test Requirements**:
  - `programmatic` TR-50.1: 用户体验良好
  - `programmatic` TR-50.2: 功能完整

# Task Dependencies

## 阶段依赖
- 阶段 2 depends on 阶段 1
- 阶段 3 depends on 阶段 2
- 阶段 4 depends on 阶段 3
- 阶段 5 depends on 阶段 3
- 阶段 6 depends on 阶段 2
- 阶段 7 depends on 阶段 2-6
- 阶段 8 depends on 阶段 7
- 阶段 9 depends on 阶段 7-8
- 阶段 10 depends on 阶段 9

## 关键任务依赖
- Task 1 depends on None
- Task 2 depends on Task 1
- Task 3 depends on Task 2
- Task 4 depends on Task 3
- Task 5 depends on Task 4
- Task 6 depends on Task 4
- Task 7 depends on Task 3
- Task 8 depends on Task 7
- Task 9 depends on Task 6, Task 8
- Task 10 depends on Task 9
- Task 11 depends on Task 9
- Task 12 depends on Task 11
- Task 13 depends on Task 6
- Task 14 depends on Task 13, PaymentService
- Task 15 depends on Task 14
- Task 16 depends on Task 13
- Task 17 depends on Task 6
- Task 18 depends on Task 17
- Task 19 depends on Task 18
- Task 20 depends on Task 19
- Task 21 depends on Task 6
- Task 22 depends on Task 21
- Task 23 depends on Task 22
- Task 24 depends on Task 23
- Task 25 depends on Task 24
- Task 26 depends on Task 6
- Task 27 depends on Task 26
- Task 28 depends on Task 27
- Task 29 depends on Task 28
- Task 30 depends on Task 29
- Task 31 depends on Task 9-12
- Task 32 depends on Task 13-16
- Task 33 depends on Task 17-20
- Task 34 depends on Task 21-25
- Task 35 depends on Task 26-30
- Task 36 depends on Task 31
- Task 37 depends on Task 31
- Task 38 depends on Task 34
- Task 39 depends on Task 34
- Task 40 depends on Task 35
- Task 41 depends on Task 35
- Task 42 depends on Task 33
- Task 43 depends on Task 9-35
- Task 44 depends on Task 43
- Task 45 depends on Task 31-35
- Task 46 depends on Task 36-42
- Task 47 depends on All Tasks
- Task 48 depends on Task 44
- Task 49 depends on Task 44
- Task 50 depends on Task 48, Task 49

# 开发优先级

## P0 (最高优先级)
- Task 1-12: 基础架构与订单服务
- Task 13-16: 担保交易
- Task 17-20: 分账引擎
- Task 21-25: 退款仲裁
- Task 26-30: 发票管理
- Task 31-35: API 控制器
- Task 36-41: 前端核心功能
- Task 43-44: 测试
- Task 48-50: 系统测试

## P1 (高优先级)
- Task 15: 担保周期管理 (定时任务)
- Task 20: 分账查询服务
- Task 25: 退款统计
- Task 30: 发票统计
- Task 42: 分账管理前端
- Task 45-47: 文档

# 时间节点

## 里程碑 1: 数据库与基础架构完成 (第 1.5 周末)
- Task 1-8 完成
- 数据库表创建成功
- 实体类、DTO、枚举类完成
- 订单号生成器完成

## 里程碑 2: 订单服务完成 (第 3.5 周末)
- Task 9-12 完成
- 订单创建、查询、状态机完成
- Mapper 层完成

## 里程碑 3: 担保交易与分账完成 (第 5 周末)
- Task 13-20 完成
- 托管账户功能完成
- 分账引擎完成
- 支付集成完成

## 里程碑 4: 退款与发票完成 (第 6.5 周末)
- Task 21-30 完成
- 退款仲裁功能完成
- 发票管理功能完成

## 里程碑 5: API 与前端完成 (第 7.5 周末)
- Task 31-42 完成
- 所有 API 接口完成
- 前端页面完成

## 里程碑 6: 测试与文档完成 (第 8.5 周末)
- Task 43-50 完成
- 所有测试通过
- 文档完整
- 系统可部署

# 交付标准

## 代码质量
- 遵循项目编码规范
- 代码注释完整
- 无严重 code smell
- 单元测试覆盖率>80%

## 功能完整性
- 所有需求功能实现
- API 接口完整
- 前端页面可用
- 数据流转正确

## 性能指标
- API 响应时间<500ms
- 支持并发用户 1000+
- 数据库查询优化
- 页面加载时间<2 秒

## 安全性
- 通过 SQL 注入测试
- 通过 XSS 攻击测试
- 通过权限绕过测试
- 支付安全无漏洞
- 敏感数据加密

## 文档完整性
- API 文档完整 (Swagger)
- 数据库设计文档完整
- 用户使用手册完整
- 部署文档完整
- FAQ 完整
