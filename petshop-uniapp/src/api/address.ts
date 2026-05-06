import { get, post, put, del } from '@/utils/request'

/**
 * 地址信息
 */
export interface Address {
  id?: number
  userId?: number
  contactName: string
  phone: string
  province: string
  city: string
  district: string
  detailAddress: string
  isDefault: boolean
  createTime?: string
  updateTime?: string
}

/**
 * 获取地址列表
 * @returns 地址列表
 */
export const getList = () => {
  return get<Address[]>('/api/user/addresses')
}

/**
 * 获取地址详情
 * @param id 地址 ID
 * @returns 地址详情
 */
export const getDetail = (id: number) => {
  return get<Address>(`/api/user/addresses/${id}`)
}

/**
 * 创建新地址
 * @param data 地址信息（不包含 ID）
 * @returns 创建的地址信息
 */
export const create = (data: Omit<Address, 'id' | 'userId'>) => {
  return post<Address>('/api/user/addresses', data)
}

/**
 * 更新地址
 * @param id 地址 ID
 * @param data 更新的地址信息
 * @returns 更新后的地址信息
 */
export const update = (id: number, data: Partial<Address>) => {
  return put<Address>(`/api/user/addresses/${id}`, data)
}

/**
 * 删除地址
 * @param id 地址 ID
 */
export const deleteAddress = (id: number) => {
  return del(`/api/user/addresses/${id}`)
}

/**
 * 设为默认地址
 * @param id 地址 ID
 */
export const setDefault = (id: number) => {
  return put(`/api/user/addresses/${id}/default`)
}

export default {
  getList,
  getDetail,
  create,
  update,
  deleteAddress,
  setDefault
}
