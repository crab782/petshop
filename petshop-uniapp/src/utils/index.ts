/**
 * 日期格式化
 * @param date 日期对象、时间戳或日期字符串
 * @param format 格式化模板，默认 'YYYY-MM-DD HH:mm:ss'
 * @returns 格式化后的日期字符串
 * 
 * @example
 * formatDate(new Date(), 'YYYY-MM-DD') // '2024-01-15'
 * formatDate('2024-01-15T10:30:00', 'YYYY/MM/DD HH:mm') // '2024/01/15 10:30'
 */
export function formatDate(date: Date | string | number, format: string = 'YYYY-MM-DD HH:mm:ss'): string {
  const d = new Date(date)
  if (isNaN(d.getTime())) {
    return ''
  }

  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

/**
 * 金额格式化
 * @param amount 金额
 * @param symbol 货币符号，默认 '¥'
 * @param decimals 小数位数，默认 2
 * @returns 格式化后的金额字符串
 * 
 * @example
 * formatMoney(1234.5) // '¥1,234.50'
 * formatMoney(1234.5, '$', 0) // '$1,235'
 */
export function formatMoney(amount: number, symbol: string = '¥', decimals: number = 2): string {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return `${symbol}0.00`
  }

  const fixedStr = amount.toFixed(decimals)
  const [intPart, decPart = ''] = fixedStr.split('.')
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  if (decimals === 0) {
    return `${symbol}${formattedInt}`
  }

  const paddedDec = decPart.padEnd(decimals, '0')
  return `${symbol}${formattedInt}.${paddedDec}`
}

/**
 * 手机号脱敏
 * @param phone 手机号
 * @returns 脱敏后的手机号（138****1234）
 * 
 * @example
 * formatPhone('13812345678') // '138****5678'
 */
export function formatPhone(phone: string): string {
  if (!phone) return ''
  
  const phoneStr = String(phone).trim()
  if (phoneStr.length === 11) {
    return phoneStr.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
  }
  
  return phoneStr
}

/**
 * 验证手机号
 * @param phone 手机号
 * @returns 是否为有效手机号
 * 
 * @example
 * validatePhone('13812345678') // true
 * validatePhone('12345678901') // false
 */
export function validatePhone(phone: string): boolean {
  if (!phone) return false
  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(phone)
}

/**
 * 验证身份证号
 * @param idCard 身份证号
 * @returns 是否为有效身份证号
 * 
 * @example
 * validateIdCard('110101199003077777') // true
 * validateIdCard('11010119900307777X') // true
 */
export function validateIdCard(idCard: string): boolean {
  if (!idCard) return false

  const idCardRegex = /^[1-9]\d{5}(19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/
  if (!idCardRegex.test(idCard)) {
    return false
  }

  const year = parseInt(idCard.substring(6, 10))
  const month = parseInt(idCard.substring(10, 12))
  const day = parseInt(idCard.substring(12, 14))
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false
  }
  if (month === 2 && day > 29) return false
  if ([4, 6, 9, 11].includes(month) && day > 30) return false

  const lastChar = idCard[17].toUpperCase()
  if (!/[0-9X]/.test(lastChar)) {
    return false
  }

  return true
}

/**
 * 验证邮箱
 * @param email 邮箱地址
 * @returns 是否为有效邮箱
 * 
 * @example
 * validateEmail('test@example.com') // true
 */
export function validateEmail(email: string): boolean {
  if (!email) return false
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  return emailRegex.test(email)
}

/**
 * 防抖函数
 * @param fn 需要防抖的函数
 * @param delay 延迟时间（毫秒），默认 300ms
 * @returns 防抖后的函数
 * 
 * @example
 * const debouncedSearch = debounce((value) => { search(value) }, 500)
 * input.addEventListener('input', (e) => debouncedSearch(e.target.value))
 */
export function debounce<T extends (...args: any[]) => any>(fn: T, delay: number = 300): T {
  let timer: ReturnType<typeof setTimeout> | null = null
  
  return function (this: any, ...args: Parameters<T>) {
    if (timer) {
      clearTimeout(timer)
    }
    
    timer = setTimeout(() => {
      fn.apply(this, args)
      timer = null
    }, delay)
  } as T
}

/**
 * 节流函数
 * @param fn 需要节流的函数
 * @param delay 延迟时间（毫秒），默认 300ms
 * @returns 节流后的函数
 * 
 * @example
 * const throttledScroll = throttle(() => { handleScroll() }, 200)
 * window.addEventListener('scroll', throttledScroll)
 */
export function throttle<T extends (...args: any[]) => any>(fn: T, delay: number = 300): T {
  let lastTime = 0
  let timer: ReturnType<typeof setTimeout> | null = null
  
  return function (this: any, ...args: Parameters<T>) {
    const now = Date.now()
    const remaining = delay - (now - lastTime)
    
    if (remaining <= 0) {
      if (timer) {
        clearTimeout(timer)
        timer = null
      }
      lastTime = now
      fn.apply(this, args)
    } else if (!timer) {
      timer = setTimeout(() => {
        lastTime = Date.now()
        timer = null
        fn.apply(this, args)
      }, remaining)
    }
  } as T
}

/**
 * 深拷贝
 * @param obj 需要拷贝的对象
 * @returns 拷贝后的对象
 * 
 * @example
 * const original = { a: 1, b: { c: 2 } }
 * const cloned = deepClone(original)
 * cloned.b.c = 3
 * console.log(original.b.c) // 2
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime()) as any
  }

  if (obj instanceof Array) {
    return obj.map(item => deepClone(item)) as any
  }

  if (obj instanceof Object) {
    const clonedObj = {} as T
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        (clonedObj as any)[key] = deepClone((obj as any)[key])
      }
    }
    return clonedObj
  }

  return obj
}

/**
 * 生成随机 ID
 * @param length ID 长度，默认 16
 * @returns 随机字符串
 * 
 * @example
 * generateRandomId() // 'a1b2c3d4e5f6g7h8'
 */
export function generateRandomId(length: number = 16): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * 睡眠函数（Promise 版本）
 * @param ms 毫秒数
 * @returns Promise
 * 
 * @example
 * await sleep(1000)
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * 获取 URL 参数
 * @param name 参数名
 * @param url URL 地址（可选，默认当前页面 URL）
 * @returns 参数值
 * 
 * @example
 * getUrlParam('id', 'https://example.com?page=1&id=123') // '123'
 */
export function getUrlParam(name: string, url?: string): string | null {
  const href = url || window.location.href
  const regex = new RegExp(`[?&]${name}=([^&#]*)`, 'i')
  const match = href.match(regex)
  return match ? decodeURIComponent(match[1]) : null
}

export default {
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
  getUrlParam
}
