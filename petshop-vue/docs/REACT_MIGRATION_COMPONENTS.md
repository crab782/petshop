# Vue 公共组件 → React 组件迁移清单

> 配套文档：`REACT_MIGRATION_DEPENDENCIES.md`、`REACT_MIGRATION_ENTRY_INIT.md`、`REACT_MIGRATION_ROUTER.md`、`REACT_MIGRATION_STATE.md`。
> 基于 `src/components/` 全部 **133 个 `.vue` 组件 + 23 个 `index.ts` 导出桶**分析。

## 1. 总览与 API 模式统计

| 分组 | 组件数 | 说明 |
|---|---:|---|
| `ui/` | 67 | 22 类 shadcn/ui 风格原子组件（radix-vue + cva + Tailwind） |
| `mobile/` | 19 | 移动端交互组件（手势、滚动、弹层、表单） |
| `integration/` | 18 | 第三方能力集成（地图、支付、物流、文档协作、视频编辑等） |
| 顶层 `components/` | 16 | 业务通用组件（Card/Button 封装、文档预览、消息中心、SKU 生成等）+ 2 个脚手架 |
| `icons/` | 5 | Vite 模板脚手架 SVG 图标组件 |
| `analytics/` | 3 | 埋点数据展示（图表 + 表格） |
| `charts/` | 2 | ECharts 基础图表与统计卡 |
| `MessageCenter/` | 1 | 消息中心页面级组件 |
| **合计** | **133** | 另有 23 个 `index.ts` 桶文件 |

**公共 API 约定统计**：
- Props：101 个组件定义 Props，共 349 个字段；49 个使用 `withDefaults(defineProps<Props>(), {...})`，其余用 `defineProps<{...}>()` 或运行时对象。
- Events：47 个组件定义/触发事件，共 98 个事件类型；26 个组件支持 `v-model`（`update:modelValue` 或 `update:visible`）。
- Slots：72 个组件含插槽，共 81 个具名/默认插槽（多数为 `<slot />` 默认插槽）。
- 内部状态：253 处 `ref`/`reactive`、111 处 `computed`；4 个组件用 `provide`（`Tabs`、`AlertDialog`、`RadioGroup`、`MobileContainer`）。
- 第三方底层：23 个 `ui/` 组件直接 import `radix-vue`；`class-variance-authority` + `cn()`（`src/lib/utils.ts`）用于样式变体。

## 2. 组件分层与依赖关系

```text
第 0 层：基础工具
  src/lib/utils.ts (cn), tailwind.config.js, src/assets/main.css

第 1 层：ui/ 原子组件（67 个，22 类）
  button / input / textarea / label / badge / card / alert / avatar / progress /
  skeleton / checkbox / switch / radio-group / select / tabs / dialog /
  alert-dialog / dropdown-menu / table / date-picker / file-upload / pagination
  ├─ radix-vue 驱动：dialog(8)、alert-dialog(8)、select(8)、dropdown-menu(6)、
  │  avatar(3)、radio-group(2)、tabs(4) —— 共 23 个文件
  └─ 内部依赖：alert-dialog/* → dialog/* + button/Button；file-upload → button

第 2 层：顶层业务封装（16 个）
  Button.vue → ui/button      Card.vue → ui/card
  ReviewCard.vue → ui/avatar + ui/card
  AdminCard.vue / MerchantCard.vue / ProductTypeTag.vue → ui/badge（部分）
  DocumentPreview.vue → ui/badge + ui/button + ui/input
  DocumentPreviewDialog.vue → DocumentPreview.vue + ui/dialog
  MessageCenter/index.vue → ui/badge + ui/button + ui/tabs
  OaMessageCenter.vue → ui/badge + ui/button
  RecommendProductsDialog.vue → ui/button + ui/dialog
  SkuGenerator.vue → ui/badge + button + checkbox + dialog + input + select

第 3 层：功能域组件
  integration/* (18) → 强依赖 ui/* 与同目录 MapDisplay / DocCollaboration 等
  mobile/* (19)      → 独立体系，仅 MobileContainer 用 provide(breakpoint)
  analytics/* (3), charts/* (2) → echarts + ui/card
  icons/* (5), TheWelcome, WelcomeItem → 脚手架，互相依赖但业务 0 引用

依赖方向严格单向：业务组件 → ui 原子 → lib/utils；无循环依赖。
```

