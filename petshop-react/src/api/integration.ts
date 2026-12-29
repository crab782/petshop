import request from './request'

export interface IntegrationToolExecutePayload {
  toolType: 'editor' | 'video' | 'collaboration' | string
  operation: string
  params?: Record<string, unknown>
}

export interface IntegrationToolExecuteResult<T = any> {
  success: boolean
  data?: T
  message?: string
}

/** Vue 在线编辑器 / 视频剪辑 / 文档协作共用的工具执行入口 */
export const executeIntegrationTool = <T = any>(
  payload: IntegrationToolExecutePayload
): Promise<IntegrationToolExecuteResult<T>> =>
  request.post<IntegrationToolExecuteResult<T>>('/api/integration/tool/execute', payload)
