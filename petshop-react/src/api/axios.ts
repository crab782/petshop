import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, type Method } from 'axios'
import { appEnv } from '../config/env'

const API_BASE_URL = appEnv.apiBaseUrl

export interface WrappedAxiosResponse<T = any> {
  code: number
  message: string
  data: T
}

export const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
})

export function getConfig(): AxiosRequestConfig {
  return {
    baseURL: API_BASE_URL,
    timeout: 10000,
  }
}

interface ApiInstance {
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  request<T = any>(config: AxiosRequestConfig): Promise<T>
  interceptors: AxiosInstance['interceptors']
  defaults: AxiosInstance['defaults']
}

const api = axiosInstance as ApiInstance

export { api }
export default api
