import request from '../request'

/**
 * 服务过程监控相关类型定义
 */

// 服务进度阶段
export type ServiceStage = 'pending' | 'in_progress' | 'quality_check' | 'completed' | 'cancelled'

// 打卡节点类型
export type CheckpointType = 'start' | 'process' | 'quality' | 'complete'

// 预警级别
export type WarningLevel = 'warning' | 'danger' | 'critical'

// 打卡节点
export interface ServiceCheckpoint {
  id: number
  recordId: number
  type: CheckpointType
  name: string
  technicianId: number
  technicianName: string
  checkTime: string
  photos?: string[]
  description?: string
  status: 'pending' | 'completed'
}

// 质量检查点
export interface QualityCheckpoint {
  id: number
  recordId: number
  checkpointName: string
  checkpointType: string
  standard: string
  isPassed: boolean | null
  checkTime?: string
  checkerName?: string
  remarks?: string
}

// 服务预警
export interface ServiceWarning {
  id: number
  recordId: number
  warningType: string
  level: WarningLevel
  message: string
  triggeredAt: string
  isHandled: boolean
  handledAt?: string
  handledBy?: string
}

// 服务过程详情
export interface ServiceProcessDetail {
  id: number
  recordNo: string
  appointmentNo?: string
  userName?: string
  petName?: string
  serviceItemName?: string
  technicianName?: string
  status: string
  currentStage: ServiceStage
  stageProgress: number
  startTime?: string
  endTime?: string
  actualDuration?: number
  qualityScore?: number
  customerSatisfaction?: number
  checkpoints: ServiceCheckpoint[]
  qualityCheckpoints: QualityCheckpoint[]
  warnings: ServiceWarning[]
}

// 打卡请求参数
export interface CheckpointRequest {
  recordId: number
  type: CheckpointType
  description?: string
  photos?: string[]
}

// 质量检查请求参数
export interface QualityCheckRequest {
  recordId: number
  checkpointName: string
  checkpointType: string
  isPassed: boolean
  remarks?: string
}

// 预警处理请求参数
export interface WarningHandleRequest {
  warningId: number
  isHandled: boolean
  handleRemark?: string
}

// 服务过程统计
export interface ServiceProcessStatistics {
  totalCount: number
  pendingCount: number
  inProgressCount: number
  completedCount: number
  cancelledCount: number
  warningCount: number
  avgProgress: number
  avgDuration: number
}

// 服务过程趋势数据
export interface ServiceProcessTrend {
  date: string
  totalCount: number
  completedCount: number
  avgProgress: number
  warningCount: number
}

/**
 * ==================== 服务过程监控接口 ====================
 */

/**
 * 获取服务过程列表
 * @param params - 查询参数
 * @returns 服务过程列表
 */
export const getServiceProcesses = (params?: {
  page?: number
  pageSize?: number
  status?: string
  stage?: string
  keyword?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<{ list: ServiceProcessDetail[]; total: number }>('/api/pms/service-processes', { params })
}

/**
 * 获取服务过程详情
 * @param recordId - 服务记录 ID
 * @returns 服务过程详情
 */
export const getServiceProcessDetail = (recordId: number) => {
  return request.get<ServiceProcessDetail>(`/api/pms/service-processes/${recordId}`)
}

/**
 * 获取服务过程统计
 * @param params - 查询参数
 * @returns 服务过程统计数据
 */
export const getServiceProcessStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<ServiceProcessStatistics>('/api/pms/service-processes/statistics', { params })
}

/**
 * 获取服务过程趋势
 * @param params - 查询参数
 * @returns 服务过程趋势数据
 */
export const getServiceProcessTrend = (params: {
  startDate: string
  endDate: string
}) => {
  return request.get<ServiceProcessTrend[]>('/api/pms/service-processes/trend', { params })
}

/**
 * ==================== 打卡节点接口 ====================
 */

/**
 * 获取打卡节点列表
 * @param recordId - 服务记录 ID
 * @returns 打卡节点列表
 */
export const getServiceCheckpoints = (recordId: number) => {
  return request.get<ServiceCheckpoint[]>(`/api/pms/service-processes/${recordId}/checkpoints`)
}

/**
 * 创建打卡节点
 * @param data - 打卡请求参数
 * @returns 创建的打卡节点
 */
