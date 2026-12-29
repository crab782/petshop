# 用户端与认证入口页面迁移清单

> 总览见 [REACT_MIGRATION_PAGES_OVERVIEW.md](./REACT_MIGRATION_PAGES_OVERVIEW.md)。

## 1. 模块概况

共 **58 个页面、27,392 行**；API 调用 301 处、路由跳转 107 处、响应式状态 503 处、Element Plus 页面 12 个、ui 组件页面 43 个。

**布局与路由**：用户端页面归属 `UserLayout.vue`（`/user/*`），登录/注册/找回密码/首页为独立顶层路由，`Login.vue`、`Register.vue` 在 `permission.ts` 中作为三端登录跳转目标之一。

**组件依赖**：40 个页面用 `ui/` 原子组件、11 个含 `el-*` 标签（主要是 `home/index.vue` 与部分详情/表单页）；`ProductTypeTag`、`ImageGallery`、`VideoPlayer`、`DocumentPreview`、`RecommendProductsDialog` 为常用业务组件。

**API 依赖（Top）**：`user`(28), `medical`(6), `finance/installment`(4), `auth`(3), `adoption`(3), `message`(2), `request`(1), `upload`(1), `appointment`(1), `notification`(1)。`src/api/user.ts` 覆盖商品订单、预约、宠物、地址、收藏等核心接口，可直接复用。

**交互与数据流**：`useUserStore` 仅 3 页引用（登录态在 `permission.ts` 与 `request.ts` 更集中）；订单页含批量选择/取消/删除与二维码弹窗（`qrcode.vue` → `qrcode.react`）；预约确认页（`1084` 行）与支付链路依赖 `route.query` 传参；`login/Login.vue` 调用 `request` 并设置 `user_token` 后跳转。

**关键页面**：`user/appointment-confirm/index.vue`（1084）、`user/insurance/index.vue`（1048）、`user/user-orders/index.vue`（1004）、`user/order-detail/index.vue`（857）、`user/user-cart/index.vue`（803），建议拆分弹窗/子表为独立组件后再迁移。

## 2. 完整页面迁移清单

