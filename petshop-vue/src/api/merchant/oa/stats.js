import request from '@/utils/request'

export function getDashboardStats() {
  return request({
    url: '/merchant/oa/stats/dashboard',
    method: 'get'
  })
}
