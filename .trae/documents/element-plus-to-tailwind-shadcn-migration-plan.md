# Element Plus to Tailwind CSS + shadcn/ui Migration Documentation Plan

## Executive Summary

This document provides a comprehensive plan for migrating the PetShop frontend application from Element Plus to Tailwind CSS and shadcn/ui. The migration aims to achieve a modern, customizable UI interface while preserving all existing functionality.

---

## 1. Current State Analysis

### 1.1 Project Overview

- **Framework**: Vue 3.5 + TypeScript
- **Current UI Library**: Element Plus 2.13.7
- **Icon Library**: @element-plus/icons-vue 2.3.2
- **Additional Styling**: FontAwesome 7.2.0, Custom CSS
- **Build Tool**: Vite 8.x

### 1.2 Element Plus Components Inventory

Based on codebase analysis, the following Element Plus components are actively used:

#### Layout Components
| Component | Usage Count | Primary Locations |
|-----------|-------------|-------------------|
| `el-container` | High | All layout files (AdminLayout, MerchantLayout, UserLayout) |
| `el-header` | High | All layout files |
| `el-aside` | High | All layout files |
| `el-main` | High | All layout files |
| `el-row` | Medium | Product listings, grids |
| `el-col` | Medium | Product listings, grids |

#### Navigation Components
| Component | Usage Count | Primary Locations |
|-----------|-------------|-------------------|
| `el-menu` | High | All layout sidebars |
| `el-menu-item` | High | All layout sidebars |
| `el-sub-menu` | High | MerchantLayout, AdminLayout |
| `el-dropdown` | High | User menus, action menus |
| `el-dropdown-menu` | High | User menus, action menus |
| `el-dropdown-item` | High | User menus, action menus |
| `el-breadcrumb` | Low | Navigation trails |

#### Form Components
| Component | Usage Count | Primary Locations |
|-----------|-------------|-------------------|
| `el-form` | High | Checkout, settings, forms |
| `el-form-item` | High | All form views |
| `el-input` | Very High | Search, forms, inputs |
| `el-textarea` | Medium | Remarks, descriptions |
| `el-radio` | Medium | Address selection, payment |
| `el-radio-group` | Medium | Address selection, payment |
| `el-checkbox` | Medium | Agreements, selections |
| `el-select` | High | Dropdowns, filters |
| `el-option` | High | Dropdown options |
| `el-date-picker` | Low | Date selections |
| `el-time-picker` | Low | Time selections |
| `el-switch` | Low | Toggle switches |

#### Data Display Components
| Component | Usage Count | Primary Locations |
|-----------|-------------|-------------------|
| `el-table` | Very High | Orders, products, lists |
| `el-card` | Very High | Content sections, listings |
| `el-descriptions` | Medium | Detail views |
| `el-image` | High | Product images, avatars |
| `el-badge` | Medium | Notifications, cart count |
| `el-avatar` | High | User avatars |
| `el-tag` | Medium | Status indicators |
| `el-rate` | Low | Reviews, ratings |
| `el-pagination` | Medium | List pagination |
| `el-empty` | Medium | Empty states |
| `el-tooltip` | Low | Help text |

#### Feedback Components
| Component | Usage Count | Primary Locations |
|-----------|-------------|-------------------|
| `el-dialog` | High | Modals, confirmations |
| `el-message` | High | Toast notifications |
| `el-alert` | Medium | Warning banners |
| `el-notification` | Low | System notifications |
| `el-loading` | Medium | Loading states |

#### Basic Components
| Component | Usage Count | Primary Locations |
|-----------|-------------|-------------------|
| `el-button` | Very High | All interactive elements |
| `el-icon` | Very High | All icon displays |
| `el-divider` | Medium | Section separators |

---

## 2. Component Mapping: Element Plus → Tailwind CSS + shadcn/ui

### 2.1 Layout Components Mapping