export const createCheckpoint = (data: CheckpointRequest) => {
  return request.post<ServiceCheckpoint>('/api/pms/service-checkpoints', data)
}

/**
 * 更新打卡节点
 * @param id - 打卡节点 ID
 * @param data - 更新参数
 * @returns 更新后的打卡节点
 */
export const updateCheckpoint = (id: number, data: Partial<CheckpointRequest>) => {
  return request.put<ServiceCheckpoint>(`/api/pms/service-checkpoints/${id}`, data)
}

/**
 * 删除打卡节点
 * @param id - 打卡节点 ID
 * @returns 删除结果
 */
export const deleteCheckpoint = (id: number) => {
  return request.delete(`/api/pms/service-checkpoints/${id}`)
}

/**
 * 上传打卡照片
 * @param checkpointId - 打卡节点 ID
 * @param formData - 文件表单数据
 * @returns 上传结果
 */
export const uploadCheckpointPhotos = (checkpointId: number, formData: FormData) => {
  return request.post<{ uploadedCount: number; photos: string[] }>(
    `/api/pms/service-checkpoints/${checkpointId}/photos/upload`,
    formData
  )
}

/**
 * ==================== 质量检查点接口 ====================
 */

/**
 * 获取质量检查点列表
 * @param recordId - 服务记录 ID
 * @returns 质量检查点列表
 */
export const getQualityCheckpoints = (recordId: number) => {
  return request.get<QualityCheckpoint[]>(`/api/pms/service-processes/${recordId}/quality-checkpoints`)
}

/**
 * 创建质量检查点
 * @param data - 质量检查请求参数
 * @returns 创建的质量检查点
 */
export const createQualityCheckpoint = (data: QualityCheckRequest) => {
  return request.post<QualityCheckpoint>('/api/pms/quality-checkpoints', data)
}

/**
 * 更新质量检查点
 * @param id - 质量检查点 ID
 * @param data - 更新参数
 * @returns 更新后的质量检查点
 */
export const updateQualityCheckpoint = (id: number, data: Partial<QualityCheckRequest>) => {
  return request.put<QualityCheckpoint>(`/api/pms/quality-checkpoints/${id}`, data)
}

/**
 * 批量创建质量检查点
 * @param recordId - 服务记录 ID
 * @param data - 质量检查点数组
 * @returns 批量创建结果
 */
export const batchCreateQualityCheckpoints = (recordId: number, data: QualityCheckRequest[]) => {
  return request.post<{ createdCount: number }>(
    `/api/pms/service-processes/${recordId}/quality-checkpoints/batch`,
    data
  )
}

/**
 * ==================== 服务预警接口 ====================
 */

/**
 * 获取服务预警列表
 * @param recordId - 服务记录 ID
 * @returns 服务预警列表
 */
export const getServiceWarnings = (recordId: number) => {
  return request.get<ServiceWarning[]>(`/api/pms/service-processes/${recordId}/warnings`)
}

/**
 * 处理服务预警
 * @param warningId - 预警 ID
 * @param data - 处理请求参数
 * @returns 处理后的预警
 */
export const handleWarning = (warningId: number, data: WarningHandleRequest) => {
  return request.put<ServiceWarning>(`/api/pms/service-warnings/${warningId}/handle`, data)
}

/**
 * 获取预警统计
 * @param params - 查询参数
 * @returns 预警统计数据
 */
export const getWarningStatistics = (params?: {
  startDate?: string
  endDate?: string
  level?: WarningLevel
}) => {
  return request.get<{
    totalCount: number
    warningCount: number
    dangerCount: number
    criticalCount: number
    handledCount: number
    unhandledCount: number
  }>('/api/pms/service-warnings/statistics', { params })
}

/**
 * 获取预警趋势
 * @param params - 查询参数
 * @returns 预警趋势数据
 */
export const getWarningTrend = (params: {
  startDate: string
  endDate: string
}) => {
  return request.get<Array<{
    date: string
    totalCount: number
    handledCount: number
    criticalCount: number
  }>>('/api/pms/service-warnings/trend', { params })
}

/**
 * 手动创建预警 (用于测试或特殊情况)
 * @param data - 预警创建参数
 * @returns 创建的预警
 */
export const createWarning = (data: {
  recordId: number
  warningType: string
  level: WarningLevel
  message: string
}) => {
  return request.post<ServiceWarning>('/api/pms/service-warnings', data)
}
