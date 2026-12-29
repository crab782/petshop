# Vue 业务页面 → React 迁移总览与文档索引

> 配套文档：依赖、入口、路由、状态、组件迁移方案见同目录 `REACT_MIGRATION_*.md`。

## 1. 全局规模

`src/views/` 共 **586 个 `.vue` 页面、247,961 行**，另含约 50 个测试/工具文件。

| 端 / 模块 | 目录 | 页面数 | 行数 | Element Plus 页 | 调用 API 页 | 迁移清单 |
|---|---|---:|---:|---:|---:|---|
| 平台端 | `admin` | 273 | 129,203 | 57 | 222 | [迁移清单](./REACT_MIGRATION_PAGES_ADMIN.md) |
| 商家端 | `merchant` | 226 | 80,305 | 44 | 159 | [迁移清单](./REACT_MIGRATION_PAGES_MERCHANT.md) |
| 用户端 | `user` | 52 | 26,066 | 11 | 45 | [迁移清单](./REACT_MIGRATION_PAGES_USER.md) |
| 开放平台 | `developer` | 10 | 2,406 | 10 | 9 | [迁移清单](./REACT_MIGRATION_PAGES_PLATFORM.md) |
| 合规 | `compliance` | 5 | 2,427 | 0 | 5 | [迁移清单](./REACT_MIGRATION_PAGES_PLATFORM.md) |
| 财务 | `finance` | 7 | 2,219 | 0 | 7 | [迁移清单](./REACT_MIGRATION_PAGES_PLATFORM.md) |
| 风控 | `risk-control` | 7 | 4,009 | 0 | 0 | [迁移清单](./REACT_MIGRATION_PAGES_PLATFORM.md) |
| 登录注册 | `login` | 2 | 514 | 0 | 1 | [迁移清单](./REACT_MIGRATION_PAGES_USER.md) |
| 首页 | `home` | 1 | 568 | 1 | 1 | [迁移清单](./REACT_MIGRATION_PAGES_USER.md) |
| 找回密码 | `forgot-password` | 1 | 220 | 0 | 1 | [迁移清单](./REACT_MIGRATION_PAGES_USER.md) |
| 脚手架 | `root` | 2 | 24 | 0 | 0 | [迁移清单](./REACT_MIGRATION_PAGES_USER.md) |

复杂度分布（按行数）：L(500-800) 174 页, M(200-500) 310 页, S(<200) 74 页, XL(>=800) 28 页。
全量交互指标：API 调用 **3,068** 处、`router.push/back` **575** 处、`toast.*` **2,675** 处、`route.query` **146** 处、`route.params` **62** 处、`ref/reactive` **4,315** 处、`computed` **574** 处、定时器/WebSocket **163** 处、`localStorage/sessionStorage` **29** 处。

## 2. 文档索引（按模块拆分）

| 文档 | 覆盖范围 |
|---|---|
| [REACT_MIGRATION_PAGES_USER.md](./REACT_MIGRATION_PAGES_USER.md) | 用户端 52 页 + 登录/注册/找回密码/首页/脚手架 6 页（共 58 页） |
| [REACT_MIGRATION_PAGES_MERCHANT.md](./REACT_MIGRATION_PAGES_MERCHANT.md) | 商家端 226 页（店铺、HIS、ERP、PMS、OA、CRM、财务等） |
| [REACT_MIGRATION_PAGES_ADMIN.md](./REACT_MIGRATION_PAGES_ADMIN.md) | 平台端 273 页（平台运营、ERP、PMS、OA、CRM、BI、风控、审计等） |
| [REACT_MIGRATION_PAGES_PLATFORM.md](./REACT_MIGRATION_PAGES_PLATFORM.md) | 开放平台 10 页、合规 5 页、财务 7 页、风控 7 页（共 29 页） |

## 3. 页面布局体系

三端主布局 + 两个特殊布局，迁移时作为路由根 `element` 一次承载鉴权与菜单：

| 布局 | 页面数 | 特征 | React 迁移 |
|---|---:|---|---|
| `AdminLayout.vue` | 285 | 硬编码菜单数组、`el-menu` / 侧边栏 + 顶栏、`RouterView` | `<AdminLayout>` 包裹 `<Outlet />`，菜单改 `<NavLink>`；管理员鉴权 `<RequireAuth role="admin">` |
| `MerchantLayout.vue` | 138 | 硬编码菜单（含 HIS/ERP/PMS 子菜单）、商家鉴权 | `<MerchantLayout>` + `<RequireAuth role="merchant">` |
| `UserLayout.vue` | 63 | 用户导航 + 底部栏 | `<UserLayout>` + `<RequireAuth role="user">` |
| `DeveloperLayout.vue` | 10 | 开发者文档/导航 | `<DeveloperLayout>` |
| `BILayout.vue` | BI 子页 | 面包屑读取 `route.meta.title` | `useMatches()` 读取 `handle.title` |

