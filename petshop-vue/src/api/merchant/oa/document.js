import request from '@/utils/request'

export function createDocument(data) {
  return request({
    url: '/merchant/oa/documents',
    method: 'post',
    data
  })
}

export function getDocumentList(params) {
  return request({
    url: '/merchant/oa/documents',
    method: 'get',
    params
  })
}

export function getDocumentDetail(id) {
  return request({
    url: `/merchant/oa/documents/${id}`,
    method: 'get'
  })
}

export function updateDocument(id, data) {
  return request({
    url: `/merchant/oa/documents/${id}`,
    method: 'put',
    data
  })
}

export function deleteDocument(id) {
  return request({
    url: `/merchant/oa/documents/${id}`,
    method: 'delete'
  })
}

export function publishDocument(id) {
  return request({
    url: `/merchant/oa/documents/${id}/publish`,
    method: 'post'
  })
}

export function readDocument(id) {
  return request({
    url: `/merchant/oa/documents/${id}/read`,
    method: 'post'
  })
}

export function getMyDocuments(params) {
  return request({
    url: '/merchant/oa/documents/my',
    method: 'get',
    params
  })
}
