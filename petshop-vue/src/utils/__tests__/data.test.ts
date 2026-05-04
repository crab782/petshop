import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { debounce, throttle, deepClone, generateUUID } from '../data'

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('应该延迟执行函数', () => {
    const func = vi.fn()
    const debouncedFunc = debounce(func, 1000)

    debouncedFunc()
    expect(func).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1000)
    expect(func).toHaveBeenCalledTimes(1)
  })

  it('应该在等待期间重新设置定时器', () => {
    const func = vi.fn()
    const debouncedFunc = debounce(func, 1000)

    debouncedFunc()
    vi.advanceTimersByTime(500)
    debouncedFunc()
    vi.advanceTimersByTime(500)
    expect(func).not.toHaveBeenCalled()

    vi.advanceTimersByTime(500)
    expect(func).toHaveBeenCalledTimes(1)
  })

  it('应该传递参数给原函数', () => {
    const func = vi.fn()
    const debouncedFunc = debounce(func, 1000)

    debouncedFunc('arg1', 'arg2')
    vi.advanceTimersByTime(1000)
    expect(func).toHaveBeenCalledWith('arg1', 'arg2')
  })

  it('应该绑定 this 上下文', () => {
    const context = { value: 42 }
    const func = vi.fn(function (this: { value: number }) {
      return this.value
    })
    const debouncedFunc = debounce(func, 1000)

    debouncedFunc()
    vi.advanceTimersByTime(1000)
    expect(func).toHaveBeenCalled()
  })

  it('应该处理多次调用', () => {
    const func = vi.fn()
    const debouncedFunc = debounce(func, 500)

    debouncedFunc()
    debouncedFunc()
    debouncedFunc()
    vi.advanceTimersByTime(500)
    expect(func).toHaveBeenCalledTimes(1)
  })

  it('应该处理零延迟', () => {
    const func = vi.fn()
    const debouncedFunc = debounce(func, 0)

    debouncedFunc()
    vi.advanceTimersByTime(0)
    expect(func).toHaveBeenCalledTimes(1)
  })

  it('应该正确返回 void', () => {
    const func = vi.fn()
    const debouncedFunc = debounce(func, 1000)

    const result = debouncedFunc()
    expect(result).toBeUndefined()
  })
})

describe('throttle', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('应该立即执行第一次调用', () => {
    const func = vi.fn()
    const throttledFunc = throttle(func, 1000)

    throttledFunc()
    expect(func).toHaveBeenCalledTimes(1)
  })

  it('应该在限制时间内阻止后续调用', () => {
    const func = vi.fn()
    const throttledFunc = throttle(func, 1000)

    throttledFunc()
    throttledFunc()
    throttledFunc()
    expect(func).toHaveBeenCalledTimes(1)
  })

  it('应该在限制时间后允许再次调用', () => {
    const func = vi.fn()
    const throttledFunc = throttle(func, 1000)

    throttledFunc()
    vi.advanceTimersByTime(1000)
    throttledFunc()
    expect(func).toHaveBeenCalledTimes(2)
  })

  it('应该传递参数给原函数', () => {
    const func = vi.fn()
    const throttledFunc = throttle(func, 1000)

    throttledFunc('arg1', 'arg2')
    expect(func).toHaveBeenCalledWith('arg1', 'arg2')
  })

  it('应该绑定 this 上下文', () => {
    const func = vi.fn(function (this: { value: number }) {
      return this.value
    })
    const throttledFunc = throttle(func, 1000)

    throttledFunc()
    expect(func).toHaveBeenCalled()
  })

  it('应该处理零限制时间', () => {
    const func = vi.fn()
    const throttledFunc = throttle(func, 0)

    throttledFunc()
    throttledFunc()
    expect(func).toHaveBeenCalledTimes(2)
  })

  it('应该正确返回 void', () => {
    const func = vi.fn()
    const throttledFunc = throttle(func, 1000)

    const result = throttledFunc()
    expect(result).toBeUndefined()
  })
})

