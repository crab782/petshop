import request from '../request'

export interface ApiKey {
  id: number
  applicationId: number
  applicationName: string
  keyName: string
  apiKey: string
  secretKey?: string
  type: 'test' | 'production'
  status: 'active' | 'inactive' | 'revoked'
  permissions: string[]
  expiresAt: string | null
  lastUsedAt: string | null
  createdAt: string
}

export interface ApiKeyListParams {
  page?: number
  size?: number
  applicationId?: number
  status?: string
  type?: string
}

export interface CreateApiKeyParams {
  applicationId: number
  keyName: string
  type: 'test' | 'production'
  permissions: string[]
  expiresAt?: string
}

export interface UpdateApiKeyPermissionsParams {
  permissions: string[]
}

export const getApiKeys = (params: ApiKeyListParams) => {
  return request.get<ApiKey[]>('/api/open-api/v1/api-keys', { params })
}

export const getApiKeyById = (id: number) => {
  return request.get<ApiKey>(`/api/open-api/v1/api-keys/${id}`)
}

export const createApiKey = (data: CreateApiKeyParams) => {
  return request.post<{ apiKey: ApiKey; secretKey?: string }>(
    '/api/open-api/v1/api-keys',
    data
  )
}

export const updateApiKey = (id: number, data: Partial<ApiKey>) => {
  return request.put<ApiKey>(`/api/open-api/v1/api-keys/${id}`, data)
}

export const deleteApiKey = (id: number) => {
  return request.delete<void>(`/api/open-api/v1/api-keys/${id}`)
}

export const rotateApiKey = (id: number) => {
  return request.post<{ apiKey: ApiKey; secretKey?: string }>(
    `/api/open-api/v1/api-keys/${id}/rotate`,
    {}
  )
}

export const revokeApiKey = (id: number) => {
  return request.post<ApiKey>(`/api/open-api/v1/api-keys/${id}/revoke`, {})
}

export const updateApiKeyPermissions = (id: number, data: UpdateApiKeyPermissionsParams) => {
  return request.put<ApiKey>(`/api/open-api/v1/api-keys/${id}/permissions`, data)
}
