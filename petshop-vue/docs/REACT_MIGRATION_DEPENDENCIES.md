# Vue → React 迁移：依赖分析与替换方案

> 基于当前 `petshop-vue/package.json`（24 个 dependencies + 34 个 devDependencies，共 58 个包）及源码实际引用统计。
> 项目规模参考：`src/` 下 730 个 `.vue`、333 个 `.ts`、22 个 `.js`，约 34.4 万行，573 条运行时路由，126 个测试文件。

## 1. 分类汇总

| 分类 | 数量 | 处理方式 |
|---|---:|---|
| 通用依赖 | 36 | React 下原样保留 |
| Vue 专属依赖 | 19 | 必须移除，其中 18 个给出 React 对应包，1 个零引用直接删除 |
| 冗余/无引用依赖 | 3 | 迁移前后均可删除 |

## 2. 全部依赖逐项对照

### 2.1 dependencies（24 个）

| 依赖 | 分类 | 源码引用 | React 对应方案 | 说明 |
|---|---|---:|---|---|
| `vue` | Vue 专属 | 806 文件 | `react` + `react-dom`（+ `@types/react`、`@types/react-dom`） | 核心框架，需重写组件模板与响应式逻辑 |
| `vue-router` | Vue 专属 | 324 文件 | `react-router`（v7）或 `@tanstack/react-router` | 路由守卫改为 `ProtectedRoute` 组件或 `loader`/`beforeLoad` |
| `pinia` | Vue 专属 | 56 文件 | `zustand`（推荐）或 `@reduxjs/toolkit` | `src/stores/*` 共 12 个 store 需重写 |
| `element-plus` | Vue 专属 | 83 文件 | Ant Design 5（推荐）或 shadcn/ui（React） | 模板中 533 处 `el-button`、490 处 `el-table-column`、435 处 `el-form-item` 等 |
| `@element-plus/icons-vue` | Vue 专属 | 25 文件 | `lucide-react` 或 `@ant-design/icons` | 全局注册的 Vue 图标组件，按图标名映射 |
| `@ant-design/icons-vue` | Vue 专属 | 0 文件 | 删除（React 用 `@ant-design/icons`） | 零引用，历史残留 |
| `@fullcalendar/vue3` | Vue 专属 | 1 文件 | `@fullcalendar/react` | 仅 `src/views/merchant/pms/technicians/schedule.vue` |
| `vue-echarts` | Vue 专属 | 5 文件 | `echarts-for-react` 或 `echarts` + `useRef`/`useEffect` | 3 个业务组件 + 2 个测试 mock |
| `lucide-vue-next` | Vue 专属 | 542 文件 | `lucide-react` | 图标名基本 1:1，可脚本批量替换 import 来源 |
| `qrcode.vue` | Vue 专属 | 2 文件 | `qrcode.react` 或 `react-qr-code` | `user-orders`、`order-detail` |
| `radix-vue` | Vue 专属 | 23 文件 | `@radix-ui/react-*`（按需） | 对应 `src/components/ui/` 22 类原子组件的无样式底层 |
| `run` | 冗余 | 0 文件 | 删除 | 无实际 import，误加入运行时依赖 |
| `axios` | 通用 | 13 文件 | 保留 | `src/api/request.ts` 及 178 个 API 文件可近乎 100% 复用 |
| `@stomp/stompjs` | 通用 | 1 文件 | 保留 | `src/utils/websocket.ts` |
| `dayjs` | 通用 | 35 文件 | 保留 | 日期处理 |
| `echarts` | 通用 | 63 文件 | 保留 | 图表核心与配置代码可直接复用 |
| `@fortawesome/fontawesome-free` | 通用 | `main.css:1` | 保留 | CSS 字体图标，React 可直接 `@import` |
| `@fullcalendar/daygrid` | 通用 | 1 文件 | 保留 | FullCalendar 插件，React 版共用 |
| `@fullcalendar/interaction` | 通用 | 1 文件 | 保留 | 同上 |
| `@fullcalendar/timegrid` | 通用 | 1 文件 | 保留 | 同上 |
| `class-variance-authority` | 通用 | 3 文件 | 保留 | `src/lib/utils.ts` 与 shadcn 风格组件变体 |
| `clsx` | 通用 | 1 文件 | 保留 | `cn()` 工具 |
| `tailwind-merge` | 通用 | 1 文件 | 保留 | `cn()` 工具 |
| `xlsx` | 通用 | 28 文件 | 保留 | 导入导出 |

### 2.2 devDependencies（34 个）

