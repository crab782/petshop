import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useToast } from '../useToast'

const clearToasts = () => {
  const toastModule = vi.mocked(useToast)
}

describe('useToast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  describe('初始状态', () => {
    it('应该返回 toasts 数组', () => {
      const { toasts } = useToast()

      expect(Array.isArray(toasts.value)).toBe(true)
    })

    it('应该返回所有 toast 方法', () => {
      const { success, error, warning, info } = useToast()

      expect(typeof success).toBe('function')
      expect(typeof error).toBe('function')
      expect(typeof warning).toBe('function')
      expect(typeof info).toBe('function')
    })
  })

  describe('success', () => {
    it('应该添加成功提示', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      useToast().success('Operation successful')

      expect(toasts.value.length).toBe(originalLength + 1)
      const lastToast = toasts.value[toasts.value.length - 1]
      expect(lastToast.type).toBe('success')
      expect(lastToast.message).toBe('Operation successful')
    })

    it('toast 应该包含正确的默认属性', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      useToast().success('Test message')

      const lastToast = toasts.value[toasts.value.length - 1]
      expect(lastToast.message).toBe('Test message')
      expect(lastToast.type).toBe('success')
    })
  })

  describe('error', () => {
    it('应该添加错误提示', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      useToast().error('Something went wrong')

      expect(toasts.value.length).toBe(originalLength + 1)
      const lastToast = toasts.value[toasts.value.length - 1]
      expect(lastToast.type).toBe('error')
      expect(lastToast.message).toBe('Something went wrong')
    })
  })

  describe('warning', () => {
    it('应该添加警告提示', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      useToast().warning('Please be careful')

      expect(toasts.value.length).toBe(originalLength + 1)
      const lastToast = toasts.value[toasts.value.length - 1]
      expect(lastToast.type).toBe('warning')
      expect(lastToast.message).toBe('Please be careful')
    })
  })

  describe('info', () => {
    it('应该添加信息提示', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      useToast().info('Here is some information')

      expect(toasts.value.length).toBe(originalLength + 1)
      const lastToast = toasts.value[toasts.value.length - 1]
      expect(lastToast.type).toBe('info')
      expect(lastToast.message).toBe('Here is some information')
    })
  })

  describe('Toast 自动移除', () => {
    it('应该在默认时间后自动移除 toast', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      useToast().success('Auto remove')

      const addedLength = toasts.value.length - originalLength
      expect(addedLength).toBe(1)

      vi.advanceTimersByTime(3000)

      expect(toasts.value.length).toBe(originalLength)
    })

    it('应该使用默认时间 3000ms', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      useToast().success('Default duration')

      const beforeRemoveLength = toasts.value.length - originalLength
      expect(beforeRemoveLength).toBe(1)

      vi.advanceTimersByTime(2999)
      expect(toasts.value.length - originalLength).toBe(1)

      vi.advanceTimersByTime(1)
      expect(toasts.value.length - originalLength).toBe(0)
    })

    it('多个 toast 应该分别计时并移除', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      useToast().success('First')
      useToast().error('Second')

      expect(toasts.value.length - originalLength).toBe(2)

      vi.advanceTimersByTime(3000)

      expect(toasts.value.length - originalLength).toBe(0)
    })
  })

  describe('边界情况', () => {
    it('应该处理空字符串消息', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      useToast().success('')

      expect(toasts.value.length).toBe(originalLength + 1)
      const lastToast = toasts.value[toasts.value.length - 1]
      expect(lastToast.message).toBe('')
    })

    it('应该处理超长消息', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      const longMessage = 'a'.repeat(10000)
      useToast().success(longMessage)

      expect(toasts.value.length).toBe(originalLength + 1)
      const lastToast = toasts.value[toasts.value.length - 1]
      expect(lastToast.message).toBe(longMessage)
    })

    it('应该处理特殊字符', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      useToast().success('Message with special chars: @#$%^&*()')

      expect(toasts.value.length).toBe(originalLength + 1)
      const lastToast = toasts.value[toasts.value.length - 1]
      expect(lastToast.message).toBe('Message with special chars: @#$%^&*()')
    })

    it('应该处理 Unicode 字符', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      useToast().success('中文提示 🌟 éèê')

      expect(toasts.value.length).toBe(originalLength + 1)
      const lastToast = toasts.value[toasts.value.length - 1]
      expect(lastToast.message).toBe('中文提示 🌟 éèê')
    })

    it('应该处理连续快速调用', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      for (let i = 0; i < 10; i++) {
        useToast().success(`Message ${i}`)
      }

      expect(toasts.value.length - originalLength).toBe(10)
    })

    it('应该处理 HTML 内容', () => {
      const { toasts } = useToast()
      const originalLength = toasts.value.length

      useToast().success('<strong>Bold</strong> and <em>italic</em>')

      expect(toasts.value.length).toBe(originalLength + 1)
      const lastToast = toasts.value[toasts.value.length - 1]
      expect(lastToast.message).toBe('<strong>Bold</strong> and <em>italic</em>')
    })
  })

  describe('toasts 数组共享状态', () => {
    it('不同组件实例应该共享同一个 toasts 数组', () => {
      const toast1 = useToast()
      const toast2 = useToast()
      const originalLength = toast1.toasts.value.length

      toast1.success('Shared toast')

      expect(toast1.toasts.value.length).toBe(originalLength + 1)
      expect(toast2.toasts.value.length).toBe(originalLength + 1)
    })
  })
})
