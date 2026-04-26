# 商家端店铺管理模块任务列表

## 任务 1: 数据库设计与迁移

- [x] **任务 1.1: 店铺信息表设计**
  - [x] 设计 merchant_shop 表（店铺基本信息）
  - [x] 设计 merchant_qualification 表（资质认证）
  - [x] 设计 merchant_avatar_cover 表（头像封面）
  - [x] 设计 merchant_status 表（店铺状态）
  - [x] 创建数据库迁移脚本

- [x] **任务 1.2: 店铺人员表设计**
  - [x] 设计 shop_employee 表（员工信息）
  - [x] 设计 shop_position 表（岗位管理）
  - [x] 设计 shop_employee_role 表（员工权限）
  - [x] 设计 shop_attendance 表（考勤记录）
  - [x] 设计 shop_salary 表（薪资管理）
  - [x] 设计 shop_performance 表（绩效考核）
  - [x] 设计 shop_training 表（培训记录）
  - [x] 创建数据库迁移脚本

- [x] **任务 1.3: 店铺设置表设计**
  - [x] 设计 shop_pricing 表（定价策略）
  - [x] 设计 shop_appointment_rule 表（预约规则）
  - [x] 设计 shop_queue_rule 表（排队规则）
  - [x] 设计 shop_promotion 表（优惠活动）
  - [x] 设计 shop_announcement 表（店铺公告）
  - [x] 设计 shop_notification 表（消息推送）
  - [x] 创建数据库迁移脚本

- [x] **任务 1.4: 数据统计表设计**
  - [x] 设计 shop_statistics_daily 表（日统计）
  - [x] 设计 shop_statistics_monthly 表（月统计）
  - [x] 设计 shop_statistics_yearly 表（年统计）
  - [x] 设计 shop_data_warning 表（数据预警）
  - [x] 创建数据库迁移脚本

- [x] **任务 1.5: 索引和性能优化**
  - [x] 为查询频繁的字段添加索引
  - [x] 创建统计查询视图
  - [x] 优化大表查询性能

## 任务 2: 后端实体层和 Mapper 层

- [x] **任务 2.1: 店铺信息 Entity**
  - [x] 创建 MerchantShop 实体类
  - [x] 创建 MerchantQualification 实体类
  - [x] 创建 ShopEmployee 实体类
  - [x] 创建 ShopPosition 实体类
  - [x] 创建 ShopPricing 实体类

- [x] **任务 2.2: 店铺信息 Mapper**
  - [x] 创建 MerchantShopMapper 接口
  - [x] 创建 MerchantQualificationMapper 接口
  - [x] 创建 ShopEmployeeMapper 接口
  - [x] 创建 ShopPositionMapper 接口
  - [x] 创建 ShopPricingMapper 接口

- [x] **任务 2.3: 统计相关 Entity**
  - [x] 创建 ShopStatisticsDaily 实体类
  - [x] 创建 ShopStatisticsMonthly 实体类
  - [x] 创建 ShopDataWarning 实体类

- [x] **任务 2.4: 统计相关 Mapper**
  - [x] 创建 ShopStatisticsMapper 接口
  - [x] 创建 ShopDataWarningMapper 接口
  - [x] 编写统计查询 SQL

## 任务 3: 后端 DTO 层

- [x] **任务 3.1: 店铺信息 DTO**
  - [x] 创建 MerchantShopDTO
  - [x] 创建 MerchantShopListDTO
  - [x] 创建 MerchantShopUpdateDTO
  - [x] 创建 QualificationDTO
  - [x] 创建 ShopStatusDTO

- [x] **任务 3.2: 人员管理 DTO**
  - [x] 创建 ShopEmployeeDTO
  - [x] 创建 ShopEmployeeListDTO
  - [x] 创建 ShopPositionDTO
  - [x] 创建 ShopAttendanceDTO
  - [x] 创建 ShopSalaryDTO
  - [x] 创建 ShopPerformanceDTO

