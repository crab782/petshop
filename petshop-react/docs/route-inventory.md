# 路由清单（React 侧，src/router）

> 生成来源：`src/router/root.ts` + `src/router/modules/*` + `src/router/adapter.tsx` + `src/router/views.ts`。
> 总路由数：573（含 404 通配符与默认重定向）。
> 懒加载：组件路由经 `reactViewMap` 使用 `React.lazy` + `Suspense`；布局分组路由无组件，不懒加载。
> 受保护：基于继承后的 `meta.requiresAuth / role / permission` 判定。
> 查询参数：路由配置未声明固定查询参数；查询参数由导航/页面运行时传入（`resolveRoute(name, params, query)`）。

## 根路径

| # | 路径 | 名称 | 组件 | 父级 | 子路由 | 懒加载 | 重定向 | 受保护 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/` | — | (重定向) | `顶层` | — | — | `/user/home` | 否 (公开) | 默认路由 |

## /about

| # | 路径 | 名称 | 组件 | 父级 | 子路由 | 懒加载 | 重定向 | 受保护 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/about` | about | ../views/AboutView.vue | `顶层` | — | 是 | — | 否 (公开) | — |

## /login

| # | 路径 | 名称 | 组件 | 父级 | 子路由 | 懒加载 | 重定向 | 受保护 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/login` | login | ../views/login/Login.vue | `顶层` | — | 是 | — | 否 (公开) | — |

## /register

| # | 路径 | 名称 | 组件 | 父级 | 子路由 | 懒加载 | 重定向 | 受保护 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/register` | register | ../views/login/Register.vue | `顶层` | — | 是 | — | 否 (公开) | — |

## /forgot-password

| # | 路径 | 名称 | 组件 | 父级 | 子路由 | 懒加载 | 重定向 | 受保护 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/forgot-password` | forgot-password | ../views/forgot-password/index.vue | `顶层` | — | 是 | — | 否 (公开) | — |

## /merchant

