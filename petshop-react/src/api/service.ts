import request from './request'

/** 对应 Vue 侧业务模块 API（原 Vue 项目无独立文件，提供统一 REST 兼容） */
export const getServiceList = (params?: any) => request.get('/api/service', { params })
export const getServiceDetail = (id: number | string) => request.get(`/api/service/${id}`)
export const createService = (data: any) => request.post('/api/service', data)
export const updateService = (id: number | string, data: any) => request.put(`/api/service/${id}`, data)
export const deleteService = (id: number | string) => request.delete(`/api/service/${id}`)

/* Vue API 兼容补齐 */
export const getServices = (...args: any[]) => request.get('/api/services', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export default { getServiceList, getServiceDetail, createService, updateService, deleteService }
