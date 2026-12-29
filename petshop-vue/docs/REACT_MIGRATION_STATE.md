# Vuex/Pinia → React 状态管理迁移方案

> 配套文档：`REACT_MIGRATION_DEPENDENCIES.md`、`REACT_MIGRATION_ENTRY_INIT.md`、`REACT_MIGRATION_ROUTER.md`。
> 基于 `src/stores/` 全部 12 个 store（1,986 行）及 `src/stores/__tests__/` 分析。

## 1. 现状总览

- 项目**未使用 Vuex**，全部采用 **Pinia 3.0 + Setup Store**（`defineStore(id, () => { ... })`），无 Options Store、无 `mutations`、无 `pinia-plugin-persistedstate`。
- 共 12 个 store、1,986 行；其中仅 **5 个被业务代码实际消费**，7 个（约 1,338 行）为未接入的孤儿 store。
- Store 之间**零相互依赖**，依赖方向单一：`Store → src/api/*`（7 个）、`src/router/permission.ts → 3 个鉴权 store`、`业务组件 → store`（少量）。

## 2. 全部 Store 结构清单

| Store（文件 / id） | 行数 | State | Getters（computed） | Actions（含异步） | 持久化 | 实际消费方 |
|---|---:|---|---|---|---|---|
| `user.ts` / `user` | 69 | `token`, `userInfo`, `permissions` | `isLoggedIn` | `setToken`, `setUserInfo`, `setPermissions`, `logout`, `checkLogin` | `localStorage.user_token` | `permission.ts`、`user-profile`、`message`、`preference` |
| `merchant.ts` / `merchant` | 61 | `token`, `merchantInfo` | `isLoggedIn` | `setToken`, `setMerchantInfo`, `logout`, `checkLogin` | `localStorage.merchant_token` | `permission.ts`、`merchant/queue` |
| `admin.ts` / `admin` | 60 | `token`, `adminInfo` | `isLoggedIn` | `setToken`, `setAdminInfo`, `logout`, `checkLogin` | `localStorage.admin_token` | `permission.ts`、`BILayout.vue` |
| `member.ts` / `member` | 248 | `memberLevels`, `members`, `memberStats`, `complaints`, `complaintStats` | — | 11 个 async CRUD/统计 action（直调 `@/api/admin/crm`） | 无 | `admin/crm/member-management/statistics.vue` |
| `bi/reports.ts` / `bi-reports` | 210 | `reports`, `currentReport`, `reportInstances`, `reportTemplates`, `favorites` | — | 13 个 async action（查询/创建/更新/删除/生成/下载/导出/收藏） | 无 | `admin/bi/reports/{index,view,scheduled}` |
| `counter.ts` / `counter` | 12 | `count` | `doubleCount` | `increment` | 无 | **未使用**（脚手架残留） |
| `appointment.ts` / `appointment` | 173 | `appointments`, `currentAppointment`, `stats`, `error`, `selectedDateRange` | `filteredAppointments`, `todayAppointments`, `todayStats`, `queueCount` | 13 个同步 setter | 无 | **未使用** |
| `bi.ts` / `bi` | 262 | `recommendations`, `insights`, `predictionModels`, 3 类 forecast, `filters`, `pagination` 等 11 项 | `unreadRecommendationsCount`, `highPriorityRecommendationsCount`, `activeModelsCount`, `hasForecastData` | 19 个同步 setter | 无 | **未使用** |
| `bi/dashboard.ts` / `biDashboard` | 419 | `keyMetrics`, `realtimeData`, 3 类 trend, 3 类 ranking, `alerts`, `chartConfigs`, `dateRange` | — | 18 个 async loader + `setInterval` 自动刷新、`updateChartConfig` | 无 | **未使用** |
| `bi/realtime.ts` / `bi-realtime` | 211 | `metrics`, `alerts`, `regionData`, `websocketStatus` | `getMetricByName`, `getUnreadAlerts`, `getTotalAlerts`, `getCriticalAlerts` | WebSocket 连接/订阅/断开、告警处理等 13 个 | 无 | **未使用**（含 WebSocket 副作用） |
| `crm/customer-service.ts` / `customerService` | 97 | `tickets`, `agents`, `stats`, `performanceStats`, `agentPerformances`, `error` | `totalTickets`, `pendingTickets`, `unassignedTickets`, `avgResponseTime`, `satisfactionRate` | 10 个同步 setter | 无 | **未使用** |
| `crm/marketing.ts` / `marketing` | 164 | `campaigns`, `coupons`, `stats`, `effectStats`, `roiAnalysis`, `conversionFunnel` 等 9 项 | `totalCampaigns`, `activeCampaigns`, `totalCoupons`, `activeCoupons` | 18 个同步 setter | 无 | **未使用** |

## 3. Vuex / Pinia 概念对照

