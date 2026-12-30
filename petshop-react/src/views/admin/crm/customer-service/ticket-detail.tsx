import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Send, UserPlus, Play, CheckCircle, XCircle, RotateCcw, Star } from 'lucide-react'
import {
  getTicketById,
  processTicket,
  assignTicket,
  updateTicketStatus,
  closeTicket,
  reopenTicket,
  getAgents,
} from '@/api/admin/crm/customer-service'
import type { TicketDetail } from '@/api/admin/crm/customer-service'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    pending: { variant: 'destructive', label: '待处理' },
    assigned: { variant: 'secondary', label: '已分配' },
    processing: { variant: 'default', label: '处理中' },
    resolved: { variant: 'default', label: '已解决' },
    closed: { variant: 'outline', label: '已关闭' },
  }
  return map[status] || { variant: 'secondary', label: status }
}

const getPriorityBadge = (priority: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    low: { variant: 'outline', label: '低' },
    medium: { variant: 'secondary', label: '中' },
    high: { variant: 'default', label: '高' },
    urgent: { variant: 'destructive', label: '紧急' },
  }
  return map[priority] || { variant: 'secondary', label: priority }
}

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    consultation: '咨询',
    complaint: '投诉',
    suggestion: '建议',
    refund: '退款',
    other: '其他',
  }
  return map[type] || type
}

const getLogActionLabel = (action: string) => {
  const map: Record<string, string> = {
    create: '创建工单',
    assign: '分配工单',
    status_change: '状态变更',
    priority_change: '优先级变更',
    close: '关闭工单',
    reopen: '重新打开',
  }
  return map[action] || action
}

