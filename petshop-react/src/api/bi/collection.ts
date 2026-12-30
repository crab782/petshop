import request from '../request'

export interface CollectionTask {
  id: number
  taskCode?: string
  taskName: string
  taskType?: string
  businessDomain?: string
  sourceType?: string
  sourceConfig?: string
  targetTable?: string
  scheduleType?: string
  cronExpression?: string
  scheduleInterval?: number
  lastExecutionTime?: string
  nextExecutionTime?: string
  isActive?: boolean
  isRunning?: boolean
  executionCount?: number
  successCount?: number
  failedCount?: number
  totalRecords?: number
  description?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface CollectionLog {
  id: number
  taskId?: number
  collectionType?: string
  sourceType?: string
  targetTable?: string
  collectionStartTime?: string
  collectionEndTime?: string
  recordCount?: number
  successCount?: number
  failedCount?: number
  dataSize?: number
  collectionStatus?: string
  errorMessage?: string
  warningMessage?: string
  collectedBy?: string
  createdAt?: string
  [key: string]: any
}

export type CollectionRecord = CollectionLog
export type DataSource = CollectionTask

export interface PageResult<T> {
  records: T[]
  total: number
  current?: number
  size?: number
  [key: string]: any
}

export const getCollectionTasks = (params?: {
  current?: number
  size?: number
}) => request.get<PageResult<CollectionTask>>('/api/admin/bi/collection/tasks', { params })

export const getCollectionTaskDetail = (id: number) =>
  request.get<CollectionTask>(`/api/admin/bi/collection/tasks/${id}`)

export const createCollectionTask = (data: Partial<CollectionTask>) =>
  request.post<CollectionTask>('/api/admin/bi/collection/tasks', data)

export const updateCollectionTask = (id: number, data: Partial<CollectionTask>) =>
  request.put<CollectionTask>(`/api/admin/bi/collection/tasks/${id}`, data)

export const deleteCollectionTask = (id: number) =>
  request.delete(`/api/admin/bi/collection/tasks/${id}`)

export const executeCollectionTask = (id: number) =>
  request.post(`/api/admin/bi/collection/tasks/${id}/execute`)

export const triggerManualCollection = (collectionType: string) =>
  request.post('/api/admin/bi/collection/manual', undefined, { params: { collectionType } })

export const getCollectionLogs = (params?: {
  current?: number
  size?: number
  taskType?: string
  status?: string
  startTime?: string
  endTime?: string
}) => request.get<PageResult<CollectionLog>>('/api/admin/bi/collection/logs', { params })

export const getCollectionRecords = (params?: Record<string, any>) =>
  getCollectionLogs(params) as Promise<any>
