// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/customer-service/tickets.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, MessageSquare, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import {
  getTickets,
  replyTicket,
  closeTicket,
  assignTicket
} from '@/api/admin/crm'
import type { Ticket, TicketListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Tickets = TicketsPage
export default function TicketsPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const ticketList = ref<Ticket[]>([])

const searchForm = reactive({
  keyword: '',
  status: '',
  priority: '',
  category: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const replyDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const currentTicket = ref<Ticket | null>(null)
const replyContent = ref('')

const statusOptions = [
  { label: '待处理', value: 'open' },
  { label: '处理中', value: 'in_progress' },
  { label: '已解决', value: 'resolved' },
  { label: '已关闭', value: 'closed' }
]

const priorityOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '紧急', value: 'urgent' }
]

const categoryOptions = [
  { label: '订单问题', value: 'order' },
  { label: '退款问题', value: 'refund' },
  { label: '商品问题', value: 'product' },
  { label: '服务问题', value: 'service' },
  { label: '账户问题', value: 'account' },
  { label: '其他', value: 'other' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadTickets()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.priority = ''
  searchForm.category = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadTickets()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadTickets()
}

const loadTickets = async () => {
  loading.value = true
  try {
    const params: TicketListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status || undefined,
      priority: searchForm.priority || undefined,
      category: searchForm.category || undefined
    }
    
    const response = await getTickets(params)
    ticketList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载工单列表失败')
    console.error('Error loading tickets:', error)
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (ticket: Ticket) => {
  currentTicket.value = ticket
  detailDialogVisible.value = true
}

const handleOpenReply = (ticket: Ticket) => {
  currentTicket.value = ticket
  replyContent.value = ''
  replyDialogVisible.value = true
}

const handleReply = async () => {
  if (!currentTicket.value) return
  if (!replyContent.value.trim()) {
    toast.warning('请输入回复内容')
    return
  }
  
  try {
    await replyTicket(currentTicket.value.id, replyContent.value)
    toast.success('回复成功')
    replyDialogVisible.value = false
    await loadTickets()
  } catch (error) {
    toast.error('回复失败')
    console.error('Error replying ticket:', error)
  }
}

const handleClose = async (ticket: Ticket) => {
  if (!confirm('确定要关闭此工单吗？')) return
  
  try {
    await closeTicket(ticket.id)
    toast.success('工单已关闭')
    await loadTickets()
  } catch (error) {
    toast.error('关闭失败')
    console.error('Error closing ticket:', error)
  }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    open: { variant: 'destructive', label: '待处理' },
    in_progress: { variant: 'secondary', label: '处理中' },
    resolved: { variant: 'default', label: '已解决' },
    closed: { variant: 'outline', label: '已关闭' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const getPriorityBadge = (priority: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    low: { variant: 'outline', label: '低' },
    medium: { variant: 'secondary', label: '中' },
    high: { variant: 'default', label: '高' },
    urgent: { variant: 'destructive', label: '紧急' }
  }
  return map[priority] || { variant: 'secondary', label: priority }
}

const getCategoryLabel = (category: string) => {
  const opt = categoryOptions.find(o => o.value === category)
  return opt?.label || category
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadTickets()
})

    return { __jsx: () => (
<div className={"vs-c01d81 ticket-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>工单管理</span></nav>
<Card ><CardHeader ><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-5 gap-4"}><div className={"space-y-2"}><Label >关键词</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"工单号/用户名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >优先级</Label>
<Select value={searchForm.priority} onValueChange={(v) => { searchForm.priority = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(priorityOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >类别</Label>
<Select value={searchForm.category} onValueChange={(v) => { searchForm.category = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(categoryOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-end gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>工单号</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>用户</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>标题</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>类别</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>优先级</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>客服</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>创建时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 加载中... </td></tr>) : ((ticketList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : null))}
{ticketList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : null}
{(ticketList.value)?.map((ticket) => (<tr className={"hover:bg-muted/50"} key={ticket.id}><td className={"px-4 py-3 text-sm"}>{ticket.ticketNo}</td>
<td className={"px-4 py-3 text-sm"}>{ticket.username}</td>
<td className={"px-4 py-3 text-sm max-w-[200px] truncate"}>{ticket.title}</td>
<td className={"px-4 py-3 text-sm"}>{getCategoryLabel(ticket.category)}</td>
<td className={"px-4 py-3"}><Badge variant={getPriorityBadge(ticket.priority).variant}>{getPriorityBadge(ticket.priority).label}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadge(ticket.status).variant}>{getStatusBadge(ticket.status).label}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{ticket.agentName || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{ticket.createTime}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(ticket) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
{ticket.status !== 'closed' ? (<Button size={"sm"} variant={"outline"} onClick={(e) => { handleOpenReply(ticket) }}><MessageSquare className={"h-4 w-4 mr-1"} />
 回复 </Button>) : null}
{ticket.status !== 'closed' ? (<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleClose(ticket) }}> 关闭 </Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-4 text-sm"}>{pagination.value?.current}
 / 
{totalPages()}</span>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(totalPages()) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></div></CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"sm:max-w-[600px]"}><DialogHeader ><DialogTitle >工单详情</DialogTitle></DialogHeader>
{currentTicket.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>工单号</span>
<p className={"font-medium"}>{currentTicket.value?.ticketNo}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>用户</span>
<p className={"font-medium"}>{currentTicket.value?.username}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>类别</span>
<p className={"font-medium"}>{getCategoryLabel(currentTicket.value?.category)}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>优先级</span>
<Badge variant={getPriorityBadge(currentTicket.value?.priority).variant}>{getPriorityBadge(currentTicket.value?.priority).label}</Badge></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>状态</span>
<Badge variant={getStatusBadge(currentTicket.value?.status).variant}>{getStatusBadge(currentTicket.value?.status).label}</Badge></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>客服</span>
<p className={"font-medium"}>{currentTicket.value?.agentName || '-'}</p></div></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>标题</span>
<p className={"font-medium"}>{currentTicket.value?.title}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>内容</span>
<p className={"p-3 bg-muted/50 rounded-md"}>{currentTicket.value?.content}</p></div>
{currentTicket.value?.messages && currentTicket.value?.messages.length > 0 ? (<div className={"space-y-2"}><span className={"text-sm text-muted-foreground"}>沟通记录</span>
<div className={"space-y-2 max-h-[200px] overflow-y-auto"}>{(currentTicket.value?.messages)?.map((msg) => (<div className={"p-3 bg-muted/50 rounded-md"} key={msg.id}><div className={"flex items-center gap-2 mb-1"}><span className={"font-medium text-sm"}>{msg.senderName}</span>
<span className={"text-xs text-muted-foreground"}>{msg.createTime}</span></div>
<p className={"text-sm"}>{msg.content}</p></div>))}</div></div>) : null}</div>) : null}</DialogContent></Dialog>
<Dialog open={replyDialogVisible.value} onOpenChange={(v) => { replyDialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >回复工单</DialogTitle></DialogHeader>
{currentTicket.value ? (<div className={"space-y-4"}><div className={"p-3 bg-muted/50 rounded-md"}><p className={"text-sm font-medium"}>{currentTicket.value?.title}</p>
<p className={"text-sm text-muted-foreground mt-1"}>{currentTicket.value?.content}</p></div>
<div className={"space-y-2"}><Label >回复内容</Label>
<textarea className={"w-full min-h-[100px] p-2 border rounded-md"} value={replyContent.value ?? ''} onChange={(e) => { replyContent.value = e.target.value }} placeholder={"请输入回复内容"} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { replyDialogVisible.value = false }}>取消</Button>
<Button onClick={handleReply}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
