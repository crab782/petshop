# React 组件基线清单（petshop-react/src）

扫描范围：`petshop-react/src` 下所有 `.tsx/.jsx` 文件。
文件数：1132。

## 组件/Hook 清单

| 文件路径 | 组件/Hook 名 | Hooks | Props | 副作用 | 清理 | 关键 Hook 位置 | 风险标记 |
|---|---|---|---|---|---|---|---|
| src/App.tsx | App | useAppStore, useEffect | - | effect, subscription, browser-api | yes | useEffect:L18,22,29 | complex-effect |
| src/migrated/views/AboutView.tsx | AboutViewPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/HomeView.tsx | HomeViewPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/home/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/compliance/pet-identity/archive.tsx | ArchivePage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/compliance/pet-identity/chip.tsx | ChipPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/compliance/pet-identity/create.tsx | CreatePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/compliance/pet-identity/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/compliance/pet-identity/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/login/Login.tsx | LoginPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/login/Register.tsx | RegisterPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/UserLayout.tsx | UserLayoutPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/user/auction-list/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/user-favorites/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/announcement-detail/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/addresses/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/user/medical-record/detail.tsx | DetailPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/user/medical-record/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/insurance/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/user-announcements/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/user/auction-detail/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup |
| src/migrated/views/user/service-detail/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/appointment-confirm/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/user/membership/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/user-profile/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/reminder/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/my-reviews/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/check-in/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup |
| src/migrated/views/user/adoption-apply/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/user-cart/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/pay/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup; large-component |
| src/migrated/views/user/breeding-detail/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/user/user-pets/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/health-package/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/search/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/user/breeding-list/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/user-shop/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/pet-edit/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/user/user-orders/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/user/urgent-transfer-list/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/adoption-list/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/user-reviews/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/user-appointments/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/user/service-list/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/user-book/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/order-detail/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/user/notifications/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/user-home/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup |
| src/migrated/views/user/pay-success/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/user/components/RecommendProductsDialog.tsx | RecommendProductsDialogPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/message/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | large-component |
| src/migrated/views/user/message/preference.tsx | PreferencePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/user-services/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/profile-edit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/finance/installment/calculator.tsx | CalculatorPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/finance/installment/my-orders.tsx | MyOrdersPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/finance/installment/order-detail.tsx | OrderDetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/finance/installment/plans.tsx | PlansPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/product-detail/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/checkout/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup; large-component |
| src/migrated/views/user/user-merchant/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/user/urgent-transfer-detail/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/user/adoption-detail/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/Login.tsx | LoginPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/MerchantLayout.tsx | MerchantLayoutPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/merchant/Register.tsx | RegisterPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/statistics/revenue.tsx | RevenuePage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/product-edit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/qualification/detail.tsx | DetailPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/qualification/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/qualification/review.tsx | ReviewPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/qualification/upload.tsx | UploadPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/credit/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/credit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/merchant-products/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/home/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/medical-record/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/medical-record/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/medical-record/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/staff/attendance.tsx | AttendancePage | useCompatSetup | - | async/request, browser-api | - | - | large-component |
| src/migrated/views/merchant/staff/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/staff/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/staff/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/staff/salary.tsx | SalaryPage | useCompatSetup | - | async/request, browser-api | - | - | large-component |
| src/migrated/views/merchant/service-edit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/reviews/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/prescription/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/prescription/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/roles/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/roles/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/service-pricing/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/merchant-home/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/merchant/oa/statistics/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/merchant/oa/materials/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/materials/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/materials/upload.tsx | UploadPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/oa/documents/create.tsx | CreatePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/documents/detail.tsx | DetailPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/oa/documents/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/documents/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/tasks/create.tsx | CreatePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/tasks/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/tasks/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/tasks/kanban.tsx | KanbanPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/meetings/create.tsx | CreatePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/meetings/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/meetings/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/meetings/minutes.tsx | MinutesPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/approvals/create.tsx | CreatePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/approvals/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/approvals/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/oa/approvals/process.tsx | ProcessPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/hospitalization/admit.tsx | AdmitPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/hospitalization/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/auction-manage/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/operating-room/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/operating-room/schedule.tsx | SchedulePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/service-exceptions/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/pms/service-items/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/service-items/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/service-package/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/service-standard/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/appointments/allocation.tsx | AllocationPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/pms/appointments/calendar.tsx | CalendarPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/pms/appointments/edit.tsx | EditPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/pms/appointments/index.tsx | IndexPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/pms/appointments/queue.tsx | QueuePage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/pms/service-process-monitor/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/analysis/index.tsx | IndexPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/pms/analysis/performance.tsx | PerformancePage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/pms/analysis/popularity.tsx | PopularityPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/pms/analysis/revenue.tsx | RevenuePage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/pms/analysis/satisfaction.tsx | SatisfactionPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/pms/analysis/service-volume.tsx | ServiceVolumePage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/pms/service-quality/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/service-records/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/service-records/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/pms/service-process/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/service-feedback/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/technicians/assessment.tsx | AssessmentPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/merchant/pms/technicians/commission.tsx | CommissionPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/technicians/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/technicians/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/pms/technicians/leave.tsx | LeavePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/technicians/schedule.tsx | SchedulePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/technicians/leave/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms/technicians/schedule/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/pms/technicians/schedule/stats.tsx | StatsPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/merchant/his/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/medical-record/detail.tsx | DetailPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/his/medical-record/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/medical-record/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/his/hospitalization/admit.tsx | AdmitPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/hospitalization/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/hospitalization/index.tsx | IndexPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/his/operating-room/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/operating-room/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/operating-room/schedule.tsx | SchedulePage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/his/treatment/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/treatment/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/treatment/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/examination/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/examination/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/examination/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/medicine/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/his/medicine/index.tsx | IndexPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/his/medicine/prescription.tsx | PrescriptionPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/his/medicine/stock.tsx | StockPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/treatment-order/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/crm/dashboard/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/merchant/crm/members/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/members/expiring.tsx | ExpiringPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/crm/members/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/marketing/promotions/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/crm/marketing/campaigns/edit.tsx | EditPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/crm/marketing/campaigns/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/marketing/stats/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/merchant/crm/marketing/coupons/edit.tsx | EditPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/crm/marketing/coupons/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/tags/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/points/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/crm/customers/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/customers/edit.tsx | EditPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/crm/customers/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/levels/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/repurchase/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/merchant/crm/repurchase/reminder/index.tsx | IndexPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/crm/repurchase/referrals/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/repurchase/reminders/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/repurchase/analysis/index.tsx | IndexPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/crm/repurchase/recommendation/index.tsx | IndexPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/crm/service/requests/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/service/requests/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/service/surveys/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/service/complaints/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/crm/service/satisfaction/index.tsx | IndexPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/crm/followups/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/merchant-orders/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/product-reviews/index.tsx | ProductReviewsIndexPage | - | - | - | - | - | - |
| src/migrated/views/merchant/merchant-product-orders/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/shop-settings/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup; large-component |
| src/migrated/views/merchant/stats-appointments/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/shop-staff/index.tsx | IndexPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/merchant-appointments/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | large-component |
| src/migrated/views/merchant/merchant-reviews/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/shop-info/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/shop-info/qualification.tsx | QualificationPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/shop-info/status.tsx | StatusPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/appointments/allocation.tsx | AllocationPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/appointments/calendar.tsx | CalendarPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/appointments/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/appointments/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/merchant/appointments/queue.tsx | QueuePage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup |
| src/migrated/views/merchant/exit/apply.tsx | ApplyPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/exit/status.tsx | StatusPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/services/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/queue/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup |
| src/migrated/views/merchant/merchant-services/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/kyc/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/kyc/legal.tsx | LegalPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/kyc/operator.tsx | OperatorPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/kyc/vet.tsx | VetPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/tier/benefits.tsx | BenefitsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/tier/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/settings/announcements.tsx | AnnouncementsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/settings/pricing.tsx | PricingPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/settings/promotions.tsx | PromotionsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/settings/rules.tsx | RulesPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/schedule/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/schedule/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/examination/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/examination/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/shop-statistics/index.tsx | IndexPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/merchant/stats-revenue/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/erp/purchase/check.tsx | CheckPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/erp/purchase/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/erp/purchase/order-list.tsx | OrderListPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/erp/purchase/plan.tsx | PlanPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/erp/purchase/report.tsx | ReportPage | useCompatSetup | - | timer, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/merchant/erp/purchase/supplier-list.tsx | SupplierListPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/erp/sales/analysis.tsx | AnalysisPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/merchant/erp/sales/average-order.tsx | AverageOrderPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/merchant/erp/sales/discount.tsx | DiscountPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/erp/sales/exception.tsx | ExceptionPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/erp/sales/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/erp/sales/ranking.tsx | RankingPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/merchant/erp/sales/statistics.tsx | StatisticsPage | useCompatSetup | - | timer, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/merchant/erp/warehouse/cold-chain.tsx | ColdChainPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/erp/warehouse/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/erp/warehouse/location.tsx | LocationPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/erp/warehouse/shelf-list.tsx | ShelfListPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/erp/warehouse/staff.tsx | StaffPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/erp/warehouse/warehouse-list.tsx | WarehouseListPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/erp/inventory/check.tsx | CheckPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/erp/inventory/in-record.tsx | InRecordPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/erp/inventory/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/merchant/erp/inventory/ledger.tsx | LedgerPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/erp/inventory/out-record.tsx | OutRecordPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/erp/inventory/product-list.tsx | ProductListPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/erp/inventory/report.tsx | ReportPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/merchant/erp/inventory/transfer.tsx | TransferPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/erp/inventory/warning.tsx | WarningPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/erp/finance/cost.tsx | CostPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/erp/finance/expense.tsx | ExpensePage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/erp/finance/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/erp/finance/invoice.tsx | InvoicePage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup; large-component |
| src/migrated/views/merchant/erp/finance/profit.tsx | ProfitPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/erp/finance/reconciliation.tsx | ReconciliationPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/merchant/erp/finance/reports.tsx | ReportsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/categories/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/referral/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/finance/merchant-loan/apply.tsx | ApplyPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/finance/merchant-loan/loan-detail.tsx | LoanDetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/finance/merchant-loan/my-loans.tsx | MyLoansPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/finance/merchant-loan/products.tsx | ProductsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/shop-edit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/application/chain.tsx | ChainPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/application/enterprise.tsx | EnterprisePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/application/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/application/individual.tsx | IndividualPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/application/status.tsx | StatusPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/merchant/pms-analysis/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/pms-analysis/performance.tsx | PerformancePage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/pms-analysis/popularity.tsx | PopularityPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/pms-analysis/revenue.tsx | RevenuePage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/pms-analysis/satisfaction.tsx | SatisfactionPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/merchant/pms-analysis/service-volume.tsx | ServiceVolumePage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/forgot-password/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup |
| src/migrated/views/developer/DeveloperLayout.tsx | DeveloperLayoutPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/developer/developer-sdks/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/developer/developer-applications/create.tsx | CreatePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/developer/developer-applications/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/developer/developer-applications/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/developer/developer-api-stats/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/developer/developer-webhook-subscriptions/create.tsx | CreatePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/developer/developer-webhook-subscriptions/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/developer/developer-api-keys/create.tsx | CreatePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/developer/developer-api-keys/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/AdminLayout.tsx | AdminLayoutPage | useCompatSetup | - | async/request, browser-api | - | - | large-component |
| src/migrated/views/admin/AnalyticsDashboard.tsx | AnalyticsDashboardPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/Login.tsx | LoginPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/Register.tsx | RegisterPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/kyc-review.tsx | KycReviewPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/workflow/instances/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/workflow/tasks/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/workflow/definitions/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/workflow/designer/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/document/create.tsx | CreatePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/document/detail.tsx | DetailPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/document/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/credit/adjust.tsx | AdjustPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/credit/statistics.tsx | StatisticsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/shop-audit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/category-logs/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/category-logs/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/operation-roles/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/operation-attendance/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pricing-rules/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-api-permissions/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-api-permissions/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-dashboard/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-products/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/product-manage/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/group-buying/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pet-type-config/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/category-access-rules/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/category-access-rules/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/category-access-rules/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/category-access-rules/validate.tsx | ValidatePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/roles/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/transaction-rules/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/platform-settings/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/oa/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/oa/document/detail.tsx | DetailPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/oa/document/edit.tsx | EditPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/oa/document/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/oa/material-category/index.tsx | IndexPage | useCompatSetup | - | timer | no | - | missing-cleanup |
| src/migrated/views/admin/oa/approval-process/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/oa/meeting-room/index.tsx | IndexPage | useCompatSetup | - | timer | no | - | missing-cleanup |
| src/migrated/views/admin/oa/material/detail.tsx | DetailPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/oa/material/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/oa/material/upload.tsx | UploadPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/oa/approval-todo/index.tsx | IndexPage | useCompatSetup | - | timer | no | - | missing-cleanup |
| src/migrated/views/admin/oa/task/create.tsx | CreatePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/oa/task/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/oa/task/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/oa/task/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/oa/task/my-tasks.tsx | MyTasksPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/oa/meeting/booking.tsx | BookingPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/oa/meeting/create.tsx | CreatePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/oa/meeting/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/oa/meeting/index.tsx | IndexPage | useCompatSetup | - | timer | no | - | missing-cleanup |
| src/migrated/views/admin/oa/approval/detail.tsx | DetailPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/oa/approval/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/oa/approval/process.tsx | ProcessPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/oa/approval-done/index.tsx | IndexPage | useCompatSetup | - | timer | no | - | missing-cleanup |
| src/migrated/views/admin/department/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/operations/shop-qualification/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/operations/shop-closure/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/admin-activities/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-reviews/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/data-statistics/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/data-statistics/orders.tsx | OrdersPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/data-statistics/products.tsx | ProductsPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/data-statistics/revenue.tsx | RevenuePage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/data-statistics/shops.tsx | ShopsPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/data-statistics/users.tsx | UsersPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/data-statistics/warning.tsx | WarningPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/marketing-channel/index.tsx | IndexPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/admin/flash-sale/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-webhook-events/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-webhook-events/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/announcement-edit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-services/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/admin-api-applications/audit.tsx | AuditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-api-applications/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/service-category/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | large-component |
| src/migrated/views/admin/bi/dashboard/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/bi/dashboard/optimized.tsx | OptimizedPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/bi/alerts-logs/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/bi/alert-actions/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/bi/region-heatmap/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, subscription, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/bi/layout/BILayout.tsx | BILayoutPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/bi/recommendations/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/bi/recommendations/[id]/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/bi/predictions/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/bi/alerts/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/bi/alerts/create/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/bi/collection-logs/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/bi/reports/index.tsx | BiReportsPage | useEffect, useNavigate, useState | - | effect, async/request, timer, browser-api | no | useEffect:L48 | async-no-guard; missing-cleanup |
| src/migrated/views/admin/bi/reports/view/index.tsx | BiReportViewPage | useEffect, useNavigate, useSearchParams, useState | - | effect, async/request | no | useEffect:L33 | async-no-guard |
| src/migrated/views/admin/bi/reports/create/index.tsx | BiReportCreatePage | useEffect, useForm, useNavigate, useSearchParams, useState | - | effect, async/request | no | useEffect:L25 | async-no-guard |
| src/migrated/views/admin/bi/reports/scheduled/index.tsx | BiReportScheduledPage | useEffect, useNavigate, useSearchParams, useState | - | effect, async/request | no | useEffect:L34 | async-no-guard |
| src/migrated/views/admin/bi/merchant-weights/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/bi/collection/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/bi/analysis/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/bi/analysis/marketing/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/bi/analysis/shops/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/bi/analysis/users/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/bi/analysis/products/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/bi/analysis/multi-dimension/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/bi/realtime-dashboard/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, event-listener, subscription, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/bi/components/RealtimeChart.tsx | RealtimeChartPage | useCompatSetup | - | async/request, event-listener, subscription, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/bi/components/RealtimeMetricCard.tsx | RealtimeMetricCardPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/bi/components/RegionHeatmap.tsx | RegionHeatmapPage | useCompatSetup | - | async/request, event-listener, subscription, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/bi/components/RegionSelector.tsx | RegionSelectorPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/bi/components/VirtualScrollDemo.tsx | VirtualScrollDemoPage | useCompatSetup | - | timer | no | - | missing-cleanup |
| src/migrated/views/admin/service-templates/detail.tsx | DetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/service-templates/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/service-templates/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/service-templates/preview.tsx | PreviewPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/merchant-detail/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/dashboard/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/pms/appointment/overview/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/pms/appointment/resource/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | large-component |
| src/migrated/views/admin/pms/appointment/exception/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/pms/appointment/monitor/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/pms/quality/standard-optimize/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/quality/training/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/quality/review-summary/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/quality/exception/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/pms/quality/score/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/project/statistics/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/project/edit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/pms/project/list/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/project/monitor/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/service/quality-monitor/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/service/suggestion/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/pms/service/audit-list/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/service/violation/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/service/category/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/service/standard/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pms/service/price-guide/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/bi-dashboard/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, subscription, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/crm/customer-service/agents.tsx | AgentsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/crm/customer-service/performance.tsx | PerformancePage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/crm/customer-service/ticket-detail.tsx | TicketDetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/crm/customer-service/tickets.tsx | TicketsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/crm/reputation/incentives.tsx | IncentivesPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/crm/reputation/reviews.tsx | ReviewsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/crm/reputation/statistics.tsx | StatisticsPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/crm/marketing/analytics.tsx | AnalyticsPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/crm/marketing/campaign-edit.tsx | CampaignEditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/crm/marketing/campaigns.tsx | CampaignsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/crm/marketing/coupons.tsx | CouponsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/crm/user-management/churn.tsx | ChurnPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/crm/user-management/detail.tsx | DetailPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/crm/user-management/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/crm/user-management/risk.tsx | RiskPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/crm/member-management/complaints.tsx | ComplaintsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/crm/member-management/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/crm/member-management/level.tsx | LevelPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/crm/member-management/statistics.tsx | StatisticsPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/admin-audit-alert/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/satisfaction-survey/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/platform-announcement/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/privacy-config/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-audit-operation-log/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/approval-process/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/platform-info/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/analytics/dashboard/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/analytics/business/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/analytics/user/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/analytics/service/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/analytics/custom-report/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/promotion-rules/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/operation-users/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/operation-users/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/compliance-audit/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | large-component |
| src/migrated/views/admin/adoption-pets/index.tsx | IndexPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/admin/user-detail/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-merchants/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/platform-rule/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-users/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/exit/list.tsx | ListPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/exit/review.tsx | ReviewPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-audit-dashboard/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/technician-qualification/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | large-component |
| src/migrated/views/admin/admin-audit-rate-limit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/marketing-activity/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/service-dispute/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/category-config/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/admin-system/index.tsx | IndexPage | useCompatSetup | - | timer | no | - | missing-cleanup |
| src/migrated/views/admin/admin-sdk-versions/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-sdk-versions/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/review-audit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/risk/qualification/fake-detection/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/risk/qualification/shop/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/risk/qualification/expiry-reminder/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/risk/dashboard/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/risk/transaction/false-trade/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/transaction/malicious-order/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/transaction/brush-order/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/transaction/abnormal-warning/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/content/user-content/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/content/shop-content/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/risk/content/product-content/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/risk/warning/config/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/risk/warning/record/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/risk/data/compliance/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/data/access-monitor/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/data/anomaly-detection/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/rule/risk-model/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/rule/rule-config/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/security/attack-detection/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/security/system-security/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/security/payment-security/index.tsx | IndexPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/views/admin/risk/security/account-security/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/delivery-method-config/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/tier/statistics.tsx | StatisticsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-tasks/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/data-export/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/distribution/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/compliance-policy/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/approval-todo/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/message/template/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-audit-ip-blacklist/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/operation-performance/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/supply/purchase/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/supply/supplier/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/supply/logistics/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/supply/cold-chain/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/shop/level/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/shop/qualification/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/shop/audit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/shop/violation/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/erp/shop/closure/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/erp/inventory/summary/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/inventory/slow-moving/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/inventory/warning/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/inventory/expiring/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/inventory/transfer/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/finance/statement/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/finance/refund/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/finance/revenue/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/finance/deposit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/finance/commission/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/product/price/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/product/quality/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/product/audit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/erp/product/category/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/admin-audit-api-log/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/merchant-audit/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | large-component |
| src/migrated/views/admin/finance/claim-audit.tsx | ClaimAuditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/finance/installment-plans.tsx | InstallmentPlansPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/finance/insurance-products.tsx | InsuranceProductsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/finance/loan-audit.tsx | LoanAuditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/finance/merchant-loan-products.tsx | MerchantLoanProductsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/finance/overview.tsx | OverviewPage | useCompatSetup | - | async/request, timer, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/finance/risk-dashboard.tsx | RiskDashboardPage | useCompatSetup | - | - | - | - | - |
| src/migrated/views/admin/appointment-rules/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/operation-salary/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/trade-mode-config/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/exception-management/statistics/index.tsx | IndexPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup; large-component |
| src/migrated/views/admin/exception-management/audit/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/exception-management/list/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/exception-management/rules/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/exception-management/detail/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/product-categories/attribute-edit.tsx | AttributeEditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/product-categories/attributes.tsx | AttributesPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/product-categories/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/product-categories/import.tsx | ImportPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup |
| src/migrated/views/admin/product-categories/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/service-categories/edit.tsx | EditPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/service-categories/import.tsx | ImportPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/service-categories/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/admin/service-categories/tree.tsx | TreePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/pet-type/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/admin/admin-audit-login-log/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/admin-announcements/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/admin/approval-done/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/risk-control/dashboard/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/risk-control/image-audits/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/risk-control/price-monitors/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/risk-control/sensitive-words/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | large-component |
| src/migrated/views/risk-control/brush-orders/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/risk-control/audit-logs/index.tsx | IndexPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/views/risk-control/rules/index.tsx | IndexPage | useCompatSetup | - | async/request | - | - | large-component |
| src/migrated/views/finance/credit/assessment-detail.tsx | AssessmentDetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/finance/credit/my-score.tsx | MyScorePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/finance/insurance/my-claims.tsx | MyClaimsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/finance/insurance/my-policies.tsx | MyPoliciesPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/finance/insurance/products.tsx | ProductsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/finance/collection/record-detail.tsx | RecordDetailPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/views/finance/collection/records.tsx | RecordsPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/AdminCard.tsx | AdminCardPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/Button.tsx | ButtonPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/Card.tsx | CardPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/DeliveryMethodSelector.tsx | DeliveryMethodSelectorPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/DocumentPreview.tsx | DocumentPreviewPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/components/DocumentPreviewDialog.tsx | DocumentPreviewDialogPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/HelloWorld.tsx | HelloWorldPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/Icon.tsx | IconPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ImageGallery.tsx | ImageGalleryPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/MerchantCard.tsx | MerchantCardPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/OaMessageCenter.tsx | OaMessageCenterPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup |
| src/migrated/components/ProductTypeTag.tsx | ProductTypeTagPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/RecommendProductsDialog.tsx | RecommendProductsDialogPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ReviewCard.tsx | ReviewCardPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/SkuGenerator.tsx | SkuGeneratorPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/TheWelcome.tsx | TheWelcomePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/VideoPlayer.tsx | VideoPlayerPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/WelcomeItem.tsx | WelcomeItemPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/integration/BreedSelector.tsx | BreedSelectorPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/integration/DocCollaboration.tsx | DocCollaborationPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/components/integration/ExpressLabel.tsx | ExpressLabelPage | useCompatSetup | - | browser-api | - | - | - |
| src/migrated/components/integration/IndustryData.tsx | IndustryDataPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/integration/LogisticsSelector.tsx | LogisticsSelectorPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/integration/LogisticsTracker.tsx | LogisticsTrackerPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/integration/MapDisplay.tsx | MapDisplayPage | useCompatSetup | - | async/request, event-listener, subscription, browser-api | no | - | missing-cleanup |
| src/migrated/components/integration/MedicalInfo.tsx | MedicalInfoPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/integration/Navigation.tsx | NavigationPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/components/integration/OnlineEditor.tsx | OnlineEditorPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/integration/PaymentQRCode.tsx | PaymentQRCodePage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/components/integration/PaymentSelector.tsx | PaymentSelectorPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/integration/PaymentStatus.tsx | PaymentStatusPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/integration/ServiceLocation.tsx | ServiceLocationPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/components/integration/StoreLocation.tsx | StoreLocationPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/components/integration/ToolSelector.tsx | ToolSelectorPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/integration/VideoEditor.tsx | VideoEditorPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup; large-component |
| src/migrated/components/integration/WalkingRoute.tsx | WalkingRoutePage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/components/charts/BaseChart.tsx | BaseChartPage | useCompatSetup | - | async/request, event-listener, subscription, browser-api | no | - | missing-cleanup |
| src/migrated/components/charts/StatCard.tsx | StatCardPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/icons/IconCommunity.tsx | IconCommunityPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/icons/IconDocumentation.tsx | IconDocumentationPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/icons/IconEcosystem.tsx | IconEcosystemPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/icons/IconSupport.tsx | IconSupportPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/icons/IconTooling.tsx | IconToolingPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/analytics/EventDistributionChart.tsx | EventDistributionChartPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/analytics/EventTable.tsx | EventTablePage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/analytics/EventTrendChart.tsx | EventTrendChartPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/select/Select.tsx | SelectPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/select/SelectContent.tsx | SelectContentPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/select/SelectItem.tsx | SelectItemPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/select/SelectLabel.tsx | SelectLabelPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/select/SelectSeparator.tsx | SelectSeparatorPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/select/SelectTrigger.tsx | SelectTriggerPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/select/SelectValue.tsx | SelectValuePage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/select/SelectViewport.tsx | SelectViewportPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dialog/Dialog.tsx | DialogPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dialog/DialogContent.tsx | DialogContentPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dialog/DialogDescription.tsx | DialogDescriptionPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dialog/DialogFooter.tsx | DialogFooterPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dialog/DialogHeader.tsx | DialogHeaderPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dialog/DialogPortal.tsx | DialogPortalPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dialog/DialogTitle.tsx | DialogTitlePage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dialog/DialogTrigger.tsx | DialogTriggerPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/label/Label.tsx | LabelPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/tabs/Tabs.tsx | TabsPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/tabs/TabsContent.tsx | TabsContentPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/tabs/TabsList.tsx | TabsListPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/tabs/TabsTrigger.tsx | TabsTriggerPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/badge/Badge.tsx | BadgePage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/checkbox/Checkbox.tsx | CheckboxPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/date-picker/DatePicker.tsx | DatePickerPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/alert/Alert.tsx | AlertPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/alert/AlertDescription.tsx | AlertDescriptionPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/alert/AlertTitle.tsx | AlertTitlePage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/textarea/Textarea.tsx | TextareaPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/dropdown-menu/DropdownMenu.tsx | DropdownMenuPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dropdown-menu/DropdownMenuContent.tsx | DropdownMenuContentPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dropdown-menu/DropdownMenuItem.tsx | DropdownMenuItemPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dropdown-menu/DropdownMenuLabel.tsx | DropdownMenuLabelPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dropdown-menu/DropdownMenuSeparator.tsx | DropdownMenuSeparatorPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/dropdown-menu/DropdownMenuTrigger.tsx | DropdownMenuTriggerPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/skeleton/Skeleton.tsx | SkeletonPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/file-upload/FileUpload.tsx | FileUploadPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/button/Button.tsx | ButtonPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/alert-dialog/AlertDialog.tsx | AlertDialogPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/alert-dialog/AlertDialogAction.tsx | AlertDialogActionPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/alert-dialog/AlertDialogCancel.tsx | AlertDialogCancelPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/alert-dialog/AlertDialogContent.tsx | AlertDialogContentPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/alert-dialog/AlertDialogDescription.tsx | AlertDialogDescriptionPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/alert-dialog/AlertDialogFooter.tsx | AlertDialogFooterPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/alert-dialog/AlertDialogHeader.tsx | AlertDialogHeaderPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/alert-dialog/AlertDialogTitle.tsx | AlertDialogTitlePage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/input/Input.tsx | InputPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/switch/Switch.tsx | SwitchPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/progress/Progress.tsx | ProgressPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/card/Card.tsx | CardPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/card/CardContent.tsx | CardContentPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/card/CardDescription.tsx | CardDescriptionPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/card/CardFooter.tsx | CardFooterPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/card/CardHeader.tsx | CardHeaderPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/card/CardTitle.tsx | CardTitlePage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/avatar/Avatar.tsx | AvatarPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/avatar/AvatarFallback.tsx | AvatarFallbackPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/avatar/AvatarImage.tsx | AvatarImagePage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/table/Table.tsx | TablePage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/table/TableBody.tsx | TableBodyPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/table/TableCaption.tsx | TableCaptionPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/table/TableCell.tsx | TableCellPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/table/TableFooter.tsx | TableFooterPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/table/TableHead.tsx | TableHeadPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/table/TableHeader.tsx | TableHeaderPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/table/TableRow.tsx | TableRowPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/ui/radio-group/RadioGroup.tsx | RadioGroupPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/ui/radio-group/RadioGroupItem.tsx | RadioGroupItemPage | useCompatSetup | - | - | - | - | - |
| src/migrated/components/MessageCenter/index.tsx | IndexPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup |
| src/migrated/components/mobile/MobileActionSheet.tsx | MobileActionSheetPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/components/mobile/MobileButton.tsx | MobileButtonPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/mobile/MobileCard.tsx | MobileCardPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/mobile/MobileContainer.tsx | MobileContainerPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/components/mobile/MobileDateTimePicker.tsx | MobileDateTimePickerPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/mobile/MobileDialog.tsx | MobileDialogPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/components/mobile/MobileDrawer.tsx | MobileDrawerPage | useCompatSetup | - | async/request, browser-api | - | - | - |
| src/migrated/components/mobile/MobileInfiniteScroll.tsx | MobileInfiniteScrollPage | useCompatSetup | - | event-listener | no | - | missing-cleanup |
| src/migrated/components/mobile/MobileInput.tsx | MobileInputPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/mobile/MobileList.tsx | MobileListPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/mobile/MobileLoading.tsx | MobileLoadingPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/mobile/MobileLongPress.tsx | MobileLongPressPage | useCompatSetup | - | async/request, timer, browser-api | no | - | missing-cleanup |
| src/migrated/components/mobile/MobileNavbar.tsx | MobileNavbarPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/mobile/MobilePicker.tsx | MobilePickerPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/mobile/MobilePullRefresh.tsx | MobilePullRefreshPage | useCompatSetup | - | async/request, timer, event-listener | no | - | missing-cleanup |
| src/migrated/components/mobile/MobileSwipeCell.tsx | MobileSwipeCellPage | useCompatSetup | - | async/request, event-listener, browser-api | no | - | missing-cleanup |
| src/migrated/components/mobile/MobileTabBar.tsx | MobileTabBarPage | useCompatSetup | - | async/request | - | - | - |
| src/migrated/components/mobile/MobileToast.tsx | MobileToastPage | useCompatSetup | - | async/request, timer | no | - | missing-cleanup |
| src/migrated/components/mobile/MobileUploader.tsx | MobileUploaderPage | useCompatSetup | - | async/request | - | - | - |
| src/permissions/Can.tsx | Can | useCurrentPermissions, useCurrentRole | { permission, permissions, mode, all = false, role, roles, renderMode = 'remo... | - | - | - | - |
| src/views/error/NotFound.tsx | NotFound | - | - | - | - | - | - |
| src/views/user/AddressEdit.tsx | AddressEdit | - | - | - | - | - | - |
| src/views/user/AddressList.tsx | AddressList | - | - | - | - | - | - |
| src/views/user/AdoptionApply.tsx | AdoptionApply | useNavigate, useState | - | - | - | - | large-component |
| src/views/user/AdoptionDetail.tsx | AdoptionDetail | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L31; useRef:L48 | async-no-guard |
| src/views/user/AdoptionList.tsx | AdoptionList | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L63; useRef:L79 | - |
| src/views/user/AnnouncementDetail.tsx | AnnouncementDetail | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L27; useRef:L47 | async-no-guard |
| src/views/user/AppointmentConfirm.tsx | AppointmentConfirm | useEffect, useForm, useLocation, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L24; useRef:L67 | async-no-guard |
| src/views/user/AppointmentCreate.tsx | AppointmentCreate | - | - | - | - | - | - |
| src/views/user/AppointmentDetail.tsx | AppointmentDetail | - | - | - | - | - | - |
| src/views/user/AppointmentList.tsx | AppointmentList | - | - | - | - | - | - |
| src/views/user/AuctionDetail.tsx | AuctionDetail | useCallback, useEffect, useNavigate, useState | - | effect, async/request, timer | yes | useEffect:L49,55; useCallback:L35 | - |
| src/views/user/AuctionList.tsx | AuctionList | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L79; useRef:L95 | - |
| src/views/user/BreedingDetail.tsx | BreedingDetail | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L38; useRef:L55 | async-no-guard |
| src/views/user/BreedingList.tsx | BreedingList | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L53; useRef:L69 | async-no-guard |
| src/views/user/CheckIn.tsx | CheckIn | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L33; useRef:L52 | async-no-guard |
| src/views/user/Checkout.tsx | Checkout | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L39; useRef:L65 | async-no-guard |
| src/views/user/CouponList.tsx | CouponList | - | - | - | - | - | - |
| src/views/user/Favorites.tsx | Favorites | - | - | - | - | - | - |
| src/views/user/HealthPackage.tsx | HealthPackagePage | useEffect, useNavigate, useState | - | effect, async/request | no | useEffect:L21 | async-no-guard |
| src/views/user/HomePage.tsx | HomePage | - | - | - | - | - | - |
| src/views/user/Insurance.tsx | Insurance | useEffect, useNavigate, useState | - | effect, async/request | no | useEffect:L30 | async-no-guard |
| src/views/user/MedicalRecordDetail.tsx | MedicalRecordDetailPage | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L32; useRef:L49 | - |
| src/views/user/MedicalRecordList.tsx | MedicalRecordList | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L30; useRef:L47 | async-no-guard |
| src/views/user/Membership.tsx | Membership | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L12; useRef:L31 | async-no-guard |
| src/views/user/MessageList.tsx | MessageList | - | - | - | - | - | - |
| src/views/user/OrderDetail.tsx | OrderDetail | - | - | - | - | - | - |
| src/views/user/OrderList.tsx | OrderList | - | - | - | - | - | - |
| src/views/user/Pay.tsx | Pay | useCallback, useEffect, useNavigate, useSearchParams, useState | - | effect, async/request, timer, browser-api | yes | useEffect:L46,50; useCallback:L33 | - |
| src/views/user/PaySuccess.tsx | PaySuccess | useEffect, useNavigate, useRef, useSearchParams, useState | - | effect, async/request | no | useEffect:L34; useRef:L51 | - |
| src/views/user/PetEdit.tsx | PetEdit | useEffect, useForm, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L29; useRef:L59 | async-no-guard |
| src/views/user/ProductDetail.tsx | ProductDetail | useEffect, useNavigate, useState | - | effect, async/request | no | useEffect:L58 | async-no-guard; large-component |
| src/views/user/Profile.tsx | Profile | - | - | - | - | - | - |
| src/views/user/ProfileEdit.tsx | ProfileEdit | useEffect, useForm, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L32; useRef:L59 | async-no-guard |
| src/views/user/RefundDetail.tsx | RefundDetail | - | - | - | - | - | - |
| src/views/user/RefundList.tsx | RefundList | - | - | - | - | - | - |
| src/views/user/Reminder.tsx | Reminder | useEffect, useForm, useMemo, useRef, useState | - | effect, async/request | no | useEffect:L99; useMemo:L64,93; useRef:L118,129 | many-states; large-component |
| src/views/user/ReviewCreate.tsx | ReviewCreate | - | - | - | - | - | - |
| src/views/user/ReviewList.tsx | ReviewList | - | - | - | - | - | - |
| src/views/user/Search.tsx | SearchPage | useCallback, useEffect, useNavigate, useSearchParams, useState | - | effect, async/request | no | useEffect:L85,90; useCallback:L44,53,62 | - |
| src/views/user/ServiceDetail.tsx | ServiceDetail | useEffect, useForm, useNavigate, useState | - | effect, async/request | no | useEffect:L62 | async-no-guard; large-component |
| src/views/user/ServiceList.tsx | ServiceList | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L34,38; useRef:L55,75 | async-no-guard |
| src/views/user/Settings.tsx | Settings | - | - | - | - | - | - |
| src/views/user/UrgentTransferDetail.tsx | UrgentTransferDetail | useEffect, useNavigate, useRef, useState | - | effect, async/request, browser-api | no | useEffect:L49; useRef:L67 | async-no-guard; large-component |
| src/views/user/UrgentTransferList.tsx | UrgentTransferList | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L113,123; useMemo:L67,117; useRef:L140 | async-no-guard; large-component |
| src/views/user/UserAnnouncements.tsx | UserAnnouncements | useEffect, useNavigate, useRef, useState | - | effect, async/request, browser-api | no | useEffect:L31; useRef:L53,67 | async-no-guard |
| src/views/user/UserAppointments.tsx | UserAppointments | useEffect, useForm, useNavigate, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L53; useRef:L86 | - |
| src/views/user/UserCart.tsx | UserCart | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L40; useRef:L58 | async-no-guard |
| src/views/user/UserHome.tsx | UserHome | useEffect, useNavigate, useRef, useState, useToken | - | effect, async/request | no | useEffect:L35; useRef:L59 | - |
| src/views/user/UserMerchant.tsx | UserMerchant | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L45; useMemo:L123; useRef:L70 | async-no-guard |
| src/views/user/UserOrders.tsx | UserOrders | useEffect, useForm, useNavigate, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L58; useRef:L91 | large-component |
| src/views/user/UserPets.tsx | UserPets | useEffect, useForm, useRef, useState | - | effect, async/request | no | useEffect:L26; useRef:L44 | async-no-guard |
| src/views/user/UserProfile.tsx | UserProfile | useAppStore, useEffect, useForm, useNavigate, useRef, useState, useUserStore | - | effect, async/request | no | useEffect:L38; useRef:L67,87 | async-no-guard |
| src/views/user/UserShop.tsx | UserShop | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L28; useRef:L60 | async-no-guard |
| src/views/user/Wallet.tsx | Wallet | - | - | - | - | - | - |
| src/views/user/medical-record/detail.tsx | UserMedicalRecordDetail | useEffect, useNavigate, useState | - | effect, async/request, browser-api | yes | useEffect:L75 | - |
| src/views/user/insurance/index.tsx | InsurancePage | useEffect, useState | - | effect, async/request | yes | useEffect:L140 | large-component |
| src/views/user/appointment-confirm/index.tsx | AppointmentConfirmPage | useEffect, useMemo, useNavigate, useRef, useSearchParams, useState | - | effect, async/request | yes | useEffect:L287,303; useMemo:L338,358; useRef:L271,284 | async-no-guard; many-states; large-component |
| src/views/user/user-cart/index.tsx | CheckboxButton, ProductImage, CartTable, UserCartPage | useCallback, useEffect, useMemo, useNavigate, useState | - | effect, async/request | no | useEffect:L215; useMemo:L219,220,235,246,247; useCallback:L191,240 | async-no-guard; large-component |
| src/views/user/user-orders/index.tsx | FilterSelect, UserOrders | useCallback, useEffect, useMemo, useNavigate, useState | - | effect, async/request | no | useEffect:L244; useMemo:L249,277; useCallback:L204,224 | many-states; large-component |
| src/views/user/service-list/index.tsx | ServiceList | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L139; useMemo:L143; useRef:L136 | async-no-guard; many-states; large-component |
| src/views/user/order-detail/index.tsx | InfoRow, OrderDetailPage | useCallback, useEffect, useMemo, useNavigate, useState | - | effect, async/request, timer, browser-api | yes | useEffect:L158,196; useMemo:L183; useCallback:L141 | many-states; large-component |
| src/views/user/pay-success/index.tsx | PaySuccessPage | useEffect, useMemo, useNavigate, useSearchParams, useState | - | effect, async/request, timer, browser-api | yes | useEffect:L123; useMemo:L113 | - |
| src/views/user/user-services/index.tsx | UserServices | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L88; useRef:L85 | async-no-guard |
| src/views/user/finance/InstallmentCalculator.tsx | InstallmentCalculator | useNavigate, useState | - | - | - | - | - |
| src/views/user/finance/InstallmentMyOrders.tsx | InstallmentMyOrders | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L46; useRef:L61 | - |
| src/views/user/finance/InstallmentOrderDetail.tsx | InstallmentOrderDetailPage | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L42; useRef:L59 | - |
| src/views/user/finance/InstallmentPlans.tsx | InstallmentPlans | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L12; useRef:L27 | async-no-guard |
| src/views/user/finance/installment/order-detail.tsx | InstallmentOrderDetailPage | useCallback, useEffect, useNavigate, useState | - | effect, async/request | no | useEffect:L79; useCallback:L65 | - |
| src/views/user/product-detail/index.tsx | ProductDetailPage | useCallback, useEffect, useMemo, useNavigate, useState | - | effect, async/request | no | useEffect:L172; useMemo:L92,93,99,105; useCallback:L151 | async-no-guard; many-states; large-component |
| src/views/user/checkout/index.tsx | ProductImage, CheckoutPage | useEffect, useMemo, useNavigate, useRef, useSearchParams, useState | - | effect, async/request, timer, browser-api | no | useEffect:L157; useMemo:L99,100,106; useRef:L154 | async-no-guard; missing-cleanup; many-states; large-component |
| src/views/merchant/AppointmentManage.tsx | AppointmentManage | - | - | - | - | - | - |
| src/views/merchant/AuctionManage.tsx | AuctionManage | useEffect, useMemo, useRef, useState | - | effect, async/request | no | useEffect:L233; useMemo:L69,84; useRef:L104 | async-no-guard; many-states; large-component |
| src/views/merchant/Categories.tsx | Categories | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L149; useRef:L65 | async-no-guard |
| src/views/merchant/FinanceManage.tsx | FinanceManage | - | - | - | - | - | - |
| src/views/merchant/HomePage.tsx | HomePage | - | - | - | - | - | - |
| src/views/merchant/OrderManage.tsx | OrderManage | - | - | - | - | - | - |
| src/views/merchant/ProductManage.tsx | ProductManage | - | - | - | - | - | - |
| src/views/merchant/Queue.tsx | Queue | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L82; useRef:L46 | async-no-guard |
| src/views/merchant/ServiceManage.tsx | ServiceManage | - | - | - | - | - | - |
| src/views/merchant/Settings.tsx | Settings | - | - | - | - | - | - |
| src/views/merchant/ShopManage.tsx | ShopManage, ShopEdit, ServiceManage, ServiceCreate, ServiceEdit, ProductManage, ProductCreate, ProductEdit, AppointmentManage, AppointmentDetail, OrderManage, OrderDetail, StaffManage, StaffCreate, StaffEdit, ScheduleManage, ReviewManage, ReviewReply, RefundManage, RefundDetail, StatsOverview, StatsAnalysis, FinanceManage, FinanceDetail, MarketingManage, CouponManage, MessageList, Settings | - | - | - | - | - | - |
| src/views/merchant/StaffAttendance.tsx | StaffAttendance | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L41; useRef:L38 | async-no-guard |
| src/views/merchant/StaffDetail.tsx | StaffDetail | - | - | - | - | - | - |
| src/views/merchant/StaffEdit.tsx | StaffEdit | useState | - | - | - | - | - |
| src/views/merchant/StaffManage.tsx | StaffManage | - | - | - | - | - | - |
| src/views/merchant/StaffSalary.tsx | StaffSalary, Label | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L32; useRef:L29 | async-no-guard |
| src/views/merchant/StatsOverview.tsx | StatsOverview | - | - | - | - | - | - |
| src/views/merchant/index.tsx | HomePage, ShopManage, ShopEdit, ServiceManage, ServiceCreate, ServiceEdit, ProductManage, ProductCreate, ProductEdit, AppointmentManage, AppointmentDetail, OrderManage, OrderDetail, StaffManage, StaffCreate, StaffEdit, ScheduleManage, ReviewManage, ReviewReply, RefundManage, RefundDetail, StatsOverview, StatsAnalysis, FinanceManage, FinanceDetail, MarketingManage, CouponManage, MessageList, Settings | - | - | - | - | - | - |
| src/views/merchant/product-edit/index.tsx | Field, TextArea, NativeSelect, ProductEditPage | useEffect, useMemo, useNavigate, useSearchParams, useState | - | effect, async/request | no | useEffect:L201,210; useMemo:L282 | async-no-guard; large-component |
| src/views/merchant/credit/detail.tsx | MerchantCreditDetail | useEffect, useNavigate, useState | - | effect, async/request | yes | useEffect:L46 | - |
| src/views/merchant/merchant-products/index.tsx | MerchantProductsPage | useCallback, useEffect, useNavigate, useState | - | effect, async/request, timer, browser-api | yes | useEffect:L87,118,122,126; useCallback:L92 | async-no-guard; large-component |
| src/views/merchant/medical-record/detail.tsx | MerchantMedicalRecordDetail | useEffect, useNavigate, useState | - | effect, async/request | yes | useEffect:L27 | - |
| src/views/merchant/service-edit/index.tsx | MerchantServiceEdit | useEffect, useNavigate, useParams, useRef, useSearchParams, useState | - | effect, async/request | no | useEffect:L113; useRef:L110 | async-no-guard |
| src/views/merchant/roles/RoleEdit.tsx | RoleEdit | useNavigate, useSearchParams, useState | - | async/request | - | - | - |
| src/views/merchant/roles/RoleList.tsx | RoleList | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L72; useRef:L45 | async-no-guard |
| src/views/merchant/oa/statistics/index.tsx | StatisticsPage | useEffect, useRef, useState | - | effect, timer | no | useEffect:L114; useRef:L111 | missing-cleanup; large-component |
| src/views/merchant/oa/materials/index.tsx | MaterialsPage | useEffect, useMemo, useRef, useState | - | effect, async/request | no | useEffect:L74; useMemo:L78,95,201; useRef:L71 | async-no-guard; many-states; large-component |
| src/views/merchant/oa/documents/index.tsx | DocumentsPage | useEffect, useMemo, useRef, useState | - | effect, async/request | no | useEffect:L83; useMemo:L87,109,224; useRef:L80 | async-no-guard; many-states; large-component |
| src/views/merchant/oa/tasks/index.tsx | TasksPage | useEffect, useMemo, useRef, useState | - | effect, async/request | no | useEffect:L86; useMemo:L90,112,258; useRef:L83 | many-states; large-component |
| src/views/merchant/oa/meetings/index.tsx | MeetingsPage | useEffect, useMemo, useRef, useState | - | effect, async/request | no | useEffect:L76; useMemo:L80,98,228; useRef:L73 | many-states; large-component |
| src/views/merchant/oa/approvals/index.tsx | ApprovalsPage | useEffect, useMemo, useRef, useState | - | effect, async/request | no | useEffect:L82; useMemo:L86,108,221; useRef:L79 | async-no-guard; many-states; large-component |
| src/views/merchant/pms/service-items/edit.tsx | ServiceItemEditPage | useEffect, useNavigate, useRef, useSearchParams, useState | - | effect, async/request | no | useEffect:L195; useRef:L192 | async-no-guard; large-component |
| src/views/merchant/pms/service-items/index.tsx | ServiceItemsPage | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L71,114; useMemo:L75,108; useRef:L68 | async-no-guard; derived-state-suspect; large-component |
| src/views/merchant/pms/service-package/index.tsx | ServicePackagePage | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L104; useRef:L89,101 | async-no-guard; large-component |
| src/views/merchant/pms/service-standard/index.tsx | ServiceStandardPage | useEffect, useNavigate, useRef, useSearchParams, useState | - | effect, async/request | no | useEffect:L70; useRef:L67 | async-no-guard |
| src/views/merchant/pms/analysis/index.tsx | AnalysisPage | useEffect, useMemo, useRef, useState | - | effect, timer | no | useEffect:L80; useMemo:L88; useRef:L77 | missing-cleanup |
| src/views/merchant/pms/service-quality/index.tsx | ServiceQualityPage | useEffect, useMemo, useRef, useState | - | effect, async/request | no | useEffect:L195; useMemo:L55,74,90,120; useRef:L192 | async-no-guard; many-states; large-component |
| src/views/merchant/pms/service-records/index.tsx | ServiceRecordsPage | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L118; useMemo:L34,62,178; useRef:L115 | many-states |
| src/views/merchant/pms/service-process/index.tsx | ServiceProcessPage | useEffect, useNavigate, useRef, useSearchParams, useState | - | effect, async/request | no | useEffect:L83; useRef:L59,80 | async-no-guard; large-component |
| src/views/merchant/pms/technicians/index.tsx | TechniciansPage | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L141; useMemo:L243; useRef:L138 | async-no-guard; many-states; large-component |
| src/views/merchant/his/ExaminationDetail.tsx | ExaminationDetail | useEffect | - | effect, async/request | no | useEffect:L11 | - |
| src/views/merchant/his/ExaminationEdit.tsx | ExaminationEdit | useNavigate, useState | - | - | - | - | - |
| src/views/merchant/his/ExaminationList.tsx | ExaminationList | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L103; useMemo:L101; useRef:L66 | - |
| src/views/merchant/his/HISHome.tsx | HISHome | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L187; useRef:L180 | async-no-guard |
| src/views/merchant/his/HospitalizationAdmit.tsx | HospitalizationAdmit | useNavigate | - | - | - | - | - |
| src/views/merchant/his/HospitalizationDetail.tsx | HospitalizationDetail | - | - | - | - | - | - |
| src/views/merchant/his/HospitalizationList.tsx | HospitalizationList | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L95; useMemo:L93; useRef:L54 | async-no-guard |
| src/views/merchant/his/MedicalRecordDetail.tsx | MedicalRecordDetail | useCallback, useEffect, useNavigate, useState | - | effect, async/request, browser-api | no | useEffect:L109; useCallback:L25 | async-no-guard |
| src/views/merchant/his/MedicalRecordEdit.tsx | MedicalRecordEdit | useCallback, useEffect, useNavigate, useState | - | effect, async/request | no | useEffect:L190; useCallback:L64 | async-no-guard; large-component |
| src/views/merchant/his/MedicalRecordList.tsx | MedicalRecordList | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request, browser-api | no | useEffect:L162; useMemo:L160; useRef:L56 | async-no-guard |
| src/views/merchant/his/MedicineEdit.tsx | MedicineEdit | useNavigate | - | - | - | - | - |
| src/views/merchant/his/MedicineList.tsx | MedicineList | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L94; useMemo:L92; useRef:L53 | async-no-guard |
| src/views/merchant/his/MedicinePrescription.tsx | MedicinePrescription | - | - | - | - | - | - |
| src/views/merchant/his/MedicineStock.tsx | MedicineStock | - | - | - | - | - | - |
| src/views/merchant/his/OperatingRoomDetail.tsx | OperatingRoomDetail | - | - | - | - | - | - |
| src/views/merchant/his/OperatingRoomList.tsx | OperatingRoomList | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L77; useMemo:L75; useRef:L48 | async-no-guard |
| src/views/merchant/his/OperatingRoomSchedule.tsx | OperatingRoomSchedule | - | - | - | - | - | - |
| src/views/merchant/his/TreatmentDetail.tsx | TreatmentDetail | - | - | - | - | - | - |
| src/views/merchant/his/TreatmentEdit.tsx | TreatmentEdit | useNavigate | - | - | - | - | - |
| src/views/merchant/his/TreatmentList.tsx | TreatmentList | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L134; useMemo:L132; useRef:L65 | - |
| src/views/merchant/crm/index.tsx | CRMDashboard | useEffect, useNavigate, useRef, useState | - | effect, async/request, timer | no | useEffect:L164; useRef:L91,102 | async-no-guard; missing-cleanup; many-states; large-component |
| src/views/merchant/crm/members/detail.tsx | MemberDetail | useEffect, useNavigate, useParams, useRef, useState | - | effect, async/request | no | useEffect:L86; useRef:L53 | async-no-guard |
| src/views/merchant/crm/members/edit.tsx | MemberEdit | useEffect, useNavigate, useParams, useRef, useState | - | effect, async/request | no | useEffect:L85; useRef:L56 | async-no-guard |
| src/views/merchant/crm/members/expiring.tsx | ExpiringMembers | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L41; useRef:L38 | async-no-guard |
| src/views/merchant/crm/members/index.tsx | MemberList | useCallback, useEffect, useNavigate, useState | - | effect, async/request | no | useEffect:L75; useCallback:L34 | async-no-guard |
| src/views/merchant/crm/marketing/promotions/index.tsx | PromotionsList | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L42; useRef:L39 | async-no-guard |
| src/views/merchant/crm/marketing/campaigns/index.tsx | CampaignList | useCallback, useEffect, useNavigate, useState | - | effect, async/request, browser-api | no | useEffect:L96; useCallback:L44 | async-no-guard |
| src/views/merchant/crm/marketing/stats/index.tsx | MarketingStatsPage | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L25; useRef:L22 | async-no-guard |
| src/views/merchant/crm/marketing/coupons/index.tsx | CouponList | useEffect, useNavigate, useRef, useState | - | effect, async/request, browser-api | no | useEffect:L158; useRef:L77 | async-no-guard |
| src/views/merchant/crm/tags/index.tsx | TagList | useEffect, useRef, useState | - | effect, async/request, browser-api | no | useEffect:L97; useRef:L43 | async-no-guard |
| src/views/merchant/crm/points/index.tsx | PointsList | useEffect, useNavigate, useRef, useSearchParams, useState | - | effect, async/request | no | useEffect:L97; useRef:L47,63 | async-no-guard |
| src/views/merchant/crm/customers/detail.tsx | CustomerDetail | useEffect, useNavigate, useRef, useSearchParams, useState | - | effect, async/request | no | useEffect:L87; useRef:L54 | async-no-guard |
| src/views/merchant/crm/customers/edit.tsx | CustomerEdit | useEffect, useNavigate, useRef, useSearchParams, useState | - | effect, async/request, timer | no | useEffect:L85; useRef:L56 | async-no-guard; missing-cleanup |
| src/views/merchant/crm/customers/index.tsx | CustomerList | useCallback, useEffect, useNavigate, useRef, useState | - | effect, async/request, browser-api | no | useEffect:L217,221; useCallback:L66; useRef:L63 | async-no-guard; large-component |
| src/views/merchant/crm/levels/index.tsx | LevelList | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L89; useRef:L39 | async-no-guard |
| src/views/merchant/crm/repurchase/index.tsx | RepurchaseIndex | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L26; useRef:L23 | async-no-guard |
| src/views/merchant/crm/repurchase/reminder/index.tsx | ReminderList | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L55; useRef:L37 | - |
| src/views/merchant/crm/repurchase/referrals/index.tsx | ReferralsList | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L56; useRef:L43 | async-no-guard |
| src/views/merchant/crm/repurchase/reminders/index.tsx | RemindersPage | - | - | - | - | - | - |
| src/views/merchant/crm/repurchase/analysis/index.tsx | RepurchaseAnalysis | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L25; useRef:L22 | async-no-guard |
| src/views/merchant/crm/repurchase/recommendation/index.tsx | RecommendationList | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L27; useRef:L24 | async-no-guard |
| src/views/merchant/crm/service/requests/detail.tsx | ServiceRequestDetail | useEffect, useNavigate, useRef, useSearchParams, useState | - | effect, async/request | no | useEffect:L48; useRef:L45 | async-no-guard |
| src/views/merchant/crm/service/requests/index.tsx | ServiceRequestsList | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L53; useRef:L46 | async-no-guard |
| src/views/merchant/crm/service/surveys/index.tsx | SurveysList | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L45; useRef:L42 | async-no-guard |
| src/views/merchant/crm/service/complaints/index.tsx | ComplaintsList | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L47; useRef:L44 | async-no-guard |
| src/views/merchant/crm/service/satisfaction/index.tsx | SatisfactionPage | useState | - | - | - | - | - |
| src/views/merchant/crm/followups/index.tsx | FollowupList | useCallback, useEffect, useState | - | effect, async/request | no | useEffect:L114; useCallback:L50 | - |
| src/views/merchant/merchant-orders/index.tsx | MerchantOrdersPage | useCallback, useEffect, useMemo, useState | - | effect, async/request, timer, browser-api | yes | useEffect:L98,117,144; useMemo:L119,148; useCallback:L103 | many-states; large-component |
| src/views/merchant/merchant-product-orders/index.tsx | FieldRow, MerchantProductOrdersPage | useCallback, useEffect, useMemo, useState | - | effect, async/request, timer, browser-api | yes | useEffect:L113,132,160; useMemo:L134,162; useCallback:L118 | many-states; large-component |
| src/views/merchant/shop-settings/ShopSettings.tsx | ShopSettings | useState | - | - | - | - | - |
| src/views/merchant/shop-settings/index.tsx | Switch, ShopSettingsPage | useCallback, useEffect, useState | - | effect, async/request, timer, browser-api | no | useEffect:L113,141; useCallback:L117,130 | async-no-guard; missing-cleanup; many-states; large-component |
| src/views/merchant/shop-staff/ShopStaff.tsx | ShopStaff | - | - | - | - | - | - |
| src/views/merchant/merchant-appointments/index.tsx | MerchantAppointmentsPage | useCallback, useEffect, useMemo, useNavigate, useState | - | effect, async/request | no | useEffect:L96,131; useMemo:L98,108,113,133; useCallback:L82 | many-states; large-component |
| src/views/merchant/shop-info/ShopInfo.tsx | ShopInfo | - | - | - | - | - | - |
| src/views/merchant/shop-info/ShopQualification.tsx | ShopQualification | - | - | - | - | - | - |
| src/views/merchant/shop-info/ShopStatus.tsx | ShopStatus | - | - | - | - | - | - |
| src/views/merchant/exit/apply.tsx | MerchantExitApply | useEffect, useNavigate, useRef, useState | - | effect | no | useEffect:L71; useRef:L68 | - |
| src/views/merchant/tier/benefits.tsx | TierBenefits | useEffect, useState | - | effect, async/request | yes | useEffect:L29 | - |
| src/views/merchant/settings/Announcements.tsx | Announcements | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L55; useRef:L36 | async-no-guard |
| src/views/merchant/settings/Pricing.tsx | Pricing | useState | - | async/request | - | - | - |
| src/views/merchant/settings/Rules.tsx | Rules | useState | - | async/request | - | - | - |
| src/views/merchant/schedule/ScheduleEdit.tsx | ScheduleEdit | useState | - | - | - | - | - |
| src/views/merchant/schedule/ScheduleList.tsx | ScheduleList | - | - | - | - | - | - |
| src/views/merchant/shop-statistics/ShopStatistics.tsx | ShopStatistics | - | - | - | - | - | - |
| src/views/merchant/erp/purchase/check.tsx | PurchaseCheck | useEffect, useMemo, useRef, useState | - | effect, async/request | no | useEffect:L236; useMemo:L104,116; useRef:L101 | many-states; large-component |
| src/views/merchant/erp/purchase/index.tsx | PurchaseIndex | useState | - | - | - | - | - |
| src/views/merchant/erp/purchase/list.tsx | PurchaseList | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L74; useRef:L42 | - |
| src/views/merchant/erp/purchase/order-list.tsx | PurchaseOrderList | useEffect, useMemo, useRef, useState | - | effect, async/request | no | useEffect:L258; useMemo:L91,102; useRef:L88 | many-states; large-component |
| src/views/merchant/erp/purchase/plan.tsx | PlanPage | useState | - | - | - | - | - |
| src/views/merchant/erp/purchase/report.tsx | PurchaseReport | useEffect | - | effect | no | useEffect:L54 | - |
| src/views/merchant/erp/purchase/suppliers.tsx | SupplierPage | useState | - | - | - | - | - |
| src/views/merchant/erp/sales/analysis.tsx | AnalysisPage | useState | - | - | - | - | - |
| src/views/merchant/erp/sales/average-order.tsx | AverageOrder | useEffect, useRef | - | effect, async/request | no | useEffect:L40; useRef:L29 | - |
| src/views/merchant/erp/sales/discount.tsx | SalesDiscount | useEffect, useRef | - | effect, async/request | no | useEffect:L77; useRef:L42 | - |
| src/views/merchant/erp/sales/exception.tsx | SalesException | useEffect, useRef | - | effect, async/request | no | useEffect:L72; useRef:L37 | - |
| src/views/merchant/erp/sales/index.tsx | SalesIndex | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L41; useRef:L24,38 | async-no-guard |
| src/views/merchant/erp/sales/ranking.tsx | SalesRanking | useEffect | - | effect | no | useEffect:L35 | - |
| src/views/merchant/erp/sales/statistics.tsx | SalesStatistics | useEffect | - | effect | no | useEffect:L68 | - |
| src/views/merchant/erp/warehouse/cold-chain.tsx | ColdChainPage | useState | - | - | - | - | - |
| src/views/merchant/erp/warehouse/index.tsx | WarehouseIndex | useEffect, useState | - | effect, async/request | no | useEffect:L49 | async-no-guard |
| src/views/merchant/erp/warehouse/list.tsx | WarehouseListMain | useEffect, useRef | - | effect, async/request | no | useEffect:L70; useRef:L38 | - |
| src/views/merchant/erp/warehouse/location.tsx | LocationPage | useState | - | - | - | - | - |
| src/views/merchant/erp/warehouse/shelf-list.tsx | ShelfList | useEffect, useRef | - | effect, async/request | no | useEffect:L73; useRef:L38 | - |
| src/views/merchant/erp/warehouse/staff.tsx | WarehouseStaff | useEffect, useRef | - | effect, async/request | no | useEffect:L64; useRef:L36 | - |
| src/views/merchant/erp/warehouse/warehouse-list.tsx | WarehouseList | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L95; useRef:L53 | - |
| src/views/merchant/erp/inventory/check.tsx | CheckPage | useState | - | - | - | - | - |
| src/views/merchant/erp/inventory/in-records.tsx | InRecordsPage | useState | - | - | - | - | - |
| src/views/merchant/erp/inventory/index.tsx | InventoryIndex | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L52; useRef:L49 | async-no-guard |
| src/views/merchant/erp/inventory/ledger.tsx | InventoryLedger | useEffect, useMemo, useRef, useState | - | effect, async/request | no | useEffect:L155; useMemo:L67,83; useRef:L64 | many-states |
| src/views/merchant/erp/inventory/list.tsx | InventoryList | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L96; useRef:L61 | - |
| src/views/merchant/erp/inventory/out-records.tsx | OutRecordsPage | useState | - | - | - | - | - |
| src/views/merchant/erp/inventory/product-list.tsx | ProductList | useCallback, useEffect, useMemo, useState | - | effect, async/request | no | useEffect:L146; useMemo:L135,136; useCallback:L43 | - |
| src/views/merchant/erp/inventory/report.tsx | InventoryReport | useCallback, useEffect, useRef, useState | - | effect, async/request, timer, event-listener, browser-api | yes | useEffect:L128,134,141; useCallback:L82; useRef:L54,66,79 | complex-effect; large-component |
| src/views/merchant/erp/inventory/transfer.tsx | TransferPage | useState | - | - | - | - | - |
| src/views/merchant/erp/inventory/warning.tsx | WarningPage | useState | - | - | - | - | - |
| src/views/merchant/erp/finance/cost.tsx | CostPage | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L31; useRef:L28 | async-no-guard |
| src/views/merchant/erp/finance/expense.tsx | ExpensePage | useState | - | - | - | - | - |
| src/views/merchant/erp/finance/index.tsx | FinanceIndex | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L79; useRef:L72 | async-no-guard |
| src/views/merchant/erp/finance/invoice.tsx | InvoicePage | useState | - | - | - | - | - |
| src/views/merchant/erp/finance/profit.tsx | ProfitPage | - | - | - | - | - | - |
| src/views/merchant/erp/finance/reconciliation.tsx | ReconciliationPage | useState | - | - | - | - | - |
| src/views/merchant/erp/finance/reports.tsx | ReportsPage | useState | - | - | - | - | - |
| src/views/merchant/finance/MerchantLoanApply.tsx | MerchantLoanApply | useEffect, useLocation, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L157; useMemo:L40,41,43,52,65,74; useRef:L112 | async-no-guard |
| src/views/merchant/finance/MerchantLoanDetail.tsx | MerchantLoanDetail | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L86; useRef:L83 | async-no-guard |
| src/views/merchant/finance/MerchantLoanProducts.tsx | MerchantLoanProducts | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L95; useRef:L62 | async-no-guard |
| src/views/merchant/finance/MerchantMyLoans.tsx | MerchantMyLoans | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L205; useRef:L133,159 | many-states; large-component |
| src/views/merchant/finance/merchant-loan/loan-detail.tsx | MerchantLoanDetail | useEffect, useNavigate, useState | - | effect, async/request | yes | useEffect:L118 | - |
| src/views/merchant/shop-edit/ShopEdit.tsx | ShopEdit | useState | - | async/request | - | - | - |
| src/views/merchant/application/ApplicationStatus.tsx | ApplicationStatus | useEffect, useRef, useState | - | effect, async/request, browser-api | no | useEffect:L56; useRef:L33 | async-no-guard |
| src/views/merchant/application/ChainApplication.tsx | ChainApplication | useNavigate, useState | - | async/request | - | - | - |
| src/views/merchant/application/EnterpriseApplication.tsx | EnterpriseApplication | useNavigate, useState | - | async/request | - | - | - |
| src/views/merchant/application/IndividualApplication.tsx | IndividualApplication | useNavigate, useState | - | async/request | - | - | - |
| src/views/merchant/application/MerchantHome.tsx | MerchantHome | useNavigate, useState | - | - | - | - | - |
| src/views/auth/AdminLogin.tsx | AdminLogin | useLocation, useNavigate, useState | - | - | - | - | - |
| src/views/auth/Login.tsx | Login | useLocation, useNavigate, useState | - | - | - | - | - |
| src/views/auth/MerchantLogin.tsx | MerchantLogin | useLocation, useNavigate, useState | - | - | - | - | - |
| src/views/auth/Register.tsx | Register | - | - | - | - | - | - |
| src/views/admin/Dashboard.tsx | Dashboard | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L179; useRef:L176 | async-no-guard |
| src/views/admin/FinanceManage.tsx | FinanceManage | - | - | - | - | - | - |
| src/views/admin/HomePage.tsx | HomePage | - | - | - | - | - | - |
| src/views/admin/MerchantManage.tsx | MerchantManage | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L376,380; useMemo:L53,71,77; useRef:L105 | async-no-guard; many-states; derived-state-suspect; large-component |
| src/views/admin/OrderManage.tsx | OrderManage | - | - | - | - | - | - |
| src/views/admin/RoleManage.tsx | RoleManage | useCallback, useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L299,304; useMemo:L52,66,141; useCallback:L137; useRef:L86,99 | async-no-guard; many-states; derived-state-suspect; large-component |
| src/views/admin/ServiceManage.tsx | ServiceManage | - | - | - | - | - | - |
| src/views/admin/Settings.tsx | Settings | - | - | - | - | - | - |
| src/views/admin/StatsOverview.tsx | StatsOverview | - | - | - | - | - | - |
| src/views/admin/SystemConfig.tsx | SystemConfig | - | - | - | - | - | - |
| src/views/admin/UserManage.tsx | UserManage | useEffect, useMemo, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L291,295; useMemo:L38,52,58; useRef:L288 | async-no-guard; derived-state-suspect; large-component |
| src/views/admin/index.tsx | UserManage, UserDetail, MerchantManage, MerchantDetail, MerchantAudit, ShopAudit, ServiceManage, CategoryManage, OrderManage, OrderDetail, AppointmentManage, RefundManage, RefundDetail, ComplaintManage, ComplaintDetail, ReviewManage, FinanceManage, FinanceAudit, SettlementManage, StatsOverview, StatsAnalysis, StatsReport, ContentManage, ArticleManage, ArticleEdit, AdManage, AdEdit, AnnouncementManage, AnnouncementEdit, RiskControl, RiskAudit, SensitiveWord, SystemConfig, RoleManage, RoleEdit, PermissionManage, AdminUserManage, AdminUserEdit, LogManage, LogDetail, MessageList, Settings | - | - | - | - | - | - |
| src/views/admin/category-logs/detail.tsx | CategoryLogDetail | useEffect, useNavigate, useSearchParams, useState | - | effect, async/request | yes | useEffect:L69 | - |
| src/views/admin/pet-type-config/index.tsx | PetTypeConfig | useEffect, useMemo, useRef, useState | - | effect, async/request | no | useEffect:L162,171; useMemo:L166,177; useRef:L159 | async-no-guard; derived-state-suspect; large-component |
| src/views/admin/category-access-rules/detail.tsx | CategoryAccessRuleDetail | useEffect, useNavigate, useSearchParams, useState | - | effect, async/request | yes | useEffect:L38 | - |
| src/views/admin/operations/shop-qualification/index.tsx | ShopQualificationPage | useCallback, useEffect, useMemo, useState | - | effect, async/request | no | useEffect:L120; useMemo:L126; useCallback:L98 | async-no-guard; many-states; large-component |
| src/views/admin/service-templates/detail.tsx | ServiceTemplateDetail | useEffect, useNavigate, useSearchParams, useState | - | effect, async/request, browser-api | yes | useEffect:L135 | async-no-guard; large-component |
| src/views/admin/service-templates/edit.tsx | ServiceTemplateEdit | useEffect, useMemo, useNavigate, useSearchParams, useState | - | effect, async/request | no | useEffect:L92; useMemo:L83,87 | async-no-guard; large-component |
| src/views/admin/pms/appointment/AppointmentException.tsx | AppointmentException | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L261; useRef:L193,211 | large-component |
| src/views/admin/pms/appointment/AppointmentMonitor.tsx | AppointmentMonitor | useCallback, useEffect, useState | - | effect, timer | yes | useEffect:L120,130; useCallback:L45,69 | - |
| src/views/admin/pms/appointment/AppointmentOverview.tsx | AppointmentOverview | useEffect, useRef, useState | - | effect, async/request, timer | no | useEffect:L102; useRef:L87 | missing-cleanup |
| src/views/admin/pms/appointment/AppointmentResource.tsx | AppointmentResource | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L271; useRef:L186,203 | large-component |
| src/views/admin/pms/quality/QualityException.tsx | QualityExceptionPage | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L258; useRef:L150,202 | large-component |
| src/views/admin/pms/quality/QualityReviewSummary.tsx | QualityReviewSummary | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L117; useRef:L114 | - |
| src/views/admin/pms/quality/QualityScore.tsx | QualityScore | useEffect, useMemo, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L220; useMemo:L64,87; useRef:L203 | large-component |
| src/views/admin/pms/quality/QualityStandardOptimize.tsx | QualityStandardOptimize | useEffect, usePagination, useRef, useState | - | effect | no | useEffect:L147; useRef:L109 | - |
| src/views/admin/pms/quality/QualityTraining.tsx | QualityTraining | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L215; useRef:L159 | large-component |
| src/views/admin/pms/project/ProjectEdit.tsx | ProjectEdit | useEffect, useRef, useState | - | effect, async/request, browser-api | no | useEffect:L266; useRef:L167 | large-component |
| src/views/admin/pms/project/ProjectList.tsx | ProjectList | useEffect, usePagination, useRef, useState | - | effect | no | useEffect:L200; useRef:L144 | large-component |
| src/views/admin/pms/project/ProjectMonitor.tsx | ProjectMonitorPage | useEffect, useMemo, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L236; useMemo:L69,92; useRef:L177 | large-component |
| src/views/admin/pms/project/ProjectStatistics.tsx | ProjectStatisticsPage | useEffect, useMemo, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L217; useMemo:L66,89; useRef:L175 | large-component |
| src/views/admin/pms/service/ServiceAuditList.tsx | ServiceAuditList | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L156; useRef:L153 | - |
| src/views/admin/pms/service/ServiceCategory.tsx | ServiceCategory | useEffect, usePagination, useRef, useState | - | effect | no | useEffect:L127; useRef:L86 | - |
| src/views/admin/pms/service/ServicePriceGuide.tsx | ServicePriceGuide | useEffect, usePagination, useRef, useState | - | effect | no | useEffect:L89; useRef:L86 | - |
| src/views/admin/pms/service/ServiceQualityMonitor.tsx | ServiceQualityMonitor | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L54; useRef:L51 | - |
| src/views/admin/pms/service/ServiceStandard.tsx | ServiceStandard | useEffect, usePagination, useRef, useState | - | effect | no | useEffect:L52; useRef:L44 | - |
| src/views/admin/pms/service/ServiceSuggestion.tsx | ServiceSuggestion | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L64; useRef:L53 | - |
| src/views/admin/pms/service/ServiceViolation.tsx | ServiceViolation | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L63; useRef:L58 | - |
| src/views/admin/satisfaction-survey/index.tsx | StarRating, SatisfactionSurveyPage | useCallback, useEffect, useState | - | effect, async/request | no | useEffect:L177; useCallback:L155 | async-no-guard; large-component |
| src/views/admin/exit/review.tsx | ExitReview | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L110; useRef:L107 | async-no-guard; large-component |
| src/views/admin/risk/qualification/QualificationManagement.tsx | QualificationManagement | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L56; useRef:L51 | - |
| src/views/admin/risk/transaction/TransactionRisk.tsx | TransactionRisk | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L59; useRef:L54 | - |
| src/views/admin/risk/content/ContentModeration.tsx | ContentModeration | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L60; useRef:L53 | - |
| src/views/admin/risk/warning/WarningManagement.tsx | WarningManagement | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L64; useRef:L57 | - |
| src/views/admin/risk/data/DataSecurity.tsx | DataSecurity | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L55; useRef:L50 | - |
| src/views/admin/risk/rule/RuleManagement.tsx | RuleManagement | useEffect, usePagination, useRef, useState | - | effect | no | useEffect:L55; useRef:L47 | - |
| src/views/admin/risk/security/SecurityMonitor.tsx | SecurityMonitor | useEffect, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L56; useRef:L51 | - |
| src/views/admin/distribution/index.tsx | DistributionTreeRow, DistributionPage | useCallback, useEffect, useMemo, useState | - | effect, async/request | no | useEffect:L209; useMemo:L229; useCallback:L187 | async-no-guard; many-states; large-component |
| src/views/admin/compliance-policy/index.tsx | CompliancePolicyPage | useCallback, useEffect, useMemo, useState | - | effect, async/request | no | useEffect:L132; useMemo:L138; useCallback:L112 | async-no-guard; many-states; large-component |
| src/views/admin/erp/supply/ColdChainManagement.tsx | ColdChainManagement | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L47; useRef:L40 | async-no-guard |
| src/views/admin/erp/supply/LogisticsManagement.tsx | LogisticsManagement | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L49; useRef:L41 | async-no-guard |
| src/views/admin/erp/supply/PurchaseManagement.tsx | PurchaseManagement | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L50; useRef:L41 | async-no-guard |
| src/views/admin/erp/supply/SupplierManagement.tsx | SupplierManagement | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L51; useRef:L41 | async-no-guard |
| src/views/admin/erp/shop/ShopClosure.tsx | ShopClosure | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L47; useRef:L39 | async-no-guard |
| src/views/admin/erp/shop/ShopLevel.tsx | ShopLevel | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L47; useRef:L39 | async-no-guard |
| src/views/admin/erp/shop/ShopQualification.tsx | ShopQualification | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L48; useRef:L39 | async-no-guard |
| src/views/admin/erp/shop/ShopViolation.tsx | ShopViolation | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L48; useRef:L40 | async-no-guard |
| src/views/admin/erp/inventory/ExpiringInventory.tsx | ExpiringInventory | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L47; useRef:L40 | async-no-guard |
| src/views/admin/erp/inventory/InventorySummary.tsx | InventorySummary | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L63; useRef:L54 | async-no-guard |
| src/views/admin/erp/inventory/InventoryTransfer.tsx | InventoryTransfer | useState | - | - | - | - | - |
| src/views/admin/erp/inventory/InventoryWarning.tsx | InventoryWarning | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L44; useRef:L37 | async-no-guard |
| src/views/admin/erp/inventory/SlowMovingInventory.tsx | SlowMovingInventory | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L47; useRef:L40 | async-no-guard |
| src/views/admin/erp/finance/CommissionSettlement.tsx | CommissionSettlement | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L135; useRef:L85 | - |
| src/views/admin/erp/finance/DepositManagement.tsx | DepositManagement | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L59; useRef:L49 | async-no-guard |
| src/views/admin/erp/finance/FinancialStatement.tsx | FinancialStatement | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L54; useRef:L43 | async-no-guard |
| src/views/admin/erp/finance/RefundManagement.tsx | RefundManagement | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L49; useRef:L41 | async-no-guard |
| src/views/admin/erp/finance/RevenueStatistics.tsx | RevenueStatistics | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L49; useRef:L41 | async-no-guard |
| src/views/admin/erp/product/ProductAudit.tsx | ProductAudit | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L49; useRef:L40 | async-no-guard |
| src/views/admin/erp/product/ProductCategory.tsx | ProductCategory | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L51; useRef:L41 | async-no-guard |
| src/views/admin/erp/product/ProductPrice.tsx | ProductPrice | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L50; useRef:L42 | async-no-guard |
| src/views/admin/erp/product/ProductQuality.tsx | ProductQuality | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L48; useRef:L41 | async-no-guard |
| src/views/admin/exception-management/detail/index.tsx | ExceptionDetail | useEffect, useNavigate, useState | - | effect, async/request | no | useEffect:L116 | large-component |
| src/views/admin/service-categories/edit.tsx | ServiceCategoryEdit | useEffect, useNavigate, useSearchParams, useState | - | effect, async/request | no | useEffect:L119 | async-no-guard |
| src/views/__tests__/complex-pages.test.tsx | LocationDisplay | useLocation | - | async/request | - | - | - |
| src/views/__tests__/detail-pages.test.tsx | LocationDisplay | useLocation | - | async/request, browser-api | - | - | large-component |
| src/views/__tests__/form-pages.test.tsx | LocationDisplay | useLocation | - | async/request | - | - | - |
| src/views/__tests__/list-pages.test.tsx | LocationDisplay | useLocation | - | async/request | - | - | - |
| src/views/__tests__/merchant-forms.test.tsx | LocationDisplay | useLocation | - | async/request | - | - | - |
| src/views/__tests__/next-complex-pages.test.tsx | LocationDisplay | useLocation | - | async/request, browser-api | - | - | large-component |
| src/views/__tests__/product-admin-pages.test.tsx | LocationDisplay | useLocation | - | async/request, browser-api | - | - | - |
| src/router/adapter.tsx | Loading | - | - | - | - | - | - |
| src/app/pages/merchant/oa/ApprovalCreate.tsx | ApprovalCreate | useState | - | browser-api | - | - | - |
| src/app/pages/merchant/oa/ApprovalDetail.tsx | ApprovalDetail | useState | - | - | - | - | - |
| src/app/pages/merchant/oa/DocumentCreate.tsx | DocumentCreate | useState | - | browser-api | - | - | - |
| src/app/pages/merchant/oa/MeetingCreate.tsx | MeetingCreate | useState | - | browser-api | - | - | - |
| src/app/pages/merchant/oa/TaskKanban.tsx | TaskKanban | useState | - | async/request | - | - | - |
| src/app/pages/merchant/pms/service-exceptions/index.tsx | ServiceExceptions | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L78; useRef:L72 | - |
| src/app/pages/merchant/pms/appointments/AppointmentAnalysis.tsx | AppointmentAnalysis | - | - | - | - | - | - |
| src/app/pages/merchant/pms/appointments/AppointmentExceptions.tsx | AppointmentExceptions | - | - | async/request | - | - | - |
| src/app/pages/merchant/pms/appointments/AppointmentResources.tsx | AppointmentResources | - | - | async/request | - | - | - |
| src/app/pages/merchant/pms/appointments/AppointmentStats.tsx | AppointmentStats | - | - | - | - | - | - |
| src/app/pages/merchant/pms/service-process-monitor/index.tsx | ServiceProcessMonitor | useEffect | - | effect | no | useEffect:L21 | - |
| src/app/pages/merchant/pms/analysis/AnalysisAppointments.tsx | AnalysisAppointments | - | - | - | - | - | - |
| src/app/pages/merchant/pms/analysis/AnalysisCustomers.tsx | AnalysisCustomers | - | - | - | - | - | - |
| src/app/pages/merchant/pms/analysis/AnalysisPerformance.tsx | AnalysisPerformance | - | - | - | - | - | - |
| src/app/pages/merchant/pms/analysis/AnalysisPopularity.tsx | AnalysisPopularity | useEffect | - | effect | no | useEffect:L17 | - |
| src/app/pages/merchant/pms/analysis/AnalysisRevenue.tsx | AnalysisRevenue | - | - | - | - | - | - |
| src/app/pages/merchant/pms/analysis/AnalysisSatisfaction.tsx | AnalysisSatisfaction | - | - | - | - | - | - |
| src/app/pages/merchant/pms/analysis/AnalysisServiceVolume.tsx | AnalysisServiceVolume | - | - | - | - | - | - |
| src/app/pages/merchant/pms/service-feedback/index.tsx | ServiceFeedback | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L109; useRef:L83 | - |
| src/app/pages/merchant/pms/technicians/TechnicianAssessment.tsx | TechnicianAssessment | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L203; useRef:L126,154 | many-states; large-component |
| src/app/pages/merchant/pms/technicians/TechnicianCommission.tsx | TechnicianCommission | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L208; useRef:L130,152 | many-states; large-component |
| src/app/pages/merchant/pms/technicians/TechnicianEdit.tsx | TechnicianEdit | useEffect, useNavigate, useSearchParams, useState | - | effect, async/request, browser-api | no | useEffect:L197 | derived-state-suspect; large-component |
| src/app/pages/merchant/pms/technicians/TechnicianLeave.tsx | TechnicianLeave | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L206; useRef:L127,148 | many-states; large-component |
| src/app/pages/merchant/pms/technicians/TechnicianSchedule.tsx | TechnicianSchedule | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L155; useRef:L93,109 | - |
| src/app/pages/merchant/crm/index.tsx | CRMDashboard | useEffect, useState | - | effect | no | useEffect:L13 | - |
| src/auth/__tests__/login-pages.test.tsx | LocationDisplay | useLocation | - | async/request, browser-api | - | - | - |
| src/pages/merchant/AppointmentManagement.tsx | AppointmentManagement | useEffect, useForm, useRef, useState | - | effect, async/request | no | useEffect:L50; useRef:L69,82 | large-component |
| src/pages/merchant/MerchantHome.tsx | MerchantHome | useEffect, useNavigate, useRef, useState | - | effect, async/request | no | useEffect:L39; useRef:L71 | - |
| src/pages/merchant/MerchantSettings.tsx | MerchantSettings | useEffect, useForm, useMerchantStore, useRef, useState | - | effect, async/request, timer, browser-api | yes | useEffect:L56,60,67; useRef:L88 | async-no-guard; complex-effect; large-component |
| src/pages/merchant/OrderManagement.tsx | OrderManagement | useEffect, useForm, useRef, useState | - | effect, async/request | no | useEffect:L54; useRef:L73,86 | large-component |
| src/pages/merchant/ProductManagement.tsx | ProductManagement | useEffect, useForm, useRef, useState | - | effect, async/request | no | useEffect:L66; useRef:L86,101,114 | async-no-guard; large-component |
| src/pages/merchant/ServiceManagement.tsx | ServiceManagement | useEffect, useForm, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L60; useRef:L80,95 | async-no-guard; large-component |
| src/pages/merchant/ShopManagement.tsx | ShopManagement | useEffect, useForm, useRef, useState | - | effect, async/request | no | useEffect:L52; useRef:L81,94 | async-no-guard |
| src/pages/merchant/StaffManagement.tsx | StaffManagement | useForm, useState | - | - | - | - | - |
| src/pages/merchant/StatisticsRevenue.tsx | StatisticsRevenue | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L44; useRef:L66 | async-no-guard |
| src/pages/admin/AdminDashboard.tsx | AdminDashboard | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L46; useRef:L113 | - |
| src/pages/admin/DataStatistics.tsx | DataStatistics | useEffect, useRef, useState | - | effect | no | useEffect:L94; useRef:L148 | large-component |
| src/pages/admin/FinancialManagement.tsx | FinancialManagement | useEffect, useForm, useState | - | effect, async/request | no | useEffect:L71 | async-no-guard; large-component |
| src/pages/admin/MerchantManagement.tsx | MerchantManagement | useEffect, useForm, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L66; useRef:L82 | async-no-guard; large-component |
| src/pages/admin/OrderManagement.tsx | OrderManagement | useEffect, useState | - | effect, async/request | no | useEffect:L67 | large-component |
| src/pages/admin/RoleManagement.tsx | RoleManagement | useEffect, useForm, useRef, useState | - | effect, async/request | no | useEffect:L56; useRef:L87,153 | async-no-guard; large-component |
| src/pages/admin/ServiceManagement.tsx | ServiceManagement | useEffect, useForm, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L57; useRef:L73 | async-no-guard; large-component |
| src/pages/admin/SystemConfig.tsx | SystemConfig | useEffect, useForm, useRef, useState | - | effect, async/request | no | useEffect:L57; useRef:L84,97 | async-no-guard; large-component |
| src/pages/admin/UserManagement.tsx | UserManagement | useEffect, useForm, usePagination, useRef, useState | - | effect, async/request | no | useEffect:L52; useRef:L68 | async-no-guard; large-component |
| src/components/Button.tsx | Button | - | { type = 'primary', size = 'medium', round = false, fullWidth = false, loadin... | - | - | - | - |
| src/components/Card.tsx | Card | - | { title, description = '', icon = '', image = '', buttonText = '了解详情', button... | - | - | - | - |
| src/components/Icon.tsx | Icon | - | { name, ...props }: IconProps | - | - | - | - |
| src/components/LegacyView.tsx | LegacyView | useLocation, useParams | { view, name, meta }: LegacyViewProps | - | - | - | - |
| src/components/MessageCenter.tsx | MessageCenter | useCallback, useEffect, useMemo, useState | { visible, onOpenChange }: MessageCenterProps | effect, async/request, timer, browser-api | yes | useEffect:L54,92; useMemo:L106,111; useCallback:L58,83 | async-no-guard |
| src/components/OaMessageCenter.tsx | OaMessageCenter | useCallback, useEffect, useMemo, useRef, useState | { visible, onOpenChange }: OaMessageCenterProps | effect, async/request, timer, browser-api | yes | useEffect:L70,74,123; useMemo:L137,142; useCallback:L82,92,114; useRef:L65 | async-no-guard |
| src/components/StatCard.tsx | StatCard, AdminCard, MerchantCard | - | { variant = 'admin', title, value = '', subtitle = '', icon = '', iconColor =... \| props: Omit<StatCardProps, 'variant'> \| props: Omit<StatCardProps, 'variant'> | - | - | - | - |
| src/components/integration/DocCollaboration.tsx | DocCollaboration | useCallback, useEffect, useRef, useState | - | effect, async/request, timer, browser-api | yes | useEffect:L101; useCallback:L65,79; useRef:L49 | async-no-guard; many-states |
| src/components/integration/OnlineEditor.tsx | OnlineEditor | useCallback, useEffect, useRef, useState | - | effect | no | useEffect:L186; useCallback:L39; useRef:L36 | many-states |
| src/components/integration/PaymentQRCode.tsx | PaymentQRCode | useCallback, useEffect, useRef, useState | - | effect, async/request, timer, browser-api | yes | useEffect:L56,87,96,104; useCallback:L64; useRef:L48,50,52,54 | complex-effect |
| src/components/integration/VideoEditor.tsx | VideoEditor | useEffect, useRef, useState | - | effect, async/request, timer, browser-api | no | useEffect:L69; useRef:L38 | async-no-guard; missing-cleanup; many-states; large-component |
| src/components/charts/StatCard.tsx | StatCard | useMemo | { title, value, unit, trendDirection = 'flat', trendPercentage, subtitle, tip... | - | - | useMemo:L33 | - |
| src/components/layout/AdminLayout.tsx | AdminLayout | useAdminStore, useNavigate, useState | - | - | - | - | - |
| src/components/layout/BILayout.tsx | BILayout | useAdminStore, useNavigate, useState | - | - | - | - | - |
| src/components/layout/BreadcrumbNav.tsx | BreadcrumbNav | useLocation | - | - | - | - | - |
| src/components/layout/DeveloperLayout.tsx | DeveloperLayout | useNavigate, useState | - | - | - | - | - |
| src/components/layout/Footer.tsx | Footer | - | - | async/request | - | - | - |
| src/components/layout/Header.tsx | Header | useEffect, useNavigate, useState | - | effect, async/request, browser-api | yes | useEffect:L82 | derived-state-suspect |
| src/components/layout/MerchantLayout.tsx | MerchantLayout | useAsync, useEffect, useMerchantStore, useState | - | effect, async/request, timer, browser-api | yes | useEffect:L44,54,58 | async-no-guard; complex-effect |
| src/components/layout/Sidebar.tsx | MenuBranch, Sidebar | useDynamicMenu, useEffect, useLocation, useMemo | { items, level, collapsed, pathname, expandedMenus, onToggle }: MenuBranchProps | effect | no | useEffect:L164; useMemo:L184 | - |
| src/components/layout/UserLayout.tsx | UserLayout | useEffect, useState, useUserStore | - | effect, async/request, browser-api | no | useEffect:L35 | - |
| src/components/business/DataPagination.tsx | DataPagination | useState | { currentPage, pageSize, total, pageSizes = [10, 20, 50, 100], showSizeChange... | - | - | - | - |
| src/components/business/DeliveryMethodSelector.tsx | DeliveryMethodSelector | useMemo | - | - | - | useMemo:L30 | - |
| src/components/business/DocumentPreview.tsx | DocumentPreview | useCallback, useEffect, useRef, useState | - | effect, async/request, event-listener, browser-api | yes | useEffect:L144,148; useCallback:L98,102,113; useRef:L90,92 | async-no-guard; large-component |
| src/components/business/DocumentPreviewDialog.tsx | DocumentPreviewDialog | useCallback, useEffect, useState | { open, modelValue, onOpenChange, documentId, documentType, filePath, fileNam... | effect | no | useEffect:L87; useCallback:L52,57 | - |
| src/components/business/ImageGallery.tsx | ImageGallery | useState | - | - | - | - | - |
| src/components/business/ProductTypeTag.tsx | ProductTypeTag | - | - | - | - | - | - |
| src/components/business/QRCode.tsx | QRCode | useEffect, useState | - | effect | yes | useEffect:L17 | - |
| src/components/business/RecommendProductsDialog.tsx | RecommendProductsDialog | useCallback, useEffect | - | effect | no | useEffect:L74; useCallback:L69 | - |
| src/components/business/ReviewCard.tsx | ReviewCard | - | - | - | - | - | - |
| src/components/business/SkuGenerator.tsx | SkuGenerator | useEffect, useRef, useState | - | effect, async/request | no | useEffect:L112; useRef:L109 | async-no-guard; large-component |
| src/components/business/VideoPlayer.tsx | VideoPlayer | useState | - | - | - | - | - |
| src/components/analytics/EventDistributionChart.tsx | EventDistributionChart | useEffect | { data }: EventDistributionChartProps | effect, event-listener, browser-api | yes | useEffect:L13,26 | - |
| src/components/analytics/EventTable.tsx | EventTable | - | { events, loading, className }: EventTableProps | - | - | - | - |
| src/components/analytics/EventTrendChart.tsx | EventTrendChart | useEffect | { data }: EventTrendChartProps | effect, event-listener, browser-api | yes | useEffect:L13,26 | - |
| src/components/ui/AlertDialog.tsx | AlertDialog, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel | useCallback, useContext, useMemo, useState | { open, defaultOpen = false, onOpenChange, children }: AlertDialogProps \| { className, children, ...props }: React.HTMLAttributes<HTMLDivElement> \| props: React.HTMLAttributes<HTMLDivElement> \| props: React.HTMLAttributes<HTMLHeadingElement> \| props: React.HTMLAttributes<HTMLParagraphElement> \| { onClick, ...props }: ButtonProps \| { onClick, ...props }: ButtonProps | - | - | useMemo:L31; useCallback:L26; useContext:L78,91 | context-consumer |
| src/components/ui/Badge.tsx | Badge | - | { className, variant, ...props }: BadgeProps | - | - | - | - |
| src/components/ui/Breadcrumb.tsx | Breadcrumb | - | - | - | - | - | - |
| src/components/ui/Dialog.tsx | DialogHeader, DialogFooter | - | - | - | - | - | - |
| src/components/ui/Drawer.tsx | DrawerHeader, DrawerFooter | useCallback, useEffect, useRef, useState | - | effect, browser-api | yes | useEffect:L86; useCallback:L77; useRef:L74 | - |
| src/components/ui/DropdownMenu.tsx | DropdownMenuShortcut | - | - | - | - | - | - |
| src/components/ui/Form.tsx | Form | - | - | - | - | - | - |
| src/components/ui/Menu.tsx | Menu | - | - | - | - | - | - |
| src/components/ui/Modal.tsx | Modal | useCallback, useEffect, useMemo, useRef, useState | - | effect | yes | useEffect:L78; useMemo:L125; useCallback:L85,96; useRef:L74,75 | - |
| src/components/ui/Pagination.tsx | Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext | - | { className, ...props }: React.HTMLAttributes<HTMLElement> \| { className, ...props }: React.HTMLAttributes<HTMLUListElement> \| props: React.HTMLAttributes<HTMLLIElement> \| { className, href = '#', ...props }: PaginationLinkProps \| { className, ...props }: PaginationLinkProps \| { className, ...props }: PaginationLinkProps | - | - | - | - |
| src/components/ui/Popover.tsx | Popover | useCallback, useContext, useState | - | - | - | useCallback:L19,27; useContext:L53 | context-consumer |
| src/components/mobile/MobileContainer.tsx | MobileContainer, useBreakpoint | useBreakpoint, useContext, useEffect | { maxWidth = 'max-w-7xl', padding = 'px-4', centered = true, fullHeight = fal... | effect, async/request, event-listener, browser-api | yes | useEffect:L41; useContext:L9 | context-consumer |
| src/components/mobile/MobileDialog.tsx | MobileDialog | useCallback, useEffect, useRef, useState | - | effect, browser-api | yes | useEffect:L57; useCallback:L51; useRef:L49 | - |
| src/components/mobile/MobileDrawer.tsx | MobileDrawer | useCallback, useEffect, useRef | - | effect, browser-api | yes | useEffect:L65; useCallback:L59; useRef:L57 | - |
| src/components/mobile/MobileLoading.tsx | MobileLoading | - | { type = 'spinner', loading = true, empty = false, text = '加载中...', skeletonR... | - | - | - | - |
| src/components/mobile/MobileNavbar.tsx | MobileNavbar | useNavigate | { title = '', showBack = true, backText = '', rightText = '', transparent = f... | - | - | - | - |
| src/components/mobile/MobilePullRefresh.tsx | MobilePullRefresh | useEffect, useRef, useState | { disabled = false, pullingText = '下拉刷新', loosingText = '释放刷新', loadingText =... | effect, timer, event-listener | yes | useEffect:L48,67; useRef:L32,33,36 | - |
| src/components/mobile/MobileTabBar.tsx | MobileTabBar | useLocation, useNavigate | { items, activeIndex = 0, fixed = true, showBadge = true, onChange, }: Mobile... | - | - | - | - |
| src/components/mobile/MobileUploader.tsx | MobileUploader | useCallback, useRef | - | - | - | useCallback:L74,83,92; useRef:L71 | - |
| src/hooks/examples.tsx | UserExample, LoginFormExample, ProductListExample, SearchExample, ToastExample, PermissionExample, UserManagementPage | useAsync, useEffect, usePagination, usePermission, useRef, useSearch, useToast | - | effect, async/request | no | useEffect:L133,187,316; useRef:L130,184 | async-no-guard; complex-effect; large-component |
| src/migration/compat/element.tsx | ElButton, ElInput, ElSelect, ElOption, ElTable, ElTableColumn, ElDialog, ElForm, ElFormItem, ElTag, ElCard, ElRow, ElCol, ElPagination, ElIcon, ElImage, ElSwitch, ElCheckbox, ElRadio, ElDatePicker, ElInputNumber, ElDivider, ElEmpty, ElAlert, ElProgress, ElBreadcrumb, ElBreadcrumbItem, ElTabs, ElTabPane, ElStatistic, ElDescriptions, ElDescriptionsItem, ElLink, ElUpload, ElCompat | - | - | browser-api | - | - | large-component |
| src/migration/compat/jsx.tsx | DynamicComponent, RouterLinkCompat, SlotCompat | useNavigate | { is, ...rest }: { is?: AnyComponent; [key: string]: any } \| { to, onClick, ...rest }: { to?: string \| VueRouterLocation; onClick?: React.... \| { children }: { children?: React.ReactNode } | - | - | - | - |
| src/migration/compat/vue-packages.tsx | FullCalendarCompat | - | - | - | - | - | - |

## 风险汇总

- 总文件数：1132
- 含风险标记文件数：384
- 风险标记总数：523

### 按风险类型统计

| 风险类型 | 数量 | 说明 |
|---|---:|---|
| large-component | 192 | 文件超过 400 行，维护/渲染复杂度高 |
| async-no-guard | 147 | effect 中有异步请求，但未见取消/忽略守卫（可能存在卸载后 setState） |
| missing-cleanup | 132 | 存在 timer/事件监听/订阅迹象，但未见 useEffect 清理返回 |
| many-states | 36 | useState 数量 >= 8，状态复杂，可能存在拆分/派生状态机会 |
| derived-state-suspect | 7 | effect 内直接 setState 且依赖其他状态，疑似派生状态 |
| complex-effect | 6 | useEffect 数量 >= 3，副作用较多 |
| context-consumer | 3 | 使用 useContext，需关注上游 value 变化导致的重渲染 |

### 风险明细（按文件）

| 文件路径 | 组件/Hook | 风险 |
|---|---|---|
| src/App.tsx | App | complex-effect |
| src/migrated/views/compliance/pet-identity/detail.tsx | DetailPage | large-component |
| src/migrated/views/user/addresses/index.tsx | IndexPage | large-component |
| src/migrated/views/user/auction-detail/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/user/appointment-confirm/index.tsx | IndexPage | large-component |
| src/migrated/views/user/check-in/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/user/pay/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/user/pay/index.tsx | IndexPage | large-component |
| src/migrated/views/user/pet-edit/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/user/user-orders/index.tsx | IndexPage | large-component |
| src/migrated/views/user/user-appointments/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/user/order-detail/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/user/order-detail/index.tsx | IndexPage | large-component |
| src/migrated/views/user/user-home/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/user/pay-success/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/user/message/index.tsx | IndexPage | large-component |
| src/migrated/views/user/checkout/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/user/checkout/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/MerchantLayout.tsx | MerchantLayoutPage | missing-cleanup |
| src/migrated/views/merchant/MerchantLayout.tsx | MerchantLayoutPage | large-component |
| src/migrated/views/merchant/product-edit/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/merchant-products/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/staff/attendance.tsx | AttendancePage | large-component |
| src/migrated/views/merchant/staff/salary.tsx | SalaryPage | large-component |
| src/migrated/views/merchant/oa/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/oa/statistics/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/oa/statistics/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/oa/materials/upload.tsx | UploadPage | missing-cleanup |
| src/migrated/views/merchant/pms/service-exceptions/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/pms/technicians/assessment.tsx | AssessmentPage | missing-cleanup |
| src/migrated/views/merchant/pms/technicians/assessment.tsx | AssessmentPage | large-component |
| src/migrated/views/merchant/pms/technicians/schedule/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/pms/technicians/schedule/stats.tsx | StatsPage | missing-cleanup |
| src/migrated/views/merchant/crm/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/crm/dashboard/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/crm/dashboard/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/crm/members/expiring.tsx | ExpiringPage | missing-cleanup |
| src/migrated/views/merchant/crm/marketing/promotions/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/crm/marketing/campaigns/edit.tsx | EditPage | missing-cleanup |
| src/migrated/views/merchant/crm/marketing/stats/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/crm/marketing/stats/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/crm/marketing/coupons/edit.tsx | EditPage | missing-cleanup |
| src/migrated/views/merchant/crm/points/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/crm/customers/edit.tsx | EditPage | missing-cleanup |
| src/migrated/views/merchant/crm/repurchase/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/merchant-orders/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/merchant-product-orders/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/shop-settings/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/shop-settings/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/merchant-appointments/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/appointments/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/appointments/index.tsx | IndexPage | large-component |
| src/migrated/views/merchant/appointments/queue.tsx | QueuePage | missing-cleanup |
| src/migrated/views/merchant/queue/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/erp/purchase/check.tsx | CheckPage | large-component |
| src/migrated/views/merchant/erp/purchase/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/erp/purchase/order-list.tsx | OrderListPage | large-component |
| src/migrated/views/merchant/erp/purchase/plan.tsx | PlanPage | large-component |
| src/migrated/views/merchant/erp/purchase/report.tsx | ReportPage | missing-cleanup |
| src/migrated/views/merchant/erp/purchase/report.tsx | ReportPage | large-component |
| src/migrated/views/merchant/erp/purchase/supplier-list.tsx | SupplierListPage | large-component |
| src/migrated/views/merchant/erp/sales/analysis.tsx | AnalysisPage | missing-cleanup |
| src/migrated/views/merchant/erp/sales/analysis.tsx | AnalysisPage | large-component |
| src/migrated/views/merchant/erp/sales/average-order.tsx | AverageOrderPage | missing-cleanup |
| src/migrated/views/merchant/erp/sales/discount.tsx | DiscountPage | large-component |
| src/migrated/views/merchant/erp/sales/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/erp/sales/ranking.tsx | RankingPage | missing-cleanup |
| src/migrated/views/merchant/erp/sales/statistics.tsx | StatisticsPage | missing-cleanup |
| src/migrated/views/merchant/erp/warehouse/cold-chain.tsx | ColdChainPage | large-component |
| src/migrated/views/merchant/erp/warehouse/shelf-list.tsx | ShelfListPage | large-component |
| src/migrated/views/merchant/erp/warehouse/staff.tsx | StaffPage | large-component |
| src/migrated/views/merchant/erp/warehouse/warehouse-list.tsx | WarehouseListPage | large-component |
| src/migrated/views/merchant/erp/inventory/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/erp/inventory/report.tsx | ReportPage | large-component |
| src/migrated/views/merchant/erp/finance/cost.tsx | CostPage | missing-cleanup |
| src/migrated/views/merchant/erp/finance/expense.tsx | ExpensePage | missing-cleanup |
| src/migrated/views/merchant/erp/finance/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/merchant/erp/finance/invoice.tsx | InvoicePage | missing-cleanup |
| src/migrated/views/merchant/erp/finance/invoice.tsx | InvoicePage | large-component |
| src/migrated/views/merchant/erp/finance/profit.tsx | ProfitPage | missing-cleanup |
| src/migrated/views/merchant/erp/finance/reconciliation.tsx | ReconciliationPage | missing-cleanup |
| src/migrated/views/forgot-password/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/developer/developer-api-stats/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/AdminLayout.tsx | AdminLayoutPage | large-component |
| src/migrated/views/admin/AnalyticsDashboard.tsx | AnalyticsDashboardPage | missing-cleanup |
| src/migrated/views/admin/workflow/designer/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/document/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/transaction-rules/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/oa/material-category/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/oa/approval-process/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/oa/meeting-room/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/oa/material/upload.tsx | UploadPage | missing-cleanup |
| src/migrated/views/admin/oa/approval-todo/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/oa/task/detail.tsx | DetailPage | large-component |
| src/migrated/views/admin/oa/task/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/oa/meeting/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/oa/approval/process.tsx | ProcessPage | large-component |
| src/migrated/views/admin/oa/approval-done/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/department/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/operations/shop-qualification/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/operations/shop-closure/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/data-statistics/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/data-statistics/orders.tsx | OrdersPage | missing-cleanup |
| src/migrated/views/admin/data-statistics/orders.tsx | OrdersPage | large-component |
| src/migrated/views/admin/data-statistics/products.tsx | ProductsPage | missing-cleanup |
| src/migrated/views/admin/data-statistics/products.tsx | ProductsPage | large-component |
| src/migrated/views/admin/data-statistics/revenue.tsx | RevenuePage | missing-cleanup |
| src/migrated/views/admin/data-statistics/shops.tsx | ShopsPage | missing-cleanup |
| src/migrated/views/admin/data-statistics/shops.tsx | ShopsPage | large-component |
| src/migrated/views/admin/data-statistics/users.tsx | UsersPage | missing-cleanup |
| src/migrated/views/admin/data-statistics/users.tsx | UsersPage | large-component |
| src/migrated/views/admin/admin-services/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/service-category/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/bi/dashboard/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/dashboard/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/bi/dashboard/optimized.tsx | OptimizedPage | missing-cleanup |
| src/migrated/views/admin/bi/dashboard/optimized.tsx | OptimizedPage | large-component |
| src/migrated/views/admin/bi/alerts-logs/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/alert-actions/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/region-heatmap/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/region-heatmap/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/bi/recommendations/[id]/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/recommendations/[id]/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/bi/predictions/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/predictions/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/bi/collection-logs/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/reports/index.tsx | BiReportsPage | async-no-guard |
| src/migrated/views/admin/bi/reports/index.tsx | BiReportsPage | missing-cleanup |
| src/migrated/views/admin/bi/reports/view/index.tsx | BiReportViewPage | async-no-guard |
| src/migrated/views/admin/bi/reports/create/index.tsx | BiReportCreatePage | async-no-guard |
| src/migrated/views/admin/bi/reports/scheduled/index.tsx | BiReportScheduledPage | async-no-guard |
| src/migrated/views/admin/bi/merchant-weights/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/collection/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/bi/analysis/marketing/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/analysis/marketing/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/bi/analysis/shops/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/analysis/shops/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/bi/analysis/users/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/analysis/users/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/bi/analysis/products/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/analysis/products/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/bi/analysis/multi-dimension/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/realtime-dashboard/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/bi/realtime-dashboard/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/bi/components/RealtimeChart.tsx | RealtimeChartPage | missing-cleanup |
| src/migrated/views/admin/bi/components/RegionHeatmap.tsx | RegionHeatmapPage | missing-cleanup |
| src/migrated/views/admin/bi/components/VirtualScrollDemo.tsx | VirtualScrollDemoPage | missing-cleanup |
| src/migrated/views/admin/pms/appointment/overview/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/pms/appointment/overview/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/pms/appointment/resource/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/pms/appointment/exception/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/pms/appointment/monitor/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/pms/appointment/monitor/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/pms/quality/exception/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/pms/quality/exception/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/pms/project/edit/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/pms/service/suggestion/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/pms/service/price-guide/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/bi-dashboard/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/crm/customer-service/performance.tsx | PerformancePage | missing-cleanup |
| src/migrated/views/admin/crm/customer-service/performance.tsx | PerformancePage | large-component |
| src/migrated/views/admin/crm/reputation/statistics.tsx | StatisticsPage | missing-cleanup |
| src/migrated/views/admin/crm/marketing/analytics.tsx | AnalyticsPage | missing-cleanup |
| src/migrated/views/admin/crm/user-management/churn.tsx | ChurnPage | missing-cleanup |
| src/migrated/views/admin/crm/user-management/churn.tsx | ChurnPage | large-component |
| src/migrated/views/admin/crm/user-management/detail.tsx | DetailPage | missing-cleanup |
| src/migrated/views/admin/crm/user-management/detail.tsx | DetailPage | large-component |
| src/migrated/views/admin/crm/user-management/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/crm/user-management/risk.tsx | RiskPage | missing-cleanup |
| src/migrated/views/admin/crm/user-management/risk.tsx | RiskPage | large-component |
| src/migrated/views/admin/crm/member-management/statistics.tsx | StatisticsPage | missing-cleanup |
| src/migrated/views/admin/crm/member-management/statistics.tsx | StatisticsPage | large-component |
| src/migrated/views/admin/satisfaction-survey/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/approval-process/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/analytics/dashboard/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/promotion-rules/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/compliance-audit/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/admin-merchants/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/admin-audit-dashboard/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/technician-qualification/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/marketing-activity/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/service-dispute/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/category-config/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/admin-system/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/qualification/fake-detection/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/risk/qualification/shop/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/risk/qualification/expiry-reminder/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/risk/dashboard/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/dashboard/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/risk/transaction/false-trade/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/transaction/malicious-order/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/transaction/brush-order/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/transaction/abnormal-warning/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/content/user-content/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/warning/record/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/warning/record/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/risk/data/compliance/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/data/access-monitor/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/data/anomaly-detection/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/rule/risk-model/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/rule/rule-config/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/security/attack-detection/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/security/system-security/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/security/payment-security/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/risk/security/account-security/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/distribution/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/compliance-policy/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/erp/shop/violation/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/erp/shop/closure/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/merchant-audit/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/finance/overview.tsx | OverviewPage | missing-cleanup |
| src/migrated/views/admin/finance/overview.tsx | OverviewPage | large-component |
| src/migrated/views/admin/trade-mode-config/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/exception-management/statistics/index.tsx | IndexPage | missing-cleanup |
| src/migrated/views/admin/exception-management/statistics/index.tsx | IndexPage | large-component |
| src/migrated/views/admin/product-categories/import.tsx | ImportPage | missing-cleanup |
| src/migrated/views/admin/pet-type/index.tsx | IndexPage | large-component |
| src/migrated/views/risk-control/price-monitors/index.tsx | IndexPage | large-component |
| src/migrated/views/risk-control/sensitive-words/index.tsx | IndexPage | large-component |
| src/migrated/views/risk-control/rules/index.tsx | IndexPage | large-component |
| src/migrated/components/DocumentPreview.tsx | DocumentPreviewPage | missing-cleanup |
| src/migrated/components/OaMessageCenter.tsx | OaMessageCenterPage | missing-cleanup |
| src/migrated/components/integration/DocCollaboration.tsx | DocCollaborationPage | missing-cleanup |
| src/migrated/components/integration/MapDisplay.tsx | MapDisplayPage | missing-cleanup |
| src/migrated/components/integration/PaymentQRCode.tsx | PaymentQRCodePage | missing-cleanup |
| src/migrated/components/integration/VideoEditor.tsx | VideoEditorPage | missing-cleanup |
| src/migrated/components/integration/VideoEditor.tsx | VideoEditorPage | large-component |
| src/migrated/components/charts/BaseChart.tsx | BaseChartPage | missing-cleanup |
| src/migrated/components/MessageCenter/index.tsx | IndexPage | missing-cleanup |
| src/migrated/components/mobile/MobileContainer.tsx | MobileContainerPage | missing-cleanup |
| src/migrated/components/mobile/MobileInfiniteScroll.tsx | MobileInfiniteScrollPage | missing-cleanup |
| src/migrated/components/mobile/MobileLongPress.tsx | MobileLongPressPage | missing-cleanup |
| src/migrated/components/mobile/MobilePullRefresh.tsx | MobilePullRefreshPage | missing-cleanup |
| src/migrated/components/mobile/MobileSwipeCell.tsx | MobileSwipeCellPage | missing-cleanup |
| src/migrated/components/mobile/MobileToast.tsx | MobileToastPage | missing-cleanup |
| src/views/user/AdoptionApply.tsx | AdoptionApply | large-component |
| src/views/user/AdoptionDetail.tsx | AdoptionDetail | async-no-guard |
| src/views/user/AnnouncementDetail.tsx | AnnouncementDetail | async-no-guard |
| src/views/user/AppointmentConfirm.tsx | AppointmentConfirm | async-no-guard |
| src/views/user/BreedingDetail.tsx | BreedingDetail | async-no-guard |
| src/views/user/BreedingList.tsx | BreedingList | async-no-guard |
| src/views/user/CheckIn.tsx | CheckIn | async-no-guard |
| src/views/user/Checkout.tsx | Checkout | async-no-guard |
| src/views/user/HealthPackage.tsx | HealthPackagePage | async-no-guard |
| src/views/user/Insurance.tsx | Insurance | async-no-guard |
| src/views/user/MedicalRecordList.tsx | MedicalRecordList | async-no-guard |
| src/views/user/Membership.tsx | Membership | async-no-guard |
| src/views/user/PetEdit.tsx | PetEdit | async-no-guard |
| src/views/user/ProductDetail.tsx | ProductDetail | async-no-guard |
| src/views/user/ProductDetail.tsx | ProductDetail | large-component |
| src/views/user/ProfileEdit.tsx | ProfileEdit | async-no-guard |
| src/views/user/Reminder.tsx | Reminder | many-states |
| src/views/user/Reminder.tsx | Reminder | large-component |
| src/views/user/ServiceDetail.tsx | ServiceDetail | async-no-guard |
| src/views/user/ServiceDetail.tsx | ServiceDetail | large-component |
| src/views/user/ServiceList.tsx | ServiceList | async-no-guard |
| src/views/user/UrgentTransferDetail.tsx | UrgentTransferDetail | async-no-guard |
| src/views/user/UrgentTransferDetail.tsx | UrgentTransferDetail | large-component |
| src/views/user/UrgentTransferList.tsx | UrgentTransferList | async-no-guard |
| src/views/user/UrgentTransferList.tsx | UrgentTransferList | large-component |
| src/views/user/UserAnnouncements.tsx | UserAnnouncements | async-no-guard |
| src/views/user/UserCart.tsx | UserCart | async-no-guard |
| src/views/user/UserMerchant.tsx | UserMerchant | async-no-guard |
| src/views/user/UserOrders.tsx | UserOrders | large-component |
| src/views/user/UserPets.tsx | UserPets | async-no-guard |
| src/views/user/UserProfile.tsx | UserProfile | async-no-guard |
| src/views/user/UserShop.tsx | UserShop | async-no-guard |
| src/views/user/insurance/index.tsx | InsurancePage | large-component |
| src/views/user/appointment-confirm/index.tsx | AppointmentConfirmPage | async-no-guard |
| src/views/user/appointment-confirm/index.tsx | AppointmentConfirmPage | many-states |
| src/views/user/appointment-confirm/index.tsx | AppointmentConfirmPage | large-component |
| src/views/user/user-cart/index.tsx | CheckboxButton, ProductImage, CartTable, UserCartPage | async-no-guard |
| src/views/user/user-cart/index.tsx | CheckboxButton, ProductImage, CartTable, UserCartPage | large-component |
| src/views/user/user-orders/index.tsx | FilterSelect, UserOrders | many-states |
| src/views/user/user-orders/index.tsx | FilterSelect, UserOrders | large-component |
| src/views/user/service-list/index.tsx | ServiceList | async-no-guard |
| src/views/user/service-list/index.tsx | ServiceList | many-states |
| src/views/user/service-list/index.tsx | ServiceList | large-component |
| src/views/user/order-detail/index.tsx | InfoRow, OrderDetailPage | many-states |
| src/views/user/order-detail/index.tsx | InfoRow, OrderDetailPage | large-component |
| src/views/user/user-services/index.tsx | UserServices | async-no-guard |
| src/views/user/finance/InstallmentPlans.tsx | InstallmentPlans | async-no-guard |
| src/views/user/product-detail/index.tsx | ProductDetailPage | async-no-guard |
| src/views/user/product-detail/index.tsx | ProductDetailPage | many-states |
| src/views/user/product-detail/index.tsx | ProductDetailPage | large-component |
| src/views/user/checkout/index.tsx | ProductImage, CheckoutPage | async-no-guard |
| src/views/user/checkout/index.tsx | ProductImage, CheckoutPage | missing-cleanup |
| src/views/user/checkout/index.tsx | ProductImage, CheckoutPage | many-states |
| src/views/user/checkout/index.tsx | ProductImage, CheckoutPage | large-component |
| src/views/merchant/AuctionManage.tsx | AuctionManage | async-no-guard |
| src/views/merchant/AuctionManage.tsx | AuctionManage | many-states |
| src/views/merchant/AuctionManage.tsx | AuctionManage | large-component |
| src/views/merchant/Categories.tsx | Categories | async-no-guard |
| src/views/merchant/Queue.tsx | Queue | async-no-guard |
| src/views/merchant/StaffAttendance.tsx | StaffAttendance | async-no-guard |
| src/views/merchant/StaffSalary.tsx | StaffSalary, Label | async-no-guard |
| src/views/merchant/product-edit/index.tsx | Field, TextArea, NativeSelect, ProductEditPage | async-no-guard |
| src/views/merchant/product-edit/index.tsx | Field, TextArea, NativeSelect, ProductEditPage | large-component |
| src/views/merchant/merchant-products/index.tsx | MerchantProductsPage | async-no-guard |
| src/views/merchant/merchant-products/index.tsx | MerchantProductsPage | large-component |
| src/views/merchant/service-edit/index.tsx | MerchantServiceEdit | async-no-guard |
| src/views/merchant/roles/RoleList.tsx | RoleList | async-no-guard |
| src/views/merchant/oa/statistics/index.tsx | StatisticsPage | missing-cleanup |
| src/views/merchant/oa/statistics/index.tsx | StatisticsPage | large-component |
| src/views/merchant/oa/materials/index.tsx | MaterialsPage | async-no-guard |
| src/views/merchant/oa/materials/index.tsx | MaterialsPage | many-states |
| src/views/merchant/oa/materials/index.tsx | MaterialsPage | large-component |
| src/views/merchant/oa/documents/index.tsx | DocumentsPage | async-no-guard |
| src/views/merchant/oa/documents/index.tsx | DocumentsPage | many-states |
| src/views/merchant/oa/documents/index.tsx | DocumentsPage | large-component |
| src/views/merchant/oa/tasks/index.tsx | TasksPage | many-states |
| src/views/merchant/oa/tasks/index.tsx | TasksPage | large-component |
| src/views/merchant/oa/meetings/index.tsx | MeetingsPage | many-states |
| src/views/merchant/oa/meetings/index.tsx | MeetingsPage | large-component |
| src/views/merchant/oa/approvals/index.tsx | ApprovalsPage | async-no-guard |
| src/views/merchant/oa/approvals/index.tsx | ApprovalsPage | many-states |
| src/views/merchant/oa/approvals/index.tsx | ApprovalsPage | large-component |
| src/views/merchant/pms/service-items/edit.tsx | ServiceItemEditPage | async-no-guard |
| src/views/merchant/pms/service-items/edit.tsx | ServiceItemEditPage | large-component |
| src/views/merchant/pms/service-items/index.tsx | ServiceItemsPage | async-no-guard |
| src/views/merchant/pms/service-items/index.tsx | ServiceItemsPage | derived-state-suspect |
| src/views/merchant/pms/service-items/index.tsx | ServiceItemsPage | large-component |
| src/views/merchant/pms/service-package/index.tsx | ServicePackagePage | async-no-guard |
| src/views/merchant/pms/service-package/index.tsx | ServicePackagePage | large-component |
| src/views/merchant/pms/service-standard/index.tsx | ServiceStandardPage | async-no-guard |
| src/views/merchant/pms/analysis/index.tsx | AnalysisPage | missing-cleanup |
| src/views/merchant/pms/service-quality/index.tsx | ServiceQualityPage | async-no-guard |
| src/views/merchant/pms/service-quality/index.tsx | ServiceQualityPage | many-states |
| src/views/merchant/pms/service-quality/index.tsx | ServiceQualityPage | large-component |
| src/views/merchant/pms/service-records/index.tsx | ServiceRecordsPage | many-states |
| src/views/merchant/pms/service-process/index.tsx | ServiceProcessPage | async-no-guard |
| src/views/merchant/pms/service-process/index.tsx | ServiceProcessPage | large-component |
| src/views/merchant/pms/technicians/index.tsx | TechniciansPage | async-no-guard |
| src/views/merchant/pms/technicians/index.tsx | TechniciansPage | many-states |
| src/views/merchant/pms/technicians/index.tsx | TechniciansPage | large-component |
| src/views/merchant/his/HISHome.tsx | HISHome | async-no-guard |
| src/views/merchant/his/HospitalizationList.tsx | HospitalizationList | async-no-guard |
| src/views/merchant/his/MedicalRecordDetail.tsx | MedicalRecordDetail | async-no-guard |
| src/views/merchant/his/MedicalRecordEdit.tsx | MedicalRecordEdit | async-no-guard |
| src/views/merchant/his/MedicalRecordEdit.tsx | MedicalRecordEdit | large-component |
| src/views/merchant/his/MedicalRecordList.tsx | MedicalRecordList | async-no-guard |
| src/views/merchant/his/MedicineList.tsx | MedicineList | async-no-guard |
| src/views/merchant/his/OperatingRoomList.tsx | OperatingRoomList | async-no-guard |
| src/views/merchant/crm/index.tsx | CRMDashboard | async-no-guard |
| src/views/merchant/crm/index.tsx | CRMDashboard | missing-cleanup |
| src/views/merchant/crm/index.tsx | CRMDashboard | many-states |
| src/views/merchant/crm/index.tsx | CRMDashboard | large-component |
| src/views/merchant/crm/members/detail.tsx | MemberDetail | async-no-guard |
| src/views/merchant/crm/members/edit.tsx | MemberEdit | async-no-guard |
| src/views/merchant/crm/members/expiring.tsx | ExpiringMembers | async-no-guard |
| src/views/merchant/crm/members/index.tsx | MemberList | async-no-guard |
| src/views/merchant/crm/marketing/promotions/index.tsx | PromotionsList | async-no-guard |
| src/views/merchant/crm/marketing/campaigns/index.tsx | CampaignList | async-no-guard |
| src/views/merchant/crm/marketing/stats/index.tsx | MarketingStatsPage | async-no-guard |
| src/views/merchant/crm/marketing/coupons/index.tsx | CouponList | async-no-guard |
| src/views/merchant/crm/tags/index.tsx | TagList | async-no-guard |
| src/views/merchant/crm/points/index.tsx | PointsList | async-no-guard |
| src/views/merchant/crm/customers/detail.tsx | CustomerDetail | async-no-guard |
| src/views/merchant/crm/customers/edit.tsx | CustomerEdit | async-no-guard |
| src/views/merchant/crm/customers/edit.tsx | CustomerEdit | missing-cleanup |
| src/views/merchant/crm/customers/index.tsx | CustomerList | async-no-guard |
| src/views/merchant/crm/customers/index.tsx | CustomerList | large-component |
| src/views/merchant/crm/levels/index.tsx | LevelList | async-no-guard |
| src/views/merchant/crm/repurchase/index.tsx | RepurchaseIndex | async-no-guard |
| src/views/merchant/crm/repurchase/referrals/index.tsx | ReferralsList | async-no-guard |
| src/views/merchant/crm/repurchase/analysis/index.tsx | RepurchaseAnalysis | async-no-guard |
| src/views/merchant/crm/repurchase/recommendation/index.tsx | RecommendationList | async-no-guard |
| src/views/merchant/crm/service/requests/detail.tsx | ServiceRequestDetail | async-no-guard |
| src/views/merchant/crm/service/requests/index.tsx | ServiceRequestsList | async-no-guard |
| src/views/merchant/crm/service/surveys/index.tsx | SurveysList | async-no-guard |
| src/views/merchant/crm/service/complaints/index.tsx | ComplaintsList | async-no-guard |
| src/views/merchant/merchant-orders/index.tsx | MerchantOrdersPage | many-states |
| src/views/merchant/merchant-orders/index.tsx | MerchantOrdersPage | large-component |
| src/views/merchant/merchant-product-orders/index.tsx | FieldRow, MerchantProductOrdersPage | many-states |
| src/views/merchant/merchant-product-orders/index.tsx | FieldRow, MerchantProductOrdersPage | large-component |
| src/views/merchant/shop-settings/index.tsx | Switch, ShopSettingsPage | async-no-guard |
| src/views/merchant/shop-settings/index.tsx | Switch, ShopSettingsPage | missing-cleanup |
| src/views/merchant/shop-settings/index.tsx | Switch, ShopSettingsPage | many-states |
| src/views/merchant/shop-settings/index.tsx | Switch, ShopSettingsPage | large-component |
| src/views/merchant/merchant-appointments/index.tsx | MerchantAppointmentsPage | many-states |
| src/views/merchant/merchant-appointments/index.tsx | MerchantAppointmentsPage | large-component |
| src/views/merchant/settings/Announcements.tsx | Announcements | async-no-guard |
| src/views/merchant/erp/purchase/check.tsx | PurchaseCheck | many-states |
| src/views/merchant/erp/purchase/check.tsx | PurchaseCheck | large-component |
| src/views/merchant/erp/purchase/order-list.tsx | PurchaseOrderList | many-states |
| src/views/merchant/erp/purchase/order-list.tsx | PurchaseOrderList | large-component |
| src/views/merchant/erp/sales/index.tsx | SalesIndex | async-no-guard |
| src/views/merchant/erp/warehouse/index.tsx | WarehouseIndex | async-no-guard |
| src/views/merchant/erp/inventory/index.tsx | InventoryIndex | async-no-guard |
| src/views/merchant/erp/inventory/ledger.tsx | InventoryLedger | many-states |
| src/views/merchant/erp/inventory/report.tsx | InventoryReport | complex-effect |
| src/views/merchant/erp/inventory/report.tsx | InventoryReport | large-component |
| src/views/merchant/erp/finance/cost.tsx | CostPage | async-no-guard |
| src/views/merchant/erp/finance/index.tsx | FinanceIndex | async-no-guard |
| src/views/merchant/finance/MerchantLoanApply.tsx | MerchantLoanApply | async-no-guard |
| src/views/merchant/finance/MerchantLoanDetail.tsx | MerchantLoanDetail | async-no-guard |
| src/views/merchant/finance/MerchantLoanProducts.tsx | MerchantLoanProducts | async-no-guard |
| src/views/merchant/finance/MerchantMyLoans.tsx | MerchantMyLoans | many-states |
| src/views/merchant/finance/MerchantMyLoans.tsx | MerchantMyLoans | large-component |
| src/views/merchant/application/ApplicationStatus.tsx | ApplicationStatus | async-no-guard |
| src/views/admin/Dashboard.tsx | Dashboard | async-no-guard |
| src/views/admin/MerchantManage.tsx | MerchantManage | async-no-guard |
| src/views/admin/MerchantManage.tsx | MerchantManage | many-states |
| src/views/admin/MerchantManage.tsx | MerchantManage | derived-state-suspect |
| src/views/admin/MerchantManage.tsx | MerchantManage | large-component |
| src/views/admin/RoleManage.tsx | RoleManage | async-no-guard |
| src/views/admin/RoleManage.tsx | RoleManage | many-states |
| src/views/admin/RoleManage.tsx | RoleManage | derived-state-suspect |
| src/views/admin/RoleManage.tsx | RoleManage | large-component |
| src/views/admin/UserManage.tsx | UserManage | async-no-guard |
| src/views/admin/UserManage.tsx | UserManage | derived-state-suspect |
| src/views/admin/UserManage.tsx | UserManage | large-component |
| src/views/admin/pet-type-config/index.tsx | PetTypeConfig | async-no-guard |
| src/views/admin/pet-type-config/index.tsx | PetTypeConfig | derived-state-suspect |
| src/views/admin/pet-type-config/index.tsx | PetTypeConfig | large-component |
| src/views/admin/operations/shop-qualification/index.tsx | ShopQualificationPage | async-no-guard |
| src/views/admin/operations/shop-qualification/index.tsx | ShopQualificationPage | many-states |
| src/views/admin/operations/shop-qualification/index.tsx | ShopQualificationPage | large-component |
| src/views/admin/service-templates/detail.tsx | ServiceTemplateDetail | async-no-guard |
| src/views/admin/service-templates/detail.tsx | ServiceTemplateDetail | large-component |
| src/views/admin/service-templates/edit.tsx | ServiceTemplateEdit | async-no-guard |
| src/views/admin/service-templates/edit.tsx | ServiceTemplateEdit | large-component |
| src/views/admin/pms/appointment/AppointmentException.tsx | AppointmentException | large-component |
| src/views/admin/pms/appointment/AppointmentOverview.tsx | AppointmentOverview | missing-cleanup |
| src/views/admin/pms/appointment/AppointmentResource.tsx | AppointmentResource | large-component |
| src/views/admin/pms/quality/QualityException.tsx | QualityExceptionPage | large-component |
| src/views/admin/pms/quality/QualityScore.tsx | QualityScore | large-component |
| src/views/admin/pms/quality/QualityTraining.tsx | QualityTraining | large-component |
| src/views/admin/pms/project/ProjectEdit.tsx | ProjectEdit | large-component |
| src/views/admin/pms/project/ProjectList.tsx | ProjectList | large-component |
| src/views/admin/pms/project/ProjectMonitor.tsx | ProjectMonitorPage | large-component |
| src/views/admin/pms/project/ProjectStatistics.tsx | ProjectStatisticsPage | large-component |
| src/views/admin/satisfaction-survey/index.tsx | StarRating, SatisfactionSurveyPage | async-no-guard |
| src/views/admin/satisfaction-survey/index.tsx | StarRating, SatisfactionSurveyPage | large-component |
| src/views/admin/exit/review.tsx | ExitReview | async-no-guard |
| src/views/admin/exit/review.tsx | ExitReview | large-component |
| src/views/admin/distribution/index.tsx | DistributionTreeRow, DistributionPage | async-no-guard |
| src/views/admin/distribution/index.tsx | DistributionTreeRow, DistributionPage | many-states |
| src/views/admin/distribution/index.tsx | DistributionTreeRow, DistributionPage | large-component |
| src/views/admin/compliance-policy/index.tsx | CompliancePolicyPage | async-no-guard |
| src/views/admin/compliance-policy/index.tsx | CompliancePolicyPage | many-states |
| src/views/admin/compliance-policy/index.tsx | CompliancePolicyPage | large-component |
| src/views/admin/erp/supply/ColdChainManagement.tsx | ColdChainManagement | async-no-guard |
| src/views/admin/erp/supply/LogisticsManagement.tsx | LogisticsManagement | async-no-guard |
| src/views/admin/erp/supply/PurchaseManagement.tsx | PurchaseManagement | async-no-guard |
| src/views/admin/erp/supply/SupplierManagement.tsx | SupplierManagement | async-no-guard |
| src/views/admin/erp/shop/ShopClosure.tsx | ShopClosure | async-no-guard |
| src/views/admin/erp/shop/ShopLevel.tsx | ShopLevel | async-no-guard |
| src/views/admin/erp/shop/ShopQualification.tsx | ShopQualification | async-no-guard |
| src/views/admin/erp/shop/ShopViolation.tsx | ShopViolation | async-no-guard |
| src/views/admin/erp/inventory/ExpiringInventory.tsx | ExpiringInventory | async-no-guard |
| src/views/admin/erp/inventory/InventorySummary.tsx | InventorySummary | async-no-guard |
| src/views/admin/erp/inventory/InventoryWarning.tsx | InventoryWarning | async-no-guard |
| src/views/admin/erp/inventory/SlowMovingInventory.tsx | SlowMovingInventory | async-no-guard |
| src/views/admin/erp/finance/DepositManagement.tsx | DepositManagement | async-no-guard |
| src/views/admin/erp/finance/FinancialStatement.tsx | FinancialStatement | async-no-guard |
| src/views/admin/erp/finance/RefundManagement.tsx | RefundManagement | async-no-guard |
| src/views/admin/erp/finance/RevenueStatistics.tsx | RevenueStatistics | async-no-guard |
| src/views/admin/erp/product/ProductAudit.tsx | ProductAudit | async-no-guard |
| src/views/admin/erp/product/ProductCategory.tsx | ProductCategory | async-no-guard |
| src/views/admin/erp/product/ProductPrice.tsx | ProductPrice | async-no-guard |
| src/views/admin/erp/product/ProductQuality.tsx | ProductQuality | async-no-guard |
| src/views/admin/exception-management/detail/index.tsx | ExceptionDetail | large-component |
| src/views/admin/service-categories/edit.tsx | ServiceCategoryEdit | async-no-guard |
| src/views/__tests__/detail-pages.test.tsx | LocationDisplay | large-component |
| src/views/__tests__/next-complex-pages.test.tsx | LocationDisplay | large-component |
| src/app/pages/merchant/pms/technicians/TechnicianAssessment.tsx | TechnicianAssessment | many-states |
| src/app/pages/merchant/pms/technicians/TechnicianAssessment.tsx | TechnicianAssessment | large-component |
| src/app/pages/merchant/pms/technicians/TechnicianCommission.tsx | TechnicianCommission | many-states |
| src/app/pages/merchant/pms/technicians/TechnicianCommission.tsx | TechnicianCommission | large-component |
| src/app/pages/merchant/pms/technicians/TechnicianEdit.tsx | TechnicianEdit | derived-state-suspect |
| src/app/pages/merchant/pms/technicians/TechnicianEdit.tsx | TechnicianEdit | large-component |
| src/app/pages/merchant/pms/technicians/TechnicianLeave.tsx | TechnicianLeave | many-states |
| src/app/pages/merchant/pms/technicians/TechnicianLeave.tsx | TechnicianLeave | large-component |
| src/pages/merchant/AppointmentManagement.tsx | AppointmentManagement | large-component |
| src/pages/merchant/MerchantSettings.tsx | MerchantSettings | async-no-guard |
| src/pages/merchant/MerchantSettings.tsx | MerchantSettings | complex-effect |
| src/pages/merchant/MerchantSettings.tsx | MerchantSettings | large-component |
| src/pages/merchant/OrderManagement.tsx | OrderManagement | large-component |
| src/pages/merchant/ProductManagement.tsx | ProductManagement | async-no-guard |
| src/pages/merchant/ProductManagement.tsx | ProductManagement | large-component |
| src/pages/merchant/ServiceManagement.tsx | ServiceManagement | async-no-guard |
| src/pages/merchant/ServiceManagement.tsx | ServiceManagement | large-component |
| src/pages/merchant/ShopManagement.tsx | ShopManagement | async-no-guard |
| src/pages/merchant/StatisticsRevenue.tsx | StatisticsRevenue | async-no-guard |
| src/pages/admin/DataStatistics.tsx | DataStatistics | large-component |
| src/pages/admin/FinancialManagement.tsx | FinancialManagement | async-no-guard |
| src/pages/admin/FinancialManagement.tsx | FinancialManagement | large-component |
| src/pages/admin/MerchantManagement.tsx | MerchantManagement | async-no-guard |
| src/pages/admin/MerchantManagement.tsx | MerchantManagement | large-component |
| src/pages/admin/OrderManagement.tsx | OrderManagement | large-component |
| src/pages/admin/RoleManagement.tsx | RoleManagement | async-no-guard |
| src/pages/admin/RoleManagement.tsx | RoleManagement | large-component |
| src/pages/admin/ServiceManagement.tsx | ServiceManagement | async-no-guard |
| src/pages/admin/ServiceManagement.tsx | ServiceManagement | large-component |
| src/pages/admin/SystemConfig.tsx | SystemConfig | async-no-guard |
| src/pages/admin/SystemConfig.tsx | SystemConfig | large-component |
| src/pages/admin/UserManagement.tsx | UserManagement | async-no-guard |
| src/pages/admin/UserManagement.tsx | UserManagement | large-component |
| src/components/MessageCenter.tsx | MessageCenter | async-no-guard |
| src/components/OaMessageCenter.tsx | OaMessageCenter | async-no-guard |
| src/components/integration/DocCollaboration.tsx | DocCollaboration | async-no-guard |
| src/components/integration/DocCollaboration.tsx | DocCollaboration | many-states |
| src/components/integration/OnlineEditor.tsx | OnlineEditor | many-states |
| src/components/integration/PaymentQRCode.tsx | PaymentQRCode | complex-effect |
| src/components/integration/VideoEditor.tsx | VideoEditor | async-no-guard |
| src/components/integration/VideoEditor.tsx | VideoEditor | missing-cleanup |
| src/components/integration/VideoEditor.tsx | VideoEditor | many-states |
| src/components/integration/VideoEditor.tsx | VideoEditor | large-component |
| src/components/layout/Header.tsx | Header | derived-state-suspect |
| src/components/layout/MerchantLayout.tsx | MerchantLayout | async-no-guard |
| src/components/layout/MerchantLayout.tsx | MerchantLayout | complex-effect |
| src/components/business/DocumentPreview.tsx | DocumentPreview | async-no-guard |
| src/components/business/DocumentPreview.tsx | DocumentPreview | large-component |
| src/components/business/SkuGenerator.tsx | SkuGenerator | async-no-guard |
| src/components/business/SkuGenerator.tsx | SkuGenerator | large-component |
| src/components/ui/AlertDialog.tsx | AlertDialog, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel | context-consumer |
| src/components/ui/Popover.tsx | Popover | context-consumer |
| src/components/mobile/MobileContainer.tsx | MobileContainer, useBreakpoint | context-consumer |
| src/hooks/examples.tsx | UserExample, LoginFormExample, ProductListExample, SearchExample, ToastExample, PermissionExample, UserManagementPage | async-no-guard |
| src/hooks/examples.tsx | UserExample, LoginFormExample, ProductListExample, SearchExample, ToastExample, PermissionExample, UserManagementPage | complex-effect |
| src/hooks/examples.tsx | UserExample, LoginFormExample, ProductListExample, SearchExample, ToastExample, PermissionExample, UserManagementPage | large-component |
| src/migration/compat/element.tsx | ElButton, ElInput, ElSelect, ElOption, ElTable, ElTableColumn, ElDialog, ElForm, ElFormItem, ElTag, ElCard, ElRow, ElCol, ElPagination, ElIcon, ElImage, ElSwitch, ElCheckbox, ElRadio, ElDatePicker, ElInputNumber, ElDivider, ElEmpty, ElAlert, ElProgress, ElBreadcrumb, ElBreadcrumbItem, ElTabs, ElTabPane, ElStatistic, ElDescriptions, ElDescriptionsItem, ElLink, ElUpload, ElCompat | large-component |