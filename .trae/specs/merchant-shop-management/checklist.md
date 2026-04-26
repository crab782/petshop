# 商家端店铺管理模块检查清单

## 任务 1: 数据库设计与迁移

### 店铺信息表
- [ ] merchant_shop 表已创建
- [ ] merchant_qualification 表已创建
- [ ] merchant_avatar_cover 表已创建
- [ ] merchant_status 表已创建
- [ ] 表结构符合设计
- [ ] 索引已添加
- [ ] 外键约束已配置

### 店铺人员表
- [ ] shop_employee 表已创建
- [ ] shop_position 表已创建
- [ ] shop_employee_role 表已创建
- [ ] shop_attendance 表已创建
- [ ] shop_salary 表已创建
- [ ] shop_performance 表已创建
- [ ] shop_training 表已创建
- [ ] 表结构符合设计
- [ ] 索引已添加

### 店铺设置表
- [ ] shop_pricing 表已创建
- [ ] shop_appointment_rule 表已创建
- [ ] shop_queue_rule 表已创建
- [ ] shop_promotion 表已创建
- [ ] shop_announcement 表已创建
- [ ] shop_notification 表已创建
- [ ] 表结构符合设计
- [ ] 索引已添加

### 数据统计表
- [ ] shop_statistics_daily 表已创建
- [ ] shop_statistics_monthly 表已创建
- [ ] shop_statistics_yearly 表已创建
- [ ] shop_data_warning 表已创建
- [ ] 统计视图已创建
- [ ] 表结构符合设计
- [ ] 索引已添加

### 迁移脚本
- [ ] 数据库迁移脚本已创建
- [ ] 迁移脚本测试通过
- [ ] 回滚脚本已创建
- [ ] 数据初始化脚本已创建

## 任务 2: 后端实体层和 Mapper 层

### Entity 类
- [ ] MerchantShop 实体类已创建
- [ ] MerchantQualification 实体类已创建
- [ ] ShopEmployee 实体类已创建
- [ ] ShopPosition 实体类已创建
- [ ] ShopPricing 实体类已创建
- [ ] ShopStatisticsDaily 实体类已创建
- [ ] ShopStatisticsMonthly 实体类已创建
- [ ] 所有实体类使用@Data 注解
- [ ] 字段类型正确
- [ ] 关系映射正确

### Mapper 接口
- [ ] MerchantShopMapper 已创建
- [ ] MerchantQualificationMapper 已创建
- [ ] ShopEmployeeMapper 已创建
- [ ] ShopPositionMapper 已创建
- [ ] ShopPricingMapper 已创建
- [ ] ShopStatisticsMapper 已创建
- [ ] Mapper 继承 BaseMapper
- [ ] 自定义 SQL 已编写
- [ ] XML 配置已创建（如需要）

## 任务 3: 后端 DTO 层

### 店铺信息 DTO
- [ ] MerchantShopDTO 已创建
- [ ] MerchantShopListDTO 已创建
- [ ] MerchantShopUpdateDTO 已创建
- [ ] QualificationDTO 已创建
- [ ] ShopStatusDTO 已创建
- [ ] 所有 DTO 使用@Data 注解
- [ ] 字段验证注解已添加

### 人员管理 DTO
- [ ] ShopEmployeeDTO 已创建
- [ ] ShopEmployeeListDTO 已创建
- [ ] ShopPositionDTO 已创建
- [ ] ShopAttendanceDTO 已创建
- [ ] ShopSalaryDTO 已创建
- [ ] ShopPerformanceDTO 已创建
- [ ] 字段验证注解已添加

### 店铺设置 DTO
- [ ] ShopPricingDTO 已创建
- [ ] ShopAppointmentRuleDTO 已创建
- [ ] ShopPromotionDTO 已创建
- [ ] ShopAnnouncementDTO 已创建
- [ ] 字段验证注解已添加

