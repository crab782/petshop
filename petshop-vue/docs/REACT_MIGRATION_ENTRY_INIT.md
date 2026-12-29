# Vue → React 迁移：入口、初始化与全局配置修改清单

> 配套文档：`REACT_MIGRATION_DEPENDENCIES.md`（依赖替换方案）。
> 本文基于 `index.html`、`src/main.ts`、`src/App.vue`、`src/router/*`、全局配置与全局状态的实际代码分析。

## 1. 现状：入口与初始化流程

### 1.1 `index.html`
- `<html lang="zh-CN">`、`<meta charset>`、viewport、`<link rel="icon" href="/favicon.ico">`、`<title>宠物服务平台</title>`。
- 挂载点 `<div id="app"></div>`，入口 `<script type="module" src="/src/main.ts"></script>`。

### 1.2 `src/main.ts`（25 行，完整初始化顺序）
```
createApp(App)
  ├─ app.use(createPinia())                     # 状态管理
  ├─ app.use(router)                            # 路由（import './router' 时已完成路由表构造）
  ├─ app.use(ElementPlus)                       # Element Plus 全量注册
  ├─ import 'element-plus/dist/index.css'       # 全量组件样式
  ├─ import './assets/main.css'                 # Tailwind v4 + Font Awesome + 设计令牌
  ├─ for (...Object.entries(ElementPlusIconsVue)) app.component(key, component)   # 全量图标注册
  ├─ setupPermissionDirective(app)              # v-permission 指令
  ├─ import './router/permission'               # 副作用：注册全局路由守卫
  └─ app.mount('#app')
```

### 1.3 `src/App.vue`（7 行）
仅 `<RouterView />`，无布局、无全局 Provider、无全局弹窗容器。

### 1.4 初始化期副作用链
1. `import router from './router'` → `src/router/index.ts` 构造路由表（573 条），末尾注册 `router.beforeEach` 设置 `document.title`（`src/router/index.ts:1364`）。
2. `import './router/permission'` → `src/router/permission.ts` 注册 `beforeEach`（按 `meta.role` 选择 user/merchant/admin store 鉴权并跳转登录页）与 `afterEach`（`window.scrollTo(0, 0)`）。
3. Pinia 三个鉴权 store 在首次被 `useUserStore()` 调用时从 `localStorage` 读取 `user_token` / `merchant_token` / `admin_token`。
4. `src/api/request.ts` 在首次请求时创建 axios 实例，拦截器按 `window.location.pathname` 前缀解析对应 token；响应错误统一 `toast.error()`（当前由 `src/utils/sonner-vue.ts` 提供 Vue 兼容实现，懒挂载到 `document.body`）。

## 2. 全局注册与全局状态清单

### 2.1 插件与全局注册

| 注册项 | 位置 | 现状 | React 迁移处理 |
|---|---|---|---|
| Pinia | `src/main.ts:15` | `app.use(createPinia())` | 删除；改为各 Zustand store 模块直接导入 |
| Vue Router | `src/main.ts:16` | `app.use(router)` | 改为 `<RouterProvider router={router} />` |
| Element Plus | `src/main.ts:17` | 全量注册（83 文件使用） | 删除；按 UI 选型替换（Ant Design 5 按需引入或 shadcn/ui） |
| Element Plus 图标 | `src/main.ts:19-21` | 全量注册为全局组件；模板中 `<Search>` 307 处、`<Plus>` 199 处、`<Edit>` 110 处等 | 删除；改为每文件显式 `import { Search } from 'lucide-react'`（建议 codemod 扫描模板标签自动补全 import） |
| `v-permission` 指令 | `src/directives/permission.js` | `mounted`/`updated` 中读取 `useUserStore().permissions`，无权限时 `el.style.display='none'` | 改为 `<Can permission="...">` 组件或 `usePermission()` hook；可顺带补齐 admin/merchant 权限来源 |
| 路由守卫 | `src/router/permission.ts`、`src/router/index.ts:1364` | 2 个 `beforeEach` + 1 个 `afterEach` | 合并为 React Router `loader`/`beforeLoad` 鉴权 + 标题/滚动的 `useEffect` 或 `ScrollRestoration` |
| 全局 Toast | `src/utils/sonner-vue.ts` | 函数式懒挂载容器，无 main.ts 注册 | 恢复官方 `sonner`，在根组件挂载 `<Toaster position="top-right" />`，删除别名与 Vue 实现 |

### 2.2 未启用的“伪全局”模块（建议迁移时直接删除）

