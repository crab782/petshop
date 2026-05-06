import { get, post } from '@/utils/request'

/**
 * 宠物性别
 */
export type PetGender = 'male' | 'female'

/**
 * 宠物类型
 */
export type PetType = 'cat' | 'dog' | 'other'

/**
 * 繁殖计划状态
 */
export type BreedingStatus = 'pending' | 'matching' | 'matched' | 'pregnant' | 'completed' | 'cancelled'

/**
 * 基因类型
 */
export interface GeneInfo {
  gene: string
  description: string
  probability: number
}

/**
 * 基因组合预测结果
 */
export interface GeneticsPrediction {
  fatherGenes: GeneInfo[]
  motherGenes: GeneInfo[]
  offspringGenes: GeneInfo[]
  healthRisks: string[]
  recommendations: string[]
}

/**
 * 繁殖宠物信息
 */
export interface BreedingPet {
  id: number
  name: string
  petType: PetType
  breed: string
  gender: PetGender
  age: number
  weight: number
  color: string
  images: string[]
  coverImage: string
  pedigree?: string
  geneticTraits: string[]
  healthStatus: string
  vaccinationStatus: string
  sterilized: boolean
  location: string
  ownerId: number
  ownerName: string
  ownerPhone: string
}

/**
 * 繁殖计划
 */
export interface BreedingPlan {
  id: number
  title: string
  description: string
  petType: PetType
  fatherPet: BreedingPet
  motherPet?: BreedingPet
  expectedDueDate?: string
  actualDueDate?: string
  expectedOffspring: number
  actualOffspring?: number
  serviceFee: number
  deposit: number
  status: BreedingStatus
  matchRate?: number
  geneticsPrediction?: GeneticsPrediction
  resourceCost: {
    time: number
    money: number
    care: number
  }
  result?: {
    success: boolean
    offspringCount: number
    healthStatus: string
    notes?: string
  }
  createdAt: string
  updatedAt: string
}

/**
 * 繁殖匹配请求
 */
export interface MatchBreedingParams {
  petId: number
  requirements?: {
    breed?: string
    minAge?: number
    maxAge?: number
    location?: string
    maxDistance?: number
  }
}

/**
 * 繁殖匹配结果
 */
export interface MatchResult {
  matchPet: BreedingPet
  matchRate: number
  geneticsPrediction: GeneticsPrediction
  serviceFee: number
  location: string
  distance?: number
}

/**
 * 创建繁殖计划表单
 */
export interface CreateBreedingPlanForm {
  fatherPetId: number
  motherPetId?: number
  title: string
  description: string
  expectedDueDate?: string
  expectedOffspring: number
  serviceFee: number
  deposit: number
  requirements?: {
    breed?: string
    minAge?: number
    maxAge?: number
    location?: string
    maxDistance?: number
  }
}

/**
 * 繁殖计划列表查询参数
 */
export interface BreedingListParams {
  petType?: PetType
  status?: BreedingStatus
  keyword?: string
  page?: number
  pageSize?: number
}

/**
 * 获取繁殖计划列表
 * @param params 查询参数
 */
export function getBreedingList(params?: BreedingListParams) {
  return get<{ list: BreedingPlan[]; total: number }>('/api/breeding/list', params)
}

/**
 * 获取繁殖计划详情
 * @param id 繁殖计划 ID
 */
export function getBreedingDetail(id: number) {
  return get<BreedingPlan>(`/api/breeding/${id}`)
}

/**
 * 创建繁殖计划
 * @param data 繁殖计划表单数据
 */
export function createBreedingPlan(data: CreateBreedingPlanForm) {
  return post<{ planId: number }>('/api/breeding/create', data)
}

/**
 * 繁殖匹配
 * @param data 匹配参数
 */
export function matchBreeding(data: MatchBreedingParams) {
  return post<{ matches: MatchResult[] }>('/api/breeding/match', data)
}

/**
 * 基因组合预测
 * @param fatherPetId 父本宠物 ID
 * @param motherPetId 母本宠物 ID
 */
export function predictGenetics(fatherPetId: number, motherPetId: number) {
  return get<GeneticsPrediction>('/api/breeding/predict-genetics', { fatherPetId, motherPetId })
}

/**
 * 获取我的繁殖计划
 * @param params 查询参数
 */
export function getMyBreedingPlans(params?: {
  status?: BreedingStatus
  page?: number
  pageSize?: number
}) {
  return get<{ list: BreedingPlan[]; total: number }>('/api/breeding/my', params)
}

/**
 * 更新繁殖计划状态
 * @param id 繁殖计划 ID
 * @param status 新状态
 */
export function updateBreedingStatus(id: number, status: BreedingStatus) {
  return post(`/api/breeding/${id}/status`, { status })
}

/**
 * 提交繁殖结果
 * @param id 繁殖计划 ID
 * @param data 结果数据
 */
export function submitBreedingResult(
  id: number,
  data: {
    offspringCount: number
    healthStatus: string
    notes?: string
  }
) {
  return post(`/api/breeding/${id}/result`, data)
}

/**
 * 取消繁殖计划
 * @param id 繁殖计划 ID
 */
export function cancelBreedingPlan(id: number) {
  return post(`/api/breeding/${id}/cancel`)
}

/**
 * 接受匹配
 * @param planId 繁殖计划 ID
 * @param matchPetId 匹配宠物 ID
 */
export function acceptMatch(planId: number, matchPetId: number) {
  return post('/api/breeding/accept-match', { planId, matchPetId })
}

/**
 * 计算资源消耗
 * @param planId 繁殖计划 ID
 */
export function calculateResourceCost(planId: number) {
  return get<{
    time: number
    money: number
    care: number
    total: number
  }>(`/api/breeding/${planId}/resource-cost`)
}