#### Container, Header, Aside, Main
```html
<!-- Element Plus -->
<el-container>
  <el-aside width="200px">...</el-aside>
  <el-container>
    <el-header>...</el-header>
    <el-main>...</el-main>
  </el-container>
</el-container>

<!-- Tailwind CSS + shadcn/ui -->
<div class="flex min-h-screen">
  <aside class="w-[200px] border-r bg-white transition-all duration-300">...</aside>
  <div class="flex flex-1 flex-col">
    <header class="h-[60px] border-b bg-primary text-white">...</header>
    <main class="flex-1 bg-gray-50 p-6">...</main>
  </div>
</div>
```

#### Grid System (el-row, el-col)
```html
<!-- Element Plus -->
<el-row :gutter="20">
  <el-col :span="8">...</el-col>
  <el-col :span="16">...</el-col>
</el-row>

<!-- Tailwind CSS -->
<div class="grid grid-cols-12 gap-5">
  <div class="col-span-8">...</div>
  <div class="col-span-4">...</div>
</div>
```

### 2.2 Navigation Components Mapping

#### Menu System
```html
<!-- Element Plus -->
<el-menu :default-active="activeIndex" :collapse="isCollapse" router>
  <el-menu-item index="/home">
    <el-icon><HomeFilled /></el-icon>
    <template #title>首页</template>
  </el-menu-item>
  <el-sub-menu index="/settings">
    <template #title>
      <el-icon><Setting /></el-icon>
      <span>设置</span>
    </template>
    <el-menu-item index="/settings/profile">个人资料</el-menu-item>
  </el-sub-menu>
</el-menu>

<!-- shadcn/ui + Tailwind -->
<nav class="flex flex-col gap-1 p-2">
  <RouterLink 
    to="/home"
    class="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-700 transition-all hover:bg-primary hover:text-white"
    :class="{ 'bg-primary text-white': isActive('/home') }"
  >
    <Home class="h-5 w-5" />
    <span v-if="!isCollapse">首页</span>
  </RouterLink>
  
  <Collapsible>
    <CollapsibleTrigger class="flex items-center gap-3 rounded-lg px-3 py-2">
      <Settings class="h-5 w-5" />
      <span>设置</span>
      <ChevronDown class="ml-auto h-4 w-4" />
    </CollapsibleTrigger>
    <CollapsibleContent>
      <RouterLink to="/settings/profile" class="block px-11 py-2">个人资料</RouterLink>
    </CollapsibleContent>
  </Collapsible>
</nav>
```

#### Dropdown
```html
<!-- Element Plus -->
<el-dropdown @command="handleCommand">
  <span class="user-info">
    <el-avatar :size="32" />
    <span>用户名</span>
  </span>
  <template #dropdown>
    <el-dropdown-menu>
      <el-dropdown-item command="profile">个人中心</el-dropdown-item>
      <el-dropdown-item command="logout">退出登录</el-dropdown-item>
    </el-dropdown-menu>
  </template>
</el-dropdown>

<!-- shadcn/ui -->
<DropdownMenu>
  <DropdownMenuTrigger class="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/10">
    <Avatar class="h-8 w-8" />
    <span>用户名</span>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem @click="handleCommand('profile')">个人中心</DropdownMenuItem>
    <DropdownMenuItem @click="handleCommand('logout')">退出登录</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

### 2.3 Form Components Mapping

#### Input
```html
<!-- Element Plus -->
<el-input v-model="value" placeholder="请输入" prefix-icon="Search" clearable />

<!-- shadcn/ui -->
<div class="relative">
  <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
  <Input 
    v-model="value" 
    placeholder="请输入" 
    class="pl-9 pr-9"
  />
  <button v-if="value" @click="value = ''" class="absolute right-3 top-1/2 -translate-y-1/2">
    <X class="h-4 w-4" />
  </button>
