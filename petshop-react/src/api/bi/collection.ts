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

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====

export const createDataSource = (data: Partial<DataSource>) => {
  return request.post<DataSource>('/api/bi/collection/data-sources', data)
}

export const deleteDataSource = (id: number) => {
  return request.delete(`/api/bi/collection/data-sources/${id}`)
}

export const exportCollectionRecords = (params?: {
  taskId?: number
  dataSourceId?: number
  startDate?: string
  endDate?: string
  format?: 'excel' | 'csv'
}) => {
  return request.post<{
    downloadUrl: string
    fileName: string
    expiresAt: string
  }>('/api/bi/collection/export', params)
}

export const getCollectionRecordDetail = (id: number) => {
  return request.get<CollectionRecord>(`/api/bi/collection/records/${id}`)
}

export const getCollectionStatistics = (params?: {
  startDate?: string
  endDate?: string
  dataSourceId?: number
}) => {
  return request.get<{
    totalTasks: number
    completedTasks: number
    failedTasks: number
    totalRecordsCollected: number
    avgDuration: number
    successRate: number
    byDataSource: Array<{
      dataSourceId: number
      dataSourceName: string
      tasksCount: number
      recordsCollected: number
      successRate: number
    }>
    byDay: Array<{
      date: string
      tasksCount: number
      recordsCollected: number
      successRate: number
    }>
  }>('/api/bi/collection/statistics', { params })
}

export const getDataQualityMetrics = (dataSourceId?: number) => {
  return request.get<DataQualityMetrics>('/api/bi/collection/quality-metrics', {
    params: { dataSourceId }
  })
}

export const getDataSourceDetail = (id: number) => {
  return request.get<DataSource>(`/api/bi/collection/data-sources/${id}`)
}

export const getDataSources = (params?: {
  type?: 'database' | 'api' | 'file' | 'stream'
  status?: 'active' | 'inactive' | 'error'
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: DataSource[]
  }>('/api/bi/collection/data-sources', { params })
}

export const getRealtimeMonitoring = () => {
  return request.get<{
    runningTasks: number
    pendingTasks: number
    recordsPerMinute: number
    errorRate: number
    activeDataSources: number
    lastUpdated: string
  }>('/api/bi/collection/monitoring/realtime')
}

export const testDataSourceConnection = (id: number) => {
  return request.post<{
    success: boolean
    message: string
    responseTime: number
  }>(`/api/bi/collection/data-sources/${id}/test`)
}

export const toggleCollectionTask = (id: number, status: 'active' | 'paused') => {
  return request.put<CollectionTask>(`/api/bi/collection/tasks/${id}/status`, { status })
}

export const updateDataSource = (id: number, data: Partial<DataSource>) => {
  return request.put<DataSource>(`/api/bi/collection/data-sources/${id}`, data)
}
