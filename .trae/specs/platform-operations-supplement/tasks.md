# 平台端核心运营功能补充 - 任务清单

## Phase 1: 数据库设计和迁移

### [x] Task 1: 创建数据库迁移脚本
- [x] Task 1.1: 创建推广渠道表（platform_marketing_channel）
- [x] Task 1.2: 创建拼团活动表（platform_group_buying）
- [x] Task 1.3: 创建秒杀活动表（platform_flash_sale）
- [x] Task 1.4: 创建分销管理表（platform_distribution）
- [x] Task 1.5: 创建隐私配置表（platform_privacy_config）
- [x] Task 1.6: 创建合规政策表（platform_compliance_policy）
- [x] Task 1.7: 创建资质审核表（platform_qualification_audit）
- [x] Task 1.8: 创建服务纠纷表（platform_service_dispute）
- [x] Task 1.9: 创建满意度调查表（platform_satisfaction_survey）
- [x] Task 1.10: 执行数据库迁移并验证

## Phase 2: 后端 Entity 和 Mapper 层（并行执行）

### [x] Task 2: 营销运营 Entity 和 Mapper
- [x] Task 2.1: 创建 MarketingChannel 实体和 Mapper
- [x] Task 2.2: 创建 GroupBuying 实体和 Mapper
- [x] Task 2.3: 创建 FlashSale 实体和 Mapper
- [x] Task 2.4: 创建 Distribution 实体和 Mapper

### [x] Task 3: 合规运营 Entity 和 Mapper
- [x] Task 3.1: 创建 PrivacyConfig 实体和 Mapper
- [x] Task 3.2: 创建 CompliancePolicy 实体和 Mapper
- [x] Task 3.3: 创建 QualificationAudit 实体和 Mapper

### [x] Task 4: 服务运营 Entity 和 Mapper
- [x] Task 4.1: 创建 ServiceDispute 实体和 Mapper（如已存在则跳过）

### [x] Task 5: 店铺运营 Entity 和 Mapper
- [x] Task 5.1: 创建 ShopQualification 实体和 Mapper（如已存在则跳过）
- [x] Task 5.2: 创建 ShopClosure 实体和 Mapper（如已存在则跳过）

### [x] Task 6: 用户运营 Entity 和 Mapper
- [x] Task 6.1: 创建 SatisfactionSurvey 实体和 Mapper（如已存在则跳过）

## Phase 3: 后端 Service 层（并行执行）

### [x] Task 7: 营销运营 Service
- [x] Task 7.1: 创建 MarketingChannelService 接口和实现
- [x] Task 7.2: 创建 GroupBuyingService 接口和实现
- [x] Task 7.3: 创建 FlashSaleService 接口和实现
- [x] Task 7.4: 创建 DistributionService 接口和实现

### [x] Task 8: 合规运营 Service
- [x] Task 8.1: 创建 PrivacyConfigService 接口和实现
- [x] Task 8.2: 创建 CompliancePolicyService 接口和实现
- [x] Task 8.3: 创建 QualificationAuditService 接口和实现

### [x] Task 9: 服务运营 Service
- [x] Task 9.1: 创建 ServiceDisputeService 接口和实现（如已存在则增强）

### [x] Task 10: 店铺运营 Service
- [x] Task 10.1: 创建 ShopQualificationService 接口和实现（如已存在则增强）
- [x] Task 10.2: 创建 ShopClosureService 接口和实现（如已存在则增强）
- [x] Task 10.3: 创建 MerchantStatsService 接口和实现（商家统计）

### [x] Task 11: 用户运营 Service
- [x] Task 11.1: 创建 SatisfactionSurveyService 接口和实现（如已存在则增强）
- [x] Task 11.2: 创建 DataExportService 接口和实现（数据导出）

## Phase 4: 后端 Controller 层（并行执行）

### [x] Task 12: 营销运营 Controller
- [x] Task 12.1: 创建 MarketingChannelController
- [x] Task 12.2: 创建 GroupBuyingController
- [x] Task 12.3: 创建 FlashSaleController
- [x] Task 12.4: 创建 DistributionController

### [x] Task 13: 合规运营 Controller
- [x] Task 13.1: 创建 PrivacyConfigController
- [x] Task 13.2: 创建 CompliancePolicyController
- [x] Task 13.3: 创建 QualificationAuditController

### [x] Task 14: 服务运营 Controller
- [x] Task 14.1: 创建 ServiceDisputeController（如已存在则增强）

### [x] Task 15: 店铺运营 Controller
- [x] Task 15.1: 创建 ShopQualificationController（如已存在则增强）
- [x] Task 15.2: 创建 ShopClosureController（如已存在则增强）
- [x] Task 15.3: 创建 MerchantStatsController（商家统计 API）

### [x] Task 16: 用户运营 Controller
- [x] Task 16.1: 创建 SatisfactionSurveyController（如已存在则增强）
- [x] Task 16.2: 创建 DataExportController（数据导出）

## Phase 5: 后端 DTO 层（并行执行）

