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

const unavailable = (name: string): Promise<never> =>
  Promise.reject(new Error(`接口「${name}」后端未提供，暂不可用`))

/** @deprecated 管理端无 API Key 接口（仅开发者端 /api/v1/developer/api-keys 提供），平台端不可用 */
export const getApiKeys = (_params?: ApiKeyListParams) => unavailable('API Key 列表')
export const getApiKeyById = (_id: number) => unavailable('API Key 详情')
export const createApiKey = (_data?: CreateApiKeyParams) => unavailable('创建 API Key')
export const updateApiKey = (_id: number, _data?: Partial<ApiKey>) => unavailable('更新 API Key')
export const deleteApiKey = (_id: number) => unavailable('删除 API Key')
export const rotateApiKey = (_id: number) => unavailable('轮换 API Key')
export const revokeApiKey = (_id: number) => unavailable('吊销 API Key')
export const updateApiKeyPermissions = (_id: number, _data?: UpdateApiKeyPermissionsParams) =>
  unavailable('更新 API Key 权限')
