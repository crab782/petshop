/**
 * HIS 系统 API 调用模块
 */
import { api } from './axios'

/**
 * HIS 仪表盘数据类型
 */
export interface HISDashboardData {
  medicalRecordCount: number
  treatmentCount: number
  examinationCount: number
  operatingRoomCount: number
  medicineCount: number
  hospitalizationCount: number
  todayAppointments: number
  pendingTreatments: number
  revenueToday: number
}

/**
 * 病历数据类型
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
  initialDiagnosis: string
  diagnosis: string
  finalDiagnosis?: string
  advice?: string
  petAge?: string
  petGender?: string
  petBreed?: string
  physicalExamination?: string
  presentIllnessHistory?: string
  pastMedicalHistory?: string
  petWeight?: number
  weight?: number
  temperature?: number
  heartRate?: number
  respiratoryRate?: number
  treatmentPlan: string
  status: 'initial' | 'treatment' | 'completed' | 'archived'
  createTime: string
  updateTime: string
}

/**
 * 诊疗数据类型
 */
export interface Treatment {
  id: number
  medicalRecordId: number
  petId: number
  petName: string
  petType: string
  petBreed?: string
  petAge?: string | number
  petGender?: string
  petWeight?: string | number
  ownerId: number
  ownerName: string
  ownerPhone?: string
  doctorId: number
  doctorName: string
  treatmentType: 'internal' | 'surgical' | 'rehabilitation' | 'other'
  diagnosis: string
  treatmentPlan: string
  prescription: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  createTime: string
  updateTime: string
}

/**
 * 检查检验数据类型
 */
export interface Examination {
  id: number
  medicalRecordId: number
  petId: number
  petName: string
  petType: string
  ownerId: number
  ownerName: string
  examinationType: 'blood' | 'xray' | 'ultrasound' | 'biochemistry' | 'urine' | 'feces' | 'skin' | 'other' | ''
  examinationName: string
  result: string
  reportUrl: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  createTime: string
  updateTime: string
}

/**
 * 手术室数据类型
 */
export interface OperatingRoom {
  id: number
  name: string
  type: string
  status: 'available' | 'in_use' | 'maintenance'
  capacity: number
  equipment: string
  schedule: Array<{
    id: number
    petName: string
    surgeryName: string
    startTime: string
    endTime: string
    doctorName: string
  }>
}

/**
 * 药品数据类型
 */
export interface Medicine {
  id: number
  name: string
  type: string
  specification: string
  manufacturer: string
  price: number
  costPrice?: number
  stock: number
  minStock?: number
  maxStock?: number
  unit: string
  prescriptionRequired: boolean
  approvalNumber?: string
  expiryDate?: string
  storageCondition?: string
  usage?: string
  dosage?: string
  contraindications?: string
  sideEffects?: string
  status: 'available' | 'out_of_stock' | 'discontinued'
  createTime: string
  updateTime: string
}

/**
 * 住院数据类型
 */
export interface Hospitalization {
  id: number
  medicalRecordId: number
  petId: number
  petName: string
  petType: string
  petBreed: string
  petAge?: string | number
  petWeight?: string | number
  ownerId: number
  ownerName: string
  ownerPhone: string
  roomNumber: string
  bedNumber: string
  admissionDate: string
  expectedDischargeDate: string
  actualDischargeDate: string | null
  chiefComplaint: string
  diagnosis: string
  status: 'hospitalized' | 'discharged'
  notes: string
  createTime: string
  updateTime: string
}

/**
 * 获取 HIS 仪表盘数据
 */
export function getHISDashboard() {
  return api.get<HISDashboardData>('/api/merchant/his/dashboard')
}

/**
 * 获取病历列表
 */
