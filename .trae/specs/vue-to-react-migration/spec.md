# 前端项目从 Vue3 迁移到 React 规范

## Why
当前前端项目使用 Vue3 + Element Plus + TypeScript 技术栈，为了统一技术栈、提升团队开发效率，需要将前端项目迁移到 React + TypeScript 技术栈。

## What Changes
- **创建新的 React 项目结构**：使用 Vite + React + TypeScript 创建新项目
- **组件重写**：将所有 Vue 组件 (.vue) 重写为 React 组件 (.tsx)
- **状态管理迁移**：从 Pinia 迁移到 Zustand 或 React Context
- **路由重构**：从 Vue Router 迁移到 React Router
- **UI 库迁移**：从 Element Plus 迁移到 Ant Design 或 MUI
- **API 调用重构**：保持 Axios，但调整调用方式
- **构建配置**：更新 Vite 配置以支持 React
- **测试框架**：从 Vitest 迁移到 Jest + React Testing Library

## Impact
- **影响范围**：整个前端项目 (petshop-vue 目录)
- **受影响文件**：
  - 所有 `.vue` 组件文件
  - `src/main.ts` - 入口文件
  - `src/router/` - 路由配置
  - `src/stores/` - 状态管理
  - `src/api/` - API 调用
  - `src/views/` - 页面组件
  - `src/components/` - 通用组件
  - 所有 TypeScript 配置文件
- **技术栈变更**：
  - Vue 3.5 → React 18
  - Vue Router → React Router
  - Pinia → Zustand
  - Element Plus → Ant Design
  - `@vitejs/plugin-vue` → `@vitejs/plugin-react`

## ADDED Requirements

### Requirement: React 项目基础结构
系统 SHALL 提供：
- 使用 Vite 5.x + React 18 + TypeScript 5.x 创建新项目
- 配置 ESLint + Prettier 代码规范
- 配置路径别名 `@` 指向 `src` 目录
- 配置 API 代理 `/api` 到后端 `http://localhost:8081`

#### Scenario: 项目初始化成功
- **WHEN** 执行 `npm install`
- **THEN** 成功安装所有依赖
- **AND** 执行 `npm run dev` 启动开发服务器

### Requirement: UI 组件库
系统 SHALL 提供：
- 使用 Ant Design 5.x 作为主要 UI 组件库
- 配置 Ant Design 按需加载
- 配置 Ant Design 主题定制
- 提供常用组件的封装（Button, Card, Table, Form, Modal 等）

### Requirement: 路由系统
系统 SHALL 提供：
- 使用 React Router 6.x 管理路由
- 实现三端路由隔离（用户端/商家端/平台端）
- 实现路由守卫和权限控制
- 实现动态路由加载
- 保持与现有路由结构一致

#### Scenario: 路由导航
- **WHEN** 用户访问 `/user/*` 路径
- **THEN** 加载用户端布局和页面
- **AND** 验证用户登录状态

### Requirement: 状态管理
系统 SHALL 提供：
- 使用 Zustand 进行全局状态管理
- 迁移所有 Pinia stores 到 Zustand stores
- 保持状态切片结构（user, merchant, admin, bi 等）
- 实现状态的持久化（localStorage）

#### Scenario: 用户状态管理
- **WHEN** 用户登录成功
- **THEN** 更新 user store 中的用户信息
- **AND** 在页面刷新后保持登录状态

### Requirement: 组件迁移
系统 SHALL 提供：
- 所有 Vue 组件转换为 React 函数组件
- 使用 TypeScript + TSX 语法
- 保持组件功能和接口一致
- 实现组件的按需加载

#### Scenario: 组件转换
- **GIVEN** Vue 组件使用 `<script setup>` 和 Composition API
- **WHEN** 转换为 React 组件
- **THEN** 使用 Hooks (useState, useEffect, useMemo 等)
- **AND** 保持相同的 Props 和 Events

### Requirement: API 调用层
系统 SHALL 提供：
- 保持现有的 API 目录结构
- 使用 Axios 进行 HTTP 请求
- 实现请求/响应拦截器
- 统一错误处理
- 保持与后端 API 的兼容性

#### Scenario: API 请求
- **WHEN** 调用 API 接口
- **THEN** 自动添加 JWT Token
- **AND** 处理 401/403 错误
- **AND** 返回统一的数据格式

### Requirement: 权限控制
系统 SHALL 提供：
- 实现路由级权限控制
- 实现组件级权限控制
- 实现按钮级权限控制
- 保持与后端权限系统一致

### Requirement: 构建和部署
系统 SHALL 提供：
- 配置开发环境 (`.env.development`)
- 配置生产环境 (`.env.production`)
- 实现一键构建 (`npm run build`)
- 生成优化的生产包

### Requirement: 测试
系统 SHALL 提供：
- 配置 Jest 单元测试框架
- 配置 React Testing Library
- 关键组件编写单元测试
- 配置 Playwright E2E 测试

## MODIFIED Requirements

### Requirement: 项目配置
**原配置**：
```json
{
  "plugins": ["@vitejs/plugin-vue", "@vitejs/plugin-vue-jsx"],
  "dependencies": ["vue", "pinia", "element-plus"]
}
```

**修改后**：
```json
{
  "plugins": ["@vitejs/plugin-react"],
  "dependencies": ["react", "react-dom", "antd", "zustand"]
}
```

