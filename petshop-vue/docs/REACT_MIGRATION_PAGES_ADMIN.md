# 平台端页面迁移清单

> 总览见 [REACT_MIGRATION_PAGES_OVERVIEW.md](./REACT_MIGRATION_PAGES_OVERVIEW.md)。

## 1. 模块概况

**273 个页面、129,203 行**；API 调用 1593 处、跳转 176 处、响应式状态 2372 处、Element Plus 页 57 个、ui 组件页 219 个。

**布局与路由**：归属 `AdminLayout.vue`（`/admin/*`，承载 285 条路由，覆盖下方 273 个 `.vue` 页面文件），BI 子页额外使用 `src/views/admin/bi/layout/BILayout.vue`（面包屑读取 `route.meta.title` → React `useMatches().handle.title`）。管理员登录由 `permission.ts` 按 `meta.role='admin'` 选择 `useAdminStore` 校验。

**组件依赖**：219 页使用 `ui/` 原子组件，57 页含 `el-*` 标签；`AdminLayout.vue` 含大量 Element Plus 菜单与图标依赖，是布局迁移的最大单体。

**API 与数据流**：`admin/crm`(17), `admin`(14), `platform-operations`(13), `audit`(7), `admin/dataStatistics`(7), `pms/service-control`(7), `admin/oa`(6), `finance`(6), `admin/operationUser`(6), `analytics`(5), `admin/platformSetting`(5), `admin/exception-management`(5), `admin/oa/task`(5), `pms/quality-control`(5)。5 页引用 store（`bi/reports` 3 页、`useAdminStore`/`useBiDashboardStore` 各 1 页），其余页面以局部状态 + 直接 API 调用为主。该端是 Element Plus 使用最密集、页面体量最大的域（28 个 ≥800 行超大页面中的多数集中于此），建议放在最后一批迁移，并优先用 codemod 批量转换 `el-table-column`/`el-form-item`/`el-button`。

**迁移注意**：
- `/admin/operations/*` 的旧版路径已通过 redirect 兼容，React 迁移时保留相同 redirect 目标。
- `src/router/modules/admin-{erp,oa,pms}.ts` 与 `crm.ts` 的 `/admin/crm` 页面均落在此目录，React 路由表可按本节 9 个域重新组织。
- `src/test/erp/permission-route.test.ts` 与 `src/views/admin/bi/__tests__/`（6 个）需随页面一并迁移到 `@testing-library/react`。

## 2. 按业务域完整页面清单

### 平台运营与系统设置

**101 个页面、42,774 行**；API 调用 466 处、跳转 87 处、响应式状态 881 处、Element Plus 页 22 个、ui 组件页 79 个。

