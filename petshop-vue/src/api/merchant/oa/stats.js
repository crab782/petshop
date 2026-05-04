import request from '@/api/request'

export function getDashboardStats() {
  return request({
    url: '/merchant/oa/stats/dashboard',
    method: 'get'
  })
}

export function getApprovalStats() {
  return request({
    url: '/merchant/oa/stats/approval',
    method: 'get'
  })
}

export function getTaskStats() {
  return request({
    url: '/merchant/oa/stats/tasks',
    method: 'get'
  })
}

export function getMeetingStats() {
  return request({
    url: '/merchant/oa/stats/meetings',
    method: 'get'
  })
}

export function exportApprovalReport(params) {
  return request({
    url: '/merchant/oa/stats/approval/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

export function exportTaskReport(params) {
  return request({
    url: '/merchant/oa/stats/tasks/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

export function exportMeetingReport(params) {
  return request({
    url: '/merchant/oa/stats/meetings/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

export function exportComprehensiveReport(params) {
  return request({
    url: '/merchant/oa/stats/comprehensive/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
