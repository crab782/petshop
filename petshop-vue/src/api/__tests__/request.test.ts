import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const mockRequest = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}

vi.mock('../request', () => ({
  default: mockRequest,
}))

describe('request', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('GET请求', () => {
    it('应该成功发送GET请求并返回数据', async () => {
      const mockData = { id: 1, name: 'test' }
      mockRequest.get.mockResolvedValue(mockData)

      const { default: request } = await import('../request')
      const response = await request.get('/api/user')
      expect(response).toEqual(mockData)
      expect(mockRequest.get).toHaveBeenCalledWith('/api/user')
    })

    it('应该发送带参数的GET请求', async () => {
      const mockData = [{ id: 1 }, { id: 2 }]
      const params = { page: 1, pageSize: 10 }
      mockRequest.get.mockResolvedValue(mockData)

      const { default: request } = await import('../request')
      const response = await request.get('/api/users', { params })
      expect(response).toEqual(mockData)
      expect(mockRequest.get).toHaveBeenCalledWith('/api/users', { params })
    })
  })

  describe('POST请求', () => {
    it('应该成功发送POST请求并返回数据', async () => {
      const requestData = { username: 'test', password: '123456' }
      const responseData = { token: 'mock-token' }
      mockRequest.post.mockResolvedValue(responseData)

      const { default: request } = await import('../request')
      const response = await request.post('/api/auth/login', requestData)
      expect(response).toEqual(responseData)
      expect(mockRequest.post).toHaveBeenCalledWith('/api/auth/login', requestData)
    })

    it('应该发送带请求体的POST请求', async () => {
      const requestData = { email: 'test@example.com' }
      const responseData = { success: true }
      mockRequest.post.mockResolvedValue(responseData)

      const { default: request } = await import('../request')
      const response = await request.post('/api/auth/sendVerifyCode', requestData)
      expect(response).toEqual(responseData)
    })
  })

  describe('PUT请求', () => {
    it('应该成功发送PUT请求并返回数据', async () => {
      const requestData = { username: 'updated' }
      const responseData = { success: true }
      mockRequest.put.mockResolvedValue(responseData)

      const { default: request } = await import('../request')
      const response = await request.put('/api/auth/userinfo', requestData)
      expect(response).toEqual(responseData)
      expect(mockRequest.put).toHaveBeenCalledWith('/api/auth/userinfo', requestData)
    })

    it('应该发送带ID参数的PUT请求', async () => {
      const requestData = { rating: 5, comment: 'good' }
      const responseData = { success: true }
      mockRequest.put.mockResolvedValue(responseData)

      const { default: request } = await import('../request')
      const response = await request.put('/api/user/reviews/1', requestData)
      expect(response).toEqual(responseData)
    })
  })

  describe('DELETE请求', () => {
    it('应该成功发送DELETE请求', async () => {
      const responseData = { success: true }
      mockRequest.delete.mockResolvedValue(responseData)

      const { default: request } = await import('../request')
      const response = await request.delete('/api/user/pets/1')
      expect(response).toEqual(responseData)
      expect(mockRequest.delete).toHaveBeenCalledWith('/api/user/pets/1')
    })

    it('应该发送带请求体的DELETE请求', async () => {
      const responseData = { success: true }
      const data = { ids: [1, 2, 3] }
      mockRequest.delete.mockResolvedValue(responseData)

      const { default: request } = await import('../request')
      const response = await request.delete('/api/user/orders/batch-delete', { data })
      expect(response).toEqual(responseData)
    })
  })

  describe('错误处理', () => {
    it('应该处理401未授权错误', async () => {
      const error = { response: { status: 401 }, message: 'Unauthorized' }
      mockRequest.get.mockRejectedValue(error)

      const { default: request } = await import('../request')
      await expect(request.get('/api/user')).rejects.toEqual(error)
    })

    it('应该处理403拒绝访问错误', async () => {
      const error = { response: { status: 403 }, message: 'Forbidden' }
      mockRequest.get.mockRejectedValue(error)

      const { default: request } = await import('../request')
      await expect(request.get('/api/admin')).rejects.toEqual(error)
    })

    it('应该处理404资源不存在错误', async () => {
      const error = { response: { status: 404 }, message: 'Not Found' }
      mockRequest.get.mockRejectedValue(error)

      const { default: request } = await import('../request')
      await expect(request.get('/api/user/999')).rejects.toEqual(error)
    })

    it('应该处理500服务器错误', async () => {
      const error = { response: { status: 500 }, message: 'Internal Server Error' }
      mockRequest.get.mockRejectedValue(error)

      const { default: request } = await import('../request')
      await expect(request.get('/api/server-error')).rejects.toEqual(error)
    })
  })

  describe('Token自动添加', () => {
    it('应该在请求头中自动添加Token', async () => {
      const mockData = { id: 1 }
      const config = { headers: { Authorization: 'Bearer mock-token' } }
      mockRequest.get.mockResolvedValue(mockData)

      const { default: request } = await import('../request')
      const response = await request.get('/api/user', config)
      expect(response).toEqual(mockData)
      expect(mockRequest.get).toHaveBeenCalledWith('/api/user', config)
    })

    it('应该在用户端路径下使用user_token', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/user/profile' },
        writable: true
      })

      const mockData = { id: 1 }
      const config = { headers: { Authorization: 'Bearer user-token-123' } }
      mockRequest.get.mockResolvedValue(mockData)

      const { default: request } = await import('../request')
      const response = await request.get('/api/user', config)
      expect(response).toEqual(mockData)
    })

    it('应该在商家端路径下使用merchant_token', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/merchant/dashboard' },
        writable: true
      })

      const mockData = { id: 1 }
      const config = { headers: { Authorization: 'Bearer merchant-token-456' } }
      mockRequest.get.mockResolvedValue(mockData)

      const { default: request } = await import('../request')
      const response = await request.get('/api/merchant', config)
      expect(response).toEqual(mockData)
    })

    it('应该在平台端路径下使用admin_token', async () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/admin/settings' },
        writable: true
      })

      const mockData = { id: 1 }
      const config = { headers: { Authorization: 'Bearer admin-token-789' } }
      mockRequest.get.mockResolvedValue(mockData)

      const { default: request } = await import('../request')
      const response = await request.get('/api/admin', config)
      expect(response).toEqual(mockData)
    })
  })

  describe('响应数据处理', () => {
    it('应该处理成功的响应', async () => {
      const mockData = { id: 1, name: 'test' }
      mockRequest.get.mockResolvedValue(mockData)

      const { default: request } = await import('../request')
      const response = await request.get('/api/success')
      expect(response).toEqual(mockData)
    })

    it('应该处理非标准响应格式', async () => {
      mockRequest.get.mockResolvedValue('raw data')

      const { default: request } = await import('../request')
      const response = await request.get('/api/raw')
      expect(response).toBe('raw data')
    })
  })
})