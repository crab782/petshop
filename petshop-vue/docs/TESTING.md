# Electron 应用测试指南

## 目录

- [测试策略](#测试策略)
- [测试类型](#测试类型)
- [测试工具](#测试工具)
- [测试命令](#测试命令)
- [测试覆盖率](#测试覆盖率)
- [最佳实践](#最佳实践)
- [故障排查](#故障排查)

## 测试策略

本项目采用**测试金字塔**策略，确保测试的全面性和可维护性：

```
        /\
       /  \
      / E2E\         - 端到端测试（少量，运行慢）
     /______\
    /        \
   /集成测试  \      - 集成测试（适量，运行中等）
  /__________\
 /            \
/   单元测试   \    - 单元测试（大量，运行快）
/______________\
```

### 测试比例

- **单元测试**：70% - 测试独立的函数、组件和模块
- **集成测试**：20% - 测试模块间的交互和 API 通信
- **E2E 测试**：10% - 测试完整的用户流程

### 测试目标

- **测试覆盖率**：≥ 80%
- **单元测试执行时间**：< 10 秒
- **集成测试执行时间**：< 30 秒
- **E2E 测试执行时间**：< 5 分钟

## 测试类型

### 1. 单元测试

单元测试用于测试独立的函数、组件和模块。

#### 测试范围

- **Electron 主进程**：工具函数、业务逻辑
- **预加载脚本**：IPC 通信、API 暴露
- **渲染进程**：Vue 组件、工具函数、状态管理

#### 示例文件

```
petshop-vue/
├── electron/
│   ├── main/__tests__/main.test.ts
│   ├── preload/__tests__/preload.test.ts
│   └── utils/__tests__/
│       ├── auth.test.ts
│       └── cache.test.ts
└── src/
    └── components/mobile/__tests__/
        └── MobileButton.test.ts
```

#### 编写规范

```typescript
import { describe, it, expect, beforeEach } from 'vitest'

describe('功能模块名称', () => {
  beforeEach(() => {
    // 测试前准备
  })

  it('应该正确执行某个功能', () => {
    // Arrange - 准备测试数据
    const input = 'test'
    
    // Act - 执行测试操作
    const result = functionUnderTest(input)
    
    // Assert - 验证结果
    expect(result).toBe('expected output')
  })
})
```

### 2. 集成测试

集成测试用于测试模块间的交互和 API 通信。

#### 测试范围

- **API 通信**：HTTP 请求、响应处理、错误处理
- **IPC 通信**：主进程与渲染进程通信

#### 示例文件

```
petshop-vue/tests/integration/
├── api.test.ts
└── ipc.test.ts
```

#### 编写规范

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'

describe('API 集成测试', () => {
  let mockAxios: MockAdapter

  beforeEach(() => {
    mockAxios = new MockAdapter(axios)
  })

  afterEach(() => {
    mockAxios.restore()
  })

  it('应该正确处理 API 响应', async () => {
    mockAxios.onGet('/api/test').reply(200, { success: true })
    
    const response = await axios.get('/api/test')
    
    expect(response.data.success).toBe(true)
  })
})
```

### 3. E2E 测试

E2E 测试用于测试完整的用户流程。

#### 测试范围

- **应用启动**：窗口创建、菜单、托盘
- **用户流程**：登录、注册、购物、订单等

#### 示例文件

```
petshop-vue/tests/e2e/
├── app.spec.ts
└── basic.spec.ts
```

#### 编写规范

```typescript
import { test, expect } from '@playwright/test'

test.describe('用户流程测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('应该完成登录流程', async ({ page }) => {
    await page.click('text=登录')
    await page.fill('input[type="text"]', 'testuser')
    await page.fill('input[type="password"]', 'password123')
    await page.click('button[type="submit"]')
    
    await expect(page).toHaveURL(/.*home/)
  })
})
```

## 测试工具

### Vitest

**用途**：单元测试和集成测试

**配置文件**：`vitest.config.ts`

**主要特性**：
- 快速的测试执行
- 内置代码覆盖率
- 支持 Vue 组件测试
- 支持 TypeScript

### Playwright

**用途**：E2E 测试

**配置文件**：`playwright.config.ts`

**主要特性**：
- 跨浏览器测试
- 自动等待
- 截图和视频
- 网络拦截

### @vue/test-utils

**用途**：Vue 组件测试

**主要特性**：
- 组件挂载
- 事件触发
- 插槽测试
- Props 验证

## 测试命令

### 单元测试

```powershell
# 运行所有单元测试
npm run test

# 运行特定测试文件
npm run test -- path/to/test.test.ts

# 运行测试并生成覆盖率报告
npm run test:coverage

# 运行测试 UI
npm run test:ui
```

### 集成测试

```powershell
# 运行集成测试
npm run test -- tests/integration

# 运行特定集成测试
npm run test -- tests/integration/api.test.ts
```

### E2E 测试

```powershell
# 运行所有 E2E 测试
npm run test:e2e

# 运行特定浏览器测试
npx playwright test --project=chromium

# 运行 E2E 测试 UI
npm run test:e2e:ui

# 查看 E2E 测试报告
npm run test:e2e:report
```

### 跨平台测试

```powershell
# 运行跨平台测试（所有平台）
.\scripts\test-cross-platform.ps1 -Platform all

# 运行 Windows 平台测试
.\scripts\test-cross-platform.ps1 -Platform windows

# 运行特定类型测试
.\scripts\test-cross-platform.ps1 -TestType unit

# 详细模式
.\scripts\test-cross-platform.ps1 -Verbose
```

### 性能测试

```powershell
# 运行所有性能测试
.\scripts\test-performance.ps1 -TestType all

# 运行启动性能测试
.\scripts\test-performance.ps1 -TestType startup

# 运行构建性能测试
.\scripts\test-performance.ps1 -TestType build

# 运行内存泄漏检测
.\scripts\test-performance.ps1 -TestType memory

# 生成性能报告
.\scripts\test-performance.ps1 -GenerateReport
```

## 测试覆盖率

### 覆盖率目标

- **行覆盖率**：≥ 80%
- **函数覆盖率**：≥ 80%
- **分支覆盖率**：≥ 80%
- **语句覆盖率**：≥ 80%

### 查看覆盖率报告

```powershell
# 生成覆盖率报告
npm run test:coverage

# 打开 HTML 报告
start petshop-vue/coverage/index.html
```

### 覆盖率配置

```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      include: [
        'src/**/*.{vue,ts}',
        'electron/**/*.{ts,js}'
      ],
      exclude: [
        'src/**/*.d.ts',
        'src/main.ts',
        '**/*.test.ts',
        '**/*.spec.ts'
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80
      }
    }
  }
})
```

## 最佳实践

### 1. 测试命名

```typescript
// ✅ 好的命名
it('应该在用户点击登录按钮后提交表单', () => {})

