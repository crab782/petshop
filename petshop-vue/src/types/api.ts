export interface ApiResponse<T = any> {
  code: number
  data: T
  message?: string
  total?: number
}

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
