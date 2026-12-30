import request from './request'

export type SensitiveWordType = string
export type SensitiveWordLevel = string
export type SensitiveWordStatus = string
export type SensitiveWord = any
export type SensitiveWordListResponse = any
export type SensitiveWordQueryParams = any
export type AddSensitiveWordRequest = any
export type UpdateSensitiveWordRequest = any
export type BatchImportResult = any
export type SensitiveWordDetectionResult = any

const base = '/api/risk/sensitive-word'
const toParams = (params: any = {}) => {
  const { pageSize, ...rest } = params
  return { ...rest, size: rest.size ?? pageSize }
}
export const getSensitiveWords = async (params?: SensitiveWordQueryParams) => {
  try {
    return (await request.get(`${base}/page`, { params: toParams(params) })) || { list: [], total: 0 }
  } catch {
    return { list: [], total: 0 }
  }
}
export const getSensitiveWord = (id: number) => request.get(`${base}/${id}`)
export const addSensitiveWord = (data: AddSensitiveWordRequest) => request.post(base, data)
export const updateSensitiveWord = (id: number, data: UpdateSensitiveWordRequest) => request.put(`${base}/${id}`, data)
export const deleteSensitiveWord = (id: number) => request.delete(`${base}/${id}`)
export const batchDeleteSensitiveWords = (ids: number[]) => request.post(`${base}/batch-operation`, { ids, operation: 'delete' })
export const batchImportSensitiveWord = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post(`${base}/batch`, formData)
}
export const detectSensitiveText = (text: string) => request.post(`${base}/detect`, { text })
export const filterSensitiveText = (text: string, replacement = '*') => request.post(`${base}/filter`, { text, replacement })
export const toggleSensitiveWord = (id: number, status: SensitiveWordStatus) => request.put(`${base}/${id}/status`, { status })
export const batchToggleSensitiveWords = (ids: number[], status: SensitiveWordStatus) =>
  Promise.all(ids.map((id) => toggleSensitiveWord(id, status)))
export const exportSensitiveWords = (params?: SensitiveWordQueryParams) => request.get(`${base}/page`, { params: toParams(params) })
export const getSensitiveWordCategories = () => request.get(`${base}/stats/category`).catch(() => [])
export const getSensitiveWordLevelDistribution = () => request.get(`${base}/stats/level`).catch(() => [])
export const getSensitiveWordStatusStats = () => request.get(`${base}/stats/status`).catch(() => ({}))
