import { describe, it, expect } from 'vitest'
import { formatDate, formatCurrency, formatFileSize } from '../format'

describe('formatDate', () => {
  it('应该正确格式化日期为 YYYY-MM-DD', () => {
    const date = new Date(2024, 0, 15)
    expect(formatDate(date)).toBe('2024-01-15')
  })

  it('应该正确格式化日期为 YYYY-MM-DD HH:mm:ss', () => {
    const date = new Date(2024, 5, 20, 14, 30, 45)
    expect(formatDate(date, 'YYYY-MM-DD HH:mm:ss')).toBe('2024-06-20 14:30:45')
  })

  it('应该正确格式化日期字符串', () => {
    expect(formatDate('2024-12-25')).toBe('2024-12-25')
  })

  it('应该正确格式化时间戳', () => {
    const timestamp = new Date(2024, 8, 10).getTime()
    expect(formatDate(timestamp)).toBe('2024-09-10')
  })

  it('应该正确处理自定义格式', () => {
    const date = new Date(2024, 2, 8, 9, 5, 3)
    expect(formatDate(date, 'YYYY年MM月DD日')).toBe('2024年03月08日')
    expect(formatDate(date, 'MM/DD/YYYY')).toBe('03/08/2024')
    expect(formatDate(date, 'HH:mm')).toBe('09:05')
  })

  it('应该处理个位数月份和日期的补零', () => {
    const date = new Date(2024, 0, 5, 8, 3, 7)
    expect(formatDate(date)).toBe('2024-01-05')
    expect(formatDate(date, 'YYYY-MM-DD HH:mm:ss')).toBe('2024-01-05 08:03:07')
  })

  it('无效日期应该返回空字符串', () => {
    expect(formatDate('invalid-date')).toBe('')
    expect(formatDate('')).toBe('')
    expect(formatDate('not a date')).toBe('')
  })

  it('应该处理极端日期值', () => {
    const minDate = new Date(-100000000000000)
    const maxDate = new Date(100000000000000)
    expect(formatDate(minDate, 'YYYY')).not.toBe('Invalid Date')
    expect(formatDate(maxDate, 'YYYY')).not.toBe('Invalid Date')
  })
})

describe('formatCurrency', () => {
  it('应该正确格式化人民币金额', () => {
    expect(formatCurrency(100)).toBe('¥100.00')
    expect(formatCurrency(1234.56)).toBe('¥1,234.56')
  })

  it('应该正确处理带小数的金额', () => {
    expect(formatCurrency(99.9)).toBe('¥99.90')
    expect(formatCurrency(0.99)).toBe('¥0.99')
    expect(formatCurrency(0.001)).toBe('¥0.00')
  })

  it('应该正确处理大金额', () => {
    expect(formatCurrency(1000000)).toBe('¥1,000,000.00')
    expect(formatCurrency(1234567890)).toBe('¥1,234,567,890.00')
  })

  it('应该正确处理零', () => {
    expect(formatCurrency(0)).toBe('¥0.00')
  })

  it('应该正确处理不同的货币符号', () => {
    expect(formatCurrency(100, '$')).toBe('$100.00')
    expect(formatCurrency(100, '€')).toBe('€100.00')
    expect(formatCurrency(100, '£')).toBe('£100.00')
  })

  it('应该正确处理不同的精度', () => {
    expect(formatCurrency(100, '¥', 0)).toBe('¥100')
    expect(formatCurrency(100.567, '¥', 1)).toBe('¥100.6')
    expect(formatCurrency(100.564, '¥', 2)).toBe('¥100.56')
    expect(formatCurrency(100.565, '¥', 2)).toBe('¥100.57')
  })

  it('应该处理 NaN 和无效输入', () => {
    expect(formatCurrency(NaN)).toBe('¥0.00')
    expect(formatCurrency(undefined as unknown as number)).toBe('¥0.00')
    expect(formatCurrency(null as unknown as number)).toBe('¥0.00')
  })

  it('应该处理负数', () => {
    expect(formatCurrency(-100)).toBe('¥-100.00')
    expect(formatCurrency(-1234.56)).toBe('¥-1,234.56')
  })

  it('应该处理千分位分隔符', () => {
    expect(formatCurrency(1000)).toBe('¥1,000.00')
    expect(formatCurrency(10000)).toBe('¥10,000.00')
    expect(formatCurrency(100000)).toBe('¥100,000.00')
    expect(formatCurrency(1000000)).toBe('¥1,000,000.00')
  })
})

describe('formatFileSize', () => {
  it('应该正确格式化字节', () => {
    expect(formatFileSize(0)).toBe('0 B')
    expect(formatFileSize(100)).toBe('100 B')
    expect(formatFileSize(1023)).toBe('1023 B')
  })

  it('应该正确格式化千字节', () => {
    expect(formatFileSize(1024)).toBe('1 KB')
    expect(formatFileSize(1536)).toBe('1.5 KB')
    expect(formatFileSize(10240)).toBe('10 KB')
    expect(formatFileSize(102400)).toBe('100 KB')
  })

  it('应该正确格式化兆字节', () => {
    expect(formatFileSize(1048576)).toBe('1 MB')
    expect(formatFileSize(1572864)).toBe('1.5 MB')
    expect(formatFileSize(10485760)).toBe('10 MB')
    expect(formatFileSize(104857600)).toBe('100 MB')
  })

  it('应该正确格式化吉字节', () => {
    expect(formatFileSize(1073741824)).toBe('1 GB')
    expect(formatFileSize(1610612736)).toBe('1.5 GB')
    expect(formatFileSize(10737418240)).toBe('10 GB')
  })

  it('应该正确格式化太字节', () => {
    expect(formatFileSize(1099511627776)).toBe('1 TB')
    expect(formatFileSize(1649267441664)).toBe('1.5 TB')
  })

  it('应该处理不同的精度', () => {
    expect(formatFileSize(1536, 0)).toBe('2 KB')
    expect(formatFileSize(1536, 1)).toBe('1.5 KB')
    expect(formatFileSize(1536, 3)).toBe('1.500 KB')
  })

  it('应该处理边界值', () => {
    expect(formatFileSize(1023)).toBe('1023 B')
    expect(formatFileSize(1024)).toBe('1 KB')
    expect(formatFileSize(1025)).toBe('1 KB')
  })

  it('应该处理负数精度', () => {
    expect(formatFileSize(1536, -1)).toBe('1 KB')
    expect(formatFileSize(2048, -1)).toBe('2 KB')
  })

  it('应该处理极大值', () => {
    expect(formatFileSize(Number.MAX_SAFE_INTEGER)).toContain('YB')
  })

  it('应该处理 NaN', () => {
    expect(formatFileSize(NaN)).toBe('NaN B')
  })
})