主要 API：`admin`(14), `platform-operations`(10), `audit`(7), `admin/oa`(6), `admin/operationUser`(6), `categoryAccessRule`(4), `productCategory`(4), `serviceTemplate`(4)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/admin/AdminLayout.vue` | 725 | - | 3/0 | 2 | L | `src/pages/admin/AdminLayout.tsx` | 标准CRUD/展示页 |
| `src/views/admin/AnalyticsDashboard.vue` | 265 | tracking | 0/8 | 0 | L | `src/pages/admin/AnalyticsDashboard.tsx` | Element Plus(8类)→AntD；定时器/轮询→useEffect清理 |
| `src/views/admin/Login.vue` | 164 | request | 3/0 | 3 | S | `src/pages/admin/Login.tsx` | 标准CRUD/展示页 |
| `src/views/admin/Register.vue` | 324 | auth | 5/0 | 3 | M | `src/pages/admin/Register.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-activities/index.vue` | 518 | admin | 7/0 | 0 | M | `src/pages/admin/admin-activities/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-announcements/index.vue` | 498 | announcement | 7/0 | 0 | L | `src/pages/admin/admin-announcements/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-api-applications/audit.vue` | 178 | open-api/application | 0/12 | 1 | M | `src/pages/admin/admin-api-applications/audit.tsx` | Element Plus(12类)→AntD；query→useSearchParams |
| `src/views/admin/admin-api-applications/index.vue` | 195 | open-api/application | 0/12 | 2 | M | `src/pages/admin/admin-api-applications/index.tsx` | Element Plus(12类)→AntD |
| `src/views/admin/admin-api-permissions/edit.vue` | 163 | open-api/permission | 0/7 | 1 | M | `src/pages/admin/admin-api-permissions/edit.tsx` | Element Plus(7类)→AntD；query→useSearchParams |
| `src/views/admin/admin-api-permissions/index.vue` | 154 | open-api/permission | 0/11 | 2 | M | `src/pages/admin/admin-api-permissions/index.tsx` | Element Plus(11类)→AntD |
| `src/views/admin/admin-audit-alert/index.vue` | 325 | audit | 7/0 | 0 | M | `src/pages/admin/admin-audit-alert/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-audit-api-log/index.vue` | 234 | audit | 7/0 | 0 | S | `src/pages/admin/admin-audit-api-log/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-audit-dashboard/index.vue` | 405 | audit | 5/0 | 1 | L | `src/pages/admin/admin-audit-dashboard/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-audit-ip-blacklist/index.vue` | 254 | audit | 8/0 | 0 | S | `src/pages/admin/admin-audit-ip-blacklist/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-audit-login-log/index.vue` | 237 | audit | 7/0 | 0 | S | `src/pages/admin/admin-audit-login-log/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-audit-operation-log/index.vue` | 313 | audit | 8/0 | 0 | M | `src/pages/admin/admin-audit-operation-log/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-audit-rate-limit/index.vue` | 271 | audit | 8/0 | 0 | S | `src/pages/admin/admin-audit-rate-limit/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-dashboard/index.vue` | 303 | - | 2/0 | 1 | M | `src/pages/admin/admin-dashboard/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-merchants/index.vue` | 774 | admin | 7/0 | 0 | L | `src/pages/admin/admin-merchants/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-products/index.vue` | 491 | admin | 5/0 | 2 | M | `src/pages/admin/admin-products/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-reviews/index.vue` | 451 | admin | 5/0 | 0 | M | `src/pages/admin/admin-reviews/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-sdk-versions/edit.vue` | 149 | open-api/sdk | 0/7 | 1 | M | `src/pages/admin/admin-sdk-versions/edit.tsx` | Element Plus(7类)→AntD；query→useSearchParams |
| `src/views/admin/admin-sdk-versions/index.vue` | 211 | open-api/sdk | 0/11 | 2 | M | `src/pages/admin/admin-sdk-versions/index.tsx` | Element Plus(11类)→AntD |
| `src/views/admin/admin-services/index.vue` | 623 | admin | 8/0 | 1 | L | `src/pages/admin/admin-services/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-system/index.vue` | 537 | - | 4/0 | 0 | M | `src/pages/admin/admin-system/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/admin-tasks/index.vue` | 471 | admin | 6/0 | 0 | M | `src/pages/admin/admin-tasks/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-users/index.vue` | 558 | admin | 6/0 | 1 | M | `src/pages/admin/admin-users/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/admin-webhook-events/detail.vue` | 188 | open-api/webhook | 0/9 | 1 | L | `src/pages/admin/admin-webhook-events/detail.tsx` | Element Plus(9类)→AntD；query→useSearchParams |
| `src/views/admin/admin-webhook-events/index.vue` | 208 | open-api/webhook | 0/13 | 1 | M | `src/pages/admin/admin-webhook-events/index.tsx` | Element Plus(13类)→AntD |
| `src/views/admin/adoption-pets/index.vue` | 537 | adoption | 0/17 | 0 | L | `src/pages/admin/adoption-pets/index.tsx` | Element Plus(17类)→AntD |
| `src/views/admin/announcement-edit/index.vue` | 188 | announcement | 4/0 | 2 | M | `src/pages/admin/announcement-edit/index.tsx` | query→useSearchParams |
| `src/views/admin/appointment-rules/index.vue` | 575 | admin/platformSetting | 10/0 | 0 | L | `src/pages/admin/appointment-rules/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/approval-done/index.vue` | 340 | admin/oa | 7/0 | 0 | M | `src/pages/admin/approval-done/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/approval-process/index.vue` | 615 | admin/oa | 8/0 | 0 | L | `src/pages/admin/approval-process/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/approval-todo/index.vue` | 455 | admin/oa | 8/0 | 0 | M | `src/pages/admin/approval-todo/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/category-access-rules/detail.vue` | 204 | categoryAccessRule | 3/0 | 2 | S | `src/pages/admin/category-access-rules/detail.tsx` | query→useSearchParams |
| `src/views/admin/category-access-rules/edit.vue` | 599 | categoryAccessRule | 8/0 | 2 | L | `src/pages/admin/category-access-rules/edit.tsx` | query→useSearchParams |
| `src/views/admin/category-access-rules/index.vue` | 341 | categoryAccessRule | 6/0 | 5 | M | `src/pages/admin/category-access-rules/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/category-access-rules/validate.vue` | 381 | categoryAccessRule | 6/0 | 0 | M | `src/pages/admin/category-access-rules/validate.tsx` | 标准CRUD/展示页 |
| `src/views/admin/category-config/index.vue` | 742 | - | 0/18 | 0 | XL | `src/pages/admin/category-config/index.tsx` | Element Plus(18类)→AntD |
| `src/views/admin/category-logs/detail.vue` | 240 | categoryLog | 4/0 | 1 | M | `src/pages/admin/category-logs/detail.tsx` | query→useSearchParams |
| `src/views/admin/category-logs/index.vue` | 507 | categoryLog | 7/0 | 0 | M | `src/pages/admin/category-logs/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/delivery-method-config/index.vue` | 533 | - | 0/18 | 0 | L | `src/pages/admin/delivery-method-config/index.tsx` | Element Plus(18类)→AntD |
| `src/views/admin/department/index.vue` | 626 | - | 0/17 | 0 | L | `src/pages/admin/department/index.tsx` | Element Plus(17类)→AntD |
| `src/views/admin/distribution/index.vue` | 826 | platform-operations | 8/0 | 0 | XL | `src/pages/admin/distribution/index.tsx` | 超大页面建议拆分；多API编排→TanStack Query |
| `src/views/admin/document/create.vue` | 339 | admin/oa | 7/0 | 2 | M | `src/pages/admin/document/create.tsx` | query→useSearchParams |
| `src/views/admin/document/detail.vue` | 354 | admin/oa | 5/0 | 3 | M | `src/pages/admin/document/detail.tsx` | query→useSearchParams |
| `src/views/admin/document/index.vue` | 645 | admin/oa | 8/0 | 3 | L | `src/pages/admin/document/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/exit/list.vue` | 359 | merchant/merchant-exit | 0/18 | 0 | L | `src/pages/admin/exit/list.tsx` | Element Plus(18类)→AntD |
| `src/views/admin/exit/review.vue` | 266 | merchant/merchant-exit | 0/17 | 0 | M | `src/pages/admin/exit/review.tsx` | Element Plus(17类)→AntD |
| `src/views/admin/flash-sale/index.vue` | 553 | platform-operations | 8/0 | 0 | L | `src/pages/admin/flash-sale/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/group-buying/index.vue` | 554 | platform-operations | 8/0 | 0 | L | `src/pages/admin/group-buying/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/kyc-review.vue` | 276 | merchant/merchant-kyc | 0/17 | 0 | L | `src/pages/admin/kyc-review.tsx` | Element Plus(17类)→AntD |
| `src/views/admin/marketing-activity/index.vue` | 688 | platform-operations | 8/0 | 0 | XL | `src/pages/admin/marketing-activity/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/marketing-channel/index.vue` | 18 | - | 0/1 | 0 | S | `src/pages/admin/marketing-channel/index.tsx` | Element Plus(1类)→AntD |
| `src/views/admin/merchant-audit/index.vue` | 670 | admin | 7/0 | 0 | L | `src/pages/admin/merchant-audit/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/merchant-detail/index.vue` | 291 | admin | 3/0 | 3 | M | `src/pages/admin/merchant-detail/index.tsx` | :id 参数→useParams |
| `src/views/admin/message/template/index.vue` | 530 | admin/message-template | 7/0 | 0 | L | `src/pages/admin/message/template/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/operation-attendance/index.vue` | 358 | admin/operationUser | 7/0 | 0 | M | `src/pages/admin/operation-attendance/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/operation-performance/index.vue` | 518 | admin/operationUser | 8/0 | 0 | L | `src/pages/admin/operation-performance/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/operation-roles/index.vue` | 369 | admin/operationUser | 8/0 | 0 | M | `src/pages/admin/operation-roles/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/operation-salary/index.vue` | 497 | admin/operationUser | 7/0 | 0 | L | `src/pages/admin/operation-salary/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/operation-users/edit.vue` | 331 | admin/operationUser | 6/0 | 2 | M | `src/pages/admin/operation-users/edit.tsx` | query→useSearchParams |
| `src/views/admin/operation-users/index.vue` | 313 | admin/operationUser | 8/0 | 2 | M | `src/pages/admin/operation-users/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/operations/shop-closure/index.vue` | 737 | platform-operations | 8/0 | 0 | L | `src/pages/admin/operations/shop-closure/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/operations/shop-qualification/index.vue` | 824 | platform-operations | 7/0 | 0 | XL | `src/pages/admin/operations/shop-qualification/index.tsx` | 超大页面建议拆分；多API编排→TanStack Query |
| `src/views/admin/pet-type-config/index.vue` | 507 | - | 0/18 | 0 | L | `src/pages/admin/pet-type-config/index.tsx` | Element Plus(18类)→AntD |
| `src/views/admin/pet-type/index.vue` | 620 | - | 0/17 | 0 | L | `src/pages/admin/pet-type/index.tsx` | Element Plus(17类)→AntD |
| `src/views/admin/platform-announcement/index.vue` | 412 | admin/platformInfo | 10/0 | 0 | M | `src/pages/admin/platform-announcement/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/platform-info/index.vue` | 189 | admin/platformInfo | 5/0 | 0 | S | `src/pages/admin/platform-info/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/platform-rule/index.vue` | 241 | admin/platformInfo | 5/0 | 0 | M | `src/pages/admin/platform-rule/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/platform-settings/index.vue` | 393 | admin/platformSetting | 6/0 | 0 | M | `src/pages/admin/platform-settings/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/privacy-config/index.vue` | 515 | platform-operations | 10/0 | 0 | L | `src/pages/admin/privacy-config/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/product-categories/attribute-edit.vue` | 315 | productCategory | 6/0 | 1 | M | `src/pages/admin/product-categories/attribute-edit.tsx` | query→useSearchParams |
| `src/views/admin/product-categories/attributes.vue` | 401 | productCategory | 6/0 | 3 | L | `src/pages/admin/product-categories/attributes.tsx` | query→useSearchParams |
| `src/views/admin/product-categories/edit.vue` | 220 | productCategory | 6/0 | 1 | M | `src/pages/admin/product-categories/edit.tsx` | query→useSearchParams |
| `src/views/admin/product-categories/import.vue` | 297 | - | 4/0 | 2 | M | `src/pages/admin/product-categories/import.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/product-categories/index.vue` | 299 | productCategory | 5/0 | 4 | M | `src/pages/admin/product-categories/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/product-manage/index.vue` | 363 | admin | 7/0 | 0 | M | `src/pages/admin/product-manage/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/promotion-rules/index.vue` | 651 | admin/platformSetting | 10/0 | 0 | L | `src/pages/admin/promotion-rules/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/review-audit/index.vue` | 360 | admin | 6/0 | 0 | M | `src/pages/admin/review-audit/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/roles/index.vue` | 519 | admin | 7/0 | 0 | L | `src/pages/admin/roles/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/satisfaction-survey/index.vue` | 881 | platform-operations | 10/0 | 0 | XL | `src/pages/admin/satisfaction-survey/index.tsx` | 超大页面建议拆分；多API编排→TanStack Query |
| `src/views/admin/service-categories/edit.vue` | 289 | serviceCategory | 5/0 | 2 | M | `src/pages/admin/service-categories/edit.tsx` | query→useSearchParams |
| `src/views/admin/service-categories/import.vue` | 388 | serviceCategory | 3/0 | 2 | M | `src/pages/admin/service-categories/import.tsx` | 标准CRUD/展示页 |
| `src/views/admin/service-categories/index.vue` | 190 | serviceCategory | 3/0 | 4 | M | `src/pages/admin/service-categories/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/service-categories/tree.vue` | 315 | - | 1/0 | 0 | M | `src/pages/admin/service-categories/tree.tsx` | 标准CRUD/展示页 |
| `src/views/admin/service-category/index.vue` | 977 | - | 0/21 | 0 | XL | `src/pages/admin/service-category/index.tsx` | Element Plus(21类)→AntD；超大页面建议拆分 |
| `src/views/admin/service-dispute/index.vue` | 783 | platform-operations | 9/0 | 0 | XL | `src/pages/admin/service-dispute/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/service-templates/detail.vue` | 495 | serviceTemplate | 4/0 | 4 | L | `src/pages/admin/service-templates/detail.tsx` | query→useSearchParams；多API编排→TanStack Query |
| `src/views/admin/service-templates/edit.vue` | 407 | serviceTemplate | 6/0 | 2 | M | `src/pages/admin/service-templates/edit.tsx` | query→useSearchParams |
| `src/views/admin/service-templates/index.vue` | 479 | serviceTemplate | 6/0 | 0 | M | `src/pages/admin/service-templates/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/service-templates/preview.vue` | 500 | serviceTemplate | 8/0 | 4 | L | `src/pages/admin/service-templates/preview.tsx` | query→useSearchParams |
| `src/views/admin/shop-audit/index.vue` | 440 | admin | 0/15 | 0 | L | `src/pages/admin/shop-audit/index.tsx` | Element Plus(15类)→AntD |
| `src/views/admin/technician-qualification/index.vue` | 712 | platform-operations | 9/0 | 0 | XL | `src/pages/admin/technician-qualification/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/tier/statistics.vue` | 225 | merchant/merchant-tier | 0/5 | 0 | M | `src/pages/admin/tier/statistics.tsx` | Element Plus(5类)→AntD |
| `src/views/admin/user-detail/index.vue` | 373 | admin | 4/0 | 1 | M | `src/pages/admin/user-detail/index.tsx` | :id 参数→useParams |
| `src/views/admin/workflow/definitions/index.vue` | 347 | workflow | 7/0 | 3 | L | `src/pages/admin/workflow/definitions/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/workflow/designer/index.vue` | 388 | workflow | 6/0 | 1 | L | `src/pages/admin/workflow/designer/index.tsx` | :id 参数→useParams；定时器/轮询→useEffect清理 |
| `src/views/admin/workflow/instances/index.vue` | 407 | workflow | 7/0 | 1 | M | `src/pages/admin/workflow/instances/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/workflow/tasks/index.vue` | 490 | workflow | 6/0 | 0 | M | `src/pages/admin/workflow/tasks/index.tsx` | 标准CRUD/展示页 |

### ERP 平台管理

**23 个页面、9,337 行**；API 调用 104 处、跳转 1 处、响应式状态 240 处、Element Plus 页 0 个、ui 组件页 23 个。

主要 API：`erp/commission-settlement`(1), `erp/deposit-management`(1), `erp/refund-management`(1), `erp/platform-revenue`(1), `erp/financial-statement`(1), `erp/inventory-expiring`(1), `erp/inventory-slow-moving`(1), `erp/inventory-summary`(1)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/admin/erp/finance/commission/index.vue` | 408 | erp/commission-settlement | 6/0 | 0 | M | `src/pages/admin/erp/finance/commission/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/finance/deposit/index.vue` | 256 | erp/deposit-management | 6/0 | 0 | S | `src/pages/admin/erp/finance/deposit/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/finance/refund/index.vue` | 225 | erp/refund-management | 5/0 | 0 | S | `src/pages/admin/erp/finance/refund/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/finance/revenue/index.vue` | 294 | erp/platform-revenue | 4/0 | 0 | M | `src/pages/admin/erp/finance/revenue/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/finance/statement/index.vue` | 262 | erp/financial-statement | 6/0 | 0 | S | `src/pages/admin/erp/finance/statement/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/inventory/expiring/index.vue` | 209 | erp/inventory-expiring | 4/0 | 0 | S | `src/pages/admin/erp/inventory/expiring/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/inventory/slow-moving/index.vue` | 257 | erp/inventory-slow-moving | 5/0 | 0 | S | `src/pages/admin/erp/inventory/slow-moving/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/inventory/summary/index.vue` | 269 | erp/inventory-summary | 6/0 | 0 | M | `src/pages/admin/erp/inventory/summary/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/inventory/transfer/index.vue` | 184 | erp/inventory-transfer | 4/0 | 0 | S | `src/pages/admin/erp/inventory/transfer/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/inventory/warning/index.vue` | 220 | erp/inventory-warning | 4/0 | 0 | S | `src/pages/admin/erp/inventory/warning/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/product/audit/index.vue` | 532 | erp/product-audit | 6/0 | 0 | L | `src/pages/admin/erp/product/audit/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/product/category/index.vue` | 509 | admin/erp/productCategory | 9/0 | 1 | L | `src/pages/admin/erp/product/category/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/erp/product/price/index.vue` | 488 | erp/product-price | 6/0 | 0 | L | `src/pages/admin/erp/product/price/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/product/quality/index.vue` | 498 | erp/product-quality | 6/0 | 0 | L | `src/pages/admin/erp/product/quality/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/shop/audit/index.vue` | 627 | erp/shop-audit | 11/0 | 0 | L | `src/pages/admin/erp/shop/audit/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/shop/closure/index.vue` | 659 | erp/shop-closure | 8/0 | 0 | L | `src/pages/admin/erp/shop/closure/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/shop/level/index.vue` | 609 | erp/shop-level | 8/0 | 0 | L | `src/pages/admin/erp/shop/level/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/erp/shop/qualification/index.vue` | 496 | erp/shop-qualification | 8/0 | 0 | M | `src/pages/admin/erp/shop/qualification/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/shop/violation/index.vue` | 712 | erp/shop-violation | 8/0 | 0 | L | `src/pages/admin/erp/shop/violation/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/supply/cold-chain/index.vue` | 370 | erp/cold-chain | 6/0 | 0 | M | `src/pages/admin/erp/supply/cold-chain/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/supply/logistics/index.vue` | 453 | erp/logistics | 6/0 | 0 | M | `src/pages/admin/erp/supply/logistics/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/supply/purchase/index.vue` | 431 | erp/purchase | 6/0 | 0 | M | `src/pages/admin/erp/supply/purchase/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/erp/supply/supplier/index.vue` | 369 | erp/supplier | 6/0 | 0 | M | `src/pages/admin/erp/supply/supplier/index.tsx` | 标准CRUD/展示页 |