**高频组件 Top 15**（按业务文件引用数）：`ui/button/Button.vue`（478）、`components/Button.vue`（477）、`ui/card/Card.vue`（444）、`components/Card.vue`（443）、`CardContent`（422）、`Badge`（388）、`CardHeader`（370）、`Input`（353）、`CardTitle`（332）、`Select`（328）、`SelectItem`（308）、`SelectContent`（301）、`SelectTrigger`（301）、`Dialog`（290）、`DialogContent`（275）。

## 3. Vue → React 通用 API 转换规则

| Vue 概念 | 当前写法 | React 对应 | 迁移要点 |
|---|---|---|---|
| Props | `interface Props` + `withDefaults(defineProps<Props>(), {...})` | `interface XxxProps` + 函数参数默认值 `({ variant = 'default' }: XxxProps)` | `class` 属性需改名为 `className`（`cn()` 可直接复用） |
| 事件 | `defineEmits<{ (e: 'confirm', id: number): void }>()` | 回调 props：`onConfirm?: (id: number) => void` | 事件名转 `onXxx`；`button-click` → `onButtonClick` |
| `v-model` | `modelValue` + `update:modelValue`（或 `visible` + `update:visible`） | `value` + `onChange`（或 `open` + `onOpenChange`） | 26 个组件需统一改造；受控组件用 `useState` 提升到父级 |
| 默认插槽 | `<slot />` | `children: ReactNode` | 72 个组件 |
| 具名插槽 | `<slot name="header" />` | props `header?: ReactNode` 或 render prop | 如 `MobileCard`（header/content/footer）、`MobileNavbar`（left/center/right） |
| 作用域插槽 | `<slot :item="row" />` | render prop `renderItem?: (row: T) => ReactNode` | 少量表格/列表组件 |
| 内部状态 | `ref` / `reactive` | `useState` / `useRef` | DOM 引用（`containerRef`、`inputRef`）改 `useRef` |
| 派生状态 | `computed` | `useMemo` 或直接内联计算 | 111 处 |
| 双向同步 | `watch(() => props.modelValue, ...)` | 受控值直接由父级提供，删除内部镜像 state | 如 `MobileInput.vue` 的 `inputValue` |
| 依赖注入 | `provide('activeTab', ...)` | `createContext` + `useContext` | 4 处：`Tabs`、`AlertDialog`、`RadioGroup`、`MobileContainer` |
| 样式变体 | `cva(...)` + `cn(...)` | **原样保留** | `class-variance-authority`、`clsx`、`tailwind-merge` 均为框架无关 |

## 4. 分组迁移清单

### 4.1 `ui/` 原子组件（67 个，22 类）

**推荐路线**：直接采用 shadcn/ui 官方 React 组件（其底层正是 `@radix-ui/react-*`，样式令牌与 `cn()` 与本仓库一致），或按以下映射手工改写：

