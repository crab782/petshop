# 移动端适配方案 - Tasks

## Phase 1: 技术选型和环境搭建

### [x] Task 1: 搭建移动端开发环境
- **Priority**: P0
- **Description**:
  - 选择技术栈（推荐 Uni-app + Vue3 + TypeScript）
  - 安装 HBuilderX 开发工具
  - 配置小程序开发环境（微信开发者工具）
  - 创建 Uni-app 项目
  - 配置 uView UI 组件库
  - 配置项目目录结构
- **Acceptance Criteria**: 开发环境搭建完成，可以正常运行
- **Status**: ✅ 已完成

## Phase 2: 用户认证模块

### [x] Task 2: 实现用户认证
- **Priority**: P0
- **Description**:
  - 实现微信登录（获取用户信息、unionid 绑定）
  - 实现手机号验证码登录
  - 实现账号绑定功能
  - 实现 Token 管理和自动刷新
  - 实现登录状态保持
  - 创建登录页面、注册页面
- **Acceptance Criteria**: 用户可以正常登录和注册
- **Status**: ✅ 已完成

## Phase 3: 核心业务模块

### [x] Task 3: 服务预约模块
- **Priority**: P0
- **Description**:
  - 创建服务列表页面（支持搜索和筛选）
  - 创建服务详情页面
  - 创建预约表单页面
  - 创建预约记录页面
  - 实现预约提交 API 对接
  - 实现预约取消和修改
- **Acceptance Criteria**: 用户可以完整预约流程
- **Status**: ✅ 已完成

### [x] Task 4: 订单管理模块
- **Priority**: P0
- **Description**:
  - 创建订单列表页面（全部/待支付/待使用/已完成）
  - 创建订单详情页面
  - 集成微信支付
  - 实现订单评价功能
  - 实现申请退款功能
  - 创建支付结果页面
- **Acceptance Criteria**: 用户可以查看和支付订单
- **Status**: ✅ 已完成

### [x] Task 5: 消息中心模块
- **Priority**: P0
- **Description**:
  - 创建消息列表页面
  - 创建消息详情页面
  - 实现消息推送接收
  - 实现一键已读功能
  - 实现未读数量角标显示
  - 对接消息系统 API
- **Acceptance Criteria**: 用户可以接收和查看消息
- **Status**: ✅ 已完成

### [x] Task 6: 个人中心模块
- **Priority**: P0
- **Description**:
  - 创建个人中心页面
  - 实现个人信息编辑
  - 实现我的宠物管理
  - 实现地址管理
  - 实现收藏管理
  - 实现设置页面
- **Acceptance Criteria**: 用户可以管理个人信息
- **Status**: ✅ 已完成

## Phase 4: 数据同步和离线支持

### [x] Task 7: 实现数据同步
- **Priority**: P0
- **Description**:
  - 实现本地数据缓存（使用 uni.setStorage）
  - 实现增量数据同步
  - 实现数据冲突解决
  - 实现同步状态显示
  - 封装统一的请求层（拦截器、错误处理）
- **Acceptance Criteria**: 数据可以正常同步
- **Status**: ✅ 已完成

### [x] Task 8: 实现离线支持
- **Priority**: P1
- **Description**:
  - 实现网络状态检测
  - 实现离线操作队列
  - 实现网络恢复自动同步
  - 实现离线提示
  - 优化首屏加载速度
- **Acceptance Criteria**: 支持离线操作
- **Status**: ✅ 已完成

## Phase 5: 后端 API 适配

### [x] Task 9: 移动端 API 开发
- **Priority**: P0
- **Description**:
  - 创建移动端专用 Controller
  - 优化 API 响应格式
  - 实现图片压缩上传
  - 实现接口签名验证
  - 添加移动端 API 文档
- **Acceptance Criteria**: API 接口满足移动端需求
- **Status**: ✅ 已完成

## Phase 6: 测试和发布

### [ ] Task 10: 测试和优化
- **Priority**: P1
- **Description**:
  - 功能测试（所有功能点）
  - 兼容性测试（不同机型、平台）
  - 性能测试（加载速度、内存占用）
  - 用户体验优化
  - Bug 修复
- **Acceptance Criteria**: 所有测试通过
- **Status**: ⏳ 待完成

### [ ] Task 11: 发布上线
- **Priority**: P1
- **Description**:
  - 配置小程序服务器域名
  - 提交微信小程序审核
  - 准备上架材料（截图、说明）
  - 发布上线
  - 用户反馈收集
- **Acceptance Criteria**: 小程序成功上线
- **Status**: ⏳ 待完成

# Task Dependencies
- Task 2 depends on Task 1 ✅
- Task 3 depends on Task 2 ✅
- Task 4 depends on Task 2 ✅
- Task 5 depends on Task 2 ✅
- Task 6 depends on Task 2 ✅
- Task 7 depends on Task 3, Task 4 ✅
- Task 8 depends on Task 7 ✅
- Task 9 depends on Task 3, Task 4 ✅
- Task 10 depends on All tasks ⏳
- Task 11 depends on Task 10 ⏳

