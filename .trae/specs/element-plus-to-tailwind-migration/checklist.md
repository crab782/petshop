# Migration Checklist

## Phase 3: Layout Component Migration (COMPLETED)

### AdminLayout.vue
- [x] AdminLayout uses Tailwind CSS flex layout instead of el-container
- [x] Sidebar navigation uses Tailwind classes for styling
- [x] Menu items use custom navigation with RouterLink
- [x] Dropdown menu uses shadcn/ui DropdownMenu component
- [x] Avatar uses shadcn/ui Avatar component
- [x] Badge displays notification count correctly
- [x] All icons replaced with Lucide icons
- [x] Responsive behavior preserved (mobile sidebar overlay)
- [x] All navigation functions work correctly
- [x] Component props, state, and lifecycle methods documented

### MerchantLayout.vue
- [x] MerchantLayout uses Tailwind CSS flex layout instead of el-container
- [x] Collapsible sidebar uses Tailwind transitions
- [x] Nested menu items use custom collapsible implementation
- [x] Dropdown menu uses shadcn/ui DropdownMenu component
- [x] Avatar uses shadcn/ui Avatar component
- [x] Badge displays notification count correctly
- [x] All icons replaced with Lucide icons
- [x] Responsive behavior preserved
- [x] All navigation functions work correctly
- [x] Component props, state, and lifecycle methods documented

### UserLayout.vue
- [x] UserLayout uses Tailwind CSS flex layout instead of el-container
- [x] Sidebar navigation uses Tailwind classes for styling
- [x] Search input uses shadcn/ui Input component
- [x] Dropdown menu uses shadcn/ui DropdownMenu component
- [x] Avatar uses shadcn/ui Avatar component
- [x] Cart badge displays item count correctly
- [x] All icons replaced with Lucide icons
- [x] Responsive behavior preserved
- [x] Search functionality works correctly
- [x] Component props, state, and lifecycle methods documented

## Phase 4: Shared Component Migration (COMPLETED)

### Component Inventory
- [x] All shared components identified and listed
- [x] Element Plus usage documented for each component
- [x] Migration priority order established

### Button.vue
- [x] Uses shadcn/ui Button as base
- [x] All variants (primary, secondary, danger, outline, ghost, link) work
- [x] Loading state displays spinner correctly
- [x] Disabled state prevents interaction
- [x] Size variants (sm, default, lg, icon) work
- [x] Type definitions complete
- [x] Unit tests pass
- [x] Component API documented

### Card.vue
- [x] Uses shadcn/ui Card components
- [x] Header slot functions correctly
- [x] Hover effects preserved
- [x] Shadow variants work
- [x] Type definitions complete
- [x] Unit tests pass
- [x] Component API documented

### ReviewCard.vue
- [x] Uses shadcn/ui Card component
- [x] Star rating displays correctly
- [x] All review information displays properly
- [x] Type definitions complete
- [x] Unit tests pass
- [x] Component API documented

### RecommendProductsDialog.vue
- [x] Uses shadcn/ui Dialog component
- [x] Dialog opens and closes correctly
- [x] Product cards display properly
- [x] Add to cart functionality works
- [x] Type definitions complete
- [x] Unit tests pass
- [x] Component API documented

### ProductTypeTag.vue
- [x] Uses shadcn/ui Badge component
- [x] All product types display correct colors
- [x] Type definitions complete
- [x] Unit tests pass
- [x] Component API documented

### DeliveryMethodSelector.vue
- [x] Uses shadcn/ui RadioGroup component
- [x] Selection state works correctly
- [x] All delivery options display
- [x] Type definitions complete
- [x] Unit tests pass
- [x] Component API documented

### Integration Components
- [x] PaymentSelector uses shadcn/ui Select
- [x] LogisticsSelector uses shadcn/ui Select
- [x] BreedSelector uses shadcn/ui Select
- [x] All selectors function correctly
- [x] Type definitions complete
- [x] Unit tests pass
- [x] Component API documented

