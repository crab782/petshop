# 检查清单

## 第一阶段：基础设施完善

### Task 1: UniApp 工具库
- [ ] request.ts 封装完成，支持请求/响应拦截器
- [ ] request.ts 支持错误处理
- [ ] router.ts 封装完成，支持 uni.navigateTo/redirectTo/switchTab
- [ ] storage.ts 封装完成，支持 set/get/remove/clear
- [ ] utils.ts 包含常用工具函数（日期格式化、数据验证等）
- [ ] 所有工具函数经过测试

### Task 2: 核心 API 模块
- [ ] address.ts 包含：列表、详情、创建、更新、删除方法
- [ ] appointment.ts 包含：列表、详情、创建、取消方法
- [ ] review.ts 包含：列表、详情、创建方法
- [ ] message.ts 包含：列表、详情、已读、删除方法
- [ ] payment.ts 包含：创建订单、支付、查询方法
- [ ] notification.ts 包含：列表、详情、已读方法
- [ ] 所有 API 模块使用 uni.request 封装
- [ ] 所有 API 模块正确导出

### Task 3: 状态管理（Stores）
- [ ] merchant store 包含：商家信息、店铺信息状态
- [ ] appointment store 包含：预约信息状态
- [ ] member store 包含：会员等级、积分状态
- [ ] 所有 store 包含 state/getters/actions
- [ ] 所有 store 正确导出

## 第二阶段：UI 组件库建设

### Task 4: 基础 UI 组件
- [ ] Button.vue 支持 type/size/disabled/loading props
- [ ] Button.vue 支持 click 事件和 slot
- [ ] Card.vue 支持 title/subtitle props 和 slot
- [ ] Input.vue 支持 v-model/type/placeholder props
- [ ] Select.vue 支持 options/v-model props
- [ ] Tabs.vue 支持 tabs/current props 和切换事件
- [ ] Badge.vue 支持 count/max props
- [ ] Avatar.vue 支持 src/size props
- [ ] 所有组件符合 UniApp 规范
- [ ] 所有组件统一导出

### Task 5: 业务组件
- [ ] ReviewCard.vue 显示评价信息（用户、评分、内容、图片）
- [ ] ImageGallery.vue 支持图片预览和轮播
- [ ] MerchantCard.vue 显示商家信息（名称、评分、地址）
- [ ] ProductTypeTag.vue 显示商品类型标签
- [ ] 所有业务组件可复用

## 第三阶段：用户端功能完善

### Task 6: 用户端缺失页面
- [ ] medical-record/list.vue 显示医疗记录列表
- [ ] medical-record/detail.vue 显示医疗记录详情
- [ ] reminder/index.vue 显示提醒列表和创建提醒
- [ ] membership/index.vue 显示会员信息和权益
- [ ] user-book/index.vue 显示预约记录
- [ ] notifications/index.vue 显示通知列表
- [ ] 所有页面添加到 pages.json
- [ ] 所有页面样式统一

### Task 7: 宠物领养功能
- [ ] adoption/list.vue 显示可领养宠物列表
- [ ] adoption/detail.vue 显示宠物详情和领养条件
- [ ] adoption/apply.vue 提交领养申请
- [ ] adoption.ts API 模块包含所有接口方法
- [ ] 领养功能流程完整

## 第四阶段：商家端功能补充

### Task 8: 商家 CRM 客户管理
- [ ] customer/list.vue 客户列表（搜索/筛选）
- [ ] customer/detail.vue 客户详情（基本信息/消费记录）
- [ ] merchant-crm.ts API 模块完整
- [ ] 路由配置正确

### Task 9: 商家 PMS 服务管理
- [ ] service-record/list.vue 服务记录列表
- [ ] technician/list.vue 技师列表
- [ ] merchant-pms.ts API 模块完整
- [ ] 路由配置正确

### Task 10: 商家员工管理
- [ ] staff/list.vue 员工列表
- [ ] staff/edit.vue 员工编辑（添加/修改）
- [ ] merchant-staff.ts API 模块完整
- [ ] 路由配置正确

### Task 11: 商家统计分析
- [ ] stats/revenue.vue 营收统计（图表展示）
- [ ] stats/appointment.vue 预约统计
- [ ] merchant-stats.ts API 模块完整
- [ ] 统计数据准确

## 第五阶段：平台端功能补充

### Task 12: 平台 BI 数据分析
- [ ] admin/bi/overview.vue 数据概览（关键指标）
- [ ] admin-bi.ts API 模块完整
- [ ] 数据展示准确
- [ ] 路由配置正确

### Task 13: 平台风险控制
- [ ] admin/risk/list.vue 风险列表
- [ ] admin-risk.ts API 模块完整
- [ ] 路由配置正确

### Task 14: 平台 ERP 监管
- [ ] admin/erp/monitor.vue 监管列表
- [ ] admin-erp.ts API 模块完整
- [ ] 路由配置正确

## 第六阶段：测试与优化

### Task 15: 功能测试
- [ ] 所有新增 API 模块测试通过
- [ ] 所有新增页面功能测试通过
- [ ] 所有新增组件测试通过
- [ ] 所有 stores 测试通过
- [ ] 无控制台错误
- [ ] 无运行时错误

### Task 16: 性能优化
- [ ] 图片实现懒加载
- [ ] 长列表实现分页或虚拟列表
- [ ] 包体积优化（按需加载）
- [ ] 真机测试通过（iOS）
- [ ] 真机测试通过（Android）
- [ ] 页面加载时间 < 2 秒
- [ ] 内存使用合理

## 文档与规范

### 开发文档
- [ ] 组件使用文档（README.md）
- [ ] API 使用文档
- [ ] 工具库使用文档
- [ ] 代码注释完整

### 代码规范
- [ ] 遵循 UniApp 开发规范
- [ ] 代码格式统一（Prettier）
- [ ] 无 ESLint 错误
- [ ] Git 提交规范

## 迁移进度追踪

### 总体进度
- [ ] 第一阶段完成（100%）
- [ ] 第二阶段完成（100%）
- [ ] 第三阶段完成（100%）
- [ ] 第四阶段完成（100%）
- [ ] 第五阶段完成（100%）
- [ ] 第六阶段完成（100%）

### 迁移完成度目标
- [ ] 用户端页面：60% → 85%
- [ ] 商家端页面：15% → 50%
- [ ] 平台端页面：20% → 40%
- [ ] API 模块：10% → 60%
- [ ] 状态管理：30% → 80%
- [ ] 组件库：5% → 60%
- [ ] 总体完成度：45% → 70%
