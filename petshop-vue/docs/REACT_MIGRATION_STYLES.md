# Vue → React 样式与主题迁移方案

> 配套文档：`REACT_MIGRATION_DEPENDENCIES.md`、`REACT_MIGRATION_COMPONENTS.md`、`REACT_MIGRATION_PAGES_OVERVIEW.md`。
> 基于 `src/assets/`、`src/styles/`、`tailwind.config.js`、`postcss.config.js` 与 586 个页面 / 133 个组件的 `<style>` 块分析。

## 1. 总览：样式技术栈与规模

| 类型 | 数量 | 说明 |
|---|---:|---|
| 独立 `.css` 文件 | 7（2,017 行） | `assets/` 3 个（全部加载）、`styles/` 4 个（**均未加载**） |
| 独立 `.scss` / `.sass` / `.less` / `.styl` | **0** | 无独立预处理器文件 |
| CSS Modules（`*.module.css`） | **0** | 无 CSS Modules |
| Vue SFC `<style>` 块 | 257（12,006 行） | 253 个 `scoped`、14 个声明 `lang="scss"`、4 个非 scoped |
| 含 `<style>` 的 `.vue` 文件 | 123 / 586 页面 + 部分组件 | 463 个页面无 `<style>`，纯 Tailwind / UI 组件类 |
| Tailwind 工具 classes | 覆盖绝大多数模板 | Tailwind CSS v4 + `@config tailwind.config.js`（v3 风格配置） |
| CSS 自定义属性 | 51 个定义（52 处声明） | shadcn 语义令牌 + Legacy 变量 + `.dark` 变体 |
| 内联样式 | `:style` 189 处 | 动态颜色、进度条宽度、轮播位移等 |

**结论**：项目是「Tailwind CSS v4 为主 + shadcn/ui 语义令牌 + 少量 scoped CSS + Element Plus 全量 CSS」的混合体系；**没有真正的 SCSS、Less 或 CSS Modules**。

## 2. 全局样式加载链路

`src/main.ts:4,6` 的加载顺序：
```
element-plus/dist/index.css       (357 KB 全量组件样式)
  └─ src/assets/main.css
       ├─ @import '@fortawesome/fontawesome-free/css/all.min.css'
       ├─ @import 'tailwindcss'
       ├─ @import './base.css'
       ├─ @import './merchant-styles.css'
       ├─ @config '../../tailwind.config.js'
       └─ @source '../**/*.{vue,js,ts,jsx,tsx}'
```

| 文件 | 行数 | 内容 | React 迁移处理 |
|---|---:|---|---|
| `src/assets/main.css` | 135 | Tailwind 入口、Font Awesome、shadcn 语义令牌（`:root` + `.dark`）、`#app` 高度、工具 class、Vue DevTools 隐藏段 | **保留主体**，删除 Vue DevTools 段（124-135 行），`#app` → `#root`，移除 `@config` 改 CSS-first `@theme` |
| `src/assets/base.css` | 33 | `@layer base` 的 body 字体/行高、`.container` 响应式 | 原样保留（可合并进 `main.css`） |
| `src/assets/merchant-styles.css` | 204 | `@layer components` 的 `.merchant-page`、`.card`、`.page-title` 等 Legacy 类，重复定义 `--primary-color` 等 4 个变量 | 保留必要类，**删除重复变量定义**，避免与 Tailwind `card`/shadcn Card 冲突 |
| `src/styles/dark.css` | 422 | `color-scheme`、`dark-shadow-*`、`dark-border-*`、`prefers-color-scheme` | **未加载**；暗色功能未启用，建议删除或按需接入 |
| `src/styles/mobile.css` | 327 | 移动端适配样式 | **未加载**，删除或并入 `main.css` |
| `src/styles/responsive.css` | 430 | 响应式断点样式 | **未加载**，删除或并入 `main.css` |
| `src/styles/touch.css` | 466 | 触摸交互样式 | **未加载**，删除 |

## 3. 主题变量体系

### 3.1 两套并存的变量
1. **shadcn/ui 语义令牌**（`main.css:10-82`）：`--background`、`--foreground`、`--card`、`--primary`、`--secondary`、`--muted`、`--accent`、`--destructive`、`--border`、`--input`、`--ring`、`--radius`、`--success`、`--warning`、`--error` 及对应 `-foreground`，`hsl(...)` 三元组格式，`.dark` 变体覆盖。
2. **Legacy 变量**（`main.css:33-36` + `merchant-styles.css:6-23`）：`--primary-color: #4CAF50`、`--secondary-color: #FF9800`、`--dark-color`、`--light-color`、`--gray-*`、`--green-*`、`--blue-*`、`--orange-*`、`--red-*`，其中前 4 个在两处重复定义。

