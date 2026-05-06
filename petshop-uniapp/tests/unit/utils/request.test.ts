import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { request, get, post, put, del } from '@/utils/request'

describe('request.ts', () => {
  const mockBaseUrl = 'http://localhost:8080'
  
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('request function', () => {
    it('should make a successful GET request', async () => {
      const mockResponse = {
        code: 200,
        message: 'success',
        data: { id: 1, name: 'Test' }
      }

      vi.spyOn(uni, 'request').mockImplementation((options: any) => {
        options.success({ data: mockResponse })
      })

      const result = await request({ url: '/api/test' })

      expect(result).toEqual(mockResponse.data)
      expect(uni.request).toHaveBeenCalledWith(
        expect.objectContaining({
          url: `${mockBaseUrl}/api/test`,
          method: 'GET'
        })
      )
    })

    it('should handle 401 error and refresh token', async () => {
      let callCount = 0
      const mockTokenResponse = {
        code: 200,
        message: 'success',
        data: { token: 'new-token' }
      }
      const mockSuccessResponse = {
        code: 200,
        message: 'success',
        data: { id: 1 }
      }

      vi.spyOn(uni, 'request').mockImplementation((options: any) => {
        callCount++
        if (callCount === 1) {
          options.success({ code: 401 })
        } else if (options.url.includes('/auth/refresh')) {
          options.success({ data: mockTokenResponse })
        } else {
          options.success({ data: mockSuccessResponse })
        }
      })

      const result = await request({ url: '/api/test' })
      expect(result).toEqual(mockSuccessResponse.data)
    })

    it('should handle network error', async () => {
      vi.spyOn(uni, 'request').mockImplementation((options: any) => {
        options.fail({ errMsg: 'network error', errno: 1001 })
      })

      await expect(request({ url: '/api/test' })).rejects.toThrow()
    })

    it('should handle timeout error', async () => {
      vi.spyOn(uni, 'request').mockImplementation((options: any) => {
        options.fail({ errMsg: 'request:fail timeout', errno: 1002 })
      })

      await expect(request({ url: '/api/test' })).rejects.toThrow()
    })

    it('should show loading by default', async () => {
      const showLoadingSpy = vi.spyOn(uni, 'showLoading').mockReturnValue(undefined as any)
      const hideLoadingSpy = vi.spyOn(uni, 'hideLoading').mockReturnValue(undefined as any)

      vi.spyOn(uni, 'request').mockImplementation((options: any) => {
        options.success({ data: { code: 200, data: null } })
      })

      await request({ url: '/api/test' })

      expect(showLoadingSpy).toHaveBeenCalledWith({ title: '加载中...', mask: true })
      expect(hideLoadingSpy).toHaveBeenCalled()
    })

    it('should not show loading when showLoading is false', async () => {
      const showLoadingSpy = vi.spyOn(uni, 'showLoading').mockReturnValue(undefined as any)

      vi.spyOn(uni, 'request').mockImplementation((options: any) => {
        options.success({ data: { code: 200, data: null } })
      })

      await request({ url: '/api/test', showLoading: false })

      expect(showLoadingSpy).not.toHaveBeenCalled()
    })

    it('should include authorization header when token exists', async () => {
      vi.spyOn(uni, 'getStorageSync').mockReturnValue('test-token')

      vi.spyOn(uni, 'request').mockImplementation((options: any) => {
        expect(options.header).toHaveProperty('Authorization', 'Bearer test-token')
        options.success({ data: { code: 200, data: null } })
      })

      await request({ url: '/api/test' })
    })
  })

  describe('HTTP method helpers', () => {
    it('get should make GET request', async () => {
      vi.spyOn(uni, 'request').mockImplementation((options: any) => {
        expect(options.method).toBe('GET')
        options.success({ data: { code: 200, data: null } })
      })

      await get('/api/test')
    })

    it('post should make POST request', async () => {
      vi.spyOn(uni, 'request').mockImplementation((options: any) => {
        expect(options.method).toBe('POST')
        options.success({ data: { code: 200, data: null } })
      })

      await post('/api/test', { name: 'test' })
    })

    it('put should make PUT request', async () => {
      vi.spyOn(uni, 'request').mockImplementation((options: any) => {
        expect(options.method).toBe('PUT')
        options.success({ data: { code: 200, data: null } })
      })

      await put('/api/test', { name: 'updated' })
    })

    it('del should make DELETE request', async () => {
      vi.spyOn(uni, 'request').mockImplementation((options: any) => {
        expect(options.method).toBe('DELETE')
        options.success({ data: { code: 200, data: null } })
      })

      await del('/api/test/1')
    })
  })
})
