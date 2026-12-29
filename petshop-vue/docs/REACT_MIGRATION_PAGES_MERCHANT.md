# 商家端页面迁移清单

> 总览见 [REACT_MIGRATION_PAGES_OVERVIEW.md](./REACT_MIGRATION_PAGES_OVERVIEW.md)。

## 1. 模块概况

**226 个页面、80,305 行**；API 调用 988 处、跳转 255 处、响应式状态 1252 处、Element Plus 页 44 个、ui 组件页 179 个。

**布局与路由**：归属 `MerchantLayout.vue`（`/merchant/*`），`HISRoutes`（`/merchant/his`）与 `ERPRoutes`（`/merchant/erp`）已按整对象挂载并继承 `requiresAuth: true, role: 'merchant'`。布局菜单为硬编码数组（含 HIS/ERP/PMS 子菜单），React 迁移时路径保持完全一致。

**组件依赖**：179 页使用 `ui/` 原子组件，44 页含 `el-*` 标签；`MerchantLayout` 自身 1002 行且引入 45 个 Element Plus 图标组件，需重点改造。

**API 与数据流**：`merchant`(30), `crm`(24), `oa`(18), `pms/technician`(8), `merchant-medical`(7), `staff`(6), `pms/pmsAnalysis`(6), `pms/serviceRecord`(6), `pet`(5), `pms/serviceItem`(5), `merchant/merchant-application`(4), `merchant/pms/appointment`(4)。仅 `merchant/queue` 引用 `useMerchantStore`，其余页面直接调用 API 函数并使用局部 `ref/reactive` 管理数据，无跨页面全局状态；`pms/appointments`、`pms/technicians`、`shop-settings`、`staff/attendance` 等页面含复杂筛选、弹窗与批量操作。

**迁移注意**：
- 商家端 226 页按 7 个业务域分批迁移，先迁页面数少的域验证 UI 选型，再迁店铺运营与交易主链路。
- HIS/ERP 页面内部跳转全部使用 `/merchant/his/*`、`/merchant/erp/*` 绝对路径，与已修复路由一致，可直接替换 `router.push` → `navigate`。
- 18 个 `integration/` 组件（地图、支付、物流等）主要在商家端使用，需与页面同步迁移。

## 2. 按业务域完整页面清单

### 店铺运营与交易

**46 个页面、20,481 行**；API 调用 257 处、跳转 55 处、响应式状态 238 处、Element Plus 页 12 个、ui 组件页 30 个。