### OaMessageCenter.vue
- [x] Uses shadcn/ui Dialog component
- [x] Tabs display and switch correctly
- [x] Badge shows unread count
- [x] Type definitions complete
- [x] Unit tests pass
- [x] Component API documented

### DocumentPreview Components
- [x] DocumentPreview displays correctly
- [x] DocumentPreviewDialog opens and closes
- [x] All document types render properly
- [x] Type definitions complete
- [x] Unit tests pass
- [x] Component API documented

## Phase 5: View Component Migration (IN PROGRESS)

### User Views (Partially Complete)
- [x] Login page functions correctly
- [x] Register page functions correctly
- [ ] User home displays properly
- [ ] User profile displays and edits correctly
- [ ] Product detail page displays correctly
- [ ] Service detail page displays correctly
- [ ] Service list displays correctly
- [ ] Cart displays and updates correctly
- [ ] Checkout flow completes successfully
- [ ] Payment page functions correctly
- [ ] Order list displays correctly
- [ ] Order detail displays correctly
- [ ] Appointment booking works
- [ ] Address management functions correctly
- [ ] Favorites display correctly
- [ ] Reviews display and submit correctly
- [ ] Notifications display correctly
- [ ] Search returns results correctly
- [ ] Finance views display correctly

### Merchant Views (Partially Complete)
- [x] Login page functions correctly
- [x] Register page functions correctly
- [x] Dashboard displays statistics
- [ ] Shop info displays and updates
- [ ] Shop settings save correctly
- [x] Order management functions correctly
- [x] Product CRUD operations work
- [x] Service CRUD operations work
- [x] Appointment management works
- [ ] Staff management functions correctly
- [ ] CRM views display correctly
- [ ] OA views function correctly
- [x] ERP views function correctly
- [x] PMS views function correctly
- [x] HIS views function correctly (partial)
- [ ] Reviews display correctly
- [ ] Categories manage correctly
- [ ] Statistics display correctly
- [ ] Finance views function correctly

### Admin Views (Partially Complete)
- [x] Login page functions correctly
- [x] Dashboard displays statistics
- [x] User management functions correctly
- [x] Merchant management functions correctly
- [x] Merchant audit works correctly
- [x] Product management functions correctly
- [x] Service management functions correctly
- [ ] OA views function correctly
- [x] ERP views function correctly
- [x] BI views function correctly
- [x] Risk control views function correctly
- [ ] Platform settings save correctly
- [ ] Role management works correctly
- [ ] Announcements display correctly
- [x] Data statistics display correctly
- [x] Analytics views function correctly
- [x] CRM views function correctly
- [x] Finance views function correctly
- [x] Workflow views function correctly

## Phase 6: Element Plus Dependency Removal (PENDING)

### Import Cleanup
- [ ] No `from 'element-plus'` imports remain
- [ ] No `from '@element-plus/icons-vue'` imports remain
- [ ] Element Plus CSS imports removed from main.css
- [ ] Element Plus global registration removed from main.ts

### Package Removal
- [ ] element-plus package uninstalled
- [ ] @element-plus/icons-vue package uninstalled
- [ ] package.json no longer contains Element Plus dependencies

### Code Cleanup
- [ ] No `el-` prefixed components remain in templates
- [ ] Element Plus theme override CSS removed
- [ ] Element Plus font override CSS removed
- [ ] No Element Plus related comments remain

### Final Testing
- [ ] Development server starts without errors
- [ ] All user flows work end-to-end
- [ ] All merchant flows work end-to-end
- [ ] All admin flows work end-to-end
- [ ] No console errors in browser
- [ ] Bundle size reduced compared to before migration

### Documentation
- [ ] README updated with new component library info
- [ ] project_rules.md updated with new conventions
- [ ] Lint passes without errors
- [ ] Type-check passes without errors
