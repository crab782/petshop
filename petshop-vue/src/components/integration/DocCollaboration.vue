<template>
  <div class="p-5">
    <Card class="min-h-[600px]">
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle>文档协作</CardTitle>
        <div class="flex gap-2">
          <Button v-if="!sessionId" @click="createSession">创建协作会话</Button>
          <Button v-if="!sessionId" variant="outline" @click="showJoinDialog = true">加入协作</Button>
          <Button v-if="sessionId" variant="destructive" @click="leaveSession">离开会话</Button>
        </div>
      </CardHeader>

      <CardContent v-if="sessionId">
        <div class="grid grid-cols-12 gap-5">
          <div class="col-span-9">
            <div class="bg-white rounded p-5">
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-medium">{{ documentTitle }}</h3>
                <Badge :variant="getStatusVariant(sessionStatus)">
                  {{ sessionStatus }}
                </Badge>
              </div>
              
              <textarea
                v-model="documentContent"
                rows="20"
                placeholder="在此输入文档内容..."
                class="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                @input="handleContentChange"
              />
              
              <div class="mt-4 flex gap-2">
                <Button :disabled="saving" @click="saveContent">
                  {{ saving ? '保存中...' : '保存' }}
                </Button>
                <Button variant="outline" :disabled="syncing" @click="syncState">
                  {{ syncing ? '同步中...' : '同步状态' }}
                </Button>
              </div>
            </div>
          </div>
          
          <div class="col-span-3 space-y-4">
            <Card>
              <CardHeader class="py-3">
                <span class="font-medium">参与者 ({{ participants.length }})</span>
              </CardHeader>
              <CardContent class="max-h-[300px] overflow-y-auto">
                <div 
                  v-for="participant in participants" 
                  :key="participant.userId"
                  class="flex items-center gap-3 py-3 border-b last:border-b-0"
                >
                  <Avatar class="h-8 w-8">
                    <span class="text-xs">{{ participant.userName?.charAt(0) }}</span>
                  </Avatar>
                  <div class="flex-1">
                    <div class="text-sm font-medium">{{ participant.userName }}</div>
                    <div class="flex gap-1 mt-1">
                      <Badge size="sm" :variant="getRoleVariant(participant.role)">
                        {{ participant.role }}
                      </Badge>
                      <Badge size="sm" :variant="participant.online ? 'success' : 'secondary'">
                        {{ participant.online ? '在线' : '离线' }}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    v-if="currentUserRole === 'owner' && participant.role !== 'owner'"
                    size="sm"
                    variant="ghost"
                    @click="showPermissionDialog(participant)"
                  >
                    权限
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader class="py-3">
                <span class="font-medium">协作历史</span>
              </CardHeader>
              <CardContent class="max-h-[300px] overflow-y-auto">
                <div class="space-y-4">
                  <div
                    v-for="history in collaborationHistory"
                    :key="history.timestamp"
                    class="relative pl-4 pb-2 border-l-2 border-muted last:border-l-0 last:pb-0"
                  >
                    <div class="absolute left-[-5px] top-0 w-2 h-2 bg-primary rounded-full" />
                    <div class="text-xs text-muted-foreground">{{ history.timestamp }}</div>
                    <div class="text-sm mt-1">{{ history.details }}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </CardContent>
      
      <CardContent v-else>
        <div class="flex flex-col items-center justify-center min-h-[400px]">
          <Users class="h-16 w-16 text-muted-foreground/50 mb-4" />
          <p class="text-muted-foreground mb-4">暂无协作会话</p>
          <Button @click="createSession">创建新会话</Button>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="showJoinDialog" @update:open="showJoinDialog = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>加入协作会话</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <div class="space-y-2">
            <Label>会话ID</Label>
            <Input v-model="joinSessionId" placeholder="请输入会话ID" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="showJoinDialog = false">取消</Button>
          <Button @click="joinSession">加入</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="showPermissionDialogVisible" @update:open="showPermissionDialogVisible = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>设置权限</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <div class="space-y-2">
            <Label>用户角色</Label>
            <Select v-model="selectedRole">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="editor">编辑者</SelectItem>
                <SelectItem value="viewer">查看者</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="showPermissionDialogVisible = false">取消</Button>
          <Button @click="setPermission">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { toast } from 'sonner'
import { Users } from 'lucide-vue-next'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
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
      toast.success('协作会话创建成功')
      startSync()
    }
  } catch (error: any) {
    toast.error('创建会话失败: ' + error.message)
  }
}

const joinSession = async () => {
  if (!joinSessionId.value) {
    toast.warning('请输入会话ID')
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
      toast.success('成功加入协作会话')
      startSync()
    }
  } catch (error: any) {
    toast.error('加入会话失败: ' + error.message)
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
      toast.success('已离开会话')
    }
  } catch (error: any) {
    toast.error('离开会话失败: ' + error.message)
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
      toast.success('保存成功')
      loadHistory()
    }
  } catch (error: any) {
    toast.error('保存失败: ' + error.message)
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
      toast.success('同步成功')
    }
  } catch (error: any) {
    toast.error('同步失败: ' + error.message)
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
      toast.success('权限设置成功')
      showPermissionDialogVisible.value = false
      syncState()
    }
  } catch (error: any) {
    toast.error('设置权限失败: ' + error.message)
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

const getStatusVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    active: 'default',
    inactive: 'secondary',
    closed: 'destructive'
  }
  return variants[status] || 'secondary'
}

const getRoleVariant = (role: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    owner: 'destructive',
    editor: 'default',
    viewer: 'secondary'
  }
  return variants[role] || 'secondary'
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
