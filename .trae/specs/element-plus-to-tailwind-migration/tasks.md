# Tasks

## Phase 3: Layout Component Migration

- [x] Task 3.1: Migrate AdminLayout.vue to Tailwind CSS + shadcn/ui
  - [x] SubTask 3.1.1: Replace el-container, el-header, el-aside, el-main with Tailwind flex layout
  - [x] SubTask 3.1.2: Convert el-menu to custom navigation using Tailwind classes
  - [x] SubTask 3.1.3: Replace el-dropdown with shadcn/ui DropdownMenu
  - [x] SubTask 3.1.4: Replace el-avatar with shadcn/ui Avatar
  - [x] SubTask 3.1.5: Replace el-badge with custom Tailwind badge implementation
  - [x] SubTask 3.1.6: Replace el-button with shadcn/ui Button
  - [x] SubTask 3.1.7: Replace el-icon with Lucide icons
  - [x] SubTask 3.1.8: Update responsive styles using Tailwind breakpoints
  - [x] SubTask 3.1.9: Test all navigation and dropdown functionality
  - [x] SubTask 3.1.10: Document component props, state, and lifecycle methods

- [x] Task 3.2: Migrate MerchantLayout.vue to Tailwind CSS + shadcn/ui
  - [x] SubTask 3.2.1: Replace el-container, el-header, el-aside, el-main with Tailwind flex layout
  - [x] SubTask 3.2.2: Convert el-menu and el-sub-menu to collapsible navigation
  - [x] SubTask 3.2.3: Replace el-dropdown with shadcn/ui DropdownMenu
  - [x] SubTask 3.2.4: Replace el-avatar with shadcn/ui Avatar
  - [x] SubTask 3.2.5: Replace el-badge with custom Tailwind badge implementation
  - [x] SubTask 3.2.6: Replace el-button with shadcn/ui Button
  - [x] SubTask 3.2.7: Replace el-icon with Lucide icons
  - [x] SubTask 3.2.8: Implement collapsible sidebar with Tailwind transitions
  - [x] SubTask 3.2.9: Update responsive styles using Tailwind breakpoints
  - [x] SubTask 3.2.10: Test nested menu navigation and dropdown functionality
  - [x] SubTask 3.2.11: Document component props, state, and lifecycle methods

- [x] Task 3.3: Migrate UserLayout.vue to Tailwind CSS + shadcn/ui
  - [x] SubTask 3.3.1: Replace el-container, el-header, el-aside, el-main with Tailwind flex layout
  - [x] SubTask 3.3.2: Convert el-menu to custom navigation using Tailwind classes
  - [x] SubTask 3.3.3: Replace el-dropdown with shadcn/ui DropdownMenu
  - [x] SubTask 3.3.4: Replace el-avatar with shadcn/ui Avatar
  - [x] SubTask 3.3.5: Replace el-badge with custom Tailwind badge implementation
  - [x] SubTask 3.3.6: Replace el-button with shadcn/ui Button
  - [x] SubTask 3.3.7: Replace el-input (search) with shadcn/ui Input
  - [x] SubTask 3.3.8: Replace el-icon with Lucide icons
  - [x] SubTask 3.3.9: Update responsive styles using Tailwind breakpoints
  - [x] SubTask 3.3.10: Test search functionality and cart badge
  - [x] SubTask 3.3.11: Document component props, state, and lifecycle methods

## Phase 4: Shared Component Migration

- [x] Task 4.1: Create shared component inventory
  - [x] SubTask 4.1.1: List all components in src/components/ directory
  - [x] SubTask 4.1.2: Document current Element Plus usage in each component
  - [x] SubTask 4.1.3: Identify component dependencies and usage patterns
  - [x] SubTask 4.1.4: Create migration priority order

- [x] Task 4.2: Migrate Button.vue component
  - [x] SubTask 4.2.1: Update to use shadcn/ui Button as base
  - [x] SubTask 4.2.2: Add type definitions for props
  - [x] SubTask 4.2.3: Create unit tests
  - [x] SubTask 4.2.4: Document component API

- [x] Task 4.3: Migrate Card.vue component
  - [x] SubTask 4.3.1: Update to use shadcn/ui Card components
  - [x] SubTask 4.3.2: Add type definitions for props
  - [x] SubTask 4.3.3: Create unit tests
  - [x] SubTask 4.3.4: Document component API

