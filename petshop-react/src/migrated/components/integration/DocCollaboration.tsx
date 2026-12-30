// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/DocCollaboration.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { ref, onMounted, onUnmounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Users } from '@/migration/compat/icons'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import axios from 'axios'

export const DocCollaboration = DocCollaborationPage
export default function DocCollaborationPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-o167zm p-5"}><Card className={"min-h-[600px]"}><CardHeader className={"flex flex-row items-center justify-between"}><ElCompat __tag="CardTitle">文档协作</ElCompat>
<div className={"flex gap-2"}>{!sessionId.value ? (<Button onClick={createSession}>创建协作会话</Button>) : null}
{!sessionId.value ? (<Button variant={"outline"} onClick={(e) => { showJoinDialog.value = true }}>加入协作</Button>) : null}
{sessionId.value ? (<Button variant={"destructive"} onClick={leaveSession}>离开会话</Button>) : null}</div></CardHeader>
{sessionId.value ? (<CardContent ><div className={"grid grid-cols-12 gap-5"}><div className={"col-span-9"}><div className={"bg-white rounded p-5"}><div className={"flex justify-between items-center mb-4"}><h3 className={"text-lg font-medium"}>{documentTitle.value}</h3>
<Badge variant={getStatusVariant(sessionStatus.value)}>{sessionStatus.value}</Badge></div>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"} value={documentContent.value ?? ''} onChange={(e) => { documentContent.value = e.target.value }} rows={"20"} placeholder={"在此输入文档内容..."} onInput={handleContentChange} />
<div className={"mt-4 flex gap-2"}><Button disabled={saving.value} onClick={saveContent}>{saving.value ? '保存中...' : '保存'}</Button>
<Button variant={"outline"} disabled={syncing.value} onClick={syncState}>{syncing.value ? '同步中...' : '同步状态'}</Button></div></div></div>
<div className={"col-span-3 space-y-4"}><Card ><CardHeader className={"py-3"}><span className={"font-medium"}>参与者 (
{participants.value?.length}
)</span></CardHeader>
<CardContent className={"max-h-[300px] overflow-y-auto"}>{(participants.value)?.map((participant) => (<div className={"flex items-center gap-3 py-3 border-b last:border-b-0"} key={participant.userId}><Avatar className={"h-8 w-8"}><span className={"text-xs"}>{participant.userName?.charAt(0)}</span></Avatar>
<div className={"flex-1"}><div className={"text-sm font-medium"}>{participant.userName}</div>
<div className={"flex gap-1 mt-1"}><Badge size={"sm"} variant={getRoleVariant(participant.role)}>{participant.role}</Badge>
<Badge size={"sm"} variant={participant.online ? 'success' : 'secondary'}>{participant.online ? '在线' : '离线'}</Badge></div></div>
{currentUserRole.value === 'owner' && participant.role !== 'owner' ? (<Button size={"sm"} variant={"ghost"} onClick={(e) => { showPermissionDialog(participant) }}> 权限 </Button>) : null}</div>))}</CardContent></Card>
<Card ><CardHeader className={"py-3"}><span className={"font-medium"}>协作历史</span></CardHeader>
<CardContent className={"max-h-[300px] overflow-y-auto"}><div className={"space-y-4"}>{(collaborationHistory.value)?.map((history) => (<div className={"relative pl-4 pb-2 border-l-2 border-muted last:border-l-0 last:pb-0"} key={history.timestamp}><div className={"absolute left-[-5px] top-0 w-2 h-2 bg-primary rounded-full"} />
<div className={"text-xs text-muted-foreground"}>{history.timestamp}</div>
<div className={"text-sm mt-1"}>{history.details}</div></div>))}</div></CardContent></Card></div></div></CardContent>) : (<CardContent ><div className={"flex flex-col items-center justify-center min-h-[400px]"}><Users className={"h-16 w-16 text-muted-foreground/50 mb-4"} />
<p className={"text-muted-foreground mb-4"}>暂无协作会话</p>
<Button onClick={createSession}>创建新会话</Button></div></CardContent>)}
null</Card>
<Dialog open={showJoinDialog.value} onOpenChange={(e) => { showJoinDialog.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >加入协作会话</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"space-y-2"}><Label >会话ID</Label>
<Input value={joinSessionId.value ?? ''} onChange={(e) => { joinSessionId.value = e.target?.value ?? e }} placeholder={"请输入会话ID"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showJoinDialog.value = false }}>取消</Button>
<Button onClick={joinSession}>加入</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showPermissionDialogVisible.value} onOpenChange={(e) => { showPermissionDialogVisible.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >设置权限</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"space-y-2"}><Label >用户角色</Label>
<Select value={selectedRole.value} onValueChange={(v) => { selectedRole.value = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"editor"}>编辑者</SelectItem>
<SelectItem value={"viewer"}>查看者</SelectItem></SelectContent></Select></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showPermissionDialogVisible.value = false }}>取消</Button>
<Button onClick={setPermission}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
