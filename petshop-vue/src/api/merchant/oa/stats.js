import request from '@/api/request'

export function getDashboardStats() {
  return request({
    url: '/merchant/oa/stats/dashboard',
    method: 'get'
  })
}