| # | 路径 | 名称 | 组件 | 父级 | 子路由 | 懒加载 | 重定向 | 受保护 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/merchant/register` | merchant-register | ../views/merchant/Register.vue | `顶层` | — | 是 | — | 否 (公开) | — |
| 2 | `/merchant/his` | merchant-his | (布局/分组) | `顶层` | (index), medical-record, treatment, examination, operating-room, medicine, hospitalization | — | — | 是 | 分组/布局 (Outlet) |
| 3 | `/merchant/his` | his-home | @/views/merchant/his/index.vue | `/merchant/his` | — | 是 | — | 是 | — |
| 4 | `/merchant/his/medical-record` | his-medical-record | (布局/分组) | `/merchant/his` | (index), edit/:id?, detail/:id | — | — | 是 | 分组/布局 (Outlet) |
| 5 | `/merchant/his/medical-record` | his-medical-record-home | @/views/merchant/his/medical-record/index.vue | `/merchant/his/medical-record` | — | 是 | — | 是 | — |
| 6 | `/merchant/his/medical-record/edit/:id?` | his-medical-record-edit | @/views/merchant/his/medical-record/edit.vue | `/merchant/his/medical-record` | — | 是 | — | 是 | 动态参数: id? |
| 7 | `/merchant/his/medical-record/detail/:id` | his-medical-record-detail | @/views/merchant/his/medical-record/detail.vue | `/merchant/his/medical-record` | — | 是 | — | 是 | 动态参数: id |
| 8 | `/merchant/his/treatment` | his-treatment | (布局/分组) | `/merchant/his` | (index), edit/:id?, detail/:id | — | — | 是 | 分组/布局 (Outlet) |
| 9 | `/merchant/his/treatment` | his-treatment-home | @/views/merchant/his/treatment/index.vue | `/merchant/his/treatment` | — | 是 | — | 是 | — |
| 10 | `/merchant/his/treatment/edit/:id?` | his-treatment-edit | @/views/merchant/his/treatment/edit.vue | `/merchant/his/treatment` | — | 是 | — | 是 | 动态参数: id? |
| 11 | `/merchant/his/treatment/detail/:id` | his-treatment-detail | @/views/merchant/his/treatment/detail.vue | `/merchant/his/treatment` | — | 是 | — | 是 | 动态参数: id |
| 12 | `/merchant/his/examination` | his-examination | (布局/分组) | `/merchant/his` | (index), edit/:id?, detail/:id | — | — | 是 | 分组/布局 (Outlet) |
| 13 | `/merchant/his/examination` | his-examination-home | @/views/merchant/his/examination/index.vue | `/merchant/his/examination` | — | 是 | — | 是 | — |
| 14 | `/merchant/his/examination/edit/:id?` | his-examination-edit | @/views/merchant/his/examination/edit.vue | `/merchant/his/examination` | — | 是 | — | 是 | 动态参数: id? |
| 15 | `/merchant/his/examination/detail/:id` | his-examination-detail | @/views/merchant/his/examination/detail.vue | `/merchant/his/examination` | — | 是 | — | 是 | 动态参数: id |
| 16 | `/merchant/his/operating-room` | his-operating-room | (布局/分组) | `/merchant/his` | (index), schedule/:id?, detail/:id | — | — | 是 | 分组/布局 (Outlet) |
| 17 | `/merchant/his/operating-room` | his-operating-room-home | @/views/merchant/his/operating-room/index.vue | `/merchant/his/operating-room` | — | 是 | — | 是 | — |
| 18 | `/merchant/his/operating-room/schedule/:id?` | his-operating-room-schedule | @/views/merchant/his/operating-room/schedule.vue | `/merchant/his/operating-room` | — | 是 | — | 是 | 动态参数: id? |
| 19 | `/merchant/his/operating-room/detail/:id` | his-operating-room-detail | @/views/merchant/his/operating-room/detail.vue | `/merchant/his/operating-room` | — | 是 | — | 是 | 动态参数: id |
| 20 | `/merchant/his/medicine` | his-medicine | (布局/分组) | `/merchant/his` | (index), edit/:id?, stock, prescription/:id? | — | — | 是 | 分组/布局 (Outlet) |
| 21 | `/merchant/his/medicine` | his-medicine-home | @/views/merchant/his/medicine/index.vue | `/merchant/his/medicine` | — | 是 | — | 是 | — |
| 22 | `/merchant/his/medicine/edit/:id?` | his-medicine-edit | @/views/merchant/his/medicine/edit.vue | `/merchant/his/medicine` | — | 是 | — | 是 | 动态参数: id? |
| 23 | `/merchant/his/medicine/stock` | his-medicine-stock | @/views/merchant/his/medicine/stock.vue | `/merchant/his/medicine` | — | 是 | — | 是 | — |
| 24 | `/merchant/his/medicine/prescription/:id?` | his-medicine-prescription | @/views/merchant/his/medicine/prescription.vue | `/merchant/his/medicine` | — | 是 | — | 是 | 动态参数: id? |
| 25 | `/merchant/his/hospitalization` | his-hospitalization | (布局/分组) | `/merchant/his` | (index), admit/:id?, detail/:id | — | — | 是 | 分组/布局 (Outlet) |
| 26 | `/merchant/his/hospitalization` | his-hospitalization-home | @/views/merchant/his/hospitalization/index.vue | `/merchant/his/hospitalization` | — | 是 | — | 是 | — |
| 27 | `/merchant/his/hospitalization/admit/:id?` | his-hospitalization-admit | @/views/merchant/his/hospitalization/admit.vue | `/merchant/his/hospitalization` | — | 是 | — | 是 | 动态参数: id? |
| 28 | `/merchant/his/hospitalization/detail/:id` | his-hospitalization-detail | @/views/merchant/his/hospitalization/detail.vue | `/merchant/his/hospitalization` | — | 是 | — | 是 | 动态参数: id |
| 29 | `/merchant/erp` | merchant-erp | (重定向) | `顶层` | inventory, purchase, sales, warehouse, finance | — | `/merchant/erp/inventory` | 是 | — |
| 30 | `/merchant/erp/inventory` | erp-inventory | (布局/分组) | `/merchant/erp` | (index), product-list, check, warning, transfer, in-record, out-record, ledger, report | — | — | 是 | 分组/布局 (Outlet) |
| 31 | `/merchant/erp/inventory` | erp-inventory-home | @/views/merchant/erp/inventory/index.vue | `/merchant/erp/inventory` | — | 是 | — | 是 | — |
| 32 | `/merchant/erp/inventory/product-list` | erp-inventory-product-list | @/views/merchant/erp/inventory/product-list.vue | `/merchant/erp/inventory` | — | 是 | — | 是 | — |
| 33 | `/merchant/erp/inventory/check` | erp-inventory-check | @/views/merchant/erp/inventory/check.vue | `/merchant/erp/inventory` | — | 是 | — | 是 | — |
| 34 | `/merchant/erp/inventory/warning` | erp-inventory-warning | @/views/merchant/erp/inventory/warning.vue | `/merchant/erp/inventory` | — | 是 | — | 是 | — |
| 35 | `/merchant/erp/inventory/transfer` | erp-inventory-transfer | @/views/merchant/erp/inventory/transfer.vue | `/merchant/erp/inventory` | — | 是 | — | 是 | — |
| 36 | `/merchant/erp/inventory/in-record` | erp-inventory-in-record | @/views/merchant/erp/inventory/in-record.vue | `/merchant/erp/inventory` | — | 是 | — | 是 | — |
| 37 | `/merchant/erp/inventory/out-record` | erp-inventory-out-record | @/views/merchant/erp/inventory/out-record.vue | `/merchant/erp/inventory` | — | 是 | — | 是 | — |
| 38 | `/merchant/erp/inventory/ledger` | erp-inventory-ledger | @/views/merchant/erp/inventory/ledger.vue | `/merchant/erp/inventory` | — | 是 | — | 是 | — |
| 39 | `/merchant/erp/inventory/report` | erp-inventory-report | @/views/merchant/erp/inventory/report.vue | `/merchant/erp/inventory` | — | 是 | — | 是 | — |
| 40 | `/merchant/erp/purchase` | erp-purchase | (布局/分组) | `/merchant/erp` | (index), supplier-list, order-list, plan, check, report | — | — | 是 | 分组/布局 (Outlet) |
| 41 | `/merchant/erp/purchase` | erp-purchase-home | @/views/merchant/erp/purchase/index.vue | `/merchant/erp/purchase` | — | 是 | — | 是 | — |
| 42 | `/merchant/erp/purchase/supplier-list` | erp-purchase-supplier-list | @/views/merchant/erp/purchase/supplier-list.vue | `/merchant/erp/purchase` | — | 是 | — | 是 | — |
| 43 | `/merchant/erp/purchase/order-list` | erp-purchase-order-list | @/views/merchant/erp/purchase/order-list.vue | `/merchant/erp/purchase` | — | 是 | — | 是 | — |
| 44 | `/merchant/erp/purchase/plan` | erp-purchase-plan | @/views/merchant/erp/purchase/plan.vue | `/merchant/erp/purchase` | — | 是 | — | 是 | — |
| 45 | `/merchant/erp/purchase/check` | erp-purchase-check | @/views/merchant/erp/purchase/check.vue | `/merchant/erp/purchase` | — | 是 | — | 是 | — |
| 46 | `/merchant/erp/purchase/report` | erp-purchase-report | @/views/merchant/erp/purchase/report.vue | `/merchant/erp/purchase` | — | 是 | — | 是 | — |
| 47 | `/merchant/erp/sales` | erp-sales | (布局/分组) | `/merchant/erp` | (index), statistics, analysis, average-order, ranking, discount, exception | — | — | 是 | 分组/布局 (Outlet) |
| 48 | `/merchant/erp/sales` | erp-sales-home | @/views/merchant/erp/sales/index.vue | `/merchant/erp/sales` | — | 是 | — | 是 | — |
| 49 | `/merchant/erp/sales/statistics` | erp-sales-statistics | @/views/merchant/erp/sales/statistics.vue | `/merchant/erp/sales` | — | 是 | — | 是 | — |
| 50 | `/merchant/erp/sales/analysis` | erp-sales-analysis | @/views/merchant/erp/sales/analysis.vue | `/merchant/erp/sales` | — | 是 | — | 是 | — |
| 51 | `/merchant/erp/sales/average-order` | erp-sales-average-order | @/views/merchant/erp/sales/average-order.vue | `/merchant/erp/sales` | — | 是 | — | 是 | — |
| 52 | `/merchant/erp/sales/ranking` | erp-sales-ranking | @/views/merchant/erp/sales/ranking.vue | `/merchant/erp/sales` | — | 是 | — | 是 | — |
| 53 | `/merchant/erp/sales/discount` | erp-sales-discount | @/views/merchant/erp/sales/discount.vue | `/merchant/erp/sales` | — | 是 | — | 是 | — |
| 54 | `/merchant/erp/sales/exception` | erp-sales-exception | @/views/merchant/erp/sales/exception.vue | `/merchant/erp/sales` | — | 是 | — | 是 | — |
| 55 | `/merchant/erp/warehouse` | erp-warehouse | (布局/分组) | `/merchant/erp` | (index), warehouse-list, shelf-list, location, staff, cold-chain | — | — | 是 | 分组/布局 (Outlet) |
| 56 | `/merchant/erp/warehouse` | erp-warehouse-home | @/views/merchant/erp/warehouse/index.vue | `/merchant/erp/warehouse` | — | 是 | — | 是 | — |
| 57 | `/merchant/erp/warehouse/warehouse-list` | erp-warehouse-list | @/views/merchant/erp/warehouse/warehouse-list.vue | `/merchant/erp/warehouse` | — | 是 | — | 是 | — |
| 58 | `/merchant/erp/warehouse/shelf-list` | erp-warehouse-shelf-list | @/views/merchant/erp/warehouse/shelf-list.vue | `/merchant/erp/warehouse` | — | 是 | — | 是 | — |
| 59 | `/merchant/erp/warehouse/location` | erp-warehouse-location | @/views/merchant/erp/warehouse/location.vue | `/merchant/erp/warehouse` | — | 是 | — | 是 | — |
| 60 | `/merchant/erp/warehouse/staff` | erp-warehouse-staff | @/views/merchant/erp/warehouse/staff.vue | `/merchant/erp/warehouse` | — | 是 | — | 是 | — |
| 61 | `/merchant/erp/warehouse/cold-chain` | erp-warehouse-cold-chain | @/views/merchant/erp/warehouse/cold-chain.vue | `/merchant/erp/warehouse` | — | 是 | — | 是 | — |
| 62 | `/merchant/erp/finance` | erp-finance | (布局/分组) | `/merchant/erp` | (index), reconciliation, cost, profit, expense, reports, invoice | — | — | 是 | 分组/布局 (Outlet) |
| 63 | `/merchant/erp/finance` | erp-finance-home | @/views/merchant/erp/finance/index.vue | `/merchant/erp/finance` | — | 是 | — | 是 | — |
| 64 | `/merchant/erp/finance/reconciliation` | erp-finance-reconciliation | @/views/merchant/erp/finance/reconciliation.vue | `/merchant/erp/finance` | — | 是 | — | 是 | — |
| 65 | `/merchant/erp/finance/cost` | erp-finance-cost | @/views/merchant/erp/finance/cost.vue | `/merchant/erp/finance` | — | 是 | — | 是 | — |
| 66 | `/merchant/erp/finance/profit` | erp-finance-profit | @/views/merchant/erp/finance/profit.vue | `/merchant/erp/finance` | — | 是 | — | 是 | — |
| 67 | `/merchant/erp/finance/expense` | erp-finance-expense | @/views/merchant/erp/finance/expense.vue | `/merchant/erp/finance` | — | 是 | — | 是 | — |
| 68 | `/merchant/erp/finance/reports` | erp-finance-reports | @/views/merchant/erp/finance/reports.vue | `/merchant/erp/finance` | — | 是 | — | 是 | — |
| 69 | `/merchant/erp/finance/invoice` | erp-finance-invoice | @/views/merchant/erp/finance/invoice.vue | `/merchant/erp/finance` | — | 是 | — | 是 | — |
| 70 | `/merchant/login` | merchant-login | ../views/merchant/Login.vue | `顶层` | — | 是 | — | 否 (公开) | — |
| 71 | `/merchant` | — | ../views/merchant/MerchantLayout.vue | `顶层` | (index), home, services, services/add, services/edit/:id, orders, products, products/add, products/edit/:id, appointments, product-orders, reviews, categories, shop, shop/edit, application, application/individual, application/enterprise, application/chain, application/status, kyc, stats/appointments, stats/revenue, queue, schedule, schedule/edit/:id?, medical-record, medical-record/edit/:id?, medical-record/detail/:id, examination/new, hospitalization/admit, auctions, /merchant/oa, /merchant/pms, /merchant/crm, finance/merchant-loan, credit, tier, exit | 是 | — | 是 | — |
| 72 | `/merchant` | — | (重定向) | `/merchant` | — | — | `/merchant/home` | 是 | — |
| 73 | `/merchant/home` | merchant-home | ../views/merchant/merchant-home/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 74 | `/merchant/services` | merchant-services | ../views/merchant/merchant-services/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 75 | `/merchant/services/add` | service-add | ../views/merchant/service-edit/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 76 | `/merchant/services/edit/:id` | service-edit | ../views/merchant/service-edit/index.vue | `/merchant` | — | 是 | — | 是 | 动态参数: id |
| 77 | `/merchant/orders` | merchant-orders | ../views/merchant/merchant-orders/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 78 | `/merchant/products` | merchant-products | ../views/merchant/merchant-products/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 79 | `/merchant/products/add` | product-add | ../views/merchant/product-edit/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 80 | `/merchant/products/edit/:id` | product-edit | ../views/merchant/product-edit/index.vue | `/merchant` | — | 是 | — | 是 | 动态参数: id |
| 81 | `/merchant/appointments` | merchant-appointments | ../views/merchant/merchant-appointments/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 82 | `/merchant/product-orders` | merchant-product-orders | ../views/merchant/merchant-product-orders/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 83 | `/merchant/reviews` | merchant-reviews | ../views/merchant/merchant-reviews/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 84 | `/merchant/categories` | merchant-categories | ../views/merchant/categories/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 85 | `/merchant/shop` | merchant-shop | (重定向) | `/merchant` | info, staff, settings, qualification, status, statistics | — | `/merchant/shop/info` | 是 | — |
| 86 | `/merchant/shop/info` | shop-info | ../views/merchant/shop-info/index.vue | `/merchant/shop` | — | 是 | — | 是 | — |
| 87 | `/merchant/shop/staff` | shop-staff | ../views/merchant/shop-staff/index.vue | `/merchant/shop` | — | 是 | — | 是 | — |
| 88 | `/merchant/shop/settings` | shop-settings | ../views/merchant/shop-settings/index.vue | `/merchant/shop` | — | 是 | — | 是 | — |
| 89 | `/merchant/shop/qualification` | shop-qualification | ../views/merchant/shop-info/qualification.vue | `/merchant/shop` | — | 是 | — | 是 | — |
| 90 | `/merchant/shop/status` | shop-status | ../views/merchant/shop-info/status.vue | `/merchant/shop` | — | 是 | — | 是 | — |
| 91 | `/merchant/shop/statistics` | shop-statistics | ../views/merchant/shop-statistics/index.vue | `/merchant/shop` | — | 是 | — | 是 | — |
| 92 | `/merchant/shop/edit` | shop-edit | ../views/merchant/shop-edit/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 93 | `/merchant/application` | merchant-application | ../views/merchant/application/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 94 | `/merchant/application/individual` | merchant-application-individual | ../views/merchant/application/individual.vue | `/merchant` | — | 是 | — | 是 | — |
| 95 | `/merchant/application/enterprise` | merchant-application-enterprise | ../views/merchant/application/enterprise.vue | `/merchant` | — | 是 | — | 是 | — |
| 96 | `/merchant/application/chain` | merchant-application-chain | ../views/merchant/application/chain.vue | `/merchant` | — | 是 | — | 是 | — |
| 97 | `/merchant/application/status` | merchant-application-status | ../views/merchant/application/status.vue | `/merchant` | — | 是 | — | 是 | — |
| 98 | `/merchant/kyc` | merchant-kyc | (重定向) | `/merchant` | index, legal, operator, vet | — | `/merchant/kyc/index` | 是 | — |
| 99 | `/merchant/kyc/index` | merchant-kyc-index | ../views/merchant/kyc/index.vue | `/merchant/kyc` | — | 是 | — | 是 | — |
| 100 | `/merchant/kyc/legal` | merchant-kyc-legal | ../views/merchant/kyc/legal.vue | `/merchant/kyc` | — | 是 | — | 是 | — |
| 101 | `/merchant/kyc/operator` | merchant-kyc-operator | ../views/merchant/kyc/operator.vue | `/merchant/kyc` | — | 是 | — | 是 | — |
| 102 | `/merchant/kyc/vet` | merchant-kyc-vet | ../views/merchant/kyc/vet.vue | `/merchant/kyc` | — | 是 | — | 是 | — |
| 103 | `/merchant/stats/appointments` | stats-appointments | ../views/merchant/stats-appointments/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 104 | `/merchant/stats/revenue` | stats-revenue | ../views/merchant/stats-revenue/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 105 | `/merchant/queue` | MerchantQueue | ../views/merchant/queue/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 106 | `/merchant/schedule` | MerchantSchedule | ../views/merchant/schedule/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 107 | `/merchant/schedule/edit/:id?` | MerchantScheduleEdit | ../views/merchant/schedule/edit.vue | `/merchant` | — | 是 | — | 是 | 动态参数: id? |
| 108 | `/merchant/medical-record` | merchant-medical-record | ../views/merchant/medical-record/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 109 | `/merchant/medical-record/edit/:id?` | merchant-medical-record-edit | ../views/merchant/medical-record/edit.vue | `/merchant` | — | 是 | — | 是 | 动态参数: id? |
| 110 | `/merchant/medical-record/detail/:id` | merchant-medical-record-detail | ../views/merchant/medical-record/detail.vue | `/merchant` | — | 是 | — | 是 | 动态参数: id |
| 111 | `/merchant/examination/new` | — | (重定向) | `/merchant` | — | — | `/merchant/his/examination/edit` | 是 | — |
| 112 | `/merchant/hospitalization/admit` | — | (重定向) | `/merchant` | — | — | `/merchant/his/hospitalization/admit` | 是 | — |
| 113 | `/merchant/auctions` | merchant-auctions | ../views/merchant/auction-manage/index.vue | `/merchant` | — | 是 | — | 是 | — |
| 114 | `/merchant/oa` | MerchantOA | @/views/merchant/oa/index.vue | `/merchant` | approvals, approvals/create, approvals/detail, approvals/process, documents, documents/create, documents/edit, documents/detail, meetings, meetings/create, meetings/detail, meetings/minutes, tasks, materials, tasks/create, tasks/detail, tasks/kanban, statistics | 是 | — | 是 | — |
| 115 | `/merchant/oa/approvals` | OAApprovals | @/views/merchant/oa/approvals/index.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 116 | `/merchant/oa/approvals/create` | OAApprovalCreate | @/views/merchant/oa/approvals/create.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 117 | `/merchant/oa/approvals/detail` | OAApprovalDetail | @/views/merchant/oa/approvals/detail.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 118 | `/merchant/oa/approvals/process` | OAApprovalProcess | @/views/merchant/oa/approvals/process.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 119 | `/merchant/oa/documents` | OADocuments | @/views/merchant/oa/documents/index.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 120 | `/merchant/oa/documents/create` | OADocumentCreate | @/views/merchant/oa/documents/create.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 121 | `/merchant/oa/documents/edit` | OADocumentEdit | @/views/merchant/oa/documents/edit.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 122 | `/merchant/oa/documents/detail` | OADocumentDetail | @/views/merchant/oa/documents/detail.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 123 | `/merchant/oa/meetings` | OAMeetings | @/views/merchant/oa/meetings/index.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 124 | `/merchant/oa/meetings/create` | OAMeetingCreate | @/views/merchant/oa/meetings/create.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 125 | `/merchant/oa/meetings/detail` | OAMeetingDetail | @/views/merchant/oa/meetings/detail.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 126 | `/merchant/oa/meetings/minutes` | OAMeetingMinutes | @/views/merchant/oa/meetings/minutes.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 127 | `/merchant/oa/tasks` | OATasks | @/views/merchant/oa/tasks/index.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 128 | `/merchant/oa/materials` | OAMaterials | @/views/merchant/oa/materials/index.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 129 | `/merchant/oa/tasks/create` | OATaskCreate | @/views/merchant/oa/tasks/create.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 130 | `/merchant/oa/tasks/detail` | OATaskDetail | @/views/merchant/oa/tasks/detail.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 131 | `/merchant/oa/tasks/kanban` | OATaskKanban | @/views/merchant/oa/tasks/kanban.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 132 | `/merchant/oa/statistics` | OAStatistics | @/views/merchant/oa/statistics/index.vue | `/merchant/oa` | — | 是 | — | 是 | — |
| 133 | `/merchant/pms` | MerchantPMS | (重定向) | `/merchant` | service-items, appointments, service-records, technicians, analysis | — | `/merchant/pms/service-items` | 是 | — |
| 134 | `/merchant/pms/service-items` | pms-service-items | (重定向) | `/merchant/pms` | (index), edit, process, standard, package | — | `/merchant/pms/service-items` | 是 | — |
| 135 | `/merchant/pms/service-items` | pms-service-items-list | @/views/merchant/pms/service-items/index.vue | `/merchant/pms/service-items` | — | 是 | — | 是 | — |
| 136 | `/merchant/pms/service-items/edit` | pms-service-items-edit | @/views/merchant/pms/service-items/edit.vue | `/merchant/pms/service-items` | — | 是 | — | 是 | — |
| 137 | `/merchant/pms/service-items/process` | pms-service-process | @/views/merchant/pms/service-process/index.vue | `/merchant/pms/service-items` | — | 是 | — | 是 | — |
| 138 | `/merchant/pms/service-items/standard` | pms-service-standard | @/views/merchant/pms/service-standard/index.vue | `/merchant/pms/service-items` | — | 是 | — | 是 | — |
| 139 | `/merchant/pms/service-items/package` | pms-service-package | @/views/merchant/pms/service-package/index.vue | `/merchant/pms/service-items` | — | 是 | — | 是 | — |
| 140 | `/merchant/pms/appointments` | pms-appointments | (重定向) | `/merchant/pms` | (index), calendar, edit/:id?, queue, allocation | — | `/merchant/pms/appointments` | 是 | — |
| 141 | `/merchant/pms/appointments` | pms-appointments-list | @/views/merchant/pms/appointments/index.vue | `/merchant/pms/appointments` | — | 是 | — | 是 | — |
| 142 | `/merchant/pms/appointments/calendar` | pms-appointments-calendar | @/views/merchant/pms/appointments/calendar.vue | `/merchant/pms/appointments` | — | 是 | — | 是 | — |
| 143 | `/merchant/pms/appointments/edit/:id?` | pms-appointments-edit | @/views/merchant/pms/appointments/edit.vue | `/merchant/pms/appointments` | — | 是 | — | 是 | 动态参数: id? |
| 144 | `/merchant/pms/appointments/queue` | pms-appointments-queue | @/views/merchant/pms/appointments/queue.vue | `/merchant/pms/appointments` | — | 是 | — | 是 | — |
| 145 | `/merchant/pms/appointments/allocation` | pms-appointments-allocation | @/views/merchant/pms/appointments/allocation.vue | `/merchant/pms/appointments` | — | 是 | — | 是 | — |
| 146 | `/merchant/pms/service-records` | pms-service-records | (重定向) | `/merchant/pms` | (index), :id, feedback, quality, exceptions | — | `/merchant/pms/service-records` | 是 | — |
| 147 | `/merchant/pms/service-records` | pms-service-records-list | @/views/merchant/pms/service-records/index.vue | `/merchant/pms/service-records` | — | 是 | — | 是 | — |
| 148 | `/merchant/pms/service-records/:id` | pms-service-records-detail | @/views/merchant/pms/service-records/detail.vue | `/merchant/pms/service-records` | — | 是 | — | 是 | 动态参数: id |
| 149 | `/merchant/pms/service-records/feedback` | pms-service-feedback | @/views/merchant/pms/service-feedback/index.vue | `/merchant/pms/service-records` | — | 是 | — | 是 | — |
| 150 | `/merchant/pms/service-records/quality` | pms-service-quality | @/views/merchant/pms/service-quality/index.vue | `/merchant/pms/service-records` | — | 是 | — | 是 | — |
| 151 | `/merchant/pms/service-records/exceptions` | pms-service-exceptions | @/views/merchant/pms/service-exceptions/index.vue | `/merchant/pms/service-records` | — | 是 | — | 是 | — |
| 152 | `/merchant/pms/technicians` | pms-technicians | (重定向) | `/merchant/pms` | (index), edit, schedule, leave, assessment, commission | — | `/merchant/pms/technicians` | 是 | — |
| 153 | `/merchant/pms/technicians` | pms-technicians-list | @/views/merchant/pms/technicians/index.vue | `/merchant/pms/technicians` | — | 是 | — | 是 | — |
| 154 | `/merchant/pms/technicians/edit` | pms-technicians-edit | @/views/merchant/pms/technicians/edit.vue | `/merchant/pms/technicians` | — | 是 | — | 是 | — |
| 155 | `/merchant/pms/technicians/schedule` | pms-technicians-schedule | @/views/merchant/pms/technicians/schedule.vue | `/merchant/pms/technicians` | — | 是 | — | 是 | — |
| 156 | `/merchant/pms/technicians/leave` | pms-technicians-leave | @/views/merchant/pms/technicians/leave.vue | `/merchant/pms/technicians` | — | 是 | — | 是 | — |
| 157 | `/merchant/pms/technicians/assessment` | pms-technicians-assessment | @/views/merchant/pms/technicians/assessment.vue | `/merchant/pms/technicians` | — | 是 | — | 是 | — |
| 158 | `/merchant/pms/technicians/commission` | pms-technicians-commission | @/views/merchant/pms/technicians/commission.vue | `/merchant/pms/technicians` | — | 是 | — | 是 | — |
| 159 | `/merchant/pms/analysis` | pms-analysis | (重定向) | `/merchant/pms` | (index), service-volume, revenue, satisfaction, performance, popularity | — | `/merchant/pms/analysis` | 是 | — |
| 160 | `/merchant/pms/analysis` | pms-analysis-overview | @/views/merchant/pms/analysis/index.vue | `/merchant/pms/analysis` | — | 是 | — | 是 | — |
| 161 | `/merchant/pms/analysis/service-volume` | pms-analysis-service-volume | @/views/merchant/pms/analysis/service-volume.vue | `/merchant/pms/analysis` | — | 是 | — | 是 | — |
| 162 | `/merchant/pms/analysis/revenue` | pms-analysis-revenue | @/views/merchant/pms/analysis/revenue.vue | `/merchant/pms/analysis` | — | 是 | — | 是 | — |
| 163 | `/merchant/pms/analysis/satisfaction` | pms-analysis-satisfaction | @/views/merchant/pms/analysis/satisfaction.vue | `/merchant/pms/analysis` | — | 是 | — | 是 | — |
| 164 | `/merchant/pms/analysis/performance` | pms-analysis-performance | @/views/merchant/pms/analysis/performance.vue | `/merchant/pms/analysis` | — | 是 | — | 是 | — |
| 165 | `/merchant/pms/analysis/popularity` | pms-analysis-popularity | @/views/merchant/pms/analysis/popularity.vue | `/merchant/pms/analysis` | — | 是 | — | 是 | — |
| 166 | `/merchant/crm` | MerchantCRM | (重定向) | `/merchant` | dashboard, customers, members, levels, points, tags, followups, marketing, service, repurchase | — | `/merchant/crm/dashboard` | 是 | — |
| 167 | `/merchant/crm/dashboard` | CRMDashboard | @/views/merchant/crm/dashboard/index.vue | `/merchant/crm` | — | 是 | — | 是 | — |
| 168 | `/merchant/crm/customers` | CRMCustomers | (重定向) | `/merchant/crm` | (index), detail, edit | — | `/merchant/crm/customers` | 是 | — |
| 169 | `/merchant/crm/customers` | CRMCustomersList | @/views/merchant/crm/customers/index.vue | `/merchant/crm/customers` | — | 是 | — | 是 | — |
| 170 | `/merchant/crm/customers/detail` | CRMCustomerDetail | @/views/merchant/crm/customers/detail.vue | `/merchant/crm/customers` | — | 是 | — | 是 | — |
| 171 | `/merchant/crm/customers/edit` | CRMCustomerEdit | @/views/merchant/crm/customers/edit.vue | `/merchant/crm/customers` | — | 是 | — | 是 | — |
| 172 | `/merchant/crm/members` | CRMMembers | (重定向) | `/merchant/crm` | (index), detail, expiring | — | `/merchant/crm/members` | 是 | — |
| 173 | `/merchant/crm/members` | CRMMembersList | @/views/merchant/crm/members/index.vue | `/merchant/crm/members` | — | 是 | — | 是 | — |
| 174 | `/merchant/crm/members/detail` | CRMMemberDetail | @/views/merchant/crm/members/detail.vue | `/merchant/crm/members` | — | 是 | — | 是 | — |
| 175 | `/merchant/crm/members/expiring` | CRMMembersExpiring | @/views/merchant/crm/members/expiring.vue | `/merchant/crm/members` | — | 是 | — | 是 | — |
| 176 | `/merchant/crm/levels` | CRMLevels | @/views/merchant/crm/levels/index.vue | `/merchant/crm` | — | 是 | — | 是 | — |
| 177 | `/merchant/crm/points` | CRMPoints | @/views/merchant/crm/points/index.vue | `/merchant/crm` | — | 是 | — | 是 | — |
| 178 | `/merchant/crm/tags` | CRMTags | @/views/merchant/crm/tags/index.vue | `/merchant/crm` | — | 是 | — | 是 | — |
| 179 | `/merchant/crm/followups` | CRMFollowups | @/views/merchant/crm/followups/index.vue | `/merchant/crm` | — | 是 | — | 是 | — |
| 180 | `/merchant/crm/marketing` | Marketing | (重定向) | `/merchant/crm` | campaigns, campaigns/edit, coupons, coupons/edit, stats | — | `/merchant/crm/marketing/campaigns` | 是 | — |
| 181 | `/merchant/crm/marketing/campaigns` | MarketingCampaigns | @/views/merchant/crm/marketing/campaigns/index.vue | `/merchant/crm/marketing` | — | 是 | — | 是 | — |
| 182 | `/merchant/crm/marketing/campaigns/edit` | MarketingCampaignEdit | @/views/merchant/crm/marketing/campaigns/edit.vue | `/merchant/crm/marketing` | — | 是 | — | 是 | — |
| 183 | `/merchant/crm/marketing/coupons` | MarketingCoupons | @/views/merchant/crm/marketing/coupons/index.vue | `/merchant/crm/marketing` | — | 是 | — | 是 | — |
| 184 | `/merchant/crm/marketing/coupons/edit` | MarketingCouponEdit | @/views/merchant/crm/marketing/coupons/edit.vue | `/merchant/crm/marketing` | — | 是 | — | 是 | — |
| 185 | `/merchant/crm/marketing/stats` | MarketingStats | @/views/merchant/crm/marketing/stats/index.vue | `/merchant/crm/marketing` | — | 是 | — | 是 | — |
| 186 | `/merchant/crm/service` | CRMService | (重定向) | `/merchant/crm` | requests, requests/:id, satisfaction, complaints | — | `/merchant/crm/service/requests` | 是 | — |
| 187 | `/merchant/crm/service/requests` | CRMServiceRequests | @/views/merchant/crm/service/requests/index.vue | `/merchant/crm/service` | — | 是 | — | 是 | — |
| 188 | `/merchant/crm/service/requests/:id` | CRMServiceRequestDetail | @/views/merchant/crm/service/requests/detail.vue | `/merchant/crm/service` | — | 是 | — | 是 | 动态参数: id |
| 189 | `/merchant/crm/service/satisfaction` | CRMSatisfaction | @/views/merchant/crm/service/satisfaction/index.vue | `/merchant/crm/service` | — | 是 | — | 是 | — |
| 190 | `/merchant/crm/service/complaints` | CRMComplaints | @/views/merchant/crm/service/complaints/index.vue | `/merchant/crm/service` | — | 是 | — | 是 | — |
| 191 | `/merchant/crm/repurchase` | CRMRepurchase | (重定向) | `/merchant/crm` | analysis, reminder, recommendation | — | `/merchant/crm/repurchase/analysis` | 是 | — |
| 192 | `/merchant/crm/repurchase/analysis` | CRMRepurchaseAnalysis | @/views/merchant/crm/repurchase/analysis/index.vue | `/merchant/crm/repurchase` | — | 是 | — | 是 | — |
| 193 | `/merchant/crm/repurchase/reminder` | CRMRepurchaseReminder | @/views/merchant/crm/repurchase/reminder/index.vue | `/merchant/crm/repurchase` | — | 是 | — | 是 | — |
| 194 | `/merchant/crm/repurchase/recommendation` | CRMRepurchaseRecommendation | @/views/merchant/crm/repurchase/recommendation/index.vue | `/merchant/crm/repurchase` | — | 是 | — | 是 | — |
| 195 | `/merchant/finance/merchant-loan` | merchant-loan | (重定向) | `/merchant` | products, apply, my-loans, detail/:id | — | `/merchant/finance/merchant-loan/products` | 是 | — |
| 196 | `/merchant/finance/merchant-loan/products` | merchant-loan-products | ../views/merchant/finance/merchant-loan/products.vue | `/merchant/finance/merchant-loan` | — | 是 | — | 是 | — |
| 197 | `/merchant/finance/merchant-loan/apply` | merchant-loan-apply | ../views/merchant/finance/merchant-loan/apply.vue | `/merchant/finance/merchant-loan` | — | 是 | — | 是 | — |
| 198 | `/merchant/finance/merchant-loan/my-loans` | merchant-loan-my-loans | ../views/merchant/finance/merchant-loan/my-loans.vue | `/merchant/finance/merchant-loan` | — | 是 | — | 是 | — |
| 199 | `/merchant/finance/merchant-loan/detail/:id` | merchant-loan-detail | ../views/merchant/finance/merchant-loan/loan-detail.vue | `/merchant/finance/merchant-loan` | — | 是 | — | 是 | 动态参数: id |
| 200 | `/merchant/credit` | merchant-credit | (重定向) | `/merchant` | (index), detail/:id | — | `/merchant/credit` | 是 | — |
| 201 | `/merchant/credit` | merchant-credit-index | ../views/merchant/credit/index.vue | `/merchant/credit` | — | 是 | — | 是 | — |
| 202 | `/merchant/credit/detail/:id` | merchant-credit-detail | ../views/merchant/credit/detail.vue | `/merchant/credit` | — | 是 | — | 是 | 动态参数: id |
| 203 | `/merchant/tier` | merchant-tier | (重定向) | `/merchant` | (index), benefits | — | `/merchant/tier` | 是 | — |
| 204 | `/merchant/tier` | merchant-tier-index | ../views/merchant/tier/index.vue | `/merchant/tier` | — | 是 | — | 是 | — |
| 205 | `/merchant/tier/benefits` | merchant-tier-benefits | ../views/merchant/tier/benefits.vue | `/merchant/tier` | — | 是 | — | 是 | — |
| 206 | `/merchant/exit` | merchant-exit | (重定向) | `/merchant` | apply, status | — | `/merchant/exit/status` | 是 | — |
| 207 | `/merchant/exit/apply` | merchant-exit-apply | ../views/merchant/exit/apply.vue | `/merchant/exit` | — | 是 | — | 是 | — |
| 208 | `/merchant/exit/status` | merchant-exit-status | ../views/merchant/exit/status.vue | `/merchant/exit` | — | 是 | — | 是 | — |

