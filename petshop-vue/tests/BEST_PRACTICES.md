# 最佳实践指南

本文档汇总了 petshop-vue 项目测试的最佳实践，涵盖命名规范、测试结构、断言技巧、异步处理和测试隔离等方面。

## 1. 测试命名规范

### 1.1 文件命名规范

| 测试类型 | 命名格式 | 示例 |
|----------|----------|------|
| 单元测试 | `{模块名}.test.ts` | `validate.test.ts` |
| 组件测试 | `{组件名}.test.ts` | `ProductCard.test.ts` |
| 组合函数测试 | `use{名称}.test.ts` | `usePagination.test.ts` |
| 视图测试 | `{页面名}.test.ts` | `Dashboard.test.ts` |
| E2E测试 | `{功能}.spec.ts` | `login.spec.ts` |

### 1.2 测试套件命名

```typescript
// 推荐：使用被测试模块/函数名作为 describe 标题
describe('validatePhone', () => { ... })
describe('useCounter', () => { ... })
describe('LoginPage', () => { ... })

// 不推荐：模糊的标题
describe('Utils', () => { ... })
describe('Test', () => { ... })
```

### 1.3 测试用例命名

```typescript
// 推荐：描述行为，使用"应该"
it('应该验证正确的手机号格式', () => { ... })
it('应该拒绝无效的邮箱地址', () => { ... })
it('应该返回分页数据', () => { ... })
it('应该处理空数组输入', () => { ... })

// 推荐：描述场景，使用"当...时"
it('当用户未登录时应该显示登录按钮', () => { ... })
it('当网络错误时应该显示重试提示', () => { ... })
it('当数据加载完成时应该隐藏loading', () => { ... })

// 不推荐：含糊不清
it('test1', () => { ... })
it('验证', () => { ... })
it('手机号', () => { ... })
```

### 1.4 变量命名

```typescript
// 测试数据变量
const validPhone = '13800138001'
const invalidPhone = '12345'
const emptyString = ''
const mockUserData = { id: 1, name: '测试' }

// Mock 函数
const mockFetchUser = vi.fn()
const mockSubmitForm = vi.fn()

// 预期值
const expectedResult = { success: true }
const expectedError = new Error('操作失败')
```

## 2. 测试结构规范

### 2.1 标准测试结构

```typescript
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

describe('模块名', () => {
  // 1. Setup - 全局设置
  beforeAll(() => {
    // 全局一次性设置
  })

  afterAll(() => {
    // 全局清理
  })

  // 2. 每个测试前的设置
  beforeEach(() => {
    // 重置状态、清理 Mock
    vi.clearAllMocks()
  })

  afterEach(() => {
    // 每个测试后清理
  })

  // 3. 测试分组
  describe('功能分组', () => {
    // 4. 测试用例
    it('应该执行预期操作', () => {
      // Arrange - 准备测试数据
      const input = 'test'

      // Act - 执行被测操作
      const result = testedFunction(input)

      // Assert - 验证结果
      expect(result).toBe('expected')
    })
  })
})
```

### 2.2 Arrange-Act-Assert (AAA) 模式

```typescript
// 良好的 AAA 结构
it('应该正确计算总价', () => {
  // Arrange - 准备
  const cart = [
    { name: '商品1', price: 100, quantity: 2 },
    { name: '商品2', price: 50, quantity: 1 }
  ]

  // Act - 执行
  const total = calculateTotal(cart)

  // Assert - 验证
  expect(total).toBe(250)
})

// 不推荐的写法：混合在一起
it('应该正确计算总价', () => {
  const total = calculateTotal([
    { name: '商品1', price: 100, quantity: 2 },
    { name: '商品2', price: 50, quantity: 1 }
  ])
  expect(total).toBe(250)
})
```

### 2.3 测试分组策略

