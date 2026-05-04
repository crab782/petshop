export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  return function (this: unknown, ...args: Parameters<T>) {
    const context = this
    if (timeoutId !== null) {
      clearTimeout(timeoutId)
    }

    timeoutId = setTimeout(() => {
      func.apply(context, args)
      timeoutId = null
    }, wait)
  }
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false
  let lastArgs: Parameters<T> | null = null
  let lastContext: unknown = null

  return function (this: unknown, ...args: Parameters<T>) {
    const context = this
    if (!inThrottle) {
      func.apply(context, args)
      inThrottle = true
      setTimeout(() => {
        inThrottle = false
        if (lastArgs !== null) {
          func.apply(lastContext, lastArgs)
          lastArgs = null
        }
      }, limit)
    } else {
      lastArgs = args
      lastContext = context
    }
  }
}

export function deepClone<T>(obj: T, visited: WeakMap<object, unknown> = new WeakMap()): T {
  if (obj === null || typeof obj !== 'object') {
    return obj
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime()) as T
  }

  if (obj instanceof RegExp) {
    return new RegExp(obj.source, obj.flags) as T
  }

  if (typeof obj === 'function') {
    return obj
  }

  if (visited.has(obj as object)) {
    return obj as T
  }
  visited.set(obj as object, true)

  if (obj instanceof Set) {
    const clonedSet = new Set()
    obj.forEach((value) => {
      clonedSet.add(deepClone(value, visited))
    })
    return clonedSet as unknown as T
  }

  if (obj instanceof Map) {
    const clonedMap = new Map()
    obj.forEach((value, key) => {
      clonedMap.set(deepClone(key, visited), deepClone(value, visited))
    })
    return clonedMap as unknown as T
  }

  if (obj instanceof Error) {
    const clonedError = new Error(obj.message)
    clonedError.name = obj.name
    clonedError.stack = obj.stack
    return clonedError as unknown as T
  }

  if (Array.isArray(obj)) {
    const clonedArr: unknown[] = []
    for (let i = 0; i < obj.length; i++) {
      clonedArr[i] = deepClone(obj[i], visited)
    }
    return clonedArr as unknown as T
  }

  if (typeof obj === 'object' && obj !== null) {
    const proto = Object.getPrototypeOf(obj)
    const clonedObj = Object.create(proto)
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        clonedObj[key] = deepClone((obj as Record<string, unknown>)[key], visited)
      }
    }
    return clonedObj as T
  }

  return obj
}

export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}