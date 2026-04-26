# 宠物服务平台安卓应用前端规格说明

## 1. 背景与目标

### 1.1 项目背景
宠物服务平台现有用户端Web前端（Vue 3 + TypeScript），需要开发一个安卓移动应用前端，确保用户体验连贯性和功能一致性，同时通过API接口与现有Java后端系统进行数据通信，实现后端服务的完全复用。

### 1.2 项目目标
- 开发一个原生安卓应用前端，界面与功能与现有Web端保持一致
- 通过RESTful API与Java后端通信，复用所有后端服务
- 适配主流安卓设备屏幕尺寸（4.7寸至6.7寸）
- 符合安卓设计规范（Material Design）
- 保证功能完整性、性能优化和代码可维护性

### 1.3 技术选型
- **跨平台框架**: Capacitor 6.x（Vue 3项目原生包装）
- **前端框架**: Vue 3.5 + TypeScript
- **移动端UI组件库**: Vant 4.x（轻量级移动端组件库）
- **状态管理**: Pinia 3.x
- **路由**: Vue Router 5.x
- **HTTP客户端**: Axios（与现有前端保持一致）
- **构建工具**: Vite 8.x

## 2. 功能模块分析

### 2.1 现有用户端Web页面结构

| 模块 | 页面 | 功能描述 |
|------|------|----------|
| 布局 | UserLayout.vue | 顶部导航、侧边栏菜单、用户信息、退出登录 |
| 首页 | user-home/index.vue | 欢迎信息、统计卡片、最近活动、推荐服务、快捷入口、商家浏览 |
| 认证 | login/register | 用户登录、注册 |
| 宠物管理 | user-pets/index.vue, pet-edit/index.vue | 宠物CRUD、搜索筛选 |
| 服务浏览 | service-list/index.vue, service-detail/index.vue | 服务列表、详情、预约 |
| 商家浏览 | user-merchant/index.vue, user-shop/index.vue | 商家列表、商家详情 |
| 预约管理 | user-appointments/index.vue, appointment-confirm/index.vue | 预约列表、创建预约 |
| 商品浏览 | product-detail/index.vue | 商品详情 |
| 购物车 | user-cart/index.vue | 购物车管理 |
| 订单管理 | user-orders/index.vue, order-detail/index.vue | 商品订单、服务预约订单 |
| 评价管理 | user-reviews/index.vue, my-reviews/index.vue | 评价列表、我的评价 |
| 个人中心 | user-profile/index.vue, profile-edit/index.vue | 个人信息、编辑资料 |
| 收货地址 | addresses/index.vue | 地址管理CRUD、默认设置 |
| 消息通知 | notifications/index.vue | 通知列表、已读/未读 |
| 公告 | user-announcements/index.vue, announcement-detail/index.vue | 公告列表、详情 |
| 收藏 | user-favorites/index.vue | 收藏商家/服务 |
| 搜索 | search/index.vue | 商品/服务/商家搜索 |
| 支付 | checkout/index.vue, pay/index.vue | 订单确认、支付 |

### 2.2 移动端功能适配

#### 2.2.1 布局重构
- 将侧边栏菜单改为底部Tab导航栏（5个主要Tab）
- 顶部导航栏显示页面标题和返回按钮
- 使用移动端手势操作（下拉刷新、上拉加载更多）

#### 2.2.2 底部Tab导航结构
```
Tab 1: 首页 (首页浏览、快捷入口)
Tab 2: 商家 (商家列表、服务浏览)
Tab 3: 预约 (我的预约、预约日历)
Tab 4: 订单 (商品订单、预约订单)
Tab 5: 我的 (个人信息、设置)
```

#### 2.2.3 页面适配要点
- 所有列表页支持下拉刷新、上拉加载
- 表单页简化字段，移动端适配输入
- 图片列表改为卡片式布局
- 模态对话框改为全屏底部弹窗

## 3. API接口对接

### 3.1 现有API模块（e:\g\petshop\petshop-vue\src\api\）

| API模块 | 接口数量 | 主要功能 |
|---------|----------|----------|
| user.ts | 50+ | 用户、宠物、地址、收藏、评价、订单相关API |
| auth.ts | 5 | 登录、注册、验证码 |
| merchant.ts | 10+ | 商家信息、服务、商品 |
| product.ts | 15+ | 商品查询、分类 |
| appointment.ts | 10+ | 预约管理 |
| notification.ts | 5 | 消息通知 |
| announcement.ts | 5 | 公告 |
| request.ts | - | HTTP请求封装、JWT拦截 |

### 3.2 移动端API适配策略
1. 复用现有API定义文件
2. 适配Vant的请求封装方式
3. 保持JWT Token认证机制
4. 统一错误处理和消息提示

## 4. 设计规范

### 4.1 视觉规范

#### 颜色体系
```
主色（Primary）: #4CAF50 (绿色，对应现有Web端)
辅助色（Secondary）: #409EFF (蓝色)
警告色（Warning）: #E6A23C (橙色)
危险色（Danger）: #F56C6C (红色)
成功色（Success）: #67C23A (浅绿)
信息色（Info）: #909399 (灰色)
背景色（Background）: #F5F5F5
卡片背景: #FFFFFF
文字主色: #333333
文字辅色: #666666
文字占位: #C0C4CC
边框色: #E0E0E0
```