## /admin

| # | 路径 | 名称 | 组件 | 父级 | 子路由 | 懒加载 | 重定向 | 受保护 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/admin/register` | admin-register | ../views/admin/Register.vue | `顶层` | — | 是 | — | 否 (公开) | — |
| 2 | `/admin/login` | admin-login | ../views/admin/Login.vue | `顶层` | — | 是 | — | 否 (公开) | — |
| 3 | `/admin` | — | ../views/admin/AdminLayout.vue | `顶层` | (index), dashboard, users, users/:id, merchants, merchants/:id, merchants/audit, services, service-categories, service-categories/edit, service-categories/import, products, products/manage, adoption-pets, product-categories, product-categories/attributes, announcements, announcements/edit, announcements/edit/:id, system, system/roles, system/logs, category-logs, category-logs/detail, service-templates, service-templates/edit, service-templates/detail, service-templates/preview, exceptions, reviews, reviews/audit, kyc/review, shop/audit, activities, tasks, crm, risk, category-config, pet-type-config, trade-mode-config, delivery-method-config, /admin/oa, /admin/bi, /admin/erp, /pms, platform/info, data-statistics, exit, category-access-rules, category-access-rules/edit, category-access-rules/validate, category-access-rules/detail, platform/announcement, platform/rule, operation/users, operation/roles, operation/attendance, operation/salary, operation/performance, platform/settings, platform/pricing-rules, platform/promotion-rules, platform/appointment-rules, platform/transaction-rules, /admin/compliance, /admin/audit, operations/qualifications, operations/closures, operations/marketing-channel, operations/group-buying, operations/flash-sale, operations/distribution, operations/privacy-config, operations/compliance-policy, operations/compliance-audit, operations/technician-qualification, operations/service-dispute, operations/shop-qualification, operations/shop-closure, operations/marketing-activity, operations/satisfaction-survey, operations/data-export, credit/statistics, credit/adjust/:id, tier/statistics, finance, finance/collection, /admin/workflow, /admin/api-management | 是 | — | 是 | — |
| 4 | `/admin` | — | (重定向) | `/admin` | — | — | `/admin/dashboard` | 是 | — |
| 5 | `/admin/dashboard` | admin-dashboard | ../views/admin/admin-dashboard/index.vue | `/admin` | — | 是 | — | 是 | — |
| 6 | `/admin/users` | admin-users | ../views/admin/admin-users/index.vue | `/admin` | — | 是 | — | 是 | — |
| 7 | `/admin/users/:id` | admin-user-detail | ../views/admin/user-detail/index.vue | `/admin` | — | 是 | — | 是 | 动态参数: id |
| 8 | `/admin/merchants` | admin-merchants | ../views/admin/admin-merchants/index.vue | `/admin` | — | 是 | — | 是 | — |
| 9 | `/admin/merchants/:id` | merchant-detail | ../views/admin/merchant-detail/index.vue | `/admin` | — | 是 | — | 是 | 动态参数: id |
| 10 | `/admin/merchants/audit` | merchant-audit | ../views/admin/merchant-audit/index.vue | `/admin` | — | 是 | — | 是 | — |
| 11 | `/admin/services` | admin-services | ../views/admin/admin-services/index.vue | `/admin` | — | 是 | — | 是 | — |
| 12 | `/admin/service-categories` | admin-service-categories | ../views/admin/service-categories/index.vue | `/admin` | — | 是 | — | 是 | — |
| 13 | `/admin/service-categories/edit` | admin-service-category-edit | ../views/admin/service-categories/edit.vue | `/admin` | — | 是 | — | 是 | — |
| 14 | `/admin/service-categories/import` | admin-service-category-import | ../views/admin/service-categories/import.vue | `/admin` | — | 是 | — | 是 | — |
| 15 | `/admin/products` | admin-products | ../views/admin/admin-products/index.vue | `/admin` | — | 是 | — | 是 | — |
| 16 | `/admin/products/manage` | product-manage | ../views/admin/product-manage/index.vue | `/admin` | — | 是 | — | 是 | — |
| 17 | `/admin/adoption-pets` | admin-adoption-pets | ../views/admin/adoption-pets/index.vue | `/admin` | — | 是 | — | 是 | — |
| 18 | `/admin/product-categories` | admin-product-categories | ../views/admin/product-categories/index.vue | `/admin` | — | 是 | — | 是 | — |
| 19 | `/admin/product-categories/attributes` | admin-product-categories-attributes | ../views/admin/product-categories/attributes.vue | `/admin` | — | 是 | — | 是 | — |
| 20 | `/admin/announcements` | admin-announcements | ../views/admin/admin-announcements/index.vue | `/admin` | — | 是 | — | 是 | — |
| 21 | `/admin/announcements/edit` | announcement-edit | ../views/admin/announcement-edit/index.vue | `/admin` | — | 是 | — | 是 | — |
| 22 | `/admin/announcements/edit/:id` | announcement-edit-id | ../views/admin/announcement-edit/index.vue | `/admin` | — | 是 | — | 是 | 动态参数: id |
| 23 | `/admin/system` | admin-system | ../views/admin/admin-system/index.vue | `/admin` | — | 是 | — | 是 | — |
| 24 | `/admin/system/roles` | roles | ../views/admin/roles/index.vue | `/admin` | — | 是 | — | 是 | — |
| 25 | `/admin/system/logs` | logs | ../views/admin/admin-audit-operation-log/index.vue | `/admin` | — | 是 | — | 是 | — |
| 26 | `/admin/category-logs` | category-logs | ../views/admin/category-logs/index.vue | `/admin` | — | 是 | — | 是 | — |
| 27 | `/admin/category-logs/detail` | category-log-detail | ../views/admin/category-logs/detail.vue | `/admin` | — | 是 | — | 是 | — |
| 28 | `/admin/service-templates` | admin-service-templates | ../views/admin/service-templates/index.vue | `/admin` | — | 是 | — | 是 | — |
| 29 | `/admin/service-templates/edit` | admin-service-template-edit | ../views/admin/service-templates/edit.vue | `/admin` | — | 是 | — | 是 | — |
| 30 | `/admin/service-templates/detail` | admin-service-template-detail | ../views/admin/service-templates/detail.vue | `/admin` | — | 是 | — | 是 | — |
| 31 | `/admin/service-templates/preview` | admin-service-template-preview | ../views/admin/service-templates/preview.vue | `/admin` | — | 是 | — | 是 | — |
| 32 | `/admin/exceptions` | exception-management | (重定向) | `/admin` | list, :id, statistics, rules, audit | — | `/admin/exceptions/list` | 是 | — |
| 33 | `/admin/exceptions/list` | exception-list | ../views/admin/exception-management/list/index.vue | `/admin/exceptions` | — | 是 | — | 是 | — |
| 34 | `/admin/exceptions/:id` | exception-detail | ../views/admin/exception-management/detail/index.vue | `/admin/exceptions` | — | 是 | — | 是 | 动态参数: id |
| 35 | `/admin/exceptions/statistics` | exception-statistics | ../views/admin/exception-management/statistics/index.vue | `/admin/exceptions` | — | 是 | — | 是 | — |
| 36 | `/admin/exceptions/rules` | exception-rules | ../views/admin/exception-management/rules/index.vue | `/admin/exceptions` | — | 是 | — | 是 | — |
| 37 | `/admin/exceptions/audit` | exception-audit | ../views/admin/exception-management/audit/index.vue | `/admin/exceptions` | — | 是 | — | 是 | — |
| 38 | `/admin/reviews` | admin-reviews | ../views/admin/admin-reviews/index.vue | `/admin` | — | 是 | — | 是 | — |
| 39 | `/admin/reviews/audit` | review-audit | ../views/admin/review-audit/index.vue | `/admin` | — | 是 | — | 是 | — |
| 40 | `/admin/kyc/review` | admin-kyc-review | ../views/admin/kyc-review.vue | `/admin` | — | 是 | — | 是 | — |
| 41 | `/admin/shop/audit` | shop-audit | ../views/admin/shop-audit/index.vue | `/admin` | — | 是 | — | 是 | — |
| 42 | `/admin/activities` | admin-activities | ../views/admin/admin-activities/index.vue | `/admin` | — | 是 | — | 是 | — |
| 43 | `/admin/tasks` | admin-tasks | ../views/admin/admin-tasks/index.vue | `/admin` | — | 是 | — | 是 | — |
| 44 | `/admin/crm` | admin-crm | (重定向) | `/admin` | users, member-management, marketing, service, reputation | — | `/admin/crm/reputation/reviews` | 是 | — |
| 45 | `/admin/crm/users` | AdminCRMUsers | (重定向) | `/admin/crm` | (index), :id, risks, churn | — | `/admin/crm/users` | 是 | — |
| 46 | `/admin/crm/users` | admin-crm-users | @/views/admin/crm/user-management/index.vue | `/admin/crm/users` | — | 是 | — | 是 | — |
| 47 | `/admin/crm/users/:id` | admin-crm-users-detail | @/views/admin/crm/user-management/detail.vue | `/admin/crm/users` | — | 是 | — | 是 | 动态参数: id |
| 48 | `/admin/crm/users/risks` | admin-crm-users-risks | @/views/admin/crm/user-management/risk.vue | `/admin/crm/users` | — | 是 | — | 是 | — |
| 49 | `/admin/crm/users/churn` | admin-crm-users-churn | @/views/admin/crm/user-management/churn.vue | `/admin/crm/users` | — | 是 | — | 是 | — |
| 50 | `/admin/crm/member-management` | AdminCRMMemberManagement | (重定向) | `/admin/crm` | (index), level, statistics, complaints | — | `/admin/crm/member-management` | 是 | — |
| 51 | `/admin/crm/member-management` | admin-crm-member-management | @/views/admin/crm/member-management/index.vue | `/admin/crm/member-management` | — | 是 | — | 是 | — |
| 52 | `/admin/crm/member-management/level` | admin-crm-member-level | @/views/admin/crm/member-management/level.vue | `/admin/crm/member-management` | — | 是 | — | 是 | — |
| 53 | `/admin/crm/member-management/statistics` | admin-crm-member-statistics | @/views/admin/crm/member-management/statistics.vue | `/admin/crm/member-management` | — | 是 | — | 是 | — |
| 54 | `/admin/crm/member-management/complaints` | admin-crm-member-complaints | @/views/admin/crm/member-management/complaints.vue | `/admin/crm/member-management` | — | 是 | — | 是 | — |
| 55 | `/admin/crm/marketing` | AdminCRMMarketing | (重定向) | `/admin/crm` | campaigns, campaign-edit, coupons, analytics | — | `/admin/crm/marketing/campaigns` | 是 | — |
| 56 | `/admin/crm/marketing/campaigns` | admin-crm-marketing-campaigns | @/views/admin/crm/marketing/campaigns.vue | `/admin/crm/marketing` | — | 是 | — | 是 | — |
| 57 | `/admin/crm/marketing/campaign-edit` | admin-crm-marketing-campaign-edit | @/views/admin/crm/marketing/campaign-edit.vue | `/admin/crm/marketing` | — | 是 | — | 是 | — |
| 58 | `/admin/crm/marketing/coupons` | admin-crm-marketing-coupons | @/views/admin/crm/marketing/coupons.vue | `/admin/crm/marketing` | — | 是 | — | 是 | — |
| 59 | `/admin/crm/marketing/analytics` | admin-crm-marketing-analytics | @/views/admin/crm/marketing/analytics.vue | `/admin/crm/marketing` | — | 是 | — | 是 | — |
| 60 | `/admin/crm/service` | AdminCRMService | (重定向) | `/admin/crm` | tickets, tickets/:id, agents, performance | — | `/admin/crm/service/tickets` | 是 | — |
| 61 | `/admin/crm/service/tickets` | admin-crm-tickets | @/views/admin/crm/customer-service/tickets.vue | `/admin/crm/service` | — | 是 | — | 是 | — |
| 62 | `/admin/crm/service/tickets/:id` | admin-crm-ticket-detail | @/views/admin/crm/customer-service/ticket-detail.vue | `/admin/crm/service` | — | 是 | — | 是 | 动态参数: id |
| 63 | `/admin/crm/service/agents` | admin-crm-agents | @/views/admin/crm/customer-service/agents.vue | `/admin/crm/service` | — | 是 | — | 是 | — |
| 64 | `/admin/crm/service/performance` | admin-crm-performance | @/views/admin/crm/customer-service/performance.vue | `/admin/crm/service` | — | 是 | — | 是 | — |
| 65 | `/admin/crm/reputation` | AdminCRMReputation | (重定向) | `/admin/crm` | reviews, statistics, incentives | — | `/admin/crm/reputation/reviews` | 是 | — |
| 66 | `/admin/crm/reputation/reviews` | admin-crm-reviews | @/views/admin/crm/reputation/reviews.vue | `/admin/crm/reputation` | — | 是 | — | 是 | — |
| 67 | `/admin/crm/reputation/statistics` | admin-crm-statistics | @/views/admin/crm/reputation/statistics.vue | `/admin/crm/reputation` | — | 是 | — | 是 | — |
| 68 | `/admin/crm/reputation/incentives` | admin-crm-incentives | @/views/admin/crm/reputation/incentives.vue | `/admin/crm/reputation` | — | 是 | — | 是 | — |
| 69 | `/admin/risk` | — | (重定向) | `/admin` | dashboard, transaction/false-trade, transaction/malicious-order, transaction/brush-order, transaction/abnormal-warning, content/user-content, content/shop-content, content/product-content, qualification/shop, qualification/expiry-reminder, qualification/fake-detection, data/access-monitor, data/anomaly-detection, data/compliance, security/account-security, security/payment-security, security/system-security, security/attack-detection, rule/rule-config, rule/risk-model, warning/config, warning/record, rules/sensitive-words | — | `/admin/risk/dashboard` | 是 | — |
| 70 | `/admin/risk/dashboard` | admin-risk-home | @/views/admin/risk/dashboard/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 71 | `/admin/risk/transaction/false-trade` | admin-risk-false-trade | @/views/admin/risk/transaction/false-trade/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 72 | `/admin/risk/transaction/malicious-order` | admin-risk-malicious-order | @/views/admin/risk/transaction/malicious-order/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 73 | `/admin/risk/transaction/brush-order` | admin-risk-brush-order | @/views/admin/risk/transaction/brush-order/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 74 | `/admin/risk/transaction/abnormal-warning` | admin-risk-abnormal-warning | @/views/admin/risk/transaction/abnormal-warning/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 75 | `/admin/risk/content/user-content` | admin-risk-user-content | @/views/admin/risk/content/user-content/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 76 | `/admin/risk/content/shop-content` | admin-risk-shop-content | @/views/admin/risk/content/shop-content/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 77 | `/admin/risk/content/product-content` | admin-risk-product-content | @/views/admin/risk/content/product-content/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 78 | `/admin/risk/qualification/shop` | admin-risk-qualification-shop | @/views/admin/risk/qualification/shop/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 79 | `/admin/risk/qualification/expiry-reminder` | admin-risk-expiry-reminder | @/views/admin/risk/qualification/expiry-reminder/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 80 | `/admin/risk/qualification/fake-detection` | admin-risk-fake-detection | @/views/admin/risk/qualification/fake-detection/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 81 | `/admin/risk/data/access-monitor` | admin-risk-access-monitor | @/views/admin/risk/data/access-monitor/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 82 | `/admin/risk/data/anomaly-detection` | admin-risk-anomaly-detection | @/views/admin/risk/data/anomaly-detection/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 83 | `/admin/risk/data/compliance` | admin-risk-data-compliance | @/views/admin/risk/data/compliance/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 84 | `/admin/risk/security/account-security` | admin-risk-account-security | @/views/admin/risk/security/account-security/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 85 | `/admin/risk/security/payment-security` | admin-risk-payment-security | @/views/admin/risk/security/payment-security/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 86 | `/admin/risk/security/system-security` | admin-risk-system-security | @/views/admin/risk/security/system-security/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 87 | `/admin/risk/security/attack-detection` | admin-risk-attack-detection | @/views/admin/risk/security/attack-detection/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 88 | `/admin/risk/rule/rule-config` | admin-risk-rule-config | @/views/admin/risk/rule/rule-config/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 89 | `/admin/risk/rule/risk-model` | admin-risk-model | @/views/admin/risk/rule/risk-model/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 90 | `/admin/risk/warning/config` | admin-risk-warning-config | @/views/admin/risk/warning/config/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 91 | `/admin/risk/warning/record` | admin-risk-warning-record | @/views/admin/risk/warning/record/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 92 | `/admin/risk/rules/sensitive-words` | admin-risk-sensitive-words | @/views/risk-control/sensitive-words/index.vue | `/admin/risk` | — | 是 | — | 是 | — |
| 93 | `/admin/category-config` | admin-category-config | ../views/admin/category-config/index.vue | `/admin` | — | 是 | — | 是 | — |
| 94 | `/admin/pet-type-config` | admin-pet-type-config | ../views/admin/pet-type-config/index.vue | `/admin` | — | 是 | — | 是 | — |
| 95 | `/admin/trade-mode-config` | admin-trade-mode-config | ../views/admin/trade-mode-config/index.vue | `/admin` | — | 是 | — | 是 | — |
| 96 | `/admin/delivery-method-config` | admin-delivery-method-config | ../views/admin/delivery-method-config/index.vue | `/admin` | — | 是 | — | 是 | — |
| 97 | `/admin/oa` | AdminOA | (重定向) | `/admin` | approval-process, approval-todo, approval-done, document, document/create, document/edit/:id, document/detail/:id, meeting-room, meeting, meeting/create, meeting/booking, meeting/detail/:id, task, task/create, task/detail/:id, task/edit/:id, my-tasks, material, material/upload, material/detail/:id, material/category | — | `/admin/oa/approval-process` | 是 | — |
| 98 | `/admin/oa/approval-process` | ApprovalProcess | @/views/admin/oa/approval-process/index.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 99 | `/admin/oa/approval-todo` | ApprovalTodo | @/views/admin/oa/approval-todo/index.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 100 | `/admin/oa/approval-done` | ApprovalDone | @/views/admin/oa/approval-done/index.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 101 | `/admin/oa/document` | Document | @/views/admin/oa/document/index.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 102 | `/admin/oa/document/create` | DocumentCreate | @/views/admin/oa/document/edit.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 103 | `/admin/oa/document/edit/:id` | DocumentEdit | @/views/admin/oa/document/edit.vue | `/admin/oa` | — | 是 | — | 是 | 动态参数: id |
| 104 | `/admin/oa/document/detail/:id` | DocumentDetail | @/views/admin/oa/document/detail.vue | `/admin/oa` | — | 是 | — | 是 | 动态参数: id |
| 105 | `/admin/oa/meeting-room` | MeetingRoom | @/views/admin/oa/meeting-room/index.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 106 | `/admin/oa/meeting` | Meeting | @/views/admin/oa/meeting/index.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 107 | `/admin/oa/meeting/create` | MeetingCreate | @/views/admin/oa/meeting/create.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 108 | `/admin/oa/meeting/booking` | MeetingBooking | @/views/admin/oa/meeting/booking.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 109 | `/admin/oa/meeting/detail/:id` | MeetingDetail | @/views/admin/oa/meeting/detail.vue | `/admin/oa` | — | 是 | — | 是 | 动态参数: id |
| 110 | `/admin/oa/task` | Task | @/views/admin/oa/task/index.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 111 | `/admin/oa/task/create` | TaskCreate | @/views/admin/oa/task/create.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 112 | `/admin/oa/task/detail/:id` | TaskDetail | @/views/admin/oa/task/detail.vue | `/admin/oa` | — | 是 | — | 是 | 动态参数: id |
| 113 | `/admin/oa/task/edit/:id` | TaskEdit | @/views/admin/oa/task/edit.vue | `/admin/oa` | — | 是 | — | 是 | 动态参数: id |
| 114 | `/admin/oa/my-tasks` | MyTasks | @/views/admin/oa/task/my-tasks.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 115 | `/admin/oa/material` | Material | @/views/admin/oa/material/index.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 116 | `/admin/oa/material/upload` | MaterialUpload | @/views/admin/oa/material/upload.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 117 | `/admin/oa/material/detail/:id` | MaterialDetail | @/views/admin/oa/material/detail.vue | `/admin/oa` | — | 是 | — | 是 | 动态参数: id |
| 118 | `/admin/oa/material/category` | MaterialCategory | @/views/admin/oa/material-category/index.vue | `/admin/oa` | — | 是 | — | 是 | — |
| 119 | `/admin/bi` | — | @/views/admin/bi/layout/BILayout.vue | `/admin` | (index), dashboard, collection, analysis, reports, reports/create, reports/view, reports/scheduled, recommendations, recommendations/:id, predictions, alerts, collection-logs, alerts/create, alerts-logs, realtime-dashboard, region-heatmap, alert-actions, merchant-weights | 是 | — | 是 | — |
| 120 | `/admin/bi` | AdminBI | (重定向) | `/admin/bi` | — | — | `/admin/bi/dashboard` | 是 | — |
| 121 | `/admin/bi/dashboard` | bi-dashboard | @/views/admin/bi/dashboard/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 122 | `/admin/bi/collection` | bi-collection | @/views/admin/bi/collection/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 123 | `/admin/bi/analysis` | bi-analysis | @/views/admin/bi/analysis/index.vue | `/admin/bi` | users, shops, products, marketing, multi-dimension | 是 | — | 是 | — |
| 124 | `/admin/bi/analysis/users` | bi-analysis-users | @/views/admin/bi/analysis/users/index.vue | `/admin/bi/analysis` | — | 是 | — | 是 | — |
| 125 | `/admin/bi/analysis/shops` | bi-analysis-shops | @/views/admin/bi/analysis/shops/index.vue | `/admin/bi/analysis` | — | 是 | — | 是 | — |
| 126 | `/admin/bi/analysis/products` | bi-analysis-products | @/views/admin/bi/analysis/products/index.vue | `/admin/bi/analysis` | — | 是 | — | 是 | — |
| 127 | `/admin/bi/analysis/marketing` | bi-analysis-marketing | @/views/admin/bi/analysis/marketing/index.vue | `/admin/bi/analysis` | — | 是 | — | 是 | — |
| 128 | `/admin/bi/analysis/multi-dimension` | bi-analysis-multi-dimension | @/views/admin/bi/analysis/multi-dimension/index.vue | `/admin/bi/analysis` | — | 是 | — | 是 | — |
| 129 | `/admin/bi/reports` | bi-reports | @/views/admin/bi/reports/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 130 | `/admin/bi/reports/create` | bi-reports-create | @/views/admin/bi/reports/create/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 131 | `/admin/bi/reports/view` | bi-reports-view | @/views/admin/bi/reports/view/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 132 | `/admin/bi/reports/scheduled` | bi-reports-scheduled | @/views/admin/bi/reports/scheduled/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 133 | `/admin/bi/recommendations` | bi-recommendations | @/views/admin/bi/recommendations/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 134 | `/admin/bi/recommendations/:id` | bi-recommendation-detail | @/views/admin/bi/recommendations/[id]/index.vue | `/admin/bi` | — | 是 | — | 是 | 动态参数: id |
| 135 | `/admin/bi/predictions` | bi-predictions | @/views/admin/bi/predictions/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 136 | `/admin/bi/alerts` | bi-alerts | @/views/admin/bi/alerts/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 137 | `/admin/bi/collection-logs` | bi-collection-logs | @/views/admin/bi/collection-logs/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 138 | `/admin/bi/alerts/create` | bi-alerts-create | @/views/admin/bi/alerts/create/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 139 | `/admin/bi/alerts-logs` | bi-alerts-logs | @/views/admin/bi/alerts-logs/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 140 | `/admin/bi/realtime-dashboard` | bi-realtime-dashboard | @/views/admin/bi/realtime-dashboard/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 141 | `/admin/bi/region-heatmap` | bi-region-heatmap | @/views/admin/bi/region-heatmap/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 142 | `/admin/bi/alert-actions` | bi-alert-actions | @/views/admin/bi/alert-actions/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 143 | `/admin/bi/merchant-weights` | bi-merchant-weights | @/views/admin/bi/merchant-weights/index.vue | `/admin/bi` | — | 是 | — | 是 | — |
| 144 | `/admin/erp` | admin-erp | (重定向) | `/admin` | shop, product, supply, finance, inventory | — | `/admin/erp/shop/audit` | 是 | — |
| 145 | `/admin/erp/shop` | admin-erp-shop | (重定向) | `/admin/erp` | audit, qualification, level, violation, closure | — | `/admin/erp/shop/audit` | 是 | — |
| 146 | `/admin/erp/shop/audit` | admin-erp-shop-audit | @/views/admin/erp/shop/audit/index.vue | `/admin/erp/shop` | — | 是 | — | 是 | — |
| 147 | `/admin/erp/shop/qualification` | admin-erp-shop-qualification | @/views/admin/erp/shop/qualification/index.vue | `/admin/erp/shop` | — | 是 | — | 是 | — |
| 148 | `/admin/erp/shop/level` | admin-erp-shop-level | @/views/admin/erp/shop/level/index.vue | `/admin/erp/shop` | — | 是 | — | 是 | — |
| 149 | `/admin/erp/shop/violation` | admin-erp-shop-violation | @/views/admin/erp/shop/violation/index.vue | `/admin/erp/shop` | — | 是 | — | 是 | — |
| 150 | `/admin/erp/shop/closure` | admin-erp-shop-closure | @/views/admin/erp/shop/closure/index.vue | `/admin/erp/shop` | — | 是 | — | 是 | — |
| 151 | `/admin/erp/product` | admin-erp-product | (重定向) | `/admin/erp` | audit, category, quality, price | — | `/admin/erp/product/audit` | 是 | — |
| 152 | `/admin/erp/product/audit` | admin-erp-product-audit | @/views/admin/erp/product/audit/index.vue | `/admin/erp/product` | — | 是 | — | 是 | — |
| 153 | `/admin/erp/product/category` | admin-erp-product-category | @/views/admin/erp/product/category/index.vue | `/admin/erp/product` | — | 是 | — | 是 | — |
| 154 | `/admin/erp/product/quality` | admin-erp-product-quality | @/views/admin/erp/product/quality/index.vue | `/admin/erp/product` | — | 是 | — | 是 | — |
| 155 | `/admin/erp/product/price` | admin-erp-product-price | @/views/admin/erp/product/price/index.vue | `/admin/erp/product` | — | 是 | — | 是 | — |
| 156 | `/admin/erp/supply` | admin-erp-supply | (重定向) | `/admin/erp` | /admin/erp/supplier, /admin/erp/purchase, /admin/erp/logistics, /admin/erp/cold-chain | — | `/admin/erp/supplier` | 是 | — |
| 157 | `/admin/erp/supplier` | admin-erp-supplier | @/views/admin/erp/supply/supplier/index.vue | `/admin/erp/supply` | — | 是 | — | 是 | — |
| 158 | `/admin/erp/purchase` | admin-erp-purchase | @/views/admin/erp/supply/purchase/index.vue | `/admin/erp/supply` | — | 是 | — | 是 | — |
| 159 | `/admin/erp/logistics` | admin-erp-logistics | @/views/admin/erp/supply/logistics/index.vue | `/admin/erp/supply` | — | 是 | — | 是 | — |
| 160 | `/admin/erp/cold-chain` | admin-erp-cold-chain | @/views/admin/erp/supply/cold-chain/index.vue | `/admin/erp/supply` | — | 是 | — | 是 | — |
| 161 | `/admin/erp/finance` | admin-erp-finance | (重定向) | `/admin/erp` | revenue, commission, deposit, refund, statement | — | `/admin/erp/finance/revenue` | 是 | — |
| 162 | `/admin/erp/finance/revenue` | admin-erp-finance-revenue | @/views/admin/erp/finance/revenue/index.vue | `/admin/erp/finance` | — | 是 | — | 是 | — |
| 163 | `/admin/erp/finance/commission` | admin-erp-finance-commission | @/views/admin/erp/finance/commission/index.vue | `/admin/erp/finance` | — | 是 | — | 是 | — |
| 164 | `/admin/erp/finance/deposit` | admin-erp-finance-deposit | @/views/admin/erp/finance/deposit/index.vue | `/admin/erp/finance` | — | 是 | — | 是 | — |
| 165 | `/admin/erp/finance/refund` | admin-erp-finance-refund | @/views/admin/erp/finance/refund/index.vue | `/admin/erp/finance` | — | 是 | — | 是 | — |
| 166 | `/admin/erp/finance/statement` | admin-erp-finance-statement | @/views/admin/erp/finance/statement/index.vue | `/admin/erp/finance` | — | 是 | — | 是 | — |
| 167 | `/admin/erp/inventory` | admin-erp-inventory | (重定向) | `/admin/erp` | summary, warning, transfer, slow-moving, expiring | — | `/admin/erp/inventory/summary` | 是 | — |
| 168 | `/admin/erp/inventory/summary` | admin-erp-inventory-summary | @/views/admin/erp/inventory/summary/index.vue | `/admin/erp/inventory` | — | 是 | — | 是 | — |
| 169 | `/admin/erp/inventory/warning` | admin-erp-inventory-warning | @/views/admin/erp/inventory/warning/index.vue | `/admin/erp/inventory` | — | 是 | — | 是 | — |
| 170 | `/admin/erp/inventory/transfer` | admin-erp-inventory-transfer | @/views/admin/erp/inventory/transfer/index.vue | `/admin/erp/inventory` | — | 是 | — | 是 | — |
| 171 | `/admin/erp/inventory/slow-moving` | admin-erp-inventory-slow-moving | @/views/admin/erp/inventory/slow-moving/index.vue | `/admin/erp/inventory` | — | 是 | — | 是 | — |
| 172 | `/admin/erp/inventory/expiring` | admin-erp-inventory-expiring | @/views/admin/erp/inventory/expiring/index.vue | `/admin/erp/inventory` | — | 是 | — | 是 | — |
| 173 | `/admin/platform/info` | platform-info | ../views/admin/platform-info/index.vue | `/admin` | — | 是 | — | 是 | — |
| 174 | `/admin/data-statistics` | data-statistics | (布局/分组) | `/admin` | (index), revenue, orders, users, shops, products, warning | — | — | 是 | 分组/布局 (Outlet) |
| 175 | `/admin/data-statistics` | data-statistics-home | ../views/admin/data-statistics/index.vue | `/admin/data-statistics` | — | 是 | — | 是 | — |
| 176 | `/admin/data-statistics/revenue` | data-statistics-revenue | ../views/admin/data-statistics/revenue.vue | `/admin/data-statistics` | — | 是 | — | 是 | — |
| 177 | `/admin/data-statistics/orders` | data-statistics-orders | ../views/admin/data-statistics/orders.vue | `/admin/data-statistics` | — | 是 | — | 是 | — |
| 178 | `/admin/data-statistics/users` | data-statistics-users | ../views/admin/data-statistics/users.vue | `/admin/data-statistics` | — | 是 | — | 是 | — |
| 179 | `/admin/data-statistics/shops` | data-statistics-shops | ../views/admin/data-statistics/shops.vue | `/admin/data-statistics` | — | 是 | — | 是 | — |
| 180 | `/admin/data-statistics/products` | data-statistics-products | ../views/admin/data-statistics/products.vue | `/admin/data-statistics` | — | 是 | — | 是 | — |
| 181 | `/admin/data-statistics/warning` | data-statistics-warning | ../views/admin/data-statistics/warning.vue | `/admin/data-statistics` | — | 是 | — | 是 | — |
| 182 | `/admin/exit` | admin-exit | (重定向) | `/admin` | list, review | — | `/admin/exit/list` | 是 | — |
| 183 | `/admin/exit/list` | admin-exit-list | ../views/admin/exit/list.vue | `/admin/exit` | — | 是 | — | 是 | — |
| 184 | `/admin/exit/review` | admin-exit-review | ../views/admin/exit/review.vue | `/admin/exit` | — | 是 | — | 是 | — |
| 185 | `/admin/category-access-rules` | category-access-rules | ../views/admin/category-access-rules/index.vue | `/admin` | — | 是 | — | 是 | — |
| 186 | `/admin/category-access-rules/edit` | category-access-rules-edit | ../views/admin/category-access-rules/edit.vue | `/admin` | — | 是 | — | 是 | — |
| 187 | `/admin/category-access-rules/validate` | category-access-rules-validate | ../views/admin/category-access-rules/validate.vue | `/admin` | — | 是 | — | 是 | — |
| 188 | `/admin/category-access-rules/detail` | category-access-rules-detail | ../views/admin/category-access-rules/detail.vue | `/admin` | — | 是 | — | 是 | — |
| 189 | `/admin/platform/announcement` | platform-announcement | ../views/admin/platform-announcement/index.vue | `/admin` | — | 是 | — | 是 | — |
| 190 | `/admin/platform/rule` | platform-rule | ../views/admin/platform-rule/index.vue | `/admin` | — | 是 | — | 是 | — |
| 191 | `/admin/operation/users` | operation-users | ../views/admin/operation-users/index.vue | `/admin` | — | 是 | — | 是 | — |
| 192 | `/admin/operation/roles` | operation-roles | ../views/admin/operation-roles/index.vue | `/admin` | — | 是 | — | 是 | — |
| 193 | `/admin/operation/attendance` | operation-attendance | ../views/admin/operation-attendance/index.vue | `/admin` | — | 是 | — | 是 | — |
| 194 | `/admin/operation/salary` | operation-salary | ../views/admin/operation-salary/index.vue | `/admin` | — | 是 | — | 是 | — |
| 195 | `/admin/operation/performance` | operation-performance | ../views/admin/operation-performance/index.vue | `/admin` | — | 是 | — | 是 | — |
| 196 | `/admin/platform/settings` | platform-settings | ../views/admin/platform-settings/index.vue | `/admin` | — | 是 | — | 是 | — |
| 197 | `/admin/platform/pricing-rules` | pricing-rules | ../views/admin/pricing-rules/index.vue | `/admin` | — | 是 | — | 是 | — |
| 198 | `/admin/platform/promotion-rules` | promotion-rules | ../views/admin/promotion-rules/index.vue | `/admin` | — | 是 | — | 是 | — |
| 199 | `/admin/platform/appointment-rules` | appointment-rules | ../views/admin/appointment-rules/index.vue | `/admin` | — | 是 | — | 是 | — |
| 200 | `/admin/platform/transaction-rules` | transaction-rules | ../views/admin/transaction-rules/index.vue | `/admin` | — | 是 | — | 是 | — |
| 201 | `/admin/compliance` | Compliance | (重定向) | `/admin` | pet-identity, pet-identity/create, pet-identity/detail, pet-identity/chip, pet-identity/archive | — | `/admin/compliance/pet-identity` | 是 | — |
| 202 | `/admin/compliance/pet-identity` | PetIdentity | @/views/compliance/pet-identity/index.vue | `/admin/compliance` | — | 是 | — | 是 | — |
| 203 | `/admin/compliance/pet-identity/create` | PetIdentityCreate | @/views/compliance/pet-identity/create.vue | `/admin/compliance` | — | 是 | — | 是 | — |
| 204 | `/admin/compliance/pet-identity/detail` | PetIdentityDetail | @/views/compliance/pet-identity/detail.vue | `/admin/compliance` | — | 是 | — | 是 | — |
| 205 | `/admin/compliance/pet-identity/chip` | PetIdentityChip | @/views/compliance/pet-identity/chip.vue | `/admin/compliance` | — | 是 | — | 是 | — |
| 206 | `/admin/compliance/pet-identity/archive` | PetIdentityArchive | @/views/compliance/pet-identity/archive.vue | `/admin/compliance` | — | 是 | — | 是 | — |
| 207 | `/admin/audit` | AdminAudit | (重定向) | `/admin` | dashboard, operation-log, login-log, api-log, security-alert, ip-blacklist, rate-limit | — | `/admin/audit/dashboard` | 是 | — |
| 208 | `/admin/audit/dashboard` | admin-audit-dashboard | @/views/admin/admin-audit-dashboard/index.vue | `/admin/audit` | — | 是 | — | 是 | — |
| 209 | `/admin/audit/operation-log` | admin-audit-operation-log | @/views/admin/admin-audit-operation-log/index.vue | `/admin/audit` | — | 是 | — | 是 | — |
| 210 | `/admin/audit/login-log` | admin-audit-login-log | @/views/admin/admin-audit-login-log/index.vue | `/admin/audit` | — | 是 | — | 是 | — |
| 211 | `/admin/audit/api-log` | admin-audit-api-log | @/views/admin/admin-audit-api-log/index.vue | `/admin/audit` | — | 是 | — | 是 | — |
| 212 | `/admin/audit/security-alert` | admin-audit-alert | @/views/admin/admin-audit-alert/index.vue | `/admin/audit` | — | 是 | — | 是 | — |
| 213 | `/admin/audit/ip-blacklist` | admin-audit-ip-blacklist | @/views/admin/admin-audit-ip-blacklist/index.vue | `/admin/audit` | — | 是 | — | 是 | — |
| 214 | `/admin/audit/rate-limit` | admin-audit-rate-limit | @/views/admin/admin-audit-rate-limit/index.vue | `/admin/audit` | — | 是 | — | 是 | — |
| 215 | `/admin/operations/qualifications` | — | (重定向) | `/admin` | — | — | `/admin/operations/shop-qualification` | 是 | — |
| 216 | `/admin/operations/closures` | — | (重定向) | `/admin` | — | — | `/admin/operations/shop-closure` | 是 | — |
| 217 | `/admin/operations/marketing-channel` | marketingChannel | ../views/admin/marketing-channel/index.vue | `/admin` | — | 是 | — | 是 | — |
| 218 | `/admin/operations/group-buying` | groupBuying | ../views/admin/group-buying/index.vue | `/admin` | — | 是 | — | 是 | — |
| 219 | `/admin/operations/flash-sale` | flashSale | ../views/admin/flash-sale/index.vue | `/admin` | — | 是 | — | 是 | — |
| 220 | `/admin/operations/distribution` | distribution | ../views/admin/distribution/index.vue | `/admin` | — | 是 | — | 是 | — |
| 221 | `/admin/operations/privacy-config` | privacyConfig | ../views/admin/privacy-config/index.vue | `/admin` | — | 是 | — | 是 | — |
| 222 | `/admin/operations/compliance-policy` | compliancePolicy | ../views/admin/compliance-policy/index.vue | `/admin` | — | 是 | — | 是 | — |
| 223 | `/admin/operations/compliance-audit` | complianceAudit | ../views/admin/compliance-audit/index.vue | `/admin` | — | 是 | — | 是 | — |
| 224 | `/admin/operations/technician-qualification` | technicianQualification | ../views/admin/technician-qualification/index.vue | `/admin` | — | 是 | — | 是 | — |
| 225 | `/admin/operations/service-dispute` | serviceDispute | ../views/admin/service-dispute/index.vue | `/admin` | — | 是 | — | 是 | — |
| 226 | `/admin/operations/shop-qualification` | shopQualification | ../views/admin/operations/shop-qualification/index.vue | `/admin` | — | 是 | — | 是 | — |
| 227 | `/admin/operations/shop-closure` | shopClosure | ../views/admin/operations/shop-closure/index.vue | `/admin` | — | 是 | — | 是 | — |
| 228 | `/admin/operations/marketing-activity` | marketingActivity | ../views/admin/marketing-activity/index.vue | `/admin` | — | 是 | — | 是 | — |
| 229 | `/admin/operations/satisfaction-survey` | satisfactionSurvey | ../views/admin/satisfaction-survey/index.vue | `/admin` | — | 是 | — | 是 | — |
| 230 | `/admin/operations/data-export` | dataExport | ../views/admin/data-export/index.vue | `/admin` | — | 是 | — | 是 | — |
| 231 | `/admin/credit/statistics` | admin-credit-statistics | ../views/admin/credit/statistics.vue | `/admin` | — | 是 | — | 是 | — |
| 232 | `/admin/credit/adjust/:id` | admin-credit-adjust | ../views/admin/credit/adjust.vue | `/admin` | — | 是 | — | 是 | 动态参数: id |
| 233 | `/admin/tier/statistics` | admin-tier-statistics | ../views/admin/tier/statistics.vue | `/admin` | — | 是 | — | 是 | — |
| 234 | `/admin/finance` | admin-finance | (重定向) | `/admin` | overview, insurance-products, installment-plans, merchant-loan-products, loan-audit, claim-audit, risk-dashboard | — | `/admin/finance/overview` | 是 | — |
| 235 | `/admin/finance/overview` | admin-finance-overview | @/views/admin/finance/overview.vue | `/admin/finance` | — | 是 | — | 是 | — |
| 236 | `/admin/finance/insurance-products` | admin-insurance-products | @/views/admin/finance/insurance-products.vue | `/admin/finance` | — | 是 | — | 是 | — |
| 237 | `/admin/finance/installment-plans` | admin-installment-plans | @/views/admin/finance/installment-plans.vue | `/admin/finance` | — | 是 | — | 是 | — |
| 238 | `/admin/finance/merchant-loan-products` | admin-merchant-loan-products | @/views/admin/finance/merchant-loan-products.vue | `/admin/finance` | — | 是 | — | 是 | — |
| 239 | `/admin/finance/loan-audit` | admin-loan-audit | @/views/admin/finance/loan-audit.vue | `/admin/finance` | — | 是 | — | 是 | — |
| 240 | `/admin/finance/claim-audit` | admin-claim-audit | @/views/admin/finance/claim-audit.vue | `/admin/finance` | — | 是 | — | 是 | — |
| 241 | `/admin/finance/risk-dashboard` | admin-risk-dashboard | @/views/admin/finance/risk-dashboard.vue | `/admin/finance` | — | 是 | — | 是 | — |
| 242 | `/admin/finance/collection` | admin-finance-collection | (布局/分组) | `/admin` | (index), detail/:id | — | — | 是 | 分组/布局 (Outlet) |
| 243 | `/admin/finance/collection` | admin-collection-records | @/views/finance/collection/records.vue | `/admin/finance/collection` | — | 是 | — | 是 | — |
| 244 | `/admin/finance/collection/detail/:id` | admin-collection-detail | @/views/finance/collection/record-detail.vue | `/admin/finance/collection` | — | 是 | — | 是 | 动态参数: id |
| 245 | `/admin/workflow` | — | @/views/admin/AdminLayout.vue | `/admin` | (index), definitions, definitions/:id, designer/:id?, instances, instances/:processInstanceId, tasks | 是 | — | 是 | — |
| 246 | `/admin/workflow` | — | (重定向) | `/admin/workflow` | — | — | `/admin/workflow/definitions` | 是 | — |
| 247 | `/admin/workflow/definitions` | WorkflowDefinitions | @/views/admin/workflow/definitions/index.vue | `/admin/workflow` | — | 是 | — | 是 | — |
| 248 | `/admin/workflow/definitions/:id` | WorkflowDefinitionDetail | @/views/admin/workflow/definitions/index.vue | `/admin/workflow` | — | 是 | — | 是 | 动态参数: id |
| 249 | `/admin/workflow/designer/:id?` | WorkflowDesigner | @/views/admin/workflow/designer/index.vue | `/admin/workflow` | — | 是 | — | 是 | 动态参数: id? |
| 250 | `/admin/workflow/instances` | WorkflowInstances | @/views/admin/workflow/instances/index.vue | `/admin/workflow` | — | 是 | — | 是 | — |
| 251 | `/admin/workflow/instances/:processInstanceId` | WorkflowInstanceDetail | @/views/admin/workflow/instances/index.vue | `/admin/workflow` | — | 是 | — | 是 | 动态参数: processInstanceId |
| 252 | `/admin/workflow/tasks` | WorkflowTasks | @/views/admin/workflow/tasks/index.vue | `/admin/workflow` | — | 是 | — | 是 | — |
| 253 | `/admin/api-management` | api-management | (重定向) | `/admin` | applications, applications/audit, permissions, permissions/edit, webhook-events, webhook-events/detail, sdk-versions, sdk-versions/edit | — | `/admin/api-management/applications` | 是 | — |
| 254 | `/admin/api-management/applications` | api-applications | @/views/admin/admin-api-applications/index.vue | `/admin/api-management` | — | 是 | — | 是 | — |
| 255 | `/admin/api-management/applications/audit` | api-application-audit | @/views/admin/admin-api-applications/audit.vue | `/admin/api-management` | — | 是 | — | 是 | — |
| 256 | `/admin/api-management/permissions` | api-permissions | @/views/admin/admin-api-permissions/index.vue | `/admin/api-management` | — | 是 | — | 是 | — |
| 257 | `/admin/api-management/permissions/edit` | api-permission-edit | @/views/admin/admin-api-permissions/edit.vue | `/admin/api-management` | — | 是 | — | 是 | — |
| 258 | `/admin/api-management/webhook-events` | api-webhook-events | @/views/admin/admin-webhook-events/index.vue | `/admin/api-management` | — | 是 | — | 是 | — |
| 259 | `/admin/api-management/webhook-events/detail` | api-webhook-event-detail | @/views/admin/admin-webhook-events/detail.vue | `/admin/api-management` | — | 是 | — | 是 | — |
| 260 | `/admin/api-management/sdk-versions` | api-sdk-versions | @/views/admin/admin-sdk-versions/index.vue | `/admin/api-management` | — | 是 | — | 是 | — |
| 261 | `/admin/api-management/sdk-versions/edit` | api-sdk-version-edit | @/views/admin/admin-sdk-versions/edit.vue | `/admin/api-management` | — | 是 | — | 是 | — |

