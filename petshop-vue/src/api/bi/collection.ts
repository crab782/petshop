import request from '../request'

/**
 * 数据源类型
 */
export interface DataSource {
  id: number
  name: string
  type: 'database' | 'api' | 'file' | 'stream'
  status: 'active' | 'inactive' | 'error'
  description?: string
  config?: Record<string, any>
  lastSyncTime?: string
  nextSyncTime?: string
  totalRecords?: number
  createdAt: string
  updatedAt: string
}

/**
 * 采集任务类型
 */
export interface CollectionTask {
  id: number
  name: string
  dataSourceId: number
  dataSourceName: string
  type: 'full' | 'incremental' | 'realtime'
  status: 'pending' | 'running' | 'completed' | 'failed'
  schedule?: string
  lastRunTime?: string
  nextRunTime?: string
  lastRunResult?: {
    success: boolean
    recordsCollected: number
    errorMessage?: string
    duration: number
  }
  createdAt: string
  updatedAt: string
}

/**
 * 采集记录类型
 */
export interface CollectionRecord {
  id: number
  taskId: number
  taskName: string
  dataSourceId: number
  dataSourceName: string
  recordsCollected: number
  status: 'success' | 'partial' | 'failed'
  startTime: string
  endTime?: string
  duration: number
  errorMessage?: string
}

/**
 * 数据质量指标类型
 */
export interface DataQualityMetrics {
  completeness: number
  accuracy: number
  consistency: number
  timeliness: number
  validity: number
  overall: number
  lastChecked: string
}

/**
 * 获取数据源列表
 * @param params - 查询参数
 * @returns 数据源列表
 */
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

/**
 * 获取数据源详情
 * @param id - 数据源 ID
 * @returns 数据源详情
 */
export const getDataSourceDetail = (id: number) => {
  return request.get<DataSource>(`/api/bi/collection/data-sources/${id}`)
}

/**
 * 创建数据源
 * @param data - 数据源信息
 * @returns 创建的数据源
 */
export const createDataSource = (data: Partial<DataSource>) => {
  return request.post<DataSource>('/api/bi/collection/data-sources', data)
}

/**
 * 更新数据源
 * @param id - 数据源 ID
 * @param data - 数据源信息
 * @returns 更新后的数据源
 */
export const updateDataSource = (id: number, data: Partial<DataSource>) => {
  return request.put<DataSource>(`/api/bi/collection/data-sources/${id}`, data)
}

/**
 * 删除数据源
 * @param id - 数据源 ID
 * @returns 删除结果
 */
export const deleteDataSource = (id: number) => {
  return request.delete(`/api/bi/collection/data-sources/${id}`)
}

/**
 * 测试数据源连接
 * @param id - 数据源 ID
 * @returns 测试结果
 */
export const testDataSourceConnection = (id: number) => {
  return request.post<{
    success: boolean
    message: string
    responseTime: number
  }>(`/api/bi/collection/data-sources/${id}/test`)
}

/**
 * 获取采集任务列表
 * @param params - 查询参数
 * @returns 采集任务列表
 */
export const getCollectionTasks = (params?: {
  dataSourceId?: number
  status?: 'pending' | 'running' | 'completed' | 'failed'
  type?: 'full' | 'incremental' | 'realtime'
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: CollectionTask[]
  }>('/api/bi/collection/tasks', { params })
}

/**
 * 获取采集任务详情
 * @param id - 任务 ID
 * @returns 采集任务详情
 */
export const getCollectionTaskDetail = (id: number) => {
  return request.get<CollectionTask>(`/api/bi/collection/tasks/${id}`)
}

/**
 * 创建采集任务
 * @param data - 采集任务信息
 * @returns 创建的采集任务
 */
export const createCollectionTask = (data: Partial<CollectionTask>) => {
  return request.post<CollectionTask>('/api/bi/collection/tasks', data)
}

/**
 * 更新采集任务
 * @param id - 任务 ID
 * @param data - 采集任务信息
 * @returns 更新后的采集任务
 */
export const updateCollectionTask = (id: number, data: Partial<CollectionTask>) => {
  return request.put<CollectionTask>(`/api/bi/collection/tasks/${id}`, data)
}

/**
 * 删除采集任务
 * @param id - 任务 ID
 * @returns 删除结果
 */
export const deleteCollectionTask = (id: number) => {
  return request.delete(`/api/bi/collection/tasks/${id}`)
}

/**
 * 立即执行采集任务
 * @param id - 任务 ID
 * @returns 执行结果
 */
export const executeCollectionTask = (id: number) => {
  return request.post<{
    success: boolean
    taskId: number
    message: string
  }>(`/api/bi/collection/tasks/${id}/execute`)
}

/**
 * 暂停/恢复采集任务
 * @param id - 任务 ID
 * @param status - 状态
 * @returns 操作结果
 */
export const toggleCollectionTask = (id: number, status: 'active' | 'paused') => {
  return request.put<CollectionTask>(`/api/bi/collection/tasks/${id}/status`, { status })
}

/**
 * 获取采集记录列表
 * @param params - 查询参数
 * @returns 采集记录列表
 */
export const getCollectionRecords = (params?: {
  taskId?: number
  dataSourceId?: number
  status?: 'success' | 'partial' | 'failed'
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return request.get<{
    total: number
    list: CollectionRecord[]
  }>('/api/bi/collection/records', { params })
}

/**
 * 获取采集记录详情
 * @param id - 记录 ID
 * @returns 采集记录详情
 */
export const getCollectionRecordDetail = (id: number) => {
  return request.get<CollectionRecord>(`/api/bi/collection/records/${id}`)
}

/**
 * 获取采集统计
 * @param params - 查询参数
 * @returns 采集统计数据
 */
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

/**
 * 获取数据质量指标
 * @param dataSourceId - 数据源 ID
 * @returns 数据质量指标
 */
export const getDataQualityMetrics = (dataSourceId?: number) => {
  return request.get<DataQualityMetrics>('/api/bi/collection/quality-metrics', {
    params: { dataSourceId }
  })
}

/**
 * 获取实时采集监控
 * @returns 实时采集监控数据
 */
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

/**
 * 导出采集记录
 * @param params - 导出参数
 * @returns 导出结果
 */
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
