import { mount, MountingOptions, VueWrapper, ThisTypedMountingOptions } from '@vue/test-utils'
import { vi } from 'vitest'
import { Router, createRouter, createWebHistory } from 'vue-router'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus'
import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import axios from 'axios'

export interface MountOptions {
  router?: boolean
  store?: boolean
  i18n?: boolean
  mockStore?: Record<string, any>
  mockRouter?: Record<string, any>
  provide?: Record<string, any>
  stubs?: Record<string, any>
}

export function createMockRouter(options: {
  path?: string
  name?: string
  params?: Record<string, string>
  query?: Record<string, string>
  meta?: Record<string, any>
  routes?: Array<{ path: string; name?: string; component?: any }>
} = {}) {
  const {
    path = '/',
    name = 'home',
    params = {},
    query = {},
    meta = {},
    routes = []
  } = options

  return {
    install: vi.fn(),
    currentRoute: {
      value: {
        path,
        name,
        params,
        query,
        meta,
        fullPath: path + (Object.keys(query).length ? `?${new URLSearchParams(query).toString()}` : '')
      }
    },
    push: vi.fn().mockResolvedValue(undefined),
    replace: vi.fn().mockResolvedValue(undefined),
    go: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    beforeEach: vi.fn(),
    afterEach: vi.fn(),
    onError: vi.fn(),
    resolve: vi.fn().mockReturnValue({
      href: path,
      location: { path, query, params, hash: '' },
      isExact: true,
      route: {}
    }),
    addRoute: vi.fn(),
    removeRoute: vi.fn(),
    hasRoute: vi.fn().mockReturnValue(true),
    getRoutes: vi.fn().mockReturnValue(routes.map(r => ({ path: r.path, name: r.name }))),
    isReady: vi.fn().mockResolvedValue(true),
    onReady: vi.fn().mockResolvedValue(true)
  }
}

export function createMockStore(storeName: string, initialState: Record<string, any> = {}) {
  const state = { ...initialState }
  const actions: Record<string, any> = {}
  const getters: Record<string, any> = {}

  function useStore() {
    return {
      $id: storeName,
      $state: state,
      $patch: vi.fn().mockImplementation((updater: any) => {
        if (typeof updater === 'function') {
          Object.assign(state, updater(state))
        } else {
          Object.assign(state, updater)
        }
      }),
      $subscribe: vi.fn(),
      $onAction: vi.fn(),
      ...Object.keys(actions).reduce((acc, key) => {
        acc[key] = vi.fn().mockImplementation(actions[key])
        return acc
      }, {} as Record<string, any>),
      ...Object.keys(getters).reduce((acc, key) => {
        acc[key] = getters[key]
        return acc
      }, {} as Record<string, any>)
    }
  }

  useStore.$id = storeName

  return useStore
}

export function createMockAxios(mockResponses: Record<string, any> = {}) {
  const mock = vi.fn()

  mock.mockImplementation(async (config: AxiosRequestConfig) => {
    const url = config.url || ''
    const method = (config.method || 'get').toLowerCase()

    for (const [pattern, response] of Object.entries(mockResponses)) {
      if (url.includes(pattern)) {
        const resp: AxiosResponse = {
          data: response.data || response,
          status: response.status || 200,
          statusText: response.statusText || 'OK',
          headers: response.headers || {},
          config: config as AxiosRequestConfig
        }
        return Promise.resolve(resp)
      }
    }

    const defaultResponse: AxiosResponse = {
      data: null,
      status: 404,
      statusText: 'Not Found',
      headers: {},
      config: config as AxiosRequestConfig
    }
    return Promise.reject(new Error(`No mock for ${method} ${url}`))
  })

  mock.get = vi.fn().mockImplementation((url: string, config?: AxiosRequestConfig) => {
    return mock({ ...config, url, method: 'get' })
  })

  mock.post = vi.fn().mockImplementation((url: string, data?: any, config?: AxiosRequestConfig) => {
    return mock({ ...config, url, method: 'post', data })
  })

  mock.put = vi.fn().mockImplementation((url: string, data?: any, config?: AxiosRequestConfig) => {
    return mock({ ...config, url, method: 'put', data })
  })

  mock.delete = vi.fn().mockImplementation((url: string, config?: AxiosRequestConfig) => {
    return mock({ ...config, url, method: 'delete' })
  })

  mock.patch = vi.fn().mockImplementation((url: string, data?: any, config?: AxiosRequestConfig) => {
    return mock({ ...config, url, method: 'patch', data })
  })

  mock.create = vi.fn().mockReturnValue(mock)

  return mock
}

