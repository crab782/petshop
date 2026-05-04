import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useSearch } from '../useSearch'

describe('useSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('初始状态', () => {
    it('应该正确初始化搜索状态', () => {
      const { keyword, filters, debouncedKeyword } = useSearch()

      expect(keyword.value).toBe('')
      expect(filters.value).toEqual({})
      expect(debouncedKeyword.value).toBe('')
    })
  })

  describe('setKeyword', () => {
    it('应该设置关键词', () => {
      const { keyword, setKeyword } = useSearch()

      setKeyword('test')

      expect(keyword.value).toBe('test')
    })

    it('应该覆盖之前的关键词', () => {
      const { keyword, setKeyword } = useSearch()

      setKeyword('first')
      setKeyword('second')

      expect(keyword.value).toBe('second')
    })

    it('应该支持设置空字符串', () => {
      const { keyword, setKeyword } = useSearch()

      setKeyword('test')
      setKeyword('')

      expect(keyword.value).toBe('')
    })
  })

  describe('搜索防抖', () => {
    it('应该延迟更新 debouncedKeyword', async () => {
      vi.useRealTimers()
      const { keyword, debouncedKeyword, setKeyword } = useSearch(300)

      setKeyword('test')

      expect(debouncedKeyword.value).toBe('')

      await new Promise(resolve => setTimeout(resolve, 350))

      expect(debouncedKeyword.value).toBe('test')
    })

    it('防抖延迟期间应该重置计时器', async () => {
      vi.useRealTimers()
      const { debouncedKeyword, setKeyword } = useSearch(300)

      setKeyword('first')
      await new Promise(resolve => setTimeout(resolve, 100))
      setKeyword('second')
      await new Promise(resolve => setTimeout(resolve, 100))

      expect(debouncedKeyword.value).toBe('')

      await new Promise(resolve => setTimeout(resolve, 200))

      expect(debouncedKeyword.value).toBe('second')
    })

    it('应该在最后一个输入后才更新 debouncedKeyword', async () => {
      vi.useRealTimers()
      const { debouncedKeyword, setKeyword } = useSearch(300)

      setKeyword('a')
      await new Promise(resolve => setTimeout(resolve, 50))
      setKeyword('ab')
      await new Promise(resolve => setTimeout(resolve, 50))
      setKeyword('abc')
      await new Promise(resolve => setTimeout(resolve, 50))

      expect(debouncedKeyword.value).toBe('')

      await new Promise(resolve => setTimeout(resolve, 300))

      expect(debouncedKeyword.value).toBe('abc')
    })

    it('应该使用自定义防抖时间', async () => {
      vi.useRealTimers()
      const { debouncedKeyword, setKeyword } = useSearch(500)

      setKeyword('test')

      await new Promise(resolve => setTimeout(resolve, 300))
      expect(debouncedKeyword.value).toBe('')

      await new Promise(resolve => setTimeout(resolve, 200))
      expect(debouncedKeyword.value).toBe('test')
    })

    it('防抖时间为 0 时应该立即更新', async () => {
      vi.useRealTimers()
      const { debouncedKeyword, setKeyword } = useSearch(0)

      setKeyword('test')
      await new Promise(resolve => setTimeout(resolve, 10))

      expect(debouncedKeyword.value).toBe('test')
    })
  })

  describe('setFilter', () => {
    it('应该设置筛选器', () => {
      const { filters, setFilter } = useSearch()

      setFilter('category', 'food')

      expect(filters.value).toEqual({ category: 'food' })
    })

    it('应该添加多个筛选器', () => {
      const { filters, setFilter } = useSearch()

      setFilter('category', 'food')
      setFilter('price', 'expensive')

      expect(filters.value).toEqual({ category: 'food', price: 'expensive' })
    })

    it('应该覆盖已存在的筛选器', () => {
      const { filters, setFilter } = useSearch()

      setFilter('category', 'food')
      setFilter('category', 'toy')

      expect(filters.value.category).toBe('toy')
    })

    it('应该支持各种类型的值', () => {
      const { filters, setFilter } = useSearch()

      setFilter('number', 123)
      setFilter('boolean', true)
      setFilter('array', [1, 2, 3])
      setFilter('object', { key: 'value' })

      expect(filters.value.number).toBe(123)
      expect(filters.value.boolean).toBe(true)
      expect(filters.value.array).toEqual([1, 2, 3])
      expect(filters.value.object).toEqual({ key: 'value' })
    })

    it('应该支持 null 和 undefined', () => {
      const { filters, setFilter } = useSearch()

      setFilter('null', null)
      setFilter('undefined', undefined)

      expect(filters.value.null).toBeNull()
      expect(filters.value.undefined).toBeUndefined()
    })
  })

  describe('removeFilter', () => {
    it('应该移除指定的筛选器', () => {
      const { filters, removeFilter } = useSearch()

      filters.value = { category: 'food', price: 'expensive' }
      removeFilter('category')

      expect(filters.value).toEqual({ price: 'expensive' })
    })

    it('移除不存在的筛选器时不应该报错', () => {
      const { filters, removeFilter } = useSearch()

      filters.value = { category: 'food' }

      expect(() => removeFilter('nonexistent')).not.toThrow()
      expect(filters.value).toEqual({ category: 'food' })
    })

    it('移除筛选器后其他筛选器应该保持不变', () => {
      const { filters, removeFilter } = useSearch()

      filters.value = { a: 1, b: 2, c: 3 }
      removeFilter('b')

      expect(filters.value).toEqual({ a: 1, c: 3 })
    })
  })

  describe('clearFilters', () => {
    it('应该清除所有筛选器', () => {
      const { filters, clearFilters } = useSearch()

      filters.value = { category: 'food', price: 'expensive', brand: 'test' }
      clearFilters()

      expect(filters.value).toEqual({})
    })

    it('清除空筛选器时不应该报错', () => {
      const { filters, clearFilters } = useSearch()

      expect(() => clearFilters()).not.toThrow()
      expect(filters.value).toEqual({})
    })
  })

  describe('reset', () => {
    it('应该重置所有搜索状态', async () => {
      vi.useRealTimers()
      const { keyword, filters, debouncedKeyword, reset, setKeyword, setFilter } = useSearch()

      setKeyword('test')
      setFilter('category', 'food')
      await new Promise(resolve => setTimeout(resolve, 350))

      reset()

      expect(keyword.value).toBe('')
      expect(debouncedKeyword.value).toBe('')
      expect(filters.value).toEqual({})
    })

    it('重置时应该清除待处理的防抖定时器', async () => {
      vi.useRealTimers()
      const { debouncedKeyword, setKeyword, reset } = useSearch(300)

      setKeyword('test')
      await new Promise(resolve => setTimeout(resolve, 100))

      reset()

      await new Promise(resolve => setTimeout(resolve, 300))

      expect(debouncedKeyword.value).toBe('')
    })

    it('重置后应该可以正常使用', () => {
      const { keyword, filters, setKeyword, setFilter, reset } = useSearch()

      setKeyword('first')
      setFilter('a', 1)
      reset()

      setKeyword('second')
      setFilter('b', 2)

      expect(keyword.value).toBe('second')
      expect(filters.value).toEqual({ b: 2 })
    })
  })

  describe('多条件搜索', () => {
    it('关键词和筛选器应该同时工作', () => {
      const { keyword, filters, setKeyword, setFilter } = useSearch()

      setKeyword('dog food')
      setFilter('brand', 'Purina')
      setFilter('category', 'pet')

      expect(keyword.value).toBe('dog food')
      expect(filters.value).toEqual({ brand: 'Purina', category: 'pet' })
    })

    it('清空筛选器不应该影响关键词', () => {
      const { keyword, filters, setKeyword, setFilter, clearFilters } = useSearch()

      setKeyword('search term')
      setFilter('category', 'food')
      clearFilters()

      expect(keyword.value).toBe('search term')
      expect(filters.value).toEqual({})
    })

    it('修改关键词不应该影响筛选器', () => {
      const { keyword, filters, setKeyword, setFilter } = useSearch()

      setFilter('category', 'food')
      setKeyword('new search')

      expect(filters.value).toEqual({ category: 'food' })
      expect(keyword.value).toBe('new search')
    })
  })

  describe('边界情况', () => {
    it('应该处理非常长的关键词', () => {
      const { keyword, setKeyword } = useSearch()

      const longString = 'a'.repeat(10000)
      setKeyword(longString)

      expect(keyword.value).toBe(longString)
    })

    it('应该处理特殊字符', () => {
      const { keyword, setKeyword } = useSearch()

      setKeyword('test@#$%^&*()')

      expect(keyword.value).toBe('test@#$%^&*()')
    })

    it('应该处理 Unicode 字符', () => {
      const { keyword, setKeyword } = useSearch()

      setKeyword('中文测试 🌟 éèê')

      expect(keyword.value).toBe('中文测试 🌟 éèê')
    })

    it('应该处理空格和制表符', () => {
      const { keyword, setKeyword } = useSearch()

      setKeyword('  spaces  \t tabs  ')

      expect(keyword.value).toBe('  spaces  \t tabs  ')
    })

    it('快速连续调用应该正确防抖', async () => {
      vi.useRealTimers()
      const { debouncedKeyword, setKeyword } = useSearch(100)

      for (let i = 0; i < 10; i++) {
        setKeyword(`search${i}`)
        await new Promise(resolve => setTimeout(resolve, 50))
      }

      expect(debouncedKeyword.value).toBe('')

      await new Promise(resolve => setTimeout(resolve, 150))

      expect(debouncedKeyword.value).toBe('search9')
    })
  })
})
