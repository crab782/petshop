/**
 * 医疗记录 API 调用模块
 */
import request from './request'

import { api } from './axios'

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
  status: string
  createTime: string
  updateTime: string
}

export interface MedicalExamRecord {
  id: number
  examName: string
  examDate: string
  result: string
}

export interface MedicalPrescriptionItem {
  id: number
  medicineName: string
  specification: string
  quantity: number
  unit: string
  dosage: string
}

export interface MedicalHospitalization {
  id: number
  cageNumber: string
  status: string
  admissionDate: string
  dischargeDate?: string
  diagnosis: string
}

export interface MedicalSurgery {
  id: number
  surgeryName: string
  status: string
  surgeryDate: string
  surgeonName: string
  roomName: string
}

export interface MedicalRecordDetail extends MedicalRecord {
  petBreed?: string
  petGender?: string
  petAge?: number
  petWeight?: number
  visitDate?: string
  visitType?: string
  doctorName?: string
  examinations?: MedicalExamRecord[]
  prescriptions?: MedicalPrescriptionItem[]
  hospitalizations?: MedicalHospitalization[]
  surgeries?: MedicalSurgery[]
  notes?: string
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
export function getMedicalRecordDetail(id: number): Promise<MedicalRecordDetail> {
  return api.get<MedicalRecordDetail>(`/api/merchant/his/medical-record/${id}`)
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

/** Vue 侧病历模板列表兼容导出 */
export const getMedicalRecordTemplateList = (params?: any) =>
  request.get('/api/medical-record-templates', { params })