export async function flushPromises() {
  return new Promise(resolve => setTimeout(resolve, 0))
}

export async function waitFor(
  condition: () => boolean | Promise<boolean>,
  timeout: number = 5000,
  interval: number = 50
): Promise<boolean> {
  const startTime = Date.now()

  while (Date.now() - startTime < timeout) {
    const result = await condition()
    if (result) {
      return true
    }
    await new Promise(resolve => setTimeout(resolve, interval))
  }

  return false
}

export function mockAxiosWithDelay(mockResponses: Record<string, any> = {}, delay: number = 100) {
  const mock = createMockAxios(mockResponses)

  mock.mockImplementation(async (config: AxiosRequestConfig) => {
    await new Promise(resolve => setTimeout(resolve, delay))

    const url = config.url || ''
    const method = (config.method || 'get').toLowerCase()

    for (const [pattern, response] of Object.entries(mockResponses)) {
      if (url.includes(pattern)) {
        const resp: AxiosResponse = {
          data: response.data || response,
          status: response.status || 200,
          statusText: response.statusText || 'OK',
          headers: response.headers || {},
          config: config as AxiosRequestConfig
        }
        return Promise.resolve(resp)
      }
    }

    return Promise.reject(new Error(`No mock for ${method} ${url}`))
  })

  return mock
}

const defaultStore = {
  user: {
    token: 'test-token',
    userInfo: {
      id: 1,
      username: 'testuser',
      email: 'test@example.com',
      phone: '13800138000'
    },
    permissions: ['*:*:*'],
    isLoggedIn: true
  },
  merchant: {
    token: 'merchant-token',
    merchantInfo: {
      id: 1,
      merchantName: '测试商家',
      businessLicense: '123456789',
      contactPhone: '13900139000',
      address: '北京市朝阳区'
    },
    isLoggedIn: true
  }
}

const defaultRouter = {
  currentRoute: {
    value: {
      path: '/',
      name: 'home',
      meta: {}
    }
  },
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  go: vi.fn(),
  addRoute: vi.fn(),
  removeRoute: vi.fn(),
  hasRoute: vi.fn().mockReturnValue(true),
  getRoutes: vi.fn().mockReturnValue([])
}

export function createTestingStore(customStore?: Record<string, any>) {
  const pinia = createPinia()
  const storeData = { ...defaultStore, ...customStore }

  for (const [storeName, storeState] of Object.entries(storeData)) {
    const store = pinia.state.value[storeName]
    if (store) {
      Object.assign(store, storeState)
    }
  }

  return pinia
}

export function createTestingRouter(customRouter?: Record<string, any>) {
  return {
    ...defaultRouter,
    ...customRouter
  }
}

export function mockRouter(options: { path?: string; name?: string; meta?: Record<string, any> } = {}) {
  return createTestingRouter({
    currentRoute: {
      value: {
        path: options.path || '/',
        name: options.name || 'home',
        meta: options.meta || {}
      }
    }
  })
}

export function mockStore(storeName: 'user' | 'merchant', customData?: Record<string, any>) {
  return {
    ...defaultStore[storeName],
    ...customData
  }
}

export function mockI18n() {
  return {
    t: (key: string) => key,
    tm: (key: string) => key,
    d: (value: any, locale?: string) => value,
    n: (value: any, locale?: string) => value,
    locale: { value: 'zh-CN' },
    availableLocales: ['zh-CN', 'en'],
    fallbackLocale: 'zh-CN'
  }
}

export function mockElementPlus() {
  return {
    ElMessage: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
      info: vi.fn()
    },
    ElMessageBox: {
      confirm: vi.fn().mockResolvedValue('confirm'),
      alert: vi.fn().mockResolvedValue('alert'),
      prompt: vi.fn().mockResolvedValue('prompt'),
      confirm: vi.fn().mockResolvedValue('confirm')
    },
    ElLoading: {
      service: vi.fn().mockReturnValue({
        close: vi.fn()
      })
    }
  }
}

