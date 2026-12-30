# petshop-vue → React 分步迁移计划与进度记录

> 文档状态：历史计划（2026-12-30 起归档）。本计划提出时项目尚未实施；此后迁移改以全量生成路线完成，现状以 [docs/REACT_MIGRATION_COMPLETION_REPORT.md](./docs/REACT_MIGRATION_COMPLETION_REPORT.md) 与 [docs/BUILD_FIX_REPORT_2026-12-30.md](./docs/BUILD_FIX_REPORT_2026-12-30.md) 为准，本文中的阶段勾选与百分比不再更新。
> 仓库级项目地图：[../docs/PROJECT_MAP.md](../docs/PROJECT_MAP.md)

> 目标：以 `petshop-react/` 为承接工程，将 `petshop-vue/` 全面迁移到 React，并使用**单一 UI 框架**，按模块分批完成、逐阶段验收。
> 本文档同时作为进度记录：每完成一个步骤，勾选对应复选框并更新「进度总表」与「里程碑记录」。

---

## 1. 现状盘点

### 1.1 源项目 `petshop-vue/`（当前线上主前端）

| 维度 | 现状 |
|---|---|
| 框架 | Vue 3.5 + TypeScript 6 + Vite 8 |
| 路由/状态 | vue-router 5（`src/router/index.ts` 1404 行 + 19 个模块，583 条 `path` 定义）、Pinia 3（user / admin / merchant 3 个 store） |
| 页面规模 | `src/views/` 下 730 个 `.vue`，全项目非测试代码约 31.9 万行；其中 admin 273、merchant 226、user 52、developer 10、finance 7、risk-control 7、compliance 5 |
| UI 使用 | 自建 `src/components/ui/`（77 个 `.vue`，基于 radix-vue 的 shadcn 风格组件）用于 526 个文件；Element Plus 用于 126 个文件（4329 个 `<el-*>` 标签）；antd / `@fullcalendar/vue3` / `ui/antd` 仅零星使用；FontAwesome、xlsx、`@ant-design/icons-vue` 实际未引用 |
| 图标/通知 | lucide-vue-next（542 文件）、sonner（488 文件） |
| 功能库 | ECharts 6 + vue-echarts（60 文件）、axios（178 个 API 文件）、@stomp/stompjs、qrcode.vue |
| 样式/测试 | Tailwind CSS 4 + tailwindcss-animate；Vitest + @vue/test-utils + Playwright（83 个测试文件） |
| 代码特征 | 722/730 为 `<script setup>`，无 mixins、几乎无 Options API；505 处 `v-model`、90 个 `<slot>`、136 个具名插槽、74 处 `v-loading`、253 个 scoped `<style>` |

### 1.2 目标项目 `petshop-react/`（已有半成品迁移）

现有 `src/` 共 451 个文件、约 8.7 万行代码，组成如下：

| 目录 | 文件数 | 代码行 | 内容与价值 |
|---|---:|---:|---|
| `views/` | 288（265 `.tsx`） | 55,308 | 主体页面：admin 61、merchant 141、user 60、auth 2、error 1；含大量占位页 |
| `api/` | 31 | 10,805 | React 版 API 封装（Vue 侧有 178 个，覆盖不全） |
| `pages/` | 22（19 `.tsx`） | 8,807 | admin / merchant 早期页面树，与 `views/` 存在职责重叠 |
| `components/` | 46（35 `.tsx`） | 5,039 | `ui/`（20 个 `.tsx` Radix UI 封装 + README/theme 共 22 文件）、`layout/`、`business/`、`charts/` |
| `app/pages/` | 32（25 `.tsx`） | 4,064 | 另一套 merchant ERP / PMS / CRM / OA 页面树，与 `views/` 重叠 |
| `router/` | 6 | 2,277 | `index.tsx`、`permission.tsx`、`modules/{user,merchant,admin}.tsx`，共 211 条 `path`（Vue 583 条） |
| `hooks/` | 10 | 1,742 | 自定义 Hook |
| `stores/` | 9 | 662 | Zustand：user / admin / merchant / app / cart / order / member / appointment |
| 其他 | 5 | 104 | `App.tsx`、`main.tsx`、`index.css`、`lib/`、`utils/` |