| 概念 | Vuex | Pinia（当前） | React + Zustand（目标） |
|---|---|---|---|
| State | `state: () => ({})` | `ref` / `reactive` | `create<T>()((set) => ({ ... }))` |
| Getters | `getters` | `computed` | store 内派生函数或 selector：`useXStore(s => s.token)` / `useMemo` |
| Mutations | `mutations`（同步） | 无（直接在 action 中 `set`） | 无；`set({ ... })` 或 `setState` |
| Actions | `actions` | `function` / 箭头函数（同步或 async） | 同名字段，直接 `async () => set(...)` |
| Modules | `modules` + `namespaced` | 每个 `defineStore(id)` 独立 | 每个文件独立 `create`，无命名空间开销 |
| 响应式解构 | `mapState` / `mapGetters` | `storeToRefs(store)` | `useXStore(s => s.field)` 细粒度订阅 |
| 持久化 | 手写或插件 | 3 个 auth store 手写 `localStorage` | 手写（auth 推荐）或 `zustand/middleware` 的 `persist` |

## 4. 持久化与模块依赖

### 4.1 持久化
- **仅 3 个鉴权 store 持久化 token**，且均为手写 `localStorage`：
  - `user_token` / `merchant_token` / `admin_token`，初始值 `localStorage.getItem(KEY) || ''`
  - `setToken` 同时写 `localStorage.setItem`；`logout` 调用 `localStorage.removeItem`
  - `checkLogin()` 重新从 `localStorage` 读取并同步到 state
- **`src/api/request.ts` 同时读取 `localStorage` 与 `sessionStorage` 作为 fallback**，并按 `window.location.pathname` 前缀区分三端 token。
- 其余 storage 键（`userInfo`、`adminInfo`、`merchantInfo`/`merchant_info`、`searchHistory`、`readAnnouncements`、`username`、`tracking_session_id`、`tracking_device_id`）由组件直接读写，**不经过 store**。
- 无持久化插件、无跨标签页同步、无过期/刷新机制。

### 4.2 模块依赖图
```text
src/router/permission.ts ──► useUserStore / useMerchantStore / useAdminStore
src/api/request.ts       ──► localStorage（pathname 前缀选 token）

useMemberStore           ──► @/api/admin/crm
useBiReportsStore        ──► @/api/bi/reports
useBIStore               ──► @/api/bi/recommendations, predictions
useBiDashboardStore      ──► @/api/bi/dashboard
useBIRealtimeStore       ──► @/utils/websocket（WebSocket 连接）
useAppointmentStore      ──► @/api/merchant/pms/appointment
useMarketingStore        ──► @/api/admin/crm/marketing
useCustomerServiceStore  ──► @/api/admin/crm/customer-service

Store ⇄ Store：无依赖；Store ──► Router：无依赖（无循环引用）
```
副作用需特别处理：`bi/dashboard.ts:288-301` 使用 `window.setInterval` 自动刷新；`bi/realtime.ts:61-84` 持有 WebSocket 单例连接。这两个 store 虽未使用，若后续启用需在 React 中配套 `useEffect` 清理，避免 StrictMode 双挂载泄漏。

## 5. React 状态管理方案（推荐 Zustand）

### 5.1 选型理由
- API 形态与 Pinia Setup Store 最接近（`create` + `set` + `async action`），迁移成本低于 Redux Toolkit。
- 无 Provider 包裹，可在 `router/permission.ts` 等价的 `RequireAuth`、`loader` 及 axios 拦截器中直接调用 `useXxxStore.getState()`。
- 订阅粒度由 selector 控制，避免大对象 store 引发全局重渲染。
- 若后续需要服务端数据缓存（BI 报表、CRM 列表），可叠加 TanStack Query，Store 只保留客户端 UI 状态与鉴权。

### 5.2 目标目录结构
```text
src/stores/
├─ auth.ts                 # 统一导出 useUserStore / useMerchantStore / useAdminStore，或合并为 useAuthStore
├─ member.ts               # 业务数据 store（异步 API action）
├─ bi-reports.ts           # 业务数据 store
└─ index.ts                # 可选统一导出
```

### 5.3 鉴权 store 迁移示例（保持存储格式兼容）

```ts
// src/stores/auth.ts
import { create } from 'zustand'

interface UserState {
  token: string
  userInfo: UserInfo | null
  permissions: string[]
  isLoggedIn: boolean
  setToken: (token: string) => void
  setUserInfo: (info: UserInfo) => void
  setPermissions: (perms: string[]) => void
  logout: () => void
  checkLogin: () => boolean
}

const TOKEN_KEY = 'user_token'

export const useUserStore = create<UserState>()((set) => ({
  token: localStorage.getItem(TOKEN_KEY) || '',
  userInfo: null,
  permissions: [],
  isLoggedIn: !!localStorage.getItem(TOKEN_KEY),
  setToken: (token) => {
    localStorage.setItem(TOKEN_KEY, token)
    set({ token, isLoggedIn: !!token })
  },
  setUserInfo: (userInfo) => set({ userInfo }),
  setPermissions: (permissions) => set({ permissions }),
  logout: () => {
    localStorage.removeItem(TOKEN_KEY)
    set({ token: '', userInfo: null, permissions: [], isLoggedIn: false })
  },
  checkLogin: () => {
    const stored = localStorage.getItem(TOKEN_KEY)
    set({ token: stored || '', isLoggedIn: !!stored })
    return !!stored
  },
}))
```