| 类别（文件数） | radix-vue 导入 | React 对应包 / 组件 | 特殊说明 |
|---|---|---|---|
| `button` (1) | — | shadcn `Button`（cva 变体可原样迁移） | `loading` prop 需保留 |
| `input` / `textarea` / `label` (3) | — | shadcn `Input` / `Textarea` / `Label` | `v-model` → `value` + `onChange` |
| `badge` / `card` (7) / `alert` (3) / `avatar` (3) / `progress` (1) / `skeleton` (1) | `AvatarRoot/Image/Fallback` (3) | shadcn 等价组件；`@radix-ui/react-avatar` | 纯展示，迁移成本最低 |
| `checkbox` / `switch` (2) | — | `@radix-ui/react-checkbox` / `@radix-ui/react-switch` | `update:modelValue` → `onCheckedChange` |
| `radio-group` (2) | `RadioGroup*` (2) | `@radix-ui/react-radio-group` | `provide('radioGroupValue')` → Context |
| `select` (8) | `SelectRoot/Trigger/Value/Portal/Content/Viewport/Item/ItemText/ItemIndicator/Label/Separator/Icon` | `@radix-ui/react-select` | 8 个拆分子组件逐一对应 |
| `dialog` (8) | `DialogRoot/Trigger/Portal/Overlay/Content/Title/Description/Close` | `@radix-ui/react-dialog` | `DialogPortal.vue` 零引用可删 |
| `alert-dialog` (8) | 复用 `dialog/*` + `button/Button` | `@radix-ui/react-alert-dialog` | `AlertDialogAction/Cancel` → `AlertDialogAction/Cancel` |
| `dropdown-menu` (6) | `DropdownMenuRoot/Trigger/Portal/Content/Item/Label/Separator` | `@radix-ui/react-dropdown-menu` | — |
| `tabs` (4) | —（自研 + `provide('activeTab')`） | `@radix-ui/react-tabs` 或 shadcn `Tabs` | `provide` → Context |
| `table` (8) | — | shadcn `Table` 系列（纯 HTML 封装） | `TableCaption`、`TableFooter` 零引用 |
| `date-picker` (1) | — | `react-day-picker` + `Popover`（shadcn DatePicker） | `v-model` 改造 |
| `file-upload` (1) | —（基于 `ui/button`） | React 自定义 `FileUpload`（`useRef<HTMLInputElement>`） | — |
| `pagination` (1, 仅 index.ts) | — | shadcn `Pagination` 或 Ant Design `Pagination` | 无 `.vue` 实现 |

> `ui/index.ts` 导出 16 个桶；迁移时保持同名 React 导出结构（`src/components/ui/index.ts`），业务页 import 路径无需大改。

### 4.2 顶层业务组件（16 个在用 + 2 个脚手架）

| Vue 组件 | Props（关键） | Events | Slots | 内部状态 | React 迁移要点 |
|---|---|---|---|---|---|
| `Button.vue` | 透传 ui/button | `click` | default | `customClasses` computed | 薄封装，可合并进 ui `Button` 或保留透传 `...props` |
| `Card.vue` | 透传 ui/card | — | — | — | 薄封装 |
| `AdminCard.vue` / `MerchantCard.vue` | `title`, `subtitle`, `icon`, `iconColor`, `buttonText`, `buttonLink` | `button-click` | — | — | `buttonLink` 用 `<Link>`，`button-click` → `onButtonClick` |
| `ProductTypeTag.vue` | `type`（必填，带 validator） | — | — | `tagConfig` | 纯映射组件，改为静态配置表 |
| `DeliveryMethodSelector.vue` | `productType`, `modelValue` | `update:modelValue` | — | `deliveryOptions`, `showWarning` | 受控 `value`/`onChange` |
| `DocumentPreview.vue` | `previewId`, `previewToken`, `userId`, `userType`, `userName` | `close`, `download`, `print` | — | 15 个（iframe、缩放、缩略图、页码、搜索、全屏） | **复杂组件**：DOM/iframe 交互全部改 `useRef`/`useState`，打印/下载用回调 |
| `DocumentPreviewDialog.vue` | `modelValue`, `documentId`, `documentType`, `filePath`, `fileName`, `watermarkText`, `allowDownload`, `allowPrint` | `update:modelValue`, `download`, `print` | — | `fullscreen`, `previewId`, `previewToken`, `loading` | 包裹 `DocumentPreview` + `ui/dialog`；`modelValue` → `open` |
| `ImageGallery.vue` | `images` | — | — | `showViewer`, `initialIndex` | 用受控 `useState` 管理预览索引 |
| `VideoPlayer.vue` | `videoUrl`, `poster` | — | — | `isPlaying`, `videoElement` | `videoElement` → `useRef<HTMLVideoElement>` |
| `Icon.vue` | `name` | — | — | `icon` computed | 改为 `lucide-react` 动态图标映射 |
| `RecommendProductsDialog.vue` | `modelValue`, `recommendProducts`, `title`, `autoClose` | `update:modelValue`, `add-to-cart`, `close` | — | `selectedProducts` | `add-to-cart` → `onAddToCart` |
| `ReviewCard.vue` | 透传（无显式 Props） | — | — | — | 依赖 `ui/avatar` + `ui/card` |
| `SkuGenerator.vue` | `productId`, `merchantId` | `skus-saved` | — | 7 个（规格、生成 SKU、批量价格/库存） | **复杂组件**：多维规格组合逻辑可抽纯函数 + `useMemo` |
| `MessageCenter/index.vue` | 1 个 Props | 2 个 Events | — | 6 个 state + 2 computed | 依赖 `ui/badge`、`ui/button`、`ui/tabs`；轮询定时器用 `useEffect` 清理 |
| `OaMessageCenter.vue` | `visible` | `update:visible` | — | 7 个（含 `pollTimer`、`toasts`） | `pollTimer` 改 `useEffect` + `clearInterval`；`toasts` 可直接接入 `sonner` |
| `HelloWorld.vue` / `TheWelcome.vue` / `WelcomeItem.vue` / `icons/*` | — | — | `WelcomeItem`: default/heading/icon | — | **脚手架死代码，直接删除** |

