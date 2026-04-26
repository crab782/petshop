# 平台端 ERP 系统开发检查清单

## Phase 1: 数据库设计与实现

### 1.1 店铺管理相关表
- [ ] shop_audit 表创建成功，包含所有必需字段
- [ ] shop_qualification 表创建成功，包含所有必需字段
- [ ] shop_level 表创建成功，包含所有必需字段
- [ ] shop_violation 表创建成功，包含所有必需字段
- [ ] shop_closure 表创建成功，包含所有必需字段
- [ ] 所有表索引创建成功
- [ ] 外键约束配置正确

### 1.2 商品管控相关表
- [ ] product_audit 表创建成功
- [ ] product_category 表创建成功
- [ ] product_quality 表创建成功
- [ ] product_price_monitor 表创建成功
- [ ] 所有表索引创建成功

### 1.3 供应链管理相关表
- [ ] supplier 表创建成功
- [ ] purchase_order 表创建成功
- [ ] logistics_provider 表创建成功
- [ ] cold_chain_monitor 表创建成功
- [ ] 所有表索引创建成功

### 1.4 财务管理相关表
- [ ] platform_revenue 表创建成功
- [ ] commission_settlement 表创建成功
- [ ] deposit_management 表创建成功
- [ ] refund_management 表创建成功
- [ ] financial_statement 表创建成功
- [ ] 所有表索引创建成功

### 1.5 库存管理相关表
- [ ] inventory_summary 表创建成功
- [ ] inventory_warning 表创建成功
- [ ] inventory_transfer 表创建成功
- [ ] slow_moving_product 表创建成功
- [ ] expiring_product 表创建成功
- [ ] 所有表索引创建成功

### 1.6 数据库验证
- [ ] 所有表结构验证通过
- [ ] 测试数据插入成功
- [ ] 查询性能测试通过

## Phase 2: 后端实体类开发

### 2.1 店铺管理实体
- [ ] ShopAudit 实体类创建成功，注解正确
- [ ] ShopQualification 实体类创建成功
- [ ] ShopLevel 实体类创建成功
- [ ] ShopViolation 实体类创建成功
- [ ] ShopClosure 实体类创建成功
- [ ] 所有实体类编译通过

### 2.2 商品管控实体
- [ ] ProductAudit 实体类创建成功
- [ ] ProductCategory 实体类创建成功
- [ ] ProductQuality 实体类创建成功
- [ ] ProductPriceMonitor 实体类创建成功

### 2.3 供应链实体
- [ ] Supplier 实体类创建成功
- [ ] PurchaseOrder 实体类创建成功
- [ ] LogisticsProvider 实体类创建成功
- [ ] ColdChainMonitor 实体类创建成功

### 2.4 财务实体
- [ ] PlatformRevenue 实体类创建成功
- [ ] CommissionSettlement 实体类创建成功
- [ ] DepositManagement 实体类创建成功
- [ ] RefundManagement 实体类创建成功
- [ ] FinancialStatement 实体类创建成功

### 2.5 库存实体
- [ ] InventorySummary 实体类创建成功
- [ ] InventoryWarning 实体类创建成功
- [ ] InventoryTransfer 实体类创建成功
- [ ] SlowMovingProduct 实体类创建成功
- [ ] ExpiringProduct 实体类创建成功

## Phase 3: 后端 Mapper 层开发

### 3.1 店铺管理 Mapper
- [ ] ShopAuditMapper 接口创建成功
- [ ] ShopQualificationMapper 接口创建成功
- [ ] ShopLevelMapper 接口创建成功
- [ ] ShopViolationMapper 接口创建成功
- [ ] ShopClosureMapper 接口创建成功
- [ ] 所有 Mapper 继承 BaseMapper

### 3.2 商品管控 Mapper
- [ ] ProductAuditMapper 接口创建成功
- [ ] ProductCategoryMapper 接口创建成功
- [ ] ProductQualityMapper 接口创建成功
- [ ] ProductPriceMonitorMapper 接口创建成功

### 3.3 供应链 Mapper
- [ ] SupplierMapper 接口创建成功
- [ ] PurchaseOrderMapper 接口创建成功
- [ ] LogisticsProviderMapper 接口创建成功
- [ ] ColdChainMonitorMapper 接口创建成功

### 3.4 财务 Mapper
- [ ] PlatformRevenueMapper 接口创建成功
- [ ] CommissionSettlementMapper 接口创建成功
- [ ] DepositManagementMapper 接口创建成功
- [ ] RefundManagementMapper 接口创建成功
- [ ] FinancialStatementMapper 接口创建成功

### 3.5 库存 Mapper
- [ ] InventorySummaryMapper 接口创建成功
- [ ] InventoryWarningMapper 接口创建成功
- [ ] InventoryTransferMapper 接口创建成功
- [ ] SlowMovingProductMapper 接口创建成功
- [ ] ExpiringProductMapper 接口创建成功

