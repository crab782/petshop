# 测试执行指南

本文档详细介绍如何运行、调试和编写各类测试。

## 1. 如何运行测试

### 1.1 运行所有测试

```powershell
# 单元测试和集成测试
npm test

# E2E测试
npm run test:e2e
```

### 1.2 按类型运行测试

```powershell
# 只运行组件测试
npm test -- src/components/__tests__/

# 只运行工具函数测试
npm test -- src/utils/__tests__/

# 只运行组合式函数测试
npm test -- src/composables/__tests__/

# 只运行视图测试
npm test -- src/views/
```

### 1.3 运行E2E测试

```powershell
# 运行所有E2E测试
npm run test:e2e

# 只运行认证相关E2E测试
npm run test:e2e -- tests/e2e/specs/auth.spec.ts

# 只运行ERP模块E2E测试
npm run test:e2e -- tests/e2e/erp/
```

## 2. 如何运行单个测试

### 2.1 运行单个测试文件

```powershell
# 使用文件路径
npm test -- src/utils/__tests__/validate.test.ts

# 使用通配符
npm test -- src/utils/__tests__/validate.test.ts -t "validatePhone"
```

### 2.2 运行单个测试用例

```powershell
# 通过测试名称过滤
npm test -- -t "应该验证正确的手机号"

# 使用部分匹配
npm test -- -t "手机号"
```

### 2.3 Vitest CLI选项

```powershell
# 常用选项
npm test -- [options]

  --ui                    打开Vitest UI界面
  --coverage             生成覆盖率报告
  --watch                 监视模式（默认）
  --run                   单次运行（禁用监视）
  --reporter=verbose      详细输出
  --reporter=dot          简洁输出
  --global                全局注入测试API
  --environment jsdom     指定测试环境
```

## 3. 如何运行带覆盖率的测试

### 3.1 生成覆盖率报告

```powershell
# 生成标准覆盖率报告
npm run test:coverage

# 生成HTML覆盖率报告
npm run test:coverage -- --reporter=html
```

### 3.2 覆盖率输出格式

```powershell
# 文本输出（默认）
npm run test:coverage

# JSON输出（用于CI集成）
npm run test:coverage -- --reporter=json

# HTML输出（需要指定目录）
npm run test:coverage -- --reporter=html --coverage.reportsDirectory=coverage
```

### 3.3 查看覆盖率报告

```powershell
# 文本报告直接输出到终端
npm run test:coverage

# HTML报告生成在 coverage/ 目录
# 使用浏览器打开 coverage/index.html
```

### 3.4 组件级别覆盖率配置

```powershell
# 使用组件测试配置
npx vitest run --config vitest.component.config.ts
```

## 4. 如何调试测试

### 4.1 使用Vitest UI调试

```powershell
# 打开Vitest UI界面
npm run test:ui
```

在浏览器中打开 http://localhost:51204/__vitest/ 可以：

- 查看所有测试用例
- 点击单个测试运行
- 查看测试历史
- 检查覆盖率

### 4.2 使用VS Code调试

创建 `.vscode/launch.json`：

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Current Test File",
      "type": "node",
      "request": "launch",
      "runtimeExecutable": "${workspaceFolder}/node_modules/.bin/vitest",
      "runtimeArgs": ["run", "${relativeFile}"],
      "console": "integratedTerminal",
      "skipFiles": ["<node_internals>/**"]
    },
    {
      "name": "Debug Test with UI",
      "type": "node",
      "runtimeExecutable": "${workspaceFolder}/node_modules/.bin/vitest",
      "runtimeArgs": ["ui"],
      "console": "integratedTerminal"
    }
  ]
}
```

### 4.3 调试E2E测试

```powershell
# 打开Playwright UI
npm run test:e2e:ui

# 使用Playwright Debug模式
DEBUG=pw:api npx playwright test

# 保持浏览器打开（失败时不关闭）
npx playwright test --headed
```

### 4.4 在测试中添加断点

```typescript
import { debug } from 'vitest'