### 统计 DTO
- [ ] RevenueStatisticsDTO 已创建
- [ ] OrderStatisticsDTO 已创建
- [ ] UserStatisticsDTO 已创建
- [ ] ServiceStatisticsDTO 已创建
- [ ] ProductSalesStatisticsDTO 已创建
- [ ] DataWarningDTO 已创建
- [ ] 统计字段完整

## 任务 4: 后端 Service 层

### 店铺信息服务
- [ ] MerchantShopService 接口已创建
- [ ] MerchantShopServiceImpl 已创建
- [ ] 店铺信息 CRUD 方法已实现
- [ ] 资质管理方法已实现
- [ ] 图片上传方法已实现
- [ ] 事务注解已添加
- [ ] 异常处理已实现

### 人员管理服务
- [ ] ShopEmployeeService 接口已创建
- [ ] ShopEmployeeServiceImpl 已创建
- [ ] 员工 CRUD 方法已实现
- [ ] 岗位管理方法已实现
- [ ] 考勤管理方法已实现
- [ ] 薪资计算方法已实现
- [ ] 绩效考核方法已实现
- [ ] 事务注解已添加

### 店铺设置服务
- [ ] ShopSettingService 接口已创建
- [ ] ShopSettingServiceImpl 已创建
- [ ] 定价管理方法已实现
- [ ] 预约规则管理方法已实现
- [ ] 优惠活动管理方法已实现
- [ ] 公告管理方法已实现
- [ ] 事务注解已添加

### 数据统计服务
- [ ] ShopStatisticsService 接口已创建
- [ ] ShopStatisticsServiceImpl 已创建
- [ ] 营收统计方法已实现
- [ ] 订单统计方法已实现
- [ ] 用户统计方法已实现
- [ ] 服务统计方法已实现
- [ ] 商品销量统计方法已实现
- [ ] 数据预警方法已实现
- [ ] 统计缓存已实现

## 任务 5: 后端 Controller 层

### 店铺信息 Controller
- [ ] MerchantShopController 已创建
- [ ] GET /api/merchant/shop/info 接口已实现
- [ ] PUT /api/merchant/shop/info 接口已实现
- [ ] POST /api/merchant/shop/qualification 接口已实现
- [ ] PUT /api/merchant/shop/status 接口已实现
- [ ] 请求验证已添加
- [ ] 响应格式正确
- [ ] API 文档注解已添加

### 人员管理 Controller
- [ ] ShopEmployeeController 已创建
- [ ] GET /api/merchant/employees 接口已实现
- [ ] POST /api/merchant/employees 接口已实现
- [ ] PUT /api/merchant/employees/{id} 接口已实现
- [ ] DELETE /api/merchant/employees/{id} 接口已实现
- [ ] 岗位分配接口已实现
- [ ] 考勤查询接口已实现
- [ ] 薪资查询接口已实现
- [ ] 请求验证已添加
- [ ] API 文档注解已添加

### 店铺设置 Controller
- [ ] ShopSettingController 已创建
- [ ] 定价管理接口已实现
- [ ] 规则管理接口已实现
- [ ] 优惠活动接口已实现
- [ ] 请求验证已添加
- [ ] API 文档注解已添加

### 数据统计 Controller
- [ ] ShopStatisticsController 已创建
- [ ] 营收统计接口已实现
- [ ] 订单统计接口已实现
- [ ] 用户统计接口已实现
- [ ] 服务统计接口已实现
- [ ] 商品统计接口已实现
- [ ] 预警查询接口已实现
- [ ] 数据导出接口已实现
- [ ] API 文档注解已添加

## 任务 6: 前端店铺信息管理页面

### 店铺信息页面
- [ ] merchant/shop-info/index.vue 已创建
- [ ] 基本信息表单已实现
- [ ] 营业时间设置组件已实现
- [ ] 联系方式编辑已实现
- [ ] 地图位置标注已实现
- [ ] 表单验证已实现
- [ ] 保存功能正常

