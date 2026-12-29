# Vue Router → React Router 迁移方案

> 配套文档：`REACT_MIGRATION_DEPENDENCIES.md`、`REACT_MIGRATION_ENTRY_INIT.md`。
> 基于 `src/router/index.ts`（约 1349 行）、`src/router/modules/`（18 个模块）、`src/router/permission.ts` 及全量跳转调用统计。

## 1. 现状总览

| 指标 | 数值 |
|---|---:|
| 运行时路由总数（`router.getRoutes()`） | 573 |
| 命名路由 / 未命名路由 | 552 / 21 |
| 路由模块文件 | `index.ts` + `modules/` 18 个 + `permission.ts` |
| 嵌套深度分布 | 1 层 11、2 层 192、3 层 249、4 层 121 |
| 动态参数路由 | 54（`:id` 42、`:id?` 11、`:processInstanceId` 1） |
| redirect 路由 | 59 |
| 404 / catch-all 路由 | 0（缺失） |
| 全局守卫 | 2 个 `beforeEach` + 1 个 `afterEach`；无 `beforeEnter` |
| 布局组件 | UserLayout 63、MerchantLayout 138、AdminLayout 285、DeveloperLayout 10 |

## 2. 路由层级结构

顶层路由分组与挂载方式（修复后的现状）：

```text
routes (createRouter, createWebHistory)
├─ /                       redirect → /user/home
├─ /about /login /register /forgot-password
├─ /merchant/register
├─ /merchant/his            HISRoutes（整对象，meta.requiresAuth + role=merchant）
├─ /merchant/erp            ERPRoutes（整对象，redirect → /merchant/erp/inventory）
├─ /user                    UserLayout.vue（63 条）
│   └─ home / products / service / orders / pay / pets / appointments / finance / ...
├─ /merchant                MerchantLayout.vue（138 条）
│   └─ home / shop / appointments / medical-record / pms / oa / crm / ...
├─ /admin                   AdminLayout.vue（285 条）
│   ├─ dashboard / users / merchants / roles / audit / risk / erp / pms / oa / crm / ...
│   ├─ /admin/bi            BIRoutes（含 BILayout.vue + bi-dashboard 等）
│   ├─ /admin/workflow      WorkflowRoutes
│   ├─ /admin/api-management OpenApiRoutes
│   └─ ...ComplianceRoutes / AuditRoutes / AdminOARoutes / AdminERPRoutes / AdminPMSRoutes
├─ /developer               DeveloperLayout.vue（10 条）
└─ /pms                     AdminPMSRoutes 顶层挂载
```

层级特点：
- 绝大多数页面位于 2～4 层嵌套（布局 → 分组 → 页面，或 布局 → 域 → 子分组 → 页面）。
- 存在「命名父路由 + 空路径子路由」结构约 30 组（Vue Router 正常嵌套，父 name 可渲染子页面），React Router 中应改为 `index: true` 或显式子路由，避免同名路径重复。
- `index.ts` 与 `modules/*` 混用「整对象插入」「展开 `.children`」「按索引取 `CRMRoutes[1]`」三种装配方式，迁移时应统一为 `RouteObject[]`。

## 3. 动态路由与重定向

### 3.1 动态参数（54 条）
- `:id`（42 条）：用户端商品/订单/服务/宠物/公告/拍卖/领养/繁殖/转让详情，商家端 HIS 病历/诊疗/检查/住院详情、CRP 服务请求、贷款详情，平台端 OA 文档/会议/任务/物料、CRM 用户/工单、BI 推荐、信用调整、工作流定义、异常详情等。
- `:id?`（11 条）：各类「新增/编辑」页，`id` 缺省表示新增，例如 `/merchant/his/medical-record/edit/:id?`、`/merchant/pms/appointments/edit/:id?`、`/user/pets/edit/:id`。**React Router v7 不支持可选段 `?` 语法**，需拆为两条路由（`/edit` 与 `/edit/:id`）或统一用 `/edit/:id?` 的查询参数形式（推荐 `/edit` + `/edit/:id` 共用同一组件）。
- `:processInstanceId`（1 条）：`/admin/workflow/instances/:processInstanceId`。