export default function TicketDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const ticketId = Number(id)
  const [loading, setLoading] = useState(false)
  const [ticket, setTicket] = useState<TicketDetail | null>(null)
  const [agents, setAgents] = useState<any[]>([])
  const [replyContent, setReplyContent] = useState('')
  const [replyLoading, setReplyLoading] = useState(false)

  const [assignDialogVisible, setAssignDialogVisible] = useState(false)
  const [assignAgentId, setAssignAgentId] = useState('')
  const [assignNote, setAssignNote] = useState('')

  const loadTicket = useCallback(async () => {
    if (!ticketId) return
    setLoading(true)
    try {
      const res: any = await getTicketById(ticketId)
      setTicket(res)
    } catch (error) {
      toast.error('加载工单详情失败')
      console.error('Error loading ticket detail:', error)
    } finally {
      setLoading(false)
    }
  }, [ticketId])

  const loadAgents = useCallback(async () => {
    try {
      const res: any = await getAgents({ page: 1, pageSize: 100, status: 'active' })
      setAgents(Array.isArray(res) ? res : res?.data ?? [])
    } catch (error) {
      console.error('Error loading agents:', error)
    }
  }, [])

  useEffect(() => {
    loadTicket()
  }, [loadTicket])

  useEffect(() => {
    loadAgents()
  }, [loadAgents])

  const handleReply = async () => {
    if (!replyContent.trim()) {
      toast.warning('请输入回复内容')
      return
    }
    setReplyLoading(true)
    try {
      await processTicket(ticketId, { message: replyContent.trim() })
      toast.success('回复成功')
      setReplyContent('')
      await loadTicket()
    } catch (error) {
      toast.error('回复失败')
      console.error('Error processing ticket:', error)
    } finally {
      setReplyLoading(false)
    }
  }

  const handleOpenAssign = () => {
    setAssignAgentId(ticket?.agentId ? String(ticket.agentId) : '')
    setAssignNote('')
    setAssignDialogVisible(true)
  }

  const handleAssign = async () => {
    if (!assignAgentId) {
      toast.warning('请选择客服')
      return
    }
    try {
      await assignTicket(ticketId, { agentId: Number(assignAgentId), note: assignNote || undefined })
      toast.success('分配成功')
      setAssignDialogVisible(false)
      await loadTicket()
    } catch (error) {
      toast.error('分配失败')
      console.error('Error assigning ticket:', error)
    }
  }

  const handleStatusChange = async (status: 'processing' | 'resolved') => {
    try {
      await updateTicketStatus(ticketId, { status })
      toast.success(status === 'processing' ? '已开始处理' : '已标记解决')
      await loadTicket()
    } catch (error) {
      toast.error('状态更新失败')
      console.error('Error updating ticket status:', error)
    }
  }

  const handleClose = async () => {
    if (!window.confirm('确定要关闭该工单吗？')) return
    try {
      await closeTicket(ticketId)
      toast.success('工单已关闭')
      await loadTicket()
    } catch (error) {
      toast.error('关闭失败')
      console.error('Error closing ticket:', error)
    }
  }

  const handleReopen = async () => {
    if (!window.confirm('确定要重新打开该工单吗？')) return
    try {
      await reopenTicket(ticketId)
      toast.success('工单已重新打开')
      await loadTicket()
    } catch (error) {
      toast.error('重新打开失败')
      console.error('Error reopening ticket:', error)
    }
  }

  const renderStars = (rating: number) => {
    const value = Math.round(Number(rating) || 0)
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${star <= value ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="ticket-detail space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span className="cursor-pointer hover:text-foreground" onClick={() => navigate('/admin/crm/service/tickets')}>
          客服工单
        </span>
        <span>/</span>
        <span className="text-foreground">工单详情</span>
      </nav>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="mr-2 h-4 w-4" /> 返回列表
        </Button>
        {ticket && (
          <>
            {ticket.status === 'pending' && (
              <Button variant="outline" onClick={handleOpenAssign}>
                <UserPlus className="mr-2 h-4 w-4" /> 分配工单
              </Button>
            )}
            {ticket.status === 'assigned' && (
              <>
                <Button variant="outline" onClick={handleOpenAssign}>
                  <UserPlus className="mr-2 h-4 w-4" /> 重新分配
                </Button>
                <Button onClick={() => handleStatusChange('processing')}>
                  <Play className="mr-2 h-4 w-4" /> 开始处理
                </Button>
              </>
            )}
            {ticket.status === 'processing' && (
              <>
                <Button variant="outline" onClick={handleOpenAssign}>
                  <UserPlus className="mr-2 h-4 w-4" /> 重新分配
                </Button>
                <Button onClick={() => handleStatusChange('resolved')}>
                  <CheckCircle className="mr-2 h-4 w-4" /> 标记解决
                </Button>
              </>
            )}
            {ticket.status === 'resolved' && (
              <Button variant="destructive" onClick={handleClose}>
                <XCircle className="mr-2 h-4 w-4" /> 关闭工单
              </Button>
            )}
            {ticket.status === 'closed' && (
              <Button variant="outline" onClick={handleReopen}>
                <RotateCcw className="mr-2 h-4 w-4" /> 重新打开
              </Button>
            )}
          </>
        )}
      </div>

      {loading ? (
        <div className="py-8 text-center text-muted-foreground">加载中...</div>
      ) : ticket ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex flex-wrap items-center gap-3 text-lg">
                  <span>{ticket.subject}</span>
                  <Badge variant={getStatusBadge(ticket.status).variant}>{getStatusBadge(ticket.status).label}</Badge>
                  <Badge variant={getPriorityBadge(ticket.priority).variant}>
                    优先级：{getPriorityBadge(ticket.priority).label}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">工单号</span>
                    <p className="font-medium">{ticket.ticketNo}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">工单类型</span>
                    <p className="font-medium">{getTypeLabel(ticket.type)}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">创建时间</span>
                    <p className="font-medium">{ticket.createdAt}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">处理人</span>
                    <p className="font-medium">{ticket.agentName || '未分配'}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">更新时间</span>
                    <p className="font-medium">{ticket.updatedAt}</p>
                  </div>
                  {ticket.resolvedAt && (
                    <div className="space-y-1">
                      <span className="text-sm text-muted-foreground">解决时间</span>
                      <p className="font-medium">{ticket.resolvedAt}</p>
                    </div>
                  )}
                </div>
                <div className="mt-4 border-t pt-4">
                  <span className="text-sm text-muted-foreground">问题描述</span>
                  <p className="mt-2 whitespace-pre-wrap rounded-md bg-muted/50 p-3">{ticket.content}</p>
                </div>
                {ticket.attachments && ticket.attachments.length > 0 && (
                  <div className="mt-4">
                    <span className="text-sm text-muted-foreground">附件</span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {ticket.attachments.map((att, index) => (
                        <a
                          key={index}
                          href={att}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded border px-2 py-1 text-sm text-primary underline"
                        >
                          附件 {index + 1}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                {ticket.tags && ticket.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {ticket.tags.map((tag, index) => (
                      <Badge key={index} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">沟通记录</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {(ticket.conversation || []).length === 0 ? (
                  <div className="py-4 text-center text-muted-foreground">暂无沟通记录</div>
                ) : (
                  (ticket.conversation || []).map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.senderType === 'agent' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className="max-w-[80%]">
                        <div
                          className={`rounded-lg px-4 py-2 ${
                            msg.senderType === 'agent'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-foreground'
                          }`}
                        >
                          <div className="mb-1 flex items-center gap-2 text-xs opacity-80">
                            <span>{msg.senderName || (msg.senderType === 'agent' ? '客服' : '用户')}</span>
                            <span>{msg.createdAt}</span>
                          </div>
                          <div className="whitespace-pre-wrap text-sm">{msg.message}</div>
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {ticket.status !== 'closed' && (
                  <div className="border-t pt-4">
                    <div className="space-y-2">
                      <Label>回复用户</Label>
                      <textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        className="min-h-[100px] w-full rounded-md border p-2"
                        placeholder="请输入回复内容"
                      ></textarea>
                      <div className="flex justify-end">
                        <Button onClick={handleReply} disabled={replyLoading}>
                          <Send className="mr-2 h-4 w-4" /> {replyLoading ? '发送中...' : '发送回复'}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">用户信息</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">用户名</span>
                  <span className="text-sm font-medium">{ticket.userName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">手机号</span>
                  <span className="text-sm font-medium">{ticket.userPhone || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">邮箱</span>
                  <span className="text-sm font-medium">{ticket.userEmail || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">满意度</span>
                  {ticket.satisfaction || ticket.rating ? (
                    renderStars(ticket.satisfaction || ticket.rating || 0)
                  ) : (
                    <span className="text-sm text-muted-foreground">未评价</span>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">处理记录</CardTitle>
              </CardHeader>
              <CardContent>
                {(ticket.logs || []).length === 0 ? (
                  <div className="py-4 text-center text-muted-foreground">暂无处理记录</div>
                ) : (
                  <div className="space-y-4">
                    {(ticket.logs || []).map((log) => (
                      <div key={log.id} className="relative border-l-2 border-muted pl-4">
                        <div className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-primary"></div>
                        <div className="text-sm font-medium">{getLogActionLabel(log.action)}</div>
                        {log.oldStatus && log.newStatus && (
                          <div className="text-xs text-muted-foreground">
                            {log.oldStatus} → {log.newStatus}
                          </div>
                        )}
                        {log.note && <div className="text-sm text-muted-foreground">{log.note}</div>}
                        <div className="mt-1 text-xs text-muted-foreground">
                          {log.operatorName || '系统'} · {log.createdAt}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div className="py-8 text-center text-muted-foreground">工单不存在</div>
      )}

      <Dialog open={assignDialogVisible} onOpenChange={setAssignDialogVisible}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>分配工单</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>选择客服</Label>
              <Select value={assignAgentId} onValueChange={setAssignAgentId}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择客服" />
                </SelectTrigger>
                <SelectContent>
                  {agents.map((agent) => (
                    <SelectItem key={agent.id} value={String(agent.id)}>
                      {agent.realName || agent.username}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>备注</Label>
              <textarea
                value={assignNote}
                onChange={(e) => setAssignNote(e.target.value)}
                className="min-h-[80px] w-full rounded-md border p-2"
                placeholder="可选"
              ></textarea>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleAssign}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
