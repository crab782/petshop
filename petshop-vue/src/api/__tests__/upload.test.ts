import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockRequest = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}

vi.mock('../request', () => ({
  default: mockRequest,
}))

describe('upload API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('上传图片时提交 FormData 和路径参数', async () => {
    const result = { url: '/uploads/adoption/test.png', fileName: 'test.png' }
    mockRequest.post.mockResolvedValue(result)
    const file = new File(['image'], 'pet.png', { type: 'image/png' })

    const { uploadFile } = await import('../upload')
    const response = await uploadFile(file, 'adoption')

    expect(response).toEqual(result)
    expect(mockRequest.post).toHaveBeenCalledTimes(1)
    const [url, formData, config] = mockRequest.post.mock.calls[0]
    expect(url).toBe('/api/files/upload')
    expect(formData).toBeInstanceOf(FormData)
    expect(formData.get('file')).toBe(file)
    expect(config).toMatchObject({
      params: { path: 'adoption' },
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  })

  it('上传失败时抛出错误', async () => {
    mockRequest.post.mockRejectedValue(new Error('upload failed'))
    const file = new File(['image'], 'pet.png', { type: 'image/png' })

    const { uploadFile } = await import('../upload')
    await expect(uploadFile(file)).rejects.toThrow('upload failed')
  })
})
