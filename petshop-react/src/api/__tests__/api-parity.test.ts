// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { AxiosAdapter, AxiosRequestConfig, AxiosResponse } from 'axios'
import { toast } from 'sonner'
import { setAuthExpiredHandler } from '../../auth'
import { axiosInstance } from '../axios'
import request from '../request'
import { getMerchantOrders, type Order } from '../merchant'
import {
  withdrawApproval,
  publishDocument,
  cancelMeeting,
  cancelTask,
  downloadMaterial,
} from '../oa'
import { joinFlashSale, joinGroupBuying } from '../promotion'
import { getMerchants, getServiceCategories } from '../categoryAccessRule'
import { queryEvents, getEventStats } from '../tracking'
import { createPrivacyConfig, updatePrivacyConfig, deletePrivacyConfig } from '../platform-operations'

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  },
}))

function jsonResponse(config: AxiosRequestConfig, data: unknown, status = 200): AxiosResponse {
  return {
    data,
    status,
    statusText: 'OK',
    headers: {},
    config: config as AxiosResponse['config'],
  }
}

function captureAdapter(responseData: unknown, status = 200) {
  const seen: AxiosRequestConfig[] = []
  const adapter: AxiosAdapter = (config) => {
    seen.push(config)
    const response = jsonResponse(config, responseData, status)
    if (status >= 400) {
      const error = new Error(`Request failed with status code ${status}`) as Error & { response: AxiosResponse }
      error.response = response
      return Promise.reject(error)
    }
    return Promise.resolve(response)
  }
  axiosInstance.defaults.adapter = adapter
  return seen
}

function setPathname(pathname: string) {
  vi.stubGlobal('location', { pathname, search: '', hash: '', href: `http://localhost${pathname}` })
}

describe('Vue ↔ React 请求层一致性', () => {
  const originalAdapter = axiosInstance.defaults.adapter

  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    sessionStorage.clear()
    setPathname('/user/home')
  })

  afterEach(() => {
    axiosInstance.defaults.adapter = originalAdapter
    vi.unstubAllGlobals()
  })

  it('超时与 baseURL 与 Vue request.ts 一致', () => {
    expect(axiosInstance.defaults.timeout).toBe(10000)
    expect(axiosInstance.defaults.baseURL || '').toBe(import.meta.env.VITE_API_BASE_URL || '')
  })

  it('按 /merchant/、/admin/、用户端路径选择对应 token', async () => {
    localStorage.setItem('merchant_token', 'm-token')
    localStorage.setItem('admin_token', 'a-token')
    localStorage.setItem('user_token', 'u-token')

    const seen = captureAdapter({ code: 200, data: { ok: true } })

    setPathname('/merchant/home')
    await request.get('/api/merchant/info')
    expect(seen[0].headers?.Authorization).toBe('Bearer m-token')

    setPathname('/admin/dashboard')
    await request.get('/api/admin/users')
    expect(seen[1].headers?.Authorization).toBe('Bearer a-token')

    setPathname('/user/home')
    await request.get('/api/user/pets')
    expect(seen[2].headers?.Authorization).toBe('Bearer u-token')
  })

  it('仅解包 code=200/0 的 data 字段（与 Vue 响应拦截器一致）', async () => {
    captureAdapter({ code: 200, data: { id: 1 } })
    await expect(request.get('/api/ok')).resolves.toEqual({ id: 1 })

    captureAdapter({ code: 0, data: [1, 2, 3] })
    await expect(request.get('/api/ok0')).resolves.toEqual([1, 2, 3])

    captureAdapter({ code: 200 })
    await expect(request.get('/api/no-data')).resolves.toBeUndefined()
  })

  it('业务错误码 toast 提示并抛出 Error', async () => {
    captureAdapter({ code: 500, message: '业务失败' })
    await expect(request.get('/api/fail')).rejects.toThrow('业务失败')
    expect(toast.error).toHaveBeenCalledWith('业务失败')
  })

  it('无 code 的对象响应按 Vue 基线视为失败', async () => {
    captureAdapter({ unexpected: true })
    await expect(request.get('/api/raw-object')).rejects.toThrow('请求失败')
    expect(toast.error).toHaveBeenCalledWith('请求失败')
  })

  it('HTTP 401 触发认证过期回调并清理三端 token，403/404/500 与 Vue 提示一致', async () => {
    const onAuthExpired = vi.fn()
    setAuthExpiredHandler(onAuthExpired)
    localStorage.setItem('user_token', 'u')
    localStorage.setItem('merchant_token', 'm')
    localStorage.setItem('admin_token', 'a')
    captureAdapter({ message: 'Unauthorized' }, 401)
    await expect(request.get('/api/401')).rejects.toBeDefined()
    expect(onAuthExpired).toHaveBeenCalledWith('user', expect.stringContaining('/user/home'))
    expect(localStorage.getItem('user_token')).toBeNull()
    expect(localStorage.getItem('merchant_token')).toBeNull()
    expect(localStorage.getItem('admin_token')).toBeNull()
    expect(toast.error).toHaveBeenCalledWith('未授权，请重新登录')
    setAuthExpiredHandler(null)

    captureAdapter({}, 403)
    await expect(request.get('/api/403')).rejects.toBeDefined()
    expect(toast.error).toHaveBeenCalledWith('拒绝访问')

    captureAdapter({}, 404)
    await expect(request.get('/api/404')).rejects.toBeDefined()
    expect(toast.error).toHaveBeenCalledWith('请求资源不存在')

    captureAdapter({}, 500)
    await expect(request.get('/api/500')).rejects.toBeDefined()
    expect(toast.error).toHaveBeenCalledWith('服务器错误')
  })

  it('JSON 请求使用 application/json，FormData 不覆盖 multipart Content-Type', async () => {
    const seen = captureAdapter({ code: 200, data: 'ok' })
    await request.post('/api/json', { a: 1 })
    expect(seen[0].headers?.['Content-Type']).toBe('application/json')

    const form = new FormData()
    form.append('file', new Blob(['x']), 'a.txt')
    await request.post('/api/upload', form)
    expect(seen[1].headers?.['Content-Type']).not.toBe('application/json')
  })
})

