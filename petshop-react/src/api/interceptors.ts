import type { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios'
import { axiosInstance } from './axios'
import type { WrappedAxiosResponse } from './axios'
import { useAppStore, useUserStore, useMemberStore, useMerchantStore, useAdminStore } from '../stores'

function getToken(): string | null {
  const path = window.location.pathname
  
  if (path.startsWith('/merchant/')) {
    return localStorage.getItem('merchant_token') || sessionStorage.getItem('merchant_token')
  } else if (path.startsWith('/admin/')) {
    return localStorage.getItem('admin_token') || sessionStorage.getItem('admin_token')
  } else {
    return localStorage.getItem('user_token') || sessionStorage.getItem('user_token')
  }
}

function handleRequestError(error: AxiosError): Promise<AxiosError> {
  console.error('请求错误:', error.message)
  return Promise.reject(error)
}

function handleResponseError(error: AxiosError): Promise<AxiosError> {
  const { response } = error
  const appStore = useAppStore.getState()
  const userStore = useUserStore.getState()
  const memberStore = useMemberStore.getState()
  const merchantStore = useMerchantStore.getState()
  const adminStore = useAdminStore.getState()

  if (!response) {
    console.error('网络错误，请检查网络连接')
    return Promise.reject(error)
  }

  const { status, data } = response

  switch (status) {
    case 400:
      console.error('请求参数错误')
      break

    case 401:
      console.error('未授权，请重新登录')
      appStore.clearAuth()
      userStore.clearUserInfo()
      memberStore.clearMemberInfo()
      merchantStore.clearMerchantInfo()
      adminStore.clearAdminInfo()
      localStorage.removeItem('user_token')
      localStorage.removeItem('merchant_token')
      localStorage.removeItem('admin_token')
      sessionStorage.removeItem('user_token')
      sessionStorage.removeItem('merchant_token')
      sessionStorage.removeItem('admin_token')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
      break

    case 403:
      console.error('无权限访问')
      break

    case 404:
      console.error('请求的资源不存在')
      break

    case 500:
      console.error('服务器内部错误')
      break

    case 502:
      console.error('网关错误')
      break

    case 503:
      console.error('服务不可用')
      break

    case 504:
      console.error('网关超时')
      break

    default:
      console.error(`请求失败：${status}`)
  }

  if (data && typeof data === 'object' && 'message' in data) {
    console.error('错误信息:', (data as any).message)
  }

  return Promise.reject(error)
}

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getToken()

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    config.headers['Content-Type'] = 'application/json'

    return config
  },
  handleRequestError
)

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    const data = response.data
    
    if (data && typeof data === 'object') {
      if (data.code !== undefined) {
        if (data.code === 200 || data.code === 0) {
          return {
            code: data.code,
            message: data.message || '',
            data: data.data !== undefined ? data.data : null
          } as any
        } else {
          console.error('请求失败:', data.message)
          return Promise.reject(new Error(data.message || '请求失败'))
        }
      }
    }
    
    return {
      code: 200,
      message: '',
      data: data
    } as any
  },
  handleResponseError
)

export { handleRequestError, handleResponseError }
export default axiosInstance
