# petshop-vue → petshop-react 页面迁移核查报告

> 报告日期：2026-12-30
> 有效范围：`petshop-vue/src` 与 `petshop-react/src` 的页面、组件、API、路由与测试覆盖核查
> 核查方式：独立脚本比对 + 实际构建/测试/开发服务器验证，不依赖既有报告结论

## 1. 结论摘要

**数量覆盖率确实达到 100%，但"迁移完成"的含义被夸大了。**

页面文件层面 Vue 586 个 `.vue` 与 React 586 个 `.tsx` 严格一一对应，构建、单测、开发服务器均可正常运行。但这 586 个 React 文件是通过 `scripts/migrate-vue-sfc.mjs` **机器转换**产出的，全部依赖 `@/migration/compat` 兼容层模拟 Vue 运行时语义，且**全部 586 个文件都带 `// @ts-nocheck`**，等于关闭了类型检查。

迁移是"路由可达 + 文件齐备"级别的完成，不是"功能等价"级别的完成。核查中发现一个**系统性缺陷**：76 个页面的模板 ref 在转换中丢失，导致图表渲染、表单校验、文件上传三类交互实际不可用。

## 2. 覆盖数量核查（独立验证，全部通过）

### 2.1 页面与组件

| 类别 | Vue 源 | React 目标 | 结论 |
|---|---:|---:|---|
| 业务页面 | 586 | 586（`src/migrated/views`） | 逐路径精确匹配，0 缺失 |
| 公共组件 | 133 | 133（`src/migrated/components`） | 数量一致 |
| API 模块 | 173 | 184 | 覆盖全部 Vue 模块，另有 28 个 React 新增 |

按模块逐目录比对，每个模块都严格 1:1：

| 模块 | Vue | React |
|---|---:|---:|
| admin | 273 | 273 |
| merchant | 226 | 226 |
| user | 52 | 52 |
| developer | 10 | 10 |
| finance | 7 | 7 |
| risk-control | 7 | 7 |
| compliance | 5 | 5 |
| login / forgot-password / home | 4 | 4 |

### 2.2 路由

- Vue 路由表 491 个 `component` 引用（`router/index.ts` + 18 个 modules），React 侧 **491 个，集合完全相同，0 增 0 减**。
- 18 个路由模块文件同名同路径，每个模块的 `path` 集合完全一致。
- `router/views.ts` 共 1172 个懒加载映射，**1172 个 import 目标全部可解析**，0 个悬空。
- 路由表结构从"函数式懒加载"改为"字符串引用 + 集中映射表"，属于等价改造，不是功能削减。

### 2.3 构建与测试（实际执行）

| 验证项 | 结果 |
|---|---|
| `vite build` | 通过，23.11s |
| `vitest run` | 33 文件 / 383 项测试全部通过 |
| 开发服务器 | 正常（端口 5200，HTTP 200，HTML 正确） |
| `tsc --noEmit` | **1 个错误**，位于 `src/router/adapter.tsx:55`，`index: boolean` 不能赋值给 `index: false` |

注意：`tsc` 仅报 1 个错误，是因为 586 个迁移文件全部标注了 `@ts-nocheck`，类型检查被整体绕过，**这个数字不代表类型安全**。

### 2.4 既有文档结论校正

`docs/REACT_MIGRATION_GAP_AUDIT.md` 顶部标注"目前所有剩余页面已完成迁移，最终覆盖率 100%"，该表述在**文件数量**维度成立，但在下文第 3 节的交互等价维度不成立。

## 3. 核查发现的系统性缺陷

### 3.1 模板 ref 全部丢失（76 个页面，功能性缺陷）

Vue 模板中的 `ref="xxxRef"` 在转换为 JSX 时被丢弃，生成的是自闭合空元素，ref 从未被挂载。

实测：Vue 侧含模板 ref 的页面共 76 个，React 侧**丢失 ref 的页面也是 76 个，即 100% 丢失**。

典型证据一，ECharts 图表挂载点（41 个图表页面全部丢失）：

```
Vue:   <div ref="regionChartRef" class="h-72"></div>
React: <div className={"h-72"} />          ← ref 丢失，元素为空
```

`initRegionChart()` 中 `if (!regionChartRef.value) return` 会**永远提前返回**，图表永不渲染。涉及 `admin/bi-dashboard`、`admin/bi/*`、`merchant/pms/technicians/*` 等 41 个页面。

典型证据二，表单校验：

```
Vue:   <el-form ref="formRef" ...>   →  formRef.value.validate(...)
React: <ElForm ...>                  →  formRef.value 恒为 undefined
```

`ElForm` 兼容层实现为纯 `<form>` 标签，不接受 ref 转发，也没有 `validate` 方法。所有依赖 `formRef.value.validate()` 的提交校验（如 `merchant/qualification/upload`、`merchant/oa/*` 各创建页）**静默失效**。

典型证据三，文件上传：

```
Vue:   ref="fileInput"  +  $refs.fileInput?.click()
React: $refs.fileInput?.click()       ← 兼容层从未定义 $refs
```

`$refs` 在 `src/migration/compat/` 中**完全没有实现**，但迁移代码中仍有 4 处直接调用，点击上传区域无任何反应。