| 依赖 | 分类 | 用途 | React 对应方案 | 说明 |
|---|---|---|---|---|
| `@vitejs/plugin-vue` | Vue 专属 | SFC 编译 | `@vitejs/plugin-react` | 与 Vite 8 配套 |
| `@vitejs/plugin-vue-jsx` | Vue 专属 | Vue JSX | `@vitejs/plugin-react`（含 TSX） | 合并为一个插件 |
| `vue-tsc` | Vue 专属 | `.vue` 类型检查 | `typescript`（`tsc --noEmit`） | 去掉 `vue-tsc --build` |
| `@vue/tsconfig` | Vue 专属 | TS 基础配置 | `@tsconfig/node24` 或自定义 `tsconfig` | 现有 `tsconfig.node.json` 已用 `@tsconfig/node24` |
| `@vue/test-utils` | Vue 专属 | 组件测试 | `@testing-library/react`（+ `@testing-library/user-event`、`@testing-library/jest-dom`） | 65 个测试文件引用 |
| `@pinia/testing` | Vue 专属 | Store 测试 | `zustand` 直接 mock 或 `renderHook` | 37 个测试文件引用 |
| `@vue/eslint-config-typescript` | Vue 专属 | ESLint 配置 | `typescript-eslint` + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh` | 需重写 `eslint.config.ts` |
| `eslint-plugin-vue` | Vue 专属 | Vue 模板规则 | `eslint-plugin-react-hooks`、`eslint-plugin-react-refresh` | 同上 |
| `@types/echarts` | 冗余 | 旧版类型 | 删除 | echarts 6 自带类型声明 |
| `sass-embedded` | 冗余 | SCSS 编译 | 删除 | 项目中 0 个 `.scss`/`.sass` 文件 |
| `@playwright/test` | 通用 | E2E 测试 | 保留 | `tests/e2e` 与 `e2e` 不动 |
| `@vitest/coverage-v8` | 通用 | 覆盖率 | 保留 | — |
| `@vitest/eslint-plugin` | 通用 | 测试 lint | 保留 | — |
| `vitest` | 通用 | 单元测试 | 保留 | 仅替换组件测试工具 |
| `happy-dom` | 通用 | 测试 DOM | 保留 | — |
| `jsdom` | 通用 | 测试 DOM | 保留 | — |
| `axios-mock-adapter` | 通用 | API mock | 保留 | — |
| `vite` | 通用 | 构建 | 保留 | 分包配置 `codeSplitting.groups` 可复用 |
| `typescript` | 通用 | 类型 | 保留 | 当前 `~6.0.0` |
| `postcss` / `autoprefixer` | 通用 | CSS | 保留 | — |
| `tailwindcss` / `@tailwindcss/postcss` / `tailwindcss-animate` | 通用 | 样式 | 保留 | `tailwind.config.js` 与 `src/assets/main.css` 设计令牌可复用 |
| `eslint` / `eslint-config-prettier` / `eslint-plugin-oxlint` / `oxlint` | 通用 | 代码规范 | 保留 | — |
| `eslint-plugin-playwright` | 通用 | E2E lint | 保留 | — |
| `prettier` | 通用 | 格式化 | 保留 | `.prettierrc.json` 可直接复用 |
| `npm-run-all2` / `jiti` | 通用 | 脚本工具 | 保留 | — |
| `@tsconfig/node24` / `@types/node` | 通用 | Node 类型 | 保留 | — |

## 3. React 目标 package.json 建议

```json
{
  "dependencies": {
    "@ant-design/icons": "^5.5.0",
    "@fullcalendar/daygrid": "^6.1.20",
    "@fullcalendar/interaction": "^6.1.20",
    "@fullcalendar/react": "^6.1.20",
    "@fullcalendar/timegrid": "^6.1.20",
    "@radix-ui/react-dialog": "^1.1.0",
    "@radix-ui/react-dropdown-menu": "^2.1.0",
    "@radix-ui/react-select": "^2.1.0",
    "@radix-ui/react-tabs": "^1.1.0",
    "@stomp/stompjs": "^7.3.0",
    "antd": "^5.22.0",
    "axios": "^1.15.0",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "dayjs": "^1.11.23",
    "echarts": "^6.0.0",
    "echarts-for-react": "^3.0.2",
    "@fortawesome/fontawesome-free": "^7.2.0",
    "lucide-react": "^0.468.0",
    "qrcode.react": "^4.2.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router": "^7.0.0",
    "sonner": "^2.0.7",
    "tailwind-merge": "^3.5.0",
    "xlsx": "^0.18.5",
    "zustand": "^5.0.0"
  },
  "devDependencies": {
    "@playwright/test": "^1.59.1",
    "@tailwindcss/postcss": "^4.2.4",
    "@testing-library/jest-dom": "^6.6.0",
    "@testing-library/react": "^16.1.0",
    "@testing-library/user-event": "^14.5.0",
    "@tsconfig/node24": "^24.0.4",
    "@types/node": "^24.12.2",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^5.0.0",
    "@vitest/coverage-v8": "^4.1.5",
    "@vitest/eslint-plugin": "^1.6.16",
    "autoprefixer": "^10.5.0",
    "axios-mock-adapter": "^2.1.0",
    "eslint": "^10.1.0",
    "eslint-config-prettier": "^10.1.8",
    "eslint-plugin-oxlint": "~1.57.0",
    "eslint-plugin-playwright": "^2.10.2",
    "eslint-plugin-react-hooks": "^5.1.0",
    "eslint-plugin-react-refresh": "^0.4.16",
    "happy-dom": "^20.9.0",
    "jiti": "^2.6.1",
    "jsdom": "^29.0.2",
    "npm-run-all2": "^8.0.4",
    "oxlint": "~1.57.0",
    "postcss": "^8.5.12",
    "prettier": "3.8.1",
    "tailwindcss": "^4.2.4",
    "tailwindcss-animate": "^1.0.7",
    "typescript": "~6.0.0",
    "typescript-eslint": "^8.18.0",
    "vite": "^8.0.3",
    "vitest": "^4.1.5"
  }
}
```

> 说明：`@radix-ui/react-*` 仅列出核心包，实际按 `src/components/ui/` 22 类组件按需补齐；若 UI 选型确定为 Ant Design，可省去 Radix 与 shadcn 相关包，仅保留 `antd` + `@ant-design/icons`。

## 4. 分模块替换方案

### 4.1 框架与构建
- `vite.config.ts`：只换插件 `@vitejs/plugin-vue` + `@vitejs/plugin-vue-jsx` → `@vitejs/plugin-react`；`resolve.alias`（`@`、`sonner`）、代理、`codeSplitting.groups`、`minify: 'oxc'` 均可复用。
- `tsconfig.app.json` / `tsconfig.node.json` / `tsconfig.vitest.json`：去掉 `vue-tsc` 与 `@vue/tsconfig`，改 `tsc --noEmit`；移除 `sonner` 别名（React 使用官方 `sonner`）。
- `Dockerfile`、`nginx.conf`、`.env.*`、父仓库 `docker-compose*.yml`：无需改动。

### 4.2 路由与鉴权
- `src/router/index.ts`（约 1349 行）+ `modules/` 18 个模块 + `permission.ts` → 用 `react-router` 的 `createBrowserRouter` / `RouteObject[]` 表达；`meta.title` 改为 `handle` 或自定义 route config。
- 三端登录守卫（`permission.ts` 按 `meta.role` 选 `user/merchant/admin` store）→ `<RequireAuth role="admin">` 包装组件或 `loader` 中校验。
- `src/directives/permission.js`（Vue 指令）→ `<Can permission="...">` 组件或 `usePermission()` hook。
- 建议借此机会按端拆分为 `apps/user`、`apps/merchant`、`apps/admin`，避免继续维护 573 条单表路由。

### 4.3 状态管理
- `src/stores/` 12 个 Pinia store → Zustand store（API 形态接近：`create<T>()((set, get) => ({ ... }))`）；三端 token 读写可集中在 `src/stores/auth.ts`。完整 State/Getters/Actions、持久化与模块依赖分析见 [REACT_MIGRATION_STATE.md](./REACT_MIGRATION_STATE.md)。
- `src/api/request.ts` 中按 `window.location.pathname` 选 token 的逻辑建议改为显式注入 token provider，解耦路由前缀。

### 4.4 UI 组件库（最大工作量，两条路线）

**路线 A：Ant Design 5（推荐给当前项目）**
- 理由：Element Plus 的 533 个 `el-button`、490 个 `el-table-column`、435 个 `el-form-item`、124 个 `el-select`、69 个 `el-table` 在 Ant Design 中都有直接对应（`Button`、`Table.Column`、`Form.Item`、`Select`、`Table`），模板改造可高度脚本化。
- `@element-plus/icons-vue`（25 文件）→ `@ant-design/icons` 或统一 `lucide-react`。

**路线 B：shadcn/ui（React）+ Tailwind**
- 理由：现有 `src/components/ui/` 已有 22 类原子组件（103 文件）、`radix-vue` 23 处引用、`src/lib/utils.ts` 的 `cn()` 与 shadcn/ui 设计完全一致，视觉与令牌可最大程度保留；`'radix-vue'` → `'@radix-ui/react-*'` 后可沿用组件 API。
- 代价：Element Plus 的复杂表格/表单仍需逐页重写。

**图标**：`lucide-vue-next`（542 文件）→ `lucide-react`，仅替换 import 路径，图标名保持一致。

### 4.5 图表、日历与二维码
- `vue-echarts`（5 文件）→ `echarts-for-react` 的 `<ReactECharts option={...} />`，或封装 `useEChart(ref, option)`；63 个 `echarts` 业务配置对象可直接复用。
- `@fullcalendar/vue3`（1 文件）→ `@fullcalendar/react`，三个插件包无需改动。
- `qrcode.vue`（2 文件）→ `qrcode.react` 的 `<QRCodeSVG value={...} />`。

### 4.6 测试与规范
- `@vue/test-utils`（65 文件）→ `@testing-library/react`；测试断言从 `wrapper.find()` 迁移到 `screen.getBy*()` / `within()`。
- `@pinia/testing`（37 文件）→ Zustand `useXxxStore.setState(...)` 或 `vi.mock`；`axios-mock-adapter` 与 `vi.mock('@/api/...')` 模式可复用。
- ESLint：移除 `eslint-plugin-vue` 与 `@vue/eslint-config-typescript`，启用 `typescript-eslint` + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh`；`oxlint` 仍可保留做快速检查。