it('调试示例', () => {
  const result = someFunction()
  debug() // 在此处暂停
  expect(result).toBe(true)
})
```

### 4.5 查看详细错误信息

```powershell
# 显示完整错误堆栈
npm test -- --stack-traces

# 显示详细输出
npm test -- --reporter=verbose

# 显示所有输出（包括console.log）
npm test -- --reporter=verbose --includeConsoleOutput
```

## 5. 如何编写新测试

### 5.1 单元测试结构

```typescript
// src/utils/__tests__/example.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { myFunction } from '../myFunction'

describe('myFunction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('正常场景', () => {
    it('应该返回预期结果', () => {
      const result = myFunction('input')
      expect(result).toBe('expected')
    })
  })

  describe('边界场景', () => {
    it('应该处理空字符串', () => {
      const result = myFunction('')
      expect(result).toBe('')
    })
  })

  describe('异常场景', () => {
    it('应该抛出错误', () => {
      expect(() => myFunction(null)).toThrow()
    })
  })
})
```

### 5.2 组件测试结构

```typescript
// src/components/__tests__/MyComponent.test.ts
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MyComponent from '../MyComponent.vue'

describe('MyComponent', () => {
  it('应该正确渲染', () => {
    const wrapper = mount(MyComponent, {
      props: {
        title: '测试标题'
      }
    })
    expect(wrapper.text()).toContain('测试标题')
  })

  it('应该响应点击事件', async () => {
    const wrapper = mount(MyComponent)
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
  })
})
```

### 5.3 组合式函数测试结构

```typescript
// src/composables/__tests__/useCounter.test.ts
import { describe, it, expect } from 'vitest'
import { useCounter } from '../useCounter'

describe('useCounter', () => {
  it('应该返回初始值', () => {
    const { count } = useCounter()
    expect(count.value).toBe(0)
  })

  it('应该正确递增', () => {
    const { count, increment } = useCounter()
    increment()
    expect(count.value).toBe(1)
  })

  it('应该支持自定义初始值', () => {
    const { count } = useCounter(10)
    expect(count.value).toBe(10)
  })
})
```

### 5.4 E2E测试结构

```typescript
// tests/e2e/specs/example.spec.ts
import { test, expect } from '@playwright/test'
import { LoginPage } from './page-objects/auth.pages'

test.describe('功能描述', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('应该完成预期操作', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()
    await loginPage.login('13800138001', 'password123')
    await expect(page).toHaveURL(/\/user\/home/)
  })
})
```

### 5.5 页面对象模型示例

```typescript
// tests/e2e/specs/page-objects/example.pages.ts
import { Page, Locator } from '@playwright/test'

export class ProductPage {
  readonly page: Page
  readonly searchInput: Locator
  readonly searchButton: Locator
  readonly productList: Locator

  constructor(page: Page) {
    this.page = page
    this.searchInput = page.locator('input[placeholder*="搜索"]')
    this.searchButton = page.locator('button:has-text("搜索")')
    this.productList = page.locator('.product-item')
  }

  async search(keyword: string) {
    await this.searchInput.fill(keyword)
    await this.searchButton.click()
  }

  async goto() {
    await this.page.goto('/product')
  }
}
```

## 6. 常见问题和解决方案

### 6.1 测试运行缓慢

**问题**：测试执行时间过长

**解决方案**：

```powershell
# 使用并行执行
npm test -- --parallel

# 只运行变更的测试
npm test -- --changed

# 使用Vitest UI选择特定测试
npm run test:ui
```

### 6.2 E2E测试超时

**问题**：测试提示超时错误

**解决方案**：

```typescript
// 增加超时时间
test('示例', async ({ page }) => {
  await page.goto('/login', { timeout: 60000 })
  await page.waitForURL('**/home', { timeout: 30000 })
}, 120000) // 120秒总超时
```

配置文件调整（`playwright.config.ts`）：

```typescript
export default defineConfig({
  expect: {
    timeout: 15000, // 单个断言超时
  },
  use: {
    actionTimeout: 15000,    // 操作超时
    navigationTimeout: 60000, // 导航超时
  },
})
```

### 6.3 Mock不生效

**问题**：Mock配置后未生效

**排查步骤**：

1. 检查Mock模块导入路径
2. 确认Mock在测试中使用前配置
3. 检查是否被真实实现覆盖

```typescript
// 确保正确导入Mock
import { vi } from 'vitest'
import * as apiModule from '@/api/user'

