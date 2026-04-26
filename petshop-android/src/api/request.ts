import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { Toast } from 'vant'
import { showToast } from 'vant'
import router from '@/router'

const request: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('user_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

request.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data
    if (res.code === 200 || res.code === 0 || res.success === true) {
      return res.data !== undefined ? res.data : res
    }
    showToast(res.message || 'Request failed')
    return Promise.reject(new Error(res.message || 'Request failed'))
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response
      if (status === 401) {
        localStorage.removeItem('user_token')
        localStorage.removeItem('user_info')
        showToast('Please login again')
        router.push('/login')
      } else if (status === 403) {
        showToast('Access denied')
      } else if (status === 404) {
        showToast('Resource not found')
      } else if (status >= 500) {
        showToast('Server error')
      } else {
        showToast(data?.message || error.message || 'Request failed')
      }
    } else if (error.request) {
      showToast('Network error, please check your connection')
    } else {
      showToast(error.message || 'Request failed')
    }
    return Promise.reject(error)
  }
)

interface RequestConfig extends AxiosRequestConfig {
  payload?: Record<string, unknown>
}

const http = {
  get<T>(url: string, config?: RequestConfig): Promise<T> {
    return request.get(url, config)
  },
  post<T>(url: string, data?: unknown, config?: RequestConfig): Promise<T> {
    return request.post(url, data, config)
  },
  put<T>(url: string, data?: unknown, config?: RequestConfig): Promise<T> {
    return request.put(url, data, config)
  },
  delete<T>(url: string, config?: RequestConfig): Promise<T> {
    return request.delete(url, config)
  }
}

export default http