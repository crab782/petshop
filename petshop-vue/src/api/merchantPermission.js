import request from '@/api/request'

export function getPermissionList() {
  return request({
    url: '/merchant/permission/list',
    method: 'get'
  })
}
