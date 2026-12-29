import type { AxiosRequestConfig } from 'axios'
import { axiosInstance } from './axios'
import './interceptors'

/** 与 Vue 侧 src/api/request.ts 等价的响应解包请求实例 */
interface RequestInstance {
  <T = any>(config: AxiosRequestConfig): Promise<T>
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
  request<T = any>(config: AxiosRequestConfig): Promise<T>
}

const request = axiosInstance as unknown as RequestInstance
export default request
