# Mock 使用指南

本文档详细介绍在 petshop-vue 项目测试中如何使用 Mock 技术，包括 Mock 函数、Mock API 响应、Mock 组件、Mock 路由和 Store 等场景。

## 1. Mock 介绍

### 1.1 什么是 Mock

Mock 是测试中用于替代真实对象或函数的模拟对象。它可以：

- 模拟外部 API 调用
- 模拟耗时操作
- 模拟错误场景
- 隔离测试单元

### 1.2 项目 Mock 技术栈

| 工具 | 用途 | 导入方式 |
|------|------|----------|
| Vitest (vi) | 函数 Mock、模块 Mock | `import { vi } from 'vitest'` |
| @vue/test-utils | 组件 Mock | `import { mount } from '@vue/test-utils'` |
| @pinia/testing | Pinia Store Mock | `import { createTestingPinia } from '@pinia/testing'` |
| happy-dom | DOM 环境 Mock | 配置 environment |

### 1.3 Mock 使用原则

| 原则 | 说明 |
|------|------|
| 按需 Mock | 只 Mock 必要的外部依赖 |
| 保持测试真实 | 能用真的就不用 Mock |
| 避免 Mock 传递 | 每个测试独立设置 Mock |
| 及时清理 | 每个测试后清理 Mock 状态 |

## 2. Mock 函数使用

### 2.1 基本 Mock 函数创建

```typescript
import { describe, it, expect, vi } from 'vitest'

describe('Mock 函数基础', () => {
  it('应该创建基础 Mock 函数', () => {
    const mockFn = vi.fn()
    mockFn()
    expect(mockFn).toHaveBeenCalled()
  })

  it('应该追踪调用次数和参数', () => {
    const mockFn = vi.fn()
    mockFn('arg1', 'arg2')
    mockFn('arg3')

    expect(mockFn).toHaveBeenCalledTimes(2)
    expect(mockFn).toHaveBeenCalledWith('arg1', 'arg2')
    expect(mockFn).toHaveBeenCalledWith('arg3')
  })
})
```

### 2.2 Mock 返回值

```typescript
describe('Mock 返回值', () => {
  it('应该返回固定值', () => {
    const mockFn = vi.fn().mockReturnValue('返回值')
    expect(mockFn()).toBe('返回值')
  })

  it('应该返回 Promise', async () => {
    const mockFn = vi.fn().mockResolvedValue({ success: true })
    const result = await mockFn()
    expect(result).toEqual({ success: true })
  })

  it('应该返回错误', async () => {
    const mockFn = vi.fn().mockRejectedValue(new Error('错误'))
    await expect(mockFn()).rejects.toThrow('错误')
  })

  it('应该每次返回不同值', () => {
    const mockFn = vi.fn()
      .mockReturnValueOnce('第一次')
      .mockReturnValueOnce('第二次')
      .mockReturnValue('默认')

    expect(mockFn()).toBe('第一次')
    expect(mockFn()).toBe('第二次')
    expect(mockFn()).toBe('默认')
  })
})
```

### 2.3 Mock 实现

```typescript
describe('Mock 实现', () => {
  it('应该使用 mockImplementation', () => {
    const mockFn = vi.fn((a: number, b: number) => a + b)
    expect(mockFn(1, 2)).toBe(3)
  })

  it('应该使用 mockImplementation 返回 Promise', async () => {
    const fetchUser = vi.fn().mockImplementation((id: number) => {
      return Promise.resolve({ id, name: '用户' })
    })

    const result = await fetchUser(1)
    expect(result).toEqual({ id: 1, name: '用户' })
  })

  it('应该根据参数返回不同结果', () => {
    const mockFn = vi.fn().mockImplementation((type: string) => {
      const data: Record<string, unknown> = {
        user: { name: '张三', age: 25 },
        product: { name: '商品', price: 100 }
      }
      return data[type]
    })

    expect(mockFn('user')).toEqual({ name: '张三', age: 25 })
    expect(mockFn('product')).toEqual({ name: '商品', price: 100 })
  })
})
```

### 2.4 Mock 验证

