import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, MessageSquare, Check, Plus } from 'lucide-react'
import { getTickets, getTicketStats, processTicket, closeTicket } from '@/api/admin/crm/customer-service'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const typeOptions = [
  { label: '咨询', value: 'consultation' },
  { label: '投诉', value: 'complaint' },
  { label: '建议', value: 'suggestion' },
  { label: '退款', value: 'refund' },
  { label: '其他', value: 'other' },
]

const priorityOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '紧急', value: 'urgent' },
]

const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '已分配', value: 'assigned' },
  { label: '处理中', value: 'processing' },
  { label: '已解决', value: 'resolved' },
  { label: '已关闭', value: 'closed' },
]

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

export default function TicketsPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [tickets, setTickets] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)

  const [searchForm, setSearchForm] = useState({ keyword: '', status: '', priority: '', type: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [replyDialogVisible, setReplyDialogVisible] = useState(false)
  const [currentTicket, setCurrentTicket] = useState<any>(null)
  const [replyContent, setReplyContent] = useState('')

  const loadTickets = useCallback(async () => {
    setLoading(true)
    try {
      const response: any = await getTickets({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        status: searchForm.status || undefined,
        priority: searchForm.priority || undefined,
        type: searchForm.type || undefined,
      })
      setTickets(Array.isArray(response) ? response : response?.data ?? [])
      setTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      toast.error('加载工单列表失败')
      console.error('Error loading tickets:', error)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm, tick])

  const loadStats = useCallback(async () => {
    try {
      const res: any = await getTicketStats()
      setStats(res)
    } catch (error) {
      console.error('Error loading ticket stats:', error)
    }
  }, [])

  useEffect(() => {
    loadTickets()
  }, [loadTickets])

  useEffect(() => {
    loadStats()
  }, [loadStats])

  const handleSearch = () => {
    setPage(1)
    if (page === 1) setTick((t) => t + 1)
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', status: '', priority: '', type: '' })
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleOpenReply = (ticket: any) => {
    setCurrentTicket(ticket)
    setReplyContent('')
    setReplyDialogVisible(true)
  }

  const handleReply = async () => {
    if (!currentTicket) return
    if (!replyContent.trim()) {
      toast.warning('请输入回复内容')
      return
    }
    try {
      await processTicket(currentTicket.id, { message: replyContent.trim() })
      toast.success('回复成功')
      setReplyDialogVisible(false)
      setTick((t) => t + 1)
      loadStats()
    } catch (error) {
      toast.error('回复失败')
      console.error('Error replying ticket:', error)
    }
  }

  const handleClose = async (ticket: any) => {
    if (!window.confirm(`确定要关闭工单「${ticket.ticketNo || ticket.id}」吗？`)) return
    try {
      await closeTicket(ticket.id)
      toast.success('工单已关闭')
      setTick((t) => t + 1)
      loadStats()
    } catch (error) {
      toast.error('关闭失败')
      console.error('Error closing ticket:', error)
    }
  }

  const statCards = [
    { label: '工单总数', value: stats?.totalTickets || 0 },
    { label: '待处理', value: stats?.pendingTickets || 0 },
    { label: '处理中', value: stats?.processingTickets || 0 },
    { label: '已解决', value: stats?.resolvedTickets || 0 },
    { label: '平均响应(分钟)', value: stats?.avgResponseTime || 0 },
    { label: '满意度(%)', value: stats?.satisfactionRate ?? 0 },
  ]

  return (
    <div className="ticket-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>客户服务</span>
        <span>/</span>
        <span className="text-foreground">客服工单</span>
      </nav>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {statCards.map((card) => (
          <Card key={card.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{card.label}</div>
              <div className="text-2xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="space-y-2">
              <Label>关键词</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchForm.keyword}
                  onChange={(e) => setSearchForm({ ...searchForm, keyword: e.target.value })}
                  onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="工单号/主题/用户"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>类型</Label>
              <Select
                value={searchForm.type || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, type: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {typeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>优先级</Label>
              <Select
                value={searchForm.priority || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, priority: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {priorityOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select
                value={searchForm.status || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, status: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" /> 搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">工单号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">主题</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">优先级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">处理人</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">创建时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : tickets.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  tickets.map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{ticket.ticketNo}</td>
                      <td className="px-4 py-3 text-sm">{ticket.userName}</td>
                      <td className="px-4 py-3 text-sm">
                        {typeOptions.find((t) => t.value === ticket.type)?.label || ticket.type}
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-sm">{ticket.subject}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getPriorityBadge(ticket.priority).variant}>
                          {getPriorityBadge(ticket.priority).label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadge(ticket.status).variant}>{getStatusBadge(ticket.status).label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{ticket.agentName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{ticket.createdAt}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/admin/crm/service/tickets/${ticket.id}`)}
                          >
                            <Eye className="mr-1 h-4 w-4" /> 详情
                          </Button>
                          {ticket.status !== 'closed' && (
                            <>
                              <Button size="sm" variant="outline" onClick={() => handleOpenReply(ticket)}>
                                <MessageSquare className="mr-1 h-4 w-4" /> 回复
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => handleClose(ticket)}>
                                <Check className="mr-1 h-4 w-4" /> 关闭
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={replyDialogVisible} onOpenChange={setReplyDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>回复工单 - {currentTicket?.ticketNo}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="rounded-md bg-muted/50 p-3 text-sm">
              <div className="mb-1 font-medium">{currentTicket?.subject}</div>
              <div className="text-muted-foreground">{currentTicket?.content}</div>
            </div>
            <div className="space-y-2">
              <Label>回复内容</Label>
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                className="min-h-[120px] w-full rounded-md border p-2"
                placeholder="请输入回复内容"
              ></textarea>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReplyDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleReply}>
              <Plus className="mr-2 h-4 w-4" /> 发送回复
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