- [x] **任务 3.3: 店铺设置 DTO**
  - [x] 创建 ShopPricingDTO
  - [x] 创建 ShopAppointmentRuleDTO
  - [x] 创建 ShopPromotionDTO
  - [x] 创建 ShopAnnouncementDTO

- [x] **任务 3.4: 统计相关 DTO**
  - [x] 创建 RevenueStatisticsDTO（营收统计）
  - [x] 创建 OrderStatisticsDTO（订单统计）
  - [x] 创建 UserStatisticsDTO（用户统计）
  - [x] 创建 ServiceStatisticsDTO（服务统计）
  - [x] 创建 ProductSalesStatisticsDTO（商品销量统计）
  - [x] 创建 DataWarningDTO（数据预警）

## 任务 4: 后端 Service 层

- [x] **任务 4.1: 店铺信息服务**
  - [x] 创建 MerchantShopService 接口
  - [x] 创建 MerchantShopServiceImpl 实现类
  - [x] 实现店铺信息 CRUD
  - [x] 实现资质管理
  - [x] 实现图片上传

- [x] **任务 4.2: 人员管理服务**
  - [x] 创建 ShopEmployeeService 接口
  - [x] 创建 ShopEmployeeServiceImpl 实现类
  - [x] 实现员工 CRUD
  - [x] 实现岗位管理
  - [x] 实现考勤管理
  - [x] 实现薪资计算
  - [x] 实现绩效考核

- [x] **任务 4.3: 店铺设置服务**
  - [x] 创建 ShopSettingService 接口
  - [x] 创建 ShopSettingServiceImpl 实现类
  - [x] 实现定价管理
  - [x] 实现预约规则管理
  - [x] 实现优惠活动管理
  - [x] 实现公告管理

- [x] **任务 4.4: 数据统计服务**
  - [x] 创建 ShopStatisticsService 接口
  - [x] 创建 ShopStatisticsServiceImpl 实现类
  - [x] 实现营收统计
  - [x] 实现订单统计
  - [x] 实现用户统计
  - [x] 实现服务统计
  - [x] 实现商品销量统计
  - [x] 实现数据预警

## 任务 5: 后端 Controller 层

- [x] **任务 5.1: 店铺信息 Controller**
  - [x] 创建 MerchantShopController
  - [x] 实现 GET /api/merchant/shop/info（获取店铺信息）
  - [x] 实现 PUT /api/merchant/shop/info（更新店铺信息）
  - [x] 实现 POST /api/merchant/shop/qualification（上传资质）
  - [x] 实现 PUT /api/merchant/shop/status（更新状态）

- [x] **任务 5.2: 人员管理 Controller**
  - [x] 创建 ShopEmployeeController
  - [x] 实现 GET /api/merchant/employees（获取员工列表）
  - [x] 实现 POST /api/merchant/employees（添加员工）
  - [x] 实现 PUT /api/merchant/employees/{id}（更新员工）
  - [x] 实现 DELETE /api/merchant/employees/{id}（删除员工）
  - [x] 实现 POST /api/merchant/employees/{id}/position（分配岗位）
  - [x] 实现 GET /api/merchant/attendance（获取考勤记录）
  - [x] 实现 GET /api/merchant/salary（获取薪资信息）

- [x] **任务 5.3: 店铺设置 Controller**
  - [x] 创建 ShopSettingController
  - [x] 实现 GET /api/merchant/shop/pricing（获取定价）
  - [x] 实现 PUT /api/merchant/shop/pricing（更新定价）
  - [x] 实现 GET /api/merchant/shop/rules（获取规则）
  - [x] 实现 PUT /api/merchant/shop/rules（更新规则）
  - [x] 实现 GET /api/merchant/shop/promotions（获取优惠活动）
  - [x] 实现 POST /api/merchant/shop/promotions（创建优惠活动）

