import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, type Method } from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export interface WrappedAxiosResponse<T = any> {
  code: number
  message: string
  data: T
}

export const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export function getConfig(): AxiosRequestConfig {
  return {
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
      'Content-Type': 'application/json',
    },
  }
}

interface ApiInstance {
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<WrappedAxiosResponse<T>>
  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<WrappedAxiosResponse<T>>
  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<WrappedAxiosResponse<T>>
  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<WrappedAxiosResponse<T>>
  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<WrappedAxiosResponse<T>>
  request<T = any>(config: AxiosRequestConfig): Promise<WrappedAxiosResponse<T>>
  interceptors: AxiosInstance['interceptors']
  defaults: AxiosInstance['defaults']
}

const api = axiosInstance as ApiInstance

export default api
