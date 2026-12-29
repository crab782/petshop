// @vitest-environment jsdom
import React from 'react'
import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'

const mocks = vi.hoisted(() => {
  const store = new Map<string, string>()
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => { store.set(key, String(value)) },
      removeItem: (key: string) => { store.delete(key) },
    },
    configurable: true,
  })
  return {
  start: vi.fn(),
  stop: vi.fn(),
  send: vi.fn(),
  flush: vi.fn(),
  getAll: vi.fn().mockResolvedValue([]),
  remove: vi.fn().mockResolvedValue(undefined),
  save: vi.fn().mockResolvedValue(undefined),
  sendEvents: vi.fn().mockResolvedValue(undefined),
  }
})

vi.mock('@/tracking/collectors/InteractionCollector', () => ({
  InteractionCollector: vi.fn(function () { return { start: mocks.start, stop: mocks.stop } })
}))
vi.mock('@/tracking/collectors/PageViewCollector', () => ({
  PageViewCollector: vi.fn(function () { return { start: mocks.start, stop: mocks.stop } })
}))
vi.mock('@/tracking/collectors/ErrorCollector', () => ({
  ErrorCollector: vi.fn(function () { return { start: mocks.start, stop: mocks.stop } })
}))
vi.mock('@/tracking/collectors/PerformanceCollector', () => ({
  PerformanceCollector: vi.fn(function () { return { start: mocks.start, stop: mocks.stop } })
}))
vi.mock('@/tracking/sender/EventSender', () => ({
  EventSender: vi.fn(function () { return { send: mocks.send, flush: mocks.flush } })
}))
vi.mock('@/tracking/storage/OfflineStorage', () => ({
  OfflineStorage: vi.fn(function () {
    return { getAll: mocks.getAll, remove: mocks.remove, save: mocks.save }
  })
}))
vi.mock('@/api/tracking', () => ({ sendEvents: mocks.sendEvents }))

import { useTracking } from '../useTracking'

describe('useTracking 生命周期迁移', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('挂载时初始化采集器，卸载时 flush 并停止采集器', () => {
    const { result, unmount } = renderHook(() => useTracking())

    expect(result.current.isInitialized).toBe(true)
    expect(mocks.start).toHaveBeenCalledTimes(4)

    act(() => {
      result.current.setUserId(42)
      result.current.setCustomProperties([{ key: 'source', value: 'test', type: 'string' }])
      result.current.track('click')
      result.current.trackPageView('/home', '首页')
    })

    expect(mocks.send).toHaveBeenCalledTimes(2)
    expect(mocks.send.mock.calls[0][0].userId).toBe(42)
    expect(mocks.send.mock.calls[0][0].properties).toEqual(
      expect.arrayContaining([{ key: 'source', value: 'test', type: 'string' }])
    )

    unmount()
    expect(mocks.flush).toHaveBeenCalledTimes(1)
    expect(mocks.stop).toHaveBeenCalledTimes(4)
  })

  it('destroy 可手动停止采集器并再次 init', () => {
    const { result } = renderHook(() => useTracking())

    act(() => { result.current.destroy() })
    expect(result.current.isInitialized).toBe(false)
    expect(mocks.stop).toHaveBeenCalledTimes(4)

    act(() => { result.current.init() })
    expect(result.current.isInitialized).toBe(true)
    expect(mocks.start).toHaveBeenCalledTimes(8)
  })
})
