import { describe, it, expect, vi } from 'vitest'
import {
  formatDate,
  formatMoney,
  formatPhone,
  validatePhone,
  validateIdCard,
  validateEmail,
  debounce,
  throttle,
  deepClone,
  generateRandomId,
  sleep,
} from '@/utils/index'

describe('utils.ts', () => {
  describe('formatDate', () => {
    it('should format date object', () => {
      const date = new Date('2024-01-15T10:30:00')
      const result = formatDate(date, 'YYYY-MM-DD')
      expect(result).toBe('2024-01-15')
    })

    it('should format timestamp', () => {
      const timestamp = 1705315800000
      const result = formatDate(timestamp, 'YYYY-MM-DD')
      expect(result).toBe('2024-01-15')
    })

    it('should format date string', () => {
      const result = formatDate('2024-01-15T10:30:00', 'YYYY/MM/DD HH:mm')
      expect(result).toBe('2024/01/15 10:30')
    })

    it('should return empty string for invalid date', () => {
      const result = formatDate('invalid', 'YYYY-MM-DD')
      expect(result).toBe('')
    })

    it('should use default format', () => {
      const date = new Date('2024-01-15T10:30:45')
      const result = formatDate(date)
      expect(result).toBe('2024-01-15 10:30:45')
    })
  })

  describe('formatMoney', () => {
    it('should format money with default symbol and decimals', () => {
      const result = formatMoney(1234.5)
      expect(result).toBe('¥1,234.50')
    })

    it('should format money with custom symbol', () => {
      const result = formatMoney(1234.5, '$')
      expect(result).toBe('$1,234.50')
    })

    it('should format money with custom decimals', () => {
      const result = formatMoney(1234.5, '¥', 3)
      expect(result).toBe('¥1,234.500')
    })

    it('should format money with 0 decimals', () => {
      const result = formatMoney(1234.5, '¥', 0)
      expect(result).toBe('¥1,235')
    })

    it('should handle invalid amount', () => {
      expect(formatMoney(NaN)).toBe('¥0.00')
      expect(formatMoney(null as any)).toBe('¥0.00')
      expect(formatMoney(undefined as any)).toBe('¥0.00')
    })

    it('should format large numbers', () => {
      const result = formatMoney(1234567.89)
      expect(result).toBe('¥1,234,567.89')
    })
  })

  describe('formatPhone', () => {
    it('should format valid phone number', () => {
      const result = formatPhone('13812345678')
      expect(result).toBe('138****5678')
    })

    it('should handle empty string', () => {
      expect(formatPhone('')).toBe('')
    })

    it('should handle phone number with spaces', () => {
      const result = formatPhone(' 13812345678 ')
      expect(result).toBe('138****5678')
    })

    it('should return original for invalid length', () => {
      const result = formatPhone('1381234')
      expect(result).toBe('1381234')
    })
  })

  describe('validatePhone', () => {
    it('should validate valid phone number', () => {
      expect(validatePhone('13812345678')).toBe(true)
      expect(validatePhone('19812345678')).toBe(true)
    })

    it('should validate invalid phone number', () => {
      expect(validatePhone('12345678901')).toBe(false)
      expect(validatePhone('1381234567')).toBe(false)
      expect(validatePhone('')).toBe(false)
    })
  })

  describe('validateIdCard', () => {
    it('should validate valid ID card', () => {
      expect(validateIdCard('110101199003077777')).toBe(true)
      expect(validateIdCard('11010119900307777X')).toBe(true)
    })

    it('should validate invalid ID card', () => {
      expect(validateIdCard('')).toBe(false)
      expect(validateIdCard('123456789012345678')).toBe(false)
      expect(validateIdCard('110101199013077777')).toBe(false)
      expect(validateIdCard('110101199002307777')).toBe(false)
    })
  })

  describe('validateEmail', () => {
    it('should validate valid email', () => {
      expect(validateEmail('test@example.com')).toBe(true)
      expect(validateEmail('user.name@domain.co.uk')).toBe(true)
    })

    it('should validate invalid email', () => {
      expect(validateEmail('')).toBe(false)
      expect(validateEmail('invalid')).toBe(false)
      expect(validateEmail('test@')).toBe(false)
      expect(validateEmail('@example.com')).toBe(false)
    })
  })

  describe('debounce', () => {
    it('should debounce function calls', () => {
      vi.useFakeTimers()
      const fn = vi.fn()
      const debouncedFn = debounce(fn, 100)

      debouncedFn()
      debouncedFn()
      debouncedFn()

      expect(fn).not.toHaveBeenCalled()

      vi.advanceTimersByTime(100)
      expect(fn).toHaveBeenCalledTimes(1)

      vi.useRealTimers()
    })

    it('should use default delay', () => {
      vi.useFakeTimers()
      const fn = vi.fn()
      const debouncedFn = debounce(fn)

      debouncedFn()
      vi.advanceTimersByTime(299)
      expect(fn).not.toHaveBeenCalled()

      vi.advanceTimersByTime(1)
      expect(fn).toHaveBeenCalledTimes(1)

      vi.useRealTimers()
    })
  })

  describe('throttle', () => {
    it('should throttle function calls', () => {
      vi.useFakeTimers()
      const fn = vi.fn()
      const throttledFn = throttle(fn, 100)

      throttledFn()
      throttledFn()
      throttledFn()

      expect(fn).toHaveBeenCalledTimes(1)

      vi.advanceTimersByTime(100)
      throttledFn()
      expect(fn).toHaveBeenCalledTimes(2)

      vi.useRealTimers()
    })

    it('should use default delay', () => {
      vi.useFakeTimers()
      const fn = vi.fn()
      const throttledFn = throttle(fn)

      throttledFn()
      throttledFn()
      expect(fn).toHaveBeenCalledTimes(1)

      vi.advanceTimersByTime(300)
      throttledFn()
      expect(fn).toHaveBeenCalledTimes(2)

      vi.useRealTimers()
    })
  })

  describe('deepClone', () => {
    it('should clone primitive types', () => {
      expect(deepClone(5)).toBe(5)
      expect(deepClone('test')).toBe('test')
      expect(deepClone(null)).toBe(null)
      expect(deepClone(undefined)).toBe(undefined)
    })

    it('should clone array', () => {
      const arr = [1, 2, [3, 4]]
      const cloned = deepClone(arr)
      expect(cloned).toEqual(arr)
      expect(cloned).not.toBe(arr)
      expect(cloned[2]).not.toBe(arr[2])
    })

    it('should clone object', () => {
      const obj = { a: 1, b: { c: 2 } }
      const cloned = deepClone(obj)
      expect(cloned).toEqual(obj)
      expect(cloned).not.toBe(obj)
      expect(cloned.b).not.toBe(obj.b)
    })

    it('should clone Date', () => {
      const date = new Date('2024-01-15')
      const cloned = deepClone(date)
      expect(cloned).toEqual(date)
      expect(cloned).not.toBe(date)
    })
  })

  describe('generateRandomId', () => {
    it('should generate random ID with default length', () => {
      const id = generateRandomId()
      expect(id).toHaveLength(16)
      expect(/^[a-zA-Z0-9]+$/.test(id)).toBe(true)
    })

    it('should generate random ID with custom length', () => {
      const id = generateRandomId(32)
      expect(id).toHaveLength(32)
    })
  })

  describe('sleep', () => {
    it('should resolve after specified time', async () => {
      vi.useFakeTimers()
      const promise = sleep(100)
      
      vi.advanceTimersByTime(100)
      await expect(promise).resolves.toBeUndefined()
      
      vi.useRealTimers()
    })
  })
})