// ❌ 不好的命名
it('test login', () => {})
```

### 2. 测试结构

```typescript
describe('功能模块', () => {
  describe('子功能', () => {
    it('应该正确处理正常情况', () => {})
    it('应该正确处理边界情况', () => {})
    it('应该正确处理错误情况', () => {})
  })
})
```

### 3. 测试隔离

```typescript
describe('测试隔离', () => {
  let store: Store

  beforeEach(() => {
    // 每个测试前创建新的实例
    store = createStore()
  })

  afterEach(() => {
    // 每个测试后清理
    store.destroy()
  })

  it('测试1', () => {
    // 使用独立的 store 实例
  })

  it('测试2', () => {
    // 使用另一个独立的 store 实例
  })
})
```

### 4. Mock 使用

```typescript
// ✅ 正确的 Mock 使用
vi.mock('electron-store', () => ({
  default: vi.fn().mockImplementation(() => ({
    get: vi.fn(),
    set: vi.fn()
  }))
}))

// ❌ 过度 Mock
vi.mock('fs')
vi.mock('path')
vi.mock('os')
```

### 5. 异步测试

```typescript
// ✅ 正确的异步测试
it('应该正确处理异步操作', async () => {
  const result = await asyncFunction()
  expect(result).toBe('expected')
})

