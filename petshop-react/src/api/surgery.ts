import request from './request'

/** 对应 Vue 侧业务模块 API（原 Vue 项目无独立文件，提供统一 REST 兼容） */
export const getSurgeryList = (params?: any) => request.get('/api/surgery', { params })
export const getSurgeryDetail = (id: number | string) => request.get(`/api/surgery/${id}`)
export const createSurgery = (data: any) => request.post('/api/surgery', data)
export const updateSurgery = (id: number | string, data: any) => request.put(`/api/surgery/${id}`, data)
export const deleteSurgery = (id: number | string) => request.delete(`/api/surgery/${id}`)

/* Vue API 兼容补齐 */
export const getSurgeries = (...args: any[]) => request.get('/api/surgeries', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const scheduleSurgery = (...args: any[]) => request.post('/api/surgery', args[0])

export default { getSurgeryList, getSurgeryDetail, createSurgery, updateSurgery, deleteSurgery }

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type Surgery = any
export type SurgeryScheduleRequest = any
