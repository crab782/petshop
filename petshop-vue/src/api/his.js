/**
 * HIS 系统 API 调用模块
 */
import request from '@/utils/request'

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
  diagnosis: string
  treatmentPlan: string
  status: 'treatment' | 'completed' | 'discharged'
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
  doctorId: number
  doctorName: string
  diagnosis: string
  treatmentPlan: string
  prescription: string
  status: 'pending' | 'in_progress' | 'completed'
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
  examinationType: string
  examinationItem: string
  result: string
  reportUrl: string
  status: 'pending' | 'completed'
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
  stock: number
  unit: string
  prescriptionRequired: boolean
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
  ownerId: number
  ownerName: string
  ownerPhone: string
  roomNumber: string
  bedNumber: string
  admissionDate: string
  expectedDischargeDate: string
  actualDischargeDate: string | null
  status: 'hospitalized' | 'discharged'
  notes: string
  createTime: string
  updateTime: string
}

/**
 * 获取 HIS 仪表盘数据
 */
export function getHISDashboard() {
  return request<HISDashboardData>({
    url: '/api/merchant/his/dashboard',
    method: 'get'
  })
}

/**
 * 获取病历列表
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
  return request<{
    total: number
    list: MedicalRecord[]
  }>({
    url: '/api/merchant/his/medical-record',
    method: 'get',
    params
  })
}

/**
 * 获取病历详情
 */
export function getMedicalRecordDetail(id: number) {
  return request<MedicalRecord>({
    url: `/api/merchant/his/medical-record/${id}`,
    method: 'get'
  })
}

/**
 * 创建病历
 */
export function createMedicalRecord(data: Partial<MedicalRecord>) {
  return request({
    url: '/api/merchant/his/medical-record',
    method: 'post',
    data
  })
}

/**
 * 更新病历
 */
export function updateMedicalRecord(id: number, data: Partial<MedicalRecord>) {
  return request({
    url: `/api/merchant/his/medical-record/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除病历
 */
export function deleteMedicalRecord(id: number) {
  return request({
    url: `/api/merchant/his/medical-record/${id}`,
    method: 'delete'
  })
}

/**
 * 获取诊疗列表
 */
export function getTreatmentList(params?: {
  page?: number
  size?: number
  petName?: string
  doctorName?: string
  status?: string
}) {
  return request<{
    total: number
    list: Treatment[]
  }>({
    url: '/api/merchant/his/treatment',
    method: 'get',
    params
  })
}

/**
 * 获取诊疗详情
 */
export function getTreatmentDetail(id: number) {
  return request<Treatment>({
    url: `/api/merchant/his/treatment/${id}`,
    method: 'get'
  })
}

/**
 * 创建诊疗记录
 */
export function createTreatment(data: Partial<Treatment>) {
  return request({
    url: '/api/merchant/his/treatment',
    method: 'post',
    data
  })
}

/**
 * 更新诊疗记录
 */
export function updateTreatment(id: number, data: Partial<Treatment>) {
  return request({
    url: `/api/merchant/his/treatment/${id}`,
    method: 'put',
    data
  })
}

/**
 * 获取检查检验列表
 */
export function getExaminationList(params?: {
  page?: number
  size?: number
  petName?: string
  examinationType?: string
  status?: string
}) {
  return request<{
    total: number
    list: Examination[]
  }>({
    url: '/api/merchant/his/examination',
    method: 'get',
    params
  })
}

/**
 * 获取检查检验详情
 */
export function getExaminationDetail(id: number) {
  return request<Examination>({
    url: `/api/merchant/his/examination/${id}`,
    method: 'get'
  })
}

/**
 * 创建检查检验记录
 */
export function createExamination(data: Partial<Examination>) {
  return request({
    url: '/api/merchant/his/examination',
    method: 'post',
    data
  })
}

/**
 * 更新检查检验记录
 */
export function updateExamination(id: number, data: Partial<Examination>) {
  return request({
    url: `/api/merchant/his/examination/${id}`,
    method: 'put',
    data
  })
}

/**
 * 获取手术室列表
 */
export function getOperatingRoomList(params?: {
  page?: number
  size?: number
  status?: string
}) {
  return request<{
    total: number
    list: OperatingRoom[]
  }>({
    url: '/api/merchant/his/operating-room',
    method: 'get',
    params
  })
}

/**
 * 获取手术室详情
 */
export function getOperatingRoomDetail(id: number) {
  return request<OperatingRoom>({
    url: `/api/merchant/his/operating-room/${id}`,
    method: 'get'
  })
}

/**
 * 获取手术室排班
 */
export function getOperatingRoomSchedule(roomId: number, date: string) {
  return request({
    url: `/api/merchant/his/operating-room/${roomId}/schedule`,
    method: 'get',
    params: { date }
  })
}

/**
 * 创建手术室排班
 */
export function createOperatingRoomSchedule(roomId: number, data: any) {
  return request({
    url: `/api/merchant/his/operating-room/${roomId}/schedule`,
    method: 'post',
    data
  })
}

/**
 * 获取药品列表
 */
export function getMedicineList(params?: {
  page?: number
  size?: number
  name?: string
  type?: string
  status?: string
}) {
  return request<{
    total: number
    list: Medicine[]
  }>({
    url: '/api/merchant/his/medicine',
    method: 'get',
    params
  })
}

/**
 * 获取药品详情
 */
export function getMedicineDetail(id: number) {
  return request<Medicine>({
    url: `/api/merchant/his/medicine/${id}`,
    method: 'get'
  })
}

/**
 * 创建药品
 */
export function createMedicine(data: Partial<Medicine>) {
  return request({
    url: '/api/merchant/his/medicine',
    method: 'post',
    data
  })
}

/**
 * 更新药品
 */
export function updateMedicine(id: number, data: Partial<Medicine>) {
  return request({
    url: `/api/merchant/his/medicine/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除药品
 */
export function deleteMedicine(id: number) {
  return request({
    url: `/api/merchant/his/medicine/${id}`,
    method: 'delete'
  })
}

/**
 * 获取药品库存
 */
export function getMedicineStock(id: number) {
  return request({
    url: `/api/merchant/his/medicine/${id}/stock`,
    method: 'get'
  })
}

/**
 * 更新药品库存
 */
export function updateMedicineStock(id: number, data: { stock: number }) {
  return request({
    url: `/api/merchant/his/medicine/${id}/stock`,
    method: 'put',
    data
  })
}

/**
 * 获取住院列表
 */
export function getHospitalizationList(params?: {
  page?: number
  size?: number
  petName?: string
  status?: string
}) {
  return request<{
    total: number
    list: Hospitalization[]
  }>({
    url: '/api/merchant/his/hospitalization',
    method: 'get',
    params
  })
}

/**
 * 获取住院详情
 */
export function getHospitalizationDetail(id: number) {
  return request<Hospitalization>({
    url: `/api/merchant/his/hospitalization/${id}`,
    method: 'get'
  })
}

/**
 * 办理住院
 */
export function admitHospitalization(data: Partial<Hospitalization>) {
  return request({
    url: '/api/merchant/his/hospitalization/admit',
    method: 'post',
    data
  })
}

/**
 * 办理出院
 */
export function dischargeHospitalization(id: number) {
  return request({
    url: `/api/merchant/his/hospitalization/${id}/discharge`,
    method: 'post'
  })
}

/**
 * 更新住院记录
 */
export function updateHospitalization(id: number, data: Partial<Hospitalization>) {
  return request({
    url: `/api/merchant/his/hospitalization/${id}`,
    method: 'put',
    data
  })
}
