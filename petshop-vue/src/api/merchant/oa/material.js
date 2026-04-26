import request from '@/utils/request'

export function uploadMaterial(data) {
  return request({
    url: '/merchant/oa/materials/upload',
    method: 'post',
    data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function getMaterialList(params) {
  return request({
    url: '/merchant/oa/materials',
    method: 'get',
    params
  })
}

export function getMaterialDetail(id) {
  return request({
    url: `/merchant/oa/materials/${id}`,
    method: 'get'
  })
}

export function deleteMaterial(id) {
  return request({
    url: `/merchant/oa/materials/${id}`,
    method: 'delete'
  })
}

export function downloadMaterial(id) {
  return request({
    url: `/merchant/oa/materials/${id}/download`,
    method: 'post',
    responseType: 'blob'
  })
}

export function updateMaterialPermission(id, data) {
  return request({
    url: `/merchant/oa/materials/${id}/permission`,
    method: 'put',
    data
  })
}

export function getMyMaterials(params) {
  return request({
    url: '/merchant/oa/materials/my',
    method: 'get',
    params
  })
}