### 3.2 类型安全被整体关闭

586/586 个迁移文件首行均为 `// @ts-nocheck`。生成代码里的 Vue 惯用写法（`stats.value?.totalCalls`、`applications.value`、`vSlotHeader`、`model`、`start-placeholder` 等 kebab-case 属性）未经类型校验，任何 Vue→React 语义偏差都不会在编译期暴露。

### 3.3 E2E 测试完全缺失

| 项目 | 单测文件 | E2E 用例 | Playwright |
|---|---:|---:|---|
| petshop-vue | 80 | 44 | 有（`@playwright/test` ^1.59.1） |
| petshop-react | 33 | **0** | **无依赖** |

Vue 侧 44 个 E2E spec（`auth`、`user`、`merchant`、`erp`、`pms`、`crm`、`bi`、`risk`、`oa`、`his` 等）**一个都没有迁移**，React 侧连 Playwright 依赖都未安装。当前 383 项单测中的页面测试仅抽样 30 个生成页面做渲染冒烟，**恰好绕过了上述所有 ref 相关交互**。

### 3.4 三套页面目录并存未收敛

`MIGRATION_PLAN.md` 第 2.2 节明确要求"统一删除 `src/pages/` 与 `src/app/pages/`，内容并入 `views/`"。实际状态：

- `src/pages/`：19 个 `.tsx`，**0 处引用**，完全孤儿
- `src/app/pages/`：25 个 `.tsx`，**0 处引用**，完全孤儿
- `src/views/`：303 个 `.tsx`（不含测试），仅 85 个被路由映射，**218 个孤儿**

路由实际只走 `src/migrated/`（1059 个映射）+ 少量 `src/views/`（108 个）。孤儿目录未清理，与迁移计划的收敛目标相反。

### 3.5 Vue 侧 97 个页面本身就没有路由

Vue 586 个视图中仅 489 个被 Vue 路由引用，**97 个是 Vue 侧的孤儿页面**（如 `views/admin/analytics/*`、`views/admin/document/*`、`views/admin/bi/components/*`）。React 侧把它们一并机械转换了。这部分"迁移"没有对应的线上功能，属于无效工作量。

## 4. 迁移质量定性

生成代码保留了 Vue 的运行时语义，而非转换为惯用 React：

```tsx
// @ts-nocheck
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
    const loading = ref(false)        // Vue ref 语义，非 useState
    return { __jsx: () => (<div>...) }
  })
  return __vm.__jsx()
}
```

`useCompatSetup` 用 cell 订阅 + `useReducer` 手工模拟 Vue 的 `ref`/`computed`/`watch`/生命周期，setup 只在首次渲染执行一次。这套机制能让页面渲染出来，但：

- 不是 React 的数据流模型，后续维护者需要同时理解 Vue 语义和这套兼容层
- 依赖未进入 React 严格模式与并发特性的验证范围
- 兼容层体积可观（`vue-packages` chunk 达 842 KB），且 Element Plus 71 个 `El*` 组件是壳实现

## 5. 建议的后续优先级

按影响面排序，前两项建议在切换生产入口**之前**完成：

1. **修复模板 ref 丢失**（阻塞级）。在 `migrate-vue-sfc.mjs` 中把 `ref="x"` 转为 `ref={xRef}` 并让 `useCompatSetup` 回填；为 `ElForm` 补 `validate` 语义；在兼容层实现 `$refs`。修复后需回归 41 个图表页与全部表单提交页。
2. **补齐 E2E**（阻塞级）。至少迁移 Vue 侧 `auth`、`user`、`merchant`、`erp` 四个核心 spec，并接入 CI。没有 E2E 就无法发现第 1 项这类缺陷。
3. **移除 `@ts-nocheck` 分批偿还类型债**。建议从 `src/migrated/views/user/` 开始，按模块推进。
4. **清理孤儿目录**。删除 `src/pages/`、`src/app/pages/`，并处理 `src/views/` 下 218 个未被引用的文件，避免后续误改死代码。
5. **重新评估 97 个 Vue 孤儿页面**是否需要保留在 React 侧。
6. 切换入口前更新 `docs/PROJECT_MAP.md` 中"React 已完成主体迁移"的表述，注明兼容层依赖与 E2E 缺口。

## 6. 核查命令留档

```bash
# 页面数量比对
find petshop-vue/src/views -name '*.vue' | wc -l                    # 586
find petshop-react/src/migrated/views -name '*.tsx' | wc -l         # 586

# 模板 ref 丢失核查（76/76 全部丢失）
for f in $(grep -rlE 'ref="[a-zA-Z]*[Cc]hart' petshop-vue/src/views --include=*.vue); do
  rf=petshop-react/src/migrated/${f#petshop-vue/src/}; rf=${rf%.vue}.tsx
  grep -qE 'ref=\{[a-zA-Z]*[Cc]hart' "$rf" || echo "LOST: $f"
done

# $refs 未实现但被调用
grep -rn '\$refs' petshop-react/src/migration/compat/   # 无结果
grep -rn '\$refs' petshop-react/src/migrated/views      # 4 处调用

# 构建与测试
cd petshop-react && npx vite build && npx vitest run && npx tsc --noEmit
```
