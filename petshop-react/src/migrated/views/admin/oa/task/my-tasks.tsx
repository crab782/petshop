// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/task/my-tasks.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getMyTask,
  updateProgress,
  completeTask,
  type Task,
  type TaskStatus
} from '@/api/admin/oa/task'
import { Eye, Check, Clock } from '@/migration/compat/icons'
import { useRouter } from '@/migration/compat/router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const MyTasks = MyTasksPage
export default function MyTasksPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)
const taskList = ref<Task[]>([])

const filterStatus = ref('')

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const showProgressSlider = ref(false)
const currentTaskId = ref<number | null>(null)
const progressValue = ref(0)

const statusOptions = [
  { value: '', label: '全部' },
  { value: 'todo', label: '待处理' },
  { value: 'in_progress', label: '进行中' },
  { value: 'pending_review', label: '待审核' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
  { value: 'paused', label: '已暂停' }
]

const filteredList = ref<Task[]>([])

const handleSearch = () => {
  let result = taskList.value
  if (filterStatus.value) {
    result = result.filter(task => task.status === filterStatus.value)
  }
  filteredList.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  filterStatus.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  handleSearch()
}

const loadMyTasks = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (filterStatus.value) {
      params.status = filterStatus.value
    }
    const response = await getMyTask(params)
    taskList.value = response.data || []
    filteredList.value = taskList.value
    pagination.value.total = response.total || taskList.value.length
  } catch (error) {
    toast.error('加载我的任务列表失败')
    console.error('Error loading my tasks:', error)
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (row: Task) => {
  router.push({
    path: '/admin/oa/task/detail',
    query: { id: row.id }
  })
}

const handleUpdateProgress = (row: Task) => {
  currentTaskId.value = row.id
  progressValue.value = row.progress
  showProgressSlider.value = true
}

const confirmProgressUpdate = async () => {
  if (!currentTaskId.value) return

  submitLoading.value = true
  try {
    await updateProgress(currentTaskId.value, progressValue.value)
    toast.success('进度更新成功')
    showProgressSlider.value = false
    currentTaskId.value = null
    await loadMyTasks()
  } catch (error) {
    toast.error('进度更新失败')
    console.error('Error updating progress:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleCompleteTask = async (row: Task) => {
  submitLoading.value = true
  try {
    await completeTask(row.id)
    toast.success('任务已完成')
    await loadMyTasks()
  } catch (error) {
    toast.error('完成任务失败')
    console.error('Error completing task:', error)
  } finally {
    submitLoading.value = false
  }
}

const getStatusLabel = (status: TaskStatus) => {
  const map: Record<TaskStatus, string> = {
    todo: '待处理',
    in_progress: '进行中',
    pending_review: '待审核',
    completed: '已完成',
    cancelled: '已取消',
    paused: '已暂停'
  }
  return map[status] || status
}

const getStatusVariant = (status: TaskStatus): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<TaskStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    todo: 'secondary',
    in_progress: 'default',
    pending_review: 'outline',
    completed: 'default',
    cancelled: 'destructive',
    paused: 'secondary'
  }
  return map[status] || 'secondary'
}

const getPriorityLabel = (priority: string) => {
  const map: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急'
  }
  return map[priority] || priority
}

const getPriorityVariant = (priority: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    low: 'secondary',
    medium: 'default',
    high: 'outline',
    urgent: 'destructive'
  }
  return map[priority] || 'secondary'
}

const formatDate = (date: string) => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const isOverdue = (task: Task) => {
  if (task.status === 'completed' || task.status === 'cancelled') {
    return false
  }
  const now = new Date().getTime()
  const dueDate = new Date(task.dueDate).getTime()
  return now > dueDate
}

const statistics = ref({
  total: 0,
  todo: 0,
  inProgress: 0,
  completed: 0,
  overdue: 0
})

const updateStatistics = () => {
  statistics.value.total = taskList.value.length
  statistics.value.todo = taskList.value.filter(t => t.status === 'todo').length
  statistics.value.inProgress = taskList.value.filter(t => t.status === 'in_progress').length
  statistics.value.completed = taskList.value.filter(t => t.status === 'completed').length
  statistics.value.overdue = taskList.value.filter(t => isOverdue(t)).length
}

const paginatedList = () => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredList.value.slice(start, end)
}

const totalPages = () => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
}