### PMS 平台管控

**21 个页面、12,609 行**；API 调用 189 处、跳转 6 处、响应式状态 194 处、Element Plus 页 1 个、ui 组件页 21 个。

主要 API：`pms/service-control`(7), `pms/quality-control`(5), `pms/appointment-control`(4), `pms/operation-project`(2), `pms/project-control`(2), `pms/dashboard`(1)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/admin/pms/appointment/exception/index.vue` | 955 | pms/appointment-control | 8/0 | 0 | XL | `src/pages/admin/pms/appointment/exception/index.tsx` | 超大页面建议拆分；多API编排→TanStack Query |
| `src/views/admin/pms/appointment/monitor/index.vue` | 837 | pms/appointment-control | 3/0 | 0 | XL | `src/pages/admin/pms/appointment/monitor/index.tsx` | 定时器/轮询→useEffect清理；超大页面建议拆分 |
| `src/views/admin/pms/appointment/overview/index.vue` | 550 | pms/appointment-control | 4/0 | 0 | XL | `src/pages/admin/pms/appointment/overview/index.tsx` | 定时器/轮询→useEffect清理；多API编排→TanStack Query |
| `src/views/admin/pms/appointment/resource/index.vue` | 879 | pms/appointment-control | 6/0 | 0 | XL | `src/pages/admin/pms/appointment/resource/index.tsx` | 超大页面建议拆分；多API编排→TanStack Query |
| `src/views/admin/pms/dashboard/index.vue` | 361 | pms/dashboard | 3/0 | 0 | M | `src/pages/admin/pms/dashboard/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/pms/project/edit/index.vue` | 648 | pms/operation-project | 9/0 | 3 | XL | `src/pages/admin/pms/project/edit/index.tsx` | query→useSearchParams；多API编排→TanStack Query |
| `src/views/admin/pms/project/list/index.vue` | 546 | pms/operation-project | 8/0 | 3 | L | `src/pages/admin/pms/project/list/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/pms/project/monitor/index.vue` | 513 | pms/project-control | 8/0 | 0 | L | `src/pages/admin/pms/project/monitor/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/pms/project/statistics/index.vue` | 485 | pms/project-control | 8/0 | 0 | L | `src/pages/admin/pms/project/statistics/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/pms/quality/exception/index.vue` | 856 | pms/quality-control | 2/7 | 0 | XL | `src/pages/admin/pms/quality/exception/index.tsx` | Element Plus(7类)→AntD；双UI体系收敛；定时器/轮询→useEffect清理 |
| `src/views/admin/pms/quality/review-summary/index.vue` | 488 | pms/quality-control | 8/0 | 0 | L | `src/pages/admin/pms/quality/review-summary/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/pms/quality/score/index.vue` | 496 | pms/quality-control | 8/0 | 0 | L | `src/pages/admin/pms/quality/score/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/pms/quality/standard-optimize/index.vue` | 480 | pms/quality-control | 8/0 | 0 | L | `src/pages/admin/pms/quality/standard-optimize/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/pms/quality/training/index.vue` | 465 | pms/quality-control | 8/0 | 0 | L | `src/pages/admin/pms/quality/training/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/pms/service/audit-list/index.vue` | 467 | pms/service-control | 7/0 | 0 | L | `src/pages/admin/pms/service/audit-list/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/pms/service/category/index.vue` | 538 | pms/service-control | 8/0 | 0 | L | `src/pages/admin/pms/service/category/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/pms/service/price-guide/index.vue` | 682 | pms/service-control | 8/0 | 0 | L | `src/pages/admin/pms/service/price-guide/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/pms/service/quality-monitor/index.vue` | 496 | pms/service-control | 8/0 | 0 | L | `src/pages/admin/pms/service/quality-monitor/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/pms/service/standard/index.vue` | 568 | pms/service-control | 9/0 | 0 | L | `src/pages/admin/pms/service/standard/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/pms/service/suggestion/index.vue` | 660 | pms/service-control | 9/0 | 0 | L | `src/pages/admin/pms/service/suggestion/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/pms/service/violation/index.vue` | 639 | pms/service-control | 9/0 | 0 | L | `src/pages/admin/pms/service/violation/index.tsx` | 标准CRUD/展示页 |

### OA 平台管理

**24 个页面、11,540 行**；API 调用 104 处、跳转 35 处、响应式状态 170 处、Element Plus 页 19 个、ui 组件页 5 个。

主要 API：`admin/oa/task`(5), `admin/oa/document`(3), `admin/oa/material`(3), `admin/oa/meeting`(3)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/admin/oa/approval-done/index.vue` | 226 | - | 0/12 | 0 | M | `src/pages/admin/oa/approval-done/index.tsx` | Element Plus(12类)→AntD；定时器/轮询→useEffect清理 |
| `src/views/admin/oa/approval-process/index.vue` | 282 | - | 0/15 | 0 | L | `src/pages/admin/oa/approval-process/index.tsx` | Element Plus(15类)→AntD；定时器/轮询→useEffect清理 |
| `src/views/admin/oa/approval-todo/index.vue` | 253 | - | 0/11 | 0 | L | `src/pages/admin/oa/approval-todo/index.tsx` | Element Plus(11类)→AntD；定时器/轮询→useEffect清理 |
| `src/views/admin/oa/approval/detail.vue` | 603 | - | 0/16 | 1 | L | `src/pages/admin/oa/approval/detail.tsx` | Element Plus(16类)→AntD；:id 参数→useParams |
| `src/views/admin/oa/approval/index.vue` | 566 | - | 7/0 | 1 | M | `src/pages/admin/oa/approval/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/oa/approval/process.vue` | 782 | - | 0/21 | 1 | XL | `src/pages/admin/oa/approval/process.tsx` | Element Plus(21类)→AntD |
| `src/views/admin/oa/document/detail.vue` | 534 | admin/oa/document | 0/13 | 2 | XL | `src/pages/admin/oa/document/detail.tsx` | Element Plus(13类)→AntD；:id 参数→useParams |
| `src/views/admin/oa/document/edit.vue` | 676 | admin/oa/document | 0/20 | 2 | XL | `src/pages/admin/oa/document/edit.tsx` | Element Plus(20类)→AntD；:id 参数→useParams |
| `src/views/admin/oa/document/index.vue` | 403 | admin/oa/document | 0/15 | 3 | L | `src/pages/admin/oa/document/index.tsx` | Element Plus(15类)→AntD |
| `src/views/admin/oa/index.vue` | 314 | - | 0/5 | 1 | M | `src/pages/admin/oa/index.tsx` | Element Plus(5类)→AntD |
| `src/views/admin/oa/material-category/index.vue` | 162 | - | 0/7 | 0 | M | `src/pages/admin/oa/material-category/index.tsx` | Element Plus(7类)→AntD；定时器/轮询→useEffect清理 |
| `src/views/admin/oa/material/detail.vue` | 597 | admin/oa/material | 0/14 | 3 | XL | `src/pages/admin/oa/material/detail.tsx` | Element Plus(14类)→AntD；:id 参数→useParams |
| `src/views/admin/oa/material/index.vue` | 562 | admin/oa/material | 0/19 | 3 | XL | `src/pages/admin/oa/material/index.tsx` | Element Plus(19类)→AntD |
| `src/views/admin/oa/material/upload.vue` | 735 | admin/oa/material | 0/18 | 2 | XL | `src/pages/admin/oa/material/upload.tsx` | Element Plus(18类)→AntD |
| `src/views/admin/oa/meeting-room/index.vue` | 182 | - | 0/10 | 0 | M | `src/pages/admin/oa/meeting-room/index.tsx` | Element Plus(10类)→AntD；定时器/轮询→useEffect清理 |
| `src/views/admin/oa/meeting/booking.vue` | 615 | admin/oa/meeting | 0/15 | 2 | XL | `src/pages/admin/oa/meeting/booking.tsx` | Element Plus(15类)→AntD |
| `src/views/admin/oa/meeting/create.vue` | 312 | admin/oa/meeting | 6/0 | 2 | M | `src/pages/admin/oa/meeting/create.tsx` | 标准CRUD/展示页 |
| `src/views/admin/oa/meeting/detail.vue` | 626 | admin/oa/meeting | 0/16 | 1 | XL | `src/pages/admin/oa/meeting/detail.tsx` | Element Plus(16类)→AntD；:id 参数→useParams |
| `src/views/admin/oa/meeting/index.vue` | 219 | - | 0/12 | 0 | M | `src/pages/admin/oa/meeting/index.tsx` | Element Plus(12类)→AntD；定时器/轮询→useEffect清理 |
| `src/views/admin/oa/task/create.vue` | 339 | admin/oa/task | 7/0 | 2 | M | `src/pages/admin/oa/task/create.tsx` | 标准CRUD/展示页 |
| `src/views/admin/oa/task/detail.vue` | 900 | admin/oa/task | 0/13 | 2 | XL | `src/pages/admin/oa/task/detail.tsx` | Element Plus(13类)→AntD；query→useSearchParams；超大页面建议拆分 |
| `src/views/admin/oa/task/edit.vue` | 454 | admin/oa/task | 0/14 | 3 | L | `src/pages/admin/oa/task/edit.tsx` | Element Plus(14类)→AntD；query→useSearchParams |
| `src/views/admin/oa/task/index.vue` | 759 | admin/oa/task | 9/0 | 3 | XL | `src/pages/admin/oa/task/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/oa/task/my-tasks.vue` | 439 | admin/oa/task | 8/0 | 1 | L | `src/pages/admin/oa/task/my-tasks.tsx` | 标准CRUD/展示页 |

