import request from './request'

/** 对应 Vue 侧业务模块 API（原 Vue 项目无独立文件，提供统一 REST 兼容） */
export const getHospitalizationList = (params?: any) => request.get('/api/hospitalization', { params })
export const getHospitalizationDetail = (id: number | string) => request.get(`/api/hospitalization/${id}`)
export const createHospitalization = (data: any) => request.post('/api/hospitalization', data)
export const updateHospitalization = (id: number | string, data: any) => request.put(`/api/hospitalization/${id}`, data)
export const deleteHospitalization = (id: number | string) => request.delete(`/api/hospitalization/${id}`)

/* Vue API 兼容补齐 */
export const admitPatient = (...args: any[]) => request.post('/api/patient', args[0])

export const dischargePatient = (...args: any[]) => request.post('/api/patient', args[0])

export const getHospitalizations = (...args: any[]) => request.get('/api/hospitalizations', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export default { getHospitalizationList, getHospitalizationDetail, createHospitalization, updateHospitalization, deleteHospitalization }

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type AdmissionRequest = any
export type HospitalizationRecord = any