## REMOVED Requirements

### Requirement: Vue 相关依赖
**Reason**: 技术栈迁移到 React
**Migration**: 
- 移除 `vue`, `vue-router`, `pinia`, `element-plus`
- 移除 `@vitejs/plugin-vue`
- 移除所有 `.vue` 文件
**替换为**:
- `react`, `react-dom`, `react-router-dom`
- `antd` 或 `@mui/material`
- `zustand` 或 `recoil`

### Requirement: Vue 特有语法
**Reason**: React 不使用 Vue 的语法
**Migration**:
- `<template>` → JSX/TSX
- `<script setup>` → React Hooks
- `ref/reactive` → `useState/useReducer`
- `computed` → `useMemo`
- `watch` → `useEffect`
- `v-if/v-for` → 条件渲染/`map`
- `v-model` → `value` + `onChange`
- Vue 生命周期 → React 生命周期 Hooks

## 技术选型

### 核心依赖
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "zustand": "^4.4.0",
  "axios": "^1.6.0",
  "antd": "^5.12.0",
  "typescript": "^5.3.0"
}
```

### 开发依赖
```json
{
  "vite": "^5.0.0",
  "@vitejs/plugin-react": "^4.2.0",
  "@types/react": "^18.2.0",
  "@types/react-dom": "^18.2.0",
  "eslint": "^8.55.0",
  "prettier": "^3.1.0",
  "jest": "^29.7.0",
  "@testing-library/react": "^14.1.0"
}
```

## 迁移策略

### 阶段 1: 项目初始化
1. 创建新的 React + TypeScript + Vite 项目
2. 安装核心依赖（React, React Router, Ant Design, Zustand）
3. 配置构建工具和开发环境

### 阶段 2: 基础设施迁移
1. 迁移路由配置
2. 迁移状态管理
3. 迁移 API 调用层
4. 配置权限系统

### 阶段 3: 公共组件迁移
1. 迁移 UI 基础组件（Button, Card, Table 等）
2. 迁移业务组件
3. 迁移布局组件

### 阶段 4: 页面迁移（按模块并行）
1. 用户端页面（user 目录）
2. 商家端页面（merchant 目录）
3. 平台端页面（admin 目录）
4. 特殊模块（BI, ERP, CRM, OA, PMS 等）

### 阶段 5: 测试和优化
1. 编写单元测试
2. E2E 测试
3. 性能优化
4. 代码审查

## 目录结构对比

### Vue 项目结构
```
petshop-vue/
├── src/
│   ├── api/              # API 调用
│   ├── assets/           # 静态资源
│   ├── components/       # 公共组件 (.vue)
│   ├── composables/      # 组合式函数
│   ├── router/           # 路由配置
│   ├── stores/           # Pinia 状态
│   ├── views/            # 页面组件 (.vue)
│   ├── App.vue
│   └── main.ts
```

### React 项目结构
```
petshop-react/
├── src/
│   ├── api/              # API 调用
│   ├── assets/           # 静态资源
│   ├── components/       # 公共组件 (.tsx)
│   ├── hooks/            # 自定义 Hooks
│   ├── router/           # 路由配置
│   ├── stores/           # Zustand 状态
│   ├── pages/            # 页面组件 (.tsx)
│   ├── App.tsx
│   └── main.tsx
```

## 代码映射示例

### Vue Component → React Component

**Vue 3 (Composition API)**:
```vue
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const loading = ref(false)
const list = ref([])

const totalCount = computed(() => list.value.length)

onMounted(async () => {
  loading.value = true
  list.value = await fetchList()
  loading.value = false
})

const handleSearch = async () => {
  loading.value = true
  list.value = await fetchList()
  loading.value = false
}
</script>

<template>
  <div class="container">
    <el-button @click="handleSearch">搜索</el-button>
    <el-table :data="list" v-loading="loading">
      <el-table-column prop="name" label="名称" />
    </el-table>
  </div>
</template>
```

**React (Hooks)**:
```tsx
import React, { useState, useEffect, useMemo } from 'react'
import { useUserStore } from '@/stores/user'
import { Button, Table } from 'antd'

interface Item {
  name: string
}

export const Component: React.FC = () => {
  const userStore = useUserStore()
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<Item[]>([])

  const totalCount = useMemo(() => list.length, [list])

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      const data = await fetchList()
      setList(data)
      setLoading(false)
    }
    loadData()
  }, [])

  const handleSearch = async () => {
    setLoading(true)
    const data = await fetchList()
    setList(data)
    setLoading(false)
  }

  return (
    <div className="container">
      <Button onClick={handleSearch}>搜索</Button>
      <Table dataSource={list} loading={loading}>
        <Table.Column prop="name" title="名称" />
      </Table>
    </div>
  )
}
```

## 验收标准

1. ✅ 所有页面功能正常运行
2. ✅ 所有 API 调用正常工作
3. ✅ 状态管理正确迁移
4. ✅ 路由系统正常工作
5. ✅ 权限控制正常
6. ✅ 通过所有单元测试
7. ✅ 通过所有 E2E 测试
8. ✅ 性能指标不低于原项目
9. ✅ 代码符合 ESLint/Prettier 规范
10. ✅ 完整的文档和注释
