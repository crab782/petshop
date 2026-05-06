import request from '@/utils/request'

/**
 * 商户资质管理 API
 */

/**
 * 上传资质文件
 * @param data - 上传参数
 * @returns Promise
 */
export function uploadQualification(data: { merchantId: number; fileUrl: string; qualificationType: string }) {
  return request({
    url: '/api/merchant/qualification/upload',
    method: 'post',
    params: data
  })
}

/**
 * OCR识别资质文件
 * @param qualificationId - 资质ID
 * @returns Promise
 */
export function ocrRecognition(qualificationId: number) {
  return request({
    url: '/api/merchant/qualification/ocr',
    method: 'post',
    params: { qualificationId }
  })
}

/**
 * 提交资质审核
 * @param data - 资质信息
 * @returns Promise
 */
export function submitQualification(data: {
  merchantId: number
  qualificationType: string
  qualificationName: string
  fileUrl: string
  issueDate?: string
  expiryDate?: string
  ocrData?: string
}) {
  return request({
    url: '/api/merchant/qualification',
    method: 'post',
    data
  })
}

/**
 * 查询资质详情
 * @param id - 资质ID
 * @returns Promise
 */
export function getQualification(id: number) {
  return request({
    url: `/api/merchant/qualification/${id}`,
    method: 'get'
  })
}

/**
 * 审核资质
 * @param id - 资质ID
 * @param data - 审核信息
 * @returns Promise
 */
export function reviewQualification(id: number, data: {
  reviewResult: string
  reviewComment?: string
  reviewerId: number
}) {
  return request({
    url: `/api/merchant/qualification/${id}/review`,
    method: 'put',
    data
  })
}

/**
 * 获取资质列表
 * @param params - 查询参数
 * @returns Promise
 */
export function getQualificationList(params: { merchantId: number; status?: string }) {
  return request({
    url: '/api/merchant/qualification/list',
    method: 'get',
    params
  })
}

/**
 * 获取即将到期的资质
 * @param days - 天数
 * @returns Promise
 */
export function getExpiringQualifications(days: number = 30) {
  return request({
    url: '/api/merchant/qualification/expiring',
    method: 'get',
    params: { days }
  })
}