- [x] **任务 5.4: 数据统计 Controller**
  - [x] 创建 ShopStatisticsController
  - [x] 实现 GET /api/merchant/statistics/revenue（获取营收统计）
  - [x] 实现 GET /api/merchant/statistics/orders（获取订单统计）
  - [x] 实现 GET /api/merchant/statistics/users（获取用户统计）
  - [x] 实现 GET /api/merchant/statistics/services（获取服务统计）
  - [x] 实现 GET /api/merchant/statistics/products（获取商品统计）
  - [x] 实现 GET /api/merchant/statistics/warnings（获取预警信息）
  - [x] 实现 GET /api/merchant/statistics/export（导出数据）

## 任务 6: 前端店铺信息管理页面

- [x] **任务 6.1: 店铺信息页面**
  - [x] 创建 merchant/shop-info/index.vue
  - [x] 实现店铺基本信息表单
  - [x] 实现营业时间设置组件
  - [x] 实现联系方式编辑
  - [x] 实现地图位置标注

- [x] **任务 6.2: 资质管理页面**
  - [x] 创建 merchant/shop-info/qualification.vue
  - [x] 实现营业执照上传
  - [x] 实现资质认证管理
  - [x] 实现图片预览和裁剪

- [x] **任务 6.3: 店铺状态管理**
  - [x] 创建 merchant/shop-info/status.vue
  - [x] 实现营业/休息/暂停状态切换
  - [x] 实现状态说明设置
  - [x] 实现自动状态切换

## 任务 7: 前端人员管理页面

- [x] **任务 6.4: 员工列表页面**
  - [x] 创建 merchant/staff/index.vue
  - [x] 实现员工表格展示
  - [x] 实现员工搜索和筛选
  - [x] 实现员工状态管理

- [x] **任务 6.5: 员工详情页面**
  - [x] 创建 merchant/staff/detail.vue
  - [x] 实现员工信息编辑
  - [x] 实现岗位分配
  - [x] 实现权限设置

- [x] **任务 6.6: 考勤管理页面**
  - [x] 创建 merchant/staff/attendance.vue
  - [x] 实现考勤记录展示
  - [x] 实现请假管理
  - [x] 实现排班管理

- [x] **任务 6.7: 薪资绩效页面**
  - [x] 创建 merchant/staff/salary.vue
  - [x] 实现薪资计算和发放
  - [x] 实现绩效考核
  - [x] 实现绩效报表

## 任务 8: 前端店铺设置页面

- [x] **任务 8.1: 定价设置页面**
  - [x] 创建 merchant/settings/pricing.vue
  - [x] 实现服务定价设置
  - [x] 实现商品定价设置
  - [x] 实现会员价格设置

- [x] **任务 8.2: 规则设置页面**
  - [x] 创建 merchant/settings/rules.vue
  - [x] 实现预约规则设置
  - [x] 实现排队规则设置
  - [x] 实现取消规则设置

- [x] **任务 8.3: 优惠活动页面**
  - [x] 创建 merchant/settings/promotions.vue
  - [x] 实现优惠活动列表
  - [x] 实现活动创建和编辑
  - [x] 实现活动状态管理

- [x] **任务 8.4: 公告和消息页面**
  - [x] 创建 merchant/settings/announcements.vue
  - [x] 实现店铺公告管理
  - [x] 实现消息推送设置
  - [x] 实现评价管理和回复

## 任务 9: 前端数据统计页面

- [x] **任务 9.1: 营收统计页面**
  - [x] 创建 merchant/statistics/revenue.vue
  - [x] 实现营收概览卡片
  - [x] 实现营收趋势图表（ECharts）
  - [x] 实现营收构成饼图
  - [x] 实现数据导出功能

- [x] **任务 9.2: 订单统计页面**
  - [x] 创建 merchant/statistics/orders.vue
  - [x] 实现订单概览
  - [x] 实现订单趋势图表
  - [x] 实现订单类型分析

- [x] **任务 9.3: 用户统计页面**
  - [x] 创建 merchant/statistics/users.vue
  - [x] 实现用户增长图表
  - [x] 实现用户画像分析
  - [x] 实现活跃度统计

- [x] **任务 9.4: 服务统计页面**
  - [x] 创建 merchant/statistics/services.vue
  - [x] 实现服务项目统计
  - [x] 实现技师工作量统计
  - [x] 实现服务满意度统计