### 4.7 关于 sonner 的特殊说明
当前 `sonner` 已在 P0 修复中从 `package.json` 移除（Vue 项目误用了 React-only 的 `sonner@2.0.8`，临时由 `src/utils/sonner-vue.ts` 提供 Vue 兼容实现）。迁移到 React 后，应恢复官方 `sonner` 依赖，删除 `src/utils/sonner-vue.ts` 及 vite/vitest/tsconfig 中的 `sonner` 别名，并保留 `<Toaster />` 挂载点；业务代码中 `toast.success/error/warning/info`（约 2,800 处调用）无需改动。

## 5. 资产复用与重写清单

| 类别 | 复用度 | 路径 |
|---|---|---|
| API 层与请求拦截 | 高（≈100%） | `src/api/`（178 文件）、`src/api/request.ts` |
| 工具函数/类型/常量 | 高 | `src/utils/`、`src/types/`、`src/constants/`、`src/lib/utils.ts` |
| 样式与设计令牌 | 高 | `src/assets/`、`src/styles/`、`tailwind.config.js`、`postcss.config.js` |
| 埋点监控 | 中（改为 hooks） | `src/tracking/`（12 文件） |
| 组合式函数 | 中（改为 hooks） | `src/composables/`（7 个实现） |
| 页面组件 | 重写 | `src/views/`（636 文件，730 个 `.vue` 中的主体） |
| 路由与守卫 | 重写 | `src/router/`（21 文件） |
| 状态管理 | 重写 | `src/stores/`（12 个 store） |
| UI 组件封装 | 按选型替换 | `src/components/ui/`（103 文件）、`src/components/`（178 文件） |
| 指令 | 重写为 Hook/组件 | `src/directives/permission.js`、`lazyChart.ts` |