### 4.3 `mobile/` 组件（19 个）

统一特征：Props 多为 `modelValue`/`visible` 受控，Events 命名 `update:modelValue`、`update:visible`、`confirm`、`cancel`、`close`、`change`、`load`、`refresh`、`longPress`，共 70 处事件；22 处插槽；手势类含大量触摸坐标 state。

| 组件 | Events | Slots | 关键内部状态 | React 迁移方案 |
|---|---|---|---|---|
| `MobileButton.vue` | `click` | default | `isPressed` | `onClick` + `children` + pressed CSS/state |
| `MobileCard.vue` | `action`, `click` | header/content/footer | — | 具名插槽 → `header`/`content`/`footer` ReactNode props |
| `MobileContainer.vue` | — | default | `currentBreakpoint` | `provide('breakpoint')` → `BreakpointContext`；`useEffect` 监听 resize |
| `MobileInput.vue` | `update:modelValue`, `focus`, `blur`, `input`, `clear` | prefix/suffix | `inputRef`, `isFocused`, `showPasswordValue`, `inputValue` | 受控 `value`/`onChange`，移除 `watch` 镜像 state |
| `MobileDialog.vue` | `update:visible`, `confirm`, `cancel`, `close` | default | `startY`, `currentY`, `isDragging`, `dragOffset` | 弹层用 `@radix-ui/react-dialog` + 手势状态 |
| `MobileDrawer.vue` | `update:visible`, `open`, `close` | default | `drawerRef`, 触摸拖拽状态 | Vaul（drawer）或自建 `useEffect` 手势 hook |
| `MobileActionSheet.vue` | `update:visible`, `select`, `cancel` | — | — | 弹层 + 选项列表回调 |
| `MobileDateTimePicker.vue` | `update:modelValue`, `update:visible`, `confirm`, `cancel` | — | 8 个列/索引状态 | 改为受控 Date + `onChange` |
| `MobilePicker.vue` | `update:modelValue`, `update:visible`, `change`, `confirm`, `cancel` | — | 7 个拖拽/列状态 | 抽 `useWheelPicker` hook |
| `MobileNavbar.vue` | `back`, `rightClick` | left/center/right | — | 具名插槽 → ReactNode props |
| `MobileTabBar.vue` | `change` | — | — | `value`/`onChange` |
| `MobileList.vue` | `click`, `scroll` | item | `containerRef`, `scrollTop`, `visibleStart/End` | 虚拟列表可改 `@tanstack/react-virtual` |
| `MobileInfiniteScroll.vue` | `load` | default | `containerRef`, `observerRef`, `isLoading` | `IntersectionObserver` + `useEffect` |
| `MobilePullRefresh.vue` | `refresh` | default | 7 个手势状态 | 触摸手势 hook |
| `MobileSwipeCell.vue` | `open`, `close`, `click` | default | 9 个手势状态 | 手势 hook + 受控 `open` |
| `MobileLongPress.vue` | `longPress`, `select` | default | `containerRef`, `isPressed`, `showMenu`, `menuPosition` | 长按 hook |
| `MobileLoading.vue` | — | default/loading/empty | — | 三态 ReactNode props |
| `MobileToast.vue` | `update:visible`, `close` | default | `show` | 直接替换为 `sonner` |
| `MobileUploader.vue` | `update:modelValue`, `upload`, `delete`, `preview`, `overcount`, `oversize` | — | `inputRef`, `fileList` | 受控 `files`/`onChange` |

