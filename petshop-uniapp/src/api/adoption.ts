import { get, post } from '@/utils/request'

/**
 * 宠物领养信息接口
 */
export interface AdoptionPet {
  id: number
  name: string
  type: 'cat' | 'dog' | 'other'
  breed: string
  age: number
  gender: 'male' | 'female'
  image: string
  images?: string[]
  description: string
  adoptionRequirements: string
  healthStatus: string
  vaccinationStatus: string
  personality?: string
  specialNeeds?: string
  story?: string
  sterilized: boolean
  location: string
  contactPhone: string
  status: 'available' | 'adopted' | 'pending'
  createdAt: string
}

/**
 * 领养申请信息接口
 */
export interface AdoptionApplication {
  id: number
  petId: number
  userId: number
  userName: string
  userPhone: string
  userAddress: string
  reason: string
  experience: string
  hasJob: boolean
  hasHouse: boolean
  agreeToVisit: boolean
  familySupport: boolean
  status: 'pending' | 'approved' | 'rejected'
  appliedAt: string
  petName?: string
  petImage?: string
}

/**
 * 领养申请表单接口
 */
export interface AdoptionApplyForm {
  petId: number
  userName: string
  userPhone: string
  userAddress: string
  reason: string
  experience: string
  hasJob: boolean
  hasHouse: boolean
  agreeToVisit: boolean
  familySupport: boolean
}

/**
 * 获取可领养宠物列表
 * @param params 筛选参数
 * @param params.type 宠物类型 (cat/dog/other)
 * @param params.gender 性别 (male/female)
 * @param params.minAge 最小年龄
 * @param params.maxAge 最大年龄
 * @param params.page 页码
 * @param params.pageSize 每页数量
 */
export function getAdoptionList(params?: {
  type?: string
  gender?: string
  minAge?: number
  maxAge?: number
  page?: number
  pageSize?: number
}) {
  return get<{ list: AdoptionPet[]; total: number }>('/api/adoptions/pets', params)
}

/**
 * 获取宠物详情
 * @param id 宠物 ID
 */
export function getAdoptionDetail(id: number) {
  return get<AdoptionPet>(`/api/adoptions/pets/${id}`)
}

/**
 * 提交领养申请
 * @param data 申请表单数据
 */
export function submitAdoptionApply(data: AdoptionApplyForm) {
  return post<{ applicationId: number }>('/api/adoptions/apply', data)
}

/**
 * 获取我的领养申请列表
 * @param params 筛选参数
 * @param params.status 申请状态 (pending/approved/rejected)
 * @param params.page 页码
 * @param params.pageSize 每页数量
 */
export function getMyAdoptionApplications(params?: {
  status?: string
  page?: number
  pageSize?: number
}) {
  return get<{ list: AdoptionApplication[]; total: number }>('/api/adoptions/applications/my', params)
}

/**
 * 获取申请详情
 * @param id 申请 ID
 */
export function getAdoptionApplicationDetail(id: number) {
  return get<AdoptionApplication>(`/api/adoptions/applications/${id}`)
}

/**
 * 取消申请
 * @param id 申请 ID
 */
export function cancelAdoptionApplication(id: number) {
  return post(`/api/adoptions/applications/${id}/cancel`)
}

/**
 * 检查是否已申请某宠物
 * @param petId 宠物 ID
 */
export function checkAdoptionStatus(petId: number) {
  return get<AdoptionApplication | null>(`/api/adoptions/applications/pet/${petId}`)
}