### CRM 平台管理

**19 个页面、9,638 行**；API 调用 121 处、跳转 8 处、响应式状态 161 处、Element Plus 页 3 个、ui 组件页 16 个。

主要 API：`admin/crm`(17), `admin/crm/customer-service`(2)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/admin/crm/customer-service/agents.vue` | 461 | admin/crm | 8/0 | 0 | M | `src/pages/admin/crm/customer-service/agents.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/customer-service/performance.vue` | 698 | admin/crm/customer-service | 0/8 | 0 | XL | `src/pages/admin/crm/customer-service/performance.tsx` | Element Plus(8类)→AntD；多API编排→TanStack Query |
| `src/views/admin/crm/customer-service/ticket-detail.vue` | 760 | admin/crm/customer-service | 0/19 | 1 | XL | `src/pages/admin/crm/customer-service/ticket-detail.tsx` | Element Plus(19类)→AntD；:id 参数→useParams |
| `src/views/admin/crm/customer-service/tickets.vue` | 502 | admin/crm | 7/0 | 0 | M | `src/pages/admin/crm/customer-service/tickets.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/marketing/analytics.vue` | 300 | admin/crm | 2/0 | 0 | M | `src/pages/admin/crm/marketing/analytics.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/marketing/campaign-edit.vue` | 275 | admin/crm | 5/0 | 2 | M | `src/pages/admin/crm/marketing/campaign-edit.tsx` | :id 参数→useParams |
| `src/views/admin/crm/marketing/campaigns.vue` | 370 | admin/crm | 6/0 | 2 | M | `src/pages/admin/crm/marketing/campaigns.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/marketing/coupons.vue` | 482 | admin/crm | 7/0 | 0 | L | `src/pages/admin/crm/marketing/coupons.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/member-management/complaints.vue` | 474 | admin/crm | 7/0 | 0 | M | `src/pages/admin/crm/member-management/complaints.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/member-management/index.vue` | 544 | admin/crm | 8/0 | 1 | L | `src/pages/admin/crm/member-management/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/member-management/level.vue` | 282 | admin/crm | 6/0 | 0 | M | `src/pages/admin/crm/member-management/level.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/member-management/statistics.vue` | 674 | admin/crm | 0/6 | 0 | XL | `src/pages/admin/crm/member-management/statistics.tsx` | Element Plus(6类)→AntD；Pinia→Zustand |
| `src/views/admin/crm/reputation/incentives.vue` | 469 | admin/crm | 7/0 | 0 | L | `src/pages/admin/crm/reputation/incentives.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/reputation/reviews.vue` | 358 | admin/crm | 7/0 | 0 | M | `src/pages/admin/crm/reputation/reviews.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/reputation/statistics.vue` | 263 | admin/crm | 2/0 | 0 | S | `src/pages/admin/crm/reputation/statistics.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/user-management/churn.vue` | 678 | admin/crm | 8/0 | 0 | L | `src/pages/admin/crm/user-management/churn.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/user-management/detail.vue` | 664 | admin/crm | 5/0 | 1 | XL | `src/pages/admin/crm/user-management/detail.tsx` | :id 参数→useParams；多API编排→TanStack Query |
| `src/views/admin/crm/user-management/index.vue` | 704 | admin/crm | 11/0 | 1 | XL | `src/pages/admin/crm/user-management/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/crm/user-management/risk.vue` | 680 | admin/crm | 8/0 | 0 | L | `src/pages/admin/crm/user-management/risk.tsx` | 标准CRUD/展示页 |

### BI 与数据分析

**44 个页面、21,571 行**；API 调用 339 处、跳转 28 处、响应式状态 349 处、Element Plus 页 8 个、ui 组件页 36 个。

主要 API：`admin/dataStatistics`(7), `analytics`(5), `bi/reports`(4), `bi/alerts`(3), `bi/analysis`(3), `bi/dashboard`(3), `bi/collection`(2), `bi/recommendations`(2)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/admin/analytics/business/index.vue` | 198 | analytics | 3/0 | 0 | M | `src/pages/admin/analytics/business/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/analytics/custom-report/index.vue` | 475 | analytics | 5/0 | 0 | L | `src/pages/admin/analytics/custom-report/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/analytics/dashboard/index.vue` | 328 | analytics | 2/0 | 0 | M | `src/pages/admin/analytics/dashboard/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/analytics/service/index.vue` | 246 | analytics | 2/0 | 0 | M | `src/pages/admin/analytics/service/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/analytics/user/index.vue` | 208 | analytics | 2/0 | 0 | M | `src/pages/admin/analytics/user/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/bi-dashboard/index.vue` | 347 | - | 4/0 | 0 | M | `src/pages/admin/bi-dashboard/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/bi/alert-actions/index.vue` | 528 | - | 6/0 | 0 | L | `src/pages/admin/bi/alert-actions/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/bi/alerts-logs/index.vue` | 466 | bi/alerts | 6/0 | 0 | L | `src/pages/admin/bi/alerts-logs/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/bi/alerts/create/index.vue` | 475 | bi/alerts | 6/0 | 2 | M | `src/pages/admin/bi/alerts/create/index.tsx` | query→useSearchParams |
| `src/views/admin/bi/alerts/index.vue` | 536 | bi/alerts | 5/0 | 3 | L | `src/pages/admin/bi/alerts/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/bi/analysis/index.vue` | 174 | - | 0/7 | 1 | M | `src/pages/admin/bi/analysis/index.tsx` | Element Plus(7类)→AntD |
| `src/views/admin/bi/analysis/marketing/index.vue` | 767 | - | 0/13 | 0 | XL | `src/pages/admin/bi/analysis/marketing/index.tsx` | Element Plus(13类)→AntD；定时器/轮询→useEffect清理 |
| `src/views/admin/bi/analysis/multi-dimension/index.vue` | 525 | - | 6/0 | 0 | L | `src/pages/admin/bi/analysis/multi-dimension/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/bi/analysis/products/index.vue` | 816 | bi/analysis | 6/0 | 0 | XL | `src/pages/admin/bi/analysis/products/index.tsx` | 定时器/轮询→useEffect清理；超大页面建议拆分 |
| `src/views/admin/bi/analysis/shops/index.vue` | 678 | bi/analysis | 0/15 | 0 | XL | `src/pages/admin/bi/analysis/shops/index.tsx` | Element Plus(15类)→AntD；定时器/轮询→useEffect清理 |
| `src/views/admin/bi/analysis/users/index.vue` | 618 | bi/analysis | 0/8 | 0 | XL | `src/pages/admin/bi/analysis/users/index.tsx` | Element Plus(8类)→AntD；定时器/轮询→useEffect清理 |
| `src/views/admin/bi/collection-logs/index.vue` | 405 | bi/collection | 0/19 | 0 | L | `src/pages/admin/bi/collection-logs/index.tsx` | Element Plus(19类)→AntD |
| `src/views/admin/bi/collection/index.vue` | 609 | bi/collection | 7/0 | 0 | XL | `src/pages/admin/bi/collection/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/bi/components/RealtimeChart.vue` | 280 | - | 1/0 | 0 | M | `src/pages/admin/bi/components/RealtimeChart.tsx` | 标准CRUD/展示页 |
| `src/views/admin/bi/components/RealtimeMetricCard.vue` | 82 | - | 2/0 | 0 | S | `src/pages/admin/bi/components/RealtimeMetricCard.tsx` | 标准CRUD/展示页 |
| `src/views/admin/bi/components/RegionHeatmap.vue` | 275 | - | 3/0 | 0 | S | `src/pages/admin/bi/components/RegionHeatmap.tsx` | 标准CRUD/展示页 |
| `src/views/admin/bi/components/RegionSelector.vue` | 335 | - | 2/0 | 0 | M | `src/pages/admin/bi/components/RegionSelector.tsx` | 标准CRUD/展示页 |
| `src/views/admin/bi/components/VirtualScrollDemo.vue` | 175 | - | 3/0 | 0 | M | `src/pages/admin/bi/components/VirtualScrollDemo.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/bi/dashboard/index.vue` | 851 | bi/dashboard | 4/0 | 0 | XL | `src/pages/admin/bi/dashboard/index.tsx` | 定时器/轮询→useEffect清理；超大页面建议拆分；多API编排→TanStack Query |
| `src/views/admin/bi/dashboard/optimized.vue` | 874 | bi/dashboard | 4/0 | 0 | XL | `src/pages/admin/bi/dashboard/optimized.tsx` | 定时器/轮询→useEffect清理；超大页面建议拆分；多API编排→TanStack Query |
| `src/views/admin/bi/layout/BILayout.vue` | 330 | - | 0/13 | 3 | M | `src/pages/admin/bi/layout/BILayout.tsx` | Element Plus(13类)→AntD；Pinia→Zustand |
| `src/views/admin/bi/merchant-weights/index.vue` | 619 | - | 0/18 | 0 | XL | `src/pages/admin/bi/merchant-weights/index.tsx` | Element Plus(18类)→AntD；定时器/轮询→useEffect清理 |
| `src/views/admin/bi/predictions/index.vue` | 811 | bi/predictions | 7/0 | 0 | L | `src/pages/admin/bi/predictions/index.tsx` | 超大页面建议拆分 |
| `src/views/admin/bi/realtime-dashboard/index.vue` | 800 | bi/dashboard | 5/0 | 0 | XL | `src/pages/admin/bi/realtime-dashboard/index.tsx` | 定时器/轮询→useEffect清理；超大页面建议拆分；多API编排→TanStack Query |
| `src/views/admin/bi/recommendations/[id]/index.vue` | 780 | bi/recommendations | 0/17 | 2 | XL | `src/pages/admin/bi/recommendations/[id]/index.tsx` | Element Plus(17类)→AntD；:id 参数→useParams |
| `src/views/admin/bi/recommendations/index.vue` | 516 | bi/recommendations | 7/0 | 1 | L | `src/pages/admin/bi/recommendations/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/bi/region-heatmap/index.vue` | 528 | - | 6/0 | 0 | M | `src/pages/admin/bi/region-heatmap/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/bi/reports/create/index.vue` | 589 | bi/reports | 8/0 | 2 | L | `src/pages/admin/bi/reports/create/index.tsx` | query→useSearchParams |
| `src/views/admin/bi/reports/index.vue` | 421 | bi/reports | 5/0 | 4 | L | `src/pages/admin/bi/reports/index.tsx` | Pinia→Zustand |
| `src/views/admin/bi/reports/scheduled/index.vue` | 476 | bi/reports | 8/0 | 2 | L | `src/pages/admin/bi/reports/scheduled/index.tsx` | query→useSearchParams；Pinia→Zustand |
| `src/views/admin/bi/reports/view/index.vue` | 639 | bi/reports | 8/0 | 1 | XL | `src/pages/admin/bi/reports/view/index.tsx` | query→useSearchParams；定时器/轮询→useEffect清理；Pinia→Zustand |
| `src/views/admin/data-export/index.vue` | 422 | platform-operations | 8/0 | 0 | L | `src/pages/admin/data-export/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/data-statistics/index.vue` | 255 | admin/dataStatistics | 2/0 | 1 | M | `src/pages/admin/data-statistics/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/data-statistics/orders.vue` | 482 | admin/dataStatistics | 6/0 | 1 | XL | `src/pages/admin/data-statistics/orders.tsx` | 多API编排→TanStack Query |
| `src/views/admin/data-statistics/products.vue` | 548 | admin/dataStatistics | 8/0 | 1 | XL | `src/pages/admin/data-statistics/products.tsx` | 多API编排→TanStack Query |
| `src/views/admin/data-statistics/revenue.vue` | 458 | admin/dataStatistics | 5/0 | 1 | XL | `src/pages/admin/data-statistics/revenue.tsx` | 多API编排→TanStack Query |
| `src/views/admin/data-statistics/shops.vue` | 498 | admin/dataStatistics | 8/0 | 1 | L | `src/pages/admin/data-statistics/shops.tsx` | 多API编排→TanStack Query |
| `src/views/admin/data-statistics/users.vue` | 541 | admin/dataStatistics | 6/0 | 1 | XL | `src/pages/admin/data-statistics/users.tsx` | 多API编排→TanStack Query |
| `src/views/admin/data-statistics/warning.vue` | 587 | admin/dataStatistics | 9/0 | 1 | L | `src/pages/admin/data-statistics/warning.tsx` | 多API编排→TanStack Query |

