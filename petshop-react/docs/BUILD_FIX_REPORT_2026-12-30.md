# petshop-react 构建修复报告（2026-12-30）

> 报告日期：2026-12-30；有效范围：本机（Linux，Node 26）当天验证结果。后续代码演进后以实际构建为准。
> 关联文档：[REACT_MIGRATION_COMPLETION_REPORT.md](./REACT_MIGRATION_COMPLETION_REPORT.md)、[route-fix-plan.md](./route-fix-plan.md)

## 问题现象

在新克隆的仓库中执行 `npm run build` 失败：

```text
[vite:load-fallback] Could not load src/migrated/views/admin/bi/reports/create/index
(imported by src/router/views.ts): ENOENT
```

同时 `npm test` 中 9 个测试文件因同一导入解析失败而无法加载（299/300 通过的表象掩盖了 9 个文件整体未运行）。

## 根因

根目录 `.gitignore` 中的裸 `reports/` 规则会匹配**任意层级**名为 `reports` 的目录。其本意是忽略测试报告输出（`tests/reports/`、`tests-api/reports/`），但把以下源码目录也一并挡在了仓库之外：

- `petshop-react/src/migrated/views/admin/bi/reports/`（4 个生成的 TSX 页面，从未入库）
- `petshop-vue/src/views/admin/bi/reports/`（Vue 侧 4 个 .vue 因先于规则加入而未被波及）

因此「迁移完成报告」中的构建通过结论只在具备本地生成产物的机器上成立；任何新克隆都缺这 4 个文件。

## 修复内容

| 文件 | 变更 |
|---|---|
| 根 `.gitignore` | 裸 `reports/` 收窄为 `/reports/`、`tests/reports/`、`tests-api/reports/`，不再匹配源码目录 |
| `src/migrated/views/admin/bi/reports/{index,create/index,view/index,scheduled/index}.tsx` | 用 `scripts/migrate-vue-sfc.mjs --only "bi/reports"` 从 Vue 源重新生成并补录入库（共 4 个文件，此前被 ignore 吞掉） |
| `src/views/admin/service-templates/edit.tsx` | `getServiceTemplateDetail` / `updateServiceTemplate` 的 id 恢复为字符串透传（对齐 Vue 原版 `route.query.id` 语义，`Number()` 转换导致 `form-pages.test.tsx` 断言失败） |
| `src/router/root.ts` | `path: 'merchant'`、`path: 'orders/detail'` 补尾斜杠，对齐 Vue 路由定义，消除 `audit-routes.mjs` 的 4 个 field-diff error |

修复过程中曾全量运行 `fix-generated-tags.mjs` 等后处理脚本，验证其**不幂等**（对 174 个既有文件产生空行噪音），已回滚；后续如需重跑后处理管线，应仅针对新生成文件。

## 验证结果（2026-12-30）

| 检查 | 结果 |
|---|---|
| `node scripts/audit-routes.mjs` | 0 error / 42 warning（与 route-fix-plan 阶段 0 基线一致，warning 均为 Vue 侧历史遗留标记） |
| `npm run build` | 通过（约 26s，按路由拆包） |
| `npm test` | 33 个测试文件 / 383 项测试全部通过 |

## 遗留事项

1. `npm run typecheck`（`tsc --noEmit`）在 `src/pages/*` 旧 stub 目录、少量早期手写 `src/views/*` 与部分 API 类型上仍有类型债（详见完成报告「已知遗留」），不在路由映射内，不影响构建与运行。
2. `scripts/migrated-view-map.json` 与 `src/router/views.ts` 中对这 4 个 BI 报表页的映射在修复前即存在，本次仅补齐文件，无需改动映射。
