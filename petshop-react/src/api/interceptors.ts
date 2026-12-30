import type { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios'
import { toast } from 'sonner'
import { axiosInstance } from './axios'
import { getTokenForPath, getRoleFromPathname, handleAuthExpired } from '../auth'

function getToken(): string | null {
  return getTokenForPath(window.location.pathname)
}

function isBinaryBody(data: unknown): boolean {
  return (
    typeof FormData !== 'undefined' && data instanceof FormData ||
    typeof Blob !== 'undefined' && data instanceof Blob ||
    typeof ArrayBuffer !== 'undefined' && data instanceof ArrayBuffer ||
    typeof URLSearchParams !== 'undefined' && data instanceof URLSearchParams
  )
}

function handleRequestError(error: AxiosError): Promise<never> {
  console.error('请求错误:', error.message)
  return Promise.reject(error)
}

function handleResponseError(error: AxiosError): Promise<never> {
  const { response } = error

  if (!response) {
    toast.error(error.request ? '网络连接失败' : '请求配置错误')
    return Promise.reject(error)
  }

  switch (response.status) {
    case 401:
      handleAuthExpired(getRoleFromPathname(window.location.pathname))
      break
    case 403:
      toast.error('拒绝访问')
      break
    case 404:
      toast.error('请求资源不存在')
      break
    case 500:
      toast.error('服务器错误')
      break
    default:
      toast.error('请求失败')
      break
  }

  return Promise.reject(error)
}

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getToken()
    if (token) config.headers.Authorization = `Bearer ${token}`
    // 与 Vue request.ts 一致：不强制覆盖 Content-Type，避免破坏 FormData 上传的 multipart boundary
    if (!isBinaryBody(config.data) && !config.headers['Content-Type'] && !config.headers['content-type']) {
      config.headers['Content-Type'] = 'application/json'
    }
    return config
  },
  handleRequestError
)

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    const data = response.data
    // 与 Vue src/api/request.ts 一致：仅解包 code=200/0 的 data 字段，其余业务失败统一 toast 并抛出
    // 仅对标准 ApiResponse（含数字 code 字段）解包；公告/搜索等接口直接返回实体或数组，原样透传
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      if (data.code === 200 || data.code === 0) {
        return data.data
      }
      toast.error(data.message || '请求失败')
      return Promise.reject(new Error(data.message || '请求失败'))
    }
    return data
  },
  handleResponseError
)

export { handleRequestError, handleResponseError }
export default axiosInstance
