import api, { axiosInstance } from './axios'
import './interceptors'

export { api, axiosInstance }
export type { WrappedAxiosResponse } from './axios'

export * from './auth'
export * from './user'
export * from './merchant'
export * from './admin'
export * from './appointment'
export * from './product'
export * from './order'
export * from './payment'
export * from './pms'
export * from './pmsServiceRecord'
export * from './pmsTechnician'
export * from './oa'
export * from './crm'
export * from './erp'

export default api