### 风控与异常管理

**27 个页面、15,696 行**；API 调用 192 处、跳转 4 处、响应式状态 255 处、Element Plus 页 0 个、ui 组件页 27 个。

主要 API：`admin/exception-management`(5), `risk/qualification-control`(3), `risk/content-control`(2), `risk/warning-management`(2), `risk/dashboard`(1)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/admin/exception-management/audit/index.vue` | 352 | admin/exception-management | 5/0 | 0 | M | `src/pages/admin/exception-management/audit/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/exception-management/detail/index.vue` | 472 | admin/exception-management | 3/0 | 1 | M | `src/pages/admin/exception-management/detail/index.tsx` | :id 参数→useParams |
| `src/views/admin/exception-management/list/index.vue` | 603 | admin/exception-management | 7/0 | 1 | L | `src/pages/admin/exception-management/list/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/exception-management/rules/index.vue` | 427 | admin/exception-management | 8/0 | 0 | M | `src/pages/admin/exception-management/rules/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/exception-management/statistics/index.vue` | 540 | admin/exception-management | 4/0 | 0 | L | `src/pages/admin/exception-management/statistics/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/risk/content/product-content/index.vue` | 858 | risk/content-control | 8/0 | 1 | XL | `src/pages/admin/risk/content/product-content/index.tsx` | 超大页面建议拆分 |
| `src/views/admin/risk/content/shop-content/index.vue` | 729 | risk/content-control | 8/0 | 1 | L | `src/pages/admin/risk/content/shop-content/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/risk/content/user-content/index.vue` | 538 | - | 6/0 | 0 | L | `src/pages/admin/risk/content/user-content/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/dashboard/index.vue` | 782 | risk/dashboard | 4/0 | 0 | XL | `src/pages/admin/risk/dashboard/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/data/access-monitor/index.vue` | 405 | - | 6/0 | 0 | L | `src/pages/admin/risk/data/access-monitor/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/data/anomaly-detection/index.vue` | 412 | - | 6/0 | 0 | L | `src/pages/admin/risk/data/anomaly-detection/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/data/compliance/index.vue` | 421 | - | 7/0 | 0 | L | `src/pages/admin/risk/data/compliance/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/qualification/expiry-reminder/index.vue` | 771 | risk/qualification-control | 10/0 | 0 | XL | `src/pages/admin/risk/qualification/expiry-reminder/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/risk/qualification/fake-detection/index.vue` | 793 | risk/qualification-control | 9/0 | 0 | XL | `src/pages/admin/risk/qualification/fake-detection/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/risk/qualification/shop/index.vue` | 743 | risk/qualification-control | 9/0 | 0 | L | `src/pages/admin/risk/qualification/shop/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/risk/rule/risk-model/index.vue` | 443 | - | 7/0 | 0 | L | `src/pages/admin/risk/rule/risk-model/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/rule/rule-config/index.vue` | 467 | - | 7/0 | 0 | L | `src/pages/admin/risk/rule/rule-config/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/security/account-security/index.vue` | 608 | - | 8/0 | 0 | L | `src/pages/admin/risk/security/account-security/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/risk/security/attack-detection/index.vue` | 529 | - | 6/0 | 0 | L | `src/pages/admin/risk/security/attack-detection/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/security/payment-security/index.vue` | 535 | - | 6/0 | 0 | L | `src/pages/admin/risk/security/payment-security/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/security/system-security/index.vue` | 526 | - | 6/0 | 0 | L | `src/pages/admin/risk/security/system-security/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/transaction/abnormal-warning/index.vue` | 537 | - | 6/0 | 0 | L | `src/pages/admin/risk/transaction/abnormal-warning/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/transaction/brush-order/index.vue` | 577 | - | 6/0 | 0 | L | `src/pages/admin/risk/transaction/brush-order/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/transaction/false-trade/index.vue` | 577 | - | 6/0 | 0 | L | `src/pages/admin/risk/transaction/false-trade/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/transaction/malicious-order/index.vue` | 578 | - | 6/0 | 0 | L | `src/pages/admin/risk/transaction/malicious-order/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/risk/warning/config/index.vue` | 573 | risk/warning-management | 7/0 | 0 | L | `src/pages/admin/risk/warning/config/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/risk/warning/record/index.vue` | 900 | risk/warning-management | 7/0 | 0 | XL | `src/pages/admin/risk/warning/record/index.tsx` | 超大页面建议拆分；多API编排→TanStack Query |

### 安全审计与合规

**2 个页面、1,523 行**；API 调用 20 处、跳转 0 处、响应式状态 29 处、Element Plus 页 0 个、ui 组件页 2 个。

主要 API：`platform-operations`(2)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/admin/compliance-audit/index.vue` | 737 | platform-operations | 9/0 | 0 | XL | `src/pages/admin/compliance-audit/index.tsx` | 多API编排→TanStack Query |
| `src/views/admin/compliance-policy/index.vue` | 786 | platform-operations | 6/0 | 0 | XL | `src/pages/admin/compliance-policy/index.tsx` | 多API编排→TanStack Query |