```typescript
describe('Mock 验证', () => {
  it('应该验证调用次数', () => {
    const mockFn = vi.fn()
    mockFn()
    mockFn()
    expect(mockFn).toHaveBeenCalledTimes(2)
  })

  it('应该验证调用参数', () => {
    const mockFn = vi.fn()
    mockFn('arg1', { key: 'value' })
    mockFn('arg2', { key: 'value2' })

    expect(mockFn).toHaveBeenCalledWith('arg1', { key: 'value' })
    expect(mockFn).toHaveBeenNthCalledWith(2, 'arg2', { key: 'value2' })
  })

  it('应该验证首次和末次调用', () => {
    const mockFn = vi.fn()
    mockFn('first')
    mockFn('second')

    expect(mockFn).toHaveBeenFirstCalledWith('first')
    expect(mockFn).toHaveBeenLastCalledWith('second')
  })

  it('应该验证是否被调用', () => {
    const mockFn = vi.fn()
    expect(mockFn).not.toHaveBeenCalled()

    mockFn()
    expect(mockFn).toHaveBeenCalled()
  })
})
```

### 2.5 Mock 清理

```typescript
describe('Mock 清理', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('应该在每个测试后重置', () => {
    const mockFn = vi.fn()
    mockFn()
    expect(mockFn).toHaveBeenCalledTimes(1)
  })
})
```

## 3. Mock API 响应

### 3.1 Mock axios 请求

```typescript
import { describe, it, expect, vi } from 'vitest'
import axios from 'axios'

vi.mock('axios')
const mockedAxios = vi.mocked(axios)

describe('Mock API 调用', () => {
  it('应该 Mock GET 请求', async () => {
    const mockData = { id: 1, name: '测试' }
    mockedAxios.get.mockResolvedValue({ data: mockData })

    const response = await axios.get('/api/user/1')
    expect(response.data).toEqual(mockData)
    expect(mockedAxios.get).toHaveBeenCalledWith('/api/user/1')
  })

  it('应该 Mock POST 请求', async () => {
    mockedAxios.post.mockResolvedValue({
      data: { success: true, message: '创建成功' }
    })

    const response = await axios.post('/api/user', { name: '新用户' })
    expect(response.data.success).toBe(true)
  })

  it('应该处理请求错误', async () => {
    mockedAxios.get.mockRejectedValue(new Error('网络错误'))

    await expect(axios.get('/api/user')).rejects.toThrow('网络错误')
  })
})
```

### 3.2 Mock 项目 API 模块

```typescript
// src/api/user.ts
import axios from 'axios'
import type { User } from '@/types'

export const getUserInfo = (id: number): Promise<User> =>
  axios.get(`/api/user/${id}`).then(res => res.data)

export const updateUser = (id: number, data: Partial<User>): Promise<User> =>
  axios.put(`/api/user/${id}`, data).then(res => res.data)
```

```typescript
// src/api/__tests__/user.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as userApi from '@/api/user'

vi.mock('@/api/user')

describe('User API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('应该获取用户信息', async () => {
    const mockUser = { id: 1, name: '张三', phone: '13800138001' }
    vi.mocked(userApi.getUserInfo).mockResolvedValue(mockUser)

    const result = await userApi.getUserInfo(1)
    expect(result).toEqual(mockUser)
  })

  it('应该更新用户信息', async () => {
    const updateData = { name: '李四' }
    vi.mocked(userApi.updateUser).mockResolvedValue({ id: 1, ...updateData })

    const result = await userApi.updateUser(1, updateData)
    expect(result.name).toBe('李四')
  })
})
```

### 3.3 使用 msw Mock REST API

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'

const server = setupServer(
  http.get('/api/user/:id', ({ params }) => {
    return HttpResponse.json({ id: params.id, name: 'Mocked User' })
  }),
  http.post('/api/user', async ({ request }) => {
    const data = await request.json()
    return HttpResponse.json({ success: true, ...data })
  })
)

beforeAll(() => server.listen())
afterAll(() => server.close())

