# Migration Checklist

## Phase 3: Layout Component Migration

### AdminLayout.vue
- [ ] AdminLayout uses Tailwind CSS flex layout instead of el-container
- [ ] Sidebar navigation uses Tailwind classes for styling
- [ ] Menu items use custom navigation with RouterLink
- [ ] Dropdown menu uses shadcn/ui DropdownMenu component
- [ ] Avatar uses shadcn/ui Avatar component
- [ ] Badge displays notification count correctly
- [ ] All icons replaced with Lucide icons
- [ ] Responsive behavior preserved (mobile sidebar overlay)
- [ ] All navigation functions work correctly
- [ ] Component props, state, and lifecycle methods documented

### MerchantLayout.vue
- [ ] MerchantLayout uses Tailwind CSS flex layout instead of el-container
- [ ] Collapsible sidebar uses Tailwind transitions
- [ ] Nested menu items use custom collapsible implementation
- [ ] Dropdown menu uses shadcn/ui DropdownMenu component
- [ ] Avatar uses shadcn/ui Avatar component
- [ ] Badge displays notification count correctly
- [ ] All icons replaced with Lucide icons
- [ ] Responsive behavior preserved
- [ ] All navigation functions work correctly
- [ ] Component props, state, and lifecycle methods documented

### UserLayout.vue
- [ ] UserLayout uses Tailwind CSS flex layout instead of el-container
- [ ] Sidebar navigation uses Tailwind classes for styling
- [ ] Search input uses shadcn/ui Input component
- [ ] Dropdown menu uses shadcn/ui DropdownMenu component
- [ ] Avatar uses shadcn/ui Avatar component
- [ ] Cart badge displays item count correctly
- [ ] All icons replaced with Lucide icons
- [ ] Responsive behavior preserved
- [ ] Search functionality works correctly
- [ ] Component props, state, and lifecycle methods documented

## Phase 4: Shared Component Migration

### Component Inventory
- [ ] All shared components identified and listed
- [ ] Element Plus usage documented for each component
- [ ] Migration priority order established

### Button.vue
- [ ] Uses shadcn/ui Button as base
- [ ] All variants (primary, secondary, danger, outline, ghost, link) work
- [ ] Loading state displays spinner correctly
- [ ] Disabled state prevents interaction
- [ ] Size variants (sm, default, lg, icon) work
- [ ] Type definitions complete
- [ ] Unit tests pass
- [ ] Component API documented

### Card.vue
- [ ] Uses shadcn/ui Card components
- [ ] Header slot functions correctly
- [ ] Hover effects preserved
- [ ] Shadow variants work
- [ ] Type definitions complete
- [ ] Unit tests pass
- [ ] Component API documented

### ReviewCard.vue
- [ ] Uses shadcn/ui Card component
- [ ] Star rating displays correctly
- [ ] All review information displays properly
- [ ] Type definitions complete
- [ ] Unit tests pass
- [ ] Component API documented

### RecommendProductsDialog.vue
- [ ] Uses shadcn/ui Dialog component
- [ ] Dialog opens and closes correctly
- [ ] Product cards display properly
- [ ] Add to cart functionality works
- [ ] Type definitions complete
- [ ] Unit tests pass
- [ ] Component API documented

### ProductTypeTag.vue
- [ ] Uses shadcn/ui Badge component
- [ ] All product types display correct colors
- [ ] Type definitions complete
- [ ] Unit tests pass
- [ ] Component API documented

### DeliveryMethodSelector.vue
- [ ] Uses shadcn/ui RadioGroup component
- [ ] Selection state works correctly
- [ ] All delivery options display
- [ ] Type definitions complete
- [ ] Unit tests pass
- [ ] Component API documented

### Integration Components
- [ ] PaymentSelector uses shadcn/ui Select
- [ ] LogisticsSelector uses shadcn/ui Select
- [ ] BreedSelector uses shadcn/ui Select
- [ ] All selectors function correctly
- [ ] Type definitions complete
- [ ] Unit tests pass
- [ ] Component API documented

### OaMessageCenter.vue
- [ ] Uses shadcn/ui Dialog component
- [ ] Tabs display and switch correctly
- [ ] Badge shows unread count
- [ ] Type definitions complete
- [ ] Unit tests pass
- [ ] Component API documented

### DocumentPreview Components
- [ ] DocumentPreview displays correctly
- [ ] DocumentPreviewDialog opens and closes
- [ ] All document types render properly
- [ ] Type definitions complete
- [ ] Unit tests pass
- [ ] Component API documented

## Phase 5: View Component Migration

### User Views
- [ ] Login page functions correctly
- [ ] Register page functions correctly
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

### Merchant Views
- [ ] Login page functions correctly
- [ ] Register page functions correctly
- [ ] Dashboard displays statistics
- [ ] Shop info displays and updates
- [ ] Shop settings save correctly
- [ ] Order management functions correctly
- [ ] Product CRUD operations work
- [ ] Service CRUD operations work
- [ ] Appointment management works
- [ ] Staff management functions correctly
- [ ] CRM views display correctly
- [ ] OA views function correctly
- [ ] ERP views function correctly
- [ ] PMS views function correctly
- [ ] HIS views function correctly
- [ ] Reviews display correctly
- [ ] Categories manage correctly
- [ ] Statistics display correctly

### Admin Views
- [ ] Login page functions correctly
- [ ] Dashboard displays statistics
- [ ] User management functions correctly
- [ ] Merchant management functions correctly
- [ ] Merchant audit works correctly
- [ ] Product management functions correctly
- [ ] Service management functions correctly
- [ ] OA views function correctly
- [ ] ERP views function correctly
- [ ] BI views function correctly
- [ ] Risk control views function correctly
- [ ] Platform settings save correctly
- [ ] Role management works correctly
- [ ] Announcements display correctly
- [ ] Data statistics display correctly

## Phase 6: Element Plus Dependency Removal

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