### 3.2 关键问题
- **51 个 Tailwind 引用的变量未定义**：`tailwind.config.js` 用 `hsl(var(--primary-50))` 等表达式定义了 `primary/secondary/success/warning/error` 的 50～900 色阶，以及 `radix-accordion-content-height`，但 `main.css` 只定义了基础令牌，未定义这些色阶 → 对应 Tailwind 类在浏览器中解析为无效 `hsl()`。React 迁移时应改为 CSS-first `@theme` 自动生成完整色阶，或删除未使用色阶。
- **暗色主题未真正启用**：`tailwind.config.js:5` 设置了 `darkMode: ['class', '[data-theme="dark"]']`，`main.css` 定义了 `.dark` 变量，但源码中**没有**切换 `.dark` / `data-theme` 的逻辑（搜索 `classList.toggle('dark')`、`useDark`、主题存储键均为 0）；`dark.css` 也未引入。React 迁移时要么实现 `useTheme()` + `localStorage.theme`，要么清理暗色令牌。
- **`tailwind.config.js` v3 配置与 Tailwind v4 混用**：`main.css` 用 `@import 'tailwindcss'`（v4）同时 `@config '../../tailwind.config.js'`（v3 兼容层），`darkMode` 数组写法在 v4 中已不推荐。

### 3.3 React 主题迁移建议
在 `src/styles/theme.css` 中采用 Tailwind v4 CSS-first `@theme` 统一定义（保留现有语义变量名，可零改动复用 `bg-primary`、`text-muted-foreground` 等类）：
```css
@import 'tailwindcss';
@import '@fortawesome/fontawesome-free/css/all.min.css';
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-background: hsl(var(--background));
  --color-foreground: hsl(var(--foreground));
  --color-primary: hsl(var(--primary));
  /* ... 其余语义令牌 ... */
  --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', sans-serif;
  --radius: 0.5rem;
}
:root { /* 现有 :root 令牌原样保留，并补齐 50～900 色阶或删除未用色阶 */ }
.dark { /* 现有 .dark 令牌 */ }
```
> 保留 `--primary-color` 等 Legacy 变量仅限 `merchant-styles.css` 内部使用，逐步迁移到语义令牌后删除。

## 4. UI 组件库样式分析

| 库 | 当前用法 | 样式风险 | React 方案 |
|---|---|---|---|
| **Element Plus** | `main.ts` 全量 `app.use(ElementPlus)` + 357 KB `dist/index.css`；112 个页面含 `el-*` 标签（1,327 类）；`ElMessage` 609 处、`ElMessageBox` 105 处 | 全量 CSS 体积大；与 Tailwind `container`/`.card` 有全局类名冲突 | 按 `REACT_MIGRATION_DEPENDENCIES.md` 选 Ant Design 5 或 shadcn/ui；`ElMessage` 609 处 → `sonner` 的 `toast.*`（与现有 2,675 处 toast 统一），`ElMessageBox` 105 处 → `Modal.confirm` 或 `sonner` 确认弹窗；**不再引入全量 CSS** |
| **radix-vue + shadcn 风格 `ui/`** | 23 文件用 `radix-vue`；`cva()` 3 处（button/badge/alert）；`cn()` 100 处；Tailwind 令牌驱动 | 无样式冲突，与 React shadcn/ui 同构 | `@radix-ui/react-*` + 原样迁移 `cva` 变体与 `cn()`；`class-variance-authority`、`clsx`、`tailwind-merge` 直接复用 |
| **Font Awesome** | `main.css:1` 全量 CSS；47 处 `fa fa-*` 类（布局图标、首页快捷入口） | 全量字体包体积大 | 可保留 CSS 导入并直接复用 `fa-*` 类；或统一替换为 `lucide-react` 后删除 `@fortawesome/fontawesome-free` |
| **ECharts** | 63 文件 + `vue-echarts` 5 文件 | 无独立 CSS，图表主题由 option 控制 | `echarts-for-react` 或 `useEChart`，option 原样复用 |
| **sonner（Vue 兼容层）** | `src/utils/sonner-vue.ts` 内联样式，未引入 `sonner/styles.css` | 临时实现 | React 恢复官方 `sonner`，挂载 `<Toaster />`，样式由官方包提供 |
| **FullCalendar / qrcode.vue** | FullCalendar 1 页、qrcode 2 页 | FullCalendar 自带 CSS 需按所选主题引入 | `@fullcalendar/react` + `daygrid/timegrid` CSS；`qrcode.react` |

## 5. SFC `<style>` 块与 Vue 特有语法

