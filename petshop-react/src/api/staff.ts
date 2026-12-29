import request from '@/api/request'

export interface Doctor {
  id: number
  name: string
  department: string
  title: string
  phone: string
  email: string
  status: number
}

export function getDoctors(params?: any) {
  return request<{ list: Doctor[]; total: number }>({
    url: '/api/merchant/staff/doctors',
    method: 'get',
    params
  })
}
