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

  it('获取领养宠物列表时传递分页参数', async () => {
    const page = { data: [{ id: 1, name: '旺财' }], total: 1, page: 1, pageSize: 10, totalPages: 1 }
    mockRequest.get.mockResolvedValue(page)

    const { getAdoptionPets } = await import('../adoption')
    const response = await getAdoptionPets({ page: 1, pageSize: 10, status: 'available' })

    expect(response).toEqual(page)
    expect(mockRequest.get).toHaveBeenCalledWith('/api/adoptions/pets', {
      params: { page: 1, pageSize: 10, status: 'available' },
    })
  })

  it('获取领养宠物详情时调用详情接口', async () => {
    const pet = { id: 2, name: '小白' }
    mockRequest.get.mockResolvedValue(pet)

    const { getAdoptionPetDetail } = await import('../adoption')
    const response = await getAdoptionPetDetail(2)

    expect(response).toEqual(pet)
    expect(mockRequest.get).toHaveBeenCalledWith('/api/adoptions/pets/2')
  })

  it('查询当前用户对宠物的申请时调用申请接口', async () => {
    const application = { id: 3, status: 'pending' }
    mockRequest.get.mockResolvedValue(application)

    const { getMyAdoptionApplication } = await import('../adoption')
    const response = await getMyAdoptionApplication(4)

    expect(response).toEqual(application)
    expect(mockRequest.get).toHaveBeenCalledWith('/api/adoptions/applications/pet/4')
  })

  it('提交领养申请时调用后端申请接口', async () => {
    const payload = {
      petId: 4003,
      petName: '旺财',
      petType: 'dog' as const,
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

  it('管理员新增领养宠物时调用管理接口', async () => {
    const payload = { name: '花花', type: 'cat' as const, images: ['/uploads/a.png', '/uploads/b.png'] }
    mockRequest.post.mockResolvedValue({ id: 10, ...payload })

    const { adminCreateAdoptionPet } = await import('../adoption')
    const response = await adminCreateAdoptionPet(payload)

    expect(response).toEqual({ id: 10, ...payload })
    expect(mockRequest.post).toHaveBeenCalledWith('/api/admin/adoption-pets', payload)
  })

  it('管理员更新上下架状态并删除宠物', async () => {
    mockRequest.put.mockResolvedValue({ id: 10, status: 'offline' })
    mockRequest.delete.mockResolvedValue(undefined)

    const { adminUpdateAdoptionPetStatus, adminDeleteAdoptionPet } = await import('../adoption')
    const updated = await adminUpdateAdoptionPetStatus(10, 'offline')
    await adminDeleteAdoptionPet(10)

    expect(updated).toEqual({ id: 10, status: 'offline' })
    expect(mockRequest.put).toHaveBeenCalledWith('/api/admin/adoption-pets/10/status', undefined, {
      params: { status: 'offline' },
    })
    expect(mockRequest.delete).toHaveBeenCalledWith('/api/admin/adoption-pets/10')
  })
})