```typescript
describe('UserService', () => {
  describe('创建用户', () => {
    it('应该创建普通用户', () => { ... })
    it('应该验证必填字段', () => { ... })
    it('应该处理重复手机号', () => { ... })
  })

  describe('用户登录', () => {
    it('应该返回正确的token', () => { ... })
    it('应该拒绝错误密码', () => { ... })
    it('应该处理用户不存在', () => { ... })
  })

  describe('用户权限', () => {
    it('应该正确判断管理员', () => { ... })
    it('应该正确判断普通用户', () => { ... })
  })
})
```

### 2.4 E2E 测试结构

```typescript
// tests/e2e/specs/login.spec.ts
import { test, expect } from '@playwright/test'

test.describe('登录功能', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.waitForLoadState('networkidle')
  })

  test('应该登录成功', async ({ page }) => {
    // Arrange
    const loginPage = new LoginPage(page)

    // Act
    await loginPage.login('13800138001', 'password123')

    // Assert
    await expect(page).toHaveURL(/\/user\/home/)
    await expect(page.locator('.username')).toBeVisible()
  })

  test('应该显示错误提示', async ({ page }) => {
    // ...
  })
})
```

## 3. 断言最佳实践

### 3.1 使用精确断言

```typescript
// 推荐：精确断言值
expect(result).toBe(100)
expect(result).toBe('success')
expect(result).toBe(true)

// 推荐：使用 toEqual 断言对象
expect(user).toEqual({ id: 1, name: '张三', phone: '13800138001' })

// 推荐：使用 toContain 断言包含
expect(array).toContain('item')
expect(str).toContain('substring')

// 不推荐：过于宽泛的断言
expect(result).toBeTruthy()
expect(result).not.toBeNull()
```

### 3.2 链式断言

```typescript
// 推荐：链式清晰表达
expect(user)
  .toBeDefined()
  .toHaveProperty('name', '张三')
  .toHaveProperty('profile.phone', '13800138001')

// 不推荐：多个独立断言
expect(user).toBeDefined()
expect(user.name).toBe('张三')
expect(user.profile).toBeDefined()
```

### 3.3 断言对象

```typescript
// 使用 toMatchObject 匹配部分属性
expect(user).toMatchObject({
  name: '张三',
  age: expect.any(Number)
})

// 使用 expect.objectContaining
const expected = { id: 1, name: '张三' }
expect(user).toEqual(expect.objectContaining(expected))

// 使用 expect.arrayContaining
const expected = [1, 2, 3]
expect([1, 2, 3, 4, 5]).toEqual(expect.arrayContaining(expected))
```

### 3.4 断言错误

```typescript
// 断言抛出错误
expect(() => validatePhone('')).toThrow()
expect(() => validatePhone('')).toThrow('手机号不能为空')

// 断言 Promise 拒绝
await expect(asyncFn()).rejects.toThrow('错误信息')
await expect(asyncFn()).rejects.toBeInstanceOf(Error)

// 使用 try-catch
try {
  await asyncFnThatShouldFail()
  fail('应该抛出错误')
} catch (error) {
  expect(error.message).toBe('预期错误')
}
```

### 3.5 常用断言对照表

| 场景 | 推荐断言 | 示例 |
|------|----------|------|
| 精确值 | `toBe` | `expect(result).toBe(100)` |
| 对象相等 | `toEqual` | `expect(obj).toEqual({...})` |
| 对象包含 | `toMatchObject` | `expect(obj).toMatchObject({name:'x'})` |
| 数组包含项 | `toContain` | `expect(arr).toContain(item)` |
| 字符串包含 | `toContain` | `expect(str).toContain('子串')` |
| 定义了 | `toBeDefined` | `expect(val).toBeDefined()` |
| 为真 | `toBeTruthy` | `expect(val).toBeTruthy()` |
| 为假 | `toBeFalsy` | `expect(val).toBeFalsy()` |
| 为 null | `toBeNull` | `expect(val).toBeNull()` |
| 抛出错误 | `toThrow` | `expect(fn).toThrow()` |
| 数组长度 | `toHaveLength` | `expect(arr).toHaveLength(3)` |
| 对象有属性 | `toHaveProperty` | `expect(obj).toHaveProperty('key')` |
| 数值比较 | `toBeGreaterThan` | `expect(num).toBeGreaterThan(10)` |
| 数值范围 | `toBeCloseTo` | `expect(0.1+0.2).toBeCloseTo(0.3)` |

