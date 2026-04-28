import { StorageKeys, getStorage, removeStorage, showToast, navigateTo } from './index'
import type { ApiResponse } from '../types'

const BASE_URL = '/api'

interface RequestConfig {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  header?: Record<string, string>
  showLoading?: boolean
  showError?: boolean
}

class Request {
  private refreshing = false
  private refreshSubscribers: ((token: string) => void)[] = []

  async request<T = any>(config: RequestConfig): Promise<T> {
    const {
      url,
      method = 'GET',
      data,
      header = {},
      showLoading: showLoadingFlag = false,
      showError = true,
    } = config

    if (showLoadingFlag) {
      uni.showLoading({ title: '加载中...', mask: true })
    }

    const token = getStorage<string>(StorageKeys.TOKEN)
    if (token) {
      header['Authorization'] = `Bearer ${token}`
    }
    header['Content-Type'] = 'application/json'

    return new Promise((resolve, reject) => {
      uni.request({
        url: BASE_URL + url,
        method,
        data,
        header,
        success: async (res: any) => {
          if (showLoadingFlag) {
            uni.hideLoading()
          }

          const response = res.data as ApiResponse<T>

          if (response.code === 200) {
            resolve(response.data)
          } else if (response.code === 401) {
            await this.handleUnauthorized()
            reject(new Error('未授权，请重新登录'))
          } else {
            if (showError) {
              showToast(response.message || '请求失败', 'none')
            }
            reject(new Error(response.message))
          }
        },
        fail: (err) => {
          if (showLoadingFlag) {
            uni.hideLoading()
          }
          if (showError) {
            showToast('网络请求失败', 'none')
          }
          reject(err)
        },
      })
    })
  }

  private async handleUnauthorized() {
    removeStorage(StorageKeys.TOKEN)
    removeStorage(StorageKeys.REFRESH_TOKEN)
    removeStorage(StorageKeys.USER_INFO)
    removeStorage(StorageKeys.TOKEN_EXPIRE)

    navigateTo('/pages/login/index')
  }

  get<T = any>(url: string, params?: any, config?: Partial<RequestConfig>): Promise<T> {
    return this.request<T>({
      url: params ? `${url}?${this.stringifyParams(params)}` : url,
      method: 'GET',
      ...config,
    })
  }

  post<T = any>(url: string, data?: any, config?: Partial<RequestConfig>): Promise<T> {
    return this.request<T>({
      url,
      method: 'POST',
      data,
      ...config,
    })
  }

  put<T = any>(url: string, data?: any, config?: Partial<RequestConfig>): Promise<T> {
    return this.request<T>({
      url,
      method: 'PUT',
      data,
      ...config,
    })
  }

  delete<T = any>(url: string, data?: any, config?: Partial<RequestConfig>): Promise<T> {
    return this.request<T>({
      url,
      method: 'DELETE',
      data,
      ...config,
    })
  }

  private stringifyParams(params: Record<string, any>): string {
    return Object.keys(params)
      .filter((key) => params[key] !== undefined && params[key] !== null)
      .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&')
  }
}

export const request = new Request()
