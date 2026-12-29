import * as React from 'react'
import { toast } from 'sonner'
import { Users } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import { Avatar, AvatarFallback } from '@/components/ui/Avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/Dialog'
import { executeIntegrationTool } from '@/api/integration'

interface Participant {
  userId: string
  userName?: string
  role: string
  online: boolean
}

interface CollaborationHistoryItem {
  timestamp: string
  details: string
}

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    active: 'default',
    inactive: 'secondary',
    closed: 'destructive',
  }
  return variants[status] || 'secondary'
}

const getRoleVariant = (role: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    owner: 'destructive',
    editor: 'default',
    viewer: 'secondary',
  }
  return variants[role] || 'secondary'
}

/** 对应 Vue DocCollaboration.vue：创建/加入协作会话、参与者权限、协作历史与 5s 同步轮询 */
export const DocCollaboration: React.FC = () => {
  const [sessionId, setSessionId] = React.useState('')
  const sessionIdRef = React.useRef('')
  sessionIdRef.current = sessionId
  const [documentTitle, setDocumentTitle] = React.useState('')
  const [documentContent, setDocumentContent] = React.useState('')
  const [sessionStatus, setSessionStatus] = React.useState('active')
  const [participants, setParticipants] = React.useState<Participant[]>([])
  const [collaborationHistory, setCollaborationHistory] = React.useState<CollaborationHistoryItem[]>([])
  const [currentUserRole, setCurrentUserRole] = React.useState('')
  const [saving, setSaving] = React.useState(false)
  const [syncing, setSyncing] = React.useState(false)
  const [showJoinDialog, setShowJoinDialog] = React.useState(false)
  const [joinSessionId, setJoinSessionId] = React.useState('')
  const [showPermissionDialog, setShowPermissionDialog] = React.useState(false)
  const [selectedParticipant, setSelectedParticipant] = React.useState<Participant | null>(null)
  const [selectedRole, setSelectedRole] = React.useState('editor')

  const loadHistory = React.useCallback(async (targetSessionId: string) => {
    if (!targetSessionId) return
    try {
      const response = await executeIntegrationTool({
        toolType: 'collaboration',
        operation: 'get_history',
        params: { sessionId: targetSessionId, limit: 10 },
      })
      if (response.success) setCollaborationHistory(response.data?.history || [])
    } catch (error) {
      console.error('加载历史失败:', error)
    }
  }, [])

  const syncState = React.useCallback(async () => {
    if (!sessionIdRef.current) return
    setSyncing(true)
    try {
      const response = await executeIntegrationTool({
        toolType: 'collaboration',
        operation: 'sync_state',
        params: { sessionId: sessionIdRef.current },
      })
      if (response.success) {
        setDocumentContent(response.data?.content || '')
        setParticipants(response.data?.participants || [])
        setSessionStatus(response.data?.status || 'active')
        toast.success('同步成功')
      }
    } catch (error: any) {
      toast.error('同步失败: ' + error.message)
    } finally {
      setSyncing(false)
    }
  }, [])

  React.useEffect(() => {
    if (!sessionId) return
    void loadHistory(sessionId)
    const timer = window.setInterval(() => void syncState(), 5000)
    return () => window.clearInterval(timer)
  }, [sessionId, loadHistory, syncState])

  const createSession = async () => {
    try {
      const response = await executeIntegrationTool({
        toolType: 'collaboration',
        operation: 'create_session',
        params: { documentTitle: '新建协作文档', initialContent: '' },
      })
      if (response.success) {
        setSessionId(response.data?.sessionId || '')
        setDocumentTitle('新建协作文档')
        setCurrentUserRole('owner')
        toast.success('协作会话创建成功')
      }
    } catch (error: any) {
      toast.error('创建会话失败: ' + error.message)
    }
  }

  const joinSession = async () => {
    if (!joinSessionId) {
      toast.warning('请输入会话ID')
      return
    }
    try {
      const response = await executeIntegrationTool({
        toolType: 'collaboration',
        operation: 'join_session',
        params: { sessionId: joinSessionId },
      })
      if (response.success) {
        setSessionId(joinSessionId)
        setDocumentContent(response.data?.content || '')
        setParticipants(response.data?.participants || [])
        setCurrentUserRole(response.data?.role || '')
        setShowJoinDialog(false)
        toast.success('成功加入协作会话')
      }
    } catch (error: any) {
      toast.error('加入会话失败: ' + error.message)
    }
  }

  const leaveSession = async () => {
    try {
      const response = await executeIntegrationTool({
        toolType: 'collaboration',
        operation: 'leave_session',
        params: { sessionId },
      })
      if (response.success) {
        setSessionId('')
        setDocumentContent('')
        setParticipants([])
        toast.success('已离开会话')
      }
    } catch (error: any) {
      toast.error('离开会话失败: ' + error.message)
    }
  }

  const saveContent = async () => {
    setSaving(true)
    try {
      const response = await executeIntegrationTool({
        toolType: 'collaboration',
        operation: 'update_content',
        params: { sessionId, content: documentContent },
      })
      if (response.success) {
        toast.success('保存成功')
        await loadHistory(sessionId)
      }
    } catch (error: any) {
      toast.error('保存失败: ' + error.message)
    } finally {
      setSaving(false)
    }
  }

  const setPermission = async () => {
    if (!selectedParticipant) return
    try {
      const response = await executeIntegrationTool({
        toolType: 'collaboration',
        operation: 'set_permission',
        params: { sessionId, targetUserId: selectedParticipant.userId, role: selectedRole },
      })
      if (response.success) {
        toast.success('权限设置成功')
        setShowPermissionDialog(false)
        void syncState()
      }
    } catch (error: any) {
      toast.error('设置权限失败: ' + error.message)
    }
  }

  return (
    <div className="p-5">
      <Card className="min-h-[600px]">
        <CardHeader className="flex flex-row items-center justify-between">
          <span className="font-medium">文档协作</span>
          <div className="flex gap-2">
            {!sessionId ? (
              <>
                <Button onClick={() => void createSession()}>创建协作会话</Button>
                <Button variant="outline" onClick={() => setShowJoinDialog(true)}>加入协作</Button>
              </>
            ) : (
              <Button variant="destructive" onClick={() => void leaveSession()}>离开会话</Button>
            )}
          </div>
        </CardHeader>

        {sessionId ? (
          <CardContent>
            <div className="grid grid-cols-12 gap-5">
              <div className="col-span-9">
                <div className="bg-white rounded p-5">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium">{documentTitle}</h3>
                    <Badge variant={getStatusVariant(sessionStatus)}>{sessionStatus}</Badge>
                  </div>
                  <textarea
                    value={documentContent}
                    onChange={(event) => setDocumentContent(event.target.value)}
                    rows={20}
                    placeholder="在此输入文档内容..."
                    className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <div className="mt-4 flex gap-2">
                    <Button disabled={saving} onClick={() => void saveContent()}>
                      {saving ? '保存中...' : '保存'}
                    </Button>
                    <Button variant="outline" disabled={syncing} onClick={() => void syncState()}>
                      {syncing ? '同步中...' : '同步状态'}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="col-span-3 space-y-4">
                <Card>
                  <CardHeader className="py-3">
                    <span className="font-medium">参与者 ({participants.length})</span>
                  </CardHeader>
                  <CardContent className="max-h-[300px] overflow-y-auto">
                    {participants.map((participant) => (
                      <div key={participant.userId} className="flex items-center gap-3 py-3 border-b last:border-b-0">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">{participant.userName?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="text-sm font-medium">{participant.userName}</div>
                          <div className="flex gap-1 mt-1">
                            <Badge variant={getRoleVariant(participant.role)}>{participant.role}</Badge>
                            <Badge variant={participant.online ? 'success' : 'secondary'}>
                              {participant.online ? '在线' : '离线'}
                            </Badge>
                          </div>
                        </div>
                        {currentUserRole === 'owner' && participant.role !== 'owner' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedParticipant(participant)
                              setSelectedRole(participant.role)
                              setShowPermissionDialog(true)
                            }}
                          >
                            权限
                          </Button>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-3">
                    <span className="font-medium">协作历史</span>
                  </CardHeader>
                  <CardContent className="max-h-[300px] overflow-y-auto">
                    <div className="space-y-4">
                      {collaborationHistory.map((history, index) => (
                        <div key={`${history.timestamp}-${index}`} className="relative pl-4 pb-2 border-l-2 border-muted last:border-l-0 last:pb-0">
                          <div className="absolute left-[-5px] top-0 w-2 h-2 bg-primary rounded-full" />
                          <div className="text-xs text-muted-foreground">{history.timestamp}</div>
                          <div className="text-sm mt-1">{history.details}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        ) : (
          <CardContent>
            <div className="flex flex-col items-center justify-center min-h-[400px]">
              <Users className="h-16 w-16 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground mb-4">暂无协作会话</p>
              <Button onClick={() => void createSession()}>创建新会话</Button>
            </div>
          </CardContent>
        )}
      </Card>

      <Dialog open={showJoinDialog} onOpenChange={setShowJoinDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>加入协作会话</DialogTitle>
            <DialogDescription className="sr-only">输入会话 ID 加入协作</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2">
              <Label>会话ID</Label>
              <Input value={joinSessionId} onChange={(event) => setJoinSessionId(event.target.value)} placeholder="请输入会话ID" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowJoinDialog(false)}>取消</Button>
            <Button onClick={() => void joinSession()}>加入</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showPermissionDialog} onOpenChange={setShowPermissionDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>设置权限</DialogTitle>
            <DialogDescription className="sr-only">设置参与者协作角色</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2">
              <Label>用户角色</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="editor">编辑者</SelectItem>
                  <SelectItem value="viewer">查看者</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPermissionDialog(false)}>取消</Button>
            <Button onClick={() => void setPermission()}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