## Phase 4: 后端 DTO 层开发

### 4.1 店铺管理 DTO
- [ ] 店铺审核请求 DTO（ShopAuditRequest）
- [ ] 店铺审核响应 DTO（ShopAuditResponse）
- [ ] 店铺资质 DTO
- [ ] 店铺等级 DTO
- [ ] 店铺违规 DTO
- [ ] 店铺注销 DTO

### 4.2 商品管控 DTO
- [ ] 商品审核 DTO
- [ ] 商品分类 DTO
- [ ] 商品质量 DTO
- [ ] 商品价格监控 DTO

### 4.3 供应链 DTO
- [ ] 供应商管理 DTO
- [ ] 采购管理 DTO
- [ ] 物流管理 DTO
- [ ] 冷链监控 DTO

### 4.4 财务 DTO
- [ ] 营收统计 DTO
- [ ] 佣金结算 DTO
- [ ] 保证金管理 DTO
- [ ] 退款管理 DTO
- [ ] 财务报表 DTO

### 4.5 库存 DTO
- [ ] 库存汇总 DTO
- [ ] 库存预警 DTO
- [ ] 库存调拨 DTO
- [ ] 滞销品管理 DTO
- [ ] 临期商品管理 DTO

## Phase 5: 后端 Service 层开发

### 5.1 店铺管理服务
- [ ] ShopAuditService 接口和实现类创建成功
- [ ] ShopQualificationService 接口和实现类创建成功
- [ ] ShopLevelService 接口和实现类创建成功
- [ ] ShopViolationService 接口和实现类创建成功
- [ ] ShopClosureService 接口和实现类创建成功
- [ ] 所有 Service 继承 IService
- [ ] 所有 Service 方法实现正确

### 5.2 商品管控服务
- [ ] ProductAuditService 接口和实现类创建成功
- [ ] ProductCategoryService 接口和实现类创建成功
- [ ] ProductQualityService 接口和实现类创建成功
- [ ] ProductPriceMonitorService 接口和实现类创建成功

### 5.3 供应链服务
- [ ] SupplierService 接口和实现类创建成功
- [ ] PurchaseOrderService 接口和实现类创建成功
- [ ] LogisticsProviderService 接口和实现类创建成功
- [ ] ColdChainMonitorService 接口和实现类创建成功

### 5.4 财务服务
- [ ] PlatformRevenueService 接口和实现类创建成功
- [ ] CommissionSettlementService 接口和实现类创建成功
- [ ] DepositManagementService 接口和实现类创建成功
- [ ] RefundManagementService 接口和实现类创建成功
- [ ] FinancialStatementService 接口和实现类创建成功

### 5.5 库存服务
- [ ] InventorySummaryService 接口和实现类创建成功
- [ ] InventoryWarningService 接口和实现类创建成功
- [ ] InventoryTransferService 接口和实现类创建成功
- [ ] SlowMovingProductService 接口和实现类创建成功
- [ ] ExpiringProductService 接口和实现类创建成功

## Phase 6: 后端 Controller 层开发

### 6.1 店铺管理 Controller
- [ ] ShopAuditController 创建成功，所有接口实现
- [ ] ShopQualificationController 创建成功
- [ ] ShopLevelController 创建成功
- [ ] ShopViolationController 创建成功
- [ ] ShopClosureController 创建成功
- [ ] 所有 Controller 使用@RestController 注解
- [ ] 所有接口路径正确
- [ ] 所有接口参数验证正确

### 6.2 商品管控 Controller
- [ ] ProductAuditController 创建成功
- [ ] ProductCategoryController 创建成功
- [ ] ProductQualityController 创建成功
- [ ] ProductPriceMonitorController 创建成功

### 6.3 供应链 Controller
- [ ] SupplierController 创建成功
- [ ] PurchaseOrderController 创建成功
- [ ] LogisticsProviderController 创建成功
- [ ] ColdChainMonitorController 创建成功

### 6.4 财务 Controller
- [ ] PlatformRevenueController 创建成功
- [ ] CommissionSettlementController 创建成功
- [ ] DepositManagementController 创建成功
- [ ] RefundManagementController 创建成功
- [ ] FinancialStatementController 创建成功

### 6.5 库存 Controller
- [ ] InventorySummaryController 创建成功
- [ ] InventoryWarningController 创建成功
- [ ] InventoryTransferController 创建成功
- [ ] SlowMovingProductController 创建成功
- [ ] ExpiringProductController 创建成功

## Phase 7: 前端 API 模块开发

