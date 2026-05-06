import { get, post, put, del } from '@/utils/request'

/**
 * 药品状态枚举
 */
export type MedicineStatus = 'available' | 'unavailable' | 'out_of_stock'

/**
 * 药品信息
 */
export interface Medicine {
  id?: number
  name: string
  code?: string
  category?: string
  specification: string
  unit: string
  price: number
  costPrice?: number
  manufacturer?: string
  description?: string
  status: MedicineStatus
  stock?: number
  minStock?: number
  maxStock?: number
  createTime?: string
  updateTime?: string
}

/**
 * 药品列表查询参数
 */
export interface MedicineListParams {
  page?: number
  pageSize?: number
  keyword?: string
  category?: string
  status?: MedicineStatus
}

/**
 * 药品列表响应
 */
export interface MedicineListResponse {
  total: number
  data: Medicine[]
  totalPages: number
  pageSize: number
  page: number
}

/**
 * 创建药品请求参数
 */
export interface CreateMedicineParams {
  name: string
  code?: string
  category?: string
  specification: string
  unit: string
  price: number
  costPrice?: number
  manufacturer?: string
  description?: string
  minStock?: number
  maxStock?: number
}

/**
 * 更新药品请求参数
 */
export interface UpdateMedicineParams {
  name?: string
  code?: string
  category?: string
  specification?: string
  unit?: string
  price?: number
  costPrice?: number
  manufacturer?: string
  description?: string
  status?: MedicineStatus
  minStock?: number
  maxStock?: number
}

/**
 * 库存信息
 */
export interface Stock {
  id?: number
  medicineId: number
  medicineName: string
  specification: string
  currentStock: number
  minStock: number
  maxStock: number
  unit: string
  warehouseName?: string
  location?: string
  lastStockTime?: string
}

/**
 * 库存列表查询参数
 */
export interface StockListParams {
  page?: number
  pageSize?: number
  keyword?: string
  lowStock?: boolean
}

/**
 * 库存列表响应
 */
export interface StockListResponse {
  total: number
  data: Stock[]
  totalPages: number
  pageSize: number
  page: number
}

/**
 * 库存变动记录
 */
export interface StockRecord {
  id?: number
  medicineId: number
  medicineName: string
  changeType: 'in' | 'out' | 'adjustment'
  quantity: number
  reason: string
  beforeStock: number
  afterStock: number
  operatorName?: string
  createTime?: string
}

/**
 * 更新库存请求参数
 */
export interface UpdateStockParams {
  changeType: 'in' | 'out' | 'adjustment'
  quantity: number
  reason: string
}

/**
 * 获取药品列表
 * @param params 查询参数
 * @returns 药品列表
 */
export const getMerchantMedicines = (params?: MedicineListParams) => {
  return get<MedicineListResponse>('/api/merchant/medicines', params)
}

/**
 * 获取药品详情
 * @param id 药品 ID
 * @returns 药品详情
 */
export const getMerchantMedicineById = (id: number) => {
  return get<Medicine>(`/api/merchant/medicines/${id}`)
}

/**
 * 添加药品
 * @param data 创建参数
 * @returns 创建的药品
 */
export const createMerchantMedicine = (data: CreateMedicineParams) => {
  return post<Medicine>('/api/merchant/medicines', data)
}

/**
 * 更新药品
 * @param id 药品 ID
 * @param data 更新参数
 * @returns 更新后的药品
 */
export const updateMerchantMedicine = (id: number, data: UpdateMedicineParams) => {
  return put<Medicine>(`/api/merchant/medicines/${id}`, data)
}

/**
 * 删除药品
 * @param id 药品 ID
 */
export const deleteMerchantMedicine = (id: number) => {
  return del(`/api/merchant/medicines/${id}`)
}

/**
 * 获取库存列表
 * @param params 查询参数
 * @returns 库存列表
 */
export const getMerchantStockList = (params?: StockListParams) => {
  return get<StockListResponse>('/api/merchant/medicines/stock', params)
}

/**
 * 更新库存
 * @param medicineId 药品 ID
 * @param data 更新参数
 * @returns 更新后的库存
 */
export const updateMerchantStock = (medicineId: number, data: UpdateStockParams) => {
  return put<Stock>(`/api/merchant/medicines/${medicineId}/stock`, data)
}

/**
 * 获取库存变动记录
 * @param medicineId 药品 ID
 * @param params 查询参数
 * @returns 库存变动记录列表
 */
export const getStockRecords = (medicineId: number, params?: {
  page?: number
  pageSize?: number
}) => {
  return get<StockRecord[]>(`/api/merchant/medicines/${medicineId}/stock-records`, params)
}

export default {
  getMerchantMedicines,
  getMerchantMedicineById,
  createMerchantMedicine,
  updateMerchantMedicine,
  deleteMerchantMedicine,
  getMerchantStockList,
  updateMerchantStock,
  getStockRecords
}
