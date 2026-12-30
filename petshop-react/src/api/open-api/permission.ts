import request from '../request'

/** API 权限实体，对应 AdminApiPermissionController */
export interface ApiPermission {
  id: number
  appId: number
  apiPath: string
  apiName: string
  permissionType: 'read' | 'write' | 'admin' | string
  enabled?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface PermissionGrantParams {
  appId: number
  apiPath: string
  apiName: string
  permissionType?: string
}

export interface PermissionCheckParams {
  appId: number
  apiPath: string
}

const BASE = '/api/v1/admin/api-permissions'

/** 获取应用权限列表：GET /app/{appId} */
export const getPermissionsByAppId = (appId: number) => {
  return request.get<ApiPermission[]>(`${BASE}/app/${appId}`)
}

/** 授予权限：POST ?appId=&apiPath=&apiName=&permissionType= */
export const grantPermission = (data: PermissionGrantParams) => {
  return request.post<ApiPermission>(BASE, undefined, { params: data })
}

/** 撤销权限：DELETE /{id} */
export const revokePermission = (id: number) => {
  return request.delete<boolean>(`${BASE}/${id}`)
}

/** 检查权限：GET /check?appId=&apiPath= */
export const checkPermission = (params: PermissionCheckParams) => {
  return request.get<boolean>(`${BASE}/check`, { params })
}

const unavailable = (name: string): Promise<never> =>
  Promise.reject(new Error(`接口「${name}」后端未提供，暂不可用`))

/** @deprecated 后端无权限列表接口，请按应用查询 */
export const getPermissions = (_params?: unknown) => unavailable('权限列表')
/** @deprecated 后端无权限树接口 */
export const getPermissionTree = () => unavailable('权限树')
/** @deprecated 后端无权限详情接口 */
export const getPermissionById = (_id: number) => unavailable('权限详情')
/** @deprecated 后端无新建权限资源接口 */
export const createPermission = (_data?: unknown) => unavailable('新建权限')
/** @deprecated 后端无更新权限接口 */
export const updatePermission = (_id: number, _data?: unknown) => unavailable('更新权限')
/** @deprecated 后端无删除权限接口，请使用撤销权限 */
export const deletePermission = (_id: number) => unavailable('删除权限')
/** @deprecated 后端无批量授权接口 */
export const grantPermissions = (_data?: unknown) => unavailable('批量授权')
/** @deprecated 后端无批量撤销接口 */
export const revokePermissions = (_data?: unknown) => unavailable('批量撤销')
/** @deprecated 后端无此查询接口 */
export const getApplicationPermissions = (_applicationId: number) => unavailable('应用权限列表')
