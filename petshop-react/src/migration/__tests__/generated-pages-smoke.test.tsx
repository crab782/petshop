// @vitest-environment jsdom
import React from 'react'
import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@/router'

vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
  ok: true,
  status: 200,
  json: () => Promise.resolve({ code: 200, data: {} }),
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
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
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

const modules = import.meta.glob('@/migrated/views/**/*.tsx') as Record<string, () => Promise<any>>
const entries = Object.entries(modules).sort(([a], [b]) => a.localeCompare(b))
const sample = entries.filter((_, index) => index % Math.max(1, Math.floor(entries.length / 30)) === 0).slice(0, 30)

describe('全量迁移生成页面渲染冒烟', () => {
  beforeAll(() => {
    expect(entries.length).toBe(586)
  })

  it(`抽样 ${sample.length} 个生成页面均可渲染出内容`, async () => {
    const failures: string[] = []
    for (const [path, load] of sample) {
      try {
        const mod = await load()
        const Component = mod.default
        if (typeof Component !== 'function') {
          failures.push(`${path}: 无默认 React 组件`)
          continue
        }
        const { container } = render(
          <MemoryRouter>
            <Component />
          </MemoryRouter>
        )
        if (!container.innerHTML.trim()) failures.push(`${path}: 渲染结果为空`)
        cleanup()
      } catch (error) {
        const err = error as Error
        const frame = (err.stack || '').split('\n').find((l) => l.includes('src/migrated/')) || ''
        failures.push(`${path}: ${err.message.split('\n')[0]} ${frame.trim()}`)
        cleanup()
      }
    }
    expect(failures).toEqual([])
  }, 60000)
})