export interface GlobalConfig {
  router?: Router | boolean
  pinia?: ReturnType<typeof createPinia>
  i18n?: any
  provide?: Record<string, any>
  stubs?: Record<string, any>
}

export function createWrapper(
  component: any,
  options: MountingOptions<any> & { global?: GlobalConfig } = {}
): VueWrapper<any> {
  const {
    router = true,
    pinia = true,
    i18n = false,
    provide = {},
    stubs = {},
    ...mountOptions
  } = options

  const globalConfig: GlobalConfig & { stubs?: Record<string, any> } = {
    stubs: {
      'router-link': true,
      'router-view': true,
      'el-table': true,
      'el-table-column': true,
      'el-pagination': true,
      'el-form': true,
      'el-form-item': true,
      'el-input': true,
      'el-select': true,
      'el-option': true,
      'el-button': true,
      'el-card': true,
      'el-dialog': true,
      'el-tag': true,
      'el-switch': true,
      'el-date-picker': true,
      'el-dropdown': true,
      'el-dropdown-menu': true,
      'el-dropdown-item': true,
      'el-row': true,
      'el-col': true,
      'el-space': true,
      'el-avatar': true,
      'el-badge': true,
      'el-tabs': true,
      'el-tab-pane': true,
      'el-alert': true,
      'el-empty': true,
      'el-spin': true,
      'el-loading': true,
      'el-progress': true,
      'el-slider': true,
      'el-checkbox': true,
      'el-checkbox-group': true,
      'el-radio': true,
      'el-radio-group': true,
      'el-textarea': true,
      'el-upload': true,
      'el-image': true,
      'el-divider': true,
      'el-step': true,
      'el-link': true,
      ...stubs
    },
    provide: {
      ...provide
    },
    ...(router !== false && {
      router: typeof router === 'boolean' ? createTestingRouter() : router
    }),
    ...(pinia !== false && {
      pinia: typeof pinia === 'boolean' ? createTestingStore() : pinia
    }),
    ...(i18n !== false && {
      i18n: typeof i18n === 'boolean' ? mockI18n() : i18n
    })
  }

  return mount(component, {
    ...mountOptions,
    global: globalConfig
  } as any)
}

export function createShallowWrapper(
  component: any,
  options: MountingOptions<any> & { global?: GlobalConfig } = {}
): VueWrapper<any> {
  const { stubs = {}, ...rest } = options

  return createWrapper(component, {
    ...rest,
    stubs: {
      ...stubs
    }
  })
}

export function mountWithSetup(
  component: any,
  options: MountingOptions<any> & { global?: GlobalConfig } = {}
) {
  const wrapper = createWrapper(component, options)

  const vm = wrapper.vm as any

  return {
    wrapper,
    vm,
    router: options.global?.router,
    pinia: options.global?.pinia,
    async flush() {
      await nextTick()
      await new Promise(resolve => setTimeout(resolve, 0))
      return wrapper
    }
  }
}

export function createMockedStore(storeName: string, state: Record<string, any> = {}) {
  const pinia = createPinia()

  if (storeName === 'user') {
    pinia.state.value.user = {
      token: state.token || 'mock-token',
      userInfo: state.userInfo || {
        id: 1,
        username: 'mockuser',
        email: 'mock@example.com'
      },
      permissions: state.permissions || ['*:*:*'],
      isLoggedIn: state.isLoggedIn !== false
    }
  } else if (storeName === 'merchant') {
    pinia.state.value.merchant = {
      token: state.token || 'mock-merchant-token',
      merchantInfo: state.merchantInfo || {
        id: 1,
        merchantName: 'Mock Merchant'
      },
      isLoggedIn: state.isLoggedIn !== false
    }
  } else if (storeName === 'counter') {
    pinia.state.value.counter = {
      count: state.count || 0
    }
  }

  return pinia
}

