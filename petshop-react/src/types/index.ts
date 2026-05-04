export interface User {
  id?: number
  username: string
  email?: string
  phone?: string
  avatar?: string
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