// ❌ 不正确的异步测试
it('应该正确处理异步操作', () => {
  asyncFunction().then(result => {
    expect(result).toBe('expected') // 可能不会执行
  })
})
```

### 6. 测试数据

```typescript
// ✅ 使用测试数据工厂
function createTestUser(overrides = {}) {
  return {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    ...overrides
  }
}

it('应该创建用户', () => {
  const user = createTestUser({ name: 'Custom Name' })
  expect(user.name).toBe('Custom Name')
})

// ❌ 硬编码测试数据
it('应该创建用户', () => {
  const user = {
    id: '1',
    name: 'Test User',
    email: 'test@example.com'
  }
})
```

## 故障排查

### 常见问题

#### 1. 测试超时

**问题**：测试执行时间过长导致超时

**解决方案**：
```typescript
// 增加超时时间
it('长时间测试', async () => {
  // ...
}, 30000) // 30 秒超时
```

#### 2. Mock 不生效

**问题**：Mock 函数没有被正确调用

**解决方案**：
```typescript
// 确保 Mock 在导入之前
vi.mock('module-name')

// 使用 vi.mocked
import { function } from 'module-name'
vi.mocked(function).mockReturnValue('value')
```

#### 3. Electron API Mock

**问题**：Electron API 无法 Mock

**解决方案**：
```typescript
// 在测试文件顶部 Mock
vi.mock('electron', () => ({
  app: {
    getVersion: vi.fn()
  },
  BrowserWindow: vi.fn()
}))
```

#### 4. Vue 组件测试失败

**问题**：组件无法正确挂载

**解决方案**：
```typescript
// 确保正确配置全局插件
const wrapper = mount(Component, {
  global: {
    plugins: [createPinia(), router],
    components: {
      // 全局组件
    }
  }
})
```

#### 5. E2E 测试不稳定

**问题**：E2E 测试偶尔失败

**解决方案**：
```typescript
// 使用自动等待
await page.waitForSelector('.element')

// 增加重试
test.describe('不稳定测试', () => {
  test.describe.configure({ retries: 2 })
  
  test('测试', async ({ page }) => {
    // ...
  })
})
```

### 调试技巧

#### 1. 单元测试调试

```powershell
# 使用 Vitest UI
npm run test:ui

# 使用调试模式
node --inspect-brk ./node_modules/.bin/vitest run
```

#### 2. E2E 测试调试

```powershell
# 使用 Playwright UI
npm run test:e2e:ui

# 使用调试模式
npx playwright test --debug

# 查看测试追踪
npx playwright show-trace trace.zip
```

#### 3. 查看测试日志

```powershell
# 详细日志
npm run test -- --reporter=verbose

# 保存日志到文件
npm run test > test-log.txt 2>&1
```

## 持续集成

### GitHub Actions 配置

```yaml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [windows-latest, macos-latest, ubuntu-latest]
        node-version: [20.x]

    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ matrix.node-version }}
      
      - name: Install dependencies
        run: npm ci
        working-directory: petshop-vue
      
      - name: Run unit tests
        run: npm run test:coverage
        working-directory: petshop-vue
      
      - name: Run E2E tests
        run: npm run test:e2e
        working-directory: petshop-vue
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./petshop-vue/coverage/lcov.info
```

## 参考资源

- [Vitest 文档](https://vitest.dev/)
- [Playwright 文档](https://playwright.dev/)
- [Vue Test Utils 文档](https://test-utils.vuejs.org/)
- [Electron 测试指南](https://www.electronjs.org/docs/latest/tutorial/testing)

## 更新日志

- 2026-05-07：创建测试指南文档
- 2026-05-07：添加单元测试、集成测试、E2E 测试示例
- 2026-05-07：添加跨平台和性能测试脚本
