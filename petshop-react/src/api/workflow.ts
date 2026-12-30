import axios from 'axios'
import request from './request'
import { appEnv } from '@/config/env'
import { getTokenForPath } from '@/auth/tokens'

export interface ProcessDefinitionDTO {
  id: number
  processKey: string
  processName: string
  category: string
  description: string
  bpmnXml: string
  deploymentId: string
  version: number
  suspended: boolean
  createTime: string
  updateTime: string
  createByName: string
}

export interface ProcessDefinitionCreateRequest {
  processKey: string
  processName: string
  category?: string
  description?: string
  bpmnXml: string
}

export interface ProcessInstanceDTO {
  id: number
  processDefinitionId: string
  processInstanceId: string
  businessKey: string
  businessType: string
  title: string
  status: string
  initiator: string
  initiatorName: string
  startTime: string
  endTime: string
  endReason: string
  createTime: string
  processName: string
}

export interface ProcessInstanceStartRequest {
  processDefinitionKey: string
  businessKey?: string
  businessType?: string
  title?: string
  variables?: Record<string, any>
}

export interface TaskDTO {
  id: number
  taskId: string
  taskName: string
  processInstanceId: string
  processDefinitionId: string
  assignee: string
  assigneeName: string
  owner: string
  status: string
  priority: string
  dueDate: string
  createTime: string
  claimTime: string
  endTime: string
  parentTaskId: string
  description: string
  processName: string
  businessKey: string
}

export interface TaskCompleteRequest {
  taskId: string
  comment?: string
  variables?: Record<string, any>
  approved?: boolean
}

export interface TaskTransferRequest {
  taskId: string
  targetUserId: string
  reason?: string
}

export interface TaskCommentDTO {
  id: number
  taskId: string
  processInstanceId: string
  userId: string
  userName: string
  message: string
  type: string
  createTime: string
}

export interface ProcessMonitorDTO {
  processInstanceId: string
  processName: string
  status: string
  currentNode: string
  variables: Record<string, any>
  statistics: {
    totalTasks: number
    completedTasks: number
    pendingTasks: number
    averageDuration: number
    estimatedRemainingTime: number
  }
}

export interface PageResult<T> {
  list: T[]
  total: number
  pageNum?: number
  pageSize?: number
  pages?: number
  current?: number
  size?: number
}

async function fetchBinary(url: string): Promise<Blob> {
  const token = getTokenForPath(window.location.pathname)
  const { data } = await axios.get<Blob>(`${appEnv.apiBaseUrl}${url}`, {
    responseType: 'blob',
    timeout: 10000,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined
  })
  return data
}

export const workflowApi = {
  deployProcess(data: ProcessDefinitionCreateRequest) {
    return request.post<ProcessDefinitionDTO>('/api/workflow/definitions', data)
  },

  getProcessDefinition(id: string) {
    return request.get<ProcessDefinitionDTO>(`/api/workflow/definitions/${id}`)
  },

  listProcessDefinitions(category?: string) {
    return request.get<ProcessDefinitionDTO[]>('/api/workflow/definitions', {
      params: { category }
    })
  },

  suspendProcessDefinition(id: string) {
    return request.post(`/api/workflow/definitions/${id}/suspend`)
  },

  activateProcessDefinition(id: string) {
    return request.post(`/api/workflow/definitions/${id}/activate`)
  },

  deleteProcessDefinition(id: string) {
    return request.delete(`/api/workflow/definitions/${id}`)
  },

  exportProcessDefinition(id: string) {
    return request.get<string>(`/api/workflow/definitions/${id}/export`)
  },

  getProcessDiagram(processInstanceId: string) {
    return fetchBinary(`/api/workflow/instances/${processInstanceId}/diagram`)
  },

  startProcess(data: ProcessInstanceStartRequest) {
    return request.post<ProcessInstanceDTO>('/api/workflow/instances', data)
  },

  getProcessInstance(processInstanceId: string) {
    return request.get<ProcessInstanceDTO>(`/api/workflow/instances/${processInstanceId}`)
  },

  listProcessInstances(status?: string, page = 1, size = 10) {
    return request.get<PageResult<ProcessInstanceDTO>>('/api/workflow/instances', {
      params: { status, page, size }
    })
  },

  suspendProcessInstance(processInstanceId: string) {
    return request.post(`/api/workflow/instances/${processInstanceId}/suspend`)
  },

  activateProcessInstance(processInstanceId: string) {
    return request.post(`/api/workflow/instances/${processInstanceId}/activate`)
  },

  terminateProcessInstance(processInstanceId: string, reason: string) {
    return request.post(`/api/workflow/instances/${processInstanceId}/terminate`, null, {
      params: { reason }
    })
  },

  getTask(taskId: string) {
    return request.get<TaskDTO>(`/api/workflow/tasks/${taskId}`)
  },

  listMyTasks(status?: string, page = 1, size = 10) {
    return request.get<PageResult<TaskDTO>>('/api/workflow/tasks/my', {
      params: { status, page, size }
    })
  },

  completeTask(taskId: string, data: TaskCompleteRequest) {
    return request.post(`/api/workflow/tasks/${taskId}/complete`, data)
  },

  claimTask(taskId: string) {
    return request.post(`/api/workflow/tasks/${taskId}/claim`)
  },

  transferTask(taskId: string, data: TaskTransferRequest) {
    return request.post(`/api/workflow/tasks/${taskId}/transfer`, data)
  },

  delegateTask(taskId: string, targetUserId: string) {
    return request.post(`/api/workflow/tasks/${taskId}/delegate`, null, {
      params: { targetUserId }
    })
  },

  getTaskComments(taskId: string) {
    return request.get<TaskCommentDTO[]>(`/api/workflow/tasks/${taskId}/comments`)
  },

  addTaskComment(taskId: string, message: string) {
    return request.post(`/api/workflow/tasks/${taskId}/comments`, null, {
      params: { message }
    })
  },

  getProcessMonitor(processInstanceId: string) {
    return request.get<ProcessMonitorDTO>(`/api/workflow/monitor/${processInstanceId}`)
  }
}