### 财务与交易规则

**12 个页面、4,515 行**；API 调用 58 处、跳转 7 处、响应式状态 93 处、Element Plus 页 4 个、ui 组件页 10 个。

主要 API：`finance`(6), `merchant/merchant-credit`(2), `admin/platformSetting`(2)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/admin/credit/adjust.vue` | 353 | merchant/merchant-credit | 5/1 | 1 | L | `src/pages/admin/credit/adjust.tsx` | Element Plus(1类)→AntD；双UI体系收敛；:id 参数→useParams |
| `src/views/admin/credit/statistics.vue` | 287 | merchant/merchant-credit | 1/2 | 0 | M | `src/pages/admin/credit/statistics.tsx` | Element Plus(2类)→AntD；双UI体系收敛 |
| `src/views/admin/finance/claim-audit.vue` | 311 | finance | 7/0 | 0 | M | `src/pages/admin/finance/claim-audit.tsx` | 标准CRUD/展示页 |
| `src/views/admin/finance/installment-plans.vue` | 383 | finance | 7/0 | 0 | M | `src/pages/admin/finance/installment-plans.tsx` | 标准CRUD/展示页 |
| `src/views/admin/finance/insurance-products.vue` | 441 | finance | 7/0 | 0 | M | `src/pages/admin/finance/insurance-products.tsx` | 标准CRUD/展示页 |
| `src/views/admin/finance/loan-audit.vue` | 335 | finance | 7/0 | 0 | M | `src/pages/admin/finance/loan-audit.tsx` | 标准CRUD/展示页 |
| `src/views/admin/finance/merchant-loan-products.vue` | 332 | finance | 7/0 | 0 | M | `src/pages/admin/finance/merchant-loan-products.tsx` | 标准CRUD/展示页 |
| `src/views/admin/finance/overview.vue` | 481 | finance | 3/0 | 6 | XL | `src/pages/admin/finance/overview.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/admin/finance/risk-dashboard.vue` | 18 | - | 0/1 | 0 | S | `src/pages/admin/finance/risk-dashboard.tsx` | Element Plus(1类)→AntD |
| `src/views/admin/pricing-rules/index.vue` | 271 | admin/platformSetting | 9/0 | 0 | M | `src/pages/admin/pricing-rules/index.tsx` | 标准CRUD/展示页 |
| `src/views/admin/trade-mode-config/index.vue` | 628 | - | 0/18 | 0 | L | `src/pages/admin/trade-mode-config/index.tsx` | Element Plus(18类)→AntD |
| `src/views/admin/transaction-rules/index.vue` | 675 | admin/platformSetting | 10/0 | 0 | L | `src/pages/admin/transaction-rules/index.tsx` | 标准CRUD/展示页 |

