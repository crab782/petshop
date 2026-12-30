import request from '../request'

/** 平台端 API 应用 DTO，对应 AdminApiApplicationController */
export interface ApiApplicationDTO {
  id: number
  name: string
  description?: string
  appType?: string
  ownerId?: number
  ownerType?: string
  status: 'pending' | 'approved' | 'rejected' | 'suspended' | string
  callbackUrl?: string
  icon?: string
  website?: string
  contactName?: string
  contactEmail?: string
  contactPhone?: string
  auditorId?: number
  auditedAt?: string
  auditRemark?: string
  createdAt?: string
  updatedAt?: string
  accessKey?: string
}

/** 兼容旧引用名 */
export type Application = ApiApplicationDTO

export interface ApplicationListParams {
  status?: string
  appType?: string
}

export interface ApplicationAuditParams {
  status: 'approved' | 'rejected'
  auditRemark?: string
}

const BASE = '/api/v1/admin/api-applications'

/** 获取所有应用列表（平台端） */
export const getApplications = (params?: ApplicationListParams) => {
  return request.get<ApiApplicationDTO[]>(BASE, { params })
}

/** 获取待审核应用列表 */
export const getPendingApplications = () => {
  return request.get<ApiApplicationDTO[]>(`${BASE}/pending`)
}

/** 获取应用详情 */
export const getApplicationById = (id: number) => {
  return request.get<ApiApplicationDTO>(`${BASE}/${id}`)
}

/** 审核应用：PUT /{id}/audit?auditorId= */
export const auditApplication = (id: number, data: ApplicationAuditParams, auditorId: number) => {
  return request.put<ApiApplicationDTO>(`${BASE}/${id}/audit`, data, { params: { auditorId } })
}

/** 更新应用状态（暂停/恢复）：PUT /{id}/status?status= */
export const updateApplicationStatus = (id: number, status: string) => {
  return request.put<boolean>(`${BASE}/${id}/status`, undefined, { params: { status } })
}

const unavailable = (name: string): Promise<never> =>
  Promise.reject(new Error(`接口「${name}」后端未提供，暂不可用`))

/** @deprecated 后端无此接口（开发者侧能力另行接入） */
export const createApplication = (_data?: unknown) => unavailable('创建应用')
/** @deprecated 后端无此接口 */
export const updateApplication = (_id: number, _data?: unknown) => unavailable('更新应用')
/** @deprecated 后端无此接口 */
export const deleteApplication = (_id: number) => unavailable('删除应用')
/** @deprecated 后端无此接口 */
export const getMyApplications = (_params?: unknown) => unavailable('我的应用列表')