## 4. 异步测试最佳实践

### 4.1 async/await 模式

```typescript
// 推荐：使用 async/await
it('应该异步获取用户数据', async () => {
  const user = await fetchUser(1)
  expect(user.name).toBe('张三')
})

// 不推荐：使用 .then()
it('应该异步获取用户数据', () => {
  return fetchUser(1).then(user => {
    expect(user.name).toBe('张三')
  })
})
```

### 4.2 并行异步测试

```typescript
// 推荐：独立测试可以并行
it('应该并行执行独立请求', async () => {
  const [user, product] = await Promise.all([
    fetchUser(1),
    fetchProduct(1)
  ])

  expect(user).toBeDefined()
  expect(product).toBeDefined()
})

// 不推荐：不必要的串行
it('应该串行执行', async () => {
  const user = await fetchUser(1)
  const product = await fetchProduct(user.productId)
  // ...
})
```

### 4.3 处理 Promise 超时

```typescript
// 推荐：设置合理的超时
it('应该在5秒内完成', async () => {
  const result = await expect(
    longRunningTask()
  ).resolves.toBeDefined()
}, 5000)

// 推荐：使用 waitFor 等待条件
import { waitFor } from '@testing-library/vue'

it('应该等待元素出现', async () => {
  const wrapper = mount(Component)
  await waitFor(() => {
    expect(wrapper.find('.loaded').exists()).toBe(true)
  })
})
```

### 4.4 异步边界情况

```typescript
describe('异步边界情况', () => {
  it('应该处理 Promise resolved 为 undefined', async () => {
    const fn = vi.fn().mockResolvedValue(undefined)
    const result = await fn()
    expect(result).toBeUndefined()
  })

  it('应该处理 Promise resolved 为 null', async () => {
    const fn = vi.fn().mockResolvedValue(null)
    const result = await fn()
    expect(result).toBeNull()
  })

  it('应该处理 Promise rejected 非 Error', async () => {
    const fn = vi.fn().mockRejectedValue('string error')
    await expect(fn()).rejects.toBe('string error')
  })

  it('应该处理竞态条件', async () => {
    let resolve: (val: string) => void
    const promise = new Promise<string>(r => (resolve = r))

    const fn = vi.fn().mockImplementation(() => promise)

    const [result1, result2] = await Promise.all([fn(), fn()])

    resolve!('resolved')
    expect(result1).toBe('resolved')
  })
})
```

### 4.5 定时器测试

```typescript
describe('定时器测试', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('应该延迟执行', () => {
    const callback = vi.fn()
    setTimeout(callback, 1000)

    vi.advanceTimersByTime(999)
    expect(callback).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(callback).toHaveBeenCalled()
  })

  it('应该使用 fake timers 进行异步测试', async () => {
    vi.useFakeTimers()

    const asyncCallback = vi.fn().mockResolvedValue('done')

    const promise = asyncCallback()
    vi.advanceTimersToNextTimer()
    await promise

    expect(asyncCallback).toHaveBeenCalled()

    vi.useRealTimers()
  })
})
```

## 5. 测试隔离最佳实践

### 5.1 独立测试原则

```typescript
// 推荐：每个测试独立，不依赖共享状态
describe('独立测试', () => {
  it('应该正确处理第一个输入', () => {
    const processor = new DataProcessor()
    const result = processor.process('input1')
    expect(result).toBe('processed: input1')
  })

  it('应该正确处理第二个输入', () => {
    const processor = new DataProcessor()  // 新的实例
    const result = processor.process('input2')
    expect(result).toBe('processed: input2')
  })
})

// 不推荐：共享状态导致测试间污染
let sharedProcessor
beforeAll(() => {
  sharedProcessor = new DataProcessor()
})

it('第一个测试', () => {
  sharedProcessor.process('input1')
  // ...
})

it('第二个测试依赖第一个测试', () => {
  // sharedProcessor 的状态可能被第一个测试修改
})
```

