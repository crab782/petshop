import { get, post } from '@/utils/request'

/**
 * OpenAPI 应用
 */
export interface OpenApiApplication {
  /** 应用 ID */
  id: string
  /** 应用名称 */
  name: string
  /** 应用描述 */
  description?: string
  /** 应用类型：internal/external */
  type: 'internal' | 'external'
  /** 回调 URL */
  callbackUrl?: string
  /** 权限范围 */
  scopes: string[]
  /** 状态：active/inactive */
  status: 'active' | 'inactive'
  /** 创建人 ID */
  createdBy: string
  /** 创建人姓名 */
  creatorName: string
  /** 创建时间 */
  createdAt: string
  /** 更新时间 */
  updatedAt: string
}

/**
 * API 密钥
 */
export interface ApiKey {
  /** 密钥 ID */
  id: string
  /** 应用 ID */
  applicationId: string
  /** 应用名称 */
  applicationName: string
  /** 密钥名称 */
  name: string
  /** 密钥 (仅创建时返回) */
  key?: string
  /** 密钥前缀 (用于展示) */
  keyPrefix?: string
  /** 密钥状态：active/inactive */
  status: 'active' | 'inactive'
  /** 过期时间 */
  expiresAt?: string
  /** 权限范围 */
  scopes: string[]
  /** 最后使用时间 */
  lastUsedAt?: string
  /** 调用次数 */
  callCount: number
  /** 创建时间 */
  createdAt: string
  /** 更新时间 */
  updatedAt: string
}

/**
 * API 调用统计
 */
export interface ApiStats {
  /** 总调用次数 */
  totalCalls: number
  /** 今日调用次数 */
  todayCalls: number
  /** 昨日调用次数 */
  yesterdayCalls: number
  /** 成功率 */
  successRate: number
  /** 平均响应时间 (ms) */
  avgResponseTime: number
  /** 错误次数 */
  errorCount: number
  /** 调用趋势数据 */
  trendData: Array<{
    date: string
    calls: number
    errors: number
    avgResponseTime: number
  }>
  /** 接口调用排行 */
  endpointRanking: Array<{
    endpoint: string
    method: string
    calls: number
    avgResponseTime: number
    errorRate: number
  }>
  /** 应用调用排行 */
  applicationRanking: Array<{
    applicationId: string
    applicationName: string
    calls: number
    percentage: number
  }>
}

/**
 * 应用列表请求参数
 */
export interface ApplicationListParams {
  /** 页码 */
  page?: number
  /** 每页数量 */
  pageSize?: number
  /** 类型筛选 */
  type?: 'internal' | 'external'
  /** 状态筛选 */
  status?: 'active' | 'inactive'
  /** 名称搜索 */
  keyword?: string
}

/**
 * 应用列表响应
 */
export interface ApplicationListResponse {
  /** 应用列表 */
  list: OpenApiApplication[]
  /** 总数 */
  total: number
}

/**
 * API 密钥列表请求参数
 */
export interface ApiKeyListParams {
  /** 页码 */
  page?: number
  /** 每页数量 */
  pageSize?: number
  /** 应用 ID */
  applicationId?: string
  /** 状态筛选 */
  status?: 'active' | 'inactive'
}

/**
 * API 密钥列表响应
 */
export interface ApiKeyListResponse {
  /** 密钥列表 */
  list: ApiKey[]
  /** 总数 */
  total: number
}

/**
 * API 统计参数
 */
export interface ApiStatsParams {
  /** 开始日期 */
  startDate?: string
  /** 结束日期 */
  endDate?: string
  /** 应用 ID */
  applicationId?: string
}

/**
 * 获取应用列表
 */
export function getApplicationList(params?: ApplicationListParams) {
  return get<ApplicationListResponse>('/api/admin/openapi/applications', params)
}

/**
 * 获取应用详情
 */
export function getApplicationDetail(id: string) {
  return get<OpenApiApplication>(`/api/admin/openapi/applications/${id}`)
}

/**
 * 创建应用
 */
export function createApplication(data: {
  name: string
  description?: string
  type: 'internal' | 'external'
  callbackUrl?: string
  scopes: string[]
}) {
  return post<OpenApiApplication>('/api/admin/openapi/applications', data)
}

/**
 * 更新应用
 */
export function updateApplication(
  id: string,
  data: {
    name?: string
    description?: string
    callbackUrl?: string
    scopes?: string[]
    status?: 'active' | 'inactive'
  }
) {
  return post<OpenApiApplication>(`/api/admin/openapi/applications/${id}`, data)
}

/**
 * 删除应用
 */
export function deleteApplication(id: string) {
  return post(`/api/admin/openapi/applications/${id}/delete`)
}

/**
 * 获取 API 密钥列表
 */
export function getApiKeys(params?: ApiKeyListParams) {
  return get<ApiKeyListResponse>('/api/admin/openapi/api-keys', params)
}

/**
 * 获取 API 密钥详情
 */
export function getApiKeyDetail(id: string) {
  return get<ApiKey>(`/api/admin/openapi/api-keys/${id}`)
}

/**
 * 创建 API 密钥
 */
export function createApiKey(data: {
  applicationId: string
  name: string
  scopes: string[]
  expiresAt?: string
}) {
  return post<ApiKey & { key: string }>('/api/admin/openapi/api-keys', data)
}

/**
 * 更新 API 密钥
 */
export function updateApiKey(
  id: string,
  data: {
    name?: string
    scopes?: string[]
    status?: 'active' | 'inactive'
  }
) {
  return post<ApiKey>(`/api/admin/openapi/api-keys/${id}`, data)
}

/**
 * 删除 API 密钥
 */
export function deleteApiKey(id: string) {
  return post(`/api/admin/openapi/api-keys/${id}/delete`)
}

/**
 * 重置 API 密钥
 */
export function resetApiKey(id: string) {
  return post<ApiKey & { key: string }>(`/api/admin/openapi/api-keys/${id}/reset`)
}

/**
 * 获取 API 调用统计
 */
export function getApiStats(params?: ApiStatsParams) {
  return get<ApiStats>('/api/admin/openapi/stats', params)
}

/**
 * 获取应用权限配置
 */
export function getApplicationScopes() {
  return get<string[]>('/api/admin/openapi/scopes')
}
