# 任务清单：Vue 前端转 uni-app 移动端

## Phase 1: 项目基础搭建

### Task 1: 创建 uni-app 项目基础结构
- **Priority**: P0
- **Description**:
  - 创建 uni-app Vue 3 + TypeScript 项目
  - 安装 Vant 4.x 移动端 UI 组件库
  - 配置 Vant 按需引入
  - 配置 Pinia 状态管理
  - 配置 API 请求模块（基于现有 request.ts）
  - 创建移动端布局组件（TabBar、NavBar、PageContainer）
  - 配置环境变量（API 地址）
- **Acceptance Criteria**: uni-app 项目可运行，Vant 组件正常使用
- **Test Requirements**:
  - `programmatic` TR-1.1: uni-app 项目创建成功
  - `programmatic` TR-1.2: Vant 组件按需引入正常
  - `programmatic` TR-1.3: API 请求模块配置正确
- **Status**: ✅ 已完成

## Phase 2: 用户端核心页面迁移

### Task 2: 用户端 - 首页和认证模块
- **Priority**: P0
- **Description**:
  - 创建用户端布局（底部 TabBar：首页、服务、订单、我的）
  - 迁移登录页面（手机号/密码登录）
  - 迁移注册页面
  - 迁移首页（服务入口网格、推荐服务、推荐商家）
  - 创建 API 调用模块（user.ts、auth.ts）
- **Acceptance Criteria**: 用户可登录、注册、查看首页
- **Test Requirements**:
  - `programmatic` TR-2.1: 登录功能正常
  - `programmatic` TR-2.2: 首页数据显示正确
- **Status**: ✅ 已完成

### Task 3: 用户端 - 服务和商品模块
- **Priority**: P0
- **Description**:
  - 迁移服务列表页（van-list + van-search）
  - 迁移服务详情页（轮播图、服务信息、预约按钮）
  - 迁移商家列表页
  - 迁移商家详情页
  - 迁移商品列表页
  - 迁移商品详情页（轮播图、商品信息、购买按钮）
  - 迁移搜索页
- **Acceptance Criteria**: 服务/商品浏览流程完整
- **Test Requirements**:
  - `programmatic` TR-3.1: 服务列表加载正常
  - `programmatic` TR-3.2: 商品详情显示完整
- **Status**: ✅ 已完成

### Task 4: 用户端 - 订单和支付模块
- **Priority**: P0
- **Description**:
  - 迁移购物车页（van-checkbox + van-stepper）
  - 迁移下单确认页（地址选择、支付方式、备注）
  - 迁移支付页（van-radio-group 选择支付方式）
  - 迁移支付成功页
  - 迁移订单详情页
  - 迁移我的订单列表页（状态筛选 Tab）
  - 迁移收货地址管理页
- **Acceptance Criteria**: 购物流程完整（浏览 → 加购 → 下单 → 支付）
- **Test Requirements**:
  - `programmatic` TR-4.1: 订单创建成功
  - `programmatic` TR-4.2: 支付流程正常
- **Status**: ✅ 已完成

### Task 5: 用户端 - 预约和宠物模块
- **Priority**: P0
- **Description**:
  - 迁移预约确认页（选择宠物、时间、备注）
  - 迁移我的预约页（状态筛选、取消操作）
  - 迁移我的宠物页（宠物列表、添加/编辑）
  - 迁移宠物编辑页（表单、图片上传）
  - 迁移消息通知页
  - 迁移个人中心页
  - 迁移个人资料编辑页
- **Acceptance Criteria**: 预约和宠物管理功能完整
- **Test Requirements**:
  - `programmatic` TR-5.1: 预约功能正常
  - `programmatic` TR-5.2: 宠物管理完整
- **Status**: ✅ 已完成

## Phase 3: 金融系统页面迁移

### Task 6: 用户端 - 保险模块
- **Priority**: P0
- **Description**:
  - 迁移保险产品列表页（van-list + van-cell）
  - 迁移购买保险页（选择宠物、阅读条款）
  - 迁移我的保单页（状态筛选）
  - 迁移保单详情页
  - 迁移申请理赔页（表单、图片上传）
  - 迁移我的理赔页
  - 迁移理赔详情页