### 5.2 Mock 隔离

```typescript
describe('Mock 隔离', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('第一个测试', () => {
    const mockFn = vi.fn().mockReturnValue('mock1')
    expect(mockFn()).toBe('mock1')
    expect(mockFn).toHaveBeenCalledTimes(1)
  })

  it('第二个测试不受影响', () => {
    const mockFn = vi.fn().mockReturnValue('mock2')
    expect(mockFn()).toBe('mock2')
    expect(mockFn).toHaveBeenCalledTimes(1)  // 重置了
  })
})
```

### 5.3 测试环境隔离

```typescript
// 推荐：每个测试前设置干净的环境
beforeEach(() => {
  document.body.innerHTML = ''
  localStorage.clear()
  sessionStorage.clear()
})

// 推荐：隔离 Vue 实例
it('组件测试隔离', () => {
  const wrapper1 = mount(Component, { props: { id: 1 } })
  const wrapper2 = mount(Component, { props: { id: 2 } })

  expect(wrapper1.find('.id').text()).toBe('1')
  expect(wrapper2.find('.id').text()).toBe('2')
})
```

### 5.4 数据库/状态隔离

```typescript
// 推荐：使用测试数据库
describe('数据库隔离', () => {
  let db: TestDatabase

  beforeEach(async () => {
    db = await createTestDatabase()
    await db.seed()
  })

  afterEach(async () => {
    await db.cleanup()
  })

  it('应该正确读取数据', async () => {
    const user = await db.users.findOne({ id: 1 })
    expect(user.name).toBe('测试用户')
  })

  it('不会影响其他测试', async () => {
    const users = await db.users.findAll()
    expect(users).toHaveLength(10)
  })
})
```

### 5.5 测试数据工厂

```typescript
// tests/factories/index.ts
export function createUser(overrides = {}) {
  return {
    id: generateId(),
    name: `用户_${randomString(8)}`,
    phone: generatePhone(),
    email: `test_${randomString(6)}@example.com`,
    status: 'active',
    createdAt: new Date().toISOString(),
    ...overrides
  }
}

export function createProduct(overrides = {}) {
  return {
    id: generateId(),
    name: `商品_${randomString(8)}`,
    price: Math.floor(Math.random() * 1000) + 100,
    stock: Math.floor(Math.random() * 100),
    ...overrides
  }
}

// 使用
it('应该创建用户', () => {
  const userData = createUser({ name: '特定名称' })
  const user = await userService.create(userData)
  expect(user.name).toBe('特定名称')
})
```

## 6. Vue 组件测试最佳实践

### 6.1 组件挂载选项

```typescript
import { mount } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [...]
})

describe('Component Tests', () => {
  // 完整挂载
  const wrapper = mount(Component, {
    global: {
      plugins: [router, pinia],
      mocks: {
        $t: (key: string) => key
      }
    }
  })

  // 浅层挂载（不渲染子组件）
  const wrapper = shallowMount(Component, {
    stubs: {
      ChildComponent: true,
      AnotherChild: { template: '<div>stubbed</div>' }
    }
  })
})
```

### 6.2 Props 测试

```typescript
describe('Props Testing', () => {
  it('应该正确显示 props', () => {
    const wrapper = mount(Component, {
      props: {
        title: '测试标题',
        count: 5
      }
    })

    expect(wrapper.find('.title').text()).toBe('测试标题')
    expect(wrapper.find('.count').text()).toBe('5')
  })

  it('应该响应 props 变更', async () => {
    const wrapper = mount(Component, {
      props: { count: 0 }
    })

    await wrapper.setProps({ count: 10 })
    expect(wrapper.emitted('update')).toBeTruthy()
  })
})
```

### 6.3 事件测试

