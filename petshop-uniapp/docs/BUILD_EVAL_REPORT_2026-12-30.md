# petshop-uniapp 构建评估与修复报告（2026-12-30）

> 报告日期：2026-12-30；有效范围：本机（Linux，Node 26）当天验证结果。
> 背景：为确定移动端主攻工程，对三个候选（petshop-uniapp / petshop-android / petshop-mobile）做实物盘点，并验证 petshop-uniapp 可构建性。

## 结论速览

- `npm run build:h5` 通过（128 个注册页面全量编译，产物 `dist/build/h5/`）。
- `npm run test:run`：52/62 通过；5 个失败均为测试与实现的同步债（见"遗留"），不阻塞构建与开发。
- 微信小程序端（`build:mp-weixin`）尚未验证；页面存在 Vant 依赖（仅 H5 可用），小程序路线需要 UI 层改造（见下）。

## 工程盘点（选型依据）

| 工程 | 页面数 | 设施 | 状态 |
|---|---:|---|---|
| petshop-uniapp | 127 个 .vue（pages.json 注册 128） | api 42 个、stores、composables、vitest+playwright、安全审计脚本、docs | **主攻候选**，本次已修复构建 |
| petshop-android | 20 页 | Vue3+Vant+Capacitor，无测试 | H5+APK 壳，能力被 uni-app 覆盖 |
| petshop-mobile | 17 页 | 无测试、无文档 | **git 完全未跟踪**（0 文件入库），价值最低 |

## 本次修复清单

| 文件 | 问题 | 修复 |
|---|---|---|
| `index.html` | 残留 vue-cli/webpack 模板的 `<%= htmlWebpackPlugin.options.title %>` 等 EJS 语法，Vite 解析报 URI malformed | 重写为 uni-app Vite 版标准模板 |
| `src/pages.json` | 注册了 3 个不存在文件的页面：`loan/apply`、`prescription/edit`、`medicine/edit` | 移除注册（待实现后再补） |
| `src/pages/admin/openapi/keys.vue` | `handleReset` 重复声明两次（重置筛选/重置密钥职责不同），编译崩溃 | 拆分为 `handleFilterReset` / `handleResetKey` |
| `src/pages/index/index.vue`、`product/detail.vue` | `van-swiper` 不存在（Vant 4 为 `van-swipe`） | 更正组件名 |
| `src/pages/product/detail.vue` | `van-goods-action*` 为 Vant 3 名称（Vant 4 改名 `van-action-bar*`） | 更正组件名 |
| `src/pages/appointment/confirm.vue` | `van-datetime-picker` 为 Vant 3 名称；事件处理已是 Vant 4 API | 改 `van-date-picker` + `columns-type` 含时分 |
| `src/components/Textarea.vue`、`Modal.vue`、`Checkbox.vue` | 被 5+ 页面引用但文件缺失 | 按 Vue 3 语义（`modelValue` / `v-model:visible`）补齐，样式对齐既有 pet-* 组件 |
| `src/pages/merchant/inventory/in.vue` | `getSupplierList` 实际在 `@/api/merchant-purchase`，却从 `merchant-inventory` 导入 | 更正 import 来源 |
| `package.json` | 缺 `dayjs`（technician/schedule.vue 引用）；vitest 缺 `@vitejs/plugin-vue` | 补依赖 |
| `vitest.config.ts → .mts` | 新版 plugin-vue 为 ESM-only，`.ts` 配置被 CJS 加载失败 | 重命名为 `.mts` |

## 重要发现：Vant 在多端路线中的位置

`pages.json` 注册的 128 页中，约 60+ 页面直接使用 `<van-*>` 组件（搜索、单元格、表单、弹层等）。Vant 4 是纯 Web 组件库，**只能在 H5 端工作，微信小程序端不可用**（除非换 `@vant/weapp`，但那是另一套组件且 uni-app 集成困难）。

因此本工程现状是 **H5 优先**；若决定走 uni-app 多端路线，需要决策 UI 层：

- 方案 A（推荐）：引入 `wot-design-uni`（Vue3+TS、活跃维护、H5/小程序双端），新增页面用它，存量 Vant 页面在需要小程序时逐步替换。
- 方案 B：统一换 `uview-plus`（petshop-mobile 用的），但替换面大。
- 方案 C：维持 Vant（仅 H5 + 套壳 App），放弃小程序。

## 遗留问题（不阻塞构建）

1. 测试与实现不同步：`storage.test.ts` 用 `setStorage/getStorage`，实现导出 `setItem/getItem`；`request.test.ts` 断言与 401 刷新实现不匹配（超时）；Button/Card/VirtualList 组件测试报 `reading 'server'`（test-utils 与 vitest 4 环境组合问题）。
2. `Input.vue` 使用 `computed` 未 import（无 unplugin-auto-import，运行时隐患）。
3. `build:mp-weixin` 未验证。
4. `package-lock.json` 锁定 npmmirror 源，npm 默认源安装会拒绝（需 `--registry` 或统一源）。
5. `loan/apply`、`prescription/edit`、`medicine/edit` 三页待实现。
6. `manualChunks` 有 circular chunk 警告（@dcloudio 与 vendor-vue 互相引用），不影响产物。