主要 API：`merchant`(26), `merchant/merchant-kyc`(4), `merchant/merchant-qualification`(4), `merchantStaff`(3), `merchantPermission`(2), `merchantRole`(2), `merchant/oa/reminder`(1), `auth`(1)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/merchant/Login.vue` | 179 | - | 0/0 | 3 | S | `src/pages/merchant/Login.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/MerchantLayout.vue` | 1002 | merchant, merchant/oa/reminder | 0/13 | 3 | XL | `src/pages/merchant/MerchantLayout.tsx` | Element Plus(13类)→AntD；定时器/轮询→useEffect清理；超大页面建议拆分 |
| `src/views/merchant/Register.vue` | 420 | auth | 3/0 | 3 | M | `src/pages/merchant/Register.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/auction-manage/index.vue` | 726 | - | 0/22 | 0 | XL | `src/pages/merchant/auction-manage/index.tsx` | Element Plus(22类)→AntD |
| `src/views/merchant/categories/index.vue` | 405 | merchant | 6/0 | 0 | M | `src/pages/merchant/categories/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/home/index.vue` | 266 | merchant | 1/0 | 0 | M | `src/pages/merchant/home/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/kyc/index.vue` | 208 | merchant/merchant-kyc | 0/9 | 1 | L | `src/pages/merchant/kyc/index.tsx` | Element Plus(9类)→AntD |
| `src/views/merchant/kyc/legal.vue` | 259 | merchant/merchant-kyc | 0/11 | 2 | M | `src/pages/merchant/kyc/legal.tsx` | Element Plus(11类)→AntD |
| `src/views/merchant/kyc/operator.vue` | 262 | merchant/merchant-kyc | 0/11 | 2 | M | `src/pages/merchant/kyc/operator.tsx` | Element Plus(11类)→AntD |
| `src/views/merchant/kyc/vet.vue` | 302 | merchant/merchant-kyc | 0/11 | 2 | L | `src/pages/merchant/kyc/vet.tsx` | Element Plus(11类)→AntD |
| `src/views/merchant/merchant-home/index.vue` | 260 | merchant | 2/0 | 1 | S | `src/pages/merchant/merchant-home/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/merchant-orders/index.vue` | 637 | merchant | 7/0 | 0 | L | `src/pages/merchant/merchant-orders/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/merchant-product-orders/index.vue` | 837 | merchant | 8/0 | 0 | XL | `src/pages/merchant/merchant-product-orders/index.tsx` | 超大页面建议拆分 |
| `src/views/merchant/merchant-products/index.vue` | 768 | merchant | 8/0 | 2 | XL | `src/pages/merchant/merchant-products/index.tsx` | 多API编排→TanStack Query |
| `src/views/merchant/merchant-reviews/index.vue` | 492 | merchant, request | 7/0 | 0 | M | `src/pages/merchant/merchant-reviews/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/merchant-services/index.vue` | 558 | merchant | 3/0 | 0 | M | `src/pages/merchant/merchant-services/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/product-edit/index.vue` | 915 | merchant | 0/0 | 3 | XL | `src/pages/merchant/product-edit/index.tsx` | :id 参数→useParams；query→useSearchParams；超大页面建议拆分 |
| `src/views/merchant/product-reviews/index.vue` | 0 | - | 0/0 | 0 | S | `src/pages/merchant/product-reviews/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/qualification/detail.vue` | 237 | merchant/merchant-qualification | 0/7 | 3 | L | `src/pages/merchant/qualification/detail.tsx` | Element Plus(7类)→AntD；:id 参数→useParams |
| `src/views/merchant/qualification/index.vue` | 215 | merchant/merchant-qualification | 0/11 | 4 | L | `src/pages/merchant/qualification/index.tsx` | Element Plus(11类)→AntD |
| `src/views/merchant/qualification/review.vue` | 234 | merchant/merchant-qualification | 0/13 | 4 | L | `src/pages/merchant/qualification/review.tsx` | Element Plus(13类)→AntD；query→useSearchParams |
| `src/views/merchant/qualification/upload.vue` | 256 | merchant/merchant-qualification | 0/12 | 3 | L | `src/pages/merchant/qualification/upload.tsx` | Element Plus(12类)→AntD；query→useSearchParams |
| `src/views/merchant/reviews/index.vue` | 567 | merchant | 7/0 | 0 | L | `src/pages/merchant/reviews/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/roles/edit.vue` | 172 | merchantPermission, merchantRole | 2/0 | 1 | M | `src/pages/merchant/roles/edit.tsx` | query→useSearchParams |
| `src/views/merchant/roles/index.vue` | 226 | merchantPermission, merchantRole | 3/0 | 2 | M | `src/pages/merchant/roles/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/service-edit/index.vue` | 412 | merchant | 4/0 | 3 | M | `src/pages/merchant/service-edit/index.tsx` | :id 参数→useParams；query→useSearchParams |
| `src/views/merchant/services/index.vue` | 422 | merchant | 4/0 | 3 | M | `src/pages/merchant/services/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/settings/announcements.vue` | 504 | merchant | 9/0 | 0 | L | `src/pages/merchant/settings/announcements.tsx` | 多API编排→TanStack Query |
| `src/views/merchant/settings/pricing.vue` | 554 | merchant | 10/0 | 0 | L | `src/pages/merchant/settings/pricing.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/settings/promotions.vue` | 733 | merchant | 10/0 | 0 | L | `src/pages/merchant/settings/promotions.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/settings/rules.vue` | 395 | merchant | 7/0 | 0 | M | `src/pages/merchant/settings/rules.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/shop-edit/index.vue` | 345 | merchant | 4/0 | 1 | M | `src/pages/merchant/shop-edit/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/shop-info/index.vue` | 572 | merchant | 7/0 | 1 | M | `src/pages/merchant/shop-info/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/shop-info/qualification.vue` | 483 | merchant | 5/0 | 0 | L | `src/pages/merchant/shop-info/qualification.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/shop-info/status.vue` | 337 | merchant | 5/0 | 0 | M | `src/pages/merchant/shop-info/status.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/shop-settings/index.vue` | 944 | merchant | 7/0 | 0 | XL | `src/pages/merchant/shop-settings/index.tsx` | 定时器/轮询→useEffect清理；超大页面建议拆分 |
| `src/views/merchant/shop-staff/index.vue` | 28 | - | 0/3 | 0 | S | `src/pages/merchant/shop-staff/index.tsx` | Element Plus(3类)→AntD |
| `src/views/merchant/shop-statistics/index.vue` | 39 | - | 0/3 | 0 | S | `src/pages/merchant/shop-statistics/index.tsx` | Element Plus(3类)→AntD |
| `src/views/merchant/staff/attendance.vue` | 939 | merchantAttendance, merchantStaff | 9/0 | 0 | XL | `src/pages/merchant/staff/attendance.tsx` | 超大页面建议拆分；多API编排→TanStack Query |
| `src/views/merchant/staff/detail.vue` | 267 | merchantStaff | 0/0 | 2 | M | `src/pages/merchant/staff/detail.tsx` | query→useSearchParams |
| `src/views/merchant/staff/edit.vue` | 280 | merchant | 4/0 | 3 | M | `src/pages/merchant/staff/edit.tsx` | :id 参数→useParams；query→useSearchParams |
| `src/views/merchant/staff/index.vue` | 407 | merchant | 4/0 | 3 | L | `src/pages/merchant/staff/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/staff/salary.vue` | 894 | merchantSalary, merchantStaff | 8/0 | 0 | XL | `src/pages/merchant/staff/salary.tsx` | 超大页面建议拆分；多API编排→TanStack Query |
| `src/views/merchant/statistics/revenue.vue` | 475 | merchant/stats | 4/0 | 0 | M | `src/pages/merchant/statistics/revenue.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/stats-appointments/index.vue` | 522 | merchant | 3/0 | 0 | L | `src/pages/merchant/stats-appointments/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/stats-revenue/index.vue` | 526 | merchant | 3/0 | 0 | M | `src/pages/merchant/stats-revenue/index.tsx` | 标准CRUD/展示页 |

### HIS 医疗

**32 个页面、6,885 行**；API 调用 70 处、跳转 61 处、响应式状态 95 处、Element Plus 页 9 个、ui 组件页 23 个。

主要 API：`merchant-medical`(7), `pet`(4), `staff`(4), `examination`(2), `hospitalization`(2), `surgery`(2), `prescription`(2), `his`(1)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/merchant/examination/edit.vue` | 407 | examination, pet, staff | 5/0 | 2 | L | `src/pages/merchant/examination/edit.tsx` | :id 参数→useParams |
| `src/views/merchant/examination/index.vue` | 240 | examination | 4/0 | 3 | M | `src/pages/merchant/examination/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/his/examination/detail.vue` | 87 | - | 3/0 | 1 | S | `src/pages/merchant/his/examination/detail.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/his/examination/edit.vue` | 85 | - | 5/0 | 2 | S | `src/pages/merchant/his/examination/edit.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/his/examination/index.vue` | 293 | merchant-medical | 6/0 | 4 | M | `src/pages/merchant/his/examination/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/his/hospitalization/admit.vue` | 63 | - | 0/8 | 1 | M | `src/pages/merchant/his/hospitalization/admit.tsx` | Element Plus(8类)→AntD |
| `src/views/merchant/his/hospitalization/detail.vue` | 54 | - | 0/5 | 1 | M | `src/pages/merchant/his/hospitalization/detail.tsx` | Element Plus(5类)→AntD |
| `src/views/merchant/his/hospitalization/index.vue` | 55 | - | 0/5 | 0 | S | `src/pages/merchant/his/hospitalization/index.tsx` | Element Plus(5类)→AntD |
| `src/views/merchant/his/index.vue` | 276 | his | 3/0 | 6 | M | `src/pages/merchant/his/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/his/medical-record/detail.vue` | 336 | merchant-medical | 3/0 | 2 | M | `src/pages/merchant/his/medical-record/detail.tsx` | :id 参数→useParams |
| `src/views/merchant/his/medical-record/edit.vue` | 431 | merchant-medical | 5/0 | 3 | M | `src/pages/merchant/his/medical-record/edit.tsx` | :id 参数→useParams |
| `src/views/merchant/his/medical-record/index.vue` | 332 | merchant-medical | 5/0 | 3 | M | `src/pages/merchant/his/medical-record/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/his/medicine/edit.vue` | 92 | - | 5/0 | 2 | S | `src/pages/merchant/his/medicine/edit.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/his/medicine/index.vue` | 59 | - | 0/5 | 0 | S | `src/pages/merchant/his/medicine/index.tsx` | Element Plus(5类)→AntD |
| `src/views/merchant/his/medicine/prescription.vue` | 43 | - | 0/4 | 0 | S | `src/pages/merchant/his/medicine/prescription.tsx` | Element Plus(4类)→AntD |
| `src/views/merchant/his/medicine/stock.vue` | 73 | - | 0/5 | 0 | S | `src/pages/merchant/his/medicine/stock.tsx` | Element Plus(5类)→AntD |
| `src/views/merchant/his/operating-room/detail.vue` | 45 | - | 0/5 | 1 | S | `src/pages/merchant/his/operating-room/detail.tsx` | Element Plus(5类)→AntD |
| `src/views/merchant/his/operating-room/index.vue` | 51 | - | 0/5 | 1 | S | `src/pages/merchant/his/operating-room/index.tsx` | Element Plus(5类)→AntD |
| `src/views/merchant/his/operating-room/schedule.vue` | 84 | - | 0/9 | 0 | S | `src/pages/merchant/his/operating-room/schedule.tsx` | Element Plus(9类)→AntD |
| `src/views/merchant/his/treatment/detail.vue` | 95 | - | 3/0 | 1 | S | `src/pages/merchant/his/treatment/detail.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/his/treatment/edit.vue` | 87 | - | 4/0 | 2 | S | `src/pages/merchant/his/treatment/edit.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/his/treatment/index.vue` | 325 | merchant-medical | 6/0 | 3 | M | `src/pages/merchant/his/treatment/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/hospitalization/admit.vue` | 338 | hospitalization, pet, staff | 5/0 | 2 | M | `src/pages/merchant/hospitalization/admit.tsx` | query→useSearchParams |
| `src/views/merchant/hospitalization/index.vue` | 304 | hospitalization | 6/0 | 2 | M | `src/pages/merchant/hospitalization/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/medical-record/detail.vue` | 246 | medical-record | 2/0 | 2 | M | `src/pages/merchant/medical-record/detail.tsx` | :id 参数→useParams |
| `src/views/merchant/medical-record/edit.vue` | 524 | medical, merchant-medical | 3/0 | 5 | L | `src/pages/merchant/medical-record/edit.tsx` | :id 参数→useParams；query→useSearchParams；多API编排→TanStack Query |
| `src/views/merchant/medical-record/index.vue` | 317 | merchant-medical | 2/0 | 3 | M | `src/pages/merchant/medical-record/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/operating-room/index.vue` | 232 | surgery | 4/0 | 2 | M | `src/pages/merchant/operating-room/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/operating-room/schedule.vue` | 413 | pet, staff, surgery | 5/0 | 2 | M | `src/pages/merchant/operating-room/schedule.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/prescription/edit.vue` | 447 | medicine, pet, prescription, staff | 5/0 | 2 | L | `src/pages/merchant/prescription/edit.tsx` | :id 参数→useParams |
| `src/views/merchant/prescription/index.vue` | 234 | prescription | 4/0 | 2 | M | `src/pages/merchant/prescription/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/treatment-order/index.vue` | 217 | treatment | 4/0 | 1 | M | `src/pages/merchant/treatment-order/index.tsx` | 标准CRUD/展示页 |