```typescript
describe('Event Testing', () => {
  it('应该触发点击事件', async () => {
    const wrapper = mount(Component)

    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
    expect(wrapper.emitted('click')![0]).toEqual(['arg1', 'arg2'])
  })

  it('应该传递正确的事件参数', async () => {
    const wrapper = mount(Component)

    await wrapper.find('input').setValue('test input')
    await wrapper.find('form').trigger('submit')

    const submitted = wrapper.emitted('submit')![0][0]
    expect(submitted).toEqual({ input: 'test input' })
  })
})
```

### 6.4 插槽测试

```typescript
describe('Slot Testing', () => {
  it('应该正确渲染默认插槽', () => {
    const wrapper = mount(Component, {
      slots: {
        default: '<div class="slot-content">插槽内容</div>'
      }
    })

    expect(wrapper.find('.slot-content').text()).toBe('插槽内容')
  })

  it('应该正确渲染命名插槽', () => {
    const wrapper = mount(Component, {
      slots: {
        header: '<h1>标题</h1>',
        footer: '<p>页脚</p>'
      }
    })

    expect(wrapper.find('h1').text()).toBe('标题')
    expect(wrapper.find('p').text()).toBe('页脚')
  })
})
```

### 6.5 异步组件测试

```typescript
describe('Async Component Testing', () => {
  it('应该处理异步加载', async () => {
    const wrapper = mount(AsyncComponent)

    // 等待异步操作完成
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 100))

    expect(wrapper.find('.loaded').exists()).toBe(true)
  })

  it('应该处理加载错误', async () => {
    const wrapper = mount(AsyncComponent, {
      data() {
        return { shouldFail: true }
      }
    })

    await wrapper.vm.$nextTick()
    expect(wrapper.find('.error').exists()).toBe(true)
  })
})
```

## 7. E2E 测试最佳实践

### 7.1 页面对象模型

```typescript
// tests/e2e/specs/page-objects/auth.pages.ts
import { Page, Locator } from '@playwright/test'

export class LoginPage {
  readonly page: Page
  readonly phoneInput: Locator
  readonly passwordInput: Locator
  readonly submitButton: Locator
  readonly errorMessage: Locator

  constructor(page: Page) {
    this.page = page
    this.phoneInput = page.locator('input[placeholder*="手机号"]')
    this.passwordInput = page.locator('input[type="password"]')
    this.submitButton = page.locator('button:has-text("登录")')
    this.errorMessage = page.locator('.el-message--error, .text-red-500')
  }

  async login(phone: string, password: string) {
    await this.phoneInput.fill(phone)
    await this.passwordInput.fill(password)
    await this.submitButton.click()
  }

  async goto() {
    await this.page.goto('/login')
    await this.page.waitForLoadState('networkidle')
  }
}
```

### 7.2 测试数据管理

```typescript
// tests/e2e/specs/fixtures.ts
export const TEST_USERS = {
  user: {
    phone: '13800138001',
    password: 'user123456',
    role: 'user' as const
  },
  merchant: {
    phone: '13800138002',
    password: 'merchant123',
    role: 'merchant' as const
  },
  admin: {
    phone: '13800138003',
    password: 'admin123',
    role: 'admin' as const
  }
}

export async function loginAs(page: Page, role: 'user' | 'merchant' | 'admin') {
  const user = TEST_USERS[role]
  const loginPage = new LoginPage(page)
  await loginPage.goto()
  await loginPage.login(user.phone, user.password)
}
```

### 7.3 等待策略

```typescript
describe('Wait Strategies', () => {
  // 推荐：使用条件等待
  test('应该等待元素可见', async ({ page }) => {
    await page.waitForSelector('.loaded-content', { state: 'visible' })
  })

  // 推荐：使用 URL 匹配
  test('应该等待导航完成', async ({ page }) => {
    await page.waitForURL('**/user/home')
  })

  // 推荐：使用网络空闲
  test('应该等待网络空闲', async ({ page }) => {
    await page.waitForLoadState('networkidle')
  })

  // 不推荐：硬编码等待
  test('不应该使用固定等待', async ({ page }) => {
    await page.waitForTimeout(5000)  // 避免使用
  })
})
```

### 7.4 断言最佳实践

