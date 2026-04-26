<template>
  <div class="doc-collaboration">
    <el-card class="collaboration-card">
      <template #header>
        <div class="collaboration-header">
          <span class="title">文档协作</span>
          <div class="header-actions">
            <el-button @click="createSession" type="primary" v-if="!sessionId">
              创建协作会话
            </el-button>
            <el-button @click="showJoinDialog = true" v-if="!sessionId">
              加入协作
            </el-button>
            <el-button @click="leaveSession" type="danger" v-if="sessionId">
              离开会话
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="sessionId" class="collaboration-content">
        <el-row :gutter="20">
          <el-col :span="18">
            <div class="editor-section">
              <div class="document-info">
                <h3>{{ documentTitle }}</h3>
                <el-tag :type="getStatusType(sessionStatus)">
                  {{ sessionStatus }}
                </el-tag>
              </div>
              
              <el-input
                v-model="documentContent"
                type="textarea"
                :rows="20"
                @input="handleContentChange"
                placeholder="在此输入文档内容..."
                class="collaborative-editor"
              />
              
              <div class="editor-toolbar">
                <el-button @click="saveContent" type="success" :loading="saving">
                  保存
                </el-button>
                <el-button @click="syncState" :loading="syncing">
                  同步状态
                </el-button>
              </div>
            </div>
          </el-col>
          
          <el-col :span="6">
            <div class="sidebar">
              <el-card class="participants-card">
                <template #header>
                  <span>参与者 ({{ participants.length }})</span>
                </template>
                <div 
                  v-for="participant in participants" 
                  :key="participant.userId"
                  class="participant-item"
                >
                  <el-avatar :size="32">{{ participant.userName?.charAt(0) }}</el-avatar>
                  <div class="participant-info">
                    <div class="name">{{ participant.userName }}</div>
                    <el-tag size="small" :type="getRoleType(participant.role)">
                      {{ participant.role }}
                    </el-tag>
                    <el-tag 
                      size="small" 
                      :type="participant.online ? 'success' : 'info'"
                    >
                      {{ participant.online ? '在线' : '离线' }}
                    </el-tag>
                  </div>
                  <el-button
                    v-if="currentUserRole === 'owner' && participant.role !== 'owner'"
                    size="small"
                    @click="showPermissionDialog(participant)"
                  >
                    权限
                  </el-button>
                </div>
              </el-card>
              
              <el-card class="history-card">
                <template #header>
                  <span>协作历史</span>
                </template>
                <el-timeline>
                  <el-timeline-item
                    v-for="history in collaborationHistory"
                    :key="history.timestamp"
                    :timestamp="history.timestamp"
                    placement="top"
                    size="small"
                  >
                    {{ history.details }}
                  </el-timeline-item>
                </el-timeline>
              </el-card>
            </div>
          </el-col>
        </el-row>
      </div>
      
      <div v-else class="no-session">
        <el-empty description="暂无协作会话">
          <el-button type="primary" @click="createSession">创建新会话</el-button>
        </el-empty>
      </div>
    </el-card>

    <el-dialog v-model="showJoinDialog" title="加入协作会话" width="400px">
      <el-form>
        <el-form-item label="会话ID">
          <el-input v-model="joinSessionId" placeholder="请输入会话ID" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showJoinDialog = false">取消</el-button>
        <el-button type="primary" @click="joinSession">加入</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showPermissionDialogVisible" title="设置权限" width="400px">
      <el-form>
        <el-form-item label="用户角色">
          <el-select v-model="selectedRole">
            <el-option label="编辑者" value="editor" />
            <el-option label="查看者" value="viewer" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showPermissionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="setPermission">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const sessionId = ref('')
const documentTitle = ref('')
const documentContent = ref('')
const sessionStatus = ref('active')
const participants = ref<any[]>([])
const collaborationHistory = ref<any[]>([])
const currentUserRole = ref('')
const saving = ref(false)
const syncing = ref(false)
const showJoinDialog = ref(false)
const joinSessionId = ref('')
const showPermissionDialogVisible = ref(false)
const selectedParticipant = ref<any>(null)
const selectedRole = ref('editor')

let syncInterval: any = null

const createSession = async () => {
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'collaboration',
      operation: 'create_session',
      params: {
        documentTitle: '新建协作文档',
        initialContent: ''
      }
    })
    
    if (response.data.success) {
      sessionId.value = response.data.data.sessionId
      documentTitle.value = '新建协作文档'
      currentUserRole.value = 'owner'
      ElMessage.success('协作会话创建成功')
      startSync()
    }
  } catch (error: any) {
    ElMessage.error('创建会话失败: ' + error.message)
  }
}