### 3.2 重定向（59 条）
典型形态：根路径 `/` → `/user/home`、三端入口 `/user` → `/user/home`、`/merchant` → `/merchant/home`、`/admin` → `/admin/dashboard`、`/merchant/erp` → `/merchant/erp/inventory`、旧版运营路径兼容重定向（`operations/qualifications` → `operations/shop-qualification` 等）。

React Router 对应 `{ path: '...', element: <Navigate to="..." replace /> }`，或在 data router 中使用 `redirect()` loader。

## 4. 路由守卫（执行时序）

| 顺序 | 文件 | 钩子 | 逻辑 |
|---|---|---|---|
| 1 | `src/router/index.ts:1364` | `router.beforeEach` | 读取 `to.meta.title` 设置 `document.title = '${title} - 宠物服务平台'`，否则设为默认标题；`next()` |
| 2 | `src/router/permission.ts:11` | `router.beforeEach` | 按 `to.meta.role` 选择 `useAdminStore` / `useMerchantStore` / `useUserStore`；若 `meta.requiresAuth` 且 `!authStore.isLoggedIn`，跳转 `admin-login` / `merchant-login` / `login` 并带 `query.redirect = to.fullPath` |
| 2b | `src/router/permission.ts:39` | 同上 | 已登录用户访问对应登录页时重定向到 `user-home` / `merchant-home` / `admin-dashboard` |
| 3 | `src/router/permission.ts:55` | `router.afterEach` | `window.scrollTo(0, 0)` |

`meta.role` 取值分布：`admin` 39、`merchant` 4、`user` 2；`meta.requiresAuth` 定义 246 处。鉴权判断仅依赖 `isLoggedIn`（即 token 非空），**未校验角色与权限码**。

## 5. 权限控制现状

| 机制 | 定义量 | 实际是否生效 | React 处理 |
|---|---:|---|---|
| `meta.requiresAuth` | 246 | 是（`permission.ts`） | `<RequireAuth>` 或 `loader` |
| `meta.role` | 45 | 是（选择鉴权 store 与登录跳转目标） | `<RequireAuth role="admin">` |
| `meta.permission` | 14 | 否（仅 `src/test/erp/permission-route.test.ts` 断言，守卫未读取） | 可保留在 `handle` 中备用，暂不阻断 |
| `v-permission` 指令 | 注册于 `main.ts` | 否（模板中 **0 处**使用） | 直接删除，无需实现 `<Can>` |
| `ERP_PERMISSIONS` 常量 | `src/constants/erpPermissions.ts` | 否（仅角色编辑页表单勾选） | 原样保留常量供后续接入 |

结论：迁移时只需实现**三端登录态 + 角色守卫**，按钮级权限可留待后续统一补齐。

## 6. 路由元信息（meta）

| 字段 | 出现次数 | 消费方 |
|---|---:|---|
| `title` | 553 | `router.beforeEach` 设置 `document.title`；`BILayout.vue:87` 面包屑 |
| `requiresAuth` | 246 | `permission.ts` 守卫 |
| `icon` | 87 | 未被代码读取（菜单为硬编码数组） |
| `role` | 45 | `permission.ts` 守卫 |
| `hidden` | 7 | 未被代码读取 |
| `activeMenu` | 4 | 未被代码读取 |
| `permission` | 14 | 仅测试文件读取 |

React Router 中 `meta` 可通过 `RouteObject.handle`（TypeScript 模块增强声明 `Handle`）保存，标题由根布局 `useMatches()` 读取，鉴权由 `loader` 或包装 element 读取；`icon`/`hidden`/`activeMenu` 未使用，迁移时可暂不携带。

## 7. 跳转逻辑统计