### 7.1 店铺管理 API
- [ ] shop.ts API 模块创建成功，包含所有接口
- [ ] shop-qualification.ts API 模块创建成功
- [ ] shop-level.ts API 模块创建成功
- [ ] shop-violation.ts API 模块创建成功
- [ ] shop-closure.ts API 模块创建成功

### 7.2 商品管控 API
- [ ] product-audit.ts API 模块创建成功
- [ ] product-category.ts API 模块创建成功
- [ ] product-quality.ts API 模块创建成功
- [ ] product-price.ts API 模块创建成功

### 7.3 供应链 API
- [ ] supplier.ts API 模块创建成功
- [ ] purchase.ts API 模块创建成功
- [ ] logistics.ts API 模块创建成功
- [ ] cold-chain.ts API 模块创建成功

### 7.4 财务 API
- [ ] finance-revenue.ts API 模块创建成功
- [ ] finance-commission.ts API 模块创建成功
- [ ] finance-deposit.ts API 模块创建成功
- [ ] finance-refund.ts API 模块创建成功
- [ ] finance-statement.ts API 模块创建成功

### 7.5 库存 API
- [ ] inventory-summary.ts API 模块创建成功
- [ ] inventory-warning.ts API 模块创建成功
- [ ] inventory-transfer.ts API 模块创建成功
- [ ] inventory-slow-moving.ts API 模块创建成功
- [ ] inventory-expiring.ts API 模块创建成功

## Phase 8: 前端布局调整

### 8.1 AdminLayout 调整
- [ ] AdminLayout.vue 找到并打开
- [ ] 左侧菜单添加"ERP 管理"一级菜单项
- [ ] 添加店铺管理子菜单（图标、标题、路由）
- [ ] 添加商品管控子菜单
- [ ] 添加供应链管理子菜单
- [ ] 添加财务管理子菜单
- [ ] 添加库存管理子菜单
- [ ] 菜单展开/收起功能正常
- [ ] 菜单高亮功能正常

## Phase 9: 前端页面开发 - 店铺管理

### 9.1 店铺审核页面
- [ ] admin/shop/audit/list.vue 创建成功
- [ ] 审核列表表格展示正确
- [ ] 状态筛选功能正常
- [ ] 搜索功能正常
- [ ] 审核详情弹窗正常
- [ ] 审核通过功能正常
- [ ] 审核拒绝功能正常
- [ ] 审核历史查看正常

### 9.2 店铺资质页面
- [ ] admin/shop/qualification/list.vue 创建成功
- [ ] 资质列表展示正确
- [ ] 资质详情弹窗正常
- [ ] 资质图片预览正常
- [ ] 到期提醒功能正常（红色高亮）

### 9.3 店铺等级页面
- [ ] admin/shop/level/list.vue 创建成功
- [ ] 等级列表展示正确
- [ ] 等级评定功能正常
- [ ] 等级升降级功能正常
- [ ] 等级权益配置正常

### 9.4 店铺违规页面
- [ ] admin/shop/violation/list.vue 创建成功
- [ ] 违规列表展示正确
- [ ] 创建违规记录功能正常
- [ ] 处罚执行功能正常
- [ ] 申诉处理功能正常

### 9.5 店铺注销页面
- [ ] admin/shop/closure/list.vue 创建成功
- [ ] 注销列表展示正确
- [ ] 注销详情查看正常
- [ ] 注销审核功能正常
- [ ] 清算管理功能正常

### 9.6 店铺数据监控页面
- [ ] admin/shop/monitor/dashboard.vue 创建成功
- [ ] 监控仪表盘展示正确（图表）
- [ ] 实时数据展示正常
- [ ] 异常预警展示正常
- [ ] 数据报表导出功能正常

## Phase 10: 前端页面开发 - 商品管控

### 10.1 商品审核页面
- [ ] admin/product/audit/list.vue 创建成功
- [ ] 待审核列表展示正确
- [ ] 审核通过功能正常
- [ ] 审核拒绝功能正常

### 10.2 商品分类页面
- [ ] admin/product/category/list.vue 创建成功
- [ ] 分类树形结构展示正确
- [ ] 分类新增功能正常
- [ ] 分类编辑功能正常
- [ ] 分类删除功能正常
- [ ] 分类排序功能正常

### 10.3 商品质量页面
- [ ] admin/product/quality/list.vue 创建成功
- [ ] 质量列表展示正确
- [ ] 质检记录功能正常
- [ ] 质量问题处理功能正常

### 10.4 价格监控页面
- [ ] admin/product/price/list.vue 创建成功
- [ ] 价格列表展示正确
- [ ] 价格异常商品高亮显示
- [ ] 价格趋势图表正常
- [ ] 价格干预功能正常

### 10.5 库存监控页面
- [ ] admin/product/inventory/summary.vue 创建成功
- [ ] 库存汇总表格展示正确
- [ ] 库存预警列表展示正常
- [ ] 库存分布地图展示正常