</div>
```

#### Select
```html
<!-- Element Plus -->
<el-select v-model="value" placeholder="请选择">
  <el-option label="选项1" value="1" />
  <el-option label="选项2" value="2" />
</el-select>

<!-- shadcn/ui -->
<Select v-model="value">
  <SelectTrigger>
    <SelectValue placeholder="请选择" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="1">选项1</SelectItem>
    <SelectItem value="2">选项2</SelectItem>
  </SelectContent>
</Select>
```

#### Radio Group
```html
<!-- Element Plus -->
<el-radio-group v-model="selected">
  <el-radio value="1">选项1</el-radio>
  <el-radio value="2">选项2</el-radio>
</el-radio-group>

<!-- shadcn/ui -->
<RadioGroup v-model="selected">
  <div class="flex flex-col gap-2">
    <div class="flex items-center gap-2">
      <RadioGroupItem value="1" id="r1" />
      <Label for="r1">选项1</Label>
    </div>
    <div class="flex items-center gap-2">
      <RadioGroupItem value="2" id="r2" />
      <Label for="r2">选项2</Label>
    </div>
  </div>
</RadioGroup>
```

#### Form
```html
<!-- Element Plus -->
<el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
  <el-form-item label="用户名" prop="username">
    <el-input v-model="form.username" />
  </el-form-item>
</el-form>

<!-- shadcn/ui + VeeValidate -->
<Form :validation-schema="schema" @submit="onSubmit">
  <FormField name="username" v-slot="{ componentField }">
    <FormItem>
      <FormLabel>用户名</FormLabel>
      <FormControl>
        <Input v-bind="componentField" />
      </FormControl>
      <FormMessage />
    </FormItem>
  </FormField>
</Form>
```

### 2.4 Data Display Components Mapping

#### Table
```html
<!-- Element Plus -->
<el-table :data="tableData" stripe>
  <el-table-column prop="name" label="名称" />
  <el-table-column prop="price" label="价格" />
  <el-table-column label="操作">
    <template #default="{ row }">
      <el-button @click="handleEdit(row)">编辑</el-button>
    </template>
  </el-table-column>
</el-table>

<!-- shadcn/ui + TanStack Table -->
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>名称</TableHead>
      <TableHead>价格</TableHead>
      <TableHead>操作</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow v-for="row in tableData" :key="row.id">
      <TableCell>{{ row.name }}</TableCell>
      <TableCell>{{ row.price }}</TableCell>
      <TableCell>
        <Button variant="ghost" @click="handleEdit(row)">编辑</Button>
      </TableCell>
    </TableRow>
  </TableBody>
</Table>
```

#### Card
```html
<!-- Element Plus -->
<el-card shadow="hover">
  <template #header>
    <span>卡片标题</span>
  </template>
  卡片内容
</el-card>

<!-- shadcn/ui -->
<Card class="transition-shadow hover:shadow-lg">
  <CardHeader>
    <CardTitle>卡片标题</CardTitle>
  </CardHeader>
  <CardContent>卡片内容</CardContent>
</Card>
```

#### Badge
```html
<!-- Element Plus -->
<el-badge :value="count" :hidden="count === 0">
  <el-button>
    <el-icon><Bell /></el-icon>
  </el-button>
</el-badge>

<!-- shadcn/ui -->
<div class="relative">
  <Button variant="ghost">
    <Bell class="h-5 w-5" />
  </Button>
  <span 
    v-if="count > 0"
    class="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs text-white"
  >
    {{ count > 99 ? '99+' : count }}
  </span>
</div>
```

#### Descriptions
```html
<!-- Element Plus -->
<el-descriptions :column="2" border>
  <el-descriptions-item label="姓名">张三</el-descriptions-item>
  <el-descriptions-item label="电话">13800138000</el-descriptions-item>
</el-descriptions>