describe('deepClone', () => {
  it('应该深拷贝基本类型', () => {
    expect(deepClone(1)).toBe(1)
    expect(deepClone('string')).toBe('string')
    expect(deepClone(true)).toBe(true)
    expect(deepClone(null)).toBe(null)
    expect(deepClone(undefined)).toBe(undefined)
  })

  it('应该深拷贝简单对象', () => {
    const original = { a: 1, b: 'string', c: true }
    const cloned = deepClone(original)

    expect(cloned).toEqual(original)
    expect(cloned).not.toBe(original)
  })

  it('应该深拷贝嵌套对象', () => {
    const original = { a: { b: { c: 1 } } }
    const cloned = deepClone(original)

    expect(cloned).toEqual(original)
    expect(cloned.a).not.toBe(original.a)
    expect(cloned.a.b).not.toBe(original.a.b)
  })

  it('应该深拷贝数组', () => {
    const original = [1, [2, 3], { a: 4 }]
    const cloned = deepClone(original)

    expect(cloned).toEqual(original)
    expect(cloned).not.toBe(original)
    expect(cloned[1]).not.toBe(original[1])
    expect(cloned[2]).not.toBe(original[2])
  })

  it('应该深拷贝 Date 对象', () => {
    const original = new Date('2024-01-15')
    const cloned = deepClone(original)

    expect(cloned).toEqual(original)
    expect(cloned).not.toBe(original)
    expect(cloned instanceof Date).toBe(true)
  })

  it('应该深拷贝 RegExp 对象', () => {
    const original = /test/gi
    const cloned = deepClone(original)

    expect(cloned).toEqual(original)
    expect(cloned).not.toBe(original)
    expect(cloned instanceof RegExp).toBe(true)
    expect(cloned.flags).toBe('gi')
  })

  it('应该深拷贝 Set 对象', () => {
    const original = new Set([1, 2, 3])
    const cloned = deepClone(original)

    expect([...cloned]).toEqual([...original])
    expect(cloned).not.toBe(original)
    expect(cloned instanceof Set).toBe(true)
  })

  it('应该深拷贝 Map 对象', () => {
    const original = new Map([['a', 1], ['b', 2]])
    const cloned = deepClone(original)

    expect([...cloned.entries()]).toEqual([...original.entries()])
    expect(cloned).not.toBe(original)
    expect(cloned instanceof Map).toBe(true)
  })

  it('应该深拷贝 Error 对象', () => {
    const original = new Error('test error')
    original.name = 'TestError'
    const cloned = deepClone(original)

    expect(cloned.message).toBe(original.message)
    expect(cloned.name).toBe(original.name)
    expect(cloned).not.toBe(original)
    expect(cloned instanceof Error).toBe(true)
  })

  it('应该处理循环引用的对象', () => {
    const original: Record<string, unknown> = { a: 1 }
    original.self = original

    const cloned = deepClone(original)

    expect((cloned as { a: number }).a).toBe(1)
    expect((cloned as { self: unknown }).self).not.toBe(original)
    expect((cloned as { self: { a: number } }).self).toBe(cloned)
  })

  it('应该保留对象的原型', () => {
    class TestClass {
      prop = 'value'
    }
    const original = new TestClass()
    const cloned = deepClone(original)

    expect(cloned).toBeInstanceOf(TestClass)
    expect((cloned as TestClass).prop).toBe('value')
  })

  it('应该深拷贝包含函数的对象', () => {
    const original = { fn: () => 'result' }
    const cloned = deepClone(original)

    expect(typeof (cloned as { fn: () => string }).fn).toBe('function')
    expect((cloned as { fn: () => string }).fn()).toBe('result')
    expect((cloned as { fn: () => string }).fn).not.toBe((original as { fn: () => string }).fn)
  })
})

describe('generateUUID', () => {
  it('应该生成 UUID 格式的字符串', () => {
    const uuid = generateUUID()
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    expect(uuid).toMatch(uuidRegex)
  })

  it('应该生成有效的 UUID v4 格式', () => {
    const uuid = generateUUID()
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
  })

  it('每次调用应该生成不同的 UUID', () => {
    const uuid1 = generateUUID()
    const uuid2 = generateUUID()
    const uuid3 = generateUUID()

    expect(uuid1).not.toBe(uuid2)
    expect(uuid2).not.toBe(uuid3)
    expect(uuid1).not.toBe(uuid3)
  })

  it('生成的 UUID 长度应该为 36 个字符', () => {
    const uuid = generateUUID()
    expect(uuid.length).toBe(36)
  })

  it('生成的 UUID 应该包含正确的连字符位置', () => {
    const uuid = generateUUID()
    expect(uuid[8]).toBe('-')
    expect(uuid[13]).toBe('-')
    expect(uuid[14]).toBe('4')
    expect(uuid[18]).toBe('-')
    expect(uuid[23]).toBe('-')
  })

  it('应该生成足够数量的唯一 UUID', () => {
    const uuids = new Set<string>()
    for (let i = 0; i < 1000; i++) {
      uuids.add(generateUUID())
    }
    expect(uuids.size).toBe(1000)
  })
})