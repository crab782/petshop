import { get, post, put, del } from '@/utils/request'

/**
 * 医疗记录信息
 */
export interface MedicalRecord {
  id?: number
  petId: number
  petName?: string
  title: string
  type: 'prescription' | 'vaccine' | 'checkup' | 'other'
  status: 'pending' | 'completed' | 'cancelled'
  visitDate: string
  departmentName?: string
  doctorName?: string
  vetName?: string
  symptoms?: string
  diagnosis?: string
  treatment?: string
  prescription?: string
  followUpDate?: string
  totalFee?: number
  attachments?: Array<{
    id: number
    fileName: string
    fileType: string
    fileSize: number
    fileUrl: string
    createdAt: string
  }>
  createTime?: string
  updateTime?: string
}

/**
 * 医疗记录列表响应
 */
export interface MedicalRecordListResponse {
  total: number
  data: MedicalRecord[]
  totalPages: number
  pageSize: number
  page: number
}

/**
 * 宠物信息
 */
export interface Pet {
  id: number
  name: string
  avatar?: string
  type?: string
  breed?: string
  age?: number
  weight?: number
}

/**
 * 获取医疗记录列表
 * @param petId 宠物 ID
 * @param params 查询参数
 * @returns 医疗记录列表
 */
export const getMedicalRecords = (petId: number, params?: {
  type?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return get<MedicalRecordListResponse>(`/api/user/pets/${petId}/medical-records`, params)
}

/**
 * 获取医疗记录详情
 * @param id 医疗记录 ID
 * @returns 医疗记录详情
 */
export const getMedicalRecordDetail = (id: number) => {
  return get<MedicalRecord>(`/api/user/medical-records/${id}`)
}

/**
 * 获取用户宠物列表
 * @returns 宠物列表
 */
export const getUserPets = () => {
  return get<Pet[]>('/api/user/pets')
}

/**
 * 创建医疗记录
 * @param data 医疗记录信息
 * @returns 创建的医疗记录
 */
export const createMedicalRecord = (data: {
  petId: number
  title: string
  type: string
  visitDate: string
  departmentName?: string
  doctorName?: string
  symptoms?: string
  diagnosis?: string
  treatment?: string
  prescription?: string
  followUpDate?: string
  totalFee?: number
}) => {
  return post<MedicalRecord>('/api/user/medical-records', data)
}

/**
 * 更新医疗记录
 * @param id 医疗记录 ID
 * @param data 更新数据
 * @returns 更新后的医疗记录
 */
export const updateMedicalRecord = (id: number, data: Partial<MedicalRecord>) => {
  return put<MedicalRecord>(`/api/user/medical-records/${id}`, data)
}

/**
 * 删除医疗记录
 * @param id 医疗记录 ID
 */
export const deleteMedicalRecord = (id: number) => {
  return del(`/api/user/medical-records/${id}`)
}

export default {
  getMedicalRecords,
  getMedicalRecordDetail,
  getUserPets,
  createMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord
}