- [x] Task 4.4: Migrate ReviewCard.vue component
  - [x] SubTask 4.4.1: Replace el-card with shadcn/ui Card
  - [x] SubTask 4.4.2: Replace el-rate with custom star rating
  - [x] SubTask 4.4.3: Add type definitions for props
  - [x] SubTask 4.4.4: Create unit tests
  - [x] SubTask 4.4.5: Document component API

- [x] Task 4.5: Migrate RecommendProductsDialog.vue component
  - [x] SubTask 4.5.1: Replace el-dialog with shadcn/ui Dialog
  - [x] SubTask 4.5.2: Replace el-button with shadcn/ui Button
  - [x] SubTask 4.5.3: Replace el-image with custom image component
  - [x] SubTask 4.5.4: Add type definitions for props
  - [x] SubTask 4.5.5: Create unit tests
  - [x] SubTask 4.5.6: Document component API

- [x] Task 4.6: Migrate ProductTypeTag.vue component
  - [x] SubTask 4.6.1: Replace el-tag with shadcn/ui Badge
  - [x] SubTask 4.6.2: Add type definitions for props
  - [x] SubTask 4.6.3: Create unit tests
  - [x] SubTask 4.6.4: Document component API

- [x] Task 4.7: Migrate DeliveryMethodSelector.vue component
  - [x] SubTask 4.7.1: Replace el-radio-group with shadcn/ui RadioGroup
  - [x] SubTask 4.7.2: Replace el-card with shadcn/ui Card
  - [x] SubTask 4.7.3: Add type definitions for props
  - [x] SubTask 4.7.4: Create unit tests
  - [x] SubTask 4.7.5: Document component API

- [x] Task 4.8: Migrate integration components (PaymentSelector, LogisticsSelector, BreedSelector, etc.)
  - [x] SubTask 4.8.1: Replace el-select with shadcn/ui Select
  - [x] SubTask 4.8.2: Replace el-option with SelectItem
  - [x] SubTask 4.8.3: Add type definitions for props
  - [x] SubTask 4.8.4: Create unit tests
  - [x] SubTask 4.8.5: Document component API

- [x] Task 4.9: Migrate OaMessageCenter.vue component
  - [x] SubTask 4.9.1: Replace el-dialog with shadcn/ui Dialog
  - [x] SubTask 4.9.2: Replace el-tabs with custom tab implementation
  - [x] SubTask 4.9.3: Replace el-badge with custom badge
  - [x] SubTask 4.9.4: Add type definitions for props
  - [x] SubTask 4.9.5: Create unit tests
  - [x] SubTask 4.9.6: Document component API

- [x] Task 4.10: Migrate DocumentPreview.vue and DocumentPreviewDialog.vue
  - [x] SubTask 4.10.1: Replace el-dialog with shadcn/ui Dialog
  - [x] SubTask 4.10.2: Replace el-button with shadcn/ui Button
  - [x] SubTask 4.10.3: Add type definitions for props
  - [x] SubTask 4.10.4: Create unit tests
  - [x] SubTask 4.10.5: Document component API

## Phase 5: View Component Migration

### User Views Migration

- [x] Task 5.1: Migrate user authentication views
  - [x] SubTask 5.1.1: Migrate Login.vue
  - [x] SubTask 5.1.2: Migrate Register.vue
  - [x] SubTask 5.1.3: Test authentication flow

- [x] Task 5.2: Migrate user home and profile views
  - [x] SubTask 5.2.1: Migrate user-home/index.vue
  - [x] SubTask 5.2.2: Migrate user-profile/index.vue
  - [x] SubTask 5.2.3: Migrate profile-edit/index.vue
  - [x] SubTask 5.2.4: Test profile management

- [x] Task 5.3: Migrate user product and service views
  - [x] SubTask 5.3.1: Migrate product-detail/index.vue
  - [x] SubTask 5.3.2: Migrate service-detail/index.vue
  - [x] SubTask 5.3.3: Migrate service-list/index.vue
  - [x] SubTask 5.3.4: Migrate user-shop/index.vue
  - [x] SubTask 5.3.5: Test product browsing