## /user

| # | 路径 | 名称 | 组件 | 父级 | 子路由 | 懒加载 | 重定向 | 受保护 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/user` | — | ../views/user/UserLayout.vue | `顶层` | (index), home, services, services/list, services/detail/:id, services/detail, pets, pets/add, pets/edit/:id, pets/edit, appointments, appointments/book, appointments/confirm, profile, profile/edit, announcements, announcements/detail/:id, announcements/detail, shop/:id, cart, checkout, pay, merchant/:id, merchant/, favorites, reviews, reviews/my, orders, orders/detail/:id, orders/detail/, search, notifications, addresses, product/detail/:id, check-in, medical-record, medical-record/detail/:id, membership, health-package, reminder, insurance, finance/installment/plans, finance/installment/calculator, finance/installment/orders, finance/installment/order/:id, pay-success, adoption-apply, auctions, auction/:id, adoptions, adoption/:id, breeding, breeding/:id, urgent-transfers, urgent-transfer/:id, finance/credit, finance/insurance | 是 | — | 是 | — |
| 2 | `/user` | — | (重定向) | `/user` | — | — | `/user/home` | 是 | — |
| 3 | `/user/home` | user-home | ../views/user/user-home/index.vue | `/user` | — | 是 | — | 是 | — |
| 4 | `/user/services` | user-services | ../views/user/user-services/index.vue | `/user` | — | 是 | — | 是 | — |
| 5 | `/user/services/list` | service-list | ../views/user/service-list/index.vue | `/user` | — | 是 | — | 是 | — |
| 6 | `/user/services/detail/:id` | service-detail | ../views/user/service-detail/index.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 7 | `/user/services/detail` | — | (重定向) | `/user` | — | — | `/user/services/detail/1` | 是 | — |
| 8 | `/user/pets` | user-pets | ../views/user/user-pets/index.vue | `/user` | — | 是 | — | 是 | — |
| 9 | `/user/pets/add` | pet-add | ../views/user/pet-edit/index.vue | `/user` | — | 是 | — | 是 | — |
| 10 | `/user/pets/edit/:id` | pet-edit | ../views/user/pet-edit/index.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 11 | `/user/pets/edit` | — | (重定向) | `/user` | — | — | `/user/pets/add` | 是 | — |
| 12 | `/user/appointments` | user-appointments | ../views/user/user-appointments/index.vue | `/user` | — | 是 | — | 是 | — |
| 13 | `/user/appointments/book` | user-book | ../views/user/user-book/index.vue | `/user` | — | 是 | — | 是 | — |
| 14 | `/user/appointments/confirm` | appointment-confirm | ../views/user/appointment-confirm/index.vue | `/user` | — | 是 | — | 是 | — |
| 15 | `/user/profile` | user-profile | ../views/user/user-profile/index.vue | `/user` | — | 是 | — | 是 | — |
| 16 | `/user/profile/edit` | profile-edit | ../views/user/profile-edit/index.vue | `/user` | — | 是 | — | 是 | — |
| 17 | `/user/announcements` | user-announcements | ../views/user/user-announcements/index.vue | `/user` | — | 是 | — | 是 | — |
| 18 | `/user/announcements/detail/:id` | announcement-detail | ../views/user/announcement-detail/index.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 19 | `/user/announcements/detail` | — | (重定向) | `/user` | — | — | `/user/announcements/detail/1` | 是 | — |
| 20 | `/user/shop/:id` | user-shop | ../views/user/user-shop/index.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 21 | `/user/cart` | user-cart | ../views/user/user-cart/index.vue | `/user` | — | 是 | — | 是 | — |
| 22 | `/user/checkout` | checkout | ../views/user/checkout/index.vue | `/user` | — | 是 | — | 是 | — |
| 23 | `/user/pay` | pay | ../views/user/pay/index.vue | `/user` | — | 是 | — | 是 | — |
| 24 | `/user/merchant/:id` | user-merchant | ../views/user/user-merchant/index.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 25 | `/user/merchant/` | — | (重定向) | `/user` | — | — | `/user/home` | 是 | — |
| 26 | `/user/favorites` | user-favorites | ../views/user/user-favorites/index.vue | `/user` | — | 是 | — | 是 | — |
| 27 | `/user/reviews` | user-reviews | ../views/user/user-reviews/index.vue | `/user` | — | 是 | — | 是 | — |
| 28 | `/user/reviews/my` | my-reviews | ../views/user/my-reviews/index.vue | `/user` | — | 是 | — | 是 | — |
| 29 | `/user/orders` | user-orders | ../views/user/user-orders/index.vue | `/user` | — | 是 | — | 是 | — |
| 30 | `/user/orders/detail/:id` | order-detail | ../views/user/order-detail/index.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 31 | `/user/orders/detail/` | — | (重定向) | `/user` | — | — | `/user/orders/detail/1` | 是 | — |
| 32 | `/user/search` | search | ../views/user/search/index.vue | `/user` | — | 是 | — | 是 | — |
| 33 | `/user/notifications` | notifications | ../views/user/notifications/index.vue | `/user` | — | 是 | — | 是 | — |
| 34 | `/user/addresses` | addresses | ../views/user/addresses/index.vue | `/user` | — | 是 | — | 是 | — |
| 35 | `/user/product/detail/:id` | product-detail | ../views/user/product-detail/index.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 36 | `/user/check-in` | UserCheckIn | ../views/user/check-in/index.vue | `/user` | — | 是 | — | 是 | — |
| 37 | `/user/medical-record` | user-medical-record | ../views/user/medical-record/index.vue | `/user` | — | 是 | — | 是 | — |
| 38 | `/user/medical-record/detail/:id` | medical-record-detail | ../views/user/medical-record/detail.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 39 | `/user/membership` | user-membership | ../views/user/membership/index.vue | `/user` | — | 是 | — | 是 | — |
| 40 | `/user/health-package` | user-health-package | ../views/user/health-package/index.vue | `/user` | — | 是 | — | 是 | — |
| 41 | `/user/reminder` | user-reminder | ../views/user/reminder/index.vue | `/user` | — | 是 | — | 是 | — |
| 42 | `/user/insurance` | user-insurance | ../views/user/insurance/index.vue | `/user` | — | 是 | — | 是 | — |
| 43 | `/user/finance/installment/plans` | installment-plans | ../views/user/finance/installment/plans.vue | `/user` | — | 是 | — | 是 | — |
| 44 | `/user/finance/installment/calculator` | installment-calculator | ../views/user/finance/installment/calculator.vue | `/user` | — | 是 | — | 是 | — |
| 45 | `/user/finance/installment/orders` | installment-orders | ../views/user/finance/installment/my-orders.vue | `/user` | — | 是 | — | 是 | — |
| 46 | `/user/finance/installment/order/:id` | installment-order-detail | ../views/user/finance/installment/order-detail.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 47 | `/user/pay-success` | pay-success | ../views/user/pay-success/index.vue | `/user` | — | 是 | — | 是 | — |
| 48 | `/user/adoption-apply` | adoption-apply | ../views/user/adoption-apply/index.vue | `/user` | — | 是 | — | 是 | — |
| 49 | `/user/auctions` | auction-list | ../views/user/auction-list/index.vue | `/user` | — | 是 | — | 是 | — |
| 50 | `/user/auction/:id` | auction-detail | ../views/user/auction-detail/index.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 51 | `/user/adoptions` | adoption-list | ../views/user/adoption-list/index.vue | `/user` | — | 是 | — | 是 | — |
| 52 | `/user/adoption/:id` | adoption-detail | ../views/user/adoption-detail/index.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 53 | `/user/breeding` | breeding-list | ../views/user/breeding-list/index.vue | `/user` | — | 是 | — | 是 | — |
| 54 | `/user/breeding/:id` | breeding-detail | ../views/user/breeding-detail/index.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 55 | `/user/urgent-transfers` | urgent-transfer-list | ../views/user/urgent-transfer-list/index.vue | `/user` | — | 是 | — | 是 | — |
| 56 | `/user/urgent-transfer/:id` | urgent-transfer-detail | ../views/user/urgent-transfer-detail/index.vue | `/user` | — | 是 | — | 是 | 动态参数: id |
| 57 | `/user/finance/credit` | user-finance-credit | (布局/分组) | `/user` | (index), detail/:id | — | — | 是 | 分组/布局 (Outlet) |
| 58 | `/user/finance/credit` | user-credit-score | @/views/finance/credit/my-score.vue | `/user/finance/credit` | — | 是 | — | 是 | — |
| 59 | `/user/finance/credit/detail/:id` | user-credit-detail | @/views/finance/credit/assessment-detail.vue | `/user/finance/credit` | — | 是 | — | 是 | 动态参数: id |
| 60 | `/user/finance/insurance` | user-finance-insurance | (布局/分组) | `/user` | products, my-policies, my-claims | — | — | 是 | 分组/布局 (Outlet) |
| 61 | `/user/finance/insurance/products` | user-insurance-products | @/views/finance/insurance/products.vue | `/user/finance/insurance` | — | 是 | — | 是 | — |
| 62 | `/user/finance/insurance/my-policies` | user-my-policies | @/views/finance/insurance/my-policies.vue | `/user/finance/insurance` | — | 是 | — | 是 | — |
| 63 | `/user/finance/insurance/my-claims` | user-my-claims | @/views/finance/insurance/my-claims.vue | `/user/finance/insurance` | — | 是 | — | 是 | — |

