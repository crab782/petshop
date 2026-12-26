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

describe('adoption API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('提交领养申请时调用后端申请接口', async () => {
    const payload = {
      petId: 4003,
      petName: '旺财',
      petType: '狗',
      petBreed: '金毛',
      petAge: '3',
      adoptionReason: '喜欢小动物',
      petExperience: '有经验',
      housingType: 'apartment',
      hasOtherPets: false,
      hasChildren: false,
      hasYard: false,
      carePlan: '按时喂养',
      images: ['/uploads/adoption/test.png'],
    }
    const result = { id: 1, status: 'pending' }
    mockRequest.post.mockResolvedValue(result)

    const { submitAdoptionApplication } = await import('../adoption')
    const response = await submitAdoptionApplication(payload)

    expect(response).toEqual(result)
    expect(mockRequest.post).toHaveBeenCalledWith('/api/adoptions/apply', payload)
  })

  it('提交失败时抛出错误', async () => {
    mockRequest.post.mockRejectedValue(new Error('apply failed'))

    const { submitAdoptionApplication } = await import('../adoption')
    await expect(
      submitAdoptionApplication({
        petId: 1,
        adoptionReason: 'test',
        petExperience: 'test',
      })
    ).rejects.toThrow('apply failed')
  })
})
