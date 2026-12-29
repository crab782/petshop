# 主布局与导航组件

与 Vue 原项目 `AdminLayout.vue` / `UserLayout.vue` / `MerchantLayout.vue` / `DeveloperLayout.vue` / `BILayout.vue` 一一对应，使用 Tailwind + shadcn/ui 实现，不再依赖 Ant Design Layout。

## 目录结构

```
src/components/layout/
├── index.ts                      # 统一导出
├── layout.css                    # 移动端固定侧栏等响应式规则
├── Sidebar.tsx                   # 3 级递归菜单、折叠、展开、高亮
├── Header.tsx                    # 四端角色化顶部栏
├── BreadcrumbNav.tsx             # 面包屑（读取 handle.title，即 Vue meta.title）
├── Footer.tsx                    # 兼容旧版本的公共页脚（默认不渲染）
├── AdminLayout.tsx               # 平台端布局
├── UserLayout.tsx                # 用户端布局
├── MerchantLayout.tsx            # 商家端布局（含 OA 消息中心与 30s 未读轮询）
├── DeveloperLayout.tsx           # 开发者中心布局
├── BILayout.tsx                  # 商业智能布局
├── __tests__/layout.test.tsx     # 布局迁移测试
└── menuConfig/
    ├── types.ts                  # MenuItem / LayoutMenuIcon / HeaderUserMenuItem
    ├── adminMenuConfig.ts
    ├── userMenuConfig.ts
    ├── merchantMenuConfig.ts
    ├── developerMenuConfig.ts
    └── biMenuConfig.ts
```

## 路由集成

`src/router/views.ts` 已把 Vue 布局组件路径映射到 React 布局，布局内部通过 `<Outlet />` 渲染子路由，也支持传入 `children`：

```tsx
import { AdminLayout } from '@/components/layout'

// 作为路由 element 使用时自动渲染 <Outlet />
<Route path="/admin" element={<AdminLayout />} />

// 也可以直接包裹内容
<AdminLayout>
  <Dashboard />
</AdminLayout>
```

## 菜单配置

```tsx
import type { MenuItem } from '@/components/layout'

export const menuConfig: MenuItem[] = [
  { key: '/admin/dashboard', label: '后台首页', icon: Home },
  {
    key: 'oa',
    label: 'OA 管理',
    icon: Building2,
    children: [{ key: '/admin/oa/document', label: '公文管理', icon: FileText }],
  },
]
```

- `icon` 接受 `lucide-react` 图标组件、ReactNode 或旧 AntD 图标名称字符串（回退占位图标）。
- `key` 为路由路径时，`Sidebar` 按 `pathname === key` 精确高亮，并自动展开当前路径的所有父级菜单。
- 折叠宽度为 `w-16`，展开宽度按端区分：`w-52`（Admin/User）、`w-[200px]`（Merchant/BI）、`w-[220px]`（Developer）。

## 鉴权与退出

按 Vue 原项目三端 token 键清理并跳转，同时调用对应 Zustand store 的 `logout()`：

| 端 | localStorage / sessionStorage 键 | 退出跳转 |
|---|---|---|
| Admin | `admin_token`、`adminInfo` | `/admin/login` |
| Merchant | `merchant_token`、`merchant_info` | `/merchant/login` |
| User | `user_token`、`userInfo` | `/login` |
| Developer | `user_token`（二次确认后） | `/user/home` |

权限守卫仍由 `src/router/permission.tsx` 统一管理；布局不再自行做错误的 `token` 检查。

## 响应式

`layout.css` 在 `max-width: 768px` 时将侧栏置为 `position: fixed`，与 Vue 原布局一致；商家端侧栏位于 `top: 60px`，其余端位于 `top: 0`。
