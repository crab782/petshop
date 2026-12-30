import request from '@/api/request'

/**
 * 角色信息
 */
export interface Role {
  id: number
  merchantId: number
  name: string
  code: string
  description?: string
  permissions: string[]
  status: 'enabled' | 'disabled'
  createdAt: string
  updatedAt: string
}

/**
 * 角色详情
 */
export interface RoleDetail extends Role {
  menuPermissions: string[]
  apiPermissions: string[]
  dataPermissions: string[]
}

/**
 * 角色列表请求参数
 */
export interface RoleListParams {
  page: number
  pageSize: number
  name?: string
  status?: 'enabled' | 'disabled'
}

/**
 * 创建角色请求参数
 */
export interface RoleCreateRequest {
  name: string
  code: string
  description?: string
  permissions?: string[]
  menuPermissions?: string[]
  apiPermissions?: string[]
  dataPermissions?: string[]
}

/**
 * 更新角色请求参数
 */
export interface RoleUpdateRequest {
  name?: string
  code?: string
  description?: string
  permissions?: string[]
  menuPermissions?: string[]
  apiPermissions?: string[]
  dataPermissions?: string[]
  status?: 'enabled' | 'disabled'
}

/**
 * 权限信息
 */
export interface Permission {
  id: number
  name: string
  code: string
  type: 'menu' | 'api' | 'data'
  parentId?: number
  path?: string
  component?: string
  icon?: string
  sort: number
  status: 'enabled' | 'disabled'
  createdAt: string
}

/**
 * 获取角色列表
 */
export function getRoleList(params: RoleListParams) {
  return request.get<{ records: Role[]; total: number }>('/api/merchant/roles', { params })
}

/**
 * 获取角色详情
 */
export function getRoleDetail(id: number) {
  return request.get<RoleDetail>(`/api/merchant/roles/${id}`)
}

/**
 * 创建角色
 */
export function createRole(data: RoleCreateRequest) {
  return request.post<{ id: number }>('/api/merchant/roles', data)
}

/**
 * 更新角色
 */
export function updateRole(id: number, data: RoleUpdateRequest) {
  return request.put<RoleDetail>(`/api/merchant/roles/${id}`, data)
}

/**
 * 删除角色
 */
export function deleteRole(id: number) {
  return request.delete(`/api/merchant/roles/${id}`)
}

/**
 * 更新角色状态
 */
export function updateRoleStatus(id: number, data: { status: 'enabled' | 'disabled' }) {
  return request.put<Role>(`/api/merchant/roles/${id}/status`, data)
}

/**
 * 获取所有权限列表
 */
export function getPermissionList() {
  return request.get<Permission[]>('/api/merchant/permissions')
}

/**
 * 获取权限树
 */
export function getPermissionTree() {
  return request.get<Permission[]>('/api/merchant/permissions/tree')
}


/* Vue API 兼容补齐 */
export const assignPermissions = (id: number, data: any) => request.put(`/api/merchant/roles/${id}`, data)