| API / 用法 | 出现次数 | React Router 对应 |
|---|---:|---|
| `router.push(...)` | 451 | `navigate(...)` |
| `router.back()` | 139 | `navigate(-1)` |
| `<router-link>` / `<RouterLink>` | 66 / 21 | `<Link to={...}>` / `<NavLink>` |
| `useRouter()` | 269 | `useNavigate()` |
| `useRoute()` | 120 | `useParams()` / `useSearchParams()` / `useLocation()` / `useMatches()` |
| `router.push({ name, params })` | 8 | 按 name 跳转需先解析为路径，再 `navigate('/resolved/:id')` |
| `route.query` | 146 | `useSearchParams()` |
| `route.params` | 62 | `useParams()` |
| `route.path` | 10 | `useLocation().pathname` |
| `route.meta` | 4 | `useMatches()` → `match.handle` |

绝大多数跳转（451 处 `push` 中仅 8 处按 name）使用路径字符串或模板字符串，例如 `router.push('/admin/erp/inventory')`、`router.push(\`/user/orders/detail/${id}\`)`，可高比例直接替换为 `navigate(...)`，这是迁移的有利条件。

## 8. React Router 迁移方案

### 8.1 目标架构（React Router v7 data router）

```tsx
// src/router/index.tsx
import { createBrowserRouter, Navigate, Outlet, useMatches } from 'react-router'
import { useAuthStore } from '@/stores/auth'

function RequireAuth({ role }: { role?: 'user' | 'merchant' | 'admin' }) {
  const { user, merchant, admin, isLoggedIn } = useAuthStore()
  const authed = role === 'admin' ? admin.isLoggedIn : role === 'merchant' ? merchant.isLoggedIn : user.isLoggedIn
  if (!authed) {
    const loginPath = role === 'admin' ? '/admin/login' : role === 'merchant' ? '/merchant/login' : '/login'
    return <Navigate to={loginPath} replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}

function RootEffect() {
  const matches = useMatches()
  const last = matches.at(-1)
  useEffect(() => {
    document.title = last?.handle?.title ? `${last.handle.title} - 宠物服务平台` : '宠物服务平台'
    window.scrollTo(0, 0)
  }, [last?.handle?.title])
  return <Outlet />
}

export const router = createBrowserRouter([
  { element: <RootEffect />, children: [
    { path: '/', element: <Navigate to="/user/home" replace /> },
    { path: '/login', element: <LoginPage /> },
    { path: '/user', element: <RequireAuth role="user"><UserLayout /></RequireAuth>, children: [/* 63 条 */] },
    { path: '/merchant', element: <RequireAuth role="merchant"><MerchantLayout /></RequireAuth>, children: [/* 138 条 */] },
    { path: '/admin', element: <RequireAuth role="admin"><AdminLayout /></RequireAuth>, children: [/* 285 条 */] },
    { path: '/merchant/his', element: <RequireAuth role="merchant" />, children: [/* HISRoutes */] },
    { path: '/merchant/erp', element: <RequireAuth role="merchant" />, children: [/* ERPRoutes */] },
    { path: '/developer', element: <DeveloperLayout />, children: [/* 10 条 */] },
    { path: '*', element: <NotFoundPage /> },   // 补齐当前缺失的 404
  ]},
])
```

要点：
- `RequireAuth` 包裹布局，一次覆盖该布局下所有子路由；`meta.requiresAuth` + `meta.role` 由外层布局统一承担，不必逐条重复（等价于现在 `/merchant` 布局的 `meta` 继承）。
- 登录页已登录重定向：在 `LoginPage` 中 `if (isLoggedIn) return <Navigate to="/user/home" replace />`（商家/管理员登录页同理）。
- `redirect` 路由改为 `<Navigate to="..." replace />` 或 `loader: () => redirect('...')`。
- 用 `handle` 承载 `title`（和按需 `permission`），由 `useMatches()` 统一设置标题；滚动复位由 `RootEffect` 承担。

### 8.2 组件与 Hooks 替换映射

