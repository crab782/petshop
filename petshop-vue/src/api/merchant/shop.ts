import request from '../request'

/**
 * 店铺信息相关 API
 */

/**
 * 店铺信息接口
 */
export interface ShopInfo {
  id: number
  name: string
  contactPerson?: string
  phone?: string
  email?: string
  address?: string
  logo?: string
  description?: string
  businessLicense?: string
  businessScope?: string
  openingHours?: {
    startTime: string
    endTime: string
  }
  status: 'pending' | 'approved' | 'rejected'
  createdAt?: string
  updatedAt?: string
}

/**
 * 店铺更新数据
 */
export interface ShopUpdateData {
  name?: string
  contactPerson?: string
  phone?: string
  email?: string
  address?: string
  logo?: string
  description?: string
  businessLicense?: string
  businessScope?: string
  openingHours?: {
    startTime: string
    endTime: string
  }
}

/**
 * 获取店铺信息
 */
export const getShopInfo = () => {
  return request.get<ShopInfo>('/api/merchant/shop/info')
}

/**
 * 更新店铺信息
 */
export const updateShopInfo = (data: ShopUpdateData) => {
  return request.put<ShopInfo>('/api/merchant/shop/info', data)
}

/**
 * 获取店铺状态
 */
export const getShopStatus = () => {
  return request.get<{ isOpen: boolean; status: string }>('/api/merchant/shop/status')
}

/**
 * 更新店铺营业状态
 */
export const updateShopStatus = (isOpen: boolean) => {
  return request.put<{ isOpen: boolean }>('/api/merchant/shop/status', { isOpen })
}

/**
 * 店铺审核状态
 */
export interface ShopAuditStatus {
  status: 'pending' | 'approved' | 'rejected'
  rejectReason?: string
  auditTime?: string
  auditorName?: string
}

/**
 * 获取店铺审核状态
 */
export const getShopAuditStatus = () => {
  return request.get<ShopAuditStatus>('/api/merchant/shop/audit-status')
}
