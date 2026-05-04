import axiosInstance from './axios'
import './interceptors'

export const api = axiosInstance

export function get<T = any>(url: string, config?: any) {
  return axiosInstance.get<T>(url, config)
}

export function post<T = any>(url: string, data?: any, config?: any) {
  return axiosInstance.post<T>(url, data, config)
}

export function put<T = any>(url: string, data?: any, config?: any) {
  return axiosInstance.put<T>(url, data, config)
}

export function del<T = any>(url: string, config?: any) {
  return axiosInstance.delete<T>(url, config)
}

export function patch<T = any>(url: string, data?: any, config?: any) {
  return axiosInstance.patch<T>(url, data, config)
}

export * from './auth'
export * from './user'
export * from './merchant'
export * from './admin'
export * from './appointment'
export * from './product'
export * from './order'
export * from './payment'

export default api