export function createMockedRouter(routes: Array<{ path: string; name?: string; component?: any }> = []) {
  return createTestingRouter({
    currentRoute: {
      value: {
        path: '/',
        name: 'home',
        meta: {}
      }
    },
    addRoute: vi.fn(),
    removeRoute: vi.fn(),
    hasRoute: vi.fn().mockReturnValue(true),
    getRoutes: vi.fn().mockReturnValue(routes.map(r => ({ path: r.path, name: r.name }))),
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    go: vi.fn()
  })
}

export function createMockedI18n(messages: Record<string, any> = {}) {
  return {
    t: (key: string) => messages[key] || key,
    tm: (key: string) => messages[key] || key,
    d: (value: any) => value,
    n: (value: any) => value,
    locale: { value: 'zh-CN' },
    availableLocales: ['zh-CN', 'en'],
    fallbackLocale: 'zh-CN',
    ...messages
  }
}

export function mockHttpClient(responses: Record<string, any> = {}) {
  const mock = vi.fn()

  for (const [url, response] of Object.entries(responses)) {
    mock.mockImplementation((requestUrl: string) => {
      if (requestUrl.includes(url)) {
        return Promise.resolve(response)
      }
      return Promise.reject(new Error(`No mock for ${requestUrl}`))
    })
  }

  return mock
}

export function createFormTester(
  wrapper: VueWrapper<any>,
  formRef: string = 'formRef'
) {
  const vm = wrapper.vm as any

  return {
    async fillInput(field: string, value: any) {
      const input = wrapper.find(`[data-testid="${field}"]`)
      if (input.exists()) {
        await input.setValue(value)
      } else {
        const el = wrapper.find(`#${field}`)
        if (el.exists()) {
          await el.setValue(value)
        }
      }
    },

    async submit() {
      if (vm && typeof vm[formRef]?.validate === 'function') {
        return new Promise((resolve, reject) => {
          vm[formRef].validate((valid: boolean) => {
            if (valid) {
              resolve(true)
            } else {
              reject(new Error('Form validation failed'))
            }
          })
        })
      }
      return false
    },

    async reset() {
      if (vm && typeof vm[formRef]?.resetFields === 'function') {
        vm[formRef].resetFields()
      }
    },

    getFieldError(field: string) {
      if (vm && vm[formRef]?.fields) {
        const fieldObj = vm[formRef].fields?.find((f: any) => f.prop === field)
        return fieldObj?.validateMessage
      }
      return null
    }
  }
}

export async function waitFor(ms: number = 0) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export async function waitForElement(
  wrapper: VueWrapper<any>,
  selector: string,
  timeout: number = 1000
) {
  const startTime = Date.now()

  while (Date.now() - startTime < timeout) {
    const element = wrapper.find(selector)
    if (element.exists()) {
      return element
    }
    await new Promise(resolve => setTimeout(resolve, 50))
  }

  throw new Error(`Element ${selector} not found within ${timeout}ms`)
}

export function triggerEvent(
  wrapper: VueWrapper<any>,
  selector: string,
  eventName: string,
  options: any = {}
) {
  const element = wrapper.find(selector)
  if (element.exists()) {
    return element.trigger(eventName, options)
  }
  return Promise.reject(new Error(`Element ${selector} not found`))
}

export function createPaginationMock(
  total: number = 100,
  page: number = 1,
  pageSize: number = 10
) {
  return {
    total,
    page,
    pageSize,
    pageSizes: [10, 20, 50, 100]
  }
}

export function createTableMock<T extends Record<string, any>[]>(
  data: T,
  total: number = data.length
) {
  return {
    list: data,
    total,
    page: 1,
    pageSize: 10
  }
}

export const testElementPlus = {
  mockMessage() {
    vi.mock('element-plus', async () => {
      const actual = await vi.importActual('element-plus')
      return {
        ...actual,
        ElMessage: {
          success: vi.fn(),
          error: vi.fn(),
          warning: vi.fn(),
          info: vi.fn()
        },
        ElMessageBox: {
          confirm: vi.fn().mockResolvedValue('confirm'),
          alert: vi.fn(),
          prompt: vi.fn()
        },
        ElLoading: {
          service: vi.fn().mockReturnValue({
            close: vi.fn()
          })
        }
      }
    })
  },

  mockAll() {
    testElementPlus.mockMessage()
  }
}
