// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/message/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, Download, Loader2, ChevronLeft, ChevronRight } from '@/migration/compat/icons'
import messageApi, { type Message, type MessageStats } from '@/api/message'
import { getUserStore } from '@/migration/compat/stores'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const userStore = getUserStore()
const userId = computed(() => userStore.userInfo?.id || 1)

const loading = ref(false)
const messages = ref<Message[]>([])
const selectedIds = ref<number[]>([])
const detailVisible = ref(false)
const confirmDialogVisible = ref(false)
const confirmDialogTitle = ref('')
const confirmDialogMessage = ref('')
const confirmDialogAction = ref<(() => Promise<void>) | null>(null)
const currentMessage = ref<Message | null>(null)
const searchKeyword = ref('')

const stats = ref<MessageStats>({
  totalMessages: 0,
  unreadCount: 0,
  readCount: 0,
  sentCount: 0,
  failedCount: 0,
  typeStats: []
})

const filterForm = reactive({
  type: '',
  isRead: '' as string,
  priority: '' as string
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const totalPages = computed(() => Math.ceil(pagination.total / pagination.size))

const showConfirmDialog = (title: string, message: string, action: () => Promise<void>) => {
  confirmDialogTitle.value = title
  confirmDialogMessage.value = message
  confirmDialogAction.value = action
  confirmDialogVisible.value = true
}

const handleConfirmAction = async () => {
  if (confirmDialogAction.value) {
    await confirmDialogAction.value()
  }
  confirmDialogVisible.value = false
}

const loadMessages = async () => {
  loading.value = true
  try {
    const params: any = {
      userId: userId.value,
      page: pagination.page - 1,
      size: pagination.size,
      type: filterForm.type || undefined,
      isRead: filterForm.isRead === '' ? undefined : filterForm.isRead === 'true',
      priority: filterForm.priority === '' ? undefined : Number(filterForm.priority)
    }
    
    const { data } = await messageApi.getMessages(params)
    messages.value = data
    pagination.total = data.length
  } catch (error) {
    toast.error('加载消息失败')
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    const { data } = await messageApi.getMessageStats(userId.value)
    stats.value = data
  } catch (error) {
    console.error('加载统计失败', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  if (searchKeyword.value) {
    searchMessages()
  } else {
    loadMessages()
  }
}

const searchMessages = async () => {
  loading.value = true
  try {
    const { data } = await messageApi.searchMessages({
      userId: userId.value,
      keyword: searchKeyword.value,
      page: pagination.page - 1,
      size: pagination.size
    })
    messages.value = data
  } catch (error) {
    toast.error('搜索失败')
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  filterForm.type = ''
  filterForm.isRead = ''
  filterForm.priority = ''
  searchKeyword.value = ''
  pagination.page = 1
  loadMessages()
}

const handleSelectionChange = (id: number, checked: boolean) => {
  if (checked) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  } else {
    selectedIds.value = selectedIds.value.filter(i => i !== id)
  }
}

const handleViewDetail = (message: Message) => {
  currentMessage.value = message
  detailVisible.value = true
  if (!message.isRead) {
    handleMarkRead(message)
  }
}

const handleMarkRead = async (message: Message) => {
  try {
    await messageApi.markAsRead(message.id, userId.value)
    message.isRead = true
    loadStats()
    toast.success('已标记为已读')
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleMarkAllRead = async () => {
  showConfirmDialog(
    '提示',
    '确定将所有消息标记为已读吗？',
    async () => {
      try {
        await messageApi.markAllAsRead(userId.value)
        loadMessages()
        loadStats()
        toast.success('全部标记成功')
      } catch (error) {
        toast.error('操作失败')
      }
    }
  )
}

const handleDelete = async (message: Message) => {
  showConfirmDialog(
    '提示',
    '确定删除该消息吗？',
    async () => {
      try {
        await messageApi.deleteMessage(message.id, userId.value)
        loadMessages()
        loadStats()
        toast.success('删除成功')
      } catch (error) {
        toast.error('删除失败')
      }
    }
  )
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请选择要删除的消息')
    return
  }
  showConfirmDialog(
    '提示',
    `确定删除选中的 ${selectedIds.value.length} 条消息吗？`,
    async () => {
      try {
        await messageApi.deleteBatch(selectedIds.value, userId.value)
        loadMessages()
        loadStats()
        toast.success('批量删除成功')
      } catch (error) {
        toast.error('删除失败')
      }
    }
  )
}

const handleExport = () => {
  if (messages.value.length === 0) {
    toast.warning('暂无数据可导出')
    return
  }
  
  const data = messages.value.map(msg => ({
    标题: msg.title,
    类型: getTypeName(msg.type),
    内容: msg.content,
    状态: msg.isRead ? '已读' : '未读',
    时间: formatDate(msg.createdAt)
  }))
  
  const headers = ['标题', '类型', '内容', '状态', '时间']
  const csv = [
    headers.join(','),
    ...data.map(row => Object.values(row).join(','))
  ].join('\n')
  
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `消息记录_${new Date().toLocaleDateString()}.csv`
  link.click()
  URL.revokeObjectURL(url)
  toast.success('导出成功')
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  loadMessages()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  loadMessages()
}

const getTypeName = (type?: string) => {
  const typeMap: Record<string, string> = {
    system: '系统消息',
    order: '订单消息',
    payment: '支付消息',
    appointment: '预约消息',
    promotion: '促销消息',
    reminder: '提醒消息',
    marketing: '营销消息'
  }
  return typeMap[type || ''] || type
}

const getTypeTagType = (type?: string) => {
  const tagMap: Record<string, string> = {
    system: 'bg-gray-100 text-gray-800',
    order: 'bg-blue-100 text-blue-800',
    payment: 'bg-green-100 text-green-800',
    appointment: 'bg-yellow-100 text-yellow-800',
    promotion: 'bg-red-100 text-red-800',
    reminder: 'bg-yellow-100 text-yellow-800'
  }
  return tagMap[type || ''] || 'bg-gray-100 text-gray-800'
}

const getPriorityName = (priority?: number) => {
  const priorityMap: Record<number, string> = {
    1: '低',
    2: '普通',
    3: '高',
    4: '紧急'
  }
  return priorityMap[priority || 2] || '普通'
}

const getPriorityTagType = (priority?: number) => {
  const tagMap: Record<number, string> = {
    1: 'bg-gray-100 text-gray-800',
    2: 'bg-blue-100 text-blue-800',
    3: 'bg-yellow-100 text-yellow-800',
    4: 'bg-red-100 text-red-800'
  }
  return tagMap[priority || 2] || 'bg-blue-100 text-blue-800'
}

const formatDate = (date?: string) => {
  if (!date) return ''
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  loadMessages()
  loadStats()
})

    return { __jsx: () => (
<div className={"vs-83euu2 message-center p-5"}><Card className={"stats-card mb-5"}><CardContent className={"p-4"}><div className={"grid grid-cols-4 gap-5"}><div className={"text-center"}><div className={"text-2xl font-bold text-gray-800"}>{stats.value?.totalMessages}</div>
<div className={"text-sm text-gray-500 mt-1"}>全部消息</div></div>
<div className={"text-center"}><div className={"text-2xl font-bold text-blue-500"}>{stats.value?.unreadCount}</div>
<div className={"text-sm text-gray-500 mt-1"}>未读消息</div></div>
<div className={"text-center"}><div className={"text-2xl font-bold text-green-500"}>{stats.value?.readCount}</div>
<div className={"text-sm text-gray-500 mt-1"}>已读消息</div></div>
<div className={"text-center"}><div className={"text-2xl font-bold text-red-500"}>{stats.value?.failedCount}</div>
<div className={"text-sm text-gray-500 mt-1"}>发送失败</div></div></div></CardContent></Card>
<Card className={"filter-card mb-5"}><CardContent className={"p-4"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm text-gray-600"}>消息类型</label>
<Select value={filterForm.type} onValueChange={(v) => { filterForm.type = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"system"}>系统消息</SelectItem>
<SelectItem value={"order"}>订单消息</SelectItem>
<SelectItem value={"payment"}>支付消息</SelectItem>
<SelectItem value={"appointment"}>预约消息</SelectItem>
<SelectItem value={"promotion"}>促销消息</SelectItem>
<SelectItem value={"reminder"}>提醒消息</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm text-gray-600"}>阅读状态</label>
<Select value={filterForm.isRead} onValueChange={(v) => { filterForm.isRead = v }}><SelectTrigger className={"w-[100px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"false"}>未读</SelectItem>
<SelectItem value={"true"}>已读</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm text-gray-600"}>优先级</label>
<Select value={filterForm.priority} onValueChange={(v) => { filterForm.priority = v }}><SelectTrigger className={"w-[100px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"1"}>低</SelectItem>
<SelectItem value={"2"}>普通</SelectItem>
<SelectItem value={"3"}>高</SelectItem>
<SelectItem value={"4"}>紧急</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm text-gray-600"}> </label>
<div className={"relative"}><Input className={"w-[200px] pl-9"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索消息"} />
<Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} /></div></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-1"} />
搜索 </Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div></CardContent></Card>
<Card className={"list-card mb-5"}><CardHeader className={"pb-0"}><div className={"card-header flex justify-between items-center"}><span className={"font-medium"}>消息列表</span>
<div className={"header-actions flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={handleMarkAllRead} disabled={stats.value?.unreadCount === 0}> 全部已读 </Button>
<Button className={"text-red-500 hover:text-red-600 hover:bg-red-50"} variant={"ghost"} size={"sm"} onClick={handleBatchDelete} disabled={selectedIds.value?.length === 0}> 批量删除 </Button>
<Button variant={"ghost"} size={"sm"} onClick={handleExport}><Download className={"w-4 h-4 mr-1"} />
导出 </Button></div></div></CardHeader>
<CardContent className={"p-4"}>{loading.value ? (<div className={"flex justify-center py-8"}><Loader2 className={"w-8 h-8 animate-spin text-green-500"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b border-gray-200 bg-gray-50"}><th className={"px-4 py-3 w-[50px]"} />
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[80px]"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]"}>类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 min-w-[200px]"}>标题</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[80px]"}>优先级</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[180px]"}>时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[150px]"}>操作</th></tr></thead>
<tbody >{(messages.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3"}><Checkbox modelValue={selectedIds.value?.includes(row.id)} onUpdate={(v) => { handleSelectionChange(row.id, v) }} /></td>
<td className={"px-4 py-3"}>{!row.isRead ? (<Badge className={"bg-red-100 text-red-800 text-xs"}>未读</Badge>) : (<Badge className={"bg-gray-100 text-gray-800 text-xs"}>已读</Badge>)}
null</td>
<td className={"px-4 py-3"}><Badge className={cn("text-xs", getTypeTagType(row.type))}>{getTypeName(row.type)}</Badge></td>
<td className={"px-4 py-3"}><span onClick={(e) => { handleViewDetail(row) }} className={cn("cursor-pointer hover:underline", { 'font-bold text-blue-500': !row.isRead })}>{row.title}</span></td>
<td className={"px-4 py-3"}><Badge className={cn("text-xs", getPriorityTagType(row.priority))}>{getPriorityName(row.priority)}</Badge></td>
<td className={"px-4 py-3 text-sm text-gray-600"}>{formatDate(row.createdAt)}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}> 查看 </Button>
{!row.isRead ? (<Button className={"text-green-600 hover:text-green-700 hover:bg-green-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleMarkRead(row) }}> 标记已读 </Button>) : null}
<Button className={"text-red-500 hover:text-red-600 hover:bg-red-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}> 删除 </Button></div></td></tr>))}</tbody></table></div>)}
null
<div className={"pagination-container flex justify-end mt-5"}><div className={"flex items-center gap-4"}><span className={"text-sm text-gray-600"}>共 
{pagination.total}
 条</span>
<Select modelValue={String(pagination.size)} onValueChange={(v) => { handleSizeChange(Number(v)) }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10 条/页</SelectItem>
<SelectItem value={"20"}>20 条/页</SelectItem>
<SelectItem value={"50"}>50 条/页</SelectItem>
<SelectItem value={"100"}>100 条/页</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}><ChevronLeft className={"w-4 h-4"} /></Button>
{(totalPages.value)?.map((page) => (<>{page === 1 || page === totalPages.value || (page >= pagination.page - 1 && page <= pagination.page + 1) ? (<Button variant={page === pagination.page ? 'default' : 'outline'} size={"icon"} onClick={(e) => { handlePageChange(page) }}>{page}</Button>) : ((page === pagination.page - 2 || page === pagination.page + 2 ? (<span className={"px-2"}>...</span>) : null))}
{page === pagination.page - 2 || page === pagination.page + 2 ? (<span className={"px-2"}>...</span>) : null}</>))}
<Button variant={"outline"} size={"icon"} disabled={pagination.page === totalPages.value} onClick={(e) => { handlePageChange(pagination.page + 1) }}><ChevronRight className={"w-4 h-4"} /></Button></div></div></div></CardContent></Card>
<Dialog open={detailVisible.value} onOpenChange={(v) => { detailVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >消息详情</DialogTitle></DialogHeader>
{currentMessage.value ? (<div className={"py-2"}><div className={"space-y-3"}><div className={"flex border-b border-gray-100 py-2"}><span className={"w-24 text-sm text-gray-500"}>消息标题</span>
<span className={"flex-1 text-sm text-gray-800"}>{currentMessage.value?.title}</span></div>
<div className={"flex border-b border-gray-100 py-2"}><span className={"w-24 text-sm text-gray-500"}>消息类型</span>
<span className={"flex-1 text-sm text-gray-800"}>{getTypeName(currentMessage.value?.type)}</span></div>
<div className={"flex border-b border-gray-100 py-2"}><span className={"w-24 text-sm text-gray-500"}>优先级</span>
<span className={"flex-1 text-sm text-gray-800"}>{getPriorityName(currentMessage.value?.priority)}</span></div>
<div className={"flex border-b border-gray-100 py-2"}><span className={"w-24 text-sm text-gray-500"}>发送时间</span>
<span className={"flex-1 text-sm text-gray-800"}>{formatDate(currentMessage.value?.createdAt)}</span></div>
<div className={"flex py-2"}><span className={"w-24 text-sm text-gray-500 shrink-0"}>消息内容</span>
<div className={"message-content flex-1 max-h-[300px] overflow-y-auto leading-relaxed"} /></div></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailVisible.value = false }}>关闭</Button>
{currentMessage.value && !currentMessage.value.isRead ? (<Button onClick={(e) => { handleMarkRead(currentMessage.value) }}> 标记已读 </Button>) : null}</DialogFooter></DialogContent></Dialog>
<Dialog open={confirmDialogVisible.value} onOpenChange={(v) => { confirmDialogVisible.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >{confirmDialogTitle.value}</DialogTitle></DialogHeader>
<p className={"text-gray-600"}>{confirmDialogMessage.value}</p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmAction}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