**已有的技术栈**：React 18.2 + Vite 5 + TypeScript 5.3 + antd 5.12（83 文件）+ `@radix-ui/react-*`（11 文件）+ lucide-react（207）+ sonner（124）+ zustand 4 + react-router-dom 6 + dayjs（45）+ Tailwind CSS 4。

**已确认的问题（Phase 0 必须处理）**：

1. `npm install` 成功，但 `npm run build` 失败：`src/views/merchant/settings/Rules.tsx` 文件被截断（第 54 行 JSX 未闭合，5 个 TS17008/TS1005 错误）。
2. 3 处 `@/` 导入目标不存在：`views/merchant/Categories.tsx → components/ui/alert-dialog`、`views/merchant/erp/inventory/ledger.tsx → components/ui/Textarea`、`views/merchant/erp/purchase/check.tsx → components/ui/Alert`。
3. 三套页面目录并存（`views/`、`pages/`、`app/pages/`），路由主要指向 `views/`，另外两套存在重复与孤儿文件。
4. 48 个 `.tsx` 文件不足 25 行（如 `views/admin/HomePage.tsx` 仅标题占位），161 个文件含 TODO/占位标记；部分页面只是骨架，尚不能替代 Vue 页面。
5. `vite.config.ts` 中 `/api` 代理指向 `http://localhost:8081`，而 `petshop-vue/vite.config.ts` 指向 `http://localhost:8080`，需统一。
6. UI 不统一：antd 与基于 Radix UI 的自建组件混用，图标同时有 lucide-react / antd icons，通知同时有 sonner / antd message。

---

## 2. 目标技术栈与统一 UI 规范

### 2.1 决策：唯一组件库选 **Ant Design 5（antd）**

理由：项目以平台端/商家端后台为主（ERP、PMS、CRM、HIS、风控、财务），大量复杂表格、表单、日期选择、上传、树形与弹窗；antd 提供最完整的开箱组件，已有 83 个 React 文件在用，且和 Vue 侧 126 个 Element Plus 页面可较直接地一一对应（如 `el-table → Table`、`el-dialog → Modal`、`el-form → Form`）。

- **唯一 UI 组件库**：`antd@5`，统一使用 `ConfigProvider` + Design Token 对齐原主题主色与圆角；不再新增或维护 `components/ui/` 中的 Radix 自建组件，已有 11 个引用文件逐步改为 antd。
- **图标**：统一 `@ant-design/icons`（antd 自带）；逐步移除 `lucide-react`（207 文件）。
- **反馈/弹窗**：统一 antd `App.useApp()` 的 `message` / `notification` / `modal`；移除 `sonner`（124 文件）。
- **样式**：Tailwind CSS 4 仅作为布局与间距工具类（flex/grid/p-*/gap-*），**不作为第二套组件库**；关闭 Tailwind preflight 避免覆盖 antd 基础样式（在 `index.css` 只引入 `tailwindcss/theme.css` 与 `tailwindcss/utilities.css`），保留 `src/assets/main.css` 中原有主题变量。
- **其余依赖**：`react-router-dom@6`、`zustand@4`、`axios`、`echarts@6 + echarts-for-react`、`dayjs`、`@stomp/stompjs`、`qrcode.react`；构建/测试升级为 `Vite 8 + TypeScript 6 + Vitest 4 + @testing-library/react + Playwright`。

> 备选方案：若以 Vue 侧 526 个 shadcn 风格页面的视觉一致性为最高优先级，可选 shadcn/ui（Radix UI + Tailwind）作为唯一组件库，但需自行维护表格、日期选择、上传、树等复杂组件，且无法直接覆盖 Element Plus 页面，综合成本更高。

### 2.2 目录与命名规范（迁移后）

