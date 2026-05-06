import type { ApiResponse } from '@/types'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''
const TIMEOUT = 10000

interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  header?: Record<string, string>
  showLoading?: boolean
  showError?: boolean
  timeout?: number
  retryCount?: number
}

interface RequestError {
  errMsg: string
  errno?: number
}

let isRefreshing = false
let refreshSubscribers: Array<(token: string) => void> = []

function subscribeTokenRefresh(cb: (token: string) => void) {
  refreshSubscribers.push(cb)
}

function onTokenRefreshed(token: string) {
  refreshSubscribers.forEach(cb => cb(token))
  refreshSubscribers = []
}

function getToken(): string {
  return uni.getStorageSync('user_token') || ''
}

function setToken(token: string) {
  uni.setStorageSync('user_token', token)
}

function clearToken() {
  uni.removeStorageSync('user_token')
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

async function refreshToken(): Promise<string> {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE_URL}/api/auth/refresh`,
      method: 'POST',
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        const data = res.data as ApiResponse<{ token: string }>
        if (data.code === 200 || data.code === 0) {
          setToken(data.data.token)
          resolve(data.data.token)
        } else {
          clearToken()
          reject(new Error('Token 刷新失败'))
        }
      },
      fail: (err: RequestError) => {
        clearToken()
        reject(err)
      }
    })
  })
}

export function request<T = any>(options: RequestOptions): Promise<T> {
  const { 
    url, 
    method = 'GET', 
    data, 
    header = {}, 
    showLoading = true, 
    showError = true,
    timeout = TIMEOUT,
    retryCount = 0 
  } = options
  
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
      timeout,
      success: async (res) => {
        if (showLoading) {
          hideLoadingToast()
        }
        
        const responseData = res.data as ApiResponse<T>
        
        if (responseData.code === 401 && token) {
          if (!isRefreshing) {
            isRefreshing = true
            try {
              const newToken = await refreshToken()
              isRefreshing = false
              onTokenRefreshed(newToken)
              header['Authorization'] = `Bearer ${newToken}`
              const retryResult = await request<T>({ ...options, retryCount: retryCount + 1 })
              resolve(retryResult)
            } catch (error) {
              isRefreshing = false
              clearToken()
              uni.reLaunch({ url: '/pages/login/index' })
              reject(new Error('登录已过期，请重新登录'))
            }
          } else {
            return new Promise<void>((resolve, reject) => {
              subscribeTokenRefresh(async (newToken) => {
                header['Authorization'] = `Bearer ${newToken}`
                try {
                  await request<T>({ ...options, retryCount: retryCount + 1 })
                  resolve()
                } catch (error) {
                  reject(error)
                }
              })
            })
          }
          return
        }
        
        if (responseData.code === 200 || responseData.code === 0) {
          resolve(responseData.data)
        } else if (responseData.code === 401) {
          clearToken()
          uni.reLaunch({ url: '/pages/login/index' })
          reject(new Error('请先登录'))
        } else if (responseData.code === 403) {
          reject(new Error('没有权限访问'))
        } else if (responseData.code === 404) {
          reject(new Error('请求的资源不存在'))
        } else if (responseData.code === 500) {
          if (showError) {
            showErrorToast('服务器错误，请稍后重试')
          }
          reject(new Error('服务器错误'))
        } else {
          if (showError) {
            showErrorToast(responseData.message || '请求失败')
          }
          reject(new Error(responseData.message || '请求失败'))
        }
      },
      fail: (err: RequestError) => {
        if (showLoading) {
          hideLoadingToast()
        }
        
        if (showError) {
          if (err.errMsg.includes('timeout')) {
            showErrorToast('请求超时，请检查网络')
          } else if (err.errMsg.includes('network')) {
            showErrorToast('网络连接失败')
          } else {
            showErrorToast('网络连接失败')
          }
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