describe('MSW Mock API', () => {
  it('应该拦截 GET 请求', async () => {
    const response = await fetch('/api/user/1')
    const data = await response.json()
    expect(data.name).toBe('Mocked User')
  })

  it('应该拦截 POST 请求', async () => {
    const response = await fetch('/api/user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'New User' })
    })
    const data = await response.json()
    expect(data.success).toBe(true)
  })
})
```

## 4. Mock 组件

### 4.1 Mock 全局组件

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('element-plus', () => ({
  ElButton: {
    name: 'ElButton',
    template: '<button @click="$emit(\'click\')"><slot /></button>',
    emits: ['click']
  },
  ElInput: {
    name: 'ElInput',
    template: '<input :placeholder="placeholder" />',
    props: ['placeholder']
  }
}))

describe('Mock Element Plus', () => {
  it('应该渲染 Mock 的 Button', () => {
    const wrapper = mount({
      template: '<ElButton>点击</ElButton>'
    })
    expect(wrapper.find('button').exists()).toBe(true)
  })
})
```

### 4.2 Mock 第三方组件

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('echarts', () => ({
  init: vi.fn().mockReturnValue({
    setOption: vi.fn(),
    resize: vi.fn(),
    dispose: vi.fn()
  })
}))

describe('Mock ECharts', () => {
  it('应该正确初始化图表', () => {
    const ecStat = require('echarts')
    const chart = ecStat.init(document.createElement('div'))
    expect(chart.setOption).toBeDefined()
  })
})
```

### 4.3 Stub 组件

```typescript
import { describe, it, expect } from 'vitest'
import { mount, shallowMount } from '@vue/test-utils'

const StubChildComponent = {
  name: 'ChildComponent',
  template: '<div class="stubbed">Stubbed Child</div>'
}

describe('Stub 组件', () => {
  it('应该使用 Stub 替代子组件', () => {
    const Parent = {
      template: '<div><Child /><ActualChild /></div>',
      components: {
        Child: StubChildComponent,
        ActualChild: { template: '<span>Real Child</span>' }
      }
    }

    const wrapper = mount(Parent, {
      stubs: {
        Child: true  // 自动 Stub
      }
    })

    expect(wrapper.find('.stubbed').exists()).toBe(true)
    expect(wrapper.find('span').exists()).toBe(true)
  })
})
```

### 4.4 Mock 动态组件

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('@/components/HeavyComponent', () => ({
  default: {
    name: 'HeavyComponent',
    template: '<div>Mocked Heavy</div>'
  }
}))

describe('Mock 动态组件', () => {
  it('应该渲染动态加载的组件', () => {
    const wrapper = mount({
      template: '<component :is="component" />',
      data() {
        return { component: () => import('@/components/HeavyComponent') }
      }
    })
    // 动态组件加载需要等待
  })
})
```

## 5. Mock 路由和 Store

### 5.1 Mock Vue Router

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: { template: '<div>Home</div>' } },
    { path: '/user', name: 'user', component: { template: '<div>User</div>' } }
  ]
})

describe('Mock Vue Router', () => {
  it('应该导航到指定路由', async () => {
    const wrapper = mount({
      template: '<router-link to="/user">User</router-link><router-view />'
    }, {
      global: {
        plugins: [router]
      }
    })

    await router.push('/user')
    await wrapper.find('router-link').trigger('click')
    expect(wrapper.find('div').text()).toBe('User')
  })

  it('应该使用 useRoute', async () => {
    const Component = {
      template: '<div>{{ route.path }}</div>',
      setup() {
        const route = useRoute()
        return { route }
      }
    }

    router.push('/user')
    await router.isReady()

    const wrapper = mount(Component, {
      global: {
        plugins: [router]
      }
    })

    expect(wrapper.text()).toContain('/user')
  })
})
```

### 5.2 Mock Pinia Store

```typescript
import { describe, it, expect, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createTestingPinia } from '@pinia/testing'
import { useUserStore } from '@/stores/user'