> 其中 12 个 `mobile/` 组件业务 0 引用，见第 6 节，建议不迁移；仅 7 个在用。

### 4.4 `integration/` 组件（18 个）

均为**高内聚、重内部状态**的演示/集成组件（共 136 处 state、9 处 computed、22 处事件，无插槽、无显式 Props 定义，多数靠 API 调用驱动）。迁移策略：整体按 React 函数组件重写，内部 `ref` → `useState`/`useRef`，异步请求优先用 TanStack Query，第三方 SDK 初始化放 `useEffect` 并清理。

| 组件 | Events | 外部依赖 / 迁移要点 |
|---|---|---|
| `MapDisplay.vue` | `map-click`, `marker-click`, `place-select`, `provider-change` | 动态加载高德/百度地图脚本（`VITE_AMAP_KEY`、`VITE_BAIDU_AK`）；React 中用 `useEffect` + script 单例加载器；被 `Navigation`、`ServiceLocation`、`StoreLocation`、`WalkingRoute` 复用 |
| `PaymentQRCode.vue` | `cancel`, `failed`, `refresh`, `success` | `qrcode.vue` → `qrcode.react`；轮询状态机 |
| `PaymentSelector.vue` / `PaymentStatus.vue` | `confirm` / `query`, `retry` | 受控选择 + 异步查询 |
| `LogisticsSelector.vue` | `update:modelValue`, `provider-change`, `service-type-change`, `pay-method-change` | 受控 `value`/`onChange` |
| `LogisticsTracker.vue` / `ExpressLabel.vue` | — | 依赖 `ui/badge`、`ui/button`、`ui/card`、`ui/dialog`、`ui/label`、`ui/select` |
| `BreedSelector.vue` / `MedicalInfo.vue` / `IndustryData.vue` | — | 列表 + 筛选 + ECharts 图表（`echarts-for-react`） |
| `DocCollaboration.vue` / `OnlineEditor.vue` / `VideoEditor.vue` | — | 最复杂的 3 个（10～30 个 state）；建议拆分为 `useXxx` hooks + 子组件，并评估是否保留（检查业务引用） |
| `Navigation.vue` / `ServiceLocation.vue` / `StoreLocation.vue` / `WalkingRoute.vue` | — | 依赖 `./MapDisplay.vue`；路径服务 + 地图联动 |
| `ToolSelector.vue` | — | 聚合 `DocCollaboration`、`OnlineEditor`、`VideoEditor` |

### 4.5 `charts/`、`analytics/`、`MessageCenter/`

| 组件 | 依赖 | React 方案 |
|---|---|---|
| `charts/BaseChart.vue` | `echarts` + `vue-echarts` | 封装 `ReactECharts` 或 `useEChart(ref, option)`，保留 63 文件中的 `option` 配置 |
| `charts/StatCard.vue` | `ui/card` | shadcn `Card` + 数值展示 |
| `analytics/EventTrendChart.vue`、`EventDistributionChart.vue` | `echarts` | 同上，改为 `ReactECharts` |
| `analytics/EventTable.vue` | — | Ant Design `Table` 或 shadcn `Table` |
| `MessageCenter/index.vue` | `ui/badge` + `ui/button` + `ui/tabs` | 见 4.2 顶层组件表 |

## 5. 复杂组件迁移优先级与校验