### ERP 进销存

**35 个页面、16,811 行**；API 调用 127 处、跳转 8 处、响应式状态 277 处、Element Plus 页 1 个、ui 组件页 34 个。

主要 API：`merchant/erp/inventory`(2), `finance`(1)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/merchant/erp/finance/cost.vue` | 526 | - | 8/0 | 0 | L | `src/pages/merchant/erp/finance/cost.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/finance/expense.vue` | 560 | - | 8/0 | 0 | L | `src/pages/merchant/erp/finance/expense.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/finance/index.vue` | 418 | - | 4/0 | 0 | M | `src/pages/merchant/erp/finance/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/finance/invoice.vue` | 589 | - | 9/0 | 0 | L | `src/pages/merchant/erp/finance/invoice.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/finance/profit.vue` | 480 | - | 4/0 | 0 | M | `src/pages/merchant/erp/finance/profit.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/finance/reconciliation.vue` | 533 | - | 9/0 | 0 | L | `src/pages/merchant/erp/finance/reconciliation.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/finance/reports.vue` | 285 | finance | 4/0 | 0 | M | `src/pages/merchant/erp/finance/reports.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/inventory/check.vue` | 304 | - | 9/0 | 0 | M | `src/pages/merchant/erp/inventory/check.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/inventory/in-record.vue` | 364 | - | 5/0 | 0 | M | `src/pages/merchant/erp/inventory/in-record.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/inventory/index.vue` | 361 | - | 4/0 | 4 | L | `src/pages/merchant/erp/inventory/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/inventory/ledger.vue` | 328 | merchant/erp/inventory | 5/0 | 0 | M | `src/pages/merchant/erp/inventory/ledger.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/inventory/out-record.vue` | 262 | merchant/erp/inventory | 4/0 | 0 | M | `src/pages/merchant/erp/inventory/out-record.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/inventory/product-list.vue` | 387 | - | 8/0 | 0 | M | `src/pages/merchant/erp/inventory/product-list.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/inventory/report.vue` | 708 | - | 6/0 | 0 | L | `src/pages/merchant/erp/inventory/report.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/inventory/transfer.vue` | 261 | - | 6/0 | 0 | S | `src/pages/merchant/erp/inventory/transfer.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/inventory/warning.vue` | 233 | - | 8/0 | 0 | M | `src/pages/merchant/erp/inventory/warning.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/purchase/check.vue` | 619 | - | 8/0 | 0 | L | `src/pages/merchant/erp/purchase/check.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/purchase/index.vue` | 378 | - | 7/0 | 0 | M | `src/pages/merchant/erp/purchase/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/purchase/order-list.vue` | 681 | - | 6/0 | 0 | L | `src/pages/merchant/erp/purchase/order-list.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/purchase/plan.vue` | 707 | - | 7/0 | 0 | L | `src/pages/merchant/erp/purchase/plan.tsx` | 多API编排→TanStack Query |
| `src/views/merchant/erp/purchase/report.vue` | 551 | - | 4/0 | 0 | L | `src/pages/merchant/erp/purchase/report.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/purchase/supplier-list.vue` | 596 | - | 6/0 | 0 | L | `src/pages/merchant/erp/purchase/supplier-list.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/sales/analysis.vue` | 501 | - | 2/0 | 0 | L | `src/pages/merchant/erp/sales/analysis.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/sales/average-order.vue` | 532 | - | 0/12 | 0 | L | `src/pages/merchant/erp/sales/average-order.tsx` | Element Plus(12类)→AntD；定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/sales/discount.vue` | 627 | - | 6/0 | 0 | L | `src/pages/merchant/erp/sales/discount.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/sales/exception.vue` | 532 | - | 7/0 | 0 | L | `src/pages/merchant/erp/sales/exception.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/sales/index.vue` | 370 | - | 7/0 | 0 | M | `src/pages/merchant/erp/sales/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/sales/ranking.vue` | 316 | - | 3/0 | 0 | M | `src/pages/merchant/erp/sales/ranking.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/sales/statistics.vue` | 430 | - | 4/0 | 0 | M | `src/pages/merchant/erp/sales/statistics.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/erp/warehouse/cold-chain.vue` | 611 | - | 7/0 | 0 | L | `src/pages/merchant/erp/warehouse/cold-chain.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/warehouse/index.vue` | 319 | - | 4/0 | 4 | M | `src/pages/merchant/erp/warehouse/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/warehouse/location.vue` | 509 | - | 6/0 | 0 | M | `src/pages/merchant/erp/warehouse/location.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/warehouse/shelf-list.vue` | 661 | - | 6/0 | 0 | L | `src/pages/merchant/erp/warehouse/shelf-list.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/warehouse/staff.vue` | 628 | - | 6/0 | 0 | L | `src/pages/merchant/erp/warehouse/staff.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/erp/warehouse/warehouse-list.vue` | 644 | - | 6/0 | 0 | L | `src/pages/merchant/erp/warehouse/warehouse-list.tsx` | 标准CRUD/展示页 |