注意：布局菜单为硬编码路径数组，未读取路由 `meta.icon/hidden/activeMenu`；React 版可直接沿用菜单路径，但建议收敛为统一 route config 生成菜单。

## 4. 四类页面数据流与交互模式

抽样分析（如 `src/views/user/user-orders/index.vue`、`src/views/compliance/pet-identity/create.vue`、`src/views/admin/crm/user-management/index.vue`）显示 586 个页面集中在 4 种模式：

1. **列表 / 查询页（占比最高）**：`ref` 列表数据 + 筛选条件 + `currentPage/pageSize/total` + `selectedIds` + 弹窗可见性 → `onMounted` 调 `@/api/*` → `toast.error` 异常提示 → 模板渲染 `ui/*` 或 `el-*` 表格；操作列通过模板字符串 `router.push('/.../detail/' + id)` 跳转详情。
   - React：`useState`/`useReducer` + `useEffect` 或 TanStack Query（`useQuery` 管理缓存/刷新/分页），`toast` 恢复官方 `sonner`，弹窗用受控 `open`/`onOpenChange`。
2. **表单 / 详情页**：`reactive(formData)` + `reactive(formErrors)` + `computed(isEdit = !!route.query.id)` → `onMounted` 调 `getXxxDetail` → `validate()` → `create/update` API → `toast.success` → `router.back()` 或 `router.push('/...')`。
   - React：`useState` 表单 + `react-hook-form` + `zod`（可选，减少 4,315 处手写 ref 状态），`useSearchParams()` 判断编辑模式，`useNavigate()` 返回。
3. **图表 / 统计页**：`echarts` 配置对象 + `ref` 图表容器 → API 拉取聚合数据 → `setOption`，部分带 `setInterval` 自动刷新。
   - React：`echarts-for-react` 或 `useEChart(ref, option)`，定时器纳入 `useEffect` 清理。
4. **向导 / 多步骤页**（如 `appointment-confirm`、`checkout`、`pay`、`SkuGenerator`）：多 `ref` 步骤状态 + 条件校验 + 跨页 `query`/`sessionStorage` 传递。
   - React：状态机（`useReducer`）+ React Router `location.state` 传参。

## 5. 全局 API 与组件依赖策略

- **API 层 100% 复用**：`src/api/` 178 个文件与 `src/api/request.ts` 无 Vue 依赖，直接迁入 React 项目；页面迁移时仅替换 import 路径和响应式包装。
- **UI 双体系收敛**：`ui/` 组件出现在 438 个页面、`el-*` 标签出现在 112 个页面（合计 1327 类标签）。建议按 `REACT_MIGRATION_DEPENDENCIES.md` 选定 Ant Design 5 或 shadcn/ui 后统一，优先用 codemod 批量替换 `el-table-column`、`el-form-item`、`el-button`、`el-option`。
- **图标**：`lucide-vue-next` 542 文件 → `lucide-react`，图标名 1:1。
- **Toast**：2,675 处 `toast.*` 调用保持源码不变，恢复官方 `sonner` 并在根挂载 `<Toaster />`。

## 6. 页面迁移约定与顺序

**路径约定**：`src/views/<module>/<page>.vue` → `src/pages/<module>/<page>.tsx`；`index.vue` → `index.tsx`。清单表中给出每一页的目标路径与复杂度（S/M/L/XL）。

**复杂度评级规则**：`score = 行数/100 + API调用×0.4 + 跳转×0.4 + 状态×0.08 + (ElementPlus ? 3 : 0) + (定时器 ? 2 : 0)`；S<4、M 4～8、L 8～12、XL≥12。

**推荐迁移顺序**（与依赖、路由、状态、组件迁移文档一致）：
1. 认证与入口（登录/注册/找回密码/首页，6 页）→ 跑通 `RequireAuth` 与 `<Toaster />`。
2. 低风险平台域（合规 5、财务 7、风控 7、开放平台 10，29 页）→ 验证 UI 选型与请求缓存。
3. 用户端（52 页）→ 完整验证下单、支付、预约主链路。
4. 商家端（226 页）→ 按 HIS/ERP/PMS/OA/CRM 分批，沿用已修复的 `/merchant/his`、`/merchant/erp` 路径。
5. 平台端（273 页）→ 最后迁移 Element Plus 最密集的 admin 模块，借助 codemod 批量转换模板。
6. 每批完成后运行对应 Playwright E2E 与 `router.getRoutes()` 路径基线比对。
