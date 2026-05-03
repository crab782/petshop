import request from '@/api/request'

export interface MedicalRecord {
  id: number
  petId: number
  petName: string
  diagnosis: string
  treatmentPlan: string
  status: string
  createdAt: string
}

export function getMedicalRecordDetail(id: number) {
  return request<MedicalRecord>({
    url: `/api/merchant/his/medical-record/${id}`,
    method: 'get'
  })
}