```
petshop-react/src/
├── api/          # 从 petshop-vue/src/api 迁移，框架无关，优先复用
├── assets/       # 样式变量、图片
├── components/   # 仅放业务组件与布局（antd 之上封装），删除 ui/ 下 Radix 自建组件
├── hooks/
├── router/       # index.tsx + permission.tsx + modules/{user,merchant,admin}.tsx
├── stores/       # Zustand：user / admin / merchant / app
├── types/
├── views/        # 唯一页面目录：views/{user,merchant,admin,auth,developer,finance,risk,compliance}/
└── utils/
```

统一删除 `src/pages/` 与 `src/app/pages/`，内容并入 `views/`；路由只引用 `views/`。页面文件命名对齐 Vue 路由路径，便于核对覆盖率。

---

## 3. 迁移原则

1. **Vue 保持可运行直到最终切换**：迁移期间 `petshop-vue/` 不删除、不回退登录临时改动；所有新代码只写进 `petshop-react/`。
2. **先复用再重写**：`petshop-vue/src/api`（178 个文件）与 `src/utils` 与框架无关，优先直接复制/适配到 React，只调整 axios 实例与错误提示（改用 antd `message`）。
3. **按模块垂直迁移**：一次迁移一个业务模块（路由 + 页面 + 组件 + API + 测试），完成即验收，不跨模块大爆炸式修改。
4. **禁止占位交付**：占位页不得计入「已完成」，必须实现真实数据交互（对接后端或既有 mock）后才可勾选。
5. **每步更新本文档**：完成任务后勾选复选框、更新进度总表百分比，并在「里程碑记录」追加一行日期与结论。

---

## 4. 分阶段实施步骤

### Phase 0 — 修复基线，使 `petshop-react` 可构建可启动

- [ ] 补全 `src/views/merchant/settings/Rules.tsx` 被截断的 JSX，恢复语法完整。
- [ ] 修复 3 处失效 `@/` 导入（改用 antd 对应组件或补齐文件）。
- [ ] 统一 `vite.config.ts` 的 `/api` 代理目标为 `http://localhost:8080`（与 Vue 一致，允许用 `VITE_PROXY_TARGET` 覆盖）。
- [ ] 升级/对齐工具链：Vite 8、TypeScript 6、Vitest 4、@vitejs/plugin-react 最新版，确保 `npm run build` 与 `npm run dev` 均通过。
- [ ] 清理 `node_modules` 后重新安装验证一次（PowerShell 7：`Push-Location 'C:\p\petshop\petshop-react'; npm install; npm run build`）。
- **验收标准**：`npm install`、`npm run build`、`npm run dev` 全部成功，`http://localhost:3000/` 可打开且无编译错误。

### Phase 1 — 统一 UI 框架与基础设施

- [ ] 配置 antd 5 `ConfigProvider`（中文 locale、主题 token、与 Vue 一致的品牌色），替换 `main.tsx` 中的 `ConfigProvider` 并接入 `App.useApp()`。
- [ ] 调整 `index.css`：关闭 Tailwind preflight，只保留 utilities/theme，消除与 antd 样式冲突。
- [ ] 将 11 个 `@radix-ui/react-*` 引用文件与 `src/components/ui/` 中的 Radix 组件替换为 antd 封装；删除 `src/components/ui/` 与 `@radix-ui/*`、`sonner` 依赖。
- [ ] 将 124 个 `sonner` toast 调用替换为 antd `message` / `notification`。
- [ ] 将 207 个 `lucide-react` 图标按对照表替换为 `@ant-design/icons`，移除 `lucide-react` 依赖。
- [ ] 统一 8 个 Zustand store 的 token 键名（沿用 `user_token` / `merchant_token` / `admin_token`），对齐 `petshop-vue/src/api/request.ts` 的鉴权与 401 处理逻辑。
- [ ] 对齐 `router/permission.tsx` 与 Vue 侧角色/路由守卫逻辑（含临时关闭登录验证的开关，便于无后端预览）。
- [ ] 新建 `src/utils/request.ts` 统一 axios 实例、错误提示与 token 注入。
- **验收标准**：`package.json` 中仅剩一个 UI 组件库 `antd`；构建通过；开发环境打开首页无样式错乱与控制台报错。