### 资质管理页面
- [ ] merchant/shop-info/qualification.vue 已创建
- [ ] 营业执照上传已实现
- [ ] 资质认证管理已实现
- [ ] 图片预览和裁剪已实现
- [ ] 上传进度显示已实现

### 店铺状态管理
- [ ] merchant/shop-info/status.vue 已创建
- [ ] 状态切换功能已实现
- [ ] 状态说明设置已实现
- [ ] 自动状态切换已实现

## 任务 7: 前端人员管理页面

### 员工列表页面
- [ ] merchant/staff/index.vue 已创建
- [ ] 员工表格展示已实现
- [ ] 员工搜索和筛选已实现
- [ ] 员工状态管理已实现
- [ ] 分页功能已实现

### 员工详情页面
- [ ] merchant/staff/detail.vue 已创建
- [ ] 员工信息编辑已实现
- [ ] 岗位分配已实现
- [ ] 权限设置已实现
- [ ] 表单验证已实现

### 考勤管理页面
- [ ] merchant/staff/attendance.vue 已创建
- [ ] 考勤记录展示已实现
- [ ] 请假管理已实现
- [ ] 排班管理已实现
- [ ] 考勤统计已实现

### 薪资绩效页面
- [ ] merchant/staff/salary.vue 已创建
- [ ] 薪资计算已实现
- [ ] 薪资发放已实现
- [ ] 绩效考核已实现
- [ ] 绩效报表已实现

## 任务 8: 前端店铺设置页面

### 定价设置页面
- [ ] merchant/settings/pricing.vue 已创建
- [ ] 服务定价设置已实现
- [ ] 商品定价设置已实现
- [ ] 会员价格设置已实现
- [ ] 价格批量更新已实现

### 规则设置页面
- [ ] merchant/settings/rules.vue 已创建
- [ ] 预约规则设置已实现
- [ ] 排队规则设置已实现
- [ ] 取消规则设置已实现
- [ ] 规则说明已实现

### 优惠活动页面
- [ ] merchant/settings/promotions.vue 已创建
- [ ] 优惠活动列表已实现
- [ ] 活动创建已实现
- [ ] 活动编辑已实现
- [ ] 活动状态管理已实现

### 公告和消息页面
- [ ] merchant/settings/announcements.vue 已创建
- [ ] 店铺公告管理已实现
- [ ] 消息推送设置已实现
- [ ] 评价管理已实现
- [ ] 评价回复已实现

## 任务 9: 前端数据统计页面

### 营收统计页面
- [ ] merchant/statistics/revenue.vue 已创建
- [ ] 营收概览卡片已实现
- [ ] 营收趋势图表已实现（ECharts）
- [ ] 营收构成饼图已实现
- [ ] 数据导出功能已实现
- [ ] 时间筛选已实现

### 订单统计页面
- [ ] merchant/statistics/orders.vue 已创建
- [ ] 订单概览已实现
- [ ] 订单趋势图表已实现
- [ ] 订单类型分析已实现
- [ ] 数据导出功能已实现

### 用户统计页面
- [ ] merchant/statistics/users.vue 已创建
- [ ] 用户增长图表已实现
- [ ] 用户画像分析已实现
- [ ] 活跃度统计已实现
- [ ] 数据导出功能已实现

### 服务统计页面
- [ ] merchant/statistics/services.vue 已创建
- [ ] 服务项目统计已实现
- [ ] 技师工作量统计已实现
- [ ] 服务满意度统计已实现
- [ ] 数据导出功能已实现

### 商品统计页面
- [ ] merchant/statistics/products.vue 已创建
- [ ] 商品销量排行已实现
- [ ] 库存预警已实现
- [ ] 利润分析已实现
- [ ] 数据导出功能已实现

