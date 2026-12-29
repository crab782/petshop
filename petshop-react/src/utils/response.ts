/**
 * API 响应类型辅助工具
 * 
 * 用于统一处理 Axios 响应类型，确保类型安全
 */

/**
 * 通用 API 响应类型
 * 由于 axios interceptor 已经解包了 response.data，直接使用泛型 T
 */
export type ApiResponse<T> = T

/**
 * 分页响应类型
 */
export interface PageResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages?: number
}

/**
 * 空响应类型
 */
export type VoidResponse = void

/**
 * 统一处理 API 响应的工具函数
 * @param promise Axios Promise
 * @returns 解包后的数据
 */
export async function handleResponse<T>(promise: Promise<{ data: T }>): Promise<T> {
  const response = await promise
  return response.data
}

/**
 * 处理可能已经解包的响应（兼容旧代码）
 * @param response Axios 响应或已解包的数据
 * @returns 解包后的数据
 */
export function unwrapResponse<T>(response: { data: T } | T): T {
  if (response && typeof response === 'object' && 'data' in response) {
    return (response as { data: T }).data
  }
  return response as T
}
