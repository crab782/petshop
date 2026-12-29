import request from './request'

/** 对应 Vue 侧业务模块 API（原 Vue 项目无独立文件，提供统一 REST 兼容） */
export const getPetList = (params?: any) => request.get('/api/pet', { params })
export const getPetDetail = (id: number | string) => request.get(`/api/pet/${id}`)
export const createPet = (data: any) => request.post('/api/pet', data)
export const updatePet = (id: number | string, data: any) => request.put(`/api/pet/${id}`, data)
export const deletePet = (id: number | string) => request.delete(`/api/pet/${id}`)

/* Vue API 兼容补齐 */
export const searchPets = (...args: any[]) => request.get('/api/pets', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export default { getPetList, getPetDetail, createPet, updatePet, deletePet }

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type Pet = any