## /pms

| # | 路径 | 名称 | 组件 | 父级 | 子路由 | 懒加载 | 重定向 | 受保护 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/pms` | admin-pms | (重定向) | `/admin` | dashboard, service, appointment, project, quality | — | `/pms/dashboard` | 是 | — |
| 2 | `/pms/dashboard` | admin-pms-dashboard | @/views/admin/pms/dashboard/index.vue | `/pms` | — | 是 | — | 是 | — |
| 3 | `/pms/service` | admin-pms-service | (重定向) | `/pms` | audit, category, standard, price-guide, quality-monitor, violation, suggestion | — | `/pms/service/audit` | 是 | — |
| 4 | `/pms/service/audit` | admin-pms-service-audit | @/views/admin/pms/service/audit-list/index.vue | `/pms/service` | — | 是 | — | 是 | — |
| 5 | `/pms/service/category` | admin-pms-service-category | @/views/admin/pms/service/category/index.vue | `/pms/service` | — | 是 | — | 是 | — |
| 6 | `/pms/service/standard` | admin-pms-service-standard | @/views/admin/pms/service/standard/index.vue | `/pms/service` | — | 是 | — | 是 | — |
| 7 | `/pms/service/price-guide` | admin-pms-service-price-guide | @/views/admin/pms/service/price-guide/index.vue | `/pms/service` | — | 是 | — | 是 | — |
| 8 | `/pms/service/quality-monitor` | admin-pms-service-quality-monitor | @/views/admin/pms/service/quality-monitor/index.vue | `/pms/service` | — | 是 | — | 是 | — |
| 9 | `/pms/service/violation` | admin-pms-service-violation | @/views/admin/pms/service/violation/index.vue | `/pms/service` | — | 是 | — | 是 | — |
| 10 | `/pms/service/suggestion` | admin-pms-service-suggestion | @/views/admin/pms/service/suggestion/index.vue | `/pms/service` | — | 是 | — | 是 | — |
| 11 | `/pms/appointment` | admin-pms-appointment | (重定向) | `/pms` | overview, monitor, exception, resource | — | `/pms/appointment/overview` | 是 | — |
| 12 | `/pms/appointment/overview` | admin-pms-appointment-overview | @/views/admin/pms/appointment/overview/index.vue | `/pms/appointment` | — | 是 | — | 是 | — |
| 13 | `/pms/appointment/monitor` | admin-pms-appointment-monitor | @/views/admin/pms/appointment/monitor/index.vue | `/pms/appointment` | — | 是 | — | 是 | — |
| 14 | `/pms/appointment/exception` | admin-pms-appointment-exception | @/views/admin/pms/appointment/exception/index.vue | `/pms/appointment` | — | 是 | — | 是 | — |
| 15 | `/pms/appointment/resource` | admin-pms-appointment-resource | @/views/admin/pms/appointment/resource/index.vue | `/pms/appointment` | — | 是 | — | 是 | — |
| 16 | `/pms/project` | admin-pms-project | (重定向) | `/pms` | list, edit, monitor, statistics | — | `/pms/project/list` | 是 | — |
| 17 | `/pms/project/list` | admin-pms-project-list | @/views/admin/pms/project/list/index.vue | `/pms/project` | — | 是 | — | 是 | — |
| 18 | `/pms/project/edit` | admin-pms-project-edit | @/views/admin/pms/project/edit/index.vue | `/pms/project` | — | 是 | — | 是 | — |
| 19 | `/pms/project/monitor` | admin-pms-project-monitor | @/views/admin/pms/project/monitor/index.vue | `/pms/project` | — | 是 | — | 是 | — |
| 20 | `/pms/project/statistics` | admin-pms-project-statistics | @/views/admin/pms/project/statistics/index.vue | `/pms/project` | — | 是 | — | 是 | — |
| 21 | `/pms/quality` | admin-pms-quality | (重定向) | `/pms` | review-summary, score, exception, standard-optimize, training | — | `/pms/quality/review-summary` | 是 | — |
| 22 | `/pms/quality/review-summary` | admin-pms-quality-review-summary | @/views/admin/pms/quality/review-summary/index.vue | `/pms/quality` | — | 是 | — | 是 | — |
| 23 | `/pms/quality/score` | admin-pms-quality-score | @/views/admin/pms/quality/score/index.vue | `/pms/quality` | — | 是 | — | 是 | — |
| 24 | `/pms/quality/exception` | admin-pms-quality-exception | @/views/admin/pms/quality/exception/index.vue | `/pms/quality` | — | 是 | — | 是 | — |
| 25 | `/pms/quality/standard-optimize` | admin-pms-quality-standard-optimize | @/views/admin/pms/quality/standard-optimize/index.vue | `/pms/quality` | — | 是 | — | 是 | — |
| 26 | `/pms/quality/training` | admin-pms-quality-training | @/views/admin/pms/quality/training/index.vue | `/pms/quality` | — | 是 | — | 是 | — |

