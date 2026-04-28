import request from '../request'

export interface Permission {
  id: number
  name: string
  code: string
  description: string
  path: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  category: string
  parentId: number | null
  children?: Permission[]
  createdAt: string
  updatedAt: string
}

export interface PermissionGrantParams {
  applicationId: number
  permissionIds: number[]
}

export interface PermissionRevokeParams {
  applicationId: number
  permissionIds: number[]
}

export interface PermissionCheckParams {
  applicationId: number
  permissionCode: string
}

export interface PermissionCheckResult {
  hasPermission: boolean
  permission?: Permission
}

export const getPermissions = (params?: { category?: string }) => {
  return request.get<Permission[]>('/api/open-api/v1/permissions', { params })
}

export const getPermissionTree = () => {
  return request.get<Permission[]>('/api/open-api/v1/permissions/tree')
}

export const getPermissionById = (id: number) => {
  return request.get<Permission>(`/api/open-api/v1/permissions/${id}`)
}

export const createPermission = (data: Partial<Permission>) => {
  return request.post<Permission>('/api/open-api/v1/permissions', data)
}

export const updatePermission = (id: number, data: Partial<Permission>) => {
  return request.put<Permission>(`/api/open-api/v1/permissions/${id}`, data)
}

export const deletePermission = (id: number) => {
  return request.delete<void>(`/api/open-api/v1/permissions/${id}`)
}

export const grantPermissions = (data: PermissionGrantParams) => {
  return request.post<void>('/api/open-api/v1/permissions/grant', data)
}

export const revokePermissions = (data: PermissionRevokeParams) => {
  return request.post<void>('/api/open-api/v1/permissions/revoke', data)
}

export const checkPermission = (params: PermissionCheckParams) => {
  return request.get<PermissionCheckResult>('/api/open-api/v1/permissions/check', { params })
}

export const getApplicationPermissions = (applicationId: number) => {
  return request.get<Permission[]>(`/api/open-api/v1/permissions/application/${applicationId}`)
}
