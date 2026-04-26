# 商家 PMS 系统前端测试指南

本文档提供商家 PMS 系统前端测试的完整指南，包括单元测试和 E2E 测试。

## 目录

- [测试框架](#测试框架)
- [运行测试](#运行测试)
- [单元测试](#单元测试)
- [E2E 测试](#e2e-测试)
- [测试最佳实践](#测试最佳实践)
- [故障排除](#故障排除)

## 测试框架

### 单元测试
- **运行器**: [Vitest](https://vitest.dev/)
- **组件测试**: [@vue/test-utils](https://test-utils.vuejs.org/)
- **断言库**: Vitest 内置
- **Mock 工具**: Vitest 内置

### E2E 测试
- **框架**: [Playwright](https://playwright.dev/)
- **支持浏览器**: Chromium, Firefox, WebKit
- **报告器**: HTML 报告

## 运行测试

### 单元测试

```powershell
# 运行所有单元测试
npm run test

# 以 UI 模式运行（推荐开发时使用）
npm run test:ui

# 生成测试覆盖率报告
npm run test:coverage

# 运行特定测试文件
npm run test service-items.test.ts

# 以监听模式运行（文件变化时自动重新运行）
npm run test -- --watch
```

### E2E 测试

```powershell
# 运行所有 E2E 测试
npm run test:e2e

# 以 UI 模式运行（推荐开发时使用）
npm run test:e2e:ui

# 查看测试报告
npm run test:e2e:report

# 运行特定测试文件
npm run test:e2e tests/e2e/pms/service-items.spec.ts

# 在特定浏览器中运行
npm run test:e2e -- --project chromium

# 以有头模式运行（显示浏览器）
npm run test:e2e -- --headed

# 调试模式
npm run test:e2e -- --debug
```

## 单元测试

### 测试文件位置

单元测试文件位于对应组件的同级目录下，命名格式为 `*.test.ts`。

```
src/views/merchant/pms/
├── service-items/
│   ├── index.vue
│   └── index.test.ts
├── appointments/
│   ├── index.vue
│   └── index.test.ts
├── technicians/
│   ├── index.vue
│   └── index.test.ts
└── analysis/
    ├── index.vue
    └── index.test.ts
```

### 测试结构

每个测试文件包含以下部分：

1. **导入依赖**: 导入测试库和被测组件
2. **Mock API**: 模拟 API 调用
3. **Mock 组件**: 模拟第三方组件（如 Element Plus）
4. **测试数据**: 准备测试用的 mock 数据
5. **测试用例**: 描述组件行为的测试

### 示例测试

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import Component from './Component.vue'
import * as api from '@/api/module'

// Mock API
vi.mock('@/api/module', () => ({
  getData: vi.fn()
}))

describe('Component', () => {
  const mockData = [
    { id: 1, name: 'Test' }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly', () => {
    const wrapper = mount(Component)
    expect(wrapper.exists()).toBe(true)
  })

  it('loads data on mount', async () => {
    const getDataMock = vi.mocked(api.getData)
    getDataMock.mockResolvedValue(mockData)

    const wrapper = mount(Component)
    await flushPromises()
    await nextTick()

    expect(getDataMock).toHaveBeenCalledTimes(1)
  })
})
```

### 已实现的测试

#### 1. 服务项目管理 (service-items.test.ts)

测试内容：
- ✅ 组件渲染
- ✅ 页面标题显示
- ✅ 数据加载
- ✅ 表格数据展示
- ✅ 服务类型标签
- ✅ 热门服务标签
- ✅ 搜索功能
- ✅ 筛选功能（价格、状态、类型）
- ✅ 添加/编辑/删除操作
- ✅ 状态切换
- ✅ 批量操作（启用、禁用、删除）
- ✅ 分页功能
- ✅ 表单验证
- ✅ 格式化函数
- ✅ 错误处理

测试数量：**50+ 个测试用例**

#### 2. 预约管理 (appointments.test.ts)

测试内容：
- ✅ 组件渲染
- ✅ 页面标题显示
- ✅ 预约列表展示
- ✅ 状态标签显示
- ✅ 搜索功能
- ✅ 筛选功能
- ✅ 查看详情
- ✅ 确认预约
- ✅ 取消预约
- ✅ 分页功能
- ✅ 表单重置

测试数量：**40+ 个测试用例**

#### 3. 技师管理 (technicians.test.ts)

测试内容：
- ✅ 组件渲染
- ✅ 统计卡片显示
- ✅ 统计数据计算
- ✅ 搜索功能
- ✅ 表格数据展示
- ✅ 类型/等级/状态标签
- ✅ 评分显示
- ✅ 添加/编辑技师
- ✅ 查看统计
- ✅ 状态变更
- ✅ 删除技师
- ✅ 分页功能
- ✅ 错误处理

测试数量：**50+ 个测试用例**

#### 4. 数据分析 (pms-analysis.test.ts)

测试内容：
- ✅ 组件渲染
- ✅ 统计卡片显示
- ✅ 数据展示
- ✅ 图表渲染
- ✅ 趋势图显示
- ✅ 数据格式化
- ✅ 布局响应式

测试数量：**60+ 个测试用例**

## E2E 测试

### 测试文件位置

E2E 测试文件位于 `tests/e2e/` 目录下。

```
tests/e2e/
├── pms/
│   ├── service-items.spec.ts
│   └── appointments.spec.ts
└── playwright.config.ts
```

### 测试结构

每个 E2E 测试文件包含：

1. **测试描述**: `test.describe()` 定义测试套件
2. **前置准备**: `test.beforeEach()` 设置测试环境
3. **测试用例**: `test()` 定义具体测试
4. **断言**: `expect()` 验证结果

### 示例测试

```typescript
import { test, expect } from '@playwright/test'

test.describe('Feature', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/url')
  })

  test('should do something', async ({ page }) => {
    // 操作
    await page.fill('input[name="email"]', 'test@example.com')
    await page.click('button[type="submit"]')
    
    // 断言
    await expect(page).toHaveURL(/success/)
    await expect(page.locator('.success-message')).toContainText('操作成功')
  })
})
```

### 已实现的 E2E 测试

#### 1. 服务项目管理 (service-items.spec.ts)

测试场景：
- ✅ 页面加载和渲染
- ✅ 表格数据显示
- ✅ 搜索功能
- ✅ 筛选功能（状态、价格区间）
- ✅ 重置筛选
- ✅ 添加服务项目导航
- ✅ 编辑服务项目
- ✅ 删除服务项目
- ✅ 切换服务状态
- ✅ 批量启用/禁用/删除
- ✅ 服务类型标签显示
- ✅ 热门服务标签显示
- ✅ 流程管理导航
- ✅ 标准管理导航
- ✅ 分页功能
- ✅ 页面大小切换

测试数量：**25+ 个测试用例**

#### 2. 预约管理 (appointments.spec.ts)

测试场景：
- ✅ 页面加载和渲染
- ✅ 预约状态标签显示
- ✅ 搜索功能
- ✅ 状态筛选
- ✅ 查看详情
- ✅ 确认预约
- ✅ 取消预约
- ✅ 预约信息显示
- ✅ 日历图标显示
- ✅ 用户/宠物图标显示
- ✅ 重置搜索表单
- ✅ 分页显示
- ✅ 日历视图导航
- ✅ 表格样式
- ✅ 时间格式显示
- ✅ 价格格式显示
- ✅ 操作按钮条件显示

测试数量：**30+ 个测试用例**

### Playwright 配置

配置文件：`playwright.config.ts`

主要配置项：
- **测试目录**: `./tests/e2e`
- **基础 URL**: `http://localhost:5173`
- **浏览器**: Chromium, Firefox, WebKit
- **并行测试**: 开启
- **失败重试**: CI 环境重试 2 次
- **截图**: 失败时自动截图
- **录屏**: 第一次重试时录屏
- **开发服务器**: 自动启动

## 测试最佳实践

### 单元测试

1. **测试组件行为而非实现**
   - 测试用户能看到和交互的内容
   - 避免测试内部实现细节

2. **使用有意义的测试名称**
   ```typescript
   // ❌ 不好的命名
   it('test 1', () => {})
   
   // ✅ 好的命名
   it('should load data on mount', () => {})
   it('should display error message when API fails', () => {})
   ```

3. **Mock 外部依赖**
   - Mock API 调用
   - Mock 第三方组件
   - Mock 路由和状态管理

4. **测试边界情况**
   - 空数据
   - 错误处理
   - 加载状态

5. **保持测试独立**
   - 每个测试应该独立运行
   - 使用 `beforeEach` 清理状态
   - 避免测试间依赖

### E2E 测试

1. **测试用户流程**
   - 模拟真实用户操作
   - 测试完整的业务流程

2. **使用数据属性选择器**
   ```typescript
   // ✅ 推荐
   await page.click('[data-testid="submit-button"]')
   
   // ❌ 不推荐（容易受样式变化影响）
   await page.click('.btn.btn-primary')
   ```

3. **等待元素状态**
   ```typescript
   // ✅ 推荐
   await expect(page.locator('.success')).toBeVisible()
   
   // ❌ 不推荐（固定等待时间不可靠）
   await page.waitForTimeout(1000)
   ```

4. **测试错误场景**
   - 网络错误
   - 表单验证错误
   - 权限不足

5. **保持测试稳定**
   - 避免依赖外部服务
   - 使用固定的测试数据
   - 清理测试环境

## 故障排除

### 常见问题

#### 1. 测试运行失败

**问题**: `Cannot find module 'element-plus'`

**解决**: 
```powershell
npm install
```

#### 2. 组件测试报错

**问题**: `vi is not defined`

**解决**: 确保导入 `vi`
```typescript
import { vi } from 'vitest'
```

#### 3. 异步测试失败

**问题**: 异步操作未完成就进行断言

**解决**: 使用 `flushPromises` 和 `nextTick`
```typescript
await flushPromises()
await nextTick()
```

#### 4. E2E 测试超时

**问题**: 测试超时失败

**解决**: 
- 增加超时时间
- 优化等待策略
- 检查开发服务器是否启动

#### 5. Mock 不生效

**问题**: API Mock 没有生效

**解决**: 
- 确保 `vi.mock` 在文件顶部
- 检查 mock 路径是否正确
- 使用 `vi.mocked()` 获取 mock 函数

### 调试技巧

#### 单元测试

1. **使用 UI 模式**
   ```powershell
   npm run test:ui
   ```

2. **添加日志**
   ```typescript
   console.log(wrapper.vm)
   console.log(wrapper.text())
   ```

3. **单步调试**
   ```typescript
   it('debug test', () => {
     debugger // 设置断点
     const wrapper = mount(Component)
   })
   ```

#### E2E 测试

1. **使用 UI 模式**
   ```powershell
   npm run test:e2e:ui
   ```

2. **调试模式**
   ```powershell
   npm run test:e2e -- --debug
   ```

3. **有头模式**
   ```powershell
   npm run test:e2e -- --headed
   ```

4. **截图调试**
   ```typescript
   await page.screenshot({ path: 'debug.png' })
   ```

5. **录制测试**
   ```powershell
   npx playwright codegen http://localhost:5173
   ```

## 测试覆盖率

### 查看覆盖率

```powershell
npm run test:coverage
```

生成的报告位于 `petshop-vue/coverage/` 目录。

### 覆盖率目标

- **语句覆盖率**: > 80%
- **分支覆盖率**: > 70%
- **函数覆盖率**: > 80%
- **行覆盖率**: > 80%

## 持续集成

测试会自动在 CI 流水线中运行。配置位于 `.github/workflows/test.yml`。

CI 会：
1. 安装依赖
2. 运行类型检查
3. 运行单元测试
4. 运行 E2E 测试
5. 上传测试报告

## 相关文档

- [Vitest 文档](https://vitest.dev/)
- [@vue/test-utils 文档](https://test-utils.vuejs.org/)
- [Playwright 文档](https://playwright.dev/)
- [项目测试最佳实践](./testing-best-practices.md)

## 更新日志

### 2024-01-20
- ✅ 添加服务项目管理单元测试
- ✅ 添加预约管理单元测试
- ✅ 添加技师管理单元测试
- ✅ 添加数据分析单元测试
- ✅ 添加服务项目管理 E2E 测试
- ✅ 添加预约管理 E2E 测试
- ✅ 配置 Playwright
- ✅ 添加测试脚本