### PMS 服务与排班

**47 个页面、16,809 行**；API 调用 242 处、跳转 30 处、响应式状态 292 处、Element Plus 页 11 个、ui 组件页 36 个。

主要 API：`pms/technician`(8), `pms/pmsAnalysis`(6), `pms/serviceRecord`(6), `pms/serviceItem`(5), `merchant/pms/appointment`(4), `merchant`(3), `staff`(2), `pms/technician-schedule`(2)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/merchant/appointments/allocation.vue` | 244 | merchant/pms/appointment | 3/0 | 0 | M | `src/pages/merchant/appointments/allocation.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/appointments/calendar.vue` | 321 | merchant/pms/appointment | 1/0 | 0 | M | `src/pages/merchant/appointments/calendar.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/appointments/edit.vue` | 373 | appointment, pet, service, staff | 5/0 | 2 | L | `src/pages/merchant/appointments/edit.tsx` | :id 参数→useParams |
| `src/views/merchant/appointments/index.vue` | 774 | merchant/pms/appointment | 5/0 | 4 | XL | `src/pages/merchant/appointments/index.tsx` | 定时器/轮询→useEffect清理；多API编排→TanStack Query |
| `src/views/merchant/appointments/queue.vue` | 289 | merchant/pms/appointment | 5/0 | 0 | M | `src/pages/merchant/appointments/queue.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/merchant-appointments/index.vue` | 722 | merchant | 7/0 | 1 | XL | `src/pages/merchant/merchant-appointments/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms-analysis/index.vue` | 311 | pms/pmsAnalysis | 3/0 | 1 | M | `src/pages/merchant/pms-analysis/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms-analysis/performance.vue` | 277 | pms/pmsAnalysis | 3/0 | 0 | M | `src/pages/merchant/pms-analysis/performance.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms-analysis/popularity.vue` | 280 | pms/pmsAnalysis | 3/0 | 0 | M | `src/pages/merchant/pms-analysis/popularity.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms-analysis/revenue.vue` | 386 | pms/pmsAnalysis | 3/0 | 0 | M | `src/pages/merchant/pms-analysis/revenue.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms-analysis/satisfaction.vue` | 406 | pms/pmsAnalysis | 2/0 | 0 | M | `src/pages/merchant/pms-analysis/satisfaction.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms-analysis/service-volume.vue` | 373 | pms/pmsAnalysis | 3/0 | 0 | M | `src/pages/merchant/pms-analysis/service-volume.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/analysis/index.vue` | 175 | - | 0/4 | 0 | M | `src/pages/merchant/pms/analysis/index.tsx` | Element Plus(4类)→AntD |
| `src/views/merchant/pms/analysis/performance.vue` | 53 | - | 0/5 | 0 | S | `src/pages/merchant/pms/analysis/performance.tsx` | Element Plus(5类)→AntD |
| `src/views/merchant/pms/analysis/popularity.vue` | 51 | - | 0/5 | 0 | S | `src/pages/merchant/pms/analysis/popularity.tsx` | Element Plus(5类)→AntD |
| `src/views/merchant/pms/analysis/revenue.vue` | 50 | - | 0/3 | 0 | S | `src/pages/merchant/pms/analysis/revenue.tsx` | Element Plus(3类)→AntD |
| `src/views/merchant/pms/analysis/satisfaction.vue` | 91 | - | 0/5 | 0 | S | `src/pages/merchant/pms/analysis/satisfaction.tsx` | Element Plus(5类)→AntD |
| `src/views/merchant/pms/analysis/service-volume.vue` | 50 | - | 0/4 | 0 | S | `src/pages/merchant/pms/analysis/service-volume.tsx` | Element Plus(4类)→AntD |
| `src/views/merchant/pms/appointments/allocation.vue` | 144 | - | 0/7 | 0 | M | `src/pages/merchant/pms/appointments/allocation.tsx` | Element Plus(7类)→AntD |
| `src/views/merchant/pms/appointments/calendar.vue` | 118 | - | 0/4 | 0 | M | `src/pages/merchant/pms/appointments/calendar.tsx` | Element Plus(4类)→AntD |
| `src/views/merchant/pms/appointments/edit.vue` | 127 | - | 0/10 | 0 | M | `src/pages/merchant/pms/appointments/edit.tsx` | Element Plus(10类)→AntD；:id 参数→useParams |
| `src/views/merchant/pms/appointments/index.vue` | 236 | - | 0/12 | 0 | M | `src/pages/merchant/pms/appointments/index.tsx` | Element Plus(12类)→AntD |
| `src/views/merchant/pms/appointments/queue.vue` | 112 | - | 0/5 | 0 | M | `src/pages/merchant/pms/appointments/queue.tsx` | Element Plus(5类)→AntD |
| `src/views/merchant/pms/service-exceptions/index.vue` | 680 | pms/serviceRecord | 6/0 | 0 | L | `src/pages/merchant/pms/service-exceptions/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/service-feedback/index.vue` | 479 | pms/serviceRecord | 6/0 | 0 | M | `src/pages/merchant/pms/service-feedback/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/service-items/edit.vue` | 423 | pms/serviceItem | 5/0 | 2 | M | `src/pages/merchant/pms/service-items/edit.tsx` | query→useSearchParams |
| `src/views/merchant/pms/service-items/index.vue` | 552 | pms/serviceItem | 6/0 | 4 | L | `src/pages/merchant/pms/service-items/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/service-package/index.vue` | 477 | pms/serviceItem | 8/0 | 0 | L | `src/pages/merchant/pms/service-package/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/service-process-monitor/index.vue` | 250 | pms/serviceRecord | 6/0 | 0 | M | `src/pages/merchant/pms/service-process-monitor/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/service-process/index.vue` | 440 | pms/serviceItem | 5/0 | 2 | L | `src/pages/merchant/pms/service-process/index.tsx` | query→useSearchParams |
| `src/views/merchant/pms/service-quality/index.vue` | 514 | pms/serviceRecord | 8/0 | 0 | L | `src/pages/merchant/pms/service-quality/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/service-records/detail.vue` | 231 | pms/serviceRecord | 5/0 | 1 | M | `src/pages/merchant/pms/service-records/detail.tsx` | query→useSearchParams |
| `src/views/merchant/pms/service-records/index.vue` | 369 | pms/serviceRecord | 6/0 | 2 | L | `src/pages/merchant/pms/service-records/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/service-standard/index.vue` | 339 | pms/serviceItem | 7/0 | 2 | M | `src/pages/merchant/pms/service-standard/index.tsx` | query→useSearchParams |
| `src/views/merchant/pms/technicians/assessment.vue` | 604 | pms/technician | 7/0 | 0 | L | `src/pages/merchant/pms/technicians/assessment.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/technicians/commission.vue` | 563 | pms/technician | 7/0 | 0 | L | `src/pages/merchant/pms/technicians/commission.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/technicians/edit.vue` | 532 | pms/technician | 5/0 | 2 | L | `src/pages/merchant/pms/technicians/edit.tsx` | query→useSearchParams |
| `src/views/merchant/pms/technicians/index.vue` | 538 | pms/technician | 7/0 | 0 | L | `src/pages/merchant/pms/technicians/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/technicians/leave.vue` | 542 | pms/technician | 8/0 | 0 | L | `src/pages/merchant/pms/technicians/leave.tsx` | 多API编排→TanStack Query |
| `src/views/merchant/pms/technicians/leave/index.vue` | 327 | pms/technician | 8/0 | 0 | M | `src/pages/merchant/pms/technicians/leave/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/technicians/schedule.vue` | 352 | pms/technician | 7/0 | 0 | M | `src/pages/merchant/pms/technicians/schedule.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/pms/technicians/schedule/index.vue` | 681 | pms/technician, pms/technician-schedule | 8/0 | 0 | XL | `src/pages/merchant/pms/technicians/schedule/index.tsx` | 多API编排→TanStack Query |
| `src/views/merchant/pms/technicians/schedule/stats.vue` | 474 | pms/technician-schedule | 4/0 | 1 | L | `src/pages/merchant/pms/technicians/schedule/stats.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/queue/index.vue` | 409 | merchant | 2/0 | 0 | L | `src/pages/merchant/queue/index.tsx` | 定时器/轮询→useEffect清理；Pinia→Zustand |
| `src/views/merchant/schedule/edit.vue` | 280 | schedule, staff | 6/0 | 2 | M | `src/pages/merchant/schedule/edit.tsx` | :id 参数→useParams |
| `src/views/merchant/schedule/index.vue` | 339 | schedule | 4/0 | 3 | L | `src/pages/merchant/schedule/index.tsx` | 多API编排→TanStack Query |
| `src/views/merchant/service-pricing/index.vue` | 451 | merchant | 9/0 | 1 | M | `src/pages/merchant/service-pricing/index.tsx` | query→useSearchParams |

### OA 协同办公

**21 个页面、6,073 行**；API 调用 122 处、跳转 43 处、响应式状态 115 处、Element Plus 页 0 个、ui 组件页 21 个。

主要 API：`oa`(18), `merchant/oa/stats`(2), `merchant/oa/document`(1), `merchant/oa/meeting`(1), `merchant/oa/task`(1)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/merchant/oa/approvals/create.vue` | 208 | oa | 4/0 | 2 | M | `src/pages/merchant/oa/approvals/create.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/oa/approvals/detail.vue` | 201 | oa | 3/0 | 2 | M | `src/pages/merchant/oa/approvals/detail.tsx` | query→useSearchParams |
| `src/views/merchant/oa/approvals/index.vue` | 332 | oa | 6/0 | 3 | M | `src/pages/merchant/oa/approvals/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/oa/approvals/process.vue` | 463 | oa | 7/0 | 0 | L | `src/pages/merchant/oa/approvals/process.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/oa/documents/create.vue` | 206 | oa | 4/0 | 2 | M | `src/pages/merchant/oa/documents/create.tsx` | query→useSearchParams |
| `src/views/merchant/oa/documents/detail.vue` | 181 | oa | 3/0 | 2 | M | `src/pages/merchant/oa/documents/detail.tsx` | query→useSearchParams |
| `src/views/merchant/oa/documents/edit.vue` | 194 | merchant/oa/document | 4/0 | 3 | M | `src/pages/merchant/oa/documents/edit.tsx` | query→useSearchParams |
| `src/views/merchant/oa/documents/index.vue` | 336 | oa | 6/0 | 3 | M | `src/pages/merchant/oa/documents/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/oa/index.vue` | 470 | merchant/oa/stats | 4/0 | 2 | M | `src/pages/merchant/oa/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/oa/materials/detail.vue` | 181 | oa | 3/0 | 2 | M | `src/pages/merchant/oa/materials/detail.tsx` | query→useSearchParams |
| `src/views/merchant/oa/materials/index.vue` | 296 | oa | 5/0 | 2 | M | `src/pages/merchant/oa/materials/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/oa/materials/upload.vue` | 273 | oa | 4/0 | 2 | M | `src/pages/merchant/oa/materials/upload.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/oa/meetings/create.vue` | 208 | oa | 4/0 | 2 | M | `src/pages/merchant/oa/meetings/create.tsx` | query→useSearchParams |
| `src/views/merchant/oa/meetings/detail.vue` | 195 | oa | 4/0 | 2 | M | `src/pages/merchant/oa/meetings/detail.tsx` | query→useSearchParams |
| `src/views/merchant/oa/meetings/index.vue` | 144 | oa | 6/0 | 2 | S | `src/pages/merchant/oa/meetings/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/oa/meetings/minutes.vue` | 335 | merchant/oa/meeting, oa | 7/0 | 1 | M | `src/pages/merchant/oa/meetings/minutes.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/oa/statistics/index.vue` | 769 | merchant/oa/stats | 2/0 | 0 | XL | `src/pages/merchant/oa/statistics/index.tsx` | 多API编排→TanStack Query |
| `src/views/merchant/oa/tasks/create.vue` | 216 | oa | 4/0 | 2 | M | `src/pages/merchant/oa/tasks/create.tsx` | query→useSearchParams |
| `src/views/merchant/oa/tasks/detail.vue` | 241 | oa | 3/0 | 2 | M | `src/pages/merchant/oa/tasks/detail.tsx` | query→useSearchParams |
| `src/views/merchant/oa/tasks/index.vue` | 371 | merchant/oa/task, oa | 5/0 | 4 | L | `src/pages/merchant/oa/tasks/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/oa/tasks/kanban.vue` | 253 | oa | 3/0 | 3 | M | `src/pages/merchant/oa/tasks/kanban.tsx` | 标准CRUD/展示页 |