export function getMedicalRecordList(params?: {
  page?: number
  pageSize?: number
  keyword?: string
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
 * 获取病历详情
 */
export function getMedicalRecordDetail(id: number) {
  return api.get<MedicalRecord>(`/api/merchant/his/medical-record/${id}`)
}

/**
 * 创建病历
 */
export function createMedicalRecord(data: Partial<MedicalRecord>) {
  return api.post('/api/merchant/his/medical-record', data)
}

/**
 * 更新病历
 */
export function updateMedicalRecord(id: number, data: Partial<MedicalRecord>) {
  return api.put(`/api/merchant/his/medical-record/${id}`, data)
}

/**
 * 删除病历
 */
export function deleteMedicalRecord(id: number) {
  return api.delete(`/api/merchant/his/medical-record/${id}`)
}

/**
 * 获取诊疗列表
 */
export function getTreatmentList(params?: {
  page?: number
  pageSize?: number
  keyword?: string
  treatmentType?: string
  status?: string
  startDate?: string
  endDate?: string
}) {
  return api.get<{
    total: number
    data: Treatment[]
  }>('/api/merchant/his/treatment', { params })
}

/**
 * 获取诊疗详情
 */
export function getTreatmentDetail(id: number) {
  return api.get<Treatment>(`/api/merchant/his/treatment/${id}`)
}

/**
 * 创建诊疗记录
 */
export function createTreatment(data: Partial<Treatment>) {
  return api.post('/api/merchant/his/treatment', data)
}

/**
 * 更新诊疗记录
 */
export function updateTreatment(id: number, data: Partial<Treatment>) {
  return api.put(`/api/merchant/his/treatment/${id}`, data)
}

/**
 * 接诊
 */
export function admitTreatment(id: number) {
  return api.post(`/api/merchant/his/treatment/${id}/admit`)
}

/**
 * 完成诊疗
 */
export function completeTreatment(id: number) {
  return api.post(`/api/merchant/his/treatment/${id}/complete`)
}

/**
 * 取消诊疗
 */
export function cancelTreatment(id: number) {
  return api.post(`/api/merchant/his/treatment/${id}/cancel`)
}

/**
 * 获取检查检验列表
 */
export function getExaminationList(params?: {
  page?: number
  pageSize?: number
  keyword?: string
  examinationType?: string
  status?: string
  startDate?: string
  endDate?: string
}) {
  return api.get<{
    total: number
    data: Examination[]
  }>('/api/merchant/his/examination', { params })
}

/**
 * 获取检查检验详情
 */
export function getExaminationDetail(id: number) {
  return api.get<Examination>(`/api/merchant/his/examination/${id}`)
}

/**
 * 创建检查检验记录
 */
export function createExamination(data: Partial<Examination>) {
  return api.post('/api/merchant/his/examination', data)
}

/**
 * 更新检查检验记录
 */
export function updateExamination(id: number, data: Partial<Examination>) {
  return api.put(`/api/merchant/his/examination/${id}`, data)
}

/**
 * 获取手术室列表
 */
export function getOperatingRoomList(params?: {
  page?: number
  pageSize?: number
  status?: string
}) {
  return api.get<{
    total: number
    data: OperatingRoom[]
  }>('/api/merchant/his/operating-room', { params })
}

/**
 * 获取手术室详情
 */
export function getOperatingRoomDetail(id: number) {
  return api.get<OperatingRoom>(`/api/merchant/his/operating-room/${id}`)
}

/**
 * 获取手术室排班
 */
export function getOperatingRoomSchedule(roomId: number, date: string) {
  return api.get(`/api/merchant/his/operating-room/${roomId}/schedule`, { params: { date } })
}

/**
 * 创建手术室排班
 */
export function createOperatingRoomSchedule(roomId: number, data: any) {
  return api.post(`/api/merchant/his/operating-room/${roomId}/schedule`, data)
}

/**
 * 获取药品列表
 */
export function getMedicineList(params?: {
  page?: number
  pageSize?: number
  keyword?: string
  type?: string
  status?: string
}) {
  return api.get<{
    total: number
    data: Medicine[]
  }>('/api/merchant/his/medicine', { params })
}

/**
 * 获取药品详情
 */
export function getMedicineDetail(id: number) {
  return api.get<Medicine>(`/api/merchant/his/medicine/${id}`)
}

/**
 * 创建药品
 */
export function createMedicine(data: Partial<Medicine>) {
  return api.post('/api/merchant/his/medicine', data)
}

/**
 * 更新药品
 */
export function updateMedicine(id: number, data: Partial<Medicine>) {
  return api.put(`/api/merchant/his/medicine/${id}`, data)
}

/**
 * 删除药品
 */
export function deleteMedicine(id: number) {
  return api.delete(`/api/merchant/his/medicine/${id}`)
}

/**
 * 获取药品库存
 */
export function getMedicineStock(id: number) {
  return api.get(`/api/merchant/his/medicine/${id}/stock`)
}

/**
 * 更新药品库存
 */
export function updateMedicineStock(id: number, data: { stock: number }) {
  return api.put(`/api/merchant/his/medicine/${id}/stock`, data)
}

/**
 * 获取处方列表
 */
export function getPrescriptionList(params?: {
  page?: number
  pageSize?: number
  keyword?: string
  status?: string
}) {
  return api.get<{
    total: number
    data: any[]
  }>('/api/merchant/his/prescription', { params })
}

/**
 * 创建处方
 */
export function createPrescription(data: any) {
  return api.post('/api/merchant/his/prescription', data)
}

/**
 * 获取住院列表
 */
export function getHospitalizationList(params?: {
  page?: number
  pageSize?: number
  keyword?: string
  status?: string
  startDate?: string
  endDate?: string
}) {
  return api.get<{
    total: number
    data: Hospitalization[]
  }>('/api/merchant/his/hospitalization', { params })
}

/**
 * 获取住院详情
 */
export function getHospitalizationDetail(id: number) {
  return api.get<Hospitalization>(`/api/merchant/his/hospitalization/${id}`)
}

/**
 * 办理住院
 */
export function admitHospitalization(data: Partial<Hospitalization>) {
  return api.post('/api/merchant/his/hospitalization/admit', data)
}

/**
 * 办理出院
 */
export function dischargeHospitalization(id: number) {
  return api.post(`/api/merchant/his/hospitalization/${id}/discharge`)
}

/**
 * 更新住院记录
 */
export function updateHospitalization(id: number, data: Partial<Hospitalization>) {
  return api.put(`/api/merchant/his/hospitalization/${id}`, data)
}
