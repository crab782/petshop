import { get, post, put, del } from '@/utils/request'

/**
 * 病历状态枚举
 */
export type MedicalRecordStatus = 'initial' | 'treatment' | 'completed' | 'archived'

/**
 * 宠物类型枚举
 */
export type PetType = 'cat' | 'dog' | 'rabbit' | 'bird' | 'other'

/**
 * 宠物性别枚举
 */
export type PetGender = 'male' | 'female'

/**
 * SOAP 格式记录
 */
export interface SOAPRecord {
  /** 主观信息 (Subjective) - 患者或家属描述的症状 */
  subjective?: string
  /** 客观信息 (Objective) - 医生观察到的体征 */
  objective?: string
  /** 评估信息 (Assessment) - 医生的诊断和评估 */
  assessment?: string
  /** 计划信息 (Plan) - 治疗计划和后续安排 */
  plan?: string
}

/**
 * 检查报告
 */
export interface ExaminationReport {
  id?: number
  name: string
  type: string
  result: string
  imageUrl?: string
  reportDate: string
}

/**
 * 处方药品
 */
export interface PrescriptionMedicine {
  medicineId: number
  medicineName: string
  specification: string
  usage: string
  dosage: string
  frequency: string
  quantity: number
  unit: string
  price: number
}

/**
 * 病历信息
 */
export interface MedicalRecord {
  id?: number
  petId: number
  petName?: string
  petType?: PetType
  petBreed?: string
  petAge?: number
  petGender?: PetGender
  weight?: number
  ownerName: string
  ownerPhone?: string
  chiefComplaint: string
  presentIllnessHistory?: string
  pastMedicalHistory?: string
  temperature?: number
  heartRate?: number
  respiratoryRate?: number
  physicalExamination?: string
  initialDiagnosis: string
  finalDiagnosis?: string
  treatmentPlan?: string
  advice?: string
  status: MedicalRecordStatus
  soap?: SOAPRecord
  examinationReports?: ExaminationReport[]
  prescriptions?: PrescriptionMedicine[]
  images?: string[]
  createTime?: string
  updateTime?: string
}

/**
 * 病历列表查询参数
 */
export interface MedicalRecordListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: MedicalRecordStatus
  startDate?: string
  endDate?: string
}

/**
 * 病历列表响应
 */
export interface MedicalRecordListResponse {
  total: number
  data: MedicalRecord[]
  totalPages: number
  pageSize: number
  page: number
}

/**
 * 创建病历请求参数
 */
export interface CreateMedicalRecordParams {
  petId: number
  chiefComplaint: string
  presentIllnessHistory?: string
  pastMedicalHistory?: string
  temperature?: number
  heartRate?: number
  respiratoryRate?: number
  weight?: number
  initialDiagnosis: string
  treatmentPlan?: string
  advice?: string
}

/**
 * 更新病历请求参数
 */
export interface UpdateMedicalRecordParams {
  chiefComplaint?: string
  presentIllnessHistory?: string
  pastMedicalHistory?: string
  physicalExamination?: string
  initialDiagnosis?: string
  finalDiagnosis?: string
  treatmentPlan?: string
  advice?: string
  status?: MedicalRecordStatus
  temperature?: number
  heartRate?: number
  respiratoryRate?: number
  weight?: number
  soap?: SOAPRecord
}

/**
 * 获取病历列表
 * @param params 查询参数
 * @returns 病历列表
 */
export const getMerchantMedicalRecords = (params?: MedicalRecordListParams) => {
  return get<MedicalRecordListResponse>('/api/merchant/medical-records', params)
}

/**
 * 获取病历详情
 * @param id 病历 ID
 * @returns 病历详情
 */
export const getMerchantMedicalRecordById = (id: number) => {
  return get<MedicalRecord>(`/api/merchant/medical-records/${id}`)
}

/**
 * 创建病历
 * @param data 创建参数
 * @returns 创建的病历
 */
export const createMerchantMedicalRecord = (data: CreateMedicalRecordParams) => {
  return post<MedicalRecord>('/api/merchant/medical-records', data)
}

/**
 * 更新病历
 * @param id 病历 ID
 * @param data 更新参数
 * @returns 更新后的病历
 */
export const updateMerchantMedicalRecord = (id: number, data: UpdateMedicalRecordParams) => {
  return put<MedicalRecord>(`/api/merchant/medical-records/${id}`, data)
}

/**
 * 删除病历
 * @param id 病历 ID
 */
export const deleteMerchantMedicalRecord = (id: number) => {
  return del(`/api/merchant/medical-records/${id}`)
}

/**
 * 归档病历
 * @param id 病历 ID
 * @returns 归档后的病历
 */
export const archiveMedicalRecord = (id: number) => {
  return put<MedicalRecord>(`/api/merchant/medical-records/${id}/archive`, {})
}

export default {
  getMerchantMedicalRecords,
  getMerchantMedicalRecordById,
  createMerchantMedicalRecord,
  updateMerchantMedicalRecord,
  deleteMerchantMedicalRecord,
  archiveMedicalRecord
}
