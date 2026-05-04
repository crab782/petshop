# 测试维护指南

本文档提供测试代码维护的规范、技巧和最佳实践，确保测试代码的可读性、可维护性和稳定性。

## 1. 测试代码规范

### 1.1 文件命名规范

| 类型 | 命名格式 | 示例 |
|------|----------|------|
| 单元测试文件 | `{模块名}.test.ts` | `validate.test.ts` |
| 组件测试文件 | `{组件名}.test.ts` | `Button.test.ts` |
| 组合式函数测试 | `use{函数名}.test.ts` | `useCounter.test.ts` |
| 视图测试文件 | `{视图名}.test.ts` | `dashboard.test.ts` |
| E2E测试文件 | `{功能名}.spec.ts` | `auth.spec.ts` |
| 页面对象文件 | `{模块}.pages.ts` | `auth.pages.ts` |
| 测试夹具文件 | `fixtures.ts` | `fixtures.ts` |

### 1.2 目录结构规范

```
src/
├── components/
│   └── __tests__/
│       └── Button.test.ts      # 组件测试放在 __tests__ 目录
├── composables/
│   └── __tests__/
│       └── useCounter.test.ts   # 组合式函数测试
├── utils/
│   └── __tests__/
│       └── validate.test.ts     # 工具函数测试
└── views/
    └── user/
        └── __tests__/
            └── home.test.ts     # 视图测试

tests/
└── e2e/
    ├── specs/
    │   ├── page-objects/       # 页面对象模型
    │   ├── fixtures.ts         # 共享测试夹具
    │   └── auth.spec.ts        # E2E测试规范
    ├── erp/                    # ERP模块测试
    ├── pms/                    # PMS模块测试
    └── risk/                   # 风控模块测试
```

### 1.3 测试描述规范

```typescript
// 好的测试描述
describe('validatePhone', () => {
  it('应该验证正确的手机号格式', () => {})
  it('应该拒绝以 12 开头的号码', () => {})
  it('应该拒绝非数字字符', () => {})
  it('应该处理空字符串输入', () => {})
})

// 不好的测试描述
describe('validatePhone', () => {
  it('test1', () => {})           // 无意义的描述
  it('valid phone', () => {})     // 使用英文
  it('手机号验证', () => {})       // 描述不够具体
})
```

### 1.4 代码格式规范

```typescript
// 使用 TypeScript 类型
it('应该返回用户信息', async () => {
  const mockUser: User = {
    id: 1,
    name: '测试用户',
    phone: '13800138001'
  }
  const result = await getUserInfo()
  expect(result).toEqual(mockUser)
})

// 避免 any 类型
it('应该正确处理响应', () => {
  const mockResponse = {
    data: { name: 'Test' },
    status: 200
  } as unknown as ApiResponse
  // ...
})

// 使用描述性变量名
const validPhoneNumber = '13800138001'
const invalidPhoneNumber = '12345'
expect(validatePhone(validPhoneNumber)).toBe(true)
expect(validatePhone(invalidPhoneNumber)).toBe(false)
```

### 1.5 导入顺序规范

```typescript
// 1. 框架和库导入
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'

// 2. Vue 相关导入
import { ref, computed } from 'vue'

// 3. 项目内部导入
import { useCounter } from '@/composables/useCounter'
import { validatePhone } from '@/utils/validate'

// 4. 类型导入
import type { User } from '@/types'

// 5. Mock 导入
import { mockUserData } from './mocks'
```

## 2. Mock 使用规范

### 2.1 Mock 使用原则

| 原则 | 说明 | 示例 |
|------|------|------|
| 按需 Mock | 只 Mock 必要的外部依赖 | Mock API，不 Mock 内部函数 |
| 保持真实 | 优先使用真实实现 | 用真实工具函数，只 Mock API |
| 隔离外部 | 防止测试间状态污染 | 每个测试前重置 Mock |
| 清晰命名 | Mock 数据有明确命名 | `mockUserData` 而非 `data` |

### 2.2 Mock 函数使用规范

```typescript
// 使用 vi.fn() 创建 Mock 函数
const mockFn = vi.fn()

// 设置 Mock 实现
mockFn.mockImplementation((arg: string) => {
  return `处理: ${arg}`
})

// Mock 返回值
const asyncMock = vi.fn().mockResolvedValue({ success: true })
const rejectedMock = vi.fn().mockRejectedValue(new Error('失败'))

// 验证调用
expect(mockFn).toHaveBeenCalled()
expect(mockFn).toHaveBeenCalledWith('参数')
expect(mockFn).toHaveBeenCalledTimes(1)
```

### 2.3 模块 Mock 规范

