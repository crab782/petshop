import axiosInstance from './axios'
import './interceptors'
import type { ApiResponse } from '../types'

export const api = axiosInstance

export interface ApiResult<T = any> extends ApiResponse<T> {
  data: T
}

export async function get<T = any>(url: string, config?: any): Promise<ApiResult<T>> {
  const response = await axiosInstance.get<ApiResponse<T>>(url, config)
  return {
    code: response.data?.code ?? 200,
    message: response.data?.message ?? '',
    data: response.data?.data as T
  }
}

export async function post<T = any>(url: string, data?: any, config?: any): Promise<ApiResult<T>> {
  const response = await axiosInstance.post<ApiResponse<T>>(url, data, config)
  return {
    code: response.data?.code ?? 200,
    message: response.data?.message ?? '',
    data: response.data?.data as T
  }
}

export async function put<T = any>(url: string, data?: any, config?: any): Promise<ApiResult<T>> {
  const response = await axiosInstance.put<ApiResponse<T>>(url, data, config)
  return {
    code: response.data?.code ?? 200,
    message: response.data?.message ?? '',
    data: response.data?.data as T
  }
}

export async function del<T = any>(url: string, config?: any): Promise<ApiResult<T>> {
  const response = await axiosInstance.delete<ApiResponse<T>>(url, config)
  return {
    code: response.data?.code ?? 200,
    message: response.data?.message ?? '',
    data: response.data?.data as T
  }
}

export async function patch<T = any>(url: string, data?: any, config?: any): Promise<ApiResult<T>> {
  const response = await axiosInstance.patch<ApiResponse<T>>(url, data, config)
  return {
    code: response.data?.code ?? 200,
    message: response.data?.message ?? '',
    data: response.data?.data as T
  }
}

export * from './auth'
export * from './user'
export * from './merchant'
export * from './admin'
export * from './appointment'
export * from './product'
export * from './order'
export * from './payment'
export * from './pms'
export * from './pmsServiceRecord'
export * from './pmsTechnician'
export * from './oa'
export * from './crm'
export * from './erp'

export default api