- [x] Task 5.4: Migrate user cart and checkout views
  - [x] SubTask 5.4.1: Migrate user-cart/index.vue
  - [x] SubTask 5.4.2: Migrate checkout/index.vue
  - [x] SubTask 5.4.3: Migrate pay/index.vue
  - [x] SubTask 5.4.4: Test checkout flow end-to-end

- [x] Task 5.5: Migrate user order views
  - [x] SubTask 5.5.1: Migrate user-orders/index.vue
  - [x] SubTask 5.5.2: Migrate order-detail/index.vue
  - [x] SubTask 5.5.3: Test order management

- [ ] Task 5.6: Migrate user appointment views
  - [ ] SubTask 5.6.1: Migrate user-appointments/index.vue
  - [ ] SubTask 5.6.2: Migrate appointment-confirm/index.vue
  - [ ] SubTask 5.6.3: Test appointment flow

- [x] Task 5.7: Migrate remaining user views
  - [x] SubTask 5.7.1: Migrate addresses/index.vue
  - [x] SubTask 5.7.2: Migrate user-favorites/index.vue
  - [x] SubTask 5.7.3: Migrate user-reviews/index.vue
  - [x] SubTask 5.7.4: Migrate notifications/index.vue
  - [x] SubTask 5.7.5: Migrate search/index.vue
  - [x] SubTask 5.7.6: Test all remaining user views

### Merchant Views Migration

- [ ] Task 5.8: Migrate merchant authentication views
  - [ ] SubTask 5.8.1: Migrate Login.vue
  - [ ] SubTask 5.8.2: Migrate Register.vue
  - [ ] SubTask 5.8.3: Test authentication flow

- [x] Task 5.9: Migrate merchant dashboard and home views
  - [x] SubTask 5.9.1: Migrate merchant-home/index.vue
  - [x] SubTask 5.9.2: Migrate home/index.vue
  - [x] SubTask 5.9.3: Test dashboard functionality

- [ ] Task 5.10: Migrate merchant shop management views
  - [ ] SubTask 5.10.1: Migrate shop-info/index.vue
  - [ ] SubTask 5.10.2: Migrate shop-settings/index.vue
  - [ ] SubTask 5.10.3: Migrate shop-edit/index.vue
  - [ ] SubTask 5.10.4: Test shop management

- [x] Task 5.11: Migrate merchant order views
  - [x] SubTask 5.11.1: Migrate merchant-orders/index.vue
  - [x] SubTask 5.11.2: Migrate merchant-product-orders/index.vue
  - [x] SubTask 5.11.3: Test order management

- [x] Task 5.12: Migrate merchant product and service views
  - [x] SubTask 5.12.1: Migrate merchant-products/index.vue
  - [x] SubTask 5.12.2: Migrate product-edit/index.vue
  - [x] SubTask 5.12.3: Migrate services/index.vue
  - [x] SubTask 5.12.4: Migrate service-edit/index.vue
  - [x] SubTask 5.12.5: Test product/service management

- [ ] Task 5.13: Migrate merchant appointment views
  - [ ] SubTask 5.13.1: Migrate appointments/index.vue
  - [ ] SubTask 5.13.2: Migrate schedule/index.vue
  - [ ] SubTask 5.13.3: Test appointment management

- [ ] Task 5.14: Migrate merchant staff views
  - [ ] SubTask 5.14.1: Migrate staff/index.vue
  - [ ] SubTask 5.14.2: Migrate staff/detail.vue
  - [ ] SubTask 5.14.3: Migrate staff/edit.vue
  - [ ] SubTask 5.14.4: Test staff management

- [ ] Task 5.15: Migrate merchant CRM views
  - [ ] SubTask 5.15.1: Migrate crm/customers/index.vue
  - [ ] SubTask 5.15.2: Migrate crm/members/index.vue
  - [ ] SubTask 5.15.3: Migrate crm/dashboard/index.vue
  - [ ] SubTask 5.15.4: Test CRM functionality

- [ ] Task 5.16: Migrate merchant OA views
  - [ ] SubTask 5.16.1: Migrate oa/approvals/index.vue
  - [ ] SubTask 5.16.2: Migrate oa/documents/index.vue
  - [ ] SubTask 5.16.3: Migrate oa/tasks/index.vue
  - [ ] SubTask 5.16.4: Migrate oa/meetings/index.vue
  - [ ] SubTask 5.16.5: Test OA functionality

