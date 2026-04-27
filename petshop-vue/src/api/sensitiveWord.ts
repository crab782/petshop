import request from './request'

/**
 * 敏感词类型
 */
export type SensitiveWordType = '政治敏感' | '色情低俗' | '暴力恐怖' | '广告推广' | '辱骂歧视' | '其他'

/**
 * 敏感词级别
 */
export type SensitiveWordLevel = 'low' | 'medium' | 'high' | 'critical'

/**
 * 敏感词状态
 */
export type SensitiveWordStatus = 'enabled' | 'disabled'

/**
 * 敏感词
 */
export interface SensitiveWord {
  id: number
  word: string
  wordType: SensitiveWordType
  level: SensitiveWordLevel
  status: SensitiveWordStatus
  category?: string
  tags?: string[]
  priority: number
  matchMode: 'exact' | 'fuzzy' | 'regex'
  replacement?: string
  description?: string
  creatorId?: number
  creatorName?: string
  createTime: string
  updateTime: string
}

/**
 * 敏感词列表响应
 */
export interface SensitiveWordListResponse {
  list: SensitiveWord[]
  total: number
  page: number
  pageSize: number
}

/**
 * 查询参数
 */
export interface SensitiveWordQueryParams {
  page?: number
  pageSize?: number
  keyword?: string
  wordType?: string
  level?: string
  status?: string
  category?: string
}

/**
 * 添加敏感词请求
 */
export interface AddSensitiveWordRequest {
  word: string
  wordType: SensitiveWordType
  level: SensitiveWordLevel
  category?: string
  tags?: string[]
  priority?: number
  matchMode?: 'exact' | 'fuzzy' | 'regex'
  replacement?: string
  description?: string
}

/**
 * 更新敏感词请求
 */
export interface UpdateSensitiveWordRequest {
  word?: string
  wordType?: SensitiveWordType
  level?: SensitiveWordLevel
  status?: SensitiveWordStatus
  category?: string
  tags?: string[]
  priority?: number
  matchMode?: 'exact' | 'fuzzy' | 'regex'
  replacement?: string
  description?: string
}

/**
 * 批量导入结果
 */
export interface BatchImportResult {
  total: number
  success: number
  failed: number
  failedWords: Array<{
    word: string
    reason: string
  }>
}

/**
 * 敏感词检测结果
 */
export interface SensitiveWordDetectionResult {
  containsSensitive: boolean
  sensitiveWords: Array<{
    word: string
    type: SensitiveWordType
    level: SensitiveWordLevel
    position: number
  }>
  originalText: string
  filteredText?: string
}

/**
 * 获取敏感词列表
 * @param params 查询参数
 * @returns 敏感词列表
 */
export const getSensitiveWords = (params?: SensitiveWordQueryParams) => {
  return request.get<SensitiveWordListResponse>('/api/admin/risk-control/sensitive-words', { params })
}

/**
 * 获取敏感词详情
 * @param id 敏感词 ID
 * @returns 敏感词详情
 */
export const getSensitiveWord = (id: number) => {
  return request.get<SensitiveWord>(`/api/admin/risk-control/sensitive-words/${id}`)
}

/**
 * 添加敏感词
 * @param data 敏感词数据
 * @returns 创建的敏感词
 */
export const addSensitiveWord = (data: AddSensitiveWordRequest) => {
  return request.post<SensitiveWord>('/api/admin/risk-control/sensitive-words', data)
}

/**
 * 更新敏感词
 * @param id 敏感词 ID
 * @param data 敏感词数据
 * @returns 更新后的敏感词
 */
export const updateSensitiveWord = (id: number, data: UpdateSensitiveWordRequest) => {
  return request.put<SensitiveWord>(`/api/admin/risk-control/sensitive-words/${id}`, data)
}

/**
 * 删除敏感词
 * @param id 敏感词 ID
 * @returns 删除结果
 */
export const deleteSensitiveWord = (id: number) => {
  return request.delete(`/api/admin/risk-control/sensitive-words/${id}`)
}

/**
 * 批量删除敏感词
 * @param ids 敏感词 ID 列表
 * @returns 删除结果
 */
export const batchDeleteSensitiveWords = (ids: number[]) => {
  return request.delete('/api/admin/risk-control/sensitive-words/batch', { data: { ids } })
}

/**
 * 批量导入敏感词
 * @param file Excel 文件
 * @returns 导入结果
 */
export const batchImportSensitiveWord = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<BatchImportResult>(
    '/api/admin/risk-control/sensitive-words/batch-import',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  )
}

/**
 * 检测文本是否包含敏感词
 * @param text 待检测文本
 * @returns 检测结果
 */
export const detectSensitiveText = (text: string) => {
  return request.post<SensitiveWordDetectionResult>(
    '/api/admin/risk-control/sensitive-words/detect',
    { text }
  )
}

/**
 * 过滤敏感词
 * @param text 待过滤文本
 * @param replacement 替换字符（可选，默认使用敏感词配置的替换字符）
 * @returns 过滤后的文本
 */
export const filterSensitiveText = (text: string, replacement?: string) => {
  return request.post<{
    originalText: string
    filteredText: string
    replacedCount: number
  }>('/api/admin/risk-control/sensitive-words/filter', { text, replacement })
}

/**
 * 启用/禁用敏感词
 * @param id 敏感词 ID
 * @param status 状态
 * @returns 更新后的敏感词
 */
export const toggleSensitiveWord = (id: number, status: SensitiveWordStatus) => {
  return request.put<SensitiveWord>(`/api/admin/risk-control/sensitive-words/${id}/toggle`, { status })
}

/**
 * 批量启用/禁用敏感词
 * @param ids 敏感词 ID 列表
 * @param status 状态
 * @returns 处理结果
 */
export const batchToggleSensitiveWords = (ids: number[], status: SensitiveWordStatus) => {
  return request.put('/api/admin/risk-control/sensitive-words/batch/toggle', { ids, status })
}

/**
 * 导出敏感词列表
 * @param params 导出参数
 * @returns 导出的文件
 */
export const exportSensitiveWords = (params?: SensitiveWordQueryParams) => {
  return request.get<Blob>('/api/admin/risk-control/sensitive-words/export', {
    params,
    responseType: 'blob'
  })
}

/**
 * 获取敏感词分类统计
 * @returns 分类统计数据
 */
export const getSensitiveWordCategories = () => {
  return request.get<Array<{
    category: string
    count: number
    percentage: number
  }>>('/api/admin/risk-control/sensitive-words/categories')
}

/**
 * 获取敏感词级别分布
 * @returns 级别分布数据
 */
export const getSensitiveWordLevelDistribution = () => {
  return request.get<Array<{
    level: SensitiveWordLevel
    levelName: string
    count: number
    percentage: number
  }>>('/api/admin/risk-control/sensitive-words/level-distribution')
}
