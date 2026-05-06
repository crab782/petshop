import { get, post, put, del } from '@/utils/request'

/**
 * 处方状态枚举
 */
export type PrescriptionStatus = 'pending' | 'dispensing' | 'completed' | 'cancelled'

/**
 * 处方药品信息
 */
export interface PrescriptionMedicineItem {
  medicineId: number
  medicineName: string
  specification: string
  usage: string
  dosage: string
  frequency: string
  quantity: number
  unit: string
  price: number
  total: number
}

/**
 * 处方信息
 */
export interface Prescription {
  id?: number
  prescriptionNo: string
  petId: number
  petName?: string
  ownerId?: number
  ownerName?: string
  ownerPhone?: string
  medicalRecordId?: number
  doctorName?: string
  status: PrescriptionStatus
  items: PrescriptionMedicineItem[]
  totalAmount: number
  usageInstructions?: string
  notes?: string
  dispensingTime?: string
  createTime?: string
  updateTime?: string
}

/**
 * 处方列表查询参数
 */
export interface PrescriptionListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: PrescriptionStatus
  startDate?: string
  endDate?: string
}

/**
 * 处方列表响应
 */
export interface PrescriptionListResponse {
  total: number
  data: Prescription[]
  totalPages: number
  pageSize: number
  page: number
}

/**
 * 创建处方请求参数
 */
export interface CreatePrescriptionParams {
  petId: number
  medicalRecordId?: number
  usageInstructions?: string
  notes?: string
  items: Array<{
    medicineId: number
    quantity: number
    usage: string
    dosage: string
    frequency: string
  }>
}

/**
 * 更新处方请求参数
 */
export interface UpdatePrescriptionParams {
  usageInstructions?: string
  notes?: string
  status?: PrescriptionStatus
  items?: Array<{
    medicineId: number
    quantity: number
    usage: string
    dosage: string
    frequency: string
  }>
}

/**
 * 获取处方列表
 * @param params 查询参数
 * @returns 处方列表
 */
export const getMerchantPrescriptions = (params?: PrescriptionListParams) => {
  return get<PrescriptionListResponse>('/api/merchant/prescriptions', params)
}

/**
 * 获取处方详情
 * @param id 处方 ID
 * @returns 处方详情
 */
export const getMerchantPrescriptionById = (id: number) => {
  return get<Prescription>(`/api/merchant/prescriptions/${id}`)
}

/**
 * 创建处方
 * @param data 创建参数
 * @returns 创建的处方
 */
export const createMerchantPrescription = (data: CreatePrescriptionParams) => {
  return post<Prescription>('/api/merchant/prescriptions', data)
}

/**
 * 更新处方
 * @param id 处方 ID
 * @param data 更新参数
 * @returns 更新后的处方
 */
export const updateMerchantPrescription = (id: number, data: UpdatePrescriptionParams) => {
  return put<Prescription>(`/api/merchant/prescriptions/${id}`, data)
}

/**
 * 删除处方
 * @param id 处方 ID
 */
export const deleteMerchantPrescription = (id: number) => {
  return del(`/api/merchant/prescriptions/${id}`)
}

/**
 * 发药
 * @param id 处方 ID
 * @returns 发药后的处方
 */
export const dispensePrescription = (id: number) => {
  return put<Prescription>(`/api/merchant/prescriptions/${id}/dispense`, {})
}

export default {
  getMerchantPrescriptions,
  getMerchantPrescriptionById,
  createMerchantPrescription,
  updateMerchantPrescription,
  deleteMerchantPrescription,
  dispensePrescription
}
