import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import request from '@/api/request'

describe('API 通信集成测试', () => {
  let mockAxios: MockAdapter

  beforeEach(() => {
    mockAxios = new MockAdapter(axios)
  })

  afterEach(() => {
    mockAxios.restore()
  })

  describe('请求拦截器', () => {
    it('应该在请求头中添加 token', async () => {
      const token = 'test-access-token'
      localStorage.setItem('accessToken', token)

      mockAxios.onGet('/api/test').reply((config) => {
        expect(config.headers?.Authorization).toBe(`Bearer ${token}`)
        return [200, { success: true }]
      })

      await request.get('/api/test')
    })

    it('应该在没有 token 时正常发送请求', async () => {
      localStorage.removeItem('accessToken')

      mockAxios.onGet('/api/test').reply((config) => {
        expect(config.headers?.Authorization).toBeUndefined()
        return [200, { success: true }]
      })

      await request.get('/api/test')
    })
  })

  describe('响应拦截器', () => {
    it('应该正确处理成功响应', async () => {
      const mockData = { id: 1, name: 'test' }
      mockAxios.onGet('/api/test').reply(200, { success: true, data: mockData })

      const response = await request.get('/api/test')

      expect(response.data).toEqual({ success: true, data: mockData })
    })

    it('应该正确处理错误响应', async () => {
      mockAxios.onGet('/api/test').reply(404, { success: false, message: 'Not Found' })

      await expect(request.get('/api/test')).rejects.toThrow()
    })

    it('应该处理 401 未授权响应', async () => {
      mockAxios.onGet('/api/test').reply(401, { success: false, message: 'Unauthorized' })

      await expect(request.get('/api/test')).rejects.toThrow()
    })

    it('应该处理 500 服务器错误', async () => {
      mockAxios.onGet('/api/test').reply(500, { success: false, message: 'Internal Server Error' })

      await expect(request.get('/api/test')).rejects.toThrow()
    })

    it('应该处理网络错误', async () => {
      mockAxios.onGet('/api/test').networkError()

      await expect(request.get('/api/test')).rejects.toThrow()
    })

    it('应该处理超时错误', async () => {
      mockAxios.onGet('/api/test').timeout()

      await expect(request.get('/api/test')).rejects.toThrow()
    })
  })

  describe('请求重试', () => {
    it('应该在网络错误时重试', async () => {
      let retryCount = 0

      mockAxios.onGet('/api/test').reply(() => {
        retryCount++
        if (retryCount < 3) {
          return [500, { success: false }]
        }
        return [200, { success: true }]
      })

      const response = await request.get('/api/test')

      expect(response.status).toBe(200)
    })
  })

  describe('并发请求', () => {
    it('应该正确处理多个并发请求', async () => {
      mockAxios.onGet('/api/test1').reply(200, { success: true, data: { id: 1 } })
      mockAxios.onGet('/api/test2').reply(200, { success: true, data: { id: 2 } })
      mockAxios.onGet('/api/test3').reply(200, { success: true, data: { id: 3 } })

      const [response1, response2, response3] = await Promise.all([
        request.get('/api/test1'),
        request.get('/api/test2'),
        request.get('/api/test3'),
      ])

      expect(response1.data.data.id).toBe(1)
      expect(response2.data.data.id).toBe(2)
      expect(response3.data.data.id).toBe(3)
    })
  })

  describe('请求取消', () => {
    it('应该能够取消请求', async () => {
      const controller = new AbortController()

      mockAxios.onGet('/api/test').reply(200, { success: true })

      const requestPromise = request.get('/api/test', {
        signal: controller.signal,
      })

      controller.abort()

      await expect(requestPromise).rejects.toThrow()
    })
  })

  describe('文件上传', () => {
    it('应该正确上传文件', async () => {
      const file = new File(['test content'], 'test.txt', { type: 'text/plain' })
      const formData = new FormData()
      formData.append('file', file)

      mockAxios.onPost('/api/upload').reply((config) => {
        expect(config.data).toBeInstanceOf(FormData)
        return [200, { success: true, data: { url: 'http://example.com/test.txt' } }]
      })

      const response = await request.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      expect(response.data.success).toBe(true)
      expect(response.data.data.url).toBeDefined()
    })
  })

  describe('文件下载', () => {
    it('应该正确下载文件', async () => {
      const mockFileContent = 'file content'
      const mockBlob = new Blob([mockFileContent], { type: 'text/plain' })

      mockAxios.onGet('/api/download').reply(200, mockBlob, {
        'content-disposition': 'attachment; filename="test.txt"',
      })

      const response = await request.get('/api/download', {
        responseType: 'blob',
      })

      expect(response.data).toBeInstanceOf(Blob)
    })
  })

  describe('请求参数', () => {
    it('应该正确处理查询参数', async () => {
      mockAxios.onGet('/api/test').reply(200, { success: true })

      await request.get('/api/test', {
        params: {
          page: 1,
          limit: 10,
          search: 'test',
        },
      })

      const requestHistory = mockAxios.history.get
      expect(requestHistory[0].params).toEqual({
        page: 1,
        limit: 10,
        search: 'test',
      })
    })

    it('应该正确处理请求体', async () => {
      const requestBody = {
        name: 'test',
        email: 'test@example.com',
      }

      mockAxios.onPost('/api/test').reply(200, { success: true })

      await request.post('/api/test', requestBody)

      const requestHistory = mockAxios.history.post
      expect(JSON.parse(requestHistory[0].data)).toEqual(requestBody)
    })
  })

  describe('自定义配置', () => {
    it('应该支持自定义超时时间', async () => {
      mockAxios.onGet('/api/test').timeout()

      await expect(
        request.get('/api/test', {
          timeout: 1000,
        })
      ).rejects.toThrow()
    })

    it('应该支持自定义请求头', async () => {
      mockAxios.onGet('/api/test').reply((config) => {
        expect(config.headers?.['X-Custom-Header']).toBe('custom-value')
        return [200, { success: true }]
      })

      await request.get('/api/test', {
        headers: {
          'X-Custom-Header': 'custom-value',
        },
      })
    })
  })
})
