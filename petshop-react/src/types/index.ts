export interface User {
  id?: number
  username: string
  nickname: string
  email?: string
  phone?: string
  avatar?: string
  createdAt?: string
  updatedAt?: string
}

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface Member {
  id?: number
  userId: number
  level: number
  points: number
  balance: number
  expiredAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface Merchant {
  id?: number
  userId: number
  name: string
  shopName: string
  logo: string
  description?: string
  address?: string
  phone?: string
  avatar?: string
  status: number
  rating?: number
  createdAt?: string
  updatedAt?: string
}

export interface Admin {
  id?: number
  username: string
  name: string
  email?: string
  phone?: string
  avatar?: string
  role: string
  createdAt?: string
  updatedAt?: string
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data?: T
}

export interface PageResult<T = any> {
  records: T[]
  total: number
  size: number
  current: number
}

export interface PageParams {
  current: number
  size: number
}

export type UserRole = 'user' | 'member' | 'merchant' | 'admin'

/** Vue 侧 types/api.ts 兼容类型 */
export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface ApiError {
  code: number
  message: string
  details?: Record<string, any>
}
