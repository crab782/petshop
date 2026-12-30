import request from '../request'

const toList = (res: any) => (Array.isArray(res) ? res : res?.list ?? res?.data ?? [])

export interface OperationProject {
  id?: number
  projectNo?: string
  projectName?: string
  projectType?: string
  priority?: number | string
  status?: number | string
  description?: string
  goals?: string
  ownerId?: number
  ownerName?: string
  merchantId?: number
  merchantName?: string
  startDate?: string
  endDate?: string
  actualStartDate?: string
  actualEndDate?: string
  budget?: number
  actualCost?: number
  progress?: number
  riskLevel?: number | string
  totalTasks?: number
  completedTasks?: number
  [key: string]: any
}

export interface ProjectTask {
  id?: number
  projectId?: number
  taskName?: string
  name?: string
  description?: string
  assigneeId?: number
  assigneeName?: string
  priority?: string | number
  status?: string | number
  startDate?: string
  endDate?: string
  progress?: number
  [key: string]: any
}

// ==================== 运营项目 ====================
export const getOperationProjects = (params?: any) => {
  return request.get<any>('/api/admin/pms/projects', { params })
}

export const getOperationProjectList = getOperationProjects

export const getOperationProjectDetail = (id: number) => {
  return request.get<OperationProject>(`/api/admin/pms/projects/${id}`)
}

export const createOperationProject = (data: any) => {
  return request.post<OperationProject>('/api/admin/pms/projects', data)
}

export const updateOperationProject = (id: number, data: any) => {
  return request.put<OperationProject>(`/api/admin/pms/projects/${id}`, data)
}

export const deleteOperationProject = (id: number) => {
  return request.delete(`/api/admin/pms/projects/${id}`)
}

export const updateOperationProjectStatus = (id: number, status: any) => {
  return updateOperationProject(id, { status })
}

// ==================== 项目任务 ====================
export const getProjectTasks = (projectId: number, params?: any) => {
  return request.get<any>(`/api/admin/pms/projects/${projectId}/tasks`, { params })
}

export const createProjectTask = (projectId: number, data: any) => {
  return request.post<any>(`/api/admin/pms/projects/${projectId}/tasks`, data)
}

export const updateProjectTask = (id: number, data: any) => {
  return request.put<any>(`/api/admin/pms/projects/tasks/${id}`, data)
}

export const deleteProjectTask = (id: number) => {
  return request.delete(`/api/admin/pms/projects/tasks/${id}`)
}

export const updateProjectTaskStatus = (id: number, status: any) => {
  return updateProjectTask(id, { status })
}

// ==================== 项目统计/报告 ====================
export const getProjectStatisticsSummary = (params?: any) => {
  return request.get<any>('/api/admin/pms/projects/statistics', { params })
}

export const getProjectStatistics = (params?: any) => {
  return request.get<any>('/api/admin/pms/projects', { params })
}

export const getProjectStatisticsDetail = (id: number) => {
  return request.get<any>(`/api/admin/pms/projects/${id}/report`)
}

export const getProjectReport = getProjectStatisticsDetail

export const normalizeProjectList = (res: any) => toList(res)