### [x] Task 17: 创建 DTO 类
- [x] Task 17.1: 创建营销运营 DTO（12 个）- 已存在
- [x] Task 17.2: 创建合规运营 DTO（6 个）- 已存在
- [x] Task 17.3: 创建服务运营 DTO（4 个）- 已存在
- [x] Task 17.4: 创建店铺运营 DTO（6 个）- 已存在
- [x] Task 17.5: 创建用户运营 DTO（6 个）- 已存在

## Phase 6: 前端 API 层（并行执行）

### [x] Task 18: 前端 API 封装
- [x] Task 18.1: 在 platform-operations.ts 中添加营销运营 API 函数（16 个）
- [x] Task 18.2: 在 platform-operations.ts 中添加合规运营 API 函数（12 个）
- [x] Task 18.3: 在 platform-operations.ts 中添加服务运营 API 函数（8 个）
- [x] Task 18.4: 在 platform-operations.ts 中添加店铺运营 API 函数（12 个）
- [x] Task 18.5: 在 platform-operations.ts 中添加用户运营 API 函数（12 个）

## Phase 7: 前端页面组件（并行执行）

### [x] Task 19: 营销运营页面
- [x] Task 19.1: 创建 marketing-channel/index.vue（推广渠道管理）
- [x] Task 19.2: 创建 group-buying/index.vue（拼团活动管理）
- [x] Task 19.3: 创建 flash-sale/index.vue（秒杀活动管理）
- [x] Task 19.4: 创建 distribution/index.vue（分销管理）

### [x] Task 20: 合规运营页面
- [x] Task 20.1: 创建 privacy-config/index.vue（隐私保护配置）
- [x] Task 20.2: 创建 compliance-policy/index.vue（合规政策管理）
- [x] Task 20.3: 创建 compliance-audit/index.vue（合规审核统一入口）

### [x] Task 21: 服务运营页面
- [x] Task 21.1: 创建 technician-qualification/index.vue（技师资质审核）
- [x] Task 21.2: 创建 service-dispute/index.vue（服务纠纷处理）

### [x] Task 22: 店铺运营页面
- [x] Task 22.1: 创建 shop-qualification/index.vue（店铺资质管理）
- [x] Task 22.2: 创建 shop-closure/index.vue（店铺关闭管理）

### [x] Task 23: 用户运营页面
- [x] Task 23.1: 创建 marketing-activity/index.vue（营销活动管理）
- [x] Task 23.2: 创建 satisfaction-survey/index.vue（满意度调查管理）
- [x] Task 23.3: 创建 data-export/index.vue（数据导出）

## Phase 8: 路由和菜单集成

### [x] Task 24: 路由配置
- [x] Task 24.1: 在 router/index.ts 中添加所有新增路由
- [x] Task 24.2: 配置路由元信息（title、icon、permission）
- [x] Task 24.3: 配置路由权限和守卫

### [x] Task 25: 菜单配置
- [x] Task 25.1: 在 AdminLayout.vue 中添加营销运营子菜单
- [x] Task 25.2: 在 AdminLayout.vue 中添加合规运营子菜单
- [x] Task 25.3: 在 AdminLayout.vue 中添加服务运营子菜单
- [x] Task 25.4: 在 AdminLayout.vue 中添加店铺运营子菜单
- [x] Task 25.5: 在 AdminLayout.vue 中添加用户运营子菜单
- [x] Task 25.6: 测试路由跳转和菜单显示

## Phase 9: 测试验证（并行执行）

### Task 26: 后端测试
- [ ] Task 26.1: 编写营销运营 API 测试
- [ ] Task 26.2: 编写合规运营 API 测试
- [ ] Task 26.3: 编写服务运营 API 测试
- [ ] Task 26.4: 编写店铺运营 API 测试
- [ ] Task 26.5: 编写用户运营 API 测试

### Task 27: 前端测试
- [ ] Task 27.1: 测试营销运营页面功能
- [ ] Task 27.2: 测试合规运营页面功能
- [ ] Task 27.3: 测试服务运营页面功能
- [ ] Task 27.4: 测试店铺运营页面功能
- [ ] Task 27.5: 测试用户运营页面功能

## Phase 10: 文档和部署

### [x] Task 28: 文档编写
- [x] Task 28.1: 更新 API 文档
- [x] Task 28.2: 编写用户使用手册
- [x] Task 28.3: 编写部署文档

# Task Dependencies

## 依赖关系
- Task 1 (数据库) → Task 2-6 (Entity/Mapper)
- Task 2-6 (Entity/Mapper) → Task 7-11 (Service)
- Task 7-11 (Service) → Task 12-16 (Controller)
- Task 12-16 (Controller) → Task 17 (DTO)
- Task 12-16 (Controller) → Task 18 (前端 API)
- Task 18 (前端 API) → Task 19-23 (前端页面)
- Task 19-23 (前端页面) → Task 24-25 (路由菜单)
- Task 24-25 (路由菜单) → Task 26-27 (测试)

## 并行执行组
- **组 1**: Task 2-6 (Entity/Mapper) - 可并行
- **组 2**: Task 7-11 (Service) - 可并行
- **组 3**: Task 12-16 (Controller) - 可并行
- **组 4**: Task 17 (DTO) - 可并行
- **组 5**: Task 18 (前端 API) - 可并行
- **组 6**: Task 19-23 (前端页面) - 可并行
- **组 7**: Task 26-27 (测试) - 可并行