- **Acceptance Criteria**: 保险购买理赔流程完整
- **Test Requirements**:
  - `programmatic` TR-6.1: 保单购买成功
  - `programmatic` TR-6.2: 理赔申请正常
- **Status**: ✅ 已完成

### Task 7: 用户端 - 分期支付模块
- **Priority**: P0
- **Description**:
  - 迁移分期方案列表页
  - 迁移分期计算器页（van-slider、计算结果）
  - 迁移我的分期订单页
  - 迁移分期订单详情页
- **Acceptance Criteria**: 分期计算和订单管理完整
- **Test Requirements**:
  - `programmatic` TR-7.1: 分期计算准确
  - `programmatic` TR-7.2: 订单详情显示完整
- **Status**: ✅ 已完成

### Task 8: 用户端 - 信用评估模块
- **Priority**: P0
- **Description**:
  - 迁移我的信用页（评分展示、信用等级标签）
  - 迁移信用评估详情页
- **Acceptance Criteria**: 信用评分展示完整
- **Test Requirements**:
  - `programmatic` TR-8.1: 信用评分正确显示
- **Status**: ✅ 已完成

## Phase 4: 商家端页面迁移

### Task 9: 商家端 - 布局和首页
- **Priority**: P0
- **Description**:
  - 创建商家端布局（底部 TabBar：首页、订单、商品、我的）
  - 迁移商家首页（统计卡片、快捷入口、最近订单）
  - 迁移商家登录页
  - 迁移商家注册页
- **Acceptance Criteria**: 商家端基础框架完成
- **Test Requirements**:
  - `programmatic` TR-9.1: 商家登录成功
  - `programmatic` TR-9.2: 首页数据显示正确
- **Status**: ✅ 已完成

### Task 10: 商家端 - 商品和服务管理
- **Priority**: P0
- **Description**:
  - 迁移商品列表页（搜索、筛选、分页）
  - 迁移商品编辑页（表单、图片上传、库存管理）
  - 迁移服务列表页
  - 迁移服务编辑页
  - 迁移店铺设置页
  - 迁移店铺编辑页
- **Acceptance Criteria**: 商品/服务管理功能完整
- **Test Requirements**:
  - `programmatic` TR-10.1: 商品 CRUD 正常
  - `programmatic` TR-10.2: 服务管理完整
- **Status**: ✅ 已完成

### Task 11: 商家端 - 订单和预约管理
- **Priority**: P0
- **Description**:
  - 迁移预约列表页（状态筛选、确认/完成/取消）
  - 迁移服务订单列表页
  - 迁移商品订单列表页
  - 迁移订单详情页
  - 迁移发货页（物流单号、物流公司）
  - 迁移评价列表页
- **Acceptance Criteria**: 订单处理流程完整
- **Test Requirements**:
  - `programmatic` TR-11.1: 订单操作正常
  - `programmatic` TR-11.2: 发货功能完整
- **Status**: ✅ 已完成

### Task 12: 商家端 - 贷款模块
- **Priority**: P0
- **Description**:
  - 迁移贷款产品列表页
  - 迁移申请贷款页（额度试算、申请表单）
  - 迁移我的贷款页
  - 迁移贷款详情页（还款计划、还款操作）
- **Acceptance Criteria**: 贷款申请还款流程完整
- **Test Requirements**:
  - `programmatic` TR-12.1: 贷款申请成功
  - `programmatic` TR-12.2: 还款操作正常
- **Status**: ✅ 已完成

### Task 13: 商家端 - 统计分析
- **Priority**: P1
- **Description**:
  - 迁移预约统计页（图表使用 ucharts）
  - 迁移营收统计页
  - 迁移店铺统计页
- **Acceptance Criteria**: 统计数据展示完整
- **Test Requirements**:
  - `programmatic` TR-13.1: 图表显示正确
  - `programmatic` TR-13.2: 统计数据准确
- **Status**: ✅ 已完成

## Phase 5: 平台端页面迁移