```typescript
// Mock 整个模块
vi.mock('@/api/user', () => ({
  getUserInfo: vi.fn().mockResolvedValue({ name: 'Mock User' }),
  updateUser: vi.fn().mockResolvedValue({ success: true })
}))

// Mock 模块的一部分
vi.mocked(apiModule.getUserInfo).mockResolvedValue({ name: 'Mock User' })

// 在 afterEach 中清理
afterEach(() => {
  vi.clearAllMocks()
})
```

### 2.4 Mock 数据规范

```typescript
// 集中管理 Mock 数据
// mocks/user.mock.ts
export const mockUser = {
  id: 1,
  name: '测试用户',
  phone: '13800138001',
  email: 'test@example.com'
}

export const mockUserList = [
  { id: 1, name: '用户1', phone: '13800138001' },
  { id: 2, name: '用户2', phone: '13800138002' }
]

// 在测试中使用
import { mockUser, mockUserList } from './mocks/user.mock'
```

## 3. 测试数据管理

### 3.1 测试数据分层

```
tests/
├── fixtures/                    # 全局共享数据
│   ├── users.ts               # 用户数据
│   └── products.ts            # 产品数据
├── mocks/                      # Mock 数据
│   ├── user.mock.ts
│   └── api.mock.ts
└── factories/                  # 数据工厂
    ├── user.factory.ts        # 生成用户数据
    └── order.factory.ts       # 生成订单数据
```

### 3.2 Fixtures 使用规范

```typescript
// tests/e2e/specs/fixtures.ts
export interface TestUser {
  phone: string
  password: string
  role: 'user' | 'merchant' | 'admin'
}

export const TEST_USERS: Record<string, TestUser> = {
  user: {
    phone: '13800138001',
    password: 'user123456',
    role: 'user'
  },
  merchant: {
    phone: '13800138002',
    password: 'merchant123',
    role: 'merchant'
  },
  admin: {
    phone: '13800138003',
    password: 'admin123',
    role: 'admin'
  }
}
```

### 3.3 数据工厂规范

```typescript
// tests/factories/user.factory.ts
import { randomId, randomPhone } from '../utils'

export function createUser(overrides = {}) {
  return {
    id: randomId(),
    name: '测试用户',
    phone: randomPhone(),
    email: 'test@example.com',
    status: 'active',
    createdAt: new Date().toISOString(),
    ...overrides
  }
}

export function createUserList(count: number) {
  return Array.from({ length: count }, () => createUser())
}
```

### 3.4 敏感数据处理

```typescript
// 永远不要在测试中使用真实敏感数据
const REAL_PASSWORD = 'actual_password_123'  // 禁止

// 使用测试专用账号
const TEST_PASSWORD = 'test_password_123'   // 允许

// 或者使用 Mock 避免真实 API 调用
vi.mock('@/api/auth', () => ({
  login: vi.fn().mockResolvedValue({ token: 'mock_token' })
}))
```

## 4. 测试重构指南

### 4.1 何时重构测试

| 信号 | 说明 | 应对措施 |
|------|------|----------|
| 测试脆弱 | 小的代码变更导致大量测试失败 | 减少对实现的依赖 |
| 测试缓慢 | 执行时间超过合理范围 | 优化 Mock 和异步处理 |
| 难以理解 | 测试意图不明确 | 改进命名和注释 |
| 重复代码 | 多个测试有相同的设置逻辑 | 提取公共函数或 Fixtures |

### 4.2 重构策略

**提取公共设置**

```typescript
// 重构前 - 重复的 setup
it('测试1', () => {
  const mock = vi.fn()
  mock.mockResolvedValue('result')
  // ... 测试代码
})

it('测试2', () => {
  const mock = vi.fn()
  mock.mockResolvedValue('result')
  // ... 测试代码
})

// 重构后 - 提取公共 setup
const setupMock = () => {
  const mock = vi.fn()
  mock.mockResolvedValue('result')
  return mock
}

it('测试1', () => {
  const mock = setupMock()
  // ... 测试代码
})
```

**使用 describe 分组**

```typescript
// 重构前 - 扁平结构
it('应该验证正确手机号', () => {})
it('应该拒绝无效手机号', () => {})
it('应该处理空字符串', () => {})
it('应该拒绝过短输入', () => {})
it('应该拒绝过长输入', () => {})

// 重构后 - 分组结构
describe('手机号验证', () => {
  describe('有效输入', () => {
    it('应该验证正确手机号', () => {})
  })

  describe('无效输入', () => {
    it('应该拒绝无效手机号', () => {})
    it('应该处理空字符串', () => {})
    it('应该拒绝过短输入', () => {})
    it('应该拒绝过长输入', () => {})
  })
})
```

### 4.3 重构检查清单

- [ ] 测试仍然通过
- [ ] 测试逻辑清晰
- [ ] 没有引入新的依赖
- [ ] 性能没有明显下降
- [ ] 覆盖率没有下降

## 5. 测试性能优化

### 5.1 加速单元测试