## Phase 11: 前端页面开发 - 供应链管理

### 11.1 供应商管理页面
- [ ] admin/supplier/list.vue 创建成功
- [ ] 供应商列表展示正确
- [ ] 供应商详情查看正常
- [ ] 供应商评价功能正常
- [ ] 黑名单管理功能正常

### 11.2 采购管理页面
- [ ] admin/purchase/order/list.vue 创建成功
- [ ] 采购订单列表展示正确
- [ ] 订单详情查看正常
- [ ] 采购进度跟踪正常
- [ ] 采购统计图表正常

### 11.3 物流管理页面
- [ ] admin/logistics/provider/list.vue 创建成功
- [ ] 物流商列表展示正确
- [ ] 物流订单跟踪正常
- [ ] 物流时效统计正常

### 11.4 冷链监控页面
- [ ] admin/cold-chain/monitor/list.vue 创建成功
- [ ] 冷链监控列表展示正确
- [ ] 温度实时监控图表正常
- [ ] 温度报警展示正常
- [ ] 冷链追溯功能正常

## Phase 12: 前端页面开发 - 财务管理

### 12.1 营收统计页面
- [ ] admin/finance/revenue/dashboard.vue 创建成功
- [ ] 营收仪表盘展示正确（卡片）
- [ ] 营收趋势图表正常（折线图）
- [ ] 营收来源分析正常（饼图）
- [ ] 数据导出功能正常

### 12.2 佣金结算页面
- [ ] admin/finance/commission/list.vue 创建成功
- [ ] 佣金结算列表展示正确
- [ ] 佣金计算功能正常
- [ ] 结算单生成功能正常

### 12.3 保证金管理页面
- [ ] admin/finance/deposit/list.vue 创建成功
- [ ] 保证金列表展示正确
- [ ] 保证金退还功能正常
- [ ] 保证金扣除功能正常

### 12.4 退款管理页面
- [ ] admin/finance/refund/list.vue 创建成功
- [ ] 退款列表展示正确
- [ ] 退款审核功能正常
- [ ] 退款统计图表正常

### 12.5 财务报表页面
- [ ] admin/finance/statement/list.vue 创建成功
- [ ] 财务报表列表展示正确
- [ ] 报表生成功能正常
- [ ] 报表查看功能正常
- [ ] 报表导出功能正常

### 12.6 对账管理页面
- [ ] admin/finance/reconciliation/list.vue 创建成功
- [ ] 对账单列表展示正确
- [ ] 对账单生成功能正常
- [ ] 对账确认功能正常

## Phase 13: 前端页面开发 - 库存管理

### 13.1 库存汇总页面
- [ ] admin/inventory/summary/dashboard.vue 创建成功
- [ ] 库存仪表盘展示正确
- [ ] 库存汇总表格展示正确
- [ ] 库存分布地图展示正常

### 13.2 库存预警页面
- [ ] admin/inventory/warning/list.vue 创建成功
- [ ] 库存预警列表展示正确
- [ ] 预警处理功能正常
- [ ] 预警统计图表正常

### 13.3 库存调拨页面
- [ ] admin/inventory/transfer/list.vue 创建成功
- [ ] 库存调拨列表展示正确
- [ ] 调拨申请功能正常
- [ ] 调拨审核功能正常

### 13.4 滞销品管理页面
- [ ] admin/inventory/slow-moving/list.vue 创建成功
- [ ] 滞销品列表展示正确
- [ ] 滞销品促销功能正常
- [ ] 滞销品清仓功能正常

### 13.5 临期商品管理页面
- [ ] admin/inventory/expiring/list.vue 创建成功
- [ ] 临期商品列表展示正确
- [ ] 临期预警功能正常
- [ ] 临期促销功能正常

## Phase 14: 测试与优化

### 14.1 后端测试
- [ ] 所有店铺管理 API 单元测试通过
- [ ] 所有商品管控 API 单元测试通过
- [ ] 所有供应链 API 单元测试通过
- [ ] 所有财务 API 单元测试通过
- [ ] 所有库存 API 单元测试通过
- [ ] 代码覆盖率达标

### 14.2 前端测试
- [ ] 所有页面路由正常
- [ ] 所有表单提交正常
- [ ] 所有数据展示正常
- [ ] 所有交互功能正常
- [ ] 页面响应速度正常

### 14.3 集成测试
- [ ] 前后端联调测试通过
- [ ] 性能测试通过（页面加载<2s）
- [ ] 兼容性测试通过（主流浏览器）
- [ ] 压力测试通过

### 14.4 优化上线
- [ ] 代码审查通过
- [ ] 性能优化完成
- [ ] 部署上线成功
- [ ] 生产环境验证通过
