import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useAsync } from '../useAsync'

describe('useAsync', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('初始状态', () => {
    it('应该返回正确的初始状态（无初始值）', () => {
      const asyncFn = vi.fn().mockResolvedValue('result')
      const { data, loading, error } = useAsync(asyncFn)

      expect(data.value).toBeNull()
      expect(loading.value).toBe(false)
      expect(error.value).toBeNull()
    })

    it('应该返回正确的初始状态（有初始值）', () => {
      const asyncFn = vi.fn().mockResolvedValue('result')
      const { data, loading, error } = useAsync(asyncFn, 'initial')

      expect(data.value).toBe('initial')
      expect(loading.value).toBe(false)
      expect(error.value).toBeNull()
    })
  })

  describe('execute', () => {
    it('应该正确执行异步函数并返回结果', async () => {
      const asyncFn = vi.fn().mockResolvedValue('success result')
      const { data, error, execute } = useAsync(asyncFn)

      const result = await execute()

      expect(asyncFn).toHaveBeenCalled()
      expect(data.value).toBe('success result')
      expect(result).toBe('success result')
      expect(error.value).toBeNull()
    })

    it('应该正确处理异步函数错误', async () => {
      const asyncFn = vi.fn().mockRejectedValue(new Error('Async error'))
      const { data, error, execute } = useAsync(asyncFn)

      const result = await execute()

      expect(data.value).toBeNull()
      expect(result).toBeNull()
      expect(error.value).toBeInstanceOf(Error)
      expect(error.value?.message).toBe('Async error')
    })

    it('应该处理非 Error 类型的错误', async () => {
      const asyncFn = vi.fn().mockRejectedValue('string error')
      const { error, execute } = useAsync(asyncFn)

      await execute()

      expect(error.value).toBeInstanceOf(Error)
      expect(error.value?.message).toBe('string error')
    })

    it('应该正确处理加载状态', async () => {
      let resolveFn: (value: string) => void
      const asyncFn = vi.fn().mockImplementation(() => {
        return new Promise((resolve) => {
          resolveFn = resolve
        })
      })
      const { loading, execute } = useAsync(asyncFn)

      const promise = execute()

      expect(loading.value).toBe(true)

      resolveFn!('done')
      await promise
      expect(loading.value).toBe(false)
    })

    it('加载状态应该在 finally 中被重置', async () => {
      let resolveFn: (value: string) => void
      const asyncFn = vi.fn().mockImplementation(() => {
        return new Promise((resolve) => {
          resolveFn = resolve
        })
      })
      const { loading, execute } = useAsync(asyncFn)

      const promise = execute()
      expect(loading.value).toBe(true)

      resolveFn!('done')
      await promise
      expect(loading.value).toBe(false)
    })

    it('应该传递参数给异步函数', async () => {
      const asyncFn = vi.fn().mockResolvedValue((a: number, b: string) => `${a}-${b}`)
      const { execute } = useAsync(asyncFn)

      await execute(1, 'test')

      expect(asyncFn).toHaveBeenCalledWith(1, 'test')
    })

    it('多次调用 execute 应该每次都重置 loading', async () => {
      let resolveFn: (value: string) => void
      const asyncFn = vi.fn().mockImplementation(() => {
        return new Promise((resolve) => {
          resolveFn = resolve
        })
      })
      const { loading, execute } = useAsync(asyncFn)

      const promise1 = execute()
      expect(loading.value).toBe(true)

      resolveFn!('first')
      await promise1
      expect(loading.value).toBe(false)

      const promise2 = execute()
      expect(loading.value).toBe(true)

      resolveFn!('second')
      await promise2
      expect(loading.value).toBe(false)
    })
  })

  describe('reset', () => {
    it('应该重置所有状态到初始值', async () => {
      const asyncFn = vi.fn().mockResolvedValue('result')
      const { data, loading, error, execute, reset } = useAsync(asyncFn)

      await execute()
      expect(data.value).toBe('result')

      reset()

      expect(data.value).toBeNull()
      expect(loading.value).toBe(false)
      expect(error.value).toBeNull()
    })

    it('有初始值时应该重置到初始值', async () => {
      const asyncFn = vi.fn().mockResolvedValue('new result')
      const { data, reset } = useAsync(asyncFn, 'initial')

      reset()

      expect(data.value).toBe('initial')
    })

    it('重置后 execute 应该正常工作', async () => {
      const asyncFn = vi.fn().mockResolvedValue('result')
      const { data, execute, reset } = useAsync(asyncFn)

      await execute()
      reset()
      await execute()

      expect(asyncFn).toHaveBeenCalledTimes(2)
      expect(data.value).toBe('result')
    })
  })

  describe('重试功能', () => {
    it('基于 execute 可以实现重试机制', async () => {
      let callCount = 0
      const asyncFn = vi.fn().mockImplementation(() => {
        callCount++
        if (callCount < 3) {
          return Promise.reject(new Error(`Attempt ${callCount} failed`))
        }
        return Promise.resolve('success')
      })

      const { execute } = useAsync(asyncFn)

      const retry = async (fn: () => Promise<string | null>, retries = 3): Promise<string | null> => {
        for (let i = 0; i < retries; i++) {
          const result = await fn()
          if (result !== null) return result
        }
        return null
      }

      const result = await retry(execute, 3)

      expect(callCount).toBe(3)
      expect(result).toBe('success')
    })

    it('重试时遇到错误应该继续尝试', async () => {
      let callCount = 0
      const asyncFn = vi.fn().mockImplementation(() => {
        callCount++
        return Promise.reject(new Error(`Attempt ${callCount}`))
      })

      const { execute } = useAsync(asyncFn)

      const retry = async (fn: () => Promise<null>, retries = 3): Promise<null> => {
        for (let i = 0; i < retries; i++) {
          await fn()
        }
        return null
      }

      await retry(execute, 3)
      expect(callCount).toBe(3)
    })
  })

  describe('边界情况', () => {
    it('异步函数返回 null', async () => {
      const asyncFn = vi.fn().mockResolvedValue(null)
      const { data, execute } = useAsync(asyncFn)

      await execute()

      expect(data.value).toBeNull()
    })

    it('异步函数返回 undefined', async () => {
      const asyncFn = vi.fn().mockResolvedValue(undefined)
      const { data, execute } = useAsync(asyncFn)

      await execute()

      expect(data.value).toBeUndefined()
    })

    it('异步函数返回 0', async () => {
      const asyncFn = vi.fn().mockResolvedValue(0)
      const { data, execute } = useAsync(asyncFn)

      await execute()

      expect(data.value).toBe(0)
    })

    it('异步函数返回空字符串', async () => {
      const asyncFn = vi.fn().mockResolvedValue('')
      const { data, execute } = useAsync(asyncFn)

      await execute()

      expect(data.value).toBe('')
    })

    it('异步函数返回对象', async () => {
      const expectedObj = { key: 'value', nested: { a: 1 } }
      const asyncFn = vi.fn().mockResolvedValue(expectedObj)
      const { data, execute } = useAsync(asyncFn)

      await execute()

      expect(data.value).toEqual(expectedObj)
    })

    it('异步函数返回数组', async () => {
      const expectedArr = [1, 2, 3]
      const asyncFn = vi.fn().mockResolvedValue(expectedArr)
      const { data, execute } = useAsync(asyncFn)

      await execute()

      expect(data.value).toEqual(expectedArr)
    })

    it('初始值为 0', () => {
      const asyncFn = vi.fn()
      const { data } = useAsync(asyncFn, 0)

      expect(data.value).toBe(0)
    })

    it('初始值为 false', () => {
      const asyncFn = vi.fn()
      const { data } = useAsync(asyncFn, false)

      expect(data.value).toBe(false)
    })
  })
})
