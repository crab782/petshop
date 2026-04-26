import request from '@/utils/request'

export function getRoleList(params) {
  return request({
    url: '/merchant/role/list',
    method: 'get',
    params
  })
}

export function getRoleDetail(id) {
  return request({
    url: `/merchant/role/${id}`,
    method: 'get'
  })
}

export function createRole(data) {
  return request({
    url: '/merchant/role',
    method: 'post',
    data
  })
}

export function updateRole(id, data) {
  return request({
    url: `/merchant/role/${id}`,
    method: 'put',
    data
  })
}

export function deleteRole(id) {
  return request({
    url: `/merchant/role/${id}`,
    method: 'delete'
  })
}

export function assignPermissions(roleId, data) {
  return request({
    url: `/merchant/role/${roleId}/permissions`,
    method: 'post',
    data
  })
}
