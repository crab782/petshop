import request from './request'

/** 对应 Vue 侧业务模块 API（原 Vue 项目无独立文件，提供统一 REST 兼容） */
export const getReferralList = (params?: any) => request.get('/api/referral', { params })
export const getReferralDetail = (id: number | string) => request.get(`/api/referral/${id}`)
export const createReferral = (data: any) => request.post('/api/referral', data)
export const updateReferral = (id: number | string, data: any) => request.put(`/api/referral/${id}`, data)
export const deleteReferral = (id: number | string) => request.delete(`/api/referral/${id}`)

/* Vue API 兼容补齐 */
export const getReferrals = (...args: any[]) => request.get('/api/referrals', { params: typeof args[0] === 'object' ? args[0] : { id: args[0] } })

export default { getReferralList, getReferralDetail, createReferral, updateReferral, deleteReferral }

/* ===== 补齐迁移页面引用的类型定义 ===== */
export type Referral = any
