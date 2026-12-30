import request from '../request'

export type { ServiceRecordDTO, PmsServiceQualityCheck } from '../pmsServiceRecord'

/**
 * 获取服务记录列表
 */
export function getServiceRecords(params?: any) {
  return request.get('/api/merchant/pms/service-records', { params })
}

/**
 * 创建服务记录
 */
export function createServiceRecord(data: any) {
  return request.post('/api/merchant/pms/service-records', data)
}

/**
 * 获取服务记录详情
 */
export function getServiceRecordDetail(id: number) {
  return request.get(`/api/merchant/pms/service-records/${id}`)
}

/**
 * 更新服务记录
 */
export function updateServiceRecord(id: number, data: any) {
  return request.put(`/api/merchant/pms/service-records/${id}`, data)
}

/**
 * 添加服务反馈
 */
export function addServiceFeedback(id: number, data: any) {
  return request.post(`/api/merchant/pms/service-records/${id}/feedback`, data)
}

/**
 * 获取质量检查结果
 */
export function getQualityChecks(id: number) {
  return request.get(`/api/merchant/pms/service-records/${id}/quality`)
}

/**
 * 创建质量检查
 */
export function createQualityCheck(id: number, data: any) {
  return request.post(`/api/merchant/pms/service-records/${id}/quality`, data)
}

/**
 * 获取服务异常列表
 */
export function getServiceExceptions(params?: any) {
  return request.get('/api/merchant/pms/service-exceptions', { params })
}

/**
 * 上报服务异常
 */
export function reportServiceException(data: any) {
  return request.post('/api/merchant/pms/service-exceptions', data)
}

/**
 * 处理服务异常
 */
export function handleServiceException(id: number, data: any) {
  return request.put(`/api/merchant/pms/service-exceptions/${id}`, data)
}

/**
 * 获取服务改进列表
 */
export function getServiceImprovements(params?: any) {
  return request.get('/api/merchant/pms/service-improvements', { params })
}

/**
 * 创建服务改进
 */
export function createServiceImprovement(data: any) {
  return request.post('/api/merchant/pms/service-improvements', data)
}

/**
 * 更新服务改进
 */
export function updateServiceImprovement(id: number, data: any) {
  return request.put(`/api/merchant/pms/service-improvements/${id}`, data)
}

/**
 * 获取服务过程统计
 */
export function getServiceProcessStats(recordId: number) {
  return request.get(`/api/merchant/pms/service-process/${recordId}/stats`)
}