describe('迁移修复后的 API 定义', () => {
  const originalAdapter = axiosInstance.defaults.adapter

  beforeEach(() => {
    vi.clearAllMocks()
    setPathname('/merchant/home')
  })

  afterEach(() => {
    axiosInstance.defaults.adapter = originalAdapter
    vi.unstubAllGlobals()
  })

  it('getMerchantOrders 使用 Vue 基线 /api/merchant/appointments 且无分页参数', async () => {
    const seen = captureAdapter({ code: 200, data: [] as Order[] })
    await expect(getMerchantOrders()).resolves.toEqual([])
    expect(seen[0].method?.toLowerCase()).toBe('get')
    expect(seen[0].url).toBe('/api/merchant/appointments')
    expect(seen[0].params).toBeUndefined()
  })

  it('OA 撤回/发布/取消/下载接口使用 Vue 与后端一致的 POST 方法', async () => {
    const seen = captureAdapter({ code: 200, data: true })
    await withdrawApproval(1)
    await publishDocument(2)
    await cancelMeeting(3)
    await cancelTask(4)
    await downloadMaterial(5)
    expect(seen.map((c) => [c.method?.toLowerCase(), c.url])).toEqual([
      ['post', '/api/merchant/oa/approvals/1/withdraw'],
      ['post', '/api/merchant/oa/documents/2/publish'],
      ['post', '/api/merchant/oa/meetings/3/cancel'],
      ['post', '/api/merchant/oa/tasks/4/cancel'],
      ['post', '/api/merchant/oa/materials/5/download'],
    ])
    expect(seen[4].responseType).toBeUndefined()
  })

  it('joinFlashSale / joinGroupBuying 同时兼容 Vue 位置参数与对象参数', async () => {
    const seen = captureAdapter({ code: 200, data: { success: true } })
    await joinFlashSale(1, 2, 3)
    await joinGroupBuying(10, 20, 3, 'G1')
    expect(seen[0].url).toBe('/api/promotion/flash-sale/join')
    expect(seen[0].data).toBe(JSON.stringify({ flashId: 1, userId: 2, quantity: 3 }))
    expect(seen[1].url).toBe('/api/promotion/group-buying/join')
    expect(seen[1].data).toBe(JSON.stringify({ groupId: 10, userId: 20, quantity: 3, groupNo: 'G1' }))
  })

  it('categoryAccessRule 兼容导出使用 Vue 原 URL', async () => {
    const seen = captureAdapter({ code: 200, data: [] })
    await getServiceCategories({ page: 1 })
    await getMerchants({ keyword: 'a' })
    expect(seen[0].url).toBe('/admin/service-category/tree')
    expect(seen[0].params).toEqual({ page: 1 })
    expect(seen[1].url).toBe('/admin/merchant')
    expect(seen[1].params).toEqual({ keyword: 'a' })
  })

  it('tracking 兼容导出与 Vue 一致再次解包 response.data', async () => {
    captureAdapter({ code: 200, data: { data: ['event-1'], total: 1 } })
    await expect(queryEvents({ page: 1 })).resolves.toEqual(['event-1'])
    captureAdapter({ code: 200, data: { data: { count: 3 } } })
    await expect(getEventStats({})).resolves.toEqual({ count: 3 })
  })

  it('privacyConfig 恢复为可调用 API 函数', async () => {
    const seen = captureAdapter({ code: 200, data: { id: 1 } })
    expect(typeof createPrivacyConfig).toBe('function')
    expect(typeof updatePrivacyConfig).toBe('function')
    expect(typeof deletePrivacyConfig).toBe('function')
    await createPrivacyConfig({ key: 'privacy' })
    await updatePrivacyConfig(1, { key: 'privacy' })
    await deletePrivacyConfig(1)
    expect(seen.map((c) => c.method?.toLowerCase())).toEqual(['post', 'put', 'delete'])
  })
})