- [x] **任务 9.5: 商品统计页面**
  - [x] 创建 merchant/statistics/products.vue
  - [x] 实现商品销量排行
  - [x] 实现库存预警
  - [x] 实现利润分析

- [x] **任务 9.6: 数据预警页面**
  - [x] 创建 merchant/statistics/warnings.vue
  - [x] 实现预警信息列表
  - [x] 实现预警级别展示
  - [x] 实现预警处理

## 任务 10: 公共组件和工具

- [x] **任务 10.1: 图片上传组件**
  - [x] 创建 ImageUpload 组件（支持裁剪）
  - [x] 创建 ImageCrop 组件
  - [x] 创建 ImagePreview 组件

- [x] **任务 10.2: 统计图表组件**
  - [x] 创建 RevenueChart 组件
  - [x] 创建 TrendChart 组件
  - [x] 创建 PieChart 组件
  - [x] 创建 BarChart 组件

- [x] **任务 10.3: 数据导出工具**
  - [x] 实现 Excel 导出功能
  - [x] 实现 PDF 导出功能
  - [x] 实现 CSV 导出功能

- [x] **任务 10.4: API 调用模块**
  - [x] 创建 src/api/merchant/shop.ts
  - [x] 创建 src/api/merchant/staff.ts
  - [x] 创建 src/api/merchant/settings.ts
  - [x] 创建 src/api/merchant/statistics.ts

## 任务 11: 路由和菜单配置

- [x] **任务 11.1: 路由配置**
  - [x] 在 router/index.ts 中添加店铺管理路由
  - [x] 配置路由元信息（权限、标题）
  - [x] 配置路由懒加载

- [x] **任务 11.2: 菜单配置**
  - [x] 在商家端菜单中添加店铺管理一级菜单
  - [x] 添加子菜单项（信息管理、人员管理、设置、统计）
  - [x] 配置菜单权限

## 任务 12: 测试和优化

- [ ] **任务 12.1: 后端测试**
  - [ ] 编写 Service 层单元测试
  - [ ] 编写 Controller 层集成测试
  - [ ] 编写 API 接口测试
  - [ ] 性能测试和优化

- [ ] **任务 12.2: 前端测试**
  - [ ] 编写组件单元测试
  - [ ] 编写页面集成测试
  - [ ] E2E 测试
  - [ ] 性能测试和优化

- [ ] **任务 12.3: 数据验证**
  - [ ] 验证统计数据准确性
  - [ ] 验证权限控制
  - [ ] 验证数据完整性

## 任务依赖关系

- 任务 1（数据库设计）是所有任务的基础
- 任务 2-5（后端实现）依赖 任务 1 完成
- 任务 6-10（前端实现）依赖 任务 2-5 完成
- 任务 11（路由配置）依赖 任务 6-10 完成
- 任务 12（测试）依赖所有任务完成

## 并行执行策略

### 可并行执行的任务组
- 任务 1.1-1.5（数据库设计）可并行
- 任务 2.1-2.4（Entity 和 Mapper）可并行
- 任务 3.1-3.4（DTO）可并行
- 任务 4.1-4.4（Service）可并行
- 任务 5.1-5.4（Controller）可并行
- 任务 6（前端店铺信息）可独立并行
- 任务 7（前端人员管理）可独立并行
- 任务 8（前端店铺设置）可独立并行
- 任务 9（前端数据统计）可独立并行

### 必须串行执行的任务
- 任务 11（路由配置）依赖 任务 6-10 完成
- 任务 12（测试）依赖所有实现任务完成

## 预计工作量

- 任务 1（数据库设计）：0.5 天
- 任务 2-5（后端实现）：2 天
- 任务 6-10（前端实现）：3 天
- 任务 11-12（配置和测试）：1.5 天

**总计：约 7 天**

## 里程碑

- **M1（第 0.5 天）**: 数据库设计完成
- **M2（第 2.5 天）**: 后端实现完成
- **M3（第 5.5 天）**: 前端实现完成
- **M4（第 7 天）**: 测试完成，项目验收
