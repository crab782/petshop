import request from '../request'


/* Vue API 兼容补齐 */
export const addServiceFeedback = (...args: any[]) => request.post('/api/service-feedback', args[0])

export const getQualityChecks = (...args: any[]) => request.get('/api/quality-checks', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const getServiceExceptions = (...args: any[]) => request.get('/api/service-exceptions', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const getServiceRecordDetail = (...args: any[]) => request.get('/api/service-record-detail', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const getServiceRecords = (...args: any[]) => request.get('/api/service-records', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const handleServiceException = (...args: any[]) => request.post('/api/service-exception', args[0])

export const reportServiceException = (...args: any[]) => request.post('/api/service-exception', args[0])

export const updateServiceRecord = (...args: any[]) => request.put('/api/service-record', args[0])

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type ServiceRecordDTO = any
export type PmsServiceQualityCheck = any