```typescript
// 使用 describe.only 隔离慢测试
describe.only('慢测试', () => {
  it('应该执行耗时操作', async () => {
    // ...
  })
})

// 使用 vi.mock 替代真实导入
vi.mock('heavy-dependency', () => ({
  heavyFunction: vi.fn()
}))

// 减少不必要的数据处理
beforeEach(() => {
  // 只创建必要的数据
  testData = { id: 1 }
})
```

### 5.2 优化异步测试

```typescript
// 使用 fake timers 加速定时器测试
it('应该延迟执行回调', async () => {
  vi.useFakeTimers()

  const callback = vi.fn()
  setTimeout(callback, 1000)

  vi.advanceTimersByTime(1000)
  expect(callback).toHaveBeenCalled()

  vi.useRealTimers()
})

// 并行运行独立测试
// vitest.config.ts
export default defineConfig({
  test: {
    pool: 'parallel',
    poolOptions: {
      threads: {
        singleThread: false
      }
    }
  }
})
```

### 5.3 E2E测试优化

```typescript
// playwright.config.ts
export default defineConfig({
  use: {
    // 复用浏览器上下文
    contextReuse: true,
    // 禁用截图和视频（除非必要）
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    // 使用无头模式
    headless: true
  },
  retries: 1,  // 失败重试次数
  workers: 4   // 并行 worker 数
})
```

### 5.4 测试隔离优化

```typescript
// 每个测试后清理
afterEach(() => {
  vi.restoreAllMocks()
  vi.clearAllMocks()
})

// 使用唯一的测试数据
it('应该处理唯一ID', () => {
  const uniqueId = `test_${Date.now()}`
  // ...
})
```

### 5.5 性能测试目标

| 测试类型 | 单个测试目标 | 全部测试目标 |
|----------|--------------|--------------|
| 单元测试 | < 100ms | < 30s |
| 组件测试 | < 500ms | < 60s |
| E2E测试 | < 30s | < 10min |

## 6. 测试代码审阅

### 6.1 审阅要点

**正确性**

- 测试是否真正验证了预期行为？
- 是否覆盖了边界条件？
- 断言是否充分？

**可维护性**

- 测试意图是否清晰？
- 命名是否规范？
- 是否有重复代码可以提取？

**可靠性**

- 测试是否稳定（不随机失败）？
- Mock 是否正确设置？
- 异步处理是否正确？

**性能**

- 测试执行时间是否合理？
- 是否有不必要的等待？
- Mock 是否使用恰当？

### 6.2 审阅清单

| 检查项 | 说明 |
|--------|------|
| 测试通过 | 所有测试在本地通过 |
| 覆盖率 | 新代码有对应测试 |
| 命名 | 测试描述清晰 |
| 隔离 | 测试间无状态污染 |
| Mock | Mock 使用恰当 |
| 断言 | 断言充分且正确 |
| 异步 | 正确处理异步代码 |

### 6.3 常见反模式

```typescript
// 反模式 1: 测试实现细节
it('应该调用 validatePhone 函数', () => {
  const spy = vi.spyOn(utils, 'validatePhone')
  submitForm()
  expect(spy).toHaveBeenCalled()  // 测试实现而非行为
})

// 正确做法: 测试行为结果
it('应该拒绝无效手机号', () => {
  const result = submitForm({ phone: '12345' })
  expect(result.error).toBe('手机号格式错误')
})

// 反模式 2: 断言不足
it('应该处理用户数据', () => {
  const user = getUser()
  expect(user).toBeTruthy()  // 断言太弱
})

// 正确做法
it('应该返回正确用户数据', () => {
  const user = getUser()
  expect(user.name).toBe('测试用户')
  expect(user.phone).toBe('13800138001')
})

// 反模式 3: 硬编码超时
it('应该等待加载完成', async () => {
  await page.waitForTimeout(5000)  // 不稳定
})

// 正确做法
it('应该等待加载完成', async () => {
  await page.waitForSelector('.loaded-content', { timeout: 10000 })
})
```

## 7. 测试文档维护

### 7.1 文档更新时机

| 变更类型 | 文档更新要求 |
|----------|--------------|
| 新增测试框架 | 更新本指南 |
| 新增测试类型 | 更新覆盖范围说明 |
| 修改测试配置 | 更新配置参考 |
| 新增常用模式 | 更新最佳实践 |

### 7.2 文档结构维护

```
tests/
├── README.md                    # 主文档
├── TESTING_STRATEGY.md          # 策略文档
├── TESTING_GUIDE.md             # 执行指南
├── TESTING_MAINTENANCE.md       # 维护指南
├── MOCK_USAGE.md               # Mock 指南
└── BEST_PRACTICES.md           # 最佳实践
```

### 7.3 文档质量标准

- 内容与实际代码一致
- 示例代码可执行
- 格式规范统一
- 更新及时准确