<!-- Tailwind CSS -->
<dl class="grid grid-cols-2 gap-4">
  <div class="rounded-lg border p-4">
    <dt class="text-sm font-medium text-muted-foreground">姓名</dt>
    <dd class="mt-1 text-base">张三</dd>
  </div>
  <div class="rounded-lg border p-4">
    <dt class="text-sm font-medium text-muted-foreground">电话</dt>
    <dd class="mt-1 text-base">13800138000</dd>
  </div>
</dl>
```

#### Tag
```html
<!-- Element Plus -->
<el-tag type="success">成功</el-tag>
<el-tag type="warning">警告</el-tag>
<el-tag type="danger">危险</el-tag>

<!-- shadcn/ui -->
<Badge variant="default" class="bg-green-500">成功</Badge>
<Badge variant="default" class="bg-yellow-500">警告</Badge>
<Badge variant="destructive">危险</Badge>
```

#### Rate
```html
<!-- Element Plus -->
<el-rate v-model="rating" :colors="['#99A9BF', '#F7BA2A', '#FF9900']" />

<!-- shadcn/ui -->
<div class="flex gap-1">
  <Star 
    v-for="i in 5" 
    :key="i"
    class="h-5 w-5 cursor-pointer"
    :class="i <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'"
    @click="rating = i"
  />
</div>
```

### 2.5 Feedback Components Mapping

#### Dialog
```html
<!-- Element Plus -->
<el-dialog v-model="visible" title="标题" width="500px">
  <span>内容</span>
  <template #footer>
    <el-button @click="visible = false">取消</el-button>
    <el-button type="primary" @click="handleConfirm">确定</el-button>
  </template>
</el-dialog>

<!-- shadcn/ui -->
<Dialog v-model:open="visible">
  <DialogContent class="sm:max-w-[500px]">
    <DialogHeader>
      <DialogTitle>标题</DialogTitle>
    </DialogHeader>
    <p>内容</p>
    <DialogFooter>
      <Button variant="outline" @click="visible = false">取消</Button>
      <Button @click="handleConfirm">确定</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

#### Message (Toast)
```html
<!-- Element Plus -->
import { ElMessage } from 'element-plus'
ElMessage.success('操作成功')
ElMessage.error('操作失败')
ElMessage.warning('警告信息')

<!-- shadcn/ui (sonner) -->
import { toast } from 'sonner'
toast.success('操作成功')
toast.error('操作失败')
toast.warning('警告信息')
```

#### Alert
```html
<!-- Element Plus -->
<el-alert title="警告信息" type="warning" :closable="false" show-icon />

<!-- shadcn/ui -->
<Alert variant="destructive">
  <AlertCircle class="h-4 w-4" />
  <AlertTitle>警告信息</AlertTitle>
</Alert>
```

#### Loading
```html
<!-- Element Plus -->
<div v-loading="loading" element-loading-text="加载中...">内容</div>

<!-- shadcn/ui -->
<div class="relative">
  <div v-if="loading" class="absolute inset-0 flex items-center justify-center bg-white/50">
    <Loader2 class="h-8 w-8 animate-spin text-primary" />
    <span class="ml-2">加载中...</span>
  </div>
  内容
</div>
```

### 2.6 Basic Components Mapping

#### Button
```html
<!-- Element Plus -->
<el-button type="primary">主要按钮</el-button>
<el-button type="success">成功按钮</el-button>
<el-button type="warning">警告按钮</el-button>
<el-button type="danger">危险按钮</el-button>
<el-button type="info">信息按钮</el-button>
<el-button text>文字按钮</el-button>
<el-button :icon="Search" circle />

<!-- shadcn/ui -->
<Button>主要按钮</Button>
<Button variant="destructive">危险按钮</Button>
<Button variant="outline">轮廓按钮</Button>
<Button variant="secondary">次要按钮</Button>
<Button variant="ghost">幽灵按钮</Button>
<Button variant="link">链接按钮</Button>
<Button size="icon"><Search class="h-4 w-4" /></Button>
```

