// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/task/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { DynamicComponent, RouterLinkCompat } from '@/migration/compat/jsx'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, reactive } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getTaskList,
  deleteTask,
  completeTask,
  getTaskStats,
  batchAssign,
  type Task,
  type TaskStats
} from '@/api/admin/oa/task'
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Check,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  Calendar,
  User,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Home,
  ChevronRight as ChevronRightIcon
} from '@/migration/compat/icons'
import { useRouter } from '@/migration/compat/router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Avatar } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const statsLoading = ref(false)
const searchForm = reactive({
  title: '',
  assignee: '',
  priority: '',
  status: '',
  startDateStart: '',
  startDateEnd: '',
  dueDateStart: '',
  dueDateEnd: ''
})

const tableData = ref<Task[]>([])
const statistics = ref<TaskStats | null>(null)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<Task[]>([])
const assignDialogVisible = ref(false)
const assignForm = reactive({
  assigneeId: 0,
  assigneeName: ''
})
const assignLoading = ref(false)

const priorityOptions = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' }
]

const statusOptions = [
  { value: 'pending', label: '待开始' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'overdue', label: '已逾期' }
]

const priorityMap: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline', text: string }> = {
  low: { variant: 'outline', text: '低' },
  medium: { variant: 'secondary', text: '中' },
  high: { variant: 'destructive', text: '高' },
  urgent: { variant: 'destructive', text: '紧急' }
}

const statusMap: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline', text: string }> = {
  pending: { variant: 'outline', text: '待开始' },
  in_progress: { variant: 'default', text: '进行中' },
  completed: { variant: 'secondary', text: '已完成' },
  overdue: { variant: 'destructive', text: '已逾期' }
}

const assigneeOptions = ref([
  { id: 1, name: '张三', department: '技术部' },
  { id: 2, name: '李四', department: '运营部' },
  { id: 3, name: '王五', department: '销售部' },
  { id: 4, name: '赵六', department: '财务部' },
  { id: 5, name: '钱七', department: '人力资源部' }
])

const confirmDialogVisible = ref(false)
const confirmDialogConfig = ref<{
  title: string
  message: string
  type: 'complete' | 'delete'
  row: Task | null
  onConfirm: () => Promise<void>
} | null>(null)

const loadStatistics = async () => {
  statsLoading.value = true
  try {
    const data = await getTaskStats()
    statistics.value = data
  } catch (error) {
    console.error('加载统计数据失败:', error)
  } finally {
    statsLoading.value = false
  }
}

