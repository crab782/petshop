# 布局组件使用指南

## 概述

本项目提供了三端布局组件，分别对应用户端、商家端和平台端。每个布局组件都包含以下功能：

- 侧边栏导航菜单（支持折叠）
- 顶部导航栏（用户信息、消息、设置）
- 面包屑导航
- 页脚
- 响应式设计（移动端适配）

## 目录结构

```
src/components/layout/
├── index.ts                      # 组件导出
├── layout.css                    # 布局样式
├── Sidebar.tsx                   # 侧边栏组件
├── Header.tsx                    # 顶部栏组件
├── BreadcrumbNav.tsx             # 面包屑导航
├── Footer.tsx                    # 页脚组件
├── UserLayout.tsx                # 用户端布局
├── MerchantLayout.tsx            # 商家端布局
├── AdminLayout.tsx               # 平台端布局
└── menuConfig/
    ├── userMenuConfig.ts         # 用户端菜单配置
    ├── merchantMenuConfig.ts     # 商家端菜单配置
    └── adminMenuConfig.ts        # 平台端菜单配置
```

## 快速开始

### 1. 在路由中使用布局组件

```tsx
import { UserLayout } from '@/components/layout'

// 在路由组件中使用
const UserRoutes = () => {
  return (
    <UserLayout>
      <Routes>
        <Route path="/user/services" element={<ServiceList />} />
        <Route path="/user/orders" element={<OrderList />} />
      </Routes>
    </UserLayout>
  )
}
```

### 2. 在页面组件中使用

```tsx
import { UserLayout } from '@/components/layout'

const ServiceListPage = () => {
  return (
    <UserLayout>
      <div>
        <h1>服务列表</h1>
        {/* 页面内容 */}
      </div>
    </UserLayout>
  )
}
```

## 组件 API

### UserLayout

用户端布局组件

```tsx
interface UserLayoutProps {
  children?: React.ReactNode      // 子组件
  showBreadcrumb?: boolean        // 是否显示面包屑，默认 true
  showFooter?: boolean            // 是否显示页脚，默认 true
  sidebarTheme?: 'light' | 'dark' // 侧边栏主题，默认 'dark'
  style?: CSSProperties           // 自定义样式
}
```

### MerchantLayout

商家端布局组件

```tsx
interface MerchantLayoutProps {
  children?: React.ReactNode      // 子组件
  showBreadcrumb?: boolean        // 是否显示面包屑，默认 true
  showFooter?: boolean            // 是否显示页脚，默认 true
  sidebarTheme?: 'light' | 'dark' // 侧边栏主题，默认 'dark'
  style?: CSSProperties           // 自定义样式
}
```

### AdminLayout

平台端布局组件

```tsx
interface AdminLayoutProps {
  children?: React.ReactNode      // 子组件
  showBreadcrumb?: boolean        // 是否显示面包屑，默认 true
  showFooter?: boolean            // 是否显示页脚，默认 true
  sidebarTheme?: 'light' | 'dark' // 侧边栏主题，默认 'dark'
  style?: CSSProperties           // 自定义样式
}
```

## 菜单配置

### 自定义菜单

可以通过修改菜单配置文件来自定义导航菜单：

```tsx
// src/components/layout/menuConfig/userMenuConfig.ts
export const userMenuConfig: MenuItem[] = [
  {
    key: '/user',
    label: '首页',
    icon: 'HomeOutlined',
  },
  {
    key: '/user/services',
    label: '服务列表',
    icon: 'ShopOutlined',
  },
  // 添加更多菜单项...
]
```

### MenuItem 类型

```tsx
interface MenuItem {
  key: string           // 菜单项唯一标识（路由路径）
  label: string         // 菜单项显示文本
  icon?: string         // 图标名称（Ant Design Icons）
  children?: MenuItem[] // 子菜单项
}
```

### 支持的图标

- HomeOutlined - 首页
- ShopOutlined - 商店
- ToolOutlined - 工具
- CalendarOutlined - 日历
- FileTextOutlined - 文档
- UserOutlined - 用户
- SettingOutlined - 设置
- BellOutlined - 消息
- StarOutlined - 收藏
- EnvironmentOutlined - 地址
- CommentOutlined - 评论
- UndoOutlined - 售后
- TicketOutlined - 优惠券
- WalletOutlined - 钱包
- TeamOutlined - 团队
- BarChartOutlined - 统计
- DollarOutlined - 财务
- ShoppingOutlined - 商品

## 响应式设计

### 移动端适配