describe('Mock Pinia Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('应该使用测试 Store', () => {
    const pinia = createTestingPinia({ stubActions: false })
    setActivePinia(pinia)

    const store = useUserStore()
    store.userInfo = { id: 1, name: '测试' }

    expect(store.userInfo.name).toBe('测试')
  })

  it('应该 Mock Store actions', () => {
    const pinia = createTestingPinia({
      mockWith: {
        userStore: {
          fetchUserInfo: vi.fn().mockResolvedValue({ id: 1, name: 'Mocked' })
        }
      }
    })
    setActivePinia(pinia)

    const store = useUserStore()
    await store.fetchUserInfo()
    expect(store.userInfo.name).toBe('Mocked')
  })
})
```

### 5.3 Mock Store 完整示例

```typescript
// stores/user.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from '@/types'
import { getUserInfo as apiGetUserInfo } from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<User | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchUserInfo(id: number) {
    loading.value = true
    error.value = null
    try {
      userInfo.value = await apiGetUserInfo(id)
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  return { userInfo, loading, error, fetchUserInfo }
})
```

```typescript
// stores/__tests__/user.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useUserStore } from '../user'

vi.mock('@/api/user', () => ({
  getUserInfo: vi.fn().mockResolvedValue({
    id: 1,
    name: '测试用户',
    phone: '13800138001'
  })
}))

describe('UserStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('应该获取用户信息', async () => {
    const store = useUserStore()
    expect(store.loading).toBe(false)

    await store.fetchUserInfo(1)

    expect(store.userInfo).toEqual({
      id: 1,
      name: '测试用户',
      phone: '13800138001'
    })
    expect(store.loading).toBe(false)
  })

  it('应该处理错误', async () => {
    vi.mocked(api.getUserInfo).mockRejectedValueOnce(new Error('获取失败'))
    const store = useUserStore()

    await store.fetchUserInfo(1)

    expect(store.error).toBe('获取失败')
    expect(store.userInfo).toBeNull()
  })
})
```

## 6. Mock 定时器和日期

### 6.1 Fake Timers

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

describe('Fake Timers', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('应该快进定时器时间', () => {
    const callback = vi.fn()
    setTimeout(callback, 1000)

    vi.advanceTimersByTime(1000)
    expect(callback).toHaveBeenCalled()
  })

  it('应该快进到下一个定时器', () => {
    const fn1 = vi.fn()
    const fn2 = vi.fn()

    setTimeout(fn1, 100)
    setTimeout(fn2, 200)

    vi.advanceTimersToNextTimer()
    expect(fn1).toHaveBeenCalled()
    expect(fn2).not.toHaveBeenCalled()

    vi.advanceTimersToNextTimer()
    expect(fn2).toHaveBeenCalled()
  })

  it('应该控制日期', () => {
    const now = new Date('2024-01-01')
    vi.setSystemTime(now)

    expect(new Date().toISOString()).toBe('2024-01-01T00:00:00.000Z')
  })
})
```

### 6.2 使用 fake timers 进行异步测试

```typescript
describe('异步与 Fake Timers', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('应该正确处理 Promise 和定时器', async () => {
    const asyncFn = vi.fn().mockResolvedValue('result')

    const promise = asyncFn()
    vi.advanceTimersToNextTimer()

    const result = await promise
    expect(result).toBe('result')
  })
})
```

## 7. Mock CSS 和样式

### 7.1 Mock CSS 模块

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('@/styles/component.module.css', () => ({
  container: 'mocked-container',
  title: 'mocked-title'
}))

describe('Mock CSS', () => {
  it('应该应用 Mock 的样式类名', () => {
    const wrapper = mount({
      template: '<div :class="$style.container"><span :class="$style.title">Title</span></div>'
    })
    expect(wrapper.find('.mocked-container').exists()).toBe(true)
  })
})
```

### 7.2 Mock Scoped CSS

```typescript
describe('Mock Scoped CSS', () => {
  it('应该正确处理 scoped 样式', () => {
    const wrapper = mount(Component, {
      attrs: {
        'data-testid': 'my-component'
      }
    })

    expect(wrapper.find('[data-testid="my-component"]').exists()).toBe(true)
  })
})
```

## 8. Mock 配置和环境变量

### 8.1 Mock 环境变量

```typescript
import { describe, it, expect, vi } from 'vitest'

vi.mock('#/env', () => ({
  VITE_API_BASE_URL: 'http://localhost:8080',
  VITE_USE_MOCK: 'true'
}))

