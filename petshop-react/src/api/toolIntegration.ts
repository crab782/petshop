import axios from 'axios'

const API_BASE_URL = '/api/integration/tool'

export interface ToolRequest {
  requestId?: string
  toolType: string
  operation: string
  userId?: number
  userName?: string
  params?: Record<string, any>
  metadata?: Record<string, any>
  timeout?: number
  retryCount?: number
}

export interface ToolResult {
  requestId: string
  success: boolean
  errorCode?: string
  errorMessage?: string
  data?: any
  metadata?: Record<string, any>
  timestamp: string
  executionTime?: number
}

export const toolIntegrationApi = {
  async executeTool(request: ToolRequest): Promise<ToolResult> {
    const response = await axios.post(`${API_BASE_URL}/execute`, request)
    return response.data.data
  },

  async getAvailableTools(): Promise<string[]> {
    const response = await axios.get(`${API_BASE_URL}/available`)
    return response.data.data
  },

  async checkToolStatus(toolType: string): Promise<boolean> {
    const response = await axios.get(`${API_BASE_URL}/status/${toolType}`)
    return response.data.data
  },

  async batchExecute(requests: ToolRequest[]): Promise<ToolResult[]> {
    const response = await axios.post(`${API_BASE_URL}/batch`, requests)
    return response.data.data
  },

  async getToolConfig(toolType: string): Promise<Record<string, any>> {
    const response = await axios.get(`${API_BASE_URL}/config/${toolType}`)
    return response.data.data
  }
}

export const editorApi = {
  async createDocument(params: {
    documentType: string
    title: string
    content?: string
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'editor',
      operation: 'create_document',
      params
    })
  },

  async editDocument(params: {
    sessionId: string
    content: string
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'editor',
      operation: 'edit_document',
      params
    })
  },

  async createImage(params: {
    imageUrl: string
    width?: number
    height?: number
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'editor',
      operation: 'create_image',
      params
    })
  },

  async editImage(params: {
    sessionId: string
    edits: Record<string, any>
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'editor',
      operation: 'edit_image',
      params
    })
  },

  async getHistory(sessionId: string): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'editor',
      operation: 'get_history',
      params: { sessionId }
    })
  },

  async restoreVersion(params: {
    sessionId: string
    version: number
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'editor',
      operation: 'restore_version',
      params
    })
  },

  async saveDocument(sessionId: string): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'editor',
      operation: 'save',
      params: { sessionId }
    })
  },

  async exportDocument(params: {
    sessionId: string
    format: string
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'editor',
      operation: 'export',
      params
    })
  }
}

export const collaborationApi = {
  async createSession(params: {
    documentTitle: string
    initialContent?: string
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'collaboration',
      operation: 'create_session',
      params
    })
  },

  async joinSession(sessionId: string): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'collaboration',
      operation: 'join_session',
      params: { sessionId }
    })
  },

  async leaveSession(sessionId: string): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'collaboration',
      operation: 'leave_session',
      params: { sessionId }
    })
  },

  async updateContent(params: {
    sessionId: string
    content: string
    changeDelta?: string
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'collaboration',
      operation: 'update_content',
      params
    })
  },

  async getContent(sessionId: string): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'collaboration',
      operation: 'get_content',
      params: { sessionId }
    })
  },

  async setPermission(params: {
    sessionId: string
    targetUserId: number
    role: string
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'collaboration',
      operation: 'set_permission',
      params
    })
  },

  async syncState(sessionId: string): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'collaboration',
      operation: 'sync_state',
      params: { sessionId }
    })
  },

  async getParticipants(sessionId: string): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'collaboration',
      operation: 'get_participants',
      params: { sessionId }
    })
  },

  async getHistory(params: {
    sessionId: string
    limit?: number
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'collaboration',
      operation: 'get_history',
      params
    })
  }
}

export const videoApi = {
  async uploadVideo(params: {
    fileName: string
    fileUrl: string
    fileSize: number
    duration?: number
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'upload',
      params
    })
  },

  async createProject(params: {
    projectName: string
    videoIds?: string[]
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'create_project',
      params
    })
  },

  async getProject(projectId: string): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'get_project',
      params: { projectId }
    })
  },

  async trimVideo(params: {
    projectId: string
    clipId: string
    startTime: number
    endTime: number
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'trim',
      params
    })
  },

  async mergeVideos(params: {
    projectId: string
    clipIds: string[]
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'merge',
      params
    })
  },

  async addEffect(params: {
    projectId: string
    effectType: string
    params?: Record<string, any>
    startTime?: number
    endTime?: number
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'add_effect',
      params
    })
  },

  async addFilter(params: {
    projectId: string
    filterType: string
    intensity?: number
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'add_filter',
      params
    })
  },

  async addText(params: {
    projectId: string
    text: string
    startTime: number
    endTime: number
    style?: Record<string, any>
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'add_text',
      params
    })
  },

  async addAudio(params: {
    projectId: string
    audioUrl: string
    startTime?: number
    volume?: number
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'add_audio',
      params
    })
  },

  async exportVideo(params: {
    projectId: string
    format: string
    quality: string
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'export',
      params
    })
  },

  async getTaskStatus(taskId: string): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'get_task_status',
      params: { taskId }
    })
  },

  async shareVideo(params: {
    projectId: string
    shareType: string
    shareWith?: number[]
  }): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'share',
      params
    })
  },

  async deleteProject(projectId: string): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'delete_project',
      params: { projectId }
    })
  },

  async getHistory(projectId: string): Promise<ToolResult> {
    return toolIntegrationApi.executeTool({
      toolType: 'video',
      operation: 'get_history',
      params: { projectId }
    })
  }
}