| Vue Router | React Router v7 | 改写方式 |
|---|---|---|
| `createRouter` + `createWebHistory` | `createBrowserRouter` | 路由表静态声明 |
| `routes` + `children` | `RouteObject[]` + `children` | 结构基本一致，可脚本转换 `component` → `Component` |
| `component: () => import('...')` | `lazy: () => import('...')` 或 `Component: lazy(...)` | 配合 `Suspense`；或先保留静态 import 降低迁移风险 |
| `path: ''` 子路由 | `index: true` | 空路径子路由改为 index route |
| `path: ':id?'` | 拆成 `path: ':id'` 与 `path: ''` 两条 | 共用同一组件，`useParams().id` 为空即新增 |
| `redirect: '/x'` | `element: <Navigate to="/x" replace />` | 59 条批量转换 |
| `router.beforeEach` | `<RequireAuth>` / `loader` | 鉴权 + 标题 |
| `router.afterEach` | `useEffect` / `<ScrollRestoration />` | 滚动复位 |
| `router.push(path)` | `navigate(path)` | 451 处批量替换 |
| `router.push({ name, params })` | `navigate('/resolved/path')` | 8 处手工解析 name → path |
| `router.back()` | `navigate(-1)` | 139 处批量替换 |
| `<router-link :to="x">` | `<Link to={x}>` | 87 处批量替换 |
| `useRoute().params` | `useParams()` | 62 处 |
| `useRoute().query` | `useSearchParams()` | 146 处 |
| `useRoute().path` | `useLocation().pathname` | 10 处 |
| `useRoute().meta` | `useMatches()` → `handle` | 4 处 |

### 8.3 建议迁移步骤

1. **生成路由清单**：用 `router.getRoutes()` 导出 573 条路由的 `path`、`name`、`meta`、`redirect`、组件文件作为校验基线。
2. **建立 React Router 骨架**：`createBrowserRouter` + `RequireAuth` + `RootEffect` + `*` 404 页；先接管 `/`、`/login`、`/user/home` 跑通鉴权闭环。
3. **按布局分批迁移 children**：`UserLayout`（63）→ `DeveloperLayout`（10）→ `MerchantLayout`（138，含 HIS/ERP）→ `AdminLayout`（285）；每批核对路径数量与重定向目标。
4. **codemod 批量改写跳转**：`router.push` / `router.back` / `RouterLink` / `useRoute` 按映射表替换；8 处 name 跳转手工展开。
5. **处理可选参数路由**：11 条 `:id?` 拆分为两条路由并共用组件，验证「新增/编辑」两种模式。
6. **对齐元信息与标题**：`meta` → `handle`，接入 `useMatches()` 设置 `document.title`，保留 BI 面包屑的标题读取。
7. **回归校验**：对比迁移前后 573 条路径的 `resolve` 结果、59 条 redirect 目标、Playwright E2E 中 `/admin/operations/marketing-activity`、`/admin/operations/service-dispute` 等关键路径。

## 9. 风险与注意事项

- **不要丢失已修复的路由结构**：`/merchant/his` 与 `/merchant/erp` 必须整对象挂载（不能展开 `.children`），否则会重现菜单 404；`admin-crm.ts` 死模块与重复 `shop-qualification` 也不要带回 React。
- **无 404 兜底**：当前 Vue Router 无 catch-all 路由，迁移时建议补 `{ path: '*', element: <NotFoundPage /> }`。
- **守卫顺序与 redirect 链**：`permission.ts` 的登录重定向携带 `query.redirect`，React 版用 `state.from` 或 `?redirect=` 保持等价；注意避免自指 redirect（已在 Vue 版清理 11 处 HIS/ERP 自指与 `/admin/data-statistics` 自指）。
- **token 与路径前缀耦合**：`src/api/request.ts` 按 `window.location.pathname` 前缀选 token；React 拆端后若路径前缀不变可暂时保留，长期建议改为显式 auth provider。
- **E2E 依赖路径而非路由名**：`tests/e2e/specs/marketing.spec.ts` 等直接 `page.goto('/admin/operations/...')`，保持路径不变即可通过。

## 10. 权限控制落地实施（`petshop-react`）

### 10.1 Vue 权限机制对照

