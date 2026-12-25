import request from '@/api/request'

/**
 * 商户 KYC 认证管理 API
 */

/**
 * 身份证 OCR 识别
 * @param data - OCR 识别请求参数
 * @returns Promise
 */
export function idCardOCR(data: { idCardFront: string; idCardBack: string }) {
  return request({
    url: '/api/merchant/kyc/idcard-ocr',
    method: 'post',
    data
  })
}

/**
 * 人脸识别比对
 * @param data - 人脸识别请求参数
 * @returns Promise
 */
export function faceRecognition(data: { facePhoto: string; idCardPhoto: string }) {
  return request({
    url: '/api/merchant/kyc/face-recognition',
    method: 'post',
    data
  })
}

/**
 * 提交 KYC 认证申请
 * @param data - KYC 认证信息
 * @returns Promise
 */
export function submitKYC(data: {
  merchantId: number
  kycType: string
  legalName: string
  idCardNumber: string
  idCardFront: string
  idCardBack: string
  facePhoto: string
  bankName: string
  bankAccount: string
  bankAccountName: string
}) {
  return request({
    url: '/api/merchant/kyc',
    method: 'post',
    data
  })
}

/**
 * 根据 ID 查询认证状态
 * @param id - 认证 ID
 * @returns Promise
 */
export function getKYCById(id: number) {
  return request({
    url: `/api/merchant/kyc/${id}`,
    method: 'get'
  })
}

/**
 * 根据商户 ID 查询认证列表
 * @param merchantId - 商户 ID
 * @returns Promise
 */
export function getKYCByMerchantId(merchantId: number) {
  return request({
    url: `/api/merchant/kyc/merchant/${merchantId}`,
    method: 'get'
  })
}

/**
 * 审核 KYC 认证
 * @param id - 认证 ID
 * @param data - 审核信息
 * @returns Promise
 */
export function reviewKYC(id: number, data: {
  status: string
  reviewComment?: string
  rejectionReason?: string
}) {
  return request({
    url: `/api/merchant/kyc/${id}/review`,
    method: 'put',
    data
  })
}

/**
 * 获取 KYC 认证列表（分页）
 * @param params - 查询参数
 * @returns Promise
 */
export function getKYCList(params: {
  pageNum?: number
  pageSize?: number
  status?: string
  kycType?: string
}) {
  return request({
    url: '/api/merchant/kyc/list',
    method: 'get',
    params
  })
}