## /developer

| # | 路径 | 名称 | 组件 | 父级 | 子路由 | 懒加载 | 重定向 | 受保护 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/developer` | — | ../views/developer/DeveloperLayout.vue | `顶层` | applications, applications/create, applications/detail, api-keys, api-keys/create, webhook-subscriptions, webhook-subscriptions/create, api-stats, sdks | 是 | — | 是 | — |
| 2 | `/developer/applications` | developer-applications | @/views/developer/developer-applications/index.vue | `/developer` | — | 是 | — | 是 | — |
| 3 | `/developer/applications/create` | developer-application-create | @/views/developer/developer-applications/create.vue | `/developer` | — | 是 | — | 是 | — |
| 4 | `/developer/applications/detail` | developer-application-detail | @/views/developer/developer-applications/detail.vue | `/developer` | — | 是 | — | 是 | — |
| 5 | `/developer/api-keys` | developer-api-keys | @/views/developer/developer-api-keys/index.vue | `/developer` | — | 是 | — | 是 | — |
| 6 | `/developer/api-keys/create` | developer-api-key-create | @/views/developer/developer-api-keys/create.vue | `/developer` | — | 是 | — | 是 | — |
| 7 | `/developer/webhook-subscriptions` | developer-webhook-subscriptions | @/views/developer/developer-webhook-subscriptions/index.vue | `/developer` | — | 是 | — | 是 | — |
| 8 | `/developer/webhook-subscriptions/create` | developer-webhook-subscription-create | @/views/developer/developer-webhook-subscriptions/create.vue | `/developer` | — | 是 | — | 是 | — |
| 9 | `/developer/api-stats` | developer-api-stats | @/views/developer/developer-api-stats/index.vue | `/developer` | — | 是 | — | 是 | — |
| 10 | `/developer/sdks` | developer-sdks | @/views/developer/developer-sdks/index.vue | `/developer` | — | 是 | — | 是 | — |

