import request from './request'

/** 对应 Vue 侧业务模块 API（原 Vue 项目无独立文件，提供统一 REST 兼容） */
export const getTreatmentList = (params?: any) => request.get('/api/treatment', { params })
export const getTreatmentDetail = (id: number | string) => request.get(`/api/treatment/${id}`)
export const createTreatment = (data: any) => request.post('/api/treatment', data)
export const updateTreatment = (id: number | string, data: any) => request.put(`/api/treatment/${id}`, data)
export const deleteTreatment = (id: number | string) => request.delete(`/api/treatment/${id}`)

/* Vue API 兼容补齐 */
export const getTreatmentOrders = (...args: any[]) => request.get('/api/treatment-orders', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export default { getTreatmentList, getTreatmentDetail, createTreatment, updateTreatment, deleteTreatment }

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type TreatmentOrder = any