**关键兼容点**：不要直接用 `zustand/middleware` 的 `persist` 存 auth token——`persist` 默认写入 JSON 包装对象（`{"state":...,"version":0}`），会破坏 `src/api/request.ts`、E2E 测试及已有登录态中 `localStorage.getItem('user_token')` 读取原始字符串的行为。如需持久化中间件，必须自定义 `storage` 序列化器或仅用于非 auth 数据。

### 5.4 业务 store 与异步 action 写法

```ts
// src/stores/bi-reports.ts
import { create } from 'zustand'
import { getReports, createReport } from '@/api/bi/reports'

interface ReportsState {
  reports: Report[]
  loading: boolean
  error: string | null
  fetchReports: (params?: any) => Promise<void>
  createNewReport: (data: Partial<Report>) => Promise<Report>
}

export const useBiReportsStore = create<ReportsState>()((set) => ({
  reports: [],
  loading: false,
  error: null,
  fetchReports: async (params) => {
    set({ loading: true, error: null })
    try {
      const data = await getReports(params)
      set({ reports: data, loading: false })
    } catch (e) {
      set({ error: String(e), loading: false })
    }
  },
  createNewReport: async (data) => {
    const created = await createReport(data)
    set((s) => ({ reports: [...s.reports, created] }))
    return created
  },
}))
```

组件中使用 selector：
```tsx
const reports = useBiReportsStore((s) => s.reports)
const fetchReports = useBiReportsStore((s) => s.fetchReports)
```
在路由守卫 / axios 拦截器等非 React 环境中：`useUserStore.getState().isLoggedIn`。

## 6. 迁移修改清单

| 优先级 | 文件/模块 | 动作 | 说明 |
|---|---|---|---|
| P0 | `src/stores/user.ts`、`merchant.ts`、`admin.ts` | 重写为 Zustand | 保持三端 token key 与 `localStorage` 原始字符串格式；`isLoggedIn` 由 computed 改为同步布尔字段并在 set/logout 时维护 |
| P0 | `src/router/permission.ts`（→ React `RequireAuth`） | 适配 | 由 `useXxxStore().isLoggedIn` 改为 `useXxxStore.getState().isLoggedIn` 或 hook 订阅 |
| P0 | `src/api/request.ts` | 小改 | token 读取逻辑可保留；长期建议改为由 auth store 提供 token provider，并统一 `localStorage`/`sessionStorage` 策略 |
| P1 | `src/stores/member.ts`、`bi/reports.ts` | 重写为 Zustand | 保留异步 API action；组件中 `useXxxStore(s => s.xxx)` 替代整 store 解构 |
| P1 | `src/stores/__tests__/{user,merchant,admin}.test.ts` | 改写 | `@pinia/testing` 的 `createTestingPinia` → Zustand `useXxxStore.setState(...)` 与 `vi.stubGlobal('localStorage', ...)`；其余 37 处 `@pinia/testing` 引用同步替换 |
| P2 | `counter.ts`、`appointment.ts`、`bi.ts`、`bi/dashboard.ts`、`bi/realtime.ts`、`crm/customer-service.ts`、`crm/marketing.ts`（7 个，约 1,338 行） | **建议删除，不迁移** | 业务代码 0 引用；若后续启用 `bi/dashboard` 或 `bi/realtime`，再按 Zustand 重写并把 `setInterval`/WebSocket 放入 `useEffect` 生命周期管理 |
| P2 | `src/constants/erpPermissions.ts` | 保留 | 纯常量，无 Vue 依赖 |

## 7. 注意事项

- **响应式解构差异**：Pinia 中 `const { token } = useUserStore()` 会丢失响应式（需 `storeToRefs`）；Zustand 中必须用 selector `useUserStore(s => s.token)`，直接解构整个 store 只适合取 action。
- **Getters 转换**：Pinia `computed` 在 Zustand 中推荐写成 selector 函数或直接派生字段；如 `isLoggedIn` 随 `token` 同步维护，避免选择器内重复计算。
- **StrictMode 副作用**：React 19 开发模式双调用 effect；不要在 store 初始化函数里启动 WebSocket 或定时器，应在组件 `useEffect` 中启动并返回清理函数。
- **测试隔离**：Zustand 是模块级单例，每个测试用例前需 `useXxxStore.setState(initialState)` 或 `useXxxStore.getState().logout()` 重置，避免测试间状态污染。
- **服务端数据缓存**：现有 7 个未使用 store 大量把 API 响应直接塞入全局状态（如 `member.ts`、`bi/reports.ts`）；React 侧更推荐用 TanStack Query 管理远端数据，Zustand 仅保留鉴权与跨页面 UI 状态，可减少约 1,000 行样板代码。