const loadTableData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.title || undefined,
      status: searchForm.status || undefined,
      priority: searchForm.priority || undefined,
      assigneeId: searchForm.assignee ? parseInt(searchForm.assignee) : undefined,
      startDate: searchForm.startDateStart ? `${searchForm.startDateStart},${searchForm.startDateEnd || ''}` : undefined,
      endDate: searchForm.dueDateStart ? `${searchForm.dueDateStart},${searchForm.dueDateEnd || ''}` : undefined
    }
    const response = await getTaskList(params)
    tableData.value = response.data || []
    pagination.value.total = response.total || 0
  } catch (error) {
    toast.error('加载任务列表失败')
    console.error('加载任务列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadTableData()
}

const handleReset = () => {
  searchForm.title = ''
  searchForm.assignee = ''
  searchForm.priority = ''
  searchForm.status = ''
  searchForm.startDateStart = ''
  searchForm.startDateEnd = ''
  searchForm.dueDateStart = ''
  searchForm.dueDateEnd = ''
  pagination.value.current = 1
  loadTableData()
}

const handleRefresh = () => {
  loadTableData()
  loadStatistics()
}

const handleAdd = () => {
  router.push('/admin/oa/task/create')
}

const handleView = (row: Task) => {
  router.push({
    path: '/admin/oa/task/detail',
    query: { id: row.id }
  })
}

const handleEdit = (row: Task) => {
  router.push({
    path: '/admin/oa/task/edit',
    query: { id: row.id }
  })
}

const handleDelete = (row: Task) => {
  confirmDialogConfig.value = {
    title: '删除确认',
    message: `确定要删除任务「${row.title}」吗？`,
    type: 'delete',
    row: row,
    onConfirm: async () => {
      await deleteTask(row.id)
      toast.success('删除成功')
      loadTableData()
      loadStatistics()
    }
  }
  confirmDialogVisible.value = true
}

const handleComplete = (row: Task) => {
  confirmDialogConfig.value = {
    title: '完成确认',
    message: `确定要完成任务「${row.title}」吗？`,
    type: 'complete',
    row: row,
    onConfirm: async () => {
      await completeTask(row.id)
      toast.success('任务已完成')
      loadTableData()
      loadStatistics()
    }
  }
  confirmDialogVisible.value = true
}

const handleConfirm = async () => {
  if (!confirmDialogConfig.value) return
  
  try {
    await confirmDialogConfig.value.onConfirm()
    confirmDialogVisible.value = false
  } catch (error) {
    toast.error('操作失败')
  }
}

const toggleSelection = (row: Task) => {
  const index = selectedRows.value.findIndex(item => item.id === row.id)
  if (index > -1) {
    selectedRows.value.splice(index, 1)
  } else {
    selectedRows.value.push(row)
  }
}

const toggleAllSelection = () => {
  if (selectedRows.value.length === tableData.value.length) {
    selectedRows.value = []
  } else {
    selectedRows.value = [...tableData.value]
  }
}

const isAllSelected = computed(() => {
  return tableData.value.length > 0 && selectedRows.value.length === tableData.value.length
})

const isIndeterminate = computed(() => {
  return selectedRows.value.length > 0 && selectedRows.value.length < tableData.value.length
})

const handleBatchAssign = () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要分配的任务')
    return
  }
  assignForm.assigneeId = 0
  assignForm.assigneeName = ''
  assignDialogVisible.value = true
}

const confirmBatchAssign = async () => {
  if (!assignForm.assigneeId) {
    toast.warning('请选择执行人')
    return
  }
  assignLoading.value = true
  try {
    const taskIds = selectedRows.value.map(r => r.id)
    await batchAssign(taskIds, assignForm.assigneeId)
    toast.success('批量分配成功')
    assignDialogVisible.value = false
    selectedRows.value = []
    loadTableData()
    loadStatistics()
  } catch (error) {
    toast.error('分配失败')
  } finally {
    assignLoading.value = false
  }
}

const handleAssigneeChange = (val: string) => {
  const user = assigneeOptions.value.find(u => u.id === parseInt(val))
  if (user) {
    assignForm.assigneeName = user.name
  }
}

const isOverdue = (row: Task): boolean => {
  if (row.status === 'completed' || row.status === 'cancelled') {
    return false
  }
  const now = new Date().getTime()
  const dueDate = new Date(row.dueDate).getTime()
  return now > dueDate
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return date.split('T')[0]
}

const getPriorityLabel = (priority: string) => {
  return priorityMap[priority]?.text || priority
}

const getStatusLabel = (status: string) => {
  return statusMap[status]?.text || status
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadTableData()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadTableData()
}

const totalPages = computed(() => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
})

const statCards = computed(() => {
  if (!statistics.value) return []
  return [
    { label: '总任务数', value: statistics.value.totalTasks, icon: TrendingUp, color: 'bg-blue-500' },
    { label: '进行中', value: statistics.value.inProgressTasks, icon: Clock, color: 'bg-yellow-500' },
    { label: '已完成', value: statistics.value.completedTasks, icon: Check, color: 'bg-green-500' },
    { label: '已逾期', value: statistics.value.overdueTasks, icon: AlertTriangle, color: 'bg-red-500' }
  ]
})