| 文件 | 现状 | 处理 |
|---|---|---|
| `src/directives/lazyChart.ts` | 未注册、未引用 | 删除；图表懒加载改用 `React.lazy` / IntersectionObserver hook |
| `src/tracking/`（12 文件） | 未被 `main.ts` 或任何入口调用 | 删除或迁移时显式接入 React hook |
| `src/styles/dark.css`、`mobile.css`、`responsive.css`、`touch.css`（1,645 行） | 无任何 `.css` 或 `.vue` 引入 | 删除，或按需并入 `src/assets/main.css` |
| `src/assets/main.css:124-135` | Vue DevTools 隐藏样式 | 删除 |
| `env.d.ts` | 仅 `/// <reference types="vite/client" />`，无 `ImportMetaEnv` 类型 | 补充 React 项目环境变量类型声明 |

### 2.3 全局变量与运行时状态

- **`window.*` 业务挂载**：无（仅 `src/test/utils/setup.ts` 中为测试补充 `matchMedia`、`ResizeObserver`、`IntersectionObserver` 等 polyfill）。
- **`app.config.globalProperties`**：无使用。
- **`provide/inject`**：仅 5 处组件内部上下文，非全局：`activeTab`（`src/components/ui/tabs/Tabs.vue`）、`alertDialogOpen`/`alertDialogSetOpen`（`AlertDialog.vue`）、`radioGroupValue`（`RadioGroup.vue`）、`breakpoint`（`src/components/mobile/MobileContainer.vue`）。React 对应 `createContext` + `useContext`。
- **localStorage / sessionStorage 键**：`user_token`、`merchant_token`、`admin_token`、`token`、`userInfo`、`adminInfo`、`merchantInfo`/`merchant_info`、`searchHistory`、`readAnnouncements`、`username`、`tracking_session_id`、`tracking_device_id`。React 中建议收敛为统一 `storage.ts` + `auth` store。
- **CSS 全局变量**：`src/assets/main.css` 定义两套令牌——shadcn/ui 语义令牌（`--background`、`--primary`、`--radius` 等，含 `.dark` 变体）与 Legacy 变量（`--primary-color`、`--secondary-color`、`--font-family-base` 等）。React 可直接复用，但需清理 Vue DevTools 段。
- **环境变量**：源码实际只使用 4 个：`import.meta.env.VITE_API_BASE_URL`（`src/api/request.ts`）、`VITE_AMAP_KEY` 与 `VITE_BAIDU_AK`（`src/components/integration/MapDisplay.vue`）、`BASE_URL`（`src/router/index.ts`）。`.env.*` 中 `VITE_USE_MOCK`、`VITE_APP_TITLE`、`VITE_APP_ENV`、`VITE_ENABLE_OFFLINE_CACHE`、`VITE_TEST_*` 均无代码引用；`VITE_PROXY_TARGET` 仅用于 `vite.config.ts`。

## 3. 全局配置迁移对照

| 配置文件 | 迁移动作 |
|---|---|
| `index.html` | `#app` → `#root`，`src/main.ts` → `src/main.tsx`；`lang`、`favicon`、`title` 保留 |
| `vite.config.ts` | `@vitejs/plugin-vue` + `@vitejs/plugin-vue-jsx` → `@vitejs/plugin-react`；删除 `sonner` alias；保留 `@` alias、`/api` 代理、`codeSplitting.groups`、`minify: 'oxc'`、`optimizeDeps`（改为 React 相关依赖） |
| `tsconfig.app.json` | 去掉 `"sonner"` paths 映射（React 用真实包）；`include` 增加 `src/**/*.tsx`；`vue-tsc` 改为 `tsc --noEmit` |
| `tsconfig.node.json` / `tsconfig.vitest.json` | 可保留结构，更新 `include` 为 `.tsx` |
| `env.d.ts` | 增加 `ImportMetaEnv` 接口（`VITE_API_BASE_URL`、`VITE_AMAP_KEY`、`VITE_BAIDU_AK` 等） |
| `tailwind.config.js` / `postcss.config.js` | 无 Vue 绑定，保留 |
| `eslint.config.ts` | 移除 `pluginVue`、`vueTsConfigs`；启用 `typescript-eslint`、`eslint-plugin-react-hooks`、`eslint-plugin-react-refresh`；调整 `files` 为 `**/*.{ts,tsx}` |
| `.oxlintrc.json` | `"plugins"` 去掉 `"vue"`，加 `"react"` / `"react-hooks"`（如 oxlint 版本支持） |
| `.prettierrc.json` | 保留 |
| `vitest.config.ts` / `vitest.component.config.ts` | 去掉 `sonner` alias；插件改为 `react()`；`environment: 'happy-dom'` 保留；测试 include 增加 `.test.tsx` |
| `playwright.config.ts` | 保留 |
| `Dockerfile` / `nginx.conf` / `.env.*` | 保留；仅清理 `.env.*` 中未使用变量 |

## 4. React 目标入口骨架

**`index.html`**：`<div id="app"></div>` → `<div id="root"></div>`，脚本指向 `/src/main.tsx`。

**`src/main.tsx`**（替代 `main.ts`）：
```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { Toaster } from 'sonner'
import { router } from './router'
import './assets/main.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Toaster position="top-right" />
  </StrictMode>
)
```

