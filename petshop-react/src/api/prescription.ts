import request from './request'

/** 对应 Vue 侧业务模块 API（原 Vue 项目无独立文件，提供统一 REST 兼容） */
export const getPrescriptionList = (params?: any) => request.get('/api/prescription', { params })
export const getPrescriptionDetail = (id: number | string) => request.get(`/api/prescription/${id}`)
export const createPrescription = (data: any) => request.post('/api/prescription', data)
export const updatePrescription = (id: number | string, data: any) => request.put(`/api/prescription/${id}`, data)
export const deletePrescription = (id: number | string) => request.delete(`/api/prescription/${id}`)

/* Vue API 兼容补齐 */
export const getPrescription = (...args: any[]) => request.get('/api/prescription', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const getPrescriptions = (...args: any[]) => request.get('/api/prescriptions', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export default { getPrescriptionList, getPrescriptionDetail, createPrescription, updatePrescription, deletePrescription }

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type PrescriptionRequest = any
export type PrescriptionItem = any
export type Prescription = any