describe('Mock 环境变量', () => {
  it('应该返回 Mock 的环境变量', () => {
    const config = import('#/env')
    expect(config.VITE_API_BASE_URL).toBe('http://localhost:8080')
  })
})
```

### 8.2 Mock 配置模块

```typescript
vi.mock('@/config', () => ({
  default: {
    apiTimeout: 5000,
    retryCount: 3,
    enableDebug: true
  }
}))

describe('Mock 配置', () => {
  it('应该使用 Mock 配置', () => {
    import config from '@/config'
    expect(config.apiTimeout).toBe(5000)
  })
})
```

## 9. Mock 最佳实践

### 9.1 Mock 组织结构

```
tests/
├── mocks/
│   ├── user.mock.ts        # 用户相关 Mock
│   ├── api.mock.ts         # API Mock
│   └── component.mock.ts   # 组件 Mock
├── fixtures/
│   └── mockData.ts         # Mock 数据
└── __tests__/
    └── user.test.ts        # 测试文件
```

### 9.2 Mock 命名约定

```typescript
// Mock 函数
const mockFetchUser = vi.fn()
const mockValidatePhone = vi.fn()

// Mock 数据
const mockUser = { id: 1, name: '测试' }
const mockUserList = [mockUser, { id: 2, name: '测试2' }]

// Mock 模块
vi.mocked(userApi.getUserInfo)

// Mock 响应
const mockResponse = { data: { success: true } }
```

### 9.3 常见错误

```typescript
// 错误 1: 没有清理 Mock
it('错误示例', () => {
  const mockFn = vi.fn()  // 没有在 afterEach 中清理
})

// 正确做法
it('正确示例', () => {
  const mockFn = vi.fn()
})
afterEach(() => {
  vi.clearAllMocks()
})

// 错误 2: Mock 路径错误
vi.mock('@/api/user')  // 正确
vi.mock('./api/user')  // 可能错误，取决于调用位置

// 正确做法
// 使用绝对路径
vi.mock('@/api/user')

// 错误 3: 忘记处理异步 Mock
it('异步 Mock 错误', async () => {
  const mockFn = vi.fn().mockResolvedValue('result')
  const result = mockFn()  // 忘记 await
  expect(result).toBe('result')  // 失败
})

// 正确做法
it('异步 Mock 正确', async () => {
  const mockFn = vi.fn().mockResolvedValue('result')
  const result = await mockFn()
  expect(result).toBe('result')
})
```

### 9.4 Mock 性能优化

```typescript
// 使用局部 Mock 提升性能
vi.mock('heavy-dependency', () => ({
  heavyFunction: vi.fn()
}))

// 懒加载 Mock
vi.mock('@/utils/heavy', async () => {
  const actual = await vi.importActual('@/utils/heavy')
  return {
    ...actual,
    heavyFunction: vi.fn()
  }
})
```

## 10. Mock 参考速查表

| 场景 | 方法 | 示例 |
|------|------|------|
| Mock 函数 | `vi.fn()` | `const fn = vi.fn()` |
| Mock 返回值 | `.mockReturnValue()` | `fn.mockReturnValue('x')` |
| Mock Promise | `.mockResolvedValue()` | `fn.mockResolvedValue(data)` |
| Mock 错误 | `.mockRejectedValue()` | `fn.mockRejectedValue(err)` |
| Mock 实现 | `.mockImplementation()` | `fn.mockImplementation((a,b) => a+b)` |
| Mock 模块 | `vi.mock()` | `vi.mock('@/api/user')` |
| Mock axios | `vi.mocked()` | `vi.mocked(axios.get)` |
| Mock 定时器 | `vi.useFakeTimers()` | `vi.advanceTimersByTime(1000)` |
| Mock 日期 | `vi.setSystemTime()` | `vi.setSystemTime(new Date())` |
| Mock Store | `createTestingPinia()` | `setActivePinia(createTestingPinia())` |
| Mock 组件 | `stubs` | `{ MyComponent: true }` |
| 清理 Mock | `vi.clearAllMocks()` | 在 `beforeEach` 中调用 |
