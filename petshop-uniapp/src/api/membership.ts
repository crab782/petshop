import { get, post, put } from '@/utils/request'

/**
 * 会员等级信息
 */
export interface MembershipLevel {
  id: number
  name: string
  description?: string
  discount: number
  minPoints: number
  benefits: string[]
  icon?: string
  color?: string
  price?: number
}

/**
 * 用户会员信息
 */
export interface UserMembership {
  levelId: number
  levelName: string
  discount: number
  startDate: string
  endDate: string
  points: number
  status: 'active' | 'expired'
  totalPoints?: number
  usedPoints?: number
}

/**
 * 会员积分记录
 */
export interface PointsRecord {
  id: number
  userId: number
  points: number
  type: 'earn' | 'use'
  source: string
  description?: string
  createTime: string
}

/**
 * 会员等级列表响应
 */
export interface MembershipLevelListResponse {
  total: number
  data: MembershipLevel[]
}

/**
 * 会员信息响应
 */
export interface MembershipInfoResponse {
  membership: UserMembership
  nextLevel?: MembershipLevel
  pointsRecords: PointsRecord[]
}

/**
 * 获取会员等级列表
 * @returns 会员等级列表
 */
export const getMembershipLevels = () => {
  return get<MembershipLevel[]>('/api/user/membership/levels')
}

/**
 * 获取用户会员信息
 * @returns 用户会员信息
 */
export const getUserMembership = () => {
  return get<UserMembership>('/api/user/membership')
}

/**
 * 获取会员信息详情
 * @returns 会员信息详情
 */
export const getMembershipInfo = () => {
  return get<MembershipInfoResponse>('/api/user/membership/info')
}

/**
 * 购买会员
 * @param levelId 会员等级 ID
 * @returns 购买结果
 */
export const purchaseMembership = (levelId: number) => {
  return post('/api/user/membership/purchase', { levelId })
}

/**
 * 升级会员
 * @param levelId 目标等级 ID
 * @returns 升级结果
 */
export const upgradeMembership = (levelId: number) => {
  return put('/api/user/membership/upgrade', { levelId })
}

/**
 * 获取会员积分记录
 * @param params 查询参数
 * @returns 积分记录列表
 */
export const getPointsRecords = (params?: {
  type?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return get<PointsRecord[]>('/api/user/membership/points-records', params)
}

/**
 * 使用积分
 * @param points 积分数量
 * @param description 使用描述
 * @returns 使用结果
 */
export const usePoints = (points: number, description: string) => {
  return post('/api/user/membership/points-use', { points, description })
}

export default {
  getMembershipLevels,
  getUserMembership,
  getMembershipInfo,
  purchaseMembership,
  upgradeMembership,
  getPointsRecords,
  usePoints
}
