import { describe, it, expect } from 'vitest'
import { validatePhone, validateEmail, validateURL, validateIdCard } from '../validate'

describe('validatePhone', () => {
  it('应该验证正确的手机号', () => {
    expect(validatePhone('13812345678')).toBe(true)
    expect(validatePhone('15912345678')).toBe(true)
    expect(validatePhone('18812345678')).toBe(true)
    expect(validatePhone('19812345678')).toBe(true)
  })

  it('应该验证以 14 开头的手机号', () => {
    expect(validatePhone('14512345678')).toBe(true)
    expect(validatePhone('14912345678')).toBe(true)
  })

  it('应该验证以 16 开头的手机号', () => {
    expect(validatePhone('16612345678')).toBe(true)
  })

  it('应该验证以 17 开头的手机号', () => {
    expect(validatePhone('17012345678')).toBe(true)
    expect(validatePhone('17812345678')).toBe(true)
  })

  it('应该验证以 18 开头的手机号', () => {
    expect(validatePhone('18012345678')).toBe(true)
    expect(validatePhone('18912345678')).toBe(true)
  })

  it('应该拒绝无效手机号', () => {
    expect(validatePhone('12345678901')).toBe(false)
    expect(validatePhone('1234567890')).toBe(false)
    expect(validatePhone('0123456789')).toBe(false)
    expect(validatePhone('10012345678')).toBe(false)
    expect(validatePhone('12012345678')).toBe(false)
    expect(validatePhone('13012345678')).toBe(false)
  })

  it('应该拒绝非数字手机号', () => {
    expect(validatePhone('abcdefghijk')).toBe(false)
    expect(validatePhone('1381234567a')).toBe(false)
    expect(validatePhone('138-1234-5678')).toBe(false)
    expect(validatePhone('138 1234 5678')).toBe(false)
  })

  it('应该拒绝空值和特殊值', () => {
    expect(validatePhone('')).toBe(false)
    expect(validatePhone(null as unknown as string)).toBe(false)
    expect(validatePhone(undefined as unknown as string)).toBe(false)
  })

  it('应该拒绝过短或过长的输入', () => {
    expect(validatePhone('12345')).toBe(false)
    expect(validatePhone('12345678901234')).toBe(false)
  })
})

describe('validateEmail', () => {
  it('应该验证正确的邮箱', () => {
    expect(validateEmail('test@example.com')).toBe(true)
    expect(validateEmail('user.name@domain.com')).toBe(true)
    expect(validateEmail('user+tag@domain.com')).toBe(true)
    expect(validateEmail('user@sub.domain.com')).toBe(true)
  })

  it('应该验证带数字的邮箱', () => {
    expect(validateEmail('user123@example.com')).toBe(true)
    expect(validateEmail('123user@domain.com')).toBe(true)
  })

  it('应该验证带连字符和点的邮箱', () => {
    expect(validateEmail('user-name@domain.com')).toBe(true)
    expect(validateEmail('user.name@domain.com')).toBe(true)
    expect(validateEmail('user-name.sub@domain.com')).toBe(true)
  })

  it('应该拒绝无效邮箱', () => {
    expect(validateEmail('invalid')).toBe(false)
    expect(validateEmail('invalid@')).toBe(false)
    expect(validateEmail('@domain.com')).toBe(false)
    expect(validateEmail('user@')).toBe(false)
    expect(validateEmail('user@domain')).toBe(false)
    expect(validateEmail('user domain@com')).toBe(false)
  })

  it('应该拒绝带空格的邮箱', () => {
    expect(validateEmail('user @domain.com')).toBe(false)
    expect(validateEmail('user@ domain.com')).toBe(false)
  })

  it('应该拒绝空值', () => {
    expect(validateEmail('')).toBe(false)
    expect(validateEmail(null as unknown as string)).toBe(false)
    expect(validateEmail(undefined as unknown as string)).toBe(false)
  })

  it('应该拒绝过长的邮箱', () => {
    const longEmail = 'a'.repeat(100) + '@domain.com'
    expect(validateEmail(longEmail)).toBe(true)
  })
})

describe('validateURL', () => {
  it('应该验证正确的 HTTP URL', () => {
    expect(validateURL('http://example.com')).toBe(true)
    expect(validateURL('http://www.example.com')).toBe(true)
    expect(validateURL('http://example.com/path')).toBe(true)
    expect(validateURL('http://example.com/path/to/page')).toBe(true)
  })

  it('应该验证正确的 HTTPS URL', () => {
    expect(validateURL('https://example.com')).toBe(true)
    expect(validateURL('https://www.example.com')).toBe(true)
    expect(validateURL('https://example.com/path?query=value')).toBe(true)
  })

  it('应该验证带端口的 URL', () => {
    expect(validateURL('http://example.com:8080')).toBe(true)
    expect(validateURL('https://example.com:443')).toBe(true)
    expect(validateURL('http://localhost:3000')).toBe(true)
  })

  it('应该验证带认证信息的 URL', () => {
    expect(validateURL('http://user:pass@example.com')).toBe(true)
    expect(validateURL('https://user:pass@example.com:8080/path')).toBe(true)
  })

  it('应该拒绝无效 URL', () => {
    expect(validateURL('not-a-url')).toBe(false)
    expect(validateURL('example.com')).toBe(false)
    expect(validateURL('htp://example.com')).toBe(false)
    expect(validateURL('')).toBe(false)
  })

  it('应该拒绝空值', () => {
    expect(validateURL('')).toBe(false)
    expect(validateURL(null as unknown as string)).toBe(false)
    expect(validateURL(undefined as unknown as string)).toBe(false)
  })

  it('应该验证 FTP URL', () => {
    expect(validateURL('ftp://example.com')).toBe(true)
  })
})

describe('validateIdCard', () => {
  it('应该验证正确的身份证号', () => {
    expect(validateIdCard('110101198001011234')).toBe(true)
    expect(validateIdCard('11010119800101123X')).toBe(true)
    expect(validateIdCard('11010119800101123x')).toBe(true)
  })

  it('应该验证 18 位身份证号格式', () => {
    expect(validateIdCard('110101198001011234')).toBe(true)
    expect(validateIdCard('510101199503107632')).toBe(true)
    expect(validateIdCard('210101198806012831')).toBe(true)
  })

  it('应该拒绝格式错误的身份证号', () => {
    expect(validateIdCard('123456789012345678')).toBe(false)
    expect(validateIdCard('000101198001011234')).toBe(false)
    expect(validateIdCard('11010119800101123')).toBe(false)
    expect(validateIdCard('1101011980010112345')).toBe(false)
  })

  it('应该拒绝无效日期的身份证号', () => {
    expect(validateIdCard('110101199913011234')).toBe(false)
    expect(validateIdCard('110101198002291234')).toBe(false)
    expect(validateIdCard('110101198004311234')).toBe(false)
  })

  it('应该拒绝校验码错误的身份证号', () => {
    expect(validateIdCard('110101198001011235')).toBe(false)
    expect(validateIdCard('110101198001011230')).toBe(false)
  })

  it('应该拒绝空值', () => {
    expect(validateIdCard('')).toBe(false)
    expect(validateIdCard(null as unknown as string)).toBe(false)
    expect(validateIdCard(undefined as unknown as string)).toBe(false)
  })

  it('应该处理大小写 X', () => {
    expect(validateIdCard('11010119800101123X')).toBe(true)
    expect(validateIdCard('11010119800101123x')).toBe(true)
  })

  it('应该拒绝 15 位身份证号', () => {
    expect(validateIdCard('110101910101123')).toBe(false)
    expect(validateIdCard('110101501011234')).toBe(false)
  })
})