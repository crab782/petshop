import request from './request'

/** 对应 Vue 侧业务模块 API（原 Vue 项目无独立文件，提供统一 REST 兼容） */
export const getMedicineList = (params?: any) => request.get('/api/medicine', { params })
export const getMedicineDetail = (id: number | string) => request.get(`/api/medicine/${id}`)
export const createMedicine = (data: any) => request.post('/api/medicine', data)
export const updateMedicine = (id: number | string, data: any) => request.put(`/api/medicine/${id}`, data)
export const deleteMedicine = (id: number | string) => request.delete(`/api/medicine/${id}`)

/* Vue API 兼容补齐 */
export const searchMedicines = (...args: any[]) => request.get('/api/medicines', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export default { getMedicineList, getMedicineDetail, createMedicine, updateMedicine, deleteMedicine }