```typescript
describe('E2E Assertions', () => {
  // 推荐：使用 expect 语法
  test('应该显示用户名', async ({ page }) => {
    await expect(page.locator('.username')).toBeVisible()
    await expect(page.locator('.username')).toHaveText('测试用户')
  })

  // 推荐：URL 断言
  test('应该导航到正确页面', async ({ page }) => {
    await expect(page).toHaveURL(/\/user\/home/)
  })

  // 推荐：多个断言
  test('应该显示完整用户信息', async ({ page }) => {
    await expect(page.locator('.username')).toHaveText('测试用户')
    await expect(page.locator('.user-email')).toHaveText('test@example.com')
    await expect(page.locator('.user-phone')).toHaveText('13800138001')
  })
})
```

### 7.5 截图和日志

```typescript
// playwright.config.ts
export default defineConfig({
  use: {
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry'
  }
})

// 测试中手动截图
test('调试截图', async ({ page }) => {
  await page.goto('/dashboard')
  await page.screenshot({ path: 'dashboard.png', fullPage: true })
})
```

## 8. 测试性能最佳实践

### 8.1 快速测试原则

```typescript
// 推荐：只测试必要的
it('应该验证手机号格式', () => {
  expect(validatePhone('13800138001')).toBe(true)
  expect(validatePhone('12345')).toBe(false)
})

// 不推荐：过度测试无关情况
it('应该验证手机号格式（包含所有号段）', () => {
  // 测试所有 199 个号段 - 太慢了
})
```

### 8.2 Mock 优化

```typescript
// 推荐：使用 vi.fn() 而非真实实现
vi.mock('@/api/heavy', () => ({
  heavyFunction: vi.fn().mockReturnValue('mocked')
}))

// 推荐：使用 fake timers
beforeEach(() => {
  vi.useFakeTimers()
})
```

### 8.3 并行测试

```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    pool: 'parallel',
    poolOptions: {
      threads: { singleThread: false }
    }
  }
})
```

## 9. 测试代码复用

### 9.1 共享工具函数

```typescript
// tests/utils/index.ts
export async function waitForElement(selector: string, timeout = 5000) {
  await page.waitForSelector(selector, { timeout })
}

export async function clearAndFill(selector: string, value: string) {
  await page.locator(selector).clear()
  await page.locator(selector).fill(value)
}

export function generateTestPhone() {
  return `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`
}
```

### 9.2 共享测试设置

```typescript
// tests/setup/global.ts
export const test = base.extend({
  testUser: TEST_USERS.user,
  testMerchant: TEST_USERS.merchant,
  testAdmin: TEST_USERS.admin
})

// tests/setup/wrappers.ts
export function createWrapper(component: Component, options = {}) {
  return mount(component, {
    global: {
      plugins: [router, pinia],
      ...options
    }
  })
}
```

## 10. 常见反模式和解决方案

| 反模式 | 问题 | 解决方案 |
|--------|------|----------|
| 测试实现细节 | 测试脆弱 | 测试行为而非实现 |
| 断言不足 | 漏报 | 使用精确断言 |
| 共享状态 | 测试污染 | 每个测试独立数据 |
| 硬编码等待 | 测试不稳定 | 使用条件等待 |
| 过度 Mock | 测试无意义 | 平衡真实与 Mock |
| 重复测试 | 维护成本高 | 合并相似测试 |
| 忽略边界 | 漏测角落案例 | 覆盖边界条件 |
| 复杂断言 | 难以调试 | 分解为多个断言 |

## 11. 检查清单

### 新测试编写前

- [ ] 理解被测试功能的预期行为
- [ ] 确定测试类型（单元/集成/E2E）
- [ ] 识别边界条件和异常场景
- [ ] 准备测试数据或 Mock

### 测试编写中

- [ ] 遵循 AAA 模式
- [ ] 使用清晰的命名
- [ ] 断言充分且精确
- [ ] 处理异步代码

### 测试编写后

- [ ] 运行测试确认通过
- [ ] 检查覆盖率报告
- [ ] 审查测试可读性
- [ ] 检查性能影响
