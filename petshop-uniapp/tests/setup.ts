import { beforeAll, afterAll, afterEach, vi } from 'vitest'

beforeAll(() => {
  global.uni = {
    showToast: vi.fn(),
    showModal: vi.fn(),
    showLoading: vi.fn(),
    hideLoading: vi.fn(),
    navigateTo: vi.fn(),
    navigateBack: vi.fn(),
    redirectTo: vi.fn(),
    reLaunch: vi.fn(),
    switchTab: vi.fn(),
    getStorageSync: vi.fn(),
    setStorageSync: vi.fn(),
    removeStorageSync: vi.fn(),
    getSystemInfoSync: vi.fn(),
    request: vi.fn(),
    getLocation: vi.fn(),
    chooseImage: vi.fn(),
    previewImage: vi.fn(),
    login: vi.fn(),
    getUserProfile: vi.fn(),
    getPhoneNumber: vi.fn(),
    createIntersectionObserver: vi.fn(() => ({
      relativeToViewport: vi.fn().mockReturnThis(),
      observe: vi.fn(),
      disconnect: vi.fn(),
    })),
  } as any

  global.getApp = vi.fn(() => ({
    globalData: {},
  }))

  global.getCurrentPages = vi.fn(() => [])
})

afterEach(() => {
  vi.clearAllMocks()
})

afterAll(() => {
  vi.resetAllMocks()
})