**高风险组件（需逐个人工重写并配 E2E 校验）**：`DocumentPreview.vue`、`DocumentPreviewDialog.vue`、`SkuGenerator.vue`、`OaMessageCenter.vue`、`integration/MapDisplay.vue`、`integration/VideoEditor.vue`、`integration/DocCollaboration.vue`、`mobile/MobilePicker.vue`、`mobile/MobileDateTimePicker.vue`、`mobile/MobilePullRefresh.vue`、`mobile/MobileSwipeCell.vue`。

**校验清单**：
1. 所有 `v-model` 组件（26 个）改为受控 `value`/`onChange` 后，父组件状态同步无丢失。
2. 所有 `defineEmits` 事件（98 个类型）逐一映射为 `onXxx` 回调，无遗漏。
3. 所有插槽（81 处）转为 `children` / ReactNode props / render prop。
4. 4 处 `provide`（Tabs、AlertDialog、RadioGroup、MobileContainer）改为 Context。
5. 23 个 `radix-vue` 组件替换为 `@radix-ui/react-*`，交互行为（键盘导航、焦点管理、Portal）保持一致。
6. `ui/index.ts` 与 `mobile/index.ts` 桶导出保持同名，业务页 import 改动最小化。
7. 定时器（`OaMessageCenter`、`MessageCenter`、`bi/dashboard`）、`IntersectionObserver`（`MobileInfiniteScroll`）、WebSocket 与地图脚本加载均纳入 `useEffect` 清理。

## 6. 建议不迁移的零引用组件（24 个）

以下组件在业务代码中 0 引用，迁移时直接删除即可，可减少约 18% 的组件工作量：

- 脚手架（7）：`HelloWorld.vue`、`TheWelcome.vue`、`WelcomeItem.vue`、`icons/Icon{Community,Documentation,Ecosystem,Support,Tooling}.vue`
- `mobile/`（12）：`MobileActionSheet`、`MobileCard`、`MobileDateTimePicker`、`MobileDialog`、`MobileDrawer`、`MobileInput`、`MobileList`、`MobileLongPress`、`MobilePicker`、`MobileSwipeCell`、`MobileToast`、`MobileUploader`（若后续启用再迁）
- `ui/`（5）：`ui/dialog/DialogPortal.vue`、`ui/select/SelectSeparator.vue`、`ui/select/SelectViewport.vue`、`ui/table/TableCaption.vue`、`ui/table/TableFooter.vue`（React 版 Radix/shadcn 自带对应内部实现）

## 7. 迁移顺序建议

1. **阶段 1**：重写 `src/lib/utils.ts`（零改动复用）+ 22 类 `ui/` 原子组件（直接引入 shadcn/ui React 版，67 文件），先跑通 `Button`、`Card`、`Badge`、`Input`、`Dialog`、`Select`、`Label` 7 个高频组件（覆盖约 2,500 处引用）。
2. **阶段 2**：迁移 16 个顶层业务封装组件，保留同名导出路径，验证 `DocumentPreview`、`SkuGenerator`、`OaMessageCenter`。
3. **阶段 3**：迁移 `charts/`、`analytics/`（改用 `echarts-for-react`）。
4. **阶段 4**：按业务需要迁移 `integration/`（18 个）与 `mobile/`（在用 7 个），第三方 SDK 初始化统一封装 hooks。
5. **阶段 5**：删除 24 个零引用组件及 Vue 专属桶文件，对齐组件单元测试（`@vue/test-utils` 7 个组件测试 → `@testing-library/react`）。

## 8. 落地实施结果（`petshop-react`）

实际迁移覆盖 Vue 业务代码**全部 90 个被引用的公共组件路径**，未迁移的仅为 `integration/`（18 个）、`mobile/` 未使用组件（13 个）与脚手架死代码（7 个），与第 6 节「零引用不迁移」结论一致。

### 8.1 API 转换落地对照