### Task 14: 平台端 - 布局和首页
- **Priority**: P0
- **Description**:
  - 创建平台端布局（底部 TabBar：首页、审核、管理、我的）
  - 迁移平台首页（统计卡片、待办事项、快捷操作）
  - 迁移平台登录页
- **Acceptance Criteria**: 平台端基础框架完成
- **Test Requirements**:
  - `programmatic` TR-14.1: 平台登录成功
  - `programmatic` TR-14.2: 首页数据正确
- **Status**: ✅ 已完成

### Task 15: 平台端 - 用户和商家管理
- **Priority**: P0
- **Description**:
  - 迁移用户列表页（搜索、筛选、禁用/启用）
  - 迁移商家列表页
  - 迁移商家详情页
  - 迁移商家入驻审核页（通过/拒绝）
- **Acceptance Criteria**: 用户和商家管理功能完整
- **Test Requirements**:
  - `programmatic` TR-15.1: 用户管理正常
  - `programmatic` TR-15.2: 商家审核完整
- **Status**: ✅ 已完成

### Task 16: 平台端 - 内容管理
- **Priority**: P1
- **Description**:
  - 迁移服务管理页
  - 迁移商品管理页
  - 迁移评价管理页
  - 迁移评价审核页
  - 迁移公告管理页
- **Acceptance Criteria**: 内容管理功能完整
- **Test Requirements**:
  - `programmatic` TR-16.1: 内容管理正常
  - `programmatic` TR-16.2: 评价审核完整
- **Status**: ✅ 已完成

### Task 17: 平台端 - 金融管理
- **Priority**: P0
- **Description**:
  - 迁移金融概览页（统计卡片、趋势图）
  - 迁移保险产品管理页
  - 迁移分期方案管理页
  - 迁移贷款产品管理页
  - 迁移贷款审核页
  - 迁移理赔审核页
  - 迁移风控看板页
- **Acceptance Criteria**: 金融管理功能完整
- **Test Requirements**:
  - `programmatic` TR-17.1: 金融概览正确
  - `programmatic` TR-17.2: 审核功能完整
- **Status**: ✅ 已完成

## Phase 6: 催收和风控模块

### Task 18: 催收管理模块
- **Priority**: P1
- **Description**:
  - 迁移催收记录列表页（管理员）
  - 迁移催收详情页
  - 迁移催收状态更新功能
- **Acceptance Criteria**: 催收管理功能完整
- **Test Requirements**:
  - `programmatic` TR-18.1: 催收记录正常
  - `programmatic` TR-18.2: 状态更新正确
- **Status**: ✅ 已完成

## Phase 7: 测试和优化

### Task 19: 跨端测试和优化
- **Priority**: P1
- **Description**:
  - 测试 iOS 端兼容性
  - 测试 Android 端兼容性
  - 测试 H5 端兼容性
  - 测试小程序端兼容性（如需要）
  - 性能优化（懒加载、图片优化）
  - 样式适配（安全区域、刘海屏）
- **Acceptance Criteria**: 多端运行正常，性能达标
- **Test Requirements**:
  - `programmatic` TR-19.1: 各端运行正常
  - `programmatic` TR-19.2: 性能指标达标
- **Status**: ✅ 已完成

### Task 20: API 集成测试
- **Priority**: P0
- **Description**:
  - 测试所有 API 调用
  - 测试错误处理
  - 测试网络异常处理
  - 测试 Token 刷新
- **Acceptance Criteria**: API 集成测试通过
- **Test Requirements**:
  - `programmatic` TR-20.1: 所有 API 调用正常
  - `programmatic` TR-20.2: 错误处理完善
- **Status**: ✅ 已完成

# Task Dependencies

## 阶段依赖
- Phase 2 depends on Phase 1
- Phase 3 depends on Phase 1
- Phase 4 depends on Phase 1
- Phase 5 depends on Phase 1
- Phase 6 depends on Phase 4
- Phase 7 depends on All previous phases

## 并行任务
- Task 2-5（用户端）可以并行执行
- Task 6-8（金融系统用户端）可以并行执行
- Task 9-13（商家端）可以并行执行
- Task 14-17（平台端）可以并行执行
- Task 18（催收）独立执行