- **257 个 `<style>` 块、12,006 行**，其中 253 个 `scoped`、4 个全局。
- **14 个声明 `lang="scss"` 的文件**（`admin/bi/*`、`admin/pms/appointment/*`、`admin/risk/*`、`merchant/application`）：核查后**不含任何 SCSS 专属语法**（`$变量`、`@mixin`、`@include`、`@extend` 均为 0），实际为普通 CSS。React 迁移时直接转为 `.module.css` 或 CSS-in-JS，并删除 `sass-embedded` 依赖。
- **`:deep()` 共 76 处**（分布在 23 个组件的 `<style>` 块，如 `src/views/user/announcement-detail/index.vue:197` 的 `.announcement-content :deep(p)`），无 `::v-deep`、`/deep/`、`v-bind()` in CSS。
- **`:style` 内联样式 189 处**，多与响应式 computed 绑定（如 `` :style="{ width: `${crowdfundingProgress}%` }" ``）。

### 转换规则

| Vue 写法 | React 迁移方案 |
|---|---|
| `<style scoped>` | CSS Modules（`*.module.css` + `import styles from './x.module.css'`）或保持全局 CSS 加唯一前缀；推荐 CSS Modules，与 `scoped` 语义最接近 |
| `:deep(.child)` | CSS Modules 中改用 `:global(.child)`，或在父容器加语义 class 后全局覆盖；避免跨组件直接穿透子组件 DOM |
| `<style lang="scss">` | 去掉 `lang="scss"`，纯 CSS 转 `.module.css`；删除 `sass-embedded` |
| `:style="{ backgroundColor: color, fontSize: '12px' }"` | `style={{ backgroundColor: color, fontSize: '12px' }}`（属性名已为 camelCase，可直接复制）；带连字符属性如 `z-index` 需转 `zIndex` |
| `class="a b" + :class="{ active: flag }"` | `className={cn('a b', { active: flag })}`（复用 `src/lib/utils.ts` 的 `cn()`） |
| `<style>` 中引用组件 props 的 `v-bind()` | 本项目 0 处，无需处理 |

**样式迁移路线选择**：
- **推荐 A（CSS Modules + Tailwind）**：把 253 个 `scoped` 块原样转为同名 `.module.css`，`class` 通过 `styles.xxx` 引用；保留 Tailwind 工具类与 `cn()`，改动最小且隔离性等价。
- **方案 B（纯 Tailwind + CSS 变量）**：把 scoped 块中的规则改写为 Tailwind 类或 `@layer components` 工具类，彻底消除独立 CSS 文件，但 12,006 行需要逐条转换，成本较高。
- 两种路线均**不涉及 Less / Sass / CSS Modules 既有代码迁移**（项目原本为 0）。

## 6. 修改清单

| 优先级 | 文件 / 模块 | 动作 | 说明 |
|---|---|---|---|
| P0 | `src/main.ts` → `src/main.tsx` | 修改 | 移除 `element-plus/dist/index.css` 与 `./assets/main.css` 的 Vue 侧引入；改为在 `main.tsx` 引入 React 侧 `src/styles/theme.css` + `<Toaster />` |
| P0 | `src/assets/main.css` | 拆分/修改 | 删除 Vue DevTools 段（124-135）、`#app` → `#root`；按第 3.3 节改 CSS-first `@theme`；补齐或清理 51 个未定义色阶变量 |
| P0 | `tailwind.config.js` / `postcss.config.js` | 修改/可删 | 迁移到 `@theme` 后可删除 `tailwind.config.js`；`postcss.config.js` 保留 `@tailwindcss/postcss` + `autoprefixer` |
| P0 | `src/assets/base.css` | 保留 | 可合并进 `theme.css` |
| P0 | `src/assets/merchant-styles.css` | 清理 | 删除与 `main.css` 重复的 4 个 Legacy 变量；检查 `.card` 等通用类名与 AntD/shadcn 冲突 |
| P1 | 123 个含 `<style>` 的 `.vue` 对应页面/组件 | 转换 | 253 个 `scoped` 块 → `.module.css`；76 处 `:deep()` → `:global()`；14 个 `lang="scss"` 去 lang |
| P1 | 189 处 `:style` | 转换 | 改 `style={{ ... }}`，处理 `z-index` 等连字符属性 |
| P1 | `ElMessage` 609 处 / `ElMessageBox` 105 处 | 替换 | 统一到 `sonner` 的 `toast.*`（与既有 2,675 处一致），确认弹窗改用 `Modal.confirm` 或受控 Dialog |
| P1 | `fa fa-*` 47 处 | 按需替换 | 保留 Font Awesome CSS 或换 `lucide-react`；若全换则删除 `@fortawesome/fontawesome-free` |
| P2 | `src/styles/{dark,mobile,responsive,touch}.css`（1,645 行） | 删除或接入 | 当前未加载；若需移动端/暗色能力，再按模块并入 `theme.css` |
| P2 | `sass-embedded` 依赖 | 删除 | 0 个 SCSS 语法，无需 Sass 编译器 |
| P2 | `@types/echarts`、`antd` 等残留 | 删除 | 见依赖迁移文档 |