#### 字体规范
```
标题大字: 20px, font-weight: bold
标题小字: 18px, font-weight: bold
正文大字: 16px, font-weight: normal
正文字: 14px, font-weight: normal
辅助文字: 12px, font-weight: normal
```

#### 间距规范
```
页面内边距: 16px
卡片内边距: 12px
元素间距（小）: 8px
元素间距（中）: 12px
元素间距（大）: 16px
```

#### 圆角规范
```
小圆角（按钮、标签）: 4px
中圆角（卡片）: 8px
大圆角（弹窗）: 12px
全圆角（头像）: 50%
```

### 4.2 组件规范

#### 移动端组件选择（基于Vant 4）
- NavBar: 顶部导航栏
- Tabbar: 底部标签栏
- List: 列表（支持下拉刷新、上拉加载）
- Card: 卡片
- Cell: 单元格
- Field: 表单输入
- Button: 按钮
- Dialog: 对话框
- PullRefresh: 下拉刷新
- Empty: 空状态
- Loading: 加载状态
- Skeleton: 骨架屏
- Popup: 弹出层
- SwipeCell: 滑动删除
- Rate: 评分
- Tag: 标签
- Badge: 徽标

### 4.3 交互规范

#### 手势操作
- 下拉刷新：列表页标配
- 上拉加载：分页列表标配
- 左滑删除：列表操作
- 点击反馈：100ms延迟高亮

#### 页面跳转
- 推栈式导航（类似微信）
- 底部弹窗替代模态框
- 返回顶部按钮（长列表）

#### 加载状态
- 骨架屏：首次加载
- Loading图标：操作中
- 空状态：数据为空

## 5. 性能优化

### 5.1 首屏加载优化
- 路由懒加载
- 图片懒加载
- 骨架屏占位
- 本地缓存策略

### 5.2 运行时优化
- 列表虚拟滚动（长列表）
- 防抖节流（搜索、输入）
- 缓存策略（API响应缓存）

### 5.3 包体积优化
- 按需引入Vant组件
- 图片资源压缩
- 代码分割

## 6. 项目结构

```
petshop-android/
├── src/
│   ├── api/                    # API接口（复用现有）
│   │   ├── request.ts         # HTTP请求封装
│   │   ├── user.ts            # 用户相关API
│   │   ├── auth.ts            # 认证API
│   │   ├── merchant.ts         # 商家API
│   │   └── ...
│   ├── assets/                 # 静态资源
│   │   ├── images/
│   │   └── styles/
│   ├── components/             # 公共组件
│   │   ├── HeaderBar.vue
│   │   ├── TabBar.vue
│   │   ├── EmptyState.vue
│   │   └── ...
│   ├── composables/            # 组合式函数
│   │   ├── useUser.ts
│   │   ├── useCart.ts
│   │   └── ...
│   ├── pages/                 # 页面（按模块组织）
│   │   ├── home/
│   │   ├── merchant/
│   │   ├── service/
│   │   ├── appointment/
│   │   ├── order/
│   │   ├── cart/
│   │   ├── profile/
│   │   └── ...
│   ├── router/                # 路由配置
│   │   └── index.ts
│   ├── stores/                 # Pinia状态管理
│   │   ├── user.ts
│   │   ├── cart.ts
│   │   └── ...
│   ├── types/                 # TypeScript类型定义
│   │   └── index.ts
│   ├── utils/                 # 工具函数
│   │   └── ...
│   ├── App.vue
│   └── main.ts
├── capacitor.config.ts         # Capacitor配置
├── vite.config.ts             # Vite配置
├── package.json
└── tsconfig.json
```

## 7. 安卓特定适配

### 7.1 屏幕适配
- 使用vw/vh和flexbox布局
- 字体使用rem或px固定值
- 图片使用srcset处理多分辨率

### 7.2 系统集成
- 状态栏颜色适配
- 导航栏处理
- 物理返回键处理
- 软键盘处理

### 7.3 原生能力（可选）
- 相机（头像上传）
- 地理位置（商家定位）
- 推送通知

## 8. 影响范围

### 8.1 受影响的现有系统
- 后端API（需确认移动端特定需求）
- 无需修改，现有API已支持移动端访问

### 8.2 新增文件
- 移动端前端完整项目（约150-200个文件）

### 8.3 可复用资源
- API定义（直接复用）
- 类型定义（需适配）
- 业务逻辑（Vue组合式函数可迁移）

## 9. 开发计划

### Phase 1: 项目搭建
- [ ] 创建Capacitor + Vue 3项目
- [ ] 配置Vant组件库
- [ ] 配置路由和状态管理
- [ ] 适配API请求模块

### Phase 2: 基础架构
- [ ] 布局组件（HeaderBar、TabBar）
- [ ] 登录/注册页面
- [ ] 用户信息管理

### Phase 3: 核心功能
- [ ] 首页
- [ ] 商家/服务浏览
- [ ] 宠物管理
- [ ] 预约管理
- [ ] 购物车/订单

### Phase 4: 完善功能
- [ ] 地址管理
- [ ] 评价管理
- [ ] 消息通知
- [ ] 个人设置

### Phase 5: 优化上线
- [ ] 性能优化
- [ ] 打包配置
- [ ] 真机测试
