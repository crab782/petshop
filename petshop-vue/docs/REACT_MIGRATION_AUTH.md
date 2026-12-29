# Vue 认证流程 → React 认证流程迁移落地

> 配套文档：`REACT_MIGRATION_ROUTER.md`、`REACT_MIGRATION_STATE.md`、`REACT_MIGRATION_ENTRY_INIT.md`。
> 基线文件：`petshop-vue/src/api/request.ts`、`src/api/auth.ts`、`src/router/permission.ts`、`src/views/login/Login.vue`、`src/views/merchant/Login.vue`、`src/views/admin/Login.vue`、`src/stores/user.ts`、`src/stores/merchant.ts`、`src/stores/admin.ts`。

## 1. 迁移目标与等价范围

| 能力 | Vue 实现 | React 落地 | 是否等价 |
|---|---|---|---|
| 三端登录接口 | `/api/auth/login`、`/api/auth/merchant/login`、`/api/auth/admin/login` | `src/auth/service.ts` `loginByRole()` | 是（用户端额外带 `role: 'user'`） |
| 三端持久化键 | `user_token`/`userInfo`、`merchant_token`/`merchantInfo`、`admin_token`/`adminInfo` | `src/auth/tokens.ts` `AUTH_ROLE_CONFIG` | 完全一致，localStorage + sessionStorage 双读 |
| 请求头 token 选择 | `request.ts` 按 `window.location.pathname` 前缀分流 | `getTokenForPath()` + `src/api/interceptors.ts` | 一致（`/merchant/`、`/admin/`、默认 user） |
| 退出登录 | 各 Layout `handleLogout` 清理本端 token/info | `logoutByRole()` 供 `Header.tsx` / 四大 Layout 统一调用 | 是，支持 `callApi` / `silent` / `clearAll` |
| 用户信息 | `getUserInfo()` + 三个 Pinia store | `loadUserProfile()` + `restoreAuthFromStorage()` | 是，并同步 `permissions` |
| 登录态恢复 | Pinia 初始化读 `localStorage` + `init.ts` `hydrateAuthFromStorage` | `bootstrapApp()` → `restoreAuthFromStorage()` | 是，额外清理过期 JWT |
| 401 / 登录过期 | `request.ts` 清三端 token 并 toast | `handleAuthExpired()` + `App.tsx` 注册 `setAuthExpiredHandler` | 是，使用 React Router 跳转并携带 `?redirect=` |
| 登录页回跳 | 无统一处理，登录后固定跳首页 | `resolveSafeRedirect()` / `buildLoginRedirect()` | 增强：防止开放重定向与登录页循环 |

## 2. 新增/改动文件清单

| 文件 | 职责 |
|---|---|
| `petshop-react/src/auth/tokens.ts` | 三端配置、存储读写、路径前缀选 token、JWT `exp` 解析与过期判定、safe redirect、`normalizeRole` |
| `petshop-react/src/auth/service.ts` | `loginByRole`、`applyLoginSession`、`loadUserProfile`、`logoutByRole`、`restoreAuthFromStorage`、`handleAuthExpired`、`setAuthExpiredHandler` |
| `petshop-react/src/auth/useAuth.ts` | `useAuth()` Hook：token / role / user / isAuthenticated / login / logout / refreshProfile / restore / redirect |
| `petshop-react/src/auth/index.ts` | 认证模块统一导出 |
| `petshop-react/src/api/interceptors.ts` | 请求拦截器接入 `getTokenForPath()`；401 调用 `handleAuthExpired(getRoleFromPathname(...))` |
| `petshop-react/src/init.ts` | `hydrateAuthFromStorage()` 委托至 `restoreAuthFromStorage()` |
| `petshop-react/src/App.tsx` | 注册 401 过期跳转 handler，使用 `router.navigate(buildLoginRedirect(role, fullPath), { replace: true })` |
| `petshop-react/src/router/permission.tsx` | 三端 `isRoleLoggedIn()`、登录跳转统一走 `buildLoginRedirect(normalizeRole(role), ...)` |
| `petshop-react/src/router/views.ts` | 三条 Vue 登录视图路径映射到 React 登录页 lazy 组件 |
| `petshop-react/src/views/auth/Login.tsx` | 用户端登录页（手机号/密码双校验、密码显隐、端切换入口） |
| `petshop-react/src/views/auth/MerchantLogin.tsx` | 商家端登录页 |
| `petshop-react/src/views/auth/AdminLogin.tsx` | 平台端登录页 |
| `petshop-react/src/components/layout/Header.tsx` | 退出登录统一走 `logoutByRole(targetRole)` |
| `petshop-react/src/components/layout/AdminLayout.tsx`、`BILayout.tsx`、`DeveloperLayout.tsx` | 退出登录统一走 `logoutByRole()` |
| `petshop-react/src/auth/__tests__/auth.test.ts` | 15 项认证核心测试 |
| `petshop-react/src/auth/__tests__/login-pages.test.tsx` | 6 项三端登录页测试 |