### CRM 客户与营销

**29 个页面、8,627 行**；API 调用 116 处、跳转 32 处、响应式状态 170 处、Element Plus 页 4 个、ui 组件页 25 个。

主要 API：`crm`(24), `merchant`(1)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/merchant/crm/customers/detail.vue` | 252 | crm | 6/0 | 2 | M | `src/pages/merchant/crm/customers/detail.tsx` | :id 参数→useParams |
| `src/views/merchant/crm/customers/edit.vue` | 156 | crm | 3/0 | 2 | M | `src/pages/merchant/crm/customers/edit.tsx` | :id 参数→useParams；定时器/轮询→useEffect清理 |
| `src/views/merchant/crm/customers/index.vue` | 571 | crm | 6/0 | 3 | L | `src/pages/merchant/crm/customers/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/dashboard/index.vue` | 530 | crm | 3/0 | 0 | L | `src/pages/merchant/crm/dashboard/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/followups/index.vue` | 369 | crm | 6/0 | 0 | M | `src/pages/merchant/crm/followups/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/index.vue` | 402 | crm | 7/0 | 2 | L | `src/pages/merchant/crm/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/crm/levels/index.vue` | 293 | crm | 6/0 | 0 | M | `src/pages/merchant/crm/levels/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/marketing/campaigns/edit.vue` | 232 | crm | 5/0 | 2 | M | `src/pages/merchant/crm/marketing/campaigns/edit.tsx` | query→useSearchParams；定时器/轮询→useEffect清理 |
| `src/views/merchant/crm/marketing/campaigns/index.vue` | 372 | crm | 6/0 | 2 | L | `src/pages/merchant/crm/marketing/campaigns/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/marketing/coupons/edit.vue` | 399 | crm | 6/0 | 3 | L | `src/pages/merchant/crm/marketing/coupons/edit.tsx` | query→useSearchParams；定时器/轮询→useEffect清理 |
| `src/views/merchant/crm/marketing/coupons/index.vue` | 357 | crm | 6/0 | 2 | M | `src/pages/merchant/crm/marketing/coupons/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/marketing/promotions/index.vue` | 913 | merchant | 11/0 | 0 | XL | `src/pages/merchant/crm/marketing/promotions/index.tsx` | 超大页面建议拆分；多API编排→TanStack Query |
| `src/views/merchant/crm/marketing/stats/index.vue` | 581 | crm | 4/0 | 0 | M | `src/pages/merchant/crm/marketing/stats/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/members/detail.vue` | 342 | crm | 6/0 | 3 | M | `src/pages/merchant/crm/members/detail.tsx` | :id 参数→useParams |
| `src/views/merchant/crm/members/expiring.vue` | 440 | crm | 8/0 | 2 | L | `src/pages/merchant/crm/members/expiring.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/merchant/crm/members/index.vue` | 466 | crm | 7/0 | 2 | L | `src/pages/merchant/crm/members/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/points/index.vue` | 394 | crm | 6/0 | 3 | L | `src/pages/merchant/crm/points/index.tsx` | query→useSearchParams；定时器/轮询→useEffect清理 |
| `src/views/merchant/crm/repurchase/analysis/index.vue` | 8 | - | 0/1 | 0 | S | `src/pages/merchant/crm/repurchase/analysis/index.tsx` | Element Plus(1类)→AntD |
| `src/views/merchant/crm/repurchase/index.vue` | 101 | crm | 3/0 | 1 | M | `src/pages/merchant/crm/repurchase/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/repurchase/recommendation/index.vue` | 8 | - | 0/1 | 0 | S | `src/pages/merchant/crm/repurchase/recommendation/index.tsx` | Element Plus(1类)→AntD |
| `src/views/merchant/crm/repurchase/referrals/index.vue` | 84 | crm | 3/0 | 0 | S | `src/pages/merchant/crm/repurchase/referrals/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/repurchase/reminder/index.vue` | 8 | - | 0/1 | 0 | S | `src/pages/merchant/crm/repurchase/reminder/index.tsx` | Element Plus(1类)→AntD |
| `src/views/merchant/crm/repurchase/reminders/index.vue` | 98 | crm | 3/0 | 0 | S | `src/pages/merchant/crm/repurchase/reminders/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/service/complaints/index.vue` | 187 | crm | 3/0 | 0 | S | `src/pages/merchant/crm/service/complaints/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/service/requests/detail.vue` | 196 | crm | 3/0 | 1 | S | `src/pages/merchant/crm/service/requests/detail.tsx` | :id 参数→useParams |
| `src/views/merchant/crm/service/requests/index.vue` | 234 | crm | 3/0 | 1 | S | `src/pages/merchant/crm/service/requests/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/service/satisfaction/index.vue` | 8 | - | 0/1 | 0 | S | `src/pages/merchant/crm/service/satisfaction/index.tsx` | Element Plus(1类)→AntD |
| `src/views/merchant/crm/service/surveys/index.vue` | 413 | crm | 4/0 | 1 | M | `src/pages/merchant/crm/service/surveys/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/crm/tags/index.vue` | 213 | crm | 3/0 | 0 | M | `src/pages/merchant/crm/tags/index.tsx` | 标准CRUD/展示页 |

### 财务、信用与入驻

**16 个页面、4,619 行**；API 调用 54 处、跳转 26 处、响应式状态 65 处、Element Plus 页 7 个、ui 组件页 10 个。

主要 API：`merchant/merchant-application`(4), `merchant-loan`(4), `merchant/merchant-credit`(2), `merchant/merchant-exit`(2), `merchant/merchant-tier`(2), `referral`(1)。

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/merchant/application/chain.vue` | 279 | merchant/merchant-application | 4/0 | 2 | M | `src/pages/merchant/application/chain.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/application/enterprise.vue` | 359 | merchant/merchant-application | 4/0 | 2 | M | `src/pages/merchant/application/enterprise.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/application/index.vue` | 334 | - | 0/10 | 3 | M | `src/pages/merchant/application/index.tsx` | Element Plus(10类)→AntD |
| `src/views/merchant/application/individual.vue` | 255 | merchant/merchant-application | 4/0 | 2 | S | `src/pages/merchant/application/individual.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/application/status.vue` | 488 | merchant/merchant-application | 8/0 | 2 | L | `src/pages/merchant/application/status.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/credit/detail.vue` | 480 | merchant/merchant-credit | 2/4 | 1 | L | `src/pages/merchant/credit/detail.tsx` | Element Plus(4类)→AntD；双UI体系收敛；:id 参数→useParams |
| `src/views/merchant/credit/index.vue` | 308 | merchant/merchant-credit | 0/5 | 1 | L | `src/pages/merchant/credit/index.tsx` | Element Plus(5类)→AntD |
| `src/views/merchant/exit/apply.vue` | 171 | merchant/merchant-exit | 0/14 | 2 | M | `src/pages/merchant/exit/apply.tsx` | Element Plus(14类)→AntD |
| `src/views/merchant/exit/status.vue` | 147 | merchant/merchant-exit | 0/9 | 2 | M | `src/pages/merchant/exit/status.tsx` | Element Plus(9类)→AntD |
| `src/views/merchant/finance/merchant-loan/apply.vue` | 349 | merchant-loan | 6/0 | 2 | M | `src/pages/merchant/finance/merchant-loan/apply.tsx` | query→useSearchParams |
| `src/views/merchant/finance/merchant-loan/loan-detail.vue` | 262 | merchant-loan | 3/0 | 2 | M | `src/pages/merchant/finance/merchant-loan/loan-detail.tsx` | :id 参数→useParams |
| `src/views/merchant/finance/merchant-loan/my-loans.vue` | 476 | merchant-loan | 5/0 | 2 | L | `src/pages/merchant/finance/merchant-loan/my-loans.tsx` | 多API编排→TanStack Query |
| `src/views/merchant/finance/merchant-loan/products.vue` | 237 | merchant-loan | 6/0 | 1 | M | `src/pages/merchant/finance/merchant-loan/products.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/referral/index.vue` | 232 | referral | 4/0 | 2 | M | `src/pages/merchant/referral/index.tsx` | 标准CRUD/展示页 |
| `src/views/merchant/tier/benefits.vue` | 74 | merchant/merchant-tier | 0/7 | 0 | M | `src/pages/merchant/tier/benefits.tsx` | Element Plus(7类)→AntD |
| `src/views/merchant/tier/index.vue` | 168 | merchant/merchant-tier | 0/9 | 0 | M | `src/pages/merchant/tier/index.tsx` | Element Plus(9类)→AntD |