## 嵌套路由与 Outlet / 子路由挂载位置

| 父路由 (布局) | 布局组件 | 子路由数量 | 挂载说明 |
|---|---|---|---|
| `/merchant/his` | (布局/分组) | 7 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/merchant/his/medical-record` | (布局/分组) | 3 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/merchant/his/treatment` | (布局/分组) | 3 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/merchant/his/examination` | (布局/分组) | 3 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/merchant/his/operating-room` | (布局/分组) | 3 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/merchant/his/medicine` | (布局/分组) | 4 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/merchant/his/hospitalization` | (布局/分组) | 3 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/merchant/erp` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/erp/inventory` | (布局/分组) | 9 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/merchant/erp/purchase` | (布局/分组) | 6 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/merchant/erp/sales` | (布局/分组) | 7 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/merchant/erp/warehouse` | (布局/分组) | 6 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/merchant/erp/finance` | (布局/分组) | 7 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/user` | ../views/user/UserLayout.vue | 57 | 有布局组件：子路由渲染于该组件内的 <Outlet /> |
| `/user/finance/credit` | (布局/分组) | 2 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/user/finance/insurance` | (布局/分组) | 3 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/merchant` | ../views/merchant/MerchantLayout.vue | 39 | 有布局组件：子路由渲染于该组件内的 <Outlet /> |
| `/merchant/shop` | (重定向) | 6 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/kyc` | (重定向) | 4 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/oa` | @/views/merchant/oa/index.vue | 18 | 有布局组件：子路由渲染于该组件内的 <Outlet /> |
| `/merchant/pms` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/pms/service-items` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/pms/appointments` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/pms/service-records` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/pms/technicians` | (重定向) | 6 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/pms/analysis` | (重定向) | 6 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/crm` | (重定向) | 10 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/crm/customers` | (重定向) | 3 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/crm/members` | (重定向) | 3 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/crm/marketing` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/crm/service` | (重定向) | 4 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/crm/repurchase` | (重定向) | 3 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/finance/merchant-loan` | (重定向) | 4 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/credit` | (重定向) | 2 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/tier` | (重定向) | 2 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/merchant/exit` | (重定向) | 2 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin` | ../views/admin/AdminLayout.vue | 89 | 有布局组件：子路由渲染于该组件内的 <Outlet /> |
| `/admin/exceptions` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/crm` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/crm/users` | (重定向) | 4 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/crm/member-management` | (重定向) | 4 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/crm/marketing` | (重定向) | 4 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/crm/service` | (重定向) | 4 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/crm/reputation` | (重定向) | 3 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/risk` | (重定向) | 23 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/oa` | (重定向) | 21 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/bi` | @/views/admin/bi/layout/BILayout.vue | 19 | 有布局组件：子路由渲染于该组件内的 <Outlet /> |
| `/admin/bi/analysis` | @/views/admin/bi/analysis/index.vue | 5 | 有布局组件：子路由渲染于该组件内的 <Outlet /> |
| `/admin/erp` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/erp/shop` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/erp/product` | (重定向) | 4 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/erp/supply` | (重定向) | 4 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/erp/finance` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/erp/inventory` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/pms` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/pms/service` | (重定向) | 7 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/pms/appointment` | (重定向) | 4 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/pms/project` | (重定向) | 4 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/pms/quality` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/data-statistics` | (布局/分组) | 7 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/admin/exit` | (重定向) | 2 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/compliance` | (重定向) | 5 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/audit` | (重定向) | 7 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/finance` | (重定向) | 7 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/admin/finance/collection` | (布局/分组) | 2 | 无 component：由 React Router 默认渲染 <Outlet />；子路由挂载于此节点 |
| `/admin/workflow` | @/views/admin/AdminLayout.vue | 7 | 有布局组件：子路由渲染于该组件内的 <Outlet /> |
| `/admin/api-management` | (重定向) | 8 | 重定向父级：真实页面由 index 子路由承载，渲染于父级 <Outlet /> |
| `/developer` | ../views/developer/DeveloperLayout.vue | 9 | 有布局组件：子路由渲染于该组件内的 <Outlet /> |

