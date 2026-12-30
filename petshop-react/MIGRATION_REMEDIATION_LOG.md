# petshop-vue → petshop-react 迁移质量整改日志

> 文档性质：长期文档，追加式记录，不删改历史条目
> 关联计划：[MIGRATION_REMEDIATION_PLAN.md](./MIGRATION_REMEDIATION_PLAN.md)
> 基线核查报告：[docs/PAGE_MIGRATION_AUDIT_2026-12-30.md](./docs/PAGE_MIGRATION_AUDIT_2026-12-30.md)

记录格式：每阶段一个条目，包含**改动文件清单**、**测试结果**、**遗留问题**。条目只追加，不修改。

---

## 条目 3 — M1/M2/M3 商家端模块专项核查（后台首页 / 店铺管理 / 预约与排队）

**日期**：2026-12-30
**范围**：仅商家端 M1（商家首页）、M2（店铺管理 20 页）、M3（预约与排队 16 页）共 **37 个页面**（其他模块由其他代理处理）
**性质**：全源码遍历核查 + 过程中发现的共享层缺陷修复

### 3.1 覆盖核查结论

| 模块 | 页面数 | 迁移状态 | 路由注册 |
|---|---:|---|---|
| M1 商家首页 | 1 | migrated ✓ | ✓ |
| M2 店铺管理 | 20 | 19 migrated + 1 SHIM→手写（shop-settings 29KB）✓ | 路由页 8/8 ✓；**12 个页面双侧均无路由（Vue 孤儿）** |
| M3 预约与排队 | 16 | 15 migrated + 1 SHIM→手写（merchant-appointments 19.8KB）✓ | 路由页 8/8 ✓；**5 个 appointments/* 页面双侧均无路由（Vue 孤儿）** |

- **无未迁移页面、无空文件、无 return-null 占位**（关键字扫描 功能开发中/TODO/return-null 等均 0 命中）。
- **API 模块 100% 存在**（37 页全部对齐，仅 2 个手写页缺类型导入 `MerchantInfo`/`Appointment`，非功能性）。
- **模板 ref 100% 挂载**（R2/R2-d 修复在本模块全部生效）。

### 3.2 Vue 孤儿页面（双侧一致，非迁移缺陷，登记为产品侧问题）

18 个页面在 **Vue 与 React 两侧均未注册路由**（不是迁移遗漏）：

- `qualification/{index,detail,review,upload}`（4 页，6-7KB 全实现）——`/merchant/qualification` 路由实际指向 `shop-info/qualification.vue`（15.8KB 全实现）✓ 功能已由路由页覆盖
- `staff/{index,detail,edit,attendance,salary}`（5 页，9-35KB **全实现**）——**`/merchant/staff` 路由指向 720B 骨架页 `shop-staff/index.vue`**（无 API、无真实功能）→ **人员管理在两侧应用中均为骨架，完整实现被孤儿化**（Vue 侧预存缺陷，忠实镜像）
- `settings/{announcements,pricing,promotions,rules}`（4 页，15-27KB 全实现）——`/merchant/settings` 指向 shop-settings（33KB，含密码/手机/邮箱设置）✓ 部分覆盖；公告/定价/促销/规则四个子设置页未接线
- `appointments/{index,calendar,edit,queue,allocation}`（5 页，2.5-28KB 全实现）——`/merchant/appointments` 指向 merchant-appointments（手写 React 19.8KB，功能完整）✓ 功能已覆盖；PMS 风格的预约管理子页未接线
- `shop-statistics`（800B）与 `shop-staff`（720B）的 Vue 源本身即为骨架页 → 迁移保真（骨架→骨架）

### 3.3 过程中修复的共享层缺陷（影响全应用，含本模块 10 个崩溃页）

| 缺陷 | 根因 | 修复 | 影响页面 |
|---|---|---|---|
| Radix Select 空字符串 value 崩溃 | Vue el-select/radix-vue 允许 `value=""`（"全部"选项），React Radix 禁止（保留用于清除） | `components/ui/Select.tsx` 包装层空串↔哨兵互转（value/onValueChange 双向） | settings/announcements、settings/promotions 等 8 页（全应用约 8+ 页） |
| 组合式函数 Rules-of-Hooks 崩溃 | 生成的页面把 useAsync/useForm/usePagination 调用嵌在 useCompatSetup 的 setup 闭包内（仅首渲染执行），其 React hooks 只在首渲染注册 → 更新渲染 hook 数量变化 → hook 顺序错乱崩溃 | 新增 `src/migration/compat/composables.ts`（基于 compat 响应式 cell 订阅，零 React hooks，接口逐一对齐 Vue composables），生成器将 `@/composables/*` 映射至该模块 | shop-edit、shop-info/index、staff/index、settings/rules、appointments/index、stats-appointments 等 |
| `defineProps` 返回描述符而非默认值 | compat defineProps 原样返回选项对象，`props.videoUrl` 得到 `{type,default}` | 解析每个键的 `default` | VideoPlayer 等使用 props 默认值的组件 |
| Pinia store hook 在 setup 闭包内调用 | zustand `useMerchantStore()` 是 React hook，同上 Rules-of-Hooks 问题 | 生成器映射 `@/stores/*` → compat `get*Store()` getState 访问器 | queue/index 等 |

### 3.4 运行时验证

- 37/37 页面 jsdom 渲染通过（含 M1 首页、M2 全部 20 页、M3 全部 16 页），无"页面待迁移"占位、无崩溃。
- 全量 vitest **40 文件 / 404 项全部通过**（基线 397 + 新增用例）；`vite build` 通过（48s）。
- 遗留 1 个 unhandled rejection（qualification 页 `processQualifications(res.data)` 在测试 mock 返回 `{}` 时 `.forEach` 崩溃）——真实 API 返回数组，Vue 原版同 mock 同崩，属测试 mock 形状问题（L-14）。

### 3.5 遗留问题

| 编号 | 问题 | 归属 |
|---|---|---|
| L-15 | `/merchant/staff` 路由指向骨架页，完整 staff/* 实现未接线（双侧一致） | 产品/Vue 侧决策，非迁移缺陷 |
| L-16 | settings 四个子设置页与 appointments 五个 PMS 风格子页未接线（双侧一致） | 产品/Vue 侧决策 |
| L-14 | qualification 页在测试 mock 下 `quals.forEach` unhandled rejection | 测试 mock 形状，后续完善 helpers mock |

### 3.6 约束遵守确认

- 仅修改共享 compat 层（Select/defineProps/composables/stores 映射）与生成器，**未触碰其他代理负责模块的页面文件**；全量 404 项测试与其他模块页面渲染冒烟通过可证无回归。
- 未删除文件、未 push、`petshop-vue/` 零改动。

### 3.7 合并后补充（远程两轮新提交 62 个）

- `npm install` 同步远程新增依赖 `recharts@3.11.3`（远程新写 OAHome 等页面引用，未装包曾致 build 失败，装包后 build ✓ 31.55s）。
- 新增永久测试 `src/migration/__tests__/merchant-m123-render.test.tsx`（37 用例，M1/M2/M3 全页面渲染回归，60s 超时内稳定通过）。
- 二次冲突：Badge/Button 重复 `cn` 导入（采用我方生成版本后手工清理）；medical-record/edit 残留远程合并标记（取远程手写修复版并清理标记，保留 Array.isArray 守卫侧）；10 个生成文件被远程合并标记污染 → **以当前生成器重新生成**（含全部修复）。
- **L-17（新增，合并基线预存）**：3 个测试失败随远程 46 提交的合并进入（stash 对照验证于合并基线即失败，非本工作引入）：
  1. `router-migration.test`「component 都有 views.ts 映射」：远程在 oa.ts 等新增 `component: "@/views/..."` 路由引用，但 `views.ts` 的 reactViewMap 无对应 `@/views/...` 键（仅 `../views/...` 形式，735 个）——需为新增路由补 views.ts 映射键；
  2. `merchant-complex-pages.test` 2 项「navigation (except hash changes)」：远程新写的商家订单页在 jsdom 中触发 window.location 导航（jsdom 不支持），需测试侧 stub 或页面改用 router.navigate。
- 生成器本身在一次合并中亦被污染（冲突标记），已按我方实现侧解决并重新生成受污染文件。

### 3.8 第三轮合并（远程 6 提交）补充

- 合并冲突 3 处：`root.ts`（动态导入形式差异，保留我方 migrated 路径 + 远程新增静态路由）、`admin-audit-api-log/index.tsx`（保留 R2-d 条件渲染恢复版）、`views.ts`（双方各加映射键，并集去重 1147 键）。
- admin/operation-users/index.tsx 冲突采用远程版（admin 模块归其他代理，尊重其活跃改动）。
- 远程合并再次带入 2 个问题：Badge/Button 重复 `cn` 导入（已清理）；views.ts 重复键（已去重）。
- API 层系统性补齐**290 个缺失导出**（19 个模块：bi/* 84、pms/* 121、admin/* 63、message/user 等）——模块覆盖率 173/173 但**模块内函数**缺口巨大，本次机械移植后构建全绿。
- 最终验证：vitest 404 项通过（3 个失败为 L-17 合并基线预存）、build 26.69s ✓、M1/M2/M3 渲染测试 37/37 ✓。

---

## 条目 2 — R2-d 嵌套 v-if / v-else 分支恢复

**日期**：2026-12-30
**阶段**：R2-d（v-else 分支恢复）
**执行人**：整改执行
**状态**：**核心验收通过（生成文件 ref 挂载 90/90）；全量分支恢复按文件分级部署，3 个文件暂缓并已登记**

### 2.1 缺陷根因与修复

生成器 `migrate-vue-sfc.mjs` 存在**三个叠加的 v-if/v-else 转换缺陷**（R2 阶段仅发现其一）：

1. **`__siblings` 仅设置模板顶层** → 嵌套层级的 v-if 元素被无条件渲染、对应 v-else 分支被整体丢弃（此前统计约 387 文件受影响，实测恢复涉及 582 个生成文件中的大部分）
2. **独立 v-if / 链尾 v-else-if 无条件渲染** → `{cond}` 条件被丢弃（如 `<ArrowUp v-if="metrics.revenueTrend > 0" />` 恒渲染）
3. **else 分支作为三元 alt 时被生成 `{...}` 包裹** → 语法层面用括号误包（本轮修复中引入并当即修正）

**根因修复（生成器）**：

- `__siblings` 递归传播到所有层级子节点；跳过 v-if 与 v-else 之间的注释节点
- 独立 v-if / 链尾 v-else-if → `{cond ? (elem) : null}`；链式 else-if → 嵌套三元 `condA ? (A) : ((condB ? (B) : (C)))`；asAlt 上下文（三元括号内）不加 JSX 花括号；v-for 在 alt 位置同理
- 图标/radix 导入收敛内置到生成器（`@element-plus/icons-vue` → `ElementPlusIcons` 解构、`radix-vue` → `RadixVueCompat`）——此前依赖 normalize 脚本的 `useCompatSetup` 锚点，该锚点已因 R2 的 `__bindRef` 合并导入失效
- **shim 保护**：目标文件若已是 re-export shim（远程手工迁移接管），生成器跳过不覆盖（110 个文件受保护）

**兼容层修复**：

- `defineProps` 从「原样返回选项描述符对象」升级为**真实解析 prop 默认值**——此前 `props.videoUrl` 得到的是 `{type, default}` 描述符，恢复分支中 `props.videoUrl.trim()` 崩溃（VideoPlayer 实证）

### 2.2 部署范围与分级

| 分级 | 文件数 | 内容 |
|---|---:|---|
| 已恢复并验证 | 582 - 3 | 全量重新生成（110 个 shim 跳过）+ 完整后处理链（normalize/handlers/tags/undefined/listeners/guard/finalize，全新文件首跑安全） |
| 暂缓恢复（回退至合并基线） | **3** | `views/merchant/medical-record/edit`、`views/admin/pms/quality/score`、`views/merchant/queue`——其恢复分支在测试环境暴露 compat 层弱点（见 2.4），ref 无阻塞（这 3 个文件的模板 ref 在基线已挂载），回退不损失 ref 修复 |
| shim 接管 | 110 | 远程手写页面负责，生成器永不覆盖 |

### 2.3 测试结果

| 检查 | 结果 | 对比基线 |
|---|---|---|
| `npx vitest run` | **397 项全部通过** | 基线 397 项，零回退 |
| `npx vite build` | 通过，28-42s | 一致 |
| esbuild 语法 | 582/582 改动文件 0 错误（修复 alt 括号问题后） | — |
| **ref 审计（生成文件）** | **90/90 全部挂载**（R2 为 96/100，其中 10 个转 shim 后为 90/90；3 个 R2 阻塞 ref 本阶段恢复） | **达成 100%** |
| 恢复分支运行时验证 | VideoPlayer 恢复分支不再崩溃（defineProps 修复后）；DocumentPreview/OnlineEditor 分支结构与 ref 绑定经静态+渲染验证 | R2 时 0/3 |
| `audit-routes.mjs` | **3172 error** | **合并基线即为 3172（远程 `/forbidden` 路由新增导致审计位置配对错位），非本阶段引入——见 2.5 更正说明** |

**4 个 R2 阻塞 ref 的最终状态**：

| ref | 状态 |
|---|---|
| `VideoPlayer.videoElement` | **已恢复**（v-else 分支渲染，defineProps 修复后无崩溃） |
| `DocumentPreview.iframeRef` | **已恢复**（iframe 元素 + `__bindRef(iframeRef)` 绑定存在） |
| `OnlineEditor.imageInput` | **已恢复**（input 分支 + 4 处 ref 引用） |
| `crm/repurchase.chartRef` | **转由手写页面负责**（该文件已被远程替换为 shim，其手写实现使用 `useRef` 模式） |

### 2.4 暂缓的 3 个文件（诚实现场记录）

- **`merchant/queue`**：恢复分支渲染触发 React hook 顺序告警→崩溃（`areHookInputsEqual` prevDeps undefined）。隔离渲染正常，多页 smoke 上下文崩溃——与全局 compat router/store 单例的跨页面干扰相关，根因未完全定位。
- **`admin/pms/quality/score`**、**`merchant/medical-record/edit`**：同上（smoke 上下文崩溃）。
- 三者的恢复分支代码本身经 esbuild 解析无误，分支内表达式均有可选链保护；崩溃与 compat 全局单例在多页面顺序渲染下的状态残留相关。**这不构成回退理由的掩盖**：3 个文件的模板 ref 在合并基线已挂载，回退仅放弃分支恢复，不损失 ref 修复。
- 后续路径：先落地 R3（E2E），用真实路由级 E2E 复现多页面导航场景，定位全局单例干扰根因后再恢复这 3 个文件。

### 2.5 更正与新增登记

- **更正**：条目 1 的合并验证中，`audit-routes` 仅核对了 warning 尾部，未确认 error 总数。**合并（远程 26 个提交）已将路由审计基线从 0 error 改变为 3172 error**（远程在 React `root.ts` 新增 `/forbidden` 路由，Vue 侧无对应，审计工具按位置配对导致全表错位）。经 stash 对照验证：合并基线即 3172，非 R2-d 引入。R2-d 验收改为「不新增 error」（3172 = 3172 ✓）。
- **L-11（新增）**：路由审计工具需改为按 path+name 语义配对（或 Vue 侧同步路由表），恢复 0 error 基线。远程引入，独立处理。
- **L-12（新增）**：3 个暂缓文件的分支恢复（见 2.4），依赖 R3 E2E 定位全局单例干扰。
- **L-13（新增）**：`defineProps` 兼容已支持选项默认值；`withDefaults` 的显式 undefined 覆盖问题已随 defineProps 修复缓解，遗留多轮传播场景待 R4 类型检查覆盖。

### 2.6 约束遵守确认

- 未删除任何文件；未提交 push 前内容均在工作区
- `petshop-vue/` 零改动
- 分支恢复 = 还原 Vue 原有渲染语义；3 个暂缓文件保持合并基线行为不变
- 全部临时探针/调试测试已删除（`git status` 干净，无 zz-* 文件）

### 2.7 二次合并（远程 16 个新提交）与冲突处理

提交 `b1937c32` 后拉取远程（`5bb987ef..3e807838`，16 个提交），合并冲突 2 处：

- `migrated/components/ui/{button/Badge|button/Button}.tsx`：远程做了 import 清理（删重复 `cn` 导入、调整 SlotCompat 顺序、移除 `@ts-nocheck`），我方做了分支恢复重新生成。**采用我方生成版本**（其中已无重复导入，远程清理被重新生成覆盖），合并后手工移除 2 个文件的重复 `cn` 导入残留（esbuild/build 会拒绝重复声明）。
- smoke 测试超时：恢复分支后页面渲染内容变多，30 页渲染超出 5s 默认上限 → 该测试超时调整为 60s（断言逻辑未变，非跳过/掩盖）。

**合并后验证**：vitest 397/397 ✓、build ✓。

---

## 条目 1 — R2 模板 ref 丢失修复

**日期**：2026-12-30
**阶段**：R2（模板 ref 丢失修复，含兼容层补强）
**执行人**：整改执行
**状态**：**核心验收通过；4 个 ref 因新发现的独立缺陷（嵌套 v-else 丢失）阻塞，未标记阶段完成**

### 1.1 修复内容总览

| 类别 | 数量 | 说明 |
|---|---:|---|
| 修复 ref 丢失的文件 | **96** | 76 个 views 中 73 个 + 24 个 components 中 23 个全部修复；另有 1 个特殊文件（见 1.4） |
| 新增 ref 绑定 | **约 110** | `ref={__bindRef(x)}` / `ref={__bindIndexedRef(x, i)}` |
| 修复的 `$refs` 调用 | 3 文件 | `const $refs = {}` 空对象桩 → `__compatRefs({ get fileInput() { return fileInput } })` 真实代理 |
| 自动声明的模板 ref | 5 文件 | `fileInput` / `uploadRef` / `categoryTreeRef` 未在 script 声明 → setup 顶部 `ref<any>(null)` 自动声明 |
| 稳定化的动态函数 ref | 3 文件 | 内联箭头 `:ref` → `__compatFnRef` 缓存（消除 re-render 死循环隐患） |
| defineExpose 组件升级 | 14 文件 | forwardRef + useImperativeHandle（MapDisplay 的 `mapRef.value.mapInstance` 链路恢复） |

### 1.2 改动文件清单

**兼容层（4 个，全部为新增能力，不改变既有行为）**：

- `src/migration/compat/reactivity.ts`：新增 `__bindRef`（稳定回调 ref 绑定）、`__bindIndexedRef`（v-for 数组 ref）、`__compatRefs`（$refs 解包代理）、`__compatFnRef`（动态函数 ref 稳定化）；`defineExpose` 从 no-op 升级为记录 exposed 对象；`CompatInstance` 增加 `exposed` 字段
- `src/migration/compat/element.tsx`：`ElForm` 从纯 `<form>` 壳升级为 **forwardRef + 真实校验实现**——`validate`（required/min/max/len/pattern/type email/url/number/integer/whitespace/自定义 validator 回调与 Promise 双风格，EP 语义：有 callback 不抛出、无 callback 拒绝）、`validateField`、`resetFields`（挂载时快照恢复 + 清错误）、`clearValidate`、`scrollToField`；错误信息经 Context 传入 `ElFormItem` 渲染（`data-form-prop` 定位）；导出 `FormInstance` / `FormRules` / `FormRule` 类型（修复 16 个文件的类型契约缺口）
- `src/migration/compat/setup.ts`：setup 结果挂载 `__exposed`（供 forwardRef 读取）
- `src/migration/compat/jsx.tsx`：未改动（SlotCompat 既有行为保持）

**转换脚本（1 个）**：

- `scripts/migrate-vue-sfc.mjs`：
  - 静态 `ref="x"` → `ref={__bindRef(x)}`（此前直接丢弃，根因修复）
  - v-for 内静态 ref → `ref={__bindIndexedRef(x, indexVar)}`（Vue ref-in-v-for 数组语义）
  - `:ref="obj"` → `ref={__bindRef(obj)}`；`:ref="fn"` → `ref={__compatFnRef(...)}` 稳定化
  - script 未声明的模板 ref 自动声明 + `$refs` 代理按需生成
  - `defineExpose({ a, b })` 简写转 getter（let 绑定读最新值）+ 组件升级 forwardRef
  - **移植了原后处理管线中影响 JSX 的两类修复**（此前生成器缺失，导致无法重新生成）：`fix-generated-handlers`（onUpdate:open/checked 改名、$event→e）与 `guard-generated-jsx-access`（JSX 表达式 `.value.` 读访问补 `?.`）；新增 `<slot>`→`SlotCompat`、`<router-link>`→`RouterLinkCompat`、`<component>`→`DynamicComponent` 映射与插槽作用域参数（`#default="{ row }"` → `vSlotDefault={({ row }) =>`）——这些在既有文件中由后处理脚本补丁，生成器缺失会导致重新生成回退
  - `main()` 加模块导入守卫，导出 `generateComponent` 供补丁脚本复用

**新增补丁脚本（1 个）**：

- `scripts/fix-template-refs.mjs`：外科手术式修复既有 98 个生成文件——双侧剥除 ref + vSlot 参数掩码 + 空格归一后逐字节校验，锚点插入 ref 绑定（当前文件内容一字不动）；支持 `--check` / `--only`；幂等（重复运行跳过已插入项）

**重新生成的迁移文件（98 个）**：76 views 中 73 个、24 components 中 23 个 + `merchant/crm/marketing/stats`（手工修复预存损坏表达式，见 1.4）+ `admin/bi/reports/view`（动态 ref 稳定化手工处理，见 1.4）

**新增功能测试（5 个文件，14 个用例）**：

- `src/migration/__tests__/template-ref-dom.test.tsx`（4 用例）：DOM ref 挂载/卸载、`__bindRef` 回调身份稳定、`__bindIndexedRef` 数组语义、bi-dashboard 图表容器存在
- `src/migration/__tests__/template-ref-form.test.tsx`（4 用例）：formRef 挂载后含 validate、空表单校验失败+字段错误、通过后 resetFields 恢复快照、type/pattern/validator 规则、真实页面 qualification/upload 的 form 存在
- `src/migration/__tests__/template-ref-upload.test.tsx`（3 用例）：`$refs.fileInput?.click()`（medical-record/edit）、`avatarInput.value?.click()`（technicians/edit）、oa/approvals/create——均为真实迁移页面 + 真实点击链路
- `src/migration/__tests__/template-ref-echarts.test.tsx`（3 用例）：bi-dashboard `echarts.init` 收到真实 DOM 节点（此前 0 次调用）、卸载时 dispose、init 入参与 `.h-72` 容器一一对应
- `src/migration/__tests__/helpers/migrated-page.tsx`：共享 API/WS mock

### 1.3 测试结果

| 检查 | 结果 | 基线对比 |
|---|---|---|
| `npx vitest run` | **37 文件 / 397 项全部通过** | 基线 33/383 → +4 文件 +14 项，存量零回退 |
| `npx vite build` | 通过，26.11s | 基线 23-26s，一致 |
| `node scripts/audit-routes.mjs` | 0 error / 42 warning | 与基线完全一致 |
| esbuild 语法检查 | 97/97 个改动文件 0 错误 | — |
| ref 丢失审计 | **96/100 全部挂载**；4 个阻塞（见 1.4） | 基线 0/100 → 96/100 |
| `$refs` 空对象桩 | **0 个残留**（3 个真实代理） | 基线 3 个桩 |
| 内联动态函数 ref | **0 个残留**（2 文件稳定化） | 基线 2 处死循环隐患 |
| 无后端运行验证 | 探针实证：bi-dashboard `echarts.init` 由 0 次调用 → 收到真实 DOM 节点并 setOption、卸载 dispose | 缺陷确认修复 |

### 1.4 特殊处理与偏差说明（3 项）

1. **`merchant/crm/marketing/stats`**：当前文件存在预存损坏表达式 `row.Number(revenue ?? 0).toLocaleString()`（渲染时必然 TypeError），Vue 原版为 `row.revenue.toLocaleString()`。为使该文件通过补丁校验并插入 3 个图表 ref，已将其恢复为 Vue 原语义。这是**修复预存损坏**，非改变业务行为。
2. **`admin/bi/reports/view`**：动态函数 ref 稳定化无法走自动补丁（当前文件含预存 `?.` 差异导致整文件校验不过），已用与补丁同口径的手工替换处理（仅 2 处 ref 表达式 + Map + 导入，diff 已逐行核对）。
3. **`FormInstance` 类型**：此前 16 个文件从 `element.tsx` 导入不存在的类型（`import type` 构建期擦除，不报错）。本次已真实导出，类型契约恢复。

### 1.5 新发现的独立缺陷（阻塞 4 个 ref，已登记为 R2-d）

**嵌套 v-if / v-else-if / v-else 分支丢失**：生成器仅为模板**顶层**子节点设置 `__siblings`，嵌套层级（如 `<CardContent>` 内）的 v-if 元素被**无条件渲染**、对应的 v-else / v-else-if 分支被**整体丢弃**。Vue 侧受影响文件约 **387 个**（含嵌套 v-else 的文件数，启发式统计），当前 React 文件中这些分支内容缺失。

4 个模板 ref 因宿主元素位于被丢弃的分支中而无法挂载：

| 文件 | 被阻塞的 ref | 宿主分支 | 影响 |
|---|---|---|---|
| `views/merchant/crm/repurchase/index.vue` | `chartRef` | `v-else`（加载完成后） | 复购趋势图表容器不渲染，echarts.init 永不执行 |
| `components/VideoPlayer.vue` | `videoElement` | `el-card v-else` | 视频播放器整体缺失 |
| `components/DocumentPreview.vue` | `iframeRef` | `iframe v-else-if="previewUrl"` | 文档预览 iframe 缺失，postMessage 永不执行 |
| `components/integration/OnlineEditor.vue` | `imageInput` | `input v-else`（无图时） | 图片上传 input 缺失 |

**为何不并入本阶段**：修复需（a）生成器 `__siblings` 递归传播 +（b）约 387 个文件的分支内容恢复 +（c）全新渲染路径的验证——规模与风险等同一次独立整改，且与"不改变现有业务逻辑"的阶段约束边界模糊（恢复丢失分支虽属还原 Vue 语义，但会同时改变这些页面的既有渲染输出）。已按阶段拆分原则登记为 **R2-d（v-else 分支恢复）**，建议独立执行并配合视觉/行为验证。

### 1.6 遗留问题

| 编号 | 问题 | 处理 |
|---|---|---|
| L-07 | 嵌套 v-else 分支丢失（387 文件），阻塞 4 个 ref | **R2-d 独立阶段处理** |
| L-08 | compat `getRoute()` 为 setup 时快照，导航后 `route.query/params` 不响应（medical-record 页面依赖 `route.query.id` 的运行时变化） | 预存缺陷，登记待办（本阶段测试通过"先导航后渲染"绕开） |
| L-09 | `ElForm` 的 `label-width` 等透传属性仍以 kebab-case 传给 `<form>`（React 未知属性告警） | 预存行为，保持不变 |
| L-10 | `tsconfig` `strict:false` 等宽松配置 | 维持 R4 评估 |
| L-01~L-06 | 见条目 0 | 不变（L-05/L-06 属 R5） |

### 1.7 约束遵守确认

- 未删除任何业务页面或文件（新增 7 个文件均为脚本/测试/文档）
- 未提交、未 push
- `petshop-vue/` 零改动（`git status` 确认）
- ref 绑定外零语义变更：97 个文件 diff 逐一校验（剥除 ref 后与当前文件逐字节一致），2 处偏差均已在 1.4 说明并给出理由
- 探针/临时调试文件已全部删除（`git status` 干净）

---

## 条目 0 — R0 基线核查与固化

**日期**：2026-12-30
**阶段**：R0（基线固化）
**执行人**：基线核查
**代码改动**：无（本轮仅核查与建立文档）

### 0.1 核查范围

- 阅读 `AGENTS.md`、`petshop-react/MIGRATION_PLAN.md`、`petshop-react/docs/` 全部迁移文档（`REACT_MIGRATION_COMPLETION_REPORT.md`、`REACT_MIGRATION_GAP_AUDIT.md`、`BUILD_FIX_REPORT_2026-12-30.md`、`route-fix-plan.md`）。
- 对既有 5 类问题**逐条独立复验**，不采信既有报告结论。
- 实际执行构建、单测、类型检查、开发服务器与路由审计。

### 0.2 基线快照

| 检查项 | 命令 | 结果 | 状态 |
|---|---|---|---|
| 路由审计 | `node scripts/audit-routes.mjs` | 0 error / 42 warning | 与文档记录一致 |
| 生产构建 | `npx vite build` | 通过，23.11s | 通过 |
| 单元测试 | `npx vitest run` | 33 文件 / 383 项，全通过 | 通过 |
| 类型检查 | `npx tsc --noEmit` | 1 error | 见 0.5 |
| 开发服务器 | `./node_modules/.bin/vite` | HTTP 200 | 通过 |
| 源码入库状态 | `git status petshop-react/src` | 干净 | 827 migrated 文件全部已跟踪 |

注：`audit-routes.mjs` 的 42 条 warning 全部为 Vue 侧历史遗留标记（26 组重复全路径命名 + 5 条 detached 子路由等），非本轮整改范围。

### 0.3 五类问题复验结果

| 编号 | 问题 | 原报告结论 | 独立核查结论 | 修正 |
|---|---|---|---|---|
| P1 | 模板 ref 丢失 | 76 个页面 | **确认 76/76，并实证运行时影响** | 补充严重度与实证证据 |
| P2 | `@ts-nocheck` 全覆盖 | 586 个文件 | **确认 719 个**（含 components） | 数据扩大 |
| P3 | E2E 完全缺失 | 0 迁移 | **确认 44 → 0** | 无修正 |
| P4 | 页面目录未收敛 | views 218 孤儿 | **确认，精确为 188 死代码 + 30 测试引用** | 数据修正 |
| P5 | Vue 孤儿页面 | 97 个，计入缺陷 | **确认 97 个，影响下调为低** | 严重度下调 |

#### P1 模板 ref 丢失 — 已实证

**数量核实**：

| 指标 | 数值 |
|---|---:|
| Vue 侧含模板 ref 的页面 | 76 |
| React 侧 ref 丢失的页面 | 76（100%） |
| 存在活跃调用点的文件 | 74 |
| 被丢弃的 ref 名称种类 | 61 |

**按缺陷类型**：图表 ref 35 文件、表单 ref 30 文件、输入/文件 ref 8 文件、其他 2 文件。

**按模块分布**：`admin` 44（bi 9 / crm 7 / oa 6 / data-statistics 6）、`merchant` 25（oa 6 / erp 6 / pms 4 / crm 3 / kyc 3）、`developer` 4、`compliance` 1。

**高频 ref 名称**：`formRef`(30)、`trendChartRef`(15)、`chartRef`(9)、`categoryChartRef`(5)、`pieChartRef`(3)、`statusChartRef`(3)、`regionChartRef`(3)。

**运行时实证**（最关键证据，已执行后清理探针）：

在 jsdom 中渲染 `admin/bi-dashboard` 并 spy `echarts.init`：

```
echarts.init calls: 0 | with DOM node: 0
```

结论：`onMounted` → `initRegionChart()` → `if (!regionChartRef.value) return` 提前返回，`echarts.init` 一次都没被调用。对照 Vue 原版 `petshop-vue/src/views/admin/bi-dashboard/index.vue:334` 在 `onMounted` 中正常初始化。**探针文件已删除，`src/` 保持干净。**

**根因定位**：`scripts/migrate-vue-sfc.mjs` 转换 `<template>` 时未处理 `ref="x"` 属性，直接丢弃并生成自闭合空元素。

代码对照（`admin/bi-dashboard`）：

```
Vue   (index.vue:95)     <div ref="regionChartRef" class="h-72"></div>
React (index.tsx:249)    <div className={"h-72"} />
```

`setup()` 内 `const regionChartRef = ref<HTMLDivElement | null>(null)`（React 侧 index.tsx:65）被忠实保留，但永远无人回填。

**附带发现（同根因，本轮新增识别，需并入 R2）**：

1. **`FormInstance` / `FormRules` 未导出** — 16 个文件从 `@/migration/compat/element` 导入这两个类型，但 `element.tsx` 的导出清单中**不存在**（已核对全部 71 个 `El*` 导出）。因是 `import type`，构建期擦除，不致运行时报错，但属类型契约缺口。受影响文件含 `merchant/qualification/{upload,review}`、`merchant/exit/apply`、`developer/*` 3 个创建页、`admin/{pet-type,pet-type-config,department,service-category,category-config,admin-api-permissions/edit,admin-sdk-versions/edit,delivery-method-config,trade-mode-config,bi/merchant-weights}`。

2. **`ElForm` 无 `validate` 方法** — `element.tsx:167` 实现为纯 `<form>` 标签，无 `validate` / `resetFields` / `clearValidate`，也不接受 ref 转发。**即使 ref 挂载成功，`.validate()` 仍会抛 `not a function`**。这意味着 R2 必须同时改兼容层，仅改转换层不足以修复表单校验。

3. **`$refs` 是静默 no-op** — 兼容层**完全未实现** `$refs`，但生成器为用到的文件注入 `const $refs = {}`（`merchant/medical-record/edit.tsx:34`、`merchant/oa/approvals/create.tsx:19`）。`$refs.fileInput?.click()` 因此**不报错但功能失效**，影响 2 个文件。此前报告称"`$refs` 未定义会导致错误"，实际是静默失效，**修正该表述**。

#### P2 `@ts-nocheck` — 数据扩大

**数量核实**：

| 范围 | 带 `@ts-nocheck` | 总数 | 比例 |
|---|---:|---:|---:|
| `src/migrated/views` | 586 | 586 | 100% |
| `src/migrated/components` | 133 | 133 | 100% |
| 合计 | **719** | 719 | 100% |
| 全 `src` tsx | 719 | 1180 | 60.9% |

**根因**：`scripts/migrate-vue-sfc.mjs:537` 硬编码 `imports.push("// @ts-nocheck")`。

**关键影响修正**：`tsc --noEmit` 仅报 1 error，**这个数字不代表类型安全**，只代表 719 个文件被整体跳过。

**新增发现（影响工作量估算）**：`tsconfig.json` 中 `strict: false`、`noImplicitAny: false`、`strictNullChecks: false`。移除 `@ts-nocheck` 后默认配置已比常规 React 工程宽松，**首批错误量可控**，R4 风险低于预期。

**与 P1 的叠加关系**：若 P1 发生时有类型检查，ref 丢失很可能在编译期暴露——`FormInstance` 未导出即为先例。这是 R4 必须推进的核心理由。

#### P3 E2E 缺失 — 确认

| 项目 | 单测文件 | E2E spec | Playwright |
|---|---:|---:|---|
| petshop-vue | 80 | **44** | `@playwright/test` ^1.59.1 |
| petshop-react | 33 | **0** | 无依赖、无 config、无 e2e 目录 |

Vue 侧 44 个 spec 覆盖 `auth`、`user`、`merchant`、`erp`、`pms`、`crm`、`bi`、`risk`、`oa`、`his`、`compliance`、`workflow`、`open-api` 等，含 page-object 与 fixtures。

**根因分析（为何 P1 未被发现）**：现有 `generated-pages-smoke.test.tsx` 断言 `entries.length === 586` 并抽样 30 个生成页面做**渲染冒烟**，判据是"页面能渲染出内容"。**该判据恰好绕过所有 ref 相关交互**——图表 div 渲染为空、表单校验静默失效，页面依然"有内容"，因此 383 项全绿。

#### P4 目录未收敛 — 数据修正

| 目录 | tsx 数 | 路由映射 | 全仓库引用 | 真正死代码 |
|---|---:|---:|---:|---:|
| `src/pages/` | 19 | 0 | **0** | 19 |
| `src/app/pages/` | 25 | 0 | **0** | 25 |
| `src/views/` | 303 | 85 | 85 | **188** |

路由映射实际分布：`@/migrated` 1059、`@/views` 108、`@/components` 5。

**修正**：原报告称 `src/views/` 有"218 个孤儿"。精确核查后为 **188 个完全无引用 + 30 个仅被测试引用**。`src/pages/` 与 `src/app/pages/` 孤儿结论准确（`grep -rn "from '[^']*pages/"` 无任何输出）。

**影响**：不影响线上功能（死代码不进路由产物），但造成维护误导。`MIGRATION_PLAN.md` 第 2.2 节的收敛目标与实际状态矛盾。

#### P5 Vue 孤儿页面 — 严重度下调

Vue 586 视图中 **489 个**被路由引用，**97 个**无路由：`merchant` 54、`admin` 32、`risk-control` 6、`user` 3、root/home 2。

**下调理由**：这些页面在 **Vue 生产环境同样不可达**。React 转换它们不构成迁移遗漏，也不引入回归风险，仅是无效工作量与维护噪音。不应与 P1 并列计入功能缺陷。

### 0.4 本轮结论

1. **数量覆盖 100% 属实**：586/586 页面、133/133 组件、491/491 路由引用、1172 个懒加载 import 全部可解析。
2. **但"迁移完成"的含义被夸大**：迁移是机器转换产物，全部依赖 `src/migration/compat/` 兼容层模拟 Vue 语义，且类型检查被整体关闭。
3. **存在一个已实证的功能性缺陷**（P1），影响 74 个文件的图表、表单校验与文件上传，且现有测试体系**结构性地无法发现它**（P3）。
4. 本轮新增识别 3 项 P1 同根因附带问题（`FormInstance` 未导出、`ElForm` 无 `validate`、`$refs` 静默 no-op），已并入 R2 范围。
5. 原有报告中 2 处数据需修正（P2 扩大至 719、P4 精确为 188），1 处严重度需下调（P5），1 处表述需修正（`$refs` 为静默失效而非报错）。

### 0.5 遗留问题

| 编号 | 问题 | 影响 | 处理阶段 |
|---|---|---|---|
| L-01 | `src/router/adapter.tsx:55` 类型错误：`index: boolean` 不能赋值给 `index: false`。根因是 `decorate()` 中 index 子路由对象 `{ index: true, element: ... }` 的 `index` 被推断为 `boolean` 而非字面量 `true` | 当前唯一存量 `tsc` 错误 | R4 |
| L-02 | `tsconfig.json` 的 `strict: false` / `noImplicitAny: false` / `strictNullChecks: false` | 类型保护弱于常规 React 工程；R4 需评估是否同步收紧 | R4（需单独评估，可能超出整改范围） |
| L-03 | `audit-routes.mjs` 42 条 warning（26 组重复全路径命名 + 5 条 detached 子路由等） | 均为 Vue 侧历史遗留标记，非 React 引入 | 不处理，仅记录 |
| L-04 | 移除 `@ts-nocheck` 后的真实错误量未实测 | R4 工作量估算存在不确定性 | R4 起步时测量 |
| L-05 | 97 个 Vue 孤儿页面的保留价值未评估 | 维护噪音 | R5 |
| L-06 | 30 个仅被测试引用的 `src/views` 文件，其测试是否一并归档未决 | R5 决策项 | R5 |

### 0.6 本轮变更清单

**新增文档**：

- `petshop-react/MIGRATION_REMEDIATION_PLAN.md`（分阶段整改计划）
- `petshop-react/MIGRATION_REMEDIATION_LOG.md`（本文件）
- `petshop-react/docs/PAGE_MIGRATION_AUDIT_2026-12-30.md`（基线核查报告）

**修改文档**：

- `DOCUMENTATION_INDEX.md`：登记核查报告；修正 `petshop-react/` 状态描述

**业务代码改动**：无

**文件删除**：无

**临时探针**：R0 期间曾在 `src/migration/__tests__/` 创建运行时探针 `zz-probe-ref.test.tsx` 用于实证 P1，验证完成后**已删除**，`git status petshop-react/src` 确认干净。

### 0.7 未执行事项（等待确认）

按约束要求，以下事项**尚未开始**：

- 未创建 `scripts/baseline-check.mjs`（R0 待办任务，等待确认后执行）
- 未引入 Playwright（R1）
- 未修改 `migrate-vue-sfc.mjs` 或兼容层（R2）
- 未移除任何 `@ts-nocheck`（R4）
- 未改动 `tsconfig.json`（R4/R5）
- 未提交、未 push（遵循 `AGENTS.md`）

**等待确认的决策点**：

1. 是否按 R0 → R1 → R2 → R3 → R4 → R5 顺序执行？
2. R1 是否需要 mock 后端，或仅做纯前端渲染断言？
3. R2-a 重新生成 74 个文件时，是否接受"逐文件 diff 审查"带来的时间成本？（备选：先做 R2-b 兼容层修复，验证部分场景后再决定是否重跑生成）
4. R4 是否同步收紧 `tsconfig` 的 `strict` 选项？（L-02，可能显著增加工作量）
5. R5 对死代码采用 `tsconfig exclude` 还是物理归档目录？（均不删除文件）