## 3. 关键流程说明

### 3.1 登录与会话同步

```text
Login/MerchantLogin/AdminLogin
  → loginByRole(role, { loginIdentifier, password })
  → api.post(LOGIN_ENDPOINTS[role], payload)
  → applyLoginSession(role, result)
      ├─ setTokenByRole / setStoredUserInfo（localStorage）
      ├─ useUserStore / useMerchantStore / useAdminStore.setToken + setXxxInfo
      └─ useAppStore.setToken + setRole
  → toast.success('登录成功')
  → navigate(resolveSafeRedirect(location.search, role), { replace: true })
```

### 3.2 启动恢复与过期清理

`bootstrapApp()` 在 `createRoot` 之前执行，调用 `restoreAuthFromStorage()`：

1. 依次执行三端 `checkLogin()` 从 `localStorage` 恢复 token 到 Zustand store。
2. 按 `admin → merchant → user` 顺序检测 token 的 JWT `exp`，过期则清理该端 `token` 与 `info` 并重置对应 store；无 `exp` 的 opaque token 保留。
3. 从 `infoKey` 恢复用户信息；用户端同步 `permissions` 到 `useUserStore`。
4. 按优先级探测当前已登录角色并同步 `useAppStore`。

### 3.3 401 登录过期处理

```text
api 响应 401
  → handleResponseError() 调用 handleAuthExpired(getRoleFromPathname(pathname))
  → toast.error('未授权，请重新登录')
  → logoutByRole('user', { silent: true, clearAll: true }) 清空三端凭证与 store
  → 若 App 已注册 handler：router.navigate(buildLoginRedirect(role, fullPath), { replace: true })
    否则回退 window.location.href 跳转
```

由于 `logoutByRole` 已清空三端 store，`permissionGuard` 不会再判定为已登录，避免登录页循环重定向。

### 3.4 安全重定向

- `resolveSafeRedirect(search, role)`：仅接受以单个 `/` 开头、非 `//`、且不是任一登录页的 redirect；否则回落到对应端 `homePath`。
- `buildLoginRedirect(role, fullPath)`：携带 `?redirect=encodeURIComponent(fullPath)`；若目标已是该端登录页则不带 redirect。

## 4. 与 Vue 原行为的差异（有意为之）

1. 登录成功后支持 `?redirect=` 回跳原页面，Vue 原登录页固定跳首页；回跳目标经过安全白名单校验。
2. `restoreAuthFromStorage()` 额外解析 JWT `exp` 并清理过期凭证，避免携带过期 token 进入路由守卫。
3. 401 时使用 React Router `router.navigate(..., { replace: true })` 局部跳转，不触发整页刷新；`permissionGuard` 与 `router.subscribe` 继续同步标题、滚动和权限守卫。
4. 退出登录默认不调用 `/api/auth/logout`（与 Vue 布局一致），需要时通过 `logoutByRole(role, { callApi: true })` 显式启用。

## 5. 验证结果

| 检查 | 结果 |
|---|---|
| `npm test` | 13 个测试文件 / 233 项测试全部通过（含 21 项认证新增测试） |
| `npm run build` | 通过 |
| `npm run typecheck` | 迁移核心目录（`src/auth`、`src/router`、`src/api/interceptors.ts`、`src/init.ts`、`src/App.tsx`、`src/views/auth`、`src/components/layout`、`src/permissions`）0 错误；剩余 586 项为历史业务视图/API 类型债 |
