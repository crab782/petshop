import request from '@/utils/request'

export function getStaffList(params) {
  return request({
    url: '/merchant/staff/list',
    method: 'get',
    params
  })
}

export function getStaffDetail(id) {
  return request({
    url: `/merchant/staff/${id}`,
    method: 'get'
  })
}

export function createStaff(data) {
  return request({
    url: '/merchant/staff',
    method: 'post',
    data
  })
}

export function updateStaff(id, data) {
  return request({
    url: `/merchant/staff/${id}`,
    method: 'put',
    data
  })
}

export function deleteStaff(id) {
  return request({
    url: `/merchant/staff/${id}`,
    method: 'delete'
  })
}

export function updateStaffRole(id, data) {
  return request({
    url: `/merchant/staff/${id}/role`,
    method: 'put',
    data
  })
}

export function updateStaffStatus(id, data) {
  return request({
    url: `/merchant/staff/${id}/status`,
    method: 'put',
    data
  })
}
