import request from '../request'

/** SDK 版本 DTO，对应 AdminSdkVersionController */
export interface SdkVersionDTO {
  id: number
  sdkName?: string
  version: string
  language: string
  downloadUrl?: string
  docUrl?: string
  changelog?: string
  isLatest?: boolean
  enabled?: boolean
  releasedAt?: string
  createdAt?: string
  updatedAt?: string
}

/** 兼容旧引用名 */
export type SdkVersion = SdkVersionDTO

export interface PublishSdkVersionParams {
  sdkName: string
  version: string
  language: string
  downloadUrl?: string
  docUrl?: string
  changelog?: string
}

const BASE = '/api/v1/admin/sdk-versions'

/** 发布 SDK 版本：POST ?sdkName=&version=&language=&downloadUrl=&docUrl=&changelog= */
export const publishSdkVersion = (data: PublishSdkVersionParams) => {
  return request.post<SdkVersionDTO>(BASE, undefined, { params: data })
}

/** 获取版本详情：GET /{id} */
export const getSdkVersionById = (id: number) => {
  return request.get<SdkVersionDTO>(`${BASE}/${id}`)
}

/** 获取指定语言最新版本：GET /latest?language= */
export const getLatestSdkVersion = (language: string) => {
  return request.get<SdkVersionDTO>(`${BASE}/latest`, { params: { language } })
}

/** 获取指定语言所有版本：GET /language/{language} */
export const getSdkVersionsByLanguage = (language: string) => {
  return request.get<SdkVersionDTO[]>(`${BASE}/language/${language}`)
}

/** 标记为最新版本：PUT /{id}/latest?language= */
export const markSdkAsLatest = (id: number, language: string) => {
  return request.put<boolean>(`${BASE}/${id}/latest`, undefined, { params: { language } })
}

/** 弃用版本：DELETE /{id} */
export const deprecateSdkVersion = (id: number) => {
  return request.delete<boolean>(`${BASE}/${id}`)
}

const unavailable = (name: string): Promise<never> =>
  Promise.reject(new Error(`接口「${name}」后端未提供，暂不可用`))

/** @deprecated 后端无跨语言版本列表接口，请按语言查询 */
export const getSdkVersions = (_params?: unknown) => unavailable('SDK 版本列表')
/** @deprecated 后端无更新版本接口 */
export const updateSdkVersion = (_id: number, _data?: unknown) => unavailable('更新 SDK 版本')
/** @deprecated 后端无删除版本接口，请使用弃用版本 */
export const deleteSdkVersion = (_id: number) => unavailable('删除 SDK 版本')
/** @deprecated 后端无创建版本接口，请使用发布版本 */
export const createSdkVersion = (_data?: unknown) => unavailable('发布 SDK 版本')
/** @deprecated 后端无下载地址接口 */
export const getSdkDownloadUrl = (_id: number) => unavailable('SDK 下载地址')
/** @deprecated 后端无语言列表接口 */
export const getAvailableLanguages = () => unavailable('SDK 语言列表')
