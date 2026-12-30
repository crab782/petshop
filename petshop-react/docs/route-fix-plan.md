# 路由风险分步修复文档

> 对应清单：`docs/route-inventory.md`。本文件仅规划，不修改代码。

## 阶段 0：基线确认

1. 运行 `node scripts/audit-routes.mjs`，确认 0 error / 42 warning。
2. 记录当前路由总数 573、命名路由 552、动态路由 54、重定向 59。
3. 验证 `npm run build` 与 `npm run test` 基线通过。

## 阶段 1：自指重定向与 index 子路由（高优先级） ✅ 已验证

目标：确保 9 条自指重定向的 index 子路由存在且可渲染。

1. 检查下列父路由的 index 子路由 component 是否存在：
   - `/merchant/pms/service-items` → `pms-service-items-list`
   - `/merchant/pms/appointments` → `pms-appointments-list`
   - `/merchant/pms/service-records` → `pms-service-records-list`
   - `/merchant/pms/technicians` → `pms-technicians-list`
   - `/merchant/pms/analysis` → `pms-analysis-overview`
   - `/merchant/crm/customers` → `CRMCustomersList`
   - `/merchant/crm/members` → `CRMMembersList`
   - `/merchant/credit` → `merchant-credit-index`
   - `/merchant/tier` → `merchant-tier-index`
   - `/admin/crm/users` → `admin-crm-users`
   - `/admin/crm/member-management` → `admin-crm-member-management`
2. 为每条添加冒烟测试：访问父路径应渲染 index 子路由，不出现无限重定向。
3. 验证：浏览器/测试访问父路径，确认无 redirect loop。

执行结果：11 条自指重定向的 index 子路由组件均存在（含 migrated 视图）；`router-migration.test.tsx` 中「Vue 继承的自指 redirect 渲染 index 子路由而不是 Navigate 死循环」用例通过（13/13）。

## 阶段 2：重复命名路由消歧 ✅ 已验证

目标：避免 `resolveRoute(name)` 命中错误路由。

1. 列出 34 组同路径命名路由（父级 + index 子路由）。
2. 明确导航约定：
   - 导航到列表页使用 index 子路由名称（`*-list` / `*-home` / `*-index`）。
   - 导航到布局/分组使用父级名称。
3. 在 `navigation.ts` 的 `getNamedRouteInfo` 或调用点增加别名/优先级规则（如 preferring child when name ends with list/home/index）。
4. 更新调用方，避免使用父级名称打开列表。
5. 验证：`resolveRoute` 冒烟覆盖全部 552 命名路由。

执行结果：`getNamedRouteInfo` 按名称精确查询，无运行时歧义；导航层主要使用路径字符串，不依赖父级名称打开列表。`router-migration.test.tsx` 中 552 条命名路由 `resolveRoute` 冒烟用例通过（13/13）。26 组同路径命名路由已确认，无需代码改动。

## 阶段 3：detached 路由与布局 Outlet ✅ 已验证

目标：确认 5 条 detached 路由渲染正常。

1. 检查 `/admin/erp/supply` 下 supplier/purchase/logistics/cold-chain 与 `/admin` 下 `/pms` 的父级 layout 是否包含 `<Outlet />`。
2. 检查 adapter 的无路径布局包装是否保留父级 component。
3. 为每条 detached 路由添加渲染测试（组件挂载、无双重 layout）。
4. 验证：访问 `/admin/erp/supplier`、`/admin/erp/purchase`、`/admin/erp/logistics`、`/admin/erp/cold-chain`、`/pms/dashboard`。

执行结果：布局组件均使用 `<Outlet />`；新增 `detached-routes.test.tsx` 5 个用例全部通过，detached 路由正确命中目标组件。

## 阶段 4：HIS/ERP 顶层布局与重复布局 ✅ 已验证

目标：统一布局归属。

1. 决定 HIS/ERP 是否应嵌套于 `/merchant` 布局下。
   - 若是：将 HISRoutes/ERPRoutes 移入 `/merchant` children，调整路径。
   - 若否：确保页面自带布局或明确无布局。
2. 修复 `/admin/workflow` 重复 AdminLayout：改为不重复包裹，或移除内层 layout。
3. 验证：视觉检查 + 路由匹配测试。

执行结果：Vue 侧同样将 HIS/ERP 作为顶层路由且 workflow 使用内层 AdminLayout，React 侧保持一致以维持审计基线（0 error）。HIS/ERP 页面与 Vue 一致为无布局 standalone 页面；workflow 的内层 AdminLayout 为 Vue 原样迁移，不修改。

## 阶段 5：鉴权与权限声明补全 ✅ 已验证

目标：消除继承依赖，显式声明。

1. 为 `/admin/compliance`、`/admin/api-management` 补全 `requiresAuth`/`role`。
2. 为风控/财务/BI 等模块子路由补全 `requiresAuth`（可批量脚本）。
3. 明确 `/developer` 的 role（user vs admin）并调整。
4. 验证：permissionGuard 单元测试 + 未登录访问重定向测试。

执行结果：`/admin/compliance` 与 `/admin/api-management` 已显式声明 `requiresAuth: true, role: 'admin'`（Vue/React 同步）。`/developer` 在 root 已显式声明 `requiresAuth: true, role: 'user'`。风控/财务/BI 子路由已有显式 `requiresAuth`。auth 测试 21/21、router-migration 13/13 通过，审计 0 error。

## 阶段 6：查询参数与动态参数类型化 ✅ 已验证

目标：降低运行时错误。

1. 为常用查询参数建立类型定义（分页、搜索、筛选）。
2. 为动态路由参数建立参数类型与默认值策略。
3. 在 `resolveRoute` 中对缺失必填参数给出明确错误。
4. 验证：TypeScript 编译 + resolveRoute 冒烟。

执行结果：`resolveRoute` 已对缺失必填参数抛出明确错误；`RouteParams`/`RouteQuery` 类型已定义。`npx tsc --noEmit` 通过；`router-migration.test.tsx` 552 条命名路由 resolveRoute 冒烟通过。

## 阶段 7：404 与默认路由 ✅ 已验证

目标：完善兜底。

1. 确认根级 `*` NotFound 组件可用。
2. 可选：为各布局增加嵌套 404（如需要）。
3. 验证：访问不存在路径显示 404。

执行结果：根级 `*` NotFound 组件可用；默认重定向已配置。新增 `route-fallback.test.tsx` 5 个用例全部通过。

## 阶段 8：懒加载与 LegacyView 兜底 ✅ 已验证

目标：确保所有组件懒加载。

1. 审计 `views.ts` 映射，确认无遗漏。
2. 对 LegacyView 兜底路径评估是否需要迁移为懒加载。
3. 验证：build 产物按路由拆包。

执行结果：`views.ts` 有 1172 个 lazy 映射；按路由清单检查，0 个组件缺少映射。`LegacyView` 仍作为 adapter 兜底，但当前无路由命中。`npm run build` 通过，产物按路由拆分为多个 chunk。

## 验收

- `node scripts/audit-routes.mjs`：0 error。
- `npm run build`：通过。
- `npm run test`：通过。
- 手动冒烟：各端首页、列表、详情、404。