const joinSession = async () => {
  if (!joinSessionId.value) {
    ElMessage.warning('请输入会话ID')
    return
  }
  
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'collaboration',
      operation: 'join_session',
      params: {
        sessionId: joinSessionId.value
      }
    })
    
    if (response.data.success) {
      sessionId.value = joinSessionId.value
      documentContent.value = response.data.data.content
      participants.value = response.data.data.participants
      currentUserRole.value = response.data.data.role
      showJoinDialog.value = false
      ElMessage.success('成功加入协作会话')
      startSync()
    }
  } catch (error: any) {
    ElMessage.error('加入会话失败: ' + error.message)
  }
}

const leaveSession = async () => {
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'collaboration',
      operation: 'leave_session',
      params: {
        sessionId: sessionId.value
      }
    })
    
    if (response.data.success) {
      stopSync()
      sessionId.value = ''
      documentContent.value = ''
      participants.value = []
      ElMessage.success('已离开会话')
    }
  } catch (error: any) {
    ElMessage.error('离开会话失败: ' + error.message)
  }
}

const handleContentChange = () => {
}

const saveContent = async () => {
  saving.value = true
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'collaboration',
      operation: 'update_content',
      params: {
        sessionId: sessionId.value,
        content: documentContent.value
      }
    })
    
    if (response.data.success) {
      ElMessage.success('保存成功')
      loadHistory()
    }
  } catch (error: any) {
    ElMessage.error('保存失败: ' + error.message)
  } finally {
    saving.value = false
  }
}

const syncState = async () => {
  syncing.value = true
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'collaboration',
      operation: 'sync_state',
      params: {
        sessionId: sessionId.value
      }
    })
    
    if (response.data.success) {
      documentContent.value = response.data.data.content
      participants.value = response.data.data.participants
      sessionStatus.value = response.data.data.status
      ElMessage.success('同步成功')
    }
  } catch (error: any) {
    ElMessage.error('同步失败: ' + error.message)
  } finally {
    syncing.value = false
  }
}

const showPermissionDialog = (participant: any) => {
  selectedParticipant.value = participant
  selectedRole.value = participant.role
  showPermissionDialogVisible.value = true
}

const setPermission = async () => {
  if (!selectedParticipant.value) return
  
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'collaboration',
      operation: 'set_permission',
      params: {
        sessionId: sessionId.value,
        targetUserId: selectedParticipant.value.userId,
        role: selectedRole.value
      }
    })
    
    if (response.data.success) {
      ElMessage.success('权限设置成功')
      showPermissionDialogVisible.value = false
      syncState()
    }
  } catch (error: any) {
    ElMessage.error('设置权限失败: ' + error.message)
  }
}

const loadHistory = async () => {
  if (!sessionId.value) return
  
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'collaboration',
      operation: 'get_history',
      params: {
        sessionId: sessionId.value,
        limit: 10
      }
    })
    
    if (response.data.success) {
      collaborationHistory.value = response.data.data.history
    }
  } catch (error: any) {
    console.error('加载历史失败:', error)
  }
}

const startSync = () => {
  syncInterval = setInterval(() => {
    syncState()
  }, 5000)
}

const stopSync = () => {
  if (syncInterval) {
    clearInterval(syncInterval)
    syncInterval = null
  }
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    active: 'success',
    inactive: 'info',
    closed: 'danger'
  }
  return types[status] || 'info'
}

const getRoleType = (role: string) => {
  const types: Record<string, string> = {
    owner: 'danger',
    editor: 'primary',
    viewer: 'info'
  }
  return types[role] || 'info'
}

onMounted(() => {
  if (sessionId.value) {
    loadHistory()
    startSync()
  }
})

onUnmounted(() => {
  stopSync()
})
</script>

<style scoped>
.doc-collaboration {
  padding: 20px;
}

.collaboration-card {
  min-height: 600px;
}

.collaboration-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 18px;
  font-weight: bold;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.collaboration-content {
  margin-top: 20px;
}

.editor-section {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
}

.document-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.document-info h3 {
  margin: 0;
}

.collaborative-editor {
  font-size: 14px;
}

.editor-toolbar {
  margin-top: 15px;
  display: flex;
  gap: 10px;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.participants-card {
  max-height: 300px;
  overflow-y: auto;
}

.participant-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.participant-item:last-child {
  border-bottom: none;
}

.participant-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.participant-info .name {
  font-weight: 500;
}

.history-card {
  max-height: 300px;
  overflow-y: auto;
}

.no-session {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}
</style>