### Phase 2 — API 层与通用组件迁移

- [ ] 将 `petshop-vue/src/api/` 全部 178 个文件迁移至 `petshop-react/src/api/`（纯 TS/JS 请求函数可直接复用，替换 request 导入与消息提示）。
- [ ] 迁移 `src/components/` 业务组件（ImageGallery、VideoPlayer、DocumentPreview、SkuGenerator、ReviewCard、DeliveryMethodSelector 等）与布局组件（UserLayout / MerchantLayout / AdminLayout / Sidebar）。
- [ ] 接入图表：`echarts@6 + echarts-for-react` 替代 `vue-echarts`（60 个图表页面）。
- [ ] 接入 `@stomp/stompjs`（BI WebSocket）、`qrcode.react`（二维码）、`@fullcalendar/react`（日历，如实际使用）。
- **验收标准**：所有 API 模块可调用；三类端布局可正常渲染；图表组件可渲染样例数据。

### Phase 3 — 用户端迁移（52 个 Vue 页面）

- [ ] `/user/home`、`/user/services`、`/user/products`、`/user/appointments`、`/user/pets`、`/user/orders`、`/user/cart`、`/user/profile` 等主流程页面对照 Vue 实现。
- [ ] 登录/注册/找回密码页（对齐 Vue 的 `views/login/*`、`views/forgot-password/*`）。
- [ ] 逐一核对路由表 `router/modules/user.tsx` 与 Vue `src/router/index.ts` 的 `/user` 子节点，补齐缺失路径。
- [ ] 替换 48 个占位页中属于用户端的部分。
- **验收标准**：用户端路由 100% 对齐且无占位页；主要交互与 Vue 版一致。

### Phase 4 — 商家端迁移（226 个 Vue 页面）

- [ ] 合并 `views/merchant/`、`pages/merchant/`、`app/pages/merchant/` 三处重复页面到 `views/merchant/`，删除冗余目录。
- [ ] 按模块分批完成：店铺/商品/服务 → 预约/订单/评价 → ERP（35 页）→ PMS（31 页）→ CRM（29 页）→ OA（21 页）→ HIS（20 页）→ 财务/统计/设置。
- [ ] 对照 Vue `src/router/index.ts` 与 `src/router/modules/*` 补齐商家端 77 条以上路由与缺失页面。
- [ ] 修复 `Rules.tsx` 等占位页，替换所有 TODO/占位标记。
- **验收标准**：商家端路由与页面 100% 对齐；无 `pages/`、`app/pages/` 目录；无占位页。

### Phase 5 — 平台端与其余模块迁移（273 + 29 个 Vue 页面）

- [ ] 平台端核心：首页/仪表盘、用户/商家/服务/商品/订单管理、分类与规则配置。
- [ ] 平台端业务模块：ERP（23）、PMS（21）、OA（24）、CRM（19）、BI（30）、风控（22）、合规、审计、财务、数据统计、异常管理、退出管理、开发者/平台信息。
- [ ] 补齐 `router/modules/admin.tsx` 至与 Vue 平台端路由一致（含 `system/logs` 等已修正的路由）。
- **验收标准**：平台端全部路由与页面对齐；`npm run build` 与 `npm run type-check` 通过。

### Phase 6 — 测试、验收与切换

- [ ] 将 83 个Vue 测试文件按模块迁移为 Vitest + @testing-library/react 组件/单测。
- [ ] 迁移 Playwright e2e 用例（登录、用户下单、商家接单、平台审核等关键链路）。
- [ ] 全量回归：路由可达性、接口联调、权限控制、图表/文件上传/弹窗、样式与响应式。
- [ ] 切换入口（Dockerfile / nginx.conf / CI 构建目录）从 `petshop-vue` 指向 `petshop-react`，更新 `运行前端.txt` 与 `前端页面访问教程文档.md`。
- [ ] 稳定观察后归档 `petshop-vue/`（保留历史，不再合并新需求）。
- **验收标准**：全部测试通过；生产构建与部署链路验证通过；完成切换记录。

