import request from '../request'

export interface MessageTemplate {
  id?: number
  name: string
  code: string
  type: string
  channels: string
  title: string
  content: string
  variables?: string
  status: string
  version: number
  description?: string
  createdBy?: number
  createdAt?: string
  updatedAt?: string
}

export interface CreateTemplateRequest {
  name: string
  code: string
  type: string
  channels?: string[]
  title: string
  content: string
  variables?: string
  description?: string
}

export const templateApi = {
  getTemplates() {
    return request.get<{ data: MessageTemplate[] }>('/api/message-templates')
  },

  getTemplate(id: number) {
    return request.get<{ data: MessageTemplate }>(`/api/message-templates/${id}`)
  },

  getTemplateByCode(code: string) {
    return request.get<{ data: MessageTemplate }>(`/api/message-templates/code/${code}`)
  },

  getTemplatesByType(type: string) {
    return request.get<{ data: MessageTemplate[] }>(`/api/message-templates/type/${type}`)
  },

  createTemplate(data: CreateTemplateRequest, createdBy: number) {
    return request.post<{ data: MessageTemplate }>('/api/message-templates', data, { params: { createdBy } })
  },

  updateTemplate(id: number, data: CreateTemplateRequest) {
    return request.put<{ data: MessageTemplate }>(`/api/message-templates/${id}`, data)
  },

  deleteTemplate(id: number) {
    return request.delete<{ data: void }>(`/api/message-templates/${id}`)
  },

  toggleStatus(id: number, status: string) {
    return request.put<{ data: void }>(`/api/message-templates/${id}/status`, null, { params: { status } })
  },

  createNewVersion(id: number, data: CreateTemplateRequest, createdBy: number) {
    return request.post<{ data: MessageTemplate }>(`/api/message-templates/${id}/version`, data, { params: { createdBy } })
  },

  getTemplateVersions(code: string) {
    return request.get<{ data: MessageTemplate[] }>(`/api/message-templates/versions/${code}`)
  },

  previewTemplate(id: number, variables: Record<string, string>) {
    return request.post<{ data: string }>(`/api/message-templates/${id}/preview`, variables)
  }
}

export default templateApi