#### Icon
```html
<!-- Element Plus -->
<el-icon :size="20"><Search /></el-icon>

<!-- lucide-vue-next -->
<Search class="h-5 w-5" />
```

---

## 3. Step-by-Step Migration Strategy

### Phase 1: Foundation Setup (Week 1-2)

#### Step 1.1: Install Dependencies
```powershell
cd petshop-vue
npm install -D tailwindcss postcss autoprefixer
npm install @radix-vue/radio-group @radix-vue/select @radix-vue/dialog @radix-vue/dropdown-menu
npm install lucide-vue-next class-variance-authority clsx tailwind-merge
npm install sonner vee-validate @vee-validate/zod zod
```

#### Step 1.2: Configure Tailwind CSS
Create `tailwind.config.js`:
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
}
```

#### Step 1.3: Create CSS Variables
Update `src/assets/main.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 122 39% 49%;  /* #4CAF50 */
    --primary-foreground: 0 0% 100%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 122 39% 49%;
    --radius: 0.5rem;
  }
}
```

#### Step 1.4: Create Utility Functions
Create `src/lib/utils.ts`:
```typescript
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### Phase 2: Component Library Setup (Week 2-3)

#### Step 2.1: Create shadcn/ui Components
Create components in `src/components/ui/`:

```
src/components/ui/
├── button/
│   ├── Button.vue
│   └── index.ts
├── input/
│   ├── Input.vue
│   └── index.ts
├── card/
│   ├── Card.vue
│   ├── CardHeader.vue
│   ├── CardTitle.vue
│   ├── CardDescription.vue
│   ├── CardContent.vue
│   ├── CardFooter.vue
│   └── index.ts
├── dialog/
│   ├── Dialog.vue
│   ├── DialogTrigger.vue
│   ├── DialogContent.vue
│   ├── DialogHeader.vue
│   ├── DialogTitle.vue
│   ├── DialogDescription.vue
│   ├── DialogFooter.vue
│   └── index.ts
├── dropdown-menu/
│   ├── DropdownMenu.vue
│   ├── DropdownMenuTrigger.vue
│   ├── DropdownMenuContent.vue
│   ├── DropdownMenuItem.vue
│   └── index.ts
├── select/
│   ├── Select.vue
│   ├── SelectTrigger.vue
│   ├── SelectContent.vue
│   ├── SelectItem.vue
│   └── index.ts
├── table/
│   ├── Table.vue
│   ├── TableHeader.vue
│   ├── TableBody.vue
│   ├── TableRow.vue
│   ├── TableHead.vue
│   ├── TableCell.vue
│   └── index.ts
├── badge/
│   ├── Badge.vue
│   └── index.ts
├── avatar/
│   ├── Avatar.vue
│   ├── AvatarImage.vue
│   ├── AvatarFallback.vue
│   └── index.ts
├── alert/
│   ├── Alert.vue
│   ├── AlertTitle.vue
│   ├── AlertDescription.vue
│   └── index.ts
├── toast/
│   ├── Toast.vue
│   ├── Toaster.vue
│   └── index.ts
└── index.ts
```

### Phase 3: Migration Execution (Week 3-8)

#### Step 3.1: Migration Order (Priority-Based)

**Priority 1: Layout Components (Week 3)**
1. AdminLayout.vue
2. MerchantLayout.vue
3. UserLayout.vue

**Priority 2: Shared Components (Week 4)**
1. Button.vue
2. Card.vue
3. Navigation.vue
4. PaymentSelector.vue
5. LogisticsSelector.vue

**Priority 3: User Views (Week 5)**
1. UserLayout sidebar and header
2. User home page
3. Product listing pages
4. Checkout flow
5. Order management

**Priority 4: Merchant Views (Week 6)**
1. MerchantLayout sidebar and header
2. Dashboard
3. Order management
4. Product management
5. Service management