---

## 5. 进度总表（持续更新）

> 状态取值：`未开始` / `进行中` / `已完成` / `阻塞`。百分比按「已验收页面数 ÷ Vue 页面数」估算，占位页不计入。

| 阶段 | 范围 | Vue 页面数 | 当前 React 文件数（含占位） | 状态 | 进度 | 更新日期 | 备注 |
|---|---|---:|---:|---|---:|---|---|
| Phase 0 | 基线修复 | — | — | 未开始 | 0% | 2026-12-29 | `Rules.tsx` 截断、3 处导入失效、代理端口不一致 |
| Phase 1 | 统一 UI / 基础设施 | — | — | 未开始 | 0% | 2026-12-29 | antd 83 / Radix 11 / sonner 124 / lucide 207 待统一 |
| Phase 2 | API 与通用组件 | 178 API | 31 API | 未开始 | 17% | 2026-12-29 | API 层可大量复用 |
| Phase 3 | 用户端 | 52 + 登录 | 60 + auth 2 | 部分存在 | 待核查 | 2026-12-29 | 目录结构不同，需逐页核对 |
| Phase 4 | 商家端 | 226 | 141 + 25 + 19 | 部分存在 | 待核查 | 2026-12-29 | 三套目录重复，含较多占位页 |
| Phase 5 | 平台端及其他 | 273 + 29 | 61 | 部分存在 | 约 22% | 2026-12-29 | 缺口最大 |
| Phase 6 | 测试与切换 | 83 测试 | 0 | 未开始 | 0% | 2026-12-29 | 测试需全部重写 |

### 模块级明细（勾选式）

- [ ] 公共：路由守卫、登录鉴权、布局、主题、请求封装
- [ ] 用户端：首页/商店/服务/商品/预约/宠物/订单/购物车/评价/个人中心
- [ ] 商家端：首页、店铺、商品、服务、预约、订单、评价、员工、财务、统计、设置
- [ ] 商家端 ERP：采购/销售/库存/物流/冷链/供应商
- [ ] 商家端 PMS：技师/服务项目/预约/客户分析/异常/反馈
- [ ] 商家端 CRM：客户/会员/营销/复购提醒
- [ ] 商家端 OA / HIS：审批/文档/会议/任务；医疗/处方/药品/住院/手术室
- [ ] 平台端核心：仪表盘、用户/商家/服务/商品/订单/分类/规则
- [ ] 平台端 ERP / PMS / OA / CRM / BI
- [ ] 平台端风控 / 合规 / 审计 / 财务 / 数据统计 / 异常管理 / 开发者
- [ ] 测试与部署切换

---

## 6. 里程碑记录（追加式）

| 日期 | 阶段 | 完成内容 | 验证结果 | 记录人 |
|---|---|---|---|---|
| 2026-12-29 | 盘点 | 完成 `petshop-vue` 技术栈与 `petshop-react` 现状分析，制定本文档 | `petshop-react`：`npm install` 成功，`npm run build` 失败于 `Rules.tsx` | — |

---

## 7. 风险与待确认事项

1. **无 Java 后端环境**：当前只能做页面结构与静态交互验收；接口联调需后端就绪后进行，或先统一 mock 方案。
2. **规模风险**：730 个 Vue 页面 / 31.9 万行，按模块顺序推进，建议每阶段设置验收窗口，避免长期处于「双端都不完整」状态。
3. **重复目录**：`views/`、`pages/`、`app/pages/` 需先确认哪一套为准（当前路由指向 `views/`，建议以 `views/` 为准并合并其余两套）。
4. **UI 框架决策需确认**：本文档默认唯一组件库为 Ant Design 5；若倾向 shadcn/ui（Radix UI + Tailwind），需在 Phase 1 开始前调整本文档第 2 节与后续组件替换方案。
5. **登录临时改动**：`petshop-vue/src/router/permission.ts` 目前为临时绕过登录验证状态，最终切换前需确认恢复策略。
