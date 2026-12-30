import request from '@/api/request'

export interface Permission {
  id: number
  name: string
  code?: string
  description?: string
  [key: string]: any
}

export interface Role {
  id: number
  name: string
  description?: string
  permissions?: Array<number | Permission> | null
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface RolePageResponse {
  data?: Role[]
  list?: Role[]
  records?: Role[]
  total?: number
  page?: number
  pageSize?: number
  totalPages?: number
  [key: string]: any
}

export interface RolePayload {
  name: string
  description?: string
  permissions?: number[]
}

/** 分页获取角色列表 GET /api/admin/roles */
export const getRoles = (params?: { page?: number; pageSize?: number }) =>
  request.get<RolePageResponse>('/api/admin/roles', { params })

/** 获取权限列表 GET /api/admin/permissions */
export const getPermissions = () =>
  request.get<Permission[]>('/api/admin/permissions')

/** 新增角色 POST /api/admin/roles */
export const createRole = (data: RolePayload) =>
  request.post<Role>('/api/admin/roles', data)

/** 更新角色 PUT /api/admin/roles/{id} */
export const updateRole = (id: number, data: RolePayload) =>
  request.put<Role>(`/api/admin/roles/${id}`, data)

/** 删除角色 DELETE /api/admin/roles/{id} */
export const deleteRole = (id: number) =>
  request.delete(`/api/admin/roles/${id}`)