// 正确设置Mock
vi.mock('@/api/user', () => ({
  getUserInfo: vi.fn().mockResolvedValue({ name: 'Test' })
}))
```

### 6.4 覆盖率不准确

**问题**：覆盖率报告显示不准确

**解决方案**：

1. 确保测试文件命名符合规范（`.test.ts` 或 `.spec.ts`）
2. 检查 `vitest.config.ts` 中的 include/exclude 配置
3. 排除第三方库和类型文件

### 6.5 DOM环境问题

**问题**：组件测试中DOM相关API不可用

**解决方案**：

```typescript
// vitest.config.ts 配置
export default defineConfig({
  test: {
    environment: 'happy-dom', // 或 'jsdom'
  }
})

// 在测试文件中直接导入
import '@vue/test-utils'
```

### 6.6 TypeScript类型问题

**问题**：测试代码中出现类型错误

**解决方案**：

```powershell
# 先运行类型检查
npm run type-check

# 或者在测试中忽略类型
// @ts-nocheck
```

### 6.7 异步测试问题

**问题**：异步测试未等待完成就结束

**解决方案**：

```typescript
// 使用 async/await
it('异步测试', async () => {
  const result = await asyncFunction()
  expect(result).toBe('expected')
})

// 使用 done 回调（不推荐）
it('异步测试', (done) => {
  asyncFunction().then((result) => {
    expect(result).toBe('expected')
    done()
  })
})

// 使用 fake timers 时注意
it('定时器测试', async () => {
  vi.useFakeTimers()
  // ... 测试代码
  vi.useRealTimers()
})
```

### 6.8 Pinia状态问题

**问题**：Pinia store状态在测试间污染

**解决方案**：

```typescript
import { createPinia, setActivePinia } from 'pinia'
import { createTestingPinia } from '@pinia/testing'

beforeEach(() => {
  setActivePinia(createPinia())
})

it('测试store', () => {
  const store = useStore()
  // store现在是干净的
})
```

### 6.9 路由测试问题

**问题**：组件测试中路由未正确工作

**解决方案**：

```typescript
import { createRouter, createWebHistory } from 'vue-router'
import { mount } from '@vue/test-utils'
import { router } from '@/router'

const wrapper = mount(Component, {
  global: {
    plugins: [router]
  }
})
```

### 6.10 环境变量问题

**问题**：测试中环境变量未定义

**解决方案**：

```typescript
// 在测试文件顶部设置
import { vi } from 'vitest'

vi.mock('#/env', () => ({
  VITE_API_BASE_URL: 'http://localhost:8080'
}))
```

## 7. 测试配置参考

### 7.1 Vitest配置

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'happy-dom',
    include: ['src/**/*.test.ts', 'src/**/*.spec.ts'],
    exclude: ['**/node_modules/**', '**/e2e/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    }
  }
})
```

### 7.2 Playwright配置

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e/specs',
  fullyParallel: true,
  retries: 1,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
})
```

## 8. 测试脚本别名

项目 `package.json` 中定义的测试脚本：

| 脚本 | 命令 | 说明 |
|------|------|------|
| `test` | `vitest` | 运行所有单元测试 |
| `test:ui` | `vitest --ui` | Vitest图形界面 |
| `test:coverage` | `vitest --coverage` | 带覆盖率报告 |
| `test:e2e` | `playwright test` | 运行E2E测试 |
| `test:e2e:ui` | `playwright test --ui` | Playwright图形界面 |
| `test:e2e:report` | `playwright show-report` | 查看测试报告 |
| `type-check` | `vue-tsc --build` | TypeScript类型检查 |
