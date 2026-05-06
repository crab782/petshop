/**
 * 医疗记录 API 调用模块
 */
import { api } from './index'

/**
 * 医疗记录数据类型
 */
export interface MedicalRecord {
  id: number
  petId: number
  petName: string
  petType: string
  ownerId: number
  ownerName: string
  ownerPhone: string
  chiefComplaint: string
  diagnosis: string
  treatmentPlan: string
  status: 'treatment' | 'completed' | 'discharged'
  createTime: string
  updateTime: string
}

/**
 * 病历创建请求
 */
export interface RecordCreateRequest {
  petId: number
  chiefComplaint: string
  diagnosis?: string
  treatmentPlan?: string
  status?: string
}

/**
 * 病历更新请求
 */
export interface RecordUpdateRequest {
  chiefComplaint?: string
  diagnosis?: string
  treatmentPlan?: string
  status?: string
}

/**
 * 获取医疗记录列表
 */
export function getMedicalRecordList(params?: {
  page?: number
  size?: number
  petName?: string
  ownerName?: string
  status?: string
  startDate?: string
  endDate?: string
}) {
  return api.get<{
    total: number
    data: MedicalRecord[]
  }>('/api/merchant/his/medical-record', { params })
}

/**
 * 获取医疗记录详情
 */
export function getMedicalRecordDetail(id: number) {
  return api.get<MedicalRecord>(`/api/merchant/his/medical-record/${id}`)
}

/**
 * 创建医疗记录
 */
export function createMedicalRecord(data: RecordCreateRequest) {
  return api.post('/api/merchant/his/medical-record', data)
}

/**
 * 更新医疗记录
 */
export function updateMedicalRecord(id: number, data: RecordUpdateRequest) {
  return api.put(`/api/merchant/his/medical-record/${id}`, data)
}

/**
 * 删除医疗记录
 */
export function deleteMedicalRecord(id: number) {
  return api.delete(`/api/merchant/his/medical-record/${id}`)
}