| Vue 写法 | React 落地实现 | 代表组件 |
|---|---|---|
| `defineProps` + `withDefaults` + `class` | `interface XxxProps` + 参数默认值 + `className` + `cn()` | 全部 |
| `defineEmits` / `@click` / `@button-click` | `onClick` / `onButtonClick` 回调 props | `Button`、`AdminCard`、`MessageCenter` |
| `v-model` / `update:modelValue` / `update:visible` / `update:open` | `value` + `onChange`、`visible` + `onOpenChange`、`open` + `onOpenChange`（受控 + 非受控兼容） | `Input`、`Textarea`、`RadioGroup`、`DatePicker`、`FileUpload`、`DocumentPreviewDialog`、`MessageCenter`、`OaMessageCenter` |
| 默认插槽 / 具名插槽 / 作用域插槽 | `children` / `left`/`center`/`right`/`loading`/`empty` ReactNode props / render prop | `MobileNavbar`、`MobileLoading`、`MobileContainer` |
| `provide` / `inject` | `createContext` + `useContext` | `RadioGroup`、`AlertDialog`、`MobileContainer` |
| `onMounted` / `onUnmounted` / `watch` | `useEffect`（含清理函数）/ `useMemo` / `useRef` | `BaseChart`、`MessageCenter`、`OaMessageCenter`、`MobilePullRefresh`、`MobileInfiniteScroll` |
| `defineExpose` | `useImperativeHandle` | `BaseChart`、`MobileInfiniteScroll` |
| `<Teleport>` | `createPortal(..., document.body)` | `OaMessageCenter` |
| `useRouter` / `useRoute` | `useNavigate` / `useLocation` | `MobileNavbar`、`MobileTabBar` |

### 8.2 样式对齐

将 React 侧原 shadcn 的 `slate-*` 硬编码色板对齐回 Vue 语义令牌（`bg-primary`、`bg-card`、`text-foreground`、`border-input`、`ring-ring` 等）：`Button`、`Badge`、`Card`、`Input`、`Textarea`、`Alert`。`Progress` 由 Ant Design 实现改回 Vue 的 shadcn 结构（`size`/`variant`/`showValue`/`indicatorClassName`），并补齐 Vue 的 `loading` 按钮态、`success`/`warning` 徽章变体、`AlertTitle` 与 `cva` 变体。

### 8.3 新增与补齐的目录

- `src/components/ui/`：补齐 `AlertTitle`、`Skeleton`、`RadioGroup`/`RadioGroupItem`、`DatePicker`、`FileUpload`、`AlertDialog` 系列、`Pagination` 系列；`ui/index.ts` 统一导出。
- `src/components/`：新增顶层 `Button`、`Card`、`StatCard`（`AdminCard`/`MerchantCard`）、`Icon`、`MessageCenter`、`OaMessageCenter` 与 `index.ts`，新增配套 API `src/api/document-preview.ts`、`src/api/merchant/oa/reminder.ts`。
- `src/components/charts/`：`BaseChart`（保留 8 种 `generateOption` 图表生成与 resize/dispose 生命周期）、`StatCard`、`index.ts`。
- `src/components/analytics/`：`EventTrendChart`、`EventDistributionChart`、`EventTable`、`index.ts`。
- `src/components/mobile/`：迁移 `user-home` 在用的 `MobileContainer`、`MobileNavbar`、`MobileTabBar`、`MobilePullRefresh`、`MobileInfiniteScroll`、`MobileLoading` 与 `index.ts`。

### 8.4 已知差异

- `MobileLoading` 的 spinner/dots 文本在 Vue 模板中会因默认插槽回退重复渲染一次，React 版去重为单次输出，避免视觉重复。
- `MobileLoading` 的 `emptyIcon` 保持 Vue `v-html` 等价行为（`dangerouslySetInnerHTML`），调用方须仅传入可信图标 HTML。
- `AdminCard`/`MerchantCard` 中 Vue 的 `<button :href>` 为无效 HTML 属性，React 版以 `onButtonClick` 为准。

### 8.5 校验结果

- `npm test`：`src/components/__tests__/components.test.tsx` 12 项组件转换用例，全量 9 个测试文件 187/187 通过。
- `npm run build`：通过；`npm run typecheck`：`src/components/**` 与新增 API 文件 0 错误。

## 9. 主布局与导航体系落地（`petshop-react`）

### 9.1 覆盖的 Vue 布局与 React 对应文件