| Vue 实现 | React 落地文件 | 迁移说明 |
|---|---|---|
| `src/router/permission.ts` 全局 `beforeEach` | `src/router/permission.tsx` | 按 `meta.role` 选择 `admin_token`/`merchant_token`/`user_token` 判断登录态；未登录跳转对应登录页并携带 `?redirect=`；已登录访问登录页回首页 |
| `src/directives/permission.js` `v-permission` | `src/permissions/Can.tsx`（`<Can>` / `<Permission>`）、`src/permissions/hooks.ts` | 指令值 `string \| string[]` 按 `some` 匹配，支持 `*:*:*`；`renderMode='hide'` 复刻 `el.style.display='none'` 与权限恢复，`renderMode='remove'` 等价 `v-if` |
| `src/stores/user.ts` `permissions` | `src/stores/user.ts` + `src/permissions/core.ts` `getActivePermissions()` | 聚合 `userStore.permissions` 与 `userInfo` / `adminInfo` / `merchantInfo` 中的权限码，Hooks 订阅 Zustand 响应式更新 |
| `src/constants/erpPermissions.ts` | `src/constants/erpPermissions.ts` + `src/permissions/core.ts` | 权限码常量原样复用，扩展 `erp:inventory:*` 段通配匹配 |
| `meta.permission`（14 条运营路由） | `src/router/types.ts` + `src/router/permission.tsx` | 守卫视 `meta.permission`/`meta.permissions` 决定是否放行，无权限时提示并回退对应端首页（不新增 `/403` 路由，保持 573 条路由 parity） |
| `meta.icon`/`meta.title`/`meta.hidden` 路由菜单 | `src/router/index.tsx` `generateMenuRoutes` + `src/permissions/useDynamicRoutes.ts` + `src/permissions/hooks.ts` `useDynamicMenu` | 生成动态路由菜单并按角色/权限裁剪；`Sidebar` 默认对带 `permission` 元数据的菜单项执行动态过滤 |

### 10.2 统一权限核心 `src/permissions/`

- `core.ts`：纯函数层，提供 `hasPermissionCode` / `hasAllPermissions` / `hasRoleCode` / `isSuperAdmin` / `hasRoutePermission` / `isRouteAuthorized` / `filterAuthorizedRoutes` / `filterMenuByPermission`。
- `hooks.ts`：`useCurrentPermissions` / `useCurrentRole` / `usePermissionChecks` / `useHasPermission` / `useHasRole` / `useDynamicMenu`。
- `Can.tsx`：`<Can>` 与 `<Permission>`（指令等价别名），支持 `permission`、`permissions`、`mode='any'|'all'`、`role`、`fallback`、`renderMode='remove'|'hide'`。
- `useDynamicRoutes.ts`：`buildDynamicMenuFromRoutes` / `useDynamicRoutes` 从路由表生成动态菜单。
- 兼容层：`src/components/Can.tsx` 与 `src/hooks/usePermission.ts` 改为委托至统一核心，保留旧调用方式。

### 10.3 菜单权限与动态菜单

`adminMenuConfig.ts` 中 14 个运营管理子项补齐与路由 `meta.permission` 一致的权限码（如 `admin:operations:flash-sale`）。`Sidebar` 通过 `useDynamicMenu` 过滤：无权限元数据的菜单保持可见，带权限码的菜单按当前权限裁剪并自动移除空分组；`useDynamicRoutes` 可按路由表 `meta` 生成并过滤动态菜单。

### 10.4 路由适配修复

Vue Router 允许绝对子路径脱离父路径（`/admin` 下的 `/pms`、`/admin/erp/supply` 下的 4 条 `/admin/erp/*`），React Router v6 会抛出路径嵌套冲突。`src/router/adapter.tsx` 将这 5 条路由提升到最近公共父级，并用无路径布局保留父级 layout component（不继承 redirect）；`src/router/meta.ts` 按路径前缀合并父链 meta，保证 `createMemoryRouter(reactRoutes)` 与 `getMergedRouteMeta('/admin/erp/supplier')` 均正确。

### 10.5 校验结果

- 新增 `src/permissions/__tests__/permissions.test.tsx` 16 项权限测试，并在 `layout.test.tsx` 增加动态菜单用例。
- `npm test`：11 个测试文件 212/212 通过；`npm run build`：通过；权限与路由相关文件 `npm run typecheck` 0 错误。