## 7. 风险与校验清单

1. **Token 完整性**：迁移后对比 `tailwind.config.js` 引用的 77 个变量与 `theme.css` 定义，确保无 `hsl(var(--undefined))` 失效类；优先补齐 `primary/secondary/success/warning/error` 色阶或移除未使用类。
2. **样式优先级**：Element Plus 全量 CSS 移除后，原依赖 `el-*` 默认样式的页面需逐一核对间距、字体、表格边框；建议在一个批次内完成 UI 库替换与样式回归。
3. **全局类名冲突**：`.container`（`base.css` 与 `main.css` 双重定义）、`.card`（`merchant-styles.css` 与 shadcn Card）、Tailwind `container` 插件三者重叠，React 版应统一到 Tailwind `@theme.container` 并删除重复定义。
4. **暗色主题**：若启用暗色，需新增 `useTheme()` 管理 `.dark` 类与 `localStorage`，并评估 `dark.css` 中的 `dark-shadow-*` 工具类是否并入。
5. **回归校验**：用 Playwright 对三端关键页面（登录、用户订单、商家 HIS/ERP、平台 BI）截图比对；检查构建产物中不再包含 `element-plus/dist/index.css` 与 `sass-embedded`，且 Tailwind 输出包含全部用到的语义色类。

## 8. 全局样式落地实施结果（`petshop-react`）

实际落地采用**与 Vue 基线严格一致**的策略，而非第 6 节中推荐的 CSS-first `@theme` 重构，以保证迁移第一阶段基础视觉效果零偏差：

| 项目 | Vue 原项目 | React 落地 |
|---|---|---|
| 样式入口 | `src/main.ts` → `src/assets/main.css` | `src/main.tsx` → `src/index.css` → `src/assets/main.css` |
| 导入链 | Font Awesome → `tailwindcss` → `base.css` → `merchant-styles.css` → `@config` → `@source` | 完全一致（`@source` 扫描 `../**/*.{js,ts,jsx,tsx}`） |
| Tailwind 配置 | `tailwind.config.js` + `@tailwindcss/postcss` | 逐字节复制，保持一致 |
| 基础/商家公共样式 | `base.css`、`merchant-styles.css` | 逐字节复制，保持一致 |
| 字体资源 | `@fortawesome/fontawesome-free/css/all.min.css`，无本地 `@font-face` | 相同；4 个 `fa-*.woff2` 产物哈希与 Vue 完全一致 |
| 主题变量 | `:root` / `.dark` shadcn 令牌 + Legacy 变量 | 一致，并补齐 `tailwind.config.js` 引用但 Vue 未定义的 `primary/secondary/success/warning/error` 50～900 色阶与 `--radix-accordion-content-height` |
| CSS Reset | Tailwind Preflight（由 `@import 'tailwindcss'` 提供） | 一致 |
| `#app` / Vue DevTools 隐藏 | `#app` + 5 条隐藏规则 | 改为 `#root`，删除 Vue DevTools 段 |
| `src/styles/*.css`（1,645 行） | 存在但**未被入口引用** | 复制保留为可选扩展，默认不导入，避免引入 Vue 原项目没有的样式变化 |
| SCSS / Less / CSS Modules | 0 个 Less、14 个 `lang="scss"` 但无 SCSS 语法、0 个既有 CSS Modules | 无需 Sass/Less 编译器，页面级样式后续按第 5 节转换 |

### Tailwind v4 可选扩展层

`src/styles/mobile.css` 中 `@apply safe-area-top` 等自定义工具类在 Tailwind v4 下无法解析（Tailwind v4 的 `@apply` 仅识别已注册 utility）。为此新增 `src/styles/tailwind-v4-utilities.css`，用 `@utility` 注册 `safe-area-*`、`no-tap-highlight`、`mobile-input-reset`、`scroll-snap-x`、`scroll-snap-start`、`momentum-scroll`、`hide-scrollbar` 共 11 个工具类。

启用方式：在 `src/assets/main.css` 中，于 `@config` 之前依次引入 `../styles/tailwind-v4-utilities.css`、`../styles/dark.css`、`../styles/mobile.css`、`../styles/responsive.css`、`../styles/touch.css`。已验证该可选链路可正常构建。

### 校验结果

- `npm run build`：通过，无 CSS 告警（仅 chunk 体积提示）。
- 产物 `dist/assets/index-*.css` 含 Font Awesome、Tailwind Preflight、语义令牌、`.dark` 变体、50～900 色阶、`--font-family-base`、`.card-hover`、`.text-shadow`、`.merchant-page`、768px `.container` 响应式规则；不含 `safe-area-top` 与 Vue DevTools 隐藏段。
- 开发服务器 `/`、`/src/main.tsx`、`/src/index.css`、`/src/assets/main.css` 均返回 200。