布局组件自动适配移动端设备：

- **桌面端** (> 1024px): 显示完整侧边栏
- **平板端** (768px - 1024px): 侧边栏宽度缩小
- **移动端** (< 768px): 隐藏侧边栏，使用汉堡菜单

### 响应式示例

```tsx
// 移动端自动显示汉堡菜单按钮
<Header
  mobileMenuVisible={mobileMenuVisible}
  onMobileMenuChange={setMobileMenuVisible}
/>
```

## 与路由集成

### 在路由守卫中使用

```tsx
import { UserLayout, MerchantLayout, AdminLayout } from '@/components/layout'
import { useUserStore } from '@/stores/useUserStore'
import { useMerchantStore } from '@/stores/useMerchantStore'
import { useAdminStore } from '@/stores/useAdminStore'

const AppRoutes = () => {
  const { userInfo } = useUserStore()
  const { merchantInfo } = useMerchantStore()
  const { adminInfo } = useAdminStore()

  const Layout = userInfo 
    ? UserLayout 
    : merchantInfo 
    ? MerchantLayout 
    : adminInfo 
    ? AdminLayout 
    : Fragment

  return (
    <Layout>
      <Routes>
        {/* 路由配置 */}
      </Routes>
    </Layout>
  )
}
```

## 自定义样式

### 覆盖默认样式

```tsx
import './custom-layout.css'

<UserLayout
  style={{
    background: '#f0f2f5',
  }}
>
  {/* 内容 */}
</UserLayout>
```

### 自定义 CSS 类

```css
/* 自定义侧边栏宽度 */
.custom-sider {
  width: 256px !important;
}

/* 自定义 Header 高度 */
.custom-header {
  height: 80px !important;
}
```

## 状态管理

布局组件与 Zustand Store 集成：

### 用户端

```tsx
import { useUserStore } from '@/stores/useUserStore'

const { userInfo, setUserInfo, clearUserInfo } = useUserStore()
```

### 商家端

```tsx
import { useMerchantStore } from '@/stores/useMerchantStore'

const { merchantInfo, setMerchantInfo, clearMerchantInfo } = useMerchantStore()
```

### 平台端

```tsx
import { useAdminStore } from '@/stores/useAdminStore'

const { adminInfo, setAdminInfo, clearAdminInfo } = useAdminStore()
```

## 功能特性

### 1. 侧边栏折叠

- 支持点击按钮折叠/展开
- 折叠时显示图标，展开时显示完整菜单
- 自动保存折叠状态

### 2. 面包屑导航

- 自动生成基于路由的面包屑
- 支持点击导航
- 支持自定义面包屑项

### 3. 用户菜单

- 显示用户头像和名称
- 下拉菜单包含个人中心、设置、退出登录
- 消息通知 badge

### 4. 响应式

- 自动检测设备类型
- 移动端使用抽屉式菜单
- 自适应布局

## 注意事项

1. **登录验证**: 布局组件会自动检查 token，未登录会跳转到登录页
2. **Store 依赖**: 确保对应的 Store 已正确初始化
3. **路由配置**: 确保路由路径与菜单配置一致
4. **样式引入**: 确保在应用中引入了 `layout.css`

## 示例代码

### 完整的页面示例

```tsx
import React from 'react'
import { UserLayout } from '@/components/layout'
import { Card, Table } from 'antd'

const ServiceListPage = () => {
  const columns = [
    { title: '服务名称', dataIndex: 'name' },
    { title: '价格', dataIndex: 'price' },
  ]

  return (
    <UserLayout>
      <Card title="服务列表">
        <Table columns={columns} dataSource={[]} />
      </Card>
    </UserLayout>
  )
}

export default ServiceListPage
```

## 常见问题

### Q: 如何隐藏面包屑导航？

```tsx
<UserLayout showBreadcrumb={false}>
  {/* 内容 */}
</UserLayout>
```

### Q: 如何隐藏页脚？

```tsx
<UserLayout showFooter={false}>
  {/* 内容 */}
</UserLayout>
```

### Q: 如何更改侧边栏主题？

```tsx
<UserLayout sidebarTheme="light">
  {/* 内容 */}
</UserLayout>
```

### Q: 移动端菜单不显示怎么办？

确保 `Header` 组件的 `mobileMenuVisible` 和 `onMobileMenuChange` 属性正确传递。

## 更新日志

- **v1.0.0**: 初始版本
  - 支持三端布局
  - 响应式设计
  - 菜单配置化
  - 与路由集成
