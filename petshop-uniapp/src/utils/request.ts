import type { ApiResponse } from '@/types'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  header?: Record<string, string>
  showLoading?: boolean
  showError?: boolean
}

function getToken(): string {
  return uni.getStorageSync('user_token') || ''
}

function showLoadingToast() {
  uni.showLoading({
    title: '加载中...',
    mask: true
  })
}

function hideLoadingToast() {
  uni.hideLoading()
}

function showErrorToast(message: string) {
  uni.showToast({
    title: message,
    icon: 'none',
    duration: 2000
  })
}

export function request<T = any>(options: RequestOptions): Promise<T> {
  const { url, method = 'GET', data, header = {}, showLoading = true, showError = true } = options
  
  if (showLoading) {
    showLoadingToast()
  }
  
  const token = getToken()
  if (token) {
    header['Authorization'] = `Bearer ${token}`
  }
  header['Content-Type'] = header['Content-Type'] || 'application/json'
  
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header,
      success: (res) => {
        if (showLoading) {
          hideLoadingToast()
        }
        
        const responseData = res.data as ApiResponse<T>
        
        if (responseData.code === 200 || responseData.code === 0) {
          resolve(responseData.data)
        } else {
          if (showError) {
            showErrorToast(responseData.message || '请求失败')
          }
          reject(new Error(responseData.message || '请求失败'))
        }
      },
      fail: (err) => {
        if (showLoading) {
          hideLoadingToast()
        }
        
        if (showError) {
          showErrorToast('网络连接失败')
        }
        reject(err)
      }
    })
  })
}

export function get<T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<T> {
  return request<T>({
    url,
    method: 'GET',
    data,
    ...options
  })
}

export function post<T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<T> {
  return request<T>({
    url,
    method: 'POST',
    data,
    ...options
  })
}

export function put<T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<T> {
  return request<T>({
    url,
    method: 'PUT',
    data,
    ...options
  })
}

export function del<T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<T> {
  return request<T>({
    url,
    method: 'DELETE',
    data,
    ...options
  })
}

export default {
  request,
  get,
  post,
  put,
  del
}
