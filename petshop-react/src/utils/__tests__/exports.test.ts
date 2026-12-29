import { describe, it, expect, vi } from 'vitest'

const { toastMock } = vi.hoisted(() => ({
  toastMock: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
    message: vi.fn(),
    loading: vi.fn(),
    dismiss: vi.fn(),
  },
}))

vi.mock('sonner', () => ({ toast: toastMock }))

vi.hoisted(() => {
  const createStorage = () => {
    const store = new Map<string, string>()
    return {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => { store.set(key, String(value)) },
      removeItem: (key: string) => { store.delete(key) },
      clear: () => store.clear(),
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      get length() { return store.size },
    }
  }
  Object.defineProperty(globalThis, 'window', { value: globalThis, configurable: true })
  Object.defineProperty(globalThis, 'location', { value: { href: 'http://localhost/' }, configurable: true })
  Object.defineProperty(globalThis, 'document', { value: { title: '', referrer: '' }, configurable: true })
  Object.defineProperty(globalThis, 'localStorage', { value: createStorage(), configurable: true })
  Object.defineProperty(globalThis, 'sessionStorage', { value: createStorage(), configurable: true })
})

import * as utils from '../index'
import * as constants from '../../constants'
import biWebSocketClient from '../bi-websocket'
import { getConfig, setConfig, resetConfig } from '../../tracking/config'
import { validateEvent } from '../../tracking/validator'
import { formatEvent } from '../../tracking/formatter'

describe('迁移后调用方式与导出对齐', () => {
  it('@/utils 桶文件保留既有 api 导出并暴露全部公共工具', () => {
    expect(utils.api).toBeDefined()
    for (const name of [
      'formatDate', 'formatCurrency', 'formatFileSize',
      'validatePhone', 'validateEmail', 'validateURL', 'validateIdCard',
      'calcPrice', 'formatOrderStatus', 'getOrderStatusColor', 'calcDistance',
      'debounce', 'throttle', 'deepClone', 'generateUUID',
      'handleResponse', 'unwrapResponse',
      'getWebSocketService', 'createWebSocketService',
    ]) {
      expect(typeof (utils as Record<string, unknown>)[name]).toBe('function')
    }
  })

  it('handleResponse / unwrapResponse 保持解包语义', async () => {
    expect(await utils.handleResponse(Promise.resolve({ data: { id: 1 } }))).toEqual({ id: 1 })
    expect(utils.unwrapResponse({ data: { id: 2 } })).toEqual({ id: 2 })
    expect(utils.unwrapResponse({ id: 3 })).toEqual({ id: 3 })
  })

  it('ERP 权限常量与默认导出保持原结构', () => {
    expect(constants.ERP_PERMISSIONS.FINANCE.VIEW).toBe('view')
    expect(constants.ALL_ERP_PERMISSION_CODES).toContain('erp:inventory:view')
    expect(constants.ERP_PERMISSION_MODULES).toHaveLength(5)
  })

  it('BI WebSocket 单例与 tracking 配置保持原调用方式', () => {
    expect(typeof biWebSocketClient.connect).toBe('function')
    expect(typeof biWebSocketClient.subscribeMetrics).toBe('function')
    expect(typeof biWebSocketClient.unsubscribeAll).toBe('function')
    expect(biWebSocketClient.isConnected()).toBe(false)

    expect(getConfig().endpoint).toBe('/api/tracking/events')
    setConfig({ debug: true })
    expect(getConfig().debug).toBe(true)
    resetConfig()
    expect(getConfig().debug).toBe(false)

    expect(validateEvent(formatEvent({
      eventName: 'click',
      pageUrl: 'http://localhost/',
      pageTitle: 'test',
      referrer: '',
      deviceType: 'desktop',
      os: 'Linux',
      browser: 'Chrome',
      screenResolution: '1920x1080',
    }))).toBe(true)
  })
})