## 6. 迁移路径与工作量建议

建议采用**渐进式迁移**，而非一次性重写 34.4 万行：

1. **阶段 0（依赖与基线）**：建立 React 新入口与 `@vitejs/plugin-react`，共用 `src/api`、`src/utils`、`src/styles`、Vite 代理与 Docker 配置；先跑通登录与一个页面。
2. **阶段 1（低风险域试点）**：优先迁出边界清晰的域验证方案——`views/compliance`（5 视图）、`views/developer`（10）、`views/risk-control`（7）、`views/finance`（7）；同步验证 UI 选型与测试策略。
3. **阶段 2（用户端）**：`views/user`（52 视图）+ 用户端路由与 store，验证商品、订单、支付主链路。
4. **阶段 3（商家端）**：`views/merchant`（226 视图），含 HIS/ERP/PMS/OA/CRM，注意复用已修复的 `/merchant/his`、`/merchant/erp` 路由结构。
5. **阶段 4（平台端）**：`views/admin`（273 视图，Element Plus 使用最密集），借助 codemod 批量替换 `el-*` 标签与 `lucide-vue-next` import。
6. **阶段 5（收尾）**：移除 Vue 运行时与全部 Vue 专属依赖，切换 `type-check` 到 `tsc`，删除旧路由与兼容层。

**主要风险**：
- 当前 `npm run type-check` 有 6,790 个历史 TS 错误、Vitest 有 53/80 测试文件失败；迁移前应先冻结或修复基线，否则难以区分迁移引入的问题。
- Element Plus 全局注册（83 文件）与 CSS 变量体系（`src/assets/main.css` 中 shadcn + Legacy 双令牌）需要在 UI 选型确定后统一收敛。
- 三端共用 `src/api/request.ts` 按路径前缀取 token，React 拆端后应改为显式注入，避免 `/developer` 等前缀遗漏。