| Vue 页面 | 行数 | 主要 API 模块 | UI/el | 跳转 | 复杂度 | React 目标 | 迁移要点 |
|---|---:|---|---:|---:|:---:|---|---|
| `src/views/AboutView.vue` | 15 | - | 0/0 | 0 | S | `src/pages/AboutView.tsx` | 标准CRUD/展示页 |
| `src/views/HomeView.vue` | 9 | - | 0/0 | 0 | S | `src/pages/HomeView.tsx` | 标准CRUD/展示页 |
| `src/views/forgot-password/index.vue` | 220 | auth | 5/0 | 2 | M | `src/pages/forgot-password/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/home/index.vue` | 568 | user | 0/9 | 5 | XL | `src/pages/home/index.tsx` | Element Plus(9类)→AntD |
| `src/views/login/Login.vue` | 219 | request | 3/0 | 5 | M | `src/pages/login/Login.tsx` | 标准CRUD/展示页 |
| `src/views/login/Register.vue` | 295 | - | 3/0 | 3 | M | `src/pages/login/Register.tsx` | 标准CRUD/展示页 |
| `src/views/user/UserLayout.vue` | 265 | user | 4/0 | 4 | M | `src/pages/user/UserLayout.tsx` | 标准CRUD/展示页 |
| `src/views/user/addresses/index.vue` | 577 | user | 6/0 | 0 | L | `src/pages/user/addresses/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/adoption-apply/index.vue` | 449 | adoption, upload, user | 6/0 | 2 | M | `src/pages/user/adoption-apply/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/adoption-detail/index.vue` | 612 | adoption | 0/21 | 0 | XL | `src/pages/user/adoption-detail/index.tsx` | Element Plus(21类)→AntD；:id 参数→useParams |
| `src/views/user/adoption-list/index.vue` | 495 | adoption | 0/14 | 1 | L | `src/pages/user/adoption-list/index.tsx` | Element Plus(14类)→AntD |
| `src/views/user/announcement-detail/index.vue` | 271 | - | 4/0 | 3 | M | `src/pages/user/announcement-detail/index.tsx` | :id 参数→useParams |
| `src/views/user/appointment-confirm/index.vue` | 1084 | appointment, user | 8/0 | 6 | XL | `src/pages/user/appointment-confirm/index.tsx` | query→useSearchParams；超大页面建议拆分；多API编排→TanStack Query |
| `src/views/user/auction-detail/index.vue` | 714 | - | 0/19 | 0 | XL | `src/pages/user/auction-detail/index.tsx` | Element Plus(19类)→AntD；:id 参数→useParams；定时器/轮询→useEffect清理 |
| `src/views/user/auction-list/index.vue` | 613 | - | 0/15 | 2 | L | `src/pages/user/auction-list/index.tsx` | Element Plus(15类)→AntD |
| `src/views/user/breeding-detail/index.vue` | 638 | - | 0/24 | 0 | XL | `src/pages/user/breeding-detail/index.tsx` | Element Plus(24类)→AntD；:id 参数→useParams |
| `src/views/user/breeding-list/index.vue` | 580 | - | 0/15 | 2 | L | `src/pages/user/breeding-list/index.tsx` | Element Plus(15类)→AntD |
| `src/views/user/check-in/index.vue` | 299 | user | 3/0 | 1 | L | `src/pages/user/check-in/index.tsx` | 定时器/轮询→useEffect清理；多API编排→TanStack Query |
| `src/views/user/checkout/index.vue` | 687 | user | 3/0 | 2 | XL | `src/pages/user/checkout/index.tsx` | query→useSearchParams；定时器/轮询→useEffect清理 |
| `src/views/user/components/RecommendProductsDialog.vue` | 462 | user | 0/10 | 0 | L | `src/pages/user/components/RecommendProductsDialog.tsx` | Element Plus(10类)→AntD |
| `src/views/user/finance/installment/calculator.vue` | 211 | finance/installment | 4/0 | 0 | S | `src/pages/user/finance/installment/calculator.tsx` | query→useSearchParams |
| `src/views/user/finance/installment/my-orders.vue` | 241 | finance/installment | 4/0 | 1 | M | `src/pages/user/finance/installment/my-orders.tsx` | 标准CRUD/展示页 |
| `src/views/user/finance/installment/order-detail.vue` | 253 | finance/installment | 3/0 | 1 | M | `src/pages/user/finance/installment/order-detail.tsx` | :id 参数→useParams |
| `src/views/user/finance/installment/plans.vue` | 127 | finance/installment | 3/0 | 2 | S | `src/pages/user/finance/installment/plans.tsx` | 标准CRUD/展示页 |
| `src/views/user/health-package/index.vue` | 737 | medical | 0/12 | 0 | XL | `src/pages/user/health-package/index.tsx` | Element Plus(12类)→AntD |
| `src/views/user/insurance/index.vue` | 1048 | medical | 0/14 | 0 | XL | `src/pages/user/insurance/index.tsx` | Element Plus(14类)→AntD；超大页面建议拆分 |
| `src/views/user/medical-record/detail.vue` | 340 | medical | 5/0 | 2 | M | `src/pages/user/medical-record/detail.tsx` | :id 参数→useParams |
| `src/views/user/medical-record/index.vue` | 273 | medical | 6/0 | 4 | M | `src/pages/user/medical-record/index.tsx` | :id 参数→useParams |
| `src/views/user/membership/index.vue` | 367 | medical | 7/0 | 0 | M | `src/pages/user/membership/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/message/index.vue` | 614 | message | 7/0 | 0 | L | `src/pages/user/message/index.tsx` | Pinia→Zustand；多API编排→TanStack Query |
| `src/views/user/message/preference.vue` | 269 | message | 5/0 | 0 | M | `src/pages/user/message/preference.tsx` | Pinia→Zustand |
| `src/views/user/my-reviews/index.vue` | 315 | user | 8/0 | 0 | M | `src/pages/user/my-reviews/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/notifications/index.vue` | 488 | notification | 5/0 | 0 | L | `src/pages/user/notifications/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/order-detail/index.vue` | 857 | user | 6/0 | 2 | XL | `src/pages/user/order-detail/index.tsx` | :id 参数→useParams；定时器/轮询→useEffect清理；QR→qrcode.react |
| `src/views/user/pay-success/index.vue` | 745 | user | 0/10 | 4 | XL | `src/pages/user/pay-success/index.tsx` | Element Plus(10类)→AntD；:id 参数→useParams；query→useSearchParams |
| `src/views/user/pay/index.vue` | 578 | user | 3/0 | 7 | XL | `src/pages/user/pay/index.tsx` | query→useSearchParams；定时器/轮询→useEffect清理 |
| `src/views/user/pet-edit/index.vue` | 233 | user | 5/0 | 2 | M | `src/pages/user/pet-edit/index.tsx` | :id 参数→useParams；定时器/轮询→useEffect清理 |
| `src/views/user/product-detail/index.vue` | 747 | user | 7/0 | 2 | XL | `src/pages/user/product-detail/index.tsx` | :id 参数→useParams；多API编排→TanStack Query |
| `src/views/user/profile-edit/index.vue` | 307 | auth | 4/0 | 1 | M | `src/pages/user/profile-edit/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/reminder/index.vue` | 695 | medical | 7/0 | 0 | XL | `src/pages/user/reminder/index.tsx` | 多API编排→TanStack Query |
| `src/views/user/search/index.vue` | 493 | user | 4/0 | 3 | L | `src/pages/user/search/index.tsx` | query→useSearchParams |
| `src/views/user/service-detail/index.vue` | 570 | user | 7/0 | 4 | XL | `src/pages/user/service-detail/index.tsx` | :id 参数→useParams；多API编排→TanStack Query |
| `src/views/user/service-list/index.vue` | 596 | user | 5/0 | 3 | L | `src/pages/user/service-list/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/urgent-transfer-detail/index.vue` | 520 | - | 7/0 | 1 | L | `src/pages/user/urgent-transfer-detail/index.tsx` | :id 参数→useParams |
| `src/views/user/urgent-transfer-list/index.vue` | 427 | - | 5/0 | 1 | L | `src/pages/user/urgent-transfer-list/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/user-announcements/index.vue` | 306 | announcement | 6/0 | 0 | M | `src/pages/user/user-announcements/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/user-appointments/index.vue` | 496 | user | 6/0 | 5 | XL | `src/pages/user/user-appointments/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/user/user-book/index.vue` | 410 | user | 5/0 | 1 | M | `src/pages/user/user-book/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/user-cart/index.vue` | 803 | user | 2/0 | 2 | L | `src/pages/user/user-cart/index.tsx` | 超大页面建议拆分 |
| `src/views/user/user-favorites/index.vue` | 294 | user | 4/0 | 2 | M | `src/pages/user/user-favorites/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/user-home/index.vue` | 572 | user | 0/0 | 7 | XL | `src/pages/user/user-home/index.tsx` | 定时器/轮询→useEffect清理 |
| `src/views/user/user-merchant/index.vue` | 381 | user | 6/0 | 1 | M | `src/pages/user/user-merchant/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/user-orders/index.vue` | 1004 | user | 7/0 | 2 | XL | `src/pages/user/user-orders/index.tsx` | QR→qrcode.react；超大页面建议拆分 |
| `src/views/user/user-pets/index.vue` | 210 | user | 5/0 | 3 | M | `src/pages/user/user-pets/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/user-profile/index.vue` | 471 | auth | 4/0 | 2 | M | `src/pages/user/user-profile/index.tsx` | Pinia→Zustand |
| `src/views/user/user-reviews/index.vue` | 585 | user | 5/0 | 1 | L | `src/pages/user/user-reviews/index.tsx` | 标准CRUD/展示页 |
| `src/views/user/user-services/index.vue` | 269 | user | 0/11 | 1 | L | `src/pages/user/user-services/index.tsx` | Element Plus(11类)→AntD |
| `src/views/user/user-shop/index.vue` | 468 | user | 5/0 | 2 | L | `src/pages/user/user-shop/index.tsx` | :id 参数→useParams |