**`src/App.vue`**：删除（`<RouterView />` 被 `RouterProvider` 替代）；如需根布局，改为 `App.tsx` 中包含 `<Outlet />` 并作为路由根元素。

**`src/router/index.ts` → `src/router/index.tsx`**：
- `createWebHistory` → `createBrowserRouter`；`routes` 中的 `component` → `Component`（或 `lazy`）；`meta` → `handle`。
- 标题钩子（`document.title`）与滚动复位（`window.scrollTo(0, 0)`）改为根布局 `useEffect` 或 React Router `<ScrollRestoration />`。
- 鉴权守卫（`src/router/permission.ts`）改为 `<RequireAuth role="...">` 或 `loader`：读取 Zustand `useUserStore / useMerchantStore / useAdminStore` 的 `isLoggedIn`，未登录重定向到 `login` / `merchant-login` / `admin-login`。

## 5. 迁移修改清单（按文件/模块）

| 优先级 | 文件/模块 | 动作 | 说明 |
|---|---|---|---|
| P0 | `index.html` | 修改 | 挂载点 `#app` → `#root`，入口改 `main.tsx` |
| P0 | `src/main.ts` | 删除并新建 `main.tsx` | 移除 Pinia、Element Plus、图标全量注册、指令、守卫副作用；挂载 `RouterProvider` + `<Toaster />` |
| P0 | `src/App.vue` | 删除 | `RouterProvider` 取代根组件 |
| P0 | `vite.config.ts` | 修改 | 换 React 插件，删 `sonner` alias，调整 `optimizeDeps` |
| P0 | `package.json` / 脚本 | 修改 | `type-check` 改 `tsc --noEmit`，`type-check-app` 去 `vue-tsc` |
| P0 | `tsconfig.app.json` / `env.d.ts` | 修改 | 支持 `.tsx`，补 `ImportMetaEnv`，删 `sonner` paths |
| P0 | `eslint.config.ts` / `.oxlintrc.json` | 修改 | Vue lint 规则换 React 规则 |
| P1 | `src/router/index.ts` + `modules/*` + `permission.ts` | 重写 | 573 条路由迁移为 `RouteObject[]`，合并标题/滚动/鉴权钩子 |
| P1 | `src/stores/*` | 重写 | Pinia → Zustand，保留三端 token key 与 `isLoggedIn` 语义 |
| P1 | `src/api/request.ts` | 小改 | 保留 axios 实例与响应解包；建议将 pathname 取 token 改为显式注入；`sonner` 恢复官方包 |
| P1 | `src/directives/permission.js` | 替换为组件/Hook | `<Can permission="...">` 或 `usePermission()` |
| P1 | `src/assets/main.css` | 小改 | 删除 Vue DevTools 隐藏段；保留 Tailwind 与令牌 |
| P1 | `vitest.config.ts` / `vitest.component.config.ts` | 修改 | 换 React 插件，删 `sonner` alias，测试 include 加 `.tsx` |
| P2 | `src/utils/sonner-vue.ts` | 删除 | 恢复官方 `sonner` |
| P2 | `src/directives/lazyChart.ts`、`src/tracking/`、`src/styles/*.css` | 删除或显式接入 | 当前均未启用，避免把死代码带入 React |
| P2 | `.env.development` / `.env.production` / `.env.test` | 清理 | 移除未被引用的 `VITE_USE_MOCK`、`VITE_APP_TITLE`、`VITE_APP_ENV`、`VITE_ENABLE_OFFLINE_CACHE` 等 |
| P2 | `src/components/ui/*` | 按 UI 选型替换 | 22 类组件、103 文件；若选 shadcn/ui 则替换为官方 React 版本 |
| P2 | 全量图标 import | codemod | 模板中 300+ 处 `<Search>`、`<Plus>`、`<Edit>` 等依赖全局注册，React 需逐文件显式 import |

## 6. 迁移注意事项

- **全局图标隐式依赖**：`main.ts` 全量注册 Element Plus 图标，使得大量 `.vue` 模板无需 import 即可使用 `<Search>`、`<Plus>` 等标签。React 不允许这种隐式全局组件，迁移时需用 codemod 扫描模板标签并自动补全 `lucide-react` 或 `@ant-design/icons` 的 import，否则会出现大量未定义组件。
- **StrictMode 副作用**：React 19 `StrictMode` 在开发模式会双调用 effect，埋点、WebSocket、轮询请求需做好幂等与清理。
- **基线质量**：迁移前应冻结或修复当前 `npm run type-check` 的 6,790 个历史错误与 Vitest 的 53/80 失败测试文件，避免与迁移引入的问题混淆。
- **鉴权边界**：Vue 版 `v-permission` 仅读取 `userStore.permissions`，admin/merchant 端无对应权限字段；React 版重写 `<Can>` 时应统一三端权限来源。