### 数据预警页面
- [ ] merchant/statistics/warnings.vue 已创建
- [ ] 预警信息列表已实现
- [ ] 预警级别展示已实现
- [ ] 预警处理已实现
- [ ] 预警通知已实现

## 任务 10: 公共组件和工具

### 图片上传组件
- [ ] ImageUpload 组件已创建
- [ ] ImageCrop 组件已创建
- [ ] ImagePreview 组件已创建
- [ ] 组件功能正常
- [ ] 组件样式美观

### 统计图表组件
- [ ] RevenueChart 组件已创建
- [ ] TrendChart 组件已创建
- [ ] PieChart 组件已创建
- [ ] BarChart 组件已创建
- [ ] 图表渲染正常
- [ ] 图表交互正常

### 数据导出工具
- [ ] Excel 导出功能已实现
- [ ] PDF 导出功能已实现
- [ ] CSV 导出功能已实现
- [ ] 导出功能正常

### API 调用模块
- [ ] src/api/merchant/shop.ts 已创建
- [ ] src/api/merchant/staff.ts 已创建
- [ ] src/api/merchant/settings.ts 已创建
- [ ] src/api/merchant/statistics.ts 已创建
- [ ] API 调用封装完整
- [ ] 类型定义正确

## 任务 11: 路由和菜单配置

### 路由配置
- [ ] 店铺管理路由已添加
- [ ] 子路由已配置
- [ ] 路由元信息已配置
- [ ] 路由权限已配置
- [ ] 路由懒加载已配置
- [ ] 路由测试通过

### 菜单配置
- [ ] 店铺管理一级菜单已添加
- [ ] 子菜单项已添加
- [ ] 菜单权限已配置
- [ ] 菜单图标已配置
- [ ] 菜单显示正常

## 任务 12: 测试和优化

### 后端测试
- [ ] Service 层单元测试已编写
- [ ] Controller 层集成测试已编写
- [ ] API 接口测试已编写
- [ ] 所有测试通过
- [ ] 代码覆盖率达标（>80%）
- [ ] 性能测试通过
- [ ] 性能优化已完成

### 前端测试
- [ ] 组件单元测试已编写
- [ ] 页面集成测试已编写
- [ ] E2E 测试已编写
- [ ] 所有测试通过
- [ ] 性能测试通过
- [ ] 性能优化已完成

### 数据验证
- [ ] 统计数据准确性已验证
- [ ] 权限控制已验证
- [ ] 数据完整性已验证
- [ ] 边界条件已测试
- [ ] 异常场景已测试

### 文档验收
- [ ] API 文档完整
- [ ] 数据库文档完整
- [ ] 用户手册完整
- [ ] 部署文档完整
- [ ] 代码注释完整

## 最终验收

### 功能验收
- [ ] 店铺信息管理功能正常
- [ ] 店铺人员管理功能正常
- [ ] 店铺设置功能正常
- [ ] 数据统计功能正常
- [ ] 所有页面可以正常访问
- [ ] 所有功能符合需求

### 性能验收
- [ ] 页面加载时间 < 2 秒
- [ ] 统计查询时间 < 5 秒
- [ ] API 响应时间 < 500ms
- [ ] 支持并发用户数 > 100
- [ ] 系统稳定运行

### 安全验收
- [ ] 权限控制正常
- [ ] 数据加密正常
- [ ] SQL 注入防护正常
- [ ] XSS 防护正常
- [ ] 文件上传安全正常

### 用户体验验收
- [ ] 界面美观
- [ ] 操作流畅
- [ ] 响应及时
- [ ] 错误提示友好
- [ ] 帮助文档完善

## 项目验收结论

- [ ] 所有功能指标达标
- [ ] 所有性能指标达标
- [ ] 所有安全指标达标
- [ ] 所有文档完整
- [ ] 系统稳定运行 1 周以上
- [ ] 项目验收通过

---

**检查清单版本**: v1.0.0  
**最后更新**: 2026-04-26