**Priority 5: Admin Views (Week 7)**
1. AdminLayout sidebar and header
2. Dashboard
3. User management
4. Merchant management
5. System settings

**Priority 6: Cleanup (Week 8)**
1. Remove Element Plus dependencies
2. Update all imports
3. Final testing
4. Performance optimization

### Phase 4: Testing & Validation (Week 8-9)

#### Step 4.1: Component Testing
- Unit tests for all new components
- Visual regression testing
- Accessibility testing (WCAG 2.1 AA)

#### Step 4.2: Integration Testing
- E2E tests for critical user flows
- Cross-browser testing
- Mobile responsiveness testing

---

## 4. Implementation Guidelines

### 4.1 Tailwind CSS Utility Class Patterns

#### Spacing
```css
/* Use consistent spacing scale */
p-4  /* 16px padding */
m-4  /* 16px margin */
gap-4  /* 16px gap */

/* Responsive spacing */
p-4 md:p-6 lg:p-8
```

#### Typography
```css
/* Font sizes */
text-sm   /* 14px */
text-base /* 16px */
text-lg   /* 18px */
text-xl   /* 20px */

/* Font weights */
font-normal   /* 400 */
font-medium   /* 500 */
font-semibold /* 600 */
font-bold     /* 700 */
```

#### Colors
```css
/* Use semantic color names */
bg-primary
text-primary-foreground
bg-destructive
text-muted-foreground
border-border
```

#### Shadows
```css
shadow-sm   /* Small shadow */
shadow      /* Default shadow */
shadow-md   /* Medium shadow */
shadow-lg   /* Large shadow */
```

### 4.2 Component Styling Patterns

#### Card Component Pattern
```vue
<template>
  <div class="rounded-lg border bg-card text-card-foreground shadow-sm">
    <div class="flex flex-col space-y-1.5 p-6">
      <h3 class="text-2xl font-semibold leading-none tracking-tight">
        <slot name="title" />
      </h3>
    </div>
    <div class="p-6 pt-0">
      <slot />
    </div>
  </div>
</template>
```

#### Button Component Pattern
```vue
<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)
</script>
```

---

## 5. shadcn/ui Integration Recommendations

### 5.1 Component Registration

Create `src/components/ui/index.ts`:
```typescript
export * from './button'
export * from './input'
export * from './card'
export * from './dialog'
export * from './dropdown-menu'
export * from './select'
export * from './table'
export * from './badge'
export * from './avatar'
export * from './alert'
export * from './toast'
```

### 5.2 Global Component Registration (Optional)

In `main.ts`:
```typescript
import * as components from '@/components/ui'

const app = createApp(App)

Object.entries(components).forEach(([name, component]) => {
  app.component(name, component)
})
```

### 5.3 Icon Migration

Replace Element Plus icons with Lucide icons:

| Element Plus Icon | Lucide Icon |
|-------------------|-------------|
| HomeFilled | Home |
| Setting | Settings |
| User | User |
| Search | Search |
| Bell | Bell |
| ShoppingCart | ShoppingCart |
| Calendar | Calendar |
| Star | Star |
| Document | FileText |
| Edit | Pencil |
| Delete | Trash2 |
| Plus | Plus |
| Close | X |
| Check | Check |
| Warning | AlertTriangle |
| InfoFilled | Info |
| SuccessFilled | CheckCircle |

---

## 6. Responsive Design Best Practices

### 6.1 Breakpoint Strategy

```css
/* Tailwind default breakpoints */
sm: 640px   /* Small devices */
md: 768px   /* Tablets */
lg: 1024px  /* Laptops */
xl: 1280px  /* Desktops */
2xl: 1536px /* Large screens */
```

### 6.2 Layout Patterns