- [ ] Task 5.17: Migrate merchant ERP views
  - [ ] SubTask 5.17.1: Migrate erp/inventory/index.vue
  - [ ] SubTask 5.17.2: Migrate erp/purchase/index.vue
  - [ ] SubTask 5.17.3: Migrate erp/sales/index.vue
  - [ ] SubTask 5.17.4: Migrate erp/finance/index.vue
  - [ ] SubTask 5.17.5: Migrate erp/warehouse/index.vue
  - [ ] SubTask 5.17.6: Test ERP functionality

- [ ] Task 5.18: Migrate merchant PMS views
  - [ ] SubTask 5.18.1: Migrate pms/service-items/index.vue
  - [ ] SubTask 5.18.2: Migrate pms/appointments/index.vue
  - [ ] SubTask 5.18.3: Migrate pms/technicians/index.vue
  - [ ] SubTask 5.18.4: Migrate pms/analysis/index.vue
  - [ ] SubTask 5.18.5: Test PMS functionality

- [ ] Task 5.19: Migrate merchant HIS views
  - [ ] SubTask 5.19.1: Migrate his/index.vue
  - [ ] SubTask 5.19.2: Migrate his/medical-record/index.vue
  - [ ] SubTask 5.19.3: Migrate his/treatment/index.vue
  - [ ] SubTask 5.19.4: Migrate his/examination/index.vue
  - [ ] SubTask 5.19.5: Migrate his/medicine/index.vue
  - [ ] SubTask 5.19.6: Test HIS functionality

- [ ] Task 5.20: Migrate remaining merchant views
  - [ ] SubTask 5.20.1: Migrate reviews/index.vue
  - [ ] SubTask 5.20.2: Migrate categories/index.vue
  - [ ] SubTask 5.20.3: Migrate statistics/revenue.vue
  - [ ] SubTask 5.20.4: Test remaining views

### Admin Views Migration

- [ ] Task 5.21: Migrate admin authentication views
  - [ ] SubTask 5.21.1: Migrate Login.vue
  - [ ] SubTask 5.21.2: Migrate Register.vue
  - [ ] SubTask 5.21.3: Test authentication flow

- [ ] Task 5.22: Migrate admin dashboard views
  - [ ] SubTask 5.22.1: Migrate admin-dashboard/index.vue
  - [ ] SubTask 5.22.2: Migrate bi-dashboard/index.vue
  - [ ] SubTask 5.22.3: Test dashboard functionality

- [ ] Task 5.23: Migrate admin user management views
  - [ ] SubTask 5.23.1: Migrate admin-users/index.vue
  - [ ] SubTask 5.23.2: Migrate user-detail/index.vue
  - [ ] SubTask 5.23.3: Test user management

- [ ] Task 5.24: Migrate admin merchant management views
  - [ ] SubTask 5.24.1: Migrate admin-merchants/index.vue
  - [ ] SubTask 5.24.2: Migrate merchant-detail/index.vue
  - [ ] SubTask 5.24.3: Migrate merchant-audit/index.vue
  - [ ] SubTask 5.24.4: Test merchant management

- [ ] Task 5.25: Migrate admin product and service views
  - [ ] SubTask 5.25.1: Migrate admin-products/index.vue
  - [ ] SubTask 5.25.2: Migrate admin-services/index.vue
  - [ ] SubTask 5.25.3: Migrate product-categories/index.vue
  - [ ] SubTask 5.25.4: Migrate service-categories/index.vue
  - [ ] SubTask 5.25.5: Test product/service management

- [ ] Task 5.26: Migrate admin OA views
  - [ ] SubTask 5.26.1: Migrate oa/approval/index.vue
  - [ ] SubTask 5.26.2: Migrate oa/document/index.vue
  - [ ] SubTask 5.26.3: Migrate oa/task/index.vue
  - [ ] SubTask 5.26.4: Migrate oa/meeting/index.vue
  - [ ] SubTask 5.26.5: Test OA functionality

- [ ] Task 5.27: Migrate admin ERP views
  - [ ] SubTask 5.27.1: Migrate erp/shop/audit/index.vue
  - [ ] SubTask 5.27.2: Migrate erp/product/audit/index.vue
  - [ ] SubTask 5.27.3: Migrate erp/finance/index.vue
  - [ ] SubTask 5.27.4: Test ERP functionality

