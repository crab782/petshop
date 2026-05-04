import { vi } from 'vitest'

global.vi = vi

export function setupTestEnvironment() {
  if (typeof window !== 'undefined') {
    window.matchMedia = window.matchMedia || function(query) {
      return {
        matches: false,
        media: query,
        onchange: null,
        addListener: function() {},
        removeListener: function() {},
        addEventListener: function() {},
        removeEventListener: function() {},
        dispatchEvent: function() { return false }
      }
    }

    window.ResizeObserver = window.ResizeObserver || class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }

    window.IntersectionObserver = window.IntersectionObserver || class {
      constructor() {}
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  }
}

export function mockGlobalObjects() {
  Object.defineProperty(window, 'localStorage', {
    value: {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn()
    },
    writable: true
  })

  Object.defineProperty(window, 'sessionStorage', {
    value: {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn()
    },
    writable: true
  })

  if (typeof window !== 'undefined' && !window.location) {
    window.location = {
      href: 'http://localhost:5173',
      protocol: 'http:',
      host: 'localhost:5173',
      hostname: 'localhost',
      port: '5173',
      pathname: '/',
      search: '',
      hash: '',
      origin: 'http://localhost:5173',
      assign: vi.fn(),
      replace: vi.fn(),
      reload: vi.fn()
    } as any
  }

  if (typeof window !== 'undefined' && !window.history) {
    window.history = {
      length: 1,
      scrollRestoration: 'manual',
      state: null,
      back: vi.fn(),
      forward: vi.fn(),
      go: vi.fn(),
      pushState: vi.fn(),
      replaceState: vi.fn()
    } as any
  }

  if (typeof window !== 'undefined' && !window.URL) {
    window.URL = class {
      constructor(url: string) {
        const parsed = new URL(url)
        return {
          href: parsed.href,
          protocol: parsed.protocol,
          host: parsed.host,
          hostname: parsed.hostname,
          port: parsed.port,
          pathname: parsed.pathname,
          search: parsed.search,
          hash: parsed.hash,
          origin: parsed.origin
        }
      }
    } as any
  }

  if (typeof window !== 'undefined' && !window.fetch) {
    window.fetch = vi.fn()
  }

  if (typeof document !== 'undefined' && !document.readyState) {
    Object.defineProperty(document, 'readyState', {
      value: 'complete',
      writable: true
    })
  }
}

export function setupTimeoutHandlers() {
  vi.useFakeTimers()
}

export function restoreTimeoutHandlers() {
  vi.useRealTimers()
}

export function setupGlobalMocks() {
  mockGlobalObjects()
  setupTestEnvironment()
}

export const testConfig = {
  apiBaseUrl: '/api',
  mockDelay: 0,
  defaultUser: {
    id: 1,
    username: 'test_user',
    email: 'test@example.com'
  },
  defaultMerchant: {
    id: 1,
    name: '测试商家',
    status: 'approved'
  }
}

export function createMockRouter(options: {
  currentRoute?: string
  params?: Record<string, string>
  query?: Record<string, string>
  hash?: string
} = {}) {
  const { currentRoute = '/', params = {}, query = {}, hash = '' } = options

  return {
    install: vi.fn(),
    currentRoute: {
      value: {
        path: currentRoute,
        name: currentRoute.replace('/', '') || 'home',
        params,
        query,
        hash,
        meta: {},
        fullPath: currentRoute + (query ? `?${new URLSearchParams(query).toString()}` : '') + hash
      }
    },
    push: vi.fn().mockResolvedValue(undefined),
    replace: vi.fn().mockResolvedValue(undefined),
    go: vi.fn(),
    back: vi.fn(),
    beforeEach: vi.fn(),
    afterEach: vi.fn(),
    onError: vi.fn(),
    resolve: vi.fn().mockReturnValue({
      href: currentRoute,
      location: { path: currentRoute, query, params, hash },
      isExact: true,
      route: {}
    }),
    addRoute: vi.fn(),
    removeRoute: vi.fn(),
    getRoutes: vi.fn().mockReturnValue([]),
    isReady: vi.fn().mockResolvedValue(true),
    onReady: vi.fn().mockResolvedValue(true)
  }
}

export function createMockRoute(options: {
  path?: string
  name?: string
  params?: Record<string, string>
  query?: Record<string, string>
  hash?: string
  meta?: Record<string, any>
} = {}) {
  const {
    path = '/',
    name = path.replace('/', '') || 'home',
    params = {},
    query = {},
    hash = '',
    meta = {}
  } = options

  return {
    path,
    name,
    params,
    query,
    hash,
    meta,
    fullPath: path + (Object.keys(query).length ? `?${new URLSearchParams(query as any).toString()}` : '') + hash,
    matched: []
  }
}

export function createMockPinia() {
  const stores: Record<string, any> = {}

  return {
    install: vi.fn(),
    use: vi.fn().mockReturnValue({
      $id: 'mock-store',
      $state: {},
      $patch: vi.fn(),
      $subscribe: vi.fn(),
      $onAction: vi.fn()
    }),
    state: {
      _s: new Map()
    },
    store: vi.fn().mockImplementation((id: string) => {
      if (!stores[id]) {
        stores[id] = {
          $id: id,
          $state: {},
          $patch: vi.fn(),
          $subscribe: vi.fn(),
          $onAction: vi.fn()
        }
      }
      return stores[id]
    }),
    clearStores: vi.fn().mockImplementation(() => {
      Object.keys(stores).forEach(key => delete stores[key])
    }),
    _s: new Map()
  }
}

export function setupVitest() {
  setupGlobalMocks()
}

export default {
  setupTestEnvironment,
  mockGlobalObjects,
  setupTimeoutHandlers,
  restoreTimeoutHandlers,
  setupGlobalMocks,
  testConfig,
  createMockRouter,
  createMockRoute,
  createMockPinia,
  setupVitest
}
