import request from './request'

/** 对应 Vue 侧业务模块 API（原 Vue 项目无独立文件，提供统一 REST 兼容） */
export const getExaminationList = (params?: any) => request.get('/api/examination', { params })
export const getExaminationDetail = (id: number | string) => request.get(`/api/examination/${id}`)
export const createExamination = (data: any) => request.post('/api/examination', data)
export const updateExamination = (id: number | string, data: any) => request.put(`/api/examination/${id}`, data)
export const deleteExamination = (id: number | string) => request.delete(`/api/examination/${id}`)

/* Vue API 兼容补齐 */
export const getExamination = (...args: any[]) => request.get('/api/examination', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export const getExaminations = (...args: any[]) => request.get('/api/examinations', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export default { getExaminationList, getExaminationDetail, createExamination, updateExamination, deleteExamination }

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type ExaminationRequest = any
export type ExamItem = any
export type Examination = any