- [ ] Task 5.28: Migrate admin BI views
  - [ ] SubTask 5.28.1: Migrate bi/dashboard/index.vue
  - [ ] SubTask 5.28.2: Migrate bi/alerts/index.vue
  - [ ] SubTask 5.28.3: Migrate bi/reports/index.vue
  - [ ] SubTask 5.28.4: Test BI functionality

- [ ] Task 5.29: Migrate admin risk control views
  - [ ] SubTask 5.29.1: Migrate risk/dashboard/index.vue
  - [ ] SubTask 5.29.2: Migrate risk/warning/index.vue
  - [ ] SubTask 5.29.3: Test risk control functionality

- [ ] Task 5.30: Migrate admin settings views
  - [ ] SubTask 5.30.1: Migrate platform-settings/index.vue
  - [ ] SubTask 5.30.2: Migrate platform-info/index.vue
  - [ ] SubTask 5.30.3: Migrate roles/index.vue
  - [ ] SubTask 5.30.4: Test settings functionality

- [ ] Task 5.31: Migrate remaining admin views
  - [ ] SubTask 5.31.1: Migrate finance/overview.vue
  - [ ] SubTask 5.31.2: Migrate admin-announcements/index.vue
  - [ ] SubTask 5.31.3: Migrate data-statistics/index.vue
  - [ ] SubTask 5.31.4: Test remaining views

## Phase 6: Element Plus Dependency Removal

- [x] Task 6.1: Remove Element Plus imports from all files
  - [x] SubTask 6.1.1: Search and remove all `from 'element-plus'` imports
  - [x] SubTask 6.1.2: Search and remove all `from '@element-plus/icons-vue'` imports
  - [x] SubTask 6.1.3: Remove Element Plus CSS imports from main.css
  - [x] SubTask 6.1.4: Remove Element Plus global registration from main.ts

- [x] Task 6.2: Uninstall Element Plus packages
  - [x] SubTask 6.2.1: Run `npm uninstall element-plus`
  - [x] SubTask 6.2.2: Run `npm uninstall @element-plus/icons-vue`
  - [x] SubTask 6.2.3: Verify package.json no longer contains Element Plus

- [x] Task 6.3: Clean up residual Element Plus code
  - [x] SubTask 6.3.1: Search for any remaining `el-` prefixed components
  - [x] SubTask 6.3.2: Remove Element Plus theme override CSS
  - [x] SubTask 6.3.3: Remove Element Plus font override CSS
  - [x] SubTask 6.3.4: Clean up any Element Plus related comments

- [x] Task 6.4: Full application testing
  - [x] SubTask 6.4.1: Run development server and verify no errors
  - [x] SubTask 6.4.2: Test all user flows end-to-end
  - [x] SubTask 6.4.3: Test all merchant flows end-to-end
  - [x] SubTask 6.4.4: Test all admin flows end-to-end
  - [x] SubTask 6.4.5: Verify no console errors
  - [x] SubTask 6.4.6: Check bundle size reduction

- [x] Task 6.5: Final cleanup and documentation
  - [x] SubTask 6.5.1: Update README with new component library info
  - [x] SubTask 6.5.2: Update project_rules.md with new conventions
  - [x] SubTask 6.5.3: Run lint and fix any issues
  - [x] SubTask 6.5.4: Run type-check and fix any issues

# Task Dependencies

- [Task 3.2] depends on [Task 3.1] (AdminLayout migration provides patterns for MerchantLayout)
- [Task 3.3] depends on [Task 3.2] (MerchantLayout migration provides patterns for UserLayout)
- [Task 4.x] can run in parallel after [Task 3.3] (Shared components can be migrated independently)
- [Task 5.1-5.7] depends on [Task 4.x] (User views need migrated shared components)
- [Task 5.8-5.20] depends on [Task 4.x] (Merchant views need migrated shared components)
- [Task 5.21-5.31] depends on [Task 4.x] (Admin views need migrated shared components)
- [Task 5.1-5.7], [Task 5.8-5.20], [Task 5.21-5.31] can run in parallel
- [Task 6.x] depends on all Phase 5 tasks (All views must be migrated before removing dependencies)