#### Sidebar Layout
```vue
<template>
  <div class="flex min-h-screen">
    <!-- Sidebar: Hidden on mobile, visible on md+ -->
    <aside class="hidden md:flex md:w-64 md:flex-col">
      <!-- Sidebar content -->
    </aside>
    
    <!-- Mobile sidebar overlay -->
    <div v-if="sidebarOpen" class="fixed inset-0 z-50 md:hidden">
      <div class="fixed inset-0 bg-black/50" @click="sidebarOpen = false" />
      <aside class="fixed left-0 top-0 h-full w-64 bg-white">
        <!-- Mobile sidebar content -->
      </aside>
    </div>
    
    <!-- Main content -->
    <main class="flex-1">
      <!-- Content -->
    </main>
  </div>
</template>
```

#### Grid Layout
```vue
<template>
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    <div v-for="item in items" :key="item.id" class="...">
      <!-- Item content -->
    </div>
  </div>
</template>
```

### 6.3 Typography Scaling
```css
/* Responsive typography */
.text-responsive {
  @apply text-sm md:text-base lg:text-lg;
}

.heading-responsive {
  @apply text-xl md:text-2xl lg:text-3xl;
}
```

### 6.4 Touch-Friendly Targets
```css
/* Minimum touch target size: 44x44px */
.touch-target {
  @apply min-h-[44px] min-w-[44px];
}
```

---

## 7. Visual Reference: Before & After Comparisons

### 7.1 Layout Comparison

#### Before (Element Plus)
```
┌─────────────────────────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓ HEADER (Green) ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
├──────────────┬──────────────────────────────────────┤
│              │                                      │
│   Sidebar    │         Main Content                 │
│   (Gray)     │         (Light Gray)                 │
│              │                                      │
│   □ Menu     │   ┌─────────────────────────────┐   │
│   □ Menu     │   │ Card (White with shadow)    │   │
│   □ Menu     │   │                             │   │
│              │   │                             │   │
│              │   └─────────────────────────────┘   │
│              │                                      │
└──────────────┴──────────────────────────────────────┘
```

#### After (Tailwind + shadcn/ui)
```
┌─────────────────────────────────────────────────────┐
│ ░░░░░░░░░░░░ HEADER (Primary Color) ░░░░░░░░░░░░░░ │
├──────────────┬──────────────────────────────────────┤
│              │                                      │
│   Sidebar    │         Main Content                 │
│   (White)    │         (Background)                 │
│              │                                      │
│   ○ Menu     │   ┌─────────────────────────────┐   │
│   ○ Menu     │   │ Card (Card bg, subtle border)│   │
│   ○ Menu     │   │                             │   │
│              │   │                             │   │
│              │   └─────────────────────────────┘   │
│              │                                      │
└──────────────┴──────────────────────────────────────┘
```

### 7.2 Component Comparison

#### Button Comparison
```
Element Plus:                    shadcn/ui:
┌─────────────────┐             ┌─────────────────┐
│  Primary Button │             │  Primary Button │
│  (Solid green)  │             │  (Primary bg)   │
└─────────────────┘             └─────────────────┘
┌─────────────────┐             ┌─────────────────┐
│ Success Button  │             │ Destructive Btn │
│ (Solid green)   │             │ (Destructive bg)│
└─────────────────┘             └─────────────────┘
┌─────────────────┐             ┌─────────────────┐
│ Warning Button  │             │  Outline Button │
│ (Solid orange)  │             │  (Border only)  │
└─────────────────┘             └─────────────────┘
```

#### Card Comparison
```
Element Plus:                    shadcn/ui:
┌─────────────────────────┐     ┌─────────────────────────┐
│ Header (border-bottom)  │     │ Header (flex col)       │
├─────────────────────────┤     │                         │
│                         │     ├─────────────────────────┤
│      Card Content       │     │      Card Content       │
│                         │     │                         │
└─────────────────────────┘     └─────────────────────────┘
  Shadow: hover only             Shadow: sm (always visible)
  Border: 1px solid              Border: subtle
```

---