onMounted(() => {
  loadStatistics()
  loadTableData()
})

    return { __jsx: () => (
<div className={"vs-wey5h1 p-5 space-y-5"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"flex items-center hover:text-foreground"} to={"/admin/dashboard"}><Home className={"h-4 w-4"} /></RouterLinkCompat>
<ChevronRightIcon className={"h-4 w-4"} />
<span >OA 管理</span>
<ChevronRightIcon className={"h-4 w-4"} />
<span className={"text-foreground"}>任务管理</span></nav>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle className={"flex items-center gap-2"}><TrendingUp className={"h-5 w-5"} />
 任务统计 </CardTitle>
<Button variant={"ghost"} size={"sm"} onClick={handleRefresh}><RefreshCw className={"h-4 w-4 mr-2"} />
 刷新 </Button></div></CardHeader>
<CardContent ><div className={cn("relative", { 'opacity-50': statsLoading.value })}><div className={"grid grid-cols-4 gap-5 mb-5"}>{(statCards.value)?.map((stat) => (<div className={"flex items-center p-4 bg-muted/50 rounded-lg border-l-4"} key={stat.label} style={[{ borderLeftColor: stat.color.replace('bg-', '').replace('-500', '') }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={cn("w-12 h-12 rounded-lg flex items-center justify-center mr-4", stat.color + '/20 text-' + stat.color.replace('bg-', '').replace('-500', '-500'))}><DynamicComponent is={stat.icon} className={cn("h-6 w-6", stat.color.replace('bg-', 'text-').replace('-500', '-600'))} /></div>
<div ><div className={"text-2xl font-semibold"}>{stat.value}</div>
<div className={"text-sm text-muted-foreground"}>{stat.label}</div></div></div>))}</div>
{statistics.value ? (<div className={"flex gap-10 pt-5 border-t"}><div className={"flex-1 flex items-center gap-3"}><span className={"text-sm text-muted-foreground whitespace-nowrap"}>完成率</span>
<div className={"flex-1 h-2.5 bg-muted rounded-full overflow-hidden"}><div className={"h-full bg-primary transition-all"} style={[{ width: `${statistics.completionRate}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-base font-semibold min-w-[50px]"}>{statistics.value?.completionRate}
%</span></div>
<div className={"flex-1 flex items-center gap-3"}><span className={"text-sm text-muted-foreground whitespace-nowrap"}>按时完成率</span>
<div className={"flex-1 h-2.5 bg-muted rounded-full overflow-hidden"}><div className={"h-full bg-green-500 transition-all"} style={[{ width: `${statistics.onTimeRate}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-base font-semibold min-w-[50px]"}>{statistics.value?.onTimeRate}
%</span></div></div>) : null}</div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap items-end gap-4"}><div className={"flex flex-col space-y-2"}><Label >任务标题</Label>
<Input className={"w-[180px]"} value={searchForm.title ?? ''} onChange={(e) => { searchForm.title = e.target?.value ?? e }} placeholder={"请输入标题"} /></div>
<div className={"flex flex-col space-y-2"}><Label >负责人</Label>
<Select value={searchForm.assignee} onValueChange={(v) => { searchForm.assignee = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(assigneeOptions.value)?.map((user) => (<SelectItem key={user.id} value={String(user.id)}>{user.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col space-y-2"}><Label >优先级</Label>
<Select value={searchForm.priority} onValueChange={(v) => { searchForm.priority = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(priorityOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >任务列表</CardTitle>
<div className={"flex gap-3"}>{selectedRows.value?.length > 0 ? (<Button variant={"secondary"} onClick={handleBatchAssign}><User className={"h-4 w-4 mr-2"} />
 批量分配 (
{selectedRows.value?.length}
) </Button>) : null}
<Button onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 创建任务 </Button></div></div></CardHeader>
<CardContent ><div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"} /></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-12"}><Checkbox modelValue={isAllSelected.value} onUpdate={(v) => { toggleAllSelection }} className={cn("", { 'opacity-50': isIndeterminate.value })} /></th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[70px]"}>ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[200px]"}>任务标题</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>负责人</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>优先级</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>状态</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[150px]"}>进度</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[200px]"}>起止时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[200px]"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={row.id}><td className={"px-4 py-3"}><Checkbox modelValue={selectedRows.value?.some(item => item.id === row.id)} onUpdate={(v) => { toggleSelection(row) }} /></td>
<td className={"px-4 py-3"}>{row.id}</td>
<td className={"px-4 py-3 font-medium truncate max-w-[200px]"} title={row.title}>{row.title}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Avatar className={"h-7 w-7"}><span className={"text-xs"}>{row.assigneeName?.charAt(0)}</span></Avatar>
<span >{row.assigneeName}</span></div></td>
<td className={"px-4 py-3"}><Badge variant={priorityMap[row.priority]?.variant}>{priorityMap[row.priority]?.text}</Badge></td>
<td className={"px-4 py-3"}>{isOverdue(row) ? (<Badge variant={"destructive"}> 已逾期 </Badge>) : (<Badge variant={statusMap[row.status]?.variant}>{statusMap[row.status]?.text}</Badge>)}
null</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><div className={"flex-1 h-2.5 bg-muted rounded-full overflow-hidden"}><div className={cn("h-full transition-all", row.status === 'completed' ? 'bg-green-500' : 'bg-primary')} style={[{ width: `${row.progress}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-xs text-muted-foreground min-w-[35px]"}>{row.progress}
%</span></div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1 text-xs"}><span >{formatDate(row.startDate)}</span>
<span className={"text-muted-foreground"}>至</span>
<span className={cn("", { 'text-red-500 font-medium': isOverdue(row) })}>{formatDate(row.dueDate)}</span></div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleView(row) }}><Eye className={"h-4 w-4 mr-1"} />
 查看 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-4 w-4 mr-1"} />
 编辑 </Button>
{row.status !== 'completed' && !isOverdue(row) ? (<Button className={"text-green-600 hover:text-green-700 hover:bg-green-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleComplete(row) }}><Check className={"h-4 w-4 mr-1"} />
 完成 </Button>) : null}
<Button className={"text-red-600 hover:text-red-700 hover:bg-red-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}
{tableData.value?.length === 0 && !loading.value ? (<tr ><td className={"h-24 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : null}</tbody></table></div></div>
<div className={"flex items-center justify-between mt-4"}><div className={"flex items-center gap-2 text-sm text-muted-foreground"}><span >共 
{pagination.value?.total}
 条</span>
<span >每页</span>
<select className={"h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"} value={pagination.value?.pageSize ?? ''} onChange={(e) => { pagination.value.pageSize = e.target.value }} onChange={(e) => { handlePageSizeChange(pagination.value?.pageSize) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option>
<option value={100}>100</option></select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-4 text-sm"}>{pagination.value?.current}
 / 
{totalPages.value || 1}</span>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages.value} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog open={confirmDialogVisible.value} onOpenChange={(v) => { confirmDialogVisible.value = v }}><DialogContent ><DialogHeader ><DialogTitle >{confirmDialogConfig.value?.title}</DialogTitle>
<DialogDescription >{confirmDialogConfig.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirm}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={assignDialogVisible.value} onOpenChange={(v) => { assignDialogVisible.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >批量分配任务</DialogTitle></DialogHeader>
<div className={"py-4 space-y-4"}><div className={"space-y-2"}><Label >执行人</Label>
<Select onValueChange={(v) => { handleAssigneeChange }}><SelectTrigger ><SelectValue placeholder={"请选择执行人"} /></SelectTrigger>
<SelectContent >{(assigneeOptions.value)?.map((user) => (<SelectItem key={user.id} value={String(user.id)}>{user.name}
 (
{user.department}
) </SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >任务数</Label>
<div className={"text-sm"}>{selectedRows.value?.length}
 个任务</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { assignDialogVisible.value = false }}>取消</Button>
<Button loading={assignLoading.value} onClick={confirmBatchAssign}>确定分配</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
