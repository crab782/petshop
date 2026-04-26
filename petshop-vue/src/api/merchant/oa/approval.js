import request from '@/utils/request'

export function createApproval(data) {
  return request({
    url: '/merchant/oa/approvals',
    method: 'post',
    data
  })
}

export function getApprovalList(params) {
  return request({
    url: '/merchant/oa/approvals',
    method: 'get',
    params
  })
}

export function getApprovalDetail(id) {
  return request({
    url: `/merchant/oa/approvals/${id}`,
    method: 'get'
  })
}

export function approve(id, data) {
  return request({
    url: `/merchant/oa/approvals/${id}/approve`,
    method: 'post',
    data
  })
}

export function reject(id, data) {
  return request({
    url: `/merchant/oa/approvals/${id}/reject`,
    method: 'post',
    data
  })
}

export function withdraw(id) {
  return request({
    url: `/merchant/oa/approvals/${id}/withdraw`,
    method: 'post'
  })
}

export function getMyApprovals(params) {
  return request({
    url: '/merchant/oa/approvals/my',
    method: 'get',
    params
  })
}

export function getPendingApprovals(params) {
  return request({
    url: '/merchant/oa/approvals/pending',
    method: 'get',
    params
  })
}