## 8. Migration Checklist

### Pre-Migration
- [ ] Create backup branch
- [ ] Document current component usage
- [ ] Set up testing environment
- [ ] Create component inventory

### Foundation Setup
- [ ] Install Tailwind CSS
- [ ] Configure Tailwind with design tokens
- [ ] Create utility functions (cn, etc.)
- [ ] Set up CSS variables

### Component Development
- [ ] Create Button component
- [ ] Create Input component
- [ ] Create Card components
- [ ] Create Dialog components
- [ ] Create Dropdown components
- [ ] Create Select components
- [ ] Create Table components
- [ ] Create Badge component
- [ ] Create Avatar components
- [ ] Create Alert components
- [ ] Create Toast/Sonner integration

### Migration Execution
- [ ] Migrate layout components
- [ ] Migrate shared components
- [ ] Migrate user views
- [ ] Migrate merchant views
- [ ] Migrate admin views

### Post-Migration
- [ ] Remove Element Plus dependencies
- [ ] Update all imports
- [ ] Run all tests
- [ ] Performance audit
- [ ] Accessibility audit
- [ ] Cross-browser testing
- [ ] Mobile testing

---

## 9. Risk Mitigation

### 9.1 Potential Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Breaking existing functionality | High | Comprehensive test coverage before migration |
| Performance degradation | Medium | Bundle size monitoring, lazy loading |
| Inconsistent styling | Medium | Design system documentation |
| Learning curve | Low | Team training, documentation |
| Timeline overrun | Medium | Phased approach, MVP first |

### 9.2 Rollback Strategy

1. Maintain feature branch for migration
2. Keep Element Plus as fallback during transition
3. Use feature flags for gradual rollout
4. Document all breaking changes

---

## 10. Timeline Summary

| Phase | Duration | Key Deliverables |
|-------|----------|------------------|
| Phase 1: Foundation | Week 1-2 | Tailwind setup, CSS variables, utilities |
| Phase 2: Component Library | Week 2-3 | All shadcn/ui components created |
| Phase 3: Migration | Week 3-8 | All views migrated |
| Phase 4: Testing | Week 8-9 | All tests passing, QA complete |
| Phase 5: Cleanup | Week 9-10 | Element Plus removed, optimization |

**Total Estimated Duration: 10 weeks**

---

## Appendix A: File Structure After Migration

```
petshop-vue/
├── src/
│   ├── assets/
│   │   └── main.css (Tailwind imports)
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button/
│   │   │   ├── input/
│   │   │   ├── card/
│   │   │   ├── dialog/
│   │   │   ├── dropdown-menu/
│   │   │   ├── select/
│   │   │   ├── table/
│   │   │   ├── badge/
│   │   │   ├── avatar/
│   │   │   ├── alert/
│   │   │   ├── toast/
│   │   │   └── index.ts
│   │   └── integration/
│   ├── lib/
│   │   └── utils.ts
│   ├── views/
│   │   ├── admin/
│   │   ├── merchant/
│   │   └── user/
│   └── main.ts
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

## Appendix B: Dependencies After Migration

```json
{
  "dependencies": {
    "@radix-vue/radio-group": "^1.x",
    "@radix-vue/select": "^1.x",
    "@radix-vue/dialog": "^1.x",
    "@radix-vue/dropdown-menu": "^1.x",
    "lucide-vue-next": "^0.x",
    "class-variance-authority": "^0.x",
    "clsx": "^2.x",
    "tailwind-merge": "^2.x",
    "sonner": "^1.x",
    "vee-validate": "^4.x",
    "@vee-validate/zod": "^4.x",
    "zod": "^3.x"
  },
  "devDependencies": {
    "tailwindcss": "^3.x",
    "postcss": "^8.x",
    "autoprefixer": "^10.x"
  }
}
```

---

*Document Version: 1.0*
*Created: 2026-04-28*
*Status: Planning Phase*
