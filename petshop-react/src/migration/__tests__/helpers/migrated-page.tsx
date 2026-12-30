// @vitest-environment jsdom
import React from 'react'
import { vi } from 'vitest'

/** 与 generated-pages-smoke 相同口径的后端 mock，供模板 ref 功能测试复用 */
export function setupApiMocks() {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve({ code: 200, data: {}, total: 0 }),
    text: () => Promise.resolve(''),
    blob: () => Promise.resolve(new Blob()),
  })))

  vi.mock('@/api/axios', () => {
    const resolved = () => Promise.resolve({ data: {}, total: 0, code: 200 })
    const instance: Record<string, any> = Object.assign(vi.fn(resolved), {
      get: vi.fn(resolved),
      post: vi.fn(resolved),
      put: vi.fn(resolved),
      delete: vi.fn(resolved),
      patch: vi.fn(resolved),
      request: vi.fn(resolved),
      interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
      defaults: { headers: {} },
    })
    return { axiosInstance: instance, default: instance }
  })

  vi.mock('@/api/request', () => {
    const resolved = () => Promise.resolve({ data: {}, total: 0, code: 200 })
    return {
      default: {
        get: vi.fn(resolved),
        post: vi.fn(resolved),
        put: vi.fn(resolved),
        delete: vi.fn(resolved),
      },
    }
  })

  // jsdom 无 WebSocket，BI 页面 connectWebSocket 需要桩
  vi.stubGlobal('WebSocket', class FakeWebSocket {
    onopen: any = null
    onclose: any = null
    onmessage: any = null
    close() {}
    send() {}
  })
  vi.stubGlobal('localStorage', {
    _store: {} as Record<string, string>,
    getItem(k: string) { return (this as any)._store[k] ?? null },
    setItem(k: string, v: string) { (this as any)._store[k] = v },
    removeItem(k: string) { delete (this as any)._store[k] },
    clear() { (this as any)._store = {} },
  })
}