| Vue 原布局 | React 落地文件 | 关键结构 |
|---|---|---|
| `views/admin/AdminLayout.vue` | `src/components/layout/AdminLayout.tsx` | `flex h-screen bg-gray-100` + `w-16/w-52` 侧栏 + 绿色 `h-[60px]` 顶部栏 + `p-6` 主内容 + 侧栏退出登录 |
| `views/user/UserLayout.vue` | `src/components/layout/UserLayout.tsx` | 同结构，顶部搜索框、`getCart()` 购物车徽标、通知徽标、用户下拉 |
| `views/merchant/MerchantLayout.vue` | `src/components/layout/MerchantLayout.tsx` | 顶部绿色栏 + `w-16/w-[200px]` 侧栏 + `OaMessageCenter` + 30s OA 未读轮询 |
| `views/developer/DeveloperLayout.vue` | `src/components/layout/DeveloperLayout.tsx` | 白色顶部栏 + `w-16/w-[220px]` 侧栏 + `AlertDialog` 退出登录二次确认 |
| `views/admin/bi/layout/BILayout.vue` | `src/components/layout/BILayout.tsx` | `w-16/w-[200px]` 商业智能侧栏 + 面包屑绿色顶部栏 |

公共导航部件：`Sidebar.tsx`（3 级递归菜单、折叠、展开、精确路径高亮、父级自动展开）、`Header.tsx`（四端角色化顶部栏）、`BreadcrumbNav.tsx`（基于 `handle.title`，即 Vue `meta.title`）、`Footer.tsx`、`layout.css`（移动端固定侧栏）。

### 9.2 菜单配置迁移

`menuConfig/` 下 5 份配置与 Vue 逐项对齐 `key` / `label` / 层级：`adminMenuConfig.ts`、`userMenuConfig.ts`、`merchantMenuConfig.ts`、`developerMenuConfig.ts`、`biMenuConfig.ts`。Vue 的 `lucide-vue-next` / `@element-plus/icons-vue` 统一替换为 `lucide-react` 组件。

**已知修正**：Vue `MerchantLayout.vue` 对 ERP/PMS 子菜单使用顶层 `menuItems.find(m => m.key === '/merchant/erp/inventory')` 查找嵌套项，实际返回 `undefined` 导致子菜单为空；React 侧按 `menuItems` 声明数据补齐子项，使 HIS/ERP/PMS 菜单与已迁移路由一致。

### 9.3 关键 API 与鉴权转换

- Vue `isCollapse`/`expandedMenus` → React `useState` + `Set<string>`；`watch(route.path)` → `useEffect` 合并父级展开态。
- Vue `v-show` → 条件 `hidden` class；`RouterLink` → `Link`；`:class="isActive(key) ? ..."` → `pathname === key`（保持精确匹配语义）。
- Vue `onMounted` 的 `setInterval(..., 30000)` → `useEffect` 返回 `clearInterval`；`getUnreadCount` 兼容 `total` / `count` / `data.count` 响应形态。
- 修正 React 旧布局错误的 `localStorage.getItem('token')` 鉴权与 `navigate('/login')`：按 Vue 三端键 `admin_token` / `merchant_token` / `user_token` 与对应登录页清理和跳转，同步调用 Zustand `logout()`；`src/views/user/UserLayout.tsx` 与 `src/pages/admin/AdminLayout.tsx` 改为再导出，避免 AntD 旧实现漂移。
- `router/views.ts` 补全 5 个布局与 6 种 Vue 组件路径（含 `@/views/admin/AdminLayout.vue`、`@/views/admin/bi/layout/BILayout.vue`）到 React 布局的 lazy 映射，移除 `LegacyView` 占位。

### 9.4 校验结果

- 新增 `src/components/layout/__tests__/layout.test.tsx` 8 项测试，覆盖菜单配置、父级展开、高亮、折叠、三端退出、搜索跳转、购物车/OA 徽标、面包屑与退出确认。
- `npm test`：10 个测试文件 195/195 通过；`npm run build`：通过；`npm run typecheck`：布局与路由映射文件 0 错误（历史视图类型债保持既有水平）。