# 实现摘要

## 已完成任务 (Task 1-9)

### 前端部分 (petshop-mobile)

#### 目录结构
```
petshop-mobile/
├── src/
│   ├── api/              # API调用模块
│   │   ├── auth.ts       # 认证API
│   │   ├── service.ts    # 服务API
│   │   ├── appointment.ts # 预约API
│   │   ├── order.ts      # 订单API
│   │   ├── message.ts    # 消息API
│   │   ├── user.ts       # 用户API
│   │   └── index.ts      # 导出
│   ├── components/       # 公共组件
│   ├── composables/      # 组合式函数
│   ├── pages/            # 页面组件
│   │   ├── index/        # 首页
│   │   ├── login/        # 登录
│   │   ├── service/      # 服务（列表、详情、预约）
│   │   ├── order/        # 订单（列表、详情）
│   │   ├── message/      # 消息（列表、详情）
│   │   ├── user/         # 个人中心（首页、信息、宠物、地址、收藏、设置）
│   │   └── appointment/  # 预约记录
│   ├── stores/           # Pinia状态管理
│   │   ├── user.ts       # 用户状态
│   │   ├── message.ts    # 消息状态
│   │   ├── userdata.ts   # 用户数据状态
│   │   ├── offline.ts    # 离线状态
│   │   └── index.ts      # 导出
│   ├── types/            # TypeScript类型定义
│   │   └── index.ts
│   ├── utils/            # 工具函数
│   │   ├── index.ts      # 通用工具
│   │   └── request.ts    # 请求封装
│   ├── App.vue
│   ├── main.ts
│   ├── manifest.json
│   └── pages.json
```

#### 关键功能点

1. **用户认证模块**
   - 手机号验证码登录
   - 密码登录
   - 微信登录
   - Token管理和自动刷新
   - 登录状态保持

2. **服务预约模块**
   - 服务列表（搜索、筛选、分类）
   - 服务详情（轮播图、价格、评价）
   - 预约表单（宠物选择、时间选择、联系人）
   - 预约记录管理

3. **订单管理模块**
   - 订单列表（状态筛选）
   - 订单详情
   - 微信支付集成
   - 订单评价
   - 申请退款

4. **消息中心模块**
   - 消息列表
   - 消息详情
   - 未读角标
   - 一键已读

5. **个人中心模块**
   - 个人信息编辑
   - 宠物管理
   - 地址管理
   - 收藏管理
   - 设置页面

6. **数据同步和离线支持**
   - 本地数据缓存
   - 网络状态检测
   - 离线操作队列
   - 自动同步

### 后端部分 (Spring Boot)

#### 移动端API Controller
```
src/main/java/com/petshop/controller/mobile/
├── MobileAuthController.java        # 认证API
├── MobileServiceController.java     # 服务API
├── MobileAppointmentController.java # 预约API
├── MobileOrderController.java       # 订单API
├── MobileMessageController.java     # 消息API
└── MobileUserController.java        # 用户API
```

#### API端点

1. **认证API** (`/api/mobile/auth`)
   - POST `/login` - 登录（手机号/密码）
   - POST `/wechat` - 微信登录
   - POST `/send-code` - 发送验证码
   - POST `/bind-phone` - 绑定手机号
   - POST `/refresh` - 刷新Token
   - POST `/logout` - 退出登录
   - GET `/user-info` - 获取用户信息
   - PUT `/user-info` - 更新用户信息

2. **服务API** (`/api/mobile/service`)
   - GET `/list` - 服务列表
   - GET `/{id}` - 服务详情
   - GET `/categories` - 服务分类
   - GET `/recommend` - 推荐服务

3. **预约API** (`/api/mobile/appointment`)
   - POST `/create` - 创建预约
   - GET `/list` - 预约列表
   - GET `/{id}` - 预约详情
   - POST `/cancel` - 取消预约
   - PUT `/{id}` - 修改预约

4. **订单API** (`/api/mobile/order`)
   - POST `/create` - 创建订单
   - GET `/list` - 订单列表
   - GET `/{orderNo}` - 订单详情
   - POST `/pay` - 支付订单
   - POST `/cancel` - 取消订单
   - POST `/refund` - 申请退款
   - POST `/confirm` - 确认完成
   - POST `/review` - 评价订单

5. **消息API** (`/api/mobile/message`)
   - GET `/list` - 消息列表
   - GET `/{id}` - 消息详情
   - POST `/read` - 标记已读
   - POST `/read-all` - 全部已读
   - GET `/unread-count` - 未读数量
   - DELETE `/{id}` - 删除消息

6. **用户API** (`/api/mobile/user`)
   - GET `/profile` - 个人信息
   - PUT `/profile` - 更新信息
   - POST `/upload-avatar` - 上传头像
   - GET/POST/PUT/DELETE `/pets` - 宠物管理
   - GET/POST/PUT/DELETE `/addresses` - 地址管理
   - GET/POST/DELETE `/favorites` - 收藏管理

## 待完成任务 (Task 10-11)

- Task 10: 测试和优化
- Task 11: 发布上线