onMounted(() => {
  loadMyTasks()
})

    return { __jsx: () => (
<div className={"vs-d2ffqe p-5"}><div className={"flex items-center gap-2 text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span className={"text-foreground"}>我的任务</span></div>
<Card className={"mb-4"}><CardContent className={"pt-6"}><div className={"flex justify-around flex-wrap gap-5"}><div className={"text-center min-w-[120px]"}><div className={"text-3xl font-semibold text-blue-500 mb-2"}>{statistics.value?.total}</div>
<div className={"text-sm text-muted-foreground"}>总任务数</div></div>
<div className={"text-center min-w-[120px]"}><div className={"text-3xl font-semibold text-gray-500 mb-2"}>{statistics.value?.todo}</div>
<div className={"text-sm text-muted-foreground"}>待处理</div></div>
<div className={"text-center min-w-[120px]"}><div className={"text-3xl font-semibold text-blue-500 mb-2"}>{statistics.value?.inProgress}</div>
<div className={"text-sm text-muted-foreground"}>进行中</div></div>
<div className={"text-center min-w-[120px]"}><div className={"text-3xl font-semibold text-green-500 mb-2"}>{statistics.value?.completed}</div>
<div className={"text-sm text-muted-foreground"}>已完成</div></div>
<div className={"text-center min-w-[120px]"}><div className={"text-3xl font-semibold text-red-500 mb-2"}>{statistics.value?.overdue}</div>
<div className={"text-sm text-muted-foreground"}>已逾期</div></div></div></CardContent></Card>
<Card className={"mb-4"}><CardContent className={"pt-6"}><div className={"flex flex-wrap items-end gap-4"}><div className={"flex flex-col gap-2"}><Label >任务状态</Label>
<Select value={filterStatus.value} onValueChange={(v) => { filterStatus.value = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>任务 ID</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>任务标题</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>优先级</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>截止日期</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>进度</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>状态</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>操作</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{loading.value ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"7"}>加载中...</td></tr>) : ((paginatedList().length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"7"}>暂无数据</td></tr>) : null))}
{paginatedList().length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"7"}>暂无数据</td></tr>) : null}
{(paginatedList())?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.id}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.id}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.title}</td>
<td className={"px-6 py-4 whitespace-nowrap"}><Badge variant={getPriorityVariant(row.priority)}>{getPriorityLabel(row.priority)}</Badge></td>
<td className={"px-6 py-4 whitespace-nowrap text-sm"}><span className={cn("", { 'text-red-500 font-medium': isOverdue(row) })}>{formatDate(row.dueDate)}</span></td>
<td className={"px-6 py-4 whitespace-nowrap"}><div className={"flex items-center gap-2"}><Progress className={"w-24 h-3"} modelValue={row.progress} />
<span className={"text-sm text-gray-500"}>{row.progress}
%</span></div></td>
<td className={"px-6 py-4 whitespace-nowrap"}><Badge variant={getStatusVariant(row.status)}>{getStatusLabel(row.status)}</Badge></td>
<td className={"px-6 py-4 whitespace-nowrap text-sm space-x-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
{row.status === 'in_progress' || row.status === 'todo' ? (<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} size={"sm"} onClick={(e) => { handleCompleteTask(row) }}><Check className={"w-4 h-4 mr-1"} />
 完成 </Button>) : null}
{row.status !== 'completed' && row.status !== 'cancelled' ? (<Button variant={"outline"} size={"sm"} onClick={(e) => { handleUpdateProgress(row) }}><Clock className={"w-4 h-4 mr-1"} />
 进度 </Button>) : null}</td></tr>))}</tbody></table></div>
<div className={"mt-4 flex items-center justify-between"}><div className={"text-sm text-gray-500"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center space-x-2"}><select className={"border border-gray-300 rounded-md px-2 py-1 text-sm"} value={pagination.value?.pageSize ?? ''} onChange={(e) => { pagination.value.pageSize = e.target.value }} onChange={(e) => { handlePageSizeChange(pagination.value?.pageSize) }}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<span className={"text-sm text-gray-500"}>第 
{pagination.value?.current}
 / 
{totalPages()}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={showProgressSlider.value} onOpenChange={(e) => { showProgressSlider.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >更新任务进度</DialogTitle></DialogHeader>
<div className={"py-5"}><p className={"text-gray-600 mb-6"}>请拖动滑块调整任务进度：</p>
<div className={"space-y-4"}><Input className={"w-full"} type={"range"} modelValue={progressValue.value} onUpdate={(v) => { progressValue.value = v }} min={"0"} max={"100"} step={"5"} />
<div className={"flex items-center gap-2"}><Progress className={"flex-1 h-4"} modelValue={progressValue.value} />
<span className={"text-sm font-medium"}>{progressValue.value}
%</span></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showProgressSlider.value = false }}>取消</Button>
<Button disabled={submitLoading.value} onClick={confirmProgressUpdate}> 确定 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