> 顶层布局组件映射：`/user` → UserLayout，`/merchant` → MerchantLayout，`/admin` → AdminLayout，`/developer` → DeveloperLayout，`/admin/bi` → BILayout。`/admin/erp/supply` 的子路由为绝对路径，由 adapter 提升并用无路径布局包装，保留父级 layout。

## 404 / 通配符

| # | 路径 | 名称 | 组件 | 父级 | 子路由 | 懒加载 | 重定向 | 受保护 | 标记 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `*` | — | `../views/error/NotFound` | 顶层 | — | 是 | — | 否 (公开) | 通配符; 404 兜底 |

## 默认路由 / 根重定向

| 路径 | 目标 | 说明 |
|---|---|---|
| `/` | `/user/home` | 根路径重定向 |
| `/user` (index) | `/user/home` | 用户端默认 |
| `/merchant` (index) | `/merchant/home` | 商家端默认 |
| `/admin` (index) | `/admin/dashboard` | 管理端默认 |
| `/developer` (redirect) | `/developer/applications` | 开发者中心默认 |

## 风险列表

### 审计警告（scripts/audit-routes.mjs，42 条）

1. 自指重定向（9 条）：`/merchant/pms/*`、`/merchant/crm/customers|members`、`/merchant/credit`、`/merchant/tier`、`/admin/crm/users|member-management` 的父级 redirect 指向自身，真实页面由空路径 index 子路由承载；adapter 已跳过 `<Navigate>`，但需确保 index 子路由存在，否则不可达。
2. 重复命名路由共享同一路径（34 条）：布局父路由与 index 子路由同路径（如 `/merchant/his` → `merchant-his` 与 `his-home`），`resolveRoute`/`getNamedRouteInfo` 命中第一条；命名跳转到 index 名称可能解析到父级，需确认导航目标。
3. detached 绝对子路径（5 条）：`/admin/erp/supply` 下的 `/admin/erp/supplier|purchase|logistics|cold-chain` 与 `/admin` 下的 `/pms` 脱离父路径，adapter 提升至公共父级并用无路径布局包装；若父级 layout 缺少 `<Outlet />` 则子页不渲染。
4. HIS 与 ERP 模块路由在 `rootRoutes` 为顶层记录（`/merchant/his`、`/merchant/erp`），未嵌套于 `/merchant` 布局下；页面是否自带布局需单独确认。
5. 工作流模块 `/admin/workflow` 使用 `@/views/admin/AdminLayout.vue` 作为 component，与 `/admin` 布局重复嵌套，可能双重布局。
6. Compliance 模块父路由 `/admin/compliance` 未设置 `requiresAuth`，仅子路由/页面可能无鉴权；需确认是否应继承认证。
7. OpenAPI 模块父路由 `/admin/api-management` 未设置 `requiresAuth` 或 `role`，但其父 `/admin` 已 requiresAuth+role=admin，有效受保护；仍建议显式声明。
8. BI 模块父路由 `/admin/bi` 设置 role=admin，但 children meta 仅 requiresAuth，role 继承有效；注意 `/admin/bi/layout/BILayout.vue` 为懒加载布局。
9. 风控/财务等模块部分子路由 meta 未显式 requiresAuth，但父级已声明，继承有效；权限码（permission）仅在运营类路由声明，其余依赖 role。
10. 404 仅根级 `*` 一个兜底，嵌套路径无局部 404；未匹配路径统一 NotFound。
11. 无查询参数声明：路由表未定义 query 参数，运行时 query 由 `resolveRoute`/`useSearchParams` 处理，类型约束弱。
12. 动态参数 54 条（含可选 `:id?`），缺省时 `resolveRoute` 抛错（必填）或生成空段（可选），需调用方传参。
13. 懒加载：全部组件路由经 `React.lazy`，但 `LegacyView` 兜底路径（无 views.ts 映射）不懒加载；审计显示 491 个视图全部有映射，LegacyView 兜底未触发。
14. 受保护路由 564 条，公开路由 9 条；登录页已登录访问会重定向到首页。
15. `/developer` 路由 meta.role 设为 `user`，与开发者中心语义可能不一致（应为 admin 或独立角色）。

### 高风险标记汇总

| 风险类型 | 数量 | 说明 |
|---|---|---|
| 自指重定向 | 9 | adapter 已处理，但 index 子路由必须存在 |
| 重定向路由 | 59 | 含默认首页重定向 |
| 动态参数路由 | 54 | 含可选参数 |
| 分组/布局 (Outlet) | 16 | 需父组件提供 <Outlet /> |
| detached 提升 | 5 | adapter 处理，需验证布局 |
| 公开路由 | 9 | 登录/注册/关于等 |
| 404 兜底 | 1 | 根级 `*` |

