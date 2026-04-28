# Element Plus to Tailwind CSS + shadcn/ui Migration Spec

## Why
The current frontend application uses Element Plus as its primary UI library. Migrating to Tailwind CSS and shadcn/ui will provide a more modern, customizable, and performant UI framework with better developer experience, smaller bundle size, and improved design consistency.

## What Changes
- **BREAKING**: Replace all Element Plus components with Tailwind CSS + shadcn/ui equivalents
- Migrate layout components (AdminLayout, MerchantLayout, UserLayout) to use new component library
- Migrate all shared components to new component library with proper type definitions
- Migrate view components organized by user role (user, merchant, admin)
- Remove all Element Plus dependencies from the codebase
- Update all import statements and component references
- Maintain identical functionality, responsive behavior, and visual design throughout migration

## Impact
- Affected specs: All frontend UI components and views
- Affected code: 
  - `petshop-vue/src/views/admin/AdminLayout.vue`
  - `petshop-vue/src/views/merchant/MerchantLayout.vue`
  - `petshop-vue/src/views/user/UserLayout.vue`
  - `petshop-vue/src/components/` (all shared components)
  - `petshop-vue/src/views/` (all view components)
  - `petshop-vue/package.json` (dependencies)
  - `petshop-vue/src/main.ts` (imports)

## ADDED Requirements

### Requirement: Layout Component Migration
The system SHALL migrate all layout components (AdminLayout, MerchantLayout, UserLayout) to use Tailwind CSS and shadcn/ui components while maintaining identical functionality.

#### Scenario: AdminLayout Migration
- **WHEN** AdminLayout is migrated
- **THEN** the sidebar navigation uses shadcn/ui navigation components
- **AND** the header uses Tailwind CSS styling
- **AND** responsive behavior is preserved
- **AND** all menu items function correctly

#### Scenario: MerchantLayout Migration
- **WHEN** MerchantLayout is migrated
- **THEN** the collapsible sidebar uses Tailwind CSS transitions
- **AND** nested menu items use shadcn/ui collapsible components
- **AND** user dropdown functions correctly
- **AND** notification badge displays properly

#### Scenario: UserLayout Migration
- **WHEN** UserLayout is migrated
- **THEN** the sidebar navigation uses Tailwind CSS styling
- **AND** search functionality works correctly
- **AND** cart badge displays item count
- **AND** responsive mobile layout is preserved

### Requirement: Shared Component Migration
The system SHALL migrate all shared components with proper type definitions, unit tests, and documentation.

#### Scenario: Button Component Migration
- **WHEN** Button component is migrated
- **THEN** all variants (primary, secondary, danger, etc.) are preserved
- **AND** loading state works correctly
- **AND** disabled state is properly styled
- **AND** size variants (sm, md, lg) are available

#### Scenario: Card Component Migration
- **WHEN** Card component is migrated
- **THEN** header slot functions correctly
- **AND** hover effects are preserved
- **AND** shadow variants work as expected

#### Scenario: Form Components Migration
- **WHEN** form components (Input, Select, Radio, Checkbox) are migrated
- **THEN** v-model binding works correctly
- **AND** validation states display properly
- **AND** placeholder and disabled states work

### Requirement: View Component Migration
The system SHALL migrate view components organized by user role while maintaining original functionality.

#### Scenario: User Views Migration
- **WHEN** user views are migrated
- **THEN** checkout flow functions correctly
- **AND** product listings display properly
- **AND** order management works as expected
- **AND** all forms submit correctly

#### Scenario: Merchant Views Migration
- **WHEN** merchant views are migrated
- **THEN** dashboard displays correctly
- **AND** order management functions properly
- **AND** product management CRUD operations work
- **AND** service management features are preserved

#### Scenario: Admin Views Migration
- **WHEN** admin views are migrated
- **THEN** user management functions correctly
- **AND** merchant management works as expected
- **AND** system settings are accessible
- **AND** all data tables display properly

### Requirement: Element Plus Dependency Removal
The system SHALL completely remove Element Plus dependencies from the codebase.

#### Scenario: Package Removal
- **WHEN** Element Plus is removed
- **THEN** `element-plus` package is uninstalled
- **AND** `@element-plus/icons-vue` package is uninstalled
- **AND** no Element Plus imports remain in codebase
- **AND** no Element Plus CSS imports remain

#### Scenario: Functionality Verification
- **WHEN** dependency removal is complete
- **THEN** all application features work correctly
- **AND** no console errors appear
- **AND** bundle size is reduced
- **AND** application loads successfully

## MODIFIED Requirements

### Requirement: Component Import Pattern
All components SHALL use the new import pattern from `@/components/ui/` instead of Element Plus.

**Previous Pattern:**
```typescript
import { ElButton, ElInput } from 'element-plus'
```

**New Pattern:**
```typescript
import { Button, Input } from '@/components/ui'
```

### Requirement: Icon Usage
All icons SHALL use Lucide icons instead of Element Plus icons.

**Previous Pattern:**
```vue
<el-icon><Search /></el-icon>
```

**New Pattern:**
```vue
<Search class="h-5 w-5" />
```

## REMOVED Requirements

### Requirement: Element Plus Global Registration
**Reason**: Element Plus is being replaced with Tailwind CSS + shadcn/ui
**Migration**: Remove `app.use(ElementPlus)` from main.ts and use individual component imports

### Requirement: Element Plus Theme Customization
**Reason**: Theming will be handled through Tailwind CSS configuration
**Migration**: Move all custom theme values to Tailwind CSS variables in main.